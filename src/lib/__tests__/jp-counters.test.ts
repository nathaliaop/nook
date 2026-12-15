import { describe, expect, it } from "vitest";
import {
  getCounterClozeStep,
  getShuffledCounterOrder,
  isCounterClozeItem,
  JP_COUNTER_GUIDES,
  resolveCounterClozeProgress,
} from "@/data/jp-counters";
import { gradeBinaryReview } from "@/lib/fsrs";

describe("JP Counter Cloze progression", () => {
  it("resolves valid shuffled Cloze steps covering every test number without repeats across all 26 cards", () => {
    const ids = Object.keys(JP_COUNTER_GUIDES);
    expect(ids.length).toBe(26);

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

      const seenNums = new Set<string>();
      for (let i = 0; i < guide.testNums.length; i += 1) {
        const step = getCounterClozeStep(id, i, 0);
        expect(step).not.toBeNull();
        seenNums.add(step!.num);
        expect(step!.reading.length).toBeGreaterThan(0);
        expect(step!.acceptedAnswers).toContain(step!.reading);
        expect(step!.acceptedAnswers).toContain(step!.displayKanji);
        expect(step!.stepNumber).toBe(i + 1);
        expect(step!.totalSteps).toBe(guide.testNums.length);
      }
      expect(seenNums.size).toBe(guide.testNums.length);
      for (const expectedNum of guide.testNums) {
        expect(seenNums.has(expectedNum)).toBe(true);
      }
    }

    // Order is actually shuffled and changes across cycles
    const koId = "mnn-34-v-counter-ko-2ed";
    const koNums = JP_COUNTER_GUIDES[koId].testNums;
    const cycle0 = getShuffledCounterOrder(koId, koNums, 0);
    const cycle1 = getShuffledCounterOrder(koId, koNums, 1);
    expect(cycle0).not.toEqual(koNums);
    expect(cycle1).not.toEqual(cycle0);
  });

  it("includes MNN appendix special readings for ー歳, ー日, 百, and 千", () => {
    const findStepByNum = (id: string, num: string) => {
      const guide = JP_COUNTER_GUIDES[id];
      const order = getShuffledCounterOrder(id, guide.testNums, 0);
      const idx = order.indexOf(num);
      expect(idx).toBeGreaterThan(-1);
      return getCounterClozeStep(id, idx, 0);
    };

    expect(findStepByNum("mnn-1-v-years-old-18", "20")?.reading).toBe("はたち");

    const nichiId = "mnn-5-v-th-day-of-the-month--48";
    for (const [num, reading] of [
      ["14", "じゅうよっか"],
      ["20", "はつか"],
      ["24", "にじゅうよっか"],
    ] as const) {
      expect(findStepByNum(nichiId, num)?.reading).toBe(reading);
    }

    // Irregular hundreds and thousands
    expect(findStepByNum("mnn-3-v-hundred-34", "300")?.reading).toBe("さんびゃく");
    expect(findStepByNum("mnn-3-v-hundred-34", "600")?.reading).toBe("ろっぴゃく");
    expect(findStepByNum("mnn-3-v-hundred-34", "800")?.reading).toBe("はっぴゃく");

    expect(findStepByNum("mnn-3-v-thousand-35", "3000")?.reading).toBe("さんぜん");
    expect(findStepByNum("mnn-3-v-thousand-35", "8000")?.reading).toBe("はっせん");

    // 10個 accepts both じゅっこ and じっこ
    const ko10Step = findStepByNum("mnn-34-v-counter-ko-2ed", "10");
    expect(ko10Step?.acceptedAnswers).toContain("じゅっこ");
    expect(ko10Step?.acceptedAnswers).toContain("じっこ");
  });

  it("caps FSRS due interval to 1 day when capMaxIntervalDays is passed while cycling", () => {
    const now = new Date("2026-12-12T12:00:00Z");
    const rev = gradeBinaryReview(undefined, "mnn-34-v-counter-ko-2ed", true, {
      isBacklogTrickle: true,
      unitStatus: "maintenance",
      now,
      capMaxIntervalDays: 1,
    });
    const daysOut = (new Date(rev.fsrsCard.due).getTime() - now.getTime()) / 86_400_000;
    expect(daysOut).toBeLessThanOrEqual(1.01);
  });

  it("derives counter cloze step from synced reviewState so switching devices never repeats step 0", () => {
    const id = "mnn-34-v-counter-ko-2ed";
    // On a fresh device (no localStorage), 1 synced Right advances from step 0 (6 eggs) to step 1 (5 eggs)
    const afterOneRight = resolveCounterClozeProgress(id, {
      fsrsCard: { reps: 1 },
      lapseCount: 0,
    });
    expect(afterOneRight.stepIndex).toBe(1);
    expect(afterOneRight.cycleCount).toBe(0);
    expect(getCounterClozeStep(id, 0, 0)?.num).not.toBe(
      getCounterClozeStep(id, afterOneRight.stepIndex, afterOneRight.cycleCount)?.num
    );

    // Getting it Wrong (reps: 1, lapseCount: 1) keeps stepIndex at 0 so the missed number is re-tested
    const afterOneMiss = resolveCounterClozeProgress(id, {
      fsrsCard: { reps: 1 },
      lapseCount: 1,
    });
    expect(afterOneMiss.stepIndex).toBe(0);

    // Wrapping past all 11 numbers increments cycleCount and marks cycledOnce
    const wrapped = resolveCounterClozeProgress(id, {
      fsrsCard: { reps: 12 },
      lapseCount: 0,
    });
    expect(wrapped.stepIndex).toBe(1);
    expect(wrapped.cycleCount).toBe(1);
    expect(wrapped.cycledOnce).toBe(true);
  });
});
