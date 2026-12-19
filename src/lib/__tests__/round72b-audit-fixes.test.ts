import { describe, expect, it } from "vitest";
import { SEED_STUDY_ITEMS } from "@/data/curriculum-seed";
import { isSameJapaneseAnswerIgnoringScript } from "@/components/study/ProductionFeedbackCard";
import { checkClozeAnswer } from "@/lib/formation-drill";
import { KANJI_GEOMETRIES, layoutKanjiGuidedLabels } from "@/lib/kanjivg";
import {
  buildReadingWordLookup,
  expandJpKanjiVariantHeadwords,
  lookupJpKanjiDefinition,
  segmentJpPlainTappableWords,
  tokenizeTextWithGlossary,
} from "@/lib/reading-helpers";
import { createSavedWordSearchMatcher } from "@/lib/saved-words";

const words = (text: string, opts?: Parameters<typeof segmentJpPlainTappableWords>[1]) =>
  segmentJpPlainTappableWords(text, opts).map((w) => w.text);

describe("Round 72b audit fixes", () => {
  describe("Track 1: ProductionFeedbackCard JP matching & KanjiCanvas Compare labels", () => {
    it("matches JP answers containing Latin acronyms symmetrically across script differences", () => {
      expect(
        isSameJapaneseAnswerIgnoringScript(
          "ミラーさんはIMCのしゃいんです。",
          "ミラーさんはIMCの社員です。"
        )
      ).toBe(true);
      expect(
        isSameJapaneseAnswerIgnoringScript(
          "ミラーさんはイmcのしゃいんです。",
          "ミラーさんはIMCの社員です。"
        )
      ).toBe(true);
      expect(
        isSameJapaneseAnswerIgnoringScript("わたしはNHKをみます", "私はNHKを見ます")
      ).toBe(true);
      expect(
        isSameJapaneseAnswerIgnoringScript("わたしはAさんです", "私はAさんです")
      ).toBe(true);
    });

    it("preserves cross-boundary kanji context, 々 readings, and compound guards in toJapaneseReading", () => {
      expect(
        isSameJapaneseAnswerIgnoringScript("みちがすいています", "道[みち]が空いています")
      ).toBe(true);
      expect(
        isSameJapaneseAnswerIgnoringScript("道が空いています", "道[みち]が空いています")
      ).toBe(true);
      expect(
        isSameJapaneseAnswerIgnoringScript("でんしゃにのります", "電[でん]車に乗ります")
      ).toBe(true);
      expect(
        isSameJapaneseAnswerIgnoringScript("電車に乗ります", "電[でん]車に乗ります")
      ).toBe(true);
      expect(isSameJapaneseAnswerIgnoringScript("あつあつ", "熱[あつ]々")).toBe(true);
      expect(isSameJapaneseAnswerIgnoringScript("熱々", "熱[あつ]々")).toBe(true);
      expect(
        isSameJapaneseAnswerIgnoringScript("きにいっています", "気[き]に入っています")
      ).toBe(true);
      expect(isSameJapaneseAnswerIgnoringScript("せんくるま", "洗[せん]車")).toBe(false);
    });

    it("resolves initial-direction stroke arrows for sharp corner strokes via layoutKanjiGuidedLabels", () => {
      const kuchi = KANJI_GEOMETRIES["口"];
      expect(kuchi).toBeDefined();
      const stroke2 = kuchi!.strokes[1];
      expect(stroke2.guideLabel).toBe("2↘");
      expect(layoutKanjiGuidedLabels([stroke2], 240)[0]?.text).toBe("2→");
    });
  });

  describe("Track 2: 々 Cloze reading matching & fullwidth saved-words search", () => {
    it("matches 々 blanks, 々 user inputs, and standalone 々[ruby] in checkClozeAnswer", () => {
      expect(
        checkClozeAnswer({
          userInput: "どき",
          acceptedAnswers: ["々"],
          before: "時[とき]",
          after: "行きます。",
          language: "JP",
        }).passed
      ).toBe(true);
      expect(
        checkClozeAnswer({
          userInput: "あつ",
          acceptedAnswers: ["々"],
          before: "熱[あつ]",
          after: "の麺",
          language: "JP",
        }).passed
      ).toBe(true);
      expect(
        checkClozeAnswer({
          userInput: "々",
          acceptedAnswers: ["どき"],
          before: "時[とき]",
          after: "行きます。",
          language: "JP",
        }).passed
      ).toBe(true);
      expect(
        checkClozeAnswer({
          userInput: "どき",
          acceptedAnswers: ["々[どき]"],
          language: "JP",
        }).passed
      ).toBe(true);
    });

    it("matches fullwidth Latin+kana targets in createSavedWordSearchMatcher", () => {
      expect(
        createSavedWordSearchMatcher("tshatsu")({
          front: "Ｔシャツ",
          reading: "",
          meaning: "camiseta",
          subtitle: "Kindle",
        })
      ).toBe(true);
      expect(
        createSavedWordSearchMatcher("cdpureeyaa")({
          front: "ＣＤプレーヤー",
          reading: "",
          meaning: "reprodutor",
          subtitle: "Kindle",
        })
      ).toBe(true);
      expect(
        createSavedWordSearchMatcher("a-kurasu")({
          front: "Ａ－クラス",
          reading: "",
          meaning: "classe A",
          subtitle: "Kindle",
        })
      ).toBe(true);
    });
  });

  describe("Track 7: reading-helpers.ts JP segmentation, lookup & variant expansion", () => {
    it("enforces JP_NON_SURU_STEM_RE across してき, させる, し+ながら, しそう, and multi-kanji time nouns", () => {
      expect(words("何してきた。")).toEqual(["何", "してきた"]);
      expect(words("今してきた。")).toEqual(["今", "してきた"]);
      expect(words("何させる。")).toEqual(["何", "させる"]);
      expect(words("少しさせる。")).toEqual(["少し", "させる"]);
      expect(words("少しさせた。")).toEqual(["少し"]);
      expect(words("少しさせない。")).toEqual(["少し", "ない"]);
      expect(words("何しながら。")).toEqual(["何", "ながら"]);
      expect(words("今しそう。")).toEqual(["今", "しそう"]);
      expect(words("少ししそう。")).toEqual(["少し", "しそう"]);
      expect(words("3時間しました。")).toEqual(["時間"]);
      expect(words("今週したい。")).toEqual(["今週"]);
      expect(words("来年しました。")).toEqual(["来年"]);
      expect(words("回します。")).toEqual(["回します"]);
      expect(words("回せば。")).toEqual(["回せば"]);
    });

    it("merges fused e-row+ば and common 2-kana stem -ば conditionals", () => {
      expect(words("引けば。")).toEqual(["引けば"]);
      expect(words("焼けば。")).toEqual(["焼けば"]);
      expect(words("届けば。")).toEqual(["届けば"]);
      expect(words("溶けば。")).toEqual(["溶けば"]);
      expect(words("始まれば。")).toEqual(["始まれば"]);
      expect(words("まれば。", { leadingKanji: "始" })).toEqual([]);
      expect(words("止まれば。")).toEqual(["止まれば"]);
      expect(words("集まれば。")).toEqual(["集まれば"]);
      expect(words("決まれば。")).toEqual(["決まれば"]);
      expect(words("当たれば。")).toEqual(["当たれば"]);
      expect(words("捨てれば。")).toEqual(["捨てれば"]);
      expect(words("育てれば。")).toEqual(["育てれば"]);
      expect(words("落ちれば。")).toEqual(["落ちれば"]);
      expect(words("浴びれば。")).toEqual(["浴びれば"]);
    });

    it("merges missing -なければ conditionals and causative -よう/-なければ/-らせる forms", () => {
      expect(words("終わらなければ。")).toEqual(["終わらなければ"]);
      expect(words("変わらなければ。")).toEqual(["変わらなければ"]);
      expect(words("分からなければ。")).toEqual(["分からなければ"]);
      expect(words("見つからなければ。")).toEqual(["見つからなければ"]);
      expect(words("近づかなければ。")).toEqual(["近づかなければ"]);
      expect(words("気づかなければ。")).toEqual(["気づかなければ"]);
      expect(words("近づけなければ。")).toEqual(["近づけなければ"]);
      expect(words("上がらなければ。")).toEqual(["上がらなければ"]);
      expect(words("始まらなければ。")).toEqual(["始まらなければ"]);
      expect(words("始まらせる。")).toEqual(["始まらせる"]);
      expect(words("止まらせる。")).toEqual(["止まらせる"]);
      expect(words("動かさなければ。")).toEqual(["動かさなければ"]);
      expect(words("出かけなければ。")).toEqual(["出かけなければ"]);
      expect(words("楽しまなければ。")).toEqual(["楽しまなければ"]);
      expect(words("泳がせなければ。")).toEqual(["泳がせなければ"]);
      expect(words("泳がせよう。")).toEqual(["泳がせよう"]);
      expect(words("言わせなければ。")).toEqual(["言わせなければ"]);
      expect(words("言わせよう。")).toEqual(["言わせよう"]);
      expect(words("分からせなければ。")).toEqual(["分からせなければ"]);
      expect(words("分からせよう。")).toEqual(["分からせよう"]);
      expect(words("食べさせなければ。")).toEqual(["食べさせなければ"]);
      expect(words("食べさせよう。")).toEqual(["食べさせよう"]);
      expect(words("話させなければ。")).toEqual(["話させなければ"]);
      expect(words("話させよう。")).toEqual(["話させよう"]);
    });

    it("prevents いる/なん leaks on ichidan passive ら+れ, suru passive さ+れ, て+く+れ, and なんだろう", () => {
      expect(words("えられているんです」。", { leadingKanji: "伝" })).toEqual([]);
      expect(words("伝えられている。")).toEqual(["伝えられている"]);
      expect(words("伝えられない。")).toEqual(["伝えられない"]);
      expect(words("されているのは、", { leadingKanji: "設置" })).toEqual([]);
      expect(words("設置されている。")).toEqual(["設置されている"]);
      expect(words("指示されました。")).toEqual(["指示されました"]);
      expect(words("料理されて食べる。")).toEqual(["料理されて", "食べる"]);
      expect(words("ってくれているように", { leadingKanji: "見守" })).not.toContain("いる");
      expect(words("待ってくれている。")).toEqual(["待ってくれている"]);
      expect(words("なんだろう」と", { leadingKanji: "店" })).toEqual([]);
      expect(words("店なんだろう。")).toEqual(["店"]);
      expect(words("そうなんだろう。")).toEqual(["そう"]);
    });

    it("resolves causative-passive polite/neg tails, i-adj くなければ, and split kanji-variant headwords", () => {
      expect(expandJpKanjiVariantHeadwords("暖かい・温かい", "あたたかい")).toEqual([
        { word: "暖かい", reading: "あたたかい" },
        { word: "温かい", reading: "あたたかい" },
      ]);
      expect(expandJpKanjiVariantHeadwords("夫／主人", "おっと／しゅじん")).toEqual([
        { word: "夫", reading: "おっと" },
        { word: "主人", reading: "しゅじん" },
      ]);
      expect(expandJpKanjiVariantHeadwords("キャプテン・クック", "キャプテン・クック")).toEqual([]);
      expect(
        expandJpKanjiVariantHeadwords("涼しい・暖かい", "すずしい / あたたかい")
      ).toEqual([]);

      const lookup = buildReadingWordLookup({
        language: "JP",
        glossary: [],
        allItems: SEED_STUDY_ITEMS,
        uiLocale: "en",
      });

      expect(lookupJpKanjiDefinition("食", "べさせられます", lookup)?.word).toBe("食べる");
      expect(lookupJpKanjiDefinition("書", "かせられます", lookup)?.word).toBe("書く");
      expect(lookupJpKanjiDefinition("話", "させられます", lookup)?.word).toBe("話す");
      expect(lookupJpKanjiDefinition("食", "べさせられなくて", lookup)?.word).toBe("食べる");
      expect(lookupJpKanjiDefinition("食", "べさせられなければ", lookup)?.word).toBe("食べる");
      expect(lookupJpKanjiDefinition("書", "かせられなくて", lookup)?.word).toBe("書く");
      expect(lookupJpKanjiDefinition("書", "かせられなければ", lookup)?.word).toBe("書く");

      const t1 = tokenizeTextWithGlossary("たべさせられます", "JP", lookup);
      expect(t1.length).toBe(1);
      expect(t1[0].entry?.word).toBe("食べる");

      for (const word of ["あたたかくなければ", "おおきくなければ", "たかくなければ"]) {
        const toks = tokenizeTextWithGlossary(word, "JP", lookup);
        expect(toks.length).toBe(1);
        expect(toks[0].entry).toBeDefined();
      }

      expect(lookupJpKanjiDefinition("量", "った", lookup)?.word).toBe("量る");
      expect(
        lookupJpKanjiDefinition("量", "", lookup, {
          plainSentence: "量",
          start: 0,
          end: 1,
          furigana: "りょう",
        })?.word
      ).toBe("量");
      expect(lookupJpKanjiDefinition("暖", "かい", lookup)?.word).toBe("暖かい");
      expect(lookupJpKanjiDefinition("温", "かい", lookup)?.word).toBe("温かい");
      expect(lookupJpKanjiDefinition("治", "る", lookup)?.word).toBe("治る");
      expect(lookupJpKanjiDefinition("直", "った", lookup)?.word).toBe("直る");
      expect(lookupJpKanjiDefinition("測", "った", lookup)?.word).toBe("測る");
      expect(lookupJpKanjiDefinition("降", "ろした", lookup)?.word).toBe("降ろす");
    });
  });
});
