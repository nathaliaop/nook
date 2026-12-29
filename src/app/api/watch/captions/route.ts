import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import { recordWatchCaptionEvent } from "@/lib/ai/credits";
import {
  annotateJapaneseCaptionFurigana,
  proofreadWatchCaptions,
} from "@/lib/ai/openrouter";
import { extractYoutubeVideoId } from "@/lib/custom-videos";
import { extractUiLocale, requireAllowedAiUser } from "@/lib/supabase/ai-auth";
import { hasTranslatorCaptionCredits } from "@/lib/watch-subtitles";
import {
  fetchSupadataAccountStatus,
  fetchYoutubeTimedCaptions,
  type CaptionTrackKind,
  type SubtitleCue,
  type YoutubeTimedCaptionsResult,
} from "@/lib/youtube-captions";
import type { Language } from "@/types/nook";

// Supadata answers short `generate` requests synchronously and can take ~100s; an aborted request
// is still billed, so give transcription room to finish (Fluid compute allows up to 300s).
export const maxDuration = 300;

/** Supadata generate budget per invocation; longer jobs return `status: "pending"` with a job id. */
const GENERATE_BUDGET_MS = 200_000;
const ROUTE_BUDGET_MS = maxDuration * 1000;

const payloadSchema = z.object({
  youtubeId: z.string().trim().min(1).max(200),
  language: z.enum(["JP", "FR"]),
  mode: z.enum(["auto", "generate"]).optional().default("auto"),
  forceRefresh: z.boolean().optional().default(false),
  /** Resume polling a Supadata transcription job returned by an earlier `pending` response. */
  jobId: z.string().trim().min(1).max(200).optional(),
  /** Background prewarm: return cached captions only, never start a paid transcription. */
  cacheOnly: z.boolean().optional().default(false),
  uiLocale: z.enum(["en", "pt"]).optional(),
});

interface CachedWatchCaptions {
  youtubeId: string;
  language: Language;
  source: "cache" | "youtube" | "supadata";
  rawSource: "youtube" | "supadata";
  trackKind: CaptionTrackKind;
  languageCode: string | null;
  cues: SubtitleCue[];
  furiganaReady: boolean;
  proofreadReady: boolean;
  updatedAt: string;
}

type CaptionsRouteResponsePayload =
  | {
      status: "pending";
      jobId: string;
      cues: SubtitleCue[];
      transcribePausedLowCredits: boolean;
    }
  | {
      status: "unavailable";
      reason: string;
      cues: SubtitleCue[];
      source: "youtube" | "supadata" | "cache" | "none";
      trackKind: CaptionTrackKind;
      languageCode: string | null;
      furiganaReady: boolean;
      transcribePausedLowCredits: boolean;
    }
  | {
      status: "ready";
      cues: SubtitleCue[];
      source: "cache" | "youtube" | "supadata" | "none";
      trackKind: CaptionTrackKind;
      languageCode: string | null;
      furiganaReady: boolean;
      proofreadReady: boolean;
      wordGlosses: [];
      transcribePausedLowCredits: boolean;
    };

function needsAsrProofread(trackKind: CaptionTrackKind): boolean {
  return trackKind === "generated" || trackKind === "asr";
}

function parsePersistedSource(raw: unknown): {
  rawSource: "youtube" | "supadata";
  proofreadReady: boolean;
} {
  const str = typeof raw === "string" ? raw.trim() : "";
  const proofreadReady = str.endsWith(":proofread");
  const base = proofreadReady ? str.slice(0, -":proofread".length) : str;
  return {
    rawSource: base === "supadata" ? "supadata" : "youtube",
    proofreadReady,
  };
}

const MAX_MEMORY_CACHE_ENTRIES = 60;
const memoryCache = new Map<string, CachedWatchCaptions>();
/** One paid transcription + post-processing pipeline per video at a time: concurrent requests share the same promise. */
const inflightGenerate = new Map<string, Promise<CaptionsRouteResponsePayload>>();
/** Unfinished Supadata job per video so a fresh request resumes it instead of paying again. */
const pendingGenerateJobs = new Map<string, { jobId: string; startedAt: number }>();
const PENDING_JOB_TTL_MS = 50 * 60 * 1000;

function getServiceClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!url || !serviceKey) return null;
  return createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

function cacheKeyFor(youtubeId: string, language: Language): string {
  return `${language}:${youtubeId}`;
}

function setMemoryCache(key: string, entry: CachedWatchCaptions) {
  memoryCache.delete(key);
  memoryCache.set(key, entry);
  if (memoryCache.size > MAX_MEMORY_CACHE_ENTRIES) {
    const oldest = memoryCache.keys().next().value;
    if (oldest) memoryCache.delete(oldest);
  }
}

async function readPersistentCache(
  key: string
): Promise<CachedWatchCaptions | null> {
  const mem = memoryCache.get(key);
  if (mem) return mem;

  const supabase = getServiceClient();
  if (!supabase) return null;
  try {
    const { data, error } = await supabase
      .from("watch_captions_cache")
      .select("youtube_id, language, source, track_kind, language_code, cues, furigana_ready, updated_at")
      .eq("cache_key", key)
      .maybeSingle();
    if (error || !data || !Array.isArray(data.cues) || data.cues.length === 0) {
      return null;
    }
    const { rawSource, proofreadReady } = parsePersistedSource(data.source);
    const entry: CachedWatchCaptions = {
      youtubeId: String(data.youtube_id),
      language: data.language === "JP" ? "JP" : "FR",
      source: "cache",
      rawSource,
      trackKind:
        data.track_kind === "asr" ||
        data.track_kind === "manual" ||
        data.track_kind === "generated"
          ? data.track_kind
          : "unknown",
      languageCode: typeof data.language_code === "string" ? data.language_code : null,
      cues: data.cues as SubtitleCue[],
      furiganaReady: Boolean(data.furigana_ready),
      proofreadReady,
      updatedAt:
        typeof data.updated_at === "string" ? data.updated_at : new Date().toISOString(),
    };
    setMemoryCache(key, entry);
    return entry;
  } catch {
    return null;
  }
}

async function writePersistentCache(
  key: string,
  entry: CachedWatchCaptions
): Promise<void> {
  setMemoryCache(key, { ...entry, source: "cache" });
  const supabase = getServiceClient();
  if (!supabase) return;
  try {
    const persistedSource = entry.proofreadReady
      ? `${entry.rawSource}:proofread`
      : entry.rawSource;
    await supabase.from("watch_captions_cache").upsert(
      {
        cache_key: key,
        youtube_id: entry.youtubeId,
        language: entry.language,
        source: persistedSource,
        track_kind: entry.trackKind,
        language_code: entry.languageCode,
        cues: entry.cues,
        furigana_ready: entry.furiganaReady,
        updated_at: entry.updatedAt,
      },
      { onConflict: "cache_key" }
    );
  } catch {
    // Table may not be migrated yet; in-memory and client localStorage caches still work
  }
}

export async function POST(req: Request) {
  let rawBody: unknown;
  let syntaxError = false;
  try {
    rawBody = await req.json();
  } catch {
    syntaxError = true;
  }
  const uiLocale = extractUiLocale(rawBody);
  const isPt = uiLocale === "pt";

  const auth = await requireAllowedAiUser(uiLocale);
  if (!auth.allowed) return auth.response;

  try {
    if (syntaxError) {
      return NextResponse.json(
        { error: isPt ? "Pedido de legendas inválido." : "Invalid captions request." },
        { status: 400 }
      );
    }

    const body = payloadSchema.parse(rawBody);
    const videoId = extractYoutubeVideoId(body.youtubeId);
    if (!videoId) {
      return NextResponse.json(
        { error: isPt ? "ID de vídeo do YouTube inválido." : "Invalid YouTube video ID." },
        { status: 400 }
      );
    }

    const startedAt = Date.now();
    const key = cacheKeyFor(videoId, body.language);

    // Reuse cached captions unless the learner explicitly requests refresh, verbatim transcription
    // upgrade, or the cached cues are a volunteer-translated uploaded track (e.g. "Traducteur: ...").
    let upgradeTranslatedCache = false;
    if (!body.forceRefresh || body.cacheOnly) {
      const cached = await readPersistentCache(key);
      if (cached) {
        const cachedLooksTranslated = hasTranslatorCaptionCredits(cached.cues);
        if (cachedLooksTranslated && !body.cacheOnly) {
          upgradeTranslatedCache = true;
        }
        const alreadySatisfiesMode =
          (body.mode !== "generate" || cached.trackKind === "generated") &&
          (!cachedLooksTranslated || body.cacheOnly);
        if (alreadySatisfiesMode) {
          let activeCues = cached.cues;
          let activeFuriganaReady = cached.furiganaReady;
          let activeProofreadReady =
            cached.proofreadReady || !needsAsrProofread(cached.trackKind);
          let proofreadChanged = false;

          // Retroactively proofread pre-existing cached ASR/generated captions once (0 Supadata credits)
          if (needsAsrProofread(cached.trackKind) && !cached.proofreadReady) {
            const proofread = await proofreadWatchCaptions({
              language: body.language,
              cues: activeCues,
              uiLocale: body.uiLocale,
            });
            if (proofread.proofreadOk) {
              activeProofreadReady = true;
              activeCues = proofread.cues;
              proofreadChanged = proofread.changedIndices.length > 0;
              if (body.language === "JP" && proofreadChanged) {
                const changedTexts = proofread.changedIndices.map(
                  (i) => activeCues[i]?.text ?? ""
                );
                const rubyLines = await annotateJapaneseCaptionFurigana({
                  lines: changedTexts,
                  uiLocale: body.uiLocale,
                });
                const updated = [...activeCues];
                let allChangedAnnotated = true;
                proofread.changedIndices.forEach((cueIdx, pos) => {
                  const ruby = rubyLines[pos];
                  const cue = updated[cueIdx];
                  if (ruby && cue) {
                    updated[cueIdx] = { ...cue, rubyText: ruby };
                  } else if (cue && /[\u4e00-\u9fff々]/.test(cue.text)) {
                    allChangedAnnotated = false;
                  }
                });
                activeCues = updated;
                activeFuriganaReady = cached.furiganaReady && allChangedAnnotated;
              }
              await writePersistentCache(key, {
                ...cached,
                cues: activeCues,
                furiganaReady: activeFuriganaReady,
                proofreadReady: true,
                updatedAt: new Date().toISOString(),
              });
            }
          }

          return NextResponse.json({
            status: "ready",
            cues: activeCues,
            source: "cache",
            trackKind: cached.trackKind,
            languageCode: cached.languageCode,
            furiganaReady: activeFuriganaReady,
            proofreadReady: activeProofreadReady,
            wordGlosses: [],
            transcribePausedLowCredits: false,
          });
        }
      }
    }

    // Cache-only revalidation never calls YouTube or spends Supadata credits
    if (body.cacheOnly) {
      return NextResponse.json({ status: "miss", cues: [] });
    }

    const pendingJob = pendingGenerateJobs.get(key);
    if (pendingJob && startedAt - pendingJob.startedAt > PENDING_JOB_TTL_MS) {
      pendingGenerateJobs.delete(key);
    }
    const effectiveMode: "auto" | "generate" =
      body.mode === "generate" || upgradeTranslatedCache ? "generate" : "auto";

    const resumeJobId =
      effectiveMode === "generate"
        ? body.jobId ?? pendingGenerateJobs.get(key)?.jobId
        : undefined;

    // If Transcribe (mode=generate) starts a new job, check Supadata balance first:
    // below 10 remaining credits, pause Transcribe without silently caching mismatched uploaded captions.
    // Resuming or joining an already-paid job skips the check.
    if (effectiveMode === "generate" && !resumeJobId && !inflightGenerate.has(key)) {
      const account = await fetchSupadataAccountStatus();
      if (account.remainingCredits !== null && account.remainingCredits < 10) {
        return NextResponse.json({
          status: "unavailable",
          reason: "low_credits",
          cues: [],
          source: "supadata",
          trackKind: "unknown",
          languageCode: null,
          furiganaReady: false,
          transcribePausedLowCredits: true,
        });
      }
    }

    const transcribePausedLowCredits = false;

    const runFetchAndProcess = async (
      fetchPromise: Promise<YoutubeTimedCaptionsResult>,
      activeMode: "auto" | "generate"
    ): Promise<CaptionsRouteResponsePayload> => {
      let fetched = await fetchPromise;

      if (fetched.pendingJobId) {
        // Supadata is still transcribing: the client resumes this job for free on its next request
        if (!pendingGenerateJobs.has(key)) {
          pendingGenerateJobs.set(key, { jobId: fetched.pendingJobId, startedAt });
        }
        return {
          status: "pending",
          jobId: fetched.pendingJobId,
          cues: [],
          transcribePausedLowCredits: false,
        };
      }
      if (activeMode === "generate") {
        pendingGenerateJobs.delete(key);
      }

      await recordWatchCaptionEvent({
        youtubeId: videoId,
        language: body.language,
        source: fetched.source === "youtube" ? "youtube" : "supadata",
        trackKind: fetched.trackKind,
        ytDirectStatus: fetched.ytDirectStatus,
        supadataMode: fetched.supadataMode,
        creditsUsed: fetched.creditsUsed,
        cueCount: fetched.cues.length,
        available: fetched.available,
        failureReason: fetched.reason,
      });

      // If native captions in auto mode turned out to be a volunteer-translated uploaded track
      // (e.g. "Traducteur: ..."), automatically upgrade to verbatim audio transcription when credits allow.
      if (
        activeMode === "auto" &&
        fetched.available &&
        hasTranslatorCaptionCredits(fetched.cues)
      ) {
        const account = await fetchSupadataAccountStatus();
        if (account.remainingCredits === null || account.remainingCredits >= 10) {
          const generated = await fetchYoutubeTimedCaptions(videoId, body.language, {
            mode: "generate",
            preferAsr: true,
            deadlineAt: startedAt + GENERATE_BUDGET_MS,
          });
          if (generated.pendingJobId) {
            if (!pendingGenerateJobs.has(key)) {
              pendingGenerateJobs.set(key, { jobId: generated.pendingJobId, startedAt });
            }
            return {
              status: "pending",
              jobId: generated.pendingJobId,
              cues: [],
              transcribePausedLowCredits: false,
            };
          }
          await recordWatchCaptionEvent({
            youtubeId: videoId,
            language: body.language,
            source: generated.source === "youtube" ? "youtube" : "supadata",
            trackKind: generated.trackKind,
            ytDirectStatus: generated.ytDirectStatus,
            supadataMode: generated.supadataMode,
            creditsUsed: generated.creditsUsed,
            cueCount: generated.cues.length,
            available: generated.available,
            failureReason: generated.reason,
          });
          if (generated.available && generated.cues.length > 0) {
            fetched = generated;
          }
        }
      }

      if (!fetched.available || fetched.cues.length === 0) {
        return {
          status: "unavailable",
          reason: fetched.reason ?? "no_captions",
          cues: [],
          source: fetched.source,
          trackKind: fetched.trackKind,
          languageCode: fetched.languageCode,
          furiganaReady: false,
          transcribePausedLowCredits,
        };
      }

      let finalCues = fetched.cues;
      let furiganaReady = body.language !== "JP";
      let proofreadReady = !needsAsrProofread(fetched.trackKind);

      // One-time ASR typo proofread (e.g. FR falaines -> phalènes) before furigana, cache, and glosses
      if (
        needsAsrProofread(fetched.trackKind) &&
        ROUTE_BUDGET_MS - (Date.now() - startedAt) >= 40_000
      ) {
        const proofread = await proofreadWatchCaptions({
          language: body.language,
          cues: finalCues,
          uiLocale: body.uiLocale,
        });
        if (proofread.proofreadOk) {
          finalCues = proofread.cues;
          proofreadReady = true;
        }
      }

      // Option B for Japanese: add contextual inline bracket furigana once per video and cache it
      if (body.language === "JP") {
        const rubyLines = await annotateJapaneseCaptionFurigana({
          lines: finalCues.map((c) => c.text),
          uiLocale: body.uiLocale,
        });
        let annotatedCount = 0;
        finalCues = finalCues.map((cue, idx) => {
          const ruby = rubyLines[idx];
          if (ruby) {
            annotatedCount += 1;
            return { ...cue, rubyText: ruby };
          }
          return cue;
        });
        furiganaReady =
          annotatedCount > 0 || finalCues.every((c) => !/[\u4e00-\u9fff々]/.test(c.text));
      }

      const rawSource: "youtube" | "supadata" =
        fetched.source === "youtube" ? "youtube" : "supadata";
      await writePersistentCache(key, {
        youtubeId: videoId,
        language: body.language,
        source: rawSource,
        rawSource,
        trackKind: fetched.trackKind,
        languageCode: fetched.languageCode,
        cues: finalCues,
        furiganaReady,
        proofreadReady,
        updatedAt: new Date().toISOString(),
      });

      return {
        status: "ready",
        cues: finalCues,
        source: fetched.source,
        trackKind: fetched.trackKind,
        languageCode: fetched.languageCode,
        furiganaReady,
        proofreadReady,
        wordGlosses: [],
        transcribePausedLowCredits,
      };
    };

    let responsePayload: CaptionsRouteResponsePayload;
    if (effectiveMode === "generate") {
      // Share the entire paid transcription + credit log + proofread + furigana + cache pipeline
      let inflight = inflightGenerate.get(key);
      if (!inflight) {
        inflight = runFetchAndProcess(
          fetchYoutubeTimedCaptions(videoId, body.language, {
            mode: "generate",
            preferAsr: true,
            deadlineAt: startedAt + GENERATE_BUDGET_MS,
            jobId: resumeJobId,
          }),
          "generate"
        ).finally(() => {
          inflightGenerate.delete(key);
        });
        inflightGenerate.set(key, inflight);
      }
      responsePayload = await inflight;
    } else {
      responsePayload = await runFetchAndProcess(
        fetchYoutubeTimedCaptions(videoId, body.language, {
          mode: effectiveMode,
          preferAsr: true,
        }),
        effectiveMode
      );
    }

    return NextResponse.json(responsePayload);
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json(
        { error: isPt ? "Pedido de legendas inválido." : "Invalid captions request." },
        { status: 400 }
      );
    }
    return NextResponse.json(
      {
        error: isPt
          ? "Não foi possível carregar as legendas agora."
          : "Could not load captions right now.",
      },
      { status: 503 }
    );
  }
}
