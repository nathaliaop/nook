import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import { recordWatchCaptionEvent } from "@/lib/ai/credits";
import { annotateJapaneseCaptionFurigana } from "@/lib/ai/openrouter";
import { extractYoutubeVideoId } from "@/lib/custom-videos";
import { extractUiLocale, requireAllowedAiUser } from "@/lib/supabase/ai-auth";
import {
  fetchSupadataAccountStatus,
  fetchYoutubeTimedCaptions,
  type CaptionTrackKind,
  type SubtitleCue,
} from "@/lib/youtube-captions";
import type { Language } from "@/types/nook";

export const maxDuration = 60;

const payloadSchema = z.object({
  youtubeId: z.string().trim().min(1).max(200),
  language: z.enum(["JP", "FR"]),
  mode: z.enum(["auto", "generate"]).optional().default("auto"),
  forceRefresh: z.boolean().optional().default(false),
  uiLocale: z.enum(["en", "pt"]).optional(),
});

interface CachedWatchCaptions {
  youtubeId: string;
  language: Language;
  source: "cache" | "youtube" | "supadata";
  trackKind: CaptionTrackKind;
  languageCode: string | null;
  cues: SubtitleCue[];
  furiganaReady: boolean;
  updatedAt: string;
}

const MAX_MEMORY_CACHE_ENTRIES = 60;
const memoryCache = new Map<string, CachedWatchCaptions>();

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
    const entry: CachedWatchCaptions = {
      youtubeId: String(data.youtube_id),
      language: data.language === "JP" ? "JP" : "FR",
      source: "cache",
      trackKind:
        data.track_kind === "asr" ||
        data.track_kind === "manual" ||
        data.track_kind === "generated"
          ? data.track_kind
          : "unknown",
      languageCode: typeof data.language_code === "string" ? data.language_code : null,
      cues: data.cues as SubtitleCue[],
      furiganaReady: Boolean(data.furigana_ready),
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
    await supabase.from("watch_captions_cache").upsert(
      {
        cache_key: key,
        youtube_id: entry.youtubeId,
        language: entry.language,
        source: entry.source,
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

    const key = cacheKeyFor(videoId, body.language);

    // Reuse cached captions unless the learner explicitly requests refresh or verbatim transcription upgrade
    if (!body.forceRefresh) {
      const cached = await readPersistentCache(key);
      if (cached) {
        const alreadySatisfiesMode =
          body.mode !== "generate" || cached.trackKind === "generated";
        if (alreadySatisfiesMode) {
          return NextResponse.json({
            status: "ready",
            cues: cached.cues,
            source: "cache",
            trackKind: cached.trackKind,
            languageCode: cached.languageCode,
            furiganaReady: cached.furiganaReady,
            transcribePausedLowCredits: false,
          });
        }
      }
    }

    // If Transcribe (mode=generate) was requested, check Supadata balance first:
    // below 10 remaining credits, pause Transcribe and fall back to a 1-credit native fetch.
    let effectiveMode: "auto" | "generate" = body.mode;
    let transcribePausedLowCredits = false;
    if (effectiveMode === "generate") {
      const account = await fetchSupadataAccountStatus();
      if (account.remainingCredits !== null && account.remainingCredits < 10) {
        effectiveMode = "auto";
        transcribePausedLowCredits = true;
      }
    }

    const fetched = await fetchYoutubeTimedCaptions(videoId, body.language, {
      mode: effectiveMode,
      preferAsr: true,
    });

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

    await writePersistentCache(key, {
      youtubeId: videoId,
      language: body.language,
      source: fetched.source,
      trackKind: fetched.trackKind,
      languageCode: fetched.languageCode,
      cues: finalCues,
      furiganaReady,
      updatedAt: new Date().toISOString(),
    });

    return NextResponse.json({
      status: "ready",
      cues: finalCues,
      source: fetched.source,
      trackKind: fetched.trackKind,
      languageCode: fetched.languageCode,
      furiganaReady,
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
