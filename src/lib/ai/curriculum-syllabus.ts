import { DEFI_1_LESSON_RECAPS } from "@/data/lesson-recaps-defi-1";
import { DEFI_LESSON_RECAPS } from "@/data/lesson-recaps-defi";
import { MNN_LESSON_RECAPS } from "@/data/lesson-recaps-mnn";
import type { LessonRecap } from "@/data/lesson-recaps";
import { getDefiGlobalLessonNumber, getDefiSubLessonCount } from "@/lib/defi-lessons";
import { finalizeJapaneseRomaji } from "@/lib/romaji";
import type { Language } from "@/types/nook";

function formatUnitCode(unitId: string): string {
  if (unitId.startsWith("mnn-")) {
    return `MNN L${unitId.slice(4)}`;
  }
  if (unitId.startsWith("defi-")) {
    const parts = unitId.split("-");
    if (parts.length === 3) {
      return `Défi ${parts[1]} U${parts[2]}`;
    }
  }
  return unitId;
}

function formatUnitLevel(unitId: string): string {
  if (unitId.startsWith("mnn-")) {
    const num = Number(unitId.slice(4));
    if (Number.isFinite(num)) {
      return num <= 25 ? "Shokyū I / N5" : "Shokyū II / N4";
    }
  }
  if (unitId.startsWith("defi-1-")) return "Défi 1 / A1";
  if (unitId.startsWith("defi-2-")) return "Défi 2 / A2";
  if (unitId.startsWith("defi-3-")) return "Défi 3 / B1";
  return "";
}

function getDefiUnitLessonCodes(recap: LessonRecap): string[] {
  if (!recap.unitId.startsWith("defi-")) return [];
  const count = Math.max(recap.grammarPoints.length, getDefiSubLessonCount(recap.unitId, recap));
  const codes: string[] = [];
  for (let idx = 0; idx < count; idx++) {
    codes.push(`Défi L${getDefiGlobalLessonNumber(recap.unitId, idx)}`);
  }
  return codes;
}

let cachedDefiGlobalLessonToUnit: Map<number, string> | null = null;

function getDefiUnitIdByGlobalLesson(globalLessonNum: number): string | null {
  if (!Number.isInteger(globalLessonNum) || globalLessonNum <= 0) return null;
  if (!cachedDefiGlobalLessonToUnit) {
    const map = new Map<number, string>();
    const defiRecaps = { ...DEFI_1_LESSON_RECAPS, ...DEFI_LESSON_RECAPS };
    for (const recap of Object.values(defiRecaps)) {
      const count = Math.max(recap.grammarPoints.length, getDefiSubLessonCount(recap.unitId, recap));
      for (let idx = 0; idx < count; idx++) {
        map.set(getDefiGlobalLessonNumber(recap.unitId, idx), recap.unitId);
      }
    }
    cachedDefiGlobalLessonToUnit = map;
  }
  return cachedDefiGlobalLessonToUnit.get(globalLessonNum) ?? null;
}

function buildSectionIndex(recaps: Record<string, LessonRecap>): string {
  return Object.values(recaps)
    .map((recap) => {
      const code = formatUnitCode(recap.unitId);
      const patterns = recap.grammarPoints.map((gp) => gp.pattern).join(" | ");
      return `${code}: ${patterns}`;
    })
    .join("\n");
}

function formatDetailedRecap(recap: LessonRecap): string {
  const code = formatUnitCode(recap.unitId);
  const level = formatUnitLevel(recap.unitId);
  const header = level ? `${code} (${level})` : code;
  const isDefi = recap.unitId.startsWith("defi-");
  const points = recap.grammarPoints
    .map((gp, idx) =>
      isDefi
        ? `- [Défi L${getDefiGlobalLessonNumber(recap.unitId, idx)}] ${gp.pattern}: ${gp.summary}`
        : `- ${gp.pattern}: ${gp.summary}`
    )
    .join("\n");
  return `${header}\n${points}`;
}

let cachedJpIndex: string | null = null;
let cachedFrIndex: string | null = null;

/**
 * Compact, deterministic syllabus lookup built from nook's real lesson recaps
 * so Ask nook never invents or guesses textbook lesson numbers.
 */
export function buildCurriculumSyllabusIndex(language: Language | "ALL"): string {
  if (!cachedJpIndex) {
    cachedJpIndex = buildSectionIndex(MNN_LESSON_RECAPS);
  }
  if (!cachedFrIndex) {
    cachedFrIndex = buildSectionIndex({
      ...DEFI_1_LESSON_RECAPS,
      ...DEFI_LESSON_RECAPS,
    });
  }

  if (language === "JP") {
    return `Minna no Nihongo syllabus (L1-L25 = Shokyū I / N5, L26-L50 = Shokyū II / N4):\n${cachedJpIndex}`;
  }
  if (language === "FR") {
    return `Défi syllabus (Défi 1 = A1, Défi 2 = A2, Défi 3 = B1):\n${cachedFrIndex}`;
  }
  return [
    `Minna no Nihongo syllabus (L1-L25 = Shokyū I / N5, L26-L50 = Shokyū II / N4):\n${cachedJpIndex}`,
    `Défi syllabus (Défi 1 = A1, Défi 2 = A2, Défi 3 = B1):\n${cachedFrIndex}`,
  ].join("\n\n");
}

function stripAccentsLower(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .normalize("NFC")
    .replace(/[’‘]/g, "'")
    .toLowerCase();
}

function resolveUnitIdFromCode(lessonCode: string, language: Language | "ALL"): string | null {
  const clean = stripAccentsLower(lessonCode).trim();
  if (!clean) return null;

  const defiMatch = clean.match(
    /(?:^|\b)(?:defi[\s-–]*([1-3])(?:\s*(?:,|[-–])?\s*(?:u|unit|unite|unidade)\s*|(?:\s*(?:,|[-–])\s*|\s+))(\d{1,2})|(?:defi[\s-–]+)?d([1-3])\s*(?:,|[-–])?\s*(?:u|unit|unite|unidade)\s*(\d{1,2}))\b/
  );
  if (defiMatch) {
    const book = defiMatch[1] ?? defiMatch[3];
    const unit = defiMatch[2] ?? defiMatch[4];
    return `defi-${Number(book)}-${Number(unit)}`;
  }
  const defiGlobalMatch = clean.match(
    /(?:^|\b)defi\s*(?:,|[-–])?\s*(?:l|lesson|lecon|licao)\s*(\d{1,3})\b/
  );
  if (defiGlobalMatch) {
    return getDefiUnitIdByGlobalLesson(Number(defiGlobalMatch[1]));
  }
  if (
    clean.includes("defi") ||
    /\bd\d*\s*(?:,|[-–])?\s*(?:u|unit|unite|unidade|l|lesson|lecon|licao)\s*\d/.test(clean)
  ) {
    return null;
  }
  if (
    /\bbkb\b|kanji|\b(?:kana|hiragana|katakana)\b|^[kha](?:\s*[-–]\s*|\s+)(?:l|lesson|licao)\s*\d/.test(
      clean
    )
  ) {
    return null;
  }

  if (language === "FR" && !/\bmnn\b|minna/.test(clean)) {
    const frBareMatch =
      clean.match(/(?:^|\b)(?:l|lesson|lecon|licao)\s*(\d{1,3})\b/) ?? clean.match(/^(\d{1,3})$/);
    if (frBareMatch) {
      return getDefiUnitIdByGlobalLesson(Number(frBareMatch[1]));
    }
  }

  const mnnExplicit = clean.match(/(?:^|\b)(?:l|lesson|licao)\s*(\d{1,2})\b/);
  const mnnBare = clean.match(
    /(?:mnn|minna(?:\s+no\s+nihongo)?)\s*(?:,|[-–])?\s*(\d{1,2})\b/
  );
  const mnnNum =
    mnnExplicit?.[1] ??
    mnnBare?.[1] ??
    (language === "JP" ? clean.match(/^(\d{1,2})$/)?.[1] : undefined);
  if (mnnNum) {
    const candidate = `mnn-${Number(mnnNum)}`;
    if (candidate in MNN_LESSON_RECAPS) return candidate;
  }
  return null;
}

/**
 * Local 0ms syllabus search executed by Ask nook's `lookup_curriculum_syllabus` tool.
 * Returns only matching lessons (keeping token cost tiny) or falls back to the compact
 * index when no specific match is found.
 */
export function lookupCurriculumSyllabus(params: {
  language?: Language | "ALL";
  query?: string;
  lessonCode?: string;
}): string {
  const language: Language | "ALL" =
    params.language === "JP" || params.language === "FR" ? params.language : "ALL";
  const allRecaps: Record<string, LessonRecap> =
    language === "JP"
      ? MNN_LESSON_RECAPS
      : language === "FR"
        ? { ...DEFI_1_LESSON_RECAPS, ...DEFI_LESSON_RECAPS }
        : { ...MNN_LESSON_RECAPS, ...DEFI_1_LESSON_RECAPS, ...DEFI_LESSON_RECAPS };

  const lessonCode = params.lessonCode?.trim();
  if (lessonCode) {
    const unitId = resolveUnitIdFromCode(lessonCode, language);
    if (unitId && allRecaps[unitId]) {
      return formatDetailedRecap(allRecaps[unitId]);
    }
  }

  const rawQuery = params.query?.trim();
  if (!rawQuery) {
    return buildCurriculumSyllabusIndex(language);
  }

  const needles = new Set<string>();
  const normalizedQuery = stripAccentsLower(rawQuery);
  if (normalizedQuery) needles.add(normalizedQuery);

  // Convert romaji terms (e.g. "koto", "tsumori", "hou ga ii", "te-imasu") to hiragana for JP lookups
  if (language !== "FR" && /^[a-zA-Z\s'-]+$/.test(rawQuery)) {
    const kana = finalizeJapaneseRomaji(rawQuery.replace(/[-']+/g, " "))
      .replace(/\s+/g, "")
      .trim();
    if (kana && kana !== normalizedQuery) {
      needles.add(kana);
    }
  }

  const needleMatchers = Array.from(needles).map((needle) => {
    if (/^[a-z0-9]{1,4}$/.test(needle)) {
      const re = new RegExp(`(?<![a-z0-9])${needle}(?![a-z0-9])`);
      return { test: (haystack: string) => re.test(haystack) };
    }
    return { test: (haystack: string) => haystack.includes(needle) };
  });

  const tokens = normalizedQuery
    .split(/[\s,/]+/)
    .map((t) => t.trim())
    .filter((t) => t.length >= 2);
  const tokenMatchers = tokens.map((tok) => {
    if (/^[a-z0-9]+$/.test(tok)) {
      const re = new RegExp(`(?<![a-z0-9])${tok}(?![a-z0-9])`);
      return { test: (haystack: string) => re.test(haystack) };
    }
    return { test: (haystack: string) => haystack.includes(tok) };
  });

  const maxTokenScore = tokenMatchers.length * 2;
  const exactMultiplier = maxTokenScore + 1;
  const scored: Array<{ recap: LessonRecap; score: number }> = [];
  for (const recap of Object.values(allRecaps)) {
    const patternHaystack = stripAccentsLower(
      recap.grammarPoints.map((gp) => gp.pattern).join(" ")
    );
    const fullHaystack = stripAccentsLower(
      [
        formatUnitCode(recap.unitId),
        ...getDefiUnitLessonCodes(recap),
        ...recap.grammarPoints.flatMap((gp) => [
          gp.pattern,
          gp.summary,
          ...gp.examples.flatMap((ex) => [ex.text, ex.translation]),
        ]),
      ].join(" ")
    );

    let exactScore = 0;
    for (const matcher of needleMatchers) {
      if (matcher.test(patternHaystack)) exactScore += 6;
      else if (matcher.test(fullHaystack)) exactScore += 3;
    }
    let tokenScore = 0;
    if (tokenMatchers.length > 1) {
      for (const matcher of tokenMatchers) {
        if (matcher.test(patternHaystack)) tokenScore += 2;
        else if (matcher.test(fullHaystack)) tokenScore += 1;
      }
    }
    const score =
      exactScore > 0 ? exactScore * exactMultiplier + tokenScore : tokenScore;
    if (score > 0) {
      scored.push({ recap, score });
    }
  }

  if (scored.length > 0) {
    scored.sort((a, b) => b.score - a.score);
    return scored
      .slice(0, 8)
      .map((entry) => formatDetailedRecap(entry.recap))
      .join("\n\n");
  }

  return `No exact match found for "${rawQuery}". Full syllabus index:\n${buildCurriculumSyllabusIndex(language)}`;
}
