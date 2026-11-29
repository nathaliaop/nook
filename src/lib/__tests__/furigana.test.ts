import { describe, expect, it } from "vitest";
import { INITIAL_UNIT_STATES } from "@/data/curriculum-seed";
import {
  annotateJapaneseText,
  getStudiedBkbKanjiSet,
  hasUnstudiedKanji,
  segmentWordWithReading,
} from "@/lib/furigana";

describe("Adaptive furigana for unstudied Basic Kanji Book kanji", () => {
  const studiedL1to16 = getStudiedBkbKanjiSet(INITIAL_UNIT_STATES);

  it("includes BKB L1-L16 kanji and excludes locked BKB L17 or non-BKB kanji", () => {
    expect(studiedL1to16.size).toBeGreaterThanOrEqual(160);
    expect(studiedL1to16.has("止")).toBe(true); // BKB L16
    expect(studiedL1to16.has("山")).toBe(true); // BKB L1
    expect(studiedL1to16.has("見")).toBe(true); // BKB L4
    expect(studiedL1to16.has("伝")).toBe(false); // Not in BKB Vol 1

    expect(hasUnstudiedKanji("止める", studiedL1to16)).toBe(false);
    expect(hasUnstudiedKanji("伝える", studiedL1to16)).toBe(true);
  });

  it("attaches furigana only to unstudied kanji runs on vocab words", () => {
    // 止 is studied in BKB L16 -> no furigana
    expect(segmentWordWithReading("止める", "とめる", studiedL1to16)).toEqual([
      { text: "止める" },
    ]);

    // 伝 is unstudied -> attach つた over 伝 only, leaving okurigana える plain
    expect(segmentWordWithReading("伝える", "つたえる", studiedL1to16)).toEqual([
      { text: "伝", furigana: "つた" },
      { text: "える" },
    ]);
  });

  it("annotates unstudied kanji in Japanese sentences while keeping studied kanji bare", () => {
    const segments = annotateJapaneseText("毎日図書館で試験の勉強をします。", studiedL1to16);
    const annotated = segments.filter((s) => s.furigana);
    expect(annotated.some((s) => s.text === "図書館" && s.furigana === "としょかん")).toBe(true);
    expect(annotated.some((s) => s.text === "試験" && s.furigana === "しけん")).toBe(true);
    // 毎日 and 勉強 are both studied in BKB L1–L16 -> should NOT be annotated
    expect(annotated.some((s) => s.text.includes("毎日"))).toBe(false);
    expect(annotated.some((s) => s.text.includes("勉強"))).toBe(false);
  });
});
