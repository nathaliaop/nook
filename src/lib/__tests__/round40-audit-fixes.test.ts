import { describe, expect, it, vi } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";
import { SEED_STUDY_ITEMS } from "@/data/curriculum-seed";
import { gradeWeeklyComposition } from "@/lib/ai/openrouter";
import { parseBackupPayload } from "@/lib/backup";
import {
  buildReadingWordLookup,
  segmentJpPlainTappableWords,
  tokenizeTextWithGlossary,
} from "@/lib/reading-helpers";
import { upsertUserSettings } from "@/lib/supabase/sync";
import type { NookStoreState, UserSettings } from "@/types/nook";

vi.mock("@/lib/ai/openrouter", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/ai/openrouter")>();
  return {
    ...actual,
    isOpenRouterConfigured: () => false,
  };
});

describe("Round 40 — sync.ts gardenScaleVersion does not clobber already-migrated _gardenWaitingQueue", () => {
  it("preserves cloud _gardenWaitingQueue when cloudScaleVer is already >= targetScaleVer", async () => {
    let writtenKs: Record<string, unknown> | null = null;
    const supabase = {
      from: () => ({
        select: () => ({
          eq: () => ({
            maybeSingle: async () => ({
              data: {
                koreader_sync_settings: {
                  _gardenScaleVersion: 4,
                  _gardenWaitingQueue: { JP: [{ speciesId: "sakura" }] },
                },
              },
              error: null,
            }),
          }),
        }),
        update: (row: { koreader_sync_settings?: Record<string, unknown> }) => ({
          eq: () => ({
            select: async () => {
              writtenKs = row.koreader_sync_settings ?? null;
              return { data: [{ user_id: "u-1" }], error: null };
            },
          }),
        }),
      }),
    } as unknown as SupabaseClient;

    await upsertUserSettings(
      supabase,
      "u-1",
      {
        gardenScaleVersion: 4,
        gardenWaitingQueue: { JP: [{ speciesId: "camellia" }, { speciesId: "sakura" }] },
      } as UserSettings,
      ["koreader_sync_settings"],
      { koreaderSettingsField: "gardenScaleVersion" }
    );

    expect((writtenKs as Record<string, unknown> | null)?.["_gardenWaitingQueue"]).toEqual({
      JP: [{ speciesId: "sakura" }],
    });
  });
});

describe("Round 40 — backup.ts deduplicates gardenBlooms and compositions by id", () => {
  it("avoids synthetic restored-* collisions and drops empty/duplicate composition IDs", () => {
    const payload = {
      schemaVersion: 1,
      exportedAt: "2026-12-17T20:00:00.000Z",
      state: {
        reviewStates: {},
        unitStates: {},
        dailyEffort: { studyDate: "2026-12-17", effortPoints: 0, dailyStageAwarded: false },
        gardenActive: { speciesId: "camellia", language: "JP", stage: 1, effortInStage: 0 },
        gardenBlooms: [
          { id: "restored-1", speciesId: "sakura", reason: "First", bloomedAt: "2026-12-10T10:00:00.000Z" },
          { speciesId: "maple", reason: "Missing 1", bloomedAt: "2026-12-11T10:00:00.000Z" },
          { speciesId: "camellia", reason: "Missing 2", bloomedAt: "2026-12-12T10:00:00.000Z" },
          { id: " dup-1 ", speciesId: "sakura", reason: "Old", bloomedAt: "2026-12-13T10:00:00.000Z" },
          { id: "dup-1", speciesId: "maple", reason: "New", bloomedAt: "2026-12-14T10:00:00.000Z" },
        ],
        compositions: [
          { id: "", language: "JP", prompt: "p", essayText: "e", grading: {}, createdAt: "2026-12-10T10:00:00.000Z" },
          { id: "   ", language: "JP", prompt: "p", essayText: "e", grading: {}, createdAt: "2026-12-10T10:00:00.000Z" },
          { id: " c-1 ", language: "JP", prompt: "old", essayText: "e1", grading: {}, createdAt: "2026-12-10T10:00:00.000Z" },
          { id: "c-1", language: "JP", prompt: "new", essayText: "e2", grading: {}, createdAt: "2026-12-11T10:00:00.000Z" },
        ],
      },
    };
    const fallbackDefaults = {
      unitStates: {},
      reviewStates: {},
      dailyEffort: { studyDate: "2026-12-17", effortPoints: 0, dailyStageAwarded: false },
      gardenActive: { speciesId: "camellia", language: "JP", stage: 1, effortInStage: 0 },
      gardenBlooms: [],
      compositions: [],
      extraItems: [],
      settings: {
        uiLocale: "en",
        theme: "dark",
        showAllLang: true,
        autoGuidedKanji: false,
        autoPlayAudio: false,
        tripModeStartedAt: null,
        essayCredits: 2,
      },
    } as unknown as NookStoreState;

    const parsed = parseBackupPayload(JSON.stringify(payload), fallbackDefaults);
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    const bloomIds = parsed.state.gardenBlooms.map((b) => b.id);
    expect(new Set(bloomIds).size).toBe(bloomIds.length);
    expect(bloomIds).toContain("restored-1");
    expect(bloomIds).toContain("restored-0");
    expect(bloomIds).toContain("restored-2");
    expect(parsed.state.gardenBlooms.find((b) => b.id === "dup-1")?.reason).toBe("New");

    expect(parsed.state.compositions).toHaveLength(1);
    expect(parsed.state.compositions[0]?.id).toBe("c-1");
    expect(parsed.state.compositions[0]?.prompt).toBe("new");
  });
});

describe("Round 40 — FR subjonctif passé fallback regex boundary, exclusions, and adverbs", () => {
  it("handles Unicode boundaries, common non-participles, and intervening adverbs/negation", async () => {
    for (const phrase of [
      "Il créait parfois des histoires.",
      "Il faut qu'il n'ait jamais de problème.",
      "Il faut que tu aies envie de venir.",
      "Je crains qu'il ait tort.",
      "Il faut qu'il soit fort.",
      "Il faut qu'il ait droit à une pause.",
      "Pour qu'il en soit ainsi.",
    ]) {
      const res = await gradeWeeklyComposition({ language: "FR", prompt: "test", essayText: phrase });
      expect(res.patternsUsed, phrase).not.toContain("subjonctif passé (Défi 3 U5)");
    }

    for (const phrase of [
      "Je suis content qu'ils soient bien arrivés avant l'orage.",
      "Je regrette qu'elle ne soit pas venue.",
      "Bien qu'il ait déjà fini.",
    ]) {
      const res = await gradeWeeklyComposition({ language: "FR", prompt: "test", essayText: phrase });
      expect(res.patternsUsed, phrase).toContain("subjonctif passé (Défi 3 U5)");
    }
  });
});

describe("Round 40 — JP reader segmentation fixes", () => {
  it("handles precededByTeDe, おいたんです, おりました, うごめく, and shipped story splits", () => {
    const texts = (s: string, opts?: { leadingKanji?: string; precededByTeDe?: boolean }) =>
      segmentJpPlainTappableWords(s, opts).map((t) => t.text);

    expect(texts("おいて", { precededByTeDe: true })).toEqual([]);
    expect(texts("おりますから、", { precededByTeDe: true })).not.toContain("おり");
    expect(texts("けておいたんです。", { leadingKanji: "空" })).toEqual([]);
    expect(texts("けておいたんだ。", { leadingKanji: "空" })).toEqual([]);

    expect(texts("うごめいていました")).toEqual(["うごめいていました"]);
    expect(texts("うごめいていません")).toEqual(["うごめいていません"]);
    expect(texts("うごめいていませんでした")).toEqual(["うごめいていませんでした"]);
    expect(texts("うごめいていなかった")).toEqual(["うごめいていなかった"]);
    expect(texts("うごめいて")).toEqual(["うごめいて"]);
    expect(texts("うごめいた")).toEqual(["うごめいた"]);

    expect(texts("満ちあふれておりました。")).not.toContain("おり");
    expect(texts("ガラスのむこうから")).toContain("むこう");
    expect(texts("ガラスのむこうから")).not.toContain("のむ");

    expect(texts("りおくれてしまいました。", { leadingKanji: "乗" })).toContain("おくれて");
    expect(texts("りおくれてしまいました。", { leadingKanji: "乗" })).not.toContain("おく");
    expect(texts("りおくれたことを", { leadingKanji: "乗" })).toContain("おくれた");
    expect(texts("えてくれたね", { leadingKanji: "教" })).not.toContain("たね");
    expect(texts("かったよ」", { leadingKanji: "助" })).not.toContain("たよ");
    expect(texts("がまぶしく", { leadingKanji: "水面" })).toContain("まぶしく");
    expect(texts("ましく", { leadingKanji: "浅" })).toEqual([]);
    expect(texts("らしく", { leadingKanji: "人間" })).toEqual([]);
  });

  it("does not emit stray おい through tokenizeTextWithGlossary + segmentJpPlainTappableWords on しまっておいて", () => {
    const lookup = buildReadingWordLookup({
      language: "JP",
      glossary: [],
      allItems: SEED_STUDY_ITEMS,
    });
    const tokens = tokenizeTextWithGlossary("にしまっておいてくださったのですね", "JP", lookup, {
      startsAfterKanji: true,
    });
    const plainTappable = tokens.flatMap((tok, idx) =>
      tok.entry
        ? []
        : segmentJpPlainTappableWords(tok.text, {
            leadingKanji: idx === 0 ? "大切" : undefined,
            precededByTeDe: idx > 0 && /[てで]$/.test(tokens[idx - 1].text),
          }).map((s) => s.text)
    );
    expect(plainTappable).not.toContain("おい");
  });
});
