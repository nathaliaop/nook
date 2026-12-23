import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import { recordWatchCaptionEvent } from "@/lib/ai/credits";
import {
  annotateJapaneseCaptionFurigana,
  generateWatchWordGlosses,
  proofreadWatchCaptions,
} from "@/lib/ai/openrouter";
import { extractYoutubeVideoId } from "@/lib/custom-videos";
import { extractUiLocale, requireAllowedAiUser } from "@/lib/supabase/ai-auth";
import {
  extractUniqueWatchWordsForGlossing,
  type WatchWordGloss,
} from "@/lib/watch-subtitles";
import {
  fetchSupadataAccountStatus,
  fetchYoutubeTimedCaptions,
  type CaptionTrackKind,
  type SubtitleCue,
  type YoutubeTimedCaptionsResult,
} from "@/lib/youtube-captions";
import type { Language, UiLocale } from "@/types/nook";

// Supadata answers short `generate` requests synchronously and can take ~100s; an aborted request
// is still billed, so give transcription room to finish (Fluid compute allows up to 300s).
export const maxDuration = 300;

/** Supadata generate budget per invocation; longer jobs return `status: "pending"` with a job id. */
const GENERATE_BUDGET_MS = 200_000;
/** Skip building word glosses in the same invocation when less than this remains. */
const GLOSS_MIN_REMAINING_MS = 60_000;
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
const glossMemoryCache = new Map<string, WatchWordGloss[]>();
/** One paid transcription per video at a time: concurrent requests share the same promise. */
const inflightGenerate = new Map<string, Promise<YoutubeTimedCaptionsResult>>();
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

function glossCacheKeyFor(youtubeId: string, language: Language): string {
  return `glosses:${language}:${youtubeId}`;
}

function setMemoryCache(key: string, entry: CachedWatchCaptions) {
  memoryCache.delete(key);
  memoryCache.set(key, entry);
  if (memoryCache.size > MAX_MEMORY_CACHE_ENTRIES) {
    const oldest = memoryCache.keys().next().value;
    if (oldest) memoryCache.delete(oldest);
  }
}

function setGlossMemoryCache(key: string, glosses: WatchWordGloss[]) {
  glossMemoryCache.delete(key);
  glossMemoryCache.set(key, glosses);
  if (glossMemoryCache.size > MAX_MEMORY_CACHE_ENTRIES) {
    const oldest = glossMemoryCache.keys().next().value;
    if (oldest) glossMemoryCache.delete(oldest);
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

async function readPersistentWordGlosses(
  videoId: string,
  language: Language
): Promise<WatchWordGloss[] | null> {
  const key = glossCacheKeyFor(videoId, language);
  const mem = glossMemoryCache.get(key);
  if (mem && mem.length > 0) return mem;

  const supabase = getServiceClient();
  if (!supabase) return null;
  try {
    const { data, error } = await supabase
      .from("watch_captions_cache")
      .select("cues")
      .eq("cache_key", key)
      .maybeSingle();
    if (error || !data || !Array.isArray(data.cues) || data.cues.length === 0) {
      return null;
    }
    const glosses = data.cues as WatchWordGloss[];
    setGlossMemoryCache(key, glosses);
    return glosses;
  } catch {
    return null;
  }
}

async function writePersistentWordGlosses(
  videoId: string,
  language: Language,
  glosses: WatchWordGloss[]
): Promise<void> {
  if (glosses.length === 0) return;
  const key = glossCacheKeyFor(videoId, language);
  setGlossMemoryCache(key, glosses);
  const supabase = getServiceClient();
  if (!supabase) return;
  try {
    await supabase.from("watch_captions_cache").upsert(
      {
        cache_key: key,
        youtube_id: videoId,
        language,
        source: "ai_glosses",
        track_kind: "generated",
        language_code: language === "JP" ? "ja" : "fr",
        cues: glosses,
        furigana_ready: true,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "cache_key" }
    );
  } catch {
    // Non-fatal: client localStorage still caches returned glosses
  }
}

async function resolveOrBuildWordGlosses(params: {
  videoId: string;
  language: Language;
  cues: SubtitleCue[];
  forceRebuild?: boolean;
  uiLocale?: UiLocale;
}): Promise<WatchWordGloss[]> {
  if (!params.forceRebuild) {
    const cached = await readPersistentWordGlosses(params.videoId, params.language);
    if (cached && cached.length > 0) return cached;
  }
  const words = extractUniqueWatchWordsForGlossing(params.cues, params.language);
  if (words.length === 0) return [];
  const generated = await generateWatchWordGlosses({
    language: params.language,
    words,
    uiLocale: params.uiLocale,
  });
  if (generated.length > 0) {
    await writePersistentWordGlosses(params.videoId, params.language, generated);
  }
  return generated;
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

    // Reuse cached captions unless the learner explicitly requests refresh or verbatim transcription upgrade
    if (!body.forceRefresh || body.cacheOnly) {
      const cached = await readPersistentCache(key);
      if (cached) {
        const alreadySatisfiesMode =
          body.mode !== "generate" || cached.trackKind === "generated";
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
                proofread.changedIndices.forEach((cueIdx, pos) => {
                  const ruby = rubyLines[pos];
                  if (ruby && updated[cueIdx]) {
                    updated[cueIdx] = { ...updated[cueIdx], rubyText: ruby };
                  }
                });
                activeCues = updated;
                activeFuriganaReady = true;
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

          const wordGlosses = await resolveOrBuildWordGlosses({
            videoId,
            language: body.language,
            cues: activeCues,
            forceRebuild: proofreadChanged,
            uiLocale: body.uiLocale,
          });
          return NextResponse.json({
            status: "ready",
            cues: activeCues,
            source: "cache",
            trackKind: cached.trackKind,
            languageCode: cached.languageCode,
            furiganaReady: activeFuriganaReady,
            proofreadReady: activeProofreadReady,
            wordGlosses,
            transcribePausedLowCredits: false,
          });
        }
      }
    }

    // Background prewarm never starts a paid Supadata transcription
    if (body.cacheOnly && body.mode === "generate") {
      return NextResponse.json({ status: "miss", cues: [] });
    }

    const pendingJob = pendingGenerateJobs.get(key);
    if (pendingJob && startedAt - pendingJob.startedAt > PENDING_JOB_TTL_MS) {
      pendingGenerateJobs.delete(key);
    }
    const resumeJobId =
      body.mode === "generate"
        ? body.jobId ?? pendingGenerateJobs.get(key)?.jobId
        : undefined;

    // If Transcribe (mode=generate) starts a new job, check Supadata balance first:
    // below 10 remaining credits, pause Transcribe without silently caching mismatched uploaded captions.
    // Resuming or joining an already-paid job skips the check.
    if (body.mode === "generate" && !resumeJobId && !inflightGenerate.has(key)) {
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

    const effectiveMode: "auto" | "generate" = body.mode;
    const transcribePausedLowCredits = false;

    let fetched: YoutubeTimedCaptionsResult;
    if (effectiveMode === "generate") {
      // Share one paid transcription between concurrent requests for the same video
      let inflight = inflightGenerate.get(key);
      if (!inflight) {
        inflight = fetchYoutubeTimedCaptions(videoId, body.language, {
          mode: "generate",
          preferAsr: true,
          deadlineAt: startedAt + GENERATE_BUDGET_MS,
          jobId: resumeJobId,
        }).finally(() => {
          inflightGenerate.delete(key);
        });
        inflightGenerate.set(key, inflight);
      }
      fetched = await inflight;
    } else {
      fetched = await fetchYoutubeTimedCaptions(videoId, body.language, {
        mode: effectiveMode,
        preferAsr: true,
      });
    }

    if (fetched.pendingJobId) {
      // Supadata is still transcribing: the client resumes this job for free on its next request
      if (!pendingGenerateJobs.has(key)) {
        pendingGenerateJobs.set(key, { jobId: fetched.pendingJobId, startedAt });
      }
      return NextResponse.json({
        status: "pending",
        jobId: fetched.pendingJobId,
        cues: [],
        transcribePausedLowCredits: false,
      });
    }
    if (effectiveMode === "generate") {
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

    if (!fetched.available || fetched.cues.length === 0) {
      return NextResponse.json({
        status: "unavailable",
        reason: fetched.reason ?? "no_captions",
        cues: [],
        source: fetched.source,
        trackKind: fetched.trackKind,
        languageCode: fetched.languageCode,
        furiganaReady: false,
        transcribePausedLowCredits,
      });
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
      furiganaReady = annotatedCount > 0 || finalCues.every((c) => !/[\u4e00-\u9fff々]/.test(c.text));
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

    // Captions are cached above; if a long transcription used most of the budget, return them now
    // and let the next (cache-hit) request build word glosses instead of risking a timeout.
    const remainingMs = ROUTE_BUDGET_MS - (Date.now() - startedAt);
    const wordGlosses =
      remainingMs < GLOSS_MIN_REMAINING_MS
        ? []
        : await resolveOrBuildWordGlosses({
            videoId,
            language: body.language,
            cues: finalCues,
            forceRebuild: body.forceRefresh || fetched.trackKind === "generated",
            uiLocale: body.uiLocale,
          });

    return NextResponse.json({
      status: "ready",
      cues: finalCues,
      source: fetched.source,
      trackKind: fetched.trackKind,
      languageCode: fetched.languageCode,
      furiganaReady,
      proofreadReady,
      wordGlosses,
      transcribePausedLowCredits,
    });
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
