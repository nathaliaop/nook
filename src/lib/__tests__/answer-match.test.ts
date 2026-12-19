import { describe, expect, it } from "vitest";
import { FORMATION_DRILLS } from "@/data/formation-drills";
import { getLessonRecap } from "@/data/lesson-recaps";
import { parseAiJson } from "@/lib/ai/openrouter";
import {
  checkClozeAnswer,
  checkFormationAnswerWithDetail,
  classifyFrVerbDrillItem,
  classifyJpVerbDrillItem,
  drawDrillRound,
  matchesSampleAnswerExactly,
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

    // Wrong answer rejected without particleTypingHint
    const wrongJp = checkClozeAnswer({
      userInput: "すてて",
      acceptedAnswers: ["捨てるな", "すてるな"],
      before: "ここにゴミを",
      after: "。",
      language: "JP",
    });
    expect(wrongJp.passed).toBe(false);
    expect(wrongJp.particleTypingHint).toBeUndefined();

    // Phonetic particle typing slips return a retry hint (wa->ha, o->wo, e->he)
    expect(
      checkClozeAnswer({
        userInput: "wa",
        acceptedAnswers: ["は"],
        before: "わたし",
        after: "がくせいです。",
        language: "JP",
      })
    ).toEqual({
      passed: false,
      particleTypingHint: { expectedParticle: "は", romajiKey: "ha" },
    });

    expect(
      checkClozeAnswer({
        userInput: "間に合わない場合わ",
        acceptedAnswers: ["間に合わない場合は", "まにあわないばあいは"],
        language: "JP",
      })
    ).toEqual({
      passed: false,
      particleTypingHint: { expectedParticle: "は", romajiKey: "ha" },
    });

    expect(
      checkClozeAnswer({
        userInput: "わたしは医者でわありません。",
        before: "わたしは医者",
        acceptedAnswers: ["じゃありません", "ではありません"],
        language: "JP",
      })
    ).toEqual({
      passed: false,
      particleTypingHint: { expectedParticle: "は", romajiKey: "ha" },
    });

    expect(
      checkClozeAnswer({
        userInput: "お",
        acceptedAnswers: ["を"],
        before: "りんご",
        after: "食べます。",
        language: "JP",
      })
    ).toEqual({
      passed: false,
      particleTypingHint: { expectedParticle: "を", romajiKey: "wo" },
    });

    expect(
      checkClozeAnswer({
        userInput: "え",
        acceptedAnswers: ["へ"],
        before: "がっこう",
        after: "行きます。",
        language: "JP",
      })
    ).toEqual({
      passed: false,
      particleTypingHint: { expectedParticle: "へ", romajiKey: "he" },
    });

    // Multi-kana compound blank with particle slip (でわ -> では)
    expect(
      checkClozeAnswer({
        userInput: "でわ",
        acceptedAnswers: ["では"],
        language: "JP",
      })
    ).toEqual({
      passed: false,
      particleTypingHint: { expectedParticle: "は", romajiKey: "ha" },
    });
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

    // Missing accent counts as Wrong (with accentHint showing exact accented spelling)
    const missingAccent = checkClozeAnswer({
      userInput: "parle",
      acceptedAnswers: ["parlé"],
      answerDisplay: "parlé",
      language: "FR",
    });
    expect(missingAccent.passed).toBe(false);
    expect(missingAccent.accentHint).toBe("parlé");

    // Exact accent passes with NO accentHint
    const exactAccent = checkFormationAnswerWithDetail("parlé", ["parlé"], "FR", "parlé");
    expect(exactAccent.passed).toBe(true);
    expect(exactAccent.accentHint).toBeUndefined();

    // French ligature œ/æ accepts standard keyboard oe/ae
    const ligature = checkFormationAnswerWithDetail("ma soeur", ["ma", "ma sœur"], "FR", "ma sœur");
    expect(ligature.passed).toBe(true);
    expect(ligature.accentHint).toBeUndefined();

    // Full-sentence French Cloze passes with exact accents, fails if accents are missing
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
    expect(fullSentenceAccent.passed).toBe(false);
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

    // JP Cloze with kanji-only acceptedAnswers (e.g. synced Class Notes) accepts pure kana, romaji, and mixed full sentence
    expect(
      checkClozeAnswer({
        userInput: "ひまな",
        acceptedAnswers: ["暇な"],
        before: "今日は",
        after: "んです。",
        language: "JP",
      }).passed
    ).toBe(true);
    expect(
      checkClozeAnswer({
        userInput: "himana",
        acceptedAnswers: ["暇な"],
        before: "今日は",
        after: "んです。",
        language: "JP",
      }).passed
    ).toBe(true);
    expect(
      checkClozeAnswer({
        userInput: "今日はひまなんです。",
        acceptedAnswers: ["暇な"],
        before: "今日は",
        after: "んです。",
        language: "JP",
      }).passed
    ).toBe(true);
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

  it("guarantees JP Quick Drill verb rounds include kuru, suru, Group 2, and Group 1", () => {
    expect(classifyJpVerbDrillItem({ prompt: "書きます → て-form" })).toBe("group1");
    expect(classifyJpVerbDrillItem({ prompt: "行きます → て-form" })).toBe("group1");
    expect(classifyJpVerbDrillItem({ prompt: "話します → て-form" })).toBe("group1");
    expect(classifyJpVerbDrillItem({ prompt: "買います → て-form" })).toBe("group1");
    expect(classifyJpVerbDrillItem({ prompt: "来ます → て-form" })).toBe("kuru");
    expect(classifyJpVerbDrillItem({ prompt: "勉強します → て-form" })).toBe("suru");
    expect(classifyJpVerbDrillItem({ prompt: "います → て-form" })).toBe("group2");
    expect(classifyJpVerbDrillItem({ prompt: "休みます (polite past negative)" })).toBe("group1");
    expect(classifyJpVerbDrillItem({ prompt: "高かったです → Plain form" })).toBeNull();
    expect(classifyJpVerbDrillItem({ prompt: "安くないです → Plain form" })).toBeNull();
    expect(classifyJpVerbDrillItem({ prompt: "忙しくなかったです → Plain form" })).toBeNull();
    expect(
      classifyJpVerbDrillItem({ prompt: "旅行の準備をする ___ 三日かかりました" })
    ).toBeNull();

    const jpVerbPools = ["mnn-14:0", "mnn-17:0", "mnn-20:0", "mnn-27:0", "mnn-33:0", "mnn-48:0"];
    for (const key of jpVerbPools) {
      const pool = FORMATION_DRILLS[key];
      let seen: number[] = [];
      for (let r = 0; r < 3; r++) {
        const res = drawDrillRound(pool, 5, seen, Math.random, { language: "JP" });
        seen = res.nextSeenIndices;
        const groups = new Set(res.round.map((item) => classifyJpVerbDrillItem(item)));
        expect(res.round).toHaveLength(5);
        expect(groups.has("kuru")).toBe(true);
        expect(groups.has("suru")).toBe(true);
        expect(groups.has("group2")).toBe(true);
        expect(groups.has("group1")).toBe(true);
      }
    }
  });

  it("guarantees FR Quick Drill verb rounds mix regular and irregular verbs", () => {
    const frVerbPools: Array<[string, number]> = [
      ["defi-1-8", 2],
      ["defi-2-4", 0],
      ["defi-2-4", 2],
      ["defi-2-7", 0],
      ["defi-3-2", 0],
    ];
    for (const [unitId, ptIdx] of frVerbPools) {
      const pool = getLessonRecap(unitId)!.grammarPoints[ptIdx].formation!.drills!;
      let seen: number[] = [];
      for (let r = 0; r < 3; r++) {
        const res = drawDrillRound(pool, 5, seen, Math.random, { language: "FR" });
        seen = res.nextSeenIndices;
        const regCount = res.round.filter((i) => classifyFrVerbDrillItem(i) === "regular").length;
        const irrCount = res.round.filter((i) => classifyFrVerbDrillItem(i) === "irregular").length;
        expect(res.round).toHaveLength(5);
        expect(regCount).toBeGreaterThanOrEqual(2);
        expect(irrCount).toBeGreaterThanOrEqual(2);
      }
    }
  });

  it("short-circuits exact Produce and Transform matches while staying strict on FR accents", () => {
    expect(
      matchesSampleAnswerExactly({
        userInput: "昨日、友達と映画を見ました",
        sampleAnswer: "昨日、友達と映画を見ました。",
        language: "JP",
      })
    ).toBe(true);

    expect(
      matchesSampleAnswerExactly({
        userInput: "きのうともだちとえいがをみました",
        sampleAnswer: "昨日、友達と映画を見ました。",
        language: "JP",
      })
    ).toBe(false);

    expect(
      matchesSampleAnswerExactly({
        userInput: "j'ai été au marché",
        sampleAnswer: "J’ai été au marché.",
        language: "FR",
      })
    ).toBe(true);

    expect(
      matchesSampleAnswerExactly({
        userInput: "j'ai ete au marche",
        sampleAnswer: "J’ai été au marché.",
        language: "FR",
      })
    ).toBe(false);
  });
});
