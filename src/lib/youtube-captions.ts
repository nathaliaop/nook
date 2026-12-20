import type { Language } from "@/types/nook";
import { decodeNumericCharRef } from "@/lib/article-extract";

export interface YoutubeCaptionTrackInfo {
  baseUrl: string;
  languageCode: string;
  kind?: string;
}

export interface YoutubeCaptionCheckResult {
  available: boolean;
  languageCode: string | null;
}

export type YoutubeCaptionFailureReason =
  | "no_captions"
  | "quota_exceeded"
  | "unavailable";

export interface YoutubeCaptionFetchResult {
  available: boolean;
  transcript: string;
  languageCode: string | null;
  source?: "youtube" | "supadata";
  reason?: YoutubeCaptionFailureReason;
}

const DEFAULT_MAX_TRANSCRIPT_CHARS = 8000;
const SUPADATA_TRANSCRIPT_ENDPOINT = "https://api.supadata.ai/v1/transcript";

export function isSupadataConfigured(
  env: Record<string, string | undefined> = process.env
): boolean {
  return Boolean(env.SUPADATA_API_KEY?.trim());
}

const AMP_CHAR = String.fromCharCode(38);

// Known inline caption formatting tags that YouTube timedtext entity-escapes inside cues.
const CAPTION_FORMAT_TAG_RE =
  /<\/?(?:i|b|u|s|em|strong|font|c|v|ruby|span)(?=[\s/>.])[^<>]*>/gi;
// Escaped line breaks separate words, so they become a space instead of being deleted.
const CAPTION_LINE_BREAK_RE = /<br(?=[\s/>])[^<>]*>/gi;
// Ruby reading annotations (rt) and fallback parentheses (rp) are dropped with their content.
const CAPTION_RUBY_READING_RE = /<(rt|rp)(?=[\s>])[^<>]*>[\s\S]*?<\/\1\s*>/gi;

function decodeXmlEntities(text: string): string {
  return text
    .replace(/\x26amp\x3b/g, AMP_CHAR)
    .replace(/\x26lt\x3b/g, "<")
    .replace(/\x26gt\x3b/g, ">")
    .replace(/\x26quot\x3b/g, '"')
    .replace(/\x26apos\x3b/g, "'")
    .replace(/\x26#39\x3b/g, "'")
    .replace(/\x26#(\d+)\x3b/g, (_, code) => decodeNumericCharRef(Number(code)))
    .replace(/\x26#x([0-9a-fA-F]+)\x3b/g, (_, hex) => decodeNumericCharRef(parseInt(hex, 16)))
    .replace(/\x26amp\x3b/g, AMP_CHAR);
}

/**
 * Extract public captionTracks JSON from a standard YouTube watch page response.
 * Respects YouTube's playability status and stops immediately if login/anti-bot
 * gating is returned.
 */
export function extractCaptionTracksFromWatchHtml(html: string): YoutubeCaptionTrackInfo[] {
  if (!html || /"status"\s*:\s*"LOGIN_REQUIRED"/i.test(html)) {
    return [];
  }
  const marker = '"captionTracks":';
  const idx = html.indexOf(marker);
  if (idx === -1) return [];

  const start = html.indexOf("[", idx + marker.length);
  if (start === -1) return [];

  let depth = 0;
  let inString = false;
  let escaped = false;
  let end = -1;

  for (let i = start; i < html.length; i++) {
    const ch = html[i];
    if (escaped) {
      escaped = false;
      continue;
    }
    if (ch === "\\" && inString) {
      escaped = true;
      continue;
    }
    if (ch === '"') {
      inString = !inString;
      continue;
    }
    if (inString) continue;
    if (ch === "[") depth++;
    else if (ch === "]") {
      depth--;
      if (depth === 0) {
        end = i;
        break;
      }
    }
  }

  if (end === -1) return [];

  try {
    const parsed = JSON.parse(html.slice(start, end + 1)) as unknown;
    if (!Array.isArray(parsed)) return [];
    const out: YoutubeCaptionTrackInfo[] = [];
    for (const item of parsed) {
      if (!item || typeof item !== "object") continue;
      const obj = item as Record<string, unknown>;
      const baseUrl = typeof obj.baseUrl === "string" ? obj.baseUrl.trim() : "";
      const languageCode =
        typeof obj.languageCode === "string" ? obj.languageCode.trim().toLowerCase() : "";
      const kind = typeof obj.kind === "string" ? obj.kind.trim().toLowerCase() : undefined;
      if (baseUrl.startsWith("https://www.youtube.com/api/timedtext") && languageCode) {
        out.push({ baseUrl, languageCode, kind });
      }
    }
    return out;
  } catch {
    return [];
  }
}

export function pickBestCaptionTrack(
  tracks: YoutubeCaptionTrackInfo[],
  language?: Language
): YoutubeCaptionTrackInfo | null {
  if (tracks.length === 0) return null;

  if (!language) {
    const isTarget = (code: string) =>
      code === "ja" ||
      code.startsWith("ja-") ||
      code === "fr" ||
      code.startsWith("fr-");
    const targetManual = tracks.find(
      (t) => isTarget(t.languageCode) && t.kind !== "asr"
    );
    if (targetManual) return targetManual;
    const targetAsr = tracks.find((t) => isTarget(t.languageCode));
    if (targetAsr) return targetAsr;
    const anyManual = tracks.find((t) => t.kind !== "asr");
    return anyManual ?? tracks[0];
  }

  const targetPrefix = language === "JP" ? "ja" : "fr";

  const exactManual = tracks.find(
    (t) =>
      (t.languageCode === targetPrefix || t.languageCode.startsWith(`${targetPrefix}-`)) &&
      t.kind !== "asr"
  );
  if (exactManual) return exactManual;

  const exactAsr = tracks.find(
    (t) => t.languageCode === targetPrefix || t.languageCode.startsWith(`${targetPrefix}-`)
  );
  if (exactAsr) return exactAsr;

  const anyManual = tracks.find((t) => t.kind !== "asr");
  return anyManual ?? tracks[0];
}

/**
 * Parse timedtext XML cues and optionally slice to cues starting before maxSeconds.
 */
export function parseTimedTextXml(
  xml: string,
  options?: { maxSeconds?: number; maxChars?: number }
): string {
  const maxSeconds = options?.maxSeconds;
  const maxChars = options?.maxChars ?? DEFAULT_MAX_TRANSCRIPT_CHARS;
  const parts: string[] = [];

  const textTagRe = /<text(?=[\s/>])([^>]*?)(?:\/>|>([\s\S]*?)<\/text\s*>)/gi;
  let match: RegExpExecArray | null;
  while ((match = textTagRe.exec(xml)) !== null) {
    if (match[2] === undefined) continue;
    const attrs = match[1] ?? "";
    const body = match[2];
    const startMatch = /(?:^|\s)start\s*=\s*(?:"([^"]+)"|'([^']+)')/i.exec(attrs);
    const startSec = startMatch ? Number(startMatch[1] ?? startMatch[2]) : 0;
    if (
      typeof maxSeconds === "number" &&
      Number.isFinite(maxSeconds) &&
      maxSeconds > 0 &&
      Number.isFinite(startSec) &&
      startSec > maxSeconds
    ) {
      continue;
    }
    const clean = decodeXmlEntities(body.replace(/<[^>]+>/g, " "))
      .replace(CAPTION_RUBY_READING_RE, "")
      .replace(CAPTION_LINE_BREAK_RE, " ")
      .replace(CAPTION_FORMAT_TAG_RE, "")
      .replace(/\s+/g, " ")
      .trim();
    if (clean) parts.push(clean);
  }

  return parts.join(" ").slice(0, maxChars).trim();
}

function parseTimestampLineToSeconds(line: string): number | null {
  const trimmed = line.trim();
  const match = /^(?:(\d{1,2}):)?(\d{1,2}):(\d{2})$/.exec(trimmed);
  if (!match) return null;
  const hours = match[1] ? Number(match[1]) : 0;
  const mins = Number(match[2]);
  const secs = Number(match[3]);
  if (mins >= 60 || secs >= 60) return null;
  return hours * 3600 + mins * 60 + secs;
}

/**
 * Clean a user-pasted YouTube transcript (from YouTube's "Show transcript" panel),
 * slicing cleanly at 3:00 when timestamps are present and trimToThreeMin is enabled.
 */
export function cleanPastedTranscript(
  raw: string,
  options?: { trimToThreeMin?: boolean; maxChars?: number }
): string {
  const maxSeconds = options?.trimToThreeMin ? 180 : undefined;
  const maxChars = options?.maxChars ?? DEFAULT_MAX_TRANSCRIPT_CHARS;
  const lines = raw.replace(/\r\n/g, "\n").split("\n");
  const kept: string[] = [];
  let currentSec = 0;

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;

    // Case 1: standalone timestamp line (e.g. "0:14" or "03:05")
    const tsOnly = parseTimestampLineToSeconds(line);
    if (tsOnly !== null) {
      currentSec = tsOnly;
      continue;
    }

    // Case 2: inline leading timestamp (e.g. "0:14 Bonjour à tous")
    const inlineMatch = /^((?:\d{1,2}:)?\d{1,2}:\d{2})\s+(.+)$/.exec(line);
    let content = line;
    if (inlineMatch) {
      const parsed = parseTimestampLineToSeconds(inlineMatch[1]);
      if (parsed !== null) {
        currentSec = parsed;
        content = inlineMatch[2].trim();
      }
    }

    if (typeof maxSeconds === "number" && currentSec > maxSeconds) {
      break;
    }

    if (content) {
      kept.push(content);
    }
  }

  return kept.join(" ").replace(/\s+/g, " ").trim().slice(0, maxChars).trim();
}

/**
 * Parse a Supadata /v1/transcript JSON payload in either plain-text (`text=true`)
 * or timestamped segment array (`text=false`) format.
 */
export function parseSupadataTranscriptPayload(
  payload: unknown,
  options?: { maxSeconds?: number; maxChars?: number }
): { transcript: string; languageCode: string | null } {
  const maxSeconds = options?.maxSeconds;
  const maxChars = options?.maxChars ?? DEFAULT_MAX_TRANSCRIPT_CHARS;

  if (!payload || typeof payload !== "object") {
    return { transcript: "", languageCode: null };
  }

  const obj = payload as Record<string, unknown>;
  const languageCode =
    typeof obj.lang === "string" && obj.lang.trim().length > 0
      ? obj.lang.trim().toLowerCase()
      : null;

  if (typeof obj.content === "string") {
    const transcript = obj.content
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, maxChars)
      .trim();
    return { transcript, languageCode };
  }

  if (Array.isArray(obj.content)) {
    const parts: string[] = [];
    for (const chunk of obj.content) {
      if (!chunk || typeof chunk !== "object") continue;
      const seg = chunk as Record<string, unknown>;
      const rawText = typeof seg.text === "string" ? seg.text : "";
      const offsetMs = typeof seg.offset === "number" ? seg.offset : 0;
      if (
        typeof maxSeconds === "number" &&
        Number.isFinite(maxSeconds) &&
        maxSeconds > 0 &&
        Number.isFinite(offsetMs) &&
        offsetMs / 1000 > maxSeconds
      ) {
        continue;
      }
      const clean = rawText.replace(/\s+/g, " ").trim();
      if (clean) parts.push(clean);
    }
    return {
      transcript: parts.join(" ").slice(0, maxChars).trim(),
      languageCode,
    };
  }

  return { transcript: "", languageCode };
}

/**
 * Fetch an existing YouTube transcript via the official Supadata API (`mode=native`).
 * Uses strictly 1 credit per video (never triggers AI audio transcription) and
 * returns a typed failure reason so callers can fall back cleanly to manual paste.
 */
export async function fetchSupadataYoutubeTranscript(
  youtubeId: string,
  language: Language,
  options?: {
    apiKey?: string;
    maxSeconds?: number;
    maxChars?: number;
    fetchImpl?: typeof fetch;
  }
): Promise<YoutubeCaptionFetchResult> {
  const apiKey = (options?.apiKey ?? process.env.SUPADATA_API_KEY ?? "").trim();
  if (!apiKey) {
    return {
      available: false,
      transcript: "",
      languageCode: null,
      reason: "unavailable",
    };
  }

  const fetchImpl = options?.fetchImpl ?? fetch;
  const maxSeconds = options?.maxSeconds;
  const endpoint = new URL(SUPADATA_TRANSCRIPT_ENDPOINT);
  endpoint.searchParams.set("url", `https://www.youtube.com/watch?v=${youtubeId}`);
  endpoint.searchParams.set("lang", language === "JP" ? "ja" : "fr");
  endpoint.searchParams.set("mode", "native");
  endpoint.searchParams.set("text", maxSeconds ? "false" : "true");

  try {
    const res = await fetchImpl(endpoint.toString(), {
      method: "GET",
      headers: {
        "x-api-key": apiKey,
        Accept: "application/json",
      },
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
    });

    if (res.status === 206) {
      return {
        available: false,
        transcript: "",
        languageCode: null,
        source: "supadata",
        reason: "no_captions",
      };
    }

    if (res.status === 402 || res.status === 429) {
      return {
        available: false,
        transcript: "",
        languageCode: null,
        source: "supadata",
        reason: "quota_exceeded",
      };
    }

    if (!res.ok || res.status === 202) {
      return {
        available: false,
        transcript: "",
        languageCode: null,
        source: "supadata",
        reason: "unavailable",
      };
    }

    const data = (await res.json()) as unknown;
    const { transcript, languageCode } = parseSupadataTranscriptPayload(data, {
      maxSeconds,
      maxChars: options?.maxChars,
    });

    if (transcript.length < 40) {
      return {
        available: false,
        transcript,
        languageCode,
        source: "supadata",
        reason: "no_captions",
      };
    }

    return {
      available: true,
      transcript,
      languageCode,
      source: "supadata",
    };
  } catch {
    return {
      available: false,
      transcript: "",
      languageCode: null,
      source: "supadata",
      reason: "unavailable",
    };
  }
}

export function resolveYoutubeCaptionAvailability(
  tracks: YoutubeCaptionTrackInfo[],
  language?: Language
): YoutubeCaptionCheckResult {
  if (tracks.length === 0) {
    return { available: false, languageCode: null };
  }
  if (!language) {
    const hasJa = tracks.some((t) => t.languageCode === "ja" || t.languageCode.startsWith("ja-"));
    const hasFr = tracks.some((t) => t.languageCode === "fr" || t.languageCode.startsWith("fr-"));
    // Multi-subtitle videos with both ja and fr tracks cannot identify the video's primary
    // language from track order alone (e.g. JP video with fan-translated FR manual subs).
    if (hasJa && hasFr) {
      return { available: true, languageCode: null };
    }
  }
  const picked = pickBestCaptionTrack(tracks, language);
  if (!picked) {
    return { available: false, languageCode: null };
  }
  return { available: true, languageCode: picked.languageCode };
}

export async function checkYoutubeCaptionsAvailability(
  youtubeId: string,
  language?: Language,
  fetchImpl: typeof fetch = fetch
): Promise<YoutubeCaptionCheckResult> {
  const tracks = await fetchWatchPageCaptionTracks(youtubeId, fetchImpl);
  return resolveYoutubeCaptionAvailability(tracks, language);
}

export async function fetchWatchPageCaptionTracks(
  youtubeId: string,
  fetchImpl: typeof fetch = fetch
): Promise<YoutubeCaptionTrackInfo[]> {
  try {
    const res = await fetchImpl(`https://www.youtube.com/watch?v=${encodeURIComponent(youtubeId)}`, {
      method: "GET",
      headers: {
        "Accept-Language": "ja,fr,en",
      },
      cache: "no-store",
      signal: AbortSignal.timeout(4500),
    });
    if (!res.ok) return [];
    const html = await res.text();
    return extractCaptionTracksFromWatchHtml(html);
  } catch {
    return [];
  }
}

export async function fetchYoutubeCaptions(
  youtubeId: string,
  language: Language,
  options?: {
    maxSeconds?: number;
    fetchImpl?: typeof fetch;
    supadataApiKey?: string;
    allowSupadata?: boolean;
  }
): Promise<YoutubeCaptionFetchResult> {
  const fetchImpl = options?.fetchImpl ?? fetch;
  const tracks = await fetchWatchPageCaptionTracks(youtubeId, fetchImpl);
  const picked = pickBestCaptionTrack(tracks, language);

  if (picked) {
    try {
      const res = await fetchImpl(picked.baseUrl, {
        method: "GET",
        cache: "no-store",
        signal: AbortSignal.timeout(6000),
      });
      if (res.ok) {
        const xml = await res.text();
        const transcript = parseTimedTextXml(xml, {
          maxSeconds: options?.maxSeconds,
        });
        if (transcript.length >= 40) {
          return {
            available: true,
            transcript,
            languageCode: picked.languageCode,
            source: "youtube",
          };
        }
      }
    } catch {
      // Fall through to optional Supadata fallback
    }
  }

  const resolvedSupadataKey = (
    options?.supadataApiKey ??
    (options?.allowSupadata === false ? "" : process.env.SUPADATA_API_KEY ?? "")
  ).trim();

  if (resolvedSupadataKey) {
    return fetchSupadataYoutubeTranscript(youtubeId, language, {
      apiKey: resolvedSupadataKey,
      maxSeconds: options?.maxSeconds,
      fetchImpl,
    });
  }

  return {
    available: false,
    transcript: "",
    languageCode: picked?.languageCode ?? null,
    source: "youtube",
    reason: "no_captions",
  };
}
