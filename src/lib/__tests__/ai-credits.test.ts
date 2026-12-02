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

  it("parses OpenRouter /api/v1/key limits, usage windows, and low-balance threshold", async () => {
    const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      expect(String(input)).toBe("https://openrouter.ai/api/v1/key");
      const headers = init?.headers as Record<string, string>;
      expect(headers.Authorization).toBe("Bearer sk-or-test");
      return new Response(
        JSON.stringify({
          data: {
            limit: 5,
            limit_remaining: 0.62,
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
      fetchMock as unknown as typeof fetch
    );
    expect(lowStatus).toEqual({
      configured: true,
      limitUsd: 5,
      remainingUsd: 0.62,
      spentUsd: 4.38,
      usageDailyUsd: 0.09,
      usageWeeklyUsd: 0.54,
      usageMonthlyUsd: 1.78,
      isLow: true,
    });

    const unconfigured = await fetchOpenRouterKeyStatus("");
    expect(unconfigured.configured).toBe(false);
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
