import { DEFI_1_LESSON_RECAPS } from "@/data/lesson-recaps-defi-1";
import { DEFI_LESSON_RECAPS } from "@/data/lesson-recaps-defi";
import { MNN_LESSON_RECAPS } from "@/data/lesson-recaps-mnn";
import type { LessonRecap } from "@/data/lesson-recaps";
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

function buildSectionIndex(recaps: Record<string, LessonRecap>): string {
  return Object.values(recaps)
    .map((recap) => {
      const code = formatUnitCode(recap.unitId);
      const patterns = recap.grammarPoints.map((gp) => gp.pattern).join(" | ");
      return `${code}: ${patterns}`;
    })
    .join("\n");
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
