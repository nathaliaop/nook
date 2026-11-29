import { describe, expect, it } from "vitest";
import { parseAiJson } from "@/lib/ai/openrouter";
import {
  checkClozeAnswer,
  checkFormationAnswerWithDetail,
} from "@/lib/formation-drill";

describe("Unified Cloze & Quick Drill answer matcher", () => {
  it("handles JP romaji finalization, trailing punctuation, kana/kanji, and full-sentence Cloze input", () => {
    // Trailing romaji n -> ん
    expect(
      checkClozeAnswer({
        userInput: "taben",
        acceptedAnswers: ["たべん", "食べん"],
        language: "JP",
      }).passed
    ).toBe(true);

    // Romaji + trailing Japanese punctuation + whitespace
    expect(
      checkClozeAnswer({
        userInput: "  suteruna。 ",
        acceptedAnswers: ["捨てるな", "すてるな"],
        language: "JP",
      }).passed
    ).toBe(true);

    // Full sentence typed around the Cloze blank
    expect(
      checkClozeAnswer({
        userInput: "ここにゴミを捨てるな。",
        acceptedAnswers: ["捨てるな", "すてるな"],
        before: "ここにゴミを",
        after: "。",
        language: "JP",
      }).passed
    ).toBe(true);

    // Katakana vs hiragana equivalence
    expect(
      checkClozeAnswer({
        userInput: "カメラ",
        acceptedAnswers: ["かめら"],
        language: "JP",
      }).passed
    ).toBe(true);

    // Wrong answer rejected
    expect(
      checkClozeAnswer({
        userInput: "すてて",
        acceptedAnswers: ["捨てるな", "すてるな"],
        before: "ここにゴミを",
        after: "。",
        language: "JP",
      }).passed
    ).toBe(false);
  });

  it("handles FR smart apostrophes, punctuation, full-sentence Cloze, and gentle accent reminders", () => {
    // Straight vs curly apostrophe + trailing period
    const curlyExact = checkClozeAnswer({
      userInput: "qu'il prenne.",
      acceptedAnswers: ["qu’il prenne"],
      answerDisplay: "qu’il prenne",
      language: "FR",
    });
    expect(curlyExact.passed).toBe(true);
    expect(curlyExact.accentHint).toBeUndefined();

    // Missing accent passes gently WITH accentHint
    const missingAccent = checkClozeAnswer({
      userInput: "parle",
      acceptedAnswers: ["parlé"],
      answerDisplay: "parlé",
      language: "FR",
    });
    expect(missingAccent.passed).toBe(true);
    expect(missingAccent.accentHint).toBe("parlé");

    // Exact accent passes with NO accentHint
    const exactAccent = checkFormationAnswerWithDetail("parlé", ["parlé"], "FR", "parlé");
    expect(exactAccent.passed).toBe(true);
    expect(exactAccent.accentHint).toBeUndefined();

    // Full-sentence French Cloze with missing accent passes with accentHint
    const fullSentenceFr = checkClozeAnswer({
      userInput: "Je lui explique calmement pour qu'il prenne son temps.",
      acceptedAnswers: ["prenne"],
      answerDisplay: "prenne",
      before: "Je lui explique calmement pour qu’il",
      after: "son temps.",
      language: "FR",
    });
    expect(fullSentenceFr.passed).toBe(true);
    expect(fullSentenceFr.accentHint).toBeUndefined();

    const fullSentenceAccent = checkClozeAnswer({
      userInput: "Apres avoir mange, nous sommes sortis.",
      acceptedAnswers: ["mangé"],
      answerDisplay: "mangé",
      before: "Après avoir",
      after: ", nous sommes sortis.",
      language: "FR",
    });
    expect(fullSentenceAccent.passed).toBe(true);
    expect(fullSentenceAccent.accentHint).toBe("mangé");

    // Wrong answer fails
    expect(
      checkClozeAnswer({
        userInput: "prend",
        acceptedAnswers: ["prenne"],
        before: "Je lui explique calmement pour qu’il",
        after: "son temps.",
        language: "FR",
      }).passed
    ).toBe(false);
  });

  it("strips markdown code fences and surrounding prose in parseAiJson", () => {
    expect(parseAiJson<{ passed: boolean }>('{"passed": true}')).toEqual({ passed: true });
    expect(
      parseAiJson<{ passed: boolean; feedback: string }>(
        '```json\n{"passed": true, "feedback": "Nice!"}\n```'
      )
    ).toEqual({ passed: true, feedback: "Nice!" });
    expect(
      parseAiJson<{ passed: boolean }>(
        'Here is the result:\n{"passed": false}\nHope that helps!'
      )
    ).toEqual({ passed: false });
    expect(() => parseAiJson("not json at all")).toThrow();
  });
});
