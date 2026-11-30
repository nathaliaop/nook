export const READING_PROGRESS_STORAGE_KEY = "nook_reading_progress_v1";

export interface ReadingProgressState {
  /** IDs of Short Reads or Mini-Books marked as Read */
  completedIds: string[];
  /** Current 0-based chapter index saved for in-progress Mini-Books */
  chapterProgress: Record<string, number>;
  /** 0-based chapter indices explicitly marked as read for multi-chapter Mini-Books */
  completedChapters: Record<string, number[]>;
  /** YYYY-MM-DD when the daily capped half-stage (+110 pts) Short Read bonus was last granted */
  lastShortReadRewardDate: string | null;
  /** Mini-Book IDs that have already awarded their one-time Wisteria/Rose bloom */
  rewardedBookIds: string[];
}

export const DEFAULT_READING_PROGRESS: ReadingProgressState = {
  completedIds: [],
  chapterProgress: {},
  completedChapters: {},
  lastShortReadRewardDate: null,
  rewardedBookIds: [],
};

export function sanitizeReadingProgress(raw: unknown): ReadingProgressState {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return { ...DEFAULT_READING_PROGRESS };
  }
  const parsed = raw as Partial<ReadingProgressState>;
  const completedChapters: Record<string, number[]> = {};
  if (parsed.completedChapters && typeof parsed.completedChapters === "object") {
    for (const [id, arr] of Object.entries(parsed.completedChapters)) {
      if (!Array.isArray(arr)) continue;
      const clean = Array.from(
        new Set(
          arr.filter(
            (n): n is number =>
              typeof n === "number" && Number.isInteger(n) && n >= 0
          )
        )
      ).sort((a, b) => a - b);
      if (clean.length > 0) completedChapters[id] = clean;
    }
  }
  return {
    completedIds: Array.isArray(parsed.completedIds)
      ? Array.from(new Set(parsed.completedIds.filter((x): x is string => typeof x === "string")))
      : [],
    chapterProgress:
      parsed.chapterProgress && typeof parsed.chapterProgress === "object"
        ? Object.fromEntries(
            Object.entries(parsed.chapterProgress).filter(
              ([, v]) => typeof v === "number" && Number.isFinite(v) && v >= 0
            )
          )
        : {},
    completedChapters,
    lastShortReadRewardDate:
      typeof parsed.lastShortReadRewardDate === "string"
        ? parsed.lastShortReadRewardDate
        : null,
    rewardedBookIds: Array.isArray(parsed.rewardedBookIds)
      ? Array.from(new Set(parsed.rewardedBookIds.filter((x): x is string => typeof x === "string")))
      : [],
  };
}

export function hasAnyReadingProgress(progress: ReadingProgressState): boolean {
  return (
    progress.completedIds.length > 0 ||
    Object.keys(progress.chapterProgress).length > 0 ||
    Object.keys(progress.completedChapters).length > 0 ||
    progress.lastShortReadRewardDate !== null ||
    progress.rewardedBookIds.length > 0
  );
}

export function readReadingProgress(
  storage: Pick<Storage, "getItem"> | undefined = typeof window !== "undefined"
    ? window.localStorage
    : undefined
): ReadingProgressState {
  if (!storage) return { ...DEFAULT_READING_PROGRESS };
  try {
    const raw = storage.getItem(READING_PROGRESS_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_READING_PROGRESS };
    return sanitizeReadingProgress(JSON.parse(raw));
  } catch {
    return { ...DEFAULT_READING_PROGRESS };
  }
}

export function writeReadingProgress(
  progress: ReadingProgressState,
  storage: Pick<Storage, "setItem"> | undefined = typeof window !== "undefined"
    ? window.localStorage
    : undefined
): void {
  if (!storage) return;
  try {
    storage.setItem(READING_PROGRESS_STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota errors
  }
}

/**
 * Strip inline `kanji[furigana]` annotations to produce clean plain Japanese text for TTS.
 */
export function stripInlineRuby(text: string): string {
  return text.replace(/([\u4e00-\u9faf\u3005]+)\[([^\]]+)\]/g, "$1");
}
