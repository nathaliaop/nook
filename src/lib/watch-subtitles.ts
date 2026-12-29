import {
  extractInlineFuriganaReading,
  segmentChatWords,
  stripInlineFurigana,
} from "@/lib/chat-word-segments";
import {
  jpReadingMatchesFurigana,
  type WordDefinitionEntry,
} from "@/lib/reading-helpers";
import { isPreprocessGlossStopword } from "@/lib/gloss-stopwords";
import { normalizeCardDefinition } from "@/lib/typography";
import type { CaptionTrackKind, SubtitleCue } from "@/lib/youtube-captions";
import type { Language, StudyItem } from "@/types/nook";

export const WATCH_CAPTIONS_CACHE_PREFIX = "nook_watch_captions_v1_";
export const WATCH_HIGHLIGHT_STORAGE_KEY = "nook_watch_subtitle_highlight_v1";
export const WATCH_HOVER_PAUSE_STORAGE_KEY = "nook_watch_hover_pause_v1";
export const WATCH_SUBTITLE_SIZE_STORAGE_KEY = "nook_watch_subtitle_size_v1";
export type WatchSubtitleSize = "sm" | "md" | "lg";
const SHARED_LOOKUP_CACHE_KEY = "nook_reading_lookup_cache_v3";
const MAX_SHARED_LOOKUPS = 250;

export interface WatchWordGloss {
  word: string;
  baseWord: string;
  reading?: string;
  meaningEn: string;
  meaningPt: string;
  level?: string;
}

export interface CachedClientWatchCaptions {
  cues: SubtitleCue[];
  source: "cache" | "youtube" | "supadata";
  trackKind: CaptionTrackKind;
  languageCode: string | null;
  furiganaReady: boolean;
  proofreadReady?: boolean;
  wordGlosses?: WatchWordGloss[];
  cachedAt: string;
}

export interface SubtitleToken {
  text: string;
  cleanText: string;
  readingHint?: string;
  isWord: boolean;
  wordIndex: number;
}

export function formatSubtitleTimestamp(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const total = Math.floor(seconds);
  const hrs = Math.floor(total / 3600);
  const mins = Math.floor((total % 3600) / 60);
  const secs = total % 60;
  if (hrs > 0) {
    return `${hrs}:${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  }
  return `${mins}:${String(secs).padStart(2, "0")}`;
}

/**
 * Find the cue active at `currentTimeSec`.
 * Bridges tiny gaps (<= 0.4s) between consecutive cues so the subtitle bar does not flicker.
 */
export function findActiveCueIndex(
  cues: SubtitleCue[],
  currentTimeSec: number
): number {
  if (cues.length === 0 || !Number.isFinite(currentTimeSec)) return -1;
  if (currentTimeSec < cues[0].startSec - 0.15) return -1;

  // Binary search for the last cue with startSec <= currentTimeSec
  let lo = 0;
  let hi = cues.length - 1;
  let candidate = 0;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (cues[mid].startSec <= currentTimeSec) {
      candidate = mid;
      lo = mid + 1;
    } else {
      hi = mid - 1;
    }
  }

  const cue = cues[candidate];
  const next = cues[candidate + 1];
  const naturalEnd = cue.startSec + Math.max(0.4, cue.durationSec);
  const effectiveEnd = next
    ? next.startSec - naturalEnd <= 0.4
      ? next.startSec
      : Math.min(naturalEnd, next.startSec)
    : naturalEnd + 0.5;

  if (currentTimeSec <= effectiveEnd) {
    return candidate;
  }
  return -1;
}

export function splitSubtitleCueTokens(
  cue: SubtitleCue,
  language: Language
): SubtitleToken[] {
  const raw = language === "JP" && cue.rubyText ? cue.rubyText : cue.text;
  const segments = segmentChatWords(raw, language);
  let wordIndex = 0;
  return segments.map((seg) => {
    const cleanText =
      language === "JP" ? stripInlineFurigana(seg.text).trim() : seg.text.trim();
    const readingHint =
      language === "JP" ? extractInlineFuriganaReading(seg.text) : undefined;
    if (seg.isWord && cleanText.length > 0) {
      return {
        text: seg.text,
        cleanText,
        ...(readingHint ? { readingHint } : {}),
        isWord: true,
        wordIndex: wordIndex++,
      };
    }
    return {
      text: seg.text,
      cleanText,
      isWord: false,
      wordIndex: -1,
    };
  });
}

/**
 * Resolve which word index in `tokens` is currently being spoken.
 * Prefers exact per-word timestamps from YouTube srv3 ASR when available,
 * otherwise interpolates proportionally by character length across the cue duration.
 */
export function findActiveWordIndex(
  cue: SubtitleCue,
  tokens: SubtitleToken[],
  currentTimeSec: number,
  nextCueStartSec?: number
): number {
  const wordTokens = tokens.filter((t) => t.isWord);
  if (wordTokens.length === 0 || !Number.isFinite(currentTimeSec)) return -1;
  if (currentTimeSec < cue.startSec - 0.05) return -1;

  // 1. Exact YouTube srv3 per-word timings when present and aligned
  if (cue.words && cue.words.length > 0) {
    const exactWords = cue.words;
    let wIdx = 0;
    for (let i = 0; i < exactWords.length; i++) {
      if (currentTimeSec >= exactWords[i].startSec - 0.03) {
        wIdx = i;
      } else {
        break;
      }
    }
    // Map proportionally when tokenizer splits punctuation/apostrophes slightly differently
    if (exactWords.length === wordTokens.length) {
      return wordTokens[wIdx]?.wordIndex ?? -1;
    }
    const ratio = exactWords.length > 1 ? wIdx / (exactWords.length - 1) : 0;
    const mapped = Math.min(
      wordTokens.length - 1,
      Math.max(0, Math.round(ratio * (wordTokens.length - 1)))
    );
    return wordTokens[mapped]?.wordIndex ?? -1;
  }

  // 2. Character-weighted interpolation across the cue span
  const naturalEnd = cue.startSec + Math.max(0.4, cue.durationSec);
  const cueEnd =
    typeof nextCueStartSec === "number" && nextCueStartSec > cue.startSec
      ? Math.min(naturalEnd, nextCueStartSec)
      : naturalEnd;
  const span = Math.max(0.25, cueEnd - cue.startSec);
  const progress = Math.min(0.999, Math.max(0, (currentTimeSec - cue.startSec) / span));

  const weights = wordTokens.map((t) => Math.max(1, t.cleanText.length));
  const totalWeight = weights.reduce((a, b) => a + b, 0);
  const targetWeight = progress * totalWeight;

  let acc = 0;
  for (let i = 0; i < wordTokens.length; i++) {
    acc += weights[i];
    if (targetWeight <= acc) {
      return wordTokens[i].wordIndex;
    }
  }
  return wordTokens[wordTokens.length - 1].wordIndex;
}

/**
 * Extract unique content words from timed subtitle cues using the exact same word tokenizer
 * used on hover/tap so preprocessed gloss keys match 1:1 with user lookups.
 */
export function extractUniqueWatchWordsForGlossing(
  cues: SubtitleCue[],
  language: Language,
  maxWords = 260
): Array<{ word: string; readingHint?: string; sampleSentence: string }> {
  const seen = new Set<string>();
  const result: Array<{ word: string; readingHint?: string; sampleSentence: string }> = [];

  for (const cue of cues) {
    const sampleSentence = cue.text.replace(/\s+/g, " ").trim().slice(0, 140);
    const tokens = splitSubtitleCueTokens(cue, language);
    for (const token of tokens) {
      if (!token.isWord) continue;
      const clean = token.cleanText.trim();
      if (!clean || /^\d+$/.test(clean)) continue;
      if (isPreprocessGlossStopword(clean, language)) continue;
      const key = clean.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      result.push({
        word: clean,
        ...(token.readingHint ? { readingHint: token.readingHint } : {}),
        sampleSentence,
      });
      if (result.length >= maxWords) return result;
    }
  }

  return result;
}

function sanitizeCachedWatchWordGlosses(raw: unknown): WatchWordGloss[] | undefined {
  if (!Array.isArray(raw)) return undefined;
  const out: WatchWordGloss[] = [];
  for (const item of raw) {
    if (!item || typeof item !== "object") continue;
    const obj = item as Record<string, unknown>;
    const word = typeof obj.word === "string" ? obj.word.trim().toLowerCase() : "";
    const baseWord = typeof obj.baseWord === "string" ? obj.baseWord.trim() : "";
    const reading = typeof obj.reading === "string" && obj.reading.trim() ? obj.reading.trim() : undefined;
    const meaningEn = typeof obj.meaningEn === "string" ? obj.meaningEn.trim() : "";
    const meaningPt = typeof obj.meaningPt === "string" ? obj.meaningPt.trim() : "";
    const level = typeof obj.level === "string" && obj.level.trim() ? obj.level.trim() : undefined;
    if (!word || (!meaningEn && !meaningPt)) continue;
    out.push({
      word,
      baseWord: baseWord || word,
      ...(reading ? { reading } : {}),
      meaningEn: meaningEn || meaningPt,
      meaningPt: meaningPt || meaningEn,
      ...(level ? { level } : {}),
    });
  }
  return out.length > 0 ? out : undefined;
}

// In-flight shelf caption prewarms keyed by `${language}:${youtubeId}`. Opening a video while
// its prewarm request is still running joins that request instead of sending a second
// (potentially paid Supadata) /api/watch/captions call that may land on another instance.
const inflightWatchCaptionPrewarms = new Map<string, Promise<void>>();

export function getWatchCaptionPrewarmKey(youtubeId: string, language: Language): string {
  return `${language}:${youtubeId}`;
}

export function trackWatchCaptionPrewarm(key: string, work: Promise<void>): Promise<void> {
  const tracked = work.catch(() => undefined).finally(() => {
    if (inflightWatchCaptionPrewarms.get(key) === tracked) {
      inflightWatchCaptionPrewarms.delete(key);
    }
  });
  inflightWatchCaptionPrewarms.set(key, tracked);
  return tracked;
}

export function getInflightWatchCaptionPrewarm(key: string): Promise<void> | null {
  return inflightWatchCaptionPrewarms.get(key) ?? null;
}

export function loadCachedWatchCaptions(
  youtubeId: string,
  language: Language
): CachedClientWatchCaptions | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(
      `${WATCH_CAPTIONS_CACHE_PREFIX}${language}_${youtubeId}`
    );
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<CachedClientWatchCaptions>;
    if (!Array.isArray(parsed.cues) || parsed.cues.length === 0) return null;
    const wordGlosses = sanitizeCachedWatchWordGlosses(parsed.wordGlosses);
    return {
      cues: parsed.cues,
      source: parsed.source === "youtube" || parsed.source === "supadata" ? parsed.source : "cache",
      trackKind:
        parsed.trackKind === "asr" ||
        parsed.trackKind === "manual" ||
        parsed.trackKind === "generated"
          ? parsed.trackKind
          : "unknown",
      languageCode: typeof parsed.languageCode === "string" ? parsed.languageCode : null,
      furiganaReady: Boolean(parsed.furiganaReady),
      proofreadReady: Boolean(parsed.proofreadReady),
      ...(wordGlosses ? { wordGlosses } : {}),
      cachedAt: typeof parsed.cachedAt === "string" ? parsed.cachedAt : new Date().toISOString(),
    };
  } catch {
    return null;
  }
}

/**
 * Safely apply sparse ASR typo fixes (e.g. `falaines` -> `phalènes`) to subtitle cues while
 * preserving timestamps and rejecting hallucinated/truncated rewrites.
 */
export function applyWatchCaptionProofreadFixes(
  cues: SubtitleCue[],
  fixes: ReadonlyMap<number, string>
): { cues: SubtitleCue[]; changedIndices: number[] } {
  if (fixes.size === 0 || cues.length === 0) {
    return { cues, changedIndices: [] };
  }
  const changedIndices: number[] = [];
  const nextCues = cues.map((cue, idx) => {
    const rawFix = fixes.get(idx);
    if (typeof rawFix !== "string") return cue;
    const fixed = rawFix.replace(/\s+/g, " ").trim();
    const orig = cue.text.replace(/\s+/g, " ").trim();
    if (!fixed || fixed === orig) return cue;
    // Reject dramatic length shifts so the model cannot drop or invent clauses
    const minLen = Math.max(1, Math.floor(orig.length * 0.6));
    const maxLen = Math.max(orig.length + 6, Math.ceil(orig.length * 1.45));
    if (fixed.length < minLen || fixed.length > maxLen) return cue;

    let nextWords = cue.words;
    if (Array.isArray(cue.words) && cue.words.length > 0) {
      const splitFixed = fixed.split(/\s+/).filter(Boolean);
      if (splitFixed.length === cue.words.length) {
        nextWords = cue.words.map((w, wIdx) => ({ ...w, text: splitFixed[wIdx] }));
      } else {
        nextWords = undefined;
      }
    }

    changedIndices.push(idx);
    const updated: SubtitleCue = {
      startSec: cue.startSec,
      durationSec: cue.durationSec,
      text: fixed,
      ...(nextWords ? { words: nextWords } : {}),
    };
    return updated;
  });

  return {
    cues: changedIndices.length > 0 ? nextCues : cues,
    changedIndices,
  };
}

export function saveCachedWatchCaptions(
  youtubeId: string,
  language: Language,
  data: CachedClientWatchCaptions
): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      `${WATCH_CAPTIONS_CACHE_PREFIX}${language}_${youtubeId}`,
      JSON.stringify(data)
    );
  } catch {
    // Ignore localStorage quota errors
  }
}

export function loadWatchHighlightEnabled(): boolean {
  if (typeof window === "undefined") return true;
  try {
    const raw = window.localStorage.getItem(WATCH_HIGHLIGHT_STORAGE_KEY);
    if (raw === "false" || raw === "0") return false;
    return true;
  } catch {
    return true;
  }
}

export function saveWatchHighlightEnabled(enabled: boolean): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(WATCH_HIGHLIGHT_STORAGE_KEY, enabled ? "true" : "false");
  } catch {
    // Ignore storage errors
  }
}

export function loadWatchHoverPauseEnabled(): boolean {
  if (typeof window === "undefined") return true;
  try {
    const raw = window.localStorage.getItem(WATCH_HOVER_PAUSE_STORAGE_KEY);
    if (raw === "false" || raw === "0") return false;
    return true;
  } catch {
    return true;
  }
}

export function saveWatchHoverPauseEnabled(enabled: boolean): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(WATCH_HOVER_PAUSE_STORAGE_KEY, enabled ? "true" : "false");
  } catch {
    // Ignore storage errors
  }
}

export function loadWatchSubtitleSize(): WatchSubtitleSize {
  if (typeof window === "undefined") return "md";
  try {
    const raw = window.localStorage.getItem(WATCH_SUBTITLE_SIZE_STORAGE_KEY);
    if (raw === "sm" || raw === "md" || raw === "lg") return raw;
    return "md";
  } catch {
    return "md";
  }
}

export function saveWatchSubtitleSize(size: WatchSubtitleSize): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(WATCH_SUBTITLE_SIZE_STORAGE_KEY, size);
  } catch {
    // Ignore storage errors
  }
}

export function cycleWatchSubtitleSize(current: WatchSubtitleSize): WatchSubtitleSize {
  if (current === "sm") return "md";
  if (current === "md") return "lg";
  return "sm";
}

/**
 * Resolve the cue index to replay at `currentTimeSec` (active cue, or most recently spoken cue).
 */
export function resolveWatchReplayCueIndex(
  cues: SubtitleCue[],
  currentTimeSec: number
): number {
  if (cues.length === 0) return -1;
  const active = findActiveCueIndex(cues, currentTimeSec);
  if (active >= 0) return active;
  if (!Number.isFinite(currentTimeSec) || currentTimeSec < cues[0].startSec) {
    return 0;
  }
  let idx = 0;
  for (let i = 0; i < cues.length; i++) {
    if (cues[i].startSec <= currentTimeSec + 0.15) {
      idx = i;
    } else {
      break;
    }
  }
  return idx;
}

/**
 * Resolve the previous subtitle line index to jump back to from `currentTimeSec`.
 */
export function resolveWatchPrevCueIndex(
  cues: SubtitleCue[],
  currentTimeSec: number
): number {
  const cur = resolveWatchReplayCueIndex(cues, currentTimeSec);
  if (cur < 0) return -1;
  return Math.max(0, cur - 1);
}

const FR_LEADING_ARTICLE_RE = /^(?:l['’]|le\s+|la\s+|les\s+|un\s+|une\s+|des\s+|du\s+|de\s+la\s+|de\s+l['’])/i;

export function normalizeWatchVocabKey(text: string): string {
  return text
    .trim()
    .toLowerCase()
    .replace(/^[「『"“'‘(]+|[」』"”'’).,。、!?！？]+$/g, "")
    .trim();
}

function expandMatchKeys(text: string, language: Language): string[] {
  const base = normalizeWatchVocabKey(text);
  if (!base) return [];
  const keys = new Set<string>([base]);
  if (language === "FR") {
    // Match multi-form entries like "ensoleillé, ensoleillée" or "la phalène" -> "phalène"
    for (const part of base.split(/[,/]/)) {
      const cleaned = part.trim();
      if (!cleaned) continue;
      keys.add(cleaned);
      const bare = cleaned.replace(FR_LEADING_ARTICLE_RE, "").trim();
      if (bare) keys.add(bare);
    }
  }
  return Array.from(keys);
}

/**
 * Check whether a looked-up Watch word is already present anywhere in Study
 * (curriculum lessons, teacher docs, custom cards, or External cards),
 * matching Desk Read's `allItems` check.
 */
export function findMatchingStudyItem(
  allItems: StudyItem[],
  language: Language,
  surfaceWord: string,
  baseWord?: string,
  readingHint?: string
): StudyItem | null {
  const targetKeys = new Set<string>([
    ...expandMatchKeys(surfaceWord, language),
    ...(baseWord ? expandMatchKeys(baseWord, language) : []),
  ]);
  if (targetKeys.size === 0) return null;

  for (const item of allItems) {
    if (item.language !== language) continue;
    if (item.exerciseType !== "vocab" && item.exerciseType !== "kanji_read") continue;
    if (!("word" in item.payload) || typeof item.payload.word !== "string") continue;

    const itemKeys = expandMatchKeys(item.payload.word, language);
    const hasWordMatch = itemKeys.some((k) => targetKeys.has(k));
    if (!hasWordMatch) continue;

    if (
      language === "JP" &&
      readingHint &&
      "reading" in item.payload &&
      !jpReadingMatchesFurigana(item.payload.reading, readingHint)
    ) {
      continue;
    }
    return item;
  }

  return null;
}

export function readSharedWordLookupCache(
  cacheKey: string
): WordDefinitionEntry | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(SHARED_LOOKUP_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return null;
    if (!Object.hasOwn(parsed, cacheKey)) return null;
    const hit = (parsed as Record<string, unknown>)[cacheKey];
    if (!hit || typeof hit !== "object" || Array.isArray(hit)) return null;
    const rec = hit as Record<string, unknown>;
    if (
      typeof rec.word !== "string" ||
      !rec.word.trim() ||
      typeof rec.meaning !== "string" ||
      !rec.meaning.trim()
    ) {
      return null;
    }
    const baseWord =
      typeof rec.baseWord === "string" && rec.baseWord.trim() ? rec.baseWord.trim() : undefined;
    const reading =
      typeof rec.reading === "string" && rec.reading.trim() ? rec.reading.trim() : undefined;
    const level =
      typeof rec.level === "string" && rec.level.trim() ? rec.level.trim() : undefined;
    return {
      word: rec.word.trim(),
      ...(baseWord ? { baseWord } : {}),
      ...(reading ? { reading } : {}),
      meaning: normalizeCardDefinition(rec.meaning),
      ...(level ? { level } : {}),
      key: cacheKey,
      fromGlossary: Boolean(rec.fromGlossary),
    };
  } catch {
    return null;
  }
}

export function writeSharedWordLookupCache(
  cacheKey: string,
  entry: WordDefinitionEntry
): void {
  if (typeof window === "undefined") return;
  try {
    const raw = window.localStorage.getItem(SHARED_LOOKUP_CACHE_KEY);
    const parsed = raw ? (JSON.parse(raw) as unknown) : null;
    const store: Record<string, unknown> =
      parsed && typeof parsed === "object" && !Array.isArray(parsed)
        ? { ...(parsed as Record<string, unknown>) }
        : {};
    delete store[cacheKey];
    store[cacheKey] = {
      word: entry.word,
      ...(entry.baseWord ? { baseWord: entry.baseWord } : {}),
      ...(entry.reading ? { reading: entry.reading } : {}),
      meaning: entry.meaning,
      ...(entry.level ? { level: entry.level } : {}),
      fromGlossary: entry.fromGlossary,
    };
    const keys = Object.keys(store);
    if (keys.length > MAX_SHARED_LOOKUPS) {
      for (const k of keys.slice(0, keys.length - MAX_SHARED_LOOKUPS)) {
        delete store[k];
      }
    }
    window.localStorage.setItem(SHARED_LOOKUP_CACHE_KEY, JSON.stringify(store));
  } catch {
    // Ignore localStorage quota errors
  }
}

const DUBBED_AUTO_TRANSCRIBE_CHANNEL_RE =
  /\b(?:ted[-\s]?ed|tedx?|kurzgesagt|restons\s+curieux|tout\s+simplement|veritasium|crash\s*course)\b/i;

const TRANSLATOR_CREDIT_RE =
  /(?:^|\b)(?:traducteur|traductrice|relecteur|relectrice|translator|reviewer|subtitles\s+by|sous-titr(?:es|age))\s*:/i;

/**
 * Known dubbed / translated channels (like TED-Ed / Restons Curieux / Kurzgesagt) often have
 * uploaded target-language captions translated from the English script rather than matching the
 * dubbed audio verbatim. Native-language channels (like "1 jour, 1 question" or native French /
 * Japanese creators) already match via 1-credit native caption fetches.
 */
export function shouldAutoTranscribeWatchVideo(
  channel?: string | null,
  title?: string | null
): boolean {
  if (channel && DUBBED_AUTO_TRANSCRIBE_CHANNEL_RE.test(channel)) return true;
  if (title && /\bted[-\s]?ed\b/i.test(title)) return true;
  return false;
}

/**
 * Detect volunteer-translated uploaded caption tracks (e.g. TED-Ed's
 * "Traducteur: ... Relecteur: ...") that diverge from the dubbed spoken audio.
 */
export function hasTranslatorCaptionCredits(
  cues: ReadonlyArray<{ text?: string }> | null | undefined
): boolean {
  if (!Array.isArray(cues) || cues.length === 0) return false;
  return cues.slice(0, 3).some((cue) => typeof cue?.text === "string" && TRANSLATOR_CREDIT_RE.test(cue.text));
}

export const WATCH_RESUME_STORAGE_KEY = "nook_watch_resume_v1";
const MAX_WATCH_RESUME_ENTRIES = 60;
const WATCH_RESUME_MIN_SEC = 5;
const WATCH_RESUME_END_MARGIN_SEC = 10;
const WATCH_RESUME_REWIND_SEC = 2;

interface WatchResumeEntry {
  timeSec: number;
  durationSec?: number;
  updatedAt: number;
}

function readWatchResumeStore(): Record<string, WatchResumeEntry> {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(WATCH_RESUME_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return {};
    return { ...(parsed as Record<string, WatchResumeEntry>) };
  } catch {
    return {};
  }
}

function writeWatchResumeStore(store: Record<string, WatchResumeEntry>): void {
  if (typeof window === "undefined") return;
  try {
    const entries = Object.entries(store);
    if (entries.length > MAX_WATCH_RESUME_ENTRIES) {
      entries.sort((a, b) => (a[1]?.updatedAt ?? 0) - (b[1]?.updatedAt ?? 0));
      const trimmed = Object.fromEntries(entries.slice(entries.length - MAX_WATCH_RESUME_ENTRIES));
      window.localStorage.setItem(WATCH_RESUME_STORAGE_KEY, JSON.stringify(trimmed));
      return;
    }
    window.localStorage.setItem(WATCH_RESUME_STORAGE_KEY, JSON.stringify(store));
  } catch {
    // Ignore localStorage quota errors
  }
}

export function computeWatchResumeStartSec(
  timeSec: number,
  durationSec?: number
): number {
  if (!Number.isFinite(timeSec) || timeSec < WATCH_RESUME_MIN_SEC) return 0;
  if (
    typeof durationSec === "number" &&
    Number.isFinite(durationSec) &&
    durationSec > WATCH_RESUME_END_MARGIN_SEC &&
    timeSec >= durationSec - WATCH_RESUME_END_MARGIN_SEC
  ) {
    return 0;
  }
  return Math.max(0, Math.floor(timeSec - WATCH_RESUME_REWIND_SEC));
}

export function loadWatchResumeEntry(
  youtubeId: string
): { timeSec: number; durationSec?: number; updatedAt: number } | null {
  if (!youtubeId) return null;
  const store = readWatchResumeStore();
  const entry = store[youtubeId];
  if (!entry || typeof entry.timeSec !== "number") return null;
  const resumeStart = computeWatchResumeStartSec(entry.timeSec, entry.durationSec);
  if (resumeStart <= 0) return null;
  return {
    timeSec: entry.timeSec,
    ...(typeof entry.durationSec === "number" && entry.durationSec > 0
      ? { durationSec: entry.durationSec }
      : {}),
    updatedAt: typeof entry.updatedAt === "number" ? entry.updatedAt : 0,
  };
}

export function loadWatchResumeSeconds(youtubeId: string): number {
  const entry = loadWatchResumeEntry(youtubeId);
  if (!entry) return 0;
  return computeWatchResumeStartSec(entry.timeSec, entry.durationSec);
}

export function saveWatchResumeSeconds(
  youtubeId: string,
  timeSec: number,
  durationSec?: number
): void {
  if (!youtubeId || !Number.isFinite(timeSec)) return;
  const store = readWatchResumeStore();
  const resumeStart = computeWatchResumeStartSec(timeSec, durationSec);
  if (resumeStart <= 0) {
    if (youtubeId in store) {
      delete store[youtubeId];
      writeWatchResumeStore(store);
    }
    return;
  }
  store[youtubeId] = {
    timeSec: Math.floor(timeSec),
    ...(typeof durationSec === "number" && Number.isFinite(durationSec) && durationSec > 0
      ? { durationSec: Math.round(durationSec) }
      : {}),
    updatedAt: Date.now(),
  };
  writeWatchResumeStore(store);
}

export function clearWatchResumeSeconds(youtubeId: string): void {
  if (!youtubeId) return;
  const store = readWatchResumeStore();
  if (!(youtubeId in store)) return;
  delete store[youtubeId];
  writeWatchResumeStore(store);
}

export function toWatchProgressTimeKey(videoId: string): string {
  return `watch:${videoId}`;
}

export function toWatchProgressDurKey(videoId: string): string {
  return `watch_dur:${videoId}`;
}

export function toWatchProgressAtKey(videoId: string): string {
  return `watch_at:${videoId}`;
}

/** Parse curated duration labels like "4 min 07", "4 min", "12:34", or "1:02:05" into seconds. */
export function parseWatchDurationLabelSec(label?: string): number | undefined {
  if (!label) return undefined;
  const trimmed = label.trim();
  const minSec = /^(\d+)\s*min(?:\s*(\d+))?$/i.exec(trimmed);
  if (minSec) {
    const mins = Number(minSec[1]);
    const secs = minSec[2] ? Number(minSec[2]) : 0;
    const total = mins * 60 + secs;
    return total > 0 ? total : undefined;
  }
  const colonParts = trimmed.split(":").map((p) => Number(p));
  if (
    (colonParts.length === 2 || colonParts.length === 3) &&
    colonParts.every((n) => Number.isInteger(n) && n >= 0)
  ) {
    const total =
      colonParts.length === 3
        ? colonParts[0] * 3600 + colonParts[1] * 60 + colonParts[2]
        : colonParts[0] * 60 + colonParts[1];
    return total > 0 ? total : undefined;
  }
  return undefined;
}

export interface WatchVideoProgressInfo {
  timeSec: number;
  resumeStartSec: number;
  durationSec?: number;
  pct: number | null;
  updatedAt: number;
}

/**
 * Resolve the freshest in-progress watch state for a video by merging cloud-synced
 * `readingProgress.chapterProgress` (`watch:<id>`, `watch_dur:<id>`, `watch_at:<id>`)
 * with any local device resume timestamp (newer `updatedAt` wins).
 */
export function resolveWatchVideoProgress(
  video: { id: string; youtubeId: string; durationLabel?: string },
  chapterProgress: Record<string, number>,
  localEntryOverride?: { timeSec: number; durationSec?: number; updatedAt: number } | null
): WatchVideoProgressInfo | null {
  const timeKey = toWatchProgressTimeKey(video.id);
  const durKey = toWatchProgressDurKey(video.id);
  const atKey = toWatchProgressAtKey(video.id);

  const syncedTime = Object.hasOwn(chapterProgress, timeKey) ? chapterProgress[timeKey] : 0;
  const syncedDur = Object.hasOwn(chapterProgress, durKey) ? chapterProgress[durKey] : 0;
  const syncedAtSec = Object.hasOwn(chapterProgress, atKey) ? chapterProgress[atKey] : 0;
  const fallbackDur = parseWatchDurationLabelSec(video.durationLabel);

  const syncedCandidate =
    syncedTime > 0
      ? {
          timeSec: syncedTime,
          durationSec: syncedDur > 0 ? syncedDur : fallbackDur,
          updatedAt: syncedAtSec > 0 ? syncedAtSec * 1000 : 1,
        }
      : null;

  const localRaw =
    localEntryOverride !== undefined
      ? localEntryOverride
      : loadWatchResumeEntry(video.youtubeId);
  const localCandidate = localRaw
    ? {
        timeSec: localRaw.timeSec,
        durationSec:
          localRaw.durationSec && localRaw.durationSec > 0
            ? localRaw.durationSec
            : fallbackDur,
        updatedAt: localRaw.updatedAt,
      }
    : null;

  let chosen = syncedCandidate;
  if (localCandidate && (!chosen || localCandidate.updatedAt > chosen.updatedAt)) {
    chosen = localCandidate;
  }
  if (!chosen) return null;

  const resumeStartSec = computeWatchResumeStartSec(chosen.timeSec, chosen.durationSec);
  if (resumeStartSec <= 0) return null;

  const durationSec = chosen.durationSec && chosen.durationSec > 0 ? chosen.durationSec : undefined;
  const pct =
    durationSec && durationSec > 0
      ? Math.min(99, Math.max(1, Math.round((chosen.timeSec / durationSec) * 100)))
      : null;

  return {
    timeSec: chosen.timeSec,
    resumeStartSec,
    ...(durationSec ? { durationSec } : {}),
    pct,
    updatedAt: chosen.updatedAt,
  };
}
