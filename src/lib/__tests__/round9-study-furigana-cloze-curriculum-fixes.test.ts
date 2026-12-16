import { describe, expect, it } from "vitest";
import { createEmptyCard, State } from "ts-fsrs";
import { CURRICULUM_UNITS } from "@/data/curriculum-units";
import {
  buildUnlockedChatGrammarTopics,
  getActiveUnitIdForLanguage,
  isUnitUnlocked,
  selectUnlockedGrammarNudges,
} from "@/lib/curriculum-context";
import { checkClozeAnswer } from "@/lib/formation-drill";
import { annotateJapaneseText, getMasteredJapaneseWords } from "@/lib/furigana";
import { buildUnifiedSavedWords } from "@/lib/saved-words";
import type { ReviewState, StudyItem, UnitStatus } from "@/types/nook";

function makeMastered(itemId: string): ReviewState {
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

function makeJpVocab(id: string, word: string, reading: string, sourceRef?: string): StudyItem {
  return {
    id,
    unitId: "mnn-8",
    language: "JP",
    exerciseType: "vocab",
    isQuickEligible: true,
    ...(sourceRef ? { sourceRef } : {}),
    payload: {
      word,
      reading,
      meaning: "test",
      contextSentence: word,
      exampleSentence: word,
      exampleEnglish: "test",
    },
  };
}

describe("Round 9 Batch B: furigana plain na/suru/san mastery, French Cloze frame accents, mixed Défi curriculum context, and non-admin saved words", () => {
  it("hides furigana on mastered bare na-adjectives, suru-nouns, and surnames in longer sentence dict matches", () => {
    const items = [
      makeJpVocab("v-yuumei", "有名", "ゆうめい"),
      makeJpVocab("v-ryokou", "旅行", "りょこう"),
      makeJpVocab("v-yamada", "山田", "やまだ"),
    ];
    const mastered = getMasteredJapaneseWords(
      {
        "v-yuumei": makeMastered("v-yuumei"),
        "v-ryokou": makeMastered("v-ryokou"),
        "v-yamada": makeMastered("v-yamada"),
      },
      items
    );

    const yuumeiSegs = annotateJapaneseText("金閣寺は有名なお寺です。", new Set(), false, mastered);
    expect(yuumeiSegs.some((s) => s.text === "有名" && s.furigana)).toBe(false);

    const ryokouSuruSegs = annotateJapaneseText("京都へ旅行する予定です。", new Set(), false, mastered);
    expect(ryokouSuruSegs.some((s) => s.text === "旅行" && s.furigana)).toBe(false);

    const ryokouShimasuSegs = annotateJapaneseText("京都へ旅行します。", new Set(), false, mastered);
    expect(ryokouShimasuSegs.some((s) => s.text === "旅行" && s.furigana)).toBe(false);

    const yamadaSegs = annotateJapaneseText("山田さんは先生です。", new Set(), false, mastered);
    expect(yamadaSegs.some((s) => s.text === "山田" && s.furigana)).toBe(false);
  });

  it("passes full-sentence French Cloze answers when only the static prompt frame omits accents", () => {
    const exactBlankFrameSlip = checkClozeAnswer({
      userInput: "Je lui explique calmement pour qu’il prenne une bonne decision.",
      acceptedAnswers: ["prenne"],
      language: "FR",
      before: "Je lui explique calmement pour qu’il",
      after: "une bonne décision.",
      answerDisplay: "prenne",
    });
    expect(exactBlankFrameSlip).toEqual({ passed: true });

    const exactAccentedBlankFrameSlip = checkClozeAnswer({
      userInput: "Apres avoir mangé, nous sommes sortis.",
      acceptedAnswers: ["mangé"],
      language: "FR",
      before: "Après avoir",
      after: ", nous sommes sortis.",
      answerDisplay: "mangé",
    });
    expect(exactAccentedBlankFrameSlip).toEqual({ passed: true });

    const blankSlipWithFrameSlip = checkClozeAnswer({
      userInput: "Apres avoir mange, nous sommes sortis.",
      acceptedAnswers: ["mangé"],
      language: "FR",
      before: "Après avoir",
      after: ", nous sommes sortis.",
      answerDisplay: "mangé",
    });
    expect(blankSlipWithFrameSlip).toEqual({ passed: false, accentHint: "mangé" });
  });

  it("treats mixed maintenance+vocab_prep Défi units as unlocked and resolves vocab_prep active units", () => {
    const unitStates: Record<string, UnitStatus> = {
      "defi-3-4": "maintenance",
      "defi-3-5": "vocab_prep",
    };
    const defiContext = {
      defiUnlockedLessons: { "defi-3-5": [0, 1, 2, 3] },
      defiVocabPrepLessons: { "defi-3-5": [3] },
    };

    expect(isUnitUnlocked(unitStates, "defi-3-5", defiContext)).toBe(true);
    expect(getActiveUnitIdForLanguage(CURRICULUM_UNITS, unitStates, "FR", defiContext)).toBe(
      "defi-3-5"
    );

    const nudges = selectUnlockedGrammarNudges({
      preferredNudges: [{ label: "Subjonctif", unitId: "defi-3-5", unitCode: "Défi 3 U5" }],
      units: CURRICULUM_UNITS,
      unitStates,
      language: "FR",
      maxCount: 2,
      ...defiContext,
    });
    expect(nudges.some((n) => n.unitId === "defi-3-5")).toBe(true);

    const chatTopics = buildUnlockedChatGrammarTopics({
      units: CURRICULUM_UNITS,
      unitStates,
      language: "FR",
      maxCount: 4,
      ...defiContext,
    });
    expect(chatTopics.some((t) => t.unitIds.includes("defi-3-5"))).toBe(true);

    // Pure vocab_prep unit still resolves as active unit instead of falling back to locked mnn-1
    expect(
      getActiveUnitIdForLanguage(CURRICULUM_UNITS, { "mnn-5": "vocab_prep" }, "JP")
    ).toBe("mnn-5");
    expect(isUnitUnlocked({ "mnn-5": "vocab_prep" }, "mnn-5")).toBe(false);
  });

  it("hides admin/class-notes cards from non-admin users in buildUnifiedSavedWords", () => {
    const storyItem = makeJpVocab("read-vocab-jp-1", "鼻水", "はなみず", "Stories");
    const classNoteItem = makeJpVocab("notes-jp-1", "話題", "わだい", "JP Class Notes - MNN L31");

    const nonAdminRows = buildUnifiedSavedWords({
      allItems: [storyItem, classNoteItem],
      koreaderCards: [],
      koreaderSyncSettings: undefined,
      reviewStates: {},
      langFilter: "ALL",
      isAdmin: false,
      isPt: false,
    });
    expect(nonAdminRows.map((r) => r.id)).toEqual(["read-vocab-jp-1"]);

    const adminRows = buildUnifiedSavedWords({
      allItems: [storyItem, classNoteItem],
      koreaderCards: [],
      koreaderSyncSettings: undefined,
      reviewStates: {},
      langFilter: "ALL",
      isAdmin: true,
      isPt: false,
    });
    expect(adminRows.map((r) => r.id)).toEqual(["read-vocab-jp-1", "notes-jp-1"]);
  });
});
