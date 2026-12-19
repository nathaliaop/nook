import { describe, expect, it } from "vitest";
import { segmentChatWords } from "@/lib/chat-word-segments";
import { buildPastedReadingItem } from "@/lib/custom-readings";
import {
  segmentJpPlainTappableWords,
  splitChapterIntoAudioChunks,
  splitParagraphIntoSentences,
} from "@/lib/reading-helpers";

const words = (text: string) => segmentJpPlainTappableWords(text).map((w) => w.text);
const chatWords = (text: string) =>
  segmentChatWords(text, "JP")
    .filter((w) => w.isWord)
    .map((w) => w.text);

describe("Round 69b audit fixes", () => {
  describe("Track 7: reading-helpers.ts JP conjugation & sentence splitting", () => {
    it("merges -karimasu / -karimashita / -karimasen / -karitai verb forms cleanly", () => {
      expect(words("分かりました。")).toEqual(["分かりました"]);
      expect(words("分かります。")).toEqual(["分かります"]);
      expect(words("分かりません。")).toEqual(["分かりません"]);
      expect(words("分かりませんでした。")).toEqual(["分かりませんでした"]);
      expect(words("分かりたい。")).toEqual(["分かりたい"]);
      expect(words("分かりたかった。")).toEqual(["分かりたかった"]);
      expect(words("分かりたくない。")).toEqual(["分かりたくない"]);
      expect(words("分かりましょう。")).toEqual(["分かりましょう"]);
      expect(words("掛かります。")).toEqual(["掛かります"]);
      expect(words("掛かりました。")).toEqual(["掛かりました"]);
      expect(words("助かりました。")).toEqual(["助かりました"]);
      expect(words("預かります。")).toEqual(["預かります"]);
      expect(chatWords("分[わ]かりました。")).toEqual(["分[わ]かりました"]);
    });

    it("merges compound -garu causative, passive, and conditional forms cleanly", () => {
      expect(words("立ち上がらせる。")).toEqual(["立ち上がらせる"]);
      expect(words("立ち上がらせた。")).toEqual(["立ち上がらせた"]);
      expect(words("立ち上がらせない。")).toEqual(["立ち上がらせない"]);
      expect(words("飛び上がらせる。")).toEqual(["飛び上がらせる"]);
      expect(words("這い上がらせる。")).toEqual(["這い上がらせる"]);
      expect(chatWords("立[た]ち上[あ]がらせる。")).toEqual(["立[た]ち上[あ]がらせる"]);
      expect(words("立ち上がられる。")).toEqual(["立ち上がられる"]);
      expect(words("立ち上がられた。")).toEqual(["立ち上がられた"]);
      expect(words("立ち上がられない。")).toEqual(["立ち上がられない"]);
      expect(words("飛び上がられる。")).toEqual(["飛び上がられる"]);
      expect(words("這い上がられる。")).toEqual(["這い上がられる"]);
      expect(words("立ち上がれば。")).toEqual(["立ち上がれば"]);
      expect(words("飛び上がれば。")).toEqual(["飛び上がれば"]);
      expect(words("這い上がれば。")).toEqual(["這い上がれば"]);
      expect(words("起き上がれば。")).toEqual(["起き上がれば"]);
    });

    it("guards time/money counters and -ka words before かかった without breaking 分かった", () => {
      expect(words("5分かかった。")).not.toContain("分かかった");
      expect(words("30分かかった。")).not.toContain("分かかった");
      expect(words("10秒かかった。")).not.toContain("秒かかった");
      expect(words("500円かかった。")).not.toContain("円かかった");
      expect(words("2時かかった。")).not.toContain("時かかった");
      expect(words("誰かかった。")).not.toContain("誰かかった");
      expect(words("静かかった。")).not.toContain("静かかった");
      expect(words("豊かかった。")).not.toContain("豊かかった");
      expect(words("分かった。")).toEqual(["分かった"]);
      expect(words("分からない。")).toEqual(["分からない"]);
    });

    it("merges affirmative desiderative したい and curated -wasu forms cleanly", () => {
      expect(words("勉強したい。")).toEqual(["勉強したい"]);
      expect(words("旅行したい。")).toEqual(["旅行したい"]);
      expect(words("話したい。")).toEqual(["話したい"]);
      expect(words("探したい。")).toEqual(["探したい"]);
      expect(words("戻したい。")).toEqual(["戻したい"]);
      expect(chatWords("勉強[べんきょう]したい。")).toEqual(["勉強[べんきょう]したい"]);
      expect(chatWords("話[はな]したい。")).toEqual(["話[はな]したい"]);
      expect(words("交わします。")).toEqual(["交わします"]);
      expect(words("交わして。")).toEqual(["交わして"]);
      expect(words("交わしている。")).toEqual(["交わしている"]);
      expect(words("合わして。")).toEqual(["合わして"]);
      expect(words("表わして。")).toEqual(["表わして"]);
      expect(words("惑わして。")).toEqual(["惑わして"]);
      expect(chatWords("交[か]わします。")).toEqual(["交[か]わします"]);
    });

    it("merges split causative and causative-passive verb forms cleanly", () => {
      expect(words("待たせてごめん。")).toEqual(["待たせて", "ごめん"]);
      expect(words("お待たせしました。")).toEqual(["待たせしました"]);
      expect(words("待たせました。")).toEqual(["待たせました"]);
      expect(words("待たせない。")).toEqual(["待たせない"]);
      expect(words("食べさせて。")).toEqual(["食べさせて"]);
      expect(words("食べさせます。")).toEqual(["食べさせます"]);
      expect(words("食べさせた。")).toEqual(["食べさせた"]);
      expect(words("食べさせない。")).toEqual(["食べさせない"]);
      expect(words("食べさせたかった。")).toEqual(["食べさせたかった"]);
      expect(words("食べさせられました。")).toEqual(["食べさせられました"]);
      expect(words("書かせて。")).toEqual(["書かせて"]);
      expect(words("書かせた。")).toEqual(["書かせた"]);
      expect(words("書かせない。")).toEqual(["書かせない"]);
      expect(words("見させます。")).toEqual(["見させます"]);
      expect(words("見させて。")).toEqual(["見させて"]);
      expect(words("見させない。")).toEqual(["見させない"]);
      expect(words("話させて。")).toEqual(["話させて"]);
      expect(words("読ませて。")).toEqual(["読ませて"]);
    });

    it("keeps consecutive JP sentence-ending punctuation together and preserves quoted attribution", () => {
      expect(splitParagraphIntoSentences("本当！？すごいね。", "JP").map((s) => s.raw)).toEqual([
        "本当！？",
        "すごいね。",
      ]);
      expect(splitParagraphIntoSentences("「えっ！？」と叫んだ。", "JP").map((s) => s.raw)).toEqual([
        "「えっ！？」と叫んだ。",
      ]);
      const chunks = splitChapterIntoAudioChunks([{ text: "本当！？すごいね。" }], "JP");
      expect(chunks.map((c) => c.text)).toEqual(["本当！？", "すごいね。"]);
    });
  });

  describe("Track 7: custom-readings.ts buildPastedReadingItem ruby stripping", () => {
    it("strips inline furigana when deriving title and read time for pasted JP text", () => {
      const item = buildPastedReadingItem({
        language: "JP",
        rawText:
          "私[わたし]は毎日[まいにち]東京[とうきょう]の図書館[としょかん]へ行[い]って本[ほん]を読[よ]んで勉強[べんきょう]します。",
        nowMs: 1_700_000_000_000,
      });
      expect(item.title).not.toContain("[");
      expect(item.title).not.toContain("]");
      expect(item.title).toBe("私は毎日東京の図書館へ行って本を読んで勉強します。");
      expect(item.chapters[0].title).toBe(item.title);
      expect(item.chapters[0].paragraphs[0].text).toContain("毎日[まいにち]");
    });
  });
});
