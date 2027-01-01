import { describe, expect, it } from "vitest";
import {
  AUTO_PAUSE_MIN_MISSED_DAYS,
  createInitialReviewState,
  detectAutoPausePlan,
  shiftReviewsByDuration,
} from "@/lib/fsrs";
import { computeAutoAdjustedDailyNewBudgets, DAILY_TOTAL_NEW_CARDS_CAP } from "@/lib/koreader-study";
import {
  buildStudyCalendarMap,
  clearStudyCalendarAutoPausedDays,
  isCalendarDayActive,
  mergeStudyCalendarLogs,
  recordStudyCalendarAutoPausedDays,
  sanitizeStudyCalendarLog,
} from "@/lib/study-calendar";
import type { NookStoreState } from "@/types/nook";

describe("Automatic inactivity pause rescue", () => {
  const tz = "America/Sao_Paulo";

  it("returns null for brand-new users, active Trip mode, today reviews, and single missed days", () => {
    // Brand-new user (no reviews)
    expect(
      detectAutoPausePlan({
        reviewStates: {},
        effectiveStudyDate: "2027-01-03",
        timeZone: tz,
      })
    ).toBeNull();

    const revDec30 = createInitialReviewState("card-1", {
      now: new Date("2026-12-30T15:00:00.000Z"),
    });
    revDec30.fsrsCard.last_review = new Date("2026-12-30T15:00:00.000Z");

    // Manual Trip mode active -> never auto-pause
    expect(
      detectAutoPausePlan({
        reviewStates: { "card-1": revDec30 },
        tripModeStartedAt: "2026-12-31T12:00:00.000Z",
        effectiveStudyDate: "2027-01-03",
        timeZone: tz,
      })
    ).toBeNull();

    // Only 1 full missed day (Dec 31 missed, today Jan 1) -> below threshold
    expect(
      detectAutoPausePlan({
        reviewStates: { "card-1": revDec30 },
        effectiveStudyDate: "2027-01-01",
        timeZone: tz,
      })
    ).toBeNull();

    // Already reviewed today
    const revToday = createInitialReviewState("card-2", {
      now: new Date("2027-01-03T15:00:00.000Z"),
    });
    revToday.fsrsCard.last_review = new Date("2027-01-03T15:00:00.000Z");
    expect(
      detectAutoPausePlan({
        reviewStates: { "card-1": revDec30, "card-2": revToday },
        effectiveStudyDate: "2027-01-03",
        timeZone: tz,
      })
    ).toBeNull();
  });

  it("detects 2+ consecutive zero-review days and respects already-covered trip/auto-paused days", () => {
    const revDec30 = createInitialReviewState("card-1", {
      now: new Date("2026-12-30T15:00:00.000Z"),
    });
    revDec30.fsrsCard.last_review = new Date("2026-12-30T15:00:00.000Z");

    // Dec 31 + Jan 1 missed, today Jan 2 -> 2 missed days
    const plan = detectAutoPausePlan({
      reviewStates: { "card-1": revDec30 },
      effectiveStudyDate: "2027-01-02",
      timeZone: tz,
    });
    expect(plan).toEqual({
      missedDateKeys: ["2026-12-31", "2027-01-01"],
      missedDays: AUTO_PAUSE_MIN_MISSED_DAYS,
      shiftMs: 2 * 24 * 60 * 60 * 1000,
    });

    // If Dec 31 was already covered by tripDay, only Jan 1 is missed (< 2) -> null
    expect(
      detectAutoPausePlan({
        reviewStates: { "card-1": revDec30 },
        studyCalendar: {
          "2026-12-31": { cardsReviewed: 0, tripDay: true },
        },
        effectiveStudyDate: "2027-01-02",
        timeZone: tz,
      })
    ).toBeNull();

    // If Dec 31 + Jan 1 were already auto-paused, and Jan 2 + Jan 3 are missed before Jan 4 -> shifts only Jan 2 + Jan 3
    const planAfterPreviousFreeze = detectAutoPausePlan({
      reviewStates: { "card-1": revDec30 },
      studyCalendar: {
        "2026-12-31": { cardsReviewed: 0, autoPausedDay: true },
        "2027-01-01": { cardsReviewed: 0, autoPausedDay: true },
      },
      effectiveStudyDate: "2027-01-04",
      timeZone: tz,
    });
    expect(planAfterPreviousFreeze).toEqual({
      missedDateKeys: ["2027-01-02", "2027-01-03"],
      missedDays: 2,
      shiftMs: 2 * 24 * 60 * 60 * 1000,
    });
  });

  it("shifts review due timestamps by exact duration while keeping full 27 daily new cards available", () => {
    const baseDue = new Date("2026-12-31T15:00:00.000Z");
    const rev = createInitialReviewState("card-1", { now: new Date("2026-12-28T15:00:00.000Z") });
    rev.fsrsCard.due = baseDue;

    const shiftMs = 3 * 24 * 60 * 60 * 1000;
    const shifted = shiftReviewsByDuration({ "card-1": rev }, shiftMs);
    expect(shifted["card-1"].fsrsCard.due.getTime()).toBe(baseDue.getTime() + shiftMs);

    // Daily new card budget remains intact (27 total) because Trip mode is off
    const budgets = computeAutoAdjustedDailyNewBudgets({
      used: { regular: 0, classNotes: 0, koreader: 0 },
      availableClassNotesNew: 10,
      availableExternalNew: 10,
      tripModeActive: false,
    });
    expect(budgets.totalRemaining).toBe(DAILY_TOTAL_NEW_CARDS_CAP);
  });

  it("persists, merges, clears, and surfaces autoPausedDay on calendar without inflating activeDays", () => {
    const recorded = recordStudyCalendarAutoPausedDays(undefined, [
      "2026-12-31",
      "2027-01-01",
    ]);
    expect(recorded["2026-12-31"]?.autoPausedDay).toBe(true);
    expect(recorded["2027-01-01"]?.autoPausedDay).toBe(true);

    const sanitized = sanitizeStudyCalendarLog(recorded);
    expect(sanitized["2026-12-31"]?.autoPausedDay).toBe(true);

    const merged = mergeStudyCalendarLogs(
      { "2026-12-31": { effortPoints: 0, cardsReviewed: 0, autoPausedDay: true } },
      { "2027-01-01": { effortPoints: 0, cardsReviewed: 0, autoPausedDay: true } }
    );
    expect(merged["2026-12-31"]?.autoPausedDay).toBe(true);
    expect(merged["2027-01-01"]?.autoPausedDay).toBe(true);

    const minimalState: NookStoreState = {
      unitStates: {},
      reviewStates: {},
      dailyEffort: { studyDate: "2027-01-02", effortPoints: 0, dailyStageAwarded: false },
      gardenActive: { speciesId: "camellia", language: "JP", stage: 0 },
      gardenBlooms: [],
      compositions: [],
      extraItems: [],
      settings: {
        theme: "dark",
        uiLocale: "pt",
        showAllLang: true,
        autoGuidedKanji: true,
        autoPlayAudio: false,
        tripModeStartedAt: null,
        essayCredits: 1,
        essayNextCreditAt: "2027-01-02T00:00:00.000Z",
        lastDocsSyncedAt: null,
        studyCalendar: merged,
      },
    };

    const map = buildStudyCalendarMap({
      state: minimalState,
      langFilter: "FR",
      locale: "pt",
      now: new Date("2027-01-02T15:00:00.000Z"),
    });
    const dec31 = map.get("2026-12-31");
    expect(dec31?.autoPausedDay).toBe(true);
    expect(isCalendarDayActive(dec31)).toBe(false);

    // Clearing autoPausedDay prunes empty records cleanly
    const cleared = clearStudyCalendarAutoPausedDays(merged, ["2026-12-31", "2027-01-01"]);
    expect(cleared["2026-12-31"]).toBeUndefined();
    expect(cleared["2027-01-01"]).toBeUndefined();
  });
});
