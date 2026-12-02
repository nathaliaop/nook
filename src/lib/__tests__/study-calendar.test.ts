import { describe, expect, it } from "vitest";
import {
  buildStudyCalendarMap,
  getCalendarDayLevel,
  getLastNDaysKeys,
  getOrderedDayIcons,
  mergeStudyCalendarLogs,
  recordStudyCalendarActivity,
  recordStudyCalendarEffort,
  removeStudyCalendarActivity,
  sanitizeStudyCalendarLog,
  splitBottomAnchoredIcons,
  summarizeCalendarRange,
} from "@/lib/study-calendar";
import type { NookStoreState } from "@/types/nook";

function makeBaseState(overrides?: Partial<NookStoreState>): NookStoreState {
  return {
    unitStates: {},
    reviewStates: {},
    dailyEffort: {
      studyDate: "2026-12-02",
      effortPoints: 0,
      dailyStageAwarded: false,
    },
    gardenActive: {
      speciesId: "camellia",
      language: "JP",
      stage: 0,
    },
    gardenBlooms: [],
    compositions: [],
    settings: {
      theme: "dark",
      showAllLang: true,
      autoGuidedKanji: true,
      tripModeStartedAt: null,
      essayCredits: 1,
      essayNextCreditAt: "2026-12-09T00:00:00.000Z",
      lastDocsSyncedAt: null,
    },
    extraItems: [],
    ...overrides,
  };
}

describe("Study Calendar log, aggregation, and layout helpers", () => {
  it("records effort and activities, upgrades Mini-Book final chapter without double-counting, and removes toggled entries", () => {
    let log = recordStudyCalendarEffort(undefined, "2026-12-02", {
      effortPoints: 150,
      cardsDelta: 12,
      language: "JP",
    });
    log = recordStudyCalendarActivity(log, "2026-12-02", {
      id: "read:jp-book-1:ch:3",
      kind: "read",
      language: "JP",
      title: "Midnight Train",
      chapterNumber: 4,
    });
    // Completing the full book on chapter 4 upgrades the same entry in place (never double-counts)
    log = recordStudyCalendarActivity(log, "2026-12-02", {
      id: "read:jp-book-1:ch:3",
      kind: "read",
      language: "JP",
      title: "Midnight Train",
      chapterNumber: 4,
      bookFinished: true,
    });
    log = recordStudyCalendarActivity(log, "2026-12-02", {
      id: "watch:fr-video-1",
      kind: "watch",
      language: "FR",
      title: "Pourquoi dort-on ?",
    });

    expect(log["2026-12-02"]?.activities).toHaveLength(2);
    expect(log["2026-12-02"]?.activities?.[0]).toEqual({
      id: "read:jp-book-1:ch:3",
      kind: "read",
      language: "JP",
      title: "Midnight Train",
      chapterNumber: 4,
      bookFinished: true,
    });

    log = removeStudyCalendarActivity(log, "2026-12-02", "watch:fr-video-1");
    expect(log["2026-12-02"]?.activities).toHaveLength(1);

    const sanitized = sanitizeStudyCalendarLog({
      "bad-date": { effortPoints: 50, cardsReviewed: 5 },
      "2026-12-02": log["2026-12-02"],
    });
    expect(Object.keys(sanitized)).toEqual(["2026-12-02"]);
  });

  it("merges multi-device StudyCalendarLog entries safely without losing activities or effort", () => {
    const local = recordStudyCalendarActivity(
      recordStudyCalendarEffort(undefined, "2026-12-02", {
        effortPoints: 180,
        cardsDelta: 15,
        language: "JP",
      }),
      "2026-12-02",
      {
        id: "read:story-a",
        kind: "read",
        language: "JP",
        title: "Story A",
      }
    );
    const cloud = recordStudyCalendarActivity(
      recordStudyCalendarEffort(undefined, "2026-12-02", {
        effortPoints: 300,
        cardsDelta: 24,
        language: "FR",
        dailyGoalReached: true,
      }),
      "2026-12-02",
      {
        id: "watch:video-b",
        kind: "watch",
        language: "FR",
        title: "Video B",
      }
    );

    const merged = mergeStudyCalendarLogs(local, cloud);
    expect(merged["2026-12-02"]?.effortPoints).toBe(300);
    expect(merged["2026-12-02"]?.cardsReviewed).toBe(24);
    expect(merged["2026-12-02"]?.dailyGoalReached).toBe(true);
    expect(merged["2026-12-02"]?.languages?.sort()).toEqual(["FR", "JP"]);
    expect(merged["2026-12-02"]?.activities?.map((a) => a.id).sort()).toEqual([
      "read:story-a",
      "watch:video-b",
    ]);
  });

  it("splits 1 to 5 day icons with 3 on the bottom row and 1 to 2 overflow icons above", () => {
    expect(splitBottomAnchoredIcons(["bloom", "read"])).toEqual({
      topRow: [],
      bottomRow: ["bloom", "read"],
    });
    expect(splitBottomAnchoredIcons(["bloom", "essay", "read"])).toEqual({
      topRow: [],
      bottomRow: ["bloom", "essay", "read"],
    });
    expect(splitBottomAnchoredIcons(["bloom", "chat", "read", "watch"])).toEqual({
      topRow: ["bloom"],
      bottomRow: ["chat", "read", "watch"],
    });
    expect(
      splitBottomAnchoredIcons(["bloom", "essay", "chat", "read", "watch"])
    ).toEqual({
      topRow: ["bloom", "essay"],
      bottomRow: ["chat", "read", "watch"],
    });
  });

  it("aggregates blooms, essays, chats, reads, and watched videos with language filtering and zero quiz scores", () => {
    const log = recordStudyCalendarActivity(
      recordStudyCalendarActivity(
        recordStudyCalendarEffort(undefined, "2026-12-01", {
          effortPoints: 300,
          cardsDelta: 30,
          language: "JP",
          dailyGoalReached: true,
        }),
        "2026-12-01",
        {
          id: "read:jp-book:ch:2",
          kind: "read",
          language: "JP",
          title: "Kissa Story",
          chapterNumber: 3,
          bookFinished: true,
        }
      ),
      "2026-12-01",
      {
        id: "watch:fr-1j1q",
        kind: "watch",
        language: "FR",
        title: "C'est quoi la neige ?",
      }
    );

    const state = makeBaseState({
      gardenBlooms: [
        {
          id: "b1",
          speciesId: "camellia",
          language: "JP",
          reason: "Bloomed from daily study",
          bloomedAt: "2026-12-01T15:00:00.000Z",
        },
      ],
      compositions: [
        {
          id: "c1",
          language: "FR",
          prompt: "Racontez un voyage",
          essayText: "J'ai visité Lyon...",
          grading: {
            accuracyScore: 92,
            naturalnessSummary: "Very natural",
            corrections: [],
            patternsUsed: [],
            kanjiUsed: [],
            kanaForLearnedKanji: [],
          },
          createdAt: "2026-12-01T16:00:00.000Z",
        },
        {
          id: "c2",
          language: "JP",
          prompt: "[Chat] Weekend plans",
          essayText: "Transcript...",
          grading: {
            accuracyScore: 88,
            naturalnessSummary: "Great flow",
            corrections: [],
            patternsUsed: [],
            kanjiUsed: [],
            kanaForLearnedKanji: [],
          },
          createdAt: "2026-12-01T17:00:00.000Z",
        },
      ],
      settings: {
        ...makeBaseState().settings,
        studyCalendar: log,
      },
    });

    const allMap = buildStudyCalendarMap({
      state,
      langFilter: "ALL",
      locale: "en",
      now: new Date("2026-12-02T15:00:00.000Z"),
    });
    const dec1 = allMap.get("2026-12-01");
    expect(getCalendarDayLevel(dec1)).toBe(3);
    expect(getOrderedDayIcons(dec1)).toEqual([
      "bloom",
      "read",
      "watch",
      "essay",
      "chat",
    ]);
    expect(dec1?.items.find((i) => i.type === "read")?.text).toBe(
      "Kissa Story (Ch. 3, book finished)"
    );

    const summaryAll = summarizeCalendarRange(allMap, ["2026-12-01", "2026-12-02"]);
    expect(summaryAll).toEqual({
      activeDays: 1,
      counts: { bloom: 1, read: 1, watch: 1, essay: 1, chat: 1 },
      activitiesTotal: 4,
    });

    const frMap = buildStudyCalendarMap({
      state,
      langFilter: "FR",
      locale: "en",
      now: new Date("2026-12-02T15:00:00.000Z"),
    });
    expect(getOrderedDayIcons(frMap.get("2026-12-01"))).toEqual(["watch", "essay"]);

    expect(getLastNDaysKeys("2026-12-02", 7)).toEqual([
      "2026-11-26",
      "2026-11-27",
      "2026-11-28",
      "2026-11-29",
      "2026-11-30",
      "2026-12-01",
      "2026-12-02",
    ]);
  });
});
