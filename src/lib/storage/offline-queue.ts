import type { GradedReadingItem } from "@/data/graded-reading-types";
import type { WatchVideoItem } from "@/data/watch-videos";
import type { ReadingProgressState } from "@/lib/reading-progress";
import type { SavedForLaterDelta, SkippedStudyCardsDelta } from "@/lib/saved-for-later";
import type {
  CompositionEntry,
  DailyEffortState,
  GardenActiveState,
  GardenBloomEvent,
  ReviewState,
  StudyItem,
  UnitStatus,
  UserSettings,
} from "@/types/nook";

export type SavedForLaterPackedField =
  | "savedForLater"
  | "pinnedStudyCards"
  | "priorityLessonId"
  | "deskDrafts"
  | "deletedItemIds"
  | "skippedStudyCards"
  | "studyStreamLock";

export const OFFLINE_SYNC_LOCK_NAME = "nook-offline-sync-flush";

export interface StudyCalendarSyncDelta {
  date: string;
  removeActivityId?: string;
  setDailyGoalReached?: boolean;
  revertRep?: {
    effortDelta: number;
    cardsDelta: number;
    newCardKind?: "regular" | "koreader";
  };
}

type OfflineMutationPayload =
  | { kind: "upsert_reviews"; reviews: ReviewState[] }
  | { kind: "delete_review"; itemId: string }
  | { kind: "upsert_unit"; unitId: string; status: UnitStatus }
  | { kind: "upsert_effort"; effort: DailyEffortState }
  | { kind: "upsert_garden_active"; active: GardenActiveState }
  | { kind: "insert_bloom"; bloom: GardenBloomEvent }
  | { kind: "delete_bloom"; bloomId: string }
  | { kind: "insert_composition"; comp: CompositionEntry }
  | {
      kind: "upsert_settings";
      settings: UserSettings;
      columns?: string[];
      savedForLaterField?: SavedForLaterPackedField | SavedForLaterPackedField[];
      savedForLaterDelta?: SavedForLaterDelta;
      skippedStudyCardsDelta?: SkippedStudyCardsDelta;
      deletedItemDelta?: { add?: string; remove?: string };
      replaceStudyCalendarDate?: string;
      studyCalendarDelta?: StudyCalendarSyncDelta;
      koreaderSettingsField?: "koreaderSync" | "orchard";
      replaceOrchard?: boolean;
      replaceStudyStreamLock?: boolean;
    }
  | { kind: "upsert_reading_progress"; progress: ReadingProgressState }
  | { kind: "upsert_custom_reading"; reading: GradedReadingItem }
  | { kind: "delete_custom_reading"; readingId: string }
  | { kind: "upsert_custom_video"; video: WatchVideoItem }
  | { kind: "delete_custom_video"; videoId: string }
  | { kind: "upsert_reader_vocab"; item: StudyItem }
  | { kind: "delete_reader_vocab"; itemId: string };

export type OfflineMutation = OfflineMutationPayload & {
  id: string;
  createdAt: string;
  /** Account ID that created this mutation, preventing cross-account replay */
  userId?: string;
  /** Strictly monotonic insertion sequence to break same-millisecond createdAt ties */
  seq?: number;
  /** Number of failed replay attempts for permanent-error / poison-pill tracking */
  attempts?: number;
};

const DB_NAME = "nook_offline_sync_v1";
const STORE_NAME = "mutations";

// In-memory fallback for non-browser / test environments without indexedDB
let memoryQueue: OfflineMutation[] = [];
let lastSeq = 0;

export function nextMutationSeq(): number {
  const candidate = Date.now() * 1000;
  lastSeq = candidate > lastSeq ? candidate : lastSeq + 1;
  return lastSeq;
}

function compareOfflineMutations(a: OfflineMutation, b: OfflineMutation): number {
  const aSeq = typeof a.seq === "number" && Number.isFinite(a.seq) ? a.seq : null;
  const bSeq = typeof b.seq === "number" && Number.isFinite(b.seq) ? b.seq : null;
  if (aSeq !== null && bSeq !== null && aSeq !== bSeq) return aSeq - bSeq;
  const byTime = a.createdAt.localeCompare(b.createdAt);
  if (byTime !== 0) return byTime;
  return (aSeq ?? 0) - (bSeq ?? 0);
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

const BG_SYNC_TAG = "nook-offline-sync";

function requestBackgroundSync(): void {
  if (typeof navigator === "undefined" || !("serviceWorker" in navigator)) return;
  void navigator.serviceWorker.ready
    .then((reg) => {
      const syncReg = reg as ServiceWorkerRegistration & {
        sync?: { register: (tag: string) => Promise<void> };
      };
      return syncReg.sync?.register(BG_SYNC_TAG);
    })
    .catch(() => {
      // Background Sync unsupported (e.g., iOS Safari) or restricted — open-to-flush handles it
    });
}

export async function enqueueOfflineMutation(mutation: OfflineMutation): Promise<void> {
  const ordered: OfflineMutation =
    mutation.seq !== undefined ? mutation : { ...mutation, seq: nextMutationSeq() };
  if (!hasIndexedDb()) {
    memoryQueue = [...memoryQueue.filter((m) => m.id !== ordered.id), ordered];
    return;
  }
  const db = await openDb();
  try {
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readwrite");
      tx.objectStore(STORE_NAME).put(ordered);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error ?? new Error("IndexedDB write failed"));
      tx.onabort = () => reject(tx.error ?? new Error("IndexedDB transaction aborted"));
    });
  } finally {
    db.close();
  }
  requestBackgroundSync();
}

export async function listOfflineMutations(): Promise<OfflineMutation[]> {
  if (!hasIndexedDb()) {
    return [...memoryQueue].sort(compareOfflineMutations);
  }
  const db = await openDb();
  try {
    const rows = await new Promise<OfflineMutation[]>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readonly");
      const req = tx.objectStore(STORE_NAME).getAll();
      req.onsuccess = () => resolve((req.result as OfflineMutation[]) ?? []);
      req.onerror = () => reject(req.error ?? new Error("IndexedDB read failed"));
      tx.onabort = () => reject(tx.error ?? new Error("IndexedDB transaction aborted"));
    });
    return rows.sort(compareOfflineMutations);
  } finally {
    db.close();
  }
}

export async function removeOfflineMutation(id: string): Promise<void> {
  if (!hasIndexedDb()) {
    memoryQueue = memoryQueue.filter((m) => m.id !== id);
    return;
  }
  const db = await openDb();
  try {
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readwrite");
      tx.objectStore(STORE_NAME).delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error ?? new Error("IndexedDB delete failed"));
      tx.onabort = () => reject(tx.error ?? new Error("IndexedDB transaction aborted"));
    });
  } finally {
    db.close();
  }
}

export async function clearOfflineMutations(): Promise<void> {
  if (!hasIndexedDb()) {
    memoryQueue = [];
    return;
  }
  const db = await openDb();
  try {
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readwrite");
      tx.objectStore(STORE_NAME).clear();
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error ?? new Error("IndexedDB clear failed"));
      tx.onabort = () => reject(tx.error ?? new Error("IndexedDB transaction aborted"));
    });
  } finally {
    db.close();
  }
}
