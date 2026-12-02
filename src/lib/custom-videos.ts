import type { WatchVideoItem } from "@/data/watch-videos";
import type { Language } from "@/types/nook";

export const CUSTOM_WATCH_VIDEOS_STORAGE_KEY = "nook_custom_videos_v1";
export const WATCH_COMPLETED_PREFIX = "watch:";
export const CUSTOM_WATCH_ROW_KIND = "watch-video";

const YOUTUBE_ID_RE = /^[A-Za-z0-9_-]{11}$/;

/**
 * Extracts a canonical 11-character YouTube video ID from standard watch URLs,
 * youtu.be short links, shorts, embeds, or a bare video ID.
 */
export function extractYoutubeVideoId(rawInput: string): string | null {
  const trimmed = rawInput.trim();
  if (!trimmed) return null;

  if (YOUTUBE_ID_RE.test(trimmed)) {
    return trimmed;
  }

  let parsed: URL;
  try {
    parsed = new URL(
      /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`
    );
  } catch {
    return null;
  }

  const host = parsed.hostname.toLowerCase().replace(/^www\./, "");
  let candidate: string | null = null;

  if (host === "youtu.be") {
    candidate = parsed.pathname.split("/").filter(Boolean)[0] ?? null;
  } else if (
    host === "youtube.com" ||
    host === "m.youtube.com" ||
    host === "music.youtube.com" ||
    host === "youtube-nocookie.com"
  ) {
    const vParam = parsed.searchParams.get("v");
    if (vParam) {
      candidate = vParam;
    } else {
      const segments = parsed.pathname.split("/").filter(Boolean);
      if (
        segments.length >= 2 &&
        (segments[0] === "embed" ||
          segments[0] === "shorts" ||
          segments[0] === "live" ||
          segments[0] === "v")
      ) {
        candidate = segments[1];
      }
    }
  }

  return candidate && YOUTUBE_ID_RE.test(candidate) ? candidate : null;
}

/** Native 16:9 YouTube thumbnail (320x180, no top/bottom black letterbox bars). */
export function getYoutubeThumbnailUrl(youtubeId: string): string {
  return `https://i.ytimg.com/vi/${youtubeId}/mqdefault.jpg`;
}

export function getYoutubeEmbedUrl(
  youtubeId: string,
  options?: { startSeconds?: number; endSeconds?: number }
): string {
  const url = new URL(`https://www.youtube-nocookie.com/embed/${youtubeId}`);
  url.searchParams.set("rel", "0");
  url.searchParams.set("modestbranding", "1");

  const start =
    typeof options?.startSeconds === "number" &&
    Number.isFinite(options.startSeconds) &&
    options.startSeconds > 0
      ? Math.floor(options.startSeconds)
      : null;
  const end =
    typeof options?.endSeconds === "number" &&
    Number.isFinite(options.endSeconds) &&
    options.endSeconds > 0
      ? Math.floor(options.endSeconds)
      : null;

  if (start !== null) {
    url.searchParams.set("start", String(start));
  }
  if (end !== null && (start === null || end > start)) {
    url.searchParams.set("end", String(end));
  }

  return url.toString();
}

export function getYoutubeWatchUrl(
  youtubeId: string,
  startSeconds?: number
): string {
  const url = new URL("https://www.youtube.com/watch");
  url.searchParams.set("v", youtubeId);
  if (
    typeof startSeconds === "number" &&
    Number.isFinite(startSeconds) &&
    startSeconds > 0
  ) {
    url.searchParams.set("t", `${Math.floor(startSeconds)}s`);
  }
  return url.toString();
}

export function toWatchCompletedId(videoId: string): string {
  return videoId.startsWith(WATCH_COMPLETED_PREFIX)
    ? videoId
    : `${WATCH_COMPLETED_PREFIX}${videoId}`;
}

export function buildCustomWatchVideo(params: {
  language: Language;
  youtubeId: string;
  title?: string;
  channel?: string;
  trimToThreeMin?: boolean;
}): WatchVideoItem {
  const cleanTitle =
    params.title?.trim() ||
    (params.language === "JP" ? "YouTube動画" : "Vidéo YouTube");
  const cleanChannel = params.channel?.trim() || "YouTube";
  const slug = Math.random().toString(36).slice(2, 8);
  const trimmed = Boolean(params.trimToThreeMin);
  return {
    id: `custom-watch-${params.language.toLowerCase()}-${Date.now()}-${slug}`,
    language: params.language,
    origin: "custom",
    youtubeId: params.youtubeId,
    channel: cleanChannel,
    ...(trimmed ? { startSeconds: 0, endSeconds: 180, durationLabel: "3 min" } : {}),
    title: cleanTitle,
    englishTitle: cleanChannel,
    keyPhrases: [],
    createdAt: new Date().toISOString(),
  };
}

export function isCustomWatchRowPayload(raw: unknown): boolean {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return false;
  const obj = raw as Record<string, unknown>;
  return obj.kind === CUSTOM_WATCH_ROW_KIND || typeof obj.youtubeId === "string";
}

export function toCustomWatchRowPayload(video: WatchVideoItem): Record<string, unknown> {
  return {
    ...video,
    kind: CUSTOM_WATCH_ROW_KIND,
  };
}

function sanitizeKeyPhrases(raw: unknown): WatchVideoItem["keyPhrases"] {
  if (!Array.isArray(raw)) return [];
  const out: WatchVideoItem["keyPhrases"] = [];
  for (const item of raw) {
    if (!item || typeof item !== "object") continue;
    const obj = item as Record<string, unknown>;
    const term = typeof obj.term === "string" ? obj.term.trim() : "";
    const meaning = typeof obj.meaning === "string" ? obj.meaning.trim() : "";
    const meaningPt =
      typeof obj.meaningPt === "string" && obj.meaningPt.trim()
        ? obj.meaningPt.trim()
        : undefined;
    if (!term || !meaning) continue;
    out.push({ term, meaning, ...(meaningPt ? { meaningPt } : {}) });
    if (out.length >= 12) break;
  }
  return out;
}

function sanitizeComprehension(raw: unknown): WatchVideoItem["comprehension"] {
  if (!Array.isArray(raw)) return undefined;
  const out: NonNullable<WatchVideoItem["comprehension"]> = [];
  for (const item of raw) {
    if (!item || typeof item !== "object") continue;
    const obj = item as Record<string, unknown>;
    const question = typeof obj.question === "string" ? obj.question.trim() : "";
    const options = Array.isArray(obj.options)
      ? obj.options
          .filter((o): o is string => typeof o === "string" && o.trim().length > 0)
          .map((o) => o.trim())
      : [];
    const correctIndex =
      typeof obj.correctIndex === "number" && Number.isInteger(obj.correctIndex)
        ? obj.correctIndex
        : -1;
    const explanation =
      typeof obj.explanation === "string" ? obj.explanation.trim() : "";
    const explanationPt =
      typeof obj.explanationPt === "string" && obj.explanationPt.trim()
        ? obj.explanationPt.trim()
        : undefined;
    if (
      !question ||
      options.length < 2 ||
      correctIndex < 0 ||
      correctIndex >= options.length ||
      !explanation
    ) {
      continue;
    }
    out.push({
      question,
      options,
      correctIndex,
      explanation,
      ...(explanationPt ? { explanationPt } : {}),
    });
    if (out.length >= 6) break;
  }
  return out.length > 0 ? out : undefined;
}

export function sanitizeCustomWatchVideo(raw: unknown): WatchVideoItem | null {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const obj = raw as Record<string, unknown>;
  const id = typeof obj.id === "string" ? obj.id.trim() : "";
  const language = obj.language === "JP" || obj.language === "FR" ? obj.language : null;
  const youtubeId =
    typeof obj.youtubeId === "string" ? extractYoutubeVideoId(obj.youtubeId) : null;
  const title = typeof obj.title === "string" ? obj.title.trim() : "";

  if (!id || !language || !youtubeId || !title) return null;

  const channel =
    typeof obj.channel === "string" && obj.channel.trim()
      ? obj.channel.trim()
      : "YouTube";
  const englishTitle =
    typeof obj.englishTitle === "string" && obj.englishTitle.trim()
      ? obj.englishTitle.trim()
      : channel;
  const durationLabel =
    typeof obj.durationLabel === "string" && obj.durationLabel.trim()
      ? obj.durationLabel.trim()
      : undefined;
  const startSeconds =
    typeof obj.startSeconds === "number" &&
    Number.isFinite(obj.startSeconds) &&
    obj.startSeconds >= 0
      ? Math.floor(obj.startSeconds)
      : undefined;
  const endSeconds =
    typeof obj.endSeconds === "number" &&
    Number.isFinite(obj.endSeconds) &&
    obj.endSeconds > 0
      ? Math.floor(obj.endSeconds)
      : undefined;
  const keyPhrases = sanitizeKeyPhrases(obj.keyPhrases);
  const comprehension = sanitizeComprehension(obj.comprehension);
  const createdAt =
    typeof obj.createdAt === "string" && obj.createdAt.trim()
      ? obj.createdAt.trim()
      : undefined;

  return {
    id,
    language,
    origin: "custom",
    youtubeId,
    channel,
    ...(durationLabel ? { durationLabel } : {}),
    ...(startSeconds !== undefined ? { startSeconds } : {}),
    ...(endSeconds !== undefined ? { endSeconds } : {}),
    title,
    englishTitle,
    keyPhrases,
    ...(comprehension ? { comprehension } : {}),
    ...(createdAt ? { createdAt } : {}),
  };
}

export function sanitizeCustomWatchVideos(raw: unknown): WatchVideoItem[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const out: WatchVideoItem[] = [];
  for (const entry of raw) {
    const clean = sanitizeCustomWatchVideo(entry);
    if (!clean || seen.has(clean.id)) continue;
    seen.add(clean.id);
    out.push(clean);
  }
  return out;
}

export function readCustomWatchVideos(
  storage: Pick<Storage, "getItem"> | undefined = typeof window !== "undefined"
    ? window.localStorage
    : undefined
): WatchVideoItem[] {
  if (!storage) return [];
  try {
    const raw = storage.getItem(CUSTOM_WATCH_VIDEOS_STORAGE_KEY);
    if (!raw) return [];
    return sanitizeCustomWatchVideos(JSON.parse(raw));
  } catch {
    return [];
  }
}

export function writeCustomWatchVideos(
  videos: WatchVideoItem[],
  storage: Pick<Storage, "setItem"> | undefined = typeof window !== "undefined"
    ? window.localStorage
    : undefined
): void {
  if (!storage) return;
  try {
    storage.setItem(CUSTOM_WATCH_VIDEOS_STORAGE_KEY, JSON.stringify(videos));
  } catch {
    // Ignore storage quota errors
  }
}
