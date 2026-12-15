import { describe, expect, it } from "vitest";
import { SEED_STUDY_ITEMS } from "@/data/curriculum-seed";
import { isSameProductionAnswer } from "@/components/study/ProductionFeedbackCard";
import { buildLockedDefiItemIdSet } from "@/lib/defi-lessons";
import { KOREADER_UNIT_ID, READER_VOCAB_UNIT_ID } from "@/lib/koreader-study";
import {
  addSavedForLaterForDate,
  addSavedForLaterId,
  applySavedForLaterDelta,
  applySkippedStudyCardsDelta,
  decodeSavedForLaterFromDb,
  encodeSavedForLaterForDb,
  filterUnlockedSavedItems,
  getActiveSavedForLaterIds,
  getActiveSkippedStudyCards,
  parseSavedForLaterIds,
  removeSavedForLaterForDate,
  removeSavedForLaterId,
  sanitizePinnedStudyCards,
  sanitizeSavedForLaterState,
} from "@/lib/saved-for-later";

describe("Saved for later queue helpers", () => {
  it("parses valid JSON arrays while deduplicating and ignoring invalid values", () => {
    expect(parseSavedForLaterIds(null)).toEqual([]);
    expect(parseSavedForLaterIds("not json")).toEqual([]);
    expect(parseSavedForLaterIds("{}")).toEqual([]);
    expect(parseSavedForLaterIds(JSON.stringify(["a", "", "b", "a", 42, "c"]))).toEqual([
      "a",
      "b",
      "c",
    ]);
  });

  it("adds and removes item IDs immutably without duplicates", () => {
    const step1 = addSavedForLaterId([], "jp-speak-1");
    expect(step1).toEqual(["jp-speak-1"]);
    expect(addSavedForLaterId(step1, "jp-speak-1")).toBe(step1);

    const step2 = addSavedForLaterId(step1, "fr-listen-2");
    expect(step2).toEqual(["jp-speak-1", "fr-listen-2"]);

    const step3 = removeSavedForLaterId(step2, "jp-speak-1");
    expect(step3).toEqual(["fr-listen-2"]);
    expect(removeSavedForLaterId(step3, "missing")).toBe(step3);
  });

  it("scopes saved cards to the active study day and auto-folds back on the next study day", () => {
    const savedToday = addSavedForLaterForDate(undefined, "jp-speak-1", "2026-11-30");
    const withSecond = addSavedForLaterForDate(savedToday, "fr-speak-2", "2026-11-30");

    // Same study day -> cards stay in Saved queue
    expect(getActiveSavedForLaterIds(withSecond, "2026-11-30")).toEqual([
      "jp-speak-1",
      "fr-speak-2",
    ]);

    // Next study day -> automatically returns [] so cards rejoin the normal stream
    expect(getActiveSavedForLaterIds(withSecond, "2026-12-01")).toEqual([]);

    // Saving a new card on the next day discards stale IDs from yesterday
    const freshNextDay = addSavedForLaterForDate(withSecond, "jp-listen-3", "2026-12-01");
    expect(freshNextDay).toEqual({ date: "2026-12-01", ids: ["jp-listen-3"] });

    // Removing the last saved card clears the state cleanly
    expect(removeSavedForLaterForDate(freshNextDay, "jp-listen-3", "2026-12-01")).toBeUndefined();
  });

  it("sanitizes cloud/backup SavedForLaterState payloads", () => {
    expect(sanitizeSavedForLaterState({})).toBeUndefined();
    expect(sanitizeSavedForLaterState({ date: "bad-date", ids: ["a"] })).toBeUndefined();
    expect(sanitizeSavedForLaterState({ date: "2026-11-30", ids: [] })).toBeUndefined();
    expect(
      sanitizeSavedForLaterState({ date: "2026-11-30", ids: ["a", "b", "a", 123] })
    ).toEqual({ date: "2026-11-30", ids: ["a", "b"] });
  });

  it("encodes and decodes savedForLater and pinnedStudyCards together without losing backward compatibility", () => {
    const both = encodeSavedForLaterForDb(
      { date: "2026-12-02", ids: ["jp-1"] },
      { "ALL:all:stream": "fr-42", "JP:all:stream": "jp-99" }
    );
    expect(decodeSavedForLaterFromDb(both)).toEqual({
      savedForLater: { date: "2026-12-02", ids: ["jp-1"] },
      pinnedStudyCards: { "ALL:all:stream": "fr-42", "JP:all:stream": "jp-99" },
    });

    const pinnedOnly = encodeSavedForLaterForDb(undefined, {
      "ALL:all:stream": "mnn-33-transform-1",
    });
    expect(decodeSavedForLaterFromDb(pinnedOnly)).toEqual({
      savedForLater: undefined,
      pinnedStudyCards: { "ALL:all:stream": "mnn-33-transform-1" },
    });

    // Legacy { date, ids } rows still decode cleanly
    expect(decodeSavedForLaterFromDb({ date: "2026-12-02", ids: ["a"] })).toEqual({
      savedForLater: { date: "2026-12-02", ids: ["a"] },
      pinnedStudyCards: undefined,
    });

    expect(sanitizePinnedStudyCards({ "": "x", ok: "card-1", bad: 123 })).toEqual({
      ok: "card-1",
    });

    const withPriority = encodeSavedForLaterForDb(
      { date: "2026-12-06", ids: ["jp-1"] },
      { "ALL:all:stream": "fr-42" },
      "defi-2:1"
    );
    expect(decodeSavedForLaterFromDb(withPriority)).toEqual({
      savedForLater: { date: "2026-12-06", ids: ["jp-1"] },
      pinnedStudyCards: { "ALL:all:stream": "fr-42" },
      priorityLessonId: "defi-2:1",
    });

    // Invalid priorityLessonId values are stripped cleanly
    const invalidPriority = encodeSavedForLaterForDb(undefined, undefined, "bad id / !!");
    expect(decodeSavedForLaterFromDb(invalidPriority)).toEqual({
      savedForLater: undefined,
      pinnedStudyCards: undefined,
    });
  });

  it("detects identical production answers to hide redundant Another way inset boxes", () => {
    expect(
      isSameProductionAnswer(
        "田中さんはあした少し遅れると言っていました。",
        "田中さんはあした少し遅れると言っていました。",
        "JP"
      )
    ).toBe(true);
    expect(
      isSameProductionAnswer(
        "田中さんはあした少し遅れると言っていました",
        "田中さんはあした少し遅れると言っていました。",
        "JP"
      )
    ).toBe(true);
    expect(
      isSameProductionAnswer(
        "Bien que l'anglais soit utile, on trouve du contenu dans plusiers langues.",
        "Bien que l'anglais soit utile, on trouve du contenu dans plusieurs langues.",
        "FR"
      )
    ).toBe(false);
    expect(
      isSameProductionAnswer(
        "Bien que l’anglais soit utile, on trouve du contenu dans plusieurs langues",
        "Bien que l'anglais soit utile, on trouve du contenu dans plusieurs langues.",
        "FR"
      )
    ).toBe(true);
  });

  it("hides saved cards from unchecked lessons and unchecked Défi sub-lessons", () => {
    const mnnUnlocked = SEED_STUDY_ITEMS.find((i) => i.unitId === "mnn-26")!;
    const mnnLocked = SEED_STUDY_ITEMS.find((i) => i.unitId === "mnn-27")!;
    const defiUnitItems = SEED_STUDY_ITEMS.filter((i) => i.unitId === "defi-3-6");
    const unitStates = {
      "mnn-26": "sprint" as const,
      "mnn-27": "locked" as const,
      "defi-3-6": "sprint" as const,
    };
    const defiUnlockedLessons = { "defi-3-6": [0] };
    const lockedDefiIds = buildLockedDefiItemIdSet(
      SEED_STUDY_ITEMS,
      unitStates,
      defiUnlockedLessons
    );
    const defiUnlockedItem = defiUnitItems.find((i) => !lockedDefiIds.has(i.id))!;
    const defiLockedItem = defiUnitItems.find((i) => lockedDefiIds.has(i.id))!;

    const visible = filterUnlockedSavedItems({
      savedIds: [mnnUnlocked.id, mnnLocked.id, defiUnlockedItem.id, defiLockedItem.id],
      allItems: SEED_STUDY_ITEMS,
      unitStates,
      defiUnlockedLessons,
      langFilter: "ALL",
    });

    expect(visible.map((i) => i.id)).toEqual([mnnUnlocked.id, defiUnlockedItem.id]);

    const frOnly = filterUnlockedSavedItems({
      savedIds: [mnnUnlocked.id, defiUnlockedItem.id],
      allItems: SEED_STUDY_ITEMS,
      unitStates,
      defiUnlockedLessons,
      langFilter: "FR",
    });
    expect(frOnly.map((i) => i.id)).toEqual([defiUnlockedItem.id]);
  });

  it("keeps saved KOReader and Desk Read vocab cards visible without unitStates entries", () => {
    const koreaderItem = {
      id: "koreader:123",
      unitId: KOREADER_UNIT_ID,
      language: "FR" as const,
      exerciseType: "vocab" as const,
      isQuickEligible: true,
      payload: {
        word: "flâner",
        reading: "",
        meaning: "to stroll",
        contextSentence: "",
        exampleSentence: "",
        exampleEnglish: "",
      },
      koreaderMeta: { bcp47: "fr", book: "Le Petit Prince", lookedUpAt: "2026-12-10T00:00:00Z", definitions: [] },
    };
    const readerItem = {
      id: "read-vocab-jp-1",
      unitId: READER_VOCAB_UNIT_ID,
      language: "JP" as const,
      exerciseType: "vocab" as const,
      isQuickEligible: true,
      payload: {
        word: "散歩",
        reading: "さんぽ",
        meaning: "a walk",
        contextSentence: "",
        exampleSentence: "",
        exampleEnglish: "",
      },
    };

    const visible = filterUnlockedSavedItems({
      savedIds: [koreaderItem.id, readerItem.id],
      allItems: [koreaderItem, readerItem],
      unitStates: {},
      langFilter: "ALL",
    });
    expect(visible.map((i) => i.id)).toEqual([koreaderItem.id, readerItem.id]);

    const jpOnly = filterUnlockedSavedItems({
      savedIds: [koreaderItem.id, readerItem.id],
      allItems: [koreaderItem, readerItem],
      unitStates: {},
      langFilter: "JP",
    });
    expect(jpOnly.map((i) => i.id)).toEqual([readerItem.id]);
  });

  it("encodes, decodes, expires, and delta-merges skippedStudyCards and savedForLater", () => {
    const encoded = encodeSavedForLaterForDb(
      { date: "2026-12-15", ids: ["jp-1"] },
      undefined,
      undefined,
      undefined,
      undefined,
      {
        "jp-2": { until: 2000, studyDate: "2026-12-15" },
        "fr-3": { until: 500, studyDate: "2026-12-15", lockedForDay: true },
        "old-4": { until: 9999, studyDate: "2026-12-14", lockedForDay: true },
      }
    );
    const decoded = decodeSavedForLaterFromDb(encoded);
    expect(decoded.skippedStudyCards).toEqual({
      "jp-2": { until: 2000, studyDate: "2026-12-15" },
      "fr-3": { until: 500, studyDate: "2026-12-15", lockedForDay: true },
      "old-4": { until: 9999, studyDate: "2026-12-14", lockedForDay: true },
    });

    // At nowMs=1000 on 2026-12-15: jp-2 is active (until>1000), fr-3 is active (lockedForDay), old-4 expired (prior date)
    expect(
      Object.keys(getActiveSkippedStudyCards(decoded.skippedStudyCards, 1000, "2026-12-15"))
    ).toEqual(["jp-2", "fr-3"]);
    // At nowMs=3000 on 2026-12-15: jp-2 snooze elapsed, only lockedForDay fr-3 stays skipped
    expect(
      Object.keys(getActiveSkippedStudyCards(decoded.skippedStudyCards, 3000, "2026-12-15"))
    ).toEqual(["fr-3"]);

    // Delta-merge savedForLater adds without dropping existing cloud IDs, and removes cleanly
    const afterAdd = applySavedForLaterDelta(
      { date: "2026-12-15", ids: ["card-a"] },
      { date: "2026-12-15", add: "card-b" }
    );
    expect(afterAdd).toEqual({ date: "2026-12-15", ids: ["card-a", "card-b"] });
    const afterRemove = applySavedForLaterDelta(afterAdd, {
      date: "2026-12-15",
      remove: "card-a",
    });
    expect(afterRemove).toEqual({ date: "2026-12-15", ids: ["card-b"] });

    // Delta-merge skippedStudyCards upserts and removes without clobbering sibling skipped cards
    const afterSkipDelta = applySkippedStudyCardsDelta(
      { "card-x": { until: 5000, studyDate: "2026-12-15" } },
      {
        upsert: { "card-y": { until: 6000, studyDate: "2026-12-15", lockedForDay: true } },
      }
    );
    expect(afterSkipDelta).toEqual({
      "card-x": { until: 5000, studyDate: "2026-12-15" },
      "card-y": { until: 6000, studyDate: "2026-12-15", lockedForDay: true },
    });
    expect(applySkippedStudyCardsDelta(afterSkipDelta, { remove: ["card-x"] })).toEqual({
      "card-y": { until: 6000, studyDate: "2026-12-15", lockedForDay: true },
    });
  });
});
