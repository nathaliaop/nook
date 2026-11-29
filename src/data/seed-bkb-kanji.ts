import type { StudyItem } from "@/types/nook";
import rawKanji from "./seed-bkb-kanji.json";

type BkbKanjiTuple = [
  unitId: string,
  kanji: string,
  promptKana: string,
  promptMeaning: string,
  fullWord: string,
  strokeCount: number,
];

/**
 * Exact 193 Basic Kanji Book Vol. 1 kanji (L1–L16: #1 日 through #181 忙; locked L17: #182 出 through #193 働),
 * extracted directly from the textbook and 100% backed by official KanjiVG stroke geometries.
 */
export const BKB_KANJI_STUDY_ITEMS: StudyItem[] = (rawKanji as BkbKanjiTuple[]).map(
  ([unitId, targetKanji, promptKana, promptMeaning, fullWord, strokeCount]) => ({
    id: `${unitId}-kanji-${targetKanji}`,
    unitId,
    language: "JP",
    exerciseType: "kanji",
    isQuickEligible: true,
    sourceRef: `BKB Vol.1 ${unitId.replace("bkb-", "L")}`,
    payload: {
      promptKana,
      promptMeaning,
      targetKanji,
      fullWord,
      strokeCount,
      askHint: `Target kanji: ${targetKanji} in ${fullWord} (${strokeCount} strokes).`,
    },
  })
);
