import type { StudyItem } from "@/types/nook";
import rawBkbVocab from "./seed-bkb-vocab.json";

type BkbVocabTuple = [
  unitId: string,
  slug: string,
  word: string,
  reading: string,
  meaning: string,
  exampleSentence: string,
  exampleEnglish: string,
  source: "intro" | "box_exercise",
];

/**
 * Complete Basic Kanji Book Vol. 1 (L1–L22) vocabulary recognition cards (1,089 unique words),
 * combining every kanji intro word list (2-1) and every reconstructed empty-box writing
 * exercise word (2-3).
 */
export const BKB_ALL_VOCAB_ITEMS: StudyItem[] = (rawBkbVocab as BkbVocabTuple[]).map(
  ([unitId, slug, word, reading, meaning, exampleSentence, exampleEnglish, source]) => {
    const lessonLabel = unitId.replace("bkb-", "L");
    return {
      id: `${unitId}-v-${slug}`,
      unitId,
      language: "JP",
      exerciseType: "vocab",
      isQuickEligible: true,
      sourceRef:
        source === "box_exercise"
          ? `BKB Vol.1 ${lessonLabel} · Writing Exercise`
          : `BKB Vol.1 ${lessonLabel}`,
      payload: {
        word,
        reading,
        meaning,
        contextSentence: exampleSentence,
        exampleSentence,
        exampleEnglish,
      },
    };
  }
);
