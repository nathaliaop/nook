import { afterEach, describe, expect, it, vi } from "vitest";
import nextConfig from "../../../next.config";
import { FR_VOCAB_ENRICHED_VARIANTS } from "@/data/variants/fr-vocab-enriched";
import { JP_VOCAB_ENRICHED_VARIANTS } from "@/data/variants/jp-vocab-enriched";
import { extractDocItemsFromBlocks } from "@/lib/ai/openrouter";
import { parseBackupPayload, parseEssayGradingApiPayload } from "@/lib/backup";
import {
  recordStudyCalendarActivity,
  recordStudyCalendarDevDuration,
  recordStudyCalendarEffort,
  recordStudyCalendarTripDays,
  removeStudyCalendarActivity,
} from "@/lib/study-calendar";
import type { NookStoreState } from "@/types/nook";

function makeDefaultState(): NookStoreState {
  return {
    unitStates: {},
    reviewStates: {},
    dailyEffort: {
      studyDate: "2026-12-18",
      effortPoints: 0,
      dailyStageAwarded: false,
    },
    gardenActive: {
      speciesId: "camellia",
      language: "JP",
      stage: 0,
    },
    gardenBlooms: [],
    compositions: [],
    settings: {
      theme: "light",
      showAllLang: true,
      autoGuidedKanji: false,
      tripModeStartedAt: null,
      essayCredits: 2,
      essayNextCreditAt: "2026-12-25T12:00:00Z",
      lastDocsSyncedAt: null,
    },
    extraItems: [],
  };
}

describe("Round 52 audit regression fixes", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllEnvs();
  });

  it("preserves tripDay and devSeconds across study calendar effort and activity updates", () => {
    const base = recordStudyCalendarDevDuration({}, "2026-12-18", 120);
    const withTrip = recordStudyCalendarTripDays(
      base,
      "2026-12-18T12:00:00Z",
      new Date("2026-12-18T14:00:00Z"),
      3_600_000,
      "UTC"
    );
    expect(withTrip["2026-12-18"]?.tripDay).toBe(true);
    expect(withTrip["2026-12-18"]?.devSeconds).toBe(120);

    const afterEffort = recordStudyCalendarEffort(withTrip, "2026-12-18", {
      effortPoints: 15,
      cardsDelta: 3,
      language: "JP",
    });
    expect(afterEffort["2026-12-18"]?.tripDay).toBe(true);
    expect(afterEffort["2026-12-18"]?.devSeconds).toBe(120);

    const afterActivity = recordStudyCalendarActivity(withTrip, "2026-12-18", {
      id: "read:story-1",
      kind: "read",
      language: "FR",
      title: "Histoire",
    });
    expect(afterActivity["2026-12-18"]?.tripDay).toBe(true);
    expect(afterActivity["2026-12-18"]?.devSeconds).toBe(120);

    const afterRemove = removeStudyCalendarActivity(afterActivity, "2026-12-18", "read:story-1");
    expect(afterRemove["2026-12-18"]?.tripDay).toBe(true);
    expect(afterRemove["2026-12-18"]?.devSeconds).toBe(120);
  });

  it("strips non-string sourceRef and stray koreaderMeta from backup extraItems", () => {
    const defaults = makeDefaultState();
    const rawBackup = JSON.stringify({
      version: 1,
      app: "nook",
      exportedAt: "2026-12-18T12:00:00Z",
      state: {
        ...defaults,
        extraItems: [
          {
            id: "doc-jp_teacher-abc-0",
            unitId: "mnn-1",
            language: "JP",
            exerciseType: "vocab",
            isQuickEligible: true,
            sourceRef: 12345,
            koreaderMeta: { bcp47: 999 },
            payload: { word: "猫", reading: "ねこ", meaning: "cat" },
          },
          {
            id: "read-vocab-jp-1",
            unitId: "read-jp-1",
            language: "JP",
            exerciseType: "vocab",
            isQuickEligible: true,
            sourceRef: "Story 1",
            koreaderMeta: { bcp47: 999 },
            payload: { word: "犬", reading: "いぬ", meaning: "dog" },
          },
        ],
      },
    });
    const parsed = parseBackupPayload(rawBackup, defaults);
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    const docItem = parsed.state.extraItems.find((i) => i.id === "doc-jp_teacher-abc-0");
    expect(docItem?.sourceRef).toBeUndefined();
    expect(docItem?.koreaderMeta).toBeUndefined();
    const readerItem = parsed.state.extraItems.find((i) => i.id === "read-vocab-jp-1");
    expect(readerItem?.sourceRef).toBe("Story 1");
    expect(readerItem?.koreaderMeta).toBeUndefined();
  });

  it("rejects malformed 200 grading payloads and normalizes valid partial grading payloads", () => {
    expect(parseEssayGradingApiPayload(null, "FR")).toBeNull();
    expect(parseEssayGradingApiPayload({}, "FR")).toBeNull();
    expect(parseEssayGradingApiPayload({ accuracyScore: "bad", naturalnessSummary: "ok" }, "FR")).toBeNull();
    expect(parseEssayGradingApiPayload({ accuracyScore: 80, naturalnessSummary: "   " }, "FR")).toBeNull();

    const clean = parseEssayGradingApiPayload(
      { accuracyScore: 84.6, naturalnessSummary: "Good flow." },
      "JP"
    );
    expect(clean).toEqual({
      accuracyScore: 85,
      naturalnessSummary: "Good flow.",
      corrections: [],
      patternsUsed: [],
      kanjiUsed: [],
      kanaForLearnedKanji: [],
    });
  });

  it("sets global HTTP security headers in next.config.ts", async () => {
    const headerRules = (await nextConfig.headers?.()) ?? [];
    const globalRule = headerRules.find((r) => r.source === "/(.*)");
    expect(globalRule).toBeDefined();
    const byKey = new Map((globalRule?.headers ?? []).map((h) => [h.key, h.value]));
    expect(byKey.get("X-Content-Type-Options")).toBe("nosniff");
    expect(byKey.get("X-Frame-Options")).toBe("DENY");
    expect(byKey.get("Referrer-Policy")).toBe("strict-origin-when-cross-origin");
  });

  it("keeps defi38-transform-2 same-subject and mnn38-transform-1 cue aligned with 庭", () => {
    const frEntry = FR_VOCAB_ENRICHED_VARIANTS["defi38-transform-2"];
    expect(frEntry?.exerciseType).toBe("transform");
    const frVariant = frEntry?.variants[0];
    if (frVariant && "sampleAnswer" in frVariant && "sourceSentence" in frVariant) {
      expect(frVariant.sourceSentence).toContain("elle a enfin été écoutée");
      expect(frVariant.sampleAnswer).toContain("elle a enfin été écoutée");
    }

    const jpVariant = JP_VOCAB_ENRICHED_VARIANTS["mnn38-transform-1"]?.variants[0];
    if (jpVariant && "cue" in jpVariant) {
      expect(jpVariant.cue).toContain("庭");
      expect(jpVariant.cue).not.toContain("花を育てること");
    }
  });

  it("rejects unauthorized bearer calls before checking service-role config in backfill-examples and reclassify", async () => {
    vi.stubEnv("VOCAB_SYNC_API_TOKEN", "expected-secret-token");
    vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "");

    const { POST: backfillPost } = await import("@/app/api/cards/backfill-examples/route");
    const { POST: reclassifyPost } = await import("@/app/api/cards/reclassify/route");

    const badReq1 = new Request("http://localhost/api/cards/backfill-examples", {
      method: "POST",
      headers: { Authorization: "Bearer wrong-token" },
    });
    const res1 = await backfillPost(badReq1);
    expect(res1.status).toBe(401);

    const badReq2 = new Request("http://localhost/api/cards/reclassify", {
      method: "POST",
      headers: { Authorization: "Bearer wrong-token" },
    });
    const res2 = await reclassifyPost(badReq2);
    expect(res2.status).toBe(401);
  });

  it("localizes extractDocItemsFromBlocks OpenRouter errors in PT mode", async () => {
    vi.stubEnv("OPENROUTER_API_KEY", "sk-test-key");
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(JSON.stringify({ error: { message: "Upstream down" } }), {
        status: 502,
        headers: { "Content-Type": "application/json" },
      })
    );

    await expect(
      extractDocItemsFromBlocks({
        language: "FR",
        docKind: "fr_teacher",
        defaultUnitId: "defi-3-1",
        blocks: [{ hash: "h1", text: "bonjour = hello" }],
        uiLocale: "pt",
      })
    ).rejects.toThrow(/O serviço de IA|tente novamente/i);
  });
});
