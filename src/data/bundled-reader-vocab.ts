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
    id: "read-vocab-fr-1797681840000-recul",
    unitId: READER_VOCAB_UNIT_ID,
    language: "FR",
    exerciseType: "vocab",
    isQuickEligible: true,
    sourceRef: "Stories",
    payload: {
      word: "le recul",
      reading: "",
      meaning: "perspective, hindsight, a step back (prendre du recul = to step back)",
      contextCue: "prendre du recul",
      contextSentence: "Il faut prendre du recul pour bien analyser la situation.",
      exampleSentence: "Il faut prendre du recul pour bien analyser la situation.",
      exampleEnglish: "You need to step back to analyze the situation properly.",
      askHint:
        "From reculer (to move back). Common in prendre du recul (to step back / gain perspective) and avec le recul (in hindsight).",
    },
  },
];
