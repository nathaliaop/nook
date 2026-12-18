import { toHiragana } from "wanakana";
import type { Language, UiLocale } from "@/types/nook";

const KANJI_DIGITS: Record<string, number> = {
  "〇": 0,
  "零": 0,
  "一": 1,
  "二": 2,
  "三": 3,
  "四": 4,
  "五": 5,
  "六": 6,
  "七": 7,
  "八": 8,
  "九": 9,
};

const KANJI_UNITS: Record<string, number> = {
  "十": 10,
  "百": 100,
  "千": 1000,
};

/**
 * Parse a Japanese kanji numeral run (e.g. "十" -> "10", "二十五" -> "25", "三" -> "3")
 * into ASCII digits so browser transcripts like "10時" and targets like "十時" match cleanly.
 */
function kanjiNumeralToDigits(run: string): string {
  if (!run) return run;
  // Pure positional digits (e.g. "二〇二六" or "三")
  if (!/[十百千]/.test(run)) {
    return Array.from(run)
      .map((ch) => (ch in KANJI_DIGITS ? String(KANJI_DIGITS[ch]) : ch))
      .join("");
  }

  let total = 0;
  let current = 0;
  for (const ch of run) {
    if (ch in KANJI_DIGITS) {
      current = KANJI_DIGITS[ch];
    } else if (ch in KANJI_UNITS) {
      const unit = KANJI_UNITS[ch];
      total += (current === 0 ? 1 : current) * unit;
      current = 0;
    }
  }
  total += current;
  return String(total);
}

/**
 * Normalize fullwidth digits and kanji numerals in Japanese text to ASCII digits.
 */
export function normalizeJapaneseNumerals(text: string): string {
  const halfwidth = text.replace(/[０-９]/g, (ch) =>
    String.fromCharCode(ch.charCodeAt(0) - 0xfee0)
  );
  return halfwidth.replace(/[〇零一二三四五六七八九十百千]+/g, (match) =>
    kanjiNumeralToDigits(match)
  );
}

/**
 * Normalize spoken Japanese or French text for accurate yet fair matching
 * (strips punctuation/spaces, unifies JP numerals & kana, and strips French diacritics/hyphens).
 */
export function normalizeSpokenText(text: string, language: Language): string {
  const trimmed = text.trim();
  if (!trimmed) return "";
  if (language === "JP") {
    return toHiragana(normalizeJapaneseNumerals(trimmed))
      .replace(/[\s、。！？「」『』・〜～,.!?]/g, "")
      .toLowerCase();
  }
  return trimmed
    .toLowerCase()
    .replace(/œ/g, "oe")
    .replace(/æ/g, "ae")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[’'`]/g, "'")
    .replace(/-/g, " ")
    .replace(/[^a-z0-9'\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Character-level normalized Levenshtein similarity in [0, 1].
 */
export function computeTextSimilarity(a: string, b: string): number {
  if (!a && !b) return 1;
  if (!a || !b) return 0;
  if (a === b) return 1;

  const m = a.length;
  const n = b.length;
  const prev = new Array<number>(n + 1);
  const curr = new Array<number>(n + 1);

  for (let j = 0; j <= n; j++) prev[j] = j;

  for (let i = 1; i <= m; i++) {
    curr[0] = i;
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      curr[j] = Math.min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + cost);
    }
    for (let j = 0; j <= n; j++) prev[j] = curr[j];
  }

  return Math.max(0, 1 - prev[n] / Math.max(m, n));
}

export interface SpokenCheckResult {
  passed: boolean;
  matchedKeywords: string[];
  similarity: number;
  feedback: string;
  pronunciationTip?: string;
}

/**
 * Evaluate a browser speech-recognition transcript against target phrase & required keywords,
 * combining whole-phrase similarity with keyword coverage.
 */
export function evaluateSpokenTranscript(params: {
  transcript: string;
  targetText: string;
  acceptedKeywords: string[];
  language: Language;
  locale?: UiLocale;
}): SpokenCheckResult {
  const isPt = params.locale === "pt";
  const normTranscript = normalizeSpokenText(params.transcript, params.language);
  if (!normTranscript) {
    return {
      passed: false,
      matchedKeywords: [],
      similarity: 0,
      feedback: isPt
        ? "Nenhuma fala detectada. Toque no microfone e tente novamente."
        : "No speech detected. Tap the microphone and try again.",
    };
  }

  const normTarget = normalizeSpokenText(params.targetText, params.language);
  const similarity = computeTextSimilarity(normTranscript, normTarget);

  if (
    normTarget.length > 0 &&
    (normTranscript === normTarget || normTranscript.includes(normTarget))
  ) {
    return {
      passed: true,
      matchedKeywords: params.acceptedKeywords,
      similarity: Math.max(similarity, 0.95),
      feedback: isPt
        ? "Pronúncia clara e certinha!"
        : "Clear and accurate pronunciation!",
    };
  }

  const normalizedKeywords: Array<{ raw: string; norm: string }> = [];
  const seenNorm = new Set<string>();
  for (const kw of params.acceptedKeywords) {
    const norm = normalizeSpokenText(kw, params.language);
    if (!norm || seenNorm.has(norm)) continue;
    seenNorm.add(norm);
    normalizedKeywords.push({ raw: kw, norm });
  }

  const matched = normalizedKeywords
    .filter((entry) => normTranscript.includes(entry.norm))
    .map((entry) => entry.raw);

  const targetKeywordCount = normalizedKeywords.filter((entry) =>
    normTarget.includes(entry.norm)
  ).length;
  const effectiveKeywordTotal =
    targetKeywordCount > 0 ? targetKeywordCount : normalizedKeywords.length;
  const requiredCount = Math.max(1, Math.ceil(effectiveKeywordTotal * 0.6));
  const keywordMatchOk =
    normalizedKeywords.length > 0 && matched.length >= requiredCount;

  // Pass if the full phrase matches closely, or if key patterns + reasonable whole-phrase similarity came through.
  const passed = similarity >= 0.72 || (keywordMatchOk && similarity >= 0.45);

  return {
    passed,
    matchedKeywords: matched,
    similarity,
    feedback: passed
      ? isPt
        ? "Soou natural: o padrão principal saiu direitinho."
        : "Sounds natural: key pattern came through cleanly."
      : isPt
        ? "Quase lá. Ouça uma vez e tente falar a frase toda com calma."
        : "Almost there. Listen once and try speaking the full phrase smoothly.",
  };
}

/**
 * Given multiple Web Speech recognition alternatives, return the one that scores best
 * against the target phrase (helps avoid homophone false negatives like "十字" vs "10時").
 */
export function pickBestSpokenAlternative(params: {
  alternatives: string[];
  targetText: string;
  acceptedKeywords: string[];
  language: Language;
  locale?: UiLocale;
}): { transcript: string; result: SpokenCheckResult } {
  const cleaned = params.alternatives.map((s) => s.trim()).filter(Boolean);
  if (cleaned.length === 0) {
    return {
      transcript: "",
      result: evaluateSpokenTranscript({
        transcript: "",
        targetText: params.targetText,
        acceptedKeywords: params.acceptedKeywords,
        language: params.language,
        locale: params.locale,
      }),
    };
  }

  let bestTranscript = cleaned[0];
  let bestResult = evaluateSpokenTranscript({
    transcript: cleaned[0],
    targetText: params.targetText,
    acceptedKeywords: params.acceptedKeywords,
    language: params.language,
    locale: params.locale,
  });

  for (let i = 1; i < cleaned.length; i++) {
    const candidate = cleaned[i];
    const candidateResult = evaluateSpokenTranscript({
      transcript: candidate,
      targetText: params.targetText,
      acceptedKeywords: params.acceptedKeywords,
      language: params.language,
      locale: params.locale,
    });
    const betterPass = candidateResult.passed && !bestResult.passed;
    const samePassHigherSim =
      candidateResult.passed === bestResult.passed &&
      candidateResult.similarity > bestResult.similarity;
    if (betterPass || samePassHigherSim) {
      bestTranscript = candidate;
      bestResult = candidateResult;
    }
  }

  return { transcript: bestTranscript, result: bestResult };
}

export interface BrowserSpeechRecognition {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  continuous: boolean;
  onresult: ((ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((ev: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

export function createSpeechRecognition(language: Language): BrowserSpeechRecognition | null {
  if (typeof window === "undefined") return null;
  const win = window as unknown as {
    SpeechRecognition?: new () => BrowserSpeechRecognition;
    webkitSpeechRecognition?: new () => BrowserSpeechRecognition;
  };
  const Ctor = win.SpeechRecognition ?? win.webkitSpeechRecognition;
  if (!Ctor) return null;
  const rec = new Ctor();
  rec.lang = language === "JP" ? "ja-JP" : "fr-FR";
  rec.interimResults = true;
  rec.maxAlternatives = 3;
  rec.continuous = false;
  return rec;
}
