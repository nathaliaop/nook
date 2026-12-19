import { afterEach, describe, expect, it, vi } from "vitest";
import { isSameJapaneseAnswerIgnoringScript } from "@/components/study/ProductionFeedbackCard";
import {
  DEFAULT_ESSAY_MODEL,
  SECONDARY_FAST_MODEL,
  evaluateProductionAnswer,
} from "@/lib/ai/openrouter";
import { decodeHtmlEntities, extractArticleFromHtml } from "@/lib/article-extract";
import { checkClozeAnswer } from "@/lib/formation-drill";
import { expandHiraganaLongVowels } from "@/lib/romaji";
import { createSavedWordSearchMatcher } from "@/lib/saved-words";
import {
  buildCurriculumVocabIndex,
  isWordInCurriculumIndex,
} from "@/lib/vocab-filter";
import type { StudyItem } from "@/types/nook";

function makeHtml(headInner: string, bodyInner: string): string {
  return `<!doctype html><html><head>${headInner}</head><body><article>${bodyInner}</article></body></html>`;
}

function makeOpenRouterJsonResponse(content: Record<string, unknown>): Response {
  return new Response(
    JSON.stringify({
      choices: [{ message: { content: JSON.stringify(content) } }],
    }),
    { status: 200, headers: { "Content-Type": "application/json" } }
  );
}

describe("Round 67 wave A audit regression fixes", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it("preserves clean-pass JP praise よくできました！ without firing a rewrite call", async () => {
    vi.stubEnv("OPENROUTER_API_KEY", "sk-or-test-key");
    const fetchMock = vi.fn().mockResolvedValueOnce(
      makeOpenRouterJsonResponse({
        passed: true,
        feedback: "よくできました！",
        modelAnswer: "コーヒーを飲みます。",
        modelAnswerKana: "コーヒーをのみます。",
        minorSlips: [],
      })
    );
    vi.stubGlobal("fetch", fetchMock);

    const res = await evaluateProductionAnswer({
      language: "JP",
      exerciseType: "produce",
      cue: "I drink coffee.",
      userAnswer: "コーヒーを飲みます。",
      sampleAnswer: "コーヒーを飲みます。",
      requiredKeywords: [],
      explanation: "Basic verb statement.",
      uiLocale: "en",
    });

    expect(res.passed).toBe(true);
    expect(res.feedback).toBe("よくできました！");
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const firstBody = JSON.parse(String(fetchMock.mock.calls[0]?.[1]?.body));
    expect(firstBody.model).toBe(DEFAULT_ESSAY_MODEL);
  });

  it("rewrites JP prose feedback even with quoted romaji or MNN codes using Flash model", async () => {
    vi.stubEnv("OPENROUTER_API_KEY", "sk-or-test-key");
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(
        makeOpenRouterJsonResponse({
          passed: false,
          feedback: "「hanasemasu」ではなく、MNN L27の丁寧形「話せます」を使います。",
          modelAnswer: "日本語が話せます。",
          modelAnswerKana: "にほんごがはなせます。",
          minorSlips: [],
        })
      )
      .mockResolvedValueOnce(
        makeOpenRouterJsonResponse({
          feedback: "Use the polite potential form 「話せます」 here.",
        })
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

    expect(res.passed).toBe(false);
    expect(res.feedback).toBe("Use the polite potential form 「話せます」 here.");
    expect(fetchMock).toHaveBeenCalledTimes(2);
    const rewriteBody = JSON.parse(String(fetchMock.mock.calls[1]?.[1]?.body));
    expect(rewriteBody.model).toBe(SECONDARY_FAST_MODEL);
  });

  it("expands hiragana long vowels for both u and o spellings in JP Cloze and particle traps", () => {
    expect(expandHiraganaLongVowels("こーひー", "u")).toBe("こうひい");
    expect(expandHiraganaLongVowels("こーひー", "o")).toBe("こおひい");
    expect(expandHiraganaLongVowels("らーめん", "u")).toBe("らあめん");

    expect(
      checkClozeAnswer({
        userInput: "こーひー",
        acceptedAnswers: ["こうひい"],
        language: "JP",
      }).passed
    ).toBe(true);

    expect(
      checkClozeAnswer({
        userInput: "こおひい",
        acceptedAnswers: ["コーヒー"],
        language: "JP",
      }).passed
    ).toBe(true);

    expect(
      checkClozeAnswer({
        userInput: "こーひーとらあめんをたべます",
        acceptedAnswers: ["コーヒーとラーメンを食べます"],
        language: "JP",
      }).passed
    ).toBe(true);

    expect(
      checkClozeAnswer({
        userInput: "こーひーおのみます",
        acceptedAnswers: ["コーヒーを飲みます"],
        language: "JP",
      })
    ).toEqual({
      passed: false,
      particleTypingHint: { expectedParticle: "を", romajiKey: "wo" },
    });

    expect(
      checkClozeAnswer({
        userInput: "こおひいおのみます",
        acceptedAnswers: ["コーヒーを飲みます"],
        language: "JP",
      })
    ).toEqual({
      passed: false,
      particleTypingHint: { expectedParticle: "を", romajiKey: "wo" },
    });

    // Never equate おう and おお when no choonpu is present
    expect(
      checkClozeAnswer({
        userInput: "おうい",
        acceptedAnswers: ["おおい"],
        language: "JP",
      }).passed
    ).toBe(false);
  });

  it("sub-aligns straddling multi-kanji furigana segments across JP Cloze blank boundaries", () => {
    expect(
      checkClozeAnswer({
        userInput: "すいて",
        acceptedAnswers: ["空いて"],
        before: "お腹が",
        after: "います。",
        language: "JP",
      }).passed
    ).toBe(true);

    expect(
      checkClozeAnswer({
        userInput: "あいて",
        acceptedAnswers: ["空いて"],
        before: "お腹が",
        after: "います。",
        language: "JP",
      }).passed
    ).toBe(false);

    expect(
      checkClozeAnswer({
        userInput: "じゅっぷん",
        acceptedAnswers: ["十分"],
        before: "駅から歩いて",
        after: "です。",
        language: "JP",
      }).passed
    ).toBe(true);

    expect(
      checkClozeAnswer({
        userInput: "いって",
        acceptedAnswers: ["入って"],
        before: "気に",
        after: "います。",
        language: "JP",
      }).passed
    ).toBe(true);

    expect(
      checkClozeAnswer({
        userInput: "ひょう",
        acceptedAnswers: ["表"],
        before: "",
        after: "に書いてください。",
        language: "JP",
      }).passed
    ).toBe(true);
  });

  it("uses sentence frame context for kanji userInput against kana acceptedAnswers and mixed kanji+romaji okurigana", () => {
    expect(
      checkClozeAnswer({
        userInput: "降ります",
        acceptedAnswers: ["おります"],
        before: "電車を",
        after: "。",
        language: "JP",
      }).passed
    ).toBe(true);

    expect(
      checkClozeAnswer({
        userInput: "空いて",
        acceptedAnswers: ["すいて"],
        before: "お腹が",
        after: "います。",
        language: "JP",
      }).passed
    ).toBe(true);

    expect(
      checkClozeAnswer({
        userInput: "人",
        acceptedAnswers: ["じん"],
        before: "アメリカ",
        after: "です。",
        language: "JP",
      }).passed
    ).toBe(true);

    expect(
      checkClozeAnswer({
        userInput: "開いて",
        acceptedAnswers: ["ひらいて"],
        before: "パーティーを",
        after: "ください。",
        language: "JP",
      }).passed
    ).toBe(true);

    expect(
      checkClozeAnswer({
        userInput: "分",
        acceptedAnswers: ["ぷん"],
        before: "30",
        after: "かかります。",
        language: "JP",
      }).passed
    ).toBe(true);

    // Mixed kanji + romaji okurigana
    expect(
      checkClozeAnswer({
        userInput: "飲mimasu",
        acceptedAnswers: ["のみます"],
        language: "JP",
      }).passed
    ).toBe(true);

    expect(
      checkClozeAnswer({
        userInput: "飲ｍｉｍａｓｕ",
        acceptedAnswers: ["のみます"],
        language: "JP",
      }).passed
    ).toBe(true);

    expect(
      checkClozeAnswer({
        userInput: "読nda",
        acceptedAnswers: ["よんだ"],
        language: "JP",
      }).passed
    ).toBe(true);
  });

  it("deduplicates NFD kana and hiragana choonpu forms in vocab-filter", () => {
    const items: StudyItem[] = [
      {
        id: "seed-1",
        unitId: "mnn-1",
        language: "JP",
        exerciseType: "vocab",
        isQuickEligible: true,
        payload: {
          word: "学校",
          reading: "がっこう",
          meaning: "school",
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
          word: "コーヒー",
          reading: "コーヒー",
          meaning: "coffee",
          contextSentence: "",
          exampleSentence: "",
          exampleEnglish: "",
        },
      },
    ];
    const index = buildCurriculumVocabIndex(items);

    expect(isWordInCurriculumIndex("か\u3099っこう", "", "JP", index)).toBe(true);
    expect(isWordInCurriculumIndex("こーひー", "", "JP", index)).toBe(true);
  });

  it("handles numeric mdash entities, adjacent punctuation, and title em-dash cleanup/fallthrough", () => {
    expect(decodeHtmlEntities("Bonjour \u0026#8212\x3b monde")).toBe("Bonjour, monde");
    expect(decodeHtmlEntities("Bonjour \u0026#x2014\x3b monde")).toBe("Bonjour, monde");
    expect(decodeHtmlEntities("Bonjour \u0026mdash\x3b, dit-il")).toBe("Bonjour, dit-il");
    expect(decodeHtmlEntities("「待って\u0026mdash\x3b\u0026mdash\x3b」")).toBe("「待って」");
    expect(decodeHtmlEntities("Il s'arrêta \u0026mdash\x3b.")).toBe("Il s'arrêta.");
    expect(decodeHtmlEntities("« Bonjour \u0026mdash\x3b »")).toBe("« Bonjour »");
    expect(decodeHtmlEntities("« \u0026mdash\x3b Bonjour »")).toBe("« Bonjour »");
    expect(decodeHtmlEntities("彼は言った、\u0026mdash\x3b「本当に？」")).toBe(
      "彼は言った、「本当に？」"
    );
    expect(decodeHtmlEntities("彼は言った\u0026mdash\x3b\u0026mdash\x3b「本当に？」")).toBe(
      "彼は言った, 「本当に？」"
    );

    const frBody =
      "<p>Les réformes économiques avancent dans plusieurs pays européens cette année avec de nouveaux objectifs.</p>" +
      "<p>Les experts analysent les conséquences concrètes pour les ménages et les entreprises locales.</p>";

    const subtitleTitle = extractArticleFromHtml(
      makeHtml(
        "<title>La réforme \u0026mdash\x3b ce qui change \u0026mdash\x3b Le Monde</title>",
        frBody
      ),
      "https://www.lemonde.fr/politique/123"
    );
    expect(subtitleTitle.title).toBe("La réforme, ce qui change");
    expect(subtitleTitle.title).not.toContain("\u2014");

    const emptyOgFallback = extractArticleFromHtml(
      makeHtml(
        '<meta property="og:title" content="\u0026mdash\x3b"><title>Véritable titre \u0026#8212\x3b Le Monde</title>',
        `<h1>Véritable titre</h1>${frBody}`
      ),
      "https://www.lemonde.fr/politique/123"
    );
    expect(emptyOgFallback.title).toBe("Véritable titre");
  });

  it("matches Extra Cards queries across curly apostrophes, ligatures, dashes, meaning, NFD kana, and long vowels", () => {
    const frRow = {
      front: "l’archet du cœur",
      meaning: "vingt\u2013cinq pièces d’occasion",
      subtitle: "Kindle",
    };
    expect(createSavedWordSearchMatcher("l'archet")(frRow)).toBe(true);
    expect(createSavedWordSearchMatcher("coeur")(frRow)).toBe(true);
    expect(createSavedWordSearchMatcher("d'occasion")(frRow)).toBe(true);
    expect(createSavedWordSearchMatcher("vingt-cinq")(frRow)).toBe(true);

    const jpNotesRow = {
      front: "I drink coffee and eat ramen",
      meaning: "毎日コーヒーとラーメンを食べます",
      subtitle: "JP Class Notes",
    };
    expect(createSavedWordSearchMatcher("こうひい")(jpNotesRow)).toBe(true);
    expect(createSavedWordSearchMatcher("こおひい")(jpNotesRow)).toBe(true);
    expect(createSavedWordSearchMatcher("らあめん")(jpNotesRow)).toBe(true);
    expect(createSavedWordSearchMatcher("koohii")(jpNotesRow)).toBe(true);
    expect(createSavedWordSearchMatcher("kouh")(jpNotesRow)).toBe(true);

    const jpHiraChoonRow = {
      front: "こーひー",
      meaning: "coffee",
      subtitle: "Stories",
    };
    expect(createSavedWordSearchMatcher("koohii")(jpHiraChoonRow)).toBe(true);
    expect(createSavedWordSearchMatcher("kooh")(jpHiraChoonRow)).toBe(true);

    const nfdRow = {
      front: "ハ\u3099ス",
      meaning: "bus",
      subtitle: "Stories",
    };
    expect(createSavedWordSearchMatcher("basu")(nfdRow)).toBe(true);
    expect(createSavedWordSearchMatcher("ばす")(nfdRow)).toBe(true);
  });

  it("treats phonetic o-row long-vowel hiragana answers as same script in ProductionFeedbackCard", () => {
    expect(
      isSameJapaneseAnswerIgnoringScript(
        "わたしはこおひいをのみます",
        "私はコーヒーを飲みます",
        "わたしはコーヒーをのみます"
      )
    ).toBe(true);
    expect(
      isSameJapaneseAnswerIgnoringScript(
        "わたしはこうひいをのみます",
        "私はコーヒーを飲みます",
        "わたしはコーヒーをのみます"
      )
    ).toBe(true);
    expect(
      isSameJapaneseAnswerIgnoringScript("おおい", "おうい", "おうい")
    ).toBe(false);
  });
});
