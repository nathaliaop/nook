import { describe, expect, it } from "vitest";
import { SEED_STUDY_ITEMS } from "@/data/curriculum-seed";
import { isGrammarPatternVocabCard, isGrammarPatternVocabWord } from "@/lib/vocab-filter";
import type { StudyItem } from "@/types/nook";

function makeVocab(word: string, language: "JP" | "FR" = "JP"): StudyItem {
  return {
    id: "doc-test-1",
    unitId: language === "JP" ? "mnn-33" : "defi-3-5",
    language,
    exerciseType: "vocab",
    isQuickEligible: true,
    sourceRef: "Google Docs (jp_teacher)",
    payload: {
      word,
      reading: "",
      meaning: "test meaning",
      contextSentence: word,
      exampleSentence: word,
      exampleEnglish: "test",
    },
  };
}

describe("isGrammarPatternVocabCard", () => {
  it("flags Japanese grammar patterns and reporting fragments masquerading as vocab", () => {
    const grammarWords = [
      "と 言いました",
      "と　言いました",
      "と言いました",
      "と言っていました",
      "と思います",
      "〜と言いました",
      "〜てください",
      "〜ています",
      "〜なければならない",
      "〜なくてもいい",
      "〜から",
      "〜まで",
      "〜までに",
      "〜けど",
      "〜について",
      "〜によって",
      "〜によると",
      "〜がする",
      "〜しか",
      "〜という",
      "〜より",
      "より",
      "から",
      "まで",
      "ほど",
      "しか",
      "だけ",
      "のに",
      "ので",
      "について",
      "のほうが",
      "てしまう",
      "いくら〜ても",
      "[〜を] ください。",
      "Vて + ください",
      "辞書形 + な",
    ];
    for (const w of grammarWords) {
      expect(isGrammarPatternVocabWord(w, "JP"), `Expected JP grammar match: ${w}`).toBe(true);
      expect(isGrammarPatternVocabCard(makeVocab(w, "JP"))).toBe(true);
    }
  });

  it("flags French grammar formulas masquerading as vocab", () => {
    const grammarWords = [
      "bien que + subjonctif",
      "avant de + infinitif",
      "si + imparfait",
      "le conditionnel présent",
      "ne...pas",
      "ne ... plus",
      "dont",
      "lequel",
    ];
    for (const w of grammarWords) {
      expect(isGrammarPatternVocabWord(w, "FR"), `Expected FR grammar match: ${w}`).toBe(true);
      expect(isGrammarPatternVocabCard(makeVocab(w, "FR"))).toBe(true);
    }
  });

  it("preserves legitimate vocabulary words, counters, suffixes, and idioms", () => {
    const validJp = [
      "言う",
      "伝える",
      "守る",
      "注意する",
      "見舞う",
      "伺う",
      "話題",
      "でも",
      "では",
      "ころ",
      "〜人",
      "〜枚",
      "〜時間",
      "〜さん",
      "〜語",
      "〜中",
      "この〜",
      "お世話になりました",
      "お待たせしました",
      "よろしくお伝えください",
    ];
    for (const w of validJp) {
      expect(isGrammarPatternVocabWord(w, "JP"), `Unexpected JP false positive: ${w}`).toBe(false);
    }

    const validFr = [
      "une bouche de métro",
      "se débarrasser de",
      "ça vaut la peine de",
      "en avoir marre",
      "pourtant",
      "un couvert",
    ];
    for (const w of validFr) {
      expect(isGrammarPatternVocabWord(w, "FR"), `Unexpected FR false positive: ${w}`).toBe(false);
    }
  });

  it("flags JP nuance cards whose options are English trivia or romaji without Japanese script", () => {
    const badNuance: StudyItem = {
      id: "doc-jp_teacher-bad-nuance",
      unitId: "mnn-33",
      language: "JP",
      exerciseType: "nuance",
      isQuickEligible: true,
      sourceRef: "Google Docs (jp_teacher)",
      payload: {
        prompt: "What is the primary difference between oishisou desu based on appearance versus hearsay?",
        options: [
          {
            text: "Appearance sou uses the adjective stem, whereas hearsay sou follows the full plain form.",
            correct: true,
            explanation: "test",
          },
          {
            text: "Both forms use the exact same grammar rules without any difference in pitch accent.",
            correct: false,
            explanation: "test",
          },
        ],
      },
    };
    expect(isGrammarPatternVocabCard(badNuance)).toBe(true);

    const goodNuance: StudyItem = {
      ...badNuance,
      id: "doc-jp_teacher-good-nuance",
      payload: {
        prompt: "You see a cake in a shop window and want to say it looks delicious. Which do you say?",
        options: [
          { text: "おいしそうです。", correct: true, explanation: "Appearance uses the adjective stem." },
          { text: "おいしいそうです。", correct: false, explanation: "Plain form + そうです is hearsay." },
        ],
      },
    };
    expect(isGrammarPatternVocabCard(goodNuance)).toBe(false);
  });

  it("deduplicates old doc-sync, Story, and KOReader vocab against bundled SEED_STUDY_ITEMS", async () => {
    const {
      buildCurriculumVocabIndex,
      deduplicateExtractedDocItems,
      isWordInCurriculumIndex,
    } = await import("@/lib/vocab-filter");
    const dupIkura = makeVocab("いくら", "JP");
    const uniqueDocWord = makeVocab("ぜんぜんちがうたんご", "JP");
    uniqueDocWord.id = "doc-test-2";
    const kept = deduplicateExtractedDocItems([dupIkura, uniqueDocWord], SEED_STUDY_ITEMS);
    expect(kept.map((i) => i.id)).toEqual(["doc-test-2"]);

    const index = buildCurriculumVocabIndex(SEED_STUDY_ITEMS);
    expect(isWordInCurriculumIndex("いくら", "いくら", "JP", index)).toBe(true);
    expect(isWordInCurriculumIndex("ぜんぜんちがうたんご", undefined, "JP", index)).toBe(false);
    expect(isWordInCurriculumIndex("un mot inventé xyz", undefined, "FR", index)).toBe(false);
    // French ligatures œ/æ expand to oe/ae instead of being dropped
    expect(isWordInCurriculumIndex("une oeuvre d'art", undefined, "FR", index)).toBe(true);
    expect(isWordInCurriculumIndex("un clin d'oeil", undefined, "FR", index)).toBe(true);
    const surOnlyIndex = buildCurriculumVocabIndex([makeVocab("sûr", "FR")]);
    expect(isWordInCurriculumIndex("la sœur", undefined, "FR", surOnlyIndex)).toBe(false);
    // Japanese wave dash 〜 (U+301C) normalizes identically to ～ and bare stem
    expect(isWordInCurriculumIndex("この～", "この～", "JP", index)).toBe(true);
    expect(isWordInCurriculumIndex("この", "この", "JP", index)).toBe(true);
  });

  it("flags malformed Cloze cards with formula placeholders like Vて [___] ください", () => {
    const badCloze: StudyItem = {
      id: "doc-jp_teacher-bad-cloze",
      unitId: "mnn-33",
      language: "JP",
      exerciseType: "cloze",
      isQuickEligible: true,
      sourceRef: "Google Docs (jp_teacher)",
      payload: {
        cue: "Please do something within the person job scope or normal duty",
        before: "Vて",
        baseVerb: "",
        after: "ください",
        acceptedAnswers: ["+"],
        answerDisplay: "+",
        explanation: "test",
      },
    };
    expect(isGrammarPatternVocabCard(badCloze)).toBe(true);

    const goodCloze: StudyItem = {
      ...badCloze,
      id: "doc-jp_teacher-good-cloze",
      payload: {
        cue: "Please write your name here.",
        before: "ここに名前を",
        baseVerb: "書く",
        after: "ください。",
        acceptedAnswers: ["書いて", "かいて"],
        answerDisplay: "書いて",
        explanation: "Use the て-form + ください for polite requests.",
      },
    };
    expect(isGrammarPatternVocabCard(goodCloze)).toBe(false);
  });

  it("flags doc-sync Cloze cards with duplicated blank text or romaji leaks in JP cue/explanation", () => {
    const dupBlankCloze: StudyItem = {
      id: "doc-jp_teacher-dup-blank",
      unitId: "mnn-18",
      language: "JP",
      exerciseType: "cloze",
      isQuickEligible: true,
      sourceRef: "Google Docs (jp_teacher)",
      payload: {
        cue: "I can drive a car.",
        before: "くるまをうんてんする",
        baseVerb: "",
        after: "ことができます。",
        acceptedAnswers: ["こと"],
        answerDisplay: "こと",
        explanation: "Use ことができます after a dictionary-form verb.",
      },
    };
    expect(isGrammarPatternVocabCard(dupBlankCloze)).toBe(true);

    const romajiCueCloze: StudyItem = {
      ...dupBlankCloze,
      id: "doc-jp_teacher-romaji-cue",
      payload: {
        cue: "Expressing ability using a noun or nominalized verb followed by ga dekimasu",
        before: "くるまをうんてんする",
        baseVerb: "",
        after: "ができます。",
        acceptedAnswers: ["こと"],
        answerDisplay: "こと",
        explanation: "Use koto ga dekimasu after the dictionary form of a verb.",
      },
    };
    expect(isGrammarPatternVocabCard(romajiCueCloze)).toBe(true);

    const cleanDocCloze: StudyItem = {
      ...dupBlankCloze,
      id: "doc-jp_teacher-clean-koto",
      payload: {
        cue: "I can drive a car.",
        before: "くるまをうんてんする",
        baseVerb: "",
        after: "ができます。",
        acceptedAnswers: ["こと"],
        answerDisplay: "こと",
        explanation: "Use ことができます after the dictionary form of a verb.",
      },
    };
    expect(isGrammarPatternVocabCard(cleanDocCloze)).toBe(false);
  });

  it("confirms zero bundled SEED_STUDY_ITEMS vocab, cloze, or nuance cards are filtered", () => {
    const offenders = SEED_STUDY_ITEMS.filter((item) => isGrammarPatternVocabCard(item)).map(
      (i) => `${i.id}: ${(i.payload as { word?: string; prompt?: string; before?: string }).word ?? (i.payload as { prompt?: string }).prompt ?? (i.payload as { before?: string }).before}`
    );
    expect(offenders).toEqual([]);
  });
});
