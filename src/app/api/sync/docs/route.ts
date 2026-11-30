import { NextResponse } from "next/server";
import {
  findWeeklyDocSyncTargetForEmail,
  getDefaultConfiguredDocIds,
  hasAnyConfiguredDocId,
  runDocsSyncForUser,
} from "@/lib/doc-sync-runner";
import {
  fetchGoogleServiceAccountAccessToken,
  GOOGLE_DOCS_READONLY_SCOPE,
  isGoogleServiceAccountConfigured,
} from "@/lib/google-service-account";
import { requireAllowedAiUser } from "@/lib/supabase/ai-auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { Language, StudyItem } from "@/types/nook";

export async function POST(req: Request) {
  let requestedUnits: Partial<Record<Language, string>> = {};
  try {
    const rawBody = (await req.json().catch(() => null)) as {
      activeUnitIds?: Partial<Record<Language, unknown>>;
    } | null;
    if (rawBody?.activeUnitIds) {
      if (typeof rawBody.activeUnitIds.JP === "string" && rawBody.activeUnitIds.JP.trim()) {
        requestedUnits.JP = rawBody.activeUnitIds.JP.trim();
      }
      if (typeof rawBody.activeUnitIds.FR === "string" && rawBody.activeUnitIds.FR.trim()) {
        requestedUnits.FR = rawBody.activeUnitIds.FR.trim();
      }
    }
  } catch {
    requestedUnits = {};
  }

  const supabase = await createSupabaseServerClient();
  const defaultDocIds = getDefaultConfiguredDocIds();

  if (!supabase) {
    return NextResponse.json({
      mode: "local",
      syncedAt: new Date().toISOString(),
      newItems: [] as StudyItem[],
      message:
        "Local mode active — configure Supabase Google OAuth + GOOGLE_DOC_*_ID in your environment to pull live Google Docs.",
    });
  }

  // Enforce strict fail-closed AI allowlist + verified auth.getUser() before calling OpenRouter
  const auth = await requireAllowedAiUser();
  if (!auth.allowed) return auth.response;

  const weeklyTarget = findWeeklyDocSyncTargetForEmail(auth.email);
  const docIds = weeklyTarget?.docIds ?? defaultDocIds;

  if (!hasAnyConfiguredDocId(docIds)) {
    return NextResponse.json({
      mode: "local",
      syncedAt: new Date().toISOString(),
      newItems: [] as StudyItem[],
      message:
        "Local mode active — configure Supabase Google OAuth + GOOGLE_DOC_*_ID in your environment to pull live Google Docs.",
    });
  }

  const {
    data: { session },
  } = await supabase.auth.getSession();

  const canUseServiceAccount = Boolean(weeklyTarget && isGoogleServiceAccountConfigured());
  let accessToken = session?.provider_token ?? null;
  let usedServiceAccount = false;

  if (!accessToken && canUseServiceAccount) {
    try {
      accessToken = await fetchGoogleServiceAccountAccessToken(GOOGLE_DOCS_READONLY_SCOPE);
      usedServiceAccount = true;
    } catch {
      accessToken = null;
    }
  }

  if (!accessToken) {
    return NextResponse.json(
      {
        needsReconnect: true,
        error:
          "Google Docs access token missing or expired. Click “Reconnect Google” below to refresh read-only Docs access.",
      },
      { status: 401 }
    );
  }

  let outcome = await runDocsSyncForUser({
    supabase,
    userId: auth.userId,
    accessToken,
    docIds,
    requestedUnits,
  });

  // If the user's short-lived OAuth provider_token expired, fall back transparently to the Service Account for configured users
  if (!outcome.ok && outcome.needsReconnect && !usedServiceAccount && canUseServiceAccount) {
    try {
      const saToken = await fetchGoogleServiceAccountAccessToken(GOOGLE_DOCS_READONLY_SCOPE);
      outcome = await runDocsSyncForUser({
        supabase,
        userId: auth.userId,
        accessToken: saToken,
        docIds,
        requestedUnits,
      });
    } catch {
      // Fall through to normal reconnect response
    }
  }

  if (!outcome.ok) {
    return NextResponse.json(
      {
        ...(outcome.needsReconnect ? { needsReconnect: true } : {}),
        error: outcome.error,
      },
      { status: outcome.status }
    );
  }

  return NextResponse.json({
    mode: "live",
    syncedAt: outcome.syncedAt,
    docsChecked: outcome.docsChecked,
    newItems: outcome.allSavedDocItems,
    newlyAddedCount: outcome.newlyAddedCount,
    message: outcome.message,
  });
}
