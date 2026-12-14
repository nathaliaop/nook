import { describe, expect, it } from "vitest";
import { createBackupPayload } from "@/lib/backup";
import {
  computeBackupEmailSummary,
  formatDailyCloudBackupLocalTime,
  isWeeklyEmailBackupDay,
} from "@/lib/backup-email";
import type { NookStoreState } from "@/types/nook";

describe("backup-email helpers", () => {
  it("runs weekly Gmail backup only on Sundays in Brasília time", () => {
    // 2026-12-20 is Sunday: 06:00 UTC = 03:00 BRT (Sunday)
    expect(isWeeklyEmailBackupDay(new Date("2026-12-20T06:00:00Z"))).toBe(true);
    // 2026-12-20 01:00 UTC = 2026-12-19 22:00 BRT (still Saturday in Brazil)
    expect(isWeeklyEmailBackupDay(new Date("2026-12-20T01:00:00Z"))).toBe(false);
    // 2026-12-21 is Monday: 06:00 UTC = 03:00 BRT (Monday)
    expect(isWeeklyEmailBackupDay(new Date("2026-12-21T06:00:00Z"))).toBe(false);
  });

  it("formats the fixed 06:00 UTC daily cloud backup instant in local clock without timezone suffix", () => {
    const sample = new Date("2026-12-14T12:00:00Z");
    expect(formatDailyCloudBackupLocalTime(sample, "America/Sao_Paulo")).toBe("03:00");
    expect(formatDailyCloudBackupLocalTime(sample, "Asia/Tokyo")).toBe("15:00");
    expect(formatDailyCloudBackupLocalTime(sample, "UTC")).toBe("06:00");
  });

  it("computes accurate backup email summary counts", () => {
    const state: NookStoreState = {
      unitStates: { "mnn-1": "maintenance", "mnn-2": "sprint", "mnn-3": "locked" },
      reviewStates: {
        c1: {
          itemId: "c1",
          fsrsCard: {
            due: new Date("2026-12-15T00:00:00Z"),
            stability: 5,
            difficulty: 5,
            scheduled_days: 3,
            learning_steps: 0,
            reps: 2,
            lapses: 0,
            state: 2,
            last_review: new Date("2026-12-14T00:00:00Z"),
          },
          sprintRightCount: 4,
          isBacklogTrickle: false,
          deferredUntil: null,
          lapseCount: 0,
          lastMissedAt: null,
        },
        c2: {
          itemId: "c2",
          fsrsCard: {
            due: new Date("2026-12-15T00:00:00Z"),
            stability: 0,
            difficulty: 0,
            scheduled_days: 0,
            learning_steps: 0,
            reps: 0,
            lapses: 0,
            state: 0,
          },
          sprintRightCount: 0,
          isBacklogTrickle: false,
          deferredUntil: null,
          lapseCount: 0,
          lastMissedAt: null,
        },
      },
      dailyEffort: { studyDate: "2026-12-14", effortPoints: 5, dailyStageAwarded: false },
      gardenActive: { speciesId: "sakura", language: "JP", stage: 2 },
      gardenBlooms: [
        {
          id: "b1",
          speciesId: "sakura",
          language: "JP",
          reason: "Daily study",
          bloomedAt: "2026-12-10T00:00:00Z",
        },
      ],
      compositions: [],
      settings: {
        theme: "dark",
        showAllLang: false,
        autoGuidedKanji: false,
        tripModeStartedAt: null,
        essayCredits: 1,
        essayNextCreditAt: "2026-12-20T00:00:00Z",
        lastDocsSyncedAt: null,
        studyCalendar: {
          "2026-12-14": {
            effortPoints: 5,
            cardsReviewed: 10,
            timeSeconds: { chat: 300 },
            activities: [
              { id: "a1", kind: "read", language: "JP", title: "Story 1" },
              { id: "a2", kind: "watch", language: "FR", title: "Video 1" },
            ],
          },
        },
      },
      extraItems: [],
    };

    const payload = createBackupPayload(state, new Date("2026-12-14T06:00:00Z"), {
      readingProgress: { completedIds: ["r1", "r2"], chapterProgress: {}, completedChapters: {} },
    });

    expect(computeBackupEmailSummary(payload)).toEqual({
      studiedLessons: 2,
      studiedCards: 1,
      gardenBlooms: 1,
      essays: 0,
      voiceChats: 1,
      reads: 2,
      watches: 1,
    });
  });
});
