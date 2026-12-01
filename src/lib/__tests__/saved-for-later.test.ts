import { describe, expect, it } from "vitest";
import { SEED_STUDY_ITEMS } from "@/data/curriculum-seed";
import { buildLockedDefiItemIdSet } from "@/lib/defi-lessons";
import {
  addSavedForLaterForDate,
  addSavedForLaterId,
  filterUnlockedSavedItems,
  getActiveSavedForLaterIds,
  parseSavedForLaterIds,
  removeSavedForLaterForDate,
  removeSavedForLaterId,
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
});
