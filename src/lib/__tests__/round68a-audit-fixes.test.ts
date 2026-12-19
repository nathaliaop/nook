import { afterEach, describe, expect, it, vi } from "vitest";
import { isSameJapaneseAnswerIgnoringScript } from "@/components/study/ProductionFeedbackCard";
import {
  SECONDARY_FAST_MODEL,
  evaluateProductionAnswer,
} from "@/lib/ai/openrouter";
import { decodeHtmlEntities, extractArticleFromHtml } from "@/lib/article-extract";
import { checkClozeAnswer, matchesSampleAnswerExactly } from "@/lib/formation-drill";
import { expandHiraganaLongVowels, finalizeJapaneseRomaji } from "@/lib/romaji";
import { createSavedWordSearchMatcher } from "@/lib/saved-words";

describe("Round 68 wave A audit regression fixes", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it("handles straight double quotes around em dashes without fusing words", () => {
    expect(decodeHtmlEntities("\u0026quot\x3bWait\u0026quot\x3b \u0026mdash\x3b she said")).toBe(
      '"Wait", she said'
    );
    expect(decodeHtmlEntities("She said \u0026mdash\x3b \u0026quot\x3bWait\u0026quot\x3b")).toBe(
      'She said, "Wait"'
    );
    expect(
      decodeHtmlEntities(
        "au ministre \u0026mdash\x3b \u0026quot\x3bEst-ce suffisant ?\u0026quot\x3b \u0026mdash\x3b devant la presse"
      )
    ).toBe('au ministre, "Est-ce suffisant ?", devant la presse');
    expect(decodeHtmlEntities('The 12" \u0026mdash\x3b steel pipe')).toBe(
      'The 12", steel pipe'
    );
    expect(decodeHtmlEntities('He said: \u0026quot\x3b\u0026mdash\x3b Wait\u0026quot\x3b')).toBe(
      'He said: "Wait"'
    );
    expect(decodeHtmlEntities('\u0026quot\x3bWait\u0026mdash\x3b\u0026quot\x3b')).toBe(
      '"Wait"'
    );

    const extracted = extractArticleFromHtml(
      '<html><head><title>Interview \u0026mdash\x3b \u0026quot\x3bLe nouveau plan\u0026quot\x3b \u0026mdash\x3b Le Monde</title></head>' +
        "<body><article><p>Les réformes économiques avancent dans plusieurs pays européens cette année.</p>" +
        "<p>Les experts analysent les conséquences concrètes pour les ménages locaux.</p></article></body></html>",
      "https://www.lemonde.fr/politique/1"
    );
    expect(extracted.title).toBe('Interview, "Le nouveau plan"');
  });

  it("rewrites JP prose feedback with curly/single quotes or compact curriculum codes", async () => {
    vi.stubEnv("OPENROUTER_API_KEY", "sk-or-test-key");
    const cases = [
      "“hanasemasu”ではなく、「話せます」を使います。",
      "'hanasemasu'ではなく、「話せます」を使います。",
      "MNN27の丁寧形「話せます」を使います。",
      "JLPTN4の「〜てみる」を使います。",
    ];

    for (const jpFeedback of cases) {
      const fetchMock = vi
        .fn()
        .mockResolvedValueOnce(
          new Response(
            JSON.stringify({
              choices: [
                {
                  message: {
                    content: JSON.stringify({
                      passed: false,
                      feedback: jpFeedback,
                      modelAnswer: "日本語が話せます。",
                      modelAnswerKana: "にほんごがはなせます。",
                      minorSlips: [],
                    }),
                  },
                },
              ],
            }),
            { status: 200, headers: { "Content-Type": "application/json" } }
          )
        )
        .mockResolvedValueOnce(
          new Response(
            JSON.stringify({
              choices: [
                {
                  message: {
                    content: JSON.stringify({
                      feedback: "Use the polite potential form 「話せます」.",
                    }),
                  },
                },
              ],
            }),
            { status: 200, headers: { "Content-Type": "application/json" } }
          )
        );
      vi.stubGlobal("fetch", fetchMock);

      const res = await evaluateProductionAnswer({
        language: "JP",
        exerciseType: "transform",
        cue: "Make potential polite.",
        userAnswer: "日本語がhanasemasu。",
        sampleAnswer: "日本語が話せます。",
        requiredKeywords: ["話せます"],
        explanation: "Potential form.",
        uiLocale: "en",
      });

      expect(res.feedback).toBe("Use the polite potential form 「話せます」.");
      expect(fetchMock).toHaveBeenCalledTimes(2);
      const rewriteBody = JSON.parse(String(fetchMock.mock.calls[1]?.[1]?.body));
      expect(rewriteBody.model).toBe(SECONDARY_FAST_MODEL);
    }
  });

  it("finalizes romaji before stripping JP separators so word-final n never fuses with vowels", () => {
    expect(
      checkClozeAnswer({
        userInput: finalizeJapaneseRomaji("ｚｅｎｚｅｎ　ａｒｉｍａｓｅｎ"),
        acceptedAnswers: ["全然ありません", "ぜんぜんありません"],
        language: "JP",
      }).passed
    ).toBe(true);

    expect(
      checkClozeAnswer({
        userInput: "sumimasen, ima",
        acceptedAnswers: ["すみません、今"],
        language: "JP",
      }).passed
    ).toBe(true);

    expect(
      checkClozeAnswer({
        userInput: "toshokan e ikimasu",
        acceptedAnswers: ["図書館へ行きます"],
        language: "JP",
      })
    ).toEqual({
      passed: false,
      particleTypingHint: { expectedParticle: "へ", romajiKey: "he" },
    });

    expect(
      checkClozeAnswer({
        userInput: "ra-men o tabemasu",
        acceptedAnswers: ["ラーメンを食べます"],
        language: "JP",
      })
    ).toEqual({
      passed: false,
      particleTypingHint: { expectedParticle: "を", romajiKey: "wo" },
    });

    expect(
      matchesSampleAnswerExactly({
        userInput: "zenzen arimasen",
        sampleAnswer: "ぜんぜんありません",
        language: "JP",
      })
    ).toBe(true);
  });

  it("keeps Cloze sentence-frame disambiguation when before/after contain inline ruby", () => {
    expect(
      checkClozeAnswer({
        userInput: "おります",
        acceptedAnswers: ["降ります"],
        before: "電車[でんしゃ]を",
        after: "。",
        language: "JP",
      }).passed
    ).toBe(true);

    expect(
      checkClozeAnswer({
        userInput: "ふります",
        acceptedAnswers: ["降ります"],
        before: "電車[でんしゃ]を",
        after: "。",
        language: "JP",
      }).passed
    ).toBe(false);

    expect(
      checkClozeAnswer({
        userInput: "降ります",
        acceptedAnswers: ["おります"],
        before: "電車[でんしゃ]を",
        after: "。",
        language: "JP",
      }).passed
    ).toBe(true);

    expect(
      checkClozeAnswer({
        userInput: "すいて",
        acceptedAnswers: ["空いて"],
        before: "お腹[おなか]が",
        after: "います。",
        language: "JP",
      }).passed
    ).toBe(true);
  });

  it("matches mid-syllable hyphenated romaji prefixes on katakana words and expands NFD hiragana choonpu", () => {
    const coffee = { front: "コーヒー", meaning: "coffee", subtitle: "Kindle" };
    expect(createSavedWordSearchMatcher("ko-")(coffee)).toBe(true);
    expect(createSavedWordSearchMatcher("ko-h")(coffee)).toBe(true);
    expect(createSavedWordSearchMatcher("ko-hi")(coffee)).toBe(true);
    expect(
      createSavedWordSearchMatcher("ra-m")({ front: "ラーメン", meaning: "ramen", subtitle: "Stories" })
    ).toBe(true);

    expect(expandHiraganaLongVowels("ひ\u3099ーる", "u")).toBe("びいる");
    expect(expandHiraganaLongVowels("こ\u3099ーる", "o")).toBe("ごおる");
  });

  it("folds fullwidth romaji in isSameJapaneseAnswerIgnoringScript", () => {
    expect(
      isSameJapaneseAnswerIgnoringScript("飲ｍｉｍａｓｕ", "のみます", "のみます")
    ).toBe(true);
    expect(
      isSameJapaneseAnswerIgnoringScript("読ｎｄａ", "よんだ", "よんだ")
    ).toBe(true);
    expect(
      isSameJapaneseAnswerIgnoringScript(
        "わたしは飲ｍｉｍａｓｕ",
        "私は飲みます",
        "わたしはのみます"
      )
    ).toBe(true);
  });
});
