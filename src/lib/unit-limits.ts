import type { CurriculumUnit, UnitStatus } from "@/types/nook";

export interface RetireCompetingResult {
  nextUnitStates: Record<string, UnitStatus>;
  retiredUnitIds: string[];
  nextDefiSprintLessons: Record<string, number[]> | undefined;
  defiSprintLessonsChanged: boolean;
  nextDefiVocabPrepLessons: Record<string, number[]> | undefined;
  defiVocabPrepLessonsChanged: boolean;
  priorityCleared: boolean;
}

/**
 * Enforces single-active-slot caps per curriculum track:
 * - MNN: max 1 active Sprint and max 1 active Vocab Prep (putting another lesson
 *   into Sprint or Vocab moves the previous one in that slot to Maintenance).
 * - Kanji (BKB): max 1 active Sprint (previous BKB Sprint -> Maintenance).
 * - Défi: max 1 active Sprint and max 1 active Vocab Prep across all Défi units
 *   and sub-lessons (previous Défi lesson in that slot -> Maintenance).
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
      nextDefiVocabPrepLessons: defiVocabPrepLessons,
      defiVocabPrepLessonsChanged: false,
      priorityCleared: false,
    };
  }

  // MNN and Défi have a dedicated Vocab Prep slot; BKB enforces Sprint only
  if (targetMode === "vocab_prep" && targetUnit.track !== "mnn" && targetUnit.track !== "defi") {
    return {
      nextUnitStates: unitStates,
      retiredUnitIds: [],
      nextDefiSprintLessons: defiSprintLessons,
      defiSprintLessonsChanged: false,
      nextDefiVocabPrepLessons: defiVocabPrepLessons,
      defiVocabPrepLessonsChanged: false,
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
      const hasRemainingDefiSprint =
        targetUnit.track === "defi" &&
        targetMode === "vocab_prep" &&
        (defiSprintLessons?.[unit.id]?.length ?? 0) > 0;
      nextUnitStates[unit.id] = hasRemainingDefiVocabPrep
        ? "vocab_prep"
        : hasRemainingDefiSprint
          ? "sprint"
          : "maintenance";
      retiredUnitIds.push(unit.id);
      if (
        priorityLessonId &&
        (priorityLessonId === unit.id || priorityLessonId.startsWith(`${unit.id}:`))
      ) {
        const survivingIndices = hasRemainingDefiVocabPrep
          ? (defiVocabPrepLessons?.[unit.id] ?? [])
          : hasRemainingDefiSprint
            ? (defiSprintLessons?.[unit.id] ?? [])
            : [];
        const prioritySurvives = survivingIndices.some(
          (idx) => priorityLessonId === `${unit.id}:${idx}`
        );
        if (!prioritySurvives) {
          priorityCleared = true;
        }
      }
    }
  }

  let nextDefiSprintLessons = defiSprintLessons ? { ...defiSprintLessons } : undefined;
  let defiSprintLessonsChanged = false;
  let nextDefiVocabPrepLessons = defiVocabPrepLessons ? { ...defiVocabPrepLessons } : undefined;
  let defiVocabPrepLessonsChanged = false;

  if (targetUnit.track === "defi" && targetMode === "sprint") {
    if (nextDefiSprintLessons) {
      for (const otherId of Object.keys(nextDefiSprintLessons)) {
        if (otherId !== targetUnitId) {
          const removedIndices = nextDefiSprintLessons[otherId] ?? [];
          if (
            priorityLessonId &&
            removedIndices.some((idx) => priorityLessonId === `${otherId}:${idx}`)
          ) {
            priorityCleared = true;
          }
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
        const survivesInVocab = (defiVocabPrepLessons?.[targetUnitId] ?? []).some(
          (idx) => priorityLessonId === `${targetUnitId}:${idx}`
        );
        if (!survivesInVocab) {
          priorityCleared = true;
        }
      }
    }

    if (nextDefiSprintLessons && Object.keys(nextDefiSprintLessons).length === 0) {
      nextDefiSprintLessons = undefined;
    }
  } else if (targetUnit.track === "defi" && targetMode === "vocab_prep") {
    if (nextDefiVocabPrepLessons) {
      for (const otherId of Object.keys(nextDefiVocabPrepLessons)) {
        if (otherId !== targetUnitId) {
          const removedIndices = nextDefiVocabPrepLessons[otherId] ?? [];
          if (
            priorityLessonId &&
            removedIndices.some((idx) => priorityLessonId === `${otherId}:${idx}`)
          ) {
            priorityCleared = true;
          }
          delete nextDefiVocabPrepLessons[otherId];
          defiVocabPrepLessonsChanged = true;
        }
      }
    }

    if (typeof targetDefiLessonIndex === "number") {
      const prevIndices = nextDefiVocabPrepLessons?.[targetUnitId];
      const hasOtherVocabSibling =
        prevIndices === undefined ||
        prevIndices.some((idx) => idx !== targetDefiLessonIndex);
      if (hasOtherVocabSibling) {
        nextDefiVocabPrepLessons = {
          ...(nextDefiVocabPrepLessons ?? {}),
          [targetUnitId]: [targetDefiLessonIndex],
        };
        defiVocabPrepLessonsChanged = true;
      }
      if (
        priorityLessonId &&
        priorityLessonId.startsWith(`${targetUnitId}:`) &&
        priorityLessonId !== `${targetUnitId}:${targetDefiLessonIndex}`
      ) {
        const survivesInSprint = (defiSprintLessons?.[targetUnitId] ?? []).some(
          (idx) => priorityLessonId === `${targetUnitId}:${idx}`
        );
        if (!survivesInSprint) {
          priorityCleared = true;
        }
      }
    }

    if (nextDefiVocabPrepLessons && Object.keys(nextDefiVocabPrepLessons).length === 0) {
      nextDefiVocabPrepLessons = undefined;
    }
  }

  return {
    nextUnitStates,
    retiredUnitIds,
    nextDefiSprintLessons: defiSprintLessonsChanged ? nextDefiSprintLessons : defiSprintLessons,
    defiSprintLessonsChanged,
    nextDefiVocabPrepLessons: defiVocabPrepLessonsChanged
      ? nextDefiVocabPrepLessons
      : defiVocabPrepLessons,
    defiVocabPrepLessonsChanged,
    priorityCleared,
  };
}
