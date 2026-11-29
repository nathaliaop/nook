import { describe, expect, it } from "vitest";
import {
  CURRICULUM_UNITS,
  INITIAL_GARDEN_BLOOMS,
  INITIAL_UNIT_STATES,
  SEED_STUDY_ITEMS,
} from "@/data/curriculum-seed";
import { KANJI_GEOMETRIES } from "@/lib/kanjivg";
import type { KanjiPayload } from "@/types/nook";

describe("Curriculum seed integrity & clean starting state", () => {
  it("contains all 92 textbook syllabus units with unique IDs", () => {
    expect(CURRICULUM_UNITS).toHaveLength(92);
    const ids = new Set(CURRICULUM_UNITS.map((u) => u.id));
    expect(ids.size).toBe(CURRICULUM_UNITS.length);
  });

  it("has zero duplicate study item IDs and valid unitId foreign keys", () => {
    const unitIds = new Set(CURRICULUM_UNITS.map((u) => u.id));
    const itemIds = new Set<string>();
    for (const item of SEED_STUDY_ITEMS) {
      expect(itemIds.has(item.id)).toBe(false);
      itemIds.add(item.id);
      expect(unitIds.has(item.unitId)).toBe(true);
    }
    expect(SEED_STUDY_ITEMS.length).toBeGreaterThanOrEqual(450);
  });

  it("populates every unlocked unit with at least 1 study item", () => {
    const counts = new Map<string, number>();
    for (const item of SEED_STUDY_ITEMS) {
      counts.set(item.unitId, (counts.get(item.unitId) ?? 0) + 1);
    }

    for (const unit of CURRICULUM_UNITS) {
      const status = INITIAL_UNIT_STATES[unit.id] ?? "locked";
      if (status !== "locked") {
        expect(counts.get(unit.id) ?? 0, `Unit ${unit.id} missing items`).toBeGreaterThanOrEqual(1);
      }
    }
  });

  it("backs every kanji card with official KanjiVG stroke geometry", () => {
    const kanjiItems = SEED_STUDY_ITEMS.filter((i) => i.exerciseType === "kanji");
    expect(kanjiItems.length).toBeGreaterThanOrEqual(170);
    for (const item of kanjiItems) {
      const payload = item.payload as KanjiPayload;
      expect(
        KANJI_GEOMETRIES[payload.targetKanji],
        `Missing KanjiVG geometry for ${payload.targetKanji} (${item.id})`
      ).toBeDefined();
    }
  });

  it("starts with a clean empty garden while keeping studied lessons checked", () => {
    expect(INITIAL_GARDEN_BLOOMS).toEqual([]);
    expect(INITIAL_UNIT_STATES["mnn-33"]).toBe("sprint");
    expect(INITIAL_UNIT_STATES["mnn-1"]).toBe("maintenance");
    expect(INITIAL_UNIT_STATES["mnn-34"]).toBe("locked");
    expect(INITIAL_UNIT_STATES["bkb-16"]).toBe("sprint");
    expect(INITIAL_UNIT_STATES["bkb-17"]).toBe("locked");
    expect(INITIAL_UNIT_STATES["defi-3-6"]).toBe("sprint");
    expect(INITIAL_UNIT_STATES["defi-3-7"]).toBe("locked");
  });
});
