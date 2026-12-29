import type {
  EssayAspectScores,
  EssayCorrection,
  EssayCorrectionCategory,
  Language,
  UiLocale,
} from "@/types/nook";

const VALID_CATEGORIES = new Set<EssayCorrectionCategory>([
  "accent",
  "spelling",
  "agreement",
  "grammar",
  "vocabulary",
  "naturalness",
  "kanji",
]);

function stripDiacriticsLower(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

function smallLevenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  if (Math.abs(m - n) > 3) return 99;
  const dp: number[] = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i += 1) {
    let prev = dp[0];
    dp[0] = i;
    for (let j = 1; j <= n; j += 1) {
      const temp = dp[j];
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[j] = Math.min(dp[j] + 1, dp[j - 1] + 1, prev + cost);
      prev = temp;
    }
  }
  return dp[n];
}

const NATURALNESS_NOTE_RE =
  /\b(natural|idiomatic|phrasing|phrase|smoother|native|fluency|awkward|literal|soaria|mais natural|fluidez|expressão|expressao|nativo|coloquial)\b/i;
const AGREEMENT_NOTE_RE =
  /\b(gender|masculine|feminine|singular|plural|agreement|accord|gênero|genero|masculino|feminino|concordânci[a-zà-ÿ]*|concordanci[a-zà-ÿ]*)\b/i;
const SPELLING_NOTE_RE =
  /\b(spell|spelling|typo|misspell[a-z]*|orthograph[a-zà-ÿ]*|ortograf[a-zà-ÿ]*|grafia|escrita|digitaç[a-zà-ÿ]*|digitac[a-zà-ÿ]*)\b/i;

/**
 * Every essay correction category includes a concise explanatory note in its popover.
 */
export function correctionNeedsNote(_category?: EssayCorrectionCategory): boolean {
  void _category;
  return true;
}

/**
 * Normalize an incoming AI correction category while enforcing "accent"
 * whenever only diacritics differ between `original` and `suggestion`.
 */
export function resolveEssayCorrectionCategory(correction: {
  original: string;
  suggestion: string;
  note: string;
  category?: EssayCorrectionCategory;
}): EssayCorrectionCategory {
  const orig = correction.original.normalize("NFC").trim();
  const sugg = correction.suggestion.normalize("NFC").trim();
  if (
    orig &&
    sugg &&
    orig.toLowerCase() !== sugg.toLowerCase() &&
    stripDiacriticsLower(orig) === stripDiacriticsLower(sugg)
  ) {
    return "accent";
  }

  if (correction.category && VALID_CATEGORIES.has(correction.category)) {
    return correction.category;
  }

  const note = correction.note ?? "";
  if (NATURALNESS_NOTE_RE.test(note)) return "naturalness";
  if (AGREEMENT_NOTE_RE.test(note)) return "agreement";
  if (SPELLING_NOTE_RE.test(note)) return "spelling";

  const singleWord = !/\s/.test(orig) && !/\s/.test(sugg);
  if (
    singleWord &&
    orig.length >= 3 &&
    smallLevenshtein(stripDiacriticsLower(orig), stripDiacriticsLower(sugg)) <= 2
  ) {
    return "spelling";
  }

  return "grammar";
}

export function getEssayCategoryLabel(
  category: EssayCorrectionCategory | undefined,
  locale: UiLocale
): string {
  const safeCategory: EssayCorrectionCategory =
    category && VALID_CATEGORIES.has(category) ? category : "grammar";
  if (locale === "pt") {
    switch (safeCategory) {
      case "accent":
        return "Acento";
      case "spelling":
        return "Grafia";
      case "agreement":
        return "Concordância";
      case "grammar":
        return "Gramática";
      case "vocabulary":
        return "Vocabulário";
      case "naturalness":
        return "Naturalidade";
      case "kanji":
        return "Kanji";
    }
  }
  switch (safeCategory) {
    case "accent":
      return "Accent";
    case "spelling":
      return "Spelling";
    case "agreement":
      return "Agreement";
    case "grammar":
      return "Grammar";
    case "vocabulary":
      return "Vocabulary";
    case "naturalness":
      return "Naturalness";
    case "kanji":
      return "Kanji";
  }
}

export function getEssayAspectLabel(
  key: keyof EssayAspectScores,
  locale: UiLocale
): string {
  if (locale === "pt") {
    switch (key) {
      case "grammar":
        return "Gramática";
      case "naturalness":
        return "Naturalidade";
      case "agreement":
        return "Concordância";
      case "spelling":
        return "Grafia";
      case "accents":
        return "Acentos";
      case "kanji":
        return "Kanji";
    }
  }
  switch (key) {
    case "grammar":
      return "Grammar";
    case "naturalness":
      return "Naturalness";
    case "agreement":
      return "Agreement";
    case "spelling":
      return "Spelling";
    case "accents":
      return "Accents";
    case "kanji":
      return "Kanji";
  }
}

export function parseFiniteScore(value: unknown): number | null {
  if (value === null || value === undefined || typeof value === "boolean") return null;
  if (typeof value === "string" && value.trim() === "") return null;
  const num = Number(value);
  return Number.isFinite(num) ? num : null;
}

function clampScore(value: unknown, fallback: number): number {
  const num = parseFiniteScore(value);
  if (num === null) return Math.max(0, Math.min(100, Math.round(fallback)));
  return Math.max(0, Math.min(100, Math.round(num)));
}

export function sanitizeEssayAspectScores(
  raw: unknown,
  language: Language,
  fallbackOverall: number
): EssayAspectScores {
  const obj = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
  if (language === "FR") {
    return {
      grammar: clampScore(obj.grammar, fallbackOverall),
      naturalness: clampScore(obj.naturalness, fallbackOverall),
      agreement: clampScore(obj.agreement, fallbackOverall),
      spelling: clampScore(obj.spelling, fallbackOverall),
      accents: clampScore(obj.accents ?? obj.accent, fallbackOverall),
    };
  }
  return {
    grammar: clampScore(obj.grammar, fallbackOverall),
    naturalness: clampScore(obj.naturalness, fallbackOverall),
    kanji: clampScore(obj.kanji, fallbackOverall),
  };
}

export const ESSAY_SCORE_WEIGHTS = {
  FR: {
    grammar: 0.3,
    naturalness: 0.3,
    agreement: 0.15,
    spelling: 0.15,
    accents: 0.1,
  },
  JP: {
    grammar: 0.4,
    kanji: 0.4,
    naturalness: 0.2,
  },
} as const;

/**
 * Compute the overall 0-100 essay score deterministically from per-aspect scores.
 * - FR: Grammar 30%, Naturalness 30%, Agreement 15%, Spelling 15%, Accents 10%
 * - JP: Grammar 40%, Kanji 40%, Naturalness 20%
 */
export function computeWeightedEssayScore(
  aspectScores: EssayAspectScores,
  language: Language
): number {
  if (language === "FR") {
    const w = ESSAY_SCORE_WEIGHTS.FR;
    const total =
      aspectScores.grammar * w.grammar +
      aspectScores.naturalness * w.naturalness +
      (aspectScores.agreement ?? aspectScores.grammar) * w.agreement +
      (aspectScores.spelling ?? aspectScores.grammar) * w.spelling +
      (aspectScores.accents ?? aspectScores.grammar) * w.accents;
    return clampScore(total, 90);
  }
  const w = ESSAY_SCORE_WEIGHTS.JP;
  const total =
    aspectScores.grammar * w.grammar +
    (aspectScores.kanji ?? aspectScores.grammar) * w.kanji +
    aspectScores.naturalness * w.naturalness;
  return clampScore(total, 90);
}

export function sanitizeEssayCorrections(raw: unknown): EssayCorrection[] {
  if (!Array.isArray(raw)) return [];
  const out: EssayCorrection[] = [];
  const seen = new Set<string>();
  for (const item of raw) {
    if (!item || typeof item !== "object") continue;
    const obj = item as {
      original?: unknown;
      suggestion?: unknown;
      note?: unknown;
      category?: unknown;
    };
    const original = typeof obj.original === "string" ? obj.original.normalize("NFC").trim() : "";
    const suggestion =
      typeof obj.suggestion === "string" ? obj.suggestion.normalize("NFC").trim() : "";
    const rawNote = typeof obj.note === "string" ? obj.note.trim() : "";
    if (!original || !suggestion || original === suggestion) continue;
    const rawCat =
      typeof obj.category === "string"
        ? (obj.category.trim().toLowerCase() as EssayCorrectionCategory)
        : undefined;
    const category = resolveEssayCorrectionCategory({
      original,
      suggestion,
      note: rawNote,
      category: rawCat && VALID_CATEGORIES.has(rawCat) ? rawCat : undefined,
    });
    const note = correctionNeedsNote(category) ? rawNote : "";
    const dedupeKey = `${original}\0${suggestion}\0${note}`;
    if (seen.has(dedupeKey)) continue;
    seen.add(dedupeKey);
    out.push({
      original,
      suggestion,
      note,
      category,
    });
  }
  return out;
}

export interface EssayTextSegment {
  text: string;
  correctionIndex?: number;
}

const WORD_CHAR_RE = /[\p{L}\p{N}]/u;
const CJK_CHAR_RE = /[\u3005-\u3007\u3040-\u30ff\u3400-\u9fff\uff66-\uff9f]/;
const isNonCjkWordChar = (ch: string) =>
  Boolean(ch) && WORD_CHAR_RE.test(ch) && !CJK_CHAR_RE.test(ch);

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, (ch) => `\\${ch}`);
}

/**
 * Locate each correction's `original` verbatim span inside `essayText` so we can
 * render interactive dotted underlines directly inside the learner's essay.
 */
export function segmentEssayWithCorrections(
  essayText: string,
  corrections: EssayCorrection[]
): EssayTextSegment[] {
  const text = essayText.normalize("NFC");
  if (!text || corrections.length === 0) {
    return text ? [{ text }] : [];
  }
  const normalizeQuotes = (s: string) => s.replace(/[‘’`´]/g, "'").replace(/[“”]/g, '"');
  const searchableText = normalizeQuotes(text);

  type Span = { start: number; end: number; correctionIndex: number };
  const occupied: Array<{ start: number; end: number }> = [];
  const spans: Span[] = [];

  const overlaps = (start: number, end: number) =>
    occupied.some((r) => start < r.end && end > r.start);

  const findMatch = (
    needle: string,
    caseInsensitive: boolean
  ): { start: number; end: number } | null => {
    const cleanNeedle = normalizeQuotes(needle.normalize("NFC").trim());
    if (!cleanNeedle) return null;
    const firstChar = cleanNeedle[0];
    const lastChar = cleanNeedle[cleanNeedle.length - 1];
    const checkStartBoundary = isNonCjkWordChar(firstChar);
    const checkEndBoundary = isNonCjkWordChar(lastChar);
    const flags = caseInsensitive ? "giu" : "gu";
    const re = new RegExp(escapeRegex(cleanNeedle), flags);
    let m: RegExpExecArray | null;
    while ((m = re.exec(searchableText)) !== null) {
      const start = m.index;
      const end = start + m[0].length;
      if (checkStartBoundary || checkEndBoundary) {
        const before = start > 0 ? searchableText[start - 1] : "";
        const after = end < searchableText.length ? searchableText[end] : "";
        if (
          (checkStartBoundary && isNonCjkWordChar(before)) ||
          (checkEndBoundary && isNonCjkWordChar(after))
        ) {
          continue;
        }
      }
      if (!overlaps(start, end)) {
        return { start, end };
      }
    }
    return null;
  };

  corrections.forEach((corr, correctionIndex) => {
    const found = findMatch(corr.original, false) ?? findMatch(corr.original, true);
    if (found) {
      occupied.push(found);
      spans.push({ ...found, correctionIndex });
    }
  });

  if (spans.length === 0) {
    return [{ text }];
  }

  spans.sort((a, b) => a.start - b.start);

  const out: EssayTextSegment[] = [];
  let cursor = 0;
  for (const span of spans) {
    if (span.start > cursor) {
      out.push({ text: text.slice(cursor, span.start) });
    }
    out.push({
      text: text.slice(span.start, span.end),
      correctionIndex: span.correctionIndex,
    });
    cursor = span.end;
  }
  if (cursor < text.length) {
    out.push({ text: text.slice(cursor) });
  }

  return out;
}

/**
 * Returns only corrections that failed to match a verbatim span inside `essayText`.
 * Normally empty when the AI quotes `original` verbatim.
 */
export function getUnmatchedEssayCorrections(
  essayText: string,
  corrections: EssayCorrection[]
): EssayCorrection[] {
  if (corrections.length === 0) return [];
  const segments = segmentEssayWithCorrections(essayText, corrections);
  const matched = new Set<number>();
  for (const seg of segments) {
    if (seg.correctionIndex !== undefined) {
      matched.add(seg.correctionIndex);
    }
  }
  return corrections.filter((_, idx) => !matched.has(idx));
}

export interface TrimmedCorrectionSpan {
  prefix: string;
  original: string;
  suggestion: string;
  suffix: string;
}

/**
 * Strip identical leading/trailing word tokens shared between `original` and `suggestion`
 * so inline diffs only cross out the words that actually changed (e.g.
 * "beaucoup de déjets jetté à la rue" -> "beaucoup de déchets jetés dans la rue"
 * renders unchanged "beaucoup de " and " la rue" as plain text around the edit).
 */
const JP_SCRIPT_RE = /[\u3040-\u30ff\u4e00-\u9fff]/;
const JP_KATAKANA_CHAR_RE = /[\u30a0-\u30ffー]/;
const JP_SINGLE_KEEP_RE = /[\u4e00-\u9fff々〆ヵヶ、。！？,.!?\s「」『』（）()]/;
const JP_ATOMIC_UNIT_RE =
  /([\u4e00-\u9fff々〆ヵヶ\u3040-\u30ff]+)\[([^\[\]\s]+)\]|[\u4e00-\u9fff々〆ヵヶ]+|[\u30a0-\u30ffー]+|[A-Za-z0-9]+|[\s\S]/gu;

function trimJapaneseCorrectionAffixes(
  original: string,
  suggestion: string
): TrimmedCorrectionSpan {
  // Never slice when `original` itself already contains bracket furigana.
  if (original.includes("[") && original.includes("]")) {
    return { prefix: "", original, suggestion, suffix: "" };
  }

  const suggUnits: Array<{ raw: string; plain: string }> = [];
  for (const match of suggestion.matchAll(JP_ATOMIC_UNIT_RE)) {
    if (match[1] !== undefined) {
      suggUnits.push({ raw: match[0], plain: match[1] });
    } else {
      suggUnits.push({ raw: match[0], plain: match[0] });
    }
  }
  if (suggUnits.length === 0) {
    return { prefix: "", original, suggestion, suffix: "" };
  }

  let origStart = 0;
  let suggStart = 0;
  while (suggStart < suggUnits.length) {
    const unit = suggUnits[suggStart];
    const nextOrigStart = origStart + unit.plain.length;
    if (nextOrigStart > original.length || !original.startsWith(unit.plain, origStart)) {
      break;
    }
    // Never split inside a katakana loanword run.
    if (
      JP_KATAKANA_CHAR_RE.test(unit.plain[unit.plain.length - 1] ?? "") &&
      nextOrigStart < original.length &&
      JP_KATAKANA_CHAR_RE.test(original[nextOrigStart])
    ) {
      break;
    }
    origStart = nextOrigStart;
    suggStart += 1;
  }

  let origEnd = original.length;
  let suggEnd = suggUnits.length;
  while (suggEnd > suggStart) {
    const unit = suggUnits[suggEnd - 1];
    const nextOrigEnd = origEnd - unit.plain.length;
    if (
      nextOrigEnd < origStart ||
      original.slice(nextOrigEnd, origEnd) !== unit.plain
    ) {
      break;
    }
    if (
      JP_KATAKANA_CHAR_RE.test(unit.plain[0] ?? "") &&
      nextOrigEnd > origStart &&
      JP_KATAKANA_CHAR_RE.test(original[nextOrigEnd - 1])
    ) {
      break;
    }
    origEnd = nextOrigEnd;
    suggEnd -= 1;
  }

  // If plain text is identical (e.g. only bracket furigana added), leave span intact.
  if (origStart === origEnd && suggStart === suggEnd) {
    return { prefix: "", original, suggestion, suffix: "" };
  }

  // Avoid peeling a single lone hiragana off a verb stem (e.g. あ from あります -> あった).
  if (origStart === 1 && !JP_SINGLE_KEEP_RE.test(original[0])) {
    origStart = 0;
    suggStart = 0;
  }
  const suffixLen = original.length - origEnd;
  if (suffixLen === 1 && !JP_SINGLE_KEEP_RE.test(original[origEnd])) {
    origEnd = original.length;
    suggEnd = suggUnits.length;
  }

  if (origStart === 0 && origEnd === original.length) {
    return { prefix: "", original, suggestion, suffix: "" };
  }

  const prefix = suggUnits
    .slice(0, suggStart)
    .map((u) => u.raw)
    .join("");
  const coreOriginal = original.slice(origStart, origEnd);
  const coreSuggestion = suggUnits
    .slice(suggStart, suggEnd)
    .map((u) => u.raw)
    .join("");
  const suffix = suggUnits
    .slice(suggEnd)
    .map((u) => u.raw)
    .join("");

  return { prefix, original: coreOriginal, suggestion: coreSuggestion, suffix };
}

export function trimSharedCorrectionAffixes(
  original: string,
  suggestion: string
): TrimmedCorrectionSpan {
  if (!original || !suggestion) {
    return { prefix: "", original, suggestion, suffix: "" };
  }
  if (JP_SCRIPT_RE.test(original) || JP_SCRIPT_RE.test(suggestion)) {
    return trimJapaneseCorrectionAffixes(original, suggestion);
  }
  // Never slice inside bracket notation for non-Japanese spans.
  if (
    (original.includes("[") && original.includes("]")) ||
    (suggestion.includes("[") && suggestion.includes("]"))
  ) {
    return { prefix: "", original, suggestion, suffix: "" };
  }
  // Only split on whitespace boundaries for space-delimited languages (keeps single words intact).
  if (!/\s/.test(original) && !/\s/.test(suggestion)) {
    return { prefix: "", original, suggestion, suffix: "" };
  }

  const origParts = original.split(/(\s+)/).filter((p) => p.length > 0);
  const suggParts = suggestion.split(/(\s+)/).filter((p) => p.length > 0);
  const normToken = (token: string) => token.replace(/[\u2018\u2019\u02bc]/g, "'");

  let prefixCount = 0;
  while (
    prefixCount < origParts.length &&
    prefixCount < suggParts.length &&
    normToken(origParts[prefixCount]) === normToken(suggParts[prefixCount])
  ) {
    prefixCount += 1;
  }

  let suffixCount = 0;
  while (
    suffixCount < origParts.length - prefixCount &&
    suffixCount < suggParts.length - prefixCount &&
    normToken(origParts[origParts.length - 1 - suffixCount]) ===
      normToken(suggParts[suggParts.length - 1 - suffixCount])
  ) {
    suffixCount += 1;
  }

  let prefix = origParts.slice(0, prefixCount).join("");
  let coreOriginal = origParts.slice(prefixCount, origParts.length - suffixCount).join("");
  let coreSuggestion = suggParts.slice(prefixCount, suggParts.length - suffixCount).join("");
  let suffix = origParts.slice(origParts.length - suffixCount).join("");

  // Move shared or single-sided boundary whitespace out of the interactive span so
  // underlines/strikethroughs wrap only actual text while keeping natural spacing.
  const origTrim = coreOriginal.trim();
  const suggTrim = coreSuggestion.trim();

  if (!origTrim && !suggTrim) {
    return { prefix: "", original, suggestion, suffix: "" };
  }

  if (!origTrim) {
    // Pure insertion: move leading/trailing whitespace of the inserted text into prefix/suffix.
    const lead = /^(\s+)/.exec(coreSuggestion)?.[1] ?? "";
    const trail = /(\s+)$/.exec(coreSuggestion)?.[1] ?? "";
    prefix += lead;
    suffix = trail + suffix;
    coreOriginal = "";
    coreSuggestion = suggTrim;
  } else if (!suggTrim) {
    // Pure deletion: move leading/trailing whitespace of the deleted text into prefix/suffix.
    const lead = /^(\s+)/.exec(coreOriginal)?.[1] ?? "";
    const trail = /(\s+)$/.exec(coreOriginal)?.[1] ?? "";
    prefix += lead;
    suffix = trail + suffix;
    coreOriginal = origTrim;
    coreSuggestion = "";
  } else {
    // Substitution: peel shared leading/trailing whitespace cleanly into prefix/suffix.
    const leadOrig = /^(\s+)/.exec(coreOriginal)?.[1] ?? "";
    const leadSugg = /^(\s+)/.exec(coreSuggestion)?.[1] ?? "";
    if (leadOrig && leadOrig === leadSugg) {
      prefix += leadOrig;
      coreOriginal = coreOriginal.slice(leadOrig.length);
      coreSuggestion = coreSuggestion.slice(leadSugg.length);
    }
    const trailOrig = /(\s+)$/.exec(coreOriginal)?.[1] ?? "";
    const trailSugg = /(\s+)$/.exec(coreSuggestion)?.[1] ?? "";
    if (trailOrig && trailOrig === trailSugg) {
      suffix = trailOrig + suffix;
      coreOriginal = coreOriginal.slice(0, coreOriginal.length - trailOrig.length);
      coreSuggestion = coreSuggestion.slice(0, coreSuggestion.length - trailSugg.length);
    }
  }

  return { prefix, original: coreOriginal, suggestion: coreSuggestion, suffix };
}

const LEADING_BULLET_RE = /^(?:[-•*]|\d+[.)])\s+/;
const MULTI_CLAUSE_CONJ_RE = /^(?:and|e)\s+/i;

function isSubstantialClause(clause: string): boolean {
  const trimmed = clause.trim();
  if (trimmed.length < 10) return false;
  const words = trimmed.split(/\s+/).filter(Boolean);
  return words.length >= 3 || trimmed.length >= 16;
}

// Bracketing pairs that wrap quoted examples. Straight quotes and ‘’ are excluded
// because ’ doubles as the French apostrophe.
const NOTE_QUOTE_PAIRS: Record<string, string> = {
  "«": "»",
  "“": "”",
  "「": "」",
  "『": "』",
  "(": ")",
  "（": "）",
};
const NOTE_CLOSERS = new Set(Object.values(NOTE_QUOTE_PAIRS));
const NOTE_FOLLOWING_CLOSER_RE = /[»”’)\]」』）]/;
const NOTE_AFTER_KUTEN_RE = /[」』）)"”’»、,.;:!?]/;
const NOTE_P_ABBREV_END_RE = /(?:^|[^\p{L}])[Pp]\.$/u;
const NOTE_ABBREV_END_RE =
  /(?:^|[^\p{L}])(?:[Ee]\.g|[Ii]\.e|[Ee]x|[Ee]tc|[Vv]s|Mr|Ms|Dr|M|Mme|Mlle|[Cc]f)\.$/u;

/**
 * Splits a note into sentences only at sentence ends that sit outside any quoted or
 * parenthesized span. Returns null when brackets stay unbalanced so callers can fall back.
 */
function splitNoteSentencesOutsideQuotes(text: string): string[] | null {
  const stack: string[] = [];
  const out: string[] = [];
  let start = 0;
  const len = text.length;
  for (let i = 0; i < len; i++) {
    const ch = text[i];
    const closer = NOTE_QUOTE_PAIRS[ch];
    if (closer) {
      stack.push(closer);
      continue;
    }
    if (NOTE_CLOSERS.has(ch)) {
      const at = stack.lastIndexOf(ch);
      if (at >= 0) stack.length = at;
      continue;
    }
    if (stack.length > 0) continue;
    if (ch === "。") {
      const next = text[i + 1];
      if (next !== undefined && NOTE_AFTER_KUTEN_RE.test(next)) continue;
      out.push(text.slice(start, i + 1));
      let m = i + 1;
      while (m < len && /\s/.test(text[m])) m++;
      start = m;
      i = m - 1;
      continue;
    }
    if (ch === "." || ch === "!" || ch === "?") {
      let j = i;
      while (j + 1 < len && /[.!?]/.test(text[j + 1])) j++;
      const k = j + 1;
      if (k >= len || !/\s/.test(text[k])) {
        i = j;
        continue;
      }
      let m = k;
      while (m < len && /\s/.test(text[m])) m++;
      if (m < len && NOTE_FOLLOWING_CLOSER_RE.test(text[m])) {
        i = j;
        continue;
      }
      if (NOTE_ABBREV_END_RE.test(text.slice(start, j + 1))) {
        i = j;
        continue;
      }
      // "p. ex." (par exemple / por exemplo) is one abbreviation split across a space
      if (NOTE_P_ABBREV_END_RE.test(text.slice(start, j + 1)) && /^ex\./i.test(text.slice(m))) {
        i = j;
        continue;
      }
      out.push(text.slice(start, j + 1));
      start = m;
      i = m - 1;
    }
  }
  if (stack.length > 0) return null;
  if (start < len) out.push(text.slice(start));
  return out;
}

/**
 * Splits a multi-point essay correction note into clean bullet points for the popover.
 * - Explicit newline-separated lines (with or without leading `-`/`•`) always become bullets.
 * - Multi-sentence notes become one bullet per sentence.
 * - Single-sentence multi-clause lists (e.g. "A needs X, B has Y, and C is not needed.")
 *   are split into bullets when 3+ substantial clauses are present, while single-point
 *   notes with a normal comma stay a single paragraph.
 */
export function splitEssayCorrectionNote(note: string): string[] {
  const trimmed = note.trim();
  if (!trimmed) return [];

  // 1. Explicit newline-separated items
  if (trimmed.includes("\n")) {
    const lines = trimmed
      .split(/\r?\n+/)
      .map((line) => line.trim().replace(LEADING_BULLET_RE, "").trim())
      .filter(Boolean);
    if (lines.length >= 2) return lines;
  }

  // 2. Multiple sentences (avoiding common abbreviations like e.g., i.e., ex., etc.)
  //    Sentence ends inside quoted or parenthesized examples never split the note.
  const sentences = (
    splitNoteSentencesOutsideQuotes(trimmed) ??
    trimmed.split(
      /(?:(?<!\b(?:e\.g|i\.e|ex|etc|vs|Mr|Ms|Dr)\.)(?<!\bp\.(?=\s+ex\.))(?<=[.!?])(?!\s*[»”’)\]」』])\s+|(?<=。)(?![」』）)"”’»、,.;:!?])\s*)/i
    )
  )
    .map((s) => s.trim())
    .filter(Boolean);
  if (sentences.length >= 2 && sentences.every((s) => s.length >= 8)) {
    return sentences;
  }

  // 3. Single sentence listing 3+ independent clauses separated by commas + "and"/"e"
  const rawCommaParts = trimmed.split(/,\s+/).map((p) => p.trim()).filter(Boolean);
  if (rawCommaParts.length >= 3) {
    const lastPart = rawCommaParts[rawCommaParts.length - 1];
    if (MULTI_CLAUSE_CONJ_RE.test(lastPart)) {
      const cleaned = rawCommaParts.map((part, idx) =>
        idx === rawCommaParts.length - 1 ? part.replace(MULTI_CLAUSE_CONJ_RE, "").trim() : part
      );
      if (cleaned.every(isSubstantialClause)) {
        return cleaned;
      }
    }
  }

  return [trimmed];
}

