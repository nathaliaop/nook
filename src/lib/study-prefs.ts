export const STUDY_PREFS_STORAGE_KEY = "nook_study_prefs_v3";
const LEGACY_STUDY_PREFS_STORAGE_KEY = "nook_study_prefs_v2";
export const SPEAK_SNOOZE_MS = 60 * 60 * 1000;
export const LISTEN_SNOOZE_MS = 60 * 60 * 1000;

export interface StudyTogglePrefs {
  quickOnly: boolean;
  canSpeak: boolean;
  canListen: boolean;
  /** Epoch ms when a 1-hour Speak snooze expires, or null when not snoozed. */
  speakSnoozedUntil: number | null;
  /** Epoch ms when a 1-hour Listen snooze expires, or null when not snoozed. */
  listenSnoozedUntil: number | null;
}

export const DEFAULT_STUDY_TOGGLE_PREFS: StudyTogglePrefs = {
  quickOnly: false,
  canSpeak: true,
  canListen: true,
  speakSnoozedUntil: null,
  listenSnoozedUntil: null,
};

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
  storage: Pick<Storage, "getItem"> | undefined = typeof window !== "undefined"
    ? window.localStorage
    : undefined,
  nowMs: number = Date.now()
): StudyTogglePrefs {
  if (!storage) return { ...DEFAULT_STUDY_TOGGLE_PREFS };
  try {
    const raw = storage.getItem(STUDY_PREFS_STORAGE_KEY);
    if (!raw) {
      // Carry over quickOnly and canListen from v2 while upgrading canSpeak default to true
      const legacyRaw = storage.getItem(LEGACY_STUDY_PREFS_STORAGE_KEY);
      if (!legacyRaw) return { ...DEFAULT_STUDY_TOGGLE_PREFS };
      const legacy = JSON.parse(legacyRaw) as Partial<StudyTogglePrefs>;
      return {
        quickOnly:
          typeof legacy.quickOnly === "boolean"
            ? legacy.quickOnly
            : DEFAULT_STUDY_TOGGLE_PREFS.quickOnly,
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
    return {
      quickOnly:
        typeof parsed.quickOnly === "boolean"
          ? parsed.quickOnly
          : DEFAULT_STUDY_TOGGLE_PREFS.quickOnly,
      canSpeak: resolvedSpeak.canSpeak,
      canListen: resolvedListen.canListen,
      speakSnoozedUntil: resolvedSpeak.speakSnoozedUntil,
      listenSnoozedUntil: resolvedListen.listenSnoozedUntil,
    };
  } catch {
    return { ...DEFAULT_STUDY_TOGGLE_PREFS };
  }
}

export function writeStudyTogglePrefs(
  prefs: StudyTogglePrefs,
  storage: Pick<Storage, "setItem"> | undefined = typeof window !== "undefined"
    ? window.localStorage
    : undefined
): void {
  if (!storage) return;
  try {
    storage.setItem(STUDY_PREFS_STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage quota or private-mode errors
  }
}
