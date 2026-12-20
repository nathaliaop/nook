import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { segmentJpPlainTappableWords } from "@/lib/reading-helpers";

const root = join(__dirname, "..", "..", "..");

describe("Round 83 audit fixes", () => {
  it("Track 1: Edit card modal only closes when the press started on the backdrop", () => {
    const src = readFileSync(join(root, "src/components/study/StudyStream.tsx"), "utf8");
    expect(src).toContain("editBackdropPressRef.current = e.target === e.currentTarget");
    expect(src).toContain("e.target === e.currentTarget && editBackdropPressRef.current");
  });
});

describe("Round 83 audit fixes: Track 7", () => {
  const words = (text: string, options?: { leadingKanji?: string }) =>
    segmentJpPlainTappableWords(text, options).map((s) => s.text);

  it("rejoins single hiragana fragments ICU splits off kana-only words", () => {
    expect(words("で、ねこの", { leadingKanji: "中" })).toEqual(["ねこ"]);
    expect(words("のあたたかさを", { leadingKanji: "紙袋" })).toEqual(["あたたかさ"]);
    expect(words("がかかっていました。", { leadingKanji: "霧" })[0]).toMatch(/^かかって/);
    expect(words("はさっくり、", { leadingKanji: "外" })).toEqual(["さっくり"]);
    expect(words("いらせん", { leadingKanji: "狭" })).toEqual(["らせん"]);
    expect(words("ほこりをはらい、")).toEqual(["ほこり", "はらい"]);
    expect(words("にそまり、", { leadingKanji: "金色" })).toEqual(["そまり"]);
    expect(words("おそくなります。")[0]).toBe("おそく");
  });

  it("keeps real particle sequences split", () => {
    expect(words("私にはわからない。")).not.toContain("はわから");
    expect(words("駅ではありません。")).not.toContain("はあり");
  });
});
