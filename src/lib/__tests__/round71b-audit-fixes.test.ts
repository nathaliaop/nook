import { describe, expect, it } from "vitest";
import { SEED_STUDY_ITEMS } from "@/data/curriculum-seed";
import { segmentChatWords } from "@/lib/chat-word-segments";
import { checkClozeAnswer } from "@/lib/formation-drill";
import { annotateJapaneseParts, annotateJapaneseText } from "@/lib/furigana";
import { resolveClozeAccentTypedWord } from "@/lib/minor-slips";
import {
  buildReadingWordLookup,
  lookupJpKanjiDefinition,
  segmentJpPlainTappableWords,
  tokenizeTextWithGlossary,
} from "@/lib/reading-helpers";
import { createSavedWordSearchMatcher } from "@/lib/saved-words";

const words = (text: string, opts?: Parameters<typeof segmentJpPlainTappableWords>[1]) =>
  segmentJpPlainTappableWords(text, opts).map((w) => w.text);

const chatWords = (text: string) =>
  segmentChatWords(text, "JP")
    .filter((w) => w.isWord)
    .map((w) => w.text);

describe("Round 71b audit fixes", () => {
  describe("Track 2: furigana.ts 々, katakana explicit ruby, and part boundaries", () => {
    it("preserves furigana on uncovered 々 slices, katakana explicit ruby, and 々 studied inheritance", () => {
      expect(annotateJapaneseText("熱[あつ]々", new Set(), true)).toEqual([
        { text: "熱", furigana: "あつ" },
        { text: "々", furigana: "あつ" },
      ]);
      expect(
        checkClozeAnswer({
          userInput: "あつあつ",
          acceptedAnswers: ["熱[あつ]々"],
          language: "JP",
        }).passed
      ).toBe(true);
      expect(annotateJapaneseText("時[とき]々", new Set(), true)).toEqual([
        { text: "時", furigana: "とき" },
        { text: "々", furigana: "どき" },
      ]);
      const senSenshu = annotateJapaneseText("先[せん]々週", new Set(["週"]), false);
      expect(senSenshu.find((s) => s.text.includes("々"))?.furigana).toBeTruthy();
      const senSenshuStudied = annotateJapaneseText("先[せん]々週", new Set(["先", "週"]), false);
      expect(senSenshuStudied.every((s) => !s.furigana)).toBe(true);
      expect(annotateJapaneseText("電[デン]車", new Set(), true)).toEqual([
        { text: "電", furigana: "デン" },
        { text: "車", furigana: "しゃ" },
      ]);
    });

    it("prevents inline ruby brackets from absorbing adjacent bare kanji across JP Cloze parts", () => {
      expect(
        annotateJapaneseParts(["日本", "語[ご]", "を勉強します。"], new Set(), true)
          .map((s) => s.furigana || s.text)
          .join("")
      ).toContain("にほんご");
      expect(
        checkClozeAnswer({
          userInput: "にほんごをべんきょうします",
          acceptedAnswers: ["語[ご]"],
          before: "日本",
          after: "を勉強します。",
          language: "JP",
        }).passed
      ).toBe(true);
      expect(
        checkClozeAnswer({
          userInput: "ごをべんきょうします",
          acceptedAnswers: ["語[ご]"],
          before: "日本",
          after: "を勉強します。",
          language: "JP",
        }).passed
      ).toBe(false);
      expect(
        checkClozeAnswer({
          userInput: "きのうにほんごをべんきょうしました",
          acceptedAnswers: ["日本"],
          before: "昨日、",
          after: "語[ご]を勉強しました。",
          language: "JP",
        }).passed
      ).toBe(true);
      expect(
        checkClozeAnswer({
          userInput: "しゃ",
          acceptedAnswers: ["車"],
          before: "電[でん]",
          after: "駅[えき]へ行きます。",
          language: "JP",
        }).passed
      ).toBe(true);
    });
  });

  describe("Track 2: French hyphenated Cloze & accent isolation, saved-words fullwidth search", () => {
    it("matches leading-hyphen FR Cloze and tolerates static-frame accents for hyphen-bounded blanks", () => {
      expect(
        checkClozeAnswer({
          userInput: "Écoutez-moi bien.",
          acceptedAnswers: ["-moi"],
          before: "Écoutez",
          after: "bien.",
          language: "FR",
        }).passed
      ).toBe(true);
      expect(
        checkClozeAnswer({
          userInput: "Ou était-il ?",
          acceptedAnswers: ["était-"],
          before: "Où",
          after: "il ?",
          language: "FR",
        })
      ).toEqual({ passed: true });
      expect(
        checkClozeAnswer({
          userInput: "Peut-être qu'il vient.",
          acceptedAnswers: ["-être"],
          before: "Peut",
          after: "qu'il vient.",
          language: "FR",
        })
      ).toEqual({ passed: true });
    });

    it("isolates hyphen-bounded French accentHint values in resolveClozeAccentTypedWord", () => {
      expect(resolveClozeAccentTypedWord("Ou etait-il ?", "était-")).toBe("etait-");
      expect(resolveClozeAccentTypedWord("Peut-etre qu'il vient.", "-être")).toBe("-etre");
    });

    it("matches fullwidth IME ASCII letters, digits, hyphens, and apostrophes in createSavedWordSearchMatcher", () => {
      expect(
        createSavedWordSearchMatcher("ｋｏ－ｈｉ－")({
          front: "コーヒー",
          reading: "",
          meaning: "coffee",
          subtitle: "Stories",
        })
      ).toBe(true);
      expect(
        createSavedWordSearchMatcher("ｈｏｎ＇ｙａ")({
          front: "本屋",
          reading: "ほんや",
          meaning: "bookstore",
          subtitle: "Stories",
        })
      ).toBe(true);
      expect(
        createSavedWordSearchMatcher("ｉＰＳ")({
          front: "iPS細胞",
          reading: "アイピーエスさいぼう",
          meaning: "iPS cell",
          subtitle: "Notes",
        })
      ).toBe(true);
      expect(
        createSavedWordSearchMatcher("１日")({
          front: "1日",
          reading: "ついたち",
          meaning: "1st day",
          subtitle: "Notes",
        })
      ).toBe(true);
    });
  });

  describe("Track 7: reading-helpers.ts JP segmentation & causative lookup", () => {
    it("blocks JP_NON_SURU_STEM_RE merges for 少ししま/して and single-kanji non-suru stems while preserving 回す", () => {
      expect(words("少ししました。")).toEqual(["少し"]);
      expect(words("少ししません。")).toEqual(["少し"]);
      expect(words("少ししましょう。")).toEqual(["少し"]);
      expect(words("少しして。")).toEqual(["少し"]);
      expect(words("何しますか。")).toEqual(["何"]);
      expect(words("何していますか。")).toEqual(["何"]);
      expect(words("何して遊ぶ？")).toEqual(["何", "遊ぶ"]);
      expect(words("何すればいい？")).toEqual(["何", "いい"]);
      expect(words("500円します。")).toEqual(["円"]);
      expect(words("30分します。")).toEqual(["分"]);
      expect(words("30分している。")).toEqual(["分", "いる"]);
      expect(words("30分すれば。")).toEqual(["分"]);
      expect(words("回します。")).toEqual(["回します"]);
      expect(words("回せば。")).toEqual(["回せば"]);
    });

    it("merges godan -gu/-u causative-passive forms without leaking がせ/わせ fragments", () => {
      expect(words("泳がせられた。")).toEqual(["泳がせられた"]);
      expect(words("泳がせられない。")).toEqual(["泳がせられない"]);
      expect(words("言わせられた。")).toEqual(["言わせられた"]);
      expect(words("買わせられた。")).toEqual(["買わせられた"]);
      expect(chatWords("泳[およ]がせられた。")).not.toContain("がせ");
    });

    it("merges 見つかって/見つかれば and 気づけば/近づけば/近づけた/近づけて", () => {
      expect(words("見つかってよかった。")).toEqual(["見つかって"]);
      expect(words("見つかっていない。")).toEqual(["見つかっていない"]);
      expect(words("つかってよかった。", { leadingKanji: "見" })).toEqual([]);
      expect(words("見つかればいい。")).toEqual(["見つかれば", "いい"]);
      expect(words("気づけば。")).toEqual(["気づけば"]);
      expect(words("近づけば。")).toEqual(["近づけば"]);
      expect(words("近づけた。")).toEqual(["近づけた"]);
      expect(words("近づけている。")).toEqual(["近づけている"]);
    });

    it("merges multi-kana i-adjective -ければ, 柔かくて, and negative -なければ conditionals", () => {
      expect(words("温かければ。")).toEqual(["温かければ"]);
      expect(words("柔かければ。")).toEqual(["柔かければ"]);
      expect(words("柔かくて。")).toEqual(["柔かくて"]);
      expect(words("冷たければ。")).toEqual(["冷たければ"]);
      expect(words("大きければ。")).toEqual(["大きければ"]);
      expect(words("小さければ。")).toEqual(["小さければ"]);
      expect(words("少なければ。")).toEqual(["少なければ"]);
      expect(words("行かなければ。")).toEqual(["行かなければ"]);
      expect(words("書かなければ。")).toEqual(["書かなければ"]);
      expect(words("買わなければ。")).toEqual(["買わなければ"]);
      expect(words("食べなければ。")).toEqual(["食べなければ"]);
      expect(words("見なければ。")).toEqual(["見なければ"]);
      expect(words("話さなければ。")).toEqual(["話さなければ"]);
      expect(words("泳がなければ。")).toEqual(["泳がなければ"]);
      expect(words("高くなければ。")).toEqual(["高くなければ"]);
      expect(words("大きくなければ。")).toEqual(["大きくなければ"]);
      expect(words("少しなければ。")).toEqual(["少し"]);
    });

    it("merges multi-kana godan -る causatives and 2-kana stem -ば conditionals", () => {
      expect(words("分からせる。")).toEqual(["分からせる"]);
      expect(words("分からせた。")).toEqual(["分からせた"]);
      expect(words("分からせられた。")).toEqual(["分からせられた"]);
      expect(words("変わらせる。")).toEqual(["変わらせる"]);
      expect(words("終わらせた。")).toEqual(["終わらせた"]);
      expect(words("終われば。")).toEqual(["終われば"]);
      expect(words("変われば。")).toEqual(["変われば"]);
      expect(words("落とせば。")).toEqual(["落とせば"]);
      expect(words("楽しめば。")).toEqual(["楽しめば"]);
      expect(words("見つければ。")).toEqual(["見つければ"]);
      expect(words("起こせば。")).toEqual(["起こせば"]);
      expect(words("増やせば。")).toEqual(["増やせば"]);
    });

    it("resolves extended causative and causative-passive verb tails locally", () => {
      const lookup = buildReadingWordLookup({
        language: "JP",
        glossary: [],
        allItems: SEED_STUDY_ITEMS,
        uiLocale: "en",
      });
      for (const tail of ["させれば", "させよう", "させなければ", "させられなかった", "させられて"]) {
        const hit = lookupJpKanjiDefinition("話", tail, lookup);
        expect(hit?.word).toBe("話す");
      }
      for (const tail of [
        "べさせれば",
        "べさせよう",
        "べさせなければ",
        "べさせなくて",
        "べさせられなかった",
        "べさせられて",
        "べさせられませんでした",
      ]) {
        const hit = lookupJpKanjiDefinition("食", tail, lookup);
        expect(hit?.word).toBe("食べる");
      }
      const tokens = tokenizeTextWithGlossary("たべさせたい", "JP", lookup);
      expect(tokens.length).toBe(1);
      expect(tokens[0].text).toBe("たべさせたい");
      expect(tokens[0].entry?.word).toBe("食べる");
    });
  });
});
