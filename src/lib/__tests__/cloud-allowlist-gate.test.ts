import { readFileSync } from "node:fs";
import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";

const { mockCreateSupabaseServerClient, mockCreateAdminClient, mockSendBackupEmail } = vi.hoisted(
  () => ({
    mockCreateSupabaseServerClient: vi.fn(),
    mockCreateAdminClient: vi.fn(),
    mockSendBackupEmail: vi.fn(),
  })
);

vi.mock("@/lib/supabase/server", () => ({
  createSupabaseServerClient: mockCreateSupabaseServerClient,
}));

vi.mock("@supabase/supabase-js", () => ({
  createClient: mockCreateAdminClient,
}));

vi.mock("@/lib/backup-email", async () => {
  const actual = await vi.importActual<typeof import("@/lib/backup-email")>("@/lib/backup-email");
  return {
    ...actual,
    sendBackupEmailViaResend: mockSendBackupEmail,
    sendBackupFailureAlertEmail: vi.fn(),
  };
});

import {
  hasCloudAllowlistConfigured,
  isCloudUserAllowed,
  isEmailAllowedForCloud,
} from "@/lib/supabase/ai-auth";
import { GET as authCallbackGet } from "@/app/auth/callback/route";
import { GET as cardsGet } from "@/app/api/cards/route";
import { POST as offlineReplayPost } from "@/app/api/sync/offline-replay/route";
import { POST as readExtractPost } from "@/app/api/read/extract/route";
import { GET as dailyBackupGet } from "@/app/api/cron/daily-backup/route";

describe("Cloud allowlist gate (ADMIN_EMAILS ∪ ALLOWED_AI_EMAILS)", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllEnvs();
    mockCreateSupabaseServerClient.mockReset();
    mockCreateAdminClient.mockReset();
    mockSendBackupEmail.mockReset();
  });

  it("checks ADMIN_EMAILS and ALLOWED_AI_EMAILS case-insensitively", () => {
    expect(hasCloudAllowlistConfigured(undefined, undefined)).toBe(false);
    expect(hasCloudAllowlistConfigured("admin@example.com", undefined)).toBe(true);
    expect(hasCloudAllowlistConfigured(undefined, "friend@example.com")).toBe(true);

    expect(
      isEmailAllowedForCloud("ADMIN@Example.com", "admin@example.com", "friend@example.com")
    ).toBe(true);
    expect(
      isEmailAllowedForCloud("friend@example.com", "admin@example.com", "friend@example.com")
    ).toBe(true);
    expect(
      isEmailAllowedForCloud("stranger@example.com", "admin@example.com", "friend@example.com")
    ).toBe(false);
    expect(isEmailAllowedForCloud("admin@example.com", "", "")).toBe(false);

    // isCloudUserAllowed enforces when configured, and stays open when neither env var is set
    expect(isCloudUserAllowed("stranger@example.com", undefined, undefined)).toBe(true);
    expect(isCloudUserAllowed("stranger@example.com", "admin@example.com", undefined)).toBe(false);
    expect(
      isCloudUserAllowed("friend@example.com", "admin@example.com", "friend@example.com")
    ).toBe(true);
  });

  it("blocks non-allowlisted accounts on /api/sync/offline-replay, /api/read/extract, and /api/cards with 403", async () => {
    vi.stubEnv("ADMIN_EMAILS", "admin@example.com");
    vi.stubEnv("ALLOWED_AI_EMAILS", "friend@example.com");

    mockCreateSupabaseServerClient.mockResolvedValue({
      auth: {
        getUser: async () => ({
          data: { user: { id: "u-stranger", email: "stranger@example.com" } },
          error: null,
        }),
      },
    });

    const replayRes = await offlineReplayPost(
      new Request("http://localhost/api/sync/offline-replay", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mutations: [] }),
      })
    );
    expect(replayRes.status).toBe(403);

    const extractRes = await readExtractPost(
      new Request("http://localhost/api/read/extract", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: "https://example.com/article", uiLocale: "pt" }),
      })
    );
    expect(extractRes.status).toBe(403);

    const cardsRes = await cardsGet(new Request("http://localhost/api/cards"));
    expect(cardsRes.status).toBe(403);
  });

  it("signs out non-allowlisted users in /auth/callback and maps signup_disabled to auth_error=invite_only", async () => {
    vi.stubEnv("ADMIN_EMAILS", "admin@example.com");
    vi.stubEnv("ALLOWED_AI_EMAILS", "friend@example.com");

    const signOutMock = vi.fn().mockResolvedValue({ error: null });
    mockCreateSupabaseServerClient.mockResolvedValue({
      auth: {
        exchangeCodeForSession: vi.fn().mockResolvedValue({
          data: {
            session: { user: { id: "u-stranger", email: "stranger@example.com" } },
          },
          error: null,
        }),
        signOut: signOutMock,
      },
    });

    const blockedRes = await authCallbackGet(
      new Request("http://localhost/auth/callback?code=oauth-code-123")
    );
    expect(signOutMock).toHaveBeenCalledTimes(1);
    expect(blockedRes.headers.get("location")).toBe(
      "http://localhost/settings?auth_error=invite_only"
    );

    // Supabase OAuth signup_disabled callback error
    const disabledRes = await authCallbackGet(
      new Request(
        "http://localhost/auth/callback?error=access_denied&error_code=signup_disabled&error_description=Signups+not+allowed+for+this+instance"
      )
    );
    expect(disabledRes.headers.get("location")).toBe(
      "http://localhost/settings?auth_error=invite_only"
    );

    // Invited ALLOWED_AI_EMAILS user passes cleanly without signOut
    signOutMock.mockClear();
    mockCreateSupabaseServerClient.mockResolvedValue({
      auth: {
        exchangeCodeForSession: vi.fn().mockResolvedValue({
          data: {
            session: { user: { id: "u-friend", email: "friend@example.com" } },
          },
          error: null,
        }),
        signOut: signOutMock,
      },
    });
    const allowedRes = await authCallbackGet(
      new Request("http://localhost/auth/callback?code=oauth-code-ok")
    );
    expect(signOutMock).not.toHaveBeenCalled();
    expect(allowedRes.headers.get("location")).toBe("http://localhost/settings");
  });

  it("skips non-allowlisted users in /api/cron/daily-backup while backing up ADMIN_EMAILS and ALLOWED_AI_EMAILS", async () => {
    vi.stubEnv("CRON_SECRET", "test-secret");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://example.supabase.co");
    vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "service-role");
    vi.stubEnv("ADMIN_EMAILS", "admin@example.com");
    vi.stubEnv("ALLOWED_AI_EMAILS", "friend@example.com");

    mockSendBackupEmail.mockResolvedValue({ ok: true, filename: "nook-backup.json" });

    const upsertedUserIds: string[] = [];
    const tableDefaults: Record<string, { data: unknown; error: unknown }> = {
      user_settings: {
        data: {
          theme: "dark",
          ui_locale: "pt",
          show_all_lang: true,
          auto_guided_kanji: false,
          auto_play_audio: false,
          trip_mode_started_at: null,
          essay_credits: 1,
          essay_next_credit_at: "2026-12-22T00:00:00.000Z",
        },
        error: null,
      },
      user_unit_states: { data: [{ unit_id: "jp-u1", status: "sprint" }], error: null },
      review_states: { data: [], error: null },
      daily_effort: { data: [], error: null },
      garden_active: { data: null, error: null },
      garden_blooms: { data: [], error: null },
      compositions: { data: [], error: null },
      doc_sync_cursors: { data: [], error: null },
      user_reading_progress: { data: null, error: null },
      user_custom_readings: { data: [], error: null },
      user_ask_logs: { data: [], error: null },
      koreader_cards: { data: [], error: null },
      daily_backups: { data: [], error: null },
    };

    mockCreateAdminClient.mockReturnValue({
      from: (table: string) => {
        const result = tableDefaults[table] ?? { data: [], error: null };
        const chain = {
          select: () => chain,
          eq: () => chain,
          in: () => chain,
          is: () => chain,
          order: () => chain,
          lte: () => chain,
          lt: () => chain,
          range: () => Promise.resolve(result),
          maybeSingle: () => Promise.resolve(result),
          upsert: (row: { user_id?: string }) => {
            if (table === "daily_backups" && row.user_id) {
              upsertedUserIds.push(row.user_id);
            }
            return Promise.resolve({ error: null });
          },
          update: () => chain,
          delete: () => chain,
          then: (resolve: (v: unknown) => unknown, reject?: (e: unknown) => unknown) =>
            Promise.resolve(result).then(resolve, reject),
        };
        return chain;
      },
      auth: {
        admin: {
          listUsers: vi.fn().mockResolvedValue({
            data: {
              users: [
                { id: "u-admin", email: "admin@example.com" },
                { id: "u-friend", email: "friend@example.com" },
                { id: "u-stranger", email: "stranger@example.com" },
              ],
            },
            error: null,
          }),
        },
      },
    });

    const res = await dailyBackupGet(
      new Request("http://localhost/api/cron/daily-backup?email=1", {
        headers: { Authorization: "Bearer test-secret" },
      })
    );
    expect(res.status).toBe(200);
    const body = (await res.json()) as { backedUpCount: number; emailedCount: number };
    expect(body.backedUpCount).toBe(2);
    expect(body.emailedCount).toBe(1);
    expect(upsertedUserIds).toEqual(["u-admin", "u-friend"]);
  });

  it("covers every authenticated table and private storage policy in 0032_rls_cloud_allowlist.sql without hardcoding emails", () => {
    const sqlPath = path.resolve(
      process.cwd(),
      "supabase/migrations/0032_rls_cloud_allowlist.sql"
    );
    const sql = readFileSync(sqlPath, "utf8");

    // Must never hardcode any email address in a public migration
    expect(sql).not.toMatch(/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i);

    // Private allowlist table + security definer helper
    expect(sql).toContain("create table if not exists public.allowed_cloud_emails");
    expect(sql).toContain("alter table public.allowed_cloud_emails enable row level security");
    expect(sql).toContain("revoke all on public.allowed_cloud_emails from public, anon, authenticated");
    expect(sql).toContain("create or replace function public.is_allowed_cloud_user()");

    const requiredTargets = [
      "public.curriculum_units",
      "public.study_items",
      "public.user_unit_states",
      "public.review_states",
      "public.daily_effort",
      "public.garden_active",
      "public.garden_blooms",
      "public.compositions",
      "public.doc_sync_cursors",
      "public.user_settings",
      "public.user_reading_progress",
      "public.user_custom_readings",
      "public.koreader_cards",
      "public.user_ask_logs",
      "public.daily_backups",
      "storage.objects",
    ];
    for (const target of requiredTargets) {
      expect(sql).toContain(`on ${target}`);
    }
    expect(sql).toContain("bucket_id = 'mnn-audio' and (select public.is_allowed_cloud_user())");
  });
});
