import { afterEach, describe, expect, it, vi } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";
import { POST as lookupWordPost } from "@/app/api/read/lookup-word/route";
import { EN_MESSAGES } from "@/i18n/en";
import { PT_MESSAGES } from "@/i18n/pt";
import { lookupCurriculumSyllabus } from "@/lib/ai/curriculum-syllabus";
import { gradeWeeklyComposition } from "@/lib/ai/openrouter";
import { runDocsSyncForUser } from "@/lib/doc-sync-runner";
import { migrateGardenScaleToV2 } from "@/lib/garden";
import { segmentJpPlainTappableWords } from "@/lib/reading-helpers";
import {
  clearOfflineMutations,
  enqueueOfflineMutation,
  listOfflineMutations,
  nextMutationSeq,
} from "@/lib/storage/offline-queue";

const defineWordMock = vi.fn();

vi.mock("@/lib/supabase/ai-auth", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@supabase/supabase-js") & typeof import("@/lib/supabase/ai-auth")>();
  return {
    ...actual,
    requireAllowedAiUser: vi.fn().mockResolvedValue({ allowed: true, userId: "u-1", email: "a@b.com", isAdmin: true }),
  };
});

vi.mock("@/lib/ai/openrouter", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/ai/openrouter")>();
  return {
    ...actual,
    isOpenRouterConfigured: () => false,
    defineWordInContext: (...args: unknown[]) => defineWordMock(...args),
  };
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

describe("Round 38 — offline-queue persistence status and subSeq ordering", () => {
  it("returns false when IndexedDB is unavailable or fails, and true when persisted to IndexedDB", async () => {
    vi.stubGlobal("window", {});
    await clearOfflineMutations();

    const noIdb = await enqueueOfflineMutation({
      id: "m-no-idb",
      createdAt: "2026-12-17T10:00:00.000Z",
      kind: "delete_review",
      itemId: "item-1",
    });
    expect(noIdb).toBe(false);

    const store = new Map<string, unknown>();
    let failWrite = true;
    const fakeIdb = {
      open: () => {
        const req: Record<string, unknown> = {
          result: null,
          error: null,
          onsuccess: null,
          onerror: null,
          onupgradeneeded: null,
          onblocked: null,
        };
        const db = {
          objectStoreNames: { contains: () => true },
          close: () => {},
          transaction: () => {
            const tx: Record<string, unknown> = {
              error: null,
              oncomplete: null,
              onerror: null,
              onabort: null,
              objectStore: () => ({
                put: (val: { id: string }) => {
                  queueMicrotask(() => {
                    if (failWrite) {
                      tx.error = new Error("QuotaExceededError");
                      (tx.onerror as (() => void) | null)?.();
                    } else {
                      store.set(val.id, val);
                      (tx.oncomplete as (() => void) | null)?.();
                    }
                  });
                },
                clear: () => {
                  store.clear();
                  queueMicrotask(() => (tx.oncomplete as (() => void) | null)?.());
                },
              }),
            };
            return tx;
          },
        };
        queueMicrotask(() => {
          req.result = db;
          (req.onsuccess as (() => void) | null)?.();
        });
        return req;
      },
    };
    vi.stubGlobal("window", { indexedDB: fakeIdb });

    const failed = await enqueueOfflineMutation({
      id: "m-fail",
      createdAt: "2026-12-17T10:00:01.000Z",
      kind: "delete_review",
      itemId: "item-2",
    });
    expect(failed).toBe(false);

    failWrite = false;
    const persisted = await enqueueOfflineMutation({
      id: "m-ok",
      createdAt: "2026-12-17T10:00:02.000Z",
      kind: "delete_review",
      itemId: "item-3",
    });
    expect(persisted).toBe(true);
    await clearOfflineMutations();
  });

  it("orders batch mutations sharing a reserved seq via subSeq strictly before later nextMutationSeq writes", async () => {
    vi.stubGlobal("window", {});
    await clearOfflineMutations();

    const baseSeq = nextMutationSeq();
    const laterSeq = nextMutationSeq();
    expect(laterSeq).toBeGreaterThan(baseSeq);

    await enqueueOfflineMutation({
      id: "later",
      createdAt: "2026-12-17T10:00:00.000Z",
      kind: "delete_review",
      itemId: "later",
      seq: laterSeq,
    });
    for (let idx = 19; idx >= 0; idx -= 1) {
      await enqueueOfflineMutation({
        id: `batch-${idx}`,
        createdAt: "2026-12-17T10:00:05.000Z",
        kind: "delete_bloom",
        bloomId: `bloom-${idx}`,
        seq: baseSeq,
        subSeq: idx,
      });
    }

    const listed = await listOfflineMutations();
    expect(listed.map((m) => m.id)).toEqual([
      ...Array.from({ length: 20 }, (_, i) => `batch-${i}`),
      "later",
    ]);
    await clearOfflineMutations();
  });
});

describe("Round 38 — doc-sync-runner docsChecked on Service Account fallback", () => {
  it("counts skipFetchDocIds once without double-counting re-fetched docs", async () => {
    const supabase = {
      from: (table: string) => ({
        select: () => {
          if (table === "doc_sync_cursors") {
            return {
              eq: () =>
                Promise.resolve({
                  data: [
                    { doc_id: "doc-1", synced_block_hashes: { hashes: ["h1"], items: [] }, last_synced_at: null },
                  ],
                  error: null,
                }),
            };
          }
          if (table === "curriculum_units") {
            return Promise.resolve({ data: [], error: null });
          }
          return {
            eq: () => Promise.resolve({ data: [], error: null }),
          };
        },
        upsert: () => Promise.resolve({ error: null }),
      }),
    } as unknown as SupabaseClient;

    const fetchMock = vi.fn(async () =>
      new Response(JSON.stringify({ body: { content: [] } }), { status: 200 })
    );
    vi.stubGlobal("fetch", fetchMock);

    const outcome = await runDocsSyncForUser({
      supabase,
      userId: "u-1",
      accessToken: "sa-token",
      docIds: { jp_teacher: "doc-1", fr_teacher: "doc-2" },
      skipFetchDocIds: ["doc-1"],
    });

    expect(outcome.ok).toBe(true);
    if (outcome.ok) {
      expect(outcome.docsChecked).toBe(2);
    }
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});

describe("Round 38 — lookup-word clamps long contextSentence", () => {
  it("does not reject a single-word lookup when contextSentence exceeds 420 chars", async () => {
    defineWordMock.mockResolvedValue({
      word: "cat",
      reading: "",
      meaning: "feline",
      level: "A1",
    });
    const longSentence = `${"a".repeat(600)} cat ${"b".repeat(100)}`;
    const req = new Request("http://localhost/api/read/lookup-word", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        word: "chat",
        language: "FR",
        contextSentence: longSentence,
      }),
    });

    const res = await lookupWordPost(req);
    expect(res.status).not.toBe(400);
    if (defineWordMock.mock.calls.length > 0) {
      const arg = defineWordMock.mock.calls[0]?.[0] as { contextSentence?: string };
      expect((arg?.contextSentence ?? "").length).toBeLessThanOrEqual(420);
    }
  });
});

describe("Round 38 — curriculum syllabus shorthand codes and offline essay fallback", () => {
  it("does not misroute non-MNN shorthand codes to MNN L#", () => {
    for (const [language, code] of [
      ["ALL", "D2-L36"],
      ["ALL", "D-L17"],
      ["ALL", "D3 L12"],
      ["ALL", "D4-U1 L12"],
      ["JP", "K-L5"],
      ["JP", "H-L1"],
      ["JP", "A-L1"],
    ] as const) {
      const out = lookupCurriculumSyllabus({ language, lessonCode: code });
      expect(out).not.toContain(`Requested lesson ${code} matched MNN`);
      expect(out).not.toMatch(/^#+\s*MNN L\d+/m);
    }
    expect(lookupCurriculumSyllabus({ language: "ALL", lessonCode: "D3-U5" })).toContain("Défi 3");
    expect(lookupCurriculumSyllabus({ language: "JP", lessonCode: "MNN L36" })).toContain("MNN L36");
  });

  it("classifies contracted JP ている and accented/all-person FR subjonctif passé in offline fallback", async () => {
    const jpContracted = await gradeWeeklyComposition({
      language: "JP",
      prompt: "test",
      essayText: "来月日本へ行こうと思ってる。前も行こうと思ってた。",
    });
    expect(jpContracted.patternsUsed).toContain("〜と思っています (MNN L31)");
    expect(jpContracted.patternsUsed).not.toContain("〜と思います (MNN L21)");

    const jpMasu = await gradeWeeklyComposition({
      language: "JP",
      prompt: "test",
      essayText: "新しい本を買おうと思ってます。",
    });
    expect(jpMasu.patternsUsed).toContain("〜と思っています (MNN L31)");
    expect(jpMasu.patternsUsed).not.toContain("〜と思います (MNN L21)");

    for (const phrase of [
      "Je suis content qu'il ait été là.",
      "Je doute qu'elle ait étudié.",
      "Il est rare qu'on ait écrit cela.",
      "Bien que vous ayez fini tôt.",
      "Je suis ravi que vous soyez venus.",
      "Il faut que j'aie fini avant midi.",
    ]) {
      const fr = await gradeWeeklyComposition({
        language: "FR",
        prompt: "test",
        essayText: phrase,
      });
      expect(fr.patternsUsed, phrase).toContain("subjonctif passé (Défi 3 U5)");
    }
  });
});

describe("Round 38 — JP tappable word segmentation and i18n shelf wording", () => {
  it("suppresses detached てくれ, ていなくて, and しまわ auxiliaries while keeping standalone しま", () => {
    const texts = (s: string, leadingKanji?: string) =>
      segmentJpPlainTappableWords(s, leadingKanji ? { leadingKanji } : undefined).map((t) => t.text);

    expect(texts("じさせてくれなかった。", "感")).toEqual([]);
    expect(texts("じさせてくれなくて。", "感")).toEqual([]);
    expect(texts("じさせてくれたんです。", "感")).toEqual([]);
    expect(texts("じさせてくれていました。", "感")).toEqual([]);
    expect(texts("じさせてくれていませんでした。", "感")).toEqual([]);
    expect(texts("じさせてくれている。", "感")).toEqual([]);
    expect(texts("てくれなかったり。")).toEqual([]);

    expect(texts("きていなくて。")).toEqual(["きていなくて"]);
    expect(texts("ていなくて。")).toEqual([]);

    expect(texts("じさせてしまわなかった。", "感")).toEqual([]);
    expect(texts("てしまわない。")).toEqual([]);
    expect(texts("てしまわなくて。")).toEqual([]);
    expect(texts("てしまわず。")).toEqual([]);
    expect(texts("茶色いしま。")).toContain("しま");
  });

  it("handles shipped-reading cross-morpheme fusion and kana splits", () => {
    const texts = (s: string, leadingKanji?: string) =>
      segmentJpPlainTappableWords(s, leadingKanji ? { leadingKanji } : undefined).map((t) => t.text);

    expect(texts("のぶら", "犍陀多")).not.toContain("のぶ");
    expect(texts("おいしかったとよく", "一番")).toContain("おいしかった");
    expect(texts("おいしかったとよく", "一番")).not.toContain("おい");
    expect(texts("おいしかった。")).toEqual(["おいしかった"]);
    expect(texts("うしろにさがると、", "一歩")).toContain("うしろ");
    expect(texts("うしろにさがると、", "一歩")).not.toContain("うし");
    expect(texts("はなつかしそうに", "祖母")).toContain("なつかしそう");
    expect(texts("はなつかしそうに", "祖母")).not.toContain("なつ");
    expect(texts("なつかしかった。")).toEqual(["なつかしかった"]);
    expect(texts("なつかしく。")).toEqual(["なつかしく"]);
  });

  it("matches emptyUnreadShelf copy to the Completed / Concluídos tab label", () => {
    expect(EN_MESSAGES.desk.emptyUnreadShelf).toContain(EN_MESSAGES.desk.archive);
    expect(EN_MESSAGES.desk.emptyUnreadShelf).not.toContain("Done");
    expect(PT_MESSAGES.desk.emptyUnreadShelf).toContain(PT_MESSAGES.desk.archive);
    expect(PT_MESSAGES.desk.emptyUnreadShelf).not.toContain("Feitos");
  });
});

describe("Round 38 — v3->v4 garden migration conserves points when all blooms stay Full Bloom", () => {
  it("deducts top-up points from the active plant instead of skipping the writeback", () => {
    const exact = migrateGardenScaleToV2({
      gardenScaleVersion: 3,
      gardenActive: {
        speciesId: "camellia",
        language: "JP",
        stage: 3,
        effortInStage: 30,
      },
      dailyEffort: { studyDate: "2026-12-16", effortPoints: 0, dailyStageAwarded: false },
      gardenBlooms: [
        {
          id: "jp-b1",
          speciesId: "sakura",
          language: "JP",
          reason: "Daily study",
          bloomedAt: "2026-12-10T10:00:00.000Z",
        },
      ],
    });
    expect(exact.removedBloomIds).toEqual([]);
    expect(exact.gardenBlooms).toHaveLength(1);
    expect(exact.gardenActive.stage).toBe(0);
    expect(exact.gardenActive.effortInStage).toBe(0);

    const overflow = migrateGardenScaleToV2({
      gardenScaleVersion: 3,
      gardenActive: {
        speciesId: "camellia",
        language: "JP",
        stage: 6,
        effortInStage: 0,
      },
      dailyEffort: { studyDate: "2026-12-16", effortPoints: 0, dailyStageAwarded: false },
      gardenBlooms: [
        {
          id: "jp-b1",
          speciesId: "sakura",
          language: "JP",
          reason: "Daily study",
          bloomedAt: "2026-12-10T10:00:00.000Z",
        },
      ],
    });
    expect(overflow.removedBloomIds).toEqual([]);
    expect(overflow.gardenBlooms).toHaveLength(1);
    expect(overflow.gardenActive.stage).toBe(2);
    expect(overflow.gardenActive.effortInStage).toBe(220);

    const companion = migrateGardenScaleToV2({
      gardenScaleVersion: 3,
      gardenActive: {
        speciesId: "camellia",
        language: "JP",
        stage: 4,
        effortInStage: 0,
        secondarySpeciesId: "poppy",
      },
      dailyEffort: { studyDate: "2026-12-16", effortPoints: 0, dailyStageAwarded: false },
      gardenBlooms: [
        {
          id: "fr-b1",
          speciesId: "lavender",
          language: "FR",
          reason: "Daily study",
          bloomedAt: "2026-12-10T10:00:00.000Z",
        },
      ],
    });
    expect(companion.removedBloomIds).toEqual([]);
    expect(companion.gardenBlooms).toHaveLength(1);
    expect(companion.gardenActive.secondaryStage).toBe(0);
    expect(companion.gardenActive.secondaryEffortInStage).toBe(220);
  });
});
