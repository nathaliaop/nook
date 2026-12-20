import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { checkClozeAnswer } from "@/lib/formation-drill";
import { annotateJapaneseText } from "@/lib/furigana";
import { computeNuanceOptionDiffs } from "@/lib/nuance-diff";
import { convertJapaneseRomajiAtCaret, finalizeJapaneseRomaji } from "@/lib/romaji";

const root = join(__dirname, "..", "..", "..");

const jp = (userInput: string, acceptedAnswers: string[]) =>
  checkClozeAnswer({ userInput, acceptedAnswers, language: "JP" }).passed;

describe("Round 79a audit fixes", () => {
  it("Track 1: KanjiCanvas Guided toggle exposes aria-pressed", () => {
    expect(readFileSync(join(root, "src/components/study/KanjiCanvas.tsx"), "utf8")).toContain(
      'aria-pressed={mode === "guided"}'
    );
  });

  describe("Track 2: Japanese answer checking", () => {
    it("accepts ヶ and ヵ counter spellings", () => {
      for (const input of ["3ヶ月", "３ヶ月", "3ヵ月", "3カ月", "3か月"]) {
        expect(jp(input, ["さんかげつ", "3か月"])).toBe(true);
      }
      expect(jp("1ヶ月", ["いっかげつ", "1か月"])).toBe(true);
      expect(jp("4ヶ月", ["さんかげつ", "3か月"])).toBe(false);
    });

    it("accepts kanji numerals for digit-written answers", () => {
      expect(jp("三冊", ["さんさつ", "3冊"])).toBe(true);
      expect(jp("四本", ["よんほん", "4本"])).toBe(true);
      expect(jp("二十歳", ["はたち", "20歳"])).toBe(true);
      expect(jp("一日", ["ついたち", "1日"])).toBe(true);
      expect(jp("四冊", ["さんさつ", "3冊"])).toBe(false);
      expect(jp("十冊", ["さんさつ", "3冊"])).toBe(false);
    });

    it("converts Hepburn tch romaji", () => {
      expect(finalizeJapaneseRomaji("itchaku")).toBe("いっちゃく");
      expect(finalizeJapaneseRomaji("matcha")).toBe("まっちゃ");
      expect(convertJapaneseRomajiAtCaret("matcha", 6).value).toBe("まっちゃ");
      expect(jp("itchaku", ["いっちゃく", "1着"])).toBe(true);
    });
  });

  describe("Track 2: nuance diff keeps the shared kanji noun dimmed", () => {
    it("highlights only the differing particle", () => {
      const diffs = computeNuanceOptionDiffs(
        ["来週、京都で大きいお祭りがあります。", "来週、京都に大きいお祭りがあります。"],
        "JP"
      );
      expect(diffs?.map((d) => d.diff)).toEqual(["で", "に"]);
      expect(diffs?.[0].prefix).toBe("来週、京都");
    });

    it("still pulls back over a verb stem before differing okurigana", () => {
      const diffs = computeNuanceOptionDiffs(["山が見えるようです。", "山が見られるようです。"], "JP");
      expect(diffs?.map((d) => d.diff)).toEqual(["見え", "見られ"]);
    });
  });

  describe("Track 2: furigana for common words", () => {
    const furiOf = (text: string, word: string) =>
      annotateJapaneseText(text, new Set(), true).find((s) => s.text === word)?.furigana;

    it("reads 一昨日, 八百屋 and 下さい correctly", () => {
      expect(furiOf("一昨日は雨でした", "一昨日")).toBe("おととい");
      expect(furiOf("八百屋に行きます", "八百屋")).toBe("やおや");
      expect(furiOf("少々お待ち下さい", "下")).toBe("くだ");
      expect(furiOf("先生が教えて下さる", "下")).toBe("くだ");
    });
  });
});
