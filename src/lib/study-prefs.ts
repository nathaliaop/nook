import type { ExerciseType } from "@/types/nook";

export const STUDY_PREFS_STORAGE_KEY = "nook_study_prefs_v3";
const LEGACY_STUDY_PREFS_STORAGE_KEY = "nook_study_prefs_v2";
export const SPEAK_SNOOZE_MS = 60 * 60 * 1000;
export const LISTEN_SNOOZE_MS = 60 * 60 * 1000;

export interface StudyTogglePrefs {
  canSpeak: boolean;
  canListen: boolean;
  /** Epoch ms when a 1-hour Speak snooze expires, or null when not snoozed. */
  speakSnoozedUntil: number | null;
  /** Epoch ms when a 1-hour Listen snooze expires, or null when not snoozed. */
  listenSnoozedUntil: number | null;
  /** Effective study date (YYYY-MM-DD) when Quick mode was enabled; resets automatically on the next study day. */
  quickModeDate?: string | null;
  /** Effective study date (YYYY-MM-DD) when Online cards first was enabled; resets automatically on the next study day. */
  onlineFirstDate?: string | null;
  /** Effective study date (YYYY-MM-DD) when Write first was enabled; resets automatically on the next study day. */
  writeFirstDate?: string | null;
}

export const DEFAULT_STUDY_TOGGLE_PREFS: StudyTogglePrefs = {
  canSpeak: true,
  canListen: true,
  speakSnoozedUntil: null,
  listenSnoozedUntil: null,
};

/**
 * Quick mode keeps vocab, kanji_read, reading, nuance, listen, speak, and cloze,
 * filtering out only heavy writing/production exercises (produce, transform, kanji Write).
 */
export function isQuickModeExcludedType(type: ExerciseType): boolean {
  return type === "produce" || type === "transform" || type === "kanji";
}

export type PriorityStudyMode = "quick" | "online" | "write";

/**
 * Quick cards first front-loads lightweight cards (everything except Write,
 * Produce, and Transform) while keeping heavy cards right behind them in order.
 */
export function isQuickFirstCardType(type: ExerciseType): boolean {
  return !isQuickModeExcludedType(type);
}

export function matchesPriorityStudyMode(
  mode: PriorityStudyMode,
  type: ExerciseType
): boolean {
  if (mode === "quick") return isQuickFirstCardType(type);
  if (mode === "online") return isOnlineFirstCardType(type);
  return isWriteFirstCardType(type);
}

/**
 * Online cards first front-loads AI-graded writing exercises (produce and transform)
 * while leaving Speak, Listen, and offline recall/writing cards in their original order.
 */
export function isOnlineFirstCardType(type: ExerciseType): boolean {
  return type === "produce" || type === "transform";
}

/**
 * Write first front-loads kanji/kana stroke-writing cards ("kanji")
 * while keeping all other cards in their original order.
 */
export function isWriteFirstCardType(type: ExerciseType): boolean {
  return type === "kanji";
}

export function resolveQuickModeActive(
  quickModeDate: string | null | undefined,
  effectiveStudyDate: string
): boolean {
  if (typeof quickModeDate !== "string") return false;
  const trimmed = quickModeDate.trim();
  if (!trimmed) return false;
  return trimmed === effectiveStudyDate;
}

export function resolveOnlineFirstActive(
  onlineFirstDate: string | null | undefined,
  effectiveStudyDate: string
): boolean {
  if (typeof onlineFirstDate !== "string") return false;
  const trimmed = onlineFirstDate.trim();
  if (!trimmed) return false;
  return trimmed === effectiveStudyDate;
}

export function resolveWriteFirstActive(
  writeFirstDate: string | null | undefined,
  effectiveStudyDate: string
): boolean {
  if (typeof writeFirstDate !== "string") return false;
  const trimmed = writeFirstDate.trim();
  if (!trimmed) return false;
  return trimmed === effectiveStudyDate;
}

/**
 * Stably partition a Study queue so lightweight Quick cards come first
 * without disturbing relative order inside either half.
 */
export function prioritizeQuickItems<T extends { exerciseType: ExerciseType }>(
  items: T[]
): T[] {
  const quick: T[] = [];
  const rest: T[] = [];
  for (const item of items) {
    if (isQuickFirstCardType(item.exerciseType)) {
      quick.push(item);
    } else {
      rest.push(item);
    }
  }
  return quick.length === 0 || rest.length === 0 ? items : [...quick, ...rest];
}

/**
 * Stably partition a Study queue so AI-graded Produce and Transform cards come first
 * without disturbing relative order inside either half.
 */
export function prioritizeOnlineAiItems<T extends { exerciseType: ExerciseType }>(
  items: T[]
): T[] {
  const online: T[] = [];
  const rest: T[] = [];
  for (const item of items) {
    if (isOnlineFirstCardType(item.exerciseType)) {
      online.push(item);
    } else {
      rest.push(item);
    }
  }
  return online.length === 0 || rest.length === 0 ? items : [...online, ...rest];
}

/**
 * Stably partition a Study queue so kanji/kana Write cards come first
 * without disturbing relative order inside either half.
 */
export function prioritizeWriteItems<T extends { exerciseType: ExerciseType }>(
  items: T[]
): T[] {
  const write: T[] = [];
  const rest: T[] = [];
  for (const item of items) {
    if (isWriteFirstCardType(item.exerciseType)) {
      write.push(item);
    } else {
      rest.push(item);
    }
  }
  return write.length === 0 || rest.length === 0 ? items : [...write, ...rest];
}

/**
 * Prioritize matching cards for a priority Study mode ("quick", "online", or "write").
 * When at least one matching card is already due/ready in `regularQueue`, missed
 * cards in `waitingLearnAheadQueue` stay behind them for natural spacing. Once
 * zero ready priority cards remain in `regularQueue`, any matching missed cards
 * waiting in `waitingLearnAheadQueue` are immediately promoted to the front so
 * the remaining-count pill stays monotonically truthful until the mode clears.
 */
export function prioritizeStreamQueueWithLearnAhead<
  T extends { id: string; exerciseType: ExerciseType },
>(
  regularQueue: T[],
  waitingLearnAheadQueue: T[],
  mode: PriorityStudyMode
): T[] {
  const partitioned =
    mode === "quick"
      ? prioritizeQuickItems(regularQueue)
      : mode === "online"
        ? prioritizeOnlineAiItems(regularQueue)
        : prioritizeWriteItems(regularQueue);
  if (regularQueue.length === 0) return partitioned;
  if (partitioned.some((item) => matchesPriorityStudyMode(mode, item.exerciseType))) {
    return partitioned;
  }

  const existingIds = new Set(partitioned.map((item) => item.id));
  const promoted: T[] = [];
  for (const item of waitingLearnAheadQueue) {
    if (existingIds.has(item.id)) continue;
    if (matchesPriorityStudyMode(mode, item.exerciseType)) {
      existingIds.add(item.id);
      promoted.push(item);
    }
  }
  return promoted.length > 0 ? [...promoted, ...partitioned] : partitioned;
}

/**
 * Counts remaining Stream cards (due + new, matching queuePhaseCounts) for a
 * priority Study mode ("quick", "online", or "write"), excluding Saved mode items.
 */
export function countStreamStudyModeRemaining<
  T extends { id: string; exerciseType: ExerciseType },
>(
  regularQueue: T[],
  waitingLearnAheadQueue: T[],
  mode: PriorityStudyMode
): number {
  let count = 0;
  const seenIds = new Set<string>();
  for (const item of regularQueue) {
    seenIds.add(item.id);
    if (matchesPriorityStudyMode(mode, item.exerciseType)) {
      count += 1;
    }
  }
  if (regularQueue.length > 0) {
    for (const item of waitingLearnAheadQueue) {
      if (seenIds.has(item.id)) continue;
      seenIds.add(item.id);
      if (matchesPriorityStudyMode(mode, item.exerciseType)) {
        count += 1;
      }
    }
  }
  return count;
}

export interface AutoExitedPriorityModeUndo {
  mode: PriorityStudyMode;
  itemId: string;
}

export type PriorityStudyModeAvailability = "available" | "none" | "all_already";

/**
 * Classifies whether a priority Study mode ("quick", "online", or "write") is
 * useful to enable in the current queue:
 * - "none": 0 matching cards remain (also covers an empty queue)
 * - "all_already": every remaining card already matches this mode (reordering is a no-op)
 * - "available": a mix of matching and non-matching cards remains
 */
export function getPriorityStudyModeAvailability(
  matchingCount: number,
  totalCount: number
): PriorityStudyModeAvailability {
  if (matchingCount <= 0) return "none";
  if (totalCount > 0 && matchingCount >= totalCount) return "all_already";
  return "available";
}

/**
 * Returns true once a priority Study mode ("quick", "online", or "write") has no remaining
 * matching cards (or every remaining card already matches it) in the active Stream queue
 * and should quietly return to Normal.
 */
export function shouldAutoExitPriorityStudyMode(params: {
  hydrated: boolean;
  effectiveSavedMode: boolean;
  pendingAdvance: boolean;
  activeStudyMode: "normal" | PriorityStudyMode;
  activeModeRemainingCount: number | null;
  totalRemainingCount?: number;
}): boolean {
  const {
    hydrated,
    effectiveSavedMode,
    pendingAdvance,
    activeStudyMode,
    activeModeRemainingCount,
    totalRemainingCount,
  } = params;
  if (!hydrated || effectiveSavedMode || pendingAdvance) return false;
  if (activeStudyMode === "normal") return false;
  if (activeModeRemainingCount === null) return false;
  if (activeModeRemainingCount === 0) return true;
  if (
    typeof totalRemainingCount === "number" &&
    totalRemainingCount > 0 &&
    activeModeRemainingCount >= totalRemainingCount
  ) {
    return true;
  }
  return false;
}

/**
 * When undoing the card that caused Quick-first, Online-first, or Write-first
 * to auto-return to Normal, returns the priority mode to restore (or null otherwise).
 */
export function resolveRestoredPriorityStudyMode(
  record: AutoExitedPriorityModeUndo | null,
  undoneItemId: string | null,
  restoredExerciseType: ExerciseType | null | undefined,
  restoredToSaved: boolean
): PriorityStudyMode | null {
  if (!record || !undoneItemId || restoredToSaved) return null;
  if (record.itemId !== undoneItemId) return null;
  if (
    restoredExerciseType &&
    matchesPriorityStudyMode(record.mode, restoredExerciseType)
  ) {
    return record.mode;
  }
  return null;
}

/**
 * Resolves the active index in `activeQueue` while honoring undo, pins, and
 * priority Study modes ("quick", "online", or "write"). Whenever at least one
 * matching priority card remains in `activeQueue`, cursor wrap-around stays
 * strictly inside the priority subset so advancing past the last priority card
 * never leaks into non-priority cards before the priority queue is empty.
 */
export function resolveActiveQueueIndex<
  T extends { id: string; exerciseType: ExerciseType },
>(params: {
  activeQueue: readonly T[];
  cursor: number;
  pendingUndoItemId?: string | null;
  effectivePinnedId?: string | null;
  effectiveNextPinnedId?: string | null;
  returningDraftIds?: ReadonlySet<string> | null;
  priorityMode?: PriorityStudyMode | null;
}): number {
  const {
    activeQueue,
    cursor,
    pendingUndoItemId,
    effectivePinnedId,
    effectiveNextPinnedId,
    returningDraftIds,
    priorityMode,
  } = params;
  if (activeQueue.length === 0) return 0;

  if (pendingUndoItemId) {
    const idx = activeQueue.findIndex((item) => item.id === pendingUndoItemId);
    if (idx >= 0) return idx;
  }

  const priorityIndices: number[] = [];
  if (priorityMode) {
    for (let i = 0; i < activeQueue.length; i += 1) {
      if (matchesPriorityStudyMode(priorityMode, activeQueue[i].exerciseType)) {
        priorityIndices.push(i);
      }
    }
  }
  const hasPriority = priorityIndices.length > 0;

  if (effectivePinnedId) {
    const idx = activeQueue.findIndex((item) => item.id === effectivePinnedId);
    if (
      idx >= 0 &&
      (!hasPriority || matchesPriorityStudyMode(priorityMode!, activeQueue[idx].exerciseType))
    ) {
      return idx;
    }
  }

  // Returning offline/parked drafts that are ready to grade take precedence over a stale #2
  // lookahead pin so they come back immediately as soon as the current card finishes.
  if (returningDraftIds && returningDraftIds.size > 0) {
    const returningIdx = activeQueue.findIndex(
      (item) =>
        returningDraftIds.has(item.id) &&
        (!hasPriority || matchesPriorityStudyMode(priorityMode!, item.exerciseType))
    );
    if (returningIdx >= 0) {
      return returningIdx;
    }
  }

  if (effectiveNextPinnedId) {
    const idx = activeQueue.findIndex((item) => item.id === effectiveNextPinnedId);
    if (
      idx >= 0 &&
      (!hasPriority || matchesPriorityStudyMode(priorityMode!, activeQueue[idx].exerciseType))
    ) {
      return idx;
    }
  }

  const safeCursor = Number.isFinite(cursor) && cursor >= 0 ? Math.floor(cursor) : 0;
  if (hasPriority) {
    return priorityIndices[safeCursor % priorityIndices.length];
  }
  return safeCursor % activeQueue.length;
}

/**
 * Resolves the lookahead `#2` pinned card ID. When a priority mode ("quick",
 * "online", or "write") has more than one matching card left in `activeQueue`,
 * wraps within the priority subset rather than pointing `#2` at the first
 * non-priority card. Returning offline/parked drafts take precedence over a
 * stale `#2` pin so they slot right behind the active card.
 */
export function resolveNextStudyCardId<
  T extends { id: string; exerciseType: ExerciseType },
>(params: {
  activeQueue: readonly T[];
  activeIndex: number;
  effectiveNextPinnedId?: string | null;
  returningDraftIds?: ReadonlySet<string> | null;
  priorityMode?: PriorityStudyMode | null;
}): string | null {
  const { activeQueue, activeIndex, effectiveNextPinnedId, returningDraftIds, priorityMode } =
    params;
  const current = activeQueue[activeIndex];
  if (!current || activeQueue.length <= 1) return null;

  const priorityIndices: number[] = [];
  if (priorityMode) {
    for (let i = 0; i < activeQueue.length; i += 1) {
      if (matchesPriorityStudyMode(priorityMode, activeQueue[i].exerciseType)) {
        priorityIndices.push(i);
      }
    }
  }
  const hasPriority = priorityIndices.length > 0;

  if (returningDraftIds && returningDraftIds.size > 0) {
    for (let offset = 1; offset < activeQueue.length; offset += 1) {
      const candidate = activeQueue[(activeIndex + offset) % activeQueue.length];
      if (
        candidate &&
        candidate.id !== current.id &&
        returningDraftIds.has(candidate.id) &&
        (!hasPriority || matchesPriorityStudyMode(priorityMode!, candidate.exerciseType))
      ) {
        return candidate.id;
      }
    }
  }

  if (effectiveNextPinnedId && effectiveNextPinnedId !== current.id) {
    const nextPinnedItem = activeQueue.find((item) => item.id === effectiveNextPinnedId);
    if (
      nextPinnedItem &&
      (!hasPriority || matchesPriorityStudyMode(priorityMode!, nextPinnedItem.exerciseType))
    ) {
      return effectiveNextPinnedId;
    }
  }

  if (hasPriority && priorityIndices.length > 1) {
    const pos = priorityIndices.indexOf(activeIndex);
    const nextPriorityIndex =
      pos >= 0 ? priorityIndices[(pos + 1) % priorityIndices.length] : priorityIndices[0];
    const nextPriorityItem = activeQueue[nextPriorityIndex];
    if (nextPriorityItem && nextPriorityItem.id !== current.id) {
      return nextPriorityItem.id;
    }
  }

  const nextItem = activeQueue[(activeIndex + 1) % activeQueue.length];
  return nextItem && nextItem.id !== current.id ? nextItem.id : null;
}

export interface ResolvedSpeakState {
  canSpeak: boolean;
  speakSnoozedUntil: number | null;
  remainingMinutes: number;
}

export interface ResolvedListenState {
  canListen: boolean;
  listenSnoozedUntil: number | null;
  remainingMinutes: number;
}

/**
 * Resolves the effective Speak toggle state against the current clock.
 * When a 1-hour snooze has expired, Speak automatically turns back on.
 */
export function resolveSpeakState(
  prefs: Pick<StudyTogglePrefs, "canSpeak" | "speakSnoozedUntil">,
  nowMs: number = Date.now()
): ResolvedSpeakState {
  if (
    typeof prefs.speakSnoozedUntil === "number" &&
    Number.isFinite(prefs.speakSnoozedUntil)
  ) {
    const remainingMs = prefs.speakSnoozedUntil - nowMs;
    if (remainingMs > 0) {
      return {
        canSpeak: false,
        speakSnoozedUntil: prefs.speakSnoozedUntil,
        remainingMinutes: Math.max(1, Math.ceil(remainingMs / 60_000)),
      };
    }
    return {
      canSpeak: true,
      speakSnoozedUntil: null,
      remainingMinutes: 0,
    };
  }
  return {
    canSpeak: prefs.canSpeak,
    speakSnoozedUntil: null,
    remainingMinutes: 0,
  };
}

/**
 * Resolves the effective Listen toggle state against the current clock.
 * When a 1-hour snooze has expired, Listen automatically turns back on.
 */
export function resolveListenState(
  prefs: Pick<StudyTogglePrefs, "canListen" | "listenSnoozedUntil">,
  nowMs: number = Date.now()
): ResolvedListenState {
  if (
    typeof prefs.listenSnoozedUntil === "number" &&
    Number.isFinite(prefs.listenSnoozedUntil)
  ) {
    const remainingMs = prefs.listenSnoozedUntil - nowMs;
    if (remainingMs > 0) {
      return {
        canListen: false,
        listenSnoozedUntil: prefs.listenSnoozedUntil,
        remainingMinutes: Math.max(1, Math.ceil(remainingMs / 60_000)),
      };
    }
    return {
      canListen: true,
      listenSnoozedUntil: null,
      remainingMinutes: 0,
    };
  }
  return {
    canListen: prefs.canListen,
    listenSnoozedUntil: null,
    remainingMinutes: 0,
  };
}

export function readStudyTogglePrefs(
  storage?: Pick<Storage, "getItem">,
  nowMs: number = Date.now()
): StudyTogglePrefs {
  try {
    const target =
      storage ?? (typeof window !== "undefined" ? window.localStorage : undefined);
    if (!target) return { ...DEFAULT_STUDY_TOGGLE_PREFS };
    const raw = target.getItem(STUDY_PREFS_STORAGE_KEY);
    if (!raw) {
      // Carry over canListen from v2 while upgrading canSpeak default to true
      const legacyRaw = target.getItem(LEGACY_STUDY_PREFS_STORAGE_KEY);
      if (!legacyRaw) return { ...DEFAULT_STUDY_TOGGLE_PREFS };
      const legacy = JSON.parse(legacyRaw) as Partial<StudyTogglePrefs>;
      return {
        canSpeak: DEFAULT_STUDY_TOGGLE_PREFS.canSpeak,
        canListen:
          typeof legacy.canListen === "boolean"
            ? legacy.canListen
            : DEFAULT_STUDY_TOGGLE_PREFS.canListen,
        speakSnoozedUntil: null,
        listenSnoozedUntil: null,
      };
    }
    const parsed = JSON.parse(raw) as Partial<StudyTogglePrefs>;
    const rawCanSpeak =
      typeof parsed.canSpeak === "boolean"
        ? parsed.canSpeak
        : DEFAULT_STUDY_TOGGLE_PREFS.canSpeak;
    const rawSpeakSnooze =
      typeof parsed.speakSnoozedUntil === "number" &&
      Number.isFinite(parsed.speakSnoozedUntil)
        ? parsed.speakSnoozedUntil
        : null;
    const resolvedSpeak = resolveSpeakState(
      { canSpeak: rawCanSpeak, speakSnoozedUntil: rawSpeakSnooze },
      nowMs
    );
    const rawCanListen =
      typeof parsed.canListen === "boolean"
        ? parsed.canListen
        : DEFAULT_STUDY_TOGGLE_PREFS.canListen;
    const rawListenSnooze =
      typeof parsed.listenSnoozedUntil === "number" &&
      Number.isFinite(parsed.listenSnoozedUntil)
        ? parsed.listenSnoozedUntil
        : null;
    const resolvedListen = resolveListenState(
      { canListen: rawCanListen, listenSnoozedUntil: rawListenSnooze },
      nowMs
    );
    const rawQuickModeDate =
      typeof parsed.quickModeDate === "string" &&
      /^\d{4}-\d{2}-\d{2}$/.test(parsed.quickModeDate.trim())
        ? parsed.quickModeDate.trim()
        : null;
    const rawOnlineFirstDate =
      typeof parsed.onlineFirstDate === "string" &&
      /^\d{4}-\d{2}-\d{2}$/.test(parsed.onlineFirstDate.trim())
        ? parsed.onlineFirstDate.trim()
        : null;
    const rawWriteFirstDate =
      typeof parsed.writeFirstDate === "string" &&
      /^\d{4}-\d{2}-\d{2}$/.test(parsed.writeFirstDate.trim())
        ? parsed.writeFirstDate.trim()
        : null;
    return {
      canSpeak: resolvedSpeak.canSpeak,
      canListen: resolvedListen.canListen,
      speakSnoozedUntil: resolvedSpeak.speakSnoozedUntil,
      listenSnoozedUntil: resolvedListen.listenSnoozedUntil,
      ...(rawQuickModeDate ? { quickModeDate: rawQuickModeDate } : {}),
      ...(rawOnlineFirstDate ? { onlineFirstDate: rawOnlineFirstDate } : {}),
      ...(rawWriteFirstDate ? { writeFirstDate: rawWriteFirstDate } : {}),
    };
  } catch {
    return { ...DEFAULT_STUDY_TOGGLE_PREFS };
  }
}

export function writeStudyTogglePrefs(
  prefs: StudyTogglePrefs,
  storage?: Pick<Storage, "setItem">
): void {
  try {
    const target =
      storage ?? (typeof window !== "undefined" ? window.localStorage : undefined);
    if (!target) return;
    target.setItem(STUDY_PREFS_STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage quota or private-mode errors
  }
}
