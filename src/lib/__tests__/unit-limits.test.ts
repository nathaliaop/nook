import { describe, expect, it } from "vitest";
import { retireCompetingActiveUnits } from "@/lib/unit-limits";
import type { CurriculumUnit, UnitStatus } from "@/types/nook";

const UNITS: CurriculumUnit[] = [
  { id: "mnn-34", track: "mnn", language: "JP", sortOrder: 34, code: "L34", title: "L34", hiddenInV1: false },
  { id: "mnn-35", track: "mnn", language: "JP", sortOrder: 35, code: "L35", title: "L35", hiddenInV1: false },
  { id: "mnn-36", track: "mnn", language: "JP", sortOrder: 36, code: "L36", title: "L36", hiddenInV1: false },
  { id: "bkb-13", track: "bkb", language: "JP", sortOrder: 13, code: "BKB 13", title: "Ch 13", hiddenInV1: false },
  { id: "bkb-14", track: "bkb", language: "JP", sortOrder: 14, code: "BKB 14", title: "Ch 14", hiddenInV1: false },
  { id: "defi-3-u5", track: "defi", language: "FR", sortOrder: 5, code: "Défi 3 U5", title: "U5", hiddenInV1: false },
  { id: "defi-3-u6", track: "defi", language: "FR", sortOrder: 6, code: "Défi 3 U6", title: "U6", hiddenInV1: false },
];

describe("retireCompetingActiveUnits", () => {
  it("allows 1 MNN Sprint and 1 MNN Vocab simultaneously, retiring only the matching slot", () => {
    const unitStates: Record<string, UnitStatus> = {
      "mnn-34": "sprint",
      "mnn-35": "vocab_prep",
      "bkb-13": "sprint",
      "defi-3-u5": "sprint",
    };

    // Moving mnn-35 into Sprint retires mnn-34 Sprint -> maintenance, leaving BKB and Défi untouched
    const sprintRes = retireCompetingActiveUnits({
      units: UNITS,
      unitStates: { ...unitStates, "mnn-35": "sprint" },
      targetUnitId: "mnn-35",
      targetMode: "sprint",
      priorityLessonId: "mnn-34",
    });
    expect(sprintRes.retiredUnitIds).toEqual(["mnn-34"]);
    expect(sprintRes.nextUnitStates["mnn-34"]).toBe("maintenance");
    expect(sprintRes.nextUnitStates["mnn-35"]).toBe("sprint");
    expect(sprintRes.nextUnitStates["bkb-13"]).toBe("sprint");
    expect(sprintRes.nextUnitStates["defi-3-u5"]).toBe("sprint");
    expect(sprintRes.priorityCleared).toBe(true);

    // Moving mnn-36 into Vocab retires mnn-35 Vocab -> maintenance, leaving mnn-34 Sprint untouched
    const vocabRes = retireCompetingActiveUnits({
      units: UNITS,
      unitStates: { ...unitStates, "mnn-36": "vocab_prep" },
      targetUnitId: "mnn-36",
      targetMode: "vocab_prep",
    });
    expect(vocabRes.retiredUnitIds).toEqual(["mnn-35"]);
    expect(vocabRes.nextUnitStates["mnn-35"]).toBe("maintenance");
    expect(vocabRes.nextUnitStates["mnn-34"]).toBe("sprint");
  });

  it("retires previous Kanji (BKB) Sprint when starting a new BKB Sprint", () => {
    const res = retireCompetingActiveUnits({
      units: UNITS,
      unitStates: { "bkb-13": "sprint", "bkb-14": "sprint", "mnn-34": "sprint" },
      targetUnitId: "bkb-14",
      targetMode: "sprint",
    });
    expect(res.retiredUnitIds).toEqual(["bkb-13"]);
    expect(res.nextUnitStates["bkb-13"]).toBe("maintenance");
    expect(res.nextUnitStates["mnn-34"]).toBe("sprint");
  });

  it("enforces 1 active Défi Sprint across both different units and sibling sub-lessons", () => {
    // Switching from defi-3-u5 sub-lesson 2 to defi-3-u6 sub-lesson 0
    const crossUnit = retireCompetingActiveUnits({
      units: UNITS,
      unitStates: { "defi-3-u5": "sprint", "defi-3-u6": "sprint" },
      targetUnitId: "defi-3-u6",
      targetMode: "sprint",
      targetDefiLessonIndex: 0,
      defiSprintLessons: { "defi-3-u5": [2], "defi-3-u6": [0] },
      priorityLessonId: "defi-3-u5:2",
    });
    expect(crossUnit.retiredUnitIds).toEqual(["defi-3-u5"]);
    expect(crossUnit.nextUnitStates["defi-3-u5"]).toBe("maintenance");
    expect(crossUnit.nextDefiSprintLessons).toEqual({ "defi-3-u6": [0] });
    expect(crossUnit.priorityCleared).toBe(true);

    // Switching from sub-lesson 0 to sub-lesson 1 inside the same Défi unit
    const sameUnit = retireCompetingActiveUnits({
      units: UNITS,
      unitStates: { "defi-3-u6": "sprint" },
      targetUnitId: "defi-3-u6",
      targetMode: "sprint",
      targetDefiLessonIndex: 1,
      defiSprintLessons: { "defi-3-u6": [0, 1] },
      priorityLessonId: "defi-3-u6:0",
    });
    expect(sameUnit.retiredUnitIds).toEqual([]);
    expect(sameUnit.nextDefiSprintLessons).toEqual({ "defi-3-u6": [1] });
    expect(sameUnit.defiSprintLessonsChanged).toBe(true);
    expect(sameUnit.priorityCleared).toBe(true);
  });

  it("preserves vocab_prep status on a retired Défi unit that still has vocab prep sub-lessons", () => {
    const res = retireCompetingActiveUnits({
      units: UNITS,
      unitStates: { "defi-3-u5": "sprint", "defi-3-u6": "sprint" },
      targetUnitId: "defi-3-u6",
      targetMode: "sprint",
      targetDefiLessonIndex: 0,
      defiSprintLessons: { "defi-3-u5": [1], "defi-3-u6": [0] },
      defiVocabPrepLessons: { "defi-3-u5": [0] },
    });
    expect(res.retiredUnitIds).toEqual(["defi-3-u5"]);
    expect(res.nextUnitStates["defi-3-u5"]).toBe("vocab_prep");
    expect(res.nextDefiSprintLessons).toEqual({ "defi-3-u6": [0] });
  });

  it("enforces 1 active Défi Vocab Prep slot without retiring the active Défi Sprint", () => {
    const res = retireCompetingActiveUnits({
      units: UNITS,
      unitStates: { "defi-3-u5": "sprint", "defi-3-u6": "vocab_prep" },
      targetUnitId: "defi-3-u6",
      targetMode: "vocab_prep",
      targetDefiLessonIndex: 1,
      defiSprintLessons: { "defi-3-u5": [2] },
      defiVocabPrepLessons: { "defi-3-u5": [0], "defi-3-u6": [1] },
      priorityLessonId: "defi-3-u5:0",
    });
    expect(res.nextUnitStates["defi-3-u5"]).toBe("sprint");
    expect(res.nextDefiSprintLessons).toEqual({ "defi-3-u5": [2] });
    expect(res.nextDefiVocabPrepLessons).toEqual({ "defi-3-u6": [1] });
    expect(res.defiVocabPrepLessonsChanged).toBe(true);
    expect(res.priorityCleared).toBe(true);

    // Retiring a sibling sprint must NOT clear priority on a surviving vocab_prep sub-lesson
    const keepStar = retireCompetingActiveUnits({
      units: UNITS,
      unitStates: { "defi-3-u5": "sprint", "defi-3-u6": "sprint" },
      targetUnitId: "defi-3-u6",
      targetMode: "sprint",
      targetDefiLessonIndex: 0,
      defiSprintLessons: { "defi-3-u5": [2], "defi-3-u6": [0] },
      defiVocabPrepLessons: { "defi-3-u5": [0] },
      priorityLessonId: "defi-3-u5:0",
    });
    expect(keepStar.nextUnitStates["defi-3-u5"]).toBe("vocab_prep");
    expect(keepStar.priorityCleared).toBe(false);
  });
});
