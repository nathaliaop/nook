import { getLessonRecap } from "@/data/lesson-recaps";
import { localizeLessonRecap } from "@/i18n/localize";
import type { DefiSubLesson } from "@/lib/defi-lessons";
import { finalizeJapaneseRomaji, japaneseKanaToRomaji } from "@/lib/romaji";
import type { CurriculumUnit, Track, UiLocale } from "@/types/nook";

const TRACK_ALIASES: Record<Track, string> = {
  mnn: "mnn minna no nihongo japanese jp",
  bkb: "bkb basic kanji book kanji japanese jp",
  kana: "kana hiragana katakana japanese jp",
  defi: "defi french fr francais",
  docs: "docs notes",
};

function foldKatakanaToHiragana(text: string): string {
  return text.replace(/[\u30a1-\u30f6]/g, (ch) =>
    String.fromCharCode(ch.charCodeAt(0) - 0x60)
  );
}

/**
 * Normalize text for forgiving, accent- and case-insensitive lesson search.
 * Preserves Japanese kanji while folding katakana to hiragana, stripping
 * Latin diacritics, and unifying curly apostrophes/dashes.
 */
export function normalizeLessonSearchText(text: string): string {
  return foldKatakanaToHiragana(text)
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .normalize("NFC")
    .replace(/[’‘`]/g, "'")
    .replace(/[\u2013\u2014\u2212]/g, "-")
    .replace(/\s+/g, " ")
    .trim();
}

export function tokenizeLessonSearchQuery(query: string): string[] {
  const normalized = normalizeLessonSearchText(query);
  if (!normalized) return [];
  return normalized.split(" ").filter(Boolean);
}

const LATIN_ROMAJI_TOKEN_RE = /^[a-z'-]+$/;
const HIRAGANA_RE = /[\u3040-\u309f]/;

function romajiTokenToKana(token: string): string {
  if (!LATIN_ROMAJI_TOKEN_RE.test(token)) return "";
  const kana = foldKatakanaToHiragana(finalizeJapaneseRomaji(token).trim());
  if (!kana || !HIRAGANA_RE.test(kana) || /[a-z]/i.test(kana)) return "";
  return kana;
}

export function matchesLessonSearchTokens(
  normalizedSearchText: string,
  tokens: string[]
): boolean {
  if (tokens.length === 0) return true;
  return tokens.every((token) => {
    if (normalizedSearchText.includes(token)) return true;
    const kana = romajiTokenToKana(token);
    return Boolean(kana && normalizedSearchText.includes(kana));
  });
}

function stripParentheticalUnitSummary(unitTitle: string): string {
  const idx = unitTitle.indexOf("(");
  return idx > 0 ? unitTitle.slice(0, idx).trim() : unitTitle;
}

/**
 * Build a pre-normalized searchable string for a standard curriculum unit
 * (Minna no Nihongo, Basic Kanji Book, Kana), including its lesson recap
 * grammar patterns, summaries, and romaji equivalents for Japanese kana.
 */
export function buildUnitSearchText(params: {
  unit: CurriculumUnit;
  bookTitle: string;
  bookTitlePt?: string;
  locale: UiLocale;
}): string {
  const { unit, bookTitle, bookTitlePt, locale } = params;
  const parts: string[] = [
    unit.id,
    unit.code,
    unit.title,
    bookTitle,
    bookTitlePt ?? "",
    TRACK_ALIASES[unit.track] ?? "",
  ];

  const jpKanaSources: string[] = unit.language === "JP" ? [unit.title] : [];

  const baseRecap = getLessonRecap(unit.id);
  if (baseRecap) {
    for (const gp of baseRecap.grammarPoints) {
      parts.push(gp.pattern, gp.summary);
      if (unit.language === "JP") {
        jpKanaSources.push(gp.pattern, gp.summary);
      }
    }
    if (locale !== "en") {
      const localized = localizeLessonRecap(unit.id, baseRecap, locale);
      if (localized) {
        for (const gp of localized.grammarPoints) {
          parts.push(gp.pattern, gp.summary);
        }
      }
    }
  }

  if (jpKanaSources.length > 0) {
    const romajiText = japaneseKanaToRomaji(jpKanaSources.join(" "));
    if (romajiText) {
      parts.push(romajiText);
    }
  }

  return normalizeLessonSearchText(parts.join(" "));
}

/**
 * Build a pre-normalized searchable string for a single Défi sub-lesson row.
 * Only includes that specific sub-lesson's grammar point (not sibling lessons
 * from the same Défi unit) so grammar queries match the exact lesson.
 */
export function buildDefiSubLessonSearchText(params: {
  unit: CurriculumUnit;
  sub: DefiSubLesson;
  lessonCode: string;
  rowTitle: string;
  bookTitle: string;
  locale: UiLocale;
}): string {
  const { unit, sub, lessonCode, rowTitle, bookTitle, locale } = params;
  const parts: string[] = [
    unit.id,
    unit.code,
    sub.code,
    lessonCode,
    rowTitle,
    stripParentheticalUnitSummary(unit.title),
    sub.topic ?? "",
    bookTitle,
    TRACK_ALIASES.defi,
  ];

  const baseRecap = getLessonRecap(unit.id);
  const basePoint = baseRecap?.grammarPoints[sub.index];
  if (basePoint) {
    parts.push(basePoint.pattern, basePoint.summary);
  }
  if (baseRecap && locale !== "en") {
    const localized = localizeLessonRecap(unit.id, baseRecap, locale);
    const localizedPoint = localized?.grammarPoints[sub.index];
    if (localizedPoint) {
      parts.push(localizedPoint.pattern, localizedPoint.summary);
    }
  }

  return normalizeLessonSearchText(parts.join(" "));
}
