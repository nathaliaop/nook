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
