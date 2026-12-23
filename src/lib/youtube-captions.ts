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

export interface SubtitleWordTiming {
  text: string;
  startSec: number;
  endSec: number;
}

export interface SubtitleCue {
  startSec: number;
  durationSec: number;
  text: string;
  /** Optional inline bracket furigana version for Japanese cues (e.g. 動物[どうぶつ]). */
  rubyText?: string;
  /** Optional per-word timings when available from YouTube srv3 ASR captions. */
  words?: SubtitleWordTiming[];
}

export type CaptionTrackKind = "asr" | "manual" | "generated" | "unknown";

export type YoutubeDirectStatus =
  | "ok"
  | "blocked"
  | "no_tracks"
  | "error"
  | "skipped";

export interface YoutubeTimedCaptionsResult {
  available: boolean;
  cues: SubtitleCue[];
  languageCode: string | null;
  source: "cache" | "youtube" | "supadata";
  trackKind: CaptionTrackKind;
  ytDirectStatus: YoutubeDirectStatus;
  supadataMode?: "native" | "generate";
  creditsUsed: number;
  reason?: YoutubeCaptionFailureReason;
  /**
   * Set when a Supadata AI transcription job is still running at the caller's deadline.
   * Resume with `fetchSupadataTimedCaptions(..., { jobId })` instead of starting a new
   * (and newly billed) transcription.
   */
  pendingJobId?: string;
}

export interface SupadataAccountStatus {
  configured: boolean;
  plan: string | null;
  maxCredits: number | null;
  usedCredits: number | null;
  remainingCredits: number | null;
}

const DEFAULT_MAX_TRANSCRIPT_CHARS = 8000;
const SUPADATA_TRANSCRIPT_ENDPOINT = "https://api.supadata.ai/v1/transcript";
const SUPADATA_ME_ENDPOINT = "https://api.supadata.ai/v1/me";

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

function cleanCaptionSegmentText(raw: string): string {
  return decodeXmlEntities(raw.replace(/<[^>]+>/g, " "))
    .replace(CAPTION_RUBY_READING_RE, "")
    .replace(CAPTION_LINE_BREAK_RE, " ")
    .replace(CAPTION_FORMAT_TAG_RE, "")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Subtitle track selector for on-screen interactive subtitles.
 * Unlike `pickBestCaptionTrack` (which prefers manual tracks for quiz meaning),
 * subtitles can prefer YouTube's auto-generated (ASR) track so text matches speech verbatim.
 */
export function pickBestSubtitleTrack(
  tracks: YoutubeCaptionTrackInfo[],
  language: Language,
  options?: { preferAsr?: boolean }
): YoutubeCaptionTrackInfo | null {
  if (tracks.length === 0) return null;
  const preferAsr = options?.preferAsr ?? true;
  const targetPrefix = language === "JP" ? "ja" : "fr";
  const matchesTarget = (t: YoutubeCaptionTrackInfo) =>
    t.languageCode === targetPrefix || t.languageCode.startsWith(`${targetPrefix}-`);

  const targetAsr = tracks.find((t) => matchesTarget(t) && t.kind === "asr");
  const targetManual = tracks.find((t) => matchesTarget(t) && t.kind !== "asr");

  if (preferAsr) {
    if (targetAsr) return targetAsr;
    if (targetManual) return targetManual;
  } else {
    if (targetManual) return targetManual;
    if (targetAsr) return targetAsr;
  }

  return null;
}

/**
 * Parse timedtext XML (standard `<text>` or `fmt=srv3` `<p>` with optional `<s>` word offsets)
 * into ordered `SubtitleCue[]`.
 */
export function parseTimedTextXmlCues(
  xml: string,
  options?: { maxCues?: number; language?: Language }
): SubtitleCue[] {
  const maxCues = options?.maxCues ?? 1500;
  const language = options?.language;
  const cues: SubtitleCue[] = [];

  // 1. Try YouTube srv3 format (<p t="ms" d="ms">...<s t="offsetMs">word</s>...</p>)
  const pTagRe = /<p(?=[\s/>])([^>]*?)(?:\/>|>([\s\S]*?)<\/p\s*>)/gi;
  let pMatch: RegExpExecArray | null;
  while ((pMatch = pTagRe.exec(xml)) !== null) {
    if (pMatch[2] === undefined) continue;
    const attrs = pMatch[1] ?? "";
    const body = pMatch[2];
    const tMatch = /(?:^|\s)t\s*=\s*(?:"([^"]+)"|'([^']+)')/i.exec(attrs);
    const dMatch = /(?:^|\s)d\s*=\s*(?:"([^"]+)"|'([^']+)')/i.exec(attrs);
    const startMs = tMatch ? Number(tMatch[1] ?? tMatch[2]) : NaN;
    if (!Number.isFinite(startMs) || startMs < 0) continue;
    const durMsRaw = dMatch ? Number(dMatch[1] ?? dMatch[2]) : NaN;
    const startSec = startMs / 1000;
    const durationSec =
      Number.isFinite(durMsRaw) && durMsRaw > 0 ? durMsRaw / 1000 : 2.5;

    const words: SubtitleWordTiming[] = [];
    const sTagRe = /<s(?=[\s/>])([^>]*?)(?:\/>|>([\s\S]*?)<\/s\s*>)/gi;
    let sMatch: RegExpExecArray | null;
    while ((sMatch = sTagRe.exec(body)) !== null) {
      if (sMatch[2] === undefined) continue;
      const sAttrs = sMatch[1] ?? "";
      const offMatch = /(?:^|\s)t\s*=\s*(?:"([^"]+)"|'([^']+)')/i.exec(sAttrs);
      const offMs = offMatch ? Number(offMatch[1] ?? offMatch[2]) : 0;
      const wText = cleanCaptionSegmentText(sMatch[2]);
      if (!wText) continue;
      const wStart = startSec + (Number.isFinite(offMs) && offMs >= 0 ? offMs / 1000 : 0);
      words.push({ text: wText, startSec: wStart, endSec: startSec + durationSec });
    }
    for (let i = 0; i < words.length - 1; i++) {
      words[i].endSec = Math.max(words[i].startSec + 0.05, words[i + 1].startSec);
    }

    const joinedRaw =
      words.length > 0
        ? language === "JP"
          ? words.map((w) => w.text).join("").trim()
          : words.map((w) => w.text).join(" ").replace(/\s+/g, " ").trim()
        : cleanCaptionSegmentText(body);
    const text = language === "FR" ? normalizeFrenchAsrSpacing(joinedRaw) : joinedRaw;
    if (!text) continue;

    cues.push({
      startSec,
      durationSec,
      text,
      ...(words.length > 0 ? { words } : {}),
    });
    if (cues.length >= maxCues) break;
  }

  if (cues.length > 0) {
    return cues.sort((a, b) => a.startSec - b.startSec);
  }

  // 2. Fallback: classic timedtext XML (<text start="sec" dur="sec">...</text>)
  const textTagRe = /<text(?=[\s/>])([^>]*?)(?:\/>|>([\s\S]*?)<\/text\s*>)/gi;
  let match: RegExpExecArray | null;
  while ((match = textTagRe.exec(xml)) !== null) {
    if (match[2] === undefined) continue;
    const attrs = match[1] ?? "";
    const body = match[2];
    const startMatch = /(?:^|\s)start\s*=\s*(?:"([^"]+)"|'([^']+)')/i.exec(attrs);
    const durMatch = /(?:^|\s)dur\s*=\s*(?:"([^"]+)"|'([^']+)')/i.exec(attrs);
    const startSec = startMatch ? Number(startMatch[1] ?? startMatch[2]) : NaN;
    if (!Number.isFinite(startSec) || startSec < 0) continue;
    const durRaw = durMatch ? Number(durMatch[1] ?? durMatch[2]) : NaN;
    const durationSec = Number.isFinite(durRaw) && durRaw > 0 ? durRaw : 2.5;
    const rawText = cleanCaptionSegmentText(body);
    const text = language === "FR" ? normalizeFrenchAsrSpacing(rawText) : rawText;
    if (!text) continue;
    cues.push({ startSec, durationSec, text });
    if (cues.length >= maxCues) break;
  }

  return cues.sort((a, b) => a.startSec - b.startSec);
}

export function normalizeFrenchAsrSpacing(text: string): string {
  return text
    .replace(/(\p{L})\s+(['’])(?=\p{L})/gu, "$1$2")
    .replace(/(\p{L})\s+-(?=\p{L})/gu, "$1-");
}

/**
 * Drop short Whisper/ASR chunk-boundary ghost cues that sit completely inside an
 * earlier cue's timespan (e.g. a 1.0s overlapping hallucination nested inside a 5s cue,
 * which would otherwise hijack active-cue rendering and leave several seconds blank).
 */
export function dropSubsumedOverlapCues(cues: SubtitleCue[]): SubtitleCue[] {
  if (cues.length <= 1) return cues;
  const sorted = [...cues].sort(
    (a, b) => a.startSec - b.startSec || b.durationSec - a.durationSec
  );
  const kept: SubtitleCue[] = [];
  for (const cue of sorted) {
    const prev = kept[kept.length - 1];
    if (prev) {
      const prevEnd = prev.startSec + prev.durationSec;
      const curEnd = cue.startSec + cue.durationSec;
      if (
        cue.startSec >= prev.startSec &&
        curEnd <= prevEnd + 0.15 &&
        cue.durationSec <= prev.durationSec * 0.6
      ) {
        continue;
      }
    }
    kept.push(cue);
  }
  return kept;
}

/**
 * Parse a Supadata `/v1/transcript?text=false` JSON payload into timed `SubtitleCue[]`.
 */
export function parseSupadataTimedCues(
  payload: unknown,
  options?: { maxCues?: number; language?: Language }
): { cues: SubtitleCue[]; languageCode: string | null } {
  const maxCues = options?.maxCues ?? 1500;
  if (!payload || typeof payload !== "object") {
    return { cues: [], languageCode: null };
  }
  const obj = payload as Record<string, unknown>;
  const languageCode =
    typeof obj.lang === "string" && obj.lang.trim().length > 0
      ? obj.lang.trim().toLowerCase()
      : null;

  if (!Array.isArray(obj.content)) {
    return { cues: [], languageCode };
  }

  const isFrench = options?.language === "FR" || Boolean(languageCode?.startsWith("fr"));

  const cues: SubtitleCue[] = [];
  for (const chunk of obj.content) {
    if (!chunk || typeof chunk !== "object") continue;
    const seg = chunk as Record<string, unknown>;
    const rawText = typeof seg.text === "string" ? seg.text : "";
    let text = decodeXmlEntities(rawText)
      .replace(CAPTION_LINE_BREAK_RE, " ")
      .replace(CAPTION_FORMAT_TAG_RE, "")
      .replace(/\s+/g, " ")
      .trim();
    if (isFrench && text) {
      text = normalizeFrenchAsrSpacing(text);
    }
    if (!text) continue;
    const offsetMs = typeof seg.offset === "number" && Number.isFinite(seg.offset) ? seg.offset : 0;
    const durationMs =
      typeof seg.duration === "number" && Number.isFinite(seg.duration) && seg.duration > 0
        ? seg.duration
        : 2500;
    cues.push({
      startSec: Math.max(0, offsetMs / 1000),
      durationSec: durationMs / 1000,
      text,
    });
    if (cues.length >= maxCues) break;
  }

  return {
    cues: dropSubsumedOverlapCues(cues),
    languageCode,
  };
}

/**
 * Heuristically classify whether Supadata `native` captions came from YouTube's
 * auto-generated (ASR) track or an uploaded manual track.
 * ASR tracks typically have very sparse punctuation and few capitalized line starts.
 */
export function inferCaptionTrackKind(
  cues: SubtitleCue[],
  language: Language
): CaptionTrackKind {
  if (cues.length === 0) return "unknown";
  const all = cues.map((c) => c.text).join(" ");
  if (language === "JP") {
    const jpPunct = (all.match(/[。、！？?!]/g) ?? []).length;
    const chars = all.replace(/\s+/g, "").length;
    if (chars < 30) return "unknown";
    return jpPunct / chars < 0.015 ? "asr" : "manual";
  }

  const words = all.split(/\s+/).filter(Boolean).length;
  if (words < 12) return "unknown";
  const punct = (all.match(/[.?!;:]/g) ?? []).length;
  const punctPer100 = (punct / words) * 100;
  const capStarts = cues.filter((c) => /^[A-ZÀ-Ý]/.test(c.text.trim())).length;
  const capRatio = capStarts / cues.length;

  if (punctPer100 < 2.2 && capRatio < 0.35) return "asr";
  if (punctPer100 >= 3.5 || capRatio >= 0.55) return "manual";
  return "unknown";
}

export async function fetchWatchPageCaptionTracksWithStatus(
  youtubeId: string,
  fetchImpl: typeof fetch = fetch
): Promise<{ tracks: YoutubeCaptionTrackInfo[]; ytDirectStatus: YoutubeDirectStatus }> {
  try {
    const res = await fetchImpl(`https://www.youtube.com/watch?v=${encodeURIComponent(youtubeId)}`, {
      method: "GET",
      headers: {
        "Accept-Language": "ja,fr,en",
      },
      cache: "no-store",
      signal: AbortSignal.timeout(2500),
    });
    if (!res.ok) {
      return { tracks: [], ytDirectStatus: res.status === 429 || res.status === 403 ? "blocked" : "error" };
    }
    const html = await res.text();
    if (/"status"\s*:\s*"LOGIN_REQUIRED"/i.test(html)) {
      return { tracks: [], ytDirectStatus: "blocked" };
    }
    const tracks = extractCaptionTracksFromWatchHtml(html);
    return {
      tracks,
      ytDirectStatus: tracks.length > 0 ? "ok" : "no_tracks",
    };
  } catch {
    return { tracks: [], ytDirectStatus: "error" };
  }
}

/**
 * Fetch live Supadata plan & monthly credit balance via GET /v1/me (0 credits).
 */
export async function fetchSupadataAccountStatus(
  apiKey?: string,
  fetchImpl: typeof fetch = fetch
): Promise<SupadataAccountStatus> {
  const resolvedKey = (apiKey ?? process.env.SUPADATA_API_KEY ?? "").trim();
  if (!resolvedKey) {
    return {
      configured: false,
      plan: null,
      maxCredits: null,
      usedCredits: null,
      remainingCredits: null,
    };
  }

  try {
    const res = await fetchImpl(SUPADATA_ME_ENDPOINT, {
      method: "GET",
      headers: {
        "x-api-key": resolvedKey,
        Accept: "application/json",
      },
      cache: "no-store",
      signal: AbortSignal.timeout(8_000),
    });
    if (!res.ok) {
      return {
        configured: true,
        plan: null,
        maxCredits: null,
        usedCredits: null,
        remainingCredits: null,
      };
    }
    const json = (await res.json()) as {
      plan?: unknown;
      maxCredits?: unknown;
      usedCredits?: unknown;
    };
    const maxCredits =
      typeof json.maxCredits === "number" && Number.isFinite(json.maxCredits)
        ? json.maxCredits
        : null;
    const usedCredits =
      typeof json.usedCredits === "number" && Number.isFinite(json.usedCredits)
        ? json.usedCredits
        : null;
    const remainingCredits =
      maxCredits !== null && usedCredits !== null
        ? Math.max(0, maxCredits - usedCredits)
        : null;
    return {
      configured: true,
      plan: typeof json.plan === "string" ? json.plan : null,
      maxCredits,
      usedCredits,
      remainingCredits,
    };
  } catch {
    return {
      configured: true,
      plan: null,
      maxCredits: null,
      usedCredits: null,
      remainingCredits: null,
    };
  }
}

function estimateGenerateCredits(cues: SubtitleCue[]): number {
  if (cues.length === 0) return 2;
  const last = cues[cues.length - 1];
  const totalSec = last.startSec + last.durationSec;
  const mins = Math.max(1, Math.ceil(totalSec / 60));
  return mins * 2;
}

/** Default wall-clock budget for one Supadata `generate` call inside a single route invocation. */
export const SUPADATA_GENERATE_DEFAULT_BUDGET_MS = 110_000;
const SUPADATA_NATIVE_TIMEOUT_MS = 15_000;
const SUPADATA_POLL_INTERVAL_MS = 1_500;

export async function fetchSupadataTimedCaptions(
  youtubeId: string,
  language: Language,
  options?: {
    apiKey?: string;
    mode?: "native" | "generate";
    ytDirectStatus?: YoutubeDirectStatus;
    fetchImpl?: typeof fetch;
    /**
     * Absolute epoch ms by which this call must return. Supadata answers short `generate`
     * requests synchronously and can take up to ~100s; aborting early still bills the full
     * transcription, so the request is kept open until this deadline.
     */
    deadlineAt?: number;
    /** Resume polling an already-started Supadata job instead of starting a new one. */
    jobId?: string;
    /** Injectable clock and sleep for tests. */
    now?: () => number;
    sleep?: (ms: number) => Promise<void>;
  }
): Promise<YoutubeTimedCaptionsResult> {
  const mode = options?.mode ?? "native";
  const ytDirectStatus = options?.ytDirectStatus ?? "skipped";
  const apiKey = (options?.apiKey ?? process.env.SUPADATA_API_KEY ?? "").trim();
  const now = options?.now ?? (() => Date.now());
  const sleep =
    options?.sleep ?? ((ms: number) => new Promise<void>((r) => setTimeout(r, ms)));
  const deadlineAt =
    options?.deadlineAt ??
    now() + (mode === "generate" ? SUPADATA_GENERATE_DEFAULT_BUDGET_MS : SUPADATA_NATIVE_TIMEOUT_MS);

  const fail = (
    reason: YoutubeCaptionFailureReason,
    creditsUsed = 0,
    extra?: Partial<YoutubeTimedCaptionsResult>
  ): YoutubeTimedCaptionsResult => ({
    available: false,
    cues: [],
    languageCode: null,
    source: "supadata",
    trackKind: "unknown",
    ytDirectStatus,
    supadataMode: mode,
    creditsUsed,
    reason,
    ...extra,
  });

  if (!apiKey) return fail("unavailable");

  const fetchImpl = options?.fetchImpl ?? fetch;
  const headers = { "x-api-key": apiKey, Accept: "application/json" };

  const pollJob = async (
    jobId: string
  ): Promise<{ payload: unknown } | { result: YoutubeTimedCaptionsResult }> => {
    while (now() + SUPADATA_POLL_INTERVAL_MS < deadlineAt) {
      await sleep(SUPADATA_POLL_INTERVAL_MS);
      let pollRes: Response;
      try {
        pollRes = await fetchImpl(`${SUPADATA_TRANSCRIPT_ENDPOINT}/${encodeURIComponent(jobId)}`, {
          method: "GET",
          headers,
          cache: "no-store",
          signal: AbortSignal.timeout(8_000),
        });
      } catch {
        continue;
      }
      // Job results expire 1 hour after completion; a missing job cannot be resumed.
      if (pollRes.status === 404) return { result: fail("unavailable") };
      if (!pollRes.ok) continue;
      const pollJson = (await pollRes.json().catch(() => null)) as Record<string, unknown> | null;
      if (!pollJson) continue;
      if (pollJson.status === "failed") return { result: fail("unavailable") };
      if (pollJson.status === "completed" || Array.isArray(pollJson.content)) {
        return { payload: pollJson };
      }
    }
    // Still queued or active: hand the job id back so the next request resumes it for free.
    return { result: fail("unavailable", 0, { pendingJobId: jobId }) };
  };

  let payload: unknown = null;

  try {
    const resumeJobId = options?.jobId?.trim();
    if (resumeJobId) {
      const polled = await pollJob(resumeJobId);
      if ("result" in polled) return polled.result;
      payload = polled.payload;
    } else {
      const endpoint = new URL(SUPADATA_TRANSCRIPT_ENDPOINT);
      endpoint.searchParams.set("url", `https://www.youtube.com/watch?v=${youtubeId}`);
      // Supadata ignores `lang` in generate mode (it transcribes the video's own audio language).
      if (mode === "native") {
        endpoint.searchParams.set("lang", language === "JP" ? "ja" : "fr");
      }
      endpoint.searchParams.set("mode", mode);
      endpoint.searchParams.set("text", "false");

      const initialTimeoutMs = Math.max(5_000, deadlineAt - now());
      const res = await fetchImpl(endpoint.toString(), {
        method: "GET",
        headers,
        cache: "no-store",
        signal: AbortSignal.timeout(initialTimeoutMs),
      });

      if (res.status === 206) {
        return fail("no_captions", mode === "native" ? 1 : 0);
      }
      if (res.status === 402 || res.status === 429) {
        return fail("quota_exceeded");
      }

      if (res.status === 202) {
        const jobData = (await res.json().catch(() => null)) as { jobId?: unknown } | null;
        const jobId = typeof jobData?.jobId === "string" ? jobData.jobId.trim() : "";
        if (!jobId) return fail("unavailable");
        const polled = await pollJob(jobId);
        if ("result" in polled) return polled.result;
        payload = polled.payload;
      } else if (!res.ok) {
        return fail("unavailable");
      } else {
        payload = (await res.json()) as unknown;
      }
    }

    const { cues, languageCode } = parseSupadataTimedCues(payload, { language });
    if (cues.length === 0) {
      return fail("no_captions", mode === "native" ? 1 : 0, { languageCode });
    }

    const trackKind: CaptionTrackKind =
      mode === "generate" ? "generated" : inferCaptionTrackKind(cues, language);
    const creditsUsed = mode === "generate" ? estimateGenerateCredits(cues) : 1;

    return {
      available: true,
      cues,
      languageCode,
      source: "supadata",
      trackKind,
      ytDirectStatus,
      supadataMode: mode,
      creditsUsed,
    };
  } catch {
    return fail("unavailable");
  }
}

/**
 * Fetch timed subtitle cues for interactive Watch playback.
 * When `mode` is `"auto"` (default), tries YouTube direct first (preferring the
 * auto-generated ASR track so words match speech verbatim), then falls back to Supadata `native`.
 * When `mode` is `"generate"`, asks Supadata AI transcription directly for verbatim punctuated cues.
 */
export async function fetchYoutubeTimedCaptions(
  youtubeId: string,
  language: Language,
  options?: {
    mode?: "auto" | "generate";
    preferAsr?: boolean;
    supadataApiKey?: string;
    allowSupadata?: boolean;
    fetchImpl?: typeof fetch;
    /** Generate mode only: absolute epoch ms by which Supadata must answer or hand back a job id. */
    deadlineAt?: number;
    /** Generate mode only: resume an already-started Supadata job. */
    jobId?: string;
  }
): Promise<YoutubeTimedCaptionsResult> {
  const fetchImpl = options?.fetchImpl ?? fetch;
  const mode = options?.mode ?? "auto";
  const preferAsr = options?.preferAsr ?? true;

  const resolvedSupadataKey = (
    options?.supadataApiKey ??
    (options?.allowSupadata === false ? "" : process.env.SUPADATA_API_KEY ?? "")
  ).trim();

  if (mode === "generate") {
    return fetchSupadataTimedCaptions(youtubeId, language, {
      apiKey: resolvedSupadataKey,
      mode: "generate",
      ytDirectStatus: "skipped",
      fetchImpl,
      deadlineAt: options?.deadlineAt,
      jobId: options?.jobId,
    });
  }

  const { tracks, ytDirectStatus } = await fetchWatchPageCaptionTracksWithStatus(
    youtubeId,
    fetchImpl
  );
  const picked = pickBestSubtitleTrack(tracks, language, { preferAsr });

  if (picked) {
    try {
      // Request fmt=srv3 when ASR so YouTube includes per-word offsets when available
      const cueUrl = new URL(picked.baseUrl);
      if (picked.kind === "asr" && !cueUrl.searchParams.has("fmt")) {
        cueUrl.searchParams.set("fmt", "srv3");
      }
      const res = await fetchImpl(cueUrl.toString(), {
        method: "GET",
        cache: "no-store",
        signal: AbortSignal.timeout(2500),
      });
      if (res.ok) {
        const xml = await res.text();
        const cues = parseTimedTextXmlCues(xml, { language });
        if (cues.length > 0) {
          return {
            available: true,
            cues,
            languageCode: picked.languageCode,
            source: "youtube",
            trackKind: picked.kind === "asr" ? "asr" : "manual",
            ytDirectStatus: "ok",
            creditsUsed: 0,
          };
        }
      }
    } catch {
      // Fall through to Supadata
    }
  }

  if (resolvedSupadataKey) {
    return fetchSupadataTimedCaptions(youtubeId, language, {
      apiKey: resolvedSupadataKey,
      mode: "native",
      ytDirectStatus,
      fetchImpl,
    });
  }

  return {
    available: false,
    cues: [],
    languageCode: picked?.languageCode ?? null,
    source: "youtube",
    trackKind: "unknown",
    ytDirectStatus,
    creditsUsed: 0,
    reason: "no_captions",
  };
}
