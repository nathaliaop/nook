import { isAiOnlyExerciseType } from "@/lib/fsrs";
import type { StudyItem } from "@/types/nook";

export const OFFLINE_AI_DRAFTS_STORAGE_KEY = "nook_offline_ai_drafts_v1";

export interface OfflineAiDraftEntry {
  itemId: string;
  text: string;
  variantSlot?: number;
  savedAt: string;
  studyDate: string;
}

export type OfflineAiDraftMap = Record<string, OfflineAiDraftEntry>;

export function sanitizeOfflineAiDraftMap(raw: unknown): OfflineAiDraftMap {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
  const result: OfflineAiDraftMap = {};
  for (const [key, val] of Object.entries(raw as Record<string, unknown>)) {
    if (!key || key === "__proto__" || key === "constructor" || key === "prototype") continue;
    if (!val || typeof val !== "object" || Array.isArray(val)) continue;
    const obj = val as Record<string, unknown>;
    const itemId = typeof obj.itemId === "string" && obj.itemId.trim() ? obj.itemId.trim() : key;
    if (itemId !== key) continue;
    const text = typeof obj.text === "string" ? obj.text : "";
    if (!text.trim()) continue;
    const savedAt =
      typeof obj.savedAt === "string" && obj.savedAt.trim()
        ? obj.savedAt.trim()
        : new Date().toISOString();
    const studyDate = typeof obj.studyDate === "string" ? obj.studyDate.trim() : "";
    const variantSlot =
      typeof obj.variantSlot === "number" && Number.isInteger(obj.variantSlot) && obj.variantSlot >= 0
        ? obj.variantSlot
        : undefined;
    result[itemId] = {
      itemId,
      text,
      ...(variantSlot !== undefined ? { variantSlot } : {}),
      savedAt,
      studyDate,
    };
  }
  return result;
}

export function readOfflineAiDrafts(
  storage?: Pick<Storage, "getItem">,
  accountScopeKey?: string
): OfflineAiDraftMap {
  try {
    const target =
      storage ?? (typeof window !== "undefined" ? window.localStorage : undefined);
    if (!target) return {};
    const storageKey = accountScopeKey
      ? `${OFFLINE_AI_DRAFTS_STORAGE_KEY}:${accountScopeKey}`
      : OFFLINE_AI_DRAFTS_STORAGE_KEY;
    const raw = target.getItem(storageKey);
    if (!raw) return {};
    return sanitizeOfflineAiDraftMap(JSON.parse(raw));
  } catch {
    return {};
  }
}

export function writeOfflineAiDrafts(
  drafts: OfflineAiDraftMap,
  storage?: Pick<Storage, "setItem" | "removeItem">,
  accountScopeKey?: string
): void {
  try {
    const target =
      storage ?? (typeof window !== "undefined" ? window.localStorage : undefined);
    if (!target) return;
    const storageKey = accountScopeKey
      ? `${OFFLINE_AI_DRAFTS_STORAGE_KEY}:${accountScopeKey}`
      : OFFLINE_AI_DRAFTS_STORAGE_KEY;
    const keys = Object.keys(drafts);
    if (keys.length === 0) {
      target.removeItem(storageKey);
      return;
    }
    target.setItem(storageKey, JSON.stringify(drafts));
  } catch {
    // Ignore storage quota or private-mode errors
  }
}

export function upsertOfflineAiDraft(
  drafts: OfflineAiDraftMap,
  entry: OfflineAiDraftEntry
): OfflineAiDraftMap {
  if (!entry.itemId || !entry.text.trim()) return drafts;
  return {
    ...drafts,
    [entry.itemId]: {
      itemId: entry.itemId,
      text: entry.text,
      ...(typeof entry.variantSlot === "number" &&
      Number.isInteger(entry.variantSlot) &&
      entry.variantSlot >= 0
        ? { variantSlot: entry.variantSlot }
        : {}),
      savedAt: entry.savedAt,
      studyDate: entry.studyDate,
    },
  };
}

export function removeOfflineAiDraft(
  drafts: OfflineAiDraftMap,
  itemId: string
): OfflineAiDraftMap {
  if (!Object.hasOwn(drafts, itemId)) return drafts;
  const next = { ...drafts };
  delete next[itemId];
  return next;
}

/**
 * Partition a study queue against offline-held AI drafts.
 * - While offline (`!isOnline`), any AI-only card that already has a saved offline draft
 *   is held out of the visible queue (without moving it into manual Saved for later).
 * - While online (`isOnline`), any card explicitly parked during a transient blip
 *   (`parkedDraftIds`) stays held until reconnect or manual "Check drafts".
 * - When held drafts return online while the learner is mid-card (`activePinnedItemId`),
 *   the active card stays pinned at index 0 and returning draft cards slot right behind it.
 */
export function partitionOfflineHeldDrafts(params: {
  items: StudyItem[];
  drafts: OfflineAiDraftMap;
  isOnline: boolean;
  parkedDraftIds: ReadonlySet<string>;
  activePinnedItemId?: string | null;
}): {
  visibleItems: StudyItem[];
  heldDraftItems: StudyItem[];
} {
  const { items, drafts, isOnline, parkedDraftIds, activePinnedItemId } = params;
  const visibleItems: StudyItem[] = [];
  const heldDraftItems: StudyItem[] = [];

  for (const item of items) {
    const hasDraft = isAiOnlyExerciseType(item.exerciseType) && Object.hasOwn(drafts, item.id);
    const shouldHold = hasDraft && (!isOnline || parkedDraftIds.has(item.id));
    if (shouldHold) {
      heldDraftItems.push(item);
    } else {
      visibleItems.push(item);
    }
  }

  // If online and there are returning draft cards while a non-draft card is actively open,
  // keep the active card pinned first and slot returning drafts right behind it.
  if (isOnline && activePinnedItemId && visibleItems.length > 1) {
    const pinnedIdx = visibleItems.findIndex((i) => i.id === activePinnedItemId);
    if (pinnedIdx >= 0) {
      const pinnedItem = visibleItems[pinnedIdx];
      const returningDrafts: StudyItem[] = [];
      const others: StudyItem[] = [];
      for (let idx = 0; idx < visibleItems.length; idx += 1) {
        if (idx === pinnedIdx) continue;
        const candidate = visibleItems[idx];
        if (
          isAiOnlyExerciseType(candidate.exerciseType) &&
          Object.hasOwn(drafts, candidate.id)
        ) {
          returningDrafts.push(candidate);
        } else {
          others.push(candidate);
        }
      }
      if (returningDrafts.length > 0) {
        return {
          visibleItems: [pinnedItem, ...returningDrafts, ...others],
          heldDraftItems,
        };
      }
    }
  }

  return { visibleItems, heldDraftItems };
}
