import type {
  BotanicalSpeciesId,
  DailyEffortState,
  ExerciseType,
  GardenActiveState,
  GardenBloomEvent,
  Language,
  LanguageFilter,
  PlantStage,
} from "@/types/nook";
import { todayIsoDate } from "./fsrs";

export const DAILY_EFFORT_TARGET = 220;
export const MAX_PLANT_STAGE: PlantStage = 6;
export const CONDENSE_THRESHOLDS = [1, 3, 6, 12] as const;
export const CONDENSE_THRESHOLD = 3; // Tier 2 condensing threshold

export type CondenseTier = 1 | 2 | 3 | 4;

export const STAGE_LABELS = [
  "Seed",
  "Sprout",
  "Seedling",
  "Leaves",
  "Budding",
  "Opening",
  "Full Bloom",
] as const;

export interface BotanicalSpeciesMeta {
  id: BotanicalSpeciesId;
  language: Language;
  singleName: string; // Tier 1 (1-2x)
  condensedName: string; // Tier 2 (3-5x)
  tierNames: readonly [string, string, string, string]; // Tiers 1..4
  unitNoun: string; // e.g. "stalk", "stem", "tree", "bloom"
}

export const BOTANICAL_SPECIES: Record<BotanicalSpeciesId, BotanicalSpeciesMeta> = {
  // ==================== Japanese Flora (JP — 8 species) ====================
  camellia: {
    id: "camellia",
    language: "JP",
    singleName: "Japanese Camellia (椿)",
    condensedName: "Camellia Bouquet (花束)",
    tierNames: [
      "Japanese Camellia (椿)",
      "Camellia Bouquet (花束)",
      "Camellia Bed",
      "Camellia Garden (椿園)",
    ],
    unitNoun: "bloom",
  },
  bamboo: {
    id: "bamboo",
    language: "JP",
    singleName: "Bamboo (竹)",
    condensedName: "Bamboo Cluster",
    tierNames: [
      "Bamboo (竹)",
      "Bamboo Cluster",
      "Bamboo Grove (竹林)",
      "Bamboo Forest (大竹林)",
    ],
    unitNoun: "stalk",
  },
  moss: {
    id: "moss",
    language: "JP",
    singleName: "Moss Bowl (苔)",
    condensedName: "Moss Trio",
    tierNames: [
      "Moss Bowl (苔)",
      "Moss Trio",
      "Moss Courtyard",
      "Zen Moss Garden (苔庭)",
    ],
    unitNoun: "bowl",
  },
  sakura: {
    id: "sakura",
    language: "JP",
    singleName: "Cherry Blossom (桜)",
    condensedName: "Blossom Spray",
    tierNames: [
      "Cherry Blossom (桜)",
      "Blossom Spray",
      "Sakura Row (桜並木)",
      "Hanami Grove (花見林)",
    ],
    unitNoun: "branch",
  },
  maple: {
    id: "maple",
    language: "JP",
    singleName: "Japanese Maple (紅葉)",
    condensedName: "Autumn Trio",
    tierNames: [
      "Japanese Maple (紅葉)",
      "Autumn Trio",
      "Maple Slope",
      "Temple Maple Garden (紅葉園)",
    ],
    unitNoun: "sapling",
  },
  wisteria: {
    id: "wisteria",
    language: "JP",
    singleName: "Wisteria (藤)",
    condensedName: "Hanging Spray",
    tierNames: [
      "Wisteria (藤)",
      "Hanging Spray",
      "Wisteria Trellis (藤棚)",
      "Wisteria Tunnel (藤のトンネル)",
    ],
    unitNoun: "vine",
  },
  hydrangea: {
    id: "hydrangea",
    language: "JP",
    singleName: "Hydrangea (紫陽花)",
    condensedName: "Hydrangea Bouquet",
    tierNames: [
      "Hydrangea (紫陽花)",
      "Hydrangea Bouquet",
      "Rainy Hedge",
      "Temple Hydrangea Path (紫陽花の小径)",
    ],
    unitNoun: "stem",
  },
  bonsai: {
    id: "bonsai",
    language: "JP",
    singleName: "Pine Bonsai (松)",
    condensedName: "Pine Trio",
    tierNames: [
      "Pine Bonsai (松)",
      "Pine Trio",
      "Courtyard Pines",
      "Sanctuary Pine Grove (松林)",
    ],
    unitNoun: "pine",
  },

  // ==================== French Flora (FR — 8 species) ====================
  lavender: {
    id: "lavender",
    language: "FR",
    singleName: "Lavender (Lavande)",
    condensedName: "Lavender Bouquet",
    tierNames: [
      "Lavender (Lavande)",
      "Lavender Bouquet",
      "Lavender Row",
      "Provence Field (Champ de Lavande)",
    ],
    unitNoun: "stem",
  },
  olive: {
    id: "olive",
    language: "FR",
    singleName: "Olive Tree (Olivier)",
    condensedName: "Olive Trio",
    tierNames: [
      "Olive Tree (Olivier)",
      "Olive Trio",
      "Olive Grove",
      "Olive Orchard (Oliveraie)",
    ],
    unitNoun: "tree",
  },
  fig: {
    id: "fig",
    language: "FR",
    singleName: "Fig Tree (Figuier)",
    condensedName: "Fig Trio",
    tierNames: [
      "Fig Tree (Figuier)",
      "Fig Trio",
      "Fig Grove",
      "Fig Orchard (Verger de Figuiers)",
    ],
    unitNoun: "tree",
  },
  poppy: {
    id: "poppy",
    language: "FR",
    singleName: "Poppy (Coquelicot)",
    condensedName: "Wild Poppy Bunch",
    tierNames: [
      "Poppy (Coquelicot)",
      "Wild Poppy Bunch",
      "Poppy Bed",
      "Normandy Meadow (Pré de Coquelicots)",
    ],
    unitNoun: "stem",
  },
  grapevine: {
    id: "grapevine",
    language: "FR",
    singleName: "Grapevine (Vigne)",
    condensedName: "Vine Trellis",
    tierNames: [
      "Grapevine (Vigne)",
      "Vine Trellis",
      "Vineyard Row",
      "Hillside Vineyard (Vignoble)",
    ],
    unitNoun: "vine",
  },
  sunflower: {
    id: "sunflower",
    language: "FR",
    singleName: "Sunflower (Tournesol)",
    condensedName: "Sunflower Trio",
    tierNames: [
      "Sunflower (Tournesol)",
      "Sunflower Trio",
      "Sunflower Border",
      "Sunlit Field (Champ de Tournesols)",
    ],
    unitNoun: "stalk",
  },
  rose: {
    id: "rose",
    language: "FR",
    singleName: "Rose (Rose de Grasse)",
    condensedName: "Rose Bouquet",
    tierNames: [
      "Rose (Rose de Grasse)",
      "Rose Bouquet",
      "Rose Bed",
      "Roseraie",
    ],
    unitNoun: "stem",
  },
  mimosa: {
    id: "mimosa",
    language: "FR",
    singleName: "Mimosa (Mimosa)",
    condensedName: "Mimosa Sprays",
    tierNames: [
      "Mimosa (Mimosa)",
      "Mimosa Sprays",
      "Golden Mimosa Grove",
      "Riviera Mimosa Slope (Colline de Mimosas)",
    ],
    unitNoun: "spray",
  },
};

export const ALL_SPECIES_IDS = Object.keys(BOTANICAL_SPECIES) as BotanicalSpeciesId[];

export function isBotanicalSpeciesId(value: string): value is BotanicalSpeciesId {
  return Object.prototype.hasOwnProperty.call(BOTANICAL_SPECIES, value);
}

export function clampPlantStage(value: number): PlantStage {
  const n = Math.floor(Number.isFinite(value) ? value : 0);
  if (n <= 0) return 0;
  if (n >= MAX_PLANT_STAGE) return MAX_PLANT_STAGE;
  return n as PlantStage;
}

export function getSpeciesByLanguage(langFilter: LanguageFilter): BotanicalSpeciesId[] {
  if (langFilter === "ALL") return [...ALL_SPECIES_IDS];
  return ALL_SPECIES_IDS.filter((id) => BOTANICAL_SPECIES[id].language === langFilter);
}

export function getCondenseTier(count: number): CondenseTier {
  if (count >= 12) return 4;
  if (count >= 6) return 3;
  if (count >= 3) return 2;
  return 1;
}

function getNextTierThreshold(tier: CondenseTier): number | null {
  if (tier === 1) return 3;
  if (tier === 2) return 6;
  if (tier === 3) return 12;
  return null;
}

function pluralizeUnit(noun: string, count: number): string {
  if (count === 1) return noun;
  if (noun.endsWith("ch") || noun.endsWith("sh") || noun.endsWith("s")) {
    return `${noun}es`;
  }
  return `${noun}s`;
}

export function getExerciseEffortPoints(type: ExerciseType | "essay"): number {
  if (type === "essay") return DAILY_EFFORT_TARGET;
  if (
    type === "kanji" ||
    type === "cloze" ||
    type === "transform" ||
    type === "produce" ||
    type === "speak"
  ) {
    return 10;
  }
  return 5; // vocab, nuance, reading
}

export function getGentleDailyPhrase(effortPoints: number): string {
  const ratio = effortPoints / DAILY_EFFORT_TARGET;
  if (ratio >= 1) return "Done for today";
  if (ratio >= 0.75) return "Almost there for today";
  if (ratio >= 0.35) return "Growing nicely";
  if (effortPoints > 0) return "Just started";
  return "Quiet today";
}

export interface EffortUpdateResult {
  dailyEffort: DailyEffortState;
  gardenActive: GardenActiveState;
  justCompletedDay: boolean;
  justBloomedActivePlant: boolean;
}

/**
 * Apply effort points to today's daily goal.
 * - Capped strictly at 1 daily plant growth stage per day (continuing study after 100% never double-grows).
 * - 7 stages (0..6): 6 completed study days grow a seed to Full Bloom.
 * - Missing days never wilts or resets gardenActive.stage.
 */
export function applyStudyEffort(
  currentDaily: DailyEffortState,
  currentActive: GardenActiveState,
  exerciseType: ExerciseType | "essay",
  now: Date = new Date()
): EffortUpdateResult {
  const today = todayIsoDate(now);
  const daily: DailyEffortState =
    currentDaily.studyDate === today
      ? { ...currentDaily }
      : { studyDate: today, effortPoints: 0, dailyStageAwarded: false };

  const delta = getExerciseEffortPoints(exerciseType);
  daily.effortPoints = Math.min(DAILY_EFFORT_TARGET, daily.effortPoints + delta);

  let justCompletedDay = false;
  let justBloomedActivePlant = false;
  const nextActive: GardenActiveState = { ...currentActive };

  if (daily.effortPoints >= DAILY_EFFORT_TARGET && !daily.dailyStageAwarded) {
    daily.dailyStageAwarded = true;
    justCompletedDay = true;
    if (nextActive.stage < MAX_PLANT_STAGE) {
      nextActive.stage = clampPlantStage(nextActive.stage + 1);
    }
    if (nextActive.stage === MAX_PLANT_STAGE) {
      justBloomedActivePlant = true;
    }
  }

  return {
    dailyEffort: daily,
    gardenActive: nextActive,
    justCompletedDay,
    justBloomedActivePlant,
  };
}

/**
 * Pick 2 distinct random seed species matched to the active language filter:
 * - JP mode -> 2 random Japanese flora
 * - FR mode -> 2 random French flora
 * - ALL mode -> 2 random species across all 16 JP + FR flora
 * Always excludes the species that just bloomed when possible.
 */
export function pickLanguageMatchedSeeds(
  langFilter: LanguageFilter,
  exclude?: BotanicalSpeciesId,
  rng: () => number = Math.random
): [BotanicalSpeciesId, BotanicalSpeciesId] {
  const base = getSpeciesByLanguage(langFilter);
  const filtered = exclude ? base.filter((id) => id !== exclude) : [...base];
  const pool = filtered.length >= 2 ? filtered : [...base];

  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return [pool[0], pool[1]];
}

export function pickSurpriseSpecies(
  exclude?: BotanicalSpeciesId,
  langFilter: LanguageFilter = "ALL"
): BotanicalSpeciesId {
  const base = getSpeciesByLanguage(langFilter);
  const pool = exclude ? base.filter((s) => s !== exclude) : base;
  const list = pool.length > 0 ? pool : base;
  return list[Math.floor(Math.random() * list.length)];
}

export function getMilestoneSpecies(language: Language, kind: "lesson" | "essay"): BotanicalSpeciesId {
  if (language === "JP") {
    return kind === "lesson" ? "bamboo" : "moss";
  }
  return kind === "lesson" ? "olive" : "lavender";
}

export interface CondensedSpecimen {
  speciesId: BotanicalSpeciesId;
  language: Language;
  displayName: string;
  tier: CondenseTier;
  isCondensed: boolean;
  count: number;
  subtitle: string;
  history: GardenBloomEvent[];
}

/**
 * Group repeated bloom events by species into a 4-tier botanical evolution:
 * - Tier 1 (1-2): Single plant
 * - Tier 2 (3-5): Bouquet / Cluster / Trio
 * - Tier 3 (6-11): Bed / Grove / Row
 * - Tier 4 (12+): Full Sanctuary / Forest / Field / Orchard
 * Always preserves and displays the exact total plant count (never hides behind "12+").
 */
export function condenseGardenBlooms(
  blooms: GardenBloomEvent[],
  langFilter: LanguageFilter = "ALL"
): CondensedSpecimen[] {
  const grouped = new Map<BotanicalSpeciesId, GardenBloomEvent[]>();

  for (const bloom of blooms) {
    if (langFilter !== "ALL" && bloom.language !== langFilter) continue;
    const list = grouped.get(bloom.speciesId) ?? [];
    list.push(bloom);
    grouped.set(bloom.speciesId, list);
  }

  const results: CondensedSpecimen[] = [];
  for (const [speciesId, list] of grouped.entries()) {
    const meta = BOTANICAL_SPECIES[speciesId];
    if (!meta) continue;
    const sorted = [...list].sort(
      (a, b) => new Date(b.bloomedAt).getTime() - new Date(a.bloomedAt).getTime()
    );
    const count = sorted.length;
    const tier = getCondenseTier(count);
    const isCondensed = tier >= 2;
    const displayName = meta.tierNames[tier - 1];
    const plural = pluralizeUnit(meta.unitNoun, count);
    let subtitle: string;
    if (tier !== 4) {
      const nextThreshold = getNextTierThreshold(tier)!;
      const remaining = nextThreshold - count;
      const nextTierLabel = meta.tierNames[tier].split(" (")[0];
      subtitle = `${count} ${plural} · ${remaining} more → ${nextTierLabel}`;
    } else {
      subtitle = `${count} ${plural} · Full sanctuary`;
    }

    results.push({
      speciesId,
      language: meta.language,
      displayName,
      tier,
      isCondensed,
      count,
      subtitle,
      history: sorted,
    });
  }

  return results.sort((a, b) => {
    const aTime = new Date(a.history[0]?.bloomedAt ?? 0).getTime();
    const bTime = new Date(b.history[0]?.bloomedAt ?? 0).getTime();
    return bTime - aTime;
  });
}
