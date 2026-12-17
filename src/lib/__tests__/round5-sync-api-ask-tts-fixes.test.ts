import { afterEach, describe, expect, it, vi } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";
import { extractArticleFromHtml } from "@/lib/article-extract";
import { parseBackupPayload } from "@/lib/backup";
import { speakText, stopSpeaking } from "@/lib/audio/tts";
import {
  clearOfflineMutations,
  enqueueOfflineMutation,
  listOfflineMutations,
  removeOfflineMutation,
} from "@/lib/storage/offline-queue";
import { fetchCloudBackupPayload, loadOrBootstrapCloudState } from "@/lib/supabase/sync";
import type { NookStoreState, StudyItem, UserSettings } from "@/types/nook";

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

function makeQueryMock(tableData: Record<string, { data: unknown; error: unknown }>) {
  return {
    from: (table: string) => {
      const result = tableData[table] ?? { data: [], error: null };
      const chain = {
        select: () => chain,
        eq: () => chain,
        in: () => chain,
        is: () => chain,
        order: () => chain,
        range: () => Promise.resolve(result),
        maybeSingle: () => Promise.resolve(result),
        upsert: () => Promise.resolve({ error: null }),
        insert: () => Promise.resolve({ error: null }),
        delete: () => chain,
        then: (resolve: (v: unknown) => unknown, reject?: (e: unknown) => unknown) =>
          Promise.resolve(result).then(resolve, reject),
      };
      return chain;
    },
  } as unknown as SupabaseClient;
}

afterEach(async () => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  await clearOfflineMutations();
});

describe("Round 5 Batch A — Article extractor linear tag scanning", () => {
  it("stays linear on repeated unclosed non-content tags and unmatched quotes", () => {
    const unclosedHtml = `${"<script ".repeat(15_000)}<p>Fallback article body with enough words to extract cleanly.</p>`;
    const start1 = Date.now();
    extractArticleFromHtml(unclosedHtml, "https://example.com/unclosed");
    expect(Date.now() - start1).toBeLessThan(500);

    const unmatchedQuoteHtml = `${"<nav ".repeat(8_000)}"></body><article><p>Unmatched quote should not trigger quadratic rescanning in article extraction.</p></article>`;
    const start2 = Date.now();
    const extracted = extractArticleFromHtml(unmatchedQuoteHtml, "https://example.com/quote");
    expect(Date.now() - start2).toBeLessThan(500);
    expect(extracted.body).toContain("Unmatched quote should not trigger quadratic rescanning");
  });
});

describe("Round 5 Batch A — Offline queue dual-resident delete resilience", () => {
  it("preserves fresher in-memory copy when IDB delete fails for a dual-resident mutation", async () => {
    const store = new Map<string, unknown>();
    let failOpen = false;
    let failDelete = false;

    const fakeIndexedDb = {
      open: () => {
        const req: {
          result?: unknown;
          error?: Error;
          onupgradeneeded?: () => void;
          onsuccess?: () => void;
          onerror?: () => void;
        } = {};
        queueMicrotask(() => {
          if (failOpen) {
            req.error = new Error("IDB open failed");
            req.onerror?.();
            return;
          }
          const db = {
            objectStoreNames: { contains: () => true },
            createObjectStore: () => ({}),
            close: () => {},
            transaction: () => {
              const tx: {
                error?: Error;
                oncomplete?: () => void;
                onerror?: () => void;
                onabort?: () => void;
                objectStore: () => {
                  put: (row: { id: string }) => void;
                  delete: (id: string) => void;
                  clear: () => void;
                  getAll: () => { result?: unknown[]; onsuccess?: () => void; onerror?: () => void };
                };
              } = {
                objectStore: () => ({
                  put: (row: { id: string }) => {
                    store.set(row.id, row);
                    queueMicrotask(() => tx.oncomplete?.());
                  },
                  delete: (id: string) => {
                    if (failDelete) {
                      tx.error = new Error("IDB delete failed");
                      queueMicrotask(() => tx.onerror?.());
                      return;
                    }
                    store.delete(id);
                    queueMicrotask(() => tx.oncomplete?.());
                  },
                  clear: () => {
                    store.clear();
                    queueMicrotask(() => tx.oncomplete?.());
                  },
                  getAll: () => {
                    const getAllReq: { result?: unknown[]; onsuccess?: () => void; onerror?: () => void } = {};
                    queueMicrotask(() => {
                      getAllReq.result = Array.from(store.values());
                      getAllReq.onsuccess?.();
                    });
                    return getAllReq;
                  },
                }),
              };
              return tx;
            },
          };
          req.result = db;
          req.onsuccess?.();
        });
        return req;
      },
    };

    vi.stubGlobal("window", { indexedDB: fakeIndexedDb });
    vi.stubGlobal("indexedDB", fakeIndexedDb);

    // 1. Write initial mutation into IndexedDB (populates idbKnownIds)
    await enqueueOfflineMutation({
      id: "mut-dual-1",
      createdAt: "2026-12-15T10:00:00.000Z",
      kind: "delete_review",
      itemId: "item-1",
      attempts: 0,
    });

    // 2. While IDB is temporarily unavailable, enqueue an updated attempts: 1 copy in memoryQueue
    failOpen = true;
    await enqueueOfflineMutation({
      id: "mut-dual-1",
      createdAt: "2026-12-15T10:00:00.000Z",
      kind: "delete_review",
      itemId: "item-1",
      attempts: 1,
    });

    // 3. Removing while IDB open fails must throw AND preserve the fresher attempts: 1 copy in memoryQueue
    await expect(removeOfflineMutation("mut-dual-1")).rejects.toThrow("IDB open failed");
    const whileDown = await listOfflineMutations();
    expect(whileDown).toHaveLength(1);
    expect(whileDown[0]?.attempts).toBe(1);

    // 4. When IDB opens again but delete fails, it must also throw AND preserve attempts: 1
    failOpen = false;
    failDelete = true;
    await expect(removeOfflineMutation("mut-dual-1")).rejects.toThrow("IDB delete failed");
    const afterDeleteFail = await listOfflineMutations();
    expect(afterDeleteFail).toHaveLength(1);
    expect(afterDeleteFail[0]?.attempts).toBe(1);

    // 5. Once IDB delete succeeds, both IDB and memoryQueue are cleared
    failDelete = false;
    await removeOfflineMutation("mut-dual-1");
    expect(await listOfflineMutations()).toEqual([]);
  });
});

describe("Round 5 Batch A — Backup askLogs Postgres timestamp normalization", () => {
  it("preserves Postgres hour-only offset and space-separated timestamps on askLogs", () => {
    const base = makeBaseState();
    const raw = JSON.stringify({
      version: 1,
      app: "nook",
      exportedAt: "2026-12-15 12:00:00+00",
      state: {
        ...base,
        settings: {
          ...base.settings,
          askLogs: [
            {
              id: "ask-pg-1",
              threadKey: "global",
              title: "Grammar note",
              language: "FR",
              contextLabel: "Study",
              starred: false,
              createdAt: "2026-12-10 08:00:00+00",
              updatedAt: "2026-12-11T09:30:00-0300",
              messages: [{ id: "m1", role: "user", text: "Bonjour?" }],
            },
            {
              id: "ask-pg-2",
              threadKey: "global",
              title: "Fallback note",
              language: "JP",
              contextLabel: "Study",
              starred: true,
              createdAt: "not-a-timestamp",
              updatedAt: "2026-12-12T10:00:00+00",
              messages: [{ id: "m2", role: "user", text: "こんにちは" }],
            },
          ],
        },
      },
    });

    const parsed = parseBackupPayload(raw, base, "en");
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    const byId = new Map((parsed.state.settings.askLogs ?? []).map((l) => [l.id, l]));
    expect(byId.get("ask-pg-1")?.createdAt).toBe("2026-12-10T08:00:00.000Z");
    expect(byId.get("ask-pg-1")?.updatedAt).toBe("2026-12-11T12:30:00.000Z");
    expect(byId.get("ask-pg-2")?.createdAt).toBe("2026-12-15T12:00:00.000Z");
    expect(byId.get("ask-pg-2")?.updatedAt).toBe("2026-12-12T10:00:00.000Z");
  });
});

describe("Round 5 Batch A — Cloud sync bootstrap and backup payload completeness", () => {
  it("treats reading progress alone as existing cloud data so partial bootstrap does not overwrite it", async () => {
    const client = makeQueryMock({
      user_settings: { data: null, error: null },
      garden_active: { data: null, error: null },
      user_reading_progress: {
        data: {
          completed_ids: ["story-1"],
          chapter_progress: {},
          completed_chapters: {},
        },
        error: null,
      },
      user_custom_readings: { data: [], error: null },
    });

    const res = await loadOrBootstrapCloudState(client, "user-1", makeBaseState(), {
      readingProgress: { completedIds: [], chapterProgress: {}, completedChapters: {} },
      customReadings: [],
      customVideos: [],
    });

    expect(res.bootstrappedNewAccount).toBe(false);
    expect(res.readingProgress?.completedIds).toEqual(["story-1"]);
  });

  it("preserves local read-vocab items when fresh cloud bootstrap returns doc cursor items", async () => {
    const localVocab: StudyItem = {
      id: "read-vocab-1",
      unitId: "reader-vocab",
      language: "JP",
      exerciseType: "vocab",
      isQuickEligible: true,
      payload: {
        word: "猫",
        reading: "ねこ",
        meaning: "cat",
        contextSentence: "猫が好きです。",
        exampleSentence: "猫が寝ています。",
        exampleEnglish: "The cat is sleeping.",
      },
    };
    const docItem: StudyItem = {
      id: "doc-item-1",
      unitId: "jp-u1",
      language: "JP",
      exerciseType: "vocab",
      isQuickEligible: true,
      payload: {
        word: "木漏れ日",
        reading: "こもれび",
        meaning: "sunlight filtering through trees",
        contextSentence: "森の中で木漏れ日を見た。",
        exampleSentence: "木漏れ日がきれいです。",
        exampleEnglish: "The sunlight through the trees is pretty.",
      },
    };
    const client = makeQueryMock({
      user_settings: { data: null, error: null },
      garden_active: { data: null, error: null },
      user_reading_progress: { data: null, error: null },
      user_custom_readings: { data: [], error: null },
      doc_sync_cursors: {
        data: [
          {
            doc_id: "doc-1",
            last_synced_at: "2026-12-15T10:00:00.000Z",
            synced_block_hashes: { items: [docItem] },
          },
        ],
        error: null,
      },
    });

    const localState = { ...makeBaseState(), extraItems: [localVocab] };
    const res = await loadOrBootstrapCloudState(client, "user-fresh", localState);

    expect(res.bootstrappedNewAccount).toBe(true);
    expect(res.statePatch.extraItems?.map((i) => i.id)).toEqual(["read-vocab-1", "doc-item-1"]);
  });

  it("emits empty readingProgress when table exists with no row and detects non-core cloud data in fetchCloudBackupPayload", async () => {
    const client = makeQueryMock({
      user_settings: { data: null, error: null },
      garden_active: { data: null, error: null },
      user_reading_progress: { data: null, error: null },
      user_custom_readings: { data: [], error: null },
      user_ask_logs: {
        data: [
          {
            id: "ask-only-1",
            thread_key: "global",
            title: "Only cloud row",
            language: "JP",
            context_label: "Study",
            starred: false,
            created_at: "2026-12-15T10:00:00.000Z",
            updated_at: "2026-12-15T10:00:00.000Z",
            messages: [{ id: "m1", role: "user", text: "Hi" }],
          },
        ],
        error: null,
      },
    });

    const backup = await fetchCloudBackupPayload(client, "user-ask-only");
    expect(backup).not.toBeNull();
    expect(backup?.readingProgress).toEqual({
      completedIds: [],
      chapterProgress: {},
      completedChapters: {},
    });
    expect(backup?.state.settings.askLogs?.map((l) => l.id)).toEqual(["ask-only-1"]);
  });
});

describe("Round 5 Batch A — Deferred TTS cancellation", () => {
  it("does not invoke stale onEnd when stopSpeaking cancels a pending deferred speak", () => {
    vi.useFakeTimers();
    const utterances: Array<{ text: string }> = [];
    class FakeUtterance {
      text: string;
      lang = "";
      rate = 1;
      voice: unknown = null;
      onstart: (() => void) | null = null;
      onend: (() => void) | null = null;
      onerror: ((ev: { error?: string }) => void) | null = null;
      constructor(text: string) {
        this.text = text;
        utterances.push(this);
      }
    }
    const synth = {
      speaking: true,
      pending: false,
      paused: false,
      getVoices: () => [{ name: "Google 日本語", lang: "ja-JP", localService: false, default: true }],
      speak: vi.fn(),
      cancel: vi.fn(() => {
        synth.speaking = false;
      }),
      resume: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    };
    vi.stubGlobal("window", {
      speechSynthesis: synth,
      setTimeout: globalThis.setTimeout.bind(globalThis),
      clearTimeout: globalThis.clearTimeout.bind(globalThis),
    });
    vi.stubGlobal("SpeechSynthesisUtterance", FakeUtterance);

    const ends: string[] = [];
    // First speak schedules via the 40ms post-cancel timer because synth.speaking was true
    speakText("chunk-1", "JP", {
      onEnd: () => ends.push("chunk-1"),
    });

    // Cancelling before the 40ms timer fires must NOT invoke onEnd and must prevent dispatch
    stopSpeaking();
    vi.advanceTimersByTime(100);
    expect(ends).toEqual([]);
    expect(synth.speak).not.toHaveBeenCalled();

    // Superseding a pending speak must also suppress the old onEnd and only speak the second
    synth.speaking = true;
    speakText("chunk-2", "JP", {
      onEnd: () => ends.push("chunk-2"),
    });
    speakText("chunk-3", "JP", {
      onEnd: () => ends.push("chunk-3"),
    });
    vi.advanceTimersByTime(100);
    expect(ends).toEqual([]);
    expect(utterances.map((u) => u.text)).toEqual(["chunk-3"]);
  });
});
