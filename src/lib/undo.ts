import type { CounterClozeProgress } from "@/data/jp-counters";
import { resolveEffectiveStudyDate } from "@/lib/fsrs";
import { addSavedForLaterForDate } from "@/lib/saved-for-later";
import type {
  DailyEffortState,
  GardenActiveState,
  GardenBloomEvent,
  NookStoreState,
  OrchardState,
  ReviewState,
  SkippedStudyCardEntry,
  StudyStreamLockState,
  UnitStatus,
} from "@/types/nook";

export interface RepUndoSnapshot {
  itemId: string;
  unitId: string;
  isRight: boolean;
  createdAtMs: number;
  prevReviewState: ReviewState | undefined;
  prevUnitStatus?: UnitStatus;
  prevDailyEffort: DailyEffortState;
  prevGardenActive: GardenActiveState;
  prevGardenBlooms: GardenBloomEvent[];
  createdGraduationBloomId: string | null;
  prevDefiSprintLessons?: Record<string, number[]> | null;
  prevDefiVocabPrepLessons?: Record<string, number[]> | null;
  prevPriorityLessonId?: string | null;
  prevOrchard?: OrchardState | null;
  wasSavedForLater?: boolean;
  prevCounterProgress?: CounterClozeProgress;
  lockedSkippedIds?: string[];
  prevStreamLock?: { prev: StudyStreamLockState | undefined };
}

/**
 * Pure state rollback for undoing the immediately preceding Study rep.
 * Restores review state (removing it if brand new), unit graduation status,
 * per-lesson Défi Sprint state, priority lesson star, orchard state,
 * saved-for-later membership, stream lock, locked skipped entries,
 * daily effort, active Garden plant progress, and any graduation bloom.
 */
export function applyRepUndo(
  currentState: NookStoreState,
  snapshot: RepUndoSnapshot
): NookStoreState {
  const nextReviewStates = { ...currentState.reviewStates };
  if (snapshot.prevReviewState) {
    nextReviewStates[snapshot.itemId] = snapshot.prevReviewState;
  } else {
    delete nextReviewStates[snapshot.itemId];
  }

  let nextSkipped: Record<string, SkippedStudyCardEntry> | undefined =
    currentState.settings.skippedStudyCards;
  let skippedChanged = false;
  if (snapshot.lockedSkippedIds?.length && nextSkipped) {
    const copy = { ...nextSkipped };
    for (const id of snapshot.lockedSkippedIds) {
      const entry = copy[id];
      if (entry?.lockedForDay) {
        copy[id] = { until: entry.until, studyDate: entry.studyDate };
        skippedChanged = true;
      }
    }
    if (skippedChanged) nextSkipped = copy;
  }

  const restoreSettings =
    snapshot.prevDefiSprintLessons !== undefined ||
    snapshot.prevDefiVocabPrepLessons !== undefined ||
    snapshot.prevPriorityLessonId !== undefined ||
    snapshot.prevOrchard !== undefined ||
    snapshot.wasSavedForLater === true ||
    snapshot.prevStreamLock !== undefined ||
    skippedChanged;

  const snapDate = snapshot.wasSavedForLater
    ? resolveEffectiveStudyDate(snapshot.prevDailyEffort, new Date(snapshot.createdAtMs))
    : undefined;

  return {
    ...currentState,
    reviewStates: nextReviewStates,
    unitStates:
      snapshot.prevUnitStatus !== undefined
        ? {
            ...currentState.unitStates,
            [snapshot.unitId]: snapshot.prevUnitStatus,
          }
        : currentState.unitStates,
    settings: restoreSettings
      ? {
          ...currentState.settings,
          ...(snapshot.prevDefiSprintLessons !== undefined
            ? { defiSprintLessons: snapshot.prevDefiSprintLessons ?? undefined }
            : {}),
          ...(snapshot.prevDefiVocabPrepLessons !== undefined
            ? { defiVocabPrepLessons: snapshot.prevDefiVocabPrepLessons ?? undefined }
            : {}),
          ...(snapshot.prevPriorityLessonId !== undefined
            ? { priorityLessonId: snapshot.prevPriorityLessonId ?? undefined }
            : {}),
          ...(snapshot.prevOrchard !== undefined
            ? { orchard: snapshot.prevOrchard ?? undefined }
            : {}),
          ...(snapshot.wasSavedForLater && snapDate
            ? {
                savedForLater: addSavedForLaterForDate(
                  currentState.settings.savedForLater,
                  snapshot.itemId,
                  snapDate
                ),
              }
            : {}),
          ...(skippedChanged ? { skippedStudyCards: nextSkipped } : {}),
          ...(snapshot.prevStreamLock !== undefined
            ? { studyStreamLock: snapshot.prevStreamLock.prev }
            : {}),
        }
      : currentState.settings,
    dailyEffort: { ...snapshot.prevDailyEffort },
    gardenActive: { ...snapshot.prevGardenActive },
    gardenBlooms: [...snapshot.prevGardenBlooms],
  };
}

function areTimestampsEqual(
  a: Date | string | null | undefined,
  b: Date | string | null | undefined
): boolean {
  if (a == null && b == null) return true;
  if (a == null || b == null) return false;
  const aMs = a instanceof Date ? a.getTime() : Date.parse(a);
  const bMs = b instanceof Date ? b.getTime() : Date.parse(b);
  if (Number.isFinite(aMs) && Number.isFinite(bMs)) {
    return aMs === bMs;
  }
  return String(a) === String(b);
}

function areDailyEffortsEqual(a: DailyEffortState, b: DailyEffortState): boolean {
  return (
    a.studyDate === b.studyDate &&
    a.effortPoints === b.effortPoints &&
    a.dailyStageAwarded === b.dailyStageAwarded
  );
}

function areGardenActivesEqual(a: GardenActiveState, b: GardenActiveState): boolean {
  if (
    a.speciesId !== b.speciesId ||
    a.language !== b.language ||
    a.stage !== b.stage ||
    (a.effortInStage ?? 0) !== (b.effortInStage ?? 0) ||
    !areTimestampsEqual(a.plantedAt, b.plantedAt)
  ) {
    return false;
  }
  const aSec = a.secondarySpeciesId ?? undefined;
  const bSec = b.secondarySpeciesId ?? undefined;
  if (aSec !== bSec) return false;
  if (!aSec) return true;
  return (
    (a.secondaryStage ?? 0) === (b.secondaryStage ?? 0) &&
    (a.secondaryEffortInStage ?? 0) === (b.secondaryEffortInStage ?? 0) &&
    areTimestampsEqual(a.secondaryPlantedAt, b.secondaryPlantedAt)
  );
}

function areReviewStatesEqual(a: ReviewState | undefined, b: ReviewState | undefined): boolean {
  if (!a && !b) return true;
  if (!a || !b) return false;
  if (
    a.itemId !== b.itemId ||
    a.sprintRightCount !== b.sprintRightCount ||
    a.isBacklogTrickle !== b.isBacklogTrickle ||
    (a.deferredUntil ?? null) !== (b.deferredUntil ?? null) ||
    a.lapseCount !== b.lapseCount ||
    !areTimestampsEqual(a.lastMissedAt, b.lastMissedAt) ||
    (a.masteredAt ?? null) !== (b.masteredAt ?? null)
  ) {
    return false;
  }
  const ac = a.fsrsCard;
  const bc = b.fsrsCard;
  if (
    !areTimestampsEqual(ac.due, bc.due) ||
    !areTimestampsEqual(ac.last_review, bc.last_review) ||
    ac.stability !== bc.stability ||
    ac.difficulty !== bc.difficulty ||
    (ac.scheduled_days ?? 0) !== (bc.scheduled_days ?? 0) ||
    (ac.reps ?? 0) !== (bc.reps ?? 0) ||
    (ac.lapses ?? 0) !== (bc.lapses ?? 0) ||
    (ac.learning_steps ?? 0) !== (bc.learning_steps ?? 0) ||
    ac.state !== bc.state
  ) {
    return false;
  }
  const aw = a.weakSpot;
  const bw = b.weakSpot;
  if (Boolean(aw) !== Boolean(bw)) return false;
  if (aw && bw) {
    if (
      aw.active !== bw.active ||
      aw.recurring !== bw.recurring ||
      aw.missCount !== bw.missCount ||
      aw.entryCount !== bw.entryCount ||
      aw.rightStreak !== bw.rightStreak ||
      !areTimestampsEqual(aw.enteredAt, bw.enteredAt)
    ) {
      return false;
    }
  }
  const ao = a.customOverrides;
  const bo = b.customOverrides;
  if (
    (ao?.front ?? undefined) !== (bo?.front ?? undefined) ||
    (ao?.meaning ?? undefined) !== (bo?.meaning ?? undefined)
  ) {
    return false;
  }
  return true;
}

function areOrchardStatesEqual(
  a: OrchardState | undefined,
  b: OrchardState | undefined
): boolean {
  if (!a && !b) return true;
  if (!a || !b) return false;
  for (const lang of ["PT", "EN"] as const) {
    const ap = a.active?.[lang];
    const bp = b.active?.[lang];
    if (Boolean(ap) !== Boolean(bp)) return false;
    if (ap && bp) {
      if (
        ap.speciesId !== bp.speciesId ||
        ap.language !== bp.language ||
        ap.stage !== bp.stage ||
        ap.effortInStage !== bp.effortInStage ||
        !areTimestampsEqual(ap.plantedAt, bp.plantedAt)
      ) {
        return false;
      }
    }
  }
  const ah = a.harvests ?? [];
  const bh = b.harvests ?? [];
  if (ah.length !== bh.length) return false;
  for (let i = 0; i < ah.length; i += 1) {
    if (
      ah[i].id !== bh[i].id ||
      ah[i].speciesId !== bh[i].speciesId ||
      ah[i].language !== bh[i].language ||
      !areTimestampsEqual(ah[i].harvestedAt, bh[i].harvestedAt) ||
      !areTimestampsEqual(ah[i].plantedAt, bh[i].plantedAt)
    ) {
      return false;
    }
  }
  return true;
}

function areNumberListMapsEqual(
  a: Record<string, number[]> | undefined,
  b: Record<string, number[]> | undefined
): boolean {
  const aKeys = a ? Object.keys(a) : [];
  const bKeys = b ? Object.keys(b) : [];
  if (aKeys.length !== bKeys.length) return false;
  for (const key of aKeys) {
    if (!b || !Object.hasOwn(b, key)) return false;
    const al = a![key] ?? [];
    const bl = b[key] ?? [];
    if (al.length !== bl.length) return false;
    for (let i = 0; i < al.length; i += 1) {
      if (al[i] !== bl[i]) return false;
    }
  }
  return true;
}

function areStreamLocksEqual(
  a: StudyStreamLockState | undefined,
  b: StudyStreamLockState | undefined
): boolean {
  if (!a && !b) return true;
  if (!a || !b) return false;
  return (
    a.date === b.date &&
    (a.ALL ?? undefined) === (b.ALL ?? undefined) &&
    (a.JP ?? undefined) === (b.JP ?? undefined) &&
    (a.FR ?? undefined) === (b.FR ?? undefined)
  );
}

/**
 * Returns true if a cloud sync snapshot materially changed any slice covered by an
 * active rep undo snapshot, using order-insensitive structural comparisons so Postgres
 * jsonb key reordering or timestamptz formatting differences never wipe a valid undo.
 */
export function shouldClearRepUndoAfterSync(
  prev: NookStoreState,
  next: NookStoreState,
  itemId: string,
  snapshot?: Pick<
    RepUndoSnapshot,
    | "unitId"
    | "prevUnitStatus"
    | "prevOrchard"
    | "prevDefiSprintLessons"
    | "prevDefiVocabPrepLessons"
    | "prevPriorityLessonId"
    | "prevStreamLock"
  >
): boolean {
  if (!areDailyEffortsEqual(prev.dailyEffort, next.dailyEffort)) return true;
  if (!areGardenActivesEqual(prev.gardenActive, next.gardenActive)) return true;
  if (
    prev.gardenBlooms.length !== next.gardenBlooms.length ||
    prev.gardenBlooms.some((b, i) => b.id !== next.gardenBlooms[i]?.id)
  ) {
    return true;
  }
  const prevRev = Object.hasOwn(prev.reviewStates, itemId) ? prev.reviewStates[itemId] : undefined;
  const nextRev = Object.hasOwn(next.reviewStates, itemId) ? next.reviewStates[itemId] : undefined;
  if (!areReviewStatesEqual(prevRev, nextRev)) return true;

  if (snapshot) {
    if (
      snapshot.prevOrchard !== undefined &&
      !areOrchardStatesEqual(prev.settings.orchard, next.settings.orchard)
    ) {
      return true;
    }
    if (snapshot.prevUnitStatus !== undefined) {
      const prevUnit = Object.hasOwn(prev.unitStates, snapshot.unitId)
        ? prev.unitStates[snapshot.unitId]
        : undefined;
      const nextUnit = Object.hasOwn(next.unitStates, snapshot.unitId)
        ? next.unitStates[snapshot.unitId]
        : undefined;
      if (prevUnit !== nextUnit) return true;
    }
    if (
      snapshot.prevDefiSprintLessons !== undefined &&
      !areNumberListMapsEqual(prev.settings.defiSprintLessons, next.settings.defiSprintLessons)
    ) {
      return true;
    }
    if (
      snapshot.prevDefiVocabPrepLessons !== undefined &&
      !areNumberListMapsEqual(
        prev.settings.defiVocabPrepLessons,
        next.settings.defiVocabPrepLessons
      )
    ) {
      return true;
    }
    if (
      snapshot.prevPriorityLessonId !== undefined &&
      (prev.settings.priorityLessonId ?? null) !== (next.settings.priorityLessonId ?? null)
    ) {
      return true;
    }
    if (
      snapshot.prevStreamLock !== undefined &&
      !areStreamLocksEqual(prev.settings.studyStreamLock, next.settings.studyStreamLock)
    ) {
      return true;
    }
  }

  return false;
}
