import { describe, expect, it } from "vitest";
import {
  getCounterClozeStep,
  isCounterClozeItem,
  JP_COUNTER_GUIDES,
} from "@/data/jp-counters";
import { gradeBinaryReview } from "@/lib/fsrs";

describe("JP Counter Cloze progression", () => {
  it("resolves valid Cloze steps for every test number across all 22 counter and numeral cards", () => {
    const ids = Object.keys(JP_COUNTER_GUIDES);
    expect(ids.length).toBe(22);

    for (const id of ids) {
      expect(isCounterClozeItem(id)).toBe(true);
      const guide = JP_COUNTER_GUIDES[id];
      const isNumeral = id === "mnn-3-v-hundred-34" || id === "mnn-3-v-thousand-35";
      if (isNumeral) {
        expect(guide.testNums.length).toBe(9);
      } else {
        expect(guide.testNums.length).toBeGreaterThanOrEqual(11);
        for (const required of ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "?"]) {
          expect(guide.testNums).toContain(required);
        }
      }

      for (let i = 0; i < guide.testNums.length; i += 1) {
        const step = getCounterClozeStep(id, i);
        expect(step).not.toBeNull();
        expect(step!.num).toBe(guide.testNums[i]);
        expect(step!.reading.length).toBeGreaterThan(0);
        expect(step!.acceptedAnswers).toContain(step!.reading);
        expect(step!.acceptedAnswers).toContain(step!.displayKanji);
        expect(step!.stepNumber).toBe(i + 1);
        expect(step!.totalSteps).toBe(guide.testNums.length);
      }
    }
  });

  it("includes MNN appendix special readings for ー歳, ー日, 百, and 千", () => {
    const saiGuide = JP_COUNTER_GUIDES["mnn-1-v-years-old-18"];
    const sai20Idx = saiGuide.testNums.indexOf("20");
    expect(sai20Idx).toBeGreaterThan(-1);
    expect(getCounterClozeStep("mnn-1-v-years-old-18", sai20Idx)?.reading).toBe("はたち");

    const nichiId = "mnn-5-v-th-day-of-the-month--48";
    const nichiGuide = JP_COUNTER_GUIDES[nichiId];
    for (const [num, reading] of [
      ["14", "じゅうよっか"],
      ["20", "はつか"],
      ["24", "にじゅうよっか"],
    ] as const) {
      const idx = nichiGuide.testNums.indexOf(num);
      expect(idx).toBeGreaterThan(-1);
      expect(getCounterClozeStep(nichiId, idx)?.reading).toBe(reading);
    }

    // Irregular hundreds and thousands
    const hyakuGuide = JP_COUNTER_GUIDES["mnn-3-v-hundred-34"];
    expect(getCounterClozeStep("mnn-3-v-hundred-34", hyakuGuide.testNums.indexOf("300"))?.reading).toBe("さんびゃく");
    expect(getCounterClozeStep("mnn-3-v-hundred-34", hyakuGuide.testNums.indexOf("600"))?.reading).toBe("ろっぴゃく");
    expect(getCounterClozeStep("mnn-3-v-hundred-34", hyakuGuide.testNums.indexOf("800"))?.reading).toBe("はっぴゃく");

    const senGuide = JP_COUNTER_GUIDES["mnn-3-v-thousand-35"];
    expect(getCounterClozeStep("mnn-3-v-thousand-35", senGuide.testNums.indexOf("3000"))?.reading).toBe("さんぜん");
    expect(getCounterClozeStep("mnn-3-v-thousand-35", senGuide.testNums.indexOf("8000"))?.reading).toBe("はっせん");

    // 10個 accepts both じゅっこ and じっこ
    const koGuide = JP_COUNTER_GUIDES["mnn-34-v-counter-ko-2ed"];
    const ko10Step = getCounterClozeStep("mnn-34-v-counter-ko-2ed", koGuide.testNums.indexOf("10"));
    expect(ko10Step?.acceptedAnswers).toContain("じゅっこ");
    expect(ko10Step?.acceptedAnswers).toContain("じっこ");
  });

  it("caps FSRS due interval when capMaxIntervalDays is passed while cycling", () => {
    const now = new Date("2026-12-12T12:00:00Z");
    const rev = gradeBinaryReview(undefined, "mnn-34-v-counter-ko-2ed", true, {
      isBacklogTrickle: true,
      unitStatus: "maintenance",
      now,
      capMaxIntervalDays: 2,
    });
    const daysOut = (new Date(rev.fsrsCard.due).getTime() - now.getTime()) / 86_400_000;
    expect(daysOut).toBeLessThanOrEqual(2.01);
  });
});
