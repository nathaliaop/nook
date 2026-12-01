import { beforeAll, describe, expect, it } from "vitest";
import { CURRICULUM_UNITS, SEED_STUDY_ITEMS } from "@/data/curriculum-seed";
import { GRADED_READINGS } from "@/data/graded-reading";
import { getLessonRecap } from "@/data/lesson-recaps";
import { EN_MESSAGES } from "@/i18n/en";
import { PT_MESSAGES } from "@/i18n/pt";
import {
  areGradedReadingPtOverlaysLoaded,
  areLessonRecapPtOverlaysLoaded,
  areStudyItemPtOverlaysLoaded,
  getGradedReadingPtOverlay,
  getLocalizationStats,
  localizeLessonRecap,
  localizeStudyItem,
  localizeUnit,
  preloadAllPtOverlays,
} from "@/i18n/localize";
import { BOTANICAL_SPECIES } from "@/lib/garden";
import { getLocalizedPlantFact, getLocalizedSpeciesName } from "@/i18n/pt-garden";
import { buildDefaultState } from "@/context/NookProvider";
import type { BotanicalSpeciesId, ClozePayload, VocabPayload } from "@/types/nook";

describe("Direct JP->PT & FR->PT i18n localization", () => {
  beforeAll(async () => {
    await preloadAllPtOverlays();
    expect(areStudyItemPtOverlaysLoaded()).toBe(true);
    expect(areLessonRecapPtOverlaysLoaded()).toBe(true);
    expect(areGradedReadingPtOverlaysLoaded()).toBe(true);
  });

  it("defaults new state to Brazilian Portuguese (pt) and Play audio by default unchecked", () => {
    const defaults = buildDefaultState();
    expect(defaults.settings.uiLocale).toBe("pt");
    expect(defaults.settings.autoPlayAudio).toBe(false);
  });

  it("maintains full top-level and nested key parity between EN_MESSAGES and PT_MESSAGES", () => {
    expect(Object.keys(PT_MESSAGES).sort()).toEqual(Object.keys(EN_MESSAGES).sort());
    for (const section of Object.keys(EN_MESSAGES) as Array<keyof typeof EN_MESSAGES>) {
      expect(Object.keys(PT_MESSAGES[section]).sort()).toEqual(
        Object.keys(EN_MESSAGES[section]).sort()
      );
    }
  });

  it("localizes all 89 curriculum units, all 32 built-in graded readings, and garden flora", () => {
    const stats = getLocalizationStats();
    expect(stats.unitTitleCount).toBe(CURRICULUM_UNITS.length);
    expect(stats.gradedReadingOverlayCount).toBe(GRADED_READINGS.length);
    expect(stats.recapOverlayCount).toBeGreaterThanOrEqual(67);
    expect(stats.itemOverlayCount).toBeGreaterThanOrEqual(SEED_STUDY_ITEMS.length);

    for (const unit of CURRICULUM_UNITS) {
      const ptUnit = localizeUnit(unit, "pt");
      expect(ptUnit.id).toBe(unit.id);
      expect(ptUnit.title.trim().length).toBeGreaterThan(2);
    }

    for (const reading of GRADED_READINGS) {
      const ov = getGradedReadingPtOverlay(reading.id, "pt");
      expect(ov, `Missing PT overlay for reading ${reading.id}`).toBeDefined();
      expect(ov!.chapters).toHaveLength(reading.chapters.length);
      expect(getGradedReadingPtOverlay(reading.id, "en")).toBeUndefined();
    }

    for (const id of Object.keys(BOTANICAL_SPECIES) as BotanicalSpeciesId[]) {
      expect(getLocalizedSpeciesName(id, "pt", 1).length).toBeGreaterThan(1);
      expect(getLocalizedPlantFact(id, 0, "pt").length).toBeGreaterThan(10);
    }
  });

  it("localizes StudyItems while preserving target-language Japanese/French source text and accepted answers", () => {
    const jpVocab = SEED_STUDY_ITEMS.find(
      (i) => i.id === "mnn-1-v-i-me-1" && i.exerciseType === "vocab"
    );
    expect(jpVocab).toBeDefined();
    const localizedJp = localizeStudyItem(jpVocab!, "pt");
    expect((localizedJp.payload as VocabPayload).word).toBe(
      (jpVocab!.payload as VocabPayload).word
    );
    expect((localizedJp.payload as VocabPayload).reading).toBe(
      (jpVocab!.payload as VocabPayload).reading
    );
    expect((localizedJp.payload as VocabPayload).meaning).not.toBe(
      (jpVocab!.payload as VocabPayload).meaning
    );

    const frCloze = SEED_STUDY_ITEMS.find(
      (i) => i.language === "FR" && i.exerciseType === "cloze"
    );
    expect(frCloze).toBeDefined();
    const localizedFr = localizeStudyItem(frCloze!, "pt");
    expect((localizedFr.payload as ClozePayload).acceptedAnswers).toEqual(
      (frCloze!.payload as ClozePayload).acceptedAnswers
    );

    // Safe EN fallback for unknown/custom user-synced items
    const customItem = { ...jpVocab!, id: "doc-custom-untranslated-999" };
    expect(localizeStudyItem(customItem, "pt")).toBe(customItem);
  });

  it("localizes MNN and Défi lesson recaps cleanly in PT while keeping grammar patterns intact", () => {
    const mnnRecap = getLessonRecap("mnn-1");
    expect(mnnRecap).not.toBeNull();
    const ptMnn = localizeLessonRecap("mnn-1", mnnRecap, "pt");
    expect(ptMnn!.grammarPoints[0].pattern).toBe(mnnRecap!.grammarPoints[0].pattern);
    expect(ptMnn!.grammarPoints[0].summary).not.toBe(mnnRecap!.grammarPoints[0].summary);

    const defiRecap = getLessonRecap("defi-2-1");
    expect(defiRecap).not.toBeNull();
    const ptDefi = localizeLessonRecap("defi-2-1", defiRecap, "pt");
    expect(ptDefi!.grammarPoints).toHaveLength(4);
    for (let i = 0; i < 4; i++) {
      expect(ptDefi!.grammarPoints[i].pattern).toBe(defiRecap!.grammarPoints[i].pattern);
      expect(ptDefi!.grammarPoints[i].summary).not.toBe(defiRecap!.grammarPoints[i].summary);
    }
  });
});
