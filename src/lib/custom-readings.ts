import type {
  GradedReadingItem,
  ReadingComprehensionQuestion,
  ReadingGlossaryEntry,
  ReadingLevelBadge,
  ReadingParagraph,
} from "@/data/graded-reading-types";
import { stripInlineRuby } from "@/lib/reading-progress";
import { isValidReadingSourceKind } from "@/lib/reading-source";
import { normalizeCardDefinition } from "@/lib/typography";
import type { Language, UiLocale } from "@/types/nook";

export const CUSTOM_READINGS_STORAGE_KEY = "nook_custom_readings_v1";

const DEFAULT_CUSTOM_READING_SUBTITLES_PT: Record<string, string> = {
  "Pasted Japanese text": "Texto em japonês colado",
  "Pasted French text": "Texto em francês colado",
  "Custom Japanese text": "Texto personalizado em japonês",
  "Custom French text": "Texto personalizado em francês",
};

export function localizeReadingSubtitle(englishTitle: string, locale: UiLocale): string {
  if (locale !== "pt") return englishTitle;
  const trimmed = englishTitle.trim();
  return Object.hasOwn(DEFAULT_CUSTOM_READING_SUBTITLES_PT, trimmed)
    ? DEFAULT_CUSTOM_READING_SUBTITLES_PT[trimmed]
    : englishTitle;
}

function normalizeLevelBadge(v: unknown): ReadingLevelBadge | null {
  if (typeof v !== "string") return null;
  const normalized = v.replace(/\s*\u00b7\s*([A-Z0-9+]+)$/, " ($1)");
  if (
    normalized === "Easy (N5)" ||
    normalized === "Steady (N4)" ||
    normalized === "Stretch (N3)" ||
    normalized === "Stretch (N2)" ||
    normalized === "Easy (A2)" ||
    normalized === "Steady (B1)" ||
    normalized === "Stretch (B1+)" ||
    normalized === "Stretch (B2)"
  ) {
    return normalized;
  }
  return null;
}

function sanitizeGlossary(raw: unknown): ReadingGlossaryEntry[] {
  if (!Array.isArray(raw)) return [];
  const out: ReadingGlossaryEntry[] = [];
  for (const entry of raw) {
    if (!entry || typeof entry !== "object") continue;
    const obj = entry as Record<string, unknown>;
    const word = typeof obj.word === "string" ? obj.word.trim() : "";
    const meaning =
      typeof obj.meaning === "string" ? normalizeCardDefinition(obj.meaning) : "";
    const reading = typeof obj.reading === "string" ? obj.reading.trim() : undefined;
    if (word && meaning) {
      out.push(reading ? { word, reading, meaning } : { word, meaning });
    }
  }
  return out;
}

function sanitizeParagraphs(raw: unknown): ReadingParagraph[] {
  if (!Array.isArray(raw)) return [];
  const out: ReadingParagraph[] = [];
  for (const p of raw) {
    if (!p || typeof p !== "object") continue;
    const obj = p as Record<string, unknown>;
    const text = typeof obj.text === "string" ? obj.text.trim() : "";
    const english = typeof obj.english === "string" ? obj.english.trim() : "";
    if (text) out.push({ text, english });
  }
  return out;
}

function sanitizeComprehension(raw: unknown): ReadingComprehensionQuestion[] | undefined {
  if (!Array.isArray(raw)) return undefined;
  const out: ReadingComprehensionQuestion[] = [];
  for (const entry of raw) {
    if (!entry || typeof entry !== "object") continue;
    const obj = entry as Record<string, unknown>;
    const question = typeof obj.question === "string" ? obj.question.trim() : "";
    const rawOptions = Array.isArray(obj.options) ? obj.options : [];
    const rawCorrectIndex =
      typeof obj.correctIndex === "number" && Number.isInteger(obj.correctIndex)
        ? obj.correctIndex
        : -1;
    const options: string[] = [];
    const keptIndices: number[] = [];
    let correctIndex = -1;
    for (let i = 0; i < rawOptions.length; i += 1) {
      const o = rawOptions[i];
      if (typeof o === "string" && o.trim().length > 0) {
        if (i === rawCorrectIndex) correctIndex = options.length;
        options.push(o.trim());
        keptIndices.push(i);
      }
    }
    if (!question || options.length < 2 || correctIndex < 0) {
      continue;
    }
    const questionPt =
      typeof obj.questionPt === "string" && obj.questionPt.trim()
        ? obj.questionPt.trim()
        : undefined;
    let optionsPt: string[] | undefined;
    if (Array.isArray(obj.optionsPt) && obj.optionsPt.length === rawOptions.length) {
      const mappedPt = keptIndices.map((i) => {
        const val = (obj.optionsPt as unknown[])[i];
        return typeof val === "string" ? val.trim() : "";
      });
      if (mappedPt.every((s) => s.length > 0)) {
        optionsPt = mappedPt;
      }
    }
    const explanation = typeof obj.explanation === "string" ? obj.explanation.trim() : "";
    const explanationPt =
      typeof obj.explanationPt === "string" && obj.explanationPt.trim()
        ? obj.explanationPt.trim()
        : undefined;
    out.push({
      question,
      ...(questionPt ? { questionPt } : {}),
      options,
      ...(optionsPt ? { optionsPt } : {}),
      correctIndex,
      explanation,
      ...(explanationPt ? { explanationPt } : {}),
    });
  }
  return out.length > 0 ? out : undefined;
}

const UNSAFE_READING_IDS = new Set(["__proto__", "constructor", "prototype"]);

export function sanitizeReadingSourceUrl(raw: unknown): string | undefined {
  if (typeof raw !== "string") return undefined;
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > 2000) return undefined;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return undefined;
    return parsed.toString();
  } catch {
    return undefined;
  }
}

export function sanitizeCustomReadingItem(item: unknown): GradedReadingItem | null {
  if (!item || typeof item !== "object" || Array.isArray(item)) return null;
  const obj = item as Record<string, unknown>;
  const id = typeof obj.id === "string" ? obj.id.trim() : "";
  const language = obj.language === "JP" || obj.language === "FR" ? obj.language : null;
  const title = typeof obj.title === "string" ? obj.title.trim() : "";
  const englishTitle = typeof obj.englishTitle === "string" ? obj.englishTitle.trim() : "";
  const chaptersRaw = Array.isArray(obj.chapters) ? obj.chapters : [];
  if (!id || UNSAFE_READING_IDS.has(id) || !language || !title || chaptersRaw.length === 0) return null;

  const chapters = chaptersRaw
    .map((ch) => {
      if (!ch || typeof ch !== "object") return null;
      const cObj = ch as Record<string, unknown>;
      const paragraphs = sanitizeParagraphs(cObj.paragraphs);
      if (paragraphs.length === 0) return null;
      const comprehension = sanitizeComprehension(cObj.comprehension);
      return {
        title: typeof cObj.title === "string" && cObj.title.trim() ? cObj.title.trim() : title,
        titleRuby:
          typeof cObj.titleRuby === "string" && cObj.titleRuby.trim()
            ? cObj.titleRuby.trim()
            : undefined,
        subtitle:
          typeof cObj.subtitle === "string" && cObj.subtitle.trim()
            ? cObj.subtitle.trim()
            : undefined,
        paragraphs,
        glossary: sanitizeGlossary(cObj.glossary),
        ...(comprehension ? { comprehension } : {}),
      };
    })
    .filter((c): c is NonNullable<typeof c> => c !== null);

  if (chapters.length === 0) return null;

  const sourceUrl = sanitizeReadingSourceUrl(obj.sourceUrl);

  return {
    id,
    language,
    format: chapters.length > 1 ? "book" : "short",
    origin: "custom",
    sourceKind: isValidReadingSourceKind(obj.sourceKind)
      ? obj.sourceKind === "user"
        ? "original"
        : obj.sourceKind
      : id.startsWith("custom-ai-")
        ? "ai"
        : "original",
    sourceAttribution:
      typeof obj.sourceAttribution === "string" && obj.sourceAttribution.trim()
        ? obj.sourceAttribution.trim()
        : undefined,
    ...(sourceUrl ? { sourceUrl } : {}),
    author:
      typeof obj.author === "string" && obj.author.trim() ? obj.author.trim() : undefined,
    title,
    titleRuby:
      typeof obj.titleRuby === "string" && obj.titleRuby.trim()
        ? obj.titleRuby.trim()
        : undefined,
    englishTitle: englishTitle || (language === "JP" ? "Custom Japanese text" : "Custom French text"),
    levelBadge:
      normalizeLevelBadge(obj.levelBadge) ??
      (language === "JP" ? "Steady (N4)" : "Steady (B1)"),
    readTimeLabel:
      typeof obj.readTimeLabel === "string" && obj.readTimeLabel.trim()
        ? obj.readTimeLabel.trim()
        : "3 min",
    blurb: typeof obj.blurb === "string" ? obj.blurb.trim() : "",
    chapters,
  };
}

export function sanitizeCustomReadings(raw: unknown): GradedReadingItem[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const out: GradedReadingItem[] = [];
  for (const item of raw) {
    const clean = sanitizeCustomReadingItem(item);
    if (!clean || seen.has(clean.id)) continue;
    seen.add(clean.id);
    out.push(clean);
  }
  return out;
}

export function readCustomReadings(
  storage?: Pick<Storage, "getItem">
): GradedReadingItem[] {
  try {
    const store =
      storage ?? (typeof window !== "undefined" ? window.localStorage : undefined);
    if (!store) return [];
    const raw = store.getItem(CUSTOM_READINGS_STORAGE_KEY);
    if (!raw) return [];
    return sanitizeCustomReadings(JSON.parse(raw));
  } catch {
    return [];
  }
}

export function writeCustomReadings(
  items: GradedReadingItem[],
  storage?: Pick<Storage, "setItem">
): void {
  try {
    const store =
      storage ?? (typeof window !== "undefined" ? window.localStorage : undefined);
    if (!store) return;
    store.setItem(CUSTOM_READINGS_STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage quota or security errors
  }
}

/**
 * Convert user-pasted Japanese or French text into a clean GradedReadingItem
 * that works offline inside GradedReaderView (with audio slider + word popovers).
 */
export function buildPastedReadingItem(params: {
  language: Language;
  title?: string;
  rawText: string;
  sourceUrl?: string;
  sourceAttribution?: string;
  nowMs?: number;
}): GradedReadingItem {
  const normalized = params.rawText.replace(/\r\n/g, "\n");
  // Pasted Japanese (e.g. from Wikipedia) carries citation markers like [1] or [注 1].
  // Kanji followed by brackets parse as inline furigana, so drop brackets whose content is not kana.
  const cleaned = (
    params.language === "JP"
      ? normalized.replace(/\[(?![\u3041-\u3096\u30a1-\u30faー]+\])[^\]\n]*\]/g, "")
      : normalized
  ).trim();
  const blocks = cleaned
    .split(/\n{2,}/)
    .map((b) => b.replace(/\n+/g, params.language === "JP" ? "" : " ").trim())
    .filter(Boolean);

  const paragraphs: ReadingParagraph[] = (blocks.length > 0 ? blocks : [cleaned]).map((text) => ({
    text,
    english: "",
  }));

  const plainParagraphs =
    params.language === "JP"
      ? paragraphs.map((p) => stripInlineRuby(p.text))
      : paragraphs.map((p) => p.text);

  const firstLine = plainParagraphs[0] ?? "";
  const derivedTitle =
    params.title?.trim() ||
    (firstLine.length > 28 ? `${firstLine.slice(0, 28).trim()}…` : firstLine) ||
    (params.language === "JP" ? "マイテキスト" : "Texte personnel");

  const charCount = plainParagraphs.reduce((acc, text) => acc + text.length, 0);
  const estMins = Math.max(
    1,
    Math.round(charCount / (params.language === "JP" ? 240 : 750))
  );

  const stamp = params.nowMs ?? Date.now();
  const rand = Math.random().toString(36).slice(2, 7);
  const cleanSourceUrl = sanitizeReadingSourceUrl(params.sourceUrl);
  const cleanAttribution = params.sourceAttribution?.trim() || undefined;

  return {
    id: `custom-${params.language.toLowerCase()}-${stamp}-${rand}`,
    language: params.language,
    format: "short",
    origin: "custom",
    sourceKind: "original",
    ...(cleanAttribution ? { sourceAttribution: cleanAttribution } : {}),
    ...(cleanSourceUrl ? { sourceUrl: cleanSourceUrl } : {}),
    title: derivedTitle,
    englishTitle: params.language === "JP" ? "Pasted Japanese text" : "Pasted French text",
    levelBadge: params.language === "JP" ? "Steady (N4)" : "Steady (B1)",
    readTimeLabel: `${estMins} min`,
    blurb: "",
    chapters: [
      {
        title: derivedTitle,
        paragraphs,
        glossary: [],
      },
    ],
  };
}
