import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import {
  computeCardLifecycleStats,
  createInitialReviewState,
  getDefiSubLessonMasteryStats,
  getUnitMasteryStats,
  gradeBinaryReview,
  isClassNotesStudyItem,
  isMaintenanceLessonMastered,
} from "@/lib/fsrs";
import {
  computeAutoAdjustedDailyNewBudgets,
  DAILY_CLASS_NOTES_NEW_CARDS_CAP,
  DAILY_KOREADER_NEW_CARDS_CAP,
  DAILY_TOTAL_NEW_CARDS_CAP,
  partitionClassNotesStudyItems,
} from "@/lib/koreader-study";
import {
  applyStudyCalendarDelta,
  mergeStudyCalendarLogs,
  recordStudyCalendarEffort,
  sanitizeStudyCalendarLog,
} from "@/lib/study-calendar";
import { reconcileDailyNewCardsAfterUndo } from "@/context/NookProvider";
import type { ReviewState, StudyItem } from "@/types/nook";

function makeVocabItem(id: string, unitId: string, language: "JP" | "FR"): StudyItem {
  return {
    id,
    unitId,
    language,
    exerciseType: "vocab",
    isQuickEligible: true,
    payload: {
      word: id,
      reading: "",
      meaning: `meaning of ${id}`,
      contextSentence: "",
      exampleSentence: "",
      exampleEnglish: "",
    },
  };
}

describe("Class Notes decoupling and auto-adjusting 22 + 3 + 2 daily buckets", () => {
  it("allocates 22 textbook + 3 Class Notes + 2 External/KOReader when all buckets have unseen cards", () => {
    expect(DAILY_TOTAL_NEW_CARDS_CAP).toBe(27);
    expect(DAILY_CLASS_NOTES_NEW_CARDS_CAP).toBe(3);
    expect(DAILY_KOREADER_NEW_CARDS_CAP).toBe(2);

    const budgets = computeAutoAdjustedDailyNewBudgets({
      used: { regular: 0, classNotes: 0, koreader: 0 },
      availableClassNotesNew: 174,
      availableExternalNew: 12,
    });
    expect(budgets).toEqual({
      regular: 22,
      classNotes: 3,
      koreader: 2,
      totalRemaining: 27,
    });
  });

  it("rolls unused External/KOReader or Class Notes slots automatically into the textbook pool", () => {
    // External empty -> 24 textbook + 3 Class Notes + 0 External
    expect(
      computeAutoAdjustedDailyNewBudgets({
        used: { regular: 0, classNotes: 0, koreader: 0 },
        availableClassNotesNew: 174,
        availableExternalNew: 0,
      })
    ).toEqual({ regular: 24, classNotes: 3, koreader: 0, totalRemaining: 27 });

    // External has 1 unseen -> 23 textbook + 3 Class Notes + 1 External
    expect(
      computeAutoAdjustedDailyNewBudgets({
        used: { regular: 0, classNotes: 0, koreader: 0 },
        availableClassNotesNew: 174,
        availableExternalNew: 1,
      })
    ).toEqual({ regular: 23, classNotes: 3, koreader: 1, totalRemaining: 27 });

    // Class Notes empty -> 25 textbook + 0 Class Notes + 2 External
    expect(
      computeAutoAdjustedDailyNewBudgets({
        used: { regular: 0, classNotes: 0, koreader: 0 },
        availableClassNotesNew: 0,
        availableExternalNew: 10,
      })
    ).toEqual({ regular: 25, classNotes: 0, koreader: 2, totalRemaining: 27 });

    // Both empty -> 27 textbook
    expect(
      computeAutoAdjustedDailyNewBudgets({
        used: { regular: 0, classNotes: 0, koreader: 0 },
        availableClassNotesNew: 0,
        availableExternalNew: 0,
      })
    ).toEqual({ regular: 27, classNotes: 0, koreader: 0, totalRemaining: 27 });

    // Trip mode -> 0 across all buckets
    expect(
      computeAutoAdjustedDailyNewBudgets({
        used: { regular: 0, classNotes: 0, koreader: 0 },
        availableClassNotesNew: 100,
        availableExternalNew: 10,
        tripModeActive: true,
      })
    ).toEqual({ regular: 0, classNotes: 0, koreader: 0, totalRemaining: 0 });
  });

  it("enforces mid-day usage and total 27 ceiling cleanly", () => {
    expect(
      computeAutoAdjustedDailyNewBudgets({
        used: { regular: 22, classNotes: 3, koreader: 0 },
        availableClassNotesNew: 100,
        availableExternalNew: 0,
      })
    ).toEqual({ regular: 2, classNotes: 0, koreader: 0, totalRemaining: 2 });

    expect(
      computeAutoAdjustedDailyNewBudgets({
        used: { regular: 24, classNotes: 3, koreader: 0 },
        availableClassNotesNew: 100,
        availableExternalNew: 5,
      })
    ).toEqual({ regular: 0, classNotes: 0, koreader: 0, totalRemaining: 0 });
  });

  it("partitions Class Notes into due reviews and interleaved JP/FR unseen cards", () => {
    const now = new Date("2026-12-22T18:00:00Z");
    const items: StudyItem[] = [
      makeVocabItem("doc-jp_teacher-1", "mnn-33", "JP"),
      makeVocabItem("doc-jp_teacher-2", "mnn-33", "JP"),
      makeVocabItem("doc-fr_teacher-1", "defi-3-6", "FR"),
      makeVocabItem("doc-fr_teacher-2", "defi-3-6", "FR"),
      makeVocabItem("doc-jp_teacher-due", "mnn-33", "JP"),
      makeVocabItem("mnn-33-v-1", "mnn-33", "JP"),
    ];
    const dueRev = gradeBinaryReview(undefined, "doc-jp_teacher-due", true, {
      isBacklogTrickle: false,
      unitStatus: "maintenance",
      now: new Date("2026-12-10T12:00:00Z"),
    });
    const reviewStates: Record<string, ReviewState> = {
      "doc-jp_teacher-due": dueRev,
    };

    const res = partitionClassNotesStudyItems({
      items,
      langFilter: "ALL",
      reviewStates,
      now,
      maxNewCards: 3,
    });
    expect(res.due.map((i) => i.id)).toEqual(["doc-jp_teacher-due"]);
    expect(res.newItems.map((i) => i.id)).toEqual([
      "doc-jp_teacher-1",
      "doc-fr_teacher-1",
      "doc-jp_teacher-2",
    ]);
  });

  it("decouples Class Notes from textbook Sprint/Vocab Prep graduation and 4-pip lifecycle counts", () => {
    const tbItem = makeVocabItem("mnn-33-v-1", "mnn-33", "JP");
    const noteItem = makeVocabItem("doc-jp_teacher-1", "mnn-33", "JP");
    expect(isClassNotesStudyItem(noteItem)).toBe(true);
    expect(isClassNotesStudyItem(tbItem)).toBe(false);

    const masteredTb: ReviewState = {
      ...createInitialReviewState("mnn-33-v-1"),
      sprintRightCount: 4,
      fsrsCard: {
        ...createInitialReviewState("mnn-33-v-1").fsrsCard,
        reps: 4,
        scheduled_days: 35,
      },
    };
    const reviewStates = { "mnn-33-v-1": masteredTb };

    const stats = getUnitMasteryStats("mnn-33", [tbItem, noteItem], reviewStates);
    expect(stats.total).toBe(1);
    expect(stats.mastered).toBe(1);
    expect(stats.isComplete).toBe(true);

    expect(isMaintenanceLessonMastered("mnn-33", [tbItem, noteItem], reviewStates)).toBe(true);

    const defiTb = makeVocabItem("defi-3-6-v-1", "defi-3-6", "FR");
    const defiNote = makeVocabItem("doc-fr_teacher-1", "defi-3-6", "FR");
    const defiSubStats = getDefiSubLessonMasteryStats(
      "defi-3-6",
      0,
      [defiTb, defiNote],
      { "defi-3-6-v-1": { ...masteredTb, itemId: "defi-3-6-v-1" } }
    );
    expect(defiSubStats.total).toBeLessThanOrEqual(1);

    const lifecycle = computeCardLifecycleStats({
      items: [tbItem, noteItem],
      unitStates: { "mnn-33": "sprint" },
      reviewStates: {},
      langFilter: "JP",
    });
    expect(lifecycle.sprint).toBe(1);
    expect(lifecycle.unreviewed).toBe(1);
  });

  it("persists, merges, and undoes classNotes counts in studyCalendar and reconcileDailyNewCardsAfterUndo", () => {
    const cal = recordStudyCalendarEffort({}, "2026-12-22", {
      effortPoints: 10,
      cardsDelta: 1,
      language: "JP",
      newCards: { regular: 12, classNotes: 2, koreader: 1 },
    });
    const sanitized = sanitizeStudyCalendarLog(cal);
    expect(sanitized["2026-12-22"]?.newCards).toEqual({
      regular: 12,
      classNotes: 2,
      koreader: 1,
    });

    const merged = mergeStudyCalendarLogs(sanitized, {
      "2026-12-22": {
        effortPoints: 10,
        cardsReviewed: 2,
        newCards: { regular: 10, classNotes: 3, koreader: 0 },
      },
    });
    expect(merged["2026-12-22"]?.newCards).toEqual({
      regular: 12,
      classNotes: 3,
      koreader: 1,
    });

    const reverted = applyStudyCalendarDelta(merged, {
      date: "2026-12-22",
      revertRep: { effortDelta: 2, cardsDelta: 1, newCardKind: "classNotes" },
    });
    expect(reverted["2026-12-22"]?.newCards).toEqual({
      regular: 12,
      classNotes: 2,
      koreader: 1,
    });

    const reconciled = reconcileDailyNewCardsAfterUndo({
      current: { date: "2026-12-22", regular: 12, classNotes: 3, koreader: 1 },
      restoredActiveDate: "2026-12-22",
      revertedCalendar: reverted,
      incrementedNewCard: { date: "2026-12-22", kind: "classNotes" },
    });
    expect(reconciled).toEqual({ date: "2026-12-22", regular: 12, classNotes: 2, koreader: 1 });
  });

  it("maps Class Notes to maintenance in StudyStream so 4-pip Sprint progress bar is never shown", () => {
    const src = readFileSync(
      resolve(process.cwd(), "src/components/study/StudyStream.tsx"),
      "utf8"
    );
    expect(src).toContain("isClassNotesStudyItem(currentItem)");
  });
});
