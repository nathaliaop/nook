import { describe, expect, it } from "vitest";
import { CURRICULUM_UNITS, SEED_STUDY_ITEMS } from "@/data/curriculum-seed";
import {
  buildLockedDefiItemIdSet,
  computeDefiSubLessonToggle,
  DEFI_SUB_LESSON_COUNT,
  getDefiSubLessons,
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

describe("Défi per-lesson sub-unit unlocking", () => {
  it("partitions every Défi unit (1–3) cleanly into 4 non-empty lessons covering 100% of active items", () => {
    const defiUnits = CURRICULUM_UNITS.filter((u) => u.track === "defi").sort(
      (a, b) => a.sortOrder - b.sortOrder
    );
    expect(defiUnits).toHaveLength(25);

    const allLessonNumbers: number[] = [];
    for (const unit of defiUnits) {
      const unitItems = SEED_STUDY_ITEMS.filter(
        (i) => i.unitId === unit.id && !isStudyStreamExcludedType(i.exerciseType)
      );
      const subLessons = getDefiSubLessons(unit.id, unitItems);
      expect(subLessons).toHaveLength(DEFI_SUB_LESSON_COUNT);

      const seen = new Set<string>();
      for (const sub of subLessons) {
        allLessonNumbers.push(sub.globalLessonNumber);
        expect(sub.code).toBe(`L${sub.globalLessonNumber}`);
        expect(sub.itemIds.length, `${unit.id} lesson ${sub.index} should not be empty`).toBeGreaterThan(0);
        for (const id of sub.itemIds) {
          expect(seen.has(id), `Duplicate item ${id} in ${unit.id}`).toBe(false);
          seen.add(id);
        }
      }
      expect(seen.size).toBe(unitItems.length);
    }
    expect(allLessonNumbers).toEqual(Array.from({ length: 100 }, (_, i) => i + 1));
  });

  it("preserves full unlock for existing studied Défi units with no partial override", () => {
    expect(getUnlockedDefiLessonIndices("defi-3-6", "sprint", undefined)).toEqual([0, 1, 2, 3]);
    expect(getUnlockedDefiLessonIndices("defi-3-6", "maintenance", {})).toEqual([0, 1, 2, 3]);
    expect(getUnlockedDefiLessonIndices("defi-3-6", "locked", undefined)).toEqual([]);
  });

  it("toggles individual sub-lessons cleanly across locked, partial, and full states", () => {
    // Locked -> check lesson 0 => sprint with [0]
    const s1 = computeDefiSubLessonToggle({
      unitId: "defi-3-6",
      lessonIndex: 0,
      checked: true,
      currentStatus: "locked",
      currentDefiUnlockedLessons: undefined,
    });
    expect(s1.nextStatus).toBe("sprint");
    expect(s1.nextDefiUnlockedLessons["defi-3-6"]).toEqual([0]);

    // Partial [0] -> check lessons 1, 2, 3 => full unit (partial entry cleared)
    let state = s1;
    for (const idx of [1, 2, 3]) {
      state = computeDefiSubLessonToggle({
        unitId: "defi-3-6",
        lessonIndex: idx,
        checked: true,
        currentStatus: state.nextStatus,
        currentDefiUnlockedLessons: state.nextDefiUnlockedLessons,
      });
    }
    expect(state.nextStatus).toBe("sprint");
    expect(state.nextDefiUnlockedLessons["defi-3-6"]).toBeUndefined();

    // Full -> uncheck lesson 3 => [0, 1, 2]
    const s3 = computeDefiSubLessonToggle({
      unitId: "defi-3-6",
      lessonIndex: 3,
      checked: false,
      currentStatus: "sprint",
      currentDefiUnlockedLessons: state.nextDefiUnlockedLessons,
    });
    expect(s3.nextStatus).toBe("sprint");
    expect(s3.nextDefiUnlockedLessons["defi-3-6"]).toEqual([0, 1, 2]);

    // Single remaining lesson [0] -> uncheck => locked & cleared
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

    // Mastering all cards in Lesson 1 should NOT graduate the full unit while Lessons 2–4 remain locked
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
