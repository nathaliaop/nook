import type { EssayCorrection, EssayCorrectionCategory, UiLocale } from "@/types/nook";

const VALID_CATEGORIES = new Set<EssayCorrectionCategory>([
  "accent",
  "spelling",
  "grammar",
  "naturalness",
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
const SPELLING_NOTE_RE =
  /\b(spell|spelling|typo|misspell|orthograph|ortograf|grafia|escrita|digitaç|digitac)\b/i;

/**
 * Determine the correction category for display on essay popovers and suggestion cards.
 * Respects valid AI-provided categories while accurately classifying legacy archived
 * essays and enforcing "accent" whenever only diacritics differ.
 */
export function resolveEssayCorrectionCategory(
  correction: Pick<EssayCorrection, "original" | "suggestion" | "note" | "category">
): EssayCorrectionCategory {
  const orig = correction.original.normalize("NFC").trim();
  const sugg = correction.suggestion.normalize("NFC").trim();
  if (orig && sugg && orig !== sugg && stripDiacriticsLower(orig) === stripDiacriticsLower(sugg)) {
    return "accent";
  }

  if (correction.category && VALID_CATEGORIES.has(correction.category)) {
    return correction.category;
  }

  const note = correction.note ?? "";
  if (NATURALNESS_NOTE_RE.test(note)) return "naturalness";
  if (SPELLING_NOTE_RE.test(note)) return "spelling";

  const singleWord = !/\s/.test(orig) && !/\s/.test(sugg);
  if (singleWord && orig.length >= 3 && smallLevenshtein(stripDiacriticsLower(orig), stripDiacriticsLower(sugg)) <= 2) {
    return "spelling";
  }

  return "grammar";
}

export function getEssayCategoryLabel(
  category: EssayCorrectionCategory,
  locale: UiLocale
): string {
  if (locale === "pt") {
    switch (category) {
      case "accent":
        return "Acento";
      case "spelling":
        return "Grafia";
      case "grammar":
        return "Gramática";
      case "naturalness":
        return "Naturalidade";
    }
  }
  switch (category) {
    case "accent":
      return "Accent";
    case "spelling":
      return "Spelling";
    case "grammar":
      return "Grammar";
    case "naturalness":
      return "Naturalness";
  }
}

export function sanitizeEssayCorrections(raw: unknown): EssayCorrection[] {
  if (!Array.isArray(raw)) return [];
  const out: EssayCorrection[] = [];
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
    const note = typeof obj.note === "string" ? obj.note.trim() : "";
    if (!original || !suggestion) continue;
    const rawCat =
      typeof obj.category === "string" ? (obj.category.trim().toLowerCase() as EssayCorrectionCategory) : undefined;
    const category = resolveEssayCorrectionCategory({
      original,
      suggestion,
      note,
      category: rawCat && VALID_CATEGORIES.has(rawCat) ? rawCat : undefined,
    });
    out.push({ original, suggestion, note, category });
  }
  return out;
}

export interface EssayTextSegment {
  text: string;
  correctionIndex?: number;
}

const WORD_CHAR_RE = /[\p{L}\p{N}]/u;
const CJK_CHAR_RE = /[\u3040-\u30ff\u3400-\u9fff]/;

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

  type Span = { start: number; end: number; correctionIndex: number };
  const occupied: Array<{ start: number; end: number }> = [];
  const spans: Span[] = [];

  const overlaps = (start: number, end: number) =>
    occupied.some((r) => start < r.end && end > r.start);

  const findMatch = (needle: string, caseInsensitive: boolean): { start: number; end: number } | null => {
    const cleanNeedle = needle.normalize("NFC").trim();
    if (!cleanNeedle) return null;
    const singleLatinWord = !/\s/.test(cleanNeedle) && !CJK_CHAR_RE.test(cleanNeedle);
    const flags = caseInsensitive ? "giu" : "gu";
    const re = new RegExp(escapeRegex(cleanNeedle), flags);
    let m: RegExpExecArray | null;
    while ((m = re.exec(text)) !== null) {
      const start = m.index;
      const end = start + m[0].length;
      if (singleLatinWord) {
        const before = start > 0 ? text[start - 1] : "";
        const after = end < text.length ? text[end] : "";
        if ((before && WORD_CHAR_RE.test(before)) || (after && WORD_CHAR_RE.test(after))) {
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
