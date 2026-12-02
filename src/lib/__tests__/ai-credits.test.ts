import { describe, expect, it, vi } from "vitest";
import {
  aggregateAiUsageByPeriod,
  extractOpenRouterCostUsd,
  fetchOpenRouterKeyStatus,
  normalizeCreditFeatureId,
  normalizeUsageSource,
  summarizeElevenLabsCycleUsage,
  type AiUsageEventRecord,
} from "@/lib/ai/credits";

describe("OpenRouter AI credits tracking and aggregation", () => {
  it("extracts direct cost or upstream inference cost from OpenRouter usage payloads", () => {
    expect(
      extractOpenRouterCostUsd({
        cost: 0.0042,
        prompt_tokens: 1200,
        completion_tokens: 240,
      })
    ).toEqual({
      costUsd: 0.0042,
      promptTokens: 1200,
      completionTokens: 240,
    });

    expect(
      extractOpenRouterCostUsd({
        cost_details: { upstream_inference_cost: 0.0115 },
        prompt_tokens: 500,
        completion_tokens: 100,
      })
    ).toEqual({
      costUsd: 0.0115,
      promptTokens: 500,
      completionTokens: 100,
    });

    expect(extractOpenRouterCostUsd(undefined)).toEqual({
      costUsd: 0,
      promptTokens: 0,
      completionTokens: 0,
    });
  });

  it("reads true prepaid wallet balance from /api/v1/credits and ignores default /api/v1/key caps", async () => {
    const fetchWithCredits = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      const headers = init?.headers as Record<string, string>;
      if (url === "https://openrouter.ai/api/v1/credits") {
        expect(headers.Authorization).toBe("Bearer sk-or-mgmt");
        return new Response(
          JSON.stringify({
            data: {
              total_credits: 5,
              total_usage: 4.38,
            },
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        );
      }
      expect(url).toBe("https://openrouter.ai/api/v1/key");
      expect(headers.Authorization).toBe("Bearer sk-or-test");
      return new Response(
        JSON.stringify({
          data: {
            limit: 100,
            limit_remaining: 95.62,
            usage: 4.38,
            usage_daily: 0.09,
            usage_weekly: 0.54,
            usage_monthly: 1.78,
          },
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      );
    });

    const lowStatus = await fetchOpenRouterKeyStatus(
      "sk-or-test",
      fetchWithCredits as unknown as typeof fetch,
      "sk-or-mgmt"
    );
    expect(lowStatus.configured).toBe(true);
    expect(lowStatus.balanceSource).toBe("credits");
    expect(lowStatus.limitUsd).toBe(5);
    expect(lowStatus.spentUsd).toBeCloseTo(4.38, 4);
    expect(lowStatus.remainingUsd).toBeCloseTo(0.62, 4);
    expect(lowStatus.usageDailyUsd).toBe(0.09);
    expect(lowStatus.usageWeeklyUsd).toBe(0.54);
    expect(lowStatus.usageMonthlyUsd).toBe(1.78);
    expect(lowStatus.isLow).toBe(true);

    // If /api/v1/credits returns 403, NEVER treat the $100 /api/v1/key default cap as wallet balance
    const fetchWithoutCreditsPermission = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url === "https://openrouter.ai/api/v1/credits") {
        return new Response(JSON.stringify({ error: "Forbidden" }), { status: 403 });
      }
      return new Response(
        JSON.stringify({
          data: {
            limit: 100,
            limit_remaining: 99.4,
            usage: 0.6,
            usage_daily: 0.05,
            usage_weekly: 0.2,
            usage_monthly: 0.6,
          },
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      );
    });

    const spendOnlyStatus = await fetchOpenRouterKeyStatus(
      "sk-or-test",
      fetchWithoutCreditsPermission as unknown as typeof fetch,
      ""
    );
    expect(spendOnlyStatus).toEqual({
      configured: true,
      balanceSource: "key_spend_only",
      limitUsd: null,
      remainingUsd: null,
      spentUsd: 0.6,
      usageDailyUsd: 0.05,
      usageWeeklyUsd: 0.2,
      usageMonthlyUsd: 0.6,
      isLow: false,
    });

    const unconfigured = await fetchOpenRouterKeyStatus("");
    expect(unconfigured.configured).toBe(false);
    expect(unconfigured.balanceSource).toBe("none");
    expect(unconfigured.isLow).toBe(false);
  });

  it("buckets usage events by period, hides untracked pre-table spend via baseline rebase, and handles future recharges", () => {
    const now = new Date("2026-12-01T18:00:00Z");
    const events: AiUsageEventRecord[] = [
      {
        surface: "ask",
        model: "google/gemini-2.5-flash",
        costUsd: 0.04,
        promptTokens: 800,
        completionTokens: 150,
        createdAt: "2026-12-01T15:00:00Z",
      },
      {
        surface: "chat",
        model: "google/gemini-2.5-flash",
        costUsd: 0.02,
        promptTokens: 600,
        completionTokens: 120,
        createdAt: "2026-12-01T12:00:00Z",
      },
      {
        surface: "essay",
        model: "anthropic/claude-sonnet-4",
        costUsd: 0.18,
        promptTokens: 1600,
        completionTokens: 600,
        createdAt: "2026-11-28T10:00:00Z",
      },
      {
        surface: "reading",
        model: "google/gemini-2.5-flash",
        costUsd: 0.07,
        promptTokens: 1200,
        completionTokens: 900,
        createdAt: "2026-11-15T10:00:00Z",
      },
    ];

    // Started with $5.00, spent $0.50 before ai_usage_events existed + $0.31 tracked = $0.81 total spent, $4.19 left
    const result = aggregateAiUsageByPeriod(
      events,
      {
        limitUsd: 5.0,
        remainingUsd: 4.19,
        spentUsd: 0.81,
        usageDailyUsd: 0.06,
        usageWeeklyUsd: 0.24,
        usageMonthlyUsd: 0.81,
      },
      now
    );

    expect(result.periods.today.rows.map((r) => r.id)).toEqual(["ask", "chat"]);
    expect(result.periods.today.totalUsd).toBeCloseTo(0.06, 4);
    expect(result.periods.week.rows.map((r) => r.id)).toEqual([
      "essay",
      "ask",
      "chat",
    ]);
    expect(result.periods.week.totalUsd).toBeCloseTo(0.24, 4);
    expect(result.periods.month.rows.map((r) => r.id)).toEqual([
      "essay",
      "reading",
      "ask",
      "chat",
    ]);
    expect(result.periods.month.totalUsd).toBeCloseTo(0.31, 4);

    // No synthetic "other" row in walletRows; effective starting credit rebased from $5.00 to $4.50
    expect(result.walletRows.map((r) => r.id)).toEqual([
      "essay",
      "reading",
      "ask",
      "chat",
    ]);
    expect(result.adjustedLimitUsd).toBeCloseTo(4.5, 4);
    expect(result.adjustedSpentUsd).toBeCloseTo(0.31, 4);
    expect(result.adjustedIsLow).toBe(false);

    // Future +$5.00 top-up on OpenRouter raises total_credits to $10.00 and remaining to $9.19
    const afterRecharge = aggregateAiUsageByPeriod(
      events,
      {
        limitUsd: 10.0,
        remainingUsd: 9.19,
        spentUsd: 0.81,
        usageDailyUsd: 0.06,
        usageWeeklyUsd: 0.24,
        usageMonthlyUsd: 0.81,
      },
      now
    );

    expect(afterRecharge.adjustedLimitUsd).toBeCloseTo(9.5, 4);
    expect(afterRecharge.adjustedSpentUsd).toBeCloseTo(0.31, 4);
    expect(afterRecharge.adjustedIsLow).toBe(false);
  });

  it("maps watch, transform, produce, dictionary, and docs_sync surfaces and sanitizes Ask Nook source tags", () => {
    expect(normalizeCreditFeatureId("watch")).toBe("watch");
    expect(normalizeCreditFeatureId("transform")).toBe("transform");
    expect(normalizeCreditFeatureId("produce")).toBe("produce");
    expect(normalizeCreditFeatureId("dictionary")).toBe("dictionary");
    expect(normalizeCreditFeatureId("docs_sync")).toBe("docs_sync");
    expect(normalizeCreditFeatureId("ask")).toBe("ask");
    expect(normalizeCreditFeatureId("unknown_surface")).toBe("other");

    expect(normalizeUsageSource("  desk:watch:video:fr-1j1q-dormir  ")).toBe(
      "desk:watch:video:fr-1j1q-dormir"
    );
    expect(normalizeUsageSource("   ")).toBeUndefined();
    expect(normalizeUsageSource(undefined)).toBeUndefined();
    expect(normalizeUsageSource("a".repeat(250))?.length).toBe(200);
  });

  it("aggregates ElevenLabs TTS credits within the active monthly cycle and computes cap states", () => {
    const now = new Date("2026-12-05T12:00:00Z");
    const events = [
      // Previous month: ignored
      {
        chars: 10000,
        credits: 5000,
        model: "eleven_flash_v2_5",
        createdAt: "2026-11-30T23:59:59Z",
      },
      // Active cycle
      {
        chars: 12000,
        credits: 6000,
        model: "eleven_flash_v2_5",
        createdAt: "2026-12-01T00:00:00Z",
      },
      {
        chars: 8000,
        credits: 4000,
        model: "eleven_flash_v2_5",
        createdAt: "2026-12-04T18:30:00Z",
      },
    ];

    const healthy = summarizeElevenLabsCycleUsage(
      events,
      { configured: true, monthlyCreditCap: 30000, resetDay: 1 },
      now
    );
    expect(healthy).toEqual({
      configured: true,
      usedCredits: 10000,
      capCredits: 30000,
      remainingCredits: 20000,
      charsSynthesized: 20000,
      percentUsed: 33,
      isLow: false,
      capReached: false,
      resetDay: 1,
      resetAt: "2027-01-01T00:00:00.000Z",
    });

    const low = summarizeElevenLabsCycleUsage(
      [...events, { chars: 32200, credits: 16100, model: "eleven_flash_v2_5", createdAt: "2026-12-05T09:00:00Z" }],
      { configured: true, monthlyCreditCap: 30000, resetDay: 1 },
      now
    );
    expect(low.usedCredits).toBe(26100);
    expect(low.remainingCredits).toBe(3900);
    expect(low.percentUsed).toBe(87);
    expect(low.isLow).toBe(true);
    expect(low.capReached).toBe(false);

    const capped = summarizeElevenLabsCycleUsage(
      [...events, { chars: 42000, credits: 21000, model: "eleven_flash_v2_5", createdAt: "2026-12-05T10:00:00Z" }],
      { configured: true, monthlyCreditCap: 30000, resetDay: 1 },
      now
    );
    expect(capped.usedCredits).toBe(31000);
    expect(capped.remainingCredits).toBe(0);
    expect(capped.percentUsed).toBe(100);
    expect(capped.isLow).toBe(true);
    expect(capped.capReached).toBe(true);

    const uncapped = summarizeElevenLabsCycleUsage(
      events,
      { configured: true, monthlyCreditCap: null, resetDay: 1 },
      now
    );
    expect(uncapped.capCredits).toBeNull();
    expect(uncapped.remainingCredits).toBeNull();
    expect(uncapped.percentUsed).toBeNull();
    expect(uncapped.isLow).toBe(false);
    expect(uncapped.capReached).toBe(false);
  });
});
