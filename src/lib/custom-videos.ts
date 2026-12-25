import type { ReadingLevelBadge } from "@/data/graded-reading-types";
import type { WatchVideoItem } from "@/data/watch-videos";
import { normalizeCardDefinition } from "@/lib/typography";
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
  options?: {
    startSeconds?: number;
    endSeconds?: number;
    enableJsApi?: boolean;
    disableCaptions?: boolean;
    disableFullscreen?: boolean;
    disableControls?: boolean;
    language?: Language;
  }
): string {
  const url = new URL(`https://www.youtube-nocookie.com/embed/${youtubeId}`);
  url.searchParams.set("rel", "0");
  url.searchParams.set("modestbranding", "1");
  url.searchParams.set("playsinline", "1");
  if (options?.enableJsApi) {
    url.searchParams.set("enablejsapi", "1");
  }
  if (options?.disableCaptions) {
    url.searchParams.set("cc_load_policy", "0");
  }
  if (options?.disableFullscreen) {
    url.searchParams.set("fs", "0");
  }
  if (options?.disableControls) {
    url.searchParams.set("controls", "0");
    url.searchParams.set("iv_load_policy", "3");
  }
  if (options?.language) {
    url.searchParams.set("hl", options.language === "JP" ? "ja" : "fr");
  }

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

const JP_SCRIPT_RE = /[\u3040-\u309f\u30a0-\u30ff\u4e00-\u9faf]/;
const FR_ONLY_DIACRITIC_RE = /[èëîïœùûüÿ]/gi;
const FR_SHARED_DIACRITIC_RE = /[àâæçéêô]/gi;
const JP_STRONG_KEYWORD_RE =
  /(?:^|[^\p{L}])(?:japanese|japon[êe]s|japonesa|nihongo|jlpt|kanji|hiragana|katakana|romaji|furigana)(?=$|[^\p{L}])/giu;
const JP_SOFT_KEYWORD_RE =
  /(?:^|[^\p{L}])(?:japan|jap[ãa]o|tokyo|t[óo]quio|osaka|kyoto|quioto|sendai)(?=$|[^\p{L}])/giu;
const FR_STRONG_KEYWORD_RE =
  /(?:^|[^\p{L}])(?:french|fran[çc]ais|fran[çc]aise|franc[êe]s|francesa|france|fran[çc]a|paris|parisien|parisiens|delf|dalf|qu[ée]bec|pourquoi|aujourd['’]hui|bonjour|salut|merci|francophone|apprendre)(?=$|[^\p{L}])/giu;
const FR_SOFT_KEYWORD_RE =
  /(?:^|[^\p{L}])(?:quoi|avec|dans|tr[èe]s|tout|tous|une|les|des|sont|nous|vous|elle|chez|jour|semaine|monde|vie|du|au|aux)(?=$|[^\p{L}])/giu;
const FR_MAIS_KEYWORD_RE = /(?:^|[^\p{L}])mais(?=$|[^\p{L}])/giu;
const FR_COMMENT_WORD_RE = /(?:^|[^\p{L}])(comment)(?=$|[^\p{L}])/giu;
const EN_BEFORE_COMMENT_RE =
  /(?:(?:^|[^\p{L}])(?:a|the|my|your|his|her|our|their|this|that|each|every|one|any|no|new|good|great|nice|best|first|last|top|live|quick|leave|write|post|read|add|make|please|and|to|don['’]t|do|can|could|should|will|would|just|always|never|japanese|english|video|food|youtube)|\x26)\s+$/iu;
const EN_AFTER_COMMENT_RE =
  /^\s+(?:section|below|on\s+(?:this|that|these|those|the|a|an|my|your|his|her|our|their|it|me|us|them|him|you|what|how|why|whether|being|tokyo|japan|osaka|kyoto)|about|from|for|to|here|down|box|thread|area|of|in|with|under|reply|your|what|which|who|where|when|if|and\s+(?:subscribe|like|share|follow))(?=$|[^\p{L}])|^\s*\x26/iu;
const FR_BEFORE_FINAL_COMMENT_RE =
  /(?:^|[^\p{L}])(?:voici|voil[àa]|savoir|sai[st]|savez|savons|savent|comprendre|comprends?|expliquer|dire|di[st]|voir|voi[st]|montrer|apprendre|pas|plus|jamais|mais|et|ou|ni)\s+$/iu;
const FR_POUR_WORD_RE = /(?:^|[^\p{L}])(pour)(?=$|[^\p{L}])/giu;
const EN_BEFORE_POUR_RE =
  /(?:^|[^\p{L}])(?:to|please|can|could|should|will|would|don['’]t|do)\s+$/iu;
const EN_AFTER_POUR_RE =
  /^\s+(?:over|out|in|into|down|it|some|water|tea|coffee|milk|oil|sauce|batter|matcha)(?=$|[^\p{L}])/iu;
// Portuguese-only letters (ã, õ, á, í, ó, ú) and Portuguese-only words mean shared diacritics are not a French signal.
const PT_ONLY_MARKER_RE =
  /[ãõáíóú]|(?:^|[^\p{L}])(?:japonês|português|inglês|ônibus|metrô|você|vocês|então|também|como|para|pelo|pela|pelos|pelas)(?=$|[^\p{L}])/iu;
const FR_ELISION_RE = /(?:^|[\s(])(?:c|d|j|l|n|qu|s)['’][a-zàâæçéèêëîïôœùûüÿ]/gi;

function countContextualFrKeyword(
  text: string,
  wordRe: RegExp,
  enBeforeRe: RegExp,
  enAfterRe: RegExp,
  ignoreNonFrenchFinal = false
): number {
  let count = 0;
  for (const match of text.matchAll(wordRe)) {
    const full = match[0];
    const word = match[1];
    const wordStart = (match.index ?? 0) + (full.length - word.length);
    const wordEnd = wordStart + word.length;
    const before = text.slice(0, wordStart);
    const after = text.slice(wordEnd);
    if (enBeforeRe.test(before) || enAfterRe.test(after)) continue;
    if (
      ignoreNonFrenchFinal &&
      before.trim().length > 0 &&
      /^\s*(?:[.!]*$|[,|\u2014\u2013\-/:;])/.test(after) &&
      !FR_BEFORE_FINAL_COMMENT_RE.test(before)
    ) {
      continue;
    }
    count += 1;
  }
  return count;
}

function scoreTextLanguage(text: string): { jp: number; frBase: number; frDiacritics: number } {
  if (!text.trim()) return { jp: 0, frBase: 0, frDiacritics: 0 };
  if (JP_SCRIPT_RE.test(text)) {
    return { jp: 100, frBase: 0, frDiacritics: 0 };
  }

  const isPtText = PT_ONLY_MARKER_RE.test(text);
  const jpStrong = (text.match(JP_STRONG_KEYWORD_RE) ?? []).length;
  const jpSoft = (text.match(JP_SOFT_KEYWORD_RE) ?? []).length;
  const frStrong =
    (text.match(FR_STRONG_KEYWORD_RE) ?? []).length +
    countContextualFrKeyword(
      text,
      FR_COMMENT_WORD_RE,
      EN_BEFORE_COMMENT_RE,
      EN_AFTER_COMMENT_RE,
      true
    );
  const frSoft =
    (text.match(FR_SOFT_KEYWORD_RE) ?? []).length +
    (isPtText ? 0 : (text.match(FR_MAIS_KEYWORD_RE) ?? []).length) +
    countContextualFrKeyword(text, FR_POUR_WORD_RE, EN_BEFORE_POUR_RE, EN_AFTER_POUR_RE);
  const frOnlyDiacritics = (text.match(FR_ONLY_DIACRITIC_RE) ?? []).length;
  const frSharedDiacritics = isPtText
    ? 0
    : (text.match(FR_SHARED_DIACRITIC_RE) ?? []).length;
  const frDiacritics = frOnlyDiacritics + frSharedDiacritics;
  const frElisions = (text.match(FR_ELISION_RE) ?? []).length;

  return {
    jp: jpStrong * 3 + jpSoft * 2,
    frBase: frStrong * 3 + frSoft + frElisions * 2,
    frDiacritics,
  };
}

/**
 * Infers whether a YouTube video is Japanese ("JP") or French ("FR") from its
 * caption language, pasted transcript, title, and channel name.
 * Returns null when the signals are genuinely ambiguous (e.g. an English-only title).
 */
export function inferWatchVideoLanguage(signals: {
  title?: string | null;
  authorName?: string | null;
  captionLanguage?: string | null;
  transcript?: string | null;
}): Language | null {
  const cap = signals.captionLanguage?.trim().toLowerCase() ?? "";
  if (cap === "ja" || cap.startsWith("ja-")) return "JP";
  if (cap === "fr" || cap.startsWith("fr-")) return "FR";

  const transcript = signals.transcript?.trim() ?? "";
  if (transcript.length > 0) {
    const tScore = scoreTextLanguage(transcript);
    const tFr = tScore.frBase + Math.min(3, tScore.frDiacritics);
    if (tScore.jp > tFr) return "JP";
    if (tFr > tScore.jp) return "FR";
  }

  const titleText = signals.title?.trim() ?? "";
  const authorText = signals.authorName?.trim() ?? "";
  if (JP_SCRIPT_RE.test(titleText) || JP_SCRIPT_RE.test(authorText)) {
    return "JP";
  }
  const titleScore = scoreTextLanguage(titleText);
  const authorScore = scoreTextLanguage(authorText);
  const totalJp = titleScore.jp + authorScore.jp;
  const totalFr =
    titleScore.frBase +
    authorScore.frBase +
    Math.min(3, titleScore.frDiacritics + authorScore.frDiacritics);
  if (totalJp === 0 && totalFr === 0) return null;
  if (totalJp > totalFr) return "JP";
  if (totalFr > totalJp) return "FR";
  return null;
}

export function toWatchCompletedId(videoId: string): string {
  return videoId.startsWith(WATCH_COMPLETED_PREFIX)
    ? videoId
    : `${WATCH_COMPLETED_PREFIX}${videoId}`;
}

const VALID_FR_WATCH_LEVEL_BADGES = new Set<ReadingLevelBadge>([
  "Easy (A2)",
  "Steady (B1)",
  "Stretch (B1+)",
  "Stretch (B2)",
]);

const VALID_JP_WATCH_LEVEL_BADGES = new Set<ReadingLevelBadge>([
  "Easy (N5)",
  "Steady (N4)",
  "Stretch (N3)",
  "Stretch (N2)",
]);

/**
 * Validates and normalizes an AI-provided or stored level badge for a Watch video
 * against the allowed language-specific ReadingLevelBadge values.
 */
export function sanitizeWatchLevelBadge(
  raw: unknown,
  language: Language
): ReadingLevelBadge | undefined {
  if (typeof raw !== "string") return undefined;
  const cleaned = raw
    .trim()
    .replace(/\s*\u00b7\s*([A-Z0-9+]+)$/i, " ($1)")
    .replace(/\s+/g, " ");
  if (!cleaned) return undefined;

  const validSet =
    language === "JP" ? VALID_JP_WATCH_LEVEL_BADGES : VALID_FR_WATCH_LEVEL_BADGES;
  if (validSet.has(cleaned as ReadingLevelBadge)) {
    return cleaned as ReadingLevelBadge;
  }

  const upper = cleaned.toUpperCase();
  if (language === "FR") {
    if (/\b(?:B2|C[12])\b/.test(upper)) return "Stretch (B2)";
    if (/\bB1\+/.test(upper)) return "Stretch (B1+)";
    if (/\bB1\b/.test(upper)) return "Steady (B1)";
    if (/\bA[12]\b/.test(upper)) return "Easy (A2)";
    return undefined;
  }

  if (/\bN[12]\b/.test(upper)) return "Stretch (N2)";
  if (/\bN3\b/.test(upper)) return "Stretch (N3)";
  if (/\bN4\b/.test(upper)) return "Steady (N4)";
  if (/\bN5\b/.test(upper)) return "Easy (N5)";
  return undefined;
}

const FR_B2_CHANNEL_RE =
  /\b(?:ted[-\s]?ed|restons\s+curieux|kurzgesagt|tout\s+simplement|arte\b|le\s+monde|brut\b|hugod[ée]crypte)\b/i;
const FR_B2_TITLE_RE =
  /\b(?:ted[-\s]?ed|restons\s+curieux|kurzgesagt|hugod[ée]crypte)\b/i;
const FR_B1_CHANNEL_RE =
  /\b(?:1\s*jour,?\s*1\s*question|1jour1question|1jour1actu|innerfrench|fran[çc]ais\s+authentique|piece\s+of\s+french|easy\s+french)\b/i;
const FR_A2_CHANNEL_RE =
  /\b(?:french\s+comprehensible\s+input|alice\s+ayel)\b/i;

const JP_N2_CHANNEL_RE =
  /\b(?:ted[-\s]?ed|kurzgesagt|nhk\b|annnewsch|tbs\s+news)\b/i;
const JP_N3_CHANNEL_RE =
  /\b(?:speak\s+japanese\s+naturally|bite\s*size\s+japanese|japanese\s+with\s+shun|yuyu|sambon\s+juku)\b|あかね的日本語教室|三本塾/i;
const JP_N4_CHANNEL_RE =
  /\b(?:comprehensible\s+japanese|cijapanese|nihongo\s+con\s+teppei)\b|日本語の森/i;

/**
 * Infers a sensible default level badge for well-known French and Japanese
 * learning/explainer channels before (or without) an AI transcript quiz.
 */
export function inferDefaultWatchLevelBadge(params: {
  language: Language;
  channel?: string | null;
  title?: string | null;
}): ReadingLevelBadge | undefined {
  const channel = (params.channel ?? "").trim();
  const title = (params.title ?? "").trim();
  if (!channel && !title) return undefined;

  if (params.language === "FR") {
    if (channel) {
      if (FR_B2_CHANNEL_RE.test(channel)) return "Stretch (B2)";
      if (FR_B1_CHANNEL_RE.test(channel)) return "Steady (B1)";
      if (FR_A2_CHANNEL_RE.test(channel)) return "Easy (A2)";
    }
    if (title) {
      if (FR_B2_TITLE_RE.test(title)) return "Stretch (B2)";
      if (FR_B1_CHANNEL_RE.test(title)) return "Steady (B1)";
      if (FR_A2_CHANNEL_RE.test(title)) return "Easy (A2)";
    }
    return undefined;
  }

  if (channel) {
    if (JP_N2_CHANNEL_RE.test(channel)) return "Stretch (N2)";
    if (JP_N3_CHANNEL_RE.test(channel)) return "Stretch (N3)";
    if (JP_N4_CHANNEL_RE.test(channel)) return "Steady (N4)";
  }
  if (title) {
    if (JP_N2_CHANNEL_RE.test(title)) return "Stretch (N2)";
    if (JP_N3_CHANNEL_RE.test(title)) return "Stretch (N3)";
    if (JP_N4_CHANNEL_RE.test(title)) return "Steady (N4)";
  }
  return undefined;
}

export function buildCustomWatchVideo(params: {
  language: Language;
  youtubeId: string;
  title?: string;
  channel?: string;
  levelBadge?: ReadingLevelBadge;
}): WatchVideoItem {
  const cleanTitle =
    params.title?.trim() ||
    (params.language === "JP" ? "YouTube動画" : "Vidéo YouTube");
  const cleanChannel = params.channel?.trim() || "YouTube";
  const levelBadge =
    sanitizeWatchLevelBadge(params.levelBadge, params.language) ??
    inferDefaultWatchLevelBadge({
      language: params.language,
      channel: cleanChannel,
      title: cleanTitle,
    });
  const slug = Math.random().toString(36).slice(2, 8);
  return {
    id: `custom-watch-${params.language.toLowerCase()}-${Date.now()}-${slug}`,
    language: params.language,
    origin: "custom",
    youtubeId: params.youtubeId,
    channel: cleanChannel,
    ...(levelBadge ? { levelBadge } : {}),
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
    const meaning =
      typeof obj.meaning === "string" ? normalizeCardDefinition(obj.meaning) : "";
    const meaningPt =
      typeof obj.meaningPt === "string" && obj.meaningPt.trim()
        ? normalizeCardDefinition(obj.meaningPt)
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
    const rawOptions = Array.isArray(obj.options) ? obj.options : [];
    const rawCorrectIndex =
      typeof obj.correctIndex === "number" && Number.isInteger(obj.correctIndex)
        ? obj.correctIndex
        : -1;
    const options: string[] = [];
    let correctIndex = -1;
    for (let i = 0; i < rawOptions.length; i += 1) {
      const o = rawOptions[i];
      if (typeof o === "string" && o.trim().length > 0) {
        if (i === rawCorrectIndex) correctIndex = options.length;
        options.push(o.trim());
      }
    }
    const explanation =
      typeof obj.explanation === "string" ? obj.explanation.trim() : "";
    const explanationPt =
      typeof obj.explanationPt === "string" && obj.explanationPt.trim()
        ? obj.explanationPt.trim()
        : undefined;
    if (!question || options.length < 2 || correctIndex < 0 || !explanation) {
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

const UNSAFE_VIDEO_IDS = new Set(["__proto__", "constructor", "prototype"]);

export function sanitizeCustomWatchVideo(raw: unknown): WatchVideoItem | null {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const obj = raw as Record<string, unknown>;
  const id = typeof obj.id === "string" ? obj.id.trim() : "";
  const language = obj.language === "JP" || obj.language === "FR" ? obj.language : null;
  const youtubeId =
    typeof obj.youtubeId === "string" ? extractYoutubeVideoId(obj.youtubeId) : null;
  const title = typeof obj.title === "string" ? obj.title.trim() : "";

  if (!id || UNSAFE_VIDEO_IDS.has(id) || !language || !youtubeId || !title) return null;

  const channel =
    typeof obj.channel === "string" && obj.channel.trim()
      ? obj.channel.trim()
      : "YouTube";
  const englishTitle =
    typeof obj.englishTitle === "string" && obj.englishTitle.trim()
      ? obj.englishTitle.trim()
      : channel;
  const rawDurationLabel =
    typeof obj.durationLabel === "string" && obj.durationLabel.trim()
      ? obj.durationLabel.trim()
      : undefined;
  const hadLegacyTrim =
    typeof obj.endSeconds === "number" && Number.isFinite(obj.endSeconds) && obj.endSeconds > 0;
  const durationLabel =
    hadLegacyTrim && (rawDurationLabel === "3 min" || rawDurationLabel === "3 min clip")
      ? undefined
      : rawDurationLabel;
  const levelBadge =
    sanitizeWatchLevelBadge(obj.levelBadge, language) ??
    inferDefaultWatchLevelBadge({ language, channel, title });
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
    ...(levelBadge ? { levelBadge } : {}),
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
  storage?: Pick<Storage, "getItem">
): WatchVideoItem[] {
  try {
    const store =
      storage ?? (typeof window !== "undefined" ? window.localStorage : undefined);
    if (!store) return [];
    const raw = store.getItem(CUSTOM_WATCH_VIDEOS_STORAGE_KEY);
    if (!raw) return [];
    return sanitizeCustomWatchVideos(JSON.parse(raw));
  } catch {
    return [];
  }
}

export function writeCustomWatchVideos(
  videos: WatchVideoItem[],
  storage?: Pick<Storage, "setItem">
): void {
  try {
    const store =
      storage ?? (typeof window !== "undefined" ? window.localStorage : undefined);
    if (!store) return;
    store.setItem(CUSTOM_WATCH_VIDEOS_STORAGE_KEY, JSON.stringify(videos));
  } catch {
    // Ignore storage quota or security errors
  }
}
