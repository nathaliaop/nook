import { describe, expect, it } from "vitest";
import { decodeHtmlEntities, extractArticleFromHtml } from "@/lib/article-extract";
import { checkClozeAnswer } from "@/lib/formation-drill";
import {
  buildCurriculumVocabIndex,
  isWordInCurriculumIndex,
} from "@/lib/vocab-filter";
import type { StudyItem } from "@/types/nook";

describe("Round 69 wave A audit regression fixes", () => {
  it("preserves straight-quote parity after inch/arcsecond marks around em dashes", () => {
    expect(decodeHtmlEntities('The 12" pipe \u0026mdash\x3b "Wait"')).toBe(
      'The 12" pipe, "Wait"'
    );
    expect(decodeHtmlEntities('The 12" \u0026mdash\x3b "Wait"')).toBe('The 12", "Wait"');
    expect(decodeHtmlEntities('The 12" pipe. He said: "\u0026mdash\x3b Wait"')).toBe(
      'The 12" pipe. He said: "Wait"'
    );
    expect(decodeHtmlEntities('The 12" pipe. He said: "Wait \u0026mdash\x3b "')).toBe(
      'The 12" pipe. He said: "Wait"'
    );
    expect(
      decodeHtmlEntities(
        "The 12\u0026quot\x3b pipe \u0026mdash\x3b \u0026quot\x3bWait\u0026quot\x3b"
      )
    ).toBe('The 12" pipe, "Wait"');
    expect(decodeHtmlEntities('He said:"\u0026mdash\x3b Wait"')).toBe('He said:"Wait"');

    const extracted = extractArticleFromHtml(
      '<html><head><title>The 12" pipe \u0026mdash\x3b "Wait" \u0026mdash\x3b Le Monde</title></head>' +
        "<body><article><p>Les réformes économiques avancent dans plusieurs pays européens cette année.</p>" +
        "<p>Les experts analysent les conséquences concrètes pour les ménages locaux.</p></article></body></html>",
      "https://www.lemonde.fr/a/1"
    );
    expect(extracted.title).toBe('The 12" pipe, "Wait"');
  });

  it("handles inline ruby in Cloze acceptedAnswers and full-sentence frames cleanly", () => {
    expect(
      checkClozeAnswer({
        userInput: "道が空いています",
        acceptedAnswers: ["空いて"],
        before: "道[みち]が",
        after: "います。",
        language: "JP",
      }).passed
    ).toBe(true);

    expect(
      checkClozeAnswer({
        userInput: "みちがすいています",
        acceptedAnswers: ["空いて"],
        before: "道[みち]が",
        after: "います。",
        language: "JP",
      }).passed
    ).toBe(true);

    expect(
      checkClozeAnswer({
        userInput: "みちがあいています",
        acceptedAnswers: ["空いて"],
        before: "道[みち]が",
        after: "います。",
        language: "JP",
      }).passed
    ).toBe(false);

    expect(
      checkClozeAnswer({
        userInput: "気に入っています",
        acceptedAnswers: ["入って"],
        before: "気[き]に",
        after: "います。",
        language: "JP",
      }).passed
    ).toBe(true);

    expect(
      checkClozeAnswer({
        userInput: "きにはいっています",
        acceptedAnswers: ["入って"],
        before: "気[き]に",
        after: "います。",
        language: "JP",
      }).passed
    ).toBe(false);

    expect(
      checkClozeAnswer({
        userInput: "みちわすいています",
        acceptedAnswers: ["空いて"],
        before: "道[みち]は",
        after: "います。",
        language: "JP",
      })
    ).toEqual({
      passed: false,
      particleTypingHint: { expectedParticle: "は", romajiKey: "ha" },
    });

    expect(
      checkClozeAnswer({
        userInput: "珈琲を飲みます",
        acceptedAnswers: ["飲みます"],
        before: "珈琲[こーひー]を",
        after: "。",
        language: "JP",
      }).passed
    ).toBe(true);

    expect(
      checkClozeAnswer({
        userInput: "明日",
        acceptedAnswers: ["明日[あす]"],
        language: "JP",
      }).passed
    ).toBe(true);

    expect(
      checkClozeAnswer({
        userInput: "明日［あす］",
        acceptedAnswers: ["明日[あす]"],
        language: "JP",
      }).passed
    ).toBe(false);
  });

  it("finalizes romaji tokens before stripping spaces, punctuation, and hyphens in vocab-filter", () => {
    const items: StudyItem[] = [
      {
        id: "seed-1",
        unitId: "mnn-1",
        language: "JP",
        exerciseType: "vocab",
        isQuickEligible: true,
        payload: {
          word: "全然ありません",
          reading: "ぜんぜんありません",
          meaning: "not at all",
          contextSentence: "",
          exampleSentence: "",
          exampleEnglish: "",
        },
      },
      {
        id: "seed-2",
        unitId: "mnn-1",
        language: "JP",
        exerciseType: "vocab",
        isQuickEligible: true,
        payload: {
          word: "すみません、今",
          reading: "すみませんいま",
          meaning: "excuse me, now",
          contextSentence: "",
          exampleSentence: "",
          exampleEnglish: "",
        },
      },
      {
        id: "seed-3",
        unitId: "mnn-1",
        language: "JP",
        exerciseType: "vocab",
        isQuickEligible: true,
        payload: {
          word: "コーヒー",
          reading: "コーヒー",
          meaning: "coffee",
          contextSentence: "",
          exampleSentence: "",
          exampleEnglish: "",
        },
      },
      {
        id: "seed-4",
        unitId: "mnn-1",
        language: "JP",
        exerciseType: "vocab",
        isQuickEligible: true,
        payload: {
          word: "ラーメン",
          reading: "ラーメン",
          meaning: "ramen",
          contextSentence: "",
          exampleSentence: "",
          exampleEnglish: "",
        },
      },
    ];
    const index = buildCurriculumVocabIndex(items);

    expect(isWordInCurriculumIndex("zenzen arimasen", "", "JP", index)).toBe(true);
    expect(isWordInCurriculumIndex("sumimasen, ima", "", "JP", index)).toBe(true);
    expect(isWordInCurriculumIndex("ko-hi-", "", "JP", index)).toBe(true);
    expect(isWordInCurriculumIndex("珈琲", "ko-hi-", "JP", index)).toBe(true);
    expect(isWordInCurriculumIndex("ra-men", "", "JP", index)).toBe(true);
  });
});
