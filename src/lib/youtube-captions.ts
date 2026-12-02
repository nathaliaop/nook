import type { Language } from "@/types/nook";

export interface YoutubeCaptionTrackInfo {
  baseUrl: string;
  languageCode: string;
  kind?: string;
}

export interface YoutubeCaptionCheckResult {
  available: boolean;
  languageCode: string | null;
}

export interface YoutubeCaptionFetchResult {
  available: boolean;
  transcript: string;
  languageCode: string | null;
}

const DEFAULT_MAX_TRANSCRIPT_CHARS = 8000;

const AMP_CHAR = String.fromCharCode(38);

function decodeXmlEntities(text: string): string {
  return text
    .replace(/\x26amp\x3b/g, AMP_CHAR)
    .replace(/\x26lt\x3b/g, "<")
    .replace(/\x26gt\x3b/g, ">")
    .replace(/\x26quot\x3b/g, '"')
    .replace(/\x26#39\x3b/g, "'")
    .replace(/\x26#(\d+)\x3b/g, (_, code) => {
      const n = Number(code);
      return Number.isFinite(n) ? String.fromCodePoint(n) : "";
    })
    .replace(/\x26#x([0-9a-fA-F]+)\x3b/g, (_, hex) => {
      const n = parseInt(hex, 16);
      return Number.isFinite(n) ? String.fromCodePoint(n) : "";
    });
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
  language: Language
): YoutubeCaptionTrackInfo | null {
  if (tracks.length === 0) return null;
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

  const textTagRe = /<text\b([^>]*)>([\s\S]*?)<\/text>/gi;
  let match: RegExpExecArray | null;
  while ((match = textTagRe.exec(xml)) !== null) {
    const attrs = match[1] ?? "";
    const body = match[2] ?? "";
    const startMatch = /\bstart="([^"]+)"/i.exec(attrs);
    const startSec = startMatch ? Number(startMatch[1]) : 0;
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
      }
      content = inlineMatch[2].trim();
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

export async function checkYoutubeCaptionsAvailability(
  youtubeId: string,
  language: Language,
  fetchImpl: typeof fetch = fetch
): Promise<YoutubeCaptionCheckResult> {
  const tracks = await fetchWatchPageCaptionTracks(youtubeId, fetchImpl);
  const picked = pickBestCaptionTrack(tracks, language);
  if (!picked) {
    return { available: false, languageCode: null };
  }
  return { available: true, languageCode: picked.languageCode };
}

async function fetchWatchPageCaptionTracks(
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
  options?: { maxSeconds?: number; fetchImpl?: typeof fetch }
): Promise<YoutubeCaptionFetchResult> {
  const fetchImpl = options?.fetchImpl ?? fetch;
  const tracks = await fetchWatchPageCaptionTracks(youtubeId, fetchImpl);
  const picked = pickBestCaptionTrack(tracks, language);
  if (!picked) {
    return { available: false, transcript: "", languageCode: null };
  }

  try {
    const res = await fetchImpl(picked.baseUrl, {
      method: "GET",
      cache: "no-store",
      signal: AbortSignal.timeout(6000),
    });
    if (!res.ok) {
      return { available: false, transcript: "", languageCode: picked.languageCode };
    }
    const xml = await res.text();
    const transcript = parseTimedTextXml(xml, {
      maxSeconds: options?.maxSeconds,
    });
    return {
      available: transcript.length >= 40,
      transcript,
      languageCode: picked.languageCode,
    };
  } catch {
    return { available: false, transcript: "", languageCode: picked.languageCode };
  }
}
