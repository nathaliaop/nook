import { afterEach, describe, expect, it, vi } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";
import { State } from "ts-fsrs";
import { extractArticleFromHtml, isSafePublicHttpUrl } from "@/lib/article-extract";
import { parseBackupPayload } from "@/lib/backup";
import { koreaderCardUpsertSchema } from "@/lib/vocab-sync";
import {
  clearOfflineMutations,
  enqueueOfflineMutation,
  listOfflineMutations,
  removeOfflineMutation,
} from "@/lib/storage/offline-queue";
import { shouldClearRepUndoAfterSync } from "@/lib/undo";
import { loadOrBootstrapCloudState, upsertUserSettings } from "@/lib/supabase/sync";
import type { GradedReadingItem } from "@/data/graded-reading-types";
import type { NookStoreState, ReviewState, StudyItem, UserSettings } from "@/types/nook";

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

function makeVocabItem(id: string, word = "maison"): StudyItem {
  return {
    id,
    unitId: "reader-vocab",
    language: "FR",
    exerciseType: "vocab",
    isQuickEligible: true,
    payload: {
      word,
      reading: "",
      meaning: "house",
      contextSentence: "",
      exampleSentence: "",
      exampleEnglish: "",
    },
  };
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("Round 3 Batch A — SSRF host patterns and UTF-16 safe HTML extraction", () => {
  it("allows public domains starting with fc/fd/fe8..feb while still blocking private IPv6 literals", () => {
    expect(isSafePublicHttpUrl("https://fc2.com/article")?.hostname).toBe("fc2.com");
    expect(isSafePublicHttpUrl("https://fdic.gov/news")?.hostname).toBe("fdic.gov");
    expect(isSafePublicHttpUrl("https://fedex.com/en-us/home.html")?.hostname).toBe("fedex.com");
    expect(isSafePublicHttpUrl("https://fema.gov/updates")?.hostname).toBe("fema.gov");
    expect(isSafePublicHttpUrl("https://[fc00::1]/secret")).toBeNull();
    expect(isSafePublicHttpUrl("https://[fd12:3456::1]/secret")).toBeNull();
    expect(isSafePublicHttpUrl("https://[fe80::1]/secret")).toBeNull();
  });

  it("keeps HTML tag offsets aligned when Turkish dotted capital I appears before tags", () => {
    const html = [
      "<html><head>",
      "<title>İstanbul — Modern Culture</title>",
      '<meta property="og:title" content="İstanbul Culture Story" />',
      "</head><body>",
      "<article>",
      "<p>İstanbul İİİİİİİİİİ est une ville historique qui relie deux continents avec une culture très riche.</p>",
      "<script>const noise = 'IGNORED SCRIPT CONTENT THAT MUST BE STRIPPED';</script>",
      "<p>Les visiteurs découvrent des quartiers anciens, des cafés animés et des musées remarquables chaque saison.</p>",
      "</article>",
      "</body></html>",
    ].join("");

    const extracted = extractArticleFromHtml(html, "https://example.com/istanbul");
    expect(extracted.title).toBe("İstanbul Culture Story");
    expect(extracted.paragraphs).toHaveLength(2);
    expect(extracted.body).not.toContain("IGNORED SCRIPT CONTENT");
    expect(extracted.body).toContain("Les visiteurs découvrent");
  });
});

describe("Round 3 Batch A — Postgres timestamptz bounds and backup context preservation", () => {
  it("rejects year 0000 and >15h offsets while accepting hour-only offsets in vocab-sync and backup", () => {
    const baseCard = {
      external_id: "ko-ts-1",
      word: "bonjour",
      language: "fr",
      source: "koreader",
    };

    expect(
      koreaderCardUpsertSchema.safeParse({ ...baseCard, looked_up_at: "0000-01-01T00:00:00Z" }).success
    ).toBe(false);
    expect(
      koreaderCardUpsertSchema.safeParse({ ...baseCard, looked_up_at: "2026-12-15T12:00:00+20:00" }).success
    ).toBe(false);
    expect(
      koreaderCardUpsertSchema.safeParse({ ...baseCard, looked_up_at: "2026-12-15T12:00:00-16:00" }).success
    ).toBe(false);
    expect(
      koreaderCardUpsertSchema.safeParse({ ...baseCard, looked_up_at: "2026-12-15T12:00:00+00" }).success
    ).toBe(true);
    expect(
      koreaderCardUpsertSchema.safeParse({ ...baseCard, looked_up_at: "2026-12-15 12:00:00+0900" }).success
    ).toBe(true);
    expect(
      koreaderCardUpsertSchema.safeParse({ ...baseCard, looked_up_at: "2026-12-15T12:00:00+15:59" }).success
    ).toBe(true);
  });

  it("sanitizes invalid exportedAt and preserves KOReader context without sentence in backup restore", () => {
    const fallback = makeBaseState();
    const raw = JSON.stringify({
      version: 1,
      exportedAt: "0000-01-01T00:00:00Z",
      state: fallback,
      koreaderCards: [
        {
          id: "ko-1",
          external_id: "ko:fr:flaner",
          word: "flâner",
          language: "fr",
          definition: "to stroll",
          definitions: [],
          phonetic: null,
          context: {
            native_definition: "Se promener sans but précis.",
            example: "Il aime flâner le long de la Seine.",
            surface_word: "flânait",
          },
          book: "Roman",
          looked_up_at: "2026-12-15T08:00:00+00",
          source: "koreader",
        },
      ],
    });

    const parsed = parseBackupPayload(raw, fallback, "en");
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    expect(parsed.summary.exportedAt).not.toBe("0000-01-01T00:00:00Z");
    expect(parsed.koreaderCards).toHaveLength(1);
    expect(parsed.koreaderCards?.[0].looked_up_at).toBe("2026-12-15T08:00:00+00");
    expect(parsed.koreaderCards?.[0].context).toEqual({
      before: null,
      highlight: null,
      after: null,
      sentence: "",
      example: "Il aime flâner le long de la Seine.",
      native_definition: "Se promener sans but précis.",
      surface_word: "flânait",
    });
  });
});

describe("Round 3 Batch A — IndexedDB runtime fallback in offline-queue", () => {
  it("falls back to in-memory queue when window.indexedDB.open fails at runtime", async () => {
    const brokenIdb = {
      open: () => {
        const req: {
          error: Error | null;
          onerror: (() => void) | null;
          onsuccess: (() => void) | null;
          onupgradeneeded: (() => void) | null;
          onblocked: (() => void) | null;
        } = {
          error: new Error("SecurityError: IndexedDB disabled"),
          onerror: null,
          onsuccess: null,
          onupgradeneeded: null,
          onblocked: null,
        };
        queueMicrotask(() => req.onerror?.());
        return req;
      },
    };
    vi.stubGlobal("window", { indexedDB: brokenIdb });

    await clearOfflineMutations();
    await enqueueOfflineMutation({
      id: "mut-1",
      createdAt: "2026-12-15T10:00:00.000Z",
      kind: "delete_review",
      itemId: "item-1",
    });

    const listed = await listOfflineMutations();
    expect(listed.map((m) => m.id)).toEqual(["mut-1"]);

    await removeOfflineMutation("mut-1");
    expect(await listOfflineMutations()).toEqual([]);

    await enqueueOfflineMutation({
      id: "mut-2",
      createdAt: "2026-12-15T10:01:00.000Z",
      kind: "delete_review",
      itemId: "item-2",
    });
    await clearOfflineMutations();
    expect(await listOfflineMutations()).toEqual([]);
  });
});

describe("Round 3 Batch A — Structural rep undo comparison across Postgres round-trips", () => {
  it("keeps rep undo when Postgres reorders jsonb keys, formats timestamptz with +00:00, or adds default secondaryStage", () => {
    const prev = makeBaseState();
    const revPrev: ReviewState = {
      itemId: "item-1",
      fsrsCard: {
        due: new Date("2026-12-16T12:00:00.000Z"),
        stability: 3.5,
        difficulty: 5.2,
        scheduled_days: 1,
        reps: 1,
        lapses: 0,
        learning_steps: 0,
        state: State.Review,
        last_review: new Date("2026-12-15T12:00:00.000Z"),
      },
      sprintRightCount: 1,
      isBacklogTrickle: false,
      deferredUntil: null,
      lapseCount: 1,
      lastMissedAt: "2026-12-15T12:00:00.000Z",
    };
    prev.reviewStates["item-1"] = revPrev;

    const next = makeBaseState();
    next.gardenActive = {
      language: "JP",
      stage: 1,
      speciesId: "camellia",
      plantedAt: "2026-12-10T12:00:00+00:00",
      effortInStage: 4,
      secondaryStage: 0,
      secondaryEffortInStage: 0,
    };
    // Simulate Postgres jsonb key ordering and timestamptz formatting
    next.reviewStates["item-1"] = {
      itemId: "item-1",
      fsrsCard: {
        due: new Date("2026-12-16T12:00:00+00:00"),
        reps: 1,
        state: State.Review,
        lapses: 0,
        stability: 3.5,
        difficulty: 5.2,
        last_review: new Date("2026-12-15T12:00:00+00:00"),
        learning_steps: 0,
        scheduled_days: 1,
      },
      sprintRightCount: 1,
      isBacklogTrickle: false,
      deferredUntil: null,
      lapseCount: 1,
      lastMissedAt: "2026-12-15T12:00:00+00:00",
    };

    expect(shouldClearRepUndoAfterSync(prev, next, "item-1")).toBe(false);

    // Changing actual effort invalidates undo
    const mutated = {
      ...next,
      dailyEffort: { ...next.dailyEffort, effortPoints: 10 },
    };
    expect(shouldClearRepUndoAfterSync(prev, mutated, "item-1")).toBe(true);
  });
});

describe("Round 3 Batch A — Partial bootstrap completion, resumable reading migration, and calendar undo replay", () => {
  it("completes interrupted partial bootstrap and preserves local dailyEffort, blooms, and compositions", async () => {
    const upsertedTables: string[] = [];
    const upsertedEffort: unknown[] = [];

    const mockClient = {
      from: (table: string) => {
        const makeResult = () => {
          if (table === "user_unit_states") {
            return { data: [{ unit_id: "mnn-26", status: "sprint" }], error: null };
          }
          if (table === "user_settings" || table === "garden_active" || table === "user_reading_progress") {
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
          upsert: async (payload: unknown) => {
            upsertedTables.push(table);
            if (table === "daily_effort") upsertedEffort.push(payload);
            return { error: null };
          },
          update: () => ({
            eq: () => ({
              select: async () => ({ data: [], error: null }),
            }),
          }),
        };
      },
    } as unknown as SupabaseClient;

    const localState = makeBaseState();
    localState.dailyEffort = {
      studyDate: "2026-12-15",
      effortPoints: 14,
      dailyStageAwarded: true,
    };
    localState.gardenBlooms = [
      {
        id: "11111111-1111-4111-8111-111111111111",
        speciesId: "sakura",
        language: "JP",
        reason: "Daily goal",
        bloomedAt: "2026-12-15T10:00:00.000Z",
      },
    ];

    const res = await loadOrBootstrapCloudState(mockClient, "u1", localState, {
      readingProgress: { completedIds: [], chapterProgress: {}, completedChapters: {} },
      customReadings: [],
      customVideos: [],
    });

    expect(res.statePatch.dailyEffort?.effortPoints).toBe(14);
    expect(res.statePatch.gardenBlooms).toHaveLength(1);
    expect(upsertedTables).toContain("daily_effort");
    expect(upsertedTables).toContain("user_settings");
    expect(upsertedEffort).toHaveLength(1);
    expect(upsertedTables.lastIndexOf("user_settings")).toBeGreaterThan(
      upsertedTables.indexOf("daily_effort")
    );
  });

  it("resumes interrupted firstReadingMigration and uploads reader vocab before writing user_reading_progress", async () => {
    const story1 = {
      id: "custom-r1",
      title: "Story 1",
      language: "FR",
      format: "short",
      origin: "custom",
      englishTitle: "Story 1",
      levelBadge: "Steady (B1)",
      readTimeLabel: "2 min",
      blurb: "",
      chapters: [
        { title: "Story 1", paragraphs: [{ text: "Bonjour.", english: "Hello." }], glossary: [] },
      ],
    } as unknown as GradedReadingItem;
    const story2 = {
      ...story1,
      id: "custom-r2",
      title: "Story 2",
    } as unknown as GradedReadingItem;

    const ops: string[] = [];
    const uploadedCustomIds: string[] = [];
    const mockClient = {
      from: (table: string) => {
        const makeResult = () => {
          if (table === "user_settings") {
            return {
              data: { user_id: "u1", theme: "dark", show_all_lang: true, auto_guided_kanji: false },
              error: null,
            };
          }
          if (table === "user_custom_readings") {
            // Simulate story1 already uploaded in an earlier interrupted migration
            return { data: [{ id: "custom-r1", payload: story1, created_at: "2026-12-15T00:00:00Z" }], error: null };
          }
          if (table === "garden_active" || table === "user_reading_progress") {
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
          upsert: async (payload: unknown) => {
            ops.push(table);
            if (table === "user_custom_readings" && Array.isArray(payload)) {
              for (const row of payload as Array<{ id?: string }>) {
                if (row.id) uploadedCustomIds.push(row.id);
              }
            }
            return { error: null };
          },
        };
      },
    } as unknown as SupabaseClient;

    const localState = makeBaseState();
    localState.extraItems = [makeVocabItem("read-vocab-1", "soleil")];

    const res = await loadOrBootstrapCloudState(mockClient, "u1", localState, {
      readingProgress: { completedIds: ["custom-r1"], chapterProgress: {}, completedChapters: {} },
      customReadings: [story1, story2],
      customVideos: [],
    });

    expect(uploadedCustomIds).toContain("custom-r2");
    expect(uploadedCustomIds).toContain("read-vocab-1");
    expect(uploadedCustomIds).not.toContain("custom-r1");
    expect(ops.lastIndexOf("user_reading_progress")).toBeGreaterThan(
      ops.lastIndexOf("user_custom_readings")
    );
    expect(res.customReadings?.map((r) => r.id).sort()).toEqual(["custom-r1", "custom-r2"]);
    expect(res.statePatch.extraItems?.map((i) => i.id)).toEqual(["read-vocab-1"]);
  });

  it("skips setDailyGoalReached and removeActivityId when calendar undo mutationId was already reverted", async () => {
    let writtenCalendar: Record<string, unknown> | null = null;
    const cloudCalendar = {
      "2026-12-15": {
        effortPoints: 12,
        cardsReviewed: 6,
        dailyGoalReached: true,
        activities: [{ id: "act-1", kind: "read", title: "Story", language: "FR" }],
      },
      _revertedIds: ["undo-mut-1"],
    };

    const mockClient = {
      from: () => ({
        select: () => ({
          eq: () => ({
            maybeSingle: async () => ({ data: { study_calendar: cloudCalendar }, error: null }),
          }),
        }),
        update: (row: Record<string, unknown>) => {
          writtenCalendar = (row.study_calendar as Record<string, unknown>) ?? null;
          return {
            eq: () => ({
              select: async () => ({ data: [{ user_id: "u1" }], error: null }),
            }),
          };
        },
      }),
    } as unknown as SupabaseClient;

    const settings = makeBaseSettings();
    settings.studyCalendar = {
      "2026-12-15": {
        effortPoints: 10,
        cardsReviewed: 5,
        dailyGoalReached: false,
      },
    };

    await upsertUserSettings(mockClient, "u1", settings, ["study_calendar"], {
      studyCalendarMutationId: "undo-mut-1",
      studyCalendarDelta: {
        date: "2026-12-15",
        revertRep: { effortDelta: 2, cardsDelta: 1 },
        setDailyGoalReached: false,
        removeActivityId: "act-1",
      },
    });

    const day = (writtenCalendar?.["2026-12-15"] ?? {}) as {
      effortPoints?: number;
      cardsReviewed?: number;
      dailyGoalReached?: boolean;
      activities?: Array<{ id: string }>;
    };
    expect(day.effortPoints).toBe(12);
    expect(day.cardsReviewed).toBe(6);
    expect(day.dailyGoalReached).toBe(true);
    expect(day.activities?.map((a) => a.id)).toEqual(["act-1"]);
  });
});
