import type {
  BotanicalSpeciesId,
  DailyEffortState,
  GardenActiveState,
  GardenBloomEvent,
  NookStoreState,
  ReviewState,
  UnitStatus,
} from "@/types/nook";

export interface RepUndoSnapshot {
  itemId: string;
  unitId: string;
  isRight: boolean;
  createdAtMs: number;
  prevReviewState: ReviewState | undefined;
  prevUnitStatus: UnitStatus;
  prevDailyEffort: DailyEffortState;
  prevGardenActive: GardenActiveState;
  prevGardenBlooms: GardenBloomEvent[];
  createdGraduationBloomId: string | null;
  prevDayJustCompleted: boolean;
  prevActiveBloomedSpecies: BotanicalSpeciesId | null;
  prevDefiSprintLessons?: Record<string, number[]> | null;
  prevDefiVocabPrepLessons?: Record<string, number[]> | null;
  prevPriorityLessonId?: string | null;
}

/**
 * Pure state rollback for undoing the immediately preceding Study rep.
 * Restores review state (removing it if brand new), unit graduation status,
 * per-lesson Défi Sprint state, priority lesson star, daily effort, active
 * Garden plant progress, and any graduation bloom.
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

  const restoreSettings =
    snapshot.prevDefiSprintLessons !== undefined ||
    snapshot.prevDefiVocabPrepLessons !== undefined ||
    snapshot.prevPriorityLessonId !== undefined;

  return {
    ...currentState,
    reviewStates: nextReviewStates,
    unitStates: {
      ...currentState.unitStates,
      [snapshot.unitId]: snapshot.prevUnitStatus,
    },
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
        }
      : currentState.settings,
    dailyEffort: { ...snapshot.prevDailyEffort },
    gardenActive: { ...snapshot.prevGardenActive },
    gardenBlooms: [...snapshot.prevGardenBlooms],
  };
}
