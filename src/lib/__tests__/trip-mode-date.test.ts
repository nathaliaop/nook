import { describe, expect, it } from "vitest";
import {
  createInitialReviewState,
  getTripModeBackdateBounds,
  resolveTripModeStartTimestamp,
  shiftIsoDateDays,
  shiftReviewsForTripResume,
  studyDateForTimestamp,
  todayIsoDate,
  TRIP_MODE_BACKDATE_MAX_DAYS,
} from "@/lib/fsrs";
import { getTripModeDateKeys } from "@/lib/study-calendar";

describe("Trip mode start-date adjustment", () => {
  const tz = "America/Sao_Paulo";
  const now = new Date("2027-01-01T17:00:00.000Z"); // 2027-01-01 14:00 BRT

  it("shifts ISO dates cleanly across month and year boundaries", () => {
    expect(shiftIsoDateDays("2027-01-01", -1)).toBe("2026-12-31");
    expect(shiftIsoDateDays("2027-01-01", -14)).toBe("2026-12-18");
    expect(shiftIsoDateDays("2024-03-01", -1)).toBe("2024-02-29");
    expect(shiftIsoDateDays("2026-12-31", 1)).toBe("2027-01-01");
  });

  it("computes 14-day backdate bounds capped at today and preserves earlier active trips", () => {
    const bounds = getTripModeBackdateBounds(now, tz);
    expect(bounds).toEqual({
      minIso: shiftIsoDateDays("2027-01-01", -TRIP_MODE_BACKDATE_MAX_DAYS),
      maxIso: "2027-01-01",
    });

    const olderTripBounds = getTripModeBackdateBounds(
      now,
      tz,
      "2026-12-01T12:00:00.000Z"
    );
    expect(olderTripBounds).toEqual({
      minIso: "2026-12-01",
      maxIso: "2027-01-01",
    });
  });

  it("resolves today to now and past dates to local morning inside the chosen study day", () => {
    expect(resolveTripModeStartTimestamp("2027-01-01", now, tz)).toBe(
      now.toISOString()
    );

    const dec31 = resolveTripModeStartTimestamp("2026-12-31", now, tz);
    expect(dec31).toBe("2026-12-31T12:00:00.000Z"); // 09:00 BRT
    expect(todayIsoDate(new Date(dec31!), tz)).toBe("2026-12-31");
    expect(studyDateForTimestamp(new Date(dec31!), tz)).toBe("2026-12-31");

    // Calendar marks both Dec 31 and Jan 1 as trip days
    expect(getTripModeDateKeys(dec31, now, undefined, tz)).toEqual([
      "2026-12-31",
      "2027-01-01",
    ]);
  });

  it("rejects malformed, future, and out-of-range dates", () => {
    expect(resolveTripModeStartTimestamp("2027-01-02", now, tz)).toBeNull();
    expect(resolveTripModeStartTimestamp("2026-12-17", now, tz)).toBeNull();
    expect(resolveTripModeStartTimestamp("2026-02-30", now, tz)).toBeNull();
    expect(resolveTripModeStartTimestamp("not-a-date", now, tz)).toBeNull();
  });

  it("works safely with shiftReviewsForTripResume when cards were reviewed on the backdated day", () => {
    const dec31Start = resolveTripModeStartTimestamp("2026-12-31", now, tz)!;
    const resumeAt = new Date("2027-01-03T17:00:00.000Z"); // Jan 3 14:00 BRT

    // Card unreviewed on Dec 31 (due Dec 31 afternoon)
    const untouched = createInitialReviewState("untouched", {
      now: new Date("2026-12-28T15:00:00.000Z"),
    });
    untouched.fsrsCard.due = new Date("2026-12-31T18:00:00.000Z");
    untouched.fsrsCard.last_review = new Date("2026-12-28T15:00:00.000Z");

    // Card reviewed on Dec 31 night (22:43 BRT = Jan 1 01:43Z)
    const reviewedNight = createInitialReviewState("reviewed-night", {
      now: new Date("2027-01-01T01:43:00.000Z"),
    });
    reviewedNight.fsrsCard.due = new Date("2027-01-04T01:43:00.000Z");
    reviewedNight.fsrsCard.last_review = new Date("2027-01-01T01:43:00.000Z");

    const shifted = shiftReviewsForTripResume(
      { untouched, "reviewed-night": reviewedNight },
      dec31Start,
      resumeAt
    );

    // Untouched shifts by full (resumeAt - dec31Start) = 3d 5h
    expect(shifted.untouched.fsrsCard.due.getTime()).toBe(
      new Date("2026-12-31T18:00:00.000Z").getTime() +
        (resumeAt.getTime() - new Date(dec31Start).getTime())
    );
    // Night-reviewed card anchors at its Dec 31 night review instead of over-shifting
    expect(shifted["reviewed-night"].fsrsCard.due.getTime()).toBe(
      new Date("2027-01-04T01:43:00.000Z").getTime() +
        (resumeAt.getTime() - new Date("2027-01-01T01:43:00.000Z").getTime())
    );
  });
});
