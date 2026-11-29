import type {
  BotanicalSpeciesId,
  DailyEffortState,
  ExerciseType,
  GardenActiveState,
  GardenBloomEvent,
  Language,
  LanguageFilter,
} from "@/types/nook";
import { todayIsoDate } from "./fsrs";

export const DAILY_EFFORT_TARGET = 220;
export const CONDENSE_THRESHOLD = 3; // 3x -> bouquet / grove / orchard / zen moss garden

export const STAGE_LABELS = ["Seed", "Sprout", "Leaf", "Bloom"] as const;

export interface BotanicalSpeciesMeta {
  id: BotanicalSpeciesId;
  language: Language;
  singleName: string;
  condensedName: string;
  unitNoun: string; // e.g. "stalk", "stem", "tree", "bloom"
  condensedType: string;
}

export const BOTANICAL_SPECIES: Record<BotanicalSpeciesId, BotanicalSpeciesMeta> = {
  camellia: {
    id: "camellia",
    language: "JP",
    singleName: "Japanese Camellia (椿)",
    condensedName: "Camellia Bouquet (花束)",
    unitNoun: "bloom",
    condensedType: "bouquet",
  },
  bamboo: {
    id: "bamboo",
    language: "JP",
    singleName: "Bamboo (竹)",
    condensedName: "Bamboo Grove (竹林)",
    unitNoun: "stalk",
    condensedType: "grove",
  },
  moss: {
    id: "moss",
    language: "JP",
    singleName: "Moss Bowl (苔)",
    condensedName: "Zen Moss Garden (苔庭)",
    unitNoun: "bowl",
    condensedType: "garden",
  },
  lavender: {
    id: "lavender",
    language: "FR",
    singleName: "Lavender (Lavande)",
    condensedName: "Lavender Bouquet",
    unitNoun: "stem",
    condensedType: "bouquet",
  },
  olive: {
    id: "olive",
    language: "FR",
    singleName: "Olive Tree (Olivier)",
    condensedName: "Olive Orchard (Oliveraie)",
    unitNoun: "tree",
    condensedType: "orchard",
  },
  fig: {
    id: "fig",
    language: "FR",
    singleName: "Fig Tree (Figuier)",
    condensedName: "Fig Orchard (Pomar)",
    unitNoun: "tree",
    condensedType: "orchard",
  },
};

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
    if (nextActive.stage < 3) {
      nextActive.stage = (nextActive.stage + 1) as 0 | 1 | 2 | 3;
    }
    if (nextActive.stage === 3) {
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

export function pickSurpriseSpecies(exclude?: BotanicalSpeciesId): BotanicalSpeciesId {
  const all = Object.keys(BOTANICAL_SPECIES) as BotanicalSpeciesId[];
  const pool = exclude ? all.filter((s) => s !== exclude) : all;
  return pool[Math.floor(Math.random() * pool.length)];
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
  isCondensed: boolean;
  count: number;
  subtitle: string;
  history: GardenBloomEvent[];
}

/**
 * Group repeated bloom events by species so 3+ blooms automatically condense
 * into bouquets, groves, orchards, or zen gardens.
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
    const isCondensed = count >= CONDENSE_THRESHOLD;
    const remaining = CONDENSE_THRESHOLD - count;
    const plural = count === 1 ? meta.unitNoun : `${meta.unitNoun}s`;

    results.push({
      speciesId,
      language: meta.language,
      displayName: isCondensed ? meta.condensedName : meta.singleName,
      isCondensed,
      count,
      subtitle: isCondensed
        ? `${count} ${plural} · condensed ${meta.condensedType}`
        : `${count} ${plural} · ${remaining} more → ${meta.condensedName.split(" (")[0]}`,
      history: sorted,
    });
  }

  return results.sort((a, b) => {
    const aTime = new Date(a.history[0]?.bloomedAt ?? 0).getTime();
    const bTime = new Date(b.history[0]?.bloomedAt ?? 0).getTime();
    return bTime - aTime;
  });
}
