import { afterEach, describe, expect, it, vi } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";
import { extractArticleFromHtml, isSafePublicHttpUrl } from "@/lib/article-extract";
import { sanitizeAskLogs } from "@/lib/ask-logs";
import { parseBackupPayload } from "@/lib/backup";
import {
  clearDailyBackupSnapshots,
  listDailyBackupSnapshots,
  saveDailyBackupSnapshot,
} from "@/lib/storage/daily-backups";
import {
  clearOfflineMutations,
  enqueueOfflineMutation,
  listOfflineMutations,
  removeOfflineMutation,
} from "@/lib/storage/offline-queue";
import { loadOrBootstrapCloudState } from "@/lib/supabase/sync";
import type { NookStoreState, UserSettings } from "@/types/nook";

function makeBaseSettings(): UserSettings {
  return {
    theme: "dark",
    uiLocale: "en",
    showAllLang: true,
    autoGuidedKanji: false,
    autoPlayAudio: false,
    tripModeStartedAt: null,
    essayCredits: 2,
    essayNextCreditAt: "2026-12-22T00:00:00.000Z",
    lastDocsSyncedAt: null,
  };
}

function makeBaseState(): NookStoreState {
  return {
    unitStates: {},
    reviewStates: {},
    dailyEffort: {
      studyDate: "2026-12-15",
      effortPoints: 8,
      dailyStageAwarded: false,
    },
    gardenActive: {
      speciesId: "camellia",
      language: "JP",
      stage: 1,
      effortInStage: 4,
      plantedAt: "2026-12-10T12:00:00.000Z",
    },
    gardenBlooms: [],
    compositions: [],
    extraItems: [],
    settings: makeBaseSettings(),
  };
}

afterEach(async () => {
  vi.unstubAllGlobals();
  await clearOfflineMutations();
  await clearDailyBackupSnapshots();
});

describe("Round 4 Batch A — Partial bootstrap timestamp deduplication", () => {
  it("deduplicates non-UUID blooms and compositions against Postgres +00:00 timestamptz format", async () => {
    const mockClient = {
      from: (table: string) => {
        const makeResult = () => {
          if (table === "garden_blooms") {
            return {
              data: [
                {
                  id: "22222222-2222-4222-8222-222222222222",
                  species_id: "sakura",
                  language: "JP",
                  reason: "Bloomed from daily study",
                  bloomed_at: "2026-12-15T10:00:00+00:00",
                },
              ],
              error: null,
            };
          }
          if (table === "compositions") {
            return {
              data: [
                {
                  id: "33333333-3333-4333-8333-333333333333",
                  language: "FR",
                  prompt: "Describe your weekend",
                  essay_text: "J'ai lu un livre.",
                  grading: { overallScore: 8, summary: "Bien", strengths: [], corrections: [] },
                  created_at: "2026-12-15T11:30:00+00:00",
                },
              ],
              error: null,
            };
          }
          if (
            table === "user_settings" ||
            table === "garden_active" ||
            table === "user_reading_progress"
          ) {
            return { data: null, error: null };
          }
          return { data: [], error: null };
        };
        const chain: Record<string, unknown> = {
          eq: () => chain,
          in: () => chain,
          order: () => chain,
          range: async () => makeResult(),
          maybeSingle: async () => makeResult(),
          then: (resolve: (v: unknown) => unknown, reject?: (e: unknown) => unknown) =>
            Promise.resolve(makeResult()).then(resolve, reject),
        };
        return {
          select: () => chain,
          upsert: async () => ({ error: null }),
          update: () => ({
            eq: () => ({
              select: async () => ({ data: [], error: null }),
            }),
          }),
        };
      },
    } as unknown as SupabaseClient;

    const localState = makeBaseState();
    localState.gardenBlooms = [
      {
        id: "restored-0",
        speciesId: "sakura",
        language: "JP",
        reason: "Bloomed from daily study",
        bloomedAt: "2026-12-15T10:00:00.000Z",
      },
    ];
    localState.compositions = [
      {
        id: "comp-legacy-1",
        language: "FR",
        prompt: "Describe your weekend",
        essayText: "J'ai lu un livre.",
        grading: {
          overallScore: 8,
          summary: "Bien",
          strengths: [],
          corrections: [],
        } as unknown as NookStoreState["compositions"][number]["grading"],
        createdAt: "2026-12-15T11:30:00.000Z",
      },
    ];

    const res = await loadOrBootstrapCloudState(mockClient, "u1", localState, {
      readingProgress: { completedIds: [], chapterProgress: {}, completedChapters: {} },
      customReadings: [],
      customVideos: [],
    });

    expect(res.statePatch.gardenBlooms).toHaveLength(1);
    expect(res.statePatch.gardenBlooms?.[0]?.id).toBe("22222222-2222-4222-8222-222222222222");
    expect(res.statePatch.compositions).toHaveLength(1);
    expect(res.statePatch.compositions?.[0]?.id).toBe("33333333-3333-4333-8333-333333333333");
  });
});

describe("Round 4 Batch A — Offline queue IDB open/delete error propagation", () => {
  it("propagates openDb failures when removing a row known to exist in IndexedDB (including dual-resident rows)", async () => {
    const store = new Map<string, unknown>();
    let failOpen = false;
    let failWrite = false;

    const makeFakeDb = () => ({
      objectStoreNames: { contains: () => true },
      createObjectStore: () => ({}),
      close: () => {},
      transaction: (_name: string, mode: string) => {
        const tx: Record<string, unknown> = {
          oncomplete: null,
          onerror: null,
          onabort: null,
          error: null,
          objectStore: () => ({
            put: (val: { id: string }) => {
              queueMicrotask(() => {
                if (failWrite) {
                  tx.error = new Error("quota exceeded");
                  if (typeof tx.onerror === "function") tx.onerror();
                  return;
                }
                store.set(val.id, val);
                if (typeof tx.oncomplete === "function") tx.oncomplete();
              });
            },
            getAll: () => {
              const req: Record<string, unknown> = { result: null, onsuccess: null, onerror: null };
              queueMicrotask(() => {
                req.result = Array.from(store.values());
                if (typeof req.onsuccess === "function") req.onsuccess();
                if (mode === "readonly" && typeof tx.oncomplete === "function") tx.oncomplete();
              });
              return req;
            },
            delete: (id: string) => {
              queueMicrotask(() => {
                store.delete(id);
                if (typeof tx.oncomplete === "function") tx.oncomplete();
              });
            },
            clear: () => {
              queueMicrotask(() => {
                store.clear();
                if (typeof tx.oncomplete === "function") tx.oncomplete();
              });
            },
          }),
        };
        return tx;
      },
    });

    vi.stubGlobal("window", {
      indexedDB: {
        open: () => {
          const req: Record<string, unknown> = {
            result: null,
            error: null,
            onsuccess: null,
            onerror: null,
            onblocked: null,
            onupgradeneeded: null,
          };
          queueMicrotask(() => {
            if (failOpen) {
              if (typeof req.onblocked === "function") req.onblocked();
              return;
            }
            req.result = makeFakeDb();
            if (typeof req.onsuccess === "function") req.onsuccess();
          });
          return req;
        },
      },
    });

    // 1) Row written to IDB, then openDb blocks during remove -> must reject
    await enqueueOfflineMutation({
      id: "m-idb",
      createdAt: "2026-12-15T10:00:00.000Z",
      kind: "delete_review",
      itemId: "item-1",
    });
    failOpen = true;
    await expect(removeOfflineMutation("m-idb")).rejects.toThrow("IndexedDB open blocked");

    // 2) Dual-resident row: persisted in IDB, retry write falls back to memoryQueue,
    //    then openDb blocks during remove -> must still reject instead of swallowing
    failOpen = false;
    failWrite = true;
    await enqueueOfflineMutation({
      id: "m-idb",
      createdAt: "2026-12-15T10:00:00.000Z",
      kind: "delete_review",
      itemId: "item-1",
      attempts: 1,
    });
    failOpen = true;
    await expect(removeOfflineMutation("m-idb")).rejects.toThrow("IndexedDB open blocked");

    // 3) Pure memory-only row created while IDB was blocked -> remove succeeds cleanly
    await enqueueOfflineMutation({
      id: "m-mem-only",
      createdAt: "2026-12-15T10:01:00.000Z",
      kind: "delete_review",
      itemId: "item-2",
    });
    await expect(removeOfflineMutation("m-mem-only")).resolves.toBeUndefined();
    failOpen = false;
    failWrite = false;
    const remaining = await listOfflineMutations();
    expect(remaining.map((m) => m.id)).toEqual(["m-idb"]);
  });
});

describe("Round 4 Batch A — Backup askLogs Postgres timestamp bounds & same-day backup preservation", () => {
  it("clamps Postgres-invalid askLogs timestamps in parseBackupPayload and sanitizeAskLogs", () => {
    const fallback = makeBaseState();
    const exportedAt = "2026-12-15T12:00:00.000Z";
    const raw = JSON.stringify({
      version: 1,
      app: "nook",
      exportedAt,
      state: {
        ...fallback,
        settings: {
          ...fallback.settings,
          askLogs: [
            {
              id: "log-1",
              threadKey: "global",
              title: "Question",
              language: "FR",
              contextLabel: "Study",
              starred: false,
              createdAt: "0000-01-01T00:00:00Z",
              updatedAt: "+010000-01-01T00:00:00Z",
              messages: [{ id: "m1", role: "user", text: "Bonjour?" }],
            },
            {
              id: "log-2",
              threadKey: "global",
              title: "Question 2",
              language: "JP",
              contextLabel: "Study",
              starred: false,
              createdAt: "-005000-01-01T00:00:00Z",
              updatedAt: "foo 1",
              messages: [{ id: "m2", role: "user", text: "こんにちは?" }],
            },
          ],
        },
      },
    });

    const parsed = parseBackupPayload(raw, fallback, "en");
    expect(parsed.ok).toBe(true);
    if (parsed.ok) {
      for (const log of parsed.state.settings.askLogs ?? []) {
        expect(log.createdAt).toBe(exportedAt);
        expect(log.updatedAt).toBe(exportedAt);
      }
    }

    const direct = sanitizeAskLogs([
      {
        id: "log-3",
        threadKey: "global",
        title: "Out of range",
        language: "FR",
        contextLabel: "",
        starred: false,
        createdAt: "0000-01-01T00:00:00Z",
        updatedAt: "-005000-01-01T00:00:00Z",
        messages: [{ id: "m3", role: "user", text: "hi" }],
      },
    ]);
    expect(direct?.[0]?.createdAt.startsWith("0000-")).toBe(false);
    expect(direct?.[0]?.updatedAt.startsWith("-")).toBe(false);
  });

  it("preserves same-day docSyncCursors and koreaderCards when an earlier snapshot had them and a later save passes undefined", async () => {
    const state = makeBaseState();
    const now = new Date("2026-12-15T12:00:00.000Z");

    await saveDailyBackupSnapshot(
      state,
      {
        docSyncCursors: [
          {
            doc_id: "doc-1",
            doc_kind: "fr_teacher",
            synced_block_hashes: ["abc"],
            last_synced_at: "2026-12-15T10:00:00.000Z",
          },
        ],
        koreaderCards: [
          {
            id: "ko-1",
            external_id: "ko:fr:test",
            word: "test",
            language: "fr",
            definition: "test",
            definitions: [],
            phonetic: null,
            context: null,
            book: null,
            looked_up_at: "2026-12-15T10:00:00.000Z",
            source: "koreader",
          },
        ],
        askLogsComplete: true,
      },
      now,
      "user-1"
    );

    const updated = await saveDailyBackupSnapshot(
      state,
      {
        docSyncCursors: undefined,
        koreaderCards: undefined,
        askLogsComplete: false,
      },
      new Date("2026-12-15T14:00:00.000Z"),
      "user-1"
    );

    expect(updated.payload.docSyncCursors).toHaveLength(1);
    expect(updated.payload.koreaderCards).toHaveLength(1);

    // Explicit empty arrays override earlier values when actually loaded
    const emptied = await saveDailyBackupSnapshot(
      state,
      {
        docSyncCursors: [],
        koreaderCards: [],
        askLogsComplete: true,
      },
      new Date("2026-12-15T15:00:00.000Z"),
      "user-1"
    );
    expect(emptied.payload.docSyncCursors).toEqual([]);
    expect(emptied.payload.koreaderCards).toEqual([]);

    const snaps = await listDailyBackupSnapshots("user-1");
    expect(snaps).toHaveLength(1);
  });
});

describe("Round 4 Batch A — Article extractor numeric-label hosts and self-closing non-content tags", () => {
  it("accepts valid public hostnames with numeric labels while blocking private IP literals", () => {
    expect(isSafePublicHttpUrl("https://10.example.com/article")?.hostname).toBe("10.example.com");
    expect(isSafePublicHttpUrl("https://0.example.com/article")?.hostname).toBe("0.example.com");
    expect(isSafePublicHttpUrl("https://127.example.com/article")?.hostname).toBe("127.example.com");
    expect(isSafePublicHttpUrl("https://192.168.example.com/article")?.hostname).toBe(
      "192.168.example.com"
    );
    expect(isSafePublicHttpUrl("https://172.16.example.com/article")?.hostname).toBe(
      "172.16.example.com"
    );
    expect(isSafePublicHttpUrl("https://100.64.example.com/article")?.hostname).toBe(
      "100.64.example.com"
    );

    expect(isSafePublicHttpUrl("http://10.0.0.1/secret")).toBeNull();
    expect(isSafePublicHttpUrl("http://127.0.0.1/secret")).toBeNull();
    expect(isSafePublicHttpUrl("http://192.168.1.1/secret")).toBeNull();
    expect(isSafePublicHttpUrl("http://localhost/secret")).toBeNull();
  });

  it("preserves article paragraphs after self-closing <svg ... /> when a later </svg> exists", () => {
    const html = [
      "<html><head><title>Self-Closing SVG Test</title></head><body>",
      "<article>",
      '<p><svg class="icon" aria-hidden="true" />Taking a twenty-minute walk outside gives the brain quiet space to connect new ideas and retain what you studied.</p>',
      "<p>Researchers found that people who stepped away from screens recalled more details the next morning than those who kept scrolling.</p>",
      "</article>",
      '<footer><svg viewBox="0 0 24 24"><path d="M0 0"/></svg></footer>',
      "</body></html>",
    ].join("");

    const extracted = extractArticleFromHtml(html, "https://example.com/walk");
    expect(extracted.paragraphs).toHaveLength(2);
    expect(extracted.body).toContain("Taking a twenty-minute walk outside");
    expect(extracted.body).toContain("Researchers found that people");
  });
});
