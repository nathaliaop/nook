import { READER_VOCAB_UNIT_ID } from "@/lib/koreader-study";
import type { StudyItem } from "@/types/nook";

/**
 * Curated supplemental vocab cards classified under the Stories / Reader pool
 * (`unitId: "reader-vocab"` and `read-vocab-*` IDs) so they appear in Study
 * and count under Stories in Garden -> Roots stats across all devices.
 */
export const BUNDLED_READER_VOCAB_ITEMS: StudyItem[] = [
  {
    id: "read-vocab-jp-1796900001000-hanamizu",
    unitId: READER_VOCAB_UNIT_ID,
    language: "JP",
    exerciseType: "vocab",
    isQuickEligible: true,
    sourceRef: "Stories",
    payload: {
      word: "鼻水",
      reading: "はなみず",
      meaning: "runny nose",
      contextCue: "鼻水が出る",
      contextSentence: "かぜをひいて、朝から鼻水が出ます。",
      exampleSentence: "かぜをひいて、朝から鼻水が出ます。",
      exampleEnglish: "I caught a cold and have had a runny nose since morning.",
    },
  },
  {
    id: "read-vocab-jp-1796900002000-netsugaderu",
    unitId: READER_VOCAB_UNIT_ID,
    language: "JP",
    exerciseType: "vocab",
    isQuickEligible: true,
    sourceRef: "Stories",
    payload: {
      word: "熱が出る",
      reading: "ねつがでる",
      meaning: "to get a fever, to run a fever",
      contextSentence: "夜になって急に熱が出ました。",
      exampleSentence: "夜になって急に熱が出ました。",
      exampleEnglish: "I suddenly got a fever at night.",
    },
  },
];
