import { describe, expect, it } from "vitest";
import {
  decodeSavedForLaterFromDb,
  encodeSavedForLaterForDb,
  removePinnedDeskItemState,
  sanitizePinnedDeskItems,
  togglePinnedDeskItemState,
} from "@/lib/saved-for-later";
import { createBackupPayload, parseBackupPayload } from "@/lib/backup";
import type { NookStoreState } from "@/types/nook";

function makeBaseState(): NookStoreState {
  return {
    unitStates: {},
    reviewStates: {},
    dailyEffort: {
      studyDate: "2026-12-29",
      effortPoints: 0,
      dailyStageAwarded: false,
    },
    gardenActive: {
      speciesId: "sakura",
      language: "JP",
      stage: 0,
    },
    gardenBlooms: [],
    compositions: [],
    settings: {
      theme: "light",
      showAllLang: true,
      autoGuidedKanji: false,
      tripModeStartedAt: null,
      essayCredits: 2,
      essayNextCreditAt: "2027-01-05T12:00:00Z",
      lastDocsSyncedAt: null,
    },
    extraItems: [],
  };
}

describe("Desk pinning (Watch & Read)", () => {
  it("sanitizes, trims, deduplicates, and caps pinnedDeskItems", () => {
    expect(sanitizePinnedDeskItems(null)).toBeUndefined();
    expect(sanitizePinnedDeskItems({})).toBeUndefined();
    expect(sanitizePinnedDeskItems({ watch: ["", "  "], read: [] })).toBeUndefined();

    expect(
      sanitizePinnedDeskItems({
        watch: [" vid-1 ", "vid-2", "vid-1", 42],
        read: [" read-a", "read-a"],
      })
    ).toEqual({
      watch: ["vid-1", "vid-2"],
      read: ["read-a"],
    });

    const overCap = Array.from({ length: 65 }, (_, i) => `v-${i}`);
    expect(sanitizePinnedDeskItems({ watch: overCap })?.watch).toHaveLength(50);
  });

  it("toggles pinned items newest-first without disturbing the other shelf", () => {
    let pins = togglePinnedDeskItemState(undefined, "watch", "vid-1");
    expect(pins).toEqual({ watch: ["vid-1"] });

    pins = togglePinnedDeskItemState(pins, "watch", "vid-2");
    expect(pins).toEqual({ watch: ["vid-2", "vid-1"] });

    pins = togglePinnedDeskItemState(pins, "read", "tadoku-1");
    expect(pins).toEqual({ watch: ["vid-2", "vid-1"], read: ["tadoku-1"] });

    pins = togglePinnedDeskItemState(pins, "watch", "vid-2");
    expect(pins).toEqual({ watch: ["vid-1"], read: ["tadoku-1"] });

    pins = togglePinnedDeskItemState(pins, "watch", "vid-1");
    expect(pins).toEqual({ read: ["tadoku-1"] });

    pins = togglePinnedDeskItemState(pins, "read", "tadoku-1");
    expect(pins).toBeUndefined();
  });

  it("auto-unpins on removal and reports changed=false when item is not pinned", () => {
    const initial = { watch: ["vid-1", "vid-2"], read: ["book-1"] };

    const unchanged = removePinnedDeskItemState(initial, "watch", "missing-id");
    expect(unchanged.changed).toBe(false);
    expect(unchanged.next).toBe(initial);

    const removedWatch = removePinnedDeskItemState(initial, "watch", "vid-1");
    expect(removedWatch.changed).toBe(true);
    expect(removedWatch.next).toEqual({ watch: ["vid-2"], read: ["book-1"] });

    const removedRead = removePinnedDeskItemState(removedWatch.next, "read", "book-1");
    expect(removedRead.changed).toBe(true);
    expect(removedRead.next).toEqual({ watch: ["vid-2"] });

    const removedLast = removePinnedDeskItemState(removedRead.next, "watch", "vid-2");
    expect(removedLast.changed).toBe(true);
    expect(removedLast.next).toBeUndefined();
  });

  it("round-trips pinnedDeskItems inside user_settings.saved_for_later packing", () => {
    const encoded = encodeSavedForLaterForDb(
      { date: "2026-12-29", ids: ["card-1"] },
      { "ALL|2026-12-29": "card-2" },
      undefined,
      ["deleted-1"],
      undefined,
      undefined,
      { watch: ["watch-1rgEfoVqhzE"], read: ["gr-fr-1", "tadoku-l0-1"] }
    );
    expect(encoded.pinnedDesk).toEqual({
      watch: ["watch-1rgEfoVqhzE"],
      read: ["gr-fr-1", "tadoku-l0-1"],
    });

    const decoded = decodeSavedForLaterFromDb(encoded);
    expect(decoded.savedForLater).toEqual({ date: "2026-12-29", ids: ["card-1"] });
    expect(decoded.pinnedStudyCards).toEqual({ "ALL|2026-12-29": "card-2" });
    expect(decoded.deletedItemIds).toEqual(["deleted-1"]);
    expect(decoded.pinnedDeskItems).toEqual({
      watch: ["watch-1rgEfoVqhzE"],
      read: ["gr-fr-1", "tadoku-l0-1"],
    });

    const legacyDecoded = decodeSavedForLaterFromDb({ date: "2026-12-29", ids: ["a"] });
    expect("pinnedDeskItems" in legacyDecoded).toBe(false);
  });

  it("preserves and sanitizes pinnedDeskItems across backup export and restore", () => {
    const base = makeBaseState();
    base.settings.pinnedDeskItems = {
      watch: ["vid-a", "vid-b"],
      read: ["read-x"],
    };
    const payload = createBackupPayload(base, new Date("2026-12-29T19:30:00.000Z"));
    const parsed = parseBackupPayload(JSON.stringify(payload), makeBaseState());
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    expect(parsed.state.settings.pinnedDeskItems).toEqual({
      watch: ["vid-a", "vid-b"],
      read: ["read-x"],
    });
  });
});
