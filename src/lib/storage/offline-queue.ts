import type { GradedReadingItem } from "@/data/graded-reading-types";
import type { WatchVideoItem } from "@/data/watch-videos";
import type { ReadingProgressState } from "@/lib/reading-progress";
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
  | "deletedItemIds";

export type OfflineMutation =
  | { id: string; createdAt: string; kind: "upsert_reviews"; reviews: ReviewState[] }
  | { id: string; createdAt: string; kind: "delete_review"; itemId: string }
  | { id: string; createdAt: string; kind: "upsert_unit"; unitId: string; status: UnitStatus }
  | { id: string; createdAt: string; kind: "upsert_effort"; effort: DailyEffortState }
  | { id: string; createdAt: string; kind: "upsert_garden_active"; active: GardenActiveState }
  | { id: string; createdAt: string; kind: "insert_bloom"; bloom: GardenBloomEvent }
  | { id: string; createdAt: string; kind: "delete_bloom"; bloomId: string }
  | { id: string; createdAt: string; kind: "insert_composition"; comp: CompositionEntry }
  | {
      id: string;
      createdAt: string;
      kind: "upsert_settings";
      settings: UserSettings;
      columns?: string[];
      savedForLaterField?: SavedForLaterPackedField | SavedForLaterPackedField[];
      deletedItemDelta?: { add?: string; remove?: string };
      replaceStudyCalendarDate?: string;
    }
  | { id: string; createdAt: string; kind: "upsert_reading_progress"; progress: ReadingProgressState }
  | { id: string; createdAt: string; kind: "upsert_custom_reading"; reading: GradedReadingItem }
  | { id: string; createdAt: string; kind: "delete_custom_reading"; readingId: string }
  | { id: string; createdAt: string; kind: "upsert_custom_video"; video: WatchVideoItem }
  | { id: string; createdAt: string; kind: "delete_custom_video"; videoId: string }
  | { id: string; createdAt: string; kind: "upsert_reader_vocab"; item: StudyItem }
  | { id: string; createdAt: string; kind: "delete_reader_vocab"; itemId: string };

const DB_NAME = "nook_offline_sync_v1";
const STORE_NAME = "mutations";

// In-memory fallback for non-browser / test environments without indexedDB
let memoryQueue: OfflineMutation[] = [];

function hasIndexedDb(): boolean {
  return typeof window !== "undefined" && typeof window.indexedDB !== "undefined";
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
    req.onerror = () => reject(req.error);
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
  if (!hasIndexedDb()) {
    memoryQueue = [...memoryQueue.filter((m) => m.id !== mutation.id), mutation];
    return;
  }
  const db = await openDb();
  try {
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readwrite");
      tx.objectStore(STORE_NAME).put(mutation);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } finally {
    db.close();
  }
  requestBackgroundSync();
}

export async function listOfflineMutations(): Promise<OfflineMutation[]> {
  if (!hasIndexedDb()) {
    return [...memoryQueue].sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  }
  const db = await openDb();
  try {
    const rows = await new Promise<OfflineMutation[]>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readonly");
      const req = tx.objectStore(STORE_NAME).getAll();
      req.onsuccess = () => resolve((req.result as OfflineMutation[]) ?? []);
      req.onerror = () => reject(req.error);
    });
    return rows.sort((a, b) => a.createdAt.localeCompare(b.createdAt));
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
      tx.onerror = () => reject(tx.error);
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
      tx.onerror = () => reject(tx.error);
    });
  } finally {
    db.close();
  }
}
