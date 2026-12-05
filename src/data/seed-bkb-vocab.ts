import type { StudyItem } from "@/types/nook";
import rawBkbVocab from "./seed-bkb-vocab.json";
import { VOCAB_CONTEXT_CUES } from "./vocab-context-cues";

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
    const id = `${unitId}-v-${slug}`;
    const contextCue = VOCAB_CONTEXT_CUES[id];
    return {
      id,
      unitId,
      language: "JP",
      exerciseType: "vocab",
      isQuickEligible: true,
      sourceRef:
        source === "box_exercise"
          ? `BKB Vol.1 ${lessonLabel}, Writing Exercise`
          : `BKB Vol.1 ${lessonLabel}`,
      payload: {
        word,
        reading,
        meaning,
        ...(contextCue ? { contextCue } : {}),
        contextSentence: exampleSentence,
        exampleSentence,
        exampleEnglish,
      },
    };
  }
);
