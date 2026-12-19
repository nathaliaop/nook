import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { SEED_STUDY_ITEMS } from "@/data/curriculum-seed";
import {
  buildReadingWordLookup,
  expandJpKanjiVariantHeadwords,
  lookupJpKanjiDefinition,
  segmentJpPlainTappableWords,
  tokenizeTextWithGlossary,
} from "@/lib/reading-helpers";

const words = (
  text: string,
  options?: { leadingKanji?: string; precededByTeDe?: boolean }
) => segmentJpPlainTappableWords(text, options).map((s) => s.text);

describe("Round 73b Track 7 audit fixes", () => {
  describe("Bug 1: expandJpKanjiVariantHeadwords ([お]/[ご], comma variants) and deferredKanjiReadingStems self-collision", () => {
    it("expands [お]/[ご] optional polite prefixes and Japanese comma-separated kanji variants while skipping non-kanji phrases", () => {
      expect(expandJpKanjiVariantHeadwords("[お]仕事", "[お]しごと")).toEqual([
        { word: "お仕事", reading: "おしごと" },
        { word: "仕事", reading: "しごと" },
      ]);
      expect(expandJpKanjiVariantHeadwords("[お]土産", "[お]みやげ")).toEqual([
        { word: "お土産", reading: "おみやげ" },
        { word: "土産", reading: "みやげ" },
      ]);
      expect(expandJpKanjiVariantHeadwords("[お]酒", "[お]さけ")).toEqual([
        { word: "お酒", reading: "おさけ" },
        { word: "酒", reading: "さけ" },
      ]);
      expect(expandJpKanjiVariantHeadwords("[お]花見", "[お]はなみ")).toEqual([
        { word: "お花見", reading: "おはなみ" },
        { word: "花見", reading: "はなみ" },
      ]);
      expect(expandJpKanjiVariantHeadwords("[お]国", "[お]くに")).toEqual([
        { word: "お国", reading: "おくに" },
        { word: "国", reading: "くに" },
      ]);
      expect(expandJpKanjiVariantHeadwords("暑い、熱い", "あつい")).toEqual([
        { word: "暑い", reading: "あつい" },
        { word: "熱い", reading: "あつい" },
      ]);
      expect(expandJpKanjiVariantHeadwords("早く、速く", "はやく")).toEqual([
        { word: "早く", reading: "はやく" },
        { word: "速く", reading: "はやく" },
      ]);

      // Leave non-kanji comma phrases and counters untouched
      expect(expandJpKanjiVariantHeadwords("じゃ、また", "じゃ、また")).toEqual([]);
      expect(expandJpKanjiVariantHeadwords("2、3日", "に、さんにち")).toEqual([]);
      expect(expandJpKanjiVariantHeadwords("あ、いけない。", "あ、いけない。")).toEqual([]);
    });

    it("resolves [お]仕事, 暑い/熱い, 早く/速く, 降ろした, and kana おろした/おろして/おろします without self-collision", () => {
      const lookup = buildReadingWordLookup({
        language: "JP",
        glossary: [],
        allItems: SEED_STUDY_ITEMS,
        uiLocale: "en",
      });

      expect(lookup.exactMap.get("仕事")?.reading).toBe("しごと");
      expect(lookup.exactMap.get("お仕事")?.reading).toBe("おしごと");
      expect(lookup.exactMap.get("土産")?.reading).toBe("みやげ");
      expect(lookup.exactMap.get("お土産")?.reading).toBe("おみやげ");
      expect(lookup.exactMap.get("酒")?.reading).toBe("さけ");
      expect(lookup.exactMap.get("お酒")?.reading).toBe("おさけ");
      expect(lookup.exactMap.get("花見")?.reading).toBe("はなみ");
      expect(lookup.exactMap.get("お花見")?.reading).toBe("おはなみ");
      expect(lookup.exactMap.get("国")?.reading).toBe("くに");
      expect(lookup.exactMap.get("お国")?.reading).toBe("おくに");

      expect(lookup.exactMap.get("暑い")?.reading).toBe("あつい");
      expect(lookup.exactMap.get("熱い")?.reading).toBe("あつい");
      expect(lookupJpKanjiDefinition("暑", "かった", lookup)?.word).toBe("暑い");
      expect(lookupJpKanjiDefinition("熱", "くて", lookup)?.word).toBe("熱い");
      expect(lookup.exactMap.get("早く")?.reading).toBe("はやく");
      expect(lookup.exactMap.get("速く")?.reading).toBe("はやく");

      // Both kanji forms of 降ろす・下ろす resolve cleanly
      expect(lookupJpKanjiDefinition("降", "ろした", lookup)?.word).toBe("降ろす");
      expect(lookupJpKanjiDefinition("下", "ろした", lookup)?.word).toBe("下ろす");

      // Kana inflections of おろす must NOT be dropped due to 降ろす・下ろす colliding with standalone 下ろす
      for (const form of ["おろした", "おろして", "おろします"]) {
        const toks = tokenizeTextWithGlossary(form, "JP", lookup);
        expect(toks.length).toBe(1);
        expect(toks[0].entry?.word).toBe("下ろす");
      }
    });
  });

  describe("Bug 2: てくれる / ている / っている / んでいる / しなければ segmentation", () => {
    it("merges くれる onto kanji te-form verbs and suppresses standalone auxiliary fragments while keeping existential いる and standalone くれる", () => {
      expect(words("見てくれる。")).toEqual(["見てくれる"]);
      expect(words("読んでくれる。")).toEqual(["読んでくれる"]);
      expect(words("待ってくれる。")).toEqual(["待ってくれる"]);
      expect(words("作ってくれる。")).toEqual(["作ってくれる"]);
      expect(words("待っていてくれる。")).toEqual(["待っていてくれる"]);

      // Standalone kana progressive / kureru / shinakereba auxiliaries are suppressed
      expect(words("ている。")).toEqual([]);
      expect(words("っていた。")).toEqual([]);
      expect(words("っている。")).toEqual([]);
      expect(words("っています。")).toEqual([]);
      expect(words("っていません。")).toEqual([]);
      expect(words("っていない。")).toEqual([]);
      expect(words("っていなかった。")).toEqual([]);
      expect(words("んでいる。")).toEqual([]);
      expect(words("んでいた。")).toEqual([]);
      expect(words("んでいない。")).toEqual([]);
      expect(words("んでいなかった。")).toEqual([]);
      expect(words("ていなかった。")).toEqual([]);
      expect(words("てくれる。")).toEqual([]);
      expect(words("でくれる。")).toEqual([]);
      expect(words("ってくれる。")).toEqual([]);
      expect(words("んでくれる。")).toEqual([]);
      expect(words("しなければ。")).toEqual([]);

      // Existential いる and noun + で + くれる remain tappable
      expect(words("人がいる。")).toEqual(["人", "いる"]);
      expect(words("部屋にいる。")).toEqual(["部屋", "いる"]);
      expect(words("無料でくれる。")).toEqual(["無料", "くれる"]);
    });
  });

  describe("Bug 3: Passive なく/なければ, godan-su さなければ, and ichidan i/e-row なければ segmentation", () => {
    it("merges godan passive なければ/なくて, godan-su さなければ, and ichidan びなければ while keeping non-suru stems separate", () => {
      expect(words("言われなければ。")).toEqual(["言われなければ"]);
      expect(words("読まれなくて。")).toEqual(["読まれなくて"]);
      expect(words("待たれなければ。")).toEqual(["待たれなければ"]);

      expect(words("起こさなければ。")).toEqual(["起こさなければ"]);
      expect(words("落とさなければ。")).toEqual(["落とさなければ"]);
      expect(words("増やさなければ。")).toEqual(["増やさなければ"]);
      expect(words("伸ばさなければ。")).toEqual(["伸ばさなければ"]);
      expect(words("冷やさなければ。")).toEqual(["冷やさなければ"]);

      expect(words("浴びなければ。")).toEqual(["浴びなければ"]);
      expect(words("滅びなければ。")).toEqual(["滅びなければ"]);
      expect(words("錆びなければ。")).toEqual(["錆びなければ"]);

      expect(words("今なければ。")).toEqual(["今"]);
      expect(words("家になければ。")).toEqual(["家"]);
    });
  });

  describe("Bug 4: Passive/potential negative & conditional tails in JP_VERB_TAIL_RE", () => {
    it("resolves kana and kanji passive/potential negative, progressive, and conditional forms", () => {
      const lookup = buildReadingWordLookup({
        language: "JP",
        glossary: [],
        allItems: SEED_STUDY_ITEMS,
        uiLocale: "en",
      });

      const curriculumCases: Array<[string, string]> = [
        ["たべられなければ", "食べる"],
        ["たべられなくて", "食べる"],
        ["たべられていない", "食べる"],
        ["たべられていなかった", "食べる"],
        ["たべられていませんでした", "食べる"],
        ["つくられなければ", "作る"],
        ["つくられれば", "作る"],
        ["たのまれなくて", "頼む"],
        ["たのまれていない", "頼む"],
      ];

      for (const [surface, expectedWord] of curriculumCases) {
        const toks = tokenizeTextWithGlossary(surface, "JP", lookup);
        expect(toks.length).toBe(1);
        expect(toks[0].entry?.word).toBe(expectedWord);
      }

      // Short 2-char kana verbs resolve via glossary lookup (allowShortGlossary)
      const glossLookup = buildReadingWordLookup({
        language: "JP",
        glossary: [
          { word: "書く", reading: "かく", meaning: "to write" },
          { word: "読む", reading: "よむ", meaning: "to read" },
        ],
        allItems: [],
        uiLocale: "en",
      });
      for (const [surface, expectedWord] of [
        ["かかれなければ", "書く"],
        ["かかれれば", "書く"],
        ["よまれなくて", "読む"],
        ["よまれていない", "読む"],
      ] as const) {
        const toks = tokenizeTextWithGlossary(surface, "JP", glossLookup);
        expect(toks.length).toBe(1);
        expect(toks[0].entry?.word).toBe(expectedWord);
      }

      expect(lookupJpKanjiDefinition("食", "べられなければ", lookup)?.word).toBe("食べる");
      expect(lookupJpKanjiDefinition("食", "べられなくて", lookup)?.word).toBe("食べる");
      expect(lookupJpKanjiDefinition("食", "べられていない", lookup)?.word).toBe("食べる");
      expect(lookupJpKanjiDefinition("書", "かれなければ", lookup)?.word).toBe("書く");
      expect(lookupJpKanjiDefinition("読", "まれなくて", lookup)?.word).toBe("読む");
    });
  });

  describe("Bug 5: JP_NON_SURU_STEM_RE guard on direct inflection and kanji/kana inflection merges", () => {
    it("prevents 少し, 何, 今, and 誰 from absorbing trailing た/ない/なかった/すぎる/って tokens", () => {
      expect(words("少したってから。")).not.toContain("少したって");
      expect(words("少したってから。")).toContain("少し");
      expect(words("少しない。")).not.toContain("少しない");
      expect(words("少しない。")).toContain("少し");
      expect(words("少しなかった。")).not.toContain("少しなかった");
      expect(words("少しなかった。")).toContain("少し");
      expect(words("少しすぎる。")).not.toContain("少しすぎる");
      expect(words("少しすぎる。")).toContain("少し");
      expect(words("何って言った？")).toEqual(["何", "言った"]);
      expect(words("今ってどう？")).toEqual(["今", "どう"]);
      expect(words("誰って言った？")).toEqual(["誰", "言った"]);
    });
  });

  describe("Bug 6: ChatPracticePanel JP parenthetical headword normalization", () => {
    it("strips parenthetical annotations from JP vocab words and readings in ChatPracticePanel localVocabMap", () => {
      const src = fs.readFileSync(
        path.resolve(process.cwd(), "src/components/essays/ChatPracticePanel.tsx"),
        "utf8"
      );
      const localMapIdx = src.indexOf("const localVocabMap = useMemo");
      const handleTapIdx = src.indexOf("const handleTapWord = async");
      expect(localMapIdx).toBeGreaterThan(-1);
      expect(handleTapIdx).toBeGreaterThan(localMapIdx);
      const block = src.slice(localMapIdx, handleTapIdx);

      // Verify both normWord and normReading strip parenthetical annotations
      const stripMatches = block.match(/\.replace\(\/\[（\(]\[\^）\)]\*\[）\)]\/g,\s*""\)/g) ?? [];
      expect(stripMatches.length).toBeGreaterThanOrEqual(4);

      // Confirm real curriculum entries normalize cleanly with this regex
      const normalize = (s: string) =>
        s
          .replace(/[～〜・]/g, "")
          .replace(/[（(][^）)]*[）)]/g, "")
          .trim();
      expect(normalize("トイレ（お手洗い）")).toBe("トイレ");
      expect(normalize("何歳（おいくつ）")).toBe("何歳");
      expect(normalize("だれ（どなた）")).toBe("だれ");
      expect(normalize("あの人（あの方）")).toBe("あの人");
      expect(normalize("トイレ（おてあらい）")).toBe("トイレ");
    });
  });
});
