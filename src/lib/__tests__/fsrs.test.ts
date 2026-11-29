import { describe, expect, it } from "vitest";
import {
  buildStudyQueue,
  createInitialReviewState,
  deferReviewToTomorrow,
  getUnitMasteryStats,
  getWeakSpots,
  gradeBinaryReview,
  shiftReviewsForTripResume,
  SPRINT_MASTERY_THRESHOLD,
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
  it("grades Right/Wrong cleanly and graduates Sprint unit at fixed 3x Right", () => {
    const now = new Date("2026-11-28T12:00:00Z");
    const reviewStates: Record<string, ReviewState> = {};

    for (const id of ["item-jp-vocab", "item-jp-transform"]) {
      let st: ReviewState | undefined;
      for (let i = 0; i < SPRINT_MASTERY_THRESHOLD; i++) {
        st = gradeBinaryReview(st, id, true, { now });
      }
      reviewStates[id] = st!;
    }

    const stats = getUnitMasteryStats("mnn-33", items, reviewStates);
    expect(stats).toEqual({ mastered: 2, total: 2, isComplete: true });

    // A single Wrong resets sprintRightCount to 0 and increments lapseCount
    const missed = gradeBinaryReview(reviewStates["item-jp-vocab"], "item-jp-vocab", false, { now });
    expect(missed.sprintRightCount).toBe(0);
    expect(missed.lapseCount).toBe(1);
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

  it("defers an item to tomorrow so it leaves today's queue", () => {
    const now = new Date("2026-11-28T12:00:00Z");
    const unitStates: Record<string, UnitStatus> = {
      "mnn-33": "sprint",
      "mnn-32": "maintenance",
      "defi-35": "sprint",
    };
    const deferred = deferReviewToTomorrow(undefined, "item-jp-vocab", now);

    const queue = buildStudyQueue({
      units,
      unitStates,
      items,
      reviewStates: { "item-jp-vocab": deferred },
      langFilter: "ALL",
      quickOnly: false,
      now,
    });

    expect(queue.map((i) => i.id)).not.toContain("item-jp-vocab");
  });

  it("respects quickOnly and focusUnitId filters in Study queue", () => {
    const now = new Date("2026-11-28T12:00:00Z");
    const unitStates: Record<string, UnitStatus> = {
      "mnn-33": "sprint",
      "mnn-32": "maintenance",
      "defi-35": "sprint",
    };

    const quickQueue = buildStudyQueue({
      units,
      unitStates,
      items,
      reviewStates: {},
      langFilter: "ALL",
      quickOnly: true,
      now,
    });
    expect(quickQueue.every((i) => i.isQuickEligible)).toBe(true);
    expect(quickQueue.map((i) => i.id)).not.toContain("item-jp-transform");

    const focusedQueue = buildStudyQueue({
      units,
      unitStates,
      items,
      reviewStates: {},
      langFilter: "ALL",
      quickOnly: false,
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

  it("selects Weak Spots with >= 2 lapses across unlocked units", () => {
    const unitStates: Record<string, UnitStatus> = {
      "mnn-33": "sprint",
      "mnn-32": "locked",
      "defi-35": "sprint",
    };
    const r1 = { ...createInitialReviewState("item-jp-vocab"), lapseCount: 2 };
    const r2 = { ...createInitialReviewState("item-fr-cloze"), lapseCount: 4 };
    const rLocked = { ...createInitialReviewState("item-jp-old"), lapseCount: 5 };

    const weak = getWeakSpots(
      items,
      { "item-jp-vocab": r1, "item-fr-cloze": r2, "item-jp-old": rLocked },
      unitStates,
      "ALL"
    );

    expect(weak.map((w) => w.item.id)).toEqual(["item-fr-cloze", "item-jp-vocab"]);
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
      quickOnly: false,
      canSpeak: false,
    });
    expect(muted.map((i) => i.id)).not.toContain("item-jp-speak");

    const active = buildStudyQueue({
      units,
      unitStates,
      items: [...items, speakItem],
      reviewStates: {},
      langFilter: "JP",
      quickOnly: false,
      canSpeak: true,
    });
    expect(active.map((i) => i.id)).toContain("item-jp-speak");
  });

  it("prioritizes ~70% word & kanji exercises over ~30% grammar exercises", () => {
    const unitStates: Record<string, UnitStatus> = { "mnn-33": "sprint" };
    const mixed: StudyItem[] = [
      ...Array.from({ length: 6 }, (_, i) => ({
        ...items[1],
        id: `grammar-${i}`,
      })),
      ...Array.from({ length: 6 }, (_, i) => ({
        ...items[0],
        id: `vocab-${i}`,
      })),
      ...Array.from({ length: 4 }, (_, i) => ({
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

    const queue = buildStudyQueue({
      units,
      unitStates,
      items: mixed,
      reviewStates: {},
      langFilter: "JP",
      quickOnly: false,
    });

    const firstTen = queue.slice(0, 10);
    const wordOrKanji = firstTen.filter(
      (i) => i.exerciseType === "vocab" || i.exerciseType === "kanji"
    ).length;
    const grammar = firstTen.length - wordOrKanji;
    expect(wordOrKanji).toBe(7);
    expect(grammar).toBe(3);
  });
});
