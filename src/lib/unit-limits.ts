import type { CurriculumUnit, UnitStatus } from "@/types/nook";

export interface RetireCompetingResult {
  nextUnitStates: Record<string, UnitStatus>;
  retiredUnitIds: string[];
  nextDefiSprintLessons: Record<string, number[]> | undefined;
  defiSprintLessonsChanged: boolean;
  priorityCleared: boolean;
}

/**
 * Enforces single-active-slot caps per curriculum track:
 * - MNN: max 1 active Sprint and max 1 active Vocab Prep (putting another lesson
 *   into Sprint or Vocab moves the previous one in that slot to Maintenance).
 * - Kanji (BKB): max 1 active Sprint (previous BKB Sprint -> Maintenance).
 * - Défi: max 1 active Sprint across all Défi units and sub-lessons (previous
 *   Défi Sprint unit or sibling sub-lesson -> Maintenance).
 */
export function retireCompetingActiveUnits(params: {
  units: CurriculumUnit[];
  unitStates: Record<string, UnitStatus>;
  targetUnitId: string;
  targetMode: "sprint" | "vocab_prep";
  targetDefiLessonIndex?: number;
  defiSprintLessons?: Record<string, number[]>;
  defiVocabPrepLessons?: Record<string, number[]>;
  priorityLessonId?: string;
}): RetireCompetingResult {
  const {
    units,
    unitStates,
    targetUnitId,
    targetMode,
    targetDefiLessonIndex,
    defiSprintLessons,
    defiVocabPrepLessons,
    priorityLessonId,
  } = params;

  const targetUnit = units.find((u) => u.id === targetUnitId);
  if (!targetUnit || targetUnit.track === "docs") {
    return {
      nextUnitStates: unitStates,
      retiredUnitIds: [],
      nextDefiSprintLessons: defiSprintLessons,
      defiSprintLessonsChanged: false,
      priorityCleared: false,
    };
  }

  // Only MNN has a dedicated Vocab Prep slot; BKB and Défi enforce Sprint only
  if (targetMode === "vocab_prep" && targetUnit.track !== "mnn") {
    return {
      nextUnitStates: unitStates,
      retiredUnitIds: [],
      nextDefiSprintLessons: defiSprintLessons,
      defiSprintLessonsChanged: false,
      priorityCleared: false,
    };
  }

  const nextUnitStates: Record<string, UnitStatus> = { ...unitStates };
  const retiredUnitIds: string[] = [];
  let priorityCleared = false;

  const trackUnits = units.filter((u) => u.track === targetUnit.track);
  for (const unit of trackUnits) {
    if (unit.id === targetUnitId) continue;
    if ((nextUnitStates[unit.id] ?? "locked") === targetMode) {
      const hasRemainingDefiVocabPrep =
        targetUnit.track === "defi" &&
        targetMode === "sprint" &&
        (defiVocabPrepLessons?.[unit.id]?.length ?? 0) > 0;
      nextUnitStates[unit.id] = hasRemainingDefiVocabPrep ? "vocab_prep" : "maintenance";
      retiredUnitIds.push(unit.id);
      if (
        priorityLessonId &&
        (priorityLessonId === unit.id || priorityLessonId.startsWith(`${unit.id}:`))
      ) {
        priorityCleared = true;
      }
    }
  }

  let nextDefiSprintLessons = defiSprintLessons ? { ...defiSprintLessons } : undefined;
  let defiSprintLessonsChanged = false;

  if (targetUnit.track === "defi" && targetMode === "sprint") {
    if (nextDefiSprintLessons) {
      for (const otherId of Object.keys(nextDefiSprintLessons)) {
        if (otherId !== targetUnitId) {
          delete nextDefiSprintLessons[otherId];
          defiSprintLessonsChanged = true;
        }
      }
    }

    if (typeof targetDefiLessonIndex === "number") {
      const prevIndices = nextDefiSprintLessons?.[targetUnitId];
      const hasOtherSprintSibling =
        prevIndices === undefined ||
        prevIndices.some((idx) => idx !== targetDefiLessonIndex);
      if (hasOtherSprintSibling) {
        nextDefiSprintLessons = {
          ...(nextDefiSprintLessons ?? {}),
          [targetUnitId]: [targetDefiLessonIndex],
        };
        defiSprintLessonsChanged = true;
      }
      if (
        priorityLessonId &&
        priorityLessonId.startsWith(`${targetUnitId}:`) &&
        priorityLessonId !== `${targetUnitId}:${targetDefiLessonIndex}`
      ) {
        priorityCleared = true;
      }
    }

    if (nextDefiSprintLessons && Object.keys(nextDefiSprintLessons).length === 0) {
      nextDefiSprintLessons = undefined;
    }
  }

  return {
    nextUnitStates,
    retiredUnitIds,
    nextDefiSprintLessons,
    defiSprintLessonsChanged,
    priorityCleared,
  };
}
