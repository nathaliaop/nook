import { buildDefiItemStatusMap } from "@/lib/defi-lessons";
import { sanitizeDeskDrafts } from "@/lib/desk-drafts";
import {
  isClassNotesStudyItem,
  isKoreaderStudyItem,
  isReaderVocabStudyItem,
  koreaderCardMatchesCoreLanguage,
} from "@/lib/koreader-study";
import type {
  DeskDraftsState,
  DeskPinKind,
  Language,
  LanguageFilter,
  PinnedDeskItemsState,
  SavedForLaterState,
  SkippedStudyCardEntry,
  StudyItem,
  StudyStreamLockState,
  UnitStatus,
} from "@/types/nook";

export const SAVED_FOR_LATER_KEY = "nook_saved_for_later_v1";

export interface SavedForLaterDelta {
  date: string;
  add?: string;
  remove?: string;
}

export interface SkippedStudyCardsDelta {
  upsert?: Record<string, SkippedStudyCardEntry>;
  remove?: string[];
}

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function dedupeIds(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const entry of raw) {
    if (typeof entry !== "string") continue;
    const clean = entry.trim();
    if (clean && !seen.has(clean)) {
      seen.add(clean);
      out.push(clean);
    }
  }
  return out;
}

export function parseSavedForLaterIds(raw: string | null): string[] {
  if (!raw) return [];
  try {
    return dedupeIds(JSON.parse(raw) as unknown);
  } catch {
    return [];
  }
}

export function sanitizeSavedForLaterState(raw: unknown): SavedForLaterState | undefined {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return undefined;
  const obj = raw as { date?: unknown; ids?: unknown };
  if (typeof obj.date !== "string" || !ISO_DATE_RE.test(obj.date)) return undefined;
  const ids = dedupeIds(obj.ids);
  if (ids.length === 0) return undefined;
  return { date: obj.date, ids };
}

const MAX_PINNED_STUDY_SLOTS = 48;
const UNSAFE_KEYS = new Set(["__proto__", "constructor", "prototype"]);

export function getSecondPinnedStudySlotKey(slot: string): string {
  return `${slot}#2`;
}

export function getStudyModePinnedSlotKey(
  baseSlot: string,
  mode: "normal" | "quick" | "online" | "write"
): string {
  return mode === "normal" ? baseSlot : `${baseSlot}:${mode}`;
}

export function sanitizePinnedStudyCards(raw: unknown): Record<string, string> | undefined {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return undefined;
  const out: Record<string, string> = {};
  const entries = Object.entries(raw as Record<string, unknown>);
  for (const [slot, itemId] of entries) {
    const cleanSlot = slot.trim();
    if (!cleanSlot || cleanSlot.length > 120 || UNSAFE_KEYS.has(cleanSlot)) continue;
    if (typeof itemId !== "string") continue;
    const cleanId = itemId.trim();
    if (!cleanId || cleanId.length > 120) continue;
    out[cleanSlot] = cleanId;
  }
  const keys = Object.keys(out);
  if (keys.length === 0) return undefined;
  if (keys.length > MAX_PINNED_STUDY_SLOTS) {
    const trimmed: Record<string, string> = {};
    for (const key of keys.slice(keys.length - MAX_PINNED_STUDY_SLOTS)) {
      trimmed[key] = out[key];
    }
    return trimmed;
  }
  return out;
}

export function sanitizeDeletedItemIds(raw: unknown): string[] | undefined {
  const ids = dedupeIds(raw).filter((id) => id.length <= 160);
  return ids.length > 0 ? ids : undefined;
}

const MAX_SKIPPED_STUDY_CARDS = 120;

export function sanitizeSkippedStudyCards(
  raw: unknown
): Record<string, SkippedStudyCardEntry> | undefined {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return undefined;
  const out: Record<string, SkippedStudyCardEntry> = {};
  for (const [id, val] of Object.entries(raw as Record<string, unknown>)) {
    const cleanId = id.trim();
    if (!cleanId || cleanId.length > 160 || UNSAFE_KEYS.has(cleanId)) continue;
    if (!val || typeof val !== "object" || Array.isArray(val)) continue;
    const obj = val as { until?: unknown; studyDate?: unknown; lockedForDay?: unknown };
    if (typeof obj.studyDate !== "string" || !ISO_DATE_RE.test(obj.studyDate)) continue;
    const until =
      typeof obj.until === "number" && Number.isFinite(obj.until) ? Math.floor(obj.until) : 0;
    const lockedForDay = obj.lockedForDay === true;
    if (!lockedForDay && until <= 0) continue;
    out[cleanId] = {
      until: Math.max(0, until),
      studyDate: obj.studyDate,
      ...(lockedForDay ? { lockedForDay: true } : {}),
    };
  }
  const keys = Object.keys(out);
  if (keys.length === 0) return undefined;
  if (keys.length > MAX_SKIPPED_STUDY_CARDS) {
    // Keep the newest skips by study date (then expiry). Key order is not reliable:
    // re-skips keep their old position and Postgres jsonb re-sorts object keys.
    const newestFirst = [...keys].sort((a, b) => {
      const byDate = out[b].studyDate.localeCompare(out[a].studyDate);
      return byDate !== 0 ? byDate : out[b].until - out[a].until;
    });
    const keep = new Set(newestFirst.slice(0, MAX_SKIPPED_STUDY_CARDS));
    const trimmed: Record<string, SkippedStudyCardEntry> = {};
    for (const key of keys) {
      if (keep.has(key)) trimmed[key] = out[key];
    }
    return trimmed;
  }
  return out;
}

export function getActiveSkippedStudyCards(
  skipped: Record<string, SkippedStudyCardEntry> | undefined,
  nowMs: number,
  activeStudyDate: string
): Record<string, SkippedStudyCardEntry> {
  if (!skipped || typeof skipped !== "object" || Array.isArray(skipped)) return {};
  const active: Record<string, SkippedStudyCardEntry> = {};
  for (const [id, entry] of Object.entries(skipped)) {
    if (UNSAFE_KEYS.has(id) || !entry || typeof entry !== "object" || Array.isArray(entry)) continue;
    if (entry.studyDate !== activeStudyDate) continue;
    if (
      entry.lockedForDay === true ||
      (typeof entry.until === "number" && Number.isFinite(entry.until) && entry.until > nowMs)
    ) {
      active[id] = entry;
    }
  }
  return active;
}

function isSameCleanSavedState(
  raw: SavedForLaterState | undefined,
  clean: SavedForLaterState | undefined
): boolean {
  if (!raw || !clean) return false;
  return (
    raw.date === clean.date &&
    Array.isArray(raw.ids) &&
    raw.ids.length === clean.ids.length &&
    raw.ids.every((id, idx) => id === clean.ids[idx])
  );
}

export function applySavedForLaterDelta(
  cloudSaved: SavedForLaterState | undefined,
  delta: SavedForLaterDelta
): SavedForLaterState | undefined {
  const cleanCloud = sanitizeSavedForLaterState(cloudSaved);
  if (typeof delta.date !== "string" || !ISO_DATE_RE.test(delta.date)) {
    return isSameCleanSavedState(cloudSaved, cleanCloud) ? cloudSaved : cleanCloud;
  }
  if (cleanCloud && cleanCloud.date > delta.date) {
    return isSameCleanSavedState(cloudSaved, cleanCloud) ? cloudSaved : cleanCloud;
  }
  let next: SavedForLaterState | undefined = cleanCloud;
  const addId = typeof delta.add === "string" ? delta.add.trim() : "";
  if (addId) {
    next = addSavedForLaterForDate(next, addId, delta.date);
  }
  const removeId = typeof delta.remove === "string" ? delta.remove.trim() : "";
  if (removeId) {
    next = removeSavedForLaterForDate(next, removeId, delta.date);
  }
  return next;
}

export function applySkippedStudyCardsDelta(
  cloudSkipped: Record<string, SkippedStudyCardEntry> | undefined,
  delta: SkippedStudyCardsDelta
): Record<string, SkippedStudyCardEntry> | undefined {
  const next: Record<string, SkippedStudyCardEntry> = {
    ...(sanitizeSkippedStudyCards(cloudSkipped) ?? {}),
  };
  if (Array.isArray(delta.remove)) {
    for (const id of delta.remove) {
      if (typeof id !== "string") continue;
      const cleanId = id.trim();
      if (!cleanId || UNSAFE_KEYS.has(cleanId)) continue;
      delete next[cleanId];
    }
  }
  if (delta.upsert && typeof delta.upsert === "object" && !Array.isArray(delta.upsert)) {
    for (const [id, rawEntry] of Object.entries(delta.upsert)) {
      const cleanId = id.trim();
      if (!cleanId || cleanId.length > 160 || UNSAFE_KEYS.has(cleanId)) continue;
      if (!rawEntry || typeof rawEntry !== "object" || Array.isArray(rawEntry)) continue;
      const entry = rawEntry as { studyDate?: unknown; until?: unknown; lockedForDay?: unknown };
      if (typeof entry.studyDate !== "string" || !ISO_DATE_RE.test(entry.studyDate)) continue;
      const lockedForDay = entry.lockedForDay === true;
      const until =
        typeof entry.until === "number" && Number.isFinite(entry.until)
          ? Math.floor(entry.until)
          : 0;
      if (!lockedForDay && until <= 0) continue;
      if (Object.hasOwn(next, cleanId) && next[cleanId].studyDate > entry.studyDate) continue;
      next[cleanId] = {
        until: Math.max(0, until),
        studyDate: entry.studyDate,
        ...(lockedForDay ? { lockedForDay: true } : {}),
      };
    }
  }
  return sanitizeSkippedStudyCards(next);
}

function toValidLockTimestamp(val: unknown): number | undefined {
  if (typeof val !== "number" || !Number.isFinite(val)) return undefined;
  const floored = Math.floor(val);
  return floored > 0 ? floored : undefined;
}

export function sanitizeStudyStreamLock(raw: unknown): StudyStreamLockState | undefined {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return undefined;
  const obj = raw as { date?: unknown; ALL?: unknown; JP?: unknown; FR?: unknown };
  if (typeof obj.date !== "string" || !ISO_DATE_RE.test(obj.date)) return undefined;
  const allTs = toValidLockTimestamp(obj.ALL);
  const jpTs = toValidLockTimestamp(obj.JP);
  const frTs = toValidLockTimestamp(obj.FR);
  if (allTs === undefined && jpTs === undefined && frTs === undefined) return undefined;
  return {
    date: obj.date,
    ...(allTs !== undefined ? { ALL: allTs } : {}),
    ...(jpTs !== undefined ? { JP: jpTs } : {}),
    ...(frTs !== undefined ? { FR: frTs } : {}),
  };
}

export function getStudyStreamLockTimestamp(
  lock: StudyStreamLockState | undefined,
  activeStudyDate: string,
  coreLanguage: Language | null
): number | null {
  if (!lock || lock.date !== activeStudyDate) return null;
  const allTs = toValidLockTimestamp(lock.ALL);
  const langTs = coreLanguage ? toValidLockTimestamp(lock[coreLanguage]) : undefined;
  if (allTs !== undefined && langTs !== undefined) return Math.min(allTs, langTs);
  if (allTs !== undefined) return allTs;
  if (langTs !== undefined) return langTs;
  return null;
}

/**
 * Returns true when new cards for the given core language (or non-core reading card with `null`)
 * are frozen for the rest of `activeStudyDate` because that stream scope was already finished.
 */
export function isLanguageNewCardsLocked(
  lock: StudyStreamLockState | undefined,
  activeStudyDate: string,
  coreLanguage: Language | null
): boolean {
  return getStudyStreamLockTimestamp(lock, activeStudyDate, coreLanguage) !== null;
}

/**
 * Returns true when every language visible under `langFilter` is already locked for `activeStudyDate`,
 * so no new cards should be allocated for that filter until tomorrow (or until undone).
 */
export function isStudyFilterNewCardsFullyLocked(
  lock: StudyStreamLockState | undefined,
  activeStudyDate: string,
  langFilter: LanguageFilter
): boolean {
  if (!lock || lock.date !== activeStudyDate) return false;
  if (getStudyStreamLockTimestamp(lock, activeStudyDate, null) !== null) return true;
  if (langFilter === "JP" || langFilter === "FR") {
    return getStudyStreamLockTimestamp(lock, activeStudyDate, langFilter) !== null;
  }
  return false;
}

function isSameLockObject(
  raw: StudyStreamLockState | undefined,
  clean: StudyStreamLockState | undefined
): boolean {
  if (raw === clean) return true;
  if (!raw || !clean) return false;
  const rawKeys = Object.keys(raw);
  const cleanKeys = Object.keys(clean);
  if (rawKeys.length !== cleanKeys.length) return false;
  return cleanKeys.every(
    (k) =>
      raw[k as keyof StudyStreamLockState] === clean[k as keyof StudyStreamLockState]
  );
}

export function applyStudyStreamLock(
  current: StudyStreamLockState | undefined,
  activeStudyDate: string,
  scope: LanguageFilter,
  lockedAtMs: number
): StudyStreamLockState | undefined {
  const cleanCurrent = sanitizeStudyStreamLock(current);
  const canonicalCurrent = isSameLockObject(current, cleanCurrent) ? current : cleanCurrent;
  const ts = Number.isFinite(lockedAtMs) && lockedAtMs > 0 ? Math.floor(lockedAtMs) : 0;
  if (ts <= 0 || !ISO_DATE_RE.test(activeStudyDate)) return canonicalCurrent;
  if (cleanCurrent && cleanCurrent.date > activeStudyDate) return canonicalCurrent;
  const base =
    cleanCurrent && cleanCurrent.date === activeStudyDate ? cleanCurrent : undefined;
  const canonicalBase = base ? canonicalCurrent : undefined;
  if (scope === "ALL") {
    if (base?.ALL !== undefined && base.ALL <= ts) return canonicalBase;
    const next: StudyStreamLockState = { date: activeStudyDate, ALL: ts };
    if (base?.JP !== undefined && base.JP < ts) next.JP = base.JP;
    if (base?.FR !== undefined && base.FR < ts) next.FR = base.FR;
    return next;
  }
  const existingForLang = base ? getStudyStreamLockTimestamp(base, activeStudyDate, scope) : null;
  if (existingForLang !== null && existingForLang <= ts) return canonicalBase;
  return {
    ...(base ?? { date: activeStudyDate }),
    [scope]: ts,
  };
}

export function mergeStudyStreamLocks(
  cloud: StudyStreamLockState | undefined,
  local: StudyStreamLockState | undefined
): StudyStreamLockState | undefined {
  const cleanCloud = sanitizeStudyStreamLock(cloud);
  const cleanLocal = sanitizeStudyStreamLock(local);
  if (!cleanCloud) return cleanLocal;
  if (!cleanLocal) return cleanCloud;
  if (cleanCloud.date > cleanLocal.date) return cleanCloud;
  if (cleanLocal.date > cleanCloud.date) return cleanLocal;
  let merged: StudyStreamLockState | undefined = cleanCloud;
  if (cleanLocal.JP !== undefined) {
    merged = applyStudyStreamLock(merged, cleanLocal.date, "JP", cleanLocal.JP);
  }
  if (cleanLocal.FR !== undefined) {
    merged = applyStudyStreamLock(merged, cleanLocal.date, "FR", cleanLocal.FR);
  }
  if (cleanLocal.ALL !== undefined) {
    merged = applyStudyStreamLock(merged, cleanLocal.date, "ALL", cleanLocal.ALL);
  }
  return merged;
}

export function areStudyStreamLocksEqual(
  a: StudyStreamLockState | undefined,
  b: StudyStreamLockState | undefined
): boolean {
  if (a === b) return true;
  if (!a || !b) return false;
  return a.date === b.date && a.ALL === b.ALL && a.JP === b.JP && a.FR === b.FR;
}

export function studyItemMatchesLangFilter(item: StudyItem, langFilter: LanguageFilter): boolean {
  if (langFilter === "ALL") return true;
  if (isKoreaderStudyItem(item)) {
    return koreaderCardMatchesCoreLanguage(item.koreaderMeta?.bcp47 ?? "") === langFilter;
  }
  return item.language === langFilter;
}

const MAX_PINNED_DESK_IDS_PER_KIND = 50;

export function sanitizePinnedDeskItems(raw: unknown): PinnedDeskItemsState | undefined {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return undefined;
  const record = raw as { watch?: unknown; read?: unknown };
  const watch = dedupeIds(record.watch).slice(0, MAX_PINNED_DESK_IDS_PER_KIND);
  const read = dedupeIds(record.read).slice(0, MAX_PINNED_DESK_IDS_PER_KIND);
  if (watch.length === 0 && read.length === 0) return undefined;
  return {
    ...(watch.length > 0 ? { watch } : {}),
    ...(read.length > 0 ? { read } : {}),
  };
}

export function togglePinnedDeskItemState(
  prev: PinnedDeskItemsState | undefined,
  kind: DeskPinKind,
  itemId: string
): PinnedDeskItemsState | undefined {
  const cleanId = itemId.trim();
  const cleanPrev = sanitizePinnedDeskItems(prev);
  if (!cleanId) return cleanPrev;
  const currentList = cleanPrev?.[kind] ?? [];
  const nextList = currentList.includes(cleanId)
    ? currentList.filter((id) => id !== cleanId)
    : [cleanId, ...currentList].slice(0, MAX_PINNED_DESK_IDS_PER_KIND);
  return sanitizePinnedDeskItems({
    ...cleanPrev,
    [kind]: nextList,
  });
}

export function removePinnedDeskItemState(
  prev: PinnedDeskItemsState | undefined,
  kind: DeskPinKind,
  itemId: string
): { next: PinnedDeskItemsState | undefined; changed: boolean } {
  const cleanId = itemId.trim();
  if (!cleanId) return { next: prev, changed: false };
  const currentList = prev?.[kind];
  if (!currentList || !currentList.includes(cleanId)) {
    return { next: prev, changed: false };
  }
  const nextList = currentList.filter((id) => id !== cleanId);
  return {
    next: sanitizePinnedDeskItems({
      ...prev,
      [kind]: nextList,
    }),
    changed: true,
  };
}

/**
 * Encode `savedForLater`, `pinnedStudyCards`, optional `deskDrafts`,
 * optional `deletedItemIds`, optional `skippedStudyCards`, optional `studyStreamLock`,
 * and optional `pinnedDeskItems` inside the existing `user_settings.saved_for_later` JSONB
 * column without requiring a DB migration.
 * Remains 100% backward compatible with `{ date, ids }` payloads.
 */
export function encodeSavedForLaterForDb(
  savedForLater?: SavedForLaterState,
  pinnedStudyCards?: Record<string, string>,
  deskDrafts?: DeskDraftsState,
  deletedItemIds?: string[],
  skippedStudyCards?: Record<string, SkippedStudyCardEntry>,
  studyStreamLock?: StudyStreamLockState,
  pinnedDeskItems?: PinnedDeskItemsState
): Record<string, unknown> {
  const payload: Record<string, unknown> = {};
  const cleanSaved = sanitizeSavedForLaterState(savedForLater);
  if (cleanSaved) {
    payload.date = cleanSaved.date;
    payload.ids = cleanSaved.ids;
  }
  const cleanPinned = sanitizePinnedStudyCards(pinnedStudyCards);
  if (cleanPinned) {
    payload.pinnedCards = cleanPinned;
  }
  const cleanDrafts = sanitizeDeskDrafts(deskDrafts);
  if (cleanDrafts) {
    payload.deskDrafts = cleanDrafts;
  }
  const cleanDeleted = sanitizeDeletedItemIds(deletedItemIds);
  if (cleanDeleted) {
    payload.deletedItemIds = cleanDeleted;
  }
  const cleanSkipped = sanitizeSkippedStudyCards(skippedStudyCards);
  if (cleanSkipped) {
    payload.skippedCards = cleanSkipped;
  }
  const cleanLock = sanitizeStudyStreamLock(studyStreamLock);
  if (cleanLock) {
    payload.streamLock = cleanLock;
  }
  const cleanPinnedDesk = sanitizePinnedDeskItems(pinnedDeskItems);
  if (cleanPinnedDesk) {
    payload.pinnedDesk = cleanPinnedDesk;
  }
  return payload;
}

export function decodeSavedForLaterFromDb(raw: unknown): {
  savedForLater?: SavedForLaterState;
  pinnedStudyCards?: Record<string, string>;
  deskDrafts?: DeskDraftsState;
  deletedItemIds?: string[];
  skippedStudyCards?: Record<string, SkippedStudyCardEntry>;
  studyStreamLock?: StudyStreamLockState;
  pinnedDeskItems?: PinnedDeskItemsState;
} {
  const savedForLater = sanitizeSavedForLaterState(raw);
  const pinnedStudyCards =
    raw && typeof raw === "object" && !Array.isArray(raw)
      ? sanitizePinnedStudyCards((raw as { pinnedCards?: unknown }).pinnedCards)
      : undefined;
  const deskDrafts =
    raw && typeof raw === "object" && !Array.isArray(raw)
      ? sanitizeDeskDrafts((raw as { deskDrafts?: unknown }).deskDrafts)
      : undefined;
  const deletedItemIds =
    raw && typeof raw === "object" && !Array.isArray(raw)
      ? sanitizeDeletedItemIds((raw as { deletedItemIds?: unknown }).deletedItemIds)
      : undefined;
  const skippedStudyCards =
    raw && typeof raw === "object" && !Array.isArray(raw)
      ? sanitizeSkippedStudyCards((raw as { skippedCards?: unknown }).skippedCards)
      : undefined;
  const studyStreamLock =
    raw && typeof raw === "object" && !Array.isArray(raw)
      ? sanitizeStudyStreamLock((raw as { streamLock?: unknown }).streamLock)
      : undefined;
  const pinnedDeskItems =
    raw && typeof raw === "object" && !Array.isArray(raw)
      ? sanitizePinnedDeskItems((raw as { pinnedDesk?: unknown }).pinnedDesk)
      : undefined;
  return {
    savedForLater,
    pinnedStudyCards,
    ...(deskDrafts ? { deskDrafts } : {}),
    ...(deletedItemIds ? { deletedItemIds } : {}),
    ...(skippedStudyCards ? { skippedStudyCards } : {}),
    ...(studyStreamLock ? { studyStreamLock } : {}),
    ...(pinnedDeskItems ? { pinnedDeskItems } : {}),
  };
}

/**
 * Return the active saved-for-later item IDs for the current effective study day.
 * Any cards saved on an earlier study day automatically fold back into the regular stream.
 */
export function getActiveSavedForLaterIds(
  saved: SavedForLaterState | undefined,
  activeStudyDate: string
): string[] {
  if (!saved || saved.date !== activeStudyDate || !Array.isArray(saved.ids)) return [];
  return saved.ids;
}

/**
 * Resolve saved-for-later items while hiding any card belonging to an unchecked (locked)
 * lesson or an unchecked Défi sub-lesson, matching the main Study queue rules.
 */
export function filterUnlockedSavedItems(params: {
  savedIds: string[];
  allItems: StudyItem[];
  unitStates: Record<string, UnitStatus>;
  defiUnlockedLessons?: Record<string, number[]>;
  defiSprintLessons?: Record<string, number[]>;
  defiVocabPrepLessons?: Record<string, number[]>;
  langFilter: Language | "ALL";
}): StudyItem[] {
  if (params.savedIds.length === 0) return [];
  const itemById = new Map(params.allItems.map((item) => [item.id, item]));
  const defiStatusMap = buildDefiItemStatusMap(
    params.allItems,
    params.unitStates,
    params.defiUnlockedLessons,
    params.defiSprintLessons,
    params.defiVocabPrepLessons
  );

  const out: StudyItem[] = [];
  for (const id of params.savedIds) {
    const item = itemById.get(id);
    if (!item) continue;
    if (!studyItemMatchesLangFilter(item, params.langFilter)) continue;
    if (
      isKoreaderStudyItem(item) ||
      isReaderVocabStudyItem(item) ||
      isClassNotesStudyItem(item)
    ) {
      out.push(item);
      continue;
    }
    const status =
      defiStatusMap.get(item.id) ??
      (Object.hasOwn(params.unitStates, item.unitId) ? params.unitStates[item.unitId] : "locked");
    if (status === "locked") continue;
    if (status === "vocab_prep" && item.exerciseType !== "vocab") continue;
    out.push(item);
  }
  return out;
}

export function addSavedForLaterId(current: string[], itemId: string): string[] {
  const cleanId = typeof itemId === "string" ? itemId.trim() : "";
  if (!cleanId || current.includes(cleanId)) return current;
  return [...current, cleanId];
}

export function removeSavedForLaterId(current: string[], itemId: string): string[] {
  const cleanId = typeof itemId === "string" ? itemId.trim() : "";
  if (!cleanId || !current.includes(cleanId)) return current;
  return current.filter((id) => id !== cleanId);
}

export function addSavedForLaterForDate(
  current: SavedForLaterState | undefined,
  itemId: string,
  activeStudyDate: string
): SavedForLaterState {
  const cleanCurrent = sanitizeSavedForLaterState(current);
  if (cleanCurrent && cleanCurrent.date > activeStudyDate) {
    return isSameCleanSavedState(current, cleanCurrent) ? current! : cleanCurrent;
  }
  const baseIds =
    cleanCurrent && cleanCurrent.date === activeStudyDate ? cleanCurrent.ids : [];
  return {
    date: activeStudyDate,
    ids: addSavedForLaterId(baseIds, itemId),
  };
}

export function removeSavedForLaterForDate(
  current: SavedForLaterState | undefined,
  itemId: string,
  activeStudyDate: string
): SavedForLaterState | undefined {
  const cleanCurrent = sanitizeSavedForLaterState(current);
  if (!cleanCurrent) return undefined;
  if (cleanCurrent.date > activeStudyDate) {
    return isSameCleanSavedState(current, cleanCurrent) ? current : cleanCurrent;
  }
  if (cleanCurrent.date !== activeStudyDate) return undefined;
  const nextIds = removeSavedForLaterId(cleanCurrent.ids, itemId);
  return nextIds.length > 0 ? { date: activeStudyDate, ids: nextIds } : undefined;
}

/** Read any legacy pre-sync localStorage saved-for-later IDs for one-time migration. */
export function readLegacySavedForLaterIds(): string[] {
  if (typeof window === "undefined") return [];
  try {
    return parseSavedForLaterIds(window.localStorage.getItem(SAVED_FOR_LATER_KEY));
  } catch {
    return [];
  }
}

export function clearLegacySavedForLaterIds(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(SAVED_FOR_LATER_KEY);
  } catch {
    // Ignore storage access errors
  }
}

export const PINNED_STUDY_CARDS_LOCAL_KEY = "nook_pinned_study_cards_v1";

export function readLocalPinnedStudyCards(): {
  cards: Record<string, string>;
  updatedAt: number;
} | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(PINNED_STUDY_CARDS_LOCAL_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return null;
    const record = parsed as { cards?: unknown; updatedAt?: unknown };
    const cards = sanitizePinnedStudyCards(record.cards);
    const updatedAt = typeof record.updatedAt === "number" ? record.updatedAt : NaN;
    if (!cards || !Number.isFinite(updatedAt) || updatedAt <= 0) return null;
    return { cards, updatedAt };
  } catch {
    return null;
  }
}

export function writeLocalPinnedStudyCards(
  cards: Record<string, string> | undefined,
  updatedAt: number = Date.now()
): void {
  if (typeof window === "undefined") return;
  const clean = sanitizePinnedStudyCards(cards);
  try {
    if (!clean) {
      window.localStorage.removeItem(PINNED_STUDY_CARDS_LOCAL_KEY);
      return;
    }
    window.localStorage.setItem(
      PINNED_STUDY_CARDS_LOCAL_KEY,
      JSON.stringify({ cards: clean, updatedAt })
    );
  } catch {
    // Ignore storage access errors
  }
}
