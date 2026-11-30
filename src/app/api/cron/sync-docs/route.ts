import { timingSafeEqual } from "node:crypto";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";
import { resolveWeeklyDocSyncTargets, runDocsSyncForUser } from "@/lib/doc-sync-runner";
import {
  fetchGoogleServiceAccountAccessToken,
  GOOGLE_DOCS_READONLY_SCOPE,
  isGoogleServiceAccountConfigured,
} from "@/lib/google-service-account";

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
        "No weekly Google Docs sync targets configured (set WEEKLY_DOC_SYNC_EMAILS or WEEKLY_DOC_SYNC_CONFIG).",
    });
  }

  let accessToken: string;
  try {
    accessToken = await fetchGoogleServiceAccountAccessToken(GOOGLE_DOCS_READONLY_SCOPE);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Unable to authenticate Google Service Account." },
      { status: 502 }
    );
  }

  const admin = createClient(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  const userIdsByEmail = await resolveUserIdsByEmail(
    admin,
    new Set(targets.map((t) => t.email))
  );

  const results: Array<{
    email: string;
    status: "synced" | "user_not_found" | "error";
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

    const outcome = await runDocsSyncForUser({
      supabase: admin,
      userId,
      accessToken,
      docIds: target.docIds,
    });

    if (!outcome.ok) {
      results.push({ email: target.email, status: "error", error: outcome.error });
    } else {
      results.push({
        email: target.email,
        status: "synced",
        docsChecked: outcome.docsChecked,
        newlyAddedCount: outcome.newlyAddedCount,
      });
    }
  }

  return NextResponse.json({
    ok: true,
    syncedAt: new Date().toISOString(),
    results,
  });
}
