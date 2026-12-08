import type { StudyItem } from "@/types/nook";
import rawBkbKanjiRuby from "./bkb-kanji-ruby.json";
import rawBkbVocab from "./seed-bkb-vocab.json";
import { VOCAB_CONTEXT_CUES } from "./vocab-context-cues";

const BKB_KANJI_RUBY = rawBkbKanjiRuby as Record<string, string>;

function primaryBkbReading(raw: string): string {
  return raw
    .trim()
    .replace(/^[〜～・\s]+/, "")
    .split(/[・／\/\s（(]/)[0]
    .replace(/[〜～]+$/, "");
}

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
 * Complete Basic Kanji Book Vol. 1 (L1–L22) kanji reading cards (1,089 unique words),
 * combining every kanji intro word list (2-1) and every reconstructed empty-box writing
 * exercise word (2-3).
 */
export const BKB_ALL_VOCAB_ITEMS: StudyItem[] = (rawBkbVocab as BkbVocabTuple[]).map(
  ([unitId, slug, word, reading, meaning, exampleSentence, exampleEnglish, source]) => {
    const lessonLabel = unitId.replace("bkb-", "L");
    const id = `${unitId}-v-${slug}`;
    const contextCue = VOCAB_CONTEXT_CUES[id];
    const kanjiRuby = BKB_KANJI_RUBY[`${word}|${primaryBkbReading(reading)}`];
    return {
      id,
      unitId,
      language: "JP",
      exerciseType: "kanji_read",
      isQuickEligible: true,
      sourceRef:
        source === "box_exercise"
          ? `BKB Vol.1 ${lessonLabel}, Writing Exercise`
          : `BKB Vol.1 ${lessonLabel}`,
      payload: {
        word,
        reading,
        ...(kanjiRuby ? { kanjiRuby } : {}),
        meaning,
        ...(contextCue ? { contextCue } : {}),
        contextSentence: exampleSentence,
        exampleSentence,
        exampleEnglish,
      },
    };
  }
);
