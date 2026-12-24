import { describe, expect, it } from "vitest";
import { CURRICULUM_UNITS, SEED_STUDY_ITEMS } from "@/data/curriculum-seed";
import {
  buildDefiLessonHref,
  buildLockedDefiItemIdSet,
  computeDefiSubLessonModeChange,
  computeDefiSubLessonToggle,
  decodeDefiLessonsFromDb,
  encodeDefiLessonsForDb,
  findDefiSubLessonForItem,
  findDefiSubLessonIndexByLabel,
  formatDefiLessonTitle,
  getDefiSprintLessonIndices,
  getDefiSubLessonCount,
  getDefiSubLessons,
  getDefiSubLessonStatus,
  getUnlockedDefiLessonIndices,
  resolveDefiSubLessonIndex,
} from "@/lib/defi-lessons";
import {
  buildStudyQueue,
  createInitialReviewState,
  getDefiSubLessonMasteryStats,
  getUnitMasteryStats,
  gradeBinaryReview,
  isStudyStreamExcludedType,
  SPRINT_MASTERY_THRESHOLD,
} from "@/lib/fsrs";
import { applyRepUndo, type RepUndoSnapshot } from "@/lib/undo";
import { loadStudyItemPtOverlays, localizeStudyItem } from "@/i18n/localize";
import type { ClozePayload, NookStoreState, ReviewState, UnitStatus } from "@/types/nook";

describe("Défi grammar-point lesson structure", () => {
  it("maps every Défi unit (1–3) cleanly onto its 4 real grammar-point lessons with zero generic Dossier rows and 100% item coverage", () => {
    const defiUnits = CURRICULUM_UNITS.filter((u) => u.track === "defi").sort(
      (a, b) => a.sortOrder - b.sortOrder
    );
    expect(defiUnits).toHaveLength(25);

    const allLessonNumbers: number[] = [];
    for (const unit of defiUnits) {
      const unitItems = SEED_STUDY_ITEMS.filter(
        (i) => i.unitId === unit.id && !isStudyStreamExcludedType(i.exerciseType)
      );
      const expectedCount = getDefiSubLessonCount(unit.id);
      expect(expectedCount, `${unit.id} should have 3–4 real Construire lessons`).toBeGreaterThanOrEqual(3);
      expect(expectedCount, `${unit.id} should have 3–4 real Construire lessons`).toBeLessThanOrEqual(4);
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
    expect(allLessonNumbers).toEqual(Array.from({ length: allLessonNumbers.length }, (_, i) => i + 1));
    expect(allLessonNumbers).toHaveLength(96);
  });

  it("assigns all Défi 3 U6 reported-speech cards (including defi36-transform-5) to L86", () => {
    const unitItems = SEED_STUDY_ITEMS.filter(
      (i) => i.unitId === "defi-3-6" && !isStudyStreamExcludedType(i.exerciseType)
    );
    const subLessons = getDefiSubLessons("defi-3-6", unitItems);
    expect(subLessons).toHaveLength(3);
    const l86Ids = new Set(subLessons[2].itemIds);
    for (const id of [
      "defi36-produce-1",
      "defi36-transform-1",
      "defi36-transform-2",
      "defi36-transform-3",
      "defi36-transform-4",
      "defi36-transform-5",
      "defi36-cloze-time",
      "defi36-transform-6",
      "defi36-nuance-2",
      "defi36-nuance-3",
      "defi36-nuance-4",
      "defi36-nuance-5",
    ]) {
      expect(l86Ids.has(id), `${id} should be assigned to defi-3-6 sub-lesson 2 (L86)`).toBe(true);
    }
  });

  it("preserves full unlock for existing studied Défi units and clamps out-of-range indices cleanly", () => {
    // defi-3-6 has 3 merged Construire grammar-point lessons; defi-3-8 has 4
    expect(getUnlockedDefiLessonIndices("defi-3-6", "sprint", undefined)).toEqual([0, 1, 2]);
    expect(getUnlockedDefiLessonIndices("defi-3-6", "maintenance", {})).toEqual([0, 1, 2]);
    expect(getUnlockedDefiLessonIndices("defi-3-6", "locked", undefined)).toEqual([]);
    // Out-of-range / legacy indices clamp cleanly without losing progress
    expect(getUnlockedDefiLessonIndices("defi-3-6", "sprint", { "defi-3-6": [0, 1, 5] })).toEqual([0, 1, 2]);
    expect(getUnlockedDefiLessonIndices("defi-3-6", "sprint", { "defi-3-6": [5] })).toEqual([2]);
    expect(getUnlockedDefiLessonIndices("defi-3-8", "sprint", undefined)).toEqual([0, 1, 2, 3]);
  });

  it("toggles individual grammar-point lessons cleanly across locked, partial, and full states", () => {
    // defi-3-6 has 3 lessons: [0, 1, 2]
    const s1 = computeDefiSubLessonToggle({
      unitId: "defi-3-6",
      lessonIndex: 0,
      checked: true,
      currentStatus: "locked",
      currentDefiUnlockedLessons: undefined,
    });
    expect(s1.nextStatus).toBe("sprint");
    expect(s1.nextDefiUnlockedLessons["defi-3-6"]).toEqual([0]);

    // Checking the remaining lessons 1 and 2 completes all 3/3 lessons -> partial entry cleared
    const s1b = computeDefiSubLessonToggle({
      unitId: "defi-3-6",
      lessonIndex: 1,
      checked: true,
      currentStatus: s1.nextStatus,
      currentDefiUnlockedLessons: s1.nextDefiUnlockedLessons,
      currentDefiSprintLessons: s1.nextDefiSprintLessons,
    });
    const s2 = computeDefiSubLessonToggle({
      unitId: "defi-3-6",
      lessonIndex: 2,
      checked: true,
      currentStatus: s1b.nextStatus,
      currentDefiUnlockedLessons: s1b.nextDefiUnlockedLessons,
      currentDefiSprintLessons: s1b.nextDefiSprintLessons,
    });
    expect(s2.nextStatus).toBe("sprint");
    expect(s2.nextDefiUnlockedLessons["defi-3-6"]).toBeUndefined();

    // Unchecking lesson 2 from full -> partial [0, 1]
    const s3 = computeDefiSubLessonToggle({
      unitId: "defi-3-6",
      lessonIndex: 2,
      checked: false,
      currentStatus: "sprint",
      currentDefiUnlockedLessons: s2.nextDefiUnlockedLessons,
      currentDefiSprintLessons: s2.nextDefiSprintLessons,
    });
    expect(s3.nextStatus).toBe("sprint");
    expect(s3.nextDefiUnlockedLessons["defi-3-6"]).toEqual([0, 1]);

    // Unchecking the last remaining lesson [0] -> locked and cleared
    const s4 = computeDefiSubLessonToggle({
      unitId: "defi-3-6",
      lessonIndex: 0,
      checked: false,
      currentStatus: "sprint",
      currentDefiUnlockedLessons: { "defi-3-6": [0] },
    });
    expect(s4.nextStatus).toBe("locked");
    expect(s4.nextDefiUnlockedLessons["defi-3-6"]).toBeUndefined();
    expect(s4.nextDefiSprintLessons["defi-3-6"]).toBeUndefined();
  });

  it("supports independent Sprint and Maintenance modes per Défi sub-lesson (e.g. only L84 in Sprint inside Défi 3 U5)", () => {
    // Start with all 4 lessons of defi-3-5 (L81..L84) in maintenance
    const putL84InSprint = computeDefiSubLessonModeChange({
      unitId: "defi-3-5",
      lessonIndex: 3, // L84
      mode: "sprint",
      currentStatus: "maintenance",
      currentDefiUnlockedLessons: undefined,
      currentDefiSprintLessons: undefined,
    });
    expect(putL84InSprint.nextStatus).toBe("sprint");
    expect(putL84InSprint.nextDefiSprintLessons).toEqual({ "defi-3-5": [3] });

    // Verify each sub-lesson's individual effective status
    expect(
      getDefiSubLessonStatus("defi-3-5", 0, putL84InSprint.nextStatus, undefined, putL84InSprint.nextDefiSprintLessons)
    ).toBe("maintenance");
    expect(
      getDefiSubLessonStatus("defi-3-5", 1, putL84InSprint.nextStatus, undefined, putL84InSprint.nextDefiSprintLessons)
    ).toBe("maintenance");
    expect(
      getDefiSubLessonStatus("defi-3-5", 2, putL84InSprint.nextStatus, undefined, putL84InSprint.nextDefiSprintLessons)
    ).toBe("maintenance");
    expect(
      getDefiSubLessonStatus("defi-3-5", 3, putL84InSprint.nextStatus, undefined, putL84InSprint.nextDefiSprintLessons)
    ).toBe("sprint");
    expect(
      getDefiSprintLessonIndices("defi-3-5", putL84InSprint.nextStatus, undefined, putL84InSprint.nextDefiSprintLessons)
    ).toEqual([3]);

    // Switching L84 back to maintenance graduates the unit cleanly to maintenance with no leftover override
    const graduateL84 = computeDefiSubLessonModeChange({
      unitId: "defi-3-5",
      lessonIndex: 3,
      mode: "maintenance",
      currentStatus: putL84InSprint.nextStatus,
      currentDefiUnlockedLessons: undefined,
      currentDefiSprintLessons: putL84InSprint.nextDefiSprintLessons,
    });
    expect(graduateL84.nextStatus).toBe("maintenance");
    expect(graduateL84.nextDefiSprintLessons["defi-3-5"]).toBeUndefined();

    // Checking a brand-new lesson inside a unit whose earlier lessons are in Maintenance puts ONLY the new lesson into Sprint
    const unlockL84 = computeDefiSubLessonToggle({
      unitId: "defi-3-5",
      lessonIndex: 3,
      checked: true,
      currentStatus: "maintenance",
      currentDefiUnlockedLessons: { "defi-3-5": [0, 1, 2] },
      currentDefiSprintLessons: undefined,
    });
    expect(unlockL84.nextStatus).toBe("sprint");
    expect(unlockL84.nextDefiUnlockedLessons["defi-3-5"]).toBeUndefined();
    expect(unlockL84.nextDefiSprintLessons["defi-3-5"]).toEqual([3]);
  });

  it("prioritizes only Sprint Défi sub-lessons in buildStudyQueue and tracks independent sub-lesson mastery", () => {
    const now = new Date("2026-11-29T12:00:00Z");
    const unitId = "defi-3-5";
    const unitItems = SEED_STUDY_ITEMS.filter(
      (i) => i.unitId === unitId && !isStudyStreamExcludedType(i.exerciseType)
    );
    const subLessons = getDefiSubLessons(unitId, unitItems);
    expect(subLessons[3].code).toBe("L83");

    // Put ONLY L52 (index 3) in Sprint; L49-L51 stay in Maintenance with reviewed due dates in the future
    const unitStates: Record<string, UnitStatus> = { [unitId]: "sprint" };
    const defiSprintLessons = { [unitId]: [3] };
    const futureReviewStates: Record<string, ReviewState> = {};
    for (const sub of subLessons.slice(0, 3)) {
      for (const id of sub.itemIds) {
        const rev = createInitialReviewState(id, { isBacklogTrickle: false, now });
        rev.fsrsCard.due = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
        futureReviewStates[id] = rev;
      }
    }

    const queue = buildStudyQueue({
      units: CURRICULUM_UNITS,
      unitStates,
      items: unitItems,
      reviewStates: futureReviewStates,
      langFilter: "FR",
      defiSprintLessons,
      now,
    });
    // Only L52 Sprint items should be due right now (L49-L51 are reviewed Maintenance scheduled next week)
    expect(new Set(queue.map((i) => i.id))).toEqual(new Set(subLessons[3].itemIds));

    // When L49-L51 are unreviewed Maintenance trickle cards, L52 Sprint weaves 2:1 with Maintenance
    const trickleQueue = buildStudyQueue({
      units: CURRICULUM_UNITS,
      unitStates,
      items: unitItems,
      reviewStates: {},
      langFilter: "FR",
      defiSprintLessons,
      now,
    });
    const l52Ids = new Set(subLessons[3].itemIds);
    expect(l52Ids.has(trickleQueue[0].id)).toBe(true);
    expect(l52Ids.has(trickleQueue[1].id)).toBe(true);
    expect(l52Ids.has(trickleQueue[2].id)).toBe(false);

    // Mastering all items in L52 completes ONLY L52's sub-lesson mastery stats
    const masteredReviews: Record<string, ReviewState> = { ...futureReviewStates };
    for (const id of subLessons[3].itemIds) {
      let rev: ReviewState | undefined;
      for (let k = 0; k < SPRINT_MASTERY_THRESHOLD; k++) {
        rev = gradeBinaryReview(rev, id, true, { now });
      }
      masteredReviews[id] = rev!;
    }
    const l52Stats = getDefiSubLessonMasteryStats(unitId, 3, unitItems, masteredReviews, {
      aiEnabled: true,
    });
    expect(l52Stats.isComplete).toBe(true);
    expect(l52Stats.mastered).toBe(subLessons[3].itemIds.length);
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

  it("encodes and decodes defiUnlockedLessons and defiSprintLessons cleanly for zero-migration Supabase sync", () => {
    const encoded = encodeDefiLessonsForDb({ "defi-3-6": [0] }, { "defi-3-5": [3] });
    expect(encoded).toEqual({
      "defi-3-6": [0],
      __sprint: { "defi-3-5": [3] },
    });

    const decoded = decodeDefiLessonsFromDb(encoded);
    expect(decoded.defiUnlockedLessons).toEqual({ "defi-3-6": [0] });
    expect(decoded.defiSprintLessons).toEqual({ "defi-3-5": [3] });

    // Backward-compatible with legacy payloads without __sprint
    const legacy = decodeDefiLessonsFromDb({ "defi-3-6": [0, 1] });
    expect(legacy.defiUnlockedLessons).toEqual({ "defi-3-6": [0, 1] });
    expect(legacy.defiSprintLessons).toBeUndefined();
  });

  it("reverts defiSprintLessons cleanly on Undo when a Défi sub-lesson graduates", () => {
    const baseState: NookStoreState = {
      unitStates: { "defi-3-5": "sprint" },
      reviewStates: {},
      dailyEffort: { studyDate: "2026-11-29", effortPoints: 1, dailyStageAwarded: false },
      gardenActive: { speciesId: "camellia", language: "FR", stage: 0 },
      gardenBlooms: [],
      compositions: [],
      settings: {
        theme: "dark",
        uiLocale: "en",
        showAllLang: true,
        autoGuidedKanji: true,
        autoPlayAudio: false,
        tripModeStartedAt: null,
        essayCredits: 1,
        essayNextCreditAt: "2026-12-06T00:00:00Z",
        lastDocsSyncedAt: null,
        defiSprintLessons: { "defi-3-5": [0, 1, 2] },
      },
      extraItems: [],
    };
    const snap: RepUndoSnapshot = {
      itemId: "defi-3-5-v1",
      unitId: "defi-3-5",
      isRight: true,
      createdAtMs: Date.now(),
      prevReviewState: undefined,
      prevUnitStatus: "sprint",
      prevDailyEffort: { studyDate: "2026-11-29", effortPoints: 0, dailyStageAwarded: false },
      prevGardenActive: { speciesId: "camellia", language: "FR", stage: 0 },
      prevGardenBlooms: [],
      createdGraduationBloomId: "bloom-1",
      prevDefiSprintLessons: null,
    };

    const reverted = applyRepUndo(baseState, snap);
    expect(reverted.settings.defiSprintLessons).toBeUndefined();
    expect(reverted.unitStates["defi-3-5"]).toBe("sprint");
  });

  it("resolves per-lesson Défi recap indices, matches related grammar labels, and formats lesson URLs cleanly", () => {
    // Explicit valid ?lesson= param wins
    expect(resolveDefiSubLessonIndex("defi-3-6", "2")).toBe(2);
    expect(resolveDefiSubLessonIndex("defi-3-6", "0")).toBe(0);

    // Out-of-range or invalid ?lesson= falls back to sprint, then unlocked, then 0
    expect(
      resolveDefiSubLessonIndex("defi-3-6", "99", {
        unitStatus: "sprint",
        defiUnlockedLessons: { "defi-3-6": [1, 2] },
        defiSprintLessons: { "defi-3-6": [2] },
      })
    ).toBe(2);
    expect(
      resolveDefiSubLessonIndex("defi-3-6", null, {
        unitStatus: "maintenance",
        defiUnlockedLessons: { "defi-3-6": [1, 3] },
      })
    ).toBe(1);
    expect(resolveDefiSubLessonIndex("defi-3-6", null)).toBe(0);

    // Matches relatedLessons / essay nudge labels onto the exact Défi sub-lesson
    expect(findDefiSubLessonIndexByLabel("defi-3-2", "Subjonctif présent")).toBeTypeOf("number");
    expect(findDefiSubLessonIndexByLabel("defi-2-3", "Pronom EN")).toBeTypeOf("number");
    expect(findDefiSubLessonIndexByLabel("mnn-33", "Imperative")).toBeNull();

    // Builds clean per-lesson hrefs
    expect(buildDefiLessonHref("defi-3-6", 2)).toBe("/lessons/defi-3-6?lesson=2");
    expect(buildDefiLessonHref("defi-3-6", 1, { from: "essays" })).toBe(
      "/lessons/defi-3-6?lesson=1&from=essays"
    );
    expect(buildDefiLessonHref("mnn-33", null, { from: "essays" })).toBe(
      "/lessons/mnn-33?from=essays"
    );

    // Formats single-lesson title as just the grammar point (matching MNN style)
    const unit = CURRICULUM_UNITS.find((u) => u.id === "defi-3-6")!;
    const subLessons = getDefiSubLessons(
      unit.id,
      SEED_STUDY_ITEMS.filter((i) => i.unitId === unit.id)
    );
    const title = formatDefiLessonTitle(unit.title, subLessons[0], "en");
    expect(title).toBe("La forme passive (être + participe passé + par / de)");
    expect(title.startsWith("À consommer avec modération")).toBe(false);
  });

  it("supports 4-stage per-sub-lesson vocab_prep -> sprint -> maintenance -> locked progression on Défi", () => {
    const unitId = "defi-3-5";
    const now = new Date("2026-11-29T12:00:00Z");
    const unitItems = SEED_STUDY_ITEMS.filter(
      (i) => i.unitId === unitId && !isStudyStreamExcludedType(i.exerciseType)
    );
    const subLessons = getDefiSubLessons(unitId, unitItems);

    // 1. Check sub-lesson 0 with initialMode "vocab_prep"
    const step1 = computeDefiSubLessonToggle({
      unitId,
      lessonIndex: 0,
      checked: true,
      initialMode: "vocab_prep",
      currentStatus: "locked",
    });
    expect(step1.nextStatus).toBe("vocab_prep");
    expect(step1.nextDefiUnlockedLessons[unitId]).toEqual([0]);
    expect(
      getDefiSubLessonStatus(
        unitId,
        0,
        step1.nextStatus,
        step1.nextDefiUnlockedLessons,
        step1.nextDefiSprintLessons,
        step1.nextDefiVocabPrepLessons
      )
    ).toBe("vocab_prep");
    expect(
      getDefiSubLessonStatus(
        unitId,
        1,
        step1.nextStatus,
        step1.nextDefiUnlockedLessons,
        step1.nextDefiSprintLessons,
        step1.nextDefiVocabPrepLessons
      )
    ).toBe("locked");

    // Queue in vocab_prep includes ONLY vocab items from sub-lesson 0
    const vocabQueue = buildStudyQueue({
      units: CURRICULUM_UNITS,
      unitStates: { [unitId]: step1.nextStatus },
      items: unitItems,
      reviewStates: {},
      langFilter: "FR",
      defiUnlockedLessons: step1.nextDefiUnlockedLessons,
      defiSprintLessons: step1.nextDefiSprintLessons,
      defiVocabPrepLessons: step1.nextDefiVocabPrepLessons,
      now,
    });
    const sub0Set = new Set(subLessons[0].itemIds);
    const expectedSub0Vocab = unitItems.filter(
      (i) => sub0Set.has(i.id) && i.exerciseType === "vocab"
    );
    expect(vocabQueue.length).toBe(expectedSub0Vocab.length);
    expect(vocabQueue.every((i) => i.exerciseType === "vocab" && sub0Set.has(i.id))).toBe(true);

    // 2. Check sub-lesson 1 in vocab_prep while flipping sub-lesson 0 to sprint
    const step2 = computeDefiSubLessonToggle({
      unitId,
      lessonIndex: 1,
      checked: true,
      initialMode: "vocab_prep",
      currentStatus: step1.nextStatus,
      currentDefiUnlockedLessons: step1.nextDefiUnlockedLessons,
      currentDefiSprintLessons: step1.nextDefiSprintLessons,
      currentDefiVocabPrepLessons: step1.nextDefiVocabPrepLessons,
    });
    const step3 = computeDefiSubLessonModeChange({
      unitId,
      lessonIndex: 0,
      mode: "sprint",
      currentStatus: step2.nextStatus,
      currentDefiUnlockedLessons: step2.nextDefiUnlockedLessons,
      currentDefiSprintLessons: step2.nextDefiSprintLessons,
      currentDefiVocabPrepLessons: step2.nextDefiVocabPrepLessons,
    });
    expect(step3.nextStatus).toBe("sprint");
    expect(
      getDefiSubLessonStatus(
        unitId,
        0,
        step3.nextStatus,
        step2.nextDefiUnlockedLessons,
        step3.nextDefiSprintLessons,
        step3.nextDefiVocabPrepLessons
      )
    ).toBe("sprint");
    expect(
      getDefiSubLessonStatus(
        unitId,
        1,
        step3.nextStatus,
        step2.nextDefiUnlockedLessons,
        step3.nextDefiSprintLessons,
        step3.nextDefiVocabPrepLessons
      )
    ).toBe("vocab_prep");

    // 3. Graduate sub-lesson 0 to maintenance -> sub-lesson 1 remains vocab_prep
    const step4 = computeDefiSubLessonModeChange({
      unitId,
      lessonIndex: 0,
      mode: "maintenance",
      currentStatus: step3.nextStatus,
      currentDefiUnlockedLessons: step2.nextDefiUnlockedLessons,
      currentDefiSprintLessons: step3.nextDefiSprintLessons,
      currentDefiVocabPrepLessons: step3.nextDefiVocabPrepLessons,
    });
    expect(step4.nextStatus).toBe("vocab_prep");
    expect(
      getDefiSubLessonStatus(
        unitId,
        0,
        step4.nextStatus,
        step2.nextDefiUnlockedLessons,
        step4.nextDefiSprintLessons,
        step4.nextDefiVocabPrepLessons
      )
    ).toBe("maintenance");
    expect(
      getDefiSubLessonStatus(
        unitId,
        1,
        step4.nextStatus,
        step2.nextDefiUnlockedLessons,
        step4.nextDefiSprintLessons,
        step4.nextDefiVocabPrepLessons
      )
    ).toBe("vocab_prep");
  });

  it("places notes-fr-transform-si-passe in Défi 3 U9 (conditionnel passé) rather than Défi 3 U3 (L75 conditionnel présent)", () => {
    const item = SEED_STUDY_ITEMS.find((i) => i.id === "notes-fr-transform-si-passe");
    expect(item).toBeDefined();
    expect(item!.unitId).toBe("defi-3-9");

    const u9Items = SEED_STUDY_ITEMS.filter((i) => i.unitId === "defi-3-9");
    const sub = findDefiSubLessonForItem("defi-3-9", "notes-fr-transform-si-passe", u9Items);
    expect(sub).not.toBeNull();
    expect(sub!.index).toBe(0);
    expect(sub!.code).toBe("L94");
    expect(sub!.topic).toMatch(/conditionnel passé/i);

    const u3Items = SEED_STUDY_ITEMS.filter((i) => i.unitId === "defi-3-3");
    expect(u3Items.some((i) => i.id === "notes-fr-transform-si-passe")).toBe(false);
  });

  it("serves defi31-transform-2 (envisager de) as a Cloze card mapped to Défi 3 U1 L67 with PT overlay and Cloze variants", async () => {
    await loadStudyItemPtOverlays();
    const item = SEED_STUDY_ITEMS.find((i) => i.id === "defi31-transform-2");
    expect(item).toBeDefined();
    expect(item!.unitId).toBe("defi-3-1");
    expect(item!.exerciseType).toBe("cloze");
    expect(item!.isQuickEligible).toBe(false);

    const payload = item!.payload as ClozePayload;
    expect(payload.before).toBe("J’");
    expect(payload.baseVerb).toBe("envisager");
    expect(payload.acceptedAnswers).toContain("envisage de");
    expect(payload.variants?.length).toBeGreaterThanOrEqual(2);
    expect(payload.variants?.[0]?.acceptedAnswers).toContain("envisageons d’ouvrir");
    expect(payload.variants?.[1]?.acceptedAnswers).toContain("envisage de");

    const localizedPt = localizeStudyItem(item!, "pt");
    const ptPayload = localizedPt.payload as ClozePayload;
    expect(ptPayload.cue).toMatch(/plano futuro/i);
    expect(ptPayload.cue).not.toMatch(/envisager de/i);

    const u1Items = SEED_STUDY_ITEMS.filter((i) => i.unitId === "defi-3-1");
    const sub = findDefiSubLessonForItem("defi-3-1", "defi31-transform-2", u1Items);
    expect(sub).not.toBeNull();
    expect(sub!.index).toBe(2);
    expect(sub!.code).toBe("L67");
    expect(sub!.topic).toMatch(/envisager de/i);
  });
});


