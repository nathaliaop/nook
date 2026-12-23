import { createClient } from "@supabase/supabase-js";
import { fetchAllPagedRows } from "@/lib/supabase/sync";
import {
  fetchSupadataAccountStatus,
  type CaptionTrackKind,
  type YoutubeDirectStatus,
} from "@/lib/youtube-captions";
import type { Language, UiLocale } from "@/types/nook";

const LEGACY_ELEVENLABS_TTS_SURFACE = "elevenlabs_tts";
export const WATCH_CAPTIONS_SURFACE = "watch_captions";

export type AiCreditFeatureId =
  | "ask"
  | "essay"
  | "chat"
  | "reading"
  | "watch"
  | "dictionary"
  | "koreader_definitions"
  | "transform"
  | "produce"
  | "speech"
  | "docs_sync"
  | "other";

export interface AiUsageEventRecord {
  surface: AiCreditFeatureId;
  source?: string;
  model: string;
  costUsd: number;
  promptTokens: number;
  completionTokens: number;
  createdAt: string;
}

export interface WatchCaptionEventRecord {
  model: string;
  source?: string;
  creditsUsed: number;
  cueCount: number;
  createdAt: string;
}

export interface WatchCaptionsMonthBreakdown {
  transcribedVideos: number;
  transcribedCredits: number;
  nativeFetchVideos: number;
  nativeFetchCredits: number;
  failedAttempts: number;
  failedCredits: number;
  ytDirectOk: number;
  ytDirectAttempts: number;
}

export interface SupadataBillingCycleInfo {
  resetDay: number;
  nextResetYear: number;
  nextResetMonthIndex: number; // 0..11
  daysUntilReset: number;
  elapsedDaysInCycle: number;
  totalDaysInCycle: number;
}

export interface SupadataMonthlyPace {
  monthlyCredits: number;
  isProjected: boolean;
  completedCycles: number;
}

export interface WatchCaptionsCreditsSnapshot {
  configured: boolean;
  plan: string | null;
  maxCredits: number | null;
  usedCredits: number | null;
  remainingCredits: number | null;
  month: WatchCaptionsMonthBreakdown;
  monthlyPace?: SupadataMonthlyPace | null;
}

export interface AiFeatureSpendRow {
  id: AiCreditFeatureId;
  costUsd: number;
}

export interface AiPeriodBreakdown {
  totalUsd: number;
  rows: AiFeatureSpendRow[];
}

export interface AiMonthlyPace {
  monthlyUsd: number;
  isProjected: boolean;
  trackedDays: number;
}

export type OpenRouterBalanceSource = "credits" | "key_spend_only" | "none";

export interface OpenRouterKeyStatus {
  configured: boolean;
  balanceSource: OpenRouterBalanceSource;
  limitUsd: number | null;
  remainingUsd: number | null;
  spentUsd: number;
  usageDailyUsd: number;
  usageWeeklyUsd: number;
  usageMonthlyUsd: number;
  isLow: boolean;
}

export interface AiCreditsSnapshot {
  keyStatus: OpenRouterKeyStatus;
  walletRows: AiFeatureSpendRow[];
  periods: {
    today: AiPeriodBreakdown;
    week: AiPeriodBreakdown;
    month: AiPeriodBreakdown;
  };
  monthlyPace?: AiMonthlyPace | null;
  captions?: WatchCaptionsCreditsSnapshot;
  trackingActive: boolean;
  fetchedAt: string;
}

const OPENROUTER_KEY_URL = "https://openrouter.ai/api/v1/key";
const OPENROUTER_CREDITS_URL = "https://openrouter.ai/api/v1/credits";
const LOW_BALANCE_USD_THRESHOLD = 1.0;

const MAX_MEMORY_EVENTS = 500;
const memoryEvents: AiUsageEventRecord[] = [];
const memoryCaptionEvents: WatchCaptionEventRecord[] = [];

export function normalizeCreditFeatureId(
  surface: string | undefined
): AiCreditFeatureId {
  switch (surface) {
    case "ask":
    case "essay":
    case "chat":
    case "reading":
    case "watch":
    case "dictionary":
    case "koreader_definitions":
    case "transform":
    case "produce":
    case "speech":
    case "docs_sync":
      return surface;
    default:
      return "other";
  }
}

export function extractOpenRouterCostUsd(usage: unknown): {
  costUsd: number;
  promptTokens: number;
  completionTokens: number;
} {
  if (!usage || typeof usage !== "object") {
    return { costUsd: 0, promptTokens: 0, completionTokens: 0 };
  }
  const u = usage as {
    cost?: unknown;
    cost_details?: { upstream_inference_cost?: unknown };
    prompt_tokens?: unknown;
    completion_tokens?: unknown;
  };
  const directCost =
    typeof u.cost === "number" && Number.isFinite(u.cost) && u.cost >= 0
      ? u.cost
      : null;
  const upstreamCost =
    typeof u.cost_details?.upstream_inference_cost === "number" &&
    Number.isFinite(u.cost_details.upstream_inference_cost) &&
    u.cost_details.upstream_inference_cost >= 0
      ? u.cost_details.upstream_inference_cost
      : 0;
  const promptTokens =
    typeof u.prompt_tokens === "number" && Number.isFinite(u.prompt_tokens)
      ? Math.max(0, Math.round(u.prompt_tokens))
      : 0;
  const completionTokens =
    typeof u.completion_tokens === "number" && Number.isFinite(u.completion_tokens)
      ? Math.max(0, Math.round(u.completion_tokens))
      : 0;

  return {
    costUsd: directCost ?? upstreamCost,
    promptTokens,
    completionTokens,
  };
}

function getServiceSupabaseClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!url || !serviceKey) return null;
  return createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export function normalizeUsageSource(raw: string | undefined): string | undefined {
  if (typeof raw !== "string") return undefined;
  const trimmed = raw.trim();
  if (!trimmed) return undefined;
  return trimmed.slice(0, 200);
}

/**
 * Best-effort server-side usage logger for OpenRouter calls.
 * Never throws or slows down AI responses if Supabase or the migration is unavailable.
 */
export async function recordAiUsageEvent(params: {
  surface?: string;
  source?: string;
  model: string;
  usage: unknown;
}): Promise<void> {
  const { costUsd, promptTokens, completionTokens } = extractOpenRouterCostUsd(
    params.usage
  );
  if (costUsd <= 0 && promptTokens === 0 && completionTokens === 0) return;

  const cleanSource = normalizeUsageSource(params.source);
  const event: AiUsageEventRecord = {
    surface: normalizeCreditFeatureId(params.surface),
    ...(cleanSource ? { source: cleanSource } : {}),
    model: params.model,
    costUsd,
    promptTokens,
    completionTokens,
    createdAt: new Date().toISOString(),
  };

  memoryEvents.push(event);
  if (memoryEvents.length > MAX_MEMORY_EVENTS) {
    memoryEvents.splice(0, memoryEvents.length - MAX_MEMORY_EVENTS);
  }

  const supabase = getServiceSupabaseClient();
  if (!supabase) return;

  const baseRow = {
    surface: event.surface,
    model: event.model,
    cost_usd: event.costUsd,
    prompt_tokens: event.promptTokens,
    completion_tokens: event.completionTokens,
    created_at: event.createdAt,
  };

  const row: Record<string, unknown> = cleanSource
    ? { ...baseRow, source: cleanSource }
    : baseRow;

  try {
    const { error } = await supabase.from("ai_usage_events").insert(row);
    if (error && cleanSource) {
      const msg = `${error.message ?? ""} ${error.details ?? ""}`.toLowerCase();
      if (msg.includes("source")) {
        await supabase.from("ai_usage_events").insert(baseRow);
      }
    }
  } catch {
    // Ignore logging errors so AI features stay resilient
  }
}

async function fetchOpenRouterPrepaidCredits(
  bearerKey: string,
  fetchImpl: typeof fetch
): Promise<{ totalCreditsUsd: number; totalUsageUsd: number } | null> {
  try {
    const res = await fetchImpl(OPENROUTER_CREDITS_URL, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${bearerKey}`,
      },
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) return null;
    const json = (await res.json()) as {
      data?: {
        total_credits?: unknown;
        total_usage?: unknown;
      };
    };
    const totalCredits = json.data?.total_credits;
    const totalUsage = json.data?.total_usage;
    if (
      typeof totalCredits === "number" &&
      Number.isFinite(totalCredits) &&
      totalCredits >= 0 &&
      typeof totalUsage === "number" &&
      Number.isFinite(totalUsage) &&
      totalUsage >= 0
    ) {
      return {
        totalCreditsUsd: totalCredits,
        totalUsageUsd: totalUsage,
      };
    }
    return null;
  } catch {
    return null;
  }
}

export async function fetchOpenRouterKeyStatus(
  apiKey: string | undefined = process.env.OPENROUTER_API_KEY,
  fetchImpl: typeof fetch = fetch,
  managementKey: string | undefined = process.env.OPENROUTER_MANAGEMENT_KEY,
  uiLocale?: UiLocale
): Promise<OpenRouterKeyStatus> {
  const trimmedKey = apiKey?.trim();
  const trimmedMgmtKey = managementKey?.trim();
  if (!trimmedKey) {
    return {
      configured: false,
      balanceSource: "none",
      limitUsd: null,
      remainingUsd: null,
      spentUsd: 0,
      usageDailyUsd: 0,
      usageWeeklyUsd: 0,
      usageMonthlyUsd: 0,
      isLow: false,
    };
  }

  // Fetch key usage windows and actual prepaid account credits in parallel.
  // Important: /api/v1/key returns a per-key spend cap (often defaulting to $100),
  // NOT the real prepaid account wallet balance, so only /api/v1/credits is trusted
  // for remainingUsd and limitUsd.
  const creditsBearer = trimmedMgmtKey || trimmedKey;
  const [keyRes, prepaidCredits] = await Promise.all([
    fetchImpl(OPENROUTER_KEY_URL, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${trimmedKey}`,
      },
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
    }),
    fetchOpenRouterPrepaidCredits(creditsBearer, fetchImpl),
  ]);

  if (!keyRes.ok) {
    throw new Error(
      uiLocale === "pt"
        ? `Falha ao consultar a chave do OpenRouter (${keyRes.status}).`
        : `OpenRouter key lookup failed (${keyRes.status}).`
    );
  }

  let json: {
    data?: {
      usage?: number | null;
      usage_daily?: number | null;
      usage_weekly?: number | null;
      usage_monthly?: number | null;
    };
  };
  try {
    json = (await keyRes.json()) as typeof json;
  } catch {
    throw new Error(
      uiLocale === "pt"
        ? "A consulta da chave do OpenRouter retornou JSON inválido."
        : "OpenRouter key lookup returned invalid JSON."
    );
  }

  const d = json.data ?? {};
  const keySpentUsd =
    typeof d.usage === "number" && Number.isFinite(d.usage)
      ? Math.max(0, d.usage)
      : 0;
  const usageDailyUsd =
    typeof d.usage_daily === "number" && Number.isFinite(d.usage_daily)
      ? Math.max(0, d.usage_daily)
      : 0;
  const usageWeeklyUsd =
    typeof d.usage_weekly === "number" && Number.isFinite(d.usage_weekly)
      ? Math.max(0, d.usage_weekly)
      : 0;
  const usageMonthlyUsd =
    typeof d.usage_monthly === "number" && Number.isFinite(d.usage_monthly)
      ? Math.max(0, d.usage_monthly)
      : 0;

  if (prepaidCredits) {
    const limitUsd =
      prepaidCredits.totalCreditsUsd > 0 ? prepaidCredits.totalCreditsUsd : null;
    const spentUsd = prepaidCredits.totalUsageUsd;
    const remainingUsd = Math.max(
      0,
      prepaidCredits.totalCreditsUsd - prepaidCredits.totalUsageUsd
    );
    const isLow = remainingUsd <= LOW_BALANCE_USD_THRESHOLD;

    return {
      configured: true,
      balanceSource: "credits",
      limitUsd,
      remainingUsd,
      spentUsd,
      usageDailyUsd,
      usageWeeklyUsd,
      usageMonthlyUsd,
      isLow,
    };
  }

  return {
    configured: true,
    balanceSource: "key_spend_only",
    limitUsd: null,
    remainingUsd: null,
    spentUsd: keySpentUsd,
    usageDailyUsd,
    usageWeeklyUsd,
    usageMonthlyUsd,
    isLow: false,
  };
}

function summarizeRows(events: AiUsageEventRecord[]): AiFeatureSpendRow[] {
  const totals = new Map<AiCreditFeatureId, number>();
  for (const e of events) {
    if (!Number.isFinite(e.costUsd) || e.costUsd <= 0) continue;
    totals.set(e.surface, (totals.get(e.surface) ?? 0) + e.costUsd);
  }
  return Array.from(totals.entries())
    .map(([id, costUsd]) => ({ id, costUsd }))
    .sort((a, b) =>
      b.costUsd !== a.costUsd ? b.costUsd - a.costUsd : a.id.localeCompare(b.id)
    );
}

export function aggregateAiUsageByPeriod(
  events: AiUsageEventRecord[],
  keyStatus: Pick<
    OpenRouterKeyStatus,
    "spentUsd" | "limitUsd" | "remainingUsd" | "usageDailyUsd" | "usageWeeklyUsd" | "usageMonthlyUsd"
  >,
  now: Date = new Date()
): {
  walletRows: AiFeatureSpendRow[];
  adjustedLimitUsd: number | null;
  adjustedSpentUsd: number;
  adjustedIsLow: boolean;
  monthlyPace: AiMonthlyPace | null;
  periods: {
    today: AiPeriodBreakdown;
    week: AiPeriodBreakdown;
    month: AiPeriodBreakdown;
  };
} {
  const nowMs = now.getTime();
  const dayStartMs = nowMs - 24 * 60 * 60 * 1000;
  const weekStartMs = nowMs - 7 * 24 * 60 * 60 * 1000;
  const monthStartMs = nowMs - 30 * 24 * 60 * 60 * 1000;

  const todayEvents: AiUsageEventRecord[] = [];
  const weekEvents: AiUsageEventRecord[] = [];
  const monthEvents: AiUsageEventRecord[] = [];
  let minEventMs: number | null = null;

  for (const e of events) {
    const ts = Date.parse(e.createdAt);
    if (!Number.isFinite(ts)) continue;
    if (minEventMs === null || ts < minEventMs) {
      minEventMs = ts;
    }
    if (ts >= monthStartMs) {
      monthEvents.push(e);
      if (ts >= weekStartMs) {
        weekEvents.push(e);
        if (ts >= dayStartMs) {
          todayEvents.push(e);
        }
      }
    }
  }

  const walletRows = summarizeRows(events);
  const trackedWalletSum = walletRows.reduce((s, r) => s + r.costUsd, 0);

  // Exclude untracked spend that occurred before ai_usage_events existed by
  // rebasing the effective starting credit total (e.g. $5.00 credit with $0.50
  // pre-tracking spend displays as $4.50 starting credit). Any future recharge
  // increases limitUsd and remainingUsd normally on top of this baseline.
  const untrackedBaselineUsd = Math.max(0, keyStatus.spentUsd - trackedWalletSum);
  let adjustedLimitUsd = keyStatus.limitUsd;
  let adjustedSpentUsd = trackedWalletSum;

  if (keyStatus.remainingUsd !== null && keyStatus.limitUsd !== null) {
    adjustedLimitUsd = Math.max(
      keyStatus.remainingUsd,
      keyStatus.limitUsd - untrackedBaselineUsd
    );
    adjustedSpentUsd = Math.max(0, adjustedLimitUsd - keyStatus.remainingUsd);
  } else if (keyStatus.remainingUsd === null && trackedWalletSum <= 0) {
    adjustedSpentUsd = keyStatus.spentUsd;
  }

  const adjustedIsLow =
    keyStatus.remainingUsd !== null &&
    keyStatus.remainingUsd <= LOW_BALANCE_USD_THRESHOLD;

  const todayRows = summarizeRows(todayEvents);
  const weekRows = summarizeRows(weekEvents);
  const monthRows = summarizeRows(monthEvents);

  const sumRows = (rows: AiFeatureSpendRow[]) =>
    rows.reduce((s, r) => s + r.costUsd, 0);

  let monthlyPace: AiMonthlyPace | null = null;
  if (trackedWalletSum > 0 && minEventMs !== null) {
    const rawDays = (nowMs - minEventMs) / 86_400_000;
    if (rawDays >= 2) {
      monthlyPace = {
        monthlyUsd: (trackedWalletSum / rawDays) * 30.4375,
        isProjected: rawDays < 30,
        trackedDays: Math.round(rawDays),
      };
    }
  }

  return {
    walletRows,
    adjustedLimitUsd,
    adjustedSpentUsd,
    adjustedIsLow,
    monthlyPace,
    periods: {
      today: {
        totalUsd: sumRows(todayRows),
        rows: todayRows,
      },
      week: {
        totalUsd: sumRows(weekRows),
        rows: weekRows,
      },
      month: {
        totalUsd: sumRows(monthRows),
        rows: monthRows,
      },
    },
  };
}

/**
 * Best-effort server-side logger for Watch caption fetches (YouTube direct vs Supadata,
 * track kind, and Supadata credit usage). Reuses `ai_usage_events` with
 * `surface = "watch_captions"` and `cost_usd = 0` so OpenRouter USD spend is unaffected.
 */
export async function recordWatchCaptionEvent(params: {
  youtubeId: string;
  language: Language;
  source: "youtube" | "supadata";
  trackKind: CaptionTrackKind;
  ytDirectStatus: YoutubeDirectStatus;
  supadataMode?: "native" | "generate";
  creditsUsed: number;
  cueCount: number;
  available: boolean;
  failureReason?: string;
}): Promise<void> {
  const model = !params.available
    ? `failed:${params.failureReason ?? "unavailable"}`
    : params.source === "youtube"
      ? `youtube:${params.trackKind}`
      : `supadata:${params.supadataMode ?? "native"}`;

  const source = normalizeUsageSource(
    `yt:${params.youtubeId}|lang:${params.language}|track:${params.trackKind}|direct:${params.ytDirectStatus}`
  );
  const creditsUsed = Math.max(0, Math.round(params.creditsUsed));
  const cueCount = Math.max(0, Math.round(params.cueCount));
  const createdAt = new Date().toISOString();

  memoryCaptionEvents.push({
    model,
    ...(source ? { source } : {}),
    creditsUsed,
    cueCount,
    createdAt,
  });
  if (memoryCaptionEvents.length > MAX_MEMORY_EVENTS) {
    memoryCaptionEvents.splice(0, memoryCaptionEvents.length - MAX_MEMORY_EVENTS);
  }

  const supabase = getServiceSupabaseClient();
  if (!supabase) return;

  const baseRow = {
    surface: WATCH_CAPTIONS_SURFACE,
    model,
    cost_usd: 0,
    prompt_tokens: creditsUsed,
    completion_tokens: cueCount,
    created_at: createdAt,
  };
  const row: Record<string, unknown> = source ? { ...baseRow, source } : baseRow;

  try {
    const { error } = await supabase.from("ai_usage_events").insert(row);
    if (error && source) {
      const msg = `${error.message ?? ""} ${error.details ?? ""}`.toLowerCase();
      if (msg.includes("source")) {
        await supabase.from("ai_usage_events").insert(baseRow);
      }
    }
  } catch {
    // Ignore logging errors so Watch captions stay resilient
  }
}

export function aggregateWatchCaptionMonthStats(
  events: WatchCaptionEventRecord[],
  now: Date = new Date()
): WatchCaptionsMonthBreakdown {
  const monthStartMs = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1);
  const out: WatchCaptionsMonthBreakdown = {
    transcribedVideos: 0,
    transcribedCredits: 0,
    nativeFetchVideos: 0,
    nativeFetchCredits: 0,
    failedAttempts: 0,
    failedCredits: 0,
    ytDirectOk: 0,
    ytDirectAttempts: 0,
  };

  for (const ev of events) {
    const ts = Date.parse(ev.createdAt);
    if (!Number.isFinite(ts) || ts < monthStartMs) continue;

    const src = ev.source ?? "";
    if (src.includes("direct:ok")) {
      out.ytDirectOk += 1;
      out.ytDirectAttempts += 1;
    } else if (
      src.includes("direct:blocked") ||
      src.includes("direct:no_tracks") ||
      src.includes("direct:error")
    ) {
      out.ytDirectAttempts += 1;
    }

    if (ev.model === "supadata:generate") {
      out.transcribedVideos += 1;
      out.transcribedCredits += ev.creditsUsed;
    } else if (ev.model === "supadata:native") {
      out.nativeFetchVideos += 1;
      out.nativeFetchCredits += ev.creditsUsed;
    } else if (ev.model.startsWith("failed:")) {
      out.failedAttempts += 1;
      out.failedCredits += ev.creditsUsed;
    }
  }

  return out;
}

export const SUPADATA_RESET_DAY = 2;

export function getSupadataBillingCycleInfo(
  now: Date = new Date(),
  options?: { utc?: boolean }
): SupadataBillingCycleInfo {
  const useUtc = Boolean(options?.utc);
  const year = useUtc ? now.getUTCFullYear() : now.getFullYear();
  const month = useUtc ? now.getUTCMonth() : now.getMonth();
  const day = useUtc ? now.getUTCDate() : now.getDate();

  let cycleStartYear = year;
  let cycleStartMonth = month;
  let nextResetYear = year;
  let nextResetMonth = month;

  if (day >= SUPADATA_RESET_DAY) {
    nextResetMonth += 1;
    if (nextResetMonth > 11) {
      nextResetMonth = 0;
      nextResetYear += 1;
    }
  } else {
    cycleStartMonth -= 1;
    if (cycleStartMonth < 0) {
      cycleStartMonth = 11;
      cycleStartYear -= 1;
    }
  }

  const todayUtcMs = Date.UTC(year, month, day);
  const startUtcMs = Date.UTC(cycleStartYear, cycleStartMonth, SUPADATA_RESET_DAY);
  const nextResetUtcMs = Date.UTC(nextResetYear, nextResetMonth, SUPADATA_RESET_DAY);

  const daysUntilReset = Math.max(0, Math.round((nextResetUtcMs - todayUtcMs) / 86_400_000));
  const totalDaysInCycle = Math.max(1, Math.round((nextResetUtcMs - startUtcMs) / 86_400_000));
  const elapsedDaysInCycle = Math.max(0, Math.round((todayUtcMs - startUtcMs) / 86_400_000));

  return {
    resetDay: SUPADATA_RESET_DAY,
    nextResetYear,
    nextResetMonthIndex: nextResetMonth,
    daysUntilReset,
    elapsedDaysInCycle,
    totalDaysInCycle,
  };
}

export const SUPADATA_CYCLE_TOTAL_MODEL = "supadata:cycle_total";

function getSupadataUtcCycleIndex(d: Date): number {
  const y = d.getUTCFullYear();
  const m = d.getUTCMonth();
  const day = d.getUTCDate();
  return y * 12 + (day >= SUPADATA_RESET_DAY ? m : m - 1);
}

export function shouldPersistSupadataCycleSnapshot(
  events: WatchCaptionEventRecord[],
  liveUsedCredits: number | null,
  now: Date = new Date()
): boolean {
  if (liveUsedCredits === null || !Number.isFinite(liveUsedCredits)) return false;
  const roundedLive = Math.round(liveUsedCredits);
  if (roundedLive <= 0) return false;

  const currentCycleIndex = getSupadataUtcCycleIndex(now);
  let currentEventSum = 0;
  let currentMaxSnapshot = 0;

  for (const ev of events) {
    if (!Number.isFinite(ev.creditsUsed) || ev.creditsUsed <= 0) continue;
    const ts = Date.parse(ev.createdAt);
    if (!Number.isFinite(ts)) continue;
    if (getSupadataUtcCycleIndex(new Date(ts)) !== currentCycleIndex) continue;
    if (ev.model === SUPADATA_CYCLE_TOTAL_MODEL) {
      currentMaxSnapshot = Math.max(currentMaxSnapshot, ev.creditsUsed);
    } else {
      currentEventSum += ev.creditsUsed;
    }
  }

  return roundedLive > Math.max(currentEventSum, currentMaxSnapshot);
}

export function aggregateSupadataMonthlyPace(
  events: WatchCaptionEventRecord[],
  currentCycleUsedCredits: number | null,
  now: Date = new Date()
): SupadataMonthlyPace | null {
  const currentCycleIndex = getSupadataUtcCycleIndex(now);
  const priorEventSums = new Map<number, number>();
  const priorSnapshots = new Map<number, number>();
  const priorCycleIds = new Set<number>();

  for (const ev of events) {
    if (!Number.isFinite(ev.creditsUsed) || ev.creditsUsed <= 0) continue;
    const ts = Date.parse(ev.createdAt);
    if (!Number.isFinite(ts)) continue;
    const idx = getSupadataUtcCycleIndex(new Date(ts));
    if (idx < currentCycleIndex) {
      priorCycleIds.add(idx);
      if (ev.model === SUPADATA_CYCLE_TOTAL_MODEL) {
        priorSnapshots.set(idx, Math.max(priorSnapshots.get(idx) ?? 0, ev.creditsUsed));
      } else {
        priorEventSums.set(idx, (priorEventSums.get(idx) ?? 0) + ev.creditsUsed);
      }
    }
  }

  if (priorCycleIds.size >= 1) {
    let total = 0;
    for (const idx of priorCycleIds) {
      total += Math.max(priorEventSums.get(idx) ?? 0, priorSnapshots.get(idx) ?? 0);
    }
    return {
      monthlyCredits: Math.round(total / priorCycleIds.size),
      isProjected: false,
      completedCycles: priorCycleIds.size,
    };
  }

  const cycleInfo = getSupadataBillingCycleInfo(now, { utc: true });
  if (
    currentCycleUsedCredits !== null &&
    Number.isFinite(currentCycleUsedCredits) &&
    currentCycleUsedCredits > 0 &&
    cycleInfo.elapsedDaysInCycle >= 2
  ) {
    return {
      monthlyCredits: Math.round(
        (currentCycleUsedCredits / cycleInfo.elapsedDaysInCycle) * cycleInfo.totalDaysInCycle
      ),
      isProjected: true,
      completedCycles: 0,
    };
  }

  return null;
}

export async function loadAdminAiCreditsSnapshot(
  uiLocale?: UiLocale
): Promise<AiCreditsSnapshot> {
  const [keyStatus, supadataAccount] = await Promise.all([
    fetchOpenRouterKeyStatus(
      process.env.OPENROUTER_API_KEY,
      fetch,
      process.env.OPENROUTER_MANAGEMENT_KEY,
      uiLocale
    ),
    fetchSupadataAccountStatus(process.env.SUPADATA_API_KEY, fetch),
  ]);

  let events: AiUsageEventRecord[] = [...memoryEvents];
  let captionEvents: WatchCaptionEventRecord[] = [...memoryCaptionEvents];
  let trackingActive = memoryEvents.length > 0;

  const supabase = getServiceSupabaseClient();
  if (supabase) {
    try {
      let data: Array<{
        surface?: unknown;
        source?: unknown;
        model?: unknown;
        cost_usd?: unknown;
        prompt_tokens?: unknown;
        completion_tokens?: unknown;
        created_at?: unknown;
      }>;
      try {
        data = await fetchAllPagedRows((from, to) =>
          supabase
            .from("ai_usage_events")
            .select("surface, source, model, cost_usd, prompt_tokens, completion_tokens, created_at")
            .neq("surface", LEGACY_ELEVENLABS_TTS_SURFACE)
            .order("created_at", { ascending: false })
            .order("id", { ascending: false })
            .range(from, to)
        );
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err ?? "");
        if (!/source/i.test(msg)) {
          throw err;
        }
        data = await fetchAllPagedRows((from, to) =>
          supabase
            .from("ai_usage_events")
            .select("surface, model, cost_usd, prompt_tokens, completion_tokens, created_at")
            .neq("surface", LEGACY_ELEVENLABS_TTS_SURFACE)
            .order("created_at", { ascending: false })
            .order("id", { ascending: false })
            .range(from, to)
        );
      }

      trackingActive = true;
      const aiRows: AiUsageEventRecord[] = [];
      const capRows: WatchCaptionEventRecord[] = [];
      for (const row of data) {
        const rawSurface = typeof row.surface === "string" ? row.surface : undefined;
        const createdAt =
          typeof row.created_at === "string"
            ? row.created_at
            : new Date().toISOString();
        const model = typeof row.model === "string" ? row.model : "";
        const promptTokens = typeof row.prompt_tokens === "number" ? row.prompt_tokens : 0;
        const completionTokens =
          typeof row.completion_tokens === "number" ? row.completion_tokens : 0;

        if (rawSurface === WATCH_CAPTIONS_SURFACE) {
          capRows.push({
            model,
            ...(typeof row.source === "string" ? { source: row.source } : {}),
            creditsUsed: promptTokens,
            cueCount: completionTokens,
            createdAt,
          });
          continue;
        }

        aiRows.push({
          surface: normalizeCreditFeatureId(rawSurface),
          model,
          costUsd: typeof row.cost_usd === "number" ? row.cost_usd : 0,
          promptTokens,
          completionTokens,
          createdAt,
        });
      }
      events = aiRows;
      captionEvents = capRows;
    } catch {
      // Fall back cleanly to memory buffer if table is not created yet
    }
  }

  const now = new Date();
  const aggregated = aggregateAiUsageByPeriod(events, keyStatus, now);
  const captionsMonth = aggregateWatchCaptionMonthStats(captionEvents, now);
  const loggedMonthCredits =
    captionsMonth.transcribedCredits +
    captionsMonth.nativeFetchCredits +
    captionsMonth.failedCredits;
  const supadataUsedForPace =
    supadataAccount.usedCredits ??
    (supadataAccount.remainingCredits !== null
      ? Math.max(0, (supadataAccount.maxCredits ?? 100) - supadataAccount.remainingCredits)
      : loggedMonthCredits);

  // Best-effort idempotent high-water-mark snapshot for the active billing cycle so
  // Supadata usage from CLI prewarms or external calls is preserved after monthly reset.
  if (
    supabase &&
    supadataAccount.configured &&
    supadataAccount.usedCredits !== null &&
    shouldPersistSupadataCycleSnapshot(captionEvents, supadataAccount.usedCredits, now)
  ) {
    const snapshotCredits = Math.round(supadataAccount.usedCredits);
    try {
      await supabase.from("ai_usage_events").insert({
        surface: WATCH_CAPTIONS_SURFACE,
        model: SUPADATA_CYCLE_TOTAL_MODEL,
        cost_usd: 0,
        prompt_tokens: snapshotCredits,
        completion_tokens: 0,
        created_at: now.toISOString(),
      });
    } catch {
      // Non-fatal: Settings still renders live Supadata status cleanly
    }
  }

  const captionsMonthlyPace = aggregateSupadataMonthlyPace(
    captionEvents,
    supadataUsedForPace,
    now
  );

  return {
    keyStatus: {
      ...keyStatus,
      limitUsd: aggregated.adjustedLimitUsd,
      spentUsd: aggregated.adjustedSpentUsd,
      isLow: aggregated.adjustedIsLow,
    },
    walletRows: aggregated.walletRows,
    periods: aggregated.periods,
    monthlyPace: aggregated.monthlyPace,
    captions: {
      configured: supadataAccount.configured,
      plan: supadataAccount.plan,
      maxCredits: supadataAccount.maxCredits,
      usedCredits: supadataAccount.usedCredits,
      remainingCredits: supadataAccount.remainingCredits,
      month: captionsMonth,
      monthlyPace: captionsMonthlyPace,
    },
    trackingActive,
    fetchedAt: now.toISOString(),
  };
}
