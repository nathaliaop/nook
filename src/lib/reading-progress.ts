export const READING_PROGRESS_STORAGE_KEY = "nook_reading_progress_v1";

export interface ReadingProgressState {
  /** IDs of Short Reads or Mini-Books marked as Read */
  completedIds: string[];
  /** Current 0-based chapter index saved for in-progress Mini-Books */
  chapterProgress: Record<string, number>;
  /** YYYY-MM-DD when the daily capped +1 pip Short Read bonus was last granted */
  lastShortReadRewardDate: string | null;
  /** Mini-Book IDs that have already awarded their one-time Wisteria/Rose bloom */
  rewardedBookIds: string[];
}

export const DEFAULT_READING_PROGRESS: ReadingProgressState = {
  completedIds: [],
  chapterProgress: {},
  lastShortReadRewardDate: null,
  rewardedBookIds: [],
};

export function readReadingProgress(
  storage: Pick<Storage, "getItem"> | undefined = typeof window !== "undefined"
    ? window.localStorage
    : undefined
): ReadingProgressState {
  if (!storage) return { ...DEFAULT_READING_PROGRESS };
  try {
    const raw = storage.getItem(READING_PROGRESS_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_READING_PROGRESS };
    const parsed = JSON.parse(raw) as Partial<ReadingProgressState>;
    return {
      completedIds: Array.isArray(parsed.completedIds)
        ? parsed.completedIds.filter((x): x is string => typeof x === "string")
        : [],
      chapterProgress:
        parsed.chapterProgress && typeof parsed.chapterProgress === "object"
          ? Object.fromEntries(
              Object.entries(parsed.chapterProgress).filter(
                ([, v]) => typeof v === "number" && Number.isFinite(v) && v >= 0
              )
            )
          : {},
      lastShortReadRewardDate:
        typeof parsed.lastShortReadRewardDate === "string"
          ? parsed.lastShortReadRewardDate
          : null,
      rewardedBookIds: Array.isArray(parsed.rewardedBookIds)
        ? parsed.rewardedBookIds.filter((x): x is string => typeof x === "string")
        : [],
    };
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
