import { createEmptyCard, State } from "ts-fsrs";
import { describe, expect, it } from "vitest";
import {
  buildStudyQueue,
  buildStudyQueueDetailed,
  canStartTomorrowEarly,
  computeCardLifecycleStats,
  createInitialReviewState,
  getBrasiliaHour,
  getUnitMasteryStats,
  getWeakSpots,
  gradeBinaryReview,
  hydrateCard,
  isCardDueNow,
  LESSON_ROOTED_THRESHOLD,
  previousIsoDate,
  resolveActiveStudyQueue,
  resolveEffectiveStudyDate,
  shiftReviewsForTripResume,
  SPRINT_MASTERY_THRESHOLD,
  stabilizeStudyQueueOrder,
  studyDateForTimestamp,
  todayIsoDate,
  tomorrowIsoDate,
  weaveNewIntoReviews,
} from "@/lib/fsrs";
import type { CurriculumUnit, ReviewState, StudyItem, UnitStatus } from "@/types/nook";

const units: CurriculumUnit[] = [
  { id: "mnn-32", track: "mnn", language: "JP", sortOrder: 32, code: "MNN L32", title: "Advice" },
  { id: "mnn-33", track: "mnn", language: "JP", sortOrder: 33, code: "MNN L33", title: "Imperatives" },
  { id: "defi-35", track: "defi", language: "FR", sortOrder: 35, code: "Défi 3 U5", title: "Subjonctif" },
];

const items: StudyItem[] = [
  {
    id: "item-jp-vocab",
    unitId: "mnn-33",
    language: "JP",
    exerciseType: "vocab",
    isQuickEligible: true,
    payload: {
      word: "伝える",
      reading: "つたえる",
      meaning: "to convey",
      contextSentence: "伝えてください。",
      exampleSentence: "田中さんに伝えてください。",
      exampleEnglish: "Please tell Tanaka.",
    },
  },
  {
    id: "item-jp-transform",
    unitId: "mnn-33",
    language: "JP",
    exerciseType: "transform",
    isQuickEligible: false,
    payload: {
      cue: "Imperative",
      sourceSentence: "急ぎます",
      placeholder: "",
      sampleAnswer: "急げ",
      requiredKeywords: ["急げ"],
      explanation: "Group 1 imperative.",
    },
  },
  {
    id: "item-jp-old",
    unitId: "mnn-32",
    language: "JP",
    exerciseType: "vocab",
    isQuickEligible: true,
    payload: {
      word: "運動する",
      reading: "うんどうする",
      meaning: "to exercise",
      contextSentence: "毎日運動します。",
      exampleSentence: "毎日運動します。",
      exampleEnglish: "I exercise daily.",
    },
  },
  {
    id: "item-fr-cloze",
    unitId: "defi-35",
    language: "FR",
    exerciseType: "cloze",
    isQuickEligible: false,
    payload: {
      cue: "bien que + subjonctif",
      before: "Bien qu'il ",
      baseVerb: "pleuvoir",
      after: ", nous sortons.",
      acceptedAnswers: ["pleuve"],
      answerDisplay: "pleuve",
      explanation: "Subjonctif after bien que.",
    },
  },
];

describe("FSRS binary scheduler & queue", () => {
  it("grades Right/Wrong cleanly, tracks 2x Right rooted, and graduates Sprint unit at fixed 4x Right", () => {
    expect(LESSON_ROOTED_THRESHOLD).toBe(2);
    expect(SPRINT_MASTERY_THRESHOLD).toBe(4);
    const now = new Date("2026-11-28T12:00:00Z");
    const reviewStates: Record<string, ReviewState> = {};

    for (const id of ["item-jp-vocab", "item-jp-transform"]) {
      let st: ReviewState | undefined;
      for (let i = 0; i < LESSON_ROOTED_THRESHOLD; i++) {
        st = gradeBinaryReview(st, id, true, { now });
      }
      reviewStates[id] = st!;
    }

    const rootedStats = getUnitMasteryStats("mnn-33", items, reviewStates);
    expect(rootedStats).toEqual({ mastered: 0, rooted: 2, total: 2, isComplete: false });

    for (const id of ["item-jp-vocab", "item-jp-transform"]) {
      let st: ReviewState | undefined = reviewStates[id];
      for (let i = LESSON_ROOTED_THRESHOLD; i < SPRINT_MASTERY_THRESHOLD; i++) {
        st = gradeBinaryReview(st, id, true, { now });
      }
      reviewStates[id] = st!;
    }

    const stats = getUnitMasteryStats("mnn-33", items, reviewStates);
    expect(stats).toEqual({ mastered: 2, rooted: 2, total: 2, isComplete: true });

    // A Wrong on a card that already reached 4/4 keeps it in maintenance (no pips returning)
    // while still incrementing lapseCount and scheduling FSRS relearning.
    const missedAfterMastery = gradeBinaryReview(
      reviewStates["item-jp-vocab"],
      "item-jp-vocab",
      false,
      { now }
    );
    expect(missedAfterMastery.sprintRightCount).toBe(SPRINT_MASTERY_THRESHOLD);
    expect(missedAfterMastery.lapseCount).toBe(1);

    // A Wrong before reaching 4/4 still resets sprintRightCount to 0
    const twoRight = gradeBinaryReview(
      gradeBinaryReview(undefined, "item-mid-sprint", true, { now }),
      "item-mid-sprint",
      true,
      { now }
    );
    const missedMidSprint = gradeBinaryReview(twoRight, "item-mid-sprint", false, { now });
    expect(missedMidSprint.sprintRightCount).toBe(0);
    expect(missedMidSprint.lapseCount).toBe(1);
  });

  it("jumps backlog trickle items 30+ days out on first-sight Right", () => {
    const now = new Date("2026-11-28T12:00:00Z");
    const initial = createInitialReviewState("item-jp-old", { isBacklogTrickle: true, now });
    const afterRight = gradeBinaryReview(initial, "item-jp-old", true, {
      isBacklogTrickle: true,
      now,
    });

    expect(afterRight.isBacklogTrickle).toBe(false);
    expect(afterRight.fsrsCard.scheduled_days).toBeGreaterThanOrEqual(32);
    const diffDays =
      (new Date(afterRight.fsrsCard.due).getTime() - now.getTime()) / (24 * 60 * 60 * 1000);
    expect(diffDays).toBeGreaterThanOrEqual(30);
  });

  it("respects focusUnitId filter in Study queue", () => {
    const now = new Date("2026-11-28T12:00:00Z");
    const unitStates: Record<string, UnitStatus> = {
      "mnn-33": "sprint",
      "mnn-32": "maintenance",
      "defi-35": "sprint",
    };

    const focusedQueue = buildStudyQueue({
      units,
      unitStates,
      items,
      reviewStates: {},
      langFilter: "ALL",
      focusUnitId: "defi-35",
      now,
    });
    expect(focusedQueue.map((i) => i.id)).toEqual(["item-fr-cloze"]);
  });

  it("shifts all due dates forward cleanly on Trip Mode resume", () => {
    const start = new Date("2026-11-20T00:00:00Z");
    const resume = new Date("2026-11-27T00:00:00Z"); // 7 days later
    const original = createInitialReviewState("item-jp-vocab", { now: start });

    const shifted = shiftReviewsForTripResume(
      { "item-jp-vocab": original },
      start.toISOString(),
      resume
    );

    const expectedMs = start.getTime() + 7 * 24 * 60 * 60 * 1000;
    expect(new Date(shifted["item-jp-vocab"].fsrsCard.due).getTime()).toBe(expectedMs);
  });

  it("tracks Weak Spots only in Maintenance using the 3/3/2/6 lifecycle and excludes Sprint misses", () => {
    const unitStates: Record<string, UnitStatus> = {
      "mnn-33": "maintenance",
      "mnn-32": "locked",
      "defi-35": "sprint",
    };

    const t0 = new Date("2026-11-20T12:00:00Z");

    // 1. Sprint misses NEVER enter Weak Spots even after 4 misses
    let sprintRev = createInitialReviewState("item-fr-cloze", { now: t0 });
    for (let i = 0; i < 4; i++) {
      sprintRev = gradeBinaryReview(sprintRev, "item-fr-cloze", false, {
        unitStatus: "sprint",
        now: new Date(t0.getTime() + i * 3600_000),
      });
    }
    expect(sprintRev.weakSpot).toBeUndefined();

    // 2. Maintenance card needs 3 misses to enter Recent
    let maintRev = createInitialReviewState("item-jp-vocab", { now: t0 });
    maintRev = gradeBinaryReview(maintRev, "item-jp-vocab", false, {
      unitStatus: "maintenance",
      now: new Date(t0.getTime() + 1000),
    });
    maintRev = gradeBinaryReview(maintRev, "item-jp-vocab", false, {
      unitStatus: "maintenance",
      now: new Date(t0.getTime() + 2000),
    });
    expect(
      getWeakSpots(items, { "item-jp-vocab": maintRev, "item-fr-cloze": sprintRev }, unitStates, "ALL")
    ).toHaveLength(0);

    // 3rd miss enters Recent (entryCount = 1, recurring = false)
    maintRev = gradeBinaryReview(maintRev, "item-jp-vocab", false, {
      unitStatus: "maintenance",
      now: new Date(t0.getTime() + 3000),
    });
    let weak = getWeakSpots(
      items,
      { "item-jp-vocab": maintRev, "item-fr-cloze": sprintRev },
      unitStates,
      "ALL"
    );
    expect(weak.map((w) => ({ id: w.item.id, isRecent: w.isRecent, isRecurring: w.isRecurring }))).toEqual([
      { id: "item-jp-vocab", isRecent: true, isRecurring: false },
    ]);

    // 3. 3 consecutive Maintenance Rights clear Recent
    for (let i = 0; i < 3; i++) {
      maintRev = gradeBinaryReview(maintRev, "item-jp-vocab", true, {
        unitStatus: "maintenance",
        now: new Date(t0.getTime() + (4 + i) * 3600_000),
      });
    }
    expect(
      getWeakSpots(items, { "item-jp-vocab": maintRev }, unitStates, "ALL")
    ).toHaveLength(0);

    // 4. Enter Recent a 2nd time -> becomes Recurring (entryCount = 2)
    for (let m = 0; m < 3; m++) {
      maintRev = gradeBinaryReview(maintRev, "item-jp-vocab", false, {
        unitStatus: "maintenance",
        now: new Date(t0.getTime() + (20 + m) * 3600_000),
      });
    }

    weak = getWeakSpots(items, { "item-jp-vocab": maintRev }, unitStates, "ALL");
    expect(weak.map((w) => ({ id: w.item.id, isRecent: w.isRecent, isRecurring: w.isRecurring }))).toEqual([
      { id: "item-jp-vocab", isRecent: true, isRecurring: true },
    ]);

    // 5. 3 consecutive Rights clear Recent while keeping Recurring
    for (let r = 0; r < 3; r++) {
      maintRev = gradeBinaryReview(maintRev, "item-jp-vocab", true, {
        unitStatus: "maintenance",
        now: new Date(t0.getTime() + (50 + r) * 3600_000),
      });
    }
    weak = getWeakSpots(items, { "item-jp-vocab": maintRev }, unitStates, "ALL");
    expect(weak.map((w) => ({ id: w.item.id, isRecent: w.isRecent, isRecurring: w.isRecurring }))).toEqual([
      { id: "item-jp-vocab", isRecent: false, isRecurring: true },
    ]);

    // 6. 3 more consecutive Rights (6 total) graduate Recurring completely
    for (let r = 0; r < 3; r++) {
      maintRev = gradeBinaryReview(maintRev, "item-jp-vocab", true, {
        unitStatus: "maintenance",
        now: new Date(t0.getTime() + (60 + r) * 3600_000),
      });
    }
    expect(
      getWeakSpots(items, { "item-jp-vocab": maintRev }, unitStates, "ALL")
    ).toHaveLength(0);
    expect(maintRev.weakSpot?.entryCount).toBe(0);
  });

  it("migrates legacy Maintenance cards with >= 3 lapses into Recent while ignoring locked or Sprint cards", () => {
    const unitStates: Record<string, UnitStatus> = {
      "mnn-33": "maintenance",
      "mnn-32": "locked",
      "defi-35": "sprint",
    };
    const rMaint = { ...createInitialReviewState("item-jp-vocab"), lapseCount: 3 };
    const rSprint = { ...createInitialReviewState("item-fr-cloze"), lapseCount: 5 };
    const rLocked = { ...createInitialReviewState("item-jp-old"), lapseCount: 5 };

    const weak = getWeakSpots(
      items,
      { "item-jp-vocab": rMaint, "item-fr-cloze": rSprint, "item-jp-old": rLocked },
      unitStates,
      "ALL"
    );

    expect(weak.map((w) => ({ id: w.item.id, isRecent: w.isRecent, isRecurring: w.isRecurring }))).toEqual([
      { id: "item-jp-vocab", isRecent: true, isRecurring: false },
    ]);
  });

  it("gates speak exercises cleanly on canSpeak toggle", () => {
    const speakItem: StudyItem = {
      id: "item-jp-speak",
      unitId: "mnn-33",
      language: "JP",
      exerciseType: "speak",
      isQuickEligible: true,
      payload: {
        cue: "Say it politely",
        englishGloss: "Excuse me",
        targetText: "すみません",
        acceptedKeywords: ["すみません"],
      },
    };
    const unitStates: Record<string, UnitStatus> = { "mnn-33": "sprint" };

    const muted = buildStudyQueue({
      units,
      unitStates,
      items: [...items, speakItem],
      reviewStates: {},
      langFilter: "JP",
      canSpeak: false,
    });
    expect(muted.map((i) => i.id)).not.toContain("item-jp-speak");

    const active = buildStudyQueue({
      units,
      unitStates,
      items: [...items, speakItem],
      reviewStates: {},
      langFilter: "JP",
      canSpeak: true,
    });
    expect(active.map((i) => i.id)).toContain("item-jp-speak");
  });

  it("uses an even 40% vocab / 40% kanji / 20% grammar split for JP and equal weight per type for FR", () => {
    const unitStates: Record<string, UnitStatus> = { "mnn-33": "sprint", "defi-35": "sprint" };
    const jpMixed: StudyItem[] = [
      ...Array.from({ length: 6 }, (_, i) => ({
        ...items[1],
        id: `grammar-${i}`,
      })),
      ...Array.from({ length: 6 }, (_, i) => ({
        ...items[0],
        id: `vocab-${i}`,
      })),
      ...Array.from({ length: 6 }, (_, i) => ({
        id: `kanji-${i}`,
        unitId: "mnn-33",
        language: "JP" as const,
        exerciseType: "kanji" as const,
        isQuickEligible: true,
        payload: {
          targetKanji: "止",
          promptKana: "とめる",
          promptMeaning: "to stop",
          fullWord: "止める",
          strokeCount: 4,
        },
      })),
    ];

    const jpQueue = buildStudyQueue({
      units,
      unitStates,
      items: jpMixed,
      reviewStates: {},
      langFilter: "JP",
    });

    const firstTenJp = jpQueue.slice(0, 10);
    expect(firstTenJp.filter((i) => i.exerciseType === "vocab")).toHaveLength(4);
    expect(firstTenJp.filter((i) => i.exerciseType === "kanji")).toHaveLength(4);
    expect(firstTenJp.filter((i) => i.exerciseType === "transform")).toHaveLength(2);

    // French: equal-weight rotation across cloze, nuance, and vocab (no 80% vocab bias)
    const frMixed: StudyItem[] = [
      ...Array.from({ length: 5 }, (_, i) => ({
        id: `fr-vocab-${i}`,
        unitId: "defi-35",
        language: "FR" as const,
        exerciseType: "vocab" as const,
        isQuickEligible: true,
        payload: {
          word: `mot-${i}`,
          reading: "",
          meaning: "word",
          contextSentence: "phrase",
          exampleSentence: "phrase",
          exampleEnglish: "sentence",
        },
      })),
      ...Array.from({ length: 3 }, (_, i) => ({
        ...items[3],
        id: `fr-cloze-${i}`,
      })),
      ...Array.from({ length: 3 }, (_, i) => ({
        id: `fr-nuance-${i}`,
        unitId: "defi-35",
        language: "FR" as const,
        exerciseType: "nuance" as const,
        isQuickEligible: true,
        payload: {
          prompt: "Choose natural French",
          options: [{ text: "A", correct: true, explanation: "Natural" }],
        },
      })),
    ];

    const frQueue = buildStudyQueue({
      units,
      unitStates,
      items: frMixed,
      reviewStates: {},
      langFilter: "FR",
    });

    const firstSixFr = frQueue.slice(0, 6);
    expect(firstSixFr.filter((i) => i.exerciseType === "cloze")).toHaveLength(3);
    expect(firstSixFr.filter((i) => i.exerciseType === "nuance")).toHaveLength(2);
    expect(firstSixFr.filter((i) => i.exerciseType === "vocab")).toHaveLength(1);
  });

  it("excludes mastered Sprint cards and future-due FSRS cards from default stream, while allowing focusUnitId early practice", () => {
    const now = new Date("2026-11-28T12:00:00Z");
    const unitStates: Record<string, UnitStatus> = {
      "mnn-33": "sprint",
      "mnn-32": "maintenance",
    };

    // Grade all JP Sprint + Maintenance items Right at `now`
    const revSprint1 = gradeBinaryReview(undefined, "item-jp-vocab", true, { now }); // 1x Right, due in future
    let revSprintMastered: ReviewState | undefined;
    for (let i = 0; i < SPRINT_MASTERY_THRESHOLD; i++) {
      revSprintMastered = gradeBinaryReview(revSprintMastered, "item-jp-transform", true, { now });
    }
    const revMaintFuture = gradeBinaryReview(
      createInitialReviewState("item-jp-old", { isBacklogTrickle: true, now }),
      "item-jp-old",
      true,
      { isBacklogTrickle: true, now }
    );

    const reviewStates = {
      "item-jp-vocab": revSprint1,
      "item-jp-transform": revSprintMastered!,
      "item-jp-old": revMaintFuture,
    };

    // Default Study stream should be completely empty ("All caught up for now")
    const defaultQueue = buildStudyQueue({
      units,
      unitStates,
      items,
      reviewStates,
      langFilter: "JP",
      now,
    });
    expect(defaultQueue).toEqual([]);

    // Explicitly focusing a lesson still lets the learner practice early
    const focused = buildStudyQueue({
      units,
      unitStates,
      items,
      reviewStates,
      langFilter: "JP",
      focusUnitId: "mnn-32",
      now,
    });
    expect(focused.map((i) => i.id)).toEqual(["item-jp-old"]);
  });

  it("weaves Due Maintenance alongside Sprint and keeps unseen backlog trickle uncapped", () => {
    const now = new Date("2026-11-28T12:00:00Z");
    const past = new Date("2026-11-27T12:00:00Z");
    const unitStates: Record<string, UnitStatus> = {
      "mnn-33": "sprint",
      "mnn-32": "maintenance",
    };

    const manySprint = Array.from({ length: 6 }, (_, i) => ({
      ...items[0],
      id: `sprint-${i}`,
    }));
    const manyTrickle = Array.from({ length: 30 }, (_, i) => ({
      ...items[2],
      id: `trickle-${i}`,
    }));
    const dueMaintItem: StudyItem = {
      ...items[2],
      id: "maint-due-now",
    };

    const dueRev: ReviewState = {
      ...createInitialReviewState("maint-due-now", { isBacklogTrickle: false, now: past }),
      isBacklogTrickle: false,
      fsrsCard: {
        ...createInitialReviewState("maint-due-now", { now: past }).fsrsCard,
        due: past,
      },
    };

    const queue = buildStudyQueue({
      units,
      unitStates,
      items: [...manySprint, dueMaintItem, ...manyTrickle],
      reviewStates: { "maint-due-now": dueRev },
      langFilter: "JP",
      now,
    });

    // Due Maintenance card weaves into the first 3 cards (not starved behind Sprint)
    expect(queue.slice(0, 3).map((i) => i.id)).toContain("maint-due-now");

    // Unseen backlog trickle remains uncapped so the learner can keep studying freely in flow
    expect(queue).toHaveLength(37);
  });

  it("weaves 1 Vocab prep, 1 Sprint, and 1 Maintenance when all three tiers are available", () => {
    const now = new Date("2026-11-28T12:00:00Z");
    const past = new Date("2026-11-27T12:00:00Z");
    const extraUnits: CurriculumUnit[] = [
      ...units,
      {
        ...units[0],
        id: "mnn-34",
        title: "Lesson 34",
        sortOrder: 34,
      },
    ];
    const unitStates: Record<string, UnitStatus> = {
      "mnn-34": "vocab_prep",
      "mnn-33": "sprint",
      "mnn-32": "maintenance",
    };

    const vocabPrepItems = Array.from({ length: 3 }, (_, i) => ({
      ...items[0],
      id: `vp-${i}`,
      unitId: "mnn-34",
      exerciseType: "vocab" as const,
    }));
    const sprintItems = Array.from({ length: 3 }, (_, i) => ({
      ...items[0],
      id: `sp-${i}`,
      unitId: "mnn-33",
      exerciseType: "vocab" as const,
    }));
    const dueMaintItem: StudyItem = {
      ...items[2],
      id: "maint-due",
      unitId: "mnn-32",
    };
    const trickleItems = Array.from({ length: 2 }, (_, i) => ({
      ...items[2],
      id: `maint-trickle-${i}`,
      unitId: "mnn-32",
    }));

    const dueRev: ReviewState = {
      ...createInitialReviewState("maint-due", { isBacklogTrickle: false, now: past }),
      isBacklogTrickle: false,
      fsrsCard: {
        ...createInitialReviewState("maint-due", { now: past }).fsrsCard,
        due: past,
      },
    };

    const queue = buildStudyQueue({
      units: extraUnits,
      unitStates,
      items: [...vocabPrepItems, ...sprintItems, dueMaintItem, ...trickleItems],
      reviewStates: { "maint-due": dueRev },
      langFilter: "JP",
      now,
    });

    expect(queue.map((i) => i.id)).toEqual([
      "maint-due",
      "vp-0",
      "sp-0",
      "maint-trickle-0",
      "vp-1",
      "sp-1",
      "maint-trickle-1",
      "vp-2",
      "sp-2",
    ]);

    // Capping new cards keeps all due cards uncapped and limits only Phase 2 unseen cards
    const cappedQueue = buildStudyQueue({
      units: extraUnits,
      unitStates,
      items: [...vocabPrepItems, ...sprintItems, dueMaintItem, ...trickleItems],
      reviewStates: { "maint-due": dueRev },
      langFilter: "JP",
      maxNewCards: 3,
      now,
    });
    expect(cappedQueue.map((i) => i.id)).toEqual([
      "maint-due",
      "vp-0",
      "sp-0",
      "maint-trickle-0",
    ]);

    // When daily new-card budget is exhausted (0), only due reviews remain
    const dueOnlyQueue = buildStudyQueue({
      units: extraUnits,
      unitStates,
      items: [...vocabPrepItems, ...sprintItems, dueMaintItem, ...trickleItems],
      reviewStates: { "maint-due": dueRev },
      langFilter: "JP",
      maxNewCards: 0,
      now,
    });
    expect(dueOnlyQueue.map((i) => i.id)).toEqual(["maint-due"]);
  });

  it("weaves 2 Vocab prep to 1 Maintenance when Sprint is empty, and 2 Sprint to 1 Maintenance when Vocab prep is empty", () => {
    const now = new Date("2026-11-28T12:00:00Z");
    const extraUnits: CurriculumUnit[] = [
      ...units,
      {
        ...units[0],
        id: "mnn-34",
        title: "Lesson 34",
        sortOrder: 34,
      },
    ];

    const vocabPrepItems = Array.from({ length: 4 }, (_, i) => ({
      ...items[0],
      id: `vp-${i}`,
      unitId: "mnn-34",
      exerciseType: "vocab" as const,
    }));
    const sprintItems = Array.from({ length: 4 }, (_, i) => ({
      ...items[0],
      id: `sp-${i}`,
      unitId: "mnn-33",
      exerciseType: "vocab" as const,
    }));
    const trickleItems = Array.from({ length: 2 }, (_, i) => ({
      ...items[2],
      id: `maint-${i}`,
      unitId: "mnn-32",
    }));

    const vocabAndMaint = buildStudyQueue({
      units: extraUnits,
      unitStates: { "mnn-34": "vocab_prep", "mnn-32": "maintenance" },
      items: [...vocabPrepItems, ...trickleItems],
      reviewStates: {},
      langFilter: "JP",
      now,
    });
    expect(vocabAndMaint.map((i) => i.id)).toEqual([
      "vp-0",
      "vp-1",
      "maint-0",
      "vp-2",
      "vp-3",
      "maint-1",
    ]);

    const sprintAndMaint = buildStudyQueue({
      units: extraUnits,
      unitStates: { "mnn-33": "sprint", "mnn-32": "maintenance" },
      items: [...sprintItems, ...trickleItems],
      reviewStates: {},
      langFilter: "JP",
      now,
    });
    expect(sprintAndMaint.map((i) => i.id)).toEqual([
      "sp-0",
      "sp-1",
      "maint-0",
      "sp-2",
      "sp-3",
      "maint-1",
    ]);
  });

  it("orders Sprint cards missed -> due (1x to 3x) -> unseen (0x) and surfaces due 4x Sprint cards in the Maintenance slot", () => {
    const now = new Date("2026-11-28T12:00:00Z");
    const past = new Date("2026-11-27T12:00:00Z");
    const unitStates: Record<string, UnitStatus> = {
      "mnn-33": "sprint",
    };

    const spUnseen: StudyItem = { ...items[0], id: "sp-unseen", unitId: "mnn-33" };
    const spDue1x: StudyItem = { ...items[0], id: "sp-due-1x", unitId: "mnn-33" };
    const spMissed: StudyItem = { ...items[0], id: "sp-missed", unitId: "mnn-33" };
    const sp4xDue: StudyItem = { ...items[0], id: "sp-4x-due", unitId: "mnn-33" };

    const revDue1x: ReviewState = {
      ...createInitialReviewState("sp-due-1x", { now: past }),
      sprintRightCount: 1,
      fsrsCard: {
        ...createInitialReviewState("sp-due-1x", { now: past }).fsrsCard,
        due: past,
      },
    };
    const revMissed: ReviewState = {
      ...createInitialReviewState("sp-missed", { now: past }),
      sprintRightCount: 0,
      lapseCount: 1,
    };
    const rev4xDue: ReviewState = {
      ...createInitialReviewState("sp-4x-due", { now: past }),
      sprintRightCount: SPRINT_MASTERY_THRESHOLD,
      fsrsCard: {
        ...createInitialReviewState("sp-4x-due", { now: past }).fsrsCard,
        due: past,
      },
    };

    const queue = buildStudyQueue({
      units,
      unitStates,
      items: [spUnseen, spDue1x, spMissed, sp4xDue],
      reviewStates: {
        "sp-due-1x": revDue1x,
        "sp-missed": revMissed,
        "sp-4x-due": rev4xDue,
      },
      langFilter: "JP",
      now,
    });

    // Sprint slot puts missed first, then due 1x, and weaves the due 4x card into the 3rd (Maintenance) slot
    // ahead of unseen 0x in the next cycle
    expect(queue.map((i) => i.id)).toEqual([
      "sp-missed",
      "sp-due-1x",
      "sp-4x-due",
      "sp-unseen",
    ]);
  });

  it("hides AI-only transform and produce cards when aiEnabled is false and allows unit graduation without them", () => {
    const now = new Date("2026-11-28T12:00:00Z");
    const produceItem: StudyItem = {
      ...items[1],
      id: "item-jp-produce",
      exerciseType: "produce",
    };
    const mixedItems = [items[0], items[1], produceItem]; // vocab + transform + produce in mnn-33
    const unitStates: Record<string, UnitStatus> = { "mnn-33": "sprint" };

    const nonAiQueue = buildStudyQueue({
      units,
      unitStates,
      items: mixedItems,
      reviewStates: {},
      langFilter: "JP",
      aiEnabled: false,
      now,
    });
    expect(nonAiQueue.map((i) => i.id)).toEqual(["item-jp-vocab"]);

    // Mastering just the non-AI card completes the unit when aiEnabled is false
    let rev: ReviewState | undefined;
    for (let i = 0; i < SPRINT_MASTERY_THRESHOLD; i++) {
      rev = gradeBinaryReview(rev, "item-jp-vocab", true, { now });
    }
    const nonAiStats = getUnitMasteryStats("mnn-33", mixedItems, { "item-jp-vocab": rev! }, {
      aiEnabled: false,
    });
    expect(nonAiStats).toEqual({ mastered: 1, rooted: 1, total: 1, isComplete: true });

    // With aiEnabled: true, transform & produce still count toward total
    const aiStats = getUnitMasteryStats("mnn-33", mixedItems, { "item-jp-vocab": rev! }, {
      aiEnabled: true,
    });
    expect(aiStats).toEqual({ mastered: 1, rooted: 1, total: 3, isComplete: false });
  });

  it("excludes reading cards from Study queue and Sprint graduation (moved to Desk -> Read)", () => {
    const now = new Date("2026-11-29T12:00:00Z");
    const readingCard: StudyItem = {
      id: "mnn33-reading-excluded",
      unitId: "mnn-33",
      language: "JP",
      exerciseType: "reading",
      isQuickEligible: true,
      payload: {
        instruction: "Read",
        segments: [{ text: "テスト" }],
        unlockedKanji: [],
        translation: "Test",
      },
    };
    const testItems = [items[0], readingCard];

    const queue = buildStudyQueue({
      units,
      unitStates: { "mnn-33": "sprint" },
      items: testItems,
      reviewStates: {},
      langFilter: "JP",
      now,
    });
    expect(queue.map((i) => i.id)).toEqual([items[0].id]);

    let rev: ReviewState | undefined;
    for (let i = 0; i < SPRINT_MASTERY_THRESHOLD; i++) {
      rev = gradeBinaryReview(rev, items[0].id, true, { now });
    }
    const stats = getUnitMasteryStats("mnn-33", testItems, { [items[0].id]: rev! });
    expect(stats).toEqual({ mastered: 1, rooted: 1, total: 1, isComplete: true });
  });

  it("prioritizes French conjugation Cloze (3x/cycle) and JP active grammar recall (2:1)", () => {
    const now = new Date("2026-11-29T12:00:00Z");
    const makeFr = (id: string, exerciseType: StudyItem["exerciseType"]): StudyItem => ({
      id,
      unitId: "defi-35",
      language: "FR",
      exerciseType,
      isQuickEligible: exerciseType === "nuance" || exerciseType === "listen" || exerciseType === "speak",
      payload: items[0].payload,
    });

    const frItems: StudyItem[] = [
      makeFr("c1", "cloze"),
      makeFr("c2", "cloze"),
      makeFr("c3", "cloze"),
      makeFr("t1", "transform"),
      makeFr("n1", "nuance"),
      makeFr("p1", "produce"),
      makeFr("l1", "listen"),
      makeFr("s1", "speak"),
    ];

    const frQueue = buildStudyQueue({
      units,
      unitStates: { "defi-35": "sprint" },
      items: frItems,
      reviewStates: {},
      langFilter: "FR",
      now,
    });
    // First 6 FR cards should contain all 3 Cloze + Transform, Nuance, Produce before Listen/Speak sprinkles
    const firstSixTypes = frQueue.slice(0, 6).map((i) => i.exerciseType);
    expect(firstSixTypes.filter((t) => t === "cloze")).toHaveLength(3);
    expect(firstSixTypes).toEqual(["cloze", "transform", "cloze", "nuance", "cloze", "produce"]);

    // JP: keep 40% Vocab / 40% Kanji and bias the 20% grammar slot 2:1 toward active recall
    const makeJp = (id: string, exerciseType: StudyItem["exerciseType"]): StudyItem => ({
      id,
      unitId: "mnn-33",
      language: "JP",
      exerciseType,
      isQuickEligible: true,
      payload: items[0].payload,
    });
    const jpGrammarItems: StudyItem[] = [
      makeJp("jp-c1", "cloze"),
      makeJp("jp-c2", "cloze"),
      makeJp("jp-t1", "transform"),
      makeJp("jp-t2", "transform"),
      makeJp("jp-t3", "transform"),
      makeJp("jp-n1", "nuance"),
      makeJp("jp-n2", "nuance"),
      makeJp("jp-p1", "produce"),
      makeJp("jp-p2", "produce"),
      makeJp("jp-p3", "produce"),
      makeJp("jp-l1", "listen"),
      makeJp("jp-s1", "speak"),
    ];
    const jpGrammarQueue = buildStudyQueue({
      units,
      unitStates: { "mnn-33": "sprint" },
      items: jpGrammarItems,
      reviewStates: {},
      langFilter: "JP",
      now,
    });
    expect(jpGrammarQueue.map((i) => i.exerciseType)).toEqual([
      "produce",
      "cloze",
      "transform",
      "nuance",
      "produce",
      "listen",
      "transform",
      "cloze",
      "produce",
      "nuance",
      "transform",
      "speak",
    ]);
  });

  it("interleaves JP and FR proportionally to their card counts in ALL mode", () => {
    const now = new Date("2026-11-29T12:00:00Z");
    const makeCard = (id: string, language: "JP" | "FR"): StudyItem => ({
      id,
      unitId: language === "JP" ? "mnn-33" : "defi-35",
      language,
      exerciseType: "vocab",
      isQuickEligible: true,
      payload: items[0].payload,
    });

    // 8 JP : 2 FR (4:1 ratio) -> 4 JP & 1 FR in every 5-card slice
    const q4to1 = buildStudyQueue({
      units,
      unitStates: { "mnn-33": "sprint", "defi-35": "sprint" },
      items: [
        ...Array.from({ length: 8 }, (_, i) => makeCard(`jp-${i}`, "JP")),
        ...Array.from({ length: 2 }, (_, i) => makeCard(`fr-${i}`, "FR")),
      ],
      reviewStates: {},
      langFilter: "ALL",
      now,
    });
    expect(q4to1.slice(0, 5).filter((c) => c.language === "JP")).toHaveLength(4);
    expect(q4to1.slice(0, 5).filter((c) => c.language === "FR")).toHaveLength(1);
    expect(q4to1.slice(5, 10).filter((c) => c.language === "JP")).toHaveLength(4);
    expect(q4to1.slice(5, 10).filter((c) => c.language === "FR")).toHaveLength(1);

    // 3 JP : 3 FR (1:1 ratio) -> clean alternation
    const q1to1 = buildStudyQueue({
      units,
      unitStates: { "mnn-33": "sprint", "defi-35": "sprint" },
      items: [
        ...Array.from({ length: 3 }, (_, i) => makeCard(`jp-${i}`, "JP")),
        ...Array.from({ length: 3 }, (_, i) => makeCard(`fr-${i}`, "FR")),
      ],
      reviewStates: {},
      langFilter: "ALL",
      now,
    });
    expect(q1to1.map((c) => c.language)).toEqual(["JP", "FR", "JP", "FR", "JP", "FR"]);

    // 2 JP : 6 FR (1:3 ratio) -> 1 JP & 3 FR in every 4-card slice
    const q1to3 = buildStudyQueue({
      units,
      unitStates: { "mnn-33": "sprint", "defi-35": "sprint" },
      items: [
        ...Array.from({ length: 2 }, (_, i) => makeCard(`jp-${i}`, "JP")),
        ...Array.from({ length: 6 }, (_, i) => makeCard(`fr-${i}`, "FR")),
      ],
      reviewStates: {},
      langFilter: "ALL",
      now,
    });
    expect(q1to3.slice(0, 4).filter((c) => c.language === "JP")).toHaveLength(1);
    expect(q1to3.slice(0, 4).filter((c) => c.language === "FR")).toHaveLength(3);
    expect(q1to3.slice(4, 8).filter((c) => c.language === "JP")).toHaveLength(1);
    expect(q1to3.slice(4, 8).filter((c) => c.language === "FR")).toHaveLength(3);
  });

  it("rolls study days over at midnight Brasília time (America/Sao_Paulo, UTC-3)", () => {
    // 2026-11-29 23:59:59 BRT === 2026-11-30 02:59:59 UTC
    const justBeforeMidnightBrt = new Date("2026-11-30T02:59:59Z");
    expect(todayIsoDate(justBeforeMidnightBrt)).toBe("2026-11-29");
    expect(tomorrowIsoDate(justBeforeMidnightBrt)).toBe("2026-11-30");

    // 2026-11-30 00:00:00 BRT === 2026-11-30 03:00:00 UTC
    const midnightBrt = new Date("2026-11-30T03:00:00Z");
    expect(todayIsoDate(midnightBrt)).toBe("2026-11-30");
    expect(previousIsoDate(midnightBrt)).toBe("2026-11-29");
    expect(tomorrowIsoDate(midnightBrt)).toBe("2026-12-01");
    expect(getBrasiliaHour(midnightBrt)).toBe(0);
    expect(getBrasiliaHour(new Date("2026-11-30T06:59:59Z"))).toBe(3);
    expect(getBrasiliaHour(new Date("2026-11-30T07:00:00Z"))).toBe(4);
  });

  it("applies conditional 00:00–04:00 BRT grace buffer via resolveEffectiveStudyDate", () => {
    const at0043Brt = new Date("2026-11-30T03:43:00Z");
    const at0359Brt = new Date("2026-11-30T06:59:00Z");
    const at0400Brt = new Date("2026-11-30T07:00:00Z");

    // Unfinished yesterday stays on 2026-11-29 through 03:59 BRT
    const unfinishedYesterday = { studyDate: "2026-11-29", effortPoints: 180, dailyStageAwarded: false };
    expect(resolveEffectiveStudyDate(unfinishedYesterday, at0043Brt)).toBe("2026-11-29");
    expect(resolveEffectiveStudyDate(unfinishedYesterday, at0359Brt)).toBe("2026-11-29");
    expect(resolveEffectiveStudyDate(unfinishedYesterday, at0400Brt)).toBe("2026-11-30");

    // No effort logged yesterday -> still counts toward yesterday before 04:00 BRT
    expect(resolveEffectiveStudyDate(null, at0043Brt)).toBe("2026-11-29");
    expect(
      resolveEffectiveStudyDate({ studyDate: "2026-11-28", effortPoints: 300, dailyStageAwarded: true }, at0043Brt)
    ).toBe("2026-11-29");

    // Already completed yesterday -> immediately rolls to 2026-11-30 at midnight BRT
    const completedYesterday = { studyDate: "2026-11-29", effortPoints: 300, dailyStageAwarded: true };
    expect(resolveEffectiveStudyDate(completedYesterday, at0043Brt)).toBe("2026-11-30");

    // Already started today -> stays on today
    const startedToday = { studyDate: "2026-11-30", effortPoints: 40, dailyStageAwarded: false };
    expect(resolveEffectiveStudyDate(startedToday, at0043Brt)).toBe("2026-11-30");
  });

  it("includes only vocab cards in vocab_prep, preserves sprintRightCount into Sprint, and excludes locked grammar from getNextDueDate", () => {
    const now = new Date("2026-11-28T12:00:00Z");
    const unitStates: Record<string, UnitStatus> = {
      "mnn-33": "vocab_prep",
    };

    const queue = buildStudyQueue({
      units,
      unitStates,
      items,
      reviewStates: {},
      langFilter: "JP",
      now,
    });
    expect(queue.map((i) => i.id)).toEqual(["item-jp-vocab"]);

    // Mastering the vocab card (4x Right) removes it from the vocab_prep stream
    let vocabRev: ReviewState | undefined;
    for (let i = 0; i < SPRINT_MASTERY_THRESHOLD; i++) {
      vocabRev = gradeBinaryReview(vocabRev, "item-jp-vocab", true, {
        unitStatus: "vocab_prep",
        now,
      });
    }
    expect(vocabRev!.sprintRightCount).toBe(SPRINT_MASTERY_THRESHOLD);

    const afterVocabMastery = buildStudyQueue({
      units,
      unitStates,
      items,
      reviewStates: { "item-jp-vocab": vocabRev! },
      langFilter: "JP",
      now,
    });
    expect(afterVocabMastery).toEqual([]);

    // Vocab-only stats show 1/1 mastered, while full unit stats show 1/2
    const vocabStats = getUnitMasteryStats("mnn-33", items, { "item-jp-vocab": vocabRev! }, { vocabOnly: true });
    expect(vocabStats).toEqual({ mastered: 1, rooted: 1, total: 1, isComplete: true });
    const fullStats = getUnitMasteryStats("mnn-33", items, { "item-jp-vocab": vocabRev! });
    expect(fullStats).toEqual({ mastered: 1, rooted: 1, total: 2, isComplete: false });

    // Flipping to Sprint preserves the mastered vocab card and unlocks the grammar card
    const sprintQueue = buildStudyQueue({
      units,
      unitStates: { "mnn-33": "sprint" },
      items,
      reviewStates: { "item-jp-vocab": vocabRev! },
      langFilter: "JP",
      now,
    });
    expect(sprintQueue.map((i) => i.id)).toEqual(["item-jp-transform"]);
  });

  it("uses pure FSRS scheduling for vocab_prep and sprint and resets sprintRightCount to 0 on miss", () => {
    const day1 = new Date("2026-12-01T12:00:00Z");

    for (const status of ["vocab_prep", "sprint"] as const) {
      // 1st Right -> graduates straight past the 1m step to 1+ days (no 10m boomerang)
      const r1 = gradeBinaryReview(undefined, `item-${status}`, true, {
        unitStatus: status,
        now: day1,
      });
      expect(r1.sprintRightCount).toBe(1);
      expect(r1.fsrsCard.scheduled_days).toBeGreaterThanOrEqual(1);

      // 2nd Right -> grows further on pure FSRS
      const r2 = gradeBinaryReview(r1, `item-${status}`, true, {
        unitStatus: status,
        now: new Date(r1.fsrsCard.due),
      });
      expect(r2.sprintRightCount).toBe(2);
      expect(r2.fsrsCard.scheduled_days).toBeGreaterThanOrEqual(1);

      // Miss -> resets sprintRightCount to 0 and schedules intraday relearning (10m)
      const missed = gradeBinaryReview(r2, `item-${status}`, false, {
        unitStatus: status,
        now: new Date(r2.fsrsCard.due),
      });
      expect(missed.sprintRightCount).toBe(0);
      expect(missed.fsrsCard.scheduled_days).toBe(0);

      // Recover back to 1, 2, 3, 4 on pure FSRS
      let cur = missed;
      for (let expected = 1; expected <= 4; expected += 1) {
        cur = gradeBinaryReview(cur, `item-${status}`, true, {
          unitStatus: status,
          now: new Date(cur.fsrsCard.due),
        });
        expect(cur.sprintRightCount).toBe(expected);
      }
    }
  });

  it("partitions unlocked cards into 5 mutually exclusive stages with 0x-4x steps and weak spot subset count", () => {
    const now = new Date("2026-12-01T12:00:00Z");
    const unitStates: Record<string, UnitStatus> = {
      "mnn-34": "vocab_prep",
      "mnn-33": "sprint",
      "mnn-32": "maintenance",
      "defi-35": "locked",
    };

    const vp0: StudyItem = { ...items[0], id: "vp-0", unitId: "mnn-34", exerciseType: "vocab" };
    const vp4: StudyItem = { ...items[0], id: "vp-4", unitId: "mnn-34", exerciseType: "vocab" };
    const vpNonVocab: StudyItem = { ...items[1], id: "vp-gram", unitId: "mnn-34" };
    const sp0: StudyItem = { ...items[0], id: "sp-0", unitId: "mnn-33" };
    const spMissed0: StudyItem = { ...items[0], id: "sp-missed-0", unitId: "mnn-33" };
    const sp2: StudyItem = { ...items[0], id: "sp-2", unitId: "mnn-33" };
    const sp4: StudyItem = { ...items[0], id: "sp-4", unitId: "mnn-33" };
    const mKnown: StudyItem = { ...items[2], id: "m-known", unitId: "mnn-32" };
    const mActive: StudyItem = { ...items[2], id: "m-active", unitId: "mnn-32" };
    const mWeak: StudyItem = { ...items[2], id: "m-weak", unitId: "mnn-32" };
    const mUnrev: StudyItem = { ...items[2], id: "m-unrev", unitId: "mnn-32" };
    const lockedItem: StudyItem = { ...items[3], id: "locked-1", unitId: "defi-35" };

    const revKnown: ReviewState = {
      ...createInitialReviewState("m-known", { isBacklogTrickle: false, now }),
      isBacklogTrickle: false,
      fsrsCard: {
        ...createInitialReviewState("m-known", { now }).fsrsCard,
        scheduled_days: 32,
      },
    };
    const revActiveClean: ReviewState = {
      ...createInitialReviewState("m-active", { isBacklogTrickle: false, now }),
      isBacklogTrickle: false,
      fsrsCard: {
        ...createInitialReviewState("m-active", { now }).fsrsCard,
        scheduled_days: 5,
      },
    };
    const revActiveWeak: ReviewState = {
      ...createInitialReviewState("m-weak", { isBacklogTrickle: false, now }),
      isBacklogTrickle: false,
      lapseCount: 3,
      fsrsCard: {
        ...createInitialReviewState("m-weak", { now }).fsrsCard,
        scheduled_days: 5,
      },
    };

    const stats = computeCardLifecycleStats({
      items: [vp0, vp4, vpNonVocab, sp0, spMissed0, sp2, sp4, mKnown, mActive, mWeak, mUnrev, lockedItem],
      unitStates,
      reviewStates: {
        "vp-4": { ...createInitialReviewState("vp-4", { now }), sprintRightCount: 4 },
        "sp-missed-0": { ...createInitialReviewState("sp-missed-0", { now }), sprintRightCount: 0, lapseCount: 1 },
        "sp-2": { ...createInitialReviewState("sp-2", { now }), sprintRightCount: 2 },
        "sp-4": { ...createInitialReviewState("sp-4", { now }), sprintRightCount: 4 },
        "m-known": revKnown,
        "m-active": revActiveClean,
        "m-weak": revActiveWeak,
      },
      langFilter: "ALL",
      aiEnabled: true,
    });

    expect(stats.totalUnlocked).toBe(10);
    expect(stats.known).toBe(1);
    expect(stats.maintenance).toBe(3); // m-active + vp-4 + sp-4 (<21d)
    expect(stats.weakSpots).toBe(1);
    expect(stats.sprint).toBe(3);
    expect(stats.sprintUnreviewed).toBe(1);
    expect(stats.vocabPrep).toBe(1);
    expect(stats.vocabPrepUnreviewed).toBe(1);
    expect(stats.unreviewed).toBe(1);
    expect(stats.sprintSteps).toEqual([1, 0, 1, 0]);
    expect(stats.vocabPrepSteps).toEqual([0, 0, 0, 0]);
  });

  it("preserves the woven language and exercise-type rotation across consecutive Right answers instead of resetting to slot 0", () => {
    const unitStates: Record<string, UnitStatus> = {
      "mnn-33": "sprint",
      "defi-35": "sprint",
    };

    const mkFr = (id: string, exerciseType: "cloze" | "nuance" | "transform"): StudyItem => ({
      ...items[3],
      id,
      unitId: "defi-35",
      language: "FR",
      exerciseType,
    });
    const mkJp = (id: string): StudyItem => ({
      ...items[0],
      id,
      unitId: "mnn-33",
      language: "JP",
      exerciseType: "vocab",
    });

    const pool: StudyItem[] = [
      mkJp("jp-1"),
      mkJp("jp-2"),
      mkFr("fr-cloze-1", "cloze"),
      mkFr("fr-cloze-2", "cloze"),
      mkFr("fr-nuance-1", "nuance"),
      mkFr("fr-nuance-2", "nuance"),
      mkFr("fr-transform-1", "transform"),
      mkFr("fr-transform-2", "transform"),
    ];

    const now = new Date("2026-12-06T12:00:00Z");
    const reviewStates: Record<string, ReviewState> = {};

    const initial = buildStudyQueue({
      units,
      unitStates,
      items: pool,
      reviewStates,
      langFilter: "ALL",
      now,
    });
    const snapshotIds = initial.map((i) => i.id);

    const seenInSession: StudyItem[] = [];
    for (let step = 0; step < 6; step += 1) {
      const fresh = buildStudyQueue({
        units,
        unitStates,
        items: pool,
        reviewStates,
        langFilter: "ALL",
          now,
      });
      const stabilized = stabilizeStudyQueueOrder(fresh, snapshotIds);
      const current = stabilized[0];
      seenInSession.push(current);

      // Simulate answering Right -> card moves to future due date and leaves queue
      reviewStates[current.id] = gradeBinaryReview(
        reviewStates[current.id],
        current.id,
        true,
        { now }
      );
    }

    // Without stabilization, index 0 would have drained fr-cloze-1, fr-cloze-2, fr-transform-1, fr-transform-2 in a row.
    // With stabilization, we walk the exact woven order (JP + varied FR types).
    expect(seenInSession.map((i) => i.id)).toEqual(snapshotIds.slice(0, 6));
    expect(seenInSession.some((i) => i.language === "JP")).toBe(true);
    const frTypesSeen = seenInSession
      .filter((i) => i.language === "FR")
      .map((i) => i.exerciseType);
    expect(new Set(frTypesSeen).size).toBeGreaterThanOrEqual(2);
  });

  it("allows starting tomorrow early from 21:00 onward once today is complete, and transitions cleanly across midnight", () => {
    const tz = "America/Sao_Paulo";
    const doneToday = {
      studyDate: "2026-12-06",
      effortPoints: 300,
      dailyStageAwarded: true,
    };
    const unfinishedToday = {
      studyDate: "2026-12-06",
      effortPoints: 180,
      dailyStageAwarded: false,
    };

    // 21:59 BRT -> too early
    const beforeCutoff = new Date("2026-12-06T21:59:00-03:00");
    expect(canStartTomorrowEarly(doneToday, beforeCutoff, tz)).toBe(false);

    // 22:00 BRT -> unlocked when today is done or when queue is genuinely empty, still blocked when unfinished with cards left
    const atCutoff = new Date("2026-12-06T22:00:00-03:00");
    expect(canStartTomorrowEarly(doneToday, atCutoff, tz)).toBe(true);
    expect(canStartTomorrowEarly(unfinishedToday, atCutoff, tz)).toBe(false);
    expect(
      canStartTomorrowEarly(
        { studyDate: "2026-12-06", effortPoints: 420, dailyStageAwarded: false },
        atCutoff,
        tz
      )
    ).toBe(false);
    expect(canStartTomorrowEarly(unfinishedToday, atCutoff, tz, { queueEmpty: true })).toBe(true);
    expect(canStartTomorrowEarly(null, atCutoff, tz, { queueEmpty: true })).toBe(true);

    // Once user starts tomorrow (2026-12-07), effective date stays 2026-12-07 and cannot skip +2 days
    const startedTomorrow = {
      studyDate: "2026-12-07",
      effortPoints: 0,
      dailyStageAwarded: false,
    };
    expect(resolveEffectiveStudyDate(startedTomorrow, atCutoff, tz)).toBe("2026-12-07");
    expect(canStartTomorrowEarly(startedTomorrow, atCutoff, tz)).toBe(false);
    expect(canStartTomorrowEarly(startedTomorrow, atCutoff, tz, { queueEmpty: true })).toBe(false);

    // After midnight (00:05 BRT on 2026-12-07), continues 2026-12-07 seamlessly without resetting
    const afterMidnight = new Date("2026-12-07T00:05:00-03:00");
    expect(resolveEffectiveStudyDate(startedTomorrow, afterMidnight, tz)).toBe("2026-12-07");
  });

  it("pulls Learning/Relearning cards due within 10 minutes ONLY when no other due/new cards remain", async () => {
    const { State } = await import("ts-fsrs");
    const now = new Date("2026-12-08T17:00:00Z");

    const maintUnit: CurriculumUnit = {
      id: "mnn-1",
      track: "mnn",
      language: "JP",
      sortOrder: 1,
      code: "L1",
      title: "Lesson 1",
    };

    const mkItem = (id: string): StudyItem => ({
      ...items[0],
      id,
      unitId: "mnn-1",
      language: "JP",
      exerciseType: "vocab",
    });

    const missedMaint = mkItem("maint-missed");
    const dueMaint = mkItem("maint-due");
    const reviewSoon = mkItem("maint-review-soon");

    // Grade missedMaint Wrong -> enters Learning/Relearning with due within 1-10 min
    const missedState = gradeBinaryReview(undefined, missedMaint.id, false, {
      unitStatus: "maintenance",
      now,
    });
    expect(
      missedState.fsrsCard.state === State.Learning ||
        missedState.fsrsCard.state === State.Relearning
    ).toBe(true);

    // dueMaint is already due now
    const dueState = gradeBinaryReview(undefined, dueMaint.id, true, {
      unitStatus: "maintenance",
      now: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000),
    });
    dueState.fsrsCard.due = new Date(now.getTime() - 60_000);

    // reviewTomorrow is a regular State.Review card due tomorrow (must NOT be pulled early!)
    const reviewSoonState = gradeBinaryReview(undefined, reviewSoon.id, true, {
      unitStatus: "maintenance",
      now: new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000),
    });
    reviewSoonState.fsrsCard.state = State.Review;
    reviewSoonState.fsrsCard.due = new Date(now.getTime() + 24 * 60 * 60_000);

    // 1. While dueMaint is still in the queue, missedMaint waits its short-term spacing delay
    const queueWithDue = buildStudyQueue({
      items: [missedMaint, dueMaint, reviewSoon],
      units: [maintUnit],
      unitStates: { "mnn-1": "maintenance" },
      reviewStates: {
        [missedMaint.id]: missedState,
        [dueMaint.id]: dueState,
        [reviewSoon.id]: reviewSoonState,
      },
      langFilter: "ALL",
      now,
    });
    expect(queueWithDue.map((i) => i.id)).toEqual([dueMaint.id]);

    // 2. Once dueMaint is cleared (no other due/new cards left), missedMaint is pulled in
    // via 10-minute learn-ahead, while tomorrow's State.Review card stays scheduled for tomorrow!
    const queueEmptyMain = buildStudyQueue({
      items: [missedMaint, reviewSoon],
      units: [maintUnit],
      unitStates: { "mnn-1": "maintenance" },
      reviewStates: {
        [missedMaint.id]: missedState,
        [reviewSoon.id]: reviewSoonState,
      },
      langFilter: "ALL",
      now,
    });
    expect(queueEmptyMain.map((i) => i.id)).toEqual([missedMaint.id]);
  });

  it("rolls multi-day State.Review cards over by effectiveStudyDate (morning, Start tomorrow early, and 4 AM grace window)", () => {
    const maintUnit: CurriculumUnit = {
      id: "mnn-1",
      track: "mnn",
      language: "JP",
      code: "MNN L1",
      title: "Unit 1",
      sortOrder: 1,
    };
    const cardItem: StudyItem = {
      id: "maint-evening-card",
      unitId: "mnn-1",
      language: "JP",
      exerciseType: "vocab",
      isQuickEligible: true,
      payload: {
        word: "テスト",
        reading: "てすと",
        meaning: "test",
        contextSentence: "テストを受けます。",
        exampleSentence: "テストを受けます。",
        exampleEnglish: "I take a test.",
      },
    };

    // Card due Thursday at 21:20 local (2026-12-10T21:20:00-03:00 = 2026-12-11T00:20:00Z in BRT)
    const rev = gradeBinaryReview(undefined, cardItem.id, true, {
      unitStatus: "maintenance",
      now: new Date("2026-12-08T15:00:00Z"),
    });
    rev.fsrsCard.state = State.Review;
    rev.fsrsCard.due = new Date("2026-12-10T22:00:00Z"); // 2026-12-10 in UTC & BRT (19:00 BRT)

    const reviewStates = { [cardItem.id]: rev };

    // 1. On Wednesday (effectiveStudyDate = 2026-12-09), card is not due yet
    const wedNow = new Date("2026-12-09T15:00:00Z");
    const wedQueue = buildStudyQueue({
      items: [cardItem],
      units: [maintUnit],
      unitStates: { "mnn-1": "maintenance" },
      reviewStates,
      langFilter: "ALL",
      effectiveStudyDate: "2026-12-09",
      now: wedNow,
    });
    expect(wedQueue).toEqual([]);

    // 2. Wednesday night after clicking Start tomorrow early (effectiveStudyDate = 2026-12-10):
    // Thursday's State.Review card unlocks immediately!
    const wedEarlyQueue = buildStudyQueue({
      items: [cardItem],
      units: [maintUnit],
      unitStates: { "mnn-1": "maintenance" },
      reviewStates,
      langFilter: "ALL",
      effectiveStudyDate: "2026-12-10",
      now: new Date("2026-12-09T22:30:00Z"),
    });
    expect(wedEarlyQueue.map((i) => i.id)).toEqual([cardItem.id]);

    // 3. Thursday morning at 10:00 (hours before 22:00 timestamp, effectiveStudyDate = 2026-12-10):
    // already due via study-day rollover, and getNextDueDate returns null (not "today at 22:00")
    const thuMorning = new Date("2026-12-10T10:00:00Z");
    const thuMorningQueue = buildStudyQueue({
      items: [cardItem],
      units: [maintUnit],
      unitStates: { "mnn-1": "maintenance" },
      reviewStates,
      langFilter: "ALL",
      effectiveStudyDate: "2026-12-10",
      now: thuMorning,
    });
    expect(thuMorningQueue.map((i) => i.id)).toEqual([cardItem.id]);
  });

  it("clears isBacklogTrickle on miss so a missed Maintenance trickle card returns via learn-ahead even when maxNewCards is 0", () => {
    const now = new Date("2026-12-08T15:00:00Z");
    const maintUnit: CurriculumUnit = {
      id: "mnn-1",
      track: "mnn",
      language: "JP",
      code: "MNN L1",
      title: "Unit 1",
      sortOrder: 1,
    };
    const trickleItem: StudyItem = {
      id: "maint-trickle-missed",
      unitId: "mnn-1",
      language: "JP",
      exerciseType: "vocab",
      isQuickEligible: true,
      payload: {
        word: "水",
        reading: "みず",
        meaning: "water",
        contextSentence: "水を飲みます。",
        exampleSentence: "水を飲みます。",
        exampleEnglish: "I drink water.",
      },
    };

    const missed = gradeBinaryReview(undefined, trickleItem.id, false, {
      isBacklogTrickle: true,
      unitStatus: "maintenance",
      now,
    });
    expect(missed.isBacklogTrickle).toBe(false);

    const queue = buildStudyQueue({
      items: [trickleItem],
      units: [maintUnit],
      unitStates: { "mnn-1": "maintenance" },
      reviewStates: { [trickleItem.id]: missed },
      langFilter: "ALL",
      maxNewCards: 0,
      now,
    });
    expect(queue.map((i) => i.id)).toEqual([trickleItem.id]);
  });

  it("spaces a missed new Sprint card by its 1m learning step while other new cards remain, and pulls it via learn-ahead once empty", () => {
    const now = new Date("2026-12-09T12:00:00Z");
    const sprintUnit: CurriculumUnit = {
      id: "mnn-33",
      track: "mnn",
      language: "JP",
      code: "MNN L33",
      title: "Imperatives",
      sortOrder: 33,
    };
    const mkSprintVocab = (id: string): StudyItem => ({
      id,
      unitId: "mnn-33",
      language: "JP",
      exerciseType: "vocab",
      isQuickEligible: true,
      payload: {
        word: id,
        reading: id,
        meaning: id,
        contextSentence: "",
        exampleSentence: "",
        exampleEnglish: "",
      },
    });

    const cardA = mkSprintVocab("sprint-new-a");
    const cardB = mkSprintVocab("sprint-new-b");

    // Miss cardA -> due in 1 minute (State.Learning)
    const missedA = gradeBinaryReview(undefined, cardA.id, false, {
      unitStatus: "sprint",
      now,
    });

    // 1. Right after missing cardA, cardB is served first instead of repeating cardA immediately
    const queueWithOtherNew = buildStudyQueue({
      items: [cardA, cardB],
      units: [sprintUnit],
      unitStates: { "mnn-33": "sprint" },
      reviewStates: { [cardA.id]: missedA },
      langFilter: "ALL",
      now,
    });
    expect(queueWithOtherNew.map((i) => i.id)).toEqual([cardB.id]);

    // 2. Once 1 minute elapses, cardA becomes genuinely due and returns ahead of new cards
    const afterOneMin = new Date(now.getTime() + 60 * 1000);
    const queueAfter1m = buildStudyQueue({
      items: [cardA, cardB],
      units: [sprintUnit],
      unitStates: { "mnn-33": "sprint" },
      reviewStates: { [cardA.id]: missedA },
      langFilter: "ALL",
      now: afterOneMin,
    });
    expect(queueAfter1m.map((i) => i.id)).toEqual([cardA.id, cardB.id]);

    // 3. If no other cards remain (maxNewCards = 0), 10-minute learn-ahead pulls cardA right away
    const queueOnlyMissed = buildStudyQueue({
      items: [cardA, cardB],
      units: [sprintUnit],
      unitStates: { "mnn-33": "sprint" },
      reviewStates: { [cardA.id]: missedA },
      langFilter: "ALL",
      maxNewCards: 0,
      now,
    });
    expect(queueOnlyMissed.map((i) => i.id)).toEqual([cardA.id]);
  });

  it("weaves new cards into due reviews after a 3-card due warm-up", () => {
    const due = Array.from({ length: 15 }, (_, i) => `D${i}`);
    const fresh = Array.from({ length: 3 }, (_, i) => `N${i}`);

    // 15 due, 3 new -> 3 warm-up due, remaining 12 / 3 = stride 4
    expect(weaveNewIntoReviews(due, fresh)).toEqual([
      "D0", "D1", "D2",
      "N0", "D3", "D4", "D5", "D6",
      "N1", "D7", "D8", "D9", "D10",
      "N2", "D11", "D12", "D13", "D14",
    ]);

    // Large due backlog caps stride at 4 so new cards still show up during a normal session
    const bigDue = Array.from({ length: 40 }, (_, i) => `D${i}`);
    const wovenBig = weaveNewIntoReviews(bigDue, ["N0", "N1"]);
    expect(wovenBig.indexOf("N0")).toBe(3);
    expect(wovenBig.indexOf("N1")).toBe(8);
    expect(wovenBig).toHaveLength(42);

    // Empty edge cases
    expect(weaveNewIntoReviews([], ["N0", "N1"])).toEqual(["N0", "N1"]);
    expect(weaveNewIntoReviews(["D0", "D1"], [])).toEqual(["D0", "D1"]);
  });

  it("does not immediately resurface a Right-graded 1-day card when studying tomorrow early", () => {
    // 23:18 America/Sao_Paulo on 2026-12-10, while effectiveStudyDate is already 2026-12-11
    const now = new Date("2026-12-11T02:18:00.000Z"); // 23:18 BRT on Dec 10
    const effectiveStudyDate = "2026-12-11";
    const cardItem = items[0];

    const graded = gradeBinaryReview(undefined, cardItem.id, true, {
      unitStatus: "sprint",
      now,
      effectiveStudyDate,
      timeZone: "America/Sao_Paulo",
    });

    expect(studyDateForTimestamp(new Date(graded.fsrsCard.due), "America/Sao_Paulo") > effectiveStudyDate).toBe(true);

    const nextQueue = buildStudyQueue({
      units,
      unitStates: { "mnn-33": "sprint" },
      items: [cardItem],
      reviewStates: { [cardItem.id]: graded },
      langFilter: "ALL",
      effectiveStudyDate,
      now,
    });
    expect(nextQueue).toEqual([]);
  });

  it("estimates Sprint and Vocab graduation days using weaveStudyTiers pacing", async () => {
    const { estimateStageGraduationDays } = await import("@/lib/fsrs");

    // 1:1:1 while all three have unseen cards (8.33/day each at 25/day),
    // then 2:1 for Vocab + Maint (16.67/day Vocab) once Sprint empties,
    // plus ~4 days ramp to reach 2x Right (rooted) at 85% accuracy
    expect(
      estimateStageGraduationDays({
        target: "sprint",
        sprintUnreviewed: 100,
        vocabUnreviewed: 250,
        maintUnreviewed: 1000,
        targetSteps: [0, 0, 0, 0],
        dailyNewCap: 25,
      })
    ).toBe(12 + 4);

    expect(
      estimateStageGraduationDays({
        target: "vocab",
        sprintUnreviewed: 100,
        vocabUnreviewed: 250,
        maintUnreviewed: 1000,
        targetSteps: [0, 0, 0, 0],
        dailyNewCap: 25,
      })
    ).toBe(12 + 9 + 4);

    // When all cards are already at 2x or 3x Right, they are already rooted (0 days)
    expect(
      estimateStageGraduationDays({
        target: "sprint",
        sprintUnreviewed: 0,
        vocabUnreviewed: 0,
        maintUnreviewed: 0,
        targetSteps: [0, 0, 4, 10],
      })
    ).toBe(0);

    // When seen cards are still at 1x Right, fallback is ~3 days to reach 2x Right
    expect(
      estimateStageGraduationDays({
        target: "sprint",
        sprintUnreviewed: 0,
        vocabUnreviewed: 0,
        maintUnreviewed: 0,
        targetSteps: [0, 5, 4, 10],
      })
    ).toBe(3);

    expect(
      estimateStageGraduationDays({
        target: "vocab",
        sprintUnreviewed: 0,
        vocabUnreviewed: 0,
        maintUnreviewed: 0,
        targetSteps: [0, 0, 0, 0],
      })
    ).toBe(0);

    // Lower accuracy and slower weekly cadence push the estimate out
    const baseline = estimateStageGraduationDays({
      target: "vocab",
      sprintUnreviewed: 0,
      vocabUnreviewed: 100,
      maintUnreviewed: 0,
      targetSteps: [0, 0, 0, 0],
      dailyNewCap: 25,
      accuracyRate: 0.85,
      activeDaysPerWeek: 7,
    });
    const lowerAcc = estimateStageGraduationDays({
      target: "vocab",
      sprintUnreviewed: 0,
      vocabUnreviewed: 100,
      maintUnreviewed: 0,
      targetSteps: [0, 0, 0, 0],
      dailyNewCap: 25,
      accuracyRate: 0.7,
      activeDaysPerWeek: 7,
    });
    const slowerCadence = estimateStageGraduationDays({
      target: "vocab",
      sprintUnreviewed: 0,
      vocabUnreviewed: 100,
      maintUnreviewed: 0,
      targetSteps: [0, 0, 0, 0],
      dailyNewCap: 25,
      accuracyRate: 0.85,
      activeDaysPerWeek: 4,
    });
    expect(lowerAcc).toBeGreaterThan(baseline);
    expect(slowerCadence).toBeGreaterThan(baseline);

    // Real in-flight due dates override the step fallback when all cards are seen
    expect(
      estimateStageGraduationDays({
        target: "vocab",
        sprintUnreviewed: 0,
        vocabUnreviewed: 0,
        maintUnreviewed: 0,
        targetSteps: [0, 5, 0, 0],
        inFlightMaxDays: 2,
        accuracyRate: 0.85,
      })
    ).toBe(2);
  });

  it("sanitizes invalid due and last_review dates in hydrateCard so isCardDueNow never throws", () => {
    const base = createInitialReviewState("bad-date-card").fsrsCard;
    const corrupted = {
      ...base,
      state: State.Review,
      due: "not-a-valid-date" as unknown as Date,
      last_review: "also-invalid" as unknown as Date,
    };
    const hydrated = hydrateCard(corrupted);
    expect(Number.isFinite(hydrated.due.getTime())).toBe(true);
    expect(hydrated.last_review).toBeUndefined();
    const now = new Date();
    expect(() => isCardDueNow(hydrated, now.getTime(), todayIsoDate(now))).not.toThrow();
  });

  it("reports <10m waiting learn-ahead cards separately while due cards remain (including missed 4/4 maintenance cards) so due count stays monotonic", () => {
    const now = new Date("2026-12-14T15:00:00Z");
    const unit: CurriculumUnit = {
      id: "mnn-33",
      code: "MNN 33",
      language: "JP",
      track: "mnn",
      title: "Lesson 33",
      sortOrder: 33,
    };
    const cardA: StudyItem = {
      id: "card-a",
      unitId: "mnn-33",
      language: "JP",
      exerciseType: "vocab",
      isQuickEligible: true,
      payload: {
        word: "食べる",
        reading: "たべる",
        meaning: "to eat",
        contextSentence: "",
        exampleSentence: "ごはんを食べます。",
        exampleEnglish: "I eat rice.",
      },
    };
    const cardB: StudyItem = {
      id: "card-b",
      unitId: "mnn-33",
      language: "JP",
      exerciseType: "vocab",
      isQuickEligible: true,
      payload: {
        word: "飲む",
        reading: "のむ",
        meaning: "to drink",
        contextSentence: "",
        exampleSentence: "水を飲みます。",
        exampleEnglish: "I drink water.",
      },
    };

    // Both cards are 4/4 maintenance cards due right now
    const makeDueReview = (id: string): ReviewState => {
      let st: ReviewState | undefined;
      let t = new Date("2026-08-01T12:00:00Z");
      for (let i = 0; i < SPRINT_MASTERY_THRESHOLD; i += 1) {
        st = gradeBinaryReview(st, id, true, { unitStatus: "maintenance", now: t });
        t = new Date(new Date(st.fsrsCard.due).getTime() + 60_000);
      }
      return {
        ...st!,
        fsrsCard: {
          ...st!.fsrsCard,
          state: State.Review,
          due: new Date(now.getTime() - 60_000),
        },
      };
    };

    const reviewStates: Record<string, ReviewState> = {
      "card-a": makeDueReview("card-a"),
      "card-b": makeDueReview("card-b"),
    };

    const initial = buildStudyQueueDetailed({
      units: [unit],
      unitStates: { "mnn-33": "maintenance" },
      items: [cardA, cardB],
      reviewStates,
      langFilter: "JP",
      now,
    });
    expect(initial.queue.length).toBe(2);
    expect(initial.waitingLearnAhead.length).toBe(0);

    // Miss card-a: keeps sprintRightCount=4, enters State.Relearning due in <=10m.
    // Total (queue + waitingLearnAhead) stays 2 instead of dropping to 1!
    reviewStates["card-a"] = gradeBinaryReview(reviewStates["card-a"], "card-a", false, {
      unitStatus: "maintenance",
      now,
    });
    expect(reviewStates["card-a"].sprintRightCount).toBe(SPRINT_MASTERY_THRESHOLD);
    expect(reviewStates["card-a"].fsrsCard.state).toBe(State.Relearning);

    const afterMiss = buildStudyQueueDetailed({
      units: [unit],
      unitStates: { "mnn-33": "maintenance" },
      items: [cardA, cardB],
      reviewStates,
      langFilter: "JP",
      now,
    });
    expect(afterMiss.queue.map((i) => i.id)).toEqual(["card-b"]);
    expect(afterMiss.waitingLearnAhead.map((i) => i.id)).toEqual(["card-a"]);
    expect(afterMiss.queue.length + afterMiss.waitingLearnAhead.length).toBe(2);

    // Answer card-b right: queue empties and pulls card-a from learnAhead -> total drops 2 -> 1!
    reviewStates["card-b"] = gradeBinaryReview(reviewStates["card-b"], "card-b", true, {
      unitStatus: "maintenance",
      now,
    });
    const afterPassB = buildStudyQueueDetailed({
      units: [unit],
      unitStates: { "mnn-33": "maintenance" },
      items: [cardA, cardB],
      reviewStates,
      langFilter: "JP",
      now,
    });
    expect(afterPassB.queue.map((i) => i.id)).toEqual(["card-a"]);
    expect(afterPassB.waitingLearnAhead).toEqual([]);
    expect(afterPassB.queue.length + afterPassB.waitingLearnAhead.length).toBe(1);
  });

  it("promotes waiting learn-ahead cards immediately when only saved or skipped cards remain without pulling extra new cards past maxNewCards", () => {
    const now = new Date("2026-12-15T15:00:00Z");
    const unit: CurriculumUnit = {
      id: "mnn-33",
      code: "MNN 33",
      language: "JP",
      track: "mnn",
      title: "Lesson 33",
      sortOrder: 33,
    };
    const mkCard = (id: string): StudyItem => ({
      id,
      unitId: "mnn-33",
      language: "JP",
      exerciseType: "vocab",
      isQuickEligible: true,
      payload: {
        word: id,
        reading: id,
        meaning: id,
        contextSentence: "",
        exampleSentence: "",
        exampleEnglish: "",
      },
    });
    const missed = mkCard("missed");
    const savedNew = mkCard("saved-new");
    const extraNew = mkCard("extra-new");
    const reviewStates: Record<string, ReviewState> = {
      missed: gradeBinaryReview(undefined, "missed", false, { unitStatus: "sprint", now }),
    };

    const raw = buildStudyQueueDetailed({
      units: [unit],
      unitStates: { "mnn-33": "sprint" },
      items: [missed, savedNew, extraNew],
      reviewStates,
      langFilter: "JP",
      maxNewCards: 1,
      now,
    });
    expect(raw.queue.map((i) => i.id)).toEqual(["saved-new"]);
    expect(raw.waitingLearnAhead.map((i) => i.id)).toEqual(["missed"]);

    const resolved = resolveActiveStudyQueue(raw.queue, raw.waitingLearnAhead, new Set(["saved-new"]));
    expect(resolved.queue.map((i) => i.id)).toEqual(["missed"]);
    expect(resolved.waitingLearnAhead).toEqual([]);
    // extra-new stays excluded because saved-new still occupies the 1-card daily new cap
    expect(resolved.queue.some((i) => i.id === "extra-new")).toBe(false);

    // If the missed card itself is skipped/saved, both queues clear cleanly
    const allHidden = resolveActiveStudyQueue(
      raw.queue,
      raw.waitingLearnAhead,
      new Set(["saved-new", "missed"])
    );
    expect(allHidden).toEqual({ queue: [], waitingLearnAhead: [] });
  });

  it("freezes intraday due and learn-ahead cards at getLockedAtMs while respecting per-language scope, post-lock reviews, and next-day rollover", () => {
    const lockedAt = new Date("2026-12-15T15:00:00Z");
    const fiveMinLater = new Date("2026-12-15T15:05:00Z");
    const jpUnit: CurriculumUnit = {
      id: "mnn-33",
      code: "MNN 33",
      language: "JP",
      track: "mnn",
      title: "Lesson 33",
      sortOrder: 33,
    };
    const frUnit: CurriculumUnit = {
      id: "defi-1",
      code: "Défi 1",
      language: "FR",
      track: "defi",
      title: "Dossier 1",
      sortOrder: 1,
    };
    const mkCard = (id: string, unitId: string, language: "JP" | "FR"): StudyItem => ({
      id,
      unitId,
      language,
      exerciseType: "vocab",
      isQuickEligible: true,
      payload: {
        word: id,
        reading: id,
        meaning: id,
        contextSentence: "",
        exampleSentence: "",
        exampleEnglish: "",
      },
    });
    const jpDueSoon = mkCard("jp-due-2m", "mnn-33", "JP");
    const jpRelearn25m = mkCard("jp-relearn-25m", "mnn-33", "JP");
    const frDueSoon = mkCard("fr-due-2m", "defi-1", "FR");
    const jpSavedMissedAfterLock = mkCard("jp-saved-missed", "mnn-33", "JP");

    const reviewStates: Record<string, ReviewState> = {
      "jp-due-2m": {
        itemId: "jp-due-2m",
        fsrsCard: {
          ...createEmptyCard(lockedAt),
          state: State.Learning,
          due: new Date(lockedAt.getTime() + 2 * 60_000),
          last_review: new Date(lockedAt.getTime() - 60_000),
          reps: 1,
        },
        sprintRightCount: 1,
        isBacklogTrickle: false,
        deferredUntil: null,
        lapseCount: 0,
        lastMissedAt: null,
      },
      "jp-relearn-25m": {
        itemId: "jp-relearn-25m",
        fsrsCard: {
          ...createEmptyCard(lockedAt),
          state: State.Relearning,
          due: new Date(lockedAt.getTime() + 25 * 60_000),
          last_review: new Date(lockedAt.getTime() - 60_000),
          reps: 2,
        },
        sprintRightCount: 0,
        isBacklogTrickle: false,
        deferredUntil: null,
        lapseCount: 1,
        lastMissedAt: new Date(lockedAt.getTime() - 60_000).toISOString(),
      },
      "fr-due-2m": {
        itemId: "fr-due-2m",
        fsrsCard: {
          ...createEmptyCard(lockedAt),
          state: State.Learning,
          due: new Date(lockedAt.getTime() + 2 * 60_000),
          last_review: new Date(lockedAt.getTime() - 60_000),
          reps: 1,
        },
        sprintRightCount: 1,
        isBacklogTrickle: false,
        deferredUntil: null,
        lapseCount: 0,
        lastMissedAt: null,
      },
      "jp-saved-missed": {
        itemId: "jp-saved-missed",
        fsrsCard: {
          ...createEmptyCard(fiveMinLater),
          state: State.Relearning,
          due: new Date(fiveMinLater.getTime() + 10 * 60_000),
          last_review: fiveMinLater,
          reps: 2,
        },
        sprintRightCount: 0,
        isBacklogTrickle: false,
        deferredUntil: null,
        lapseCount: 1,
        lastMissedAt: fiveMinLater.toISOString(),
      },
    };

    // Full lock at 15:00 keeps jp-due-2m, jp-relearn-25m, and fr-due-2m out at 15:05,
    // while jp-saved-missed (reviewed at 15:05 > 15:00) still re-queues via learn-ahead.
    const allLocked = buildStudyQueueDetailed({
      units: [jpUnit, frUnit],
      unitStates: { "mnn-33": "maintenance", "defi-1": "maintenance" },
      items: [jpDueSoon, jpRelearn25m, frDueSoon, jpSavedMissedAfterLock],
      reviewStates,
      langFilter: "ALL",
      maxNewCards: 0,
      effectiveStudyDate: "2026-12-15",
      now: fiveMinLater,
      getLockedAtMs: () => lockedAt.getTime(),
    });
    expect(allLocked.queue.map((i) => i.id)).toEqual(["jp-saved-missed"]);
    expect(allLocked.waitingLearnAhead).toEqual([]);

    // Locking only JP still lets fr-due-2m enter FR/ALL queues when due.
    const jpOnlyLocked = buildStudyQueueDetailed({
      units: [jpUnit, frUnit],
      unitStates: { "mnn-33": "maintenance", "defi-1": "maintenance" },
      items: [jpDueSoon, jpRelearn25m, frDueSoon],
      reviewStates,
      langFilter: "ALL",
      maxNewCards: 0,
      effectiveStudyDate: "2026-12-15",
      now: fiveMinLater,
      getLockedAtMs: (lang) => (lang === "JP" ? lockedAt.getTime() : null),
    });
    expect(jpOnlyLocked.queue.map((i) => i.id)).toEqual(["fr-due-2m"]);
    expect(jpOnlyLocked.waitingLearnAhead).toEqual([]);

    // Next study day clears the lock cutoff so previously held intraday cards resurface.
    const nextDay = new Date("2026-12-16T12:00:00Z");
    const unlockedNextDay = buildStudyQueueDetailed({
      units: [jpUnit, frUnit],
      unitStates: { "mnn-33": "maintenance", "defi-1": "maintenance" },
      items: [jpDueSoon, jpRelearn25m, frDueSoon],
      reviewStates,
      langFilter: "ALL",
      maxNewCards: 0,
      effectiveStudyDate: "2026-12-16",
      now: nextDay,
      getLockedAtMs: () => null,
    });
    expect(unlockedNextDay.queue.map((i) => i.id).sort()).toEqual([
      "fr-due-2m",
      "jp-due-2m",
      "jp-relearn-25m",
    ]);

    // A 10m relearning card with slight clock skew (10m30s ahead) stays in waitingLearnAhead
    // under the 20m Anki-style learn-ahead window so remaining due count does not jump after a break.
    const skewCard = mkCard("jp-relearn-skew", "mnn-33", "JP");
    const activeDue = mkCard("jp-active-due", "mnn-33", "JP");
    const skewRes = buildStudyQueueDetailed({
      units: [jpUnit],
      unitStates: { "mnn-33": "maintenance" },
      items: [activeDue, skewCard],
      reviewStates: {
        "jp-active-due": {
          itemId: "jp-active-due",
          fsrsCard: {
            ...createEmptyCard(lockedAt),
            state: State.Review,
            due: new Date(lockedAt.getTime() - 60_000),
            reps: 3,
          },
          sprintRightCount: 4,
          isBacklogTrickle: false,
          deferredUntil: null,
          lapseCount: 0,
          lastMissedAt: null,
        },
        "jp-relearn-skew": {
          itemId: "jp-relearn-skew",
          fsrsCard: {
            ...createEmptyCard(lockedAt),
            state: State.Relearning,
            due: new Date(lockedAt.getTime() + 10 * 60_000 + 30_000),
            last_review: lockedAt,
            reps: 3,
          },
          sprintRightCount: 4,
          isBacklogTrickle: false,
          deferredUntil: null,
          lapseCount: 1,
          lastMissedAt: lockedAt.toISOString(),
        },
      },
      langFilter: "JP",
      maxNewCards: 0,
      effectiveStudyDate: "2026-12-15",
      now: lockedAt,
    });
    expect(skewRes.queue.map((i) => i.id)).toEqual(["jp-active-due"]);
    expect(skewRes.waitingLearnAhead.map((i) => i.id)).toEqual(["jp-relearn-skew"]);
  });

  it("pulls earliest-due cards first inside Maintenance and active due buckets (keeping lapsed first in Sprint)", () => {
    const now = new Date("2026-12-19T12:00:00Z");
    const jpUnit: CurriculumUnit = {
      id: "mnn-33",
      track: "mnn",
      language: "JP",
      sortOrder: 33,
      code: "MNN L33",
      title: "Imperative",
    };
    const makeVocab = (id: string): StudyItem => ({
      id,
      unitId: "mnn-33",
      language: "JP",
      exerciseType: "vocab",
      isQuickEligible: true,
      payload: items[0].payload,
    });
    const mToday = makeVocab("m-today");
    const m3DaysAgo = makeVocab("m-3d-ago");
    const m1DayAgo = makeVocab("m-1d-ago");

    const makeDueReview = (id: string, dueIso: string, lapseCount = 0): ReviewState => ({
      itemId: id,
      fsrsCard: {
        ...createEmptyCard(new Date("2026-12-01T12:00:00Z")),
        state: State.Review,
        reps: 2,
        due: new Date(dueIso),
      },
      sprintRightCount: 4,
      isBacklogTrickle: false,
      deferredUntil: null,
      lapseCount,
      lastMissedAt: lapseCount > 0 ? "2026-12-18T12:00:00Z" : null,
    });

    const maintQueue = buildStudyQueue({
      units: [jpUnit],
      unitStates: { "mnn-33": "maintenance" },
      items: [mToday, m3DaysAgo, m1DayAgo],
      reviewStates: {
        "m-today": makeDueReview("m-today", "2026-12-19T08:00:00Z"),
        "m-3d-ago": makeDueReview("m-3d-ago", "2026-12-16T08:00:00Z"),
        "m-1d-ago": makeDueReview("m-1d-ago", "2026-12-18T08:00:00Z"),
      },
      langFilter: "JP",
      maxNewCards: 0,
      now,
    });
    expect(maintQueue.map((i) => i.id)).toEqual(["m-3d-ago", "m-1d-ago", "m-today"]);

    // In Sprint: lapsed cards still go first, then earliest-due-first within each group
    const sLate = makeVocab("s-late");
    const sEarly = makeVocab("s-early");
    const sLapsed = makeVocab("s-lapsed");
    const sprintQueue = buildStudyQueue({
      units: [jpUnit],
      unitStates: { "mnn-33": "sprint" },
      items: [sLate, sEarly, sLapsed],
      reviewStates: {
        "s-late": { ...makeDueReview("s-late", "2026-12-19T10:00:00Z", 0), sprintRightCount: 1 },
        "s-early": { ...makeDueReview("s-early", "2026-12-17T10:00:00Z", 0), sprintRightCount: 1 },
        "s-lapsed": { ...makeDueReview("s-lapsed", "2026-12-19T11:00:00Z", 1), sprintRightCount: 0 },
      },
      langFilter: "JP",
      maxNewCards: 0,
      now,
    });
    expect(sprintQueue.map((i) => i.id)).toEqual(["s-lapsed", "s-early", "s-late"]);
  });
});
