import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";
import { createEmptyCard } from "ts-fsrs";
import { createBackupPayload, parseBackupPayload } from "@/lib/backup";
import {
  clearDailyBackupSnapshots,
  listDailyBackupSnapshots,
  saveDailyBackupSnapshot,
} from "@/lib/storage/daily-backups";
import {
  clearOfflineMutations,
  enqueueOfflineMutation,
  listOfflineMutations,
  type OfflineMutation,
} from "@/lib/storage/offline-queue";
import {
  loadOrBootstrapCloudState,
  replayOfflineMutation,
  syncRestoredBackupToCloud,
  upsertReaderVocabBatch,
  upsertUserSettings,
} from "@/lib/supabase/sync";
import { runDocsSyncForUser } from "@/lib/doc-sync-runner";
import { koreaderCardUpsertSchema } from "@/lib/vocab-sync";
import { buildDefaultState } from "@/context/NookProvider";
import type { GradedReadingItem } from "@/data/graded-reading-types";
import type { AskLogEntry, NookStoreState, StudyItem, UserSettings } from "@/types/nook";

function makeBaseSettings(): UserSettings {
  return buildDefaultState(new Date("2026-12-15T12:00:00Z")).settings;
}

function makeBaseState(): NookStoreState {
  return buildDefaultState(new Date("2026-12-15T12:00:00Z"));
}

function makeAskLog(id: string, updatedAt: string): AskLogEntry {
  return {
    id,
    threadKey: `ctx:${id}`,
    title: id,
    contextLabel: "test",
    language: "FR",
    messages: [{ id: `m-${id}`, role: "user", text: "hi" }],
    createdAt: updatedAt,
    updatedAt,
    starred: false,
  };
}

function makeVocabItem(id: string, word = "bonjour"): StudyItem {
  return {
    id,
    unitId: "reader-vocab",
    language: "FR",
    exerciseType: "vocab",
    payload: {
      word,
      meaning: "hello",
      reading: "",
    },
  } as StudyItem;
}

describe("Round 2 Batch B sync, backup, storage, and validation fixes", () => {
  beforeEach(async () => {
    await clearOfflineMutations();
    await clearDailyBackupSnapshots();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it("orders offline mutations by finite seq ahead of skewed wall-clock createdAt", async () => {
    const first: OfflineMutation = {
      id: "m-1",
      createdAt: "2026-12-15T12:05:00.000Z",
      seq: 100,
      kind: "delete_review",
      itemId: "a",
    };
    const second: OfflineMutation = {
      id: "m-2",
      createdAt: "2026-12-15T11:55:00.000Z",
      seq: 101,
      kind: "delete_review",
      itemId: "b",
    };
    await enqueueOfflineMutation(second);
    await enqueueOfflineMutation(first);
    const ordered = await listOfflineMutations();
    expect(ordered.map((m) => m.id)).toEqual(["m-1", "m-2"]);
  });

  it("returns early without full upsert when partial user_settings columns are missing or prototype keys", async () => {
    const updateSpy = vi.fn();
    const upsertSpy = vi.fn().mockResolvedValue({ error: null });
    const mockClient = {
      from: vi.fn(() => ({
        select: vi.fn(() => ({
          eq: vi.fn(() => ({
            maybeSingle: vi.fn().mockResolvedValue({
              data: null,
              error: { code: "42703", message: 'column "study_calendar" does not exist' },
            }),
          })),
        })),
        update: updateSpy,
        upsert: upsertSpy,
      })),
    } as unknown as SupabaseClient;

    await upsertUserSettings(mockClient, "u1", makeBaseSettings(), ["toString", "constructor"]);
    await upsertUserSettings(mockClient, "u1", makeBaseSettings(), ["study_calendar"]);
    expect(updateSpy).not.toHaveBeenCalled();
    expect(upsertSpy).not.toHaveBeenCalled();
  });

  it("keeps studyCalendarDelta.revertRep idempotent on single-device and multi-device retries", async () => {
    let cloudCalendar: Record<string, unknown> = {
      "2026-12-15": {
        effortPoints: 100,
        cardsReviewed: 5,
        languages: ["FR"],
      },
    };
    const mockClient = {
      from: vi.fn(() => ({
        select: vi.fn(() => ({
          eq: vi.fn(() => ({
            maybeSingle: vi.fn().mockImplementation(async () => ({
              data: { study_calendar: structuredClone(cloudCalendar) },
              error: null,
            })),
          })),
        })),
        update: vi.fn((payload: Record<string, unknown>) => {
          cloudCalendar = structuredClone(payload.study_calendar as Record<string, unknown>);
          return {
            eq: vi.fn(() => ({
              select: vi.fn().mockResolvedValue({ data: [{ user_id: "u1" }], error: null }),
            })),
          };
        }),
        upsert: vi.fn().mockResolvedValue({ error: null }),
      })),
    } as unknown as SupabaseClient;

    const settings: UserSettings = {
      ...makeBaseSettings(),
      studyCalendar: {
        "2026-12-15": { effortPoints: 80, cardsReviewed: 4, languages: ["FR"] },
      },
    };
    const mutation: OfflineMutation = {
      id: "revert-mut-1",
      createdAt: "2026-12-15T12:00:00.000Z",
      kind: "upsert_settings",
      settings,
      columns: ["study_calendar"],
      studyCalendarDelta: {
        date: "2026-12-15",
        revertRep: { effortDelta: 20, cardsDelta: 1 },
      },
    };

    await replayOfflineMutation(mockClient, "u1", mutation);
    expect(cloudCalendar["2026-12-15"]).toMatchObject({ effortPoints: 80, cardsReviewed: 4 });

    // Simulate another device adding progress before the same revert mutation replays again.
    cloudCalendar["2026-12-15"] = { effortPoints: 90, cardsReviewed: 5, languages: ["FR"] };
    await replayOfflineMutation(mockClient, "u1", mutation);
    expect(cloudCalendar["2026-12-15"]).toMatchObject({ effortPoints: 90, cardsReviewed: 5 });

    // Even without a mutation ID, single-device retry does not drop below local post-undo count.
    const noIdSettings: UserSettings = {
      ...makeBaseSettings(),
      studyCalendar: {
        "2026-12-15": { effortPoints: 70, cardsReviewed: 4, languages: ["FR"] },
      },
    };
    cloudCalendar = {
      "2026-12-15": { effortPoints: 90, cardsReviewed: 5, languages: ["FR"] },
    };
    await upsertUserSettings(mockClient, "u1", noIdSettings, ["study_calendar"], {
      studyCalendarDelta: {
        date: "2026-12-15",
        revertRep: { effortDelta: 20, cardsDelta: 1 },
      },
    });
    await upsertUserSettings(mockClient, "u1", noIdSettings, ["study_calendar"], {
      studyCalendarDelta: {
        date: "2026-12-15",
        revertRep: { effortDelta: 20, cardsDelta: 1 },
      },
    });
    expect(cloudCalendar["2026-12-15"]).toMatchObject({ effortPoints: 70, cardsReviewed: 4 });
  });

  it("writes child rows before reading progress and user_settings on bootstrap and orders firstReadingMigration", async () => {
    const createBuilder = (table: string, mode: "empty" | "reading-migration", ops: string[]) => {
      const makeSelectChain = () => {
        const result =
          table === "user_settings"
            ? {
                data:
                  mode === "reading-migration"
                    ? { user_id: "u1", theme: "light", show_all_lang: false, auto_guided_kanji: false }
                    : null,
                error: null,
              }
            : table === "garden_active" || table === "user_reading_progress"
              ? { data: null, error: null }
              : { data: [], error: null };
        const chain: Record<string, unknown> = {
          eq: () => chain,
          in: () => chain,
          order: () => chain,
          range: async () => result,
          maybeSingle: async () => result,
          then: (resolve: (v: unknown) => unknown, reject?: (e: unknown) => unknown) =>
            Promise.resolve(result).then(resolve, reject),
        };
        return chain;
      };
      return {
        select: () => makeSelectChain(),
        upsert: async () => {
          ops.push(`upsert:${table}`);
          return { error: null };
        },
        update: () => ({
          eq: () => ({
            select: async () => {
              ops.push(`update:${table}`);
              return { data: [], error: null };
            },
          }),
        }),
      };
    };

    const bootOps: string[] = [];
    const bootClient = {
      from: (table: string) => createBuilder(table, "empty", bootOps),
    } as unknown as SupabaseClient;
    const localState = makeBaseState();
    localState.extraItems = [makeVocabItem("read-vocab-1")];
    await loadOrBootstrapCloudState(bootClient, "u1", localState, {
      readingProgress: { completedIds: ["r1"], chapterProgress: {}, completedChapters: {} },
      customReadings: [],
      customVideos: [],
    });
    expect(bootOps.indexOf("upsert:user_reading_progress")).toBeGreaterThan(
      bootOps.indexOf("upsert:garden_active")
    );
    expect(bootOps.indexOf("upsert:user_settings")).toBeGreaterThan(
      bootOps.indexOf("upsert:user_reading_progress")
    );

    const migOps: string[] = [];
    const migClient = {
      from: (table: string) => createBuilder(table, "reading-migration", migOps),
    } as unknown as SupabaseClient;
    await loadOrBootstrapCloudState(migClient, "u1", makeBaseState(), {
      readingProgress: { completedIds: ["r1"], chapterProgress: {}, completedChapters: {} },
      customReadings: [
        {
          id: "custom-r1",
          title: "Story",
          language: "FR",
          chapters: [
            {
              title: "Story",
              paragraphs: [{ text: "Bonjour le monde.", english: "Hello world." }],
              glossary: [],
            },
          ],
        } as unknown as GradedReadingItem,
      ],
      customVideos: [],
    });
    expect(migOps.indexOf("upsert:user_custom_readings")).toBeGreaterThanOrEqual(0);
    expect(migOps.indexOf("upsert:user_reading_progress")).toBeGreaterThan(
      migOps.indexOf("upsert:user_custom_readings")
    );
  });

  it("gates user_ask_logs prune on askLogsComplete and prunes doc_sync_cursors and soft-deletes koreader_cards including explicit empty arrays", async () => {
    const deletedTables: string[] = [];
    const softDeletedKoreader: string[][] = [];
    const deletedCursors: string[][] = [];
    const createClientMock = () =>
      ({
        from: (table: string) => ({
          upsert: async () => ({ error: null }),
          update: (payload: Record<string, unknown>) => ({
            eq: () => ({
              in: (_col: string, ids: string[]) => ({
                is: async () => {
                  if (table === "koreader_cards" && payload.deleted_at) {
                    softDeletedKoreader.push(ids);
                  }
                  return { error: null };
                },
              }),
              select: async () => ({ data: [{ user_id: "u1" }], error: null }),
            }),
          }),
          delete: () => ({
            eq: () => ({
              in: async (_col: string, ids: string[]) => {
                deletedTables.push(table);
                if (table === "doc_sync_cursors") deletedCursors.push(ids);
                return { error: null };
              },
            }),
          }),
          select: () => {
            const rows =
              table === "user_ask_logs"
                ? [{ id: "old-ask" }]
                : table === "koreader_cards"
                  ? [{ external_id: "ko-1" }]
                  : table === "doc_sync_cursors"
                    ? [{ doc_id: "doc-1" }]
                    : [];
            const chain: Record<string, unknown> = {
              eq: () => chain,
              is: () => chain,
              order: () => chain,
              range: async () => ({ data: rows, error: null }),
              maybeSingle: async () => ({ data: null, error: null }),
            };
            return chain;
          },
        }),
      }) as unknown as SupabaseClient;

    await syncRestoredBackupToCloud(createClientMock(), "u1", makeBaseState(), {
      readingProgress: { completedIds: [], chapterProgress: {}, completedChapters: {} },
      customReadings: [],
      customVideos: [],
      koreaderCards: [],
      docSyncCursors: [],
      askLogsComplete: false,
    });
    expect(deletedTables).not.toContain("user_ask_logs");
    expect(softDeletedKoreader).toEqual([["ko-1"]]);
    expect(deletedCursors).toEqual([["doc-1"]]);

    await syncRestoredBackupToCloud(createClientMock(), "u1", makeBaseState(), {
      readingProgress: { completedIds: [], chapterProgress: {}, completedChapters: {} },
      customReadings: [],
      customVideos: [],
      askLogsComplete: true,
    });
    expect(deletedTables).toContain("user_ask_logs");
  });

  it("deduplicates and sanitizes reader vocab batches", async () => {
    const upserted: Array<Array<Record<string, unknown>>> = [];
    const mockClient = {
      from: () => ({
        upsert: async (rows: Array<Record<string, unknown>>) => {
          upserted.push(rows);
          return { error: null };
        },
      }),
    } as unknown as SupabaseClient;

    await upsertReaderVocabBatch(mockClient, "u1", [
      makeVocabItem(" read-vocab-1 ", "first"),
      makeVocabItem("read-vocab-1", "second"),
      { ...makeVocabItem("read-vocab-bad"), exerciseType: "listen" } as unknown as StudyItem,
      makeVocabItem("custom-ignore"),
    ]);
    expect(upserted).toHaveLength(1);
    expect(upserted[0].map((r) => r.id)).toEqual(["read-vocab-1"]);
    expect(
      ((upserted[0][0].payload as { item: { payload: { word: string } } }).item.payload).word
    ).toBe("second");
  });

  it("validates extraItems, timestamps, masteredAt date, and preserves empty arrays in backup.ts", () => {
    const base = makeBaseState();
    const payload = createBackupPayload(base, new Date("2026-12-15T12:00:00Z"), {
      koreaderCards: [],
      docSyncCursors: [],
      askLogsComplete: true,
    });
    expect(payload.koreaderCards).toEqual([]);
    expect(payload.docSyncCursors).toEqual([]);
    expect(payload.askLogsComplete).toBe(true);

    const raw = JSON.stringify({
      ...payload,
      state: {
        ...base,
        reviewStates: {
          card1: {
            itemId: "card1",
            fsrsCard: createEmptyCard("2026-12-15T12:00:00Z"),
            sprintRightCount: 0,
            isBacklogTrickle: false,
            deferredUntil: null,
            lapseCount: 0,
            lastMissedAt: "2026-02-30T00:00:00Z",
            masteredAt: "2026-12-15T12:00:00Z",
          },
          card2: {
            itemId: "card2",
            fsrsCard: createEmptyCard("2026-12-15T12:00:00Z"),
            sprintRightCount: 0,
            isBacklogTrickle: false,
            deferredUntil: null,
            lapseCount: 0,
            lastMissedAt: "foo 1",
            masteredAt: "2026-12-15",
          },
        },
        extraItems: [
          { id: " __proto__ ", unitId: "mnn-1", exerciseType: "vocab", payload: {} },
          { id: "ok", unitId: "constructor", exerciseType: "vocab", payload: {} },
          { id: "read-vocab-bad", unitId: "reader-vocab", language: "FR", exerciseType: "vocab", payload: { word: 123 } },
          makeVocabItem(" read-vocab-ok ", "un"),
          makeVocabItem("read-vocab-ok", "deux"),
        ],
      },
    });

    const parsed = parseBackupPayload(raw, base);
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    expect(parsed.koreaderCards).toEqual([]);
    expect(parsed.docSyncCursors).toEqual([]);
    expect(parsed.askLogsComplete).toBe(true);
    expect(parsed.state.reviewStates.card1.lastMissedAt).toBeNull();
    expect(parsed.state.reviewStates.card1.masteredAt).toBeUndefined();
    expect(parsed.state.reviewStates.card2.lastMissedAt).toBeNull();
    expect(parsed.state.reviewStates.card2.masteredAt).toBe("2026-12-15");
    expect(parsed.state.extraItems).toHaveLength(1);
    expect(parsed.state.extraItems[0].id).toBe("read-vocab-ok");
    expect((parsed.state.extraItems[0].payload as { word: string }).word).toBe("deux");
  });

  it("rejects impossible and non-ISO looked_up_at values in koreaderCardUpsertSchema", () => {
    expect(
      koreaderCardUpsertSchema.safeParse({
        external_id: "k1",
        word: "chat",
        source: "koreader",
        looked_up_at: "2026-02-30T00:00:00Z",
      }).success
    ).toBe(false);
    expect(
      koreaderCardUpsertSchema.safeParse({
        external_id: "k1",
        word: "chat",
        source: "koreader",
        looked_up_at: "foo 1",
      }).success
    ).toBe(false);
    expect(
      koreaderCardUpsertSchema.safeParse({
        external_id: "k1",
        word: "chat",
        source: "koreader",
        looked_up_at: "2026-12-15T12:34:56.789Z",
      }).success
    ).toBe(true);
  });

  it("normalizes empty-string userId and preserves complete same-day askLogs in daily-backups", async () => {
    const day = new Date("2026-12-15T12:00:00Z");
    const fullState = makeBaseState();
    fullState.settings.askLogs = [
      makeAskLog("old", "2026-12-01T10:00:00Z"),
      makeAskLog("mid", "2026-12-10T10:00:00Z"),
    ];
    await saveDailyBackupSnapshot(fullState, { askLogsComplete: true }, day, "u1");

    const partialState = makeBaseState();
    partialState.settings.askLogs = [makeAskLog("new", "2026-12-15T11:00:00Z")];
    const saved = await saveDailyBackupSnapshot(partialState, { askLogsComplete: false }, day, "u1");
    expect(saved.payload.askLogsComplete).toBe(true);
    expect((saved.payload.state.settings.askLogs ?? []).map((l) => l.id)).toEqual([
      "new",
      "mid",
      "old",
    ]);

    await clearDailyBackupSnapshots();
    const anon = await saveDailyBackupSnapshot(makeBaseState(), {}, day, "");
    expect(anon.userId).toBeUndefined();
    const listed = await listDailyBackupSnapshots(null);
    expect(listed).toHaveLength(1);
    expect(await listDailyBackupSnapshots("u1")).toHaveLength(0);
  });

  it("counts null or malformed Google Doc JSON payloads in failedExtractions", async () => {
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValueOnce(new Response("null", { status: 200 }))
        .mockResolvedValueOnce(new Response("{bad json", { status: 200 }))
        .mockResolvedValueOnce(new Response("oops", { status: 500 }))
    );
    const mockClient = {
      from: () => ({
        select: () => {
          const chain: Record<string, unknown> = {
            eq: () => chain,
            then: (resolve: (v: unknown) => unknown, reject?: (e: unknown) => unknown) =>
              Promise.resolve({ data: [], error: null }).then(resolve, reject),
          };
          return chain;
        },
        upsert: async () => ({ error: null }),
      }),
    } as unknown as SupabaseClient;

    const outcome = await runDocsSyncForUser({
      supabase: mockClient,
      userId: "u1",
      accessToken: "tok",
      docIds: {
        fr_teacher: "doc-null",
        jp_teacher: "doc-bad",
        fr_personal: "doc-500",
      },
    });
    expect(outcome.ok).toBe(true);
    if (!outcome.ok) return;
    expect(outcome.failedExtractions).toBe(3);
  });
});
