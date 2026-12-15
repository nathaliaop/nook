export const READING_PROGRESS_STORAGE_KEY = "nook_reading_progress_v1";

export interface ReadingProgressState {
  /** IDs of Short Reads or Mini-Books marked as Read */
  completedIds: string[];
  /** Current 0-based chapter index saved for in-progress Mini-Books */
  chapterProgress: Record<string, number>;
  /** 0-based chapter indices explicitly marked as read for multi-chapter Mini-Books */
  completedChapters: Record<string, number[]>;
}

export const DEFAULT_READING_PROGRESS: ReadingProgressState = {
  completedIds: [],
  chapterProgress: {},
  completedChapters: {},
};

function createEmptyReadingProgress(): ReadingProgressState {
  return {
    completedIds: [],
    chapterProgress: {},
    completedChapters: {},
  };
}

const UNSAFE_PROGRESS_KEYS = new Set(["__proto__", "constructor", "prototype"]);

export function sanitizeReadingProgress(raw: unknown): ReadingProgressState {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return createEmptyReadingProgress();
  }
  const parsed = raw as Partial<ReadingProgressState>;
  const completedChapters: Record<string, number[]> = {};
  if (
    parsed.completedChapters &&
    typeof parsed.completedChapters === "object" &&
    !Array.isArray(parsed.completedChapters)
  ) {
    for (const [id, arr] of Object.entries(parsed.completedChapters)) {
      if (UNSAFE_PROGRESS_KEYS.has(id) || !Array.isArray(arr)) continue;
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
  const chapterProgress: Record<string, number> = {};
  if (
    parsed.chapterProgress &&
    typeof parsed.chapterProgress === "object" &&
    !Array.isArray(parsed.chapterProgress)
  ) {
    for (const [id, v] of Object.entries(parsed.chapterProgress)) {
      if (UNSAFE_PROGRESS_KEYS.has(id)) continue;
      if (typeof v === "number" && Number.isInteger(v) && v >= 0) {
        chapterProgress[id] = v;
      }
    }
  }
  return {
    completedIds: Array.isArray(parsed.completedIds)
      ? Array.from(new Set(parsed.completedIds.filter((x): x is string => typeof x === "string")))
      : [],
    chapterProgress,
    completedChapters,
  };
}

export function hasAnyReadingProgress(progress: ReadingProgressState): boolean {
  return (
    progress.completedIds.length > 0 ||
    Object.keys(progress.chapterProgress).length > 0 ||
    Object.keys(progress.completedChapters).length > 0
  );
}

export function readReadingProgress(
  storage?: Pick<Storage, "getItem">
): ReadingProgressState {
  try {
    const store =
      storage ?? (typeof window !== "undefined" ? window.localStorage : undefined);
    if (!store) return createEmptyReadingProgress();
    const raw = store.getItem(READING_PROGRESS_STORAGE_KEY);
    if (!raw) return createEmptyReadingProgress();
    return sanitizeReadingProgress(JSON.parse(raw));
  } catch {
    return createEmptyReadingProgress();
  }
}

export function writeReadingProgress(
  progress: ReadingProgressState,
  storage?: Pick<Storage, "setItem">
): void {
  try {
    const store =
      storage ?? (typeof window !== "undefined" ? window.localStorage : undefined);
    if (!store) return;
    store.setItem(READING_PROGRESS_STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota or security errors
  }
}

/**
 * Strip inline `kanji[furigana]` annotations to produce clean plain Japanese text for TTS.
 */
export function stripInlineRuby(text: string): string {
  return text.replace(/([\u4e00-\u9faf\u3005]+)\[([^\]]+)\]/g, "$1");
}
