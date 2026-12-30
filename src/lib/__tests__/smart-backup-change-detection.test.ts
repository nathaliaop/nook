import { afterEach, describe, expect, it, vi } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";
import { buildDefaultState } from "@/context/NookProvider";
import { createBackupPayload } from "@/lib/backup";
import { computeBackupContentHash } from "@/lib/backup-email";

const { createClientMock, sendBackupEmailMock, sendFailureAlertMock } = vi.hoisted(() => ({
  createClientMock: vi.fn(),
  sendBackupEmailMock: vi.fn(),
  sendFailureAlertMock: vi.fn(),
}));

vi.mock("@supabase/supabase-js", () => ({
  createClient: createClientMock,
}));

vi.mock("@/lib/backup-email", async () => {
  const actual = await vi.importActual<typeof import("@/lib/backup-email")>("@/lib/backup-email");
  return {
    ...actual,
    sendBackupEmailViaResend: sendBackupEmailMock,
    sendBackupFailureAlertEmail: sendFailureAlertMock,
  };
});

import { GET as dailyBackupGet } from "@/app/api/cron/daily-backup/route";

function makeBackupTables(opts?: {
  latestDailyBackup?: { backup_date: string; summary: Record<string, unknown> } | null;
  reviewRows?: Array<Record<string, unknown>>;
}) {
  const latestRows = opts?.latestDailyBackup ? [opts.latestDailyBackup] : [];
  const upsertedRows: Array<{ table: string; row: unknown }> = [];
  const updatedRows: Array<{ table: string; patch: unknown; filters: Record<string, unknown> }> =
    [];

  const tableData: Record<string, { data: unknown; error: unknown }> = {
    user_settings: {
      data: {
        theme: "dark",
        ui_locale: "pt",
        show_all_lang: true,
        auto_guided_kanji: false,
        auto_play_audio: false,
        trip_mode_started_at: null,
        essay_credits: 2,
        essay_next_credit_at: "2026-12-22T00:00:00.000Z",
      },
      error: null,
    },
    user_unit_states: { data: [{ unit_id: "jp-u1", status: "sprint" }], error: null },
    review_states: { data: opts?.reviewRows ?? [], error: null },
    daily_effort: { data: [], error: null },
    garden_active: { data: null, error: null },
    garden_blooms: { data: [], error: null },
    compositions: { data: [], error: null },
    doc_sync_cursors: { data: [], error: null },
    user_reading_progress: { data: null, error: null },
    user_custom_readings: { data: [], error: null },
    user_ask_logs: { data: [], error: null },
    koreader_cards: { data: [], error: null },
    daily_backups: { data: latestRows, error: null },
  };

  const client = {
    from: (table: string) => {
      const result = tableData[table] ?? { data: [], error: null };
      let pendingUpdatePatch: unknown = null;
      const filters: Record<string, unknown> = {};
      const chain = {
        select: () => chain,
        eq: (col: string, val: unknown) => {
          filters[col] = val;
          return chain;
        },
        in: () => chain,
        is: () => chain,
        order: () => chain,
        lte: () => chain,
        lt: () => chain,
        range: () => Promise.resolve(result),
        maybeSingle: () =>
          Promise.resolve({
            data: Array.isArray(result.data) ? (result.data[0] ?? null) : result.data,
            error: result.error,
          }),
        upsert: (row: unknown) => {
          upsertedRows.push({ table, row });
          return Promise.resolve({ error: null });
        },
        update: (patch: unknown) => {
          pendingUpdatePatch = patch;
          return chain;
        },
        delete: () => chain,
        then: (resolve: (v: unknown) => unknown, reject?: (e: unknown) => unknown) => {
          if (pendingUpdatePatch !== null) {
            updatedRows.push({ table, patch: pendingUpdatePatch, filters: { ...filters } });
            return Promise.resolve({ error: null }).then(resolve, reject);
          }
          return Promise.resolve(result).then(resolve, reject);
        },
      };
      return chain;
    },
    auth: {
      admin: {
        listUsers: vi.fn().mockResolvedValue({
          data: { users: [{ id: "user-admin", email: "admin@example.com" }] },
          error: null,
        }),
      },
    },
  } as unknown as SupabaseClient;

  return { client, upsertedRows, updatedRows };
}

describe("Smart backup change detection", () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
    vi.unstubAllEnvs();
    createClientMock.mockReset();
    sendBackupEmailMock.mockReset();
    sendFailureAlertMock.mockReset();
  });

  it("produces identical hashes across idle days and clock-only metadata changes, but changes on real study updates", () => {
    const day1 = new Date("2026-12-20T06:00:00.000Z");
    const day2 = new Date("2026-12-27T06:00:00.000Z");

    const base1 = buildDefaultState(day1);
    base1.dailyEffort = { studyDate: "2026-12-20", effortPoints: 12, dailyStageAwarded: true };
    base1.settings.lastDocsSyncedAt = "2026-12-20T15:00:00.000Z";
    base1.settings.essayNextCreditAt = "2026-12-25T00:00:00.000Z";

    const base2 = buildDefaultState(day2);
    base2.dailyEffort = { studyDate: "2026-12-27", effortPoints: 0, dailyStageAwarded: false };
    base2.settings.lastDocsSyncedAt = "2026-12-27T15:00:00.000Z";
    base2.settings.essayNextCreditAt = "2026-12-25T00:00:00.000Z";

    const payload1 = createBackupPayload(base1, day1, {
      docSyncCursors: [
        {
          doc_id: "doc-1",
          doc_kind: "jp_teacher",
          synced_block_hashes: ["h1"],
          last_synced_at: "2026-12-20T15:00:00.000Z",
        },
      ],
    });
    const payload2 = createBackupPayload(base2, day2, {
      docSyncCursors: [
        {
          doc_id: "doc-1",
          doc_kind: "jp_teacher",
          synced_block_hashes: ["h1"],
          last_synced_at: "2026-12-27T15:00:00.000Z",
        },
      ],
    });

    expect(computeBackupContentHash(payload1)).toBe(computeBackupContentHash(payload2));

    // Real change: unlocking a unit or changing theme produces a different hash
    const changed = buildDefaultState(day2);
    changed.settings.essayNextCreditAt = "2026-12-25T00:00:00.000Z";
    changed.unitStates = { ...changed.unitStates, "jp-u1": "sprint" };
    const payloadChanged = createBackupPayload(changed, day2, {
      docSyncCursors: [
        {
          doc_id: "doc-1",
          doc_kind: "jp_teacher",
          synced_block_hashes: ["h1"],
          last_synced_at: "2026-12-27T15:00:00.000Z",
        },
      ],
    });

    expect(computeBackupContentHash(payloadChanged)).not.toBe(computeBackupContentHash(payload1));
  });

  it("skips both cloud snapshot write and Sunday email when nothing changed since the last emailed backup", async () => {
    // 2026-12-27 is a Sunday in America/Sao_Paulo
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-27T06:00:00.000Z"));
    vi.stubEnv("CRON_SECRET", "test-secret");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://example.supabase.co");
    vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "service-role");
    vi.stubEnv("ADMIN_EMAILS", "admin@example.com");

    // First run: no prior snapshot -> writes snapshot and sends Sunday email, recording contentHash
    sendBackupEmailMock.mockResolvedValue({ ok: true, filename: "nook-backup-2026-12-27.json" });
    const run1 = makeBackupTables({ latestDailyBackup: null });
    createClientMock.mockReturnValue(run1.client);

    const res1 = await dailyBackupGet(
      new Request("http://localhost/api/cron/daily-backup", {
        headers: { Authorization: "Bearer test-secret" },
      })
    );
    expect(res1.status).toBe(200);
    const body1 = (await res1.json()) as Record<string, unknown>;
    expect(body1.backedUpCount).toBe(1);
    expect(body1.skippedUnchangedCount).toBe(0);
    expect(body1.emailedCount).toBe(1);
    expect(body1.skippedEmailCount).toBe(0);
    expect(sendBackupEmailMock).toHaveBeenCalledTimes(1);
    expect(run1.upsertedRows).toHaveLength(1);
    const savedRow = run1.upsertedRows[0].row as {
      backup_date: string;
      summary: { contentHash?: string };
    };
    const initialHash = savedRow.summary.contentHash;
    expect(typeof initialHash).toBe("string");
    expect(run1.updatedRows).toHaveLength(1);
    expect(
      (run1.updatedRows[0].patch as { summary: { lastEmailedHash: string } }).summary
        .lastEmailedHash
    ).toBe(initialHash);

    // Next Sunday (2027-01-03): zero changes -> skips BOTH snapshot write and email
    vi.setSystemTime(new Date("2027-01-03T06:00:00.000Z"));
    sendBackupEmailMock.mockClear();
    const run2 = makeBackupTables({
      latestDailyBackup: {
        backup_date: "2026-12-27",
        summary: {
          exportedAt: "2026-12-27T06:00:00.000Z",
          studiedUnitCount: 1,
          reviewCount: 0,
          bloomCount: 0,
          essayCount: 0,
          contentHash: initialHash,
          lastEmailedHash: initialHash,
        },
      },
    });
    createClientMock.mockReturnValue(run2.client);

    const res2 = await dailyBackupGet(
      new Request("http://localhost/api/cron/daily-backup", {
        headers: { Authorization: "Bearer test-secret" },
      })
    );
    expect(res2.status).toBe(200);
    const body2 = (await res2.json()) as Record<string, unknown>;
    expect(body2.backedUpCount).toBe(0);
    expect(body2.skippedUnchangedCount).toBe(1);
    expect(body2.emailedCount).toBe(0);
    expect(body2.skippedEmailCount).toBe(1);
    expect(sendBackupEmailMock).not.toHaveBeenCalled();
    expect(run2.upsertedRows).toHaveLength(0);

    // Explicit ?email=1 still forces email delivery even when unchanged
    const res3 = await dailyBackupGet(
      new Request("http://localhost/api/cron/daily-backup?email=1", {
        headers: { Authorization: "Bearer test-secret" },
      })
    );
    expect(res3.status).toBe(200);
    const body3 = (await res3.json()) as Record<string, unknown>;
    expect(body3.emailedCount).toBe(1);
    expect(body3.skippedEmailCount).toBe(0);
    expect(sendBackupEmailMock).toHaveBeenCalledTimes(1);
  });

  it("sends Sunday email when changes happened mid-week even if Sunday itself had no new changes", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2027-01-03T06:00:00.000Z")); // Sunday
    vi.stubEnv("CRON_SECRET", "test-secret");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://example.supabase.co");
    vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "service-role");
    vi.stubEnv("ADMIN_EMAILS", "admin@example.com");

    // Capture the exact hash for current DB state
    sendBackupEmailMock.mockResolvedValue({ ok: true, filename: "nook-backup-2027-01-03.json" });
    const probe = makeBackupTables({ latestDailyBackup: null });
    createClientMock.mockReturnValue(probe.client);
    await dailyBackupGet(
      new Request("http://localhost/api/cron/daily-backup", {
        headers: { Authorization: "Bearer test-secret" },
      })
    );
    const currentHash = (
      probe.upsertedRows[0].row as { summary: { contentHash: string } }
    ).summary.contentHash;

    // Simulate Wednesday's snapshot already storing currentHash, while lastEmailedHash is older
    sendBackupEmailMock.mockClear();
    const sundayRun = makeBackupTables({
      latestDailyBackup: {
        backup_date: "2026-12-30",
        summary: {
          exportedAt: "2026-12-30T06:00:00.000Z",
          studiedUnitCount: 1,
          reviewCount: 0,
          bloomCount: 0,
          essayCount: 0,
          contentHash: currentHash,
          lastEmailedHash: "older-sunday-hash",
        },
      },
    });
    createClientMock.mockReturnValue(sundayRun.client);

    const res = await dailyBackupGet(
      new Request("http://localhost/api/cron/daily-backup", {
        headers: { Authorization: "Bearer test-secret" },
      })
    );
    expect(res.status).toBe(200);
    const body = (await res.json()) as Record<string, unknown>;
    expect(body.backedUpCount).toBe(0);
    expect(body.skippedUnchangedCount).toBe(1);
    expect(body.emailedCount).toBe(1);
    expect(body.skippedEmailCount).toBe(0);
    expect(sendBackupEmailMock).toHaveBeenCalledTimes(1);
    expect(sundayRun.updatedRows).toHaveLength(1);
    expect(sundayRun.updatedRows[0].filters).toEqual({
      user_id: "user-admin",
      backup_date: "2026-12-30",
    });
    expect(
      (sundayRun.updatedRows[0].patch as { summary: { lastEmailedHash: string } }).summary
        .lastEmailedHash
    ).toBe(currentHash);
  });
});
