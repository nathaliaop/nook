import type { Language, LanguageFilter } from "@/types/nook";

export interface PersistedSpeakClip {
  stepIndex: number;
  prompt: string;
  base64Wav: string;
  durationSec: number;
}

export interface SpeakMonologueDraft {
  /** Composite key `${userScope}:${language}` */
  id: string;
  userScope: string;
  language: Language;
  topicIndex: number;
  activeStepIdx: number;
  clips: PersistedSpeakClip[];
  /** True once all steps were recorded and the session is ready to submit / retry */
  readyToSubmit: boolean;
  updatedAt: string;
}

const DB_NAME = "nook_speak_drafts_v1";
const STORE_NAME = "drafts";

// In-memory fallback for non-browser / test / private-mode environments without IndexedDB
const memoryDrafts = new Map<string, SpeakMonologueDraft>();

export function makeSpeakDraftId(userScope: string, language: Language): string {
  const safeScope = userScope.trim() || "local";
  return `${safeScope}:${language}`;
}

function hasIndexedDb(): boolean {
  try {
    return typeof window !== "undefined" && Boolean(window.indexedDB);
  } catch {
    return false;
  }
}

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = window.indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: "id" });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error("IndexedDB open failed"));
    req.onblocked = () => reject(new Error("IndexedDB open blocked"));
  });
}

export function sanitizeSpeakMonologueDraft(raw: unknown): SpeakMonologueDraft | null {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const obj = raw as Record<string, unknown>;
  const language = obj.language === "JP" || obj.language === "FR" ? obj.language : null;
  if (!language) return null;
  const userScope =
    typeof obj.userScope === "string" && obj.userScope.trim().length > 0
      ? obj.userScope.trim()
      : "local";
  const topicIndex =
    typeof obj.topicIndex === "number" && Number.isFinite(obj.topicIndex) && obj.topicIndex >= 0
      ? Math.floor(obj.topicIndex)
      : 0;
  const activeStepIdx =
    typeof obj.activeStepIdx === "number" &&
    Number.isFinite(obj.activeStepIdx) &&
    obj.activeStepIdx >= 0
      ? Math.floor(obj.activeStepIdx)
      : 0;
  if (!Array.isArray(obj.clips) || obj.clips.length === 0) return null;
  const seenSteps = new Set<number>();
  const clips: PersistedSpeakClip[] = [];
  for (const item of obj.clips) {
    if (!item || typeof item !== "object" || Array.isArray(item)) continue;
    const c = item as Record<string, unknown>;
    if (
      typeof c.stepIndex !== "number" ||
      !Number.isFinite(c.stepIndex) ||
      c.stepIndex < 0 ||
      typeof c.prompt !== "string" ||
      !c.prompt.trim() ||
      typeof c.base64Wav !== "string" ||
      c.base64Wav.length < 16 ||
      typeof c.durationSec !== "number" ||
      !Number.isFinite(c.durationSec)
    ) {
      continue;
    }
    const stepIndex = Math.floor(c.stepIndex);
    if (seenSteps.has(stepIndex)) continue;
    seenSteps.add(stepIndex);
    clips.push({
      stepIndex,
      prompt: c.prompt,
      base64Wav: c.base64Wav,
      durationSec: Math.max(1, Math.round(c.durationSec)),
    });
  }
  if (clips.length === 0) return null;
  clips.sort((a, b) => a.stepIndex - b.stepIndex);

  const updatedAt =
    typeof obj.updatedAt === "string" && Number.isFinite(Date.parse(obj.updatedAt))
      ? obj.updatedAt
      : new Date(0).toISOString();

  return {
    id: makeSpeakDraftId(userScope, language),
    userScope,
    language,
    topicIndex,
    activeStepIdx,
    clips,
    readyToSubmit: Boolean(obj.readyToSubmit),
    updatedAt,
  };
}

/**
 * Persist a pending Speak monologue draft (in-progress or ready-to-submit clips) to IndexedDB.
 * Returns `true` if persisted to IndexedDB, `false` if kept only in the in-memory fallback.
 */
export async function saveSpeakMonologueDraft(
  draft: Omit<SpeakMonologueDraft, "id" | "updatedAt"> & { updatedAt?: string }
): Promise<boolean> {
  const normalized = sanitizeSpeakMonologueDraft({
    ...draft,
    updatedAt: draft.updatedAt ?? new Date().toISOString(),
  });
  if (!normalized) return false;

  if (!hasIndexedDb()) {
    memoryDrafts.set(normalized.id, normalized);
    return false;
  }

  let db: IDBDatabase | null = null;
  try {
    db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db!.transaction(STORE_NAME, "readwrite");
      tx.objectStore(STORE_NAME).put(normalized);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error ?? new Error("IndexedDB write failed"));
      tx.onabort = () => reject(tx.error ?? new Error("IndexedDB transaction aborted"));
    });
    memoryDrafts.delete(normalized.id);
    return true;
  } catch {
    memoryDrafts.set(normalized.id, normalized);
    return false;
  } finally {
    db?.close();
  }
}

function pickBestDraft(
  rows: readonly SpeakMonologueDraft[],
  userScope: string,
  languageFilter: LanguageFilter
): SpeakMonologueDraft | null {
  const safeScope = userScope.trim() || "local";
  const matching = rows.filter(
    (d) =>
      d.userScope === safeScope &&
      (languageFilter === "ALL" || d.language === languageFilter)
  );
  if (matching.length === 0) return null;
  matching.sort((a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt));
  return matching[0];
}

/**
 * Load the most recent pending Speak monologue draft for `userScope` and `languageFilter`.
 */
export async function loadSpeakMonologueDraft(
  userScope: string,
  languageFilter: LanguageFilter
): Promise<SpeakMonologueDraft | null> {
  const safeScope = userScope.trim() || "local";
  const memoryRows = Array.from(memoryDrafts.values());
  if (!hasIndexedDb()) {
    return pickBestDraft(memoryRows, safeScope, languageFilter);
  }

  let db: IDBDatabase | null = null;
  try {
    db = await openDb();
    const rawRows = await new Promise<unknown[]>((resolve, reject) => {
      const tx = db!.transaction(STORE_NAME, "readonly");
      const req = tx.objectStore(STORE_NAME).getAll();
      req.onsuccess = () => resolve(Array.isArray(req.result) ? req.result : []);
      req.onerror = () => reject(req.error ?? new Error("IndexedDB read failed"));
      tx.onabort = () => reject(tx.error ?? new Error("IndexedDB transaction aborted"));
    });
    const combined = new Map<string, SpeakMonologueDraft>();
    for (const raw of rawRows) {
      const clean = sanitizeSpeakMonologueDraft(raw);
      if (clean) combined.set(clean.id, clean);
    }
    for (const mem of memoryRows) {
      const existing = combined.get(mem.id);
      if (!existing || Date.parse(mem.updatedAt) >= Date.parse(existing.updatedAt)) {
        combined.set(mem.id, mem);
      }
    }
    return pickBestDraft(Array.from(combined.values()), safeScope, languageFilter);
  } catch {
    return pickBestDraft(memoryRows, safeScope, languageFilter);
  } finally {
    db?.close();
  }
}

export async function deleteSpeakMonologueDraft(
  userScope: string,
  language: Language
): Promise<void> {
  const id = makeSpeakDraftId(userScope, language);
  memoryDrafts.delete(id);
  if (!hasIndexedDb()) return;

  let db: IDBDatabase | null = null;
  try {
    db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db!.transaction(STORE_NAME, "readwrite");
      tx.objectStore(STORE_NAME).delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error ?? new Error("IndexedDB delete failed"));
      tx.onabort = () => reject(tx.error ?? new Error("IndexedDB transaction aborted"));
    });
  } catch {
    // Ignore storage delete errors
  } finally {
    db?.close();
  }
}

export async function clearSpeakMonologueDrafts(userScope?: string): Promise<void> {
  const targetScope = userScope !== undefined ? userScope.trim() || "local" : null;
  if (targetScope === null) {
    memoryDrafts.clear();
  } else {
    for (const [id, draft] of memoryDrafts.entries()) {
      if (draft.userScope === targetScope) {
        memoryDrafts.delete(id);
      }
    }
  }
  if (!hasIndexedDb()) return;

  let db: IDBDatabase | null = null;
  try {
    db = await openDb();
    if (targetScope === null) {
      await new Promise<void>((resolve, reject) => {
        const tx = db!.transaction(STORE_NAME, "readwrite");
        tx.objectStore(STORE_NAME).clear();
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error ?? new Error("IndexedDB clear failed"));
        tx.onabort = () => reject(tx.error ?? new Error("IndexedDB transaction aborted"));
      });
    } else {
      const ids = [
        makeSpeakDraftId(targetScope, "JP"),
        makeSpeakDraftId(targetScope, "FR"),
      ];
      await new Promise<void>((resolve, reject) => {
        const tx = db!.transaction(STORE_NAME, "readwrite");
        const store = tx.objectStore(STORE_NAME);
        for (const id of ids) store.delete(id);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error ?? new Error("IndexedDB delete failed"));
        tx.onabort = () => reject(tx.error ?? new Error("IndexedDB transaction aborted"));
      });
    }
  } catch {
    // Ignore storage clear errors
  } finally {
    db?.close();
  }
}

/**
 * Convert a base64-encoded WAV string back into a browser Blob URL for in-session playback.
 */
export function base64WavToObjectUrl(base64Wav: string): string {
  if (
    typeof window === "undefined" ||
    typeof atob !== "function" ||
    typeof URL === "undefined" ||
    typeof URL.createObjectURL !== "function"
  ) {
    return "";
  }
  try {
    const binary = atob(base64Wav);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) {
      bytes[i] = binary.charCodeAt(i);
    }
    const blob = new Blob([bytes], { type: "audio/wav" });
    return URL.createObjectURL(blob);
  } catch {
    return "";
  }
}
