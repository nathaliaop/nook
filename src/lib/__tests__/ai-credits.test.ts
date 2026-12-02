import { describe, expect, it, vi } from "vitest";
import {
  aggregateAiUsageByPeriod,
  extractOpenRouterCostUsd,
  fetchOpenRouterKeyStatus,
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

  it("buckets usage events by period, sorts highest spend first, and adds untracked remainder to wallet", () => {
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

    const result = aggregateAiUsageByPeriod(
      events,
      {
        spentUsd: 0.5,
        usageDailyUsd: 0.06,
        usageWeeklyUsd: 0.24,
        usageMonthlyUsd: 0.31,
      },
      now
    );

    expect(result.periods.today.rows.map((r) => r.id)).toEqual(["ask", "chat"]);
    expect(result.periods.week.rows.map((r) => r.id)).toEqual([
      "essay",
      "ask",
      "chat",
    ]);
    expect(result.periods.month.rows.map((r) => r.id)).toEqual([
      "essay",
      "reading",
      "ask",
      "chat",
    ]);

    // Untracked delta = 0.50 - 0.31 = 0.19 -> appears as "other" ranked first in walletRows
    expect(result.walletRows[0].id).toBe("other");
    expect(result.walletRows[0].costUsd).toBeCloseTo(0.19, 4);
  });
});
