import { NextResponse } from "next/server";
import {
  getConfiguredDocIdsForUser,
  hasAnyConfiguredDocId,
  runDocsSyncForUser,
} from "@/lib/doc-sync-runner";
import {
  fetchGoogleServiceAccountAccessToken,
  GOOGLE_DOCS_READONLY_SCOPE,
  isGoogleServiceAccountConfigured,
} from "@/lib/google-service-account";
import { extractUiLocale, requireAllowedAiUser } from "@/lib/supabase/ai-auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { Language, StudyItem } from "@/types/nook";

export const maxDuration = 60;

export async function POST(req: Request) {
  let rawBody: {
    activeUnitIds?: Partial<Record<Language, unknown>>;
    uiLocale?: unknown;
    reset?: unknown;
    skipFetchDocIds?: unknown;
    skipResetDocIds?: unknown;
    priorNewlyAddedCount?: unknown;
  } | null = null;
  try {
    rawBody = (await req.json().catch(() => null)) as {
      activeUnitIds?: Partial<Record<Language, unknown>>;
      uiLocale?: unknown;
      reset?: unknown;
      skipFetchDocIds?: unknown;
      skipResetDocIds?: unknown;
      priorNewlyAddedCount?: unknown;
    } | null;
  } catch {
    rawBody = null;
  }
  const reset = rawBody?.reset === true;
  const sanitizeIdList = (raw: unknown): string[] =>
    Array.isArray(raw)
      ? raw
          .filter((v): v is string => typeof v === "string" && v.trim().length > 0 && v.length <= 200)
          .slice(0, 20)
      : [];
  const clientSkipFetchDocIds = sanitizeIdList(rawBody?.skipFetchDocIds);
  const clientSkipResetDocIds = sanitizeIdList(rawBody?.skipResetDocIds);
  const clientPriorNewlyAddedCount =
    typeof rawBody?.priorNewlyAddedCount === "number" &&
    Number.isFinite(rawBody.priorNewlyAddedCount) &&
    rawBody.priorNewlyAddedCount > 0
      ? Math.min(1000, Math.floor(rawBody.priorNewlyAddedCount))
      : 0;
  const uiLocale = extractUiLocale(rawBody);
  const isPt = uiLocale === "pt";

  const supabase = await createSupabaseServerClient();

  if (!supabase) {
    return NextResponse.json({
      mode: "local",
      syncedAt: new Date().toISOString(),
      newItems: [] as StudyItem[],
      message: isPt
        ? "Modo local ativo. Configure o Google OAuth do Supabase e GOOGLE_DOC_*_ID para sincronizar o Google Docs."
        : "Local mode active. Configure Supabase Google OAuth + GOOGLE_DOC_*_ID in your environment to pull live Google Docs.",
    });
  }

  // Enforce strict fail-closed AI allowlist + admin-only Google Docs gate
  const auth = await requireAllowedAiUser(uiLocale);
  if (!auth.allowed) return auth.response;
  if (!auth.isAdmin) {
    return NextResponse.json(
      {
        error: isPt
          ? "A sincronização com o Google Docs está disponível apenas para contas de administrador."
          : "Google Docs sync is only available for admin accounts.",
      },
      { status: 403 }
    );
  }

  const requestedUnits: Partial<Record<Language, string>> = {};
  if (rawBody?.activeUnitIds) {
    if (typeof rawBody.activeUnitIds.JP === "string" && rawBody.activeUnitIds.JP.trim()) {
      requestedUnits.JP = rawBody.activeUnitIds.JP.trim();
    }
    if (typeof rawBody.activeUnitIds.FR === "string" && rawBody.activeUnitIds.FR.trim()) {
      requestedUnits.FR = rawBody.activeUnitIds.FR.trim();
    }
  }

  const docIds = getConfiguredDocIdsForUser(auth.email);

  if (!hasAnyConfiguredDocId(docIds)) {
    return NextResponse.json({
      mode: "local",
      syncedAt: new Date().toISOString(),
      newItems: [] as StudyItem[],
      message: isPt
        ? "Nenhum Google Docs está configurado para sua conta."
        : "No Google Docs are configured for your account.",
    });
  }

  const {
    data: { session },
  } = await supabase.auth.getSession();

  const canUseServiceAccount = isGoogleServiceAccountConfigured();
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
        error: isPt
          ? "Token de acesso do Google Docs ausente ou expirado. Clique em “Reconectar com Google” abaixo para atualizar o acesso de leitura."
          : "Google Docs access token missing or expired. Click “Reconnect Google” below to refresh read-only Docs access.",
      },
      { status: 401 }
    );
  }

  const ROUTE_TIME_BUDGET_MS = 32_000;
  const routeStartedAt = Date.now();

  let outcome = await runDocsSyncForUser({
    supabase,
    userId: auth.userId,
    accessToken,
    docIds,
    requestedUnits,
    uiLocale,
    reset,
    skipFetchDocIds: clientSkipFetchDocIds,
    skipResetDocIds: clientSkipResetDocIds,
    priorNewlyAddedCount: clientPriorNewlyAddedCount,
    timeBudgetMs: ROUTE_TIME_BUDGET_MS,
  });

  // If the user's short-lived OAuth provider_token expired, fall back transparently to the Service Account for configured users
  const configuredDocIds = Array.from(
    new Set(
      Object.values(docIds)
        .filter((id): id is string => typeof id === "string" && id.trim().length > 0)
        .map((id) => id.trim())
    )
  );
  let priorPersistedAny = clientSkipFetchDocIds.length > 0 || clientSkipResetDocIds.length > 0;
  let fallbackFullyPersisted: string[] = [];
  let fallbackPartiallyPersisted: string[] = [];
  let fallbackDeferredByBudget = false;
  if (!outcome.ok && outcome.needsReconnect && !usedServiceAccount && canUseServiceAccount) {
    const firstOutcome = outcome;
    fallbackFullyPersisted = firstOutcome.fullyPersistedDocIds ?? [];
    fallbackPartiallyPersisted = firstOutcome.partiallyPersistedDocIds ?? [];
    const firstFullyPersisted = Array.from(
      new Set([...clientSkipFetchDocIds, ...fallbackFullyPersisted])
    );
    const firstPartiallyPersisted = Array.from(
      new Set([...clientSkipResetDocIds, ...fallbackPartiallyPersisted])
    );
    const firstPassPersisted =
      fallbackFullyPersisted.length > 0 || fallbackPartiallyPersisted.length > 0;
    priorPersistedAny = firstFullyPersisted.length > 0 || firstPartiallyPersisted.length > 0;
    const rawRemainingBudgetMs = ROUTE_TIME_BUDGET_MS - (Date.now() - routeStartedAt);
    if (rawRemainingBudgetMs <= 0 && firstPassPersisted) {
      // Budget already elapsed during pass 1; return persisted items now without issuing new Docs fetches.
      outcome = await runDocsSyncForUser({
        supabase,
        userId: auth.userId,
        accessToken,
        docIds,
        requestedUnits,
        uiLocale,
        reset,
        skipFetchDocIds: configuredDocIds,
        skipResetDocIds: firstPartiallyPersisted,
        priorNewlyAddedCount: firstOutcome.newlyAddedCount ?? clientPriorNewlyAddedCount,
        priorProgressInRequest: true,
        timeBudgetMs: 1,
      });
      if (outcome.ok) {
        fallbackDeferredByBudget = true;
      }
    } else {
      try {
        const saToken = await fetchGoogleServiceAccountAccessToken(GOOGLE_DOCS_READONLY_SCOPE);
        const remainingBudgetMs = Math.max(1, ROUTE_TIME_BUDGET_MS - (Date.now() - routeStartedAt));
        outcome = await runDocsSyncForUser({
          supabase,
          userId: auth.userId,
          accessToken: saToken,
          docIds,
          requestedUnits,
          uiLocale,
          reset,
          skipFetchDocIds: firstFullyPersisted,
          skipResetDocIds: firstPartiallyPersisted,
          priorNewlyAddedCount: firstOutcome.newlyAddedCount ?? clientPriorNewlyAddedCount,
          priorProgressInRequest: firstPassPersisted,
          timeBudgetMs: remainingBudgetMs,
        });
      } catch {
        // Fall through to normal reconnect response
      }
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

  const finalFullyPersisted = Array.from(
    new Set([...fallbackFullyPersisted, ...(outcome.fullyPersistedDocIds ?? [])])
  );
  const finalFullySet = new Set(finalFullyPersisted);
  const finalPartiallyPersisted = Array.from(
    new Set([...fallbackPartiallyPersisted, ...(outcome.partiallyPersistedDocIds ?? [])])
  ).filter((id) => !finalFullySet.has(id));
  const madeProgressThisRequest =
    finalFullyPersisted.length > 0 || finalPartiallyPersisted.length > 0;
  const finalHasMore = Boolean(
    (outcome.hasMore || fallbackDeferredByBudget) && madeProgressThisRequest
  );

  const configuredCount = configuredDocIds.length;
  if (
    configuredCount > 0 &&
    !priorPersistedAny &&
    !madeProgressThisRequest &&
    outcome.failedExtractions > 0 &&
    outcome.newlyAddedCount === 0
  ) {
    const detailSuffix = outcome.lastError ? ` (${outcome.lastError})` : "";
    return NextResponse.json(
      {
        error: isPt
          ? `Não foi possível sincronizar o Google Docs agora. Tente novamente.${detailSuffix}`
          : `Could not sync Google Docs right now. Please try again.${detailSuffix}`,
      },
      { status: 502 }
    );
  }

  return NextResponse.json({
    mode: "live",
    syncedAt: outcome.syncedAt,
    docsChecked: outcome.docsChecked,
    newItems: outcome.allSavedDocItems,
    newlyAddedCount: outcome.newlyAddedCount,
    failedExtractions: outcome.failedExtractions,
    ...(finalHasMore ? { hasMore: true } : {}),
    ...(finalFullyPersisted.length > 0 ? { fullyPersistedDocIds: finalFullyPersisted } : {}),
    ...(finalPartiallyPersisted.length > 0
      ? { partiallyPersistedDocIds: finalPartiallyPersisted }
      : {}),
    message: outcome.message,
  });
}
