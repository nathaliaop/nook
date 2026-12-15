import { describe, expect, it } from "vitest";
import {
  applyOrchardRightAnswer,
  condenseOrchardHarvests,
  getEnabledOrchardLanguages,
  getOrchardPlant,
  harvestAndPlantOrchardFruit,
  MAX_ORCHARD_STAGE,
  mergeOrchardStates,
  ORCHARD_STAGE_EFFORT,
  resolveOrchardLanguageFromTag,
  sanitizeOrchardState,
} from "@/lib/orchard";
import type { OrchardState } from "@/types/nook";

describe("Orchard (PT & EN fruit garden)", () => {
  it("resolves BCP 47 tags to PT / EN and ignores JP / FR / others", () => {
    expect(resolveOrchardLanguageFromTag("pt-BR")).toBe("PT");
    expect(resolveOrchardLanguageFromTag("pt")).toBe("PT");
    expect(resolveOrchardLanguageFromTag("en")).toBe("EN");
    expect(resolveOrchardLanguageFromTag("en-US")).toBe("EN");
    expect(resolveOrchardLanguageFromTag("fr")).toBeNull();
    expect(resolveOrchardLanguageFromTag("ja")).toBeNull();
    expect(resolveOrchardLanguageFromTag("es")).toBeNull();
  });

  it("advances 1 stage every 10 right answers and reaches Harvest at 40 right answers", () => {
    let state: OrchardState | undefined;
    const now = new Date("2026-12-15T12:00:00Z");

    for (let i = 1; i <= ORCHARD_STAGE_EFFORT * MAX_ORCHARD_STAGE; i++) {
      const res = applyOrchardRightAnswer(state, "PT", now);
      state = res.orchard;
      const plant = getOrchardPlant(state, "PT");
      if (i < 10) {
        expect(plant.stage).toBe(0);
        expect(plant.effortInStage).toBe(i);
        expect(res.reachedHarvest).toBe(false);
      } else if (i === 10) {
        expect(plant.stage).toBe(1);
        expect(plant.effortInStage).toBe(0);
      } else if (i === 20) {
        expect(plant.stage).toBe(2); // Flowering
      } else if (i === 30) {
        expect(plant.stage).toBe(3); // Ripening
      } else if (i === 40) {
        expect(plant.stage).toBe(4); // Harvest
        expect(plant.effortInStage).toBe(0);
        expect(res.reachedHarvest).toBe(true);
      }
    }

    // Further right answers while awaiting harvest stay capped cleanly at stage 4
    const extra = applyOrchardRightAnswer(state, "PT", now);
    expect(getOrchardPlant(extra.orchard, "PT").stage).toBe(4);
    expect(extra.reachedHarvest).toBe(false);
  });

  it("harvests a ripe fruit into Greenhouse history and plants the chosen next fruit", () => {
    const t0 = new Date("2026-12-01T10:00:00Z");
    let state: OrchardState | undefined;
    for (let i = 0; i < 40; i++) {
      state = applyOrchardRightAnswer(state, "EN", t0).orchard;
    }

    const t1 = new Date("2026-12-15T15:00:00Z");
    const harvested = harvestAndPlantOrchardFruit(state, "EN", "apple", t1);
    expect(harvested.harvestEvent.speciesId).toBe("blackberry");
    expect(harvested.harvestEvent.language).toBe("EN");
    expect(harvested.harvestEvent.plantedAt).toBe(t0.toISOString());

    const nextPlant = getOrchardPlant(harvested.orchard, "EN");
    expect(nextPlant.speciesId).toBe("apple");
    expect(nextPlant.stage).toBe(0);
    expect(nextPlant.effortInStage).toBe(0);
    expect(harvested.orchard.harvests).toHaveLength(1);
  });

  it("condenses repeated harvests across the 4 Greenhouse tiers (1-2, 3-5, 6-11, 12+)", () => {
    const mk = (n: number) =>
      Array.from({ length: n }, (_, i) => ({
        id: `h-${i}`,
        speciesId: "jabuticaba" as const,
        language: "PT" as const,
        harvestedAt: new Date(Date.UTC(2026, 11, 1 + i)).toISOString(),
      }));

    expect(condenseOrchardHarvests(mk(1))[0].tier).toBe(1);
    expect(condenseOrchardHarvests(mk(3))[0].tier).toBe(2);
    expect(condenseOrchardHarvests(mk(6))[0].tier).toBe(3);
    expect(condenseOrchardHarvests(mk(12))[0].tier).toBe(4);
  });

  it("shows PT/EN only when enabled in KOReader sync or when orchard progress exists", () => {
    expect(
      getEnabledOrchardLanguages({
        koreaderSync: { enabled: true, languages: ["fr", "ja"] },
        orchard: undefined,
        isAdmin: true,
      })
    ).toEqual([]);

    expect(
      getEnabledOrchardLanguages({
        koreaderSync: { enabled: true, languages: ["en", "pt-BR", "fr"] },
        orchard: undefined,
        isAdmin: true,
      })
    ).toEqual(["PT", "EN"]);

    expect(
      getEnabledOrchardLanguages({
        koreaderSync: { enabled: true, languages: ["en", "pt-BR"] },
        orchard: undefined,
        isAdmin: false,
      })
    ).toEqual([]);
  });

  it("sanitizes malformed input and merges local + remote orchard states cleanly", () => {
    expect(sanitizeOrchardState(null)).toEqual({ active: {}, harvests: [] });
    const merged = mergeOrchardStates(
      {
        active: {
          PT: { speciesId: "jabuticaba", language: "PT", stage: 2, effortInStage: 4 },
        },
        harvests: [
          {
            id: "h-1",
            speciesId: "caju",
            language: "PT",
            harvestedAt: "2026-12-10T10:00:00Z",
          },
        ],
      },
      {
        active: {
          PT: { speciesId: "jabuticaba", language: "PT", stage: 1, effortInStage: 9 },
          EN: { speciesId: "pear", language: "EN", stage: 3, effortInStage: 2 },
        },
        harvests: [
          {
            id: "h-1",
            speciesId: "caju",
            language: "PT",
            harvestedAt: "2026-12-10T10:00:00Z",
          },
          {
            id: "h-2",
            speciesId: "apple",
            language: "EN",
            harvestedAt: "2026-12-12T10:00:00Z",
          },
        ],
      }
    );
    expect(merged.active.PT?.stage).toBe(2);
    expect(merged.active.EN?.speciesId).toBe("pear");
    expect(merged.harvests.map((h) => h.id)).toEqual(["h-2", "h-1"]);
  });
});
