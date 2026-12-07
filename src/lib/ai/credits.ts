import { createClient } from "@supabase/supabase-js";
import {
  getMonthlyCycleWindow,
  resolveElevenLabsCapConfig,
  type ElevenLabsCapConfig,
} from "@/lib/audio/elevenlabs-tts";

export const ELEVENLABS_TTS_SURFACE = "elevenlabs_tts";
const ELEVENLABS_LOW_RATIO_THRESHOLD = 0.8;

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

export interface ElevenLabsUsageEventRecord {
  chars: number;
  credits: number;
  model: string;
  createdAt: string;
}

export interface ElevenLabsCapStatus {
  configured: boolean;
  usedCredits: number;
  capCredits: number | null;
  remainingCredits: number | null;
  charsSynthesized: number;
  percentUsed: number | null;
  isLow: boolean;
  capReached: boolean;
  resetDay: number;
  resetAt: string;
}

export interface AiFeatureSpendRow {
  id: AiCreditFeatureId;
  costUsd: number;
}

export interface AiPeriodBreakdown {
  totalUsd: number;
  rows: AiFeatureSpendRow[];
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
  elevenLabs: ElevenLabsCapStatus;
  trackingActive: boolean;
  fetchedAt: string;
}

const OPENROUTER_KEY_URL = "https://openrouter.ai/api/v1/key";
const OPENROUTER_CREDITS_URL = "https://openrouter.ai/api/v1/credits";
const LOW_BALANCE_USD_THRESHOLD = 1.0;
const LOW_BALANCE_RATIO_THRESHOLD = 0.2;

const MAX_MEMORY_EVENTS = 500;
const memoryEvents: AiUsageEventRecord[] = [];
const memoryElevenLabsEvents: ElevenLabsUsageEventRecord[] = [];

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
  managementKey: string | undefined = process.env.OPENROUTER_MANAGEMENT_KEY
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
    throw new Error(`OpenRouter key lookup failed (${keyRes.status}).`);
  }

  const json = (await keyRes.json()) as {
    data?: {
      usage?: number | null;
      usage_daily?: number | null;
      usage_weekly?: number | null;
      usage_monthly?: number | null;
    };
  };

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
    const isLow =
      remainingUsd <= LOW_BALANCE_USD_THRESHOLD ||
      (limitUsd !== null &&
        limitUsd > 0 &&
        remainingUsd / limitUsd <= LOW_BALANCE_RATIO_THRESHOLD);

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

  for (const e of events) {
    const ts = Date.parse(e.createdAt);
    if (!Number.isFinite(ts)) continue;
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
    (keyStatus.remainingUsd <= LOW_BALANCE_USD_THRESHOLD ||
      (adjustedLimitUsd !== null &&
        adjustedLimitUsd > 0 &&
        keyStatus.remainingUsd / adjustedLimitUsd <= LOW_BALANCE_RATIO_THRESHOLD));

  const todayRows = summarizeRows(todayEvents);
  const weekRows = summarizeRows(weekEvents);
  const monthRows = summarizeRows(monthEvents);

  const sumRows = (rows: AiFeatureSpendRow[]) =>
    rows.reduce((s, r) => s + r.costUsd, 0);

  return {
    walletRows,
    adjustedLimitUsd,
    adjustedSpentUsd,
    adjustedIsLow,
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
 * Best-effort server-side usage logger for ElevenLabs Voice Chat TTS calls.
 * Reuses public.ai_usage_events with surface = "elevenlabs_tts" and cost_usd = 0
 * (prompt_tokens = chars synthesized, completion_tokens = ElevenLabs credits billed).
 */
export async function recordElevenLabsUsageEvent(params: {
  chars: number;
  credits: number;
  model: string;
  language?: "JP" | "FR";
}): Promise<void> {
  const chars = Math.max(0, Math.round(params.chars));
  const credits = Math.max(0, Math.round(params.credits));
  if (chars === 0 && credits === 0) return;

  const createdAt = new Date().toISOString();
  const event: ElevenLabsUsageEventRecord = {
    chars,
    credits,
    model: params.model,
    createdAt,
  };

  memoryElevenLabsEvents.push(event);
  if (memoryElevenLabsEvents.length > MAX_MEMORY_EVENTS) {
    memoryElevenLabsEvents.splice(0, memoryElevenLabsEvents.length - MAX_MEMORY_EVENTS);
  }

  const supabase = getServiceSupabaseClient();
  if (!supabase) return;

  const baseRow = {
    surface: ELEVENLABS_TTS_SURFACE,
    model: event.model,
    cost_usd: 0,
    prompt_tokens: event.chars,
    completion_tokens: event.credits,
    created_at: event.createdAt,
  };

  const cleanSource = params.language ? `tts:${params.language}` : undefined;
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
    // Ignore logging errors so TTS stays resilient
  }
}

export function summarizeElevenLabsCycleUsage(
  events: ElevenLabsUsageEventRecord[],
  config: ElevenLabsCapConfig,
  now: Date = new Date()
): ElevenLabsCapStatus {
  const { cycleStart, cycleEnd } = getMonthlyCycleWindow(now, config.resetDay);
  const startMs = cycleStart.getTime();
  const endMs = cycleEnd.getTime();

  let usedCredits = 0;
  let charsSynthesized = 0;

  for (const e of events) {
    const ts = Date.parse(e.createdAt);
    if (!Number.isFinite(ts) || ts < startMs || ts >= endMs) continue;
    if (Number.isFinite(e.credits) && e.credits > 0) {
      usedCredits += Math.round(e.credits);
    }
    if (Number.isFinite(e.chars) && e.chars > 0) {
      charsSynthesized += Math.round(e.chars);
    }
  }

  const capCredits = config.monthlyCreditCap;
  const remainingCredits =
    capCredits !== null ? Math.max(0, capCredits - usedCredits) : null;
  const percentUsed =
    capCredits !== null && capCredits > 0
      ? Math.min(100, Math.round((usedCredits / capCredits) * 100))
      : null;
  const capReached = capCredits !== null && usedCredits >= capCredits;
  const isLow =
    capCredits !== null &&
    capCredits > 0 &&
    usedCredits / capCredits >= ELEVENLABS_LOW_RATIO_THRESHOLD;

  return {
    configured: config.configured,
    usedCredits,
    capCredits,
    remainingCredits,
    charsSynthesized,
    percentUsed,
    isLow,
    capReached,
    resetDay: config.resetDay,
    resetAt: cycleEnd.toISOString(),
  };
}

export async function getElevenLabsMonthlyUsage(
  now: Date = new Date(),
  env: Record<string, string | undefined> = process.env
): Promise<ElevenLabsCapStatus> {
  const config = resolveElevenLabsCapConfig(env);
  if (!config.configured) {
    return summarizeElevenLabsCycleUsage([], config, now);
  }

  const { cycleStart } = getMonthlyCycleWindow(now, config.resetDay);
  let events: ElevenLabsUsageEventRecord[] = [...memoryElevenLabsEvents];

  const supabase = getServiceSupabaseClient();
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from("ai_usage_events")
        .select("model, prompt_tokens, completion_tokens, created_at")
        .eq("surface", ELEVENLABS_TTS_SURFACE)
        .gte("created_at", cycleStart.toISOString())
        .order("created_at", { ascending: false })
        .limit(5000);

      if (!error && Array.isArray(data)) {
        events = data.map((row) => ({
          chars: typeof row.prompt_tokens === "number" ? row.prompt_tokens : 0,
          credits:
            typeof row.completion_tokens === "number" ? row.completion_tokens : 0,
          model: typeof row.model === "string" ? row.model : "",
          createdAt:
            typeof row.created_at === "string"
              ? row.created_at
              : now.toISOString(),
        }));
      }
    } catch {
      // Fall back cleanly to memory buffer if Supabase is unavailable
    }
  }

  return summarizeElevenLabsCycleUsage(events, config, now);
}

export async function loadAdminAiCreditsSnapshot(): Promise<AiCreditsSnapshot> {
  const [keyStatus, elevenLabs] = await Promise.all([
    fetchOpenRouterKeyStatus(),
    getElevenLabsMonthlyUsage(),
  ]);
  let events: AiUsageEventRecord[] = [...memoryEvents];
  let trackingActive = memoryEvents.length > 0;

  const supabase = getServiceSupabaseClient();
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from("ai_usage_events")
        .select("surface, model, cost_usd, prompt_tokens, completion_tokens, created_at")
        .neq("surface", ELEVENLABS_TTS_SURFACE)
        .order("created_at", { ascending: false })
        .limit(5000);

      if (!error && Array.isArray(data)) {
        trackingActive = true;
        events = data.map((row) => ({
          surface: normalizeCreditFeatureId(
            typeof row.surface === "string" ? row.surface : undefined
          ),
          model: typeof row.model === "string" ? row.model : "",
          costUsd: typeof row.cost_usd === "number" ? row.cost_usd : 0,
          promptTokens: typeof row.prompt_tokens === "number" ? row.prompt_tokens : 0,
          completionTokens:
            typeof row.completion_tokens === "number" ? row.completion_tokens : 0,
          createdAt:
            typeof row.created_at === "string"
              ? row.created_at
              : new Date().toISOString(),
        }));
      }
    } catch {
      // Fall back cleanly to memory buffer if table is not created yet
    }
  }

  const aggregated = aggregateAiUsageByPeriod(events, keyStatus);

  return {
    keyStatus: {
      ...keyStatus,
      limitUsd: aggregated.adjustedLimitUsd,
      spentUsd: aggregated.adjustedSpentUsd,
      isLow: aggregated.adjustedIsLow,
    },
    walletRows: aggregated.walletRows,
    periods: aggregated.periods,
    elevenLabs,
    trackingActive,
    fetchedAt: new Date().toISOString(),
  };
}
