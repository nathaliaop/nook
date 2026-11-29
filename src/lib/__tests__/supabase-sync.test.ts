import { describe, expect, it } from "vitest";
import { createInitialReviewState } from "@/lib/fsrs";
import {
  createUuid,
  isUuid,
  mapDbReviewRowToState,
  mapStateToDbReviewRow,
  mergeCatalogItems,
  mergeCatalogUnits,
} from "@/lib/supabase/sync";
import type { CurriculumUnit, StudyItem } from "@/types/nook";

describe("Supabase cloud sync mappers", () => {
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
    expect(restored.fsrsCard.due).toBeInstanceOf(Date);
    expect(restored.fsrsCard.due.toISOString()).toBe(now.toISOString());
  });

  it("merges remote Supabase catalog updates cleanly over bundled seed items", () => {
    const bundledUnits: CurriculumUnit[] = [
      { id: "mnn-33", track: "mnn", language: "JP", sortOrder: 33, code: "L33", title: "Old" },
    ];
    const remoteUnits: CurriculumUnit[] = [
      { id: "mnn-33", track: "mnn", language: "JP", sortOrder: 33, code: "L33", title: "Updated" },
      { id: "mnn-35", track: "mnn", language: "JP", sortOrder: 35, code: "L35", title: "Conditionals" },
    ];
    const mergedUnits = mergeCatalogUnits(bundledUnits, remoteUnits);
    expect(mergedUnits).toHaveLength(2);
    expect(mergedUnits.find((u) => u.id === "mnn-33")?.title).toBe("Updated");

    const bundledItems: StudyItem[] = [
      {
        id: "a",
        unitId: "mnn-33",
        language: "JP",
        exerciseType: "vocab",
        isQuickEligible: true,
        payload: {
          word: "守る",
          reading: "まもる",
          meaning: "to obey",
          contextSentence: "",
          exampleSentence: "",
          exampleEnglish: "",
        },
      },
    ];
    const remoteItems: StudyItem[] = [
      {
        ...bundledItems[0],
        id: "b",
      },
    ];
    expect(mergeCatalogItems(bundledItems, remoteItems).map((i) => i.id)).toEqual(["a", "b"]);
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
});
