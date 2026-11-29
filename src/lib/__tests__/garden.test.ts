import { describe, expect, it } from "vitest";
import {
  applyStudyEffort,
  condenseGardenBlooms,
  DAILY_EFFORT_TARGET,
  getExerciseEffortPoints,
  getGentleDailyPhrase,
} from "@/lib/garden";
import type { DailyEffortState, GardenActiveState, GardenBloomEvent } from "@/types/nook";

describe("Living Garden effort & condensing engine", () => {
  it("assigns expected effort weights by exercise type", () => {
    expect(getExerciseEffortPoints("vocab")).toBe(5);
    expect(getExerciseEffortPoints("nuance")).toBe(5);
    expect(getExerciseEffortPoints("reading")).toBe(5);
    expect(getExerciseEffortPoints("kanji")).toBe(12);
    expect(getExerciseEffortPoints("cloze")).toBe(12);
    expect(getExerciseEffortPoints("transform")).toBe(12);
    expect(getExerciseEffortPoints("produce")).toBe(12);
    expect(getExerciseEffortPoints("essay")).toBe(DAILY_EFFORT_TARGET);
  });

  it("caps active plant growth strictly at 1 stage per study day", () => {
    const now = new Date("2026-11-28T15:00:00Z");
    const daily: DailyEffortState = {
      studyDate: "2026-11-28",
      effortPoints: 95,
      dailyStageAwarded: false,
    };
    const active: GardenActiveState = {
      speciesId: "camellia",
      language: "JP",
      stage: 1,
    };

    // Hitting 100 advances stage 1 -> 2 and marks day complete
    const first = applyStudyEffort(daily, active, "vocab", now);
    expect(first.justCompletedDay).toBe(true);
    expect(first.dailyEffort.dailyStageAwarded).toBe(true);
    expect(first.gardenActive.stage).toBe(2);

    // Continuing study on the same day must NOT advance stage 2 -> 3
    const second = applyStudyEffort(first.dailyEffort, first.gardenActive, "produce", now);
    expect(second.justCompletedDay).toBe(false);
    expect(second.gardenActive.stage).toBe(2);
  });

  it("returns gentle effort phrases without percentages", () => {
    expect(getGentleDailyPhrase(0)).toBe("Quiet today");
    expect(getGentleDailyPhrase(10)).toBe("Just started");
    expect(getGentleDailyPhrase(45)).toBe("Growing nicely");
    expect(getGentleDailyPhrase(80)).toBe("Almost there for today");
    expect(getGentleDailyPhrase(100)).toBe("Done for today");
  });

  it("condenses 3+ blooms of the same species into groves/bouquets/orchards and filters by language", () => {
    const blooms: GardenBloomEvent[] = [
      { id: "1", speciesId: "bamboo", language: "JP", reason: "Graduated MNN L30", bloomedAt: "2026-10-01T00:00:00Z" },
      { id: "2", speciesId: "bamboo", language: "JP", reason: "Graduated MNN L31", bloomedAt: "2026-10-15T00:00:00Z" },
      { id: "3", speciesId: "bamboo", language: "JP", reason: "Graduated MNN L32", bloomedAt: "2026-11-01T00:00:00Z" },
      { id: "4", speciesId: "lavender", language: "FR", reason: "Weekly Essay (FR)", bloomedAt: "2026-11-10T00:00:00Z" },
    ];

    const all = condenseGardenBlooms(blooms, "ALL");
    expect(all).toHaveLength(2);

    const bamboo = all.find((s) => s.speciesId === "bamboo")!;
    expect(bamboo.isCondensed).toBe(true);
    expect(bamboo.displayName).toBe("Bamboo Grove (竹林)");
    expect(bamboo.count).toBe(3);

    const lavender = all.find((s) => s.speciesId === "lavender")!;
    expect(lavender.isCondensed).toBe(false);
    expect(lavender.subtitle).toContain("2 more");

    const frOnly = condenseGardenBlooms(blooms, "FR");
    expect(frOnly.map((s) => s.speciesId)).toEqual(["lavender"]);
  });
});
