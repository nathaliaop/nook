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
 * Counts remaining Stream cards (due + new, matching queuePhaseCounts) for a
 * priority Study mode ("online" or "write"), excluding Saved mode items.
 */
export function countStreamStudyModeRemaining<
  T extends { id: string; exerciseType: ExerciseType },
>(
  regularQueue: T[],
  waitingLearnAheadQueue: T[],
  mode: "online" | "write"
): number {
  const matches = mode === "online" ? isOnlineFirstCardType : isWriteFirstCardType;
  let count = 0;
  const seenIds = new Set<string>();
  for (const item of regularQueue) {
    seenIds.add(item.id);
    if (matches(item.exerciseType)) {
      count += 1;
    }
  }
  if (regularQueue.length > 0) {
    for (const item of waitingLearnAheadQueue) {
      if (seenIds.has(item.id)) continue;
      seenIds.add(item.id);
      if (matches(item.exerciseType)) {
        count += 1;
      }
    }
  }
  return count;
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
