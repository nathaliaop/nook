import { describe, expect, it } from "vitest";
import { createInitialReviewState } from "@/lib/fsrs";
import {
  createUuid,
  isUuid,
  mapDbReviewRowToState,
  mapDbStudyItemRow,
  mapStateToDbReviewRow,
  mergeCatalogItems,
  mergeCatalogUnits,
} from "@/lib/supabase/sync";
import type { CurriculumUnit, StudyItem } from "@/types/nook";

describe("Supabase cloud sync mappers", () => {
  it("normalizes legacy Supabase kanji rows to full-session only", () => {
    const mappedKanji = mapDbStudyItemRow({
      id: "bkb-1-kanji-日",
      unit_id: "bkb-1",
      language: "JP",
      exercise_type: "kanji",
      is_quick_eligible: true,
      payload: {
        promptKana: "ひ",
        promptMeaning: "sun, day",
        targetKanji: "日",
        fullWord: "日",
        strokeCount: 4,
      },
      source_ref: "BKB Vol.1 L1",
    });
    expect(mappedKanji.isQuickEligible).toBe(false);

    const mappedVocab = mapDbStudyItemRow({
      id: "bkb-1-v-sun-1",
      unit_id: "bkb-1",
      language: "JP",
      exercise_type: "vocab",
      is_quick_eligible: true,
      payload: {
        word: "日",
        reading: "ひ",
        meaning: "sun, day",
        contextSentence: "",
        exampleSentence: "",
        exampleEnglish: "",
      },
      source_ref: "BKB Vol.1 L1",
    });
    expect(mappedVocab.isQuickEligible).toBe(true);
  });

  it("validates and generates RFC 4122 UUIDs for blooms and compositions", () => {
    const id = createUuid();
    expect(isUuid(id)).toBe(true);
    expect(isUuid("seed-bloom-1")).toBe(false);
    expect(isUuid("essay-1732840000")).toBe(false);
  });

  it("round-trips ReviewState <-> DB row with hydrated Date fields", () => {
    const now = new Date("2026-11-28T12:00:00Z");
    const review = {
      ...createInitialReviewState("mnn33-vocab-tsutaeru", { now }),
      sprintRightCount: 2,
      lapseCount: 1,
      deferredUntil: "2026-11-29",
      masteredAt: "2026-11-28",
      weakSpot: {
        active: true,
        recurring: true,
        missCount: 0,
        entryCount: 3,
        rightStreak: 1,
        enteredAt: "2026-11-28T11:00:00.000Z",
      },
      customOverrides: { front: "伝える", meaning: "to pass on" },
    };

    const dbRow = mapStateToDbReviewRow("11111111-1111-4111-8111-111111111111", review);
    // Simulate JSON round-trip from Postgres JSONB
    const serialized = JSON.parse(JSON.stringify(dbRow));
    const restored = mapDbReviewRowToState(serialized);

    expect(restored.itemId).toBe("mnn33-vocab-tsutaeru");
    expect(restored.sprintRightCount).toBe(2);
    expect(restored.lapseCount).toBe(1);
    expect(restored.deferredUntil).toBe("2026-11-29");
    expect(restored.customOverrides).toEqual({ front: "伝える", meaning: "to pass on" });
    expect(restored.weakSpot).toEqual(review.weakSpot);
    expect(restored.fsrsCard.due).toBeInstanceOf(Date);
    expect(restored.fsrsCard.due.toISOString()).toBe(now.toISOString());

    // Also verify weakSpot without customOverrides restores customOverrides as undefined
    const onlyWeakSpot = {
      ...createInitialReviewState("mnn33-vocab-only-ws", { now }),
      weakSpot: {
        active: false,
        recurring: true,
        missCount: 1,
        entryCount: 3,
        rightStreak: 4,
        enteredAt: null,
      },
    };
    const restoredOnlyWs = mapDbReviewRowToState(
      JSON.parse(JSON.stringify(mapStateToDbReviewRow("11111111-1111-4111-8111-111111111111", onlyWeakSpot)))
    );
    expect(restoredOnlyWs.customOverrides).toBeUndefined();
    expect(restoredOnlyWs.weakSpot).toEqual(onlyWeakSpot.weakSpot);

    // Also verify bilingual customOverrides round-trip cleanly
    const bilingualReview = {
      ...createInitialReviewState("mnn33-vocab-bilingual", { now }),
      customOverrides: {
        front: "伝える",
        meaning: "repassar, transmitir",
        meaningPt: "repassar, transmitir",
        meaningEn: "to pass on, to convey",
        meaningSourceLocale: "pt" as const,
      },
    };
    const restoredBilingual = mapDbReviewRowToState(
      JSON.parse(
        JSON.stringify(
          mapStateToDbReviewRow("11111111-1111-4111-8111-111111111111", bilingualReview)
        )
      )
    );
    expect(restoredBilingual.customOverrides).toEqual(bilingualReview.customOverrides);
  });

  it("keeps bundled textbook units authoritative and ignores retired Supabase rows like defi-1-*", () => {
    const bundledUnits: CurriculumUnit[] = [
      { id: "defi-2-1", track: "defi", language: "FR", sortOrder: 101, code: "Défi 2 U1", title: "À quoi ça sert ?" },
    ];
    const remoteUnits: CurriculumUnit[] = [
      { id: "defi-2-1", track: "defi", language: "FR", sortOrder: 101, code: "Défi 2 U1", title: "Stale Old Title" },
      { id: "defi-1-1", track: "defi", language: "FR", sortOrder: 90, code: "Défi 1 U1", title: "Retired Défi 1" },
      { id: "custom-1", track: "custom" as CurriculumUnit["track"], language: "FR", sortOrder: 200, code: "Custom 1", title: "Custom Deck" },
    ];
    const mergedUnits = mergeCatalogUnits(bundledUnits, remoteUnits);
    expect(mergedUnits.map((u) => u.id)).toEqual(["defi-2-1", "custom-1"]);
    expect(mergedUnits.find((u) => u.id === "defi-2-1")?.title).toBe("À quoi ça sert ?");

    const bundledItems: StudyItem[] = [
      {
        id: "a",
        unitId: "defi-2-1",
        language: "FR",
        exerciseType: "vocab",
        isQuickEligible: true,
        payload: {
          word: "prêter",
          reading: "",
          meaning: "to lend",
          contextSentence: "",
          exampleSentence: "",
          exampleEnglish: "",
        },
      },
    ];
    const remoteItems: StudyItem[] = [
      { ...bundledItems[0], id: "retired-defi-2-row", unitId: "defi-2-1" },
      { ...bundledItems[0], id: "retired-defi1", unitId: "defi-1-1" },
      { ...bundledItems[0], id: "mnn-34-v-old-1st-ed", unitId: "mnn-34" },
      { ...bundledItems[0], id: "custom-mnn-34-word", unitId: "mnn-34" },
      { ...bundledItems[0], id: "doc-synced-note", unitId: "defi-2-1" },
    ];
    const validIds = new Set([...mergedUnits.map((u) => u.id), "mnn-34"]);
    expect(mergeCatalogItems(bundledItems, remoteItems, validIds).map((i) => i.id)).toEqual([
      "a",
      "custom-mnn-34-word",
      "doc-synced-note",
    ]);
  });

  it("paginates cleanly past Supabase's 1,000-row limit via fetchAllPagedRows", async () => {
    const { fetchAllPagedRows } = await import("@/lib/supabase/sync");
    const total = 2450;
    const dataset = Array.from({ length: total }, (_, idx) => ({ id: `row-${idx}` }));
    let calls = 0;

    const fetched = await fetchAllPagedRows(async (from, to) => {
      calls += 1;
      return { data: dataset.slice(from, to + 1), error: null };
    }, 1000);

    expect(calls).toBe(3);
    expect(fetched).toHaveLength(total);
    expect(fetched[0].id).toBe("row-0");
    expect(fetched[total - 1].id).toBe("row-2449");
  });

  it("detects missing-relation Postgres/PostgREST errors and tolerates pre-migration reading sync", async () => {
    const { isMissingRelationError, replayOfflineMutation } = await import(
      "@/lib/supabase/sync"
    );
    expect(isMissingRelationError({ code: "42P01" })).toBe(true);
    expect(isMissingRelationError({ code: "PGRST205" })).toBe(true);
    expect(
      isMissingRelationError({ message: 'relation "public.user_reading_progress" does not exist' })
    ).toBe(true);
    expect(isMissingRelationError({ code: "23505", message: "duplicate key" })).toBe(false);

    const calls: Array<{ table: string; op: string; payload?: unknown }> = [];
    const fakeSupabase = {
      from: (table: string) => ({
        upsert: async (payload: unknown) => {
          calls.push({ table, op: "upsert", payload });
          return { error: null };
        },
        delete: () => ({
          eq: () => ({
            eq: async () => {
              calls.push({ table, op: "delete" });
              return { error: { code: "PGRST205", message: "Could not find the table" } };
            },
          }),
        }),
      }),
    } as unknown as import("@supabase/supabase-js").SupabaseClient;

    await replayOfflineMutation(fakeSupabase, "user-1", {
      id: "m1",
      createdAt: "2026-11-29T12:00:00Z",
      kind: "upsert_reading_progress",
      progress: {
        completedIds: ["jp-short-1"],
        chapterProgress: { "jp-book-1": 2 },
        completedChapters: { "jp-book-1": [0, 1] },
      },
    });
    await replayOfflineMutation(fakeSupabase, "user-1", {
      id: "m2",
      createdAt: "2026-11-29T12:00:01Z",
      kind: "upsert_custom_reading",
      reading: {
        id: "custom-jp-1",
        language: "JP",
        format: "short",
        origin: "custom",
        title: "マイメモ",
        englishTitle: "My note",
        levelBadge: "Steady (N4)",
        readTimeLabel: "2 min",
        blurb: "",
        chapters: [{ title: "マイメモ", paragraphs: [{ text: "今日は晴れです。", english: "" }], glossary: [] }],
      },
    });
    await replayOfflineMutation(fakeSupabase, "user-1", {
      id: "m3",
      createdAt: "2026-11-29T12:00:02Z",
      kind: "delete_custom_reading",
      readingId: "custom-jp-1",
    });

    expect(calls.map((c) => `${c.table}:${c.op}`)).toEqual([
      "user_reading_progress:upsert",
      "user_custom_readings:upsert",
      "user_custom_readings:delete",
    ]);
  });

  it("gracefully falls back in upsertUserSettings when defi_unlocked_lessons or ui_locale columns are not yet migrated", async () => {
    const { upsertUserSettings } = await import("@/lib/supabase/sync");
    const attemptedPayloads: Array<Record<string, unknown>> = [];

    const fakeSupabase = {
      from: () => ({
        upsert: async (row: Record<string, unknown>) => {
          attemptedPayloads.push(row);
          if ("defi_unlocked_lessons" in row) {
            return { error: { message: 'column "defi_unlocked_lessons" of relation "user_settings" does not exist' } };
          }
          if ("ui_locale" in row) {
            return { error: { message: 'column "ui_locale" of relation "user_settings" does not exist' } };
          }
          return { error: null };
        },
      }),
    } as unknown as import("@supabase/supabase-js").SupabaseClient;

    await upsertUserSettings(fakeSupabase, "user-1", {
      theme: "dark",
      uiLocale: "pt",
      showAllLang: true,
      autoGuidedKanji: true,
      tripModeStartedAt: null,
      essayCredits: 1,
      essayNextCreditAt: "2026-12-06T00:00:00Z",
      lastDocsSyncedAt: null,
      defiUnlockedLessons: { "defi-3-6": [0] },
    });

    expect(attemptedPayloads).toHaveLength(3);
    expect("defi_unlocked_lessons" in attemptedPayloads[0]).toBe(true);
    expect("defi_unlocked_lessons" in attemptedPayloads[1]).toBe(false);
    expect("ui_locale" in attemptedPayloads[1]).toBe(true);
    expect("ui_locale" in attemptedPayloads[2]).toBe(false);
  });

  it("uses targeted partial updates in upsertUserSettings when onlyColumns is provided so unrelated writes cannot clobber defi_unlocked_lessons", async () => {
    const { upsertUserSettings } = await import("@/lib/supabase/sync");
    const updatePayloads: Array<Record<string, unknown>> = [];
    const upsertPayloads: Array<Record<string, unknown>> = [];
    let rowExists = true;

    const fakeSupabase = {
      from: () => ({
        update: (row: Record<string, unknown>) => {
          updatePayloads.push(row);
          return {
            eq: () => ({
              select: async () => ({
                data: rowExists ? [{ user_id: "user-1" }] : [],
                error: null,
              }),
            }),
          };
        },
        upsert: async (row: Record<string, unknown>) => {
          upsertPayloads.push(row);
          return { error: null };
        },
      }),
    } as unknown as import("@supabase/supabase-js").SupabaseClient;

    const sampleSettings = {
      theme: "dark" as const,
      uiLocale: "en" as const,
      showAllLang: true,
      autoGuidedKanji: true,
      tripModeStartedAt: null,
      essayCredits: 1,
      essayNextCreditAt: "2026-12-06T00:00:00Z",
      lastDocsSyncedAt: null,
      defiSprintLessons: { "defi-3-5": [3] },
    };

    // When the row exists, updating study_calendar must not send defi_unlocked_lessons or call full upsert
    await upsertUserSettings(fakeSupabase, "user-1", sampleSettings, ["study_calendar"]);
    expect(updatePayloads).toHaveLength(1);
    expect("study_calendar" in updatePayloads[0]).toBe(true);
    expect("updated_at" in updatePayloads[0]).toBe(true);
    expect("defi_unlocked_lessons" in updatePayloads[0]).toBe(false);
    expect(upsertPayloads).toHaveLength(0);

    // When no row exists yet, it falls back cleanly to full upsert
    rowExists = false;
    await upsertUserSettings(fakeSupabase, "user-1", sampleSettings, ["study_calendar"]);
    expect(upsertPayloads).toHaveLength(1);
    expect("defi_unlocked_lessons" in upsertPayloads[0]).toBe(true);
  });

  it("merges cloud saved_for_later sub-fields and same-day study_calendar entries before partial update", async () => {
    const { upsertUserSettings } = await import("@/lib/supabase/sync");
    const updatePayloads: Array<Record<string, unknown>> = [];

    const fakeSupabase = {
      from: () => ({
        select: () => ({
          eq: () => ({
            maybeSingle: async () => ({
              data: {
                saved_for_later: {
                  date: "2026-12-10",
                  ids: ["card-a"],
                  pinnedCards: { ALL: "card-old" },
                },
                study_calendar: {
                  "2026-12-10": {
                    effortPoints: 120,
                    cardsReviewed: 10,
                    newCards: { regular: 6, koreader: 1 },
                    activities: [
                      { id: "read:story-1", kind: "read", language: "JP", title: "Story 1" },
                    ],
                  },
                },
              },
              error: null,
            }),
          }),
        }),
        update: (row: Record<string, unknown>) => {
          updatePayloads.push(row);
          return {
            eq: () => ({
              select: async () => ({ data: [{ user_id: "user-1" }], error: null }),
            }),
          };
        },
      }),
    } as unknown as import("@supabase/supabase-js").SupabaseClient;

    // 1) Pinning a card on Device B must preserve Device A's savedForLater
    await upsertUserSettings(
      fakeSupabase,
      "user-1",
      {
        theme: "dark",
        uiLocale: "en",
        showAllLang: true,
        autoGuidedKanji: true,
        tripModeStartedAt: null,
        essayCredits: 1,
        essayNextCreditAt: "2026-12-17T00:00:00Z",
        lastDocsSyncedAt: null,
        pinnedStudyCards: { ALL: "card-new" },
      },
      ["saved_for_later"],
      { savedForLaterField: "pinnedStudyCards" }
    );
    expect(updatePayloads).toHaveLength(1);
    const savedCol = updatePayloads[0].saved_for_later as Record<string, unknown>;
    expect(savedCol.pinnedCards).toEqual({ ALL: "card-new" });
    expect(savedCol.ids).toEqual(["card-a"]);

    // 2) Writing study_calendar on Device B must merge Device A's reading activity and daily caps
    await upsertUserSettings(
      fakeSupabase,
      "user-1",
      {
        theme: "dark",
        uiLocale: "en",
        showAllLang: true,
        autoGuidedKanji: true,
        tripModeStartedAt: null,
        essayCredits: 1,
        essayNextCreditAt: "2026-12-17T00:00:00Z",
        lastDocsSyncedAt: null,
        studyCalendar: {
          "2026-12-10": {
            effortPoints: 40,
            cardsReviewed: 4,
            newCards: { regular: 2, koreader: 2 },
          },
        },
      },
      ["study_calendar"]
    );
    expect(updatePayloads).toHaveLength(2);
    const cal = updatePayloads[1].study_calendar as Record<
      string,
      {
        effortPoints: number;
        newCards?: { regular?: number; koreader?: number };
        activities?: Array<{ id: string }>;
      }
    >;
    expect(cal["2026-12-10"].effortPoints).toBe(120);
    expect(cal["2026-12-10"].newCards).toEqual({ regular: 6, koreader: 2 });
    expect(cal["2026-12-10"].activities?.map((a) => a.id)).toEqual(["read:story-1"]);

    // 3) Saving card-b on Device B (delta) must merge with Device A's cloud card-a without dropping card-a
    await upsertUserSettings(
      fakeSupabase,
      "user-1",
      {
        theme: "dark",
        uiLocale: "en",
        showAllLang: true,
        autoGuidedKanji: true,
        tripModeStartedAt: null,
        essayCredits: 1,
        essayNextCreditAt: "2026-12-17T00:00:00Z",
        lastDocsSyncedAt: null,
        savedForLater: { date: "2026-12-10", ids: ["card-b"] },
      },
      ["saved_for_later"],
      {
        savedForLaterField: "savedForLater",
        savedForLaterDelta: { date: "2026-12-10", add: "card-b" },
      }
    );
    expect(updatePayloads).toHaveLength(3);
    const mergedSavedCol = updatePayloads[2].saved_for_later as Record<string, unknown>;
    expect(mergedSavedCol.ids).toEqual(["card-a", "card-b"]);

    // 4) Skipping a card on Device B (delta) packs skippedCards while preserving savedForLater
    await upsertUserSettings(
      fakeSupabase,
      "user-1",
      {
        theme: "dark",
        uiLocale: "en",
        showAllLang: true,
        autoGuidedKanji: true,
        tripModeStartedAt: null,
        essayCredits: 1,
        essayNextCreditAt: "2026-12-17T00:00:00Z",
        lastDocsSyncedAt: null,
        skippedStudyCards: {
          "card-skip-1": { until: 1_900_000_000_000, studyDate: "2026-12-10" },
        },
      },
      ["saved_for_later"],
      {
        savedForLaterField: "skippedStudyCards",
        skippedStudyCardsDelta: {
          upsert: {
            "card-skip-1": { until: 1_900_000_000_000, studyDate: "2026-12-10" },
          },
        },
      }
    );
    expect(updatePayloads).toHaveLength(4);
    const skippedCol = updatePayloads[3].saved_for_later as Record<string, unknown>;
    expect(skippedCol.ids).toEqual(["card-a"]);
    expect(skippedCol.skippedCards).toEqual({
      "card-skip-1": { until: 1_900_000_000_000, studyDate: "2026-12-10" },
    });

    // 5) Locking the study stream preserves savedForLater, and clearing removes streamLock
    await upsertUserSettings(
      fakeSupabase,
      "user-1",
      {
        theme: "dark",
        uiLocale: "en",
        showAllLang: true,
        autoGuidedKanji: true,
        tripModeStartedAt: null,
        essayCredits: 1,
        essayNextCreditAt: "2026-12-17T00:00:00Z",
        lastDocsSyncedAt: null,
        studyStreamLock: { date: "2026-12-10", ALL: 1_800_000_000_000 },
      },
      ["saved_for_later"],
      { savedForLaterField: "studyStreamLock" }
    );
    expect(updatePayloads).toHaveLength(5);
    const lockedCol = updatePayloads[4].saved_for_later as Record<string, unknown>;
    expect(lockedCol.ids).toEqual(["card-a"]);
    expect(lockedCol.streamLock).toEqual({ date: "2026-12-10", ALL: 1_800_000_000_000 });

    await upsertUserSettings(
      fakeSupabase,
      "user-1",
      {
        theme: "dark",
        uiLocale: "en",
        showAllLang: true,
        autoGuidedKanji: true,
        tripModeStartedAt: null,
        essayCredits: 1,
        essayNextCreditAt: "2026-12-17T00:00:00Z",
        lastDocsSyncedAt: null,
      },
      ["saved_for_later"],
      { savedForLaterField: "studyStreamLock" }
    );
    expect(updatePayloads).toHaveLength(6);
    const unlockedCol = updatePayloads[5].saved_for_later as Record<string, unknown>;
    expect(unlockedCol.ids).toEqual(["card-a"]);
    expect("streamLock" in unlockedCol).toBe(false);
  });

  it("resolves cloud daily_effort rows with the conditional 00:00–04:00 BRT grace buffer and heals misfiled pre-grace rows", async () => {
    const { isMisfiledPreGraceEffortRow, selectCloudDailyEffort } = await import(
      "@/lib/supabase/sync"
    );

    // 00:43 BRT on 2026-11-30 (03:43 UTC)
    const lateNight = new Date("2026-11-30T03:43:00Z");
    // 14:30 BRT on 2026-11-30 (17:30 UTC)
    const afternoon = new Date("2026-11-30T17:30:00Z");

    // 1) Unfinished yesterday stays open before 04:00 BRT
    expect(
      selectCloudDailyEffort(
        [{ study_date: "2026-11-29", effort_points: 180, daily_stage_awarded: false }],
        lateNight
      )
    ).toEqual({ studyDate: "2026-11-29", effortPoints: 180, dailyStageAwarded: false });

    // 2) Completed yesterday rolls immediately to today at 00:00 BRT
    expect(
      selectCloudDailyEffort(
        [{ study_date: "2026-11-29", effort_points: 300, daily_stage_awarded: true }],
        lateNight
      )
    ).toEqual({ studyDate: "2026-11-30", effortPoints: 0, dailyStageAwarded: false });

    // 3) Misfiled pre-grace row: 2026-11-30 completed at 00:43 BRT while 2026-11-29 wasn't completed -> heals to fresh 2026-11-30!
    const misfiledRows = [
      { study_date: "2026-11-29", effort_points: 120, daily_stage_awarded: false },
      {
        study_date: "2026-11-30",
        effort_points: 300,
        daily_stage_awarded: true,
        updated_at: "2026-11-30T03:43:00.000Z", // 00:43 BRT
      },
    ];
    expect(isMisfiledPreGraceEffortRow(misfiledRows[1], misfiledRows[0], "2026-11-30")).toBe(true);
    expect(selectCloudDailyEffort(misfiledRows, afternoon)).toEqual({
      studyDate: "2026-11-30",
      effortPoints: 0,
      dailyStageAwarded: false,
    });

    // 4) Legitimate head start at 00:43 BRT AFTER genuinely completing yesterday on yesterday BRT is preserved
    const validEarlyStart = [
      {
        study_date: "2026-11-29",
        effort_points: 300,
        daily_stage_awarded: true,
        updated_at: "2026-11-29T22:00:00.000Z", // 19:00 BRT on Nov 29
      },
      {
        study_date: "2026-11-30",
        effort_points: 300,
        daily_stage_awarded: true,
        updated_at: "2026-11-30T03:43:00.000Z", // 00:43 BRT on Nov 30
      },
    ];
    expect(isMisfiledPreGraceEffortRow(validEarlyStart[1], validEarlyStart[0], "2026-11-30")).toBe(
      false
    );
    expect(selectCloudDailyEffort(validEarlyStart, afternoon)).toEqual({
      studyDate: "2026-11-30",
      effortPoints: 300,
      dailyStageAwarded: true,
    });

    // 5) Old UTC bug: Sunday 21:43 BRT (2026-11-30T00:43Z) stamped as 2026-11-30 even when 2026-11-29 was also done -> heals to fresh 2026-11-30!
    const utcShiftedEvening = [
      {
        study_date: "2026-11-29",
        effort_points: 300,
        daily_stage_awarded: true,
        updated_at: "2026-11-29T00:30:00.000Z", // 21:30 BRT on Nov 28!
      },
      {
        study_date: "2026-11-30",
        effort_points: 300,
        daily_stage_awarded: true,
        updated_at: "2026-11-30T00:43:00.000Z", // 21:43 BRT on Nov 29!
      },
    ];
    expect(
      isMisfiledPreGraceEffortRow(utcShiftedEvening[1], utcShiftedEvening[0], "2026-11-30")
    ).toBe(true);
    expect(selectCloudDailyEffort(utcShiftedEvening, afternoon)).toEqual({
      studyDate: "2026-11-30",
      effortPoints: 0,
      dailyStageAwarded: false,
    });

    // 6) Cascaded UTC bug: Saturday 21:30 BRT shifted to 2026-11-29 + Sunday 00:43 BRT shifted to 2026-11-30 -> heals to fresh 2026-11-30!
    const cascadedUtc = [
      {
        study_date: "2026-11-29",
        effort_points: 300,
        daily_stage_awarded: true,
        updated_at: "2026-11-29T00:30:00.000Z", // 21:30 BRT on Nov 28
      },
      {
        study_date: "2026-11-30",
        effort_points: 300,
        daily_stage_awarded: true,
        updated_at: "2026-11-30T03:43:00.000Z", // 00:43 BRT on Nov 30
      },
    ];
    expect(isMisfiledPreGraceEffortRow(cascadedUtc[1], cascadedUtc[0], "2026-11-30")).toBe(true);
    expect(selectCloudDailyEffort(cascadedUtc, afternoon)).toEqual({
      studyDate: "2026-11-30",
      effortPoints: 0,
      dailyStageAwarded: false,
    });

    // 7) Legitimate Start tomorrow early: Sunday 23:15 BRT (2026-11-30T02:15Z) stamped as 2026-11-30 -> preserved next morning!
    const earlyTomorrowRows = [
      {
        study_date: "2026-11-29",
        effort_points: 300,
        daily_stage_awarded: true,
        updated_at: "2026-11-29T20:00:00.000Z", // 17:00 BRT on Nov 29
      },
      {
        study_date: "2026-11-30",
        effort_points: 150,
        daily_stage_awarded: false,
        updated_at: "2026-11-30T02:15:00.000Z", // 23:15 BRT on Nov 29 (Start tomorrow early)
      },
    ];
    expect(
      isMisfiledPreGraceEffortRow(earlyTomorrowRows[1], earlyTomorrowRows[0], "2026-11-30")
    ).toBe(false);
    expect(selectCloudDailyEffort(earlyTomorrowRows, afternoon)).toEqual({
      studyDate: "2026-11-30",
      effortPoints: 150,
      dailyStageAwarded: false,
    });
  });

  it("syncRestoredBackupToCloud preserves Reader saved vocab and garden_blooms.planted_at", async () => {
    const { syncRestoredBackupToCloud } = await import("@/lib/supabase/sync");

    const upsertedByTable: Record<string, unknown[]> = {};
    const deletedByTable: Record<string, string[]> = {};

    const existingRowsByTable: Record<string, Array<Record<string, string>>> = {
      review_states: [],
      garden_blooms: [],
      compositions: [],
      user_unit_states: [],
      user_custom_readings: [
        { id: "read-vocab-jp-keep" },
        { id: "read-vocab-jp-stale" },
        { id: "custom-story-1" },
      ],
    };

    const fakeSupabase = {
      from: (table: string) => ({
        upsert: async (payload: unknown) => {
          const rows = Array.isArray(payload) ? payload : [payload];
          upsertedByTable[table] = [...(upsertedByTable[table] ?? []), ...rows];
          return { error: null };
        },
        select: () => ({
          eq: () => ({
            order: () => ({
              range: async () => ({
                data: existingRowsByTable[table] ?? [],
                error: null,
              }),
            }),
          }),
        }),
        delete: () => ({
          eq: () => ({
            in: async (_col: string, keys: string[]) => {
              deletedByTable[table] = [...(deletedByTable[table] ?? []), ...keys];
              return { error: null };
            },
          }),
        }),
      }),
    } as unknown as import("@supabase/supabase-js").SupabaseClient;

    await syncRestoredBackupToCloud(
      fakeSupabase,
      "user-1",
      {
        unitStates: { "mnn-1": "sprint" },
        reviewStates: {},
        dailyEffort: {
          studyDate: "2026-12-12",
          effortPoints: 0,
          dailyStageAwarded: false,
        },
        gardenActive: {
          speciesId: "sakura",
          language: "JP",
          stage: 1,
        },
        gardenBlooms: [
          {
            id: "11111111-1111-4111-8111-111111111111",
            speciesId: "sakura",
            language: "JP",
            reason: "Full bloom",
            bloomedAt: "2026-12-10T15:00:00.000Z",
            plantedAt: "2026-12-01T10:00:00.000Z",
          },
        ],
        compositions: [],
        settings: {
          theme: "dark",
          uiLocale: "en",
          showAllLang: true,
          autoGuidedKanji: true,
          tripModeStartedAt: null,
          essayCredits: 1,
          essayNextCreditAt: "2026-12-19T00:00:00.000Z",
          lastDocsSyncedAt: null,
          gardenScaleVersion: 4,
        },
        extraItems: [
          {
            id: "read-vocab-jp-keep",
            unitId: "read-vocab-jp",
            language: "JP",
            exerciseType: "vocab",
            isQuickEligible: true,
            payload: {
              word: "桜",
              reading: "さくら",
              meaning: "cherry blossom",
              contextSentence: "",
              exampleSentence: "",
              exampleEnglish: "",
            },
          },
        ],
      },
      {
        readingProgress: {
          completedIds: [],
          chapterProgress: {},
          completedChapters: {},
        },
        customReadings: [
          {
            id: "custom-story-1",
            language: "JP",
            format: "short",
            title: "Story",
            englishTitle: "Story",
            levelBadge: "Steady (N4)",
            blurb: "Sub",
            chapters: [
              {
                title: "Ch 1",
                paragraphs: [{ text: "こんにちは。", english: "Hello." }],
                glossary: [],
              },
            ],
          },
        ],
        customVideos: [],
      }
    );

    // 1) Reader saved vocab was upserted into user_custom_readings and NOT pruned
    const customUpserts = (upsertedByTable.user_custom_readings ?? []) as Array<{ id: string }>;
    expect(customUpserts.map((r) => r.id)).toContain("read-vocab-jp-keep");
    expect(deletedByTable.user_custom_readings).toEqual(["read-vocab-jp-stale"]);

    // 2) garden_blooms upsert preserved planted_at
    const bloomUpserts = (upsertedByTable.garden_blooms ?? []) as Array<{
      id: string;
      planted_at?: string | null;
    }>;
    expect(bloomUpserts).toHaveLength(1);
    expect(bloomUpserts[0].planted_at).toBe("2026-12-01T10:00:00.000Z");
  });

  it("preserves 00:00–03:59 progress when yesterday was completed via Start tomorrow early", async () => {
    const { isMisfiledPreGraceEffortRow, selectCloudDailyEffort } = await import(
      "@/lib/supabase/sync"
    );
    const rows = [
      {
        study_date: "2026-11-29",
        effort_points: 300,
        daily_stage_awarded: true,
        updated_at: "2026-11-29T02:00:00.000Z", // 23:00 BRT on Nov 28 (Start tomorrow early)
      },
      {
        study_date: "2026-11-30",
        effort_points: 150,
        daily_stage_awarded: false,
        updated_at: "2026-11-30T03:30:00.000Z", // 00:30 BRT on Nov 30
      },
    ];
    expect(isMisfiledPreGraceEffortRow(rows[1], rows[0], "2026-11-30")).toBe(false);
    const selected = selectCloudDailyEffort(rows, new Date("2026-11-30T03:45:00.000Z"));
    expect(selected).toEqual({
      studyDate: "2026-11-30",
      effortPoints: 150,
      dailyStageAwarded: false,
    });
  });

  it("rethrows transient pre-merge SELECT errors, merges koreader/_orchard and same-day studyStreamLock, and guards replayOfflineMutation", async () => {
    const {
      isMissingColumnError,
      isMissingRelationError,
      replayOfflineMutation,
      upsertUserSettings,
    } = await import("@/lib/supabase/sync");

    expect(
      isMissingColumnError(
        { message: 'column "secondary_planted_at" of relation "garden_active" does not exist' },
        "planted_at"
      )
    ).toBe(false);
    expect(
      isMissingColumnError(
        { message: 'column "planted_at" of relation "garden_active" does not exist' },
        "planted_at"
      )
    ).toBe(true);
    expect(
      isMissingRelationError({
        message: 'column "foo" of relation "bar" does not exist',
      })
    ).toBe(false);

    const baseSettings = {
      theme: "dark" as const,
      uiLocale: "en" as const,
      showAllLang: true,
      autoGuidedKanji: true,
      tripModeStartedAt: null,
      essayCredits: 1,
      essayNextCreditAt: "2026-12-20T00:00:00Z",
      lastDocsSyncedAt: null,
    };

    const failingSelectDb = {
      from: () => ({
        select: () => ({
          eq: () => ({
            maybeSingle: async () => ({
              data: null,
              error: { code: "57014", message: "statement timeout" },
            }),
          }),
        }),
        update: () => {
          throw new Error("should not update when pre-merge read fails");
        },
      }),
    } as unknown as import("@supabase/supabase-js").SupabaseClient;

    await expect(
      upsertUserSettings(failingSelectDb, "user-1", baseSettings, ["study_calendar"])
    ).rejects.toEqual({ code: "57014", message: "statement timeout" });

    // Pre-merge koreader_sync_settings preserves _orchard, studyStreamLock merges same-day scopes,
    // and studyCalendarDelta keeps sibling devices' tracked time intact.
    const updates: Array<Record<string, unknown>> = [];
    const mergeDb = {
      from: () => ({
        select: () => ({
          eq: () => ({
            maybeSingle: async () => ({
              data: {
                koreader_sync_settings: {
                  enabled: true,
                  languages: ["fr"],
                  _orchard: {
                    active: {
                      PT: {
                        speciesId: "jabuticaba",
                        language: "PT",
                        stage: 1,
                        effortInStage: 4,
                        plantedAt: "2026-12-10T00:00:00Z",
                      },
                    },
                    harvests: [],
                  },
                },
                saved_for_later: {
                  streamLock: { date: "2026-12-15", JP: 1000 },
                },
                study_calendar: {
                  "2026-12-15": {
                    effortPoints: 100,
                    cardsReviewed: 5,
                    timeSeconds: { study: 300 },
                    timeByDevice: { d_other: { study: 300 } },
                    activities: [
                      { id: "read:story-a", kind: "read", language: "JP", title: "A" },
                      { id: "read:story-b", kind: "read", language: "FR", title: "B" },
                    ],
                  },
                },
              },
              error: null,
            }),
          }),
        }),
        update: (row: Record<string, unknown>) => {
          updates.push(row);
          return {
            eq: () => ({ select: async () => ({ data: [{ user_id: "user-1" }], error: null }) }),
          };
        },
      }),
    } as unknown as import("@supabase/supabase-js").SupabaseClient;

    await upsertUserSettings(
      mergeDb,
      "user-1",
      {
        ...baseSettings,
        koreaderSync: { enabled: true, languages: ["fr", "es"] },
        studyStreamLock: { date: "2026-12-15", FR: 2000 },
        studyCalendar: {},
      },
      ["koreader_sync_settings", "saved_for_later", "study_calendar"],
      {
        koreaderSettingsField: "koreaderSync",
        savedForLaterField: "studyStreamLock",
        studyCalendarDelta: {
          date: "2026-12-15",
          removeActivityId: "read:story-a",
          revertRep: { effortDelta: 20, cardsDelta: 1 },
        },
      }
    );
    expect(updates).toHaveLength(1);
    const ks = updates[0].koreader_sync_settings as Record<string, unknown>;
    expect(ks.languages).toEqual(["fr", "es"]);
    expect(ks._orchard).toBeDefined();
    expect((updates[0].saved_for_later as { streamLock: unknown }).streamLock).toEqual({
      date: "2026-12-15",
      JP: 1000,
      FR: 2000,
    });
    const mergedDay = (
      updates[0].study_calendar as Record<
        string,
        {
          effortPoints: number;
          cardsReviewed: number;
          timeByDevice?: Record<string, unknown>;
          activities?: Array<{ id: string }>;
        }
      >
    )["2026-12-15"];
    expect(mergedDay.effortPoints).toBe(80);
    expect(mergedDay.cardsReviewed).toBe(4);
    expect(mergedDay.timeByDevice).toEqual({ d_other: { study: 300 } });
    expect(mergedDay.activities?.map((a) => a.id)).toEqual(["read:story-b"]);

    // Cross-account mutation is skipped without touching DB
    const touched: string[] = [];
    const trackingDb = {
      from: (table: string) => {
        touched.push(table);
        throw new Error("unexpected db call");
      },
    } as unknown as import("@supabase/supabase-js").SupabaseClient;

    await replayOfflineMutation(trackingDb, "user-a", {
      id: "m-other",
      createdAt: "2026-12-15T00:00:00Z",
      userId: "user-b",
      kind: "delete_review",
      itemId: "card-1",
    });
    expect(touched).toEqual([]);

    await expect(
      replayOfflineMutation(trackingDb, "user-a", {
        id: "m-unknown",
        createdAt: "2026-12-15T00:00:00Z",
        kind: "future_kind",
      } as unknown as import("@/lib/storage/offline-queue").OfflineMutation)
    ).rejects.toThrow("Unknown offline mutation kind");
  });
});
