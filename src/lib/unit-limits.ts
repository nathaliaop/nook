import type { CurriculumUnit, UnitStatus } from "@/types/nook";

export interface RetireCompetingResult {
  nextUnitStates: Record<string, UnitStatus>;
  retiredUnitIds: string[];
  nextDefiSprintLessons: Record<string, number[]> | undefined;
  defiSprintLessonsChanged: boolean;
  nextDefiVocabPrepLessons: Record<string, number[]> | undefined;
  defiVocabPrepLessonsChanged: boolean;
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
}): RetireCompetingResult {
  const {
    units,
    unitStates,
    targetUnitId,
    targetMode,
    targetDefiLessonIndex,
    defiSprintLessons,
    defiVocabPrepLessons,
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
    };
  }

  const nextUnitStates: Record<string, UnitStatus> = { ...unitStates };
  const retiredUnitIds: string[] = [];

  const UNSAFE_KEYS = new Set(["__proto__", "constructor", "prototype"]);

  const cloneCleanDefiMap = (
    raw: Record<string, number[]> | undefined
  ): { map: Record<string, number[]> | undefined; sanitizedChange: boolean } => {
    if (raw === undefined) return { map: undefined, sanitizedChange: false };
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
      return { map: undefined, sanitizedChange: true };
    }
    const out: Record<string, number[]> = {};
    let sanitizedChange = false;
    for (const [k, v] of Object.entries(raw)) {
      const cleanKey = k.trim();
      if (!cleanKey || UNSAFE_KEYS.has(cleanKey)) {
        sanitizedChange = true;
        continue;
      }
      if (!Array.isArray(v)) {
        sanitizedChange = true;
        continue;
      }
      const clean = Array.from(
        new Set(
          v.filter((n): n is number => typeof n === "number" && Number.isInteger(n) && n >= 0)
        )
      ).sort((a, b) => a - b);
      if (clean.length === 0) {
        sanitizedChange = true;
        continue;
      }
      if (
        cleanKey !== k ||
        Object.hasOwn(out, cleanKey) ||
        clean.length !== v.length ||
        clean.some((n, idx) => n !== v[idx])
      ) {
        sanitizedChange = true;
      }
      out[cleanKey] = Object.hasOwn(out, cleanKey)
        ? Array.from(new Set([...out[cleanKey], ...clean])).sort((a, b) => a - b)
        : clean;
    }
    return {
      map: Object.keys(out).length > 0 ? out : undefined,
      sanitizedChange,
    };
  };

  const cleanSprintInit = cloneCleanDefiMap(defiSprintLessons);
  const cleanVocabPrepInit = cloneCleanDefiMap(defiVocabPrepLessons);

  const trackUnits = units.filter((u) => u.track === targetUnit.track);
  for (const unit of trackUnits) {
    if (unit.id === targetUnitId) continue;
    const currentUnitStatus = Object.hasOwn(nextUnitStates, unit.id)
      ? nextUnitStates[unit.id]
      : "locked";
    if (currentUnitStatus === targetMode) {
      const hasRemainingDefiVocabPrep =
        targetUnit.track === "defi" &&
        targetMode === "sprint" &&
        Boolean(
          cleanVocabPrepInit.map &&
            Object.hasOwn(cleanVocabPrepInit.map, unit.id) &&
            cleanVocabPrepInit.map[unit.id].length > 0
        );
      const hasRemainingDefiSprint =
        targetUnit.track === "defi" &&
        targetMode === "vocab_prep" &&
        Boolean(
          cleanSprintInit.map &&
            Object.hasOwn(cleanSprintInit.map, unit.id) &&
            cleanSprintInit.map[unit.id].length > 0
        );
      nextUnitStates[unit.id] = hasRemainingDefiVocabPrep
        ? "vocab_prep"
        : hasRemainingDefiSprint
          ? "sprint"
          : "maintenance";
      retiredUnitIds.push(unit.id);
    }
  }

  let nextDefiSprintLessons = cleanSprintInit.map;
  let defiSprintLessonsChanged = cleanSprintInit.sanitizedChange;
  let nextDefiVocabPrepLessons = cleanVocabPrepInit.map;
  let defiVocabPrepLessonsChanged = cleanVocabPrepInit.sanitizedChange;

  const hasValidTargetDefiLessonIndex =
    typeof targetDefiLessonIndex === "number" &&
    Number.isInteger(targetDefiLessonIndex) &&
    targetDefiLessonIndex >= 0;

  if (targetUnit.track === "defi" && targetMode === "sprint") {
    if (nextDefiSprintLessons) {
      for (const otherId of Object.keys(nextDefiSprintLessons)) {
        if (otherId !== targetUnitId) {
          delete nextDefiSprintLessons[otherId];
          defiSprintLessonsChanged = true;
        }
      }
    }

    if (hasValidTargetDefiLessonIndex) {
      const prevIndices =
        nextDefiSprintLessons && Object.hasOwn(nextDefiSprintLessons, targetUnitId)
          ? nextDefiSprintLessons[targetUnitId]
          : undefined;
      const needsTargetUpdate =
        !Array.isArray(prevIndices) ||
        prevIndices.length !== 1 ||
        prevIndices[0] !== targetDefiLessonIndex;
      if (needsTargetUpdate) {
        nextDefiSprintLessons = {
          ...(nextDefiSprintLessons ?? {}),
          [targetUnitId]: [targetDefiLessonIndex],
        };
        defiSprintLessonsChanged = true;
      }
    }

    if (nextDefiSprintLessons && Object.keys(nextDefiSprintLessons).length === 0) {
      nextDefiSprintLessons = undefined;
    }
  } else if (targetUnit.track === "defi" && targetMode === "vocab_prep") {
    if (nextDefiVocabPrepLessons) {
      for (const otherId of Object.keys(nextDefiVocabPrepLessons)) {
        if (otherId !== targetUnitId) {
          delete nextDefiVocabPrepLessons[otherId];
          defiVocabPrepLessonsChanged = true;
        }
      }
    }

    if (hasValidTargetDefiLessonIndex) {
      const prevIndices =
        nextDefiVocabPrepLessons && Object.hasOwn(nextDefiVocabPrepLessons, targetUnitId)
          ? nextDefiVocabPrepLessons[targetUnitId]
          : undefined;
      const needsTargetUpdate =
        !Array.isArray(prevIndices) ||
        prevIndices.length !== 1 ||
        prevIndices[0] !== targetDefiLessonIndex;
      if (needsTargetUpdate) {
        nextDefiVocabPrepLessons = {
          ...(nextDefiVocabPrepLessons ?? {}),
          [targetUnitId]: [targetDefiLessonIndex],
        };
        defiVocabPrepLessonsChanged = true;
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
  };
}
