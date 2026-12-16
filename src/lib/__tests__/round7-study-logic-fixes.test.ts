import { describe, expect, it } from "vitest";
import { createEmptyCard, State } from "ts-fsrs";
import {
  annotateJapaneseText,
  getMasteredJapaneseWords,
  segmentWordWithReading,
} from "@/lib/furigana";
import { resolveClozeAccentTypedWord } from "@/lib/minor-slips";
import { checkClozeAnswer } from "@/lib/formation-drill";
import type { ReviewState, StudyItem } from "@/types/nook";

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

function makeVocab(id: string, word: string, reading: string): StudyItem {
  return {
    id,
    unitId: "mnn-1",
    language: "JP",
    exerciseType: "vocab",
    isQuickEligible: true,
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

describe("Round 7 Batch B — Smart Furigana paired/bracketed/parenthetical mastery and French Cloze accent slips", () => {
  it("hides furigana on mastered slash-separated vocab cards in segmentWordWithReading", () => {
    const items = [
      makeVocab("v-husband", "夫／主人", "おっと／しゅじん"),
      makeVocab("v-wife", "妻／家内", "つま／かない"),
      makeVocab("v-naoru", "治る／直る", "なおる"),
    ];
    const mastered = getMasteredJapaneseWords(
      {
        "v-husband": makeMastered("v-husband"),
        "v-wife": makeMastered("v-wife"),
        "v-naoru": makeMastered("v-naoru"),
      },
      items
    );

    expect(segmentWordWithReading("夫／主人", "おっと／しゅじん", new Set(), mastered, false)).toEqual([
      { text: "夫／主人" },
    ]);
    expect(segmentWordWithReading("妻／家内", "つま／かない", new Set(), mastered, false)).toEqual([
      { text: "妻／家内" },
    ]);
    expect(segmentWordWithReading("治る／直る", "なおる", new Set(), mastered, false)).toEqual([
      { text: "治る／直る" },
    ]);
  });

  it("splits ・ and 、 paired vocab cards during mastery registration so sentences hide furigana", () => {
    const items = [
      makeVocab("v-fast", "速い・早い", "はやい"),
      makeVocab("v-hot", "暑い、熱い", "あつい"),
      makeVocab("v-seasons", "涼しい・暖かい", "すずしい / あたたかい"),
    ];
    const mastered = getMasteredJapaneseWords(
      {
        "v-fast": makeMastered("v-fast"),
        "v-hot": makeMastered("v-hot"),
        "v-seasons": makeMastered("v-seasons"),
      },
      items
    );

    const fastSegs = annotateJapaneseText("早い電車で速く行きます。", new Set(), false, mastered);
    expect(fastSegs.some((s) => (s.text === "早" || s.text === "速") && s.furigana)).toBe(false);

    const hotSegs = annotateJapaneseText("暑い日に熱いお茶を飲みます。", new Set(), false, mastered);
    expect(hotSegs.some((s) => (s.text === "暑" || s.text === "熱") && s.furigana)).toBe(false);

    expect(segmentWordWithReading("速い・早い", "はやい", new Set(), mastered, false)).toEqual([
      { text: "速い・早い" },
    ]);
  });

  it("expands [お] optional-prefix brackets and registers parenthetical kanji alternatives", () => {
    const items = [
      makeVocab("v-sake", "[お]酒", "[お]さけ"),
      makeVocab("v-toilet", "トイレ（お手洗い）", "トイレ（おてあらい）"),
    ];
    const mastered = getMasteredJapaneseWords(
      {
        "v-sake": makeMastered("v-sake"),
        "v-toilet": makeMastered("v-toilet"),
      },
      items
    );

    const sakeSegs = annotateJapaneseText("お酒を飲みます。酒が好きです。", new Set(), false, mastered);
    expect(sakeSegs.some((s) => s.text === "酒" && s.furigana)).toBe(false);
    expect(segmentWordWithReading("[お]酒", "[お]さけ", new Set(), mastered, false)).toEqual([
      { text: "[お]酒" },
    ]);

    const toiletSegs = annotateJapaneseText("お手洗いはどこですか。", new Set(), false, mastered);
    expect(toiletSegs.some((s) => s.text === "手洗" && s.furigana)).toBe(false);
    expect(
      segmentWordWithReading("トイレ（お手洗い）", "トイレ（おてあらい）", new Set(), mastered, false)
    ).toEqual([{ text: "トイレ（お手洗い）" }]);
  });

  it("extracts slipped French Cloze words with curly/backtick apostrophes and whitespace variants", () => {
    expect(resolveClozeAccentTypedWord("Elle s‘etait trompee.", "s'était trompée")).toBe(
      "s‘etait trompee"
    );
    expect(
      resolveClozeAccentTypedWord("Il a dit qu`aujourd`hui est special.", "aujourd'hui")
    ).toBe("aujourd`hui");
    expect(resolveClozeAccentTypedWord("Hier, j' ai etudie le français.", "j'ai étudié")).toBe(
      "j' ai etudie"
    );
    expect(resolveClozeAccentTypedWord("Hier, j'ai  etudie le français.", "j'ai étudié")).toBe(
      "j'ai  etudie"
    );
  });

  it("returns the matched acceptedAnswer as accentHint for multi-answer French Cloze cards", () => {
    const res = checkClozeAnswer({
      userInput: "Heureusement, nous etions parties avant la fermeture des routes.",
      acceptedAnswers: ["étions partis", "étions parties"],
      language: "FR",
      before: "Heureusement, nous",
      after: "avant la fermeture des routes.",
      answerDisplay: "étions partis (ou parties)",
    });
    expect(res.passed).toBe(false);
    expect(res.accentHint).toBe("étions parties");
    expect(
      resolveClozeAccentTypedWord(
        "Heureusement, nous etions parties avant la fermeture des routes.",
        res.accentHint!
      )
    ).toBe("etions parties");
  });
});
