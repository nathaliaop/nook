import { describe, expect, it } from "vitest";
import {
  extractBirthdayFromGooglePeoplePayload,
  extractBirthdayFromUserMetadata,
  fetchGoogleAccountBirthday,
  isBirthdayToday,
  sanitizeBirthdayMonthDay,
} from "@/lib/birthday";
import { applyStudyEffort, DAILY_EFFORT_TARGET } from "@/lib/garden";
import { formatInputLimitWarning, INPUT_LIMIT_WARNING_CLASS } from "@/hooks/useInputLimitWarning";
import type { DailyEffortState, GardenActiveState } from "@/types/nook";

describe("Admin birthday detection and 2x garden boost", () => {
  it("sanitizes month/day pairs and extracts only month and day from Google People API payloads", () => {
    expect(sanitizeBirthdayMonthDay(11, 20)).toEqual({ month: 11, day: 20 });
    expect(sanitizeBirthdayMonthDay("2", "29")).toEqual({ month: 2, day: 29 });
    expect(sanitizeBirthdayMonthDay(2, 30)).toBeNull();
    expect(sanitizeBirthdayMonthDay(13, 1)).toBeNull();

    // Prefers ACCOUNT / primary source and strips birth year
    const payload = {
      birthdays: [
        {
          metadata: { primary: false, source: { type: "PROFILE" } },
          date: { month: 1, day: 5 },
        },
        {
          metadata: { primary: true, source: { type: "ACCOUNT" } },
          date: { year: 1995, month: 11, day: 20 },
        },
      ],
    };
    expect(extractBirthdayFromGooglePeoplePayload(payload)).toEqual({
      month: 11,
      day: 20,
    });
    expect(extractBirthdayFromGooglePeoplePayload({ birthdays: [] })).toBeNull();
  });

  it("fetches birthday via Google People API with Bearer token and fails quietly on errors", async () => {
    let authHeader: string | null = null;
    const okFetch = (async (_input: RequestInfo | URL, init?: RequestInit) => {
      authHeader = new Headers(init?.headers).get("Authorization");
      return new Response(
        JSON.stringify({
          birthdays: [
            {
              metadata: { primary: true, source: { type: "ACCOUNT" } },
              date: { year: 1998, month: 6, day: 14 },
            },
          ],
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      );
    }) as typeof fetch;

    const fetched = await fetchGoogleAccountBirthday("ya29.test_token", okFetch);
    expect(fetched).toEqual({ month: 6, day: 14 });
    expect(authHeader).toBe("Bearer ya29.test_token");

    const forbiddenFetch = (async () => new Response("Forbidden", { status: 403 })) as typeof fetch;
    expect(await fetchGoogleAccountBirthday("ya29.test_token", forbiddenFetch)).toBeNull();
    expect(await fetchGoogleAccountBirthday("", okFetch)).toBeNull();
  });

  it("matches local calendar birthday including Feb 29 on non-leap years and reads Supabase metadata", () => {
    expect(
      extractBirthdayFromUserMetadata({ birthday_month: 12, birthday_day: 2 })
    ).toEqual({ month: 12, day: 2 });
    expect(extractBirthdayFromUserMetadata({})).toBeNull();

    expect(isBirthdayToday({ month: 12, day: 2 }, new Date(2026, 11, 2, 10, 0))).toBe(true);
    expect(isBirthdayToday({ month: 12, day: 3 }, new Date(2026, 11, 2, 10, 0))).toBe(false);
    // Leap-day birthday celebrates on Feb 28 in non-leap year 2026
    expect(isBirthdayToday({ month: 2, day: 29 }, new Date(2026, 1, 28, 9, 0))).toBe(true);
    expect(isBirthdayToday({ month: 2, day: 29 }, new Date(2028, 1, 28, 9, 0))).toBe(false);
    expect(isBirthdayToday({ month: 2, day: 29 }, new Date(2028, 1, 29, 9, 0))).toBe(true);

    // Studying tomorrow early (e.g. Dec 24 after 22:00 with effectiveStudyDate = 2026-12-25)
    expect(
      isBirthdayToday({ month: 12, day: 25 }, new Date(2026, 11, 24, 22, 50), "2026-12-25")
    ).toBe(true);
    expect(
      isBirthdayToday({ month: 12, day: 25 }, new Date(2026, 11, 24, 22, 50), "2026-12-24")
    ).toBe(false);
    expect(
      isBirthdayToday({ month: 2, day: 29 }, new Date(2026, 1, 27, 22, 30), "2026-02-28")
    ).toBe(true);
  });

  it("doubles daily garden effort with effortMultiplier=2 so daily cap fills twice as fast", () => {
    const now = new Date("2026-12-02T15:00:00Z");
    const baseDaily: DailyEffortState = {
      studyDate: "2026-12-02",
      effortPoints: 0,
      dailyStageAwarded: false,
    };
    const baseActive: GardenActiveState = {
      speciesId: "camellia",
      language: "JP",
      stage: 0,
      effortInStage: 0,
      secondarySpeciesId: "lavender",
      secondaryStage: 0,
      secondaryEffortInStage: 0,
    };

    const normal = applyStudyEffort(baseDaily, baseActive, "produce", now, {
      language: "JP",
    });
    const boosted = applyStudyEffort(baseDaily, baseActive, "produce", now, {
      language: "JP",
      effortMultiplier: 2,
    });

    expect(boosted.dailyEffort.effortPoints).toBe(normal.dailyEffort.effortPoints * 2);
    expect(boosted.gardenActive.effortInStage).toBe((normal.gardenActive.effortInStage ?? 0) * 2);
    expect(boosted.dailyEffort.effortPoints).toBeLessThanOrEqual(DAILY_EFFORT_TARGET);
  });

  it("uses one unified warning style and copy across all input limits", () => {
    expect(INPUT_LIMIT_WARNING_CLASS).toBe("text-xs text-[var(--nook-warn)]");
    expect(
      formatInputLimitWarning({ reason: "paste", maxChars: 1200, isPt: false })
    ).toBe("Pasted text was trimmed to 1,200 characters.");
    expect(
      formatInputLimitWarning({ reason: "paste", maxChars: 25000, isPt: false })
    ).toBe("Pasted text was trimmed to 25,000 characters.");
    expect(
      formatInputLimitWarning({ reason: "type", maxChars: 4000, isPt: false })
    ).toBe("Limit of 4,000 characters reached.");
    expect(
      formatInputLimitWarning({ reason: "paste", maxChars: 1200, isPt: true })
    ).toBe("Texto colado limitado a 1.200 caracteres.");
  });
});
