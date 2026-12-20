import { describe, expect, it } from "vitest";
import { checkClozeAnswer } from "@/lib/formation-drill";
import { annotateJapaneseText } from "@/lib/furigana";
import { segmentJpPlainTappableWords } from "@/lib/reading-helpers";

const words = (text: string, options?: { leadingKanji?: string }) =>
  segmentJpPlainTappableWords(text, options).map((s) => s.text);

describe("Round 81 audit fixes", () => {
  describe("Track 2: counters and 毎月", () => {
    const counter = (userInput: string) =>
      checkClozeAnswer({
        userInput,
        acceptedAnswers: ["ろっかげつ", "6か月"],
        language: "JP",
        before: "日本語を",
        after: "勉強しました。",
      }).passed;

    it("accepts kanji numerals with katakana カ counters", () => {
      for (const input of ["六カ月", "6カ月", "六か月", "六ヶ月", "ろっかげつ"]) {
        expect(counter(input)).toBe(true);
      }
      expect(counter("七カ月")).toBe(false);
    });

    it("reads 毎月 as まいつき", () => {
      const segs = annotateJapaneseText("将来のために毎月貯金するようにしています。", new Set(), true);
      expect(segs.find((s) => s.text === "毎月")?.furigana).toBe("まいつき");
    });
  });

  describe("Track 7: JP plain segmentation rejoins ICU splits", () => {
    it("keeps Vたい of single-kanji godan -u / -mu verbs whole", () => {
      expect(words("また会いたいです。")).toEqual(["また", "会いたい"]);
      expect(words("本を読みたいです。")).toEqual(["本", "読みたい"]);
      expect(words("いたいです。", { leadingKanji: "会" })).toEqual([]);
      // noun + みたい stays split
      expect(words("夢みたいです。")).not.toContain("夢みたい");
    });

    it("keeps adverbial 〜く before kanji words and punctuation", () => {
      expect(words("強く押した。")[0]).toBe("強く");
      expect(words("速く歩く。")[0]).toBe("速く");
      expect(words("深く考える。")[0]).toBe("深く");
      expect(words("もっと速く。")).toEqual(["もっと", "速く"]);
      expect(words("明るく笑った。")[0]).toBe("明るく");
      expect(words("部屋が明るくなった。")).toContain("明るく");
    });

    it("rejoins compound verbs split by ICU", () => {
      expect(words("手伝ってください。")[0]).toBe("手伝って");
      expect(words("手伝った")).toEqual(["手伝った"]);
      expect(words("間違ってしまった")[0]).toMatch(/^間違って/);
      expect(words("申し込んで")).toEqual(["申し込んで"]);
      expect(words("気付いて")).toEqual(["気付いて"]);
      expect(words("手伝います")).toEqual(["手伝います"]);
    });
  });
});
