import { describe, expect, it } from "vitest";
import { isCounterClozeItem } from "@/data/jp-counters";
import { getLessonRecap } from "@/data/lesson-recaps";
import {
  getGradedReadingPtOverlay,
  getStudyItemPtOverlay,
  localizeLessonRecap,
  localizeUnit,
} from "@/i18n/localize";
import {
  applyStudyEffort,
  condenseGardenBlooms,
  countWeeklyCompletedChats,
  countWeeklyEssays,
  formatGrowWindow,
  hasPendingWeeklyDeskActions,
} from "@/lib/garden";
import { mergeOrchardStates, sanitizeOrchardState } from "@/lib/orchard";
import {
  computeKnownSoFar,
  removeStudyCalendarActivity,
  sanitizeStudyCalendarLog,
} from "@/lib/study-calendar";
import type { CurriculumUnit } from "@/types/nook";

describe("Batch 4 regression tests: Orchard, Garden, Calendar, Lessons, and prototype-key safety", () => {
  it("drops invalid Orchard timestamps during sanitizeOrchardState", () => {
    const clean = sanitizeOrchardState({
      active: {
        PT: {
          speciesId: "jabuticaba",
          language: "PT",
          stage: 2,
          effortInStage: 3,
          plantedAt: "not-a-date",
        },
      },
      harvests: [
        { id: "bad-1", speciesId: "caju", harvestedAt: "invalid" },
        { id: "bad-2", speciesId: "caju" },
        {
          id: "ok-1",
          speciesId: "caju",
          harvestedAt: "2026-12-10T12:00:00.000Z",
          plantedAt: "bogus",
        },
      ],
    });
    expect(clean.active.PT?.plantedAt).toBeUndefined();
    expect(clean.harvests).toHaveLength(1);
    expect(clean.harvests[0].id).toBe("ok-1");
    expect(clean.harvests[0].plantedAt).toBeUndefined();
  });

  it("keeps higher orchard progress without a harvest, and adopts newer planting after a merged harvest", () => {
    const noHarvest = mergeOrchardStates(
      {
        active: {
          PT: {
            speciesId: "jabuticaba",
            language: "PT",
            stage: 3,
            effortInStage: 7,
            plantedAt: "2026-12-01T10:00:00.000Z",
          },
        },
        harvests: [],
      },
      {
        active: {
          PT: {
            speciesId: "jabuticaba",
            language: "PT",
            stage: 0,
            effortInStage: 1,
            plantedAt: "2026-12-05T10:00:00.000Z",
          },
        },
        harvests: [],
      }
    );
    expect(noHarvest.active.PT?.stage).toBe(3);
    expect(noHarvest.active.PT?.effortInStage).toBe(7);

    const afterHarvest = mergeOrchardStates(
      {
        active: {
          EN: {
            speciesId: "blackberry",
            language: "EN",
            stage: 4,
            effortInStage: 0,
            plantedAt: "2026-12-01T10:00:00.000Z",
          },
        },
        harvests: [],
      },
      {
        active: {
          EN: {
            speciesId: "apple",
            language: "EN",
            stage: 0,
            effortInStage: 0,
            plantedAt: "2026-12-12T10:00:00.000Z",
          },
        },
        harvests: [
          {
            id: "h-1",
            speciesId: "blackberry",
            language: "EN",
            plantedAt: "2026-12-01T10:00:00.000Z",
            harvestedAt: "2026-12-12T10:00:00.000Z",
          },
        ],
      }
    );
    expect(afterHarvest.active.EN?.speciesId).toBe("apple");
    expect(afterHarvest.active.EN?.stage).toBe(0);
  });

  it("seeds legacy undefined companion plant stage from primary stage when watering secondary language", () => {
    const res = applyStudyEffort(
      { studyDate: "2026-12-15", effortPoints: 0, dailyStageAwarded: false },
      { speciesId: "camellia", language: "JP", stage: 2, effortInStage: 0 },
      "vocab",
      new Date("2026-12-15T15:00:00Z"),
      { language: "FR" }
    );
    expect(res.gardenActive.secondaryStage).toBe(2);
    expect((res.gardenActive.secondaryEffortInStage ?? 0) > 0).toBe(true);
  });

  it("pluralizes ginkgo leaf as leaves and includes years across cross-year grow windows", () => {
    const condensed = condenseGardenBlooms([
      {
        id: "g1",
        speciesId: "ginkgo",
        language: "JP",
        reason: "Milestone",
        bloomedAt: "2026-11-01T12:00:00Z",
      },
      {
        id: "g2",
        speciesId: "ginkgo",
        language: "JP",
        reason: "Milestone",
        bloomedAt: "2026-11-02T12:00:00Z",
      },
    ]);
    expect(condensed[0].subtitle).toContain("leaves");

    const crossYear = formatGrowWindow("2025-12-29T15:00:00Z", "2026-01-03T15:00:00Z", "en");
    expect(crossYear).toContain("2025");
    expect(crossYear).toContain("2026");

    const sameYear = formatGrowWindow("2026-05-01T15:00:00Z", "2026-05-05T15:00:00Z", "en");
    expect(sameYear).not.toContain("2026");
  });

  it("ignores invalid composition timestamps and honors the 00:00-03:59 grace window in weekly helpers", () => {
    const completedChatBody = Array.from({ length: 8 }, (_, i) => `You: line ${i}`).join("\n");
    const mondayTwoAmLocal = new Date(2026, 11, 14, 2, 0, 0).toISOString();
    const mondayNoonLocal = new Date(2026, 11, 14, 12, 0, 0).toISOString();
    const comps = [
      { prompt: "[Chat] Bad", essayText: completedChatBody, createdAt: "not-a-date" },
      { prompt: "[Chat] LateSun", essayText: completedChatBody, createdAt: mondayTwoAmLocal },
      { prompt: "Write an essay", essayText: "Body", createdAt: "invalid" },
      { prompt: "Write an essay", essayText: "Body", createdAt: mondayTwoAmLocal },
      { prompt: "Write an essay 2", essayText: "Body", createdAt: mondayNoonLocal },
    ];
    expect(countWeeklyCompletedChats(comps, "2026-12-14")).toBe(0);
    expect(countWeeklyEssays(comps, "2026-12-14")).toBe(1);
    expect(countWeeklyEssays(comps, "2026-12-13")).toBe(1);
    expect(
      hasPendingWeeklyDeskActions({
        studyCalendar: {},
        compositions: comps,
        todayIso: "2026-12-14",
      })
    ).toBe(true);
  });

  it("drops sub-half-second durations and clears stale day languages when removing an activity", () => {
    const sanitized = sanitizeStudyCalendarLog({
      "2026-12-15": {
        effortPoints: 0,
        cardsReviewed: 0,
        dailyGoalReached: false,
        timeSeconds: { study: 0.2 },
      },
    });
    expect(sanitized["2026-12-15"]?.timeSeconds).toBeUndefined();

    const updated = removeStudyCalendarActivity(
      {
        "2026-12-15": {
          effortPoints: 0,
          cardsReviewed: 0,
          dailyGoalReached: false,
          languages: ["JP", "FR"],
          activities: [
            { id: "a1", kind: "read", language: "FR", title: "Story" },
            { id: "a2", kind: "watch", language: "JP", title: "Clip" },
          ],
        },
      },
      "2026-12-15",
      "a1"
    );
    expect(updated["2026-12-15"]?.languages).toEqual(["JP"]);
  });

  it("returns empty results for Object.prototype property names", () => {
    expect(getLessonRecap("constructor")).toBeNull();
    expect(getLessonRecap("toString")).toBeNull();
    expect(getStudyItemPtOverlay("toString")).toBeUndefined();
    expect(getGradedReadingPtOverlay("constructor", "pt")).toBeUndefined();
    expect(isCounterClozeItem("toString")).toBe(false);

    const protoUnit: CurriculumUnit = {
      id: "constructor",
      code: "C1",
      title: "Original",
      language: "JP",
      track: "mnn",
      sortOrder: 999,
    };
    expect(localizeUnit(protoUnit, "pt").title).toBe("Original");
    const recap = { unitId: "constructor", grammarPoints: [] };
    expect(localizeLessonRecap("constructor", recap, "pt")).toBe(recap);
    expect(
      computeKnownSoFar({
        items: [],
        units: [protoUnit],
        reviewStates: {},
        langFilter: "ALL",
        periodDateKeys: ["2026-12-15"],
      })
    ).toEqual({
      words: { total: 0, gained: 0 },
      kanji: { total: 0, gained: 0 },
      grammarPoints: { total: 0, gained: 0 },
    });
  });
});
