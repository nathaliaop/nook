import { describe, expect, it } from "vitest";
import {
  buildReadingWordLookup,
  extractJpLookupTarget,
  jpReadingMatchesFurigana,
  lookupJpKanjiDefinition,
  segmentJpPlainTappableWords,
  tokenizeTextWithGlossary,
} from "@/lib/reading-helpers";
import { resolveVocabSpeechText } from "@/lib/audio/tts";
import type { StudyItem } from "@/types/nook";

function makeJpVocabItem(id: string, word: string, reading: string, meaning: string): StudyItem {
  return {
    id,
    unitId: "mnn-1",
    language: "JP",
    exerciseType: "vocab",
    isQuickEligible: true,
    payload: {
      word,
      reading,
      meaning,
      contextSentence: "",
      exampleSentence: "",
      exampleEnglish: "",
    },
  };
}

describe("Round 14 Batch B: Japanese reader segmentation, compounds, suru-verbs, and popover speech", () => {
  describe("segmentJpPlainTappableWords", () => {
    it("does not merge noun + particle が or noun + い/ない into a single word", () => {
      const money = segmentJpPlainTappableWords("お金がない").map((s) => s.text);
      expect(money).toContain("お金");
      expect(money).not.toContain("お金がない");

      const time = segmentJpPlainTappableWords("時間がない").map((s) => s.text);
      expect(time).toContain("時間");
      expect(time).not.toContain("時間がない");

      const yesterday = segmentJpPlainTappableWords("昨日いた").map((s) => s.text);
      expect(yesterday).toContain("昨日");
      expect(yesterday).not.toContain("昨日いた");

      const today = segmentJpPlainTappableWords("今日います").map((s) => s.text);
      expect(today).toContain("今日");
      expect(today).not.toContain("今日います");

      const tomorrow = segmentJpPlainTappableWords("明日ない").map((s) => s.text);
      expect(tomorrow).toContain("明日");
      expect(tomorrow).not.toContain("明日ない");
    });

    it("still merges real godan -garu/-gu, progressive, and split ICU verb/adjective inflections", () => {
      expect(segmentJpPlainTappableWords("立ち上がって歩いた").map((s) => s.text)).toEqual([
        "立ち上がって",
        "歩いた",
      ]);
      expect(segmentJpPlainTappableWords("泳がないで").map((s) => s.text)).toEqual(["泳がない"]);
      expect(segmentJpPlainTappableWords("本を読んでいます").map((s) => s.text)).toEqual([
        "本",
        "読んでいます",
      ]);
      expect(segmentJpPlainTappableWords("手紙を書いていました").map((s) => s.text)).toEqual([
        "手紙",
        "書いていました",
      ]);
      expect(segmentJpPlainTappableWords("食べませんでした").map((s) => s.text)).toEqual([
        "食べませんでした",
      ]);
      expect(segmentJpPlainTappableWords("食べなかった").map((s) => s.text)).toEqual([
        "食べなかった",
      ]);
      expect(segmentJpPlainTappableWords("読んでしまいました").map((s) => s.text)).toEqual([
        "読んでしまいました",
      ]);
    });

    it("filters detached auxiliary boilerplate while preserving standalone words いま, しま, なか, せん", () => {
      expect(segmentJpPlainTappableWords("ていました")).toEqual([]);
      expect(segmentJpPlainTappableWords("ていません")).toEqual([]);
      expect(segmentJpPlainTappableWords("しまいました")).toEqual([]);
      expect(segmentJpPlainTappableWords("なかった")).toEqual([]);
      expect(segmentJpPlainTappableWords("ませんでした")).toEqual([]);
      expect(segmentJpPlainTappableWords("てくれた")).toEqual([]);

      expect(segmentJpPlainTappableWords("いま")).toEqual([{ start: 0, end: 2, text: "いま" }]);
      expect(segmentJpPlainTappableWords("しま")).toEqual([{ start: 0, end: 2, text: "しま" }]);
      expect(segmentJpPlainTappableWords("なか")).toEqual([{ start: 0, end: 2, text: "なか" }]);
      expect(segmentJpPlainTappableWords("せん")).toEqual([{ start: 0, end: 2, text: "せん" }]);
    });

    it("uses leadingKanji context to drop verb/adjective okurigana while preserving separate words after nouns", () => {
      expect(segmentJpPlainTappableWords("ていました。", { leadingKanji: "見" })).toEqual([]);
      expect(segmentJpPlainTappableWords("がって、", { leadingKanji: "上" })).toEqual([]);
      expect(segmentJpPlainTappableWords("かっていく", { leadingKanji: "向" }).map((s) => s.text)).toEqual(["いく"]);
      expect(segmentJpPlainTappableWords("ましていると、", { leadingKanji: "澄" }).map((s) => s.text)).toEqual([]);
      expect(segmentJpPlainTappableWords("んでいますね。", { leadingKanji: "呼" })).toEqual([]);

      expect(segmentJpPlainTappableWords("あと", { leadingKanji: "三日" })).toEqual([
        { start: 0, end: 2, text: "あと" },
      ]);
      expect(
        segmentJpPlainTappableWords("からあたたかい", { leadingKanji: "奥" }).map((s) => s.text)
      ).toContain("あたたかい");
    });

    it("merges ありません/ありませんでした, しまって, 話しますね, and でしょう/のですね cleanly", () => {
      expect(segmentJpPlainTappableWords("つしかありません。").map((s) => s.text)).toEqual([
        "しか",
        "ありません",
      ]);
      expect(segmentJpPlainTappableWords("さはありませんでした。").map((s) => s.text)).toEqual([
        "ありませんでした",
      ]);
      expect(segmentJpPlainTappableWords("時間がありませんでした。").map((s) => s.text)).toEqual([
        "時間",
        "ありませんでした",
      ]);
      expect(segmentJpPlainTappableWords("をとってしまってね。").map((s) => s.text)).not.toContain(
        "しま"
      );
      expect(segmentJpPlainTappableWords("話しますね。").map((s) => s.text)).toEqual(["話しますね"]);
      expect(segmentJpPlainTappableWords("映ったのでしょう。").map((s) => s.text)).not.toContain(
        "しょう"
      );
      expect(segmentJpPlainTappableWords("のですね。").map((s) => s.text)).not.toContain("すね");
    });

    it("handles 〜てしまい/〜てしまわない, なので/なんで/んで+すね/しょう, ますよ/あります, and たんです/たんだ", () => {
      expect(segmentJpPlainTappableWords("忘れてしまい、大変だった。").map((s) => s.text)).toContain(
        "忘れてしまい"
      );
      expect(segmentJpPlainTappableWords("食べてしまわない。").map((s) => s.text)).toEqual([
        "食べてしまわない",
      ]);
      expect(segmentJpPlainTappableWords("食べてしまわなかった。").map((s) => s.text)).toEqual([
        "食べてしまわなかった",
      ]);
      expect(segmentJpPlainTappableWords("そうなのですね。").map((s) => s.text)).toEqual(["そう"]);
      expect(segmentJpPlainTappableWords("そうなのでしょう。").map((s) => s.text)).toEqual(["そう"]);
      expect(segmentJpPlainTappableWords("そうなんですね。").map((s) => s.text)).toEqual(["そう"]);
      expect(segmentJpPlainTappableWords("見ているんですね。").map((s) => s.text)).toEqual([
        "見ている",
      ]);
      expect(segmentJpPlainTappableWords("食べていますよ。").map((s) => s.text)).toEqual([
        "食べていますよ",
      ]);
      expect(segmentJpPlainTappableWords("行ってしまいますよ。").map((s) => s.text)).toEqual([
        "行ってしまいますよ",
      ]);
      expect(segmentJpPlainTappableWords("あります。").map((s) => s.text)).toEqual(["あります"]);
      expect(segmentJpPlainTappableWords("ありますよ。").map((s) => s.text)).toEqual(["ありますよ"]);
      expect(segmentJpPlainTappableWords("見つけたんです。").map((s) => s.text)).not.toContain("たん");
      expect(segmentJpPlainTappableWords("ためだったんだ。").map((s) => s.text)).not.toContain("たん");
      expect(segmentJpPlainTappableWords("それがあったんだよ。").map((s) => s.text)).not.toContain(
        "たん"
      );
    });

    it("merges <okurigana>っ and single-kanji godan sokuon verbs without leaking わっ/まっ", () => {
      expect(segmentJpPlainTappableWords("わった。", { leadingKanji: "終" })).toEqual([]);
      expect(segmentJpPlainTappableWords("まっていた。", { leadingKanji: "止" })).toEqual([]);
      expect(segmentJpPlainTappableWords("終わった。").map((s) => s.text)).toEqual(["終わった"]);
      expect(segmentJpPlainTappableWords("止まっていた。").map((s) => s.text)).toEqual([
        "止まっていた",
      ]);
      expect(segmentJpPlainTappableWords("終わっている。").map((s) => s.text)).toEqual([
        "終わっている",
      ]);
      expect(segmentJpPlainTappableWords("買った。").map((s) => s.text)).toEqual(["買った"]);
      expect(segmentJpPlainTappableWords("行った。").map((s) => s.text)).toEqual(["行った"]);
      expect(segmentJpPlainTappableWords("帰った。").map((s) => s.text)).toEqual(["帰った"]);
      expect(segmentJpPlainTappableWords("終わったら。").map((s) => s.text)).toEqual(["終わったら"]);
      expect(segmentJpPlainTappableWords("わったら。", { leadingKanji: "終" })).toEqual([]);
      expect(segmentJpPlainTappableWords("買ったら。").map((s) => s.text)).toEqual(["買ったら"]);
      expect(
        segmentJpPlainTappableWords("があって、コーヒーを", { leadingKanji: "本棚" }).map((s) => s.text)
      ).toEqual(["あって", "コーヒー"]);
      expect(segmentJpPlainTappableWords("今日あった").map((s) => s.text)).toEqual(["今日", "あった"]);
      expect(segmentJpPlainTappableWords("さったよ。", { leadingKanji: "刺" })).toEqual([]);
      expect(segmentJpPlainTappableWords("刺さったよ。").map((s) => s.text)).toEqual(["刺さった"]);
    });

    it("merges -たら/-たり conditional/listing suffixes and あったんだ/あったんです cleanly", () => {
      expect(segmentJpPlainTappableWords("けていたら", { leadingKanji: "片付" })).toEqual([]);
      expect(segmentJpPlainTappableWords("片付けていたら").map((s) => s.text)).toEqual([
        "片付けていたら",
      ]);
      expect(segmentJpPlainTappableWords("いたら、", { leadingKanji: "開" })).toEqual([]);
      expect(segmentJpPlainTappableWords("開いたら、").map((s) => s.text)).toEqual(["開いたら"]);
      expect(segmentJpPlainTappableWords("したり", { leadingKanji: "殺" })).toEqual([]);
      expect(segmentJpPlainTappableWords("殺したり").map((s) => s.text)).toEqual(["殺したり"]);
      expect(segmentJpPlainTappableWords("れてしまったら、", { leadingKanji: "切" })).toEqual([]);
      expect(segmentJpPlainTappableWords("っていたら、", { leadingKanji: "黙" })).toEqual([]);
      expect(segmentJpPlainTappableWords("をしていたら、", { leadingKanji: "散歩" })).toEqual([]);
      expect(segmentJpPlainTappableWords("分かったら。").map((s) => s.text)).toEqual(["分かったら"]);
      expect(segmentJpPlainTappableWords("なかったら。")).toEqual([]);

      expect(
        segmentJpPlainTappableWords("れがあったんだよ。", { leadingKanji: "離" }).map((s) => s.text)
      ).toEqual(["あったんだ"]);
      expect(segmentJpPlainTappableWords("それがあったんだよ。").map((s) => s.text)).toEqual([
        "それ",
        "あったんだ",
      ]);
      expect(segmentJpPlainTappableWords("それがあったんです。").map((s) => s.text)).toEqual([
        "それ",
        "あったんです",
      ]);
    });

    it("suppresses detached ったら/ったり, merges split-sokuon -garu verbs, and merges なかったんだ/んです", () => {
      expect(
        segmentJpPlainTappableWords("よかったら、わたしが手伝いましょうか").map((s) => s.text)
      ).not.toContain("ったら");
      expect(segmentJpPlainTappableWords("だったら。")).toEqual([]);
      expect(segmentJpPlainTappableWords("だったり。")).toEqual([]);
      expect(segmentJpPlainTappableWords("上がった。").map((s) => s.text)).toEqual(["上がった"]);
      expect(segmentJpPlainTappableWords("立ち上がった。").map((s) => s.text)).toEqual([
        "立ち上がった",
      ]);
      expect(segmentJpPlainTappableWords("立ち上がったら。").map((s) => s.text)).toEqual([
        "立ち上がったら",
      ]);
      expect(segmentJpPlainTappableWords("なかったんです。")).toEqual([]);
      expect(segmentJpPlainTappableWords("できなかったんです。").map((s) => s.text)).toEqual([
        "でき",
      ]);
      expect(segmentJpPlainTappableWords("食べなかったんです。").map((s) => s.text)).toEqual([
        "食べなかったんです",
      ]);
      expect(segmentJpPlainTappableWords("行かなかったんだ。").map((s) => s.text)).toEqual([
        "行かなかったんだ",
      ]);
    });

    it("handles -んでした, -てしまったんです, i-adj -かったんです, negative -なか/-ら stems, and compound -がったり", () => {
      expect(segmentJpPlainTappableWords("食べなかったんでした。").map((s) => s.text)).toEqual([
        "食べなかった",
      ]);
      expect(segmentJpPlainTappableWords("行かなかったんでした。").map((s) => s.text)).toEqual([
        "行かなかった",
      ]);
      expect(segmentJpPlainTappableWords("食べてしまったんでした。").map((s) => s.text)).toEqual([
        "食べてしまった",
      ]);
      expect(segmentJpPlainTappableWords("食べてしまったんです。").map((s) => s.text)).toEqual([
        "食べてしまったんです",
      ]);
      expect(segmentJpPlainTappableWords("忘れてしまったんだ。").map((s) => s.text)).toEqual([
        "忘れてしまったんだ",
      ]);
      expect(segmentJpPlainTappableWords("来てしまったんです。").map((s) => s.text)).toEqual([
        "来てしまったんです",
      ]);
      expect(segmentJpPlainTappableWords("楽しかったんです。").map((s) => s.text)).toEqual([
        "楽しかったんです",
      ]);
      expect(segmentJpPlainTappableWords("寒かったんです。").map((s) => s.text)).toEqual([
        "寒かったんです",
      ]);
      expect(segmentJpPlainTappableWords("面白かったんです。").map((s) => s.text)).toEqual([
        "面白かったんです",
      ]);
      expect(segmentJpPlainTappableWords("話さなかった。").map((s) => s.text)).toEqual([
        "話さなかった",
      ]);
      expect(segmentJpPlainTappableWords("起きなかった。").map((s) => s.text)).toEqual([
        "起きなかった",
      ]);
      expect(segmentJpPlainTappableWords("分からない。").map((s) => s.text)).toEqual(["分からない"]);
      expect(segmentJpPlainTappableWords("分からなかった。").map((s) => s.text)).toEqual([
        "分からなかった",
      ]);
      expect(segmentJpPlainTappableWords("終わらなかった。").map((s) => s.text)).toEqual([
        "終わらなかった",
      ]);
      expect(segmentJpPlainTappableWords("朝からなかった。").map((s) => s.text)).toEqual([
        "朝",
        "から",
      ]);
      expect(segmentJpPlainTappableWords("立ち上がったり。").map((s) => s.text)).toEqual([
        "立ち上がったり",
      ]);
      expect(segmentJpPlainTappableWords("盛り上がったり。").map((s) => s.text)).toEqual([
        "盛り上がったり",
      ]);
    });

    it("handles ら/く bridges, 2-kana ichidan past/te, single-kanji たんです/んだんです, 美味しい/大きい/冷たい, and split-renyou -がったり", () => {
      expect(segmentJpPlainTappableWords("知らなかった。").map((s) => s.text)).toEqual([
        "知らなかった",
      ]);
      expect(segmentJpPlainTappableWords("知らない。").map((s) => s.text)).toEqual(["知らない"]);
      expect(segmentJpPlainTappableWords("見られなかった。").map((s) => s.text)).toEqual([
        "見られなかった",
      ]);
      expect(segmentJpPlainTappableWords("安くなかった。").map((s) => s.text)).toEqual([
        "安くなかった",
      ]);
      expect(segmentJpPlainTappableWords("安くない。").map((s) => s.text)).toEqual(["安くない"]);
      expect(segmentJpPlainTappableWords("食べた。").map((s) => s.text)).toEqual(["食べた"]);
      expect(segmentJpPlainTappableWords("食べたんでした。").map((s) => s.text)).toEqual(["食べた"]);
      expect(segmentJpPlainTappableWords("開けた。").map((s) => s.text)).toEqual(["開けた"]);
      expect(segmentJpPlainTappableWords("起きた。").map((s) => s.text)).toEqual(["起きた"]);
      expect(segmentJpPlainTappableWords("変えて。").map((s) => s.text)).toEqual(["変えて"]);
      expect(segmentJpPlainTappableWords("行ったんです。").map((s) => s.text)).toEqual([
        "行ったんです",
      ]);
      expect(segmentJpPlainTappableWords("読んだんです。").map((s) => s.text)).toEqual(["読んだ"]);
      expect(segmentJpPlainTappableWords("泳いだんです。").map((s) => s.text)).toEqual(["泳いだ"]);
      expect(segmentJpPlainTappableWords("見たんです。").map((s) => s.text)).toEqual(["見たんです"]);
      expect(segmentJpPlainTappableWords("来たんです。").map((s) => s.text)).toEqual(["来たんです"]);
      expect(segmentJpPlainTappableWords("美味しかった。").map((s) => s.text)).toEqual([
        "美味しかった",
      ]);
      expect(segmentJpPlainTappableWords("美味しかったんです。").map((s) => s.text)).toEqual([
        "美味しかったんです",
      ]);
      expect(segmentJpPlainTappableWords("美味しくなかったんです。").map((s) => s.text)).toEqual([
        "美味しくなかったんです",
      ]);
      expect(segmentJpPlainTappableWords("大きかった。").map((s) => s.text)).toEqual(["大きかった"]);
      expect(segmentJpPlainTappableWords("小さかったんです。").map((s) => s.text)).toEqual([
        "小さかったんです",
      ]);
      expect(segmentJpPlainTappableWords("冷たかったんです。").map((s) => s.text)).toEqual([
        "冷たかったんです",
      ]);
      expect(segmentJpPlainTappableWords("飛び上がったり。").map((s) => s.text)).toEqual([
        "飛び上がったり",
      ]);
      expect(segmentJpPlainTappableWords("起き上がったり。").map((s) => s.text)).toEqual([
        "起き上がったり",
      ]);
      expect(segmentJpPlainTappableWords("這い上がったり。").map((s) => s.text)).toEqual([
        "這い上がったり",
      ]);
      expect(segmentJpPlainTappableWords("舞い上がったり。").map((s) => s.text)).toEqual([
        "舞い上がったり",
      ]);
    });

    it("handles 今きて, compound 飛び上がった/飛び上がって, 起きたんです/書いたんです/食べたんです, and 小さくなかった", () => {
      expect(segmentJpPlainTappableWords("今きて。").map((s) => s.text)).toEqual(["今", "きて"]);
      expect(
        segmentJpPlainTappableWords("きて。", { leadingKanji: "今" }).map((s) => s.text)
      ).toEqual(["きて"]);
      expect(segmentJpPlainTappableWords("飛び上がった。").map((s) => s.text)).toEqual([
        "飛び上がった",
      ]);
      expect(segmentJpPlainTappableWords("飛び上がって。").map((s) => s.text)).toEqual([
        "飛び上がって",
      ]);
      expect(segmentJpPlainTappableWords("起き上がった。").map((s) => s.text)).toEqual([
        "起き上がった",
      ]);
      expect(segmentJpPlainTappableWords("這い上がった。").map((s) => s.text)).toEqual([
        "這い上がった",
      ]);
      expect(segmentJpPlainTappableWords("起きたんです。").map((s) => s.text)).toEqual([
        "起きたんです",
      ]);
      expect(segmentJpPlainTappableWords("きたんです。", { leadingKanji: "起" })).toEqual([]);
      expect(segmentJpPlainTappableWords("書いたんです。").map((s) => s.text)).toEqual([
        "書いたんです",
      ]);
      expect(segmentJpPlainTappableWords("歩いたんです。").map((s) => s.text)).toEqual([
        "歩いたんです",
      ]);
      expect(segmentJpPlainTappableWords("食べたんです。").map((s) => s.text)).toEqual([
        "食べたんです",
      ]);
      expect(segmentJpPlainTappableWords("開けたんです。").map((s) => s.text)).toEqual([
        "開けたんです",
      ]);
      expect(segmentJpPlainTappableWords("小さくなかった。").map((s) => s.text)).toEqual([
        "小さくなかった",
      ]);
      expect(segmentJpPlainTappableWords("さくなかった。", { leadingKanji: "小" })).toEqual([]);
    });

    it("handles きたんだ/んです, negative -garu verbs, and 今きます/きました/きません/きていた", () => {
      expect(segmentJpPlainTappableWords("戻ってきたんだなあ。").map((s) => s.text)).toEqual([
        "戻って",
        "きたんだ",
        "なあ",
      ]);
      expect(
        segmentJpPlainTappableWords("ってきたんだなあ」。", { leadingKanji: "戻" }).map((s) => s.text)
      ).toEqual(["きたんだ", "なあ"]);
      expect(segmentJpPlainTappableWords("見てきたんです。").map((s) => s.text)).toEqual([
        "見て",
        "きたんです",
      ]);
      expect(segmentJpPlainTappableWords("今きたんです。").map((s) => s.text)).toEqual([
        "今",
        "きたんです",
      ]);
      expect(
        segmentJpPlainTappableWords("きたんです。", { leadingKanji: "今" }).map((s) => s.text)
      ).toEqual(["きたんです"]);
      expect(segmentJpPlainTappableWords("飛び上がらない。").map((s) => s.text)).toEqual([
        "飛び上がらない",
      ]);
      expect(segmentJpPlainTappableWords("飛び上がらなかった。").map((s) => s.text)).toEqual([
        "飛び上がらなかった",
      ]);
      expect(segmentJpPlainTappableWords("立ち上がらない。").map((s) => s.text)).toEqual([
        "立ち上がらない",
      ]);
      expect(segmentJpPlainTappableWords("上がらない。").map((s) => s.text)).toEqual(["上がらない"]);
      expect(segmentJpPlainTappableWords("上がらなかった。").map((s) => s.text)).toEqual([
        "上がらなかった",
      ]);
      expect(segmentJpPlainTappableWords("今きます。").map((s) => s.text)).toEqual(["今", "きます"]);
      expect(segmentJpPlainTappableWords("今きました。").map((s) => s.text)).toEqual([
        "今",
        "きました",
      ]);
      expect(segmentJpPlainTappableWords("今きません。").map((s) => s.text)).toEqual([
        "今",
        "きません",
      ]);
      expect(segmentJpPlainTappableWords("今きていた。").map((s) => s.text)).toEqual([
        "今",
        "きていた",
      ]);
      expect(
        segmentJpPlainTappableWords("きます。", { leadingKanji: "今" }).map((s) => s.text)
      ).toEqual(["きます"]);
    });

    it("handles きていました/きていません/きていなかった and negative 〜ずに forms", () => {
      expect(segmentJpPlainTappableWords("今きていました。").map((s) => s.text)).toEqual([
        "今",
        "きていました",
      ]);
      expect(segmentJpPlainTappableWords("今きていません。").map((s) => s.text)).toEqual([
        "今",
        "きていません",
      ]);
      expect(segmentJpPlainTappableWords("今きていませんでした。").map((s) => s.text)).toEqual([
        "今",
        "きていませんでした",
      ]);
      expect(segmentJpPlainTappableWords("今きていなかった。").map((s) => s.text)).toEqual([
        "今",
        "きていなかった",
      ]);
      expect(segmentJpPlainTappableWords("今きていなかったんです。").map((s) => s.text)).toEqual([
        "今",
        "きていなかったんです",
      ]);
      expect(
        segmentJpPlainTappableWords("きていました。", { leadingKanji: "今" }).map((s) => s.text)
      ).toEqual(["きていました"]);
      expect(
        segmentJpPlainTappableWords("きていなかった。", { leadingKanji: "今" }).map((s) => s.text)
      ).toEqual(["きていなかった"]);
      expect(segmentJpPlainTappableWords("立ち上がらずに歩いた。").map((s) => s.text)).toEqual([
        "立ち上がらず",
        "歩いた",
      ]);
      expect(segmentJpPlainTappableWords("飛び上がらずに待った。").map((s) => s.text)).toEqual([
        "飛び上がらず",
        "待った",
      ]);
      expect(segmentJpPlainTappableWords("上がらずに待った。").map((s) => s.text)).toEqual([
        "上がらず",
        "待った",
      ]);
      expect(segmentJpPlainTappableWords("分からずに困った。").map((s) => s.text)).toEqual([
        "分からず",
        "困った",
      ]);
      expect(
        segmentJpPlainTappableWords("食べてしまわずに残した。").map((s) => s.text)[0]
      ).toBe("食べてしまわず");
    });

    it("handles 今きていたんです, single-kanji 〜ずに verbs, and negative desiderative 〜たくない/たくなかった", () => {
      expect(segmentJpPlainTappableWords("今きていたんです。").map((s) => s.text)).toEqual([
        "今",
        "きていたんです",
      ]);
      expect(segmentJpPlainTappableWords("今きていたんだ。").map((s) => s.text)).toEqual([
        "今",
        "きていたんだ",
      ]);
      expect(
        segmentJpPlainTappableWords("きていたんです。", { leadingKanji: "今" }).map((s) => s.text)
      ).toEqual(["きていたんです"]);
      expect(segmentJpPlainTappableWords("食べずに帰った。").map((s) => s.text)).toEqual([
        "食べず",
        "帰った",
      ]);
      expect(segmentJpPlainTappableWords("行かずに帰った。").map((s) => s.text)).toEqual([
        "行かず",
        "帰った",
      ]);
      expect(segmentJpPlainTappableWords("話さずに帰った。").map((s) => s.text)).toEqual([
        "話さず",
        "帰った",
      ]);
      expect(segmentJpPlainTappableWords("買わずに帰った。").map((s) => s.text)).toEqual([
        "買わず",
        "帰った",
      ]);
      expect(segmentJpPlainTappableWords("泳がずに帰った。").map((s) => s.text)).toEqual([
        "泳がず",
        "帰った",
      ]);
      expect(segmentJpPlainTappableWords("読まずに帰った。").map((s) => s.text)).toEqual([
        "読まず",
        "帰った",
      ]);
      expect(segmentJpPlainTappableWords("食べたくなかった。").map((s) => s.text)).toEqual([
        "食べたくなかった",
      ]);
      expect(segmentJpPlainTappableWords("食べたくない。").map((s) => s.text)).toEqual([
        "食べたくない",
      ]);
      expect(segmentJpPlainTappableWords("行きたくなかった。").map((s) => s.text)).toEqual([
        "行きたくなかった",
      ]);
      expect(segmentJpPlainTappableWords("見たくなかった。").map((s) => s.text)).toEqual([
        "見たくなかった",
      ]);
    });

    it("handles み bridge, -たくなくて, 話したくなかった/言いたくなかった/温かくなかった, and desiderative lookup", () => {
      expect(segmentJpPlainTappableWords("飲みました。").map((s) => s.text)).toEqual(["飲みました"]);
      expect(segmentJpPlainTappableWords("飲みます。").map((s) => s.text)).toEqual(["飲みます"]);
      expect(segmentJpPlainTappableWords("飲みたくない。").map((s) => s.text)).toEqual([
        "飲みたくない",
      ]);
      expect(segmentJpPlainTappableWords("飲みたくなかった。").map((s) => s.text)).toEqual([
        "飲みたくなかった",
      ]);
      expect(segmentJpPlainTappableWords("住みたくない。").map((s) => s.text)).toEqual([
        "住みたくない",
      ]);
      expect(segmentJpPlainTappableWords("食べたくなくて泣いた。").map((s) => s.text)).toEqual([
        "食べたくなくて",
        "泣いた",
      ]);
      expect(segmentJpPlainTappableWords("話したくなかった。").map((s) => s.text)).toEqual([
        "話したくなかった",
      ]);
      expect(segmentJpPlainTappableWords("話したくない。").map((s) => s.text)).toEqual([
        "話したくない",
      ]);
      expect(segmentJpPlainTappableWords("言いたくない。").map((s) => s.text)).toEqual([
        "言いたくない",
      ]);
      expect(segmentJpPlainTappableWords("言いたくなかった。").map((s) => s.text)).toEqual([
        "言いたくなかった",
      ]);
      expect(segmentJpPlainTappableWords("温かくなかった。").map((s) => s.text)).toEqual([
        "温かくなかった",
      ]);

      const lookup = buildReadingWordLookup({
        language: "JP",
        glossary: [],
        allItems: [
          makeJpVocabItem("v-taberu", "食べる", "たべる", "to eat"),
          makeJpVocabItem("v-aruku", "歩く", "あるく", "to walk"),
          makeJpVocabItem("v-nomu", "飲む", "のむ", "to drink"),
          makeJpVocabItem("v-hanasu", "話す", "はなす", "to speak"),
        ],
      });
      expect(lookupJpKanjiDefinition("歩", "きたくなかった", lookup)?.word).toBe("歩く");
      expect(lookupJpKanjiDefinition("飲", "みたくなかった", lookup)?.word).toBe("飲む");
      expect(
        tokenizeTextWithGlossary("たべたくなかった", "JP", lookup).map((t) => ({
          text: t.text,
          word: t.entry?.word,
        }))
      ).toEqual([{ text: "たべたくなかった", word: "食べる" }]);
      expect(
        tokenizeTextWithGlossary("あるきたくなかった", "JP", lookup).map((t) => ({
          text: t.text,
          word: t.entry?.word,
        }))
      ).toEqual([{ text: "あるきたくなかった", word: "歩く" }]);
      expect(
        tokenizeTextWithGlossary("はなしたくなかった", "JP", lookup).map((t) => ({
          text: t.text,
          word: t.entry?.word,
        }))
      ).toEqual([{ text: "はなしたくなかった", word: "話す" }]);
    });

    it("handles godan -たかった/-たかったんです, 冷たくなかった/冷たくなくて, and 死ぬ a_stem lookup", () => {
      expect(segmentJpPlainTappableWords("行きたかった。").map((s) => s.text)).toEqual([
        "行きたかった",
      ]);
      expect(segmentJpPlainTappableWords("歩きたかった。").map((s) => s.text)).toEqual([
        "歩きたかった",
      ]);
      expect(segmentJpPlainTappableWords("飲みたかった。").map((s) => s.text)).toEqual([
        "飲みたかった",
      ]);
      expect(segmentJpPlainTappableWords("言いたかった。").map((s) => s.text)).toEqual([
        "言いたかった",
      ]);
      expect(segmentJpPlainTappableWords("話したかった。").map((s) => s.text)).toEqual([
        "話したかった",
      ]);
      expect(segmentJpPlainTappableWords("行きたかったんです。").map((s) => s.text)).toEqual([
        "行きたかったんです",
      ]);
      expect(segmentJpPlainTappableWords("きたかった。", { leadingKanji: "行" })).toEqual([]);
      expect(segmentJpPlainTappableWords("冷たくなかった。").map((s) => s.text)).toEqual([
        "冷たくなかった",
      ]);
      expect(segmentJpPlainTappableWords("冷たくなくて。").map((s) => s.text)).toEqual([
        "冷たくなくて",
      ]);
      expect(segmentJpPlainTappableWords("たくなかった。", { leadingKanji: "冷" })).toEqual([]);
      expect(segmentJpPlainTappableWords("たくなくて。", { leadingKanji: "冷" })).toEqual([]);

      const shinuLookup = buildReadingWordLookup({
        language: "JP",
        glossary: [],
        allItems: [makeJpVocabItem("v-shinu", "死ぬ", "しぬ", "to die")],
      });
      expect(lookupJpKanjiDefinition("死", "なない", shinuLookup)?.word).toBe("死ぬ");
      expect(lookupJpKanjiDefinition("死", "ななかった", shinuLookup)?.word).toBe("死ぬ");
    });

    it("handles 〜っていなかった, 少なかった/少なくない, multi-kanji i-adj く, and suru-verb したくない/したかった", () => {
      expect(segmentJpPlainTappableWords("待っていなかった。").map((s) => s.text)).toEqual([
        "待っていなかった",
      ]);
      expect(segmentJpPlainTappableWords("読んでいなかった。").map((s) => s.text)).toEqual([
        "読んでいなかった",
      ]);
      expect(segmentJpPlainTappableWords("泳いでいなかった。").map((s) => s.text)).toEqual([
        "泳いでいなかった",
      ]);
      expect(segmentJpPlainTappableWords("っていなかった。", { leadingKanji: "待" })).toEqual([]);
      expect(segmentJpPlainTappableWords("少なかった。").map((s) => s.text)).toEqual([
        "少なかった",
      ]);
      expect(segmentJpPlainTappableWords("少なくない。").map((s) => s.text)).toEqual([
        "少なくない",
      ]);
      expect(segmentJpPlainTappableWords("少なくなかった。").map((s) => s.text)).toEqual([
        "少なくなかった",
      ]);
      expect(segmentJpPlainTappableWords("なくない。", { leadingKanji: "少" })).toEqual([]);
      expect(segmentJpPlainTappableWords("なくなかった。", { leadingKanji: "少" })).toEqual([]);
      expect(segmentJpPlainTappableWords("面白くない。").map((s) => s.text)).toEqual([
        "面白くない",
      ]);
      expect(segmentJpPlainTappableWords("面白くなかった。").map((s) => s.text)).toEqual([
        "面白くなかった",
      ]);
      expect(segmentJpPlainTappableWords("面白くて。").map((s) => s.text)).toEqual(["面白くて"]);
      expect(segmentJpPlainTappableWords("くない。", { leadingKanji: "面白" })).toEqual([]);
      expect(segmentJpPlainTappableWords("勉強したくない。").map((s) => s.text)).toEqual([
        "勉強したくない",
      ]);
      expect(segmentJpPlainTappableWords("勉強したかった。").map((s) => s.text)).toEqual([
        "勉強したかった",
      ]);
      expect(segmentJpPlainTappableWords("勉強したくなかった。").map((s) => s.text)).toEqual([
        "勉強したくなかった",
      ]);
      expect(segmentJpPlainTappableWords("勉強したくて。").map((s) => s.text)).toEqual([
        "勉強したくて",
      ]);
    });

    it("merges いなかった without leaking いなか, handles ていなかった/でいませんでした tails, and suppresses detached ていて", () => {
      expect(
        segmentJpPlainTappableWords("どものいなかった", { leadingKanji: "子" }).map((s) => s.text)
      ).toEqual(["いなかった"]);
      expect(segmentJpPlainTappableWords("いなかった。").map((s) => s.text)).toEqual(["いなかった"]);
      expect(segmentJpPlainTappableWords("いなか。").map((s) => s.text)).toEqual(["いなか"]);
      expect(
        segmentJpPlainTappableWords("はひんやりしていて、", { leadingKanji: "空気" }).map(
          (s) => s.text
        )
      ).toEqual(["ひんやり"]);
      expect(segmentJpPlainTappableWords("していて。")).toEqual([]);
      expect(segmentJpPlainTappableWords("勉強していて。").map((s) => s.text)).toEqual(["勉強"]);

      const oboeruLookup = buildReadingWordLookup({
        language: "JP",
        glossary: [],
        allItems: [
          makeJpVocabItem("v-oboeru", "覚える", "おぼえる", "to remember"),
          makeJpVocabItem("v-yomu", "読む", "よむ", "to read"),
          makeJpVocabItem("v-asobu", "遊ぶ", "あそぶ", "to play"),
        ],
      });
      expect(
        tokenizeTextWithGlossary("おぼえていなかった。", "JP", oboeruLookup).map((t) => ({
          text: t.text,
          word: t.entry?.word,
        }))
      ).toEqual([
        { text: "おぼえていなかった", word: "覚える" },
        { text: "。", word: undefined },
      ]);
      expect(lookupJpKanjiDefinition("読", "んでいませんでした", oboeruLookup)?.word).toBe("読む");
      expect(
        tokenizeTextWithGlossary("あそんでいませんでした。", "JP", oboeruLookup).map((t) => ({
          text: t.text,
          word: t.entry?.word,
        }))
      ).toEqual([
        { text: "あそんでいませんでした", word: "遊ぶ" },
        { text: "。", word: undefined },
      ]);
    });

    it("handles godan passive われる/まれ/たれ, -んできました, and -ったままだ", () => {
      expect(segmentJpPlainTappableWords("われるが、", { leadingKanji: "言" })).toEqual([]);
      expect(
        segmentJpPlainTappableWords("われるのではないか」と", { leadingKanji: "奪" }).map(
          (s) => s.text
        )
      ).not.toContain("われる");
      expect(segmentJpPlainTappableWords("言われる。").map((s) => s.text)).toEqual(["言われる"]);
      expect(segmentJpPlainTappableWords("言われた。").map((s) => s.text)).toEqual(["言われた"]);
      expect(segmentJpPlainTappableWords("言われない。").map((s) => s.text)).toEqual(["言われない"]);
      expect(segmentJpPlainTappableWords("言われていた。").map((s) => s.text)).toEqual([
        "言われていた",
      ]);
      expect(segmentJpPlainTappableWords("読まれた。").map((s) => s.text)).toEqual(["読まれた"]);
      expect(segmentJpPlainTappableWords("待たれた。").map((s) => s.text)).toEqual(["待たれた"]);
      expect(segmentJpPlainTappableWords("んできました。", { leadingKanji: "込" })).toEqual([]);
      expect(segmentJpPlainTappableWords("込んできました。").map((s) => s.text)).toEqual([
        "込んできました",
      ]);
      expect(segmentJpPlainTappableWords("読んできました。").map((s) => s.text)).toEqual([
        "読んできました",
      ]);
      expect(segmentJpPlainTappableWords("運んできました。").map((s) => s.text)).toEqual([
        "運んできました",
      ]);
      expect(
        segmentJpPlainTappableWords("まったままだよね。", { leadingKanji: "止" }).map((s) => s.text)
      ).toEqual(["よね"]);
      expect(segmentJpPlainTappableWords("止まったままだよね。").map((s) => s.text)).toEqual([
        "止まったままだ",
        "よね",
      ]);
      expect(segmentJpPlainTappableWords("閉まったままだ。").map((s) => s.text)).toEqual([
        "閉まったままだ",
      ]);
      expect(segmentJpPlainTappableWords("座ったままだ。").map((s) => s.text)).toEqual([
        "座ったままだ",
      ]);
      expect(segmentJpPlainTappableWords("立ったままだ。").map((s) => s.text)).toEqual([
        "立ったままだ",
      ]);
    });

    it("handles <e-row>ら+れ, かせる/かされ/かしながら, -してきた, and まり/かけ/らい okurigana stems", () => {
      expect(
        segmentJpPlainTappableWords("けられていないようでした。", { leadingKanji: "開" }).map(
          (s) => s.text
        )
      ).toEqual(["よう"]);
      expect(segmentJpPlainTappableWords("開けられていないようでした。").map((s) => s.text)).toEqual([
        "開けられていない",
        "よう",
      ]);
      expect(
        segmentJpPlainTappableWords("かせるのではなく、", { leadingKanji: "書" }).map((s) => s.text)
      ).not.toContain("かせる");
      expect(segmentJpPlainTappableWords("書かせるのではなく、").map((s) => s.text)[0]).toBe(
        "書かせる"
      );
      expect(segmentJpPlainTappableWords("かされた。", { leadingKanji: "驚" })).toEqual([]);
      expect(segmentJpPlainTappableWords("驚かされた。").map((s) => s.text)).toEqual(["驚かされた"]);
      expect(
        segmentJpPlainTappableWords("かしながら、", { leadingKanji: "動" }).map((s) => s.text)
      ).toEqual(["ながら"]);
      expect(segmentJpPlainTappableWords("してきたのは、", { leadingKanji: "出" })).toEqual([]);
      expect(segmentJpPlainTappableWords("出してきたのは、").map((s) => s.text)).toEqual([
        "出してきた",
      ]);
      expect(segmentJpPlainTappableWords("まります。", { leadingKanji: "染" })).toEqual([]);
      expect(segmentJpPlainTappableWords("染まります。").map((s) => s.text)).toEqual(["染まります"]);
      expect(segmentJpPlainTappableWords("まり、", { leadingKanji: "早" })).toEqual([]);
      expect(segmentJpPlainTappableWords("かけます。", { leadingKanji: "出" })).toEqual([]);
      expect(segmentJpPlainTappableWords("出かけます。").map((s) => s.text)).toEqual(["出かけます"]);
      expect(segmentJpPlainTappableWords("らいだのです。", { leadingKanji: "揺" })).toEqual([]);
      expect(segmentJpPlainTappableWords("揺らいだのです。").map((s) => s.text)).toEqual([
        "揺らいだ",
      ]);

      // Round 34: -shisou, godan volitional -ou, 見つめ/見つけ/終わり/挽ける, adverbial -ku, 金はいりません
      expect(segmentJpPlainTappableWords("しそうな", { leadingKanji: "優" })).toEqual([]);
      expect(segmentJpPlainTappableWords("優しそうな").map((s) => s.text)).toEqual(["優しそう"]);
      expect(segmentJpPlainTappableWords("おうと", { leadingKanji: "会" })).toEqual([]);
      expect(segmentJpPlainTappableWords("こうと", { leadingKanji: "行" })).toEqual([]);
      expect(segmentJpPlainTappableWords("ろう。", { leadingKanji: "語" })).toEqual([]);
      expect(segmentJpPlainTappableWords("ぼうね", { leadingKanji: "遊" })).toEqual([]);
      expect(segmentJpPlainTappableWords("つめました。", { leadingKanji: "見" })).toEqual([]);
      expect(segmentJpPlainTappableWords("つけ、", { leadingKanji: "見" })).toEqual([]);
      expect(segmentJpPlainTappableWords("つけないよう", { leadingKanji: "傷" }).map((s) => s.text)).toEqual(["よう"]);
      expect(segmentJpPlainTappableWords("わり、", { leadingKanji: "終" })).toEqual([]);
      expect(segmentJpPlainTappableWords("けるのは", { leadingKanji: "挽" })).toEqual([]);
      expect(segmentJpPlainTappableWords("さく", { leadingKanji: "小" })).toEqual([]);
      expect(segmentJpPlainTappableWords("たく", { leadingKanji: "冷" })).toEqual([]);
      expect(segmentJpPlainTappableWords("なくなり、", { leadingKanji: "少" }).map((s) => s.text)).not.toContain("なく");
      expect(segmentJpPlainTappableWords("くして", { leadingKanji: "丸" })).toEqual([]);
      expect(segmentJpPlainTappableWords("くうなずき、", { leadingKanji: "深" }).map((s) => s.text)).not.toContain("くう");
      expect(segmentJpPlainTappableWords("はいりません。", { leadingKanji: "金" }).map((s) => s.text)).not.toContain("はい");

      // Round 35: もう, 終わりました, -しそうでした, 懐かしそうに, うなずいて/うなずきました, てはいけない
      expect(segmentJpPlainTappableWords("今もう遅いです。").map((s) => s.text)).toEqual([
        "今",
        "もう",
        "遅い",
      ]);
      expect(segmentJpPlainTappableWords("もう行きます。", { leadingKanji: "私" }).map((s) => s.text)).toEqual([
        "もう",
        "行きます",
      ]);
      expect(segmentJpPlainTappableWords("終わりました。").map((s) => s.text)).toEqual(["終わりました"]);
      expect(segmentJpPlainTappableWords("わります。", { leadingKanji: "終" })).toEqual([]);
      expect(segmentJpPlainTappableWords("嬉しそうでした。").map((s) => s.text)).toEqual(["嬉しそう"]);
      expect(segmentJpPlainTappableWords("かしそうに", { leadingKanji: "懐" })).toEqual([]);
      expect(
        segmentJpPlainTappableWords("くうなずいてくれました。", { leadingKanji: "力強" }).map((s) => s.text)
      ).toEqual(["うなずいて"]);
      expect(segmentJpPlainTappableWords("深くうなずきました。").map((s) => s.text)).toEqual([
        "深く",
        "うなずきました",
      ]);
      expect(
        segmentJpPlainTappableWords("してはいけないよ」。", { leadingKanji: "出" }).map((s) => s.text)
      ).not.toContain("はい");

      // Round 36: godan -mu もう, non-overlapping うなずいてくれます, polite/past てはいけない, うなず stems
      expect(segmentJpPlainTappableWords("休もう。").map((s) => s.text)).toEqual(["休もう"]);
      expect(segmentJpPlainTappableWords("もう。", { leadingKanji: "休" })).toEqual([]);
      expect(segmentJpPlainTappableWords("読もう。").map((s) => s.text)).toEqual(["読もう"]);
      const unazuiteKuremasu = segmentJpPlainTappableWords("深くうなずいてくれます。");
      for (let i = 1; i < unazuiteKuremasu.length; i++) {
        expect(unazuiteKuremasu[i].start).toBeGreaterThanOrEqual(unazuiteKuremasu[i - 1].end);
      }
      expect(unazuiteKuremasu.map((s) => s.text)).not.toContain("てくれます");
      expect(segmentJpPlainTappableWords("出してはいけません。").map((s) => s.text)).toEqual([
        "出して",
        "いけません",
      ]);
      expect(segmentJpPlainTappableWords("出してはいけませんでした。").map((s) => s.text)).toEqual([
        "出して",
        "いけませんでした",
      ]);
      expect(segmentJpPlainTappableWords("出してはいけなかった。").map((s) => s.text)).toEqual([
        "出して",
        "いけなかった",
      ]);
      expect(segmentJpPlainTappableWords("深くうなずかなかった。").map((s) => s.text)).toEqual([
        "深く",
        "うなずかなかった",
      ]);
      expect(segmentJpPlainTappableWords("深くうなずかない。").map((s) => s.text)).toEqual([
        "深く",
        "うなずかない",
      ]);
      expect(segmentJpPlainTappableWords("深くうなずいています。").map((s) => s.text)).toEqual([
        "深く",
        "うなずいています",
      ]);

      // Round 37: detached てくれ auxiliaries, なくて continuations, うなずいていたんです
      expect(segmentJpPlainTappableWords("じさせてくれます。", { leadingKanji: "感" })).toEqual([]);
      expect(segmentJpPlainTappableWords("じさせてくれません。", { leadingKanji: "感" })).toEqual([]);
      expect(
        segmentJpPlainTappableWords("じさせてくれませんでした。", { leadingKanji: "感" })
      ).toEqual([]);
      expect(segmentJpPlainTappableWords("じさせてくれない。", { leadingKanji: "感" })).toEqual([]);
      expect(segmentJpPlainTappableWords("出してはいけなくて。").map((s) => s.text)).toEqual([
        "出して",
        "いけなくて",
      ]);
      expect(segmentJpPlainTappableWords("深くうなずかなくて。").map((s) => s.text)).toEqual([
        "深く",
        "うなずかなくて",
      ]);
      expect(segmentJpPlainTappableWords("深くうなずいていなくて。").map((s) => s.text)).toEqual([
        "深く",
        "うなずいていなくて",
      ]);
      expect(segmentJpPlainTappableWords("深くうなずいていたんです。").map((s) => s.text)).toEqual([
        "深く",
        "うなずいていたんです",
      ]);
    });
  });

  describe("extractJpLookupTarget and lookupJpKanjiDefinition", () => {
    it("does not join standalone i-adjectives or modifiers with the following noun in extractJpLookupTarget", () => {
      const lookup = buildReadingWordLookup({
        language: "JP",
        glossary: [{ word: "傘をさす", reading: "かさをさす", meaning: "to hold up an umbrella" }],
        allItems: [makeJpVocabItem("v-1", "白い", "しろい", "white")],
      });

      expect(extractJpLookupTarget("深", "深い森", 0, 1, lookup)).toEqual({
        word: "深",
        isCompound: false,
      });
      expect(extractJpLookupTarget("森", "深い森", 2, 3, lookup)).toEqual({
        word: "森",
        isCompound: false,
      });
      expect(extractJpLookupTarget("傘", "毎日白い傘", 4, 5, lookup)).toEqual({
        word: "傘",
        isCompound: false,
      });
      expect(extractJpLookupTarget("町", "先月遠い町", 4, 5, lookup)).toEqual({
        word: "町",
        isCompound: false,
      });
      expect(extractJpLookupTarget("静", "少し静か", 2, 3, lookup)).toEqual({
        word: "静",
        isCompound: false,
      });
      expect(extractJpLookupTarget("駅", "同じ駅", 2, 3, lookup)).toEqual({
        word: "駅",
        isCompound: false,
      });

      // Real compound verbs remain joined
      expect(extractJpLookupTarget("落", "落ち着いた", 0, 1, lookup)).toEqual({
        word: "落ち着いた",
        isCompound: true,
      });
      expect(extractJpLookupTarget("戻", "買い戻す", 2, 3, lookup)).toEqual({
        word: "買い戻す",
        isCompound: true,
      });

      // Glossary phrase after an i-adjective is not blocked
      const umbrella = lookupJpKanjiDefinition("傘", "をさして", lookup, {
        plainSentence: "黄色い傘をさして",
        start: 3,
        end: 4,
        furigana: "かさ",
      });
      expect(umbrella?.word).toBe("傘をさす");
    });

    it("matches suru-verb curriculum entries against bare kanji noun furigana", () => {
      const lookup = buildReadingWordLookup({
        language: "JP",
        glossary: [],
        allItems: [
          makeJpVocabItem("v-sanpo", "散歩する", "さんぽする", "to take a walk"),
          makeJpVocabItem("v-benkyo", "勉強します", "べんきょうします", "to study"),
        ],
      });

      const sanpo = lookupJpKanjiDefinition("散歩", "をする", lookup, {
        plainSentence: "公園で散歩をする。",
        start: 3,
        end: 5,
        furigana: "さんぽ",
      });
      expect(sanpo?.word).toBe("散歩する");

      const benkyo = lookupJpKanjiDefinition("勉強", "が好き", lookup, {
        plainSentence: "日本語の勉強が好き。",
        start: 4,
        end: 6,
        furigana: "べんきょう",
      });
      expect(benkyo?.word).toBe("勉強します");
    });

    it("disambiguates Japanese homographs by reading for study dedup and TTS playback", () => {
      expect(jpReadingMatchesFurigana("じん", "ひと")).toBe(false);
      expect(jpReadingMatchesFurigana("ひと", "ひと")).toBe(true);
      expect(resolveVocabSpeechText("開く", "ひらく", "JP")).toBe("ひらく");
      expect(resolveVocabSpeechText("開く", "あく", "JP")).toBe("あく");
    });
  });
});
