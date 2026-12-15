import type { GradedReadingItem } from "@/data/graded-reading-types";
import type { WatchVideoItem } from "@/data/watch-videos";
import type { KoreaderClientCard } from "@/lib/koreader-study";
import {
  createBackupPayload,
  type BackupSummary,
  type DocSyncCursorBackup,
  type NookBackupFile,
} from "@/lib/backup";
import { todayIsoDate } from "@/lib/fsrs";
import type { ReadingProgressState } from "@/lib/reading-progress";
import type { NookStoreState } from "@/types/nook";

export const MAX_DAILY_BACKUPS = 7;

export interface DailyBackupRecord {
  /** Calendar date key (YYYY-MM-DD), one rolling snapshot per day. */
  date: string;
  /** ISO timestamp of the latest automatic save on that date. */
  savedAt: string;
  /** Account ID that owns this snapshot, preventing cross-account exposure. */
  userId?: string;
  payload: NookBackupFile;
  summary: BackupSummary;
}

const DB_NAME = "nook_daily_backups_v1";
const STORE_NAME = "snapshots";

// In-memory fallback for non-browser / test environments without indexedDB
let memorySnapshots = new Map<string, DailyBackupRecord>();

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
        db.createObjectStore(STORE_NAME, { keyPath: "date" });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error("IndexedDB open failed"));
    req.onblocked = () => reject(new Error("IndexedDB open blocked"));
  });
}

function summarizeState(state: NookStoreState, exportedAt: string): BackupSummary {
  return {
    exportedAt,
    reviewCount: Object.keys(state.reviewStates).length,
    bloomCount: state.gardenBlooms.length,
    essayCount: state.compositions.length,
    studiedUnitCount: Object.values(state.unitStates).filter((s) => s !== "locked").length,
  };
}

function matchesUserScope(record: DailyBackupRecord, userId?: string | null): boolean {
  if (userId === undefined) return true;
  if (userId === null) return !record.userId;
  return record.userId === userId;
}

/**
 * Save or update today's automatic rolling backup snapshot in IndexedDB,
 * retaining up to the newest `MAX_DAILY_BACKUPS` (7) calendar days.
 */
export async function saveDailyBackupSnapshot(
  state: NookStoreState,
  reading?: {
    readingProgress?: ReadingProgressState;
    customReadings?: GradedReadingItem[];
    customVideos?: WatchVideoItem[];
    koreaderCards?: KoreaderClientCard[];
    docSyncCursors?: DocSyncCursorBackup[];
  },
  now: Date = new Date(),
  userId?: string | null
): Promise<DailyBackupRecord> {
  const date = todayIsoDate(now);
  const savedAt = now.toISOString();
  const payload = createBackupPayload(state, now, reading);
  const cleanUserId = typeof userId === "string" && userId.length > 0 ? userId : undefined;
  const record: DailyBackupRecord = {
    date,
    savedAt,
    ...(cleanUserId ? { userId: cleanUserId } : {}),
    payload,
    summary: summarizeState(state, savedAt),
  };

  if (!hasIndexedDb()) {
    if (userId !== undefined) {
      for (const [key, existing] of memorySnapshots.entries()) {
        if (!matchesUserScope(existing, userId)) {
          memorySnapshots.delete(key);
        }
      }
    }
    memorySnapshots.set(date, record);
    const ordered = Array.from(memorySnapshots.keys()).sort((a, b) => b.localeCompare(a));
    for (const staleDate of ordered.slice(MAX_DAILY_BACKUPS)) {
      memorySnapshots.delete(staleDate);
    }
    return record;
  }

  const db = await openDb();
  try {
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readwrite");
      const store = tx.objectStore(STORE_NAME);
      store.put(record);
      const allReq = store.getAll();
      allReq.onsuccess = () => {
        const rows = (allReq.result as DailyBackupRecord[]) ?? [];
        const keptDates: string[] = [];
        for (const row of rows) {
          if (userId !== undefined && !matchesUserScope(row, userId)) {
            store.delete(row.date);
          } else {
            keptDates.push(row.date);
          }
        }
        keptDates.sort((a, b) => b.localeCompare(a));
        for (const staleKey of keptDates.slice(MAX_DAILY_BACKUPS)) {
          store.delete(staleKey);
        }
      };
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error ?? new Error("IndexedDB transaction failed"));
      tx.onabort = () => reject(tx.error ?? new Error("IndexedDB transaction aborted"));
    });
  } finally {
    db.close();
  }

  return record;
}

/**
 * List saved automatic daily backup snapshots, ordered newest-first.
 * When `userId` is passed (string for signed-in, null for local-only), only matching snapshots are returned.
 */
export async function listDailyBackupSnapshots(
  userId?: string | null
): Promise<DailyBackupRecord[]> {
  if (!hasIndexedDb()) {
    return Array.from(memorySnapshots.values())
      .filter((row) => matchesUserScope(row, userId))
      .sort((a, b) => b.date.localeCompare(a.date));
  }
  const db = await openDb();
  try {
    return await new Promise<DailyBackupRecord[]>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readonly");
      const req = tx.objectStore(STORE_NAME).getAll();
      req.onsuccess = () => {
        const rows = ((req.result as DailyBackupRecord[]) ?? []).filter((row) =>
          matchesUserScope(row, userId)
        );
        rows.sort((a, b) => b.date.localeCompare(a.date));
        resolve(rows);
      };
      req.onerror = () => reject(req.error ?? new Error("IndexedDB read failed"));
      tx.onabort = () => reject(tx.error ?? new Error("IndexedDB transaction aborted"));
    });
  } finally {
    db.close();
  }
}

export async function clearDailyBackupSnapshots(): Promise<void> {
  memorySnapshots = new Map();
  if (!hasIndexedDb()) return;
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
