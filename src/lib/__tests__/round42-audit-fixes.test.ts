import { afterEach, describe, expect, it, vi } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";
import { SEED_STUDY_ITEMS } from "@/data/curriculum-seed";
import { gradeWeeklyComposition } from "@/lib/ai/openrouter";
import { parseBackupPayload } from "@/lib/backup";
import { findClueMatchInParagraphs } from "@/lib/comprehension-evidence";
import { runDocsSyncForUser } from "@/lib/doc-sync-runner";
import { getBkbKanjiUnitCodeMap, getStudiedBkbKanjiSet } from "@/lib/furigana";
import {
  buildReadingWordLookup,
  segmentJpPlainTappableWords,
  tokenizeTextWithGlossary,
} from "@/lib/reading-helpers";
import type { NookStoreState, StudyItem } from "@/types/nook";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("Round 42 — furigana excludes kana drawing cards from studied kanji sets", () => {
  it("returns empty set when only kana units are unlocked and omits KANA codes from unit map", () => {
    const studied = getStudiedBkbKanjiSet({
      "kana-h1": "maintenance",
      "kana-k5": "sprint",
    });
    expect(studied.size).toBe(0);

    const codeMap = getBkbKanjiUnitCodeMap();
    expect(codeMap.has("あ")).toBe(false);
    expect(codeMap.has("ン")).toBe(false);
    for (const code of codeMap.values()) {
      expect(code).not.toMatch(/^KANA-/);
    }
  });
});

describe("Round 42 — doc-sync-runner preserves unconfigured/archived cursors on reset", () => {
  it("retains archived cursor items in allSavedDocItems when reset is true", async () => {
    const archivedItem: StudyItem = {
      id: "doc-archived-1",
      unitId: "mnn-1",
      language: "JP",
      exerciseType: "vocab",
      isQuickEligible: true,
      payload: {
        word: "星雲",
        reading: "せいうん",
        meaning: "nebula",
        contextSentence: "",
        exampleSentence: "",
        exampleEnglish: "",
      },
    };
    const supabase = {
      from: (table: string) => ({
        select: () => {
          if (table === "doc_sync_cursors") {
            return {
              eq: () =>
                Promise.resolve({
                  data: [
                    {
                      doc_id: "archived-doc",
                      synced_block_hashes: { hashes: ["h-old"], items: [archivedItem] },
                      last_synced_at: null,
                    },
                    {
                      doc_id: "active-doc",
                      synced_block_hashes: { hashes: ["h-1"], items: [] },
                      last_synced_at: null,
                    },
                  ],
                  error: null,
                }),
            };
          }
          if (table === "curriculum_units") return Promise.resolve({ data: [], error: null });
          return { eq: () => Promise.resolve({ data: [], error: null }) };
        },
        upsert: () => Promise.resolve({ error: null }),
      }),
    } as unknown as SupabaseClient;

    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response(JSON.stringify({ body: { content: [] } }), { status: 200 }))
    );

    const outcome = await runDocsSyncForUser({
      supabase,
      userId: "u-1",
      accessToken: "tok",
      docIds: { jp_teacher: "active-doc" },
      reset: true,
    });
    expect(outcome.ok).toBe(true);
    if (outcome.ok) {
      expect(outcome.allSavedDocItems.map((i) => i.id)).toContain("doc-archived-1");
    }
  });
});

describe("Round 42 — backup.ts rejects UNSAFE_OBJECT_KEYS on koreaderCards", () => {
  it("drops __proto__ external_id and replaces unsafe row id with external_id", () => {
    const payload = {
      schemaVersion: 1,
      exportedAt: "2026-12-17T20:00:00.000Z",
      state: {
        reviewStates: {},
        unitStates: {},
        dailyEffort: { studyDate: "2026-12-17", effortPoints: 0, dailyStageAwarded: false },
        gardenActive: { speciesId: "camellia", language: "JP", stage: 1, effortInStage: 0 },
        gardenBlooms: [],
        compositions: [],
      },
      koreaderCards: [
        { id: "k-bad", external_id: "__proto__", word: "猫", language: "ja", definition: "cat" },
        { id: "constructor", external_id: "safe-ext", word: "犬", language: "ja", definition: "dog" },
      ],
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
    expect(parsed.koreaderCards).toHaveLength(1);
    expect(parsed.koreaderCards?.[0]?.external_id).toBe("safe-ext");
    expect(parsed.koreaderCards?.[0]?.id).toBe("safe-ext");
  });
});

describe("Round 42 — FR subjonctif passé fallback regex false positives", () => {
  it("rejects plus/vite/-que/-gue/bare tu and accepts reflexive/avoir tu without duplicates", async () => {
    const prevKey = process.env.OPENROUTER_API_KEY;
    delete process.env.OPENROUTER_API_KEY;
    try {
      for (const phrase of [
        "Bien que ce soit plus facile.",
        "Je regrette qu’il n’ait plus de temps.",
        "Il faut que ce soit vite prêt.",
        "Bien que ce soit pratique.",
        "Bien que la journée soit longue.",
        "Il faut que ce soit écologique.",
        "Soit tu viens, soit tu restes.",
        "Soit nous partons, soit vous restez.",
        "Que ce soit sous la pluie.",
        "Je suis content qu’il soit parmi nous.",
        "Bien que ce soit parfait.",
        "Il faut que ce soit précis.",
        "Qu’il ait tous ses livres.",
      ]) {
        const res = await gradeWeeklyComposition({ language: "FR", prompt: "test", essayText: phrase });
        expect(res.patternsUsed, phrase).not.toContain("subjonctif passé (Défi 3 U5)");
      }

      const both = await gradeWeeklyComposition({
        language: "FR",
        prompt: "test",
        essayText: "Bien qu'il ait parlé et qu'il se soit tu.",
      });
      expect(both.patternsUsed.filter((p) => p === "subjonctif passé (Défi 3 U5)")).toHaveLength(1);

      const avoirTu = await gradeWeeklyComposition({
        language: "FR",
        prompt: "test",
        essayText: "Je regrette qu'il ait tu la vérité.",
      });
      expect(avoirTu.patternsUsed).toContain("subjonctif passé (Défi 3 U5)");
    } finally {
      if (prevKey !== undefined) process.env.OPENROUTER_API_KEY = prevKey;
    }
  });
});

describe("Round 42 — French colon spacing and JP reader segmentation", () => {
  it("matches French comprehension clues across colon spacing and narrow no-break space", () => {
    const match = findClueMatchInParagraphs(
      [{ text: "un luxe précieux: c’est l’espace silencieux" }],
      "un luxe précieux\u202f: c’est l’espace silencieux",
      "FR"
    );
    expect(match).not.toBeNull();
    expect(match!.start).toBeGreaterThanOrEqual(0);
  });

  it("handles desiderative 食べたい, ておきませんでした/でおきます, and shipped story fragments", () => {
    const texts = (s: string, leadingKanji?: string) =>
      segmentJpPlainTappableWords(s, leadingKanji ? { leadingKanji } : undefined).map((t) => t.text);

    expect(texts("食べたい。")).toEqual(["食べたい"]);
    expect(texts("並べたいと")).toEqual(["並べたい"]);
    expect(texts("あたたかく", "毎日")).toEqual(["あたたかく"]);
    expect(texts("ならんで", "二匹")).toEqual(["ならんで"]);
    expect(texts("いつでもおにぎりや", "二十四時間")).toContain("いつでも");
    expect(texts("こえてきます。", "聞")).toEqual([]);
    expect(texts("っておくれ」。", "行")).toEqual([]);
    expect(texts("りたたまれた", "折")).toEqual([]);
    expect(texts("べていこう」と", "食")).toEqual([]);
    expect(texts("一夜にして")).not.toContain("にし");
    expect(texts("箇条書きにして")).not.toContain("にし");
    expect(texts("おなかがぐうっと")).not.toContain("っと");
    expect(texts("ひとりぼっちの")).not.toContain("ちの");

    const lookup = buildReadingWordLookup({
      language: "JP",
      glossary: [],
      allItems: SEED_STUDY_ITEMS,
    });
    expect(tokenizeTextWithGlossary("たべておきませんでした", "JP", lookup)).toHaveLength(1);
    expect(tokenizeTextWithGlossary("たべておきましょう", "JP", lookup)).toHaveLength(1);
    expect(tokenizeTextWithGlossary("あそんでおきます", "JP", lookup)).toHaveLength(1);
  });
});
