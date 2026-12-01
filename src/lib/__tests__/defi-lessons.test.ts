import { describe, expect, it } from "vitest";
import { CURRICULUM_UNITS, SEED_STUDY_ITEMS } from "@/data/curriculum-seed";
import {
  buildLockedDefiItemIdSet,
  computeDefiSubLessonToggle,
  getDefiSubLessonCount,
  getDefiSubLessons,
  getTotalDefiLessonCount,
  getUnlockedDefiLessonIndices,
} from "@/lib/defi-lessons";
import {
  buildStudyQueue,
  getUnitMasteryStats,
  gradeBinaryReview,
  isStudyStreamExcludedType,
  SPRINT_MASTERY_THRESHOLD,
} from "@/lib/fsrs";
import type { ReviewState, UnitStatus } from "@/types/nook";

describe("Défi grammar-point lesson structure", () => {
  it("maps every Défi unit (2–3) cleanly onto its 4 real grammar-point lessons with zero generic Dossier rows and 100% item coverage", () => {
    const defiUnits = CURRICULUM_UNITS.filter((u) => u.track === "defi").sort(
      (a, b) => a.sortOrder - b.sortOrder
    );
    expect(defiUnits).toHaveLength(17);

    const allLessonNumbers: number[] = [];
    for (const unit of defiUnits) {
      const unitItems = SEED_STUDY_ITEMS.filter(
        (i) => i.unitId === unit.id && !isStudyStreamExcludedType(i.exerciseType)
      );
      const expectedCount = getDefiSubLessonCount(unit.id);
      expect(expectedCount, `${unit.id} should have 4 real Construire lessons`).toBe(4);
      const subLessons = getDefiSubLessons(unit.id, unitItems);
      expect(subLessons).toHaveLength(expectedCount);

      const seen = new Set<string>();
      for (const sub of subLessons) {
        allLessonNumbers.push(sub.globalLessonNumber);
        expect(sub.code).toBe(`L${sub.globalLessonNumber}`);
        // Every Défi lesson MUST have an actual grammar topic (no generic Dossier 1/2 filler rows)
        expect(sub.topic && sub.topic.trim().length > 0, `${unit.id} L${sub.globalLessonNumber} missing grammar topic`).toBe(true);
        expect(sub.itemIds.length, `${unit.id} lesson ${sub.index} should not be empty`).toBeGreaterThan(0);
        for (const id of sub.itemIds) {
          expect(seen.has(id), `Duplicate item ${id} in ${unit.id}`).toBe(false);
          seen.add(id);
        }
      }
      expect(seen.size).toBe(unitItems.length);
    }
    const total = getTotalDefiLessonCount();
    expect(total).toBe(68);
    expect(allLessonNumbers).toEqual(Array.from({ length: total }, (_, i) => i + 1));
  });

  it("preserves full unlock for existing studied Défi units and clamps out-of-range indices cleanly", () => {
    // Every Défi 2–3 unit has 4 real Construire grammar-point lessons
    expect(getUnlockedDefiLessonIndices("defi-3-6", "sprint", undefined)).toEqual([0, 1, 2, 3]);
    expect(getUnlockedDefiLessonIndices("defi-3-6", "maintenance", {})).toEqual([0, 1, 2, 3]);
    expect(getUnlockedDefiLessonIndices("defi-3-6", "locked", undefined)).toEqual([]);
    // Out-of-range indices clamp cleanly without losing progress
    expect(getUnlockedDefiLessonIndices("defi-3-6", "sprint", { "defi-3-6": [0, 1, 5] })).toEqual([0, 1, 3]);
    expect(getUnlockedDefiLessonIndices("defi-3-6", "sprint", { "defi-3-6": [5] })).toEqual([3]);
    expect(getUnlockedDefiLessonIndices("defi-3-8", "sprint", undefined)).toEqual([0, 1, 2, 3]);
  });

  it("toggles individual grammar-point lessons cleanly across locked, partial, and full states", () => {
    // defi-3-6 has 4 lessons: [0, 1, 2, 3]
    const s1 = computeDefiSubLessonToggle({
      unitId: "defi-3-6",
      lessonIndex: 0,
      checked: true,
      currentStatus: "locked",
      currentDefiUnlockedLessons: undefined,
    });
    expect(s1.nextStatus).toBe("sprint");
    expect(s1.nextDefiUnlockedLessons["defi-3-6"]).toEqual([0]);

    // Checking the remaining lessons 1, 2, 3 completes all 4/4 lessons -> partial entry cleared
    const s1b = computeDefiSubLessonToggle({
      unitId: "defi-3-6",
      lessonIndex: 1,
      checked: true,
      currentStatus: s1.nextStatus,
      currentDefiUnlockedLessons: s1.nextDefiUnlockedLessons,
    });
    const s1c = computeDefiSubLessonToggle({
      unitId: "defi-3-6",
      lessonIndex: 2,
      checked: true,
      currentStatus: s1b.nextStatus,
      currentDefiUnlockedLessons: s1b.nextDefiUnlockedLessons,
    });
    const s2 = computeDefiSubLessonToggle({
      unitId: "defi-3-6",
      lessonIndex: 3,
      checked: true,
      currentStatus: s1c.nextStatus,
      currentDefiUnlockedLessons: s1c.nextDefiUnlockedLessons,
    });
    expect(s2.nextStatus).toBe("sprint");
    expect(s2.nextDefiUnlockedLessons["defi-3-6"]).toBeUndefined();

    // Unchecking lesson 3 from full -> partial [0, 1, 2]
    const s3 = computeDefiSubLessonToggle({
      unitId: "defi-3-6",
      lessonIndex: 3,
      checked: false,
      currentStatus: "sprint",
      currentDefiUnlockedLessons: s2.nextDefiUnlockedLessons,
    });
    expect(s3.nextStatus).toBe("sprint");
    expect(s3.nextDefiUnlockedLessons["defi-3-6"]).toEqual([0, 1, 2]);

    // Unchecking the last remaining lesson [0] -> locked & cleared
    const s4 = computeDefiSubLessonToggle({
      unitId: "defi-3-6",
      lessonIndex: 0,
      checked: false,
      currentStatus: "sprint",
      currentDefiUnlockedLessons: { "defi-3-6": [0] },
    });
    expect(s4.nextStatus).toBe("locked");
    expect(s4.nextDefiUnlockedLessons["defi-3-6"]).toBeUndefined();
  });

  it("filters Study queue and mastery stats to checked Défi lessons and prevents premature graduation", () => {
    const now = new Date("2026-11-29T12:00:00Z");
    const unitId = "defi-3-6";
    const unitItems = SEED_STUDY_ITEMS.filter(
      (i) => i.unitId === unitId && !isStudyStreamExcludedType(i.exerciseType)
    );
    const subLessons = getDefiSubLessons(unitId, unitItems);
    const unitStates: Record<string, UnitStatus> = { [unitId]: "sprint" };
    const defiUnlockedLessons = { [unitId]: [0] };

    const lockedSet = buildLockedDefiItemIdSet(unitItems, unitStates, defiUnlockedLessons);
    expect(lockedSet.size).toBe(unitItems.length - subLessons[0].itemIds.length);

    const queue = buildStudyQueue({
      units: CURRICULUM_UNITS,
      unitStates,
      items: unitItems,
      reviewStates: {},
      langFilter: "FR",
      quickOnly: false,
      defiUnlockedLessons,
      now,
    });
    expect(new Set(queue.map((i) => i.id))).toEqual(new Set(subLessons[0].itemIds));

    // Mastering all cards in Lesson 1 should NOT graduate the full unit while Lesson 2 remains locked
    const reviews: Record<string, ReviewState> = {};
    for (const id of subLessons[0].itemIds) {
      let rev: ReviewState | undefined;
      for (let k = 0; k < SPRINT_MASTERY_THRESHOLD; k++) {
        rev = gradeBinaryReview(rev, id, true, { now });
      }
      reviews[id] = rev!;
    }
    const partialStats = getUnitMasteryStats(unitId, unitItems, reviews, {
      aiEnabled: true,
      defiUnlockedLessons,
    });
    expect(partialStats.mastered).toBe(subLessons[0].itemIds.length);
    expect(partialStats.total).toBe(subLessons[0].itemIds.length);
    expect(partialStats.isComplete).toBe(false);
  });
});
