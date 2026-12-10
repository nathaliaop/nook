import { describe, expect, it } from "vitest";
import {
  ALL_SPECIES_IDS,
  applyStudyEffort,
  BOTANICAL_SPECIES,
  CHAT_BLOOM_GOAL,
  clampPlantStage,
  condenseGardenBlooms,
  countChatUserTurns,
  countWeeklyCalendarActivities,
  DAILY_EFFORT_TARGET,
  ESSAY_BLOOM_GOAL,
  ESSAY_BLOOM_MIN_SCORE,
  getActiveGardenPlants,
  getActivePlantFact,
  getCondenseTier,
  getDailySeedSpeciesByLanguage,
  getExerciseEffortPoints,
  getGentleDailyPhrase,
  getLanguageWateringMultiplier,
  getMilestoneSpecies,
  getSpeciesByLanguage,
  getStudiedLanguages,
  isCompletedChatEntry,
  MAX_PLANT_STAGE,
  MILESTONE_ONLY_SPECIES,
  pickLanguageMatchedSeeds,
  PLANT_STAGE_EFFORT,
  SHORT_READ_EFFORT_POINTS,
  shouldAwardCompositionMilestoneBloom,
  STAGE_LABELS,
  startOfIsoWeekMs,
  WATCH_VIDEO_EFFORT_POINTS,
  WEEKLY_CHAT_GOAL,
  WEEKLY_READ_GOAL,
  WEEKLY_WATCH_GOAL,
} from "@/lib/garden";
import { formatSpecialBloomReason } from "@/i18n/pt-garden";
import type {
  BotanicalSpeciesId,
  DailyEffortState,
  GardenActiveState,
  GardenBloomEvent,
} from "@/types/nook";

function makeBlooms(
  speciesId: BotanicalSpeciesId,
  count: number
): GardenBloomEvent[] {
  const language = BOTANICAL_SPECIES[speciesId].language;
  return Array.from({ length: count }, (_, i) => ({
    id: `${speciesId}-${i + 1}`,
    speciesId,
    language,
    reason: `Milestone #${i + 1}`,
    bloomedAt: new Date(Date.UTC(2026, 9, 1 + i)).toISOString(),
  }));
}

describe("Living Garden effort, 7-stage growth, 16-species catalog & 4-tier condensing", () => {
  it("contains 16 botanical species split evenly between 8 Japanese and 8 French plants", () => {
    expect(ALL_SPECIES_IDS).toHaveLength(16);
    expect(getSpeciesByLanguage("JP")).toHaveLength(8);
    expect(getSpeciesByLanguage("FR")).toHaveLength(8);
    expect(getSpeciesByLanguage("ALL")).toHaveLength(16);

    for (const id of ALL_SPECIES_IDS) {
      const meta = BOTANICAL_SPECIES[id];
      expect(meta.tierNames).toHaveLength(4);
      expect(meta.singleName).toBe(meta.tierNames[0]);
    }
  });

  it("assigns expected effort weights by exercise type", () => {
    expect(getExerciseEffortPoints("vocab")).toBe(5);
    expect(getExerciseEffortPoints("nuance")).toBe(5);
    expect(getExerciseEffortPoints("reading")).toBe(5);
    expect(getExerciseEffortPoints("speak")).toBe(5);
    expect(getExerciseEffortPoints("listen")).toBe(5);
    expect(getExerciseEffortPoints("kanji")).toBe(10);
    expect(getExerciseEffortPoints("cloze")).toBe(10);
    expect(getExerciseEffortPoints("transform")).toBe(10);
    expect(getExerciseEffortPoints("produce")).toBe(10);
    expect(getExerciseEffortPoints("short_read")).toBe(150);
    expect(getExerciseEffortPoints("watch_video")).toBe(150);
    expect(getExerciseEffortPoints("essay")).toBe(DAILY_EFFORT_TARGET);
    expect(DAILY_EFFORT_TARGET).toBe(300);
    expect(PLANT_STAGE_EFFORT).toBe(600);
    expect(SHORT_READ_EFFORT_POINTS).toBe(150);
    expect(WATCH_VIDEO_EFFORT_POINTS).toBe(150);
  });

  it("grows across 7 stages (0..6) in 12 days with cards alone, 8 days with Read, and 6 days with Read + Watch", () => {
    expect(MAX_PLANT_STAGE).toBe(6);
    expect(STAGE_LABELS).toEqual([
      "Seed",
      "Sprout",
      "Seedling",
      "Leaves",
      "Budding",
      "Opening",
      "Full Bloom",
    ]);

    // 1) Cards alone (300/day -> 1/2 stage/day -> 12 days to Full Bloom)
    let active: GardenActiveState = {
      speciesId: "sakura",
      language: "JP",
      stage: 0,
      effortInStage: 0,
    };
    let daily: DailyEffortState = {
      studyDate: "2026-11-01",
      effortPoints: 0,
      dailyStageAwarded: false,
    };

    for (let day = 1; day <= 12; day++) {
      const dateStr = `2026-11-${String(day).padStart(2, "0")}`;
      const date = new Date(`${dateStr}T14:00:00Z`);
      const res = applyStudyEffort(
        { ...daily, studyDate: dateStr, effortPoints: DAILY_EFFORT_TARGET - 5, dailyStageAwarded: false },
        active,
        "vocab",
        date
      );
      expect(res.justCompletedDay).toBe(true);
      expect(res.gardenActive.stage).toBe(Math.floor(day / 2));
      expect(res.justBloomedActivePlant).toBe(day === 12);

      // Extra reps on the exact same day never double-grow the plant
      const sameDayExtra = applyStudyEffort(res.dailyEffort, res.gardenActive, "produce", date);
      expect(sameDayExtra.justCompletedDay).toBe(false);
      expect(sameDayExtra.gardenActive.stage).toBe(Math.floor(day / 2));

      active = res.gardenActive;
      daily = res.dailyEffort;
    }

    expect(active.stage).toBe(6);
    expect(clampPlantStage(-2)).toBe(0);
    expect(clampPlantStage(99)).toBe(6);

    // 2) Cards (300) + Read (+150) = 450/day -> exact 8 days to Full Bloom (and Read never fills daily card cap)
    let readActive: GardenActiveState = {
      speciesId: "sakura",
      language: "JP",
      stage: 0,
      effortInStage: 0,
    };
    let readDaily: DailyEffortState = {
      studyDate: "2026-12-01",
      effortPoints: 0,
      dailyStageAwarded: false,
    };
    for (let day = 1; day <= 8; day++) {
      const dateStr = `2026-12-${String(day).padStart(2, "0")}`;
      const date = new Date(`${dateStr}T14:00:00Z`);
      const rRead = applyStudyEffort(readDaily, readActive, "short_read", date, { language: "JP" });
      expect(rRead.dailyEffort.effortPoints).toBe(0);
      readDaily = rRead.dailyEffort;
      readActive = rRead.gardenActive;
      for (let i = 0; i < 30; i++) {
        const rCard = applyStudyEffort(readDaily, readActive, "produce", date, { language: "JP" });
        readDaily = rCard.dailyEffort;
        readActive = rCard.gardenActive;
      }
    }
    expect(readActive.stage).toBe(6);

    // 3) Cards (300) + Read (+150) + Watch (+150) = 600/day -> exact 6 days to Full Bloom (1 full stage/day)
    let fullActive: GardenActiveState = {
      speciesId: "sakura",
      language: "JP",
      stage: 0,
      effortInStage: 0,
    };
    let fullDaily: DailyEffortState = {
      studyDate: "2026-12-01",
      effortPoints: 0,
      dailyStageAwarded: false,
    };
    for (let day = 1; day <= 6; day++) {
      const dateStr = `2026-12-${String(day).padStart(2, "0")}`;
      const date = new Date(`${dateStr}T14:00:00Z`);
      for (let i = 0; i < 30; i++) {
        const rCard = applyStudyEffort(fullDaily, fullActive, "produce", date, { language: "JP" });
        fullDaily = rCard.dailyEffort;
        fullActive = rCard.gardenActive;
      }
      const rRead = applyStudyEffort(fullDaily, fullActive, "short_read", date, { language: "JP" });
      fullDaily = rRead.dailyEffort;
      fullActive = rRead.gardenActive;
      const rWatch = applyStudyEffort(fullDaily, fullActive, "watch_video", date, { language: "JP" });
      fullDaily = rWatch.dailyEffort;
      fullActive = rWatch.gardenActive;
      expect(fullActive.stage).toBe(day);
    }
    expect(fullActive.stage).toBe(6);
  });

  it("returns gentle effort phrases without percentages", () => {
    expect(getGentleDailyPhrase(0)).toBe("Quiet today");
    expect(getGentleDailyPhrase(15)).toBe("Just started");
    expect(getGentleDailyPhrase(Math.ceil(DAILY_EFFORT_TARGET * 0.4))).toBe("Growing nicely");
    expect(getGentleDailyPhrase(Math.ceil(DAILY_EFFORT_TARGET * 0.8))).toBe("Almost there");
    expect(getGentleDailyPhrase(DAILY_EFFORT_TARGET)).toBe("Done for today");
  });

  it("evolves specimens across 4 tiers (1-2, 3-5, 6-11, 12+) and ALWAYS shows exact total counts", () => {
    expect(getCondenseTier(1)).toBe(1);
    expect(getCondenseTier(2)).toBe(1);
    expect(getCondenseTier(3)).toBe(2);
    expect(getCondenseTier(5)).toBe(2);
    expect(getCondenseTier(6)).toBe(3);
    expect(getCondenseTier(11)).toBe(3);
    expect(getCondenseTier(12)).toBe(4);
    expect(getCondenseTier(52)).toBe(4);

    const blooms: GardenBloomEvent[] = [
      ...makeBlooms("lavender", 1),
      ...makeBlooms("bamboo", 4),
      ...makeBlooms("sakura", 8),
      ...makeBlooms("camellia", 52),
    ];

    const all = condenseGardenBlooms(blooms, "ALL");
    expect(all).toHaveLength(4);

    // Tier 1 (1x)
    const lavender = all.find((s) => s.speciesId === "lavender")!;
    expect(lavender.tier).toBe(1);
    expect(lavender.isCondensed).toBe(false);
    expect(lavender.displayName).toBe("French Lavender");
    expect(lavender.count).toBe(1);
    expect(lavender.subtitle).toContain("1 stem");
    expect(lavender.subtitle).toContain("2 more → Lavender Bouquet");

    // Tier 2 (4x)
    const bamboo = all.find((s) => s.speciesId === "bamboo")!;
    expect(bamboo.tier).toBe(2);
    expect(bamboo.isCondensed).toBe(true);
    expect(bamboo.displayName).toBe("Bamboo Cluster");
    expect(bamboo.count).toBe(4);
    expect(bamboo.subtitle).toContain("4 stalks");
    expect(bamboo.subtitle).toContain("2 more → Bamboo Grove");

    // Tier 3 (8x) checks pluralization of "branch" -> "branches"
    const sakura = all.find((s) => s.speciesId === "sakura")!;
    expect(sakura.tier).toBe(3);
    expect(sakura.isCondensed).toBe(true);
    expect(sakura.displayName).toBe("Cherry Blossom Row");
    expect(sakura.count).toBe(8);
    expect(sakura.subtitle).toContain("8 branches");
    expect(sakura.subtitle).toContain("4 more → Cherry Blossom Grove");

    // Tier 4 (52x) MUST display exact count "52 blooms", NEVER "12+"
    const camellia = all.find((s) => s.speciesId === "camellia")!;
    expect(camellia.tier).toBe(4);
    expect(camellia.isCondensed).toBe(true);
    expect(camellia.displayName).toBe("Camellia Garden");
    expect(camellia.count).toBe(52);
    expect(camellia.subtitle).toContain("52 blooms");
    expect(camellia.subtitle).not.toContain("12+");

    // Language filtering
    const frOnly = condenseGardenBlooms(blooms, "FR");
    expect(frOnly.map((s) => s.speciesId)).toEqual(["lavender"]);
  });

  it("picks 2 distinct language-matched random seeds and excludes the active species", () => {
    for (let i = 0; i < 20; i++) {
      const jpPair = pickLanguageMatchedSeeds("JP", "camellia");
      expect(jpPair).toHaveLength(2);
      expect(jpPair[0]).not.toBe(jpPair[1]);
      expect(jpPair).not.toContain("camellia");
      expect(BOTANICAL_SPECIES[jpPair[0]].language).toBe("JP");
      expect(BOTANICAL_SPECIES[jpPair[1]].language).toBe("JP");

      const frPair = pickLanguageMatchedSeeds("FR", "lavender");
      expect(frPair).toHaveLength(2);
      expect(frPair[0]).not.toBe(frPair[1]);
      expect(frPair).not.toContain("lavender");
      expect(BOTANICAL_SPECIES[frPair[0]].language).toBe("FR");
      expect(BOTANICAL_SPECIES[frPair[1]].language).toBe("FR");

      const allPair = pickLanguageMatchedSeeds("ALL", "sakura");
      expect(allPair).toHaveLength(2);
      expect(allPair[0]).not.toBe(allPair[1]);
      expect(allPair).not.toContain("sakura");
    }
  });

  it("provides 8 unique steady botanical facts per species (128 total) and rotates only when growing that species again", () => {
    for (const id of ALL_SPECIES_IDS) {
      const facts = BOTANICAL_SPECIES[id].facts;
      expect(facts).toHaveLength(8);
      expect(new Set(facts).size).toBe(8);
      for (const fact of facts) {
        expect(fact.trim().length).toBeGreaterThan(20);
      }
    }

    const fact1 = getActivePlantFact("camellia", []);
    const fact1WithOtherSpecies = getActivePlantFact("camellia", makeBlooms("lavender", 5));
    expect(fact1WithOtherSpecies).toBe(fact1); // Unrelated blooms never change your active plant's fact

    const fact2 = getActivePlantFact("camellia", makeBlooms("camellia", 1));
    const fact8 = getActivePlantFact("camellia", makeBlooms("camellia", 7));
    const factWrap = getActivePlantFact("camellia", makeBlooms("camellia", 8));

    expect(fact2).not.toBe(fact1);
    expect(fact8).not.toBe(fact1);
    expect(factWrap).toBe(fact1);
  });

  it("resolves 1 active plant for JP-only or FR-only learners and 2 paired plants when studying both", () => {
    const sampleUnits = [
      { id: "mnn-1", language: "JP" as const },
      { id: "defi-2-1", language: "FR" as const },
    ];

    expect(getStudiedLanguages(sampleUnits, { "mnn-1": "sprint", "defi-2-1": "locked" }, "ALL")).toEqual(["JP"]);
    expect(getStudiedLanguages(sampleUnits, { "mnn-1": "locked", "defi-2-1": "sprint" }, "ALL")).toEqual(["FR"]);
    expect(getStudiedLanguages(sampleUnits, { "mnn-1": "sprint", "defi-2-1": "maintenance" }, "ALL")).toEqual(["JP", "FR"]);
    expect(getStudiedLanguages(sampleUnits, { "mnn-1": "locked", "defi-2-1": "locked" }, "FR")).toEqual(["FR"]);

    const baseActive: GardenActiveState = {
      speciesId: "sakura",
      language: "JP",
      stage: 3,
      secondarySpeciesId: "poppy",
    };

    expect(getActiveGardenPlants(baseActive, ["JP"])).toEqual([
      { speciesId: "sakura", language: "JP", stage: 3 },
    ]);
    expect(getActiveGardenPlants(baseActive, ["FR"])).toEqual([
      { speciesId: "poppy", language: "FR", stage: 3 },
    ]);
    expect(getActiveGardenPlants(baseActive, ["JP", "FR"])).toEqual([
      { speciesId: "sakura", language: "JP", stage: 3 },
      { speciesId: "poppy", language: "FR", stage: 3 },
    ]);

    // When studying FR-only on a fresh default JP gardenActive, cleanly resolves a French default plant
    expect(
      getActiveGardenPlants({ speciesId: "camellia", language: "JP", stage: 2 }, ["FR"])
    ).toEqual([{ speciesId: "lavender", language: "FR", stage: 2 }]);
  });

  it("maps distinct milestone species for lessons, essays, and weekly chats and aligns Monday week start", () => {
    expect(WEEKLY_CHAT_GOAL).toBe(2);
    expect(getMilestoneSpecies("JP", "lesson")).toBe("bamboo");
    expect(getMilestoneSpecies("JP", "essay")).toBe("moss");
    expect(getMilestoneSpecies("JP", "chat")).toBe("hydrangea");
    expect(getMilestoneSpecies("FR", "lesson")).toBe("olive");
    expect(getMilestoneSpecies("FR", "essay")).toBe("grapevine");
    expect(getMilestoneSpecies("FR", "chat")).toBe("mimosa");

    // Sunday -> rolls back 6 days to Monday 00:00 Brasília time (UTC-3)
    const sunday = new Date("2026-11-29T15:30:00-03:00"); // Sun Nov 29, 2026 BRT
    const weekStartMs = startOfIsoWeekMs(sunday.getTime());
    expect(weekStartMs).toBe(new Date("2026-11-23T00:00:00-03:00").getTime());

    // Early-ended chat (3 turns) does NOT count toward weekly goal; 4-turn chat does
    const makeTranscript = (turns: number) =>
      Array.from({ length: turns }, (_, i) => `nook: Q${i + 1}\nYou: A${i + 1}`).join("\n");
    expect(countChatUserTurns(makeTranscript(3))).toBe(3);
    expect(
      isCompletedChatEntry({ prompt: "[Chat] Cats", essayText: makeTranscript(3) })
    ).toBe(false);
    expect(
      isCompletedChatEntry({ prompt: "[Chat] Cats", essayText: makeTranscript(4) })
    ).toBe(true);
    expect(
      isCompletedChatEntry({ prompt: "Regular essay", essayText: makeTranscript(4) })
    ).toBe(false);
  });

  it("waters JP and FR plants independently by card language at the exact same fair 1-bloom-per-12-days cards-only rate", () => {
    // 50/50 split: 150 JP pts + 150 FR pts per day = 300 shared daily cap
    let active: GardenActiveState = {
      speciesId: "camellia",
      language: "JP",
      stage: 0,
      effortInStage: 0,
      secondarySpeciesId: "lavender",
      secondaryStage: 0,
      secondaryEffortInStage: 0,
    };
    let daily: DailyEffortState = {
      studyDate: "2026-11-01",
      effortPoints: 0,
      dailyStageAwarded: false,
    };

    for (let day = 1; day <= 24; day++) {
      const date = new Date(`2026-11-${String(day).padStart(2, "0")}T14:00:00Z`);
      // 15 JP produce cards (150 pts) + 15 FR cloze cards (150 pts)
      for (let i = 0; i < 15; i++) {
        const rJp = applyStudyEffort(daily, active, "produce", date, { language: "JP" });
        daily = rJp.dailyEffort;
        active = rJp.gardenActive;
      }
      for (let i = 0; i < 15; i++) {
        const rFr = applyStudyEffort(daily, active, "cloze", date, { language: "FR" });
        daily = rFr.dailyEffort;
        active = rFr.gardenActive;
      }

      // Extra reps past 300 on the same day never double-water either plant
      const extra = applyStudyEffort(daily, active, "produce", date, { language: "JP" });
      expect(extra.gardenActive).toEqual(active);
    }

    // After 24 shared days at 50/50, BOTH reach stage 6 -> 2 blooms in 24 days (same 1/12 cards-only rate!)
    expect(active.stage).toBe(6);
    expect(active.secondaryStage).toBe(6);

    // Cramming JP only grows JP while FR patiently waits at stage 0
    let jpOnlyActive: GardenActiveState = {
      speciesId: "sakura",
      language: "JP",
      stage: 0,
      effortInStage: 0,
      secondarySpeciesId: "poppy",
      secondaryStage: 0,
      secondaryEffortInStage: 0,
    };
    let jpOnlyDaily: DailyEffortState = {
      studyDate: "2026-12-01",
      effortPoints: 0,
      dailyStageAwarded: false,
    };
    for (let day = 1; day <= 12; day++) {
      const date = new Date(`2026-12-${String(day).padStart(2, "0")}T14:00:00Z`);
      for (let i = 0; i < 30; i++) {
        const res = applyStudyEffort(jpOnlyDaily, jpOnlyActive, "produce", date, { language: "JP" });
        jpOnlyDaily = res.dailyEffort;
        jpOnlyActive = res.gardenActive;
      }
    }
    expect(jpOnlyActive.stage).toBe(6);
    expect(jpOnlyActive.secondaryStage).toBe(0);
    expect(getActiveGardenPlants(jpOnlyActive, ["JP", "FR"])).toEqual([
      { speciesId: "sakura", language: "JP", stage: 6 },
      { speciesId: "poppy", language: "FR", stage: 0 },
    ]);
  });

  it("scales plant watering proportionally to each language's card-count share and caps single-language card growth at half a stage/day", () => {
    // 80% JP / 20% FR card ratio -> JP gets 1.25x, FR gets 5x
    const counts = { JP: 800, FR: 200 };
    const jpMult = getLanguageWateringMultiplier("JP", counts);
    const frMult = getLanguageWateringMultiplier("FR", counts);
    expect(jpMult).toBeCloseTo(1.25, 4);
    expect(frMult).toBeCloseTo(5, 4);
    expect(getLanguageWateringMultiplier("JP", { JP: 500, FR: 0 })).toBe(1);

    let active: GardenActiveState = {
      speciesId: "camellia",
      language: "JP",
      stage: 0,
      effortInStage: 0,
      secondarySpeciesId: "lavender",
      secondaryStage: 0,
      secondaryEffortInStage: 0,
    };
    let daily: DailyEffortState = {
      studyDate: "2026-12-10",
      effortPoints: 0,
      dailyStageAwarded: false,
    };
    const date = new Date("2026-12-10T14:00:00Z");

    // Balanced 300-pt All-mode session: 24 JP active cards (240 raw pts) + 6 FR active cards (60 raw pts)
    let jpCap = DAILY_EFFORT_TARGET;
    let frCap = DAILY_EFFORT_TARGET;
    for (let i = 0; i < 24; i++) {
      const r = applyStudyEffort(daily, active, "produce", date, {
        language: "JP",
        plantWateringMultiplier: jpMult,
        remainingLanguagePlantCap: jpCap,
      });
      daily = r.dailyEffort;
      active = r.gardenActive;
      jpCap -= r.appliedPlantEffort;
    }
    for (let i = 0; i < 6; i++) {
      const r = applyStudyEffort(daily, active, "cloze", date, {
        language: "FR",
        plantWateringMultiplier: frMult,
        remainingLanguagePlantCap: frCap,
      });
      daily = r.dailyEffort;
      active = r.gardenActive;
      frCap -= r.appliedPlantEffort;
    }

    // Both plants receive 300 pts (half of a 600-pt stage) together on the same 300-pt day!
    expect(daily.effortPoints).toBe(300);
    expect(active.stage).toBe(0);
    expect(active.effortInStage).toBe(300);
    expect(active.secondaryStage).toBe(0);
    expect(active.secondaryEffortInStage).toBe(300);

    // On day 2 (FR-only 30 cards = 300 raw pts with 5x multiplier), per-language 300-pt cap advances FR cleanly to stage 1 (never insta-blooming)
    let frOnlyDaily: DailyEffortState = {
      studyDate: "2026-12-11",
      effortPoints: 0,
      dailyStageAwarded: false,
    };
    let frOnlyCap = DAILY_EFFORT_TARGET;
    const nextDay = new Date("2026-12-11T14:00:00Z");
    for (let i = 0; i < 30; i++) {
      const r = applyStudyEffort(frOnlyDaily, active, "cloze", nextDay, {
        language: "FR",
        plantWateringMultiplier: frMult,
        remainingLanguagePlantCap: frOnlyCap,
      });
      frOnlyDaily = r.dailyEffort;
      active = r.gardenActive;
      frOnlyCap -= r.appliedPlantEffort;
    }
    expect(active.secondaryStage).toBe(1);
    expect(active.secondaryEffortInStage).toBe(0);
  });

  it("keeps unfinished previous day open until 04:00 BRT, while starting a new day at 00:00 BRT if yesterday was already finished", () => {
    const active: GardenActiveState = {
      speciesId: "camellia",
      language: "JP",
      stage: 0,
      effortInStage: 0,
    };

    // 2026-11-30 00:43 BRT === 2026-11-30 03:43 UTC
    const lateNight = new Date("2026-11-30T03:43:00Z");

    // 1) Yesterday (2026-11-29) was unfinished at 290 pts -> finishing at 00:43 BRT completes 2026-11-29
    const unfinishedYesterday: DailyEffortState = {
      studyDate: "2026-11-29",
      effortPoints: 290,
      dailyStageAwarded: false,
    };
    const resFinishYesterday = applyStudyEffort(unfinishedYesterday, active, "cloze", lateNight, {
      language: "JP",
    });
    expect(resFinishYesterday.dailyEffort.studyDate).toBe("2026-11-29");
    expect(resFinishYesterday.dailyEffort.effortPoints).toBe(300);
    expect(resFinishYesterday.dailyEffort.dailyStageAwarded).toBe(true);
    expect(resFinishYesterday.justCompletedDay).toBe(true);

    // 2) Now that 2026-11-29 is already completed, studying again at 00:45 BRT starts 2026-11-30 immediately
    const resStartTodayEarly = applyStudyEffort(
      resFinishYesterday.dailyEffort,
      resFinishYesterday.gardenActive,
      "vocab",
      new Date("2026-11-30T03:45:00Z"),
      { language: "JP" }
    );
    expect(resStartTodayEarly.dailyEffort.studyDate).toBe("2026-11-30");
    expect(resStartTodayEarly.dailyEffort.effortPoints).toBe(5);
    expect(resStartTodayEarly.dailyEffort.dailyStageAwarded).toBe(false);

    // 3) At 04:00 BRT, even an unfinished 2026-11-29 rolls over cleanly to a fresh 2026-11-30
    const fourAmBrt = new Date("2026-11-30T07:00:00Z");
    const resAfterCutoff = applyStudyEffort(unfinishedYesterday, active, "vocab", fourAmBrt, {
      language: "JP",
    });
    expect(resAfterCutoff.dailyEffort.studyDate).toBe("2026-11-30");
    expect(resAfterCutoff.dailyEffort.effortPoints).toBe(5);
  });

  it("formats special Greenhouse bloom reasons cleanly in English and Portuguese", () => {
    expect(
      formatSpecialBloomReason({ reason: "Weekly Essay (JP)", language: "JP" }, "en")
    ).toBe("Earned for finishing your Japanese essay.");
    expect(
      formatSpecialBloomReason({ reason: "Weekly Essay (FR)", language: "FR" }, "pt")
    ).toBe("Conquistada ao concluir sua redação em francês.");
    expect(
      formatSpecialBloomReason({ reason: "Weekly Chat (JP)", language: "JP" }, "en")
    ).toBe("Earned for completing your weekly Japanese chat goal.");
    expect(
      formatSpecialBloomReason({ reason: "Weekly Chat (FR)", language: "FR" }, "pt")
    ).toBe("Conquistada ao concluir sua meta semanal de conversa em francês.");
    expect(
      formatSpecialBloomReason({ reason: "Essay Milestone (JP)", language: "JP" }, "en")
    ).toBe("Earned for 3 Japanese essays scoring 60+.");
    expect(
      formatSpecialBloomReason({ reason: "Essay Milestone (FR)", language: "FR" }, "pt")
    ).toBe("Conquistada por 3 redações em francês com nota 60+.");
    expect(
      formatSpecialBloomReason({ reason: "Chat Milestone (JP)", language: "JP" }, "en")
    ).toBe("Earned for completing 10 Japanese chats.");
    expect(
      formatSpecialBloomReason({ reason: "Chat Milestone (FR)", language: "FR" }, "pt")
    ).toBe("Conquistada ao concluir 10 conversas em francês.");
    expect(
      formatSpecialBloomReason({ reason: "Graduated MNN L18", language: "JP" }, "en")
    ).toBe("Earned for graduating MNN L18.");
    expect(
      formatSpecialBloomReason({ reason: "Graduated D2 U4 L1", language: "FR" }, "pt")
    ).toBe("Conquistada ao concluir D2 U4 L1.");
  });

  it("keeps milestone species exclusive from daily seeds and awards cumulative per-language essay (3x 60+) and chat (10x) blooms", () => {
    expect(ESSAY_BLOOM_MIN_SCORE).toBe(60);
    expect(ESSAY_BLOOM_GOAL).toBe(3);
    expect(CHAT_BLOOM_GOAL).toBe(10);

    const dailyJp = getDailySeedSpeciesByLanguage("JP");
    const dailyFr = getDailySeedSpeciesByLanguage("FR");
    expect(dailyJp).toHaveLength(5);
    expect(dailyFr).toHaveLength(5);
    for (const id of [...dailyJp, ...dailyFr]) {
      expect(MILESTONE_ONLY_SPECIES.has(id)).toBe(false);
    }

    for (let i = 0; i < 30; i += 1) {
      const [a, b] = pickLanguageMatchedSeeds("ALL");
      expect(MILESTONE_ONLY_SPECIES.has(a)).toBe(false);
      expect(MILESTONE_ONLY_SPECIES.has(b)).toBe(false);
    }

    // Essays: scores below 60 do not count; 3rd qualifying essay in JP awards Moss Bowl; FR is separate
    const makeEssay = (language: "JP" | "FR", accuracyScore: number) => ({
      language,
      prompt: "Weekly topic",
      essayText: "Draft text",
      accuracyScore,
    });
    const priorEssays = [
      makeEssay("JP", 45), // too low
      makeEssay("JP", 62), // #1 JP
      makeEssay("FR", 78), // #1 FR
      makeEssay("JP", 70), // #2 JP
    ];
    expect(
      shouldAwardCompositionMilestoneBloom({
        newComp: makeEssay("JP", 59),
        priorCompositions: priorEssays,
      })
    ).toBeNull();
    expect(
      shouldAwardCompositionMilestoneBloom({
        newComp: makeEssay("JP", 60),
        priorCompositions: priorEssays,
      })
    ).toEqual({ speciesId: "moss", reason: "Essay Milestone (JP)" });
    expect(
      shouldAwardCompositionMilestoneBloom({
        newComp: makeEssay("FR", 85),
        priorCompositions: [makeEssay("FR", 65), makeEssay("FR", 72)],
      })
    ).toEqual({ speciesId: "grapevine", reason: "Essay Milestone (FR)" });

    // Chats: 10 completed chats per language (4+ user turns), independent across JP and FR
    const fullChat = (language: "JP" | "FR") => ({
      language,
      prompt: "[Chat] Weekend",
      essayText: "nook: Q1\nYou: A1\nnook: Q2\nYou: A2\nnook: Q3\nYou: A3\nnook: Q4\nYou: A4",
    });
    const shortChat = (language: "JP" | "FR") => ({
      language,
      prompt: "[Chat] Short",
      essayText: "nook: Q1\nYou: A1\nnook: Q2\nYou: A2",
    });
    const nineJpChats = Array.from({ length: 9 }, () => fullChat("JP"));
    const fiveFrChats = Array.from({ length: 5 }, () => fullChat("FR"));

    // Early-ended chat does not trigger 10th milestone
    expect(
      shouldAwardCompositionMilestoneBloom({
        newComp: shortChat("JP"),
        priorCompositions: nineJpChats,
      })
    ).toBeNull();
    // 10th JP chat awards Hydrangea even with FR chats mixed in
    expect(
      shouldAwardCompositionMilestoneBloom({
        newComp: fullChat("JP"),
        priorCompositions: [...nineJpChats, ...fiveFrChats],
      })
    ).toEqual({ speciesId: "hydrangea", reason: "Chat Milestone (JP)" });
    // 10th FR chat awards Mimosa
    expect(
      shouldAwardCompositionMilestoneBloom({
        newComp: fullChat("FR"),
        priorCompositions: Array.from({ length: 9 }, () => fullChat("FR")),
      })
    ).toEqual({ speciesId: "mimosa", reason: "Chat Milestone (FR)" });
  });

  it("counts weekly readings and videos within the current Monday-Sunday ISO week", () => {
    expect(WEEKLY_READ_GOAL).toBe(2);
    expect(WEEKLY_WATCH_GOAL).toBe(2);

    // 2026-12-06 is a Sunday -> ISO week starts Monday 2026-11-30
    const cal = {
      "2026-11-29": { activities: [{ kind: "read" as const }, { kind: "watch" as const }] }, // prior week
      "2026-11-30": { activities: [{ kind: "read" as const }] }, // Monday
      "2026-12-03": { activities: [{ kind: "read" as const }, { kind: "watch" as const }] },
      "2026-12-06": { activities: [{ kind: "read" as const }, { kind: "watch" as const }] },
      "2026-12-07": { activities: [{ kind: "watch" as const }] }, // future week
    };

    expect(countWeeklyCalendarActivities(cal, "2026-12-06")).toEqual({
      reads: 3,
      watches: 2,
    });
    expect(countWeeklyCalendarActivities(undefined, "2026-12-06")).toEqual({
      reads: 0,
      watches: 0,
    });
  });

  it("applies the 3-tier Keep studying Garden watering curve (100% up to 300, 50% up to +150 bonus, +1 pt trickle past 450)", () => {
    const date = new Date("2026-12-12T14:00:00Z");
    let daily: DailyEffortState = {
      studyDate: "2026-12-12",
      effortPoints: 0,
      dailyStageAwarded: false,
    };
    let active: GardenActiveState = {
      speciesId: "camellia",
      language: "JP",
      stage: 0,
      effortInStage: 0,
    };
    let wateredToday = 0;

    // Tier 1: 30 full cards (10 pts each) -> 300 pts at 100% rate
    for (let i = 0; i < 30; i++) {
      const r = applyStudyEffort(daily, active, "produce", date, {
        language: "JP",
        plantWateringMultiplier: 1,
        languagePlantWateredToday: wateredToday,
      });
      daily = r.dailyEffort;
      active = r.gardenActive;
      wateredToday += r.appliedPlantEffort;
      expect(r.appliedPlantEffort).toBe(10);
    }
    expect(daily.effortPoints).toBe(300);
    expect(daily.dailyStageAwarded).toBe(true);
    expect(wateredToday).toBe(300);
    expect(active.stage).toBe(0);
    expect(active.effortInStage).toBe(300);

    // Tier 2: Keep studying 30 more full cards (10 pts each) -> 5 pts each (50% rate) = +150 bonus pts
    for (let i = 0; i < 30; i++) {
      const r = applyStudyEffort(daily, active, "produce", date, {
        language: "JP",
        plantWateringMultiplier: 1,
        languagePlantWateredToday: wateredToday,
      });
      daily = r.dailyEffort;
      active = r.gardenActive;
      wateredToday += r.appliedPlantEffort;
      expect(r.appliedPlantEffort).toBe(5);
    }
    expect(daily.effortPoints).toBe(300);
    expect(wateredToday).toBe(450);
    expect(active.stage).toBe(0);
    expect(active.effortInStage).toBe(450);

    // Tier 3: Past 450 pts -> +1 pt per card trickle (never 0, impossible to insta-bloom)
    for (let i = 0; i < 20; i++) {
      const r = applyStudyEffort(daily, active, "produce", date, {
        language: "JP",
        plantWateringMultiplier: 1,
        languagePlantWateredToday: wateredToday,
      });
      daily = r.dailyEffort;
      active = r.gardenActive;
      wateredToday += r.appliedPlantEffort;
      expect(r.appliedPlantEffort).toBe(1);
    }
    expect(wateredToday).toBe(470);
    expect(active.stage).toBe(0);
    expect(active.effortInStage).toBe(470);
  });

  it("computes inclusive plant grow days and formats consistent day/days windows in EN and PT", async () => {
    const { computePlantGrowDays, formatGrowWindow, formatPlantedSince } = await import(
      "@/lib/garden"
    );

    expect(
      computePlantGrowDays("2026-11-28T15:00:00Z", "2026-12-09T15:00:00Z", "UTC")
    ).toBe(12);
    expect(
      computePlantGrowDays("2026-12-09T10:00:00Z", "2026-12-09T18:00:00Z", "UTC")
    ).toBe(1);

    const enWindow = formatGrowWindow("2026-11-28T15:00:00Z", "2026-12-09T15:00:00Z", "en");
    expect(enWindow).toContain("12 days");
    const ptWindow = formatGrowWindow("2026-11-28T15:00:00Z", "2026-12-09T15:00:00Z", "pt");
    expect(ptWindow).toContain("12 dias");

    const enPlanted = formatPlantedSince(
      "2026-12-08T15:00:00Z",
      new Date("2026-12-09T15:00:00Z"),
      "en"
    );
    expect(enPlanted).toContain("Planted");
    expect(enPlanted).toContain("Day 2");

    const ptPlanted = formatPlantedSince(
      "2026-12-08T15:00:00Z",
      new Date("2026-12-09T15:00:00Z"),
      "pt"
    );
    expect(ptPlanted).toContain("Plantada em");
    expect(ptPlanted).toContain("Dia 2");
  });
});
