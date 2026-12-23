import { describe, expect, it, vi } from "vitest";
import {
  aggregateAiUsageByPeriod,
  extractOpenRouterCostUsd,
  fetchOpenRouterKeyStatus,
  normalizeCreditFeatureId,
  normalizeUsageSource,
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

  it("computes OpenRouter monthly average vs projected pace cleanly by history span", async () => {
    const { aggregateAiUsageByPeriod } = await import("@/lib/ai/credits");
    const status = {
      limitUsd: 5,
      remainingUsd: 4,
      spentUsd: 1,
      usageDailyUsd: 0.1,
      usageWeeklyUsd: 0.3,
      usageMonthlyUsd: 1,
    };

    // < 2 days tracked -> null (avoids noisy early projection)
    const tooNew = aggregateAiUsageByPeriod(
      [
        {
          surface: "ask",
          model: "google/gemini-2.5-flash",
          costUsd: 0.1,
          promptTokens: 100,
          completionTokens: 50,
          createdAt: "2026-12-23T10:00:00Z",
        },
      ],
      status,
      new Date("2026-12-23T18:00:00Z")
    );
    expect(tooNew.monthlyPace).toBeNull();

    // 15 days tracked -> projected pace (isProjected: true)
    const projected = aggregateAiUsageByPeriod(
      [
        {
          surface: "ask",
          model: "google/gemini-2.5-flash",
          costUsd: 0.3,
          promptTokens: 500,
          completionTokens: 200,
          createdAt: "2026-12-08T12:00:00Z",
        },
      ],
      status,
      new Date("2026-12-23T12:00:00Z")
    );
    expect(projected.monthlyPace?.isProjected).toBe(true);
    expect(projected.monthlyPace?.monthlyUsd).toBeCloseTo(0.60875, 4);

    // 60.875 days tracked (~2 months) -> historical monthly avg (isProjected: false)
    const historical = aggregateAiUsageByPeriod(
      [
        {
          surface: "essay",
          model: "anthropic/claude-sonnet-4",
          costUsd: 1.2,
          promptTokens: 2000,
          completionTokens: 1000,
          createdAt: "2026-10-23T15:00:00Z",
        },
      ],
      status,
      new Date("2026-12-23T12:00:00Z")
    );
    expect(historical.monthlyPace?.isProjected).toBe(false);
    expect(historical.monthlyPace?.monthlyUsd).toBeCloseTo(0.6, 2);
  });

  it("computes Supadata next renewal date, days left, and monthly average/pace", async () => {
    const {
      getSupadataBillingCycleInfo,
      aggregateSupadataMonthlyPace,
    } = await import("@/lib/ai/credits");

    // Dec 23 -> resets Jan 2 (10 days left, 21 elapsed of 31)
    expect(
      getSupadataBillingCycleInfo(new Date("2026-12-23T12:00:00Z"), { utc: true })
    ).toEqual({
      resetDay: 2,
      nextResetYear: 2027,
      nextResetMonthIndex: 0,
      daysUntilReset: 10,
      elapsedDaysInCycle: 21,
      totalDaysInCycle: 31,
    });

    // Jan 1 -> resets Jan 2 (1 day left)
    expect(
      getSupadataBillingCycleInfo(new Date("2027-01-01T12:00:00Z"), { utc: true })
    ).toMatchObject({
      nextResetYear: 2027,
      nextResetMonthIndex: 0,
      daysUntilReset: 1,
    });

    // Jan 2 -> already reset, next is Feb 2 (31 days)
    expect(
      getSupadataBillingCycleInfo(new Date("2027-01-02T12:00:00Z"), { utc: true })
    ).toMatchObject({
      nextResetYear: 2027,
      nextResetMonthIndex: 1,
      daysUntilReset: 31,
      elapsedDaysInCycle: 0,
    });

    // No completed prior cycles yet -> projects from current live usedCredits (67 over 21/31d ≈ 99)
    expect(
      aggregateSupadataMonthlyPace([], 67, new Date("2026-12-23T12:00:00Z"))
    ).toEqual({
      monthlyCredits: 99,
      isProjected: true,
      completedCycles: 0,
    });

    // With 2 completed prior cycles (Oct 2->Nov 2: 50cr, Nov 2->Dec 2: 74cr) -> avg 62cr
    expect(
      aggregateSupadataMonthlyPace(
        [
          { model: "supadata:generate", creditsUsed: 50, cueCount: 100, createdAt: "2026-10-15T10:00:00Z" },
          { model: "supadata:generate", creditsUsed: 74, cueCount: 120, createdAt: "2026-11-20T10:00:00Z" },
          { model: "supadata:native", creditsUsed: 10, cueCount: 80, createdAt: "2026-12-10T10:00:00Z" },
        ],
        67,
        new Date("2026-12-23T12:00:00Z")
      )
    ).toEqual({
      monthlyCredits: 62,
      isProjected: false,
      completedCycles: 2,
    });
  });

  it("reconciles unlogged CLI prewarm Supadata usage via idempotent cycle_total snapshots without double counting", async () => {
    const {
      SUPADATA_CYCLE_TOTAL_MODEL,
      shouldPersistSupadataCycleSnapshot,
      aggregateSupadataMonthlyPace,
    } = await import("@/lib/ai/credits");

    const dec23 = new Date("2026-12-23T12:00:00Z");

    // Live 67 > logged 12 -> should persist snapshot
    expect(
      shouldPersistSupadataCycleSnapshot(
        [
          { model: "supadata:native", creditsUsed: 12, cueCount: 50, createdAt: "2026-12-10T10:00:00Z" },
        ],
        67,
        dec23
      )
    ).toBe(true);

    // Once snapshot 67 exists -> should NOT persist again for 67
    expect(
      shouldPersistSupadataCycleSnapshot(
        [
          { model: "supadata:native", creditsUsed: 12, cueCount: 50, createdAt: "2026-12-10T10:00:00Z" },
          { model: SUPADATA_CYCLE_TOTAL_MODEL, creditsUsed: 67, cueCount: 0, createdAt: "2026-12-23T11:00:00Z" },
        ],
        67,
        dec23
      )
    ).toBe(false);

    // Next month (Jan 5): duplicate cycle_total snapshots (67, 67) + 12 in-app events -> max(12, 67) = 67 (never 146!)
    expect(
      aggregateSupadataMonthlyPace(
        [
          { model: "supadata:native", creditsUsed: 12, cueCount: 50, createdAt: "2026-12-10T10:00:00Z" },
          { model: SUPADATA_CYCLE_TOTAL_MODEL, creditsUsed: 67, cueCount: 0, createdAt: "2026-12-23T11:00:00Z" },
          { model: SUPADATA_CYCLE_TOTAL_MODEL, creditsUsed: 67, cueCount: 0, createdAt: "2026-12-23T11:00:01Z" },
        ],
        5,
        new Date("2027-01-05T12:00:00Z")
      )
    ).toEqual({
      monthlyCredits: 67,
      isProjected: false,
      completedCycles: 1,
    });
  });
});
