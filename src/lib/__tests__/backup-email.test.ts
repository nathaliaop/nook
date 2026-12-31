import { gunzipSync } from "node:zlib";
import { describe, expect, it } from "vitest";
import { createBackupPayload } from "@/lib/backup";
import {
  buildBackupFailureAlertContent,
  buildBackupFailureAlertSubject,
  classifyBackupFailureKind,
  computeBackupEmailSummary,
  extractResendErrorDetail,
  formatDailyCloudBackupLocalTime,
  isWeeklyEmailBackupDay,
  prepareBackupEmailAttachment,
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

    const withChatAndWatch = createBackupPayload(
      {
        ...state,
        compositions: [
          {
            id: "chat-1",
            language: "JP",
            prompt: "[Chat] Café ordering",
            essayText: "...",
            grading: { score: 8, summary: "", corrections: [], praise: "" } as never,
            createdAt: "2026-12-14T00:00:00Z",
          },
          {
            id: "essay-1",
            language: "FR",
            prompt: "Mon week-end",
            essayText: "...",
            grading: { score: 9, summary: "", corrections: [], praise: "" } as never,
            createdAt: "2026-12-14T00:00:00Z",
          },
        ],
      },
      new Date("2026-12-14T06:00:00Z"),
      {
        readingProgress: {
          completedIds: ["r1", "watch:abc123def45"],
          chapterProgress: {},
          completedChapters: {},
        },
      }
    );
    const filteredSummary = computeBackupEmailSummary(withChatAndWatch);
    expect(filteredSummary.essays).toBe(1);
    expect(filteredSummary.reads).toBe(1);
  });

  it("keeps raw JSON under limit, compacts when pretty JSON exceeds limit, and gzips when compact still exceeds limit", () => {
    const data = {
      version: 1,
      app: "nook",
      items: Array.from({ length: 80 }, (_, i) => ({
        id: `item-${i}`,
        prompt: "食べる (たべる) — to eat",
        notes: "Repeated study history payload for compression test",
      })),
    };
    const pretty = JSON.stringify(data, null, 2);
    const compact = JSON.stringify(data);
    const prettyBytes = Buffer.byteLength(pretty, "utf-8");
    const compactBytes = Buffer.byteLength(compact, "utf-8");

    // 1. Fits raw
    const rawRes = prepareBackupEmailAttachment({
      filename: "nook-backup-2026-12-20.json",
      content: pretty,
      isPt: false,
      maxBytes: prettyBytes + 100,
    });
    expect(rawRes.ok).toBe(true);
    if (rawRes.ok) {
      expect(rawRes.mode).toBe("raw");
      expect(rawRes.filename).toBe("nook-backup-2026-12-20.json");
      expect(rawRes.contentType).toBe("application/json");
    }

    // 2. Pretty exceeds limit, compact fits
    const compactRes = prepareBackupEmailAttachment({
      filename: "nook-backup-2026-12-20.json",
      content: pretty,
      isPt: false,
      maxBytes: compactBytes + 10,
    });
    expect(compactRes.ok).toBe(true);
    if (compactRes.ok) {
      expect(compactRes.mode).toBe("compact");
      expect(compactRes.filename).toBe("nook-backup-2026-12-20.json");
      expect(compactRes.contentType).toBe("application/json");
      expect(JSON.parse(Buffer.from(compactRes.base64, "base64").toString("utf-8"))).toEqual(data);
    }

    // 3. Compact still exceeds limit -> gzipped .json.gz round-trips losslessly
    const gzipRes = prepareBackupEmailAttachment({
      filename: "nook-backup-2026-12-20.json",
      content: pretty,
      isPt: false,
      maxBytes: compactBytes - 100,
    });
    expect(gzipRes.ok).toBe(true);
    if (gzipRes.ok) {
      expect(gzipRes.mode).toBe("gzip");
      expect(gzipRes.filename).toBe("nook-backup-2026-12-20.json.gz");
      expect(gzipRes.contentType).toBe("application/gzip");
      const unzipped = gunzipSync(Buffer.from(gzipRes.base64, "base64")).toString("utf-8");
      expect(JSON.parse(unzipped)).toEqual(data);
    }

    // 4. Even gzipped exceeds tiny limit -> clean 400 error with too_large kind
    const tooBig = prepareBackupEmailAttachment({
      filename: "nook-backup-2026-12-20.json",
      content: pretty,
      isPt: false,
      maxBytes: 32,
    });
    expect(tooBig.ok).toBe(false);
    if (!tooBig.ok) {
      expect(tooBig.failureKind).toBe("too_large");
      expect(tooBig.error).toContain("MB gzipped");
    }
  });

  it("uses failure alert subjects that never match the quoted nook backup Gmail filter", () => {
    const en = buildBackupFailureAlertSubject(false, "Dec 20, 2026").toLowerCase();
    const pt = buildBackupFailureAlertSubject(true, "20 de dez. de 2026").toLowerCase();

    for (const subj of [en, pt]) {
      expect(subj).not.toContain("nook, backup");
      expect(subj).not.toContain("nook backup");
      expect(subj).not.toContain("backup do nook");
    }
    expect(en).toContain("weekly backup failed");
    expect(pt).toContain("backup semanal");
  });

  it("extracts readable Resend upstream error messages without leaking HTML bodies", () => {
    expect(
      extractResendErrorDetail(403, JSON.stringify({ message: "API key is invalid" }))
    ).toBe("Resend (403): API key is invalid");
    expect(extractResendErrorDetail(502, "<html>Bad Gateway</html>")).toBe("Resend (502)");
    expect(extractResendErrorDetail(429, "Rate limit exceeded")).toBe(
      "Resend (429): Rate limit exceeded"
    );
  });

  it("builds tailored failure alert emails with nook icon header for all 3 failure modes", () => {
    expect(
      classifyBackupFailureKind({ step: "snapshot", reason: "timeout" })
    ).toBe("cloud");
    expect(
      classifyBackupFailureKind({
        step: "email",
        reason: "Backup attachment is 5.4 MB gzipped, above the 5.0 MB email limit.",
      })
    ).toBe("too_large");
    expect(
      classifyBackupFailureKind({ step: "email", reason: "Resend (502)" })
    ).toBe("email");

    const sizeAlert = buildBackupFailureAlertContent({
      isPt: false,
      dateLabel: "Dec 20, 2026",
      kind: "too_large",
      reason: "Backup attachment is 5.4 MB gzipped (42.1 MB raw JSON), above the 5.0 MB email limit.",
    });
    expect(sizeAlert.html).toContain("cid:nook-icon");
    expect(sizeAlert.html).toContain("18 MB");
    expect(sizeAlert.html).toContain("Ask nook");

    const emailAlert = buildBackupFailureAlertContent({
      isPt: false,
      dateLabel: "Dec 20, 2026",
      kind: "email",
      reason: "Resend (502): temporary error",
    });
    expect(emailAlert.html).toContain("cid:nook-icon");
    expect(emailAlert.html).toContain("Vercel function logs");
    expect(emailAlert.html).not.toContain("RESEND_API_KEY");
    expect(emailAlert.html.toLowerCase()).not.toContain("later today");

    const cloudAlert = buildBackupFailureAlertContent({
      isPt: true,
      dateLabel: "20 de dez. de 2026",
      kind: "cloud",
      reason: "connection timeout",
    });
    expect(cloudAlert.html).toContain("cid:nook-icon");
    expect(cloudAlert.html).toContain("500 MB");
  });
});
