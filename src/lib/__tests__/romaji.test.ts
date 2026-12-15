import { describe, expect, it } from "vitest";
import {
  convertJapaneseRomajiAtCaret,
  finalizeJapaneseRomaji,
  japaneseKanaToRomaji,
} from "@/lib/romaji";

describe("Japanese romaji -> hiragana live conversion", () => {
  it("converts romaji to hiragana while preserving kanji and katakana untouched", () => {
    const input = "今日haコーヒーwo飲みmasu.";
    const res = convertJapaneseRomajiAtCaret(input, input.length);
    expect(res.value).toBe("今日はコーヒーを飲みます。");
    expect(res.nextCaret).toBe("今日はコーヒーを飲みます。".length);
  });

  it("waits cleanly on single n while converting nn and na during live typing", () => {
    expect(convertJapaneseRomajiAtCaret("nihon", 5).value).toBe("にほn");
    expect(convertJapaneseRomajiAtCaret("nihonn", 6).value).toBe("にほん");
    expect(convertJapaneseRomajiAtCaret("nihon.", 6).value).toBe("にほん。");
    expect(convertJapaneseRomajiAtCaret("na", 2).value).toBe("な");
  });

  it("preserves text after the caret when editing mid-sentence", () => {
    const input = "きのうhonを買いました。";
    // Caret right after "hon" (index 6)
    const res = convertJapaneseRomajiAtCaret(input, 6);
    expect(res.value).toBe("きのうほnを買いました。");
    expect(res.nextCaret).toBe(5);
  });

  it("converts UPPERCASE romaji to katakana while keeping lowercase as hiragana", () => {
    expect(convertJapaneseRomajiAtCaret("KO-HI- wo nomimasu", 18).value).toBe(
      "コーヒー を のみます"
    );
    expect(finalizeJapaneseRomaji("PASOKON wo tsukaimasu")).toBe("パソコン を つかいます");
  });

  it("flushes trailing romaji including single n on finalize", () => {
    expect(finalizeJapaneseRomaji("ashitaha ame ga furu kamoshiremasen")).toBe(
      "あしたは あめ が ふる かもしれません"
    );
    expect(finalizeJapaneseRomaji("今日haコーヒーwo飲みmasu")).toBe(
      "今日はコーヒーを飲みます"
    );
  });

  it("converts kana readings to lowercase romaji for smooth mid-syllable search matching", () => {
    const reading = japaneseKanaToRomaji("はなみず");
    expect(reading).toBe("hanamizu");
    expect(reading.includes("hanam")).toBe(true);
    expect(reading.includes("hanamiz")).toBe(true);
    expect(japaneseKanaToRomaji("パソコン")).toBe("pasokon");
    expect(japaneseKanaToRomaji("")).toBe("");
  });
});
