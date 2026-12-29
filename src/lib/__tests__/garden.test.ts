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
  countWeeklyCompletedChats,
  DAILY_EFFORT_TARGET,
  ESSAY_BLOOM_GOAL,
  ESSAY_BLOOM_MIN_SCORE,
  ESSAY_EFFORT_POINTS,
  filterUnseenStageGrowths,
  GARDEN_SCALE_VERSION,
  getActiveGardenPlants,
  getCondenseTier,
  getDailySeedSpeciesByLanguage,
  getExerciseEffortPoints,
  getLanguageWateringMultiplier,
  getNextAlternatingLanguage,
  getMilestoneSpecies,
  getSpeciesByLanguage,
  getStudiedLanguages,
  isCompletedChatEntry,
  MAX_PLANT_STAGE,
  mergeDailyPlantGrowthRecords,
  mergeSeenStageGrowths,
  migrateGardenScaleToV2,
  revertDailyPlantGrowthAfterUndo,
  sanitizeDailyPlantGrowth,
  MILESTONE_ONLY_SPECIES,
  parseSeenStageGrowths,
  pickLanguageMatchedSeeds,
  pickStableSeedsForBloom,
  PLANT_STAGE_EFFORT,
  SHORT_READ_EFFORT_POINTS,
  shouldAwardCompositionMilestoneBloom,
  STAGE_LABELS,
  startOfIsoWeekIsoDate,
  VOICE_CHAT_EFFORT_POINTS,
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

describe("Living Garden effort, 7-stage growth, 18-species catalog & 4-tier condensing", () => {
  it("contains 18 botanical species split evenly between 9 Japanese and 9 French plants", () => {
    expect(ALL_SPECIES_IDS).toHaveLength(18);
    expect(getSpeciesByLanguage("JP")).toHaveLength(9);
    expect(getSpeciesByLanguage("FR")).toHaveLength(9);
    expect(getSpeciesByLanguage("ALL")).toHaveLength(18);

    for (const id of ALL_SPECIES_IDS) {
      const meta = BOTANICAL_SPECIES[id];
      expect(meta.tierNames).toHaveLength(4);
      expect(meta.singleName).toBe(meta.tierNames[0]);
    }
  });

  it("assigns expected effort weights by exercise type", () => {
    expect(getExerciseEffortPoints("vocab")).toBe(1);
    expect(getExerciseEffortPoints("nuance")).toBe(1);
    expect(getExerciseEffortPoints("reading")).toBe(1);
    expect(getExerciseEffortPoints("listen")).toBe(1);
    expect(getExerciseEffortPoints("speak")).toBe(2);
    expect(getExerciseEffortPoints("kanji")).toBe(3);
    expect(getExerciseEffortPoints("cloze")).toBe(2);
    expect(getExerciseEffortPoints("transform")).toBe(3);
    expect(getExerciseEffortPoints("produce")).toBe(3);
    expect(getExerciseEffortPoints("short_read")).toBe(30);
    expect(getExerciseEffortPoints("watch_video")).toBe(30);
    expect(getExerciseEffortPoints("voice_chat")).toBe(35);
    expect(getExerciseEffortPoints("essay")).toBe(40);
    expect(DAILY_EFFORT_TARGET).toBe(60);
    expect(PLANT_STAGE_EFFORT).toBe(120);
    expect(SHORT_READ_EFFORT_POINTS).toBe(30);
    expect(WATCH_VIDEO_EFFORT_POINTS).toBe(30);
    expect(VOICE_CHAT_EFFORT_POINTS).toBe(35);
    expect(ESSAY_EFFORT_POINTS).toBe(40);
  });

  it("grows across 7 stages (0..6) at 120 pts/stage (720 pts to Full Bloom) with uncapped cards and Desk bonuses", () => {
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

    // 1) Cards alone: 60 cloze cards (2 pts each = 120 pts) = 1 stage; 6 stages = 720 pts to Full Bloom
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

    for (let day = 1; day <= 6; day++) {
      const dateStr = `2026-11-${String(day).padStart(2, "0")}`;
      const date = new Date(`${dateStr}T14:00:00Z`);
      for (let i = 0; i < 60; i++) {
        const res = applyStudyEffort(daily, active, "cloze", date, { language: "JP" });
        active = res.gardenActive;
        daily = res.dailyEffort;
      }
      expect(active.stage).toBe(day);
      expect(active.effortInStage).toBe(0);
    }

    expect(active.stage).toBe(6);
    expect(clampPlantStage(-2)).toBe(0);
    expect(clampPlantStage(99)).toBe(6);

    // 2) Desk bonuses water the plant without mutating daily card effortPoints
    const bonusActive: GardenActiveState = {
      speciesId: "sakura",
      language: "JP",
      stage: 0,
      effortInStage: 0,
    };
    const bonusDaily: DailyEffortState = {
      studyDate: "2026-12-01",
      effortPoints: 0,
      dailyStageAwarded: false,
    };
    const date = new Date("2026-12-01T14:00:00Z");
    const rRead = applyStudyEffort(bonusDaily, bonusActive, "short_read", date, { language: "JP" });
    expect(rRead.dailyEffort.effortPoints).toBe(0);
    expect(rRead.gardenActive.effortInStage).toBe(30);
    const rWatch = applyStudyEffort(rRead.dailyEffort, rRead.gardenActive, "watch_video", date, {
      language: "JP",
    });
    expect(rWatch.gardenActive.effortInStage).toBe(60);
    const rChat = applyStudyEffort(rWatch.dailyEffort, rWatch.gardenActive, "voice_chat", date, {
      language: "JP",
    });
    expect(rChat.gardenActive.effortInStage).toBe(95);
    const rEssay = applyStudyEffort(rChat.dailyEffort, rChat.gardenActive, "essay", date, {
      language: "JP",
    });
    expect(rEssay.dailyEffort.effortPoints).toBe(0);
    expect(rEssay.gardenActive.stage).toBe(1);
    expect(rEssay.gardenActive.effortInStage).toBe(15);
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

  it("picks deterministic bloom seed choices that survive refreshes, timezone formatting, and bloom-list updates", () => {
    const first = pickStableSeedsForBloom("FR", {
      speciesId: "fig",
      plantedAt: "2026-12-20T14:22:11.500Z",
    }, 3);
    const afterRefresh = pickStableSeedsForBloom("FR", {
      speciesId: "fig",
      plantedAt: "2026-12-20T14:22:11.500Z",
    }, 3);
    const afterSupabaseSync = pickStableSeedsForBloom("FR", {
      speciesId: "fig",
      plantedAt: "2026-12-20T14:22:11.500+00:00",
    }, 4);

    expect(first).toHaveLength(2);
    expect(first[0]).not.toBe(first[1]);
    expect(first).not.toContain("fig");
    expect(BOTANICAL_SPECIES[first[0]].language).toBe("FR");
    expect(BOTANICAL_SPECIES[first[1]].language).toBe("FR");
    expect(afterRefresh).toEqual(first);
    expect(afterSupabaseSync).toEqual(first);

    // Different plantedAt timestamps across subsequent blooms vary across the pool
    const seenPairs = new Set<string>();
    for (let day = 1; day <= 20; day++) {
      const pair = pickStableSeedsForBloom("FR", {
        speciesId: "fig",
        plantedAt: `2026-12-${String(day).padStart(2, "0")}T10:00:00.000Z`,
      });
      expect(pair).not.toContain("fig");
      expect(pair[0]).not.toBe(pair[1]);
      seenPairs.add(pair.join(","));
    }
    expect(seenPairs.size).toBeGreaterThan(2);

    // Legacy plants without plantedAt still stay stable for the same bloom count
    const legacyA = pickStableSeedsForBloom("JP", { speciesId: "bonsai" }, 7);
    const legacyB = pickStableSeedsForBloom("JP", { speciesId: "bonsai" }, 7);
    expect(legacyA).toEqual(legacyB);
    expect(legacyA).not.toContain("bonsai");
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
    expect(WEEKLY_CHAT_GOAL).toBe(1);
    expect(getMilestoneSpecies("JP", "lesson")).toBe("bamboo");
    expect(getMilestoneSpecies("JP", "backlog")).toBe("ginkgo");
    expect(getMilestoneSpecies("JP", "essay")).toBe("moss");
    expect(getMilestoneSpecies("JP", "chat")).toBe("hydrangea");
    expect(getMilestoneSpecies("FR", "lesson")).toBe("olive");
    expect(getMilestoneSpecies("FR", "backlog")).toBe("oak");
    expect(getMilestoneSpecies("FR", "essay")).toBe("grapevine");
    expect(getMilestoneSpecies("FR", "chat")).toBe("mimosa");
    expect(MILESTONE_ONLY_SPECIES.has("ginkgo")).toBe(true);
    expect(MILESTONE_ONLY_SPECIES.has("oak")).toBe(true);

    // Sunday -> rolls back 6 days to Monday
    expect(startOfIsoWeekIsoDate("2026-11-29")).toBe("2026-11-23");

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
    const ptTranscript = [
      "nook: Olá!",
      "Você: Turno 1",
      "nook: Muito bem.",
      "Você: Turno 2",
      "nook: Continue.",
      "Você: Turno 3",
      "nook: Ótimo.",
      "Você: Turno 4",
    ].join("\n");
    expect(countChatUserTurns(ptTranscript)).toBe(4);
    expect(
      isCompletedChatEntry({ prompt: "[Chat] Café", essayText: ptTranscript })
    ).toBe(true);
    // Single-recording Voice Monologue ([Speak] ...) counts with any non-empty transcript
    expect(
      isCompletedChatEntry({
        prompt: "[Speak] La publicité et les enfants",
        essayText: "À mon avis, la publicité n'a pas que des effets négatifs.",
      })
    ).toBe(true);
    expect(
      isCompletedChatEntry({
        prompt: "[Speak] Empty monologue",
        essayText: "   ",
      })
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

    for (let day = 1; day <= 25; day++) {
      const date = new Date(`2026-11-${String(day).padStart(2, "0")}T14:00:00Z`);
      // 30 JP produce cards (60 pts) + 30 FR cloze cards (60 pts) -> 25 days = 1,500 pts each
      for (let i = 0; i < 30; i++) {
        const rJp = applyStudyEffort(daily, active, "produce", date, { language: "JP" });
        daily = rJp.dailyEffort;
        active = rJp.gardenActive;
      }
      for (let i = 0; i < 30; i++) {
        const rFr = applyStudyEffort(daily, active, "cloze", date, { language: "FR" });
        daily = rFr.dailyEffort;
        active = rFr.gardenActive;
      }
    }

    // After 25 shared days at 60 pts each, BOTH reach stage 6 (1,500 pts)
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
    for (let day = 1; day <= 15; day++) {
      const date = new Date(`2026-12-${String(day).padStart(2, "0")}T14:00:00Z`);
      for (let i = 0; i < 50; i++) {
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

  it("scales plant watering proportionally to each language's card-count share", () => {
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

    // Balanced All-mode session: 24 JP produce cards (72 raw pts) + 6 FR cloze cards (12 raw pts)
    for (let i = 0; i < 24; i++) {
      const r = applyStudyEffort(daily, active, "produce", date, {
        language: "JP",
        plantWateringMultiplier: jpMult,
      });
      daily = r.dailyEffort;
      active = r.gardenActive;
    }
    for (let i = 0; i < 6; i++) {
      const r = applyStudyEffort(daily, active, "cloze", date, {
        language: "FR",
        plantWateringMultiplier: frMult,
      });
      daily = r.dailyEffort;
      active = r.gardenActive;
    }

    // 24 * (3 * 1.25) = 90 exact JP (unbiased integer dithering -> 92, within 2 pts), 6 * (2 * 5) = 60 exact FR
    expect(daily.effortPoints).toBe(84);
    expect(active.stage).toBe(0);
    expect(active.effortInStage).toBeGreaterThanOrEqual(89);
    expect(active.effortInStage).toBeLessThanOrEqual(92);
    expect(active.secondaryStage).toBe(0);
    expect(active.secondaryEffortInStage).toBe(60);

    // 1-pt JP recall cards at 1.29x should not lose 22% to Math.round(1.29) === 1
    let jpRecallDaily: DailyEffortState = {
      studyDate: "2026-12-11",
      effortPoints: 0,
      dailyStageAwarded: false,
    };
    let jpRecallActive: GardenActiveState = {
      speciesId: "camellia",
      language: "JP",
      stage: 0,
      effortInStage: 0,
      secondarySpeciesId: "lavender",
      secondaryStage: 0,
      secondaryEffortInStage: 0,
    };
    const date2 = new Date("2026-12-11T14:00:00Z");
    for (let i = 0; i < 100; i++) {
      const r = applyStudyEffort(jpRecallDaily, jpRecallActive, "vocab", date2, {
        language: "JP",
        plantWateringMultiplier: 1.29,
      });
      jpRecallDaily = r.dailyEffort;
      jpRecallActive = r.gardenActive;
    }
    const jpTotalWater =
      jpRecallActive.stage * PLANT_STAGE_EFFORT + (jpRecallActive.effortInStage ?? 0);
    expect(jpTotalWater).toBeGreaterThanOrEqual(128);
    expect(jpTotalWater).toBeLessThanOrEqual(130);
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

    // 1) Yesterday (2026-11-29) was unfinished -> studying at 00:43 BRT still counts toward 2026-11-29
    const unfinishedYesterday: DailyEffortState = {
      studyDate: "2026-11-29",
      effortPoints: 58,
      dailyStageAwarded: false,
    };
    const resFinishYesterday = applyStudyEffort(unfinishedYesterday, active, "cloze", lateNight, {
      language: "JP",
    });
    expect(resFinishYesterday.dailyEffort.studyDate).toBe("2026-11-29");
    expect(resFinishYesterday.dailyEffort.effortPoints).toBe(60);

    // 2) Once 2026-11-29 is marked complete (queue cleared), studying again at 00:45 BRT starts 2026-11-30 immediately
    const resStartTodayEarly = applyStudyEffort(
      { ...resFinishYesterday.dailyEffort, dailyStageAwarded: true },
      resFinishYesterday.gardenActive,
      "vocab",
      new Date("2026-11-30T03:45:00Z"),
      { language: "JP" }
    );
    expect(resStartTodayEarly.dailyEffort.studyDate).toBe("2026-11-30");
    expect(resStartTodayEarly.dailyEffort.effortPoints).toBe(1);
    expect(resStartTodayEarly.dailyEffort.dailyStageAwarded).toBe(false);

    // 3) At 04:00 BRT, even an unfinished 2026-11-29 rolls over cleanly to a fresh 2026-11-30
    const fourAmBrt = new Date("2026-11-30T07:00:00Z");
    const resAfterCutoff = applyStudyEffort(unfinishedYesterday, active, "vocab", fourAmBrt, {
      language: "JP",
    });
    expect(resAfterCutoff.dailyEffort.studyDate).toBe("2026-11-30");
    expect(resAfterCutoff.dailyEffort.effortPoints).toBe(1);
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
    ).toBe("Earned for 3 Japanese essays scoring 80+.");
    expect(
      formatSpecialBloomReason({ reason: "Essay Milestone (FR)", language: "FR" }, "pt")
    ).toBe("Conquistada por 3 redações em francês com nota 80+.");
    expect(
      formatSpecialBloomReason({ reason: "Chat Milestone (JP)", language: "JP" }, "en")
    ).toBe("Earned for completing 15 Japanese chats.");
    expect(
      formatSpecialBloomReason({ reason: "Chat Milestone (FR)", language: "FR" }, "pt")
    ).toBe("Conquistada ao concluir 15 conversas em francês.");
    expect(
      formatSpecialBloomReason({ reason: "Graduated MNN L18", language: "JP" }, "en")
    ).toBe("Earned for graduating MNN L18.");
    expect(
      formatSpecialBloomReason({ reason: "Graduated D2 U4 L1", language: "FR" }, "pt")
    ).toBe("Conquistada ao concluir D2 U4 L1.");
  });

  it("keeps lesson/essay milestone species exclusive, includes Hydrangea & Mimosa in daily seeds, and treats Chat as weekly plant growth", () => {
    expect(ESSAY_BLOOM_MIN_SCORE).toBe(80);
    expect(ESSAY_BLOOM_GOAL).toBe(3);
    expect(CHAT_BLOOM_GOAL).toBe(15);
    expect(WEEKLY_CHAT_GOAL).toBe(1);
    expect(VOICE_CHAT_EFFORT_POINTS).toBe(35);
    expect(getExerciseEffortPoints("voice_chat")).toBe(35);

    const dailyJp = getDailySeedSpeciesByLanguage("JP");
    const dailyFr = getDailySeedSpeciesByLanguage("FR");
    expect(dailyJp).toHaveLength(6);
    expect(dailyFr).toHaveLength(6);
    expect(dailyJp).toContain("hydrangea");
    expect(dailyFr).toContain("mimosa");
    for (const id of [...dailyJp, ...dailyFr]) {
      expect(MILESTONE_ONLY_SPECIES.has(id)).toBe(false);
    }

    for (let i = 0; i < 30; i += 1) {
      const [a, b] = pickLanguageMatchedSeeds("ALL");
      expect(MILESTONE_ONLY_SPECIES.has(a)).toBe(false);
      expect(MILESTONE_ONLY_SPECIES.has(b)).toBe(false);
    }

    // Essays: scores below 80 do not count; 3rd qualifying essay in JP awards Moss Bowl; FR is separate
    const makeEssay = (language: "JP" | "FR", accuracyScore: number) => ({
      language,
      prompt: "Weekly topic",
      essayText: "Draft text",
      accuracyScore,
    });
    const priorEssays = [
      makeEssay("JP", 72), // too low
      makeEssay("JP", 82), // #1 JP
      makeEssay("FR", 88), // #1 FR
      makeEssay("JP", 85), // #2 JP
    ];
    expect(
      shouldAwardCompositionMilestoneBloom({
        newComp: makeEssay("JP", 79),
        priorCompositions: priorEssays,
      })
    ).toBeNull();
    expect(
      shouldAwardCompositionMilestoneBloom({
        newComp: makeEssay("JP", 80),
        priorCompositions: priorEssays,
      })
    ).toEqual({ speciesId: "moss", reason: "Essay Milestone (JP)" });
    expect(
      shouldAwardCompositionMilestoneBloom({
        newComp: makeEssay("FR", 85),
        priorCompositions: [makeEssay("FR", 81), makeEssay("FR", 84)],
      })
    ).toEqual({ speciesId: "grapevine", reason: "Essay Milestone (FR)" });

    // Real CompositionEntry shape stores accuracyScore under grading.accuracyScore
    const makeGradedEntry = (language: "JP" | "FR", accuracyScore: number) => ({
      language,
      prompt: "Weekly topic",
      essayText: "Draft text",
      grading: { accuracyScore },
    });
    expect(
      shouldAwardCompositionMilestoneBloom({
        newComp: makeGradedEntry("JP", 84),
        priorCompositions: [makeGradedEntry("JP", 80), makeGradedEntry("JP", 88)],
      })
    ).toEqual({ speciesId: "moss", reason: "Essay Milestone (JP)" });

    // Chats no longer award a special milestone bloom; they water the active plant up to 2/week
    const fullChat = (language: "JP" | "FR", createdAt = "2026-12-14T15:00:00Z") => ({
      language,
      prompt: "[Chat] Weekend",
      essayText: "nook: Q1\nYou: A1\nnook: Q2\nYou: A2\nnook: Q3\nYou: A3\nnook: Q4\nYou: A4",
      createdAt,
    });
    const shortChat = (language: "JP" | "FR", createdAt = "2026-12-14T15:00:00Z") => ({
      language,
      prompt: "[Chat] Short",
      essayText: "nook: Q1\nYou: A1\nnook: Q2\nYou: A2",
      createdAt,
    });
    expect(
      shouldAwardCompositionMilestoneBloom({
        newComp: fullChat("JP"),
        priorCompositions: Array.from({ length: 14 }, () => fullChat("JP")),
      })
    ).toBeNull();

    expect(
      countWeeklyCompletedChats(
        [
          fullChat("JP", "2026-12-13T15:00:00Z"), // Sunday previous week
          fullChat("JP", "2026-12-14T15:00:00Z"), // Monday this week
          shortChat("FR", "2026-12-14T16:00:00Z"), // too few turns
          fullChat("FR", "2026-12-15T15:00:00Z"), // Tuesday this week
        ],
        "2026-12-15"
      )
    ).toBe(2);

    // Alternating language helper picks opposite of latest completed essay/chat
    expect(getNextAlternatingLanguage([], "essay")).toBe("JP");
    expect(getNextAlternatingLanguage([], "chat")).toBe("JP");
    expect(
      getNextAlternatingLanguage(
        [
          {
            language: "JP",
            prompt: "Weekend plans",
            essayText: "週末に映画を見ました。",
            createdAt: "2026-12-14T10:00:00Z",
          },
          shortChat("FR", "2026-12-15T10:00:00Z"),
        ],
        "essay"
      )
    ).toBe("FR");
    expect(
      getNextAlternatingLanguage(
        [
          fullChat("JP", "2026-12-14T15:00:00Z"),
          fullChat("FR", "2026-12-15T15:00:00Z"),
        ],
        "chat"
      )
    ).toBe("JP");
    expect(
      getNextAlternatingLanguage(
        [
          fullChat("FR", "2026-12-14T15:00:00Z"),
          fullChat("JP", "2026-12-15T15:00:00Z"),
        ],
        "chat"
      )
    ).toBe("FR");
  });

  it("counts weekly readings and videos within the current Monday-Sunday ISO week", () => {
    expect(WEEKLY_READ_GOAL).toBe(1);
    expect(WEEKLY_WATCH_GOAL).toBe(1);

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

  it("waters plants without any daily cap", () => {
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
    for (let i = 0; i < 45; i++) {
      const r = applyStudyEffort(daily, active, "produce", date, {
        language: "JP",
        plantWateringMultiplier: 1,
      });
      daily = r.dailyEffort;
      active = r.gardenActive;
    }
    expect(daily.effortPoints).toBe(135);
    expect(daily.dailyStageAwarded).toBe(false);
    expect(active.stage).toBe(1);
    expect(active.effortInStage).toBe(15);
  });

  it("migrates active v1 plants and daily effort to v5 (120 pts/stage) scale once without touching blooms", () => {
    // Primary (JP): Sprout (stage 1) + 300/600 = 900 old pts -> 180 new pts -> Sprout (stage 1) + 60/120
    // Secondary (FR): Seedling (stage 2) + 300/600 = 1,500 old pts -> 300 new pts -> Seedling (stage 2) + 60/120
    const v1Active: GardenActiveState = {
      speciesId: "wisteria",
      language: "JP",
      stage: 1,
      effortInStage: 300,
      secondarySpeciesId: "rose",
      secondaryStage: 2,
      secondaryEffortInStage: 300,
    };
    const v1Daily: DailyEffortState = {
      studyDate: "2026-12-16",
      effortPoints: 450,
      dailyStageAwarded: false,
    };

    const res = migrateGardenScaleToV2({
      gardenActive: v1Active,
      dailyEffort: v1Daily,
    });
    expect(res.migrated).toBe(true);
    expect(res.gardenScaleVersion).toBe(GARDEN_SCALE_VERSION);
    expect(res.gardenActive.stage).toBe(1);
    expect(res.gardenActive.effortInStage).toBe(60);
    expect(res.gardenActive.secondaryStage).toBe(2);
    expect(res.gardenActive.secondaryEffortInStage).toBe(60);
    expect(res.dailyEffort.effortPoints).toBe(90);

    // v4 -> v5: rescale active plants from 250 pts/stage to 120 pts/stage
    const v4ToV5 = migrateGardenScaleToV2({
      gardenScaleVersion: 4,
      gardenActive: {
        speciesId: "maple",
        language: "JP",
        stage: 0,
        effortInStage: 150,
        secondarySpeciesId: "sunflower",
        secondaryStage: 2,
        secondaryEffortInStage: 40,
      },
      dailyEffort: { studyDate: "2026-12-18", effortPoints: 45, dailyStageAwarded: false },
    });
    expect(v4ToV5.migrated).toBe(true);
    expect(v4ToV5.gardenScaleVersion).toBe(5);
    expect(v4ToV5.gardenActive.stage).toBe(1);
    expect(v4ToV5.gardenActive.effortInStage).toBe(30);
    expect(v4ToV5.gardenActive.secondaryStage).toBe(4);
    expect(v4ToV5.gardenActive.secondaryEffortInStage).toBe(60);

    // Idempotent once gardenScaleVersion === GARDEN_SCALE_VERSION
    const second = migrateGardenScaleToV2({
      gardenActive: res.gardenActive,
      dailyEffort: res.dailyEffort,
      gardenScaleVersion: res.gardenScaleVersion,
    });
    expect(second.migrated).toBe(false);
    expect(second.gardenActive).toEqual(res.gardenActive);
    expect(second.dailyEffort).toEqual(res.dailyEffort);

    // v3 -> v4: rescale daily-study blooms (720 pts each) without deleting any plant;
    // oldest un-bloomed grows first, newer ones wait on the Potting Bench, milestone blooms untouched
    const blooms: GardenBloomEvent[] = [
      {
        id: "bloom-jp-2",
        speciesId: "camellia",
        language: "JP",
        reason: "Bloomed from daily study",
        bloomedAt: "2026-12-10T10:00:00Z",
        plantedAt: "2026-12-01T10:00:00Z",
      },
      {
        id: "bloom-jp-1",
        speciesId: "sakura",
        language: "JP",
        reason: "Bloomed from daily study",
        bloomedAt: "2026-11-30T10:00:00Z",
        plantedAt: "2026-11-20T10:00:00Z",
      },
      {
        id: "bloom-milestone",
        speciesId: "bamboo",
        language: "JP",
        reason: "Graduated M-L32",
        bloomedAt: "2026-12-12T10:00:00Z",
      },
    ];
    // Already at v3: active Wisteria has 180 pts + 2 daily blooms * 720 = 1,620 pts
    // -> 1 full bloom kept (sakura, oldest), camellia grows first with 120 pts, wisteria waits!
    const v4 = migrateGardenScaleToV2({
      gardenActive: {
        speciesId: "wisteria",
        language: "JP",
        stage: 0,
        effortInStage: 180,
        plantedAt: "2026-12-15T10:00:00Z",
      },
      dailyEffort: { studyDate: "2026-12-16", effortPoints: 90, dailyStageAwarded: false },
      gardenBlooms: blooms,
      gardenScaleVersion: 3,
    });
    expect(v4.migrated).toBe(true);
    expect(v4.removedBloomIds).toEqual(["bloom-jp-2"]);
    expect(v4.gardenBlooms?.map((b) => b.id)).toEqual(["bloom-jp-1", "bloom-milestone"]);
    expect(v4.gardenActive.speciesId).toBe("camellia");
    expect(v4.gardenActive.stage).toBe(1);
    expect(v4.gardenActive.effortInStage).toBe(0);
    expect(v4.gardenWaitingQueue?.JP).toEqual([
      { speciesId: "wisteria", plantedAt: "2026-12-15T10:00:00Z" },
    ]);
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

  it("detects when weekly Garden Desk actions are still pending vs all finished", async () => {
    const { hasPendingWeeklyDeskActions } = await import("@/lib/garden");
    const completedChat = (iso: string) => ({
      prompt: "[Chat] Café",
      essayText: "You: a\nTutor: b\nYou: c\nTutor: d\nYou: e\nTutor: f\nYou: g\nTutor: h\nYou: i\nTutor: j",
      createdAt: iso,
    });
    const essay = (iso: string) => ({
      prompt: "Describe your weekend",
      essayText: "J'ai lu un livre.",
      createdAt: iso,
    });

    const fullCalendar = {
      "2026-12-14": {
        activities: [
          { kind: "read" as const },
          { kind: "read" as const },
          { kind: "watch" as const },
          { kind: "watch" as const },
        ],
      },
    };
    const fullCompositions = [
      completedChat("2026-12-14T12:00:00Z"),
      completedChat("2026-12-14T14:00:00Z"),
      essay("2026-12-14T16:00:00Z"),
    ];

    // Everything finished -> false (no Open Desk button needed)
    expect(
      hasPendingWeeklyDeskActions({
        studyCalendar: fullCalendar,
        compositions: fullCompositions,
        todayIso: "2026-12-15",
      })
    ).toBe(false);

    // Missing 1 essay -> true
    expect(
      hasPendingWeeklyDeskActions({
        studyCalendar: fullCalendar,
        compositions: fullCompositions.slice(0, 2),
        todayIso: "2026-12-15",
      })
    ).toBe(true);

    // Missing watch -> true
    expect(
      hasPendingWeeklyDeskActions({
        studyCalendar: {
          "2026-12-14": {
            activities: [{ kind: "read" as const }],
          },
        },
        compositions: fullCompositions,
        todayIso: "2026-12-15",
      })
    ).toBe(true);
  });

  it("preserves Full Bloom stage 6 and inherits primary stage for undefined secondaryStage in migrateGardenScaleToV2", () => {
    const bloomed = migrateGardenScaleToV2({
      gardenActive: {
        speciesId: "camellia",
        language: "JP",
        stage: 6,
        effortInStage: 0,
        secondarySpeciesId: "poppy",
        secondaryStage: 6,
        secondaryEffortInStage: 0,
      },
      dailyEffort: { studyDate: "2026-12-16", effortPoints: 0, dailyStageAwarded: false },
    });
    expect(bloomed.migrated).toBe(true);
    expect(bloomed.gardenActive.stage).toBe(6);
    expect(bloomed.gardenActive.effortInStage).toBe(0);
    expect(bloomed.gardenActive.secondaryStage).toBe(6);
    expect(bloomed.gardenActive.secondaryEffortInStage).toBe(0);

    const legacyCompanion = migrateGardenScaleToV2({
      gardenActive: {
        speciesId: "camellia",
        language: "JP",
        stage: 5,
        effortInStage: 0,
        secondarySpeciesId: "poppy",
      },
      dailyEffort: { studyDate: "2026-12-16", effortPoints: 0, dailyStageAwarded: false },
    });
    expect(legacyCompanion.gardenActive.stage).toBe(5);
    expect(legacyCompanion.gardenActive.effortInStage).toBe(0);
    expect(legacyCompanion.gardenActive.secondaryStage).toBe(5);
    expect(legacyCompanion.gardenActive.secondaryEffortInStage).toBe(0);

    const v3Companion = migrateGardenScaleToV2({
      gardenScaleVersion: 3,
      gardenActive: {
        speciesId: "camellia",
        language: "JP",
        stage: 4,
        effortInStage: 0,
        secondarySpeciesId: "poppy",
      },
      dailyEffort: { studyDate: "2026-12-16", effortPoints: 0, dailyStageAwarded: false },
      gardenBlooms: [
        {
          id: "fr-bloom-1",
          speciesId: "lavender",
          language: "FR",
          reason: "Daily study",
          bloomedAt: "2026-12-10T10:00:00.000Z",
        },
      ],
    });
    expect(v3Companion.migrated).toBe(true);
    expect(v3Companion.removedBloomIds).toEqual([]);
    expect(v3Companion.gardenBlooms).toHaveLength(1);

    const v3Both = migrateGardenScaleToV2({
      gardenScaleVersion: 3,
      gardenActive: {
        speciesId: "camellia",
        language: "JP",
        stage: 4,
        effortInStage: 0,
        secondarySpeciesId: "poppy",
      },
      dailyEffort: { studyDate: "2026-12-16", effortPoints: 0, dailyStageAwarded: false },
      gardenBlooms: [
        {
          id: "jp-bloom-1",
          speciesId: "sakura",
          language: "JP",
          reason: "Daily study",
          bloomedAt: "2026-12-08T10:00:00.000Z",
        },
        {
          id: "jp-bloom-2",
          speciesId: "maple",
          language: "JP",
          reason: "Daily study",
          bloomedAt: "2026-12-09T10:00:00.000Z",
        },
        {
          id: "fr-bloom-2",
          speciesId: "lavender",
          language: "FR",
          reason: "Daily study",
          bloomedAt: "2026-12-10T10:00:00.000Z",
        },
      ],
    });
    expect(v3Both.migrated).toBe(true);
    expect(v3Both.gardenBlooms?.map((b) => b.id)).toContain("fr-bloom-2");
    expect(v3Both.removedBloomIds).not.toContain("fr-bloom-2");
  });

  it("tracks StageGrowthModal seen stages per plant so earlier growths never re-appear with a later plant or after undo", () => {
    const today = "2026-12-19";
    const sunflower4to5 = {
      language: "FR" as const,
      speciesId: "sunflower" as const,
      fromStage: 4 as const,
      toStage: 5 as const,
    };
    const maple1to2 = {
      language: "JP" as const,
      speciesId: "maple" as const,
      fromStage: 1 as const,
      toStage: 2 as const,
    };

    // 1. Sunflower grows first -> shown and dismissed
    const seenAfterFr = mergeSeenStageGrowths(null, today, [sunflower4to5]);
    const persisted = parseSeenStageGrowths(JSON.stringify(seenAfterFr), today);

    // 2. Undo + re-answer reaches Sunflower stage 5 again -> filtered out (not re-shown)
    expect(filterUnseenStageGrowths([sunflower4to5], persisted)).toEqual([]);

    // 3. Later, Japanese Maple grows 1 -> 2 while todayPlantGrowths still holds Sunflower 4 -> 5:
    // ONLY Maple should be shown!
    expect(filterUnseenStageGrowths([maple1to2, sunflower4to5], persisted)).toEqual([maple1to2]);

    // 4. Legacy pipe-delimited storage string is also parsed per-plant
    const legacyParsed = parseSeenStageGrowths("2026-12-19|FR:sunflower:4->5", today);
    expect(filterUnseenStageGrowths([maple1to2, sunflower4to5], legacyParsed)).toEqual([maple1to2]);

    // 5. If Maple later grows another stage (2 -> 3), fromStage advances to 2 (not 1 -> 3)
    const seenAfterBoth = mergeSeenStageGrowths(persisted, today, [maple1to2]);
    const maple1to3 = { ...maple1to2, toStage: 3 as const };
    expect(filterUnseenStageGrowths([maple1to3, sunflower4to5], seenAfterBoth)).toEqual([
      { ...maple1to3, fromStage: 2 },
    ]);
  });

  it("sanitizes and merges cross-device dailyPlantGrowth records without losing either language or seen state", () => {
    const dev1 = {
      date: "2026-12-21",
      growths: { JP: { fromStage: 1, toStage: 2 } },
      seen: { JP: { speciesId: "camellia" as const, toStage: 2 } },
    };
    const dev2 = {
      date: "2026-12-21",
      growths: { FR: { fromStage: 2, toStage: 3 } },
    };
    const merged = mergeDailyPlantGrowthRecords(dev1, dev2);
    expect(merged).toEqual({
      date: "2026-12-21",
      growths: {
        JP: { fromStage: 1, toStage: 2 },
        FR: { fromStage: 2, toStage: 3 },
      },
      seen: { JP: { speciesId: "camellia", toStage: 2 } },
    });

    // Multi-stage jump across devices keeps min fromStage and max toStage
    const multiJump = mergeDailyPlantGrowthRecords(merged, {
      date: "2026-12-21",
      growths: { JP: { fromStage: 2, toStage: 3 } },
      seen: { JP: { speciesId: "camellia", toStage: 3 } },
    });
    expect(multiJump?.growths.JP).toEqual({ fromStage: 1, toStage: 3 });
    expect(multiJump?.seen?.JP).toEqual({ speciesId: "camellia", toStage: 3 });

    // Newer study date replaces stale date
    const nextDay = mergeDailyPlantGrowthRecords(merged, {
      date: "2026-12-22",
      growths: { FR: { fromStage: 3, toStage: 4 } },
    });
    expect(nextDay).toEqual({
      date: "2026-12-22",
      growths: { FR: { fromStage: 3, toStage: 4 } },
    });

    // Rejects invalid/non-growing entries
    expect(
      sanitizeDailyPlantGrowth({
        date: "2026-12-21",
        growths: { JP: { fromStage: 3, toStage: 2 } },
      })
    ).toBeUndefined();
  });

  it("detects seeds planted on the active study date across normal, grace, early-tomorrow, and Potting Bench cases", async () => {
    const { isSeedPlantedOnStudyDate } = await import("@/lib/garden");
    const tz = "America/Sao_Paulo";

    // Normal same-day planting (12:00 BRT = 15:00 UTC)
    expect(
      isSeedPlantedOnStudyDate({
        plant: { language: "FR", stage: 0, plantedAt: "2026-12-23T15:00:00Z" },
        studyDate: "2026-12-23",
        now: new Date("2026-12-23T16:00:00Z"),
        timeZone: tz,
      })
    ).toBe(true);

    // Dormant seed planted yesterday is NOT planted today
    expect(
      isSeedPlantedOnStudyDate({
        plant: { language: "FR", stage: 0, plantedAt: "2026-12-22T15:00:00Z" },
        studyDate: "2026-12-23",
        now: new Date("2026-12-23T16:00:00Z"),
        timeZone: tz,
      })
    ).toBe(false);

    // Already grew past stage 0 -> false (growth transition handles it)
    expect(
      isSeedPlantedOnStudyDate({
        plant: { language: "FR", stage: 1, plantedAt: "2026-12-23T15:00:00Z" },
        studyDate: "2026-12-23",
        now: new Date("2026-12-23T16:00:00Z"),
        timeZone: tz,
      })
    ).toBe(false);

    // Late-night grace window (01:30 BRT on Dec 24 belongs to studyDate 2026-12-23)
    expect(
      isSeedPlantedOnStudyDate({
        plant: { language: "FR", stage: 0, plantedAt: "2026-12-24T04:30:00Z" },
        studyDate: "2026-12-23",
        now: new Date("2026-12-24T05:00:00Z"),
        timeZone: tz,
      })
    ).toBe(true);

    // Start tomorrow early (22:30 BRT on Dec 23 with effective studyDate 2026-12-24)
    expect(
      isSeedPlantedOnStudyDate({
        plant: { language: "FR", stage: 0, plantedAt: "2026-12-24T01:30:00Z" },
        studyDate: "2026-12-24",
        now: new Date("2026-12-24T01:45:00Z"),
        timeZone: tz,
      })
    ).toBe(true);

    // Once real Dec 24 arrives (12:00 BRT), a seed planted at 22:30 BRT on Dec 23 is no longer "today"
    expect(
      isSeedPlantedOnStudyDate({
        plant: { language: "FR", stage: 0, plantedAt: "2026-12-24T01:30:00Z" },
        studyDate: "2026-12-24",
        now: new Date("2026-12-24T15:00:00Z"),
        timeZone: tz,
      })
    ).toBe(false);

    // Potting Bench promotion keeps older plantedAt, but same-day daily bloom marks it planted today
    expect(
      isSeedPlantedOnStudyDate({
        plant: { language: "FR", stage: 0, plantedAt: "2026-12-10T15:00:00Z" },
        studyDate: "2026-12-23",
        now: new Date("2026-12-23T16:00:00Z"),
        gardenBlooms: [
          {
            language: "FR",
            reason: "Bloomed from daily study",
            bloomedAt: "2026-12-23T15:10:00Z",
          },
        ],
        timeZone: tz,
      })
    ).toBe(true);
  });

  it("matches PT-BR grammatical gender and EN copy for planted-today Day Complete headlines", async () => {
    const { getPtSpeciesGender } = await import("@/i18n/pt-garden");
    const { PT_MESSAGES } = await import("@/i18n/pt");
    const { EN_MESSAGES } = await import("@/i18n/en");

    expect(getPtSpeciesGender("mimosa")).toBe("f");
    expect(getPtSpeciesGender("wisteria")).toBe("f");
    expect(getPtSpeciesGender("bamboo")).toBe("m");
    expect(getPtSpeciesGender("sunflower")).toBe("m");

    expect(
      PT_MESSAGES.study.celebration.grewAndPlantedHeadline("Glicínia", "Mimosa", getPtSpeciesGender("mimosa"))
    ).toBe("Glicínia cresceu e Mimosa foi plantada");
    expect(
      PT_MESSAGES.study.celebration.grewAndPlantedHeadline("Mimosa", "Bambu", getPtSpeciesGender("bamboo"))
    ).toBe("Mimosa cresceu e Bambu foi plantado");
    expect(PT_MESSAGES.study.celebration.plantedToday("f")).toBe("Plantada hoje");
    expect(PT_MESSAGES.study.celebration.plantedToday("m")).toBe("Plantado hoje");
    expect(PT_MESSAGES.study.celebration.bothPlantedToday("Glicínia e Mimosa", false)).toBe(
      "Glicínia e Mimosa foram plantadas hoje"
    );
    expect(PT_MESSAGES.study.celebration.bothPlantedToday("Bambu e Mimosa", true)).toBe(
      "Bambu e Mimosa foram plantados hoje"
    );

    expect(EN_MESSAGES.study.celebration.grewAndPlantedHeadline("Wisteria", "Mimosa")).toBe(
      "Wisteria grew and Mimosa was planted"
    );
    expect(EN_MESSAGES.study.celebration.plantedToday()).toBe("Planted today");
  });
});

describe("revertDailyPlantGrowthAfterUndo — preserve seen stage milestones on undo", () => {
  it("preserves seen milestone after undoing a second growth today so neither undo nor re-answering re-opens the popup, while a later stage still celebrates", () => {
    const snapDate = "2026-12-29";
    const beforeUndoPlants = [
      { language: "JP" as const, speciesId: "sakura" as const, stage: 3 as const },
    ];
    const revertedPlants = [
      { language: "JP" as const, speciesId: "sakura" as const, stage: 2 as const },
    ];

    // Earlier today: 1 -> 2 (seen: 2). Just now: 2 -> 3 (seen: 3). User clicks Undo (3 -> 2).
    const res = revertDailyPlantGrowthAfterUndo({
      current: {
        date: snapDate,
        growths: { JP: { fromStage: 1, toStage: 3 } },
        seen: { JP: { speciesId: "sakura", toStage: 3 } },
      },
      snapDate,
      prevPlantGrowth: {
        date: snapDate,
        growths: { JP: { fromStage: 1, toStage: 2 } },
      },
      beforeUndoPlants,
      revertedPlants,
    });

    expect(res.changed).toBe(true);
    expect(res.record).toEqual({
      date: snapDate,
      growths: { JP: { fromStage: 1, toStage: 2 } },
      seen: { JP: { speciesId: "sakura", toStage: 3 } },
    });

    const seenAfterUndo = {
      date: snapDate,
      stages: {
        JP: { speciesId: "sakura" as const, toStage: 3 as const },
      },
    };

    // Immediately after Undo: earlier 1 -> 2 growth must NOT re-trigger the popup
    expect(
      filterUnseenStageGrowths(
        [{ language: "JP", speciesId: "sakura", fromStage: 1, toStage: 2 }],
        seenAfterUndo
      )
    ).toEqual([]);

    // Re-answering the card and crossing 2 -> 3 again must NOT repeat the popup
    expect(
      filterUnseenStageGrowths(
        [{ language: "JP", speciesId: "sakura", fromStage: 1, toStage: 3 }],
        seenAfterUndo
      )
    ).toEqual([]);

    // Continuing later today and crossing 3 -> 4 MUST celebrate normally (3 -> 4)
    expect(
      filterUnseenStageGrowths(
        [{ language: "JP", speciesId: "sakura", fromStage: 1, toStage: 4 }],
        seenAfterUndo
      )
    ).toEqual([{ language: "JP", speciesId: "sakura", fromStage: 3, toStage: 4 }]);
  });

  it("preserves seen milestone after undoing the first growth today even when growths becomes empty", () => {
    const snapDate = "2026-12-29";
    const res = revertDailyPlantGrowthAfterUndo({
      current: {
        date: snapDate,
        growths: { JP: { fromStage: 1, toStage: 2 } },
        seen: { JP: { speciesId: "camellia", toStage: 2 } },
      },
      snapDate,
      prevPlantGrowth: { date: "", growths: {} },
      beforeUndoPlants: [
        { language: "JP", speciesId: "camellia", stage: 2 },
      ],
      revertedPlants: [
        { language: "JP", speciesId: "camellia", stage: 1 },
      ],
    });

    expect(res.changed).toBe(true);
    expect(res.record).toEqual({
      date: snapDate,
      growths: {},
      seen: { JP: { speciesId: "camellia", toStage: 2 } },
    });

    // Re-crossing 1 -> 2 today merges with preserved seen: 2 and stays quiet
    const afterReAnswer = mergeDailyPlantGrowthRecords(res.record, {
      date: snapDate,
      growths: { JP: { fromStage: 1, toStage: 2 } },
    });
    expect(afterReAnswer).toEqual({
      date: snapDate,
      growths: { JP: { fromStage: 1, toStage: 2 } },
      seen: { JP: { speciesId: "camellia", toStage: 2 } },
    });
    expect(
      filterUnseenStageGrowths(
        [{ language: "JP", speciesId: "camellia", fromStage: 1, toStage: 2 }],
        {
          date: snapDate,
          stages: { JP: { speciesId: "camellia", toStage: 2 } },
        }
      )
    ).toEqual([]);

    // Next day, seen from yesterday is ignored and 1 -> 2 celebrates normally
    const nextDaySeen = parseSeenStageGrowths(
      JSON.stringify({
        date: snapDate,
        stages: { JP: { speciesId: "camellia", toStage: 2 } },
      }),
      "2026-12-30"
    );
    expect(
      filterUnseenStageGrowths(
        [{ language: "JP", speciesId: "camellia", fromStage: 1, toStage: 2 }],
        nextDaySeen
      )
    ).toEqual([{ language: "JP", speciesId: "camellia", fromStage: 1, toStage: 2 }]);
  });

  it("leaves unrelated languages untouched and does not change record when no stage decreased", () => {
    const snapDate = "2026-12-29";
    const initial = {
      date: snapDate,
      growths: {
        JP: { fromStage: 1, toStage: 2 },
        FR: { fromStage: 2, toStage: 3 },
      },
      seen: {
        JP: { speciesId: "sakura" as const, toStage: 2 },
        FR: { speciesId: "lavender" as const, toStage: 3 },
      },
    };
    const unchanged = revertDailyPlantGrowthAfterUndo({
      current: initial,
      snapDate,
      prevPlantGrowth: { date: snapDate, growths: { FR: { fromStage: 2, toStage: 3 } } },
      beforeUndoPlants: [
        { language: "JP", speciesId: "sakura", stage: 2 },
        { language: "FR", speciesId: "lavender", stage: 3 },
      ],
      revertedPlants: [
        { language: "JP", speciesId: "sakura", stage: 2 },
        { language: "FR", speciesId: "lavender", stage: 3 },
      ],
    });
    expect(unchanged.changed).toBe(false);
    expect(unchanged.record).toBe(initial);

    const jpOnlyReverted = revertDailyPlantGrowthAfterUndo({
      current: initial,
      snapDate,
      prevPlantGrowth: { date: snapDate, growths: { FR: { fromStage: 2, toStage: 3 } } },
      beforeUndoPlants: [
        { language: "JP", speciesId: "sakura", stage: 2 },
        { language: "FR", speciesId: "lavender", stage: 3 },
      ],
      revertedPlants: [
        { language: "JP", speciesId: "sakura", stage: 1 },
        { language: "FR", speciesId: "lavender", stage: 3 },
      ],
    });
    expect(jpOnlyReverted.changed).toBe(true);
    expect(jpOnlyReverted.record).toEqual({
      date: snapDate,
      growths: { FR: { fromStage: 2, toStage: 3 } },
      seen: {
        JP: { speciesId: "sakura", toStage: 2 },
        FR: { speciesId: "lavender", toStage: 3 },
      },
    });
  });
});

