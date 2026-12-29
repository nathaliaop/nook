import { describe, expect, it } from "vitest";
import {
  getCounterClozeStep,
  getShuffledCounterOrder,
  isCounterClozeItem,
  JP_COUNTER_GUIDES,
  resolveCounterClozeProgress,
} from "@/data/jp-counters";
import { buildStudyQueueDetailed, gradeBinaryReview } from "@/lib/fsrs";
import type { CurriculumUnit, StudyItem } from "@/types/nook";

describe("JP Counter Cloze progression", () => {
  it("resolves valid shuffled Cloze steps covering every test number without repeats across all 27 cards", () => {
    const ids = Object.keys(JP_COUNTER_GUIDES);
    expect(ids.length).toBe(27);
    expect(isCounterClozeItem("mnn-31-v-number-for-trains-ty-22")).toBe(true);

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

    // Years duration (年) vs age (歳) and hours duration (時間) vs clock time (時) stay distinct at a glance
    const sai7 = findStepByNum("mnn-1-v-years-old-18", "7");
    const nen7 = findStepByNum("mnn-11-v-year-s-45", "7");
    const ji7 = findStepByNum("mnn-4-v-o-clock-13", "7");
    const jikan7 = findStepByNum("mnn-11-v-hour-s-42", "7");
    expect(sai7?.hintEn).toBe("7 years old");
    expect(nen7?.hintEn).toBe("7 years (duration)");
    expect(sai7?.hintPt).toBe("7 anos de idade");
    expect(nen7?.hintPt).toBe("7 anos (duração)");
    expect(ji7?.hintPt).toBe("7 horas (relógio)");
    expect(jikan7?.hintEn).toBe("7 hours (duration)");
    expect(jikan7?.hintPt).toBe("7 horas (duração)");

    // Weeks duration (週間) and months duration (か月) also include (duration) / (duração)
    const shuukan1 = findStepByNum("mnn-11-v-week-s-43", "1");
    const shuukan7 = findStepByNum("mnn-11-v-week-s-43", "7");
    const shuukanQ = findStepByNum("mnn-11-v-week-s-43", "?");
    expect(shuukan1?.hintEn).toBe("1 week (duration)");
    expect(shuukan1?.hintPt).toBe("1 semana (duração)");
    expect(shuukan7?.hintEn).toBe("7 weeks (duration)");
    expect(shuukan7?.hintPt).toBe("7 semanas (duração)");
    expect(shuukanQ?.hintEn).toBe("how many weeks (duration)");
    expect(shuukanQ?.hintPt).toBe("quantas semanas (duração)");

    const kagetsu1 = findStepByNum("mnn-11-v-month-s-44", "1");
    const kagetsu7 = findStepByNum("mnn-11-v-month-s-44", "7");
    const kagetsuQ = findStepByNum("mnn-11-v-month-s-44", "?");
    expect(kagetsu1?.hintEn).toBe("1 month (duration)");
    expect(kagetsu1?.hintPt).toBe("1 mês (duração)");
    expect(kagetsu7?.hintEn).toBe("7 months (duration)");
    expect(kagetsu7?.hintPt).toBe("7 meses (duração)");
    expect(kagetsuQ?.hintEn).toBe("how many months (duration)");
    expect(kagetsuQ?.hintPt).toBe("quantos meses (duração)");

    // Calendar day (日) uses "day N" / "dia N" without mentioning "month"/"mês"
    const nichi8 = findStepByNum(nichiId, "8");
    expect(nichi8?.hintEn).toBe("day 8");
    expect(nichi8?.hintPt).toBe("dia 8");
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

  it("gently weaves up to 2 unseen unlocked Maintenance counters ahead of newer regular Maintenance trickle", () => {
    const units: CurriculumUnit[] = [
      {
        id: "mnn-11",
        language: "JP",
        track: "mnn",
        code: "MNN L11",
        title: "Counters",
        sortOrder: 11,
      },
      {
        id: "mnn-33",
        language: "JP",
        track: "mnn",
        code: "MNN L33",
        title: "Imperative",
        sortOrder: 33,
      },
    ];
    const makeVocab = (id: string, unitId: string): StudyItem => ({
      id,
      unitId,
      language: "JP",
      exerciseType: "vocab",
      isQuickEligible: true,
      payload: {
        word: id,
        reading: id,
        meaning: id,
        contextSentence: id,
        exampleSentence: id,
        exampleEnglish: id,
      },
    });
    const items: StudyItem[] = [
      makeVocab("mnn-33-regular-1", "mnn-33"),
      makeVocab("mnn-33-regular-2", "mnn-33"),
      makeVocab("mnn-11-v-people-counter-17", "mnn-11"),
      makeVocab("mnn-11-v-counter-for-flat-obj-19", "mnn-11"),
      makeVocab("mnn-11-v-counter-for-machines-18", "mnn-11"),
    ];

    const { queue } = buildStudyQueueDetailed({
      items,
      units,
      unitStates: { "mnn-11": "maintenance", "mnn-33": "maintenance" },
      reviewStates: {},
      langFilter: "JP",
    });

    expect(queue.map((item) => item.id)).toEqual([
      "mnn-11-v-people-counter-17",
      "mnn-11-v-counter-for-flat-obj-19",
      "mnn-33-regular-1",
      "mnn-33-regular-2",
      "mnn-11-v-counter-for-machines-18",
    ]);
  });
});
