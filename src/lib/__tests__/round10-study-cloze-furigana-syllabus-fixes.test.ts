import { describe, expect, it } from "vitest";
import { createEmptyCard, State } from "ts-fsrs";
import { CURRICULUM_UNITS } from "@/data/curriculum-units";
import { getLessonRecap } from "@/data/lesson-recaps";
import { lookupCurriculumSyllabus } from "@/lib/ai/curriculum-syllabus";
import {
  buildUnlockedChatGrammarTopics,
  selectUnlockedGrammarNudges,
} from "@/lib/curriculum-context";
import { checkClozeAnswer } from "@/lib/formation-drill";
import {
  getMasteredJapaneseWords,
  segmentWordWithReading,
} from "@/lib/furigana";
import type { ReviewState, StudyItem, UnitStatus } from "@/types/nook";

function makeJpVocabItem(id: string, word: string, reading: string): StudyItem {
  return {
    id,
    unitId: "mnn-4",
    language: "JP",
    exerciseType: "vocab",
    isQuickEligible: true,
    payload: {
      word,
      reading,
      meaning: "test",
      contextSentence: "",
      exampleSentence: "",
      exampleEnglish: "",
    },
  };
}

function makeMasteredReview(itemId: string): ReviewState {
  const card = createEmptyCard(new Date("2026-12-10T12:00:00.000Z"));
  card.state = State.Review;
  card.reps = 5;
  card.scheduled_days = 30;
  card.last_review = new Date("2026-12-10T12:00:00.000Z");
  return {
    itemId,
    fsrsCard: card,
    sprintRightCount: 4,
    isBacklogTrickle: false,
    deferredUntil: null,
    lapseCount: 0,
    lastMissedAt: null,
    masteredAt: "2026-12-10",
  };
}

describe("Round 10 Batch B: elided FR Cloze frame tolerance, display furigana mastery, Défi sub-lesson grammar selection, and NFC syllabus lookup", () => {
  it("accepts full-sentence FR Cloze answers with elided apostrophe blanks when only the prompt frame omits accents", () => {
    const passElided = checkClozeAnswer({
      userInput: "Je prefere aller à l'ecole.",
      acceptedAnswers: ["à l'"],
      before: "Je préfère aller",
      after: "école.",
      language: "FR",
      answerDisplay: "à l'",
    });
    expect(passElided.passed).toBe(true);

    const passBareL = checkClozeAnswer({
      userInput: "Je prefere l'ete.",
      acceptedAnswers: ["l'"],
      before: "Je préfère",
      after: "été.",
      language: "FR",
      answerDisplay: "l'",
    });
    expect(passBareL.passed).toBe(true);

    // Missing accent INSIDE the elided blank itself still fails with accentHint
    const failBlankAccent = checkClozeAnswer({
      userInput: "Je prefere aller a l'ecole.",
      acceptedAnswers: ["à l'"],
      before: "Je préfère aller",
      after: "école.",
      language: "FR",
      answerDisplay: "à l'",
    });
    expect(failBlankAccent.passed).toBe(false);
    expect(failBlankAccent.accentHint).toBe("à l'");
  });

  it("hides furigana in segmentWordWithReading for mastered bare nouns/na-adjectives/suru-verbs/surnames", () => {
    const items = [
      makeJpVocabItem("v-benkyou", "勉強する", "べんきょうする"),
      makeJpVocabItem("v-yuumei", "有名", "ゆうめい"),
      makeJpVocabItem("v-denwa", "電話", "でんわ"),
      makeJpVocabItem("v-yamada", "山田", "やまだ"),
    ];
    const reviews: Record<string, ReviewState> = {};
    for (const item of items) {
      reviews[item.id] = makeMasteredReview(item.id);
    }
    const mastered = getMasteredJapaneseWords(reviews, items);
    const emptyKanji = new Set<string>();

    expect(
      segmentWordWithReading("勉強します", "べんきょうします", emptyKanji, mastered, false).every(
        (s) => !s.furigana
      )
    ).toBe(true);
    expect(
      segmentWordWithReading("有名な", "ゆうめいな", emptyKanji, mastered, false).every(
        (s) => !s.furigana
      )
    ).toBe(true);
    expect(
      segmentWordWithReading("電話する", "でんわする", emptyKanji, mastered, false).every(
        (s) => !s.furigana
      )
    ).toBe(true);
    expect(
      segmentWordWithReading("山田さん", "やまださん", emptyKanji, mastered, false).every(
        (s) => !s.furigana
      )
    ).toBe(true);
  });

  it("selects only unlocked non-vocab_prep Défi sub-lesson grammar points for nudges and chat topics", () => {
    const recap = getLessonRecap("defi-3-5");
    expect(recap).toBeTruthy();
    const gp0 = recap!.grammarPoints[0].pattern;
    const gp1 = recap!.grammarPoints[1].pattern;
    const gp2 = recap!.grammarPoints[2].pattern;
    const gp3 = recap!.grammarPoints[3].pattern;

    // 1. Only sub-lesson 0 unlocked: chat topic must NOT leak locked sub-lesson 1
    const singleUnlockedTopics = buildUnlockedChatGrammarTopics({
      units: CURRICULUM_UNITS,
      unitStates: { "defi-3-5": "sprint" },
      language: "FR",
      maxCount: 1,
      defiUnlockedLessons: { "defi-3-5": [0] },
      defiSprintLessons: { "defi-3-5": [0] },
    });
    expect(singleUnlockedTopics).toHaveLength(1);
    expect(singleUnlockedTopics[0].targetGrammar).toContain(gp0);
    expect(singleUnlockedTopics[0].targetGrammar).not.toContain(gp1);

    // 2. Partial unlock of sub-lesson 3 only: nudge and chat topic select sub-lesson 3
    const partialStates: Record<string, UnitStatus> = { "defi-3-5": "sprint" };
    const nudgesPartial = selectUnlockedGrammarNudges({
      preferredNudges: [],
      units: CURRICULUM_UNITS,
      unitStates: partialStates,
      language: "FR",
      maxCount: 1,
      defiUnlockedLessons: { "defi-3-5": [3] },
      defiSprintLessons: { "defi-3-5": [3] },
    });
    expect(nudgesPartial[0]?.label).toBe(gp3);

    // 3. Mixed vocab_prep (index 0) + maintenance (index 2): skips vocab_prep [0] and locked [1]
    const mixedNudges = selectUnlockedGrammarNudges({
      preferredNudges: [],
      units: CURRICULUM_UNITS,
      unitStates: { "defi-3-5": "vocab_prep" },
      language: "FR",
      maxCount: 1,
      defiUnlockedLessons: { "defi-3-5": [0, 2] },
      defiVocabPrepLessons: { "defi-3-5": [0] },
    });
    expect(mixedNudges[0]?.label).toBe(gp2);

    const mixedTopics = buildUnlockedChatGrammarTopics({
      units: CURRICULUM_UNITS,
      unitStates: { "defi-3-5": "vocab_prep" },
      language: "FR",
      maxCount: 1,
      defiUnlockedLessons: { "defi-3-5": [0, 2] },
      defiVocabPrepLessons: { "defi-3-5": [0] },
    });
    expect(mixedTopics[0]?.targetGrammar).toContain(gp2);
    expect(mixedTopics[0]?.targetGrammar).not.toContain(gp0);
    expect(mixedTopics[0]?.targetGrammar).not.toContain(gp1);
  });

  it("matches voiced JP romaji queries (NFC) and hyphenated Défi lesson codes in lookupCurriculumSyllabus", () => {
    const houGaIi = lookupCurriculumSyllabus({ language: "JP", query: "hou ga ii" });
    expect(houGaIi).toContain("MNN L32");

    const baConditional = lookupCurriculumSyllabus({ language: "JP", query: "ba" });
    expect(baConditional).toContain("MNN L35");

    const defiHyphen = lookupCurriculumSyllabus({ language: "FR", lessonCode: "defi-3-5" });
    expect(defiHyphen).toContain("Défi 3 U5");
    expect(defiHyphen).not.toContain("Défi syllabus");
  });
});
