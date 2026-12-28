import { timingSafeEqual } from "node:crypto";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";
import { resolveWeeklyDocSyncTargets, runDocsSyncForUser } from "@/lib/doc-sync-runner";
import {
  sanitizeWeeklyDocSyncSchedule,
  shouldRunWeeklyDocSyncNow,
} from "@/lib/doc-sync-schedule";
import {
  fetchGoogleServiceAccountAccessToken,
  GOOGLE_DOCS_READONLY_SCOPE,
  isGoogleServiceAccountConfigured,
} from "@/lib/google-service-account";

export const maxDuration = 60;
const ROUTE_TIME_BUDGET_MS = 32_000;

function verifyCronSecret(req: Request): { ok: true } | { ok: false; status: number; error: string } {
  const expected = process.env.CRON_SECRET?.trim();
  if (!expected) {
    return { ok: false, status: 503, error: "CRON_SECRET is not configured." };
  }

  const authHeader = req.headers.get("authorization") ?? "";
  const prefix = "Bearer ";
  if (!authHeader.startsWith(prefix)) {
    return { ok: false, status: 401, error: "Unauthorized" };
  }
  const provided = authHeader.slice(prefix.length).trim();
  const expectedBuf = Buffer.from(expected, "utf8");
  const providedBuf = Buffer.from(provided, "utf8");
  if (expectedBuf.length !== providedBuf.length || !timingSafeEqual(expectedBuf, providedBuf)) {
    return { ok: false, status: 401, error: "Unauthorized" };
  }
  return { ok: true };
}

async function resolveUserIdsByEmail(
  admin: SupabaseClient,
  targetEmails: Set<string>
): Promise<Map<string, string>> {
  const found = new Map<string, string>();
  let page = 1;
  const perPage = 200;

  while (found.size < targetEmails.size && page <= 25) {
    const { data, error } = await admin.auth.admin.listUsers({ page, perPage });
    if (error) throw error;
    const users = data?.users ?? [];
    for (const u of users) {
      const email = u.email?.trim().toLowerCase();
      if (email && targetEmails.has(email)) {
        found.set(email, u.id);
      }
    }
    if (users.length < perPage) break;
    page += 1;
  }

  return found;
}

export async function GET(req: Request) {
  const auth = verifyCronSecret(req);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!supabaseUrl || !serviceRoleKey) {
    return NextResponse.json(
      { error: "Supabase service-role credentials are not configured." },
      { status: 503 }
    );
  }

  if (!isGoogleServiceAccountConfigured()) {
    return NextResponse.json(
      { error: "Google Service Account credentials are not configured." },
      { status: 503 }
    );
  }

  const targets = resolveWeeklyDocSyncTargets();
  if (targets.length === 0) {
    return NextResponse.json({
      ok: true,
      syncedAt: new Date().toISOString(),
      results: [],
      message:
        "No weekly Google Docs sync targets configured (set ADMIN_EMAILS and Google Doc IDs).",
    });
  }

  const reqUrl = new URL(req.url);
  const forceRun = reqUrl.searchParams.get("force") === "1";
  const isDailyFallback = reqUrl.searchParams.get("source") === "daily";
  const now = new Date();

  const admin = createClient(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  let userIdsByEmail: Map<string, string>;
  try {
    userIdsByEmail = await resolveUserIdsByEmail(
      admin,
      new Set(targets.map((t) => t.email))
    );
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Failed to resolve target users for weekly docs sync.",
      },
      { status: 502 }
    );
  }

  // Check which target users are due right now based on their saved Settings schedule (default: Wed 12:00 BRT)
  const matchedIds = Array.from(userIdsByEmail.values());
  const scheduleByUserId = new Map<string, ReturnType<typeof sanitizeWeeklyDocSyncSchedule>>();
  const uiLocaleByUserId = new Map<string, "en" | "pt">();
  const docSyncsByUserId = new Map<string, Map<string, string>>();

  if (matchedIds.length > 0) {
    const [settingsRes, cursorsRes] = await Promise.all([
      admin.from("user_settings").select("user_id, weekly_doc_sync, ui_locale").in("user_id", matchedIds),
      forceRun
        ? Promise.resolve({ data: null, error: null })
        : admin.from("doc_sync_cursors").select("user_id, doc_id, last_synced_at").in("user_id", matchedIds),
    ]);

    if (settingsRes.error || cursorsRes.error) {
      return NextResponse.json(
        {
          error:
            settingsRes.error?.message ||
            cursorsRes.error?.message ||
            "Failed to read weekly docs sync schedule state.",
        },
        { status: 502 }
      );
    }

    if (Array.isArray(settingsRes.data)) {
      for (const row of settingsRes.data as Array<{
        user_id: string;
        weekly_doc_sync?: unknown;
        ui_locale?: unknown;
      }>) {
        scheduleByUserId.set(row.user_id, sanitizeWeeklyDocSyncSchedule(row.weekly_doc_sync));
        uiLocaleByUserId.set(row.user_id, row.ui_locale === "pt" ? "pt" : "en");
      }
    }
    if (Array.isArray(cursorsRes.data)) {
      for (const row of cursorsRes.data as Array<{
        user_id: string;
        doc_id?: string | null;
        last_synced_at?: string | null;
      }>) {
        if (!row.doc_id || !row.last_synced_at) continue;
        let userDocs = docSyncsByUserId.get(row.user_id);
        if (!userDocs) {
          userDocs = new Map<string, string>();
          docSyncsByUserId.set(row.user_id, userDocs);
        }
        const prev = userDocs.get(row.doc_id);
        if (!prev || row.last_synced_at > prev) {
          userDocs.set(row.doc_id, row.last_synced_at);
        }
      }
    }
  }

  let accessToken: string | null = null;
  const routeStartedAt = Date.now();
  let ranAnyTarget = false;
  const results: Array<{
    email: string;
    status: "synced" | "skipped_schedule" | "user_not_found" | "deferred_budget" | "error";
    docsChecked?: number;
    newlyAddedCount?: number;
    error?: string;
  }> = [];

  for (const target of targets) {
    const userId = userIdsByEmail.get(target.email);
    if (!userId) {
      results.push({ email: target.email, status: "user_not_found" });
      continue;
    }

    if (!forceRun) {
      const userSchedule = scheduleByUserId.get(userId);
      const userDocs = docSyncsByUserId.get(userId);
      const configuredDocIds = Object.values(target.docIds).filter(
        (id): id is string => typeof id === "string" && id.trim().length > 0
      );
      // Use the oldest last_synced_at across configured docs (or null if any doc
      // has never synced) so a partial multi-doc failure still gets retried.
      let lastSyncedAt: string | null = null;
      if (configuredDocIds.length > 0 && userDocs) {
        let oldest: string | null = null;
        let allHaveSynced = true;
        for (const docId of configuredDocIds) {
          const ts = userDocs.get(docId);
          if (!ts) {
            allHaveSynced = false;
            break;
          }
          if (!oldest || ts < oldest) oldest = ts;
        }
        lastSyncedAt = allHaveSynced ? oldest : null;
      }
      const isDue = shouldRunWeeklyDocSyncNow(userSchedule, now, {
        lastSyncedAt,
        matchHour: !isDailyFallback,
      });
      if (!isDue) {
        results.push({ email: target.email, status: "skipped_schedule" });
        continue;
      }
    }

    const remainingBudgetMs = ROUTE_TIME_BUDGET_MS - (Date.now() - routeStartedAt);
    if (ranAnyTarget && remainingBudgetMs <= 0) {
      results.push({ email: target.email, status: "deferred_budget" });
      continue;
    }

    if (!accessToken) {
      try {
        accessToken = await fetchGoogleServiceAccountAccessToken(GOOGLE_DOCS_READONLY_SCOPE);
      } catch (err) {
        return NextResponse.json(
          {
            error:
              err instanceof Error
                ? err.message
                : "Unable to authenticate Google Service Account.",
          },
          { status: 502 }
        );
      }
    }

    ranAnyTarget = true;
    const targetBudgetMs = Math.max(1, ROUTE_TIME_BUDGET_MS - (Date.now() - routeStartedAt));
    const outcome = await runDocsSyncForUser({
      supabase: admin,
      userId,
      accessToken,
      docIds: target.docIds,
      uiLocale: uiLocaleByUserId.get(userId),
      timeBudgetMs: targetBudgetMs,
    });

    if (!outcome.ok) {
      results.push({ email: target.email, status: "error", error: outcome.error });
    } else if (outcome.failedExtractions > 0) {
      results.push({
        email: target.email,
        status: "error",
        docsChecked: outcome.docsChecked,
        newlyAddedCount: outcome.newlyAddedCount,
        error: outcome.message,
      });
    } else {
      results.push({
        email: target.email,
        status: "synced",
        docsChecked: outcome.docsChecked,
        newlyAddedCount: outcome.newlyAddedCount,
      });
    }
  }

  const hasError = results.some((r) => r.status === "error");
  return NextResponse.json(
    {
      ok: !hasError,
      syncedAt: now.toISOString(),
      results,
    },
    { status: hasError ? 500 : 200, headers: { "Cache-Control": "no-store" } }
  );
}
