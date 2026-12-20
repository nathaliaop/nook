import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { segmentJpPlainTappableWords } from "@/lib/reading-helpers";
import { KANJI_GEOMETRIES, validateKanjiFreestyle } from "@/lib/kanjivg";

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

describe("Round 84 audit fixes: Track 2 freestyle stroke order", () => {
  const CANVAS = 300;
  const draw = (k: string) =>
    KANJI_GEOMETRIES[k].strokes.map((s) => s.points.map((p) => ({ x: p.x * CANVAS, y: p.y * CANVAS })));
  it("rejects swapped close parallel strokes with an order diagnosis", () => {
    const me = draw("目");
    const res = validateKanjiFreestyle("目", [me[0], me[1], me[3], me[2], me[4]], CANVAS);
    expect(res.passed).toBe(false);
    expect(res.reason).toBe("Order: Drew stroke 4 before stroke 3.");
    const gaku = draw("学");
    expect(validateKanjiFreestyle("学", [gaku[1], gaku[0], ...gaku.slice(2)], CANVAS).passed).toBe(false);
  });

  it("still accepts every geometry drawn canonically", () => {
    const failures: string[] = [];
    for (const k of Object.keys(KANJI_GEOMETRIES)) {
      if (!validateKanjiFreestyle(k, draw(k), CANVAS).passed) failures.push(k);
    }
    expect(failures).toEqual([]);
  });
});

describe("Round 84 audit fixes: Track 7 segmentation", () => {
  const words = (text: string, options?: { leadingKanji?: string; precededByTeDe?: boolean }) =>
    segmentJpPlainTappableWords(text, options).map((s) => s.text);

  it("keeps は separate after closing quotes and brackets", () => {
    expect(words("「ねこ」はかわいいですね。")).not.toContain("はかわいい");
    expect(words("「ねこ」はかわいいですね。")).toContain("ねこ");
    expect(words("（ねこ）はかわいい。")).not.toContain("はかわいい");
  });

  it("keeps polite tails after ま and fixes story splits", () => {
    expect(words("がさしました。", { leadingKanji: "光" })).toEqual(["さしました"]);
    expect(words("あめちゃんと三匹")).toContain("あめちゃん");
    expect(words("あめちゃんと三匹")).not.toContain("ちゃんと");
    expect(words("ちゃんと食べる")).toContain("ちゃんと");
    expect(words("終わっていたからだ。")).not.toContain("からだ");
    expect(words("みなさい」と", { precededByTeDe: true })).toContain("みなさい");
    expect(words("ベルをちりんと")).toContain("ちりん");
  });
});
