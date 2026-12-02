export const STUDY_PREFS_STORAGE_KEY = "nook_study_prefs_v2";

export interface StudyTogglePrefs {
  quickOnly: boolean;
  canSpeak: boolean;
  canListen: boolean;
}

export const DEFAULT_STUDY_TOGGLE_PREFS: StudyTogglePrefs = {
  quickOnly: false,
  canSpeak: false,
  canListen: true,
};

export function readStudyTogglePrefs(
  storage: Pick<Storage, "getItem"> | undefined = typeof window !== "undefined"
    ? window.localStorage
    : undefined
): StudyTogglePrefs {
  if (!storage) return { ...DEFAULT_STUDY_TOGGLE_PREFS };
  try {
    const raw = storage.getItem(STUDY_PREFS_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_STUDY_TOGGLE_PREFS };
    const parsed = JSON.parse(raw) as Partial<StudyTogglePrefs>;
    return {
      quickOnly:
        typeof parsed.quickOnly === "boolean"
          ? parsed.quickOnly
          : DEFAULT_STUDY_TOGGLE_PREFS.quickOnly,
      canSpeak:
        typeof parsed.canSpeak === "boolean"
          ? parsed.canSpeak
          : DEFAULT_STUDY_TOGGLE_PREFS.canSpeak,
      canListen:
        typeof parsed.canListen === "boolean"
          ? parsed.canListen
          : DEFAULT_STUDY_TOGGLE_PREFS.canListen,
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
