import { describe, expect, it } from "vitest";
import { SEED_STUDY_ITEMS } from "@/data/curriculum-seed";
import { CURRICULUM_UNITS } from "@/data/curriculum-units";
import {
  buildDefiItemStatusMap,
  decodeDefiVocabPrepFromDb,
  encodeDefiVocabPrepForDb,
  sanitizeDefiLessonIndexMap,
} from "@/lib/defi-lessons";
import { buildStudyQueueDetailed } from "@/lib/fsrs";
import {
  applyStudyStreamLock,
  isLanguageNewCardsLocked,
  isStudyFilterNewCardsFullyLocked,
} from "@/lib/saved-for-later";
import {
  applyStudyCalendarDelta,
  mergeStudyCalendarLogs,
  recordStudyCalendarEffort,
} from "@/lib/study-calendar";
import { upsertUserSettings } from "@/lib/supabase/sync";
import type { StudyCalendarLog, UserSettings } from "@/types/nook";

describe("cross-device study queue finish consistency", () => {
  it("freezes new cards under studyStreamLock for ALL and per-language scopes and unlocks next day", () => {
    const today = "2026-12-23";
    const tomorrow = "2026-12-24";
    const lockTs = Date.parse("2026-12-23T15:05:32.864Z");

    const allLock = applyStudyStreamLock(undefined, today, "ALL", lockTs);
    expect(isStudyFilterNewCardsFullyLocked(allLock, today, "ALL")).toBe(true);
    expect(isStudyFilterNewCardsFullyLocked(allLock, today, "JP")).toBe(true);
    expect(isStudyFilterNewCardsFullyLocked(allLock, today, "FR")).toBe(true);
    expect(isLanguageNewCardsLocked(allLock, today, "JP")).toBe(true);
    expect(isLanguageNewCardsLocked(allLock, today, "FR")).toBe(true);
    expect(isLanguageNewCardsLocked(allLock, today, null)).toBe(true);

    // Next day automatically clears the new-card lock
    expect(isStudyFilterNewCardsFullyLocked(allLock, tomorrow, "ALL")).toBe(false);
    expect(isLanguageNewCardsLocked(allLock, tomorrow, "JP")).toBe(false);

    // Per-language JP lock blocks JP new cards while leaving FR unlocked
    const jpOnlyLock = applyStudyStreamLock(undefined, today, "JP", lockTs);
    expect(isStudyFilterNewCardsFullyLocked(jpOnlyLock, today, "JP")).toBe(true);
    expect(isStudyFilterNewCardsFullyLocked(jpOnlyLock, today, "FR")).toBe(false);
    expect(isStudyFilterNewCardsFullyLocked(jpOnlyLock, today, "ALL")).toBe(false);

    const sampleItems = [
      SEED_STUDY_ITEMS.find((i) => i.language === "JP" && i.unitId === "mnn-33")!,
      SEED_STUDY_ITEMS.find((i) => i.language === "FR" && i.unitId === "defi-3-6")!,
    ];
    const unitStates = { "mnn-33": "sprint" as const, "defi-3-6": "sprint" as const };

    const allLockedQueue = buildStudyQueueDetailed({
      units: CURRICULUM_UNITS,
      unitStates,
      items: sampleItems,
      reviewStates: {},
      langFilter: "ALL",
      maxNewCards: 5,
      effectiveStudyDate: today,
      now: new Date("2026-12-23T16:47:00Z"),
      getLockedAtMs: () => lockTs,
      isNewCardLocked: (lang) => isLanguageNewCardsLocked(allLock, today, lang),
    });
    expect(allLockedQueue.queue).toEqual([]);

    const jpLockedAllQueue = buildStudyQueueDetailed({
      units: CURRICULUM_UNITS,
      unitStates,
      items: sampleItems,
      reviewStates: {},
      langFilter: "ALL",
      maxNewCards: 5,
      effectiveStudyDate: today,
      now: new Date("2026-12-23T16:47:00Z"),
      getLockedAtMs: (lang) => (lang === "JP" ? lockTs : null),
      isNewCardLocked: (lang) => isLanguageNewCardsLocked(jpOnlyLock, today, lang),
    });
    expect(jpLockedAllQueue.queue.map((i) => i.language)).toEqual(["FR"]);
  });

  it("unions concurrent multi-device newCardIds instead of undercounting via Math.max, supports undo, and prunes old IDs", () => {
    const today = "2026-12-23";
    const oldDay = "2026-12-10";

    // Both devices start at 10 synced new cards, then each introduces a distinct 11th card before syncing.
    const base: StudyCalendarLog = {
      [oldDay]: {
        effortPoints: 100,
        cardsReviewed: 20,
        newCards: { regular: 2 },
        newCardIds: { regular: ["old-1", "old-2"] },
      },
      [today]: {
        effortPoints: 50,
        cardsReviewed: 10,
        newCards: { regular: 2 },
        newCardIds: { regular: ["card-1", "card-2"] },
      },
    };

    const deviceA = recordStudyCalendarEffort(base, today, {
      effortPoints: 60,
      cardsDelta: 1,
      language: "JP",
      newCards: { regular: 3 },
      newCardItem: { kind: "regular", itemId: "card-a" },
    });
    const deviceB = recordStudyCalendarEffort(base, today, {
      effortPoints: 60,
      cardsDelta: 1,
      language: "FR",
      newCards: { regular: 3 },
      newCardItem: { kind: "regular", itemId: "card-b" },
    });

    // Old newCardIds (>7 days ago) are pruned while numeric counts remain intact
    expect(deviceA[oldDay]?.newCardIds).toBeUndefined();
    expect(deviceA[oldDay]?.newCards).toEqual({ regular: 2 });

    // Merging deviceA (3) + deviceB (3) unions IDs -> 4 unique new cards (no lost increment!)
    const merged = mergeStudyCalendarLogs(deviceA, deviceB);
    expect(merged[today]?.newCardIds?.regular).toEqual(["card-1", "card-2", "card-a", "card-b"]);
    expect(merged[today]?.newCards?.regular).toBe(4);

    // Same card reviewed offline on both devices deduplicates cleanly
    const dupMerged = mergeStudyCalendarLogs(deviceA, deviceA);
    expect(dupMerged[today]?.newCards?.regular).toBe(3);

    // Undo removes card-b from newCardIds and decrements newCards.regular back to 3
    const reverted = applyStudyCalendarDelta(merged, {
      date: today,
      revertRep: {
        effortDelta: 10,
        cardsDelta: 1,
        newCardKind: "regular",
        itemId: "card-b",
      },
    });
    expect(reverted[today]?.newCardIds?.regular).toEqual(["card-1", "card-2", "card-a"]);
    expect(reverted[today]?.newCards?.regular).toBe(3);
  });

  it("packs defiUnlockedLessons and defiSprintLessons into defi_vocab_prep_lessons when defi_unlocked_lessons column is absent", async () => {
    const encoded = encodeDefiVocabPrepForDb(
      { "defi-3-7": [0] },
      { "defi-3-7": [0], "defi-3-6": [1, 2] },
      { "defi-3-6": [2] }
    );
    // Older clients using sanitizeDefiLessonIndexMap safely ignore metadata keys
    expect(sanitizeDefiLessonIndexMap(encoded)).toEqual({ "defi-3-7": [0] });

    const decoded = decodeDefiVocabPrepFromDb(encoded);
    expect(decoded.hasPackedDefiState).toBe(true);
    expect(decoded.defiVocabPrepLessons).toEqual({ "defi-3-7": [0] });
    expect(decoded.defiUnlockedLessons).toEqual({ "defi-3-7": [0], "defi-3-6": [1, 2] });
    expect(decoded.defiSprintLessons).toEqual({ "defi-3-6": [2] });

    // Verify defi37-cloze-1 (L2) stays locked when defiUnlockedLessons["defi-3-7"] = [0] is synced!
    const statusMap = buildDefiItemStatusMap(
      SEED_STUDY_ITEMS,
      { "defi-3-7": "vocab_prep" },
      decoded.defiUnlockedLessons,
      decoded.defiSprintLessons,
      decoded.defiVocabPrepLessons
    );
    expect(statusMap.get("defi3u7-l1-v-01")).toBe("vocab_prep");
    expect(statusMap.get("defi37-cloze-1")).toBe("locked");

    // Empty unlocked/sprint still emits packed marker so clearing partial unlocks syncs across devices
    const clearedEncoded = encodeDefiVocabPrepForDb(undefined, undefined, undefined);
    const clearedDecoded = decodeDefiVocabPrepFromDb(clearedEncoded);
    expect(clearedDecoded.hasPackedDefiState).toBe(true);
    expect(clearedDecoded.defiUnlockedLessons).toBeUndefined();
    expect(clearedDecoded.defiSprintLessons).toBeUndefined();

    // upsertUserSettings mirrors defi_unlocked_lessons partial writes into defi_vocab_prep_lessons
    // so stripping a missing defi_unlocked_lessons column still persists partial unlocks in Supabase.
    const updatePayloads: Array<Record<string, unknown>> = [];
    const fakeSupabase = {
      from: () => ({
        update: (payload: Record<string, unknown>) => {
          updatePayloads.push(payload);
          return {
            eq: () => ({
              select: async () => {
                if ("defi_unlocked_lessons" in payload) {
                  return {
                    data: null,
                    error: {
                      message:
                        'column "defi_unlocked_lessons" of relation "user_settings" does not exist',
                    },
                  };
                }
                return { data: [{ user_id: "u1" }], error: null };
              },
            }),
          };
        },
      }),
    };

    const settings: UserSettings = {
      theme: "dark",
      uiLocale: "pt",
      showAllLang: true,
      autoGuidedKanji: true,
      tripModeStartedAt: null,
      essayCredits: 1,
      essayNextCreditAt: "2026-12-30T00:00:00Z",
      lastDocsSyncedAt: null,
      defiUnlockedLessons: { "defi-3-7": [0] },
      defiVocabPrepLessons: { "defi-3-7": [0] },
    };

    await upsertUserSettings(
      fakeSupabase as unknown as Parameters<typeof upsertUserSettings>[0],
      "u1",
      settings,
      ["defi_unlocked_lessons"]
    );

    expect(updatePayloads.length).toBe(2);
    expect("defi_unlocked_lessons" in updatePayloads[0]).toBe(true);
    expect("defi_vocab_prep_lessons" in updatePayloads[0]).toBe(true);
    expect("defi_unlocked_lessons" in updatePayloads[1]).toBe(false);
    expect(decodeDefiVocabPrepFromDb(updatePayloads[1].defi_vocab_prep_lessons)).toEqual({
      defiVocabPrepLessons: { "defi-3-7": [0] },
      defiUnlockedLessons: { "defi-3-7": [0] },
      defiSprintLessons: undefined,
      hasPackedDefiState: true,
    });
  });
});
