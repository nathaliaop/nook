import { describe, expect, it } from "vitest";
import {
  getCounterClozeStep,
  isCounterClozeItem,
  JP_COUNTER_GUIDES,
} from "@/data/jp-counters";
import { gradeBinaryReview } from "@/lib/fsrs";

describe("JP Counter Cloze progression", () => {
  it("resolves valid Cloze steps for every test number across all 20 counter cards", () => {
    const ids = Object.keys(JP_COUNTER_GUIDES);
    expect(ids.length).toBe(20);

    for (const id of ids) {
      expect(isCounterClozeItem(id)).toBe(true);
      const guide = JP_COUNTER_GUIDES[id];
      expect(guide.testNums.length).toBeGreaterThanOrEqual(11);
      for (const required of ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "?"]) {
        expect(guide.testNums).toContain(required);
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

  it("includes MNN appendix special readings for ー歳 (20) and ー日 (14, 20, 24)", () => {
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
