import { createEmptyCard, fsrs, Rating, type Card } from "ts-fsrs";
import type {
  CurriculumUnit,
  LanguageFilter,
  ReviewState,
  StudyItem,
  UnitStatus,
} from "@/types/nook";

export const SPRINT_MASTERY_THRESHOLD = 3; // Fixed 3x Right per item

const scheduler = fsrs({
  enable_fuzz: true,
  maximum_interval: 365,
});

export function todayIsoDate(now: Date = new Date()): string {
  return now.toISOString().slice(0, 10);
}

export function tomorrowIsoDate(now: Date = new Date()): string {
  const next = new Date(now.getTime() + 24 * 60 * 60 * 1000);
  return next.toISOString().slice(0, 10);
}

export function createInitialReviewState(
  itemId: string,
  options?: { isBacklogTrickle?: boolean; now?: Date }
): ReviewState {
  const now = options?.now ?? new Date();
  return {
    itemId,
    fsrsCard: createEmptyCard(now),
    sprintRightCount: 0,
    isBacklogTrickle: options?.isBacklogTrickle ?? false,
    deferredUntil: null,
    lapseCount: 0,
    lastMissedAt: null,
  };
}

/**
 * Normalize serialized FSRS Card date fields (strings -> Date instances)
 * after hydrating from localStorage or JSONB.
 */
export function hydrateCard(raw: Card): Card {
  return {
    ...raw,
    due: raw.due instanceof Date ? raw.due : new Date(raw.due),
    last_review: raw.last_review
      ? raw.last_review instanceof Date
        ? raw.last_review
        : new Date(raw.last_review)
      : undefined,
  };
}

/**
 * Pure binary FSRS grading: Wrong -> Again, Right -> Good.
 * - Backlog trickle items graded Right on first sight jump 30+ days immediately.
 * - Sprint items increment sprintRightCount on Right and reset to 0 on Wrong.
 */
export function gradeBinaryReview(
  existing: ReviewState | undefined,
  itemId: string,
  isRight: boolean,
  options?: { isBacklogTrickle?: boolean; now?: Date }
): ReviewState {
  const now = options?.now ?? new Date();
  const base =
    existing ??
    createInitialReviewState(itemId, {
      isBacklogTrickle: options?.isBacklogTrickle,
      now,
    });

  const hydrated = hydrateCard(base.fsrsCard);
  const rating = isRight ? Rating.Good : Rating.Again;
  const result = scheduler.repeat(hydrated, now);
  const nextCard: Card = { ...result[rating].card };

  // First-sight Right on a reverse-chronological backlog trickle item pushes it 30+ days out
  if (isRight && base.isBacklogTrickle && hydrated.reps === 0) {
    const thirtyTwoDaysMs = 32 * 24 * 60 * 60 * 1000;
    nextCard.scheduled_days = Math.max(nextCard.scheduled_days, 32);
    nextCard.stability = Math.max(nextCard.stability, 32);
    nextCard.due = new Date(now.getTime() + thirtyTwoDaysMs);
  }

  return {
    ...base,
    fsrsCard: nextCard,
    sprintRightCount: isRight ? base.sprintRightCount + 1 : 0,
    isBacklogTrickle: isRight ? false : base.isBacklogTrickle,
    deferredUntil: null,
    lapseCount: isRight ? base.lapseCount : base.lapseCount + 1,
    lastMissedAt: isRight ? base.lastMissedAt : now.toISOString(),
  };
}

export function deferReviewToTomorrow(
  existing: ReviewState | undefined,
  itemId: string,
  now: Date = new Date()
): ReviewState {
  const base = existing ?? createInitialReviewState(itemId, { now });
  return {
    ...base,
    deferredUntil: tomorrowIsoDate(now),
  };
}

/**
 * Check whether every item in a Sprint unit has reached fixed 3x Right mastery.
 */
export function getUnitMasteryStats(
  unitId: string,
  allItems: StudyItem[],
  reviewStates: Record<string, ReviewState>
): { mastered: number; total: number; isComplete: boolean } {
  const unitItems = allItems.filter((i) => i.unitId === unitId);
  const total = unitItems.length;
  if (total === 0) return { mastered: 0, total: 0, isComplete: false };

  const mastered = unitItems.filter(
    (item) => (reviewStates[item.id]?.sprintRightCount ?? 0) >= SPRINT_MASTERY_THRESHOLD
  ).length;

  return { mastered, total, isComplete: mastered >= total };
}

/**
 * Shift all FSRS due timestamps forward cleanly when exiting Pause / Trip mode
 * so zero overdue backlog accumulates.
 */
export function shiftReviewsForTripResume(
  reviewStates: Record<string, ReviewState>,
  tripStartedAtIso: string,
  now: Date = new Date()
): Record<string, ReviewState> {
  const startedMs = new Date(tripStartedAtIso).getTime();
  const elapsedMs = Math.max(0, now.getTime() - startedMs);
  if (elapsedMs === 0) return reviewStates;

  const updated: Record<string, ReviewState> = {};
  for (const [id, st] of Object.entries(reviewStates)) {
    const card = hydrateCard(st.fsrsCard);
    updated[id] = {
      ...st,
      fsrsCard: {
        ...card,
        due: new Date(card.due.getTime() + elapsedMs),
      },
    };
  }
  return updated;
}

/**
 * Build the prioritized Study queue:
 * 1. Sprint items (highest priority, never overdue-shamed)
 * 2. Due Maintenance items
 * 3. Reverse-chronological backlog trickle items (newest completed lessons first)
 */
export function buildStudyQueue(params: {
  units: CurriculumUnit[];
  unitStates: Record<string, UnitStatus>;
  items: StudyItem[];
  reviewStates: Record<string, ReviewState>;
  langFilter: LanguageFilter;
  quickOnly: boolean;
  focusUnitId?: string | null;
  now?: Date;
}): StudyItem[] {
  const now = params.now ?? new Date();
  const today = todayIsoDate(now);
  const unitMap = new Map(params.units.map((u) => [u.id, u]));

  const eligible = params.items.filter((item) => {
    if (params.langFilter !== "ALL" && item.language !== params.langFilter) {
      return false;
    }
    if (params.quickOnly && !item.isQuickEligible) {
      return false;
    }
    if (params.focusUnitId && item.unitId !== params.focusUnitId) {
      return false;
    }

    const status = params.unitStates[item.unitId] ?? "locked";
    if (status === "locked") return false;

    const rev = params.reviewStates[item.id];
    if (rev?.deferredUntil && rev.deferredUntil > today) {
      return false;
    }
    return true;
  });

  // Sort: Sprint first (unmastered first) -> due Maintenance -> reverse-chronological trickle
  return [...eligible].sort((a, b) => {
    const statusA = params.unitStates[a.unitId] ?? "locked";
    const statusB = params.unitStates[b.unitId] ?? "locked";

    const revA = params.reviewStates[a.id];
    const revB = params.reviewStates[b.id];

    const score = (item: StudyItem, status: UnitStatus, rev?: ReviewState): number => {
      if (params.focusUnitId) {
        return rev?.sprintRightCount ?? 0;
      }
      if (status === "sprint") {
        // Unmastered sprint cards first, recently missed at the very front
        const masteredPenalty = (rev?.sprintRightCount ?? 0) >= SPRINT_MASTERY_THRESHOLD ? 50 : 0;
        const lapseBonus = rev && rev.lapseCount > 0 ? -10 : 0;
        return 0 + masteredPenalty + lapseBonus;
      }
      // Maintenance / Trickle
      if (!rev || rev.isBacklogTrickle) {
        // Reverse-chronological: higher sortOrder (newer lesson) comes first
        const order = unitMap.get(item.unitId)?.sortOrder ?? 0;
        return 200 - order;
      }
      const dueMs = hydrateCard(rev.fsrsCard).due.getTime();
      return dueMs <= now.getTime() ? 100 : 500 + (dueMs - now.getTime()) / 86400000;
    };

    return score(a, statusA, revA) - score(b, statusB, revB);
  });
}

/**
 * Weak Spots: items missed at least twice (or once recently) across all unlocked units.
 */
export function getWeakSpots(
  items: StudyItem[],
  reviewStates: Record<string, ReviewState>,
  unitStates: Record<string, UnitStatus>,
  langFilter: LanguageFilter = "ALL"
): Array<{ item: StudyItem; review: ReviewState }> {
  return items
    .filter((item) => {
      if (langFilter !== "ALL" && item.language !== langFilter) return false;
      if ((unitStates[item.unitId] ?? "locked") === "locked") return false;
      const rev = reviewStates[item.id];
      return Boolean(rev && rev.lapseCount >= 2);
    })
    .map((item) => ({ item, review: reviewStates[item.id] }))
    .sort((a, b) => b.review.lapseCount - a.review.lapseCount);
}
