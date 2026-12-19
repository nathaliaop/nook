import { describe, expect, it } from "vitest";
import { isSameJapaneseAnswerIgnoringScript } from "@/components/study/ProductionFeedbackCard";
import { sanitizeHydratedGardenActive } from "@/context/NookProvider";
import {
  buildReadingWordLookup,
  extractJpLookupTarget,
  lookupJpKanjiDefinition,
  segmentJpPlainTappableWords,
} from "@/lib/reading-helpers";
import { segmentChatWords } from "@/lib/chat-word-segments";
import { getLessonRecap } from "@/data/lesson-recaps";
import { FORMATION_DRILLS } from "@/data/formation-drills";
import { checkFormationAnswerWithDetail } from "@/lib/formation-drill";
import type { GardenActiveState } from "@/types/nook";

const words = (s: string, opts?: { leadingKanji?: string }) =>
  segmentJpPlainTappableWords(s, opts).map((t) => t.text);

describe("Round 66 wave B audit regression fixes", () => {
  it("matches hiragana long-vowel marks, full-width digits, and NFD dakuten in isSameJapaneseAnswerIgnoringScript", () => {
    expect(
      isSameJapaneseAnswerIgnoringScript(
        "こーひーとらあめんをたべます",
        "コーヒーとラーメンを食べます",
        "コーヒーとラーメンをたべます"
      )
    ).toBe(true);
    expect(
      isSameJapaneseAnswerIgnoringScript(
        "私はコーヒーとらあめんを食べます",
        "わたしはこーひーとラーメンを食べます"
      )
    ).toBe(true);
    expect(
      isSameJapaneseAnswerIgnoringScript("ko-hi- wo nomimasu", "こうひいをのみます")
    ).toBe(true);
    expect(
      isSameJapaneseAnswerIgnoringScript("こうひいをいれます", "珈琲を淹れます", "こーひーをいれます")
    ).toBe(true);
    expect(
      isSameJapaneseAnswerIgnoringScript("１５分待ちます", "15分まちます")
    ).toBe(true);
    expect(
      isSameJapaneseAnswerIgnoringScript("３０分待ちます", "30ぷんまちます")
    ).toBe(true);
    expect(
      isSameJapaneseAnswerIgnoringScript("食へ\u3099ます", "たべます")
    ).toBe(true);
  });

  it("preserves secondaryStage: 0 in sanitizeHydratedGardenActive even when secondarySpeciesId is omitted", () => {
    const fallback: GardenActiveState = {
      speciesId: "camellia",
      language: "JP",
      stage: 0,
      secondaryStage: 0,
    };
    const hydrated = sanitizeHydratedGardenActive(
      {
        speciesId: "camellia",
        language: "JP",
        stage: 3,
        effortInStage: 20,
        secondaryStage: 0,
      },
      fallback
    );
    expect(hydrated.stage).toBe(3);
    expect(hydrated.secondarySpeciesId).toBeUndefined();
    expect(hydrated.secondaryStage).toBe(0);

    const invalidSecondarySpecies = sanitizeHydratedGardenActive(
      {
        speciesId: "camellia",
        language: "JP",
        stage: 4,
        secondarySpeciesId: "unknown",
        secondaryStage: 0,
      },
      fallback
    );
    expect(invalidSecondarySpecies.secondarySpeciesId).toBeUndefined();
    expect(invalidSecondarySpecies.secondaryStage).toBe(0);
  });

  it("segments godan -す verbs, 聞こえてきた, adverbial -く + なる, non-garu が clauses, and split i-adjectives cleanly", () => {
    expect(words("静かに過ごした。")).toEqual(["静か", "過ごした"]);
    expect(words("静かに過ごして。")).toEqual(["静か", "過ごして"]);
    expect(words("静かに過ごしている。")).toEqual(["静か", "過ごしている"]);
    expect(words("静かに過ごさない。")).toEqual(["静か", "過ごさない"]);
    expect(words("静かに過ごさなかった。")).toEqual(["静か", "過ごさなかった"]);
    expect(words("手を動かして。")).toEqual(["手", "動かして"]);
    expect(words("手を動かさない。")).toEqual(["手", "動かさない"]);
    expect(words("彼を起こした。")).toEqual(["彼", "起こした"]);
    expect(words("彼を起こして。")).toEqual(["彼", "起こして"]);
    expect(words("声が聞こえてきた。")).toEqual(["声", "聞こえてきた"]);
    expect(words("声が聞こえてきました。")).toEqual(["声", "聞こえてきました"]);

    expect(words("小さくなった。")).toEqual(["小さく"]);
    expect(words("さくなった。", { leadingKanji: "小" })).toEqual([]);
    expect(words("冷たくなった。")).toEqual(["冷たく"]);
    expect(words("美味しくなった。")).toEqual(["美味しく"]);

    expect(words("再び雨が降った。")).toEqual(["再び", "雨", "降った"]);
    expect(words("余り人がいない。")).toEqual(["余り", "人", "ない"]);
    expect(words("休み日が少ない。")).toEqual(["休み", "日", "少ない"]);
    expect(words("清い水が流れる。")).toEqual(["清い", "水", "流れる"]);
    expect(words("食べ方が分からない。")).toContain("食べ方");
    expect(words("何かした。")).not.toContain("何かした");

    const lookup = buildReadingWordLookup({
      language: "JP",
      glossary: [{ word: "雨", reading: "あめ", meaning: "rain" }],
      allItems: [],
    });
    const rainDef = lookupJpKanjiDefinition("雨", "が降った", lookup, {
      plainSentence: "再び雨が降った",
      start: 2,
      end: 3,
      furigana: "あめ",
    });
    expect(rainDef?.word).toBe("雨");
    const target = extractJpLookupTarget("雨", "再び雨が降った", 2, 3, lookup);
    expect(target.word).toBe("雨");
  });

  it("keeps multi-kanji inline ruby verbs intact in JP chat segmentation", () => {
    const wordTexts = (s: string) =>
      segmentChatWords(s, "JP")
        .filter((seg) => seg.isWord)
        .map((seg) => seg.text);

    expect(wordTexts("見上[みあ]げました。")).toEqual(["見上[みあ]げました"]);
    expect(wordTexts("出掛[でか]けました。")).toEqual(["出掛[でか]けました"]);
    expect(wordTexts("気付[きづ]きました。")).toEqual(["気付[きづ]きました"]);
    expect(wordTexts("小[ちい]さくなりました。")).not.toContain("さく");
  });

  it("uses live FORMATION_DRILLS for Défi 1, accepts full-clause MNN drills, and accepts étions parties", () => {
    const defi18Drills = getLessonRecap("defi-1-8")!.grammarPoints[2].formation!.drills!;
    expect(defi18Drills).toHaveLength(FORMATION_DRILLS["defi-1-8:2"].length);
    expect(defi18Drills.some((d) => d.prompt.startsWith("choisir "))).toBe(true);
    expect(defi18Drills.some((d) => d.prompt.startsWith("parler "))).toBe(true);

    const defi14Drills = getLessonRecap("defi-1-4")!.grammarPoints[3].formation!.drills!;
    expect(defi14Drills.some((d) => d.prompt.includes("falloir"))).toBe(true);

    // MNN full-clause drills
    const rainDrill = FORMATION_DRILLS["mnn-43:0"][0];
    expect(checkFormationAnswerWithDetail("雨が降りそうです", rainDrill.accepted, "JP").passed).toBe(true);
    expect(checkFormationAnswerWithDetail("あめがふりそうです", rainDrill.accepted, "JP").passed).toBe(true);

    expect(
      checkFormationAnswerWithDetail("漢字が読めるようになりました", FORMATION_DRILLS["mnn-36:0"][0].accepted, "JP").passed
    ).toBe(true);
    expect(
      checkFormationAnswerWithDetail("毎日歩くようにしています", FORMATION_DRILLS["mnn-36:0"][2].accepted, "JP").passed
    ).toBe(true);
    expect(
      checkFormationAnswerWithDetail("お酒を飲まなくなりました", FORMATION_DRILLS["mnn-36:0"][9].accepted, "JP").passed
    ).toBe(true);

    expect(
      checkFormationAnswerWithDetail("先生が教えてくださいました", FORMATION_DRILLS["mnn-41:0"][3].accepted, "JP").passed
    ).toBe(true);
    expect(
      checkFormationAnswerWithDetail("部長に本をいただきました", FORMATION_DRILLS["mnn-41:0"][4].accepted, "JP").passed
    ).toBe(true);
    expect(
      checkFormationAnswerWithDetail("荷物を預かってくださいませんか", FORMATION_DRILLS["mnn-41:0"][8].accepted, "JP").passed
    ).toBe(true);

    expect(
      checkFormationAnswerWithDetail("友達が駅まで送ってくれました", FORMATION_DRILLS["mnn-24:0"][0].accepted, "JP").passed
    ).toBe(true);
    expect(
      checkFormationAnswerWithDetail("先輩が日本語をチェックしてくれました", FORMATION_DRILLS["mnn-24:0"][8].accepted, "JP").passed
    ).toBe(true);

    // Défi 3 U9 ungendered nous
    const nousPartir = FORMATION_DRILLS["defi-3-9:0"].find((d) =>
      d.prompt.includes("Si nous ___ plus tôt")
    )!;
    expect(checkFormationAnswerWithDetail("étions partis", nousPartir.accepted, "FR").passed).toBe(true);
    expect(checkFormationAnswerWithDetail("étions parties", nousPartir.accepted, "FR").passed).toBe(true);
  });
});
