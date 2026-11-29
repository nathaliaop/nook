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
 * Target cadence inside each priority tier:
 * 70% Word & Kanji recognition/writing (50% vocab + 20% kanji) and
 * 30% Grammar, Reading & Speaking (nuance, cloze, transform, reading, produce, speak).
 * For languages without kanji (FR), kanji slots fall back to vocab (still 70% word / 30% grammar).
 */
export const WORD_KANJI_CADENCE: ReadonlyArray<"vocab" | "kanji" | "grammar"> = [
  "vocab",
  "vocab",
  "grammar",
  "vocab",
  "kanji",
  "vocab",
  "grammar",
  "vocab",
  "kanji",
  "grammar",
];

function interleaveWordPriority(tierItems: StudyItem[]): StudyItem[] {
  if (tierItems.length <= 2) return tierItems;

  const vocabQ: StudyItem[] = [];
  const kanjiQ: StudyItem[] = [];
  const grammarQ: StudyItem[] = [];

  for (const item of tierItems) {
    if (item.exerciseType === "vocab") vocabQ.push(item);
    else if (item.exerciseType === "kanji") kanjiQ.push(item);
    else grammarQ.push(item);
  }

  const out: StudyItem[] = [];
  let slot = 0;

  while (vocabQ.length > 0 || kanjiQ.length > 0 || grammarQ.length > 0) {
    const desired = WORD_KANJI_CADENCE[slot % WORD_KANJI_CADENCE.length];
    slot += 1;

    let next: StudyItem | undefined;
    if (desired === "vocab") {
      next = vocabQ.shift() ?? kanjiQ.shift() ?? grammarQ.shift();
    } else if (desired === "kanji") {
      next = kanjiQ.shift() ?? vocabQ.shift() ?? grammarQ.shift();
    } else {
      next = grammarQ.shift() ?? vocabQ.shift() ?? kanjiQ.shift();
    }

    if (next) out.push(next);
  }

  return out;
}

/**
 * Build the prioritized Study queue:
 * 1. Sprint items (highest priority, never overdue-shamed)
 * 2. Due Maintenance items
 * 3. Reverse-chronological backlog trickle items (newest completed lessons first)
 * Within each priority tier, items follow a ~70% Word & Kanji / ~30% Grammar cadence.
 */
export function buildStudyQueue(params: {
  units: CurriculumUnit[];
  unitStates: Record<string, UnitStatus>;
  items: StudyItem[];
  reviewStates: Record<string, ReviewState>;
  langFilter: LanguageFilter;
  quickOnly: boolean;
  canSpeak?: boolean;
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
    if (params.canSpeak === false && item.exerciseType === "speak") {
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

  if (params.focusUnitId) {
    const sorted = [...eligible].sort(
      (a, b) =>
        (params.reviewStates[a.id]?.sprintRightCount ?? 0) -
        (params.reviewStates[b.id]?.sprintRightCount ?? 0)
    );
    return interleaveWordPriority(sorted);
  }

  // Group into calm priority tiers, then apply 70/30 word-priority interleaving per tier
  const sprintActive: StudyItem[] = [];
  const sprintMastered: StudyItem[] = [];
  const dueMaint: StudyItem[] = [];
  const trickle: StudyItem[] = [];
  const futureMaint: StudyItem[] = [];

  for (const item of eligible) {
    const status = params.unitStates[item.unitId] ?? "locked";
    const rev = params.reviewStates[item.id];
    if (status === "sprint") {
      if ((rev?.sprintRightCount ?? 0) >= SPRINT_MASTERY_THRESHOLD) {
        sprintMastered.push(item);
      } else {
        sprintActive.push(item);
      }
    } else if (!rev || rev.isBacklogTrickle) {
      trickle.push(item);
    } else {
      const dueMs = hydrateCard(rev.fsrsCard).due.getTime();
      if (dueMs <= now.getTime()) {
        dueMaint.push(item);
      } else {
        futureMaint.push(item);
      }
    }
  }

  // Recently missed Sprint items stay at the front of their exercise bucket
  sprintActive.sort((a, b) => {
    const lapseA = params.reviewStates[a.id]?.lapseCount ?? 0;
    const lapseB = params.reviewStates[b.id]?.lapseCount ?? 0;
    if ((lapseA > 0) !== (lapseB > 0)) return lapseA > 0 ? -1 : 1;
    return 0;
  });

  // Reverse-chronological backlog trickle: newest completed lessons first
  trickle.sort((a, b) => {
    const orderA = unitMap.get(a.unitId)?.sortOrder ?? 0;
    const orderB = unitMap.get(b.unitId)?.sortOrder ?? 0;
    return orderB - orderA;
  });

  futureMaint.sort((a, b) => {
    const dueA = hydrateCard(params.reviewStates[a.id].fsrsCard).due.getTime();
    const dueB = hydrateCard(params.reviewStates[b.id].fsrsCard).due.getTime();
    return dueA - dueB;
  });

  return [
    ...interleaveWordPriority(sprintActive),
    ...interleaveWordPriority(sprintMastered),
    ...interleaveWordPriority(dueMaint),
    ...interleaveWordPriority(trickle),
    ...interleaveWordPriority(futureMaint),
  ];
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
