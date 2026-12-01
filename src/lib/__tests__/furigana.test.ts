import { describe, expect, it } from "vitest";
import { INITIAL_UNIT_STATES } from "@/data/curriculum-seed";
import {
  annotateJapaneseText,
  getStudiedBkbKanjiSet,
  hasUnstudiedKanji,
  segmentWordWithReading,
} from "@/lib/furigana";
import type { UnitStatus } from "@/types/nook";

function makeBkbL1to16State(): Record<string, UnitStatus> {
  const states: Record<string, UnitStatus> = { ...INITIAL_UNIT_STATES };
  for (let lesson = 1; lesson <= 15; lesson++) {
    states[`bkb-${lesson}`] = "maintenance";
  }
  states["bkb-16"] = "sprint";
  return states;
}

describe("Adaptive furigana for unstudied Basic Kanji Book kanji", () => {
  const bkbL1to16States = makeBkbL1to16State();
  const studiedL1to16 = getStudiedBkbKanjiSet(bkbL1to16States);

  it("includes all 181 BKB L1-L16 kanji and excludes locked BKB L17 or non-BKB kanji", () => {
    expect(studiedL1to16.size).toBe(181);
    expect(studiedL1to16.has("早")).toBe(true); // BKB L16
    expect(studiedL1to16.has("忙")).toBe(true); // BKB L16
    expect(studiedL1to16.has("山")).toBe(true); // BKB L1
    expect(studiedL1to16.has("見")).toBe(true); // BKB L9
    expect(studiedL1to16.has("止")).toBe(false); // BKB L17 (locked)
    expect(studiedL1to16.has("伝")).toBe(false); // Not in BKB Vol 1

    expect(hasUnstudiedKanji("早い", studiedL1to16)).toBe(false);
    expect(hasUnstudiedKanji("伝える", studiedL1to16)).toBe(true);

    // Unlocking BKB L17 dynamically graduates 止 out of unstudied kanji
    const withL17 = getStudiedBkbKanjiSet({ ...bkbL1to16States, "bkb-17": "sprint" });
    expect(withL17.has("止")).toBe(true);
    expect(hasUnstudiedKanji("止める", withL17)).toBe(false);
  });

  it("attaches furigana only to unstudied kanji runs on vocab words", () => {
    // 早 is studied in BKB L16 -> no furigana
    expect(segmentWordWithReading("早い", "はやい", studiedL1to16)).toEqual([
      { text: "早い" },
    ]);

    // 伝 is unstudied -> attach つた over 伝 only, leaving okurigana える plain
    expect(segmentWordWithReading("伝える", "つたえる", studiedL1to16)).toEqual([
      { text: "伝", furigana: "つた" },
      { text: "える" },
    ]);
  });

  it("annotates unstudied kanji in Japanese sentences while keeping studied kanji bare", () => {
    const segments = annotateJapaneseText("毎日図書館で試験の英語を読みます。", studiedL1to16);
    const annotated = segments.filter((s) => s.furigana);
    expect(annotated.some((s) => s.text === "図書館" && s.furigana === "としょかん")).toBe(true);
    expect(annotated.some((s) => s.text === "試験" && s.furigana === "しけん")).toBe(true);
    // 毎日, 英語, and 読む are all studied in BKB L1-L16 -> should NOT be annotated
    expect(annotated.some((s) => s.text.includes("毎日"))).toBe(false);
    expect(annotated.some((s) => s.text.includes("英語"))).toBe(false);
    expect(annotated.some((s) => s.text.includes("読"))).toBe(false);
  });

  it("parses explicit inline kanji[furigana] tokens and respects studiedKanji and showAll", () => {
    const text = "雨[あめ]の日[ひ]に伝[つた]えて店[みせ]へ行[い]きました。";
    // 雨, 日, 店, 行 are in BKB L1-L16 while 伝 is not
    const smart = annotateJapaneseText(text, studiedL1to16, false);
    const smartAnnotated = smart.filter((s) => s.furigana);
    expect(smartAnnotated).toEqual([{ text: "伝", furigana: "つた" }]);
    expect(smart.map((s) => s.text).join("")).toBe("雨の日に伝えて店へ行きました。");

    const all = annotateJapaneseText(text, studiedL1to16, true);
    expect(all.filter((s) => s.furigana)).toHaveLength(5);
  });
});
