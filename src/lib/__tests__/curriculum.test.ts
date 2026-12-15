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
  it("contains all 107 syllabus units (textbooks + Kana) with unique IDs", () => {
    expect(CURRICULUM_UNITS).toHaveLength(107);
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
    expect(SEED_STUDY_ITEMS.length).toBeGreaterThanOrEqual(3450);
  });

  it("populates every syllabus unit across MNN L1–L50, BKB L1–L22, and Défi 1–3 U9", () => {
    const counts = new Map<string, number>();
    const vocabCounts = new Map<string, number>();
    const grammarCounts = new Map<string, number>();
    const kanjiCounts = new Map<string, number>();

    for (const item of SEED_STUDY_ITEMS) {
      counts.set(item.unitId, (counts.get(item.unitId) ?? 0) + 1);
      if (item.exerciseType === "vocab" || item.exerciseType === "kanji_read") {
        vocabCounts.set(item.unitId, (vocabCounts.get(item.unitId) ?? 0) + 1);
      } else if (item.exerciseType === "kanji") {
        kanjiCounts.set(item.unitId, (kanjiCounts.get(item.unitId) ?? 0) + 1);
      } else {
        grammarCounts.set(item.unitId, (grammarCounts.get(item.unitId) ?? 0) + 1);
      }
    }

    // Zero empty units across the entire catalog
    for (const unit of CURRICULUM_UNITS) {
      expect(counts.get(unit.id) ?? 0, `Unit ${unit.id} missing items`).toBeGreaterThanOrEqual(1);
    }

    // Every MNN lesson L1–L50 has complete extracted vocabulary (>= 15 words/lesson)
    for (let lesson = 1; lesson <= 50; lesson++) {
      expect(
        vocabCounts.get(`mnn-${lesson}`) ?? 0,
        `MNN L${lesson} missing full vocab`
      ).toBeGreaterThanOrEqual(15);
    }

    // MNN I L1–L24 grammar enrichment (>= 2 grammar/speaking items each)
    for (let lesson = 1; lesson <= 24; lesson++) {
      expect(
        grammarCounts.get(`mnn-${lesson}`) ?? 0,
        `MNN L${lesson} missing enriched grammar coverage`
      ).toBeGreaterThanOrEqual(2);
    }

    // MNN II L35–L50 full grammar/speaking coverage (>= 4 items each)
    for (let lesson = 35; lesson <= 50; lesson++) {
      expect(
        grammarCounts.get(`mnn-${lesson}`) ?? 0,
        `MNN L${lesson} missing full grammar coverage`
      ).toBeGreaterThanOrEqual(4);
    }

    // Every BKB lesson L1–L22 has exact kanji (>= 10) AND full intro + empty-box vocab (>= 35)
    for (let lesson = 1; lesson <= 22; lesson++) {
      expect(
        kanjiCounts.get(`bkb-${lesson}`) ?? 0,
        `BKB L${lesson} missing kanji`
      ).toBeGreaterThanOrEqual(10);
      expect(
        vocabCounts.get(`bkb-${lesson}`) ?? 0,
        `BKB L${lesson} missing intro/box vocab`
      ).toBeGreaterThanOrEqual(35);
    }

    // Défi 3 U8–U9 rich grammar & speaking coverage
    for (const unitId of ["defi-3-8", "defi-3-9"]) {
      expect(
        grammarCounts.get(unitId) ?? 0,
        `${unitId} missing full grammar/speaking coverage`
      ).toBeGreaterThanOrEqual(5);
    }

    // Every Défi unit (Défi 1 U1 – Défi 3 U9) has >= 2 listening cards;
    // Défi 3 (U1–U9) has article-extracted FR vocabulary pinned to exact lesson spreads
    const defiUnits = CURRICULUM_UNITS.filter((u) => u.track === "defi");
    for (const unit of defiUnits) {
      if (unit.id.startsWith("defi-3-")) {
        expect(
          vocabCounts.get(unit.id) ?? 0,
          `${unit.id} missing article-extracted Défi 3 vocabulary`
        ).toBeGreaterThanOrEqual(15);
      }
      const listenCount = SEED_STUDY_ITEMS.filter(
        (i) => i.unitId === unit.id && i.exerciseType === "listen"
      ).length;
      expect(
        listenCount,
        `${unit.id} missing enriched FR listening coverage`
      ).toBeGreaterThanOrEqual(2);
    }

    const frVocab = SEED_STUDY_ITEMS.filter(
      (i) => i.language === "FR" && i.exerciseType === "vocab"
    );
    expect(frVocab.length).toBeGreaterThanOrEqual(180);
    for (const item of frVocab) {
      expect(
        typeof item.defiSubLessonIndex,
        `${item.id} should be pinned to a specific Défi lesson spread`
      ).toBe("number");
    }
  });

  it("sources write cards exclusively from Basic Kanji Book (251) and Kana (92) and backs every character with KanjiVG geometry", () => {
    const writeItems = SEED_STUDY_ITEMS.filter((i) => i.exerciseType === "kanji");
    expect(writeItems).toHaveLength(343);
    const bkbWrite = writeItems.filter((i) => i.unitId.startsWith("bkb-"));
    const kanaWrite = writeItems.filter((i) => i.unitId.startsWith("kana-"));
    expect(bkbWrite).toHaveLength(251);
    expect(kanaWrite).toHaveLength(92);
    for (const item of writeItems) {
      expect(
        item.unitId.startsWith("bkb-") || item.unitId.startsWith("kana-"),
        `Unexpected write card source: ${item.id} (${item.unitId})`
      ).toBe(true);
      const payload = item.payload as KanjiPayload;
      expect(
        KANJI_GEOMETRIES[payload.targetKanji],
        `Missing KanjiVG geometry for ${payload.targetKanji} (${item.id})`
      ).toBeDefined();
    }
  });

  it("starts brand-new visitors with a clean blank slate (empty garden & all lessons unchecked)", () => {
    expect(INITIAL_GARDEN_BLOOMS).toEqual([]);
    for (const unit of CURRICULUM_UNITS) {
      expect(INITIAL_UNIT_STATES[unit.id]).toBe("locked");
    }
  });
});
