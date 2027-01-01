import type { SupabaseClient } from "@supabase/supabase-js";
import { INITIAL_UNIT_STATES } from "@/data/curriculum-units";
import type { GradedReadingItem } from "@/data/graded-reading-types";
import type { WatchVideoItem } from "@/data/watch-videos";
import type { KoreaderClientCard } from "@/lib/koreader-study";
import type { StudyCalendarSyncDelta } from "@/lib/storage/offline-queue";
import {
  createBackupPayload,
  projectCleanDocSyncStudyItem,
  sanitizeEssayGradingResult,
  type BackupSummary,
  type DocSyncCursorBackup,
  type DocSyncCursorKind,
  type NookBackupFile,
} from "@/lib/backup";
import { DAILY_CLOUD_BACKUP_RETENTION_DAYS } from "@/lib/backup-email";
import { sanitizeCustomReadingItem } from "@/lib/custom-readings";
import {
  isCustomWatchRowPayload,
  sanitizeCustomWatchVideo,
  toCustomWatchRowPayload,
} from "@/lib/custom-videos";
import {
  decodeDefiLessonsFromDb,
  decodeDefiVocabPrepFromDb,
  encodeDefiLessonsForDb,
  encodeDefiVocabPrepForDb,
} from "@/lib/defi-lessons";
import { SEED_STUDY_ITEMS } from "@/data/curriculum-seed";
import { sanitizeWeeklyDocSyncSchedule } from "@/lib/doc-sync-schedule";
import {
  deduplicateExtractedDocItems,
  hasValidStudyItemTermFields,
  isGrammarPatternVocabCard,
  isValidDocSyncStudyItem,
} from "@/lib/vocab-filter";
import {
  DEFAULT_KOREADER_SYNC_SETTINGS,
  DEFAULT_STUDY_LANGUAGES,
  sanitizeKoreaderSyncSettings,
  sanitizeStudyLanguages,
} from "@/lib/language-settings";
import { mergeOrchardStates, sanitizeOrchardState } from "@/lib/orchard";
import { mergeDeskDrafts } from "@/lib/desk-drafts";
import {
  applySavedForLaterDelta,
  applySkippedStudyCardsDelta,
  decodeSavedForLaterFromDb,
  encodeSavedForLaterForDb,
  mergeStudyStreamLocks,
  readLocalPinnedStudyCards,
  writeLocalPinnedStudyCards,
  type SavedForLaterDelta,
  type SkippedStudyCardsDelta,
} from "@/lib/saved-for-later";
import {
  DAY_GRACE_CUTOFF_HOUR_BRT,
  EARLY_TOMORROW_START_HOUR,
  getBrasiliaHour,
  hydrateCard,
  nextIsoDate,
  NOOK_TIMEZONE,
  previousIsoDate,
  sanitizeWeakSpotMemory,
  todayIsoDate,
  tomorrowIsoDate,
} from "@/lib/fsrs";
import {
  BOTANICAL_SPECIES,
  clampPlantStage,
  GARDEN_SCALE_VERSION,
  getActiveGardenPlants,
  isBotanicalSpeciesId,
  mergeDailyPlantGrowthRecords,
  migrateGardenScaleToV2,
  sanitizeDailyPlantGrowth,
  sanitizeGardenWaitingQueue,
} from "@/lib/garden";
import {
  hasAnyReadingProgress,
  sanitizeReadingProgress,
  type ReadingProgressState,
} from "@/lib/reading-progress";
import {
  applyStudyCalendarDelta,
  mergeStudyCalendarLogs,
  sanitizeStudyCalendarLog,
} from "@/lib/study-calendar";
import {
  LOCAL_CACHE_RECENT_ASK_LOGS,
  mergeAskLogs,
  sanitizeAskLogs,
} from "@/lib/ask-logs";
import type {
  AskLogEntry,
  BotanicalSpeciesId,
  CompositionEntry,
  CurriculumUnit,
  DailyEffortState,
  GardenActiveState,
  GardenBloomEvent,
  Language,
  NookStoreState,
  ReviewState,
  StudyItem,
  StudyItemPayload,
  Track,
  UnitStatus,
  UserSettings,
  WeakSpotMemory,
} from "@/types/nook";

const UNSAFE_SYNC_KEYS = new Set(["__proto__", "constructor", "prototype"]);
const MAX_REVERTED_CALENDAR_IDS = 30;

const PERMANENT_SYNC_ERROR_CODES = new Set([
  "22P02",
  "23502",
  "23514",
  "22001",
  "22003",
  "22007",
  "22008",
  "23503",
]);

export function isPermanentSyncError(error: unknown): boolean {
  if (!error || typeof error !== "object") return false;
  const code = (error as { code?: unknown }).code;
  return typeof code === "string" && PERMANENT_SYNC_ERROR_CODES.has(code);
}

export function isMissingColumnError(error: unknown, column: string): boolean {
  if (!error || typeof error !== "object") return false;
  const err = error as { code?: unknown; message?: unknown; details?: unknown };
  const code = typeof err.code === "string" ? err.code : "";
  const msg = `${typeof err.message === "string" ? err.message : ""} ${typeof err.details === "string" ? err.details : ""}`.toLowerCase();
  const isMissingShape =
    code === "42703" ||
    code === "PGRST204" ||
    msg.includes("does not exist") ||
    msg.includes("could not find the");
  if (!isMissingShape) return false;
  const escaped = column.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, (ch) => "\\" + ch);
  return new RegExp(`(?:^|[^a-z0-9_])${escaped}(?:$|[^a-z0-9_])`).test(msg);
}

export function isMissingRelationError(error: unknown): boolean {
  if (!error || typeof error !== "object") return false;
  const err = error as { code?: unknown; message?: unknown; details?: unknown };
  const code = typeof err.code === "string" ? err.code : "";
  if (code === "42P01" || code === "PGRST205") return true;
  const msg = `${typeof err.message === "string" ? err.message : ""} ${typeof err.details === "string" ? err.details : ""}`.toLowerCase();
  return (
    /(?:^\s*|:\s*)relation\s+["']?[^"'\s]+["']?\s+does not exist/.test(msg) ||
    msg.includes("could not find the table")
  );
}

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function isUuid(value: string): boolean {
  return UUID_REGEX.test(value);
}

export function createUuid(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

// ==================== Row Mappers (pure & unit-tested) ====================

export interface DbCurriculumUnitRow {
  id: string;
  track: Track;
  language: Language;
  sort_order: number;
  code: string;
  title: string;
  hidden_in_v1: boolean;
}

export interface DbStudyItemRow {
  id: string;
  unit_id: string;
  language: Language;
  exercise_type: StudyItem["exerciseType"];
  is_quick_eligible: boolean;
  payload: StudyItemPayload;
  source_ref: string | null;
}

export type DbReviewCustomOverrides = {
  front?: string;
  meaning?: string;
  meaningEn?: string;
  meaningPt?: string;
  meaningSourceLocale?: "en" | "pt";
  __weakSpot?: WeakSpotMemory;
  __masteredAt?: string;
};

export interface DbReviewStateRow {
  user_id: string;
  item_id: string;
  fsrs_card: ReviewState["fsrsCard"];
  sprint_right_count: number;
  is_backlog_trickle: boolean;
  deferred_until: string | null;
  lapse_count: number;
  last_missed_at: string | null;
  custom_overrides: DbReviewCustomOverrides | null;
  updated_at?: string;
}

export function mapDbUnitRow(row: DbCurriculumUnitRow): CurriculumUnit {
  return {
    id: row.id,
    track: row.track,
    language: row.language,
    sortOrder: row.sort_order,
    code: row.code,
    title: row.title,
    hiddenInV1: row.hidden_in_v1,
  };
}

export function mapDbStudyItemRow(row: DbStudyItemRow): StudyItem {
  return {
    id: row.id,
    unitId: row.unit_id,
    language: row.language,
    exerciseType: row.exercise_type,
    isQuickEligible: row.exercise_type === "kanji" ? false : row.is_quick_eligible,
    payload: row.payload,
    sourceRef: row.source_ref ?? undefined,
  };
}

export function mapDbReviewRowToState(row: DbReviewStateRow): ReviewState {
  const rawOverrides = row.custom_overrides ?? undefined;
  const front = typeof rawOverrides?.front === "string" ? rawOverrides.front : undefined;
  const meaning = typeof rawOverrides?.meaning === "string" ? rawOverrides.meaning : undefined;
  const meaningEn =
    typeof rawOverrides?.meaningEn === "string" ? rawOverrides.meaningEn : undefined;
  const meaningPt =
    typeof rawOverrides?.meaningPt === "string" ? rawOverrides.meaningPt : undefined;
  const meaningSourceLocale =
    rawOverrides?.meaningSourceLocale === "en" || rawOverrides?.meaningSourceLocale === "pt"
      ? rawOverrides.meaningSourceLocale
      : undefined;
  const customOverrides =
    front !== undefined ||
    meaning !== undefined ||
    meaningEn !== undefined ||
    meaningPt !== undefined ||
    meaningSourceLocale !== undefined
      ? {
          ...(front !== undefined ? { front } : {}),
          ...(meaning !== undefined ? { meaning } : {}),
          ...(meaningEn !== undefined ? { meaningEn } : {}),
          ...(meaningPt !== undefined ? { meaningPt } : {}),
          ...(meaningSourceLocale !== undefined ? { meaningSourceLocale } : {}),
        }
      : undefined;
  const weakSpot = sanitizeWeakSpotMemory(rawOverrides?.__weakSpot);
  const masteredAt =
    typeof rawOverrides?.__masteredAt === "string" &&
    /^\d{4}-\d{2}-\d{2}$/.test(rawOverrides.__masteredAt)
      ? rawOverrides.__masteredAt
      : undefined;

  return {
    itemId: typeof row.item_id === "string" ? row.item_id.trim() : "",
    fsrsCard: hydrateCard(row.fsrs_card),
    sprintRightCount: row.sprint_right_count,
    isBacklogTrickle: row.is_backlog_trickle,
    deferredUntil: row.deferred_until,
    lapseCount: row.lapse_count,
    lastMissedAt: row.last_missed_at,
    ...(masteredAt ? { masteredAt } : {}),
    ...(weakSpot ? { weakSpot } : {}),
    customOverrides,
  };
}

export function mapStateToDbReviewRow(
  userId: string,
  state: ReviewState
): DbReviewStateRow {
  const encodedOverrides: DbReviewCustomOverrides = {};
  if (state.customOverrides?.front !== undefined) {
    encodedOverrides.front = state.customOverrides.front;
  }
  if (state.customOverrides?.meaning !== undefined) {
    encodedOverrides.meaning = state.customOverrides.meaning;
  }
  if (state.customOverrides?.meaningEn !== undefined) {
    encodedOverrides.meaningEn = state.customOverrides.meaningEn;
  }
  if (state.customOverrides?.meaningPt !== undefined) {
    encodedOverrides.meaningPt = state.customOverrides.meaningPt;
  }
  if (state.customOverrides?.meaningSourceLocale !== undefined) {
    encodedOverrides.meaningSourceLocale = state.customOverrides.meaningSourceLocale;
  }
  if (state.weakSpot) {
    encodedOverrides.__weakSpot = state.weakSpot;
  }
  if (state.masteredAt) {
    encodedOverrides.__masteredAt = state.masteredAt;
  }

  return {
    user_id: userId,
    item_id: state.itemId,
    fsrs_card: state.fsrsCard,
    sprint_right_count: state.sprintRightCount,
    is_backlog_trickle: state.isBacklogTrickle,
    deferred_until: state.deferredUntil,
    lapse_count: state.lapseCount,
    last_missed_at: state.lastMissedAt,
    custom_overrides: Object.keys(encodedOverrides).length > 0 ? encodedOverrides : null,
    updated_at: new Date().toISOString(),
  };
}

export function mergeCatalogUnits(
  bundled: CurriculumUnit[],
  remote: CurriculumUnit[]
): CurriculumUnit[] {
  const byId = new Map<string, CurriculumUnit>();
  const bundledTracks = new Set<string>();
  for (const u of bundled) {
    byId.set(u.id, u);
    bundledTracks.add(u.track);
  }
  for (const u of remote) {
    // Bundled textbook tracks (mnn, bkb, defi) are authoritative from the deployed app bundle:
    // never overwrite updated bundled titles with stale DB rows, and never resurrect retired
    // units (such as removed Défi 1 units) that may still exist in Supabase.
    if (byId.has(u.id) || bundledTracks.has(u.track)) continue;
    byId.set(u.id, u);
  }
  return Array.from(byId.values());
}

export function mergeCatalogItems(
  bundled: StudyItem[],
  remote: StudyItem[],
  validUnitIds?: Set<string>
): StudyItem[] {
  const byId = new Map<string, StudyItem>();
  for (const i of bundled) byId.set(i.id, i);
  for (const i of remote) {
    // Bundled textbook catalogs (MNN, BKB, Defi) are authoritative from Git;
    // only merge user-created custom or doc-synced items from remote study_items
    // so retired textbook rows in Supabase can never resurface.
    if (!i.id.startsWith("custom-") && !i.id.startsWith("doc-")) continue;
    if (validUnitIds && !validUnitIds.has(i.unitId)) continue;
    if (isGrammarPatternVocabCard(i)) continue;
    if (!byId.has(i.id)) {
      byId.set(i.id, i);
    }
  }
  return Array.from(byId.values());
}

// ==================== Cloud Pull & First-Login Bootstrap ====================

export const SUPABASE_PAGE_SIZE = 1000;

/**
 * Paginate past Supabase PostgREST's default 1,000-row limit cleanly.
 */
export async function fetchAllPagedRows<T>(
  fetchPage: (from: number, to: number) => PromiseLike<{ data: T[] | null; error: unknown }>,
  pageSize: number = SUPABASE_PAGE_SIZE
): Promise<T[]> {
  const all: T[] = [];
  let from = 0;
  while (true) {
    const to = from + pageSize - 1;
    const { data, error } = await fetchPage(from, to);
    if (error) throw error;
    const batch = data ?? [];
    all.push(...batch);
    if (batch.length < pageSize) break;
    from += pageSize;
  }
  return all;
}

export interface LocalReadingSnapshot {
  readingProgress: ReadingProgressState;
  customReadings: GradedReadingItem[];
  customVideos?: WatchVideoItem[];
  koreaderCards?: KoreaderClientCard[];
  docSyncCursors?: DocSyncCursorBackup[];
  askLogsComplete?: boolean;
}

export interface CloudLoadResult {
  catalogUnits: CurriculumUnit[];
  catalogItems: StudyItem[];
  statePatch: Partial<NookStoreState>;
  readingProgress?: ReadingProgressState;
  customReadings?: GradedReadingItem[];
  customVideos?: WatchVideoItem[];
  bootstrappedNewAccount: boolean;
  gardenScaleMigrated?: boolean;
  gardenScaleMigrationPending?: { removedBloomIds: string[] };
}

export interface DbDailyEffortRow {
  study_date: string;
  effort_points?: number | null;
  daily_stage_awarded?: boolean | null;
  updated_at?: string | null;
}

/**
 * Detect a `daily_effort` row for `calendarToday` that was written between 00:00–03:59 BRT
 * while `calendarYesterday` was still unfinished (e.g. from before the 4 AM grace buffer existed).
 * Under the conditional 00:00–04:00 BRT grace rule, such progress belonged to `calendarYesterday`.
 */
export function isMisfiledPreGraceEffortRow(
  todayRow: DbDailyEffortRow | undefined,
  yesterdayRow: DbDailyEffortRow | undefined,
  calendarToday: string
): boolean {
  if (!todayRow || !todayRow.updated_at) return false;
  const todayHasProgress =
    Number(todayRow.effort_points ?? 0) > 0 || Boolean(todayRow.daily_stage_awarded);
  if (!todayHasProgress) return false;

  const updatedAt = new Date(todayRow.updated_at);
  if (Number.isNaN(updatedAt.getTime())) return false;
  const updatedBrtDate = todayIsoDate(updatedAt);

  // 1) Row stamped with `calendarToday` while `updated_at` was still on an earlier local day:
  //    - If written at >= 22:00 on the immediately preceding day, this is a legitimate
  //      "Start tomorrow early" session, NOT a misfiled pre-grace UTC row.
  //    - Otherwise (e.g. old UTC rollover at 21:00–21:59 BRT or >1 day earlier), treat as misfiled.
  if (updatedBrtDate < calendarToday) {
    const isLegitimateEarlyTomorrow =
      nextIsoDate(updatedBrtDate) === calendarToday &&
      getBrasiliaHour(updatedAt) >= EARLY_TOMORROW_START_HOUR;
    if (isLegitimateEarlyTomorrow) {
      return false;
    }
    return true;
  }

  // 2) Row written between 00:00–03:59 BRT while yesterday was not genuinely completed on yesterday's BRT date.
  const yesterdayUpdatedAt = yesterdayRow?.updated_at ? new Date(yesterdayRow.updated_at) : null;
  const yesterdayUpdatedBrtDate =
    yesterdayUpdatedAt && !Number.isNaN(yesterdayUpdatedAt.getTime())
      ? todayIsoDate(yesterdayUpdatedAt)
      : null;
  const yesterdayCalendarDate = yesterdayRow?.study_date ?? null;
  const yesterdayCompletedEarlyTomorrow = Boolean(
    yesterdayUpdatedAt &&
      yesterdayUpdatedBrtDate &&
      yesterdayCalendarDate &&
      nextIsoDate(yesterdayUpdatedBrtDate) === yesterdayCalendarDate &&
      getBrasiliaHour(yesterdayUpdatedAt) >= EARLY_TOMORROW_START_HOUR
  );
  const yesterdayActuallyCompleted = Boolean(
    yesterdayRow?.daily_stage_awarded &&
      (!yesterdayUpdatedBrtDate ||
        !yesterdayCalendarDate ||
        yesterdayUpdatedBrtDate >= yesterdayCalendarDate ||
        yesterdayCompletedEarlyTomorrow)
  );
  if (yesterdayActuallyCompleted) return false;

  return (
    updatedBrtDate === calendarToday &&
    getBrasiliaHour(updatedAt) < DAY_GRACE_CUTOFF_HOUR_BRT
  );
}

/**
 * Resolve the active daily_effort state from recent Supabase rows (`[yesterday, today]`),
 * matching the conditional 00:00–04:00 BRT grace buffer:
 * - If today already has valid recorded progress (or it's >= 04:00 BRT), use today.
 * - Between 00:00–03:59 BRT:
 *   - If yesterday was already completed (`daily_stage_awarded`), start today fresh at 00:00.
 *   - If yesterday is still unfinished, keep yesterday open until 04:00 BRT.
 *   - If neither row exists yet, count late-night study toward yesterday.
 */
export function selectCloudDailyEffort(
  rows: DbDailyEffortRow[],
  now: Date = new Date()
): DailyEffortState {
  const calendarToday = todayIsoDate(now);
  const calendarYesterday = previousIsoDate(now);
  if (getBrasiliaHour(now) >= EARLY_TOMORROW_START_HOUR) {
    const calendarTomorrow = tomorrowIsoDate(now);
    const tomorrowRow = rows.find((r) => r.study_date === calendarTomorrow);
    if (tomorrowRow) {
      return {
        studyDate: tomorrowRow.study_date,
        effortPoints: Number(tomorrowRow.effort_points ?? 0),
        dailyStageAwarded: Boolean(tomorrowRow.daily_stage_awarded),
      };
    }
  }
  const rawTodayRow = rows.find((r) => r.study_date === calendarToday);
  const rawYesterdayRow = rows.find((r) => r.study_date === calendarYesterday);

  const misfiled = isMisfiledPreGraceEffortRow(rawTodayRow, rawYesterdayRow, calendarToday);
  const todayRow = misfiled ? undefined : rawTodayRow;
  const yesterdayRow: DbDailyEffortRow | undefined = misfiled
    ? {
        study_date: calendarYesterday,
        effort_points: Math.max(
          Number(rawYesterdayRow?.effort_points ?? 0),
          Number(rawTodayRow?.effort_points ?? 0)
        ),
        daily_stage_awarded: Boolean(
          rawYesterdayRow?.daily_stage_awarded || rawTodayRow?.daily_stage_awarded
        ),
      }
    : rawYesterdayRow;

  const todayHasProgress = Boolean(
    todayRow && (Number(todayRow.effort_points ?? 0) > 0 || Boolean(todayRow.daily_stage_awarded))
  );

  if (todayHasProgress && todayRow) {
    return {
      studyDate: todayRow.study_date,
      effortPoints: Number(todayRow.effort_points ?? 0),
      dailyStageAwarded: Boolean(todayRow.daily_stage_awarded),
    };
  }

  if (getBrasiliaHour(now) < DAY_GRACE_CUTOFF_HOUR_BRT) {
    if (yesterdayRow) {
      if (yesterdayRow.daily_stage_awarded) {
        return {
          studyDate: calendarToday,
          effortPoints: 0,
          dailyStageAwarded: false,
        };
      }
      return {
        studyDate: yesterdayRow.study_date,
        effortPoints: Number(yesterdayRow.effort_points ?? 0),
        dailyStageAwarded: false,
      };
    }
    if (todayRow) {
      return {
        studyDate: todayRow.study_date,
        effortPoints: 0,
        dailyStageAwarded: false,
      };
    }
    return {
      studyDate: calendarYesterday,
      effortPoints: 0,
      dailyStageAwarded: false,
    };
  }

  return {
    studyDate: calendarToday,
    effortPoints: Number(todayRow?.effort_points ?? 0),
    dailyStageAwarded: Boolean(todayRow?.daily_stage_awarded),
  };
}

export async function loadOrBootstrapCloudState(
  supabase: SupabaseClient,
  userId: string,
  localState: NookStoreState,
  localReading?: LocalReadingSnapshot
): Promise<CloudLoadResult> {
  const now = new Date();
  const today = todayIsoDate(now);
  const yesterday = previousIsoDate(now);

  const [
    unitsRes,
    allItemRows,
    unitStatesRes,
    allReviewRows,
    effortRes,
    activeRes,
    allBloomRows,
    allCompRows,
    settingsRes,
    docCursorsRes,
    readingProgressOutcome,
    customReadingsOutcome,
  ] = await Promise.all([
    supabase.from("curriculum_units").select("*"),
    fetchAllPagedRows<DbStudyItemRow>((from, to) =>
      supabase
        .from("study_items")
        .select("*")
        .order("id", { ascending: true })
        .range(from, to)
    ),
    supabase.from("user_unit_states").select("*").eq("user_id", userId),
    fetchAllPagedRows<DbReviewStateRow>((from, to) =>
      supabase
        .from("review_states")
        .select("*")
        .eq("user_id", userId)
        .order("item_id", { ascending: true })
        .range(from, to)
    ),
    supabase
      .from("daily_effort")
      .select("*")
      .eq("user_id", userId)
      .in("study_date", [yesterday, today, tomorrowIsoDate(now)]),
    supabase.from("garden_active").select("*").eq("user_id", userId).maybeSingle(),
    fetchAllPagedRows<Record<string, unknown>>((from, to) =>
      supabase
        .from("garden_blooms")
        .select("*")
        .eq("user_id", userId)
        .order("bloomed_at", { ascending: false })
        .order("id", { ascending: false })
        .range(from, to)
    ),
    fetchAllPagedRows<Record<string, unknown>>((from, to) =>
      supabase
        .from("compositions")
        .select("*")
        .eq("user_id", userId)
        .order("created_at", { ascending: false })
        .order("id", { ascending: false })
        .range(from, to)
    ),
    supabase.from("user_settings").select("*").eq("user_id", userId).maybeSingle(),
    supabase
      .from("doc_sync_cursors")
      .select("doc_id, synced_block_hashes, last_synced_at")
      .eq("user_id", userId),
    supabase
      .from("user_reading_progress")
      .select("*")
      .eq("user_id", userId)
      .maybeSingle()
      .then((res) => {
        if (res.error) {
          if (isMissingRelationError(res.error)) {
            return { available: false as const, row: null };
          }
          throw res.error;
        }
        return {
          available: true as const,
          row: (res.data ?? null) as Record<string, unknown> | null,
        };
      }),
    fetchAllPagedRows<Record<string, unknown>>((from, to) =>
      supabase
        .from("user_custom_readings")
        .select("id, payload, created_at")
        .eq("user_id", userId)
        .order("created_at", { ascending: false })
        .order("id", { ascending: false })
        .range(from, to)
    )
      .then((rows) => ({ available: true as const, rows }))
      .catch((err) => {
        if (isMissingRelationError(err)) {
          return { available: false as const, rows: [] as Array<Record<string, unknown>> };
        }
        throw err;
      }),
  ]);

  if (unitsRes.error) throw unitsRes.error;
  if (unitStatesRes.error) throw unitStatesRes.error;
  if (effortRes.error) throw effortRes.error;
  if (activeRes.error) throw activeRes.error;
  if (settingsRes.error) throw settingsRes.error;
  if (docCursorsRes.error) throw docCursorsRes.error;

  const catalogUnits = (unitsRes.data ?? []).map((r) =>
    mapDbUnitRow(r as DbCurriculumUnitRow)
  );
  const catalogItems = allItemRows.map((r) => mapDbStudyItemRow(r));

  const rawExtraItemsFromDocs: StudyItem[] = [];
  let latestDocSyncIso: string | null = null;
  const sortedDocCursorRows = [...(docCursorsRes.data ?? [])].sort((a, b) => {
    const idA = typeof a.doc_id === "string" ? a.doc_id : "";
    const idB = typeof b.doc_id === "string" ? b.doc_id : "";
    return idA.localeCompare(idB);
  });
  for (const row of sortedDocCursorRows) {
    const raw = row.synced_block_hashes as { items?: unknown[] } | null;
    if (raw && !Array.isArray(raw) && Array.isArray(raw.items)) {
      rawExtraItemsFromDocs.push(
        ...raw.items
          .filter(
            (i): i is StudyItem =>
              isValidDocSyncStudyItem(i) &&
              !isGrammarPatternVocabCard(i) &&
              !UNSAFE_SYNC_KEYS.has(i.id.trim()) &&
              !UNSAFE_SYNC_KEYS.has(i.unitId.trim())
          )
          .map(projectCleanDocSyncStudyItem)
      );
    }
    const syncedAt = row.last_synced_at as string | null;
    if (syncedAt && (!latestDocSyncIso || syncedAt > latestDocSyncIso)) {
      latestDocSyncIso = syncedAt;
    }
  }
  const extraItemsFromDocs = deduplicateExtractedDocItems(
    rawExtraItemsFromDocs,
    SEED_STUDY_ITEMS
  );

  const hasCloudAccountData = Boolean(
    settingsRes.data ||
      (unitStatesRes.data && unitStatesRes.data.length > 0) ||
      allReviewRows.length > 0 ||
      activeRes.data ||
      (effortRes.data && effortRes.data.length > 0) ||
      allBloomRows.length > 0 ||
      allCompRows.length > 0 ||
      readingProgressOutcome.row ||
      customReadingsOutcome.rows.length > 0
  );

  // First time signing in on a fresh Supabase user -> push current local progress up cleanly
  if (!hasCloudAccountData) {
    const bootstrapResult = await bootstrapNewCloudUser(
      supabase,
      userId,
      localState,
      localReading
    );
    const localReaderVocab = localState.extraItems.filter(
      (item) => typeof item?.id === "string" && item.id.trim().startsWith("read-vocab-")
    );
    const mergedExtraItems =
      extraItemsFromDocs.length > 0
        ? [
            ...localReaderVocab,
            ...extraItemsFromDocs.filter(
              (docItem) => !localReaderVocab.some((v) => v.id === docItem.id)
            ),
          ]
        : [];
    const hasBloomRemaps = Object.keys(bootstrapResult.remappedBloomIds).length > 0;
    const hasCompRemaps = Object.keys(bootstrapResult.remappedCompositionIds).length > 0;
    const statePatch: Partial<NookStoreState> = {
      ...(extraItemsFromDocs.length > 0 ? { extraItems: mergedExtraItems } : {}),
      ...(hasBloomRemaps
        ? {
            gardenBlooms: localState.gardenBlooms.map((b) =>
              Object.hasOwn(bootstrapResult.remappedBloomIds, b.id)
                ? { ...b, id: bootstrapResult.remappedBloomIds[b.id] }
                : b
            ),
          }
        : {}),
      ...(hasCompRemaps
        ? {
            compositions: localState.compositions.map((c) =>
              Object.hasOwn(bootstrapResult.remappedCompositionIds, c.id)
                ? { ...c, id: bootstrapResult.remappedCompositionIds[c.id] }
                : c
            ),
          }
        : {}),
    };
    return {
      catalogUnits,
      catalogItems,
      statePatch,
      bootstrappedNewAccount: true,
    };
  }

  // Hydrate cloud state for returning user (cross-device sync).
  // If user_settings is missing (e.g. interrupted prior bootstrap), keep local collections underneath cloud rows.
  const isPartialBootstrap = !settingsRes.data;
  const unitStates: Record<string, UnitStatus> = isPartialBootstrap
    ? { ...INITIAL_UNIT_STATES, ...localState.unitStates }
    : { ...INITIAL_UNIT_STATES };
  for (const row of unitStatesRes.data ?? []) {
    const unitId = typeof row.unit_id === "string" ? row.unit_id.trim() : "";
    if (!unitId || UNSAFE_SYNC_KEYS.has(unitId)) continue;
    unitStates[unitId] = row.status as UnitStatus;
  }

  const reviewStates: Record<string, ReviewState> = isPartialBootstrap
    ? { ...localState.reviewStates }
    : {};
  for (const row of allReviewRows) {
    const cleanItemId = typeof row.item_id === "string" ? row.item_id.trim() : "";
    if (!cleanItemId || UNSAFE_SYNC_KEYS.has(cleanItemId)) continue;
    reviewStates[cleanItemId] = mapDbReviewRowToState(row);
  }

  const effortRows = (effortRes.data ?? []) as DbDailyEffortRow[];
  // Resolve non-destructively in memory without zeroing cloud rows on read (protects against out-of-order offline sync).
  const dailyEffort: DailyEffortState =
    isPartialBootstrap && effortRows.length === 0
      ? localState.dailyEffort
      : selectCloudDailyEffort(effortRows, now);

  const rawActiveRow = activeRes.data as {
    species_id?: string | null;
    stage?: number | null;
    effort_in_stage?: number | null;
    planted_at?: string | null;
    secondary_species_id?: string | null;
    secondary_stage?: number | null;
    secondary_effort_in_stage?: number | null;
    secondary_planted_at?: string | null;
  } | null;

  const rawActiveSpecies = rawActiveRow?.species_id ?? undefined;
  const resolvedPrimarySpecies =
    rawActiveSpecies && isBotanicalSpeciesId(rawActiveSpecies)
      ? rawActiveSpecies
      : localState.gardenActive.speciesId;
  const rawSecondarySpecies = rawActiveRow?.secondary_species_id;
  const localSecondary = localState.gardenActive.secondarySpeciesId;
  const validLocalSecondary =
    localSecondary &&
    isBotanicalSpeciesId(localSecondary) &&
    BOTANICAL_SPECIES[localSecondary].language !==
      BOTANICAL_SPECIES[resolvedPrimarySpecies].language
      ? localSecondary
      : undefined;
  const resolvedSecondarySpecies =
    rawActiveRow && "secondary_species_id" in rawActiveRow
      ? rawSecondarySpecies &&
        isBotanicalSpeciesId(rawSecondarySpecies) &&
        BOTANICAL_SPECIES[rawSecondarySpecies].language !==
          BOTANICAL_SPECIES[resolvedPrimarySpecies].language
        ? rawSecondarySpecies
        : undefined
      : validLocalSecondary;

  const gardenActive: GardenActiveState = rawActiveRow
    ? {
        speciesId: resolvedPrimarySpecies,
        language: BOTANICAL_SPECIES[resolvedPrimarySpecies].language,
        stage: clampPlantStage(Number(rawActiveRow.stage ?? 0)),
        ...(typeof rawActiveRow.effort_in_stage === "number"
          ? { effortInStage: Math.max(0, rawActiveRow.effort_in_stage) }
          : !("effort_in_stage" in rawActiveRow) && localState.gardenActive.effortInStage
            ? { effortInStage: localState.gardenActive.effortInStage }
            : {}),
        ...(typeof rawActiveRow.planted_at === "string"
          ? { plantedAt: rawActiveRow.planted_at }
          : !("planted_at" in rawActiveRow) && localState.gardenActive.plantedAt
            ? { plantedAt: localState.gardenActive.plantedAt }
            : {}),
        ...(resolvedSecondarySpecies ? { secondarySpeciesId: resolvedSecondarySpecies } : {}),
        ...(typeof rawActiveRow.secondary_stage === "number"
          ? { secondaryStage: clampPlantStage(rawActiveRow.secondary_stage) }
          : !("secondary_stage" in rawActiveRow) &&
              localState.gardenActive.secondaryStage !== undefined
            ? { secondaryStage: localState.gardenActive.secondaryStage }
            : {}),
        ...(typeof rawActiveRow.secondary_effort_in_stage === "number"
          ? { secondaryEffortInStage: Math.max(0, rawActiveRow.secondary_effort_in_stage) }
          : !("secondary_effort_in_stage" in rawActiveRow) &&
              localState.gardenActive.secondaryEffortInStage
            ? { secondaryEffortInStage: localState.gardenActive.secondaryEffortInStage }
            : {}),
        ...(typeof rawActiveRow.secondary_planted_at === "string"
          ? { secondaryPlantedAt: rawActiveRow.secondary_planted_at }
          : !("secondary_planted_at" in rawActiveRow) &&
              localState.gardenActive.secondaryPlantedAt
            ? { secondaryPlantedAt: localState.gardenActive.secondaryPlantedAt }
            : {}),
      }
    : localState.gardenActive;

  const localBloomPlantedById = new Map<string, string>();
  for (const b of localState.gardenBlooms) {
    if (b.plantedAt) localBloomPlantedById.set(b.id, b.plantedAt);
  }

  const remoteBlooms: GardenBloomEvent[] = allBloomRows
    .filter((r) => isBotanicalSpeciesId(String(r.species_id)))
    .map((r) => {
      const id = r.id as string;
      const plantedAt =
        typeof r.planted_at === "string"
          ? r.planted_at
          : localBloomPlantedById.get(id);
      return {
        id,
        speciesId: r.species_id as BotanicalSpeciesId,
        language: r.language as Language,
        reason: r.reason as string,
        bloomedAt: r.bloomed_at as string,
        ...(plantedAt ? { plantedAt } : {}),
      };
    });
  const normalizeIsoInstant = (ts: string): string => {
    const ms = Date.parse(ts);
    return Number.isFinite(ms) ? String(ms) : ts;
  };
  let gardenBlooms: GardenBloomEvent[] = remoteBlooms;
  if (isPartialBootstrap && localState.gardenBlooms.length > 0) {
    const seenBloomIds = new Set(remoteBlooms.map((b) => b.id));
    const seenBloomSigs = new Set(
      remoteBlooms.map(
        (b) => `${b.speciesId}|${b.language}|${normalizeIsoInstant(b.bloomedAt)}|${b.reason}`
      )
    );
    const missingLocalBlooms = localState.gardenBlooms.filter((b) => {
      if (seenBloomIds.has(b.id)) return false;
      return !seenBloomSigs.has(
        `${b.speciesId}|${b.language}|${normalizeIsoInstant(b.bloomedAt)}|${b.reason}`
      );
    });
    gardenBlooms = [...remoteBlooms, ...missingLocalBlooms];
  }

  const remoteCompositions: CompositionEntry[] = allCompRows.map((r) => {
    const language = r.language as Language;
    return {
      id: r.id as string,
      language,
      prompt: r.prompt as string,
      essayText: r.essay_text as string,
      grading: sanitizeEssayGradingResult(r.grading, language),
      createdAt: r.created_at as string,
    };
  });
  let compositions: CompositionEntry[] = remoteCompositions;
  if (isPartialBootstrap && localState.compositions.length > 0) {
    const seenCompIds = new Set(remoteCompositions.map((c) => c.id));
    const seenCompSigs = new Set(
      remoteCompositions.map(
        (c) => `${c.language}|${normalizeIsoInstant(c.createdAt)}|${c.prompt}`
      )
    );
    const missingLocalComps = localState.compositions.filter((c) => {
      if (seenCompIds.has(c.id)) return false;
      return !seenCompSigs.has(
        `${c.language}|${normalizeIsoInstant(c.createdAt)}|${c.prompt}`
      );
    });
    compositions = [...remoteCompositions, ...missingLocalComps];
  }

  const decodedDefi =
    settingsRes.data?.defi_unlocked_lessons &&
    typeof settingsRes.data.defi_unlocked_lessons === "object"
      ? decodeDefiLessonsFromDb(settingsRes.data.defi_unlocked_lessons)
      : null;

  const decodedVocabPrep =
    settingsRes.data && "defi_vocab_prep_lessons" in settingsRes.data
      ? decodeDefiVocabPrepFromDb(settingsRes.data.defi_vocab_prep_lessons)
      : null;

  const decodedSaved =
    settingsRes.data && "saved_for_later" in settingsRes.data
      ? decodeSavedForLaterFromDb(settingsRes.data.saved_for_later)
      : null;

  const localPinned = readLocalPinnedStudyCards();
  const hasAuthoritativeCloudPinned = !isPartialBootstrap && decodedSaved !== null;
  if (hasAuthoritativeCloudPinned) {
    // Offline mutations have already been flushed before pulling cloud state, so
    // cloud pinnedStudyCards is authoritative across devices (prevents clock skew
    // from keeping an older local pin ahead of another device's progress).
    writeLocalPinnedStudyCards(decodedSaved.pinnedStudyCards);
  }
  const preferLocalPinned = !hasAuthoritativeCloudPinned && Boolean(localPinned);

  const settings: UserSettings = settingsRes.data
    ? {
        theme: (settingsRes.data.theme as "dark" | "light") ?? localState.settings.theme,
        uiLocale:
          settingsRes.data.ui_locale === "pt" || settingsRes.data.ui_locale === "en"
            ? settingsRes.data.ui_locale
            : (localState.settings.uiLocale ?? "en"),
        studyLanguages:
          "study_languages" in settingsRes.data
            ? sanitizeStudyLanguages(settingsRes.data.study_languages)
            : (localState.settings.studyLanguages ?? DEFAULT_STUDY_LANGUAGES),
        showAllLang: Boolean(settingsRes.data.show_all_lang),
        koreaderSync:
          "koreader_sync_settings" in settingsRes.data
            ? sanitizeKoreaderSyncSettings(settingsRes.data.koreader_sync_settings)
            : (localState.settings.koreaderSync ?? DEFAULT_KOREADER_SYNC_SETTINGS),
        orchard: (() => {
          if ("koreader_sync_settings" in settingsRes.data) {
            const rawKs = settingsRes.data.koreader_sync_settings;
            const remoteOrchard =
              rawKs && typeof rawKs === "object" && !Array.isArray(rawKs) && "_orchard" in rawKs
                ? sanitizeOrchardState((rawKs as { _orchard?: unknown })._orchard)
                : undefined;
            return remoteOrchard &&
              (Object.keys(remoteOrchard.active).length > 0 || remoteOrchard.harvests.length > 0)
              ? remoteOrchard
              : undefined;
          }
          return localState.settings.orchard;
        })(),
        gardenScaleVersion: (() => {
          if ("koreader_sync_settings" in settingsRes.data) {
            const rawKs = settingsRes.data.koreader_sync_settings;
            if (
              rawKs &&
              typeof rawKs === "object" &&
              !Array.isArray(rawKs) &&
              "_gardenScaleVersion" in rawKs
            ) {
              const v = (rawKs as { _gardenScaleVersion?: unknown })._gardenScaleVersion;
              if (typeof v === "number" && Number.isFinite(v) && v >= 1) {
                return Math.floor(v);
              }
            }
            return undefined;
          }
          return localState.settings.gardenScaleVersion;
        })(),
        gardenWaitingQueue: (() => {
          if ("koreader_sync_settings" in settingsRes.data) {
            const rawKs = settingsRes.data.koreader_sync_settings;
            if (
              rawKs &&
              typeof rawKs === "object" &&
              !Array.isArray(rawKs) &&
              "_gardenWaitingQueue" in rawKs
            ) {
              return sanitizeGardenWaitingQueue(
                (rawKs as { _gardenWaitingQueue?: unknown })._gardenWaitingQueue
              );
            }
            return undefined;
          }
          return localState.settings.gardenWaitingQueue;
        })(),
        devTimerStartedAt: (() => {
          if ("koreader_sync_settings" in settingsRes.data) {
            const rawKs = settingsRes.data.koreader_sync_settings;
            if (
              rawKs &&
              typeof rawKs === "object" &&
              !Array.isArray(rawKs) &&
              "_devTimerStartedAt" in rawKs
            ) {
              const v = (rawKs as { _devTimerStartedAt?: unknown })._devTimerStartedAt;
              if (typeof v === "string" && Number.isFinite(Date.parse(v))) {
                return v;
              }
            }
            return null;
          }
          return localState.settings.devTimerStartedAt ?? null;
        })(),
        dailyPlantGrowth: (() => {
          if ("koreader_sync_settings" in settingsRes.data) {
            const rawKs = settingsRes.data.koreader_sync_settings;
            const cloudGrowth =
              rawKs &&
              typeof rawKs === "object" &&
              !Array.isArray(rawKs) &&
              "_dailyPlantGrowth" in rawKs
                ? sanitizeDailyPlantGrowth(
                    (rawKs as { _dailyPlantGrowth?: unknown })._dailyPlantGrowth
                  )
                : undefined;
            const preferredSpecies: Partial<Record<Language, BotanicalSpeciesId>> = {
              [gardenActive.language]: gardenActive.speciesId,
            };
            if (gardenActive.secondarySpeciesId) {
              preferredSpecies[BOTANICAL_SPECIES[gardenActive.secondarySpeciesId].language] =
                gardenActive.secondarySpeciesId;
            }
            const localActiveByLang = new Map(
              getActiveGardenPlants(localState.gardenActive, ["JP", "FR"]).map((p) => [
                p.language,
                p,
              ])
            );
            const cloudActiveByLang = new Map(
              getActiveGardenPlants(gardenActive, ["JP", "FR"]).map((p) => [p.language, p])
            );
            let localGrowth = sanitizeDailyPlantGrowth(localState.settings.dailyPlantGrowth);
            if (localGrowth && rawActiveRow) {
              const keptGrowths: NonNullable<typeof localGrowth>["growths"] = {};
              const keptSeen: NonNullable<NonNullable<typeof localGrowth>["seen"]> = {};
              for (const lang of ["JP", "FR"] as const) {
                const lp = localActiveByLang.get(lang);
                const cp = cloudActiveByLang.get(lang);
                const samePlantedAt =
                  lp?.plantedAt === cp?.plantedAt ||
                  (lp?.plantedAt != null &&
                    cp?.plantedAt != null &&
                    Number.isFinite(Date.parse(lp.plantedAt)) &&
                    Date.parse(lp.plantedAt) === Date.parse(cp.plantedAt));
                const instanceReplaced =
                  !lp ||
                  !cp ||
                  lp.speciesId !== cp.speciesId ||
                  !samePlantedAt;
                const stageDecreased = Boolean(lp && cp && cp.stage < lp.stage);
                if (!instanceReplaced && !stageDecreased && localGrowth.growths[lang]) {
                  keptGrowths[lang] = localGrowth.growths[lang];
                }
                if (!instanceReplaced && localGrowth.seen?.[lang]) {
                  keptSeen[lang] = localGrowth.seen[lang];
                }
              }
              localGrowth = sanitizeDailyPlantGrowth({
                date: localGrowth.date,
                growths: keptGrowths,
                ...(Object.keys(keptSeen).length > 0 ? { seen: keptSeen } : {}),
              });
            }
            return mergeDailyPlantGrowthRecords(
              localGrowth,
              cloudGrowth,
              preferredSpecies
            );
          }
          return sanitizeDailyPlantGrowth(localState.settings.dailyPlantGrowth);
        })(),
        autoGuidedKanji: Boolean(settingsRes.data.auto_guided_kanji),
        autoPlayAudio:
          "auto_play_audio" in settingsRes.data
            ? Boolean(settingsRes.data.auto_play_audio)
            : Boolean(localState.settings.autoPlayAudio),
        tripModeStartedAt: (settingsRes.data.trip_mode_started_at as string | null) ?? null,
        essayCredits: Number(settingsRes.data.essay_credits ?? 1),
        essayNextCreditAt:
          (settingsRes.data.essay_next_credit_at as string) ??
          localState.settings.essayNextCreditAt,
        lastDocsSyncedAt: latestDocSyncIso,
        defiUnlockedLessons: decodedDefi
          ? decodedDefi.defiUnlockedLessons
          : decodedVocabPrep?.hasPackedDefiState
            ? decodedVocabPrep.defiUnlockedLessons
            : localState.settings.defiUnlockedLessons,
        defiSprintLessons: decodedDefi
          ? decodedDefi.defiSprintLessons
          : decodedVocabPrep?.hasPackedDefiState
            ? decodedVocabPrep.defiSprintLessons
            : localState.settings.defiSprintLessons,
        defiVocabPrepLessons: decodedVocabPrep
          ? decodedVocabPrep.defiVocabPrepLessons
          : localState.settings.defiVocabPrepLessons,
        savedForLater: decodedSaved
          ? decodedSaved.savedForLater
          : localState.settings.savedForLater,
        skippedStudyCards: decodedSaved
          ? decodedSaved.skippedStudyCards
          : localState.settings.skippedStudyCards,
        studyStreamLock: decodedSaved
          ? decodedSaved.studyStreamLock
          : localState.settings.studyStreamLock,
        pinnedStudyCards: preferLocalPinned
          ? localPinned!.cards
          : decodedSaved
            ? decodedSaved.pinnedStudyCards
            : localState.settings.pinnedStudyCards,
        deskDrafts: decodedSaved
          ? mergeDeskDrafts(localState.settings.deskDrafts, decodedSaved.deskDrafts)
          : localState.settings.deskDrafts,
        deletedItemIds: decodedSaved
          ? decodedSaved.deletedItemIds
          : localState.settings.deletedItemIds,
        pinnedDeskItems: decodedSaved
          ? decodedSaved.pinnedDeskItems
          : localState.settings.pinnedDeskItems,
        weeklyDocSync:
          "weekly_doc_sync" in settingsRes.data
            ? sanitizeWeeklyDocSyncSchedule(settingsRes.data.weekly_doc_sync)
            : localState.settings.weeklyDocSync,
        studyCalendar:
          "study_calendar" in settingsRes.data
            ? sanitizeStudyCalendarLog(settingsRes.data.study_calendar)
            : localState.settings.studyCalendar,
        askLogs: localState.settings.askLogs,
      }
    : localState.settings;

  let readingProgress: ReadingProgressState | undefined;
  let customReadings: GradedReadingItem[] | undefined;
  let customVideos: WatchVideoItem[] | undefined;
  const cloudReaderVocab: StudyItem[] = [];
  const cloudCustomReadings: GradedReadingItem[] = [];
  const cloudCustomVideos: WatchVideoItem[] = [];
  let mergedReaderVocab: StudyItem[] = [];

  if (readingProgressOutcome.available || customReadingsOutcome.available) {
    const cloudHasReadingRow = Boolean(readingProgressOutcome.row);
    for (const row of customReadingsOutcome.rows) {
      if (isReaderVocabRowPayload(row.payload)) {
        const cleanVocab = sanitizeReaderVocabItem(row.payload);
        if (cleanVocab) cloudReaderVocab.push(cleanVocab);
      } else if (isCustomWatchRowPayload(row.payload)) {
        const cleanVideo = sanitizeCustomWatchVideo(row.payload);
        if (cleanVideo) cloudCustomVideos.push(cleanVideo);
      } else {
        const clean = sanitizeCustomReadingItem(row.payload);
        if (clean) cloudCustomReadings.push(clean);
      }
    }

    const cloudReadingIds = new Set(cloudCustomReadings.map((r) => r.id));
    const cloudVideoIds = new Set(cloudCustomVideos.map((v) => v.id));
    const cloudVocabIds = new Set(cloudReaderVocab.map((i) => i.id));

    const unsyncedCustomReadings: GradedReadingItem[] = [];
    const unsyncedCustomVideos: WatchVideoItem[] = [];
    const unsyncedLocalReaderVocab: StudyItem[] = [];

    if ((!cloudHasReadingRow || isPartialBootstrap) && customReadingsOutcome.available) {
      const seenReadingIds = new Set<string>();
      for (const r of localReading?.customReadings ?? []) {
        if (!r.id || cloudReadingIds.has(r.id) || seenReadingIds.has(r.id)) continue;
        seenReadingIds.add(r.id);
        unsyncedCustomReadings.push(r);
      }
      const seenVideoIds = new Set<string>();
      for (const v of localReading?.customVideos ?? []) {
        if (!v.id || cloudVideoIds.has(v.id) || seenVideoIds.has(v.id)) continue;
        seenVideoIds.add(v.id);
        unsyncedCustomVideos.push(v);
      }
      const allowVocabMigration =
        isPartialBootstrap ||
        readingProgressOutcome.available ||
        (cloudReaderVocab.length === 0 &&
          cloudCustomReadings.length === 0 &&
          cloudCustomVideos.length === 0);
      if (allowVocabMigration) {
        const seenVocabIds = new Set<string>();
        for (const item of localState.extraItems) {
          const clean = sanitizeReaderVocabItem({ __kind: "reader_vocab", item });
          if (!clean || cloudVocabIds.has(clean.id) || seenVocabIds.has(clean.id)) continue;
          seenVocabIds.add(clean.id);
          unsyncedLocalReaderVocab.push(clean);
        }
      }
    }

    const hasLocalReadingToMigrate =
      readingProgressOutcome.available &&
      !cloudHasReadingRow &&
      (Boolean(localReading && hasAnyReadingProgress(localReading.readingProgress)) ||
        unsyncedCustomReadings.length > 0 ||
        unsyncedCustomVideos.length > 0 ||
        unsyncedLocalReaderVocab.length > 0);

    if (hasLocalReadingToMigrate) {
      const targetProgress = localReading?.readingProgress ?? sanitizeReadingProgress(null);
      if (!isPartialBootstrap) {
        // Resumable first sync after migration 0012: push all unsynced custom stories,
        // custom videos, and reader vocab BEFORE writing the user_reading_progress marker row last.
        // Propagate errors so an interrupted migration retries completely on the next sync.
        await Promise.all([
          unsyncedCustomReadings.length > 0
            ? upsertCustomReadingsBatch(supabase, userId, unsyncedCustomReadings)
            : Promise.resolve(),
          unsyncedCustomVideos.length > 0
            ? upsertCustomVideosBatch(supabase, userId, unsyncedCustomVideos)
            : Promise.resolve(),
          unsyncedLocalReaderVocab.length > 0
            ? upsertReaderVocabBatch(supabase, userId, unsyncedLocalReaderVocab)
            : Promise.resolve(),
        ]);
        await upsertReadingProgress(supabase, userId, targetProgress);
      }
      readingProgress = targetProgress;
      if (customReadingsOutcome.available) {
        customReadings = [...unsyncedCustomReadings, ...cloudCustomReadings];
        customVideos = [...unsyncedCustomVideos, ...cloudCustomVideos];
      }
      mergedReaderVocab = [...unsyncedLocalReaderVocab, ...cloudReaderVocab];
    } else {
      if (readingProgressOutcome.available) {
        const cloudProgress = readingProgressOutcome.row
          ? sanitizeReadingProgress({
              completedIds: readingProgressOutcome.row.completed_ids,
              chapterProgress: readingProgressOutcome.row.chapter_progress,
              completedChapters: readingProgressOutcome.row.completed_chapters,
            })
          : sanitizeReadingProgress(null);
        if (isPartialBootstrap && localReading?.readingProgress) {
          const localProg = localReading.readingProgress;
          const mergedChapters: Record<string, number> = { ...localProg.chapterProgress };
          for (const [id, ch] of Object.entries(cloudProgress.chapterProgress)) {
            mergedChapters[id] = Math.max(mergedChapters[id] ?? 0, ch);
          }
          const mergedCompletedChapters: Record<string, number[]> = {
            ...localProg.completedChapters,
          };
          for (const [id, arr] of Object.entries(cloudProgress.completedChapters)) {
            mergedCompletedChapters[id] = Array.from(
              new Set([...(mergedCompletedChapters[id] ?? []), ...arr])
            ).sort((a, b) => a - b);
          }
          readingProgress = sanitizeReadingProgress({
            completedIds: Array.from(
              new Set([...cloudProgress.completedIds, ...localProg.completedIds])
            ),
            chapterProgress: mergedChapters,
            completedChapters: mergedCompletedChapters,
          });
        } else {
          readingProgress = cloudProgress;
        }
      }
      if (customReadingsOutcome.available) {
        customReadings = isPartialBootstrap
          ? [...unsyncedCustomReadings, ...cloudCustomReadings]
          : cloudCustomReadings;
        customVideos = isPartialBootstrap
          ? [...unsyncedCustomVideos, ...cloudCustomVideos]
          : cloudCustomVideos;
      }
      if (
        (isPartialBootstrap || !readingProgressOutcome.available) &&
        unsyncedLocalReaderVocab.length > 0
      ) {
        if (!isPartialBootstrap) {
          await upsertReaderVocabBatch(supabase, userId, unsyncedLocalReaderVocab).catch(() => {});
        }
        mergedReaderVocab = [...unsyncedLocalReaderVocab, ...cloudReaderVocab];
      } else {
        mergedReaderVocab = cloudReaderVocab;
      }
      if (
        !isPartialBootstrap &&
        readingProgressOutcome.available &&
        !cloudHasReadingRow &&
        (cloudReaderVocab.length > 0 ||
          cloudCustomReadings.length > 0 ||
          cloudCustomVideos.length > 0)
      ) {
        const emptyProgress = sanitizeReadingProgress(null);
        await Promise.resolve(
          supabase.from("user_reading_progress").upsert(
            {
              user_id: userId,
              completed_ids: emptyProgress.completedIds,
              chapter_progress: emptyProgress.chapterProgress,
              completed_chapters: emptyProgress.completedChapters,
              updated_at: new Date().toISOString(),
            },
            { onConflict: "user_id", ignoreDuplicates: true }
          )
        ).catch(() => {});
      }
    }
  }

  if (!customReadingsOutcome.available) {
    const seenLocalVocabIds = new Set<string>();
    for (const item of localState.extraItems) {
      const trimmedId = typeof item?.id === "string" ? item.id.trim() : "";
      if (!trimmedId.startsWith("read-vocab-") || seenLocalVocabIds.has(trimmedId)) continue;
      seenLocalVocabIds.add(trimmedId);
      mergedReaderVocab.push(trimmedId === item.id ? item : { ...item, id: trimmedId });
    }
  }

  const mergedExtraItems = [...mergedReaderVocab, ...extraItemsFromDocs];

  let finalGardenBlooms = gardenBlooms;
  let finalCompositions = compositions;

  let finalDailyEffort = dailyEffort;
  let finalGardenActive = gardenActive;
  let finalSettings = settings;
  let gardenScaleMigrated = false;
  let gardenScaleRemovedBloomIds: string[] = [];
  if (!isPartialBootstrap) {
    const gardenScaleMig = migrateGardenScaleToV2({
      gardenActive,
      dailyEffort,
      gardenBlooms: finalGardenBlooms,
      gardenWaitingQueue: settings.gardenWaitingQueue,
      gardenScaleVersion: settings.gardenScaleVersion,
    });
    if (gardenScaleMig.migrated) {
      gardenScaleMigrated = true;
      gardenScaleRemovedBloomIds = gardenScaleMig.removedBloomIds;
      finalDailyEffort = gardenScaleMig.dailyEffort;
      finalGardenActive = gardenScaleMig.gardenActive;
      if (gardenScaleMig.gardenBlooms) {
        finalGardenBlooms = gardenScaleMig.gardenBlooms;
      }
      finalSettings = {
        ...settings,
        gardenScaleVersion: gardenScaleMig.gardenScaleVersion,
        gardenWaitingQueue: gardenScaleMig.gardenWaitingQueue,
      };
    }
  }

  // merged cloud+local snapshot now so every missing table and user_settings are persisted.
  let gardenScalePersistFailed = false;
  if (isPartialBootstrap) {
    const bootstrapResult = await bootstrapNewCloudUser(
      supabase,
      userId,
      {
        unitStates,
        reviewStates,
        dailyEffort: finalDailyEffort,
        gardenActive: finalGardenActive,
        gardenBlooms: finalGardenBlooms,
        compositions,
        extraItems: mergedExtraItems,
        settings: finalSettings,
      },
      readingProgress || customReadings || customVideos
        ? {
            readingProgress:
              readingProgress ?? localReading?.readingProgress ?? sanitizeReadingProgress(null),
            customReadings: customReadings ?? localReading?.customReadings ?? [],
            customVideos: customVideos ?? localReading?.customVideos ?? [],
          }
        : localReading
    );
    const bloomRemaps = bootstrapResult.remappedBloomIds;
    const compRemaps = bootstrapResult.remappedCompositionIds;
    if (Object.keys(bloomRemaps).length > 0) {
      finalGardenBlooms = finalGardenBlooms.map((b) =>
        Object.hasOwn(bloomRemaps, b.id) ? { ...b, id: bloomRemaps[b.id] } : b
      );
    }
    if (Object.keys(compRemaps).length > 0) {
      finalCompositions = compositions.map((c) =>
        Object.hasOwn(compRemaps, c.id) ? { ...c, id: compRemaps[c.id] } : c
      );
    }
  } else if (gardenScaleMigrated) {
    try {
      await Promise.all([
        upsertGardenActive(supabase, userId, finalGardenActive),
        upsertDailyEffort(supabase, userId, finalDailyEffort),
        ...gardenScaleRemovedBloomIds.map((bloomId) =>
          deleteGardenBloom(supabase, userId, bloomId)
        ),
      ]);
      await upsertUserSettings(supabase, userId, finalSettings, ["koreader_sync_settings"], {
        koreaderSettingsField: "gardenScaleVersion",
      });
    } catch {
      // Best-effort cloud persistence; surface pending status so the client retries on next write.
      gardenScalePersistFailed = true;
    }
  }

  return {
    catalogUnits,
    catalogItems,
    statePatch: {
      unitStates,
      reviewStates,
      dailyEffort: finalDailyEffort,
      gardenActive: finalGardenActive,
      gardenBlooms: finalGardenBlooms,
      compositions: finalCompositions,
      settings: finalSettings,
      extraItems: mergedExtraItems,
    },
    ...(readingProgress ? { readingProgress } : {}),
    ...(customReadings ? { customReadings } : {}),
    ...(customVideos ? { customVideos } : {}),
    bootstrappedNewAccount: false,
    ...(gardenScaleMigrated ? { gardenScaleMigrated: true } : {}),
    ...(gardenScalePersistFailed
      ? { gardenScaleMigrationPending: { removedBloomIds: gardenScaleRemovedBloomIds } }
      : {}),
  };
}

async function detectGlobalIdCollisions(
  supabase: SupabaseClient,
  table: "garden_blooms" | "compositions",
  userId: string,
  candidateIds: string[],
  insertedRows: Array<{ id?: unknown }> | null
): Promise<Set<string>> {
  if (!Array.isArray(insertedRows)) return new Set();
  const insertedIds = new Set<string>();
  for (const row of insertedRows) {
    if (typeof row?.id === "string") insertedIds.add(row.id.toLowerCase());
  }
  const missingIds = candidateIds.filter((id) => !insertedIds.has(id.toLowerCase()));
  if (missingIds.length === 0) return new Set();

  const ownedIds = new Set<string>();
  const CHUNK_SIZE = 200;
  for (let i = 0; i < missingIds.length; i += CHUNK_SIZE) {
    const chunk = missingIds.slice(i, i + CHUNK_SIZE);
    const { data, error } = await supabase
      .from(table)
      .select("id")
      .eq("user_id", userId)
      .in("id", chunk);
    if (error) throw error;
    for (const row of (data ?? []) as Array<{ id?: unknown }>) {
      if (typeof row?.id === "string") ownedIds.add(row.id.toLowerCase());
    }
  }

  const colliding = new Set<string>();
  for (const id of missingIds) {
    if (!ownedIds.has(id.toLowerCase())) colliding.add(id.toLowerCase());
  }
  return colliding;
}

async function runUpsertReturningIds(
  supabase: SupabaseClient,
  table: "garden_blooms" | "compositions",
  rows: Array<Record<string, unknown>>
): Promise<{ insertedRows: Array<{ id?: unknown }> | null; error: unknown }> {
  const query = supabase
    .from(table)
    .upsert(rows, { onConflict: "id", ignoreDuplicates: true });
  if (query && typeof (query as unknown as { select?: unknown }).select === "function") {
    const res = await (
      query as unknown as {
        select: (cols: string) => PromiseLike<{
          data: Array<{ id?: unknown }> | null;
          error: unknown;
        }>;
      }
    ).select("id");
    return { insertedRows: res.data ?? null, error: res.error ?? null };
  }
  const res = await query;
  return { insertedRows: null, error: res.error ?? null };
}

async function upsertGardenBloomsBatch(
  supabase: SupabaseClient,
  userId: string,
  blooms: GardenBloomEvent[]
): Promise<{ keptIds: string[]; remappedIds: Record<string, string> }> {
  if (blooms.length === 0) return { keptIds: [], remappedIds: {} };
  const baseRows = blooms.map((b) => ({
    id: isUuid(b.id) ? b.id.toLowerCase() : createUuid(),
    user_id: userId,
    species_id: b.speciesId,
    language: b.language,
    reason: b.reason,
    bloomed_at: b.bloomedAt,
  }));
  const hasAnyPlantedAt = blooms.some((b) => Boolean(b.plantedAt));
  const fullRows = hasAnyPlantedAt
    ? baseRows.map((row, idx) => ({
        ...row,
        planted_at: blooms[idx].plantedAt ?? null,
      }))
    : baseRows;

  let usedRows: Array<{ id: string; [key: string]: unknown }> = fullRows;
  const initial = await runUpsertReturningIds(supabase, "garden_blooms", fullRows);
  let insertedRows = initial.insertedRows;
  if (initial.error) {
    if (hasAnyPlantedAt && isMissingColumnError(initial.error, "planted_at")) {
      usedRows = baseRows;
      const fallback = await runUpsertReturningIds(supabase, "garden_blooms", baseRows);
      if (fallback.error) throw fallback.error;
      insertedRows = fallback.insertedRows;
    } else {
      throw initial.error;
    }
  }

  const colliding = await detectGlobalIdCollisions(
    supabase,
    "garden_blooms",
    userId,
    usedRows.map((r) => r.id),
    insertedRows
  );
  const remappedIds: Record<string, string> = {};
  const keptIds: string[] = [];
  const remappedRows: Array<Record<string, unknown>> = [];
  for (let i = 0; i < usedRows.length; i += 1) {
    const row = usedRows[i];
    if (colliding.has(row.id.toLowerCase())) {
      const freshId = createUuid();
      remappedIds[blooms[i].id] = freshId;
      keptIds.push(freshId);
      remappedRows.push({ ...row, id: freshId });
    } else {
      if (blooms[i].id !== row.id) {
        remappedIds[blooms[i].id] = row.id;
      }
      keptIds.push(row.id);
    }
  }
  if (remappedRows.length > 0) {
    const { error: remapErr } = await supabase
      .from("garden_blooms")
      .upsert(remappedRows, { onConflict: "id", ignoreDuplicates: true });
    if (remapErr) throw remapErr;
  }
  return { keptIds, remappedIds };
}

async function upsertCompositionsBatch(
  supabase: SupabaseClient,
  userId: string,
  compositions: CompositionEntry[]
): Promise<{ keptIds: string[]; remappedIds: Record<string, string> }> {
  if (compositions.length === 0) return { keptIds: [], remappedIds: {} };
  const compRows = compositions.map((c) => ({
    id: isUuid(c.id) ? c.id.toLowerCase() : createUuid(),
    user_id: userId,
    language: c.language,
    prompt: c.prompt,
    essay_text: c.essayText,
    grading: c.grading,
    created_at: c.createdAt,
  }));
  const { insertedRows, error } = await runUpsertReturningIds(
    supabase,
    "compositions",
    compRows
  );
  if (error) throw error;

  const colliding = await detectGlobalIdCollisions(
    supabase,
    "compositions",
    userId,
    compRows.map((r) => r.id),
    insertedRows
  );
  const remappedIds: Record<string, string> = {};
  const keptIds: string[] = [];
  const remappedRows: Array<Record<string, unknown>> = [];
  for (let i = 0; i < compRows.length; i += 1) {
    const row = compRows[i];
    if (colliding.has(row.id.toLowerCase())) {
      const freshId = createUuid();
      remappedIds[compositions[i].id] = freshId;
      keptIds.push(freshId);
      remappedRows.push({ ...row, id: freshId });
    } else {
      if (compositions[i].id !== row.id) {
        remappedIds[compositions[i].id] = row.id;
      }
      keptIds.push(row.id);
    }
  }
  if (remappedRows.length > 0) {
    const { error: remapErr } = await supabase
      .from("compositions")
      .upsert(remappedRows, { onConflict: "id", ignoreDuplicates: true });
    if (remapErr) throw remapErr;
  }
  return { keptIds, remappedIds };
}

async function upsertUnitStatesBatch(
  supabase: SupabaseClient,
  userId: string,
  unitStates: Record<string, UnitStatus>,
  nowIso: string
): Promise<string[]> {
  const dedupedUnits = new Map<string, UnitStatus>();
  for (const [rawUnitId, status] of Object.entries(unitStates)) {
    const unitId = rawUnitId.trim();
    if (
      unitId.length > 0 &&
      unitId !== "koreader" &&
      unitId !== "reader-vocab" &&
      !UNSAFE_SYNC_KEYS.has(unitId)
    ) {
      dedupedUnits.set(unitId, status);
    }
  }
  const unitRows = Array.from(dedupedUnits.entries()).map(([unitId, status]) => ({
    user_id: userId,
    unit_id: unitId,
    status,
    updated_at: nowIso,
  }));

  const keptUnitIds = unitRows.map((u) => u.unit_id);
  if (unitRows.length === 0) return keptUnitIds;
  const { error } = await supabase
    .from("user_unit_states")
    .upsert(unitRows, { onConflict: "user_id,unit_id" });
  if (!error) return keptUnitIds;

  // On pre-0030 databases where user_unit_states_unit_id_fkey still rejects newly added
  // local units (e.g. kana-h1..kana-k5) with Postgres FK 23503, sync valid rows one-by-one
  // so bootstrap and backup restore do not abort.
  if (error.code === "23503") {
    for (const row of unitRows) {
      const { error: rowErr } = await supabase
        .from("user_unit_states")
        .upsert(row, { onConflict: "user_id,unit_id" });
      if (rowErr && rowErr.code !== "23503") {
        throw rowErr;
      }
    }
    return keptUnitIds;
  }
  throw error;
}

async function bootstrapNewCloudUser(
  supabase: SupabaseClient,
  userId: string,
  localState: NookStoreState,
  localReading?: LocalReadingSnapshot
): Promise<{
  remappedBloomIds: Record<string, string>;
  remappedCompositionIds: Record<string, string>;
}> {
  const nowIso = new Date().toISOString();

  const allReviews = Object.values(localState.reviewStates).filter(
    (r) =>
      typeof r?.itemId === "string" &&
      r.itemId.trim().length > 0 &&
      !UNSAFE_SYNC_KEYS.has(r.itemId.trim())
  );
  const localReaderVocab = localState.extraItems.filter(
    (item) => typeof item?.id === "string" && item.id.trim().startsWith("read-vocab-")
  );

  const [, , , , bloomResult, compResult] = await Promise.all([
    upsertGardenActive(supabase, userId, localState.gardenActive),
    upsertDailyEffort(supabase, userId, localState.dailyEffort),
    upsertUnitStatesBatch(supabase, userId, localState.unitStates, nowIso),
    upsertReviewStates(supabase, userId, allReviews),
    upsertGardenBloomsBatch(supabase, userId, localState.gardenBlooms),
    upsertCompositionsBatch(supabase, userId, localState.compositions),
    localReading && localReading.customReadings.length > 0
      ? upsertCustomReadingsBatch(supabase, userId, localReading.customReadings)
      : Promise.resolve(),
    localReading && (localReading.customVideos?.length ?? 0) > 0
      ? upsertCustomVideosBatch(supabase, userId, localReading.customVideos ?? [])
      : Promise.resolve(),
    localReaderVocab.length > 0
      ? upsertReaderVocabBatch(supabase, userId, localReaderVocab)
      : Promise.resolve(),
  ]);

  await upsertReadingProgress(
    supabase,
    userId,
    localReading?.readingProgress ?? sanitizeReadingProgress(null)
  );
  await upsertUserSettings(supabase, userId, localState.settings);
  return {
    remappedBloomIds: bloomResult.remappedIds,
    remappedCompositionIds: compResult.remappedIds,
  };
}

const REVIEW_BATCH_SIZE = 200;

async function pruneStaleUserRows(
  supabase: SupabaseClient,
  table:
    | "review_states"
    | "garden_blooms"
    | "compositions"
    | "user_unit_states"
    | "user_custom_readings"
    | "user_ask_logs"
    | "daily_effort"
    | "doc_sync_cursors",
  keyColumn: "item_id" | "id" | "unit_id" | "study_date" | "doc_id",
  userId: string,
  keepKeys: Set<string>,
  options?: { ignoreMissingRelation?: boolean; predicate?: (key: string) => boolean }
): Promise<void> {
  let rows: Array<Record<string, unknown>>;
  try {
    rows = await fetchAllPagedRows<Record<string, unknown>>(async (from, to) => {
      const { data, error } = await supabase
        .from(table)
        .select(keyColumn)
        .eq("user_id", userId)
        .order(keyColumn, { ascending: true })
        .range(from, to);
      return { data: (data ?? null) as unknown as Array<Record<string, unknown>> | null, error };
    });
  } catch (err) {
    if (options?.ignoreMissingRelation && isMissingRelationError(err)) return;
    throw err;
  }

  const predicate = options?.predicate;
  const existingKeys = rows
    .map((row) => row[keyColumn])
    .filter(
      (v): v is string => typeof v === "string" && (!predicate || predicate(v)) && !keepKeys.has(v)
    );

  for (let i = 0; i < existingKeys.length; i += REVIEW_BATCH_SIZE) {
    const chunk = existingKeys.slice(i, i + REVIEW_BATCH_SIZE);
    const { error: delError } = await supabase
      .from(table)
      .delete()
      .eq("user_id", userId)
      .in(keyColumn, chunk);
    if (delError) {
      if (options?.ignoreMissingRelation && isMissingRelationError(delError)) return;
      throw delError;
    }
  }
}

export async function syncRestoredBackupToCloud(
  supabase: SupabaseClient,
  userId: string,
  restoredState: NookStoreState,
  restoredReading?: LocalReadingSnapshot
): Promise<{
  remappedBloomIds: Record<string, string>;
  remappedCompositionIds: Record<string, string>;
}> {
  const nowIso = new Date().toISOString();

  const gardenScaleMig = migrateGardenScaleToV2({
    gardenActive: restoredState.gardenActive,
    dailyEffort: restoredState.dailyEffort,
    gardenBlooms: restoredState.gardenBlooms,
    gardenWaitingQueue: restoredState.settings.gardenWaitingQueue,
    gardenScaleVersion: restoredState.settings.gardenScaleVersion,
  });
  const effectiveSettings = gardenScaleMig.migrated
    ? {
        ...restoredState.settings,
        gardenScaleVersion: gardenScaleMig.gardenScaleVersion,
        gardenWaitingQueue: gardenScaleMig.gardenWaitingQueue,
      }
    : restoredState.settings;
  const effectiveGardenActive = gardenScaleMig.migrated
    ? gardenScaleMig.gardenActive
    : restoredState.gardenActive;
  const effectiveDailyEffort = gardenScaleMig.migrated
    ? gardenScaleMig.dailyEffort
    : restoredState.dailyEffort;
  const effectiveGardenBlooms =
    gardenScaleMig.migrated && gardenScaleMig.gardenBlooms
      ? gardenScaleMig.gardenBlooms
      : restoredState.gardenBlooms;

  const allReviews = Object.values(restoredState.reviewStates).filter(
    (r) =>
      typeof r?.itemId === "string" &&
      r.itemId.trim().length > 0 &&
      !UNSAFE_SYNC_KEYS.has(r.itemId.trim())
  );
  const restoredReaderVocab = restoredState.extraItems.filter(
    (item) => typeof item?.id === "string" && item.id.trim().startsWith("read-vocab-")
  );

  const [
    ,
    ,
    ,
    keptUnitIds,
    ,
    keptCustomReadingIds,
    keptCustomVideoIds,
    keptReaderVocabIds,
    keptAskLogIds,
  ] = await Promise.all([
    upsertUserSettings(supabase, userId, effectiveSettings),
    upsertGardenActive(supabase, userId, effectiveGardenActive),
    upsertDailyEffort(supabase, userId, effectiveDailyEffort),
    upsertUnitStatesBatch(supabase, userId, restoredState.unitStates, nowIso),
    restoredReading
      ? upsertReadingProgress(supabase, userId, restoredReading.readingProgress)
      : Promise.resolve(),
    restoredReading
      ? upsertCustomReadingsBatch(supabase, userId, restoredReading.customReadings)
      : Promise.resolve([] as string[]),
    restoredReading
      ? upsertCustomVideosBatch(supabase, userId, restoredReading.customVideos ?? [])
      : Promise.resolve([] as string[]),
    restoredReaderVocab.length > 0
      ? upsertReaderVocabBatch(supabase, userId, restoredReaderVocab)
      : Promise.resolve([] as string[]),
    (restoredState.settings.askLogs?.length ?? 0) > 0
      ? upsertAskLogsBatch(supabase, userId, restoredState.settings.askLogs ?? [])
      : Promise.resolve([] as string[]),
  ]);

  // Batch review upserts so large backups stay well within PostgREST request limits
  const keptReviewIds = await upsertReviewStates(supabase, userId, allReviews);

  // Upsert blooms and compositions by UUID, re-minting any IDs that collide with another account
  const [bloomResult, compResult] = await Promise.all([
    upsertGardenBloomsBatch(supabase, userId, effectiveGardenBlooms),
    upsertCompositionsBatch(supabase, userId, restoredState.compositions),
  ]);

  // Prune any post-backup cloud rows not present in the restored snapshot so
  // deleted/newer rows cannot reappear on the next cloud pull.
  const restoredStudyDate = restoredState.dailyEffort.studyDate;
  await Promise.all([
    pruneStaleUserRows(
      supabase,
      "review_states",
      "item_id",
      userId,
      new Set(keptReviewIds)
    ),
    pruneStaleUserRows(
      supabase,
      "garden_blooms",
      "id",
      userId,
      new Set(bloomResult.keptIds)
    ),
    pruneStaleUserRows(
      supabase,
      "compositions",
      "id",
      userId,
      new Set(compResult.keptIds)
    ),
    pruneStaleUserRows(
      supabase,
      "user_unit_states",
      "unit_id",
      userId,
      new Set(keptUnitIds)
    ),
    restoredReading?.askLogsComplete === true
      ? pruneStaleUserRows(
          supabase,
          "user_ask_logs",
          "id",
          userId,
          new Set(keptAskLogIds),
          { ignoreMissingRelation: true }
        )
      : Promise.resolve(),
    /^\d{4}-\d{2}-\d{2}$/.test(restoredStudyDate)
      ? pruneStaleUserRows(supabase, "daily_effort", "study_date", userId, new Set(), {
          predicate: (dateKey) => dateKey > restoredStudyDate,
        })
      : Promise.resolve(),
    restoredReading
      ? pruneStaleUserRows(
          supabase,
          "user_custom_readings",
          "id",
          userId,
          new Set([...keptCustomReadingIds, ...keptCustomVideoIds, ...keptReaderVocabIds]),
          { ignoreMissingRelation: true }
        )
      : pruneStaleUserRows(
          supabase,
          "user_custom_readings",
          "id",
          userId,
          new Set(keptReaderVocabIds),
          {
            ignoreMissingRelation: true,
            predicate: (id) => id.trim().startsWith("read-vocab-"),
          }
        ),
  ]);

  if (restoredReading?.koreaderCards !== undefined) {
    const nowIso = new Date().toISOString();
    const koreaderByExternalId = new Map<
      string,
      {
        user_id: string;
        external_id: string;
        word: string;
        language: string;
        language_locked: boolean;
        definition: string | null;
        definitions: unknown;
        phonetic: string | null;
        context: unknown;
        book: string | null;
        looked_up_at: string;
        source: string;
        deleted_at: null;
        updated_at: string;
      }
    >();
    for (const c of restoredReading.koreaderCards) {
      const trimmedExtId = typeof c?.external_id === "string" ? c.external_id.trim() : "";
      if (!trimmedExtId || UNSAFE_SYNC_KEYS.has(trimmedExtId)) continue;
      koreaderByExternalId.set(trimmedExtId, {
        user_id: userId,
        external_id: trimmedExtId,
        word: c.word,
        language: c.language,
        language_locked: Boolean(c.language_locked),
        definition: c.definition,
        definitions: c.definitions,
        phonetic: c.phonetic,
        context: c.context,
        book: c.book,
        looked_up_at: c.looked_up_at,
        source: c.source || "koreader",
        deleted_at: null,
        updated_at: nowIso,
      });
    }
    const keepExternalIds = new Set(koreaderByExternalId.keys());
    const rows = Array.from(koreaderByExternalId.values());
    let koreaderTableMissing = false;
    for (let i = 0; i < rows.length; i += REVIEW_BATCH_SIZE) {
      const chunk = rows.slice(i, i + REVIEW_BATCH_SIZE);
      const { error } = await supabase
        .from("koreader_cards")
        .upsert(chunk, { onConflict: "user_id,external_id" });
      if (error) {
        if (isMissingRelationError(error)) {
          koreaderTableMissing = true;
          break;
        }
        throw error;
      }
    }
    if (!koreaderTableMissing) {
      let activeRows: Array<Record<string, unknown>> | null = null;
      try {
        activeRows = await fetchAllPagedRows<Record<string, unknown>>(async (from, to) => {
          const { data, error } = await supabase
            .from("koreader_cards")
            .select("external_id")
            .eq("user_id", userId)
            .is("deleted_at", null)
            .order("external_id", { ascending: true })
            .range(from, to);
          return {
            data: (data ?? null) as unknown as Array<Record<string, unknown>> | null,
            error,
          };
        });
      } catch (err) {
        if (!isMissingRelationError(err)) throw err;
      }
      if (activeRows) {
        const staleIds = activeRows
          .map((r) => r.external_id)
          .filter((id): id is string => typeof id === "string" && !keepExternalIds.has(id));
        for (let i = 0; i < staleIds.length; i += REVIEW_BATCH_SIZE) {
          const chunk = staleIds.slice(i, i + REVIEW_BATCH_SIZE);
          const { error } = await supabase
            .from("koreader_cards")
            .update({ deleted_at: nowIso, updated_at: nowIso })
            .eq("user_id", userId)
            .in("external_id", chunk)
            .is("deleted_at", null);
          if (error && !isMissingRelationError(error)) throw error;
        }
      }
    }
  }

  if (restoredReading?.docSyncCursors !== undefined) {
    const cursorByDocId = new Map<
      string,
      {
        user_id: string;
        doc_id: string;
        doc_kind: DocSyncCursorKind;
        synced_block_hashes: unknown;
        last_synced_at: string | null;
      }
    >();
    for (const c of restoredReading.docSyncCursors) {
      const trimmedDocId = typeof c?.doc_id === "string" ? c.doc_id.trim() : "";
      if (!trimmedDocId || UNSAFE_SYNC_KEYS.has(trimmedDocId)) continue;
      cursorByDocId.set(trimmedDocId, {
        user_id: userId,
        doc_id: trimmedDocId,
        doc_kind: c.doc_kind,
        synced_block_hashes: c.synced_block_hashes,
        last_synced_at: c.last_synced_at,
      });
    }
    const keepDocIds = new Set(cursorByDocId.keys());
    const cursorRows = Array.from(cursorByDocId.values());
    if (cursorRows.length > 0) {
      const { error } = await supabase
        .from("doc_sync_cursors")
        .upsert(cursorRows, { onConflict: "user_id,doc_id" });
      if (error && !isMissingRelationError(error)) {
        throw error;
      }
    }
    await pruneStaleUserRows(supabase, "doc_sync_cursors", "doc_id", userId, keepDocIds, {
      ignoreMissingRelation: true,
    });
  }

  return {
    remappedBloomIds: bloomResult.remappedIds,
    remappedCompositionIds: compResult.remappedIds,
  };
}

// ==================== Targeted Incremental Upserts ====================

export async function upsertUserSettings(
  supabase: SupabaseClient,
  userId: string,
  settings: UserSettings,
  onlyColumns?: readonly string[],
  options?: {
    savedForLaterField?:
      | "savedForLater"
      | "pinnedStudyCards"
      | "deskDrafts"
      | "deletedItemIds"
      | "skippedStudyCards"
      | "studyStreamLock"
      | "pinnedDeskItems"
      | Array<
          | "savedForLater"
          | "pinnedStudyCards"
          | "deskDrafts"
          | "deletedItemIds"
          | "skippedStudyCards"
          | "studyStreamLock"
          | "pinnedDeskItems"
        >;
    savedForLaterDelta?: SavedForLaterDelta;
    skippedStudyCardsDelta?: SkippedStudyCardsDelta;
    deletedItemDelta?: { add?: string; remove?: string };
    replaceStudyCalendarDate?: string;
    clearAutoPausedDates?: string[];
    studyCalendarDelta?: StudyCalendarSyncDelta;
    studyCalendarMutationId?: string;
    koreaderSettingsField?: "koreaderSync" | "orchard" | "gardenScaleVersion" | "gardenWaitingQueue" | "devTimerStartedAt" | "dailyPlantGrowth";
    replaceOrchard?: boolean;
    replaceStudyStreamLock?: boolean;
    replaceDailyPlantGrowth?: boolean;
  }
) {
  const row: Record<string, unknown> = {
    user_id: userId,
    theme: settings.theme,
    study_languages: sanitizeStudyLanguages(settings.studyLanguages),
    show_all_lang: settings.showAllLang,
    koreader_sync_settings: (() => {
      const base = sanitizeKoreaderSyncSettings(settings.koreaderSync);
      const orchard = settings.orchard ? sanitizeOrchardState(settings.orchard) : null;
      const waitingQueue = sanitizeGardenWaitingQueue(settings.gardenWaitingQueue);
      const dailyPlantGrowth = sanitizeDailyPlantGrowth(settings.dailyPlantGrowth);
      const scaleVer =
        typeof settings.gardenScaleVersion === "number" &&
        Number.isFinite(settings.gardenScaleVersion) &&
        settings.gardenScaleVersion >= 1
          ? Math.floor(settings.gardenScaleVersion)
          : undefined;
      return {
        ...base,
        ...(orchard &&
        (Object.keys(orchard.active).length > 0 || orchard.harvests.length > 0)
          ? { _orchard: orchard }
          : {}),
        ...(scaleVer !== undefined ? { _gardenScaleVersion: scaleVer } : {}),
        ...(waitingQueue ? { _gardenWaitingQueue: waitingQueue } : {}),
        ...(settings.devTimerStartedAt
          ? { _devTimerStartedAt: settings.devTimerStartedAt }
          : {}),
        ...(dailyPlantGrowth ? { _dailyPlantGrowth: dailyPlantGrowth } : {}),
      };
    })(),
    auto_guided_kanji: settings.autoGuidedKanji,
    auto_play_audio: Boolean(settings.autoPlayAudio),
    trip_mode_started_at: settings.tripModeStartedAt,
    essay_credits: settings.essayCredits,
    essay_next_credit_at: settings.essayNextCreditAt,
    updated_at: new Date().toISOString(),
    ui_locale: settings.uiLocale ?? "en",
    defi_unlocked_lessons: encodeDefiLessonsForDb(
      settings.defiUnlockedLessons,
      settings.defiSprintLessons
    ),
    defi_vocab_prep_lessons: encodeDefiVocabPrepForDb(
      settings.defiVocabPrepLessons,
      settings.defiUnlockedLessons,
      settings.defiSprintLessons
    ),
    saved_for_later: encodeSavedForLaterForDb(
      settings.savedForLater,
      settings.pinnedStudyCards,
      settings.deskDrafts,
      settings.deletedItemIds,
      settings.skippedStudyCards,
      settings.studyStreamLock,
      settings.pinnedDeskItems
    ),
    weekly_doc_sync: settings.weeklyDocSync ?? {},
    study_calendar: settings.studyCalendar ?? {},
  };

  const optionalCols = [
    "study_languages",
    "koreader_sync_settings",
    "defi_vocab_prep_lessons",
    "study_calendar",
    "auto_play_audio",
    "saved_for_later",
    "weekly_doc_sync",
    "defi_unlocked_lessons",
    "ui_locale",
  ] as const;

  if (onlyColumns && onlyColumns.length > 0) {
    const partialRow: Record<string, unknown> = { updated_at: row.updated_at };
    for (const col of onlyColumns) {
      if (Object.hasOwn(row, col) && col !== "user_id") {
        partialRow[col] = row[col];
      }
    }
    if ("defi_unlocked_lessons" in partialRow && !("defi_vocab_prep_lessons" in partialRow)) {
      partialRow.defi_vocab_prep_lessons = row.defi_vocab_prep_lessons;
    }

    // Merge-safe JSONB writes: read latest cloud study_calendar / saved_for_later / koreader_sync_settings
    // independently before updating so an unsynced second device never clobbers same-day entries
    // or sibling packed keys. Rethrow transient errors instead of overwriting unmerged JSONB.
    const needCalendarMerge = "study_calendar" in partialRow;
    const needSavedMerge =
      "saved_for_later" in partialRow && Boolean(options?.savedForLaterField);
    const needKoreaderMerge =
      "koreader_sync_settings" in partialRow && Boolean(options?.koreaderSettingsField);
    if (needCalendarMerge || needSavedMerge || needKoreaderMerge) {
      const tableRef = supabase.from("user_settings") as unknown as {
        select?: (cols: string) => {
          eq: (col: string, val: string) => {
            maybeSingle: () => Promise<{ data?: Record<string, unknown> | null; error?: unknown }>;
          };
        };
      };
      if (typeof tableRef.select === "function") {
        const readColumn = async (
          col: string
        ): Promise<{ missing: boolean; present: boolean; value: unknown }> => {
          const { data, error: readErr } = await tableRef
            .select!(col)
            .eq("user_id", userId)
            .maybeSingle();
          if (readErr) {
            if (isMissingColumnError(readErr, col)) {
              return { missing: true, present: false, value: undefined };
            }
            throw readErr;
          }
          if (!data || !(col in data)) {
            return { missing: false, present: false, value: undefined };
          }
          return { missing: false, present: true, value: data[col] };
        };

        const [calCol, savedCol, koCol] = await Promise.all([
          needCalendarMerge ? readColumn("study_calendar") : Promise.resolve(null),
          needSavedMerge ? readColumn("saved_for_later") : Promise.resolve(null),
          needKoreaderMerge ? readColumn("koreader_sync_settings") : Promise.resolve(null),
        ]);

        if (calCol?.missing) {
          delete partialRow.study_calendar;
        } else if (calCol?.present && calCol.value) {
          const rawReverted =
            typeof calCol.value === "object" &&
            !Array.isArray(calCol.value) &&
            Array.isArray((calCol.value as { _revertedIds?: unknown })._revertedIds)
              ? (calCol.value as { _revertedIds: unknown[] })._revertedIds.filter(
                  (id): id is string => typeof id === "string" && id.trim().length > 0
                )
              : [];
          const nextRevertedIds = [...rawReverted];
          let cloudCal = sanitizeStudyCalendarLog(calCol.value);
          const localCal = sanitizeStudyCalendarLog(settings.studyCalendar);
          const delta = options?.studyCalendarDelta;
          let skipAlreadyRevertedDelta = false;
          if (delta?.revertRep) {
            const revertId = options?.studyCalendarMutationId?.trim();
            const alreadyReverted = Boolean(revertId && nextRevertedIds.includes(revertId));
            if (alreadyReverted) {
              skipAlreadyRevertedDelta = true;
            } else {
              cloudCal = applyStudyCalendarDelta(cloudCal, {
                date: delta.date,
                revertRep: delta.revertRep,
              });
              if (revertId) {
                nextRevertedIds.push(revertId);
              }
            }
          }
          let mergedCal = mergeStudyCalendarLogs(cloudCal, localCal);
          if (
            !skipAlreadyRevertedDelta &&
            delta &&
            (delta.removeActivityId ||
              delta.removeGraduatedUnitId ||
              delta.setDailyGoalReached !== undefined)
          ) {
            mergedCal = applyStudyCalendarDelta(mergedCal, {
              date: delta.date,
              ...(delta.removeActivityId ? { removeActivityId: delta.removeActivityId } : {}),
              ...(delta.removeGraduatedUnitId
                ? { removeGraduatedUnitId: delta.removeGraduatedUnitId }
                : {}),
              ...(delta.setDailyGoalReached !== undefined
                ? { setDailyGoalReached: delta.setDailyGoalReached }
                : {}),
            });
          } else if (
            !delta &&
            typeof options?.replaceStudyCalendarDate === "string" &&
            /^\d{4}-\d{2}-\d{2}$/.test(options.replaceStudyCalendarDate)
          ) {
            const replaceDate = options.replaceStudyCalendarDate;
            const mergedDay = Object.hasOwn(mergedCal, replaceDate)
              ? mergedCal[replaceDate]
              : undefined;
            const localDay = Object.hasOwn(localCal, replaceDate)
              ? localCal[replaceDate]
              : undefined;
            if (localDay) {
              mergedCal[replaceDate] = {
                ...localDay,
                ...(mergedDay?.timeSeconds ? { timeSeconds: mergedDay.timeSeconds } : {}),
                ...(mergedDay?.timeByDevice ? { timeByDevice: mergedDay.timeByDevice } : {}),
                ...(mergedDay?.tripDay ? { tripDay: true } : {}),
                ...(mergedDay?.autoPausedDay ? { autoPausedDay: true } : {}),
                ...(mergedDay?.devSeconds ? { devSeconds: mergedDay.devSeconds } : {}),
              };
            } else if (
              mergedDay?.timeSeconds ||
              mergedDay?.timeByDevice ||
              mergedDay?.tripDay ||
              mergedDay?.autoPausedDay ||
              mergedDay?.devSeconds
            ) {
              mergedCal[replaceDate] = {
                effortPoints: 0,
                cardsReviewed: 0,
                ...(mergedDay.timeSeconds ? { timeSeconds: mergedDay.timeSeconds } : {}),
                ...(mergedDay.timeByDevice ? { timeByDevice: mergedDay.timeByDevice } : {}),
                ...(mergedDay.tripDay ? { tripDay: true } : {}),
                ...(mergedDay.autoPausedDay ? { autoPausedDay: true } : {}),
                ...(mergedDay.devSeconds ? { devSeconds: mergedDay.devSeconds } : {}),
              };
            } else {
              delete mergedCal[replaceDate];
            }
          }
          if (options?.clearAutoPausedDates && options.clearAutoPausedDates.length > 0) {
            for (const dateKey of options.clearAutoPausedDates) {
              const existing = Object.hasOwn(mergedCal, dateKey) ? mergedCal[dateKey] : undefined;
              if (!existing?.autoPausedDay) continue;
              const { autoPausedDay: _removed, ...rest } = existing;
              void _removed;
              mergedCal[dateKey] = rest;
            }
            const pruned = sanitizeStudyCalendarLog(mergedCal);
            for (const k of Object.keys(mergedCal)) {
              if (!Object.hasOwn(pruned, k)) {
                delete mergedCal[k];
              }
            }
          }
          partialRow.study_calendar =
            nextRevertedIds.length > 0
              ? { ...mergedCal, _revertedIds: nextRevertedIds.slice(-MAX_REVERTED_CALENDAR_IDS) }
              : mergedCal;
        }

        if (savedCol?.missing) {
          delete partialRow.saved_for_later;
        } else if (savedCol?.present && options?.savedForLaterField) {
          const fields = new Set(
            Array.isArray(options.savedForLaterField)
              ? options.savedForLaterField
              : [options.savedForLaterField]
          );
          const cloudDecoded = decodeSavedForLaterFromDb(savedCol.value);
          const nextSaved = fields.has("savedForLater")
            ? options?.savedForLaterDelta
              ? applySavedForLaterDelta(cloudDecoded.savedForLater, options.savedForLaterDelta)
              : settings.savedForLater
            : cloudDecoded.savedForLater;
          const nextSkipped = fields.has("skippedStudyCards")
            ? options?.skippedStudyCardsDelta
              ? applySkippedStudyCardsDelta(
                  cloudDecoded.skippedStudyCards,
                  options.skippedStudyCardsDelta
                )
              : settings.skippedStudyCards
            : cloudDecoded.skippedStudyCards;
          const nextStreamLock = fields.has("studyStreamLock")
            ? options?.replaceStudyStreamLock
              ? settings.studyStreamLock
              : mergeStudyStreamLocks(cloudDecoded.studyStreamLock, settings.studyStreamLock)
            : cloudDecoded.studyStreamLock;
          const nextPinned = fields.has("pinnedStudyCards")
            ? settings.pinnedStudyCards
            : cloudDecoded.pinnedStudyCards;
          const nextDrafts = fields.has("deskDrafts")
            ? mergeDeskDrafts(cloudDecoded.deskDrafts, settings.deskDrafts)
            : cloudDecoded.deskDrafts;
          let nextDeleted: string[] | undefined;
          if (fields.has("deletedItemIds")) {
            if (options?.deletedItemDelta) {
              const base = new Set(cloudDecoded.deletedItemIds ?? []);
              if (options.deletedItemDelta.add) {
                base.add(options.deletedItemDelta.add);
              }
              if (options.deletedItemDelta.remove) {
                base.delete(options.deletedItemDelta.remove);
              }
              nextDeleted = base.size > 0 ? Array.from(base) : undefined;
            } else {
              nextDeleted = settings.deletedItemIds;
            }
          } else {
            nextDeleted = cloudDecoded.deletedItemIds;
          }
          const nextPinnedDesk = fields.has("pinnedDeskItems")
            ? settings.pinnedDeskItems
            : cloudDecoded.pinnedDeskItems;
          partialRow.saved_for_later = encodeSavedForLaterForDb(
            nextSaved,
            nextPinned,
            nextDrafts,
            nextDeleted,
            nextSkipped,
            nextStreamLock,
            nextPinnedDesk
          );
        }

        if (koCol?.missing) {
          delete partialRow.koreader_sync_settings;
        } else if (koCol?.present && options?.koreaderSettingsField) {
          const rawCloudKs = koCol.value;
          const cloudOrchard =
            rawCloudKs &&
            typeof rawCloudKs === "object" &&
            !Array.isArray(rawCloudKs) &&
            "_orchard" in rawCloudKs
              ? sanitizeOrchardState((rawCloudKs as { _orchard?: unknown })._orchard)
              : undefined;
          const nextBase =
            options.koreaderSettingsField === "koreaderSync"
              ? sanitizeKoreaderSyncSettings(settings.koreaderSync)
              : sanitizeKoreaderSyncSettings(rawCloudKs);
          const nextOrchard =
            options.koreaderSettingsField === "orchard"
              ? options.replaceOrchard
                ? settings.orchard
                  ? sanitizeOrchardState(settings.orchard)
                  : undefined
                : mergeOrchardStates(cloudOrchard, settings.orchard)
              : cloudOrchard;
          const cloudScaleVer =
            rawCloudKs &&
            typeof rawCloudKs === "object" &&
            !Array.isArray(rawCloudKs) &&
            "_gardenScaleVersion" in rawCloudKs &&
            typeof (rawCloudKs as { _gardenScaleVersion?: unknown })._gardenScaleVersion ===
              "number" &&
            Number.isFinite((rawCloudKs as { _gardenScaleVersion: number })._gardenScaleVersion)
              ? Math.floor((rawCloudKs as { _gardenScaleVersion: number })._gardenScaleVersion)
              : undefined;
          const localScaleVer =
            typeof settings.gardenScaleVersion === "number" &&
            Number.isFinite(settings.gardenScaleVersion) &&
            settings.gardenScaleVersion >= 1
              ? Math.floor(settings.gardenScaleVersion)
              : undefined;
          const targetScaleVer = localScaleVer ?? GARDEN_SCALE_VERSION;
          const nextScaleVer =
            options.koreaderSettingsField === "gardenScaleVersion"
              ? Math.max(cloudScaleVer ?? 1, targetScaleVer)
              : cloudScaleVer;
          const cloudWaitingQueue =
            rawCloudKs &&
            typeof rawCloudKs === "object" &&
            !Array.isArray(rawCloudKs) &&
            "_gardenWaitingQueue" in rawCloudKs
              ? sanitizeGardenWaitingQueue(
                  (rawCloudKs as { _gardenWaitingQueue?: unknown })._gardenWaitingQueue
                )
              : undefined;
          const shouldApplyMigrationQueue =
            options.koreaderSettingsField === "gardenScaleVersion" &&
            (cloudScaleVer === undefined || cloudScaleVer < targetScaleVer);
          const nextWaitingQueue =
            options.koreaderSettingsField === "gardenWaitingQueue" || shouldApplyMigrationQueue
              ? sanitizeGardenWaitingQueue(settings.gardenWaitingQueue)
              : cloudWaitingQueue;
          const cloudDevTimer =
            rawCloudKs &&
            typeof rawCloudKs === "object" &&
            !Array.isArray(rawCloudKs) &&
            "_devTimerStartedAt" in rawCloudKs &&
            typeof (rawCloudKs as { _devTimerStartedAt?: unknown })._devTimerStartedAt === "string" &&
            Number.isFinite(
              Date.parse((rawCloudKs as { _devTimerStartedAt: string })._devTimerStartedAt)
            )
              ? (rawCloudKs as { _devTimerStartedAt: string })._devTimerStartedAt
              : null;
          const nextDevTimer =
            options.koreaderSettingsField === "devTimerStartedAt"
              ? settings.devTimerStartedAt ?? null
              : cloudDevTimer;
          const cloudDailyPlantGrowth =
            rawCloudKs &&
            typeof rawCloudKs === "object" &&
            !Array.isArray(rawCloudKs) &&
            "_dailyPlantGrowth" in rawCloudKs
              ? sanitizeDailyPlantGrowth(
                  (rawCloudKs as { _dailyPlantGrowth?: unknown })._dailyPlantGrowth
                )
              : undefined;
          const nextDailyPlantGrowth =
            options.koreaderSettingsField === "dailyPlantGrowth"
              ? options.replaceDailyPlantGrowth
                ? sanitizeDailyPlantGrowth(settings.dailyPlantGrowth)
                : mergeDailyPlantGrowthRecords(
                    cloudDailyPlantGrowth,
                    settings.dailyPlantGrowth
                  )
              : cloudDailyPlantGrowth;
          partialRow.koreader_sync_settings = {
            ...nextBase,
            ...(nextOrchard &&
            (Object.keys(nextOrchard.active).length > 0 || nextOrchard.harvests.length > 0)
              ? { _orchard: nextOrchard }
              : {}),
            ...(nextScaleVer !== undefined ? { _gardenScaleVersion: nextScaleVer } : {}),
            ...(nextWaitingQueue ? { _gardenWaitingQueue: nextWaitingQueue } : {}),
            ...(nextDevTimer ? { _devTimerStartedAt: nextDevTimer } : {}),
            ...(nextDailyPlantGrowth ? { _dailyPlantGrowth: nextDailyPlantGrowth } : {}),
          };
        }
      }
    }

    if (Object.keys(partialRow).length <= 1) return;
    for (let attempt = 0; attempt <= optionalCols.length; attempt += 1) {
      const { data, error } = await supabase
        .from("user_settings")
        .update({ ...partialRow })
        .eq("user_id", userId)
        .select("user_id");
      if (!error) {
        if (Array.isArray(data) && data.length > 0) return;
        break; // Row does not exist yet -> fall through to full upsert
      }

      let stripped = false;
      for (const col of optionalCols) {
        if (col in partialRow && isMissingColumnError(error, col)) {
          delete partialRow[col];
          stripped = true;
        }
      }
      if (!stripped) throw error;
      if (Object.keys(partialRow).length <= 1) return;
    }
  }

  for (let attempt = 0; attempt <= optionalCols.length; attempt += 1) {
    const { error } = await supabase.from("user_settings").upsert({ ...row }, { onConflict: "user_id" });
    if (!error) return;

    let stripped = false;
    for (const col of optionalCols) {
      if (col in row && isMissingColumnError(error, col)) {
        delete row[col];
        stripped = true;
      }
    }
    if (!stripped) throw error;
  }
}

export async function upsertUnitState(
  supabase: SupabaseClient,
  userId: string,
  unitId: string,
  status: UnitStatus
) {
  const cleanUnitId = typeof unitId === "string" ? unitId.trim() : "";
  if (
    !cleanUnitId ||
    cleanUnitId === "koreader" ||
    cleanUnitId === "reader-vocab" ||
    UNSAFE_SYNC_KEYS.has(cleanUnitId)
  ) {
    return;
  }
  const nowIso = new Date().toISOString();
  const { error } = await supabase.from("user_unit_states").upsert(
    {
      user_id: userId,
      unit_id: cleanUnitId,
      status,
      unlocked_at: status === "sprint" || status === "vocab_prep" ? nowIso : undefined,
      graduated_at: status === "maintenance" ? nowIso : undefined,
      updated_at: nowIso,
    },
    { onConflict: "user_id,unit_id" }
  );
  if (error && error.code !== "23503") throw error;
}

export async function upsertReviewStates(
  supabase: SupabaseClient,
  userId: string,
  reviews: ReviewState[]
): Promise<string[]> {
  if (reviews.length === 0) return [];
  const deduped = new Map<string, ReviewState>();
  for (const r of reviews) {
    const cleanItemId = typeof r?.itemId === "string" ? r.itemId.trim() : "";
    if (!cleanItemId || UNSAFE_SYNC_KEYS.has(cleanItemId)) continue;
    deduped.set(cleanItemId, cleanItemId === r.itemId ? r : { ...r, itemId: cleanItemId });
  }
  const keptItemIds = Array.from(deduped.keys());
  if (keptItemIds.length === 0) return keptItemIds;
  const rows = Array.from(deduped.values()).map((r) => mapStateToDbReviewRow(userId, r));

  // Chunk into batches of 200 so Trip Mode resume & first-login bootstrap stay
  // well within PostgREST payload size limits.
  for (let i = 0; i < rows.length; i += REVIEW_BATCH_SIZE) {
    const chunk = rows.slice(i, i + REVIEW_BATCH_SIZE);
    const { error } = await supabase
      .from("review_states")
      .upsert(chunk, { onConflict: "user_id,item_id" });
    if (!error) continue;

    // If a newly bundled local seed item (e.g. Listening) hasn't been seeded into
    // public.study_items yet (Postgres FK 23503), sync valid rows one-by-one and
    // let the unseeded item stay safely persisted in localStorage until migration runs.
    if (error.code === "23503") {
      for (const row of chunk) {
        const { error: rowErr } = await supabase
          .from("review_states")
          .upsert(row, { onConflict: "user_id,item_id" });
        if (rowErr && rowErr.code !== "23503") {
          throw rowErr;
        }
      }
      continue;
    }
    throw error;
  }
  return keptItemIds;
}

export async function upsertDailyEffort(
  supabase: SupabaseClient,
  userId: string,
  effort: DailyEffortState
) {
  const { error } = await supabase.from("daily_effort").upsert(
    {
      user_id: userId,
      study_date: effort.studyDate,
      effort_points: effort.effortPoints,
      daily_stage_awarded: effort.dailyStageAwarded,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "user_id,study_date" }
  );
  if (error) throw error;
}

export async function upsertGardenActive(
  supabase: SupabaseClient,
  userId: string,
  active: GardenActiveState
) {
  const updatedAt = new Date().toISOString();
  const baseRow = {
    user_id: userId,
    species_id: active.speciesId,
    language: active.language,
    stage: active.stage,
    updated_at: updatedAt,
  };

  const fullRow: Record<string, unknown> = {
    ...baseRow,
    secondary_species_id: active.secondarySpeciesId ?? null,
    effort_in_stage: active.effortInStage ?? 0,
    secondary_stage: active.secondaryStage ?? 0,
    secondary_effort_in_stage: active.secondaryEffortInStage ?? 0,
    planted_at: active.plantedAt ?? null,
    secondary_planted_at: active.secondaryPlantedAt ?? null,
  };

  const optionalCols = [
    "planted_at",
    "secondary_planted_at",
    "secondary_species_id",
    "effort_in_stage",
    "secondary_stage",
    "secondary_effort_in_stage",
  ] as const;

  for (let attempt = 0; attempt <= optionalCols.length; attempt += 1) {
    const { error } = await supabase
      .from("garden_active")
      .upsert({ ...fullRow }, { onConflict: "user_id" });
    if (!error) return;

    let stripped = false;
    for (const col of optionalCols) {
      if (col in fullRow && isMissingColumnError(error, col)) {
        delete fullRow[col];
        stripped = true;
      }
    }
    if (!stripped) throw error;
  }
}

export async function insertGardenBloom(
  supabase: SupabaseClient,
  userId: string,
  bloom: GardenBloomEvent
) {
  const baseRow = {
    id: isUuid(bloom.id) ? bloom.id : createUuid(),
    user_id: userId,
    species_id: bloom.speciesId,
    language: bloom.language,
    reason: bloom.reason,
    bloomed_at: bloom.bloomedAt,
  };
  const row = bloom.plantedAt ? { ...baseRow, planted_at: bloom.plantedAt } : baseRow;
  const { error } = await supabase
    .from("garden_blooms")
    .upsert(row, { onConflict: "id", ignoreDuplicates: true });
  if (error) {
    if (bloom.plantedAt && isMissingColumnError(error, "planted_at")) {
      const fallback = await supabase
        .from("garden_blooms")
        .upsert(baseRow, { onConflict: "id", ignoreDuplicates: true });
      if (fallback.error) throw fallback.error;
      return;
    }
    throw error;
  }
}

export async function insertComposition(
  supabase: SupabaseClient,
  userId: string,
  comp: CompositionEntry
) {
  const { error } = await supabase.from("compositions").upsert(
    {
      id: isUuid(comp.id) ? comp.id : createUuid(),
      user_id: userId,
      language: comp.language,
      prompt: comp.prompt,
      essay_text: comp.essayText,
      grading: comp.grading,
      created_at: comp.createdAt,
    },
    { onConflict: "id", ignoreDuplicates: true }
  );
  if (error) throw error;
}

export async function deleteReviewState(
  supabase: SupabaseClient,
  userId: string,
  itemId: string
) {
  const cleanItemId = typeof itemId === "string" ? itemId.trim() : "";
  if (!cleanItemId || UNSAFE_SYNC_KEYS.has(cleanItemId)) return;
  const { error } = await supabase
    .from("review_states")
    .delete()
    .eq("user_id", userId)
    .eq("item_id", cleanItemId);
  if (error) throw error;
}

export async function deleteGardenBloom(
  supabase: SupabaseClient,
  userId: string,
  bloomId: string
) {
  if (!isUuid(bloomId)) return;
  const { error } = await supabase
    .from("garden_blooms")
    .delete()
    .eq("user_id", userId)
    .eq("id", bloomId);
  if (error) throw error;
}

export async function upsertReadingProgress(
  supabase: SupabaseClient,
  userId: string,
  progress: ReadingProgressState
) {
  const clean = sanitizeReadingProgress(progress);
  const { error } = await supabase.from("user_reading_progress").upsert(
    {
      user_id: userId,
      completed_ids: clean.completedIds,
      chapter_progress: clean.chapterProgress,
      completed_chapters: clean.completedChapters,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "user_id" }
  );
  if (error) {
    if (isMissingRelationError(error)) return;
    throw error;
  }
}

export async function upsertCustomReading(
  supabase: SupabaseClient,
  userId: string,
  reading: GradedReadingItem
) {
  const clean = sanitizeCustomReadingItem(reading);
  if (!clean) return;
  const nowIso = new Date().toISOString();
  const { error } = await supabase.from("user_custom_readings").upsert(
    {
      id: clean.id,
      user_id: userId,
      language: clean.language,
      payload: clean,
      updated_at: nowIso,
    },
    { onConflict: "user_id,id" }
  );
  if (error) {
    if (isMissingRelationError(error)) return;
    throw error;
  }
}

export async function upsertCustomReadingsBatch(
  supabase: SupabaseClient,
  userId: string,
  readings: GradedReadingItem[]
): Promise<string[]> {
  const byId = new Map<string, GradedReadingItem>();
  for (const r of readings) {
    const clean = sanitizeCustomReadingItem(r);
    if (!clean) continue;
    const trimmedId = clean.id.trim();
    if (!trimmedId || UNSAFE_SYNC_KEYS.has(trimmedId)) continue;
    const normalized = trimmedId === clean.id ? clean : { ...clean, id: trimmedId };
    if (!byId.has(trimmedId)) {
      byId.set(trimmedId, normalized);
    }
  }
  const cleanItems = Array.from(byId.values());
  const keptIds = cleanItems.map((item) => item.id);
  if (cleanItems.length === 0) return keptIds;

  const baseMs = Date.now();
  // Preserve newest-first display order by assigning descending created_at timestamps
  const rows = cleanItems.map((clean, idx) => ({
    id: clean.id,
    user_id: userId,
    language: clean.language,
    payload: clean,
    created_at: new Date(baseMs - idx * 1000).toISOString(),
    updated_at: new Date(baseMs).toISOString(),
  }));

  for (let i = 0; i < rows.length; i += REVIEW_BATCH_SIZE) {
    const chunk = rows.slice(i, i + REVIEW_BATCH_SIZE);
    const { error } = await supabase
      .from("user_custom_readings")
      .upsert(chunk, { onConflict: "user_id,id" });
    if (error) {
      if (isMissingRelationError(error)) return keptIds;
      throw error;
    }
  }
  return keptIds;
}

export async function deleteCustomReading(
  supabase: SupabaseClient,
  userId: string,
  readingId: string
) {
  const trimmedId = typeof readingId === "string" ? readingId.trim() : "";
  if (!trimmedId || UNSAFE_SYNC_KEYS.has(trimmedId)) return;
  const { error } = await supabase
    .from("user_custom_readings")
    .delete()
    .eq("user_id", userId)
    .eq("id", trimmedId);
  if (error) {
    if (isMissingRelationError(error)) return;
    throw error;
  }
}

export async function upsertCustomVideo(
  supabase: SupabaseClient,
  userId: string,
  video: WatchVideoItem
) {
  const clean = sanitizeCustomWatchVideo(video);
  if (!clean) return;
  const nowIso = new Date().toISOString();
  const { error } = await supabase.from("user_custom_readings").upsert(
    {
      id: clean.id,
      user_id: userId,
      language: clean.language,
      payload: toCustomWatchRowPayload(clean),
      updated_at: nowIso,
    },
    { onConflict: "user_id,id" }
  );
  if (error) {
    if (isMissingRelationError(error)) return;
    throw error;
  }
}

export async function upsertCustomVideosBatch(
  supabase: SupabaseClient,
  userId: string,
  videos: WatchVideoItem[]
): Promise<string[]> {
  const byId = new Map<string, WatchVideoItem>();
  for (const v of videos) {
    const clean = sanitizeCustomWatchVideo(v);
    if (!clean) continue;
    const trimmedId = clean.id.trim();
    if (!trimmedId || UNSAFE_SYNC_KEYS.has(trimmedId)) continue;
    const normalized = trimmedId === clean.id ? clean : { ...clean, id: trimmedId };
    if (!byId.has(trimmedId)) {
      byId.set(trimmedId, normalized);
    }
  }
  const cleanItems = Array.from(byId.values());
  const keptIds = cleanItems.map((item) => item.id);
  if (cleanItems.length === 0) return keptIds;

  const baseMs = Date.now();
  const rows = cleanItems.map((clean, idx) => ({
    id: clean.id,
    user_id: userId,
    language: clean.language,
    payload: toCustomWatchRowPayload(clean),
    created_at: new Date(baseMs - idx * 1000).toISOString(),
    updated_at: new Date(baseMs).toISOString(),
  }));

  for (let i = 0; i < rows.length; i += REVIEW_BATCH_SIZE) {
    const chunk = rows.slice(i, i + REVIEW_BATCH_SIZE);
    const { error } = await supabase
      .from("user_custom_readings")
      .upsert(chunk, { onConflict: "user_id,id" });
    if (error) {
      if (isMissingRelationError(error)) return keptIds;
      throw error;
    }
  }
  return keptIds;
}

export async function deleteCustomVideo(
  supabase: SupabaseClient,
  userId: string,
  videoId: string
) {
  await deleteCustomReading(supabase, userId, videoId);
}

export async function replayOfflineMutation(
  supabase: SupabaseClient,
  userId: string,
  mutation: import("@/lib/storage/offline-queue").OfflineMutation
): Promise<void> {
  if (mutation.userId !== undefined && mutation.userId !== userId) {
    return;
  }
  switch (mutation.kind) {
    case "upsert_reviews":
      await upsertReviewStates(supabase, userId, mutation.reviews);
      return;
    case "delete_review":
      await deleteReviewState(supabase, userId, mutation.itemId);
      return;
    case "upsert_unit":
      await upsertUnitState(supabase, userId, mutation.unitId, mutation.status);
      return;
    case "upsert_effort":
      await upsertDailyEffort(supabase, userId, mutation.effort);
      return;
    case "upsert_garden_active":
      await upsertGardenActive(supabase, userId, mutation.active);
      return;
    case "insert_bloom":
      await insertGardenBloom(supabase, userId, mutation.bloom);
      return;
    case "delete_bloom":
      await deleteGardenBloom(supabase, userId, mutation.bloomId);
      return;
    case "insert_composition":
      await insertComposition(supabase, userId, mutation.comp);
      return;
    case "upsert_settings":
      await upsertUserSettings(
        supabase,
        userId,
        mutation.settings,
        mutation.columns,
        mutation.savedForLaterField ||
          mutation.savedForLaterDelta ||
          mutation.skippedStudyCardsDelta ||
          mutation.deletedItemDelta ||
          mutation.replaceStudyCalendarDate ||
          mutation.clearAutoPausedDates ||
          mutation.studyCalendarDelta ||
          mutation.koreaderSettingsField ||
          mutation.replaceOrchard ||
          mutation.replaceStudyStreamLock ||
          mutation.replaceDailyPlantGrowth
          ? {
              ...(mutation.savedForLaterField
                ? { savedForLaterField: mutation.savedForLaterField }
                : {}),
              ...(mutation.savedForLaterDelta
                ? { savedForLaterDelta: mutation.savedForLaterDelta }
                : {}),
              ...(mutation.skippedStudyCardsDelta
                ? { skippedStudyCardsDelta: mutation.skippedStudyCardsDelta }
                : {}),
              ...(mutation.deletedItemDelta
                ? { deletedItemDelta: mutation.deletedItemDelta }
                : {}),
              ...(mutation.replaceStudyCalendarDate
                ? { replaceStudyCalendarDate: mutation.replaceStudyCalendarDate }
                : {}),
              ...(mutation.clearAutoPausedDates
                ? { clearAutoPausedDates: mutation.clearAutoPausedDates }
                : {}),
              ...(mutation.studyCalendarDelta
                ? {
                    studyCalendarDelta: mutation.studyCalendarDelta,
                    ...(mutation.studyCalendarDelta.revertRep
                      ? { studyCalendarMutationId: mutation.id }
                      : {}),
                  }
                : {}),
              ...(mutation.koreaderSettingsField
                ? { koreaderSettingsField: mutation.koreaderSettingsField }
                : {}),
              ...(mutation.replaceOrchard ? { replaceOrchard: mutation.replaceOrchard } : {}),
              ...(mutation.replaceStudyStreamLock
                ? { replaceStudyStreamLock: mutation.replaceStudyStreamLock }
                : {}),
              ...(mutation.replaceDailyPlantGrowth
                ? { replaceDailyPlantGrowth: mutation.replaceDailyPlantGrowth }
                : {}),
            }
          : undefined
      );
      return;
    case "upsert_reading_progress":
      await upsertReadingProgress(supabase, userId, mutation.progress);
      return;
    case "upsert_custom_reading":
      await upsertCustomReading(supabase, userId, mutation.reading);
      return;
    case "delete_custom_reading":
      await deleteCustomReading(supabase, userId, mutation.readingId);
      return;
    case "upsert_custom_video":
      await upsertCustomVideo(supabase, userId, mutation.video);
      return;
    case "delete_custom_video":
      await deleteCustomVideo(supabase, userId, mutation.videoId);
      return;
    case "upsert_reader_vocab":
      await upsertReaderVocabItem(supabase, userId, mutation.item);
      return;
    case "delete_reader_vocab":
      await deleteReaderVocabItem(supabase, userId, mutation.itemId);
      return;
    default: {
      const unknownKind = (mutation as { kind?: unknown }).kind;
      throw new Error(`Unknown offline mutation kind: ${String(unknownKind)}`);
    }
  }
}

interface ReaderVocabRowEnvelope {
  __kind: "reader_vocab";
  item: StudyItem;
}

function isReaderVocabRowPayload(raw: unknown): raw is ReaderVocabRowEnvelope {
  return Boolean(
    raw &&
      typeof raw === "object" &&
      (raw as { __kind?: unknown }).__kind === "reader_vocab" &&
      (raw as { item?: unknown }).item &&
      typeof (raw as { item?: unknown }).item === "object"
  );
}

function sanitizeReaderVocabItem(raw: unknown): StudyItem | null {
  if (!isReaderVocabRowPayload(raw)) return null;
  const item = raw.item;
  const trimmedId = typeof item.id === "string" ? item.id.trim() : "";
  const trimmedUnitId = typeof item.unitId === "string" ? item.unitId.trim() : "";
  if (
    !trimmedId ||
    !trimmedId.startsWith("read-vocab-") ||
    UNSAFE_SYNC_KEYS.has(trimmedId) ||
    !trimmedUnitId ||
    UNSAFE_SYNC_KEYS.has(trimmedUnitId) ||
    (item.language !== "JP" && item.language !== "FR") ||
    item.exerciseType !== "vocab" ||
    !item.payload ||
    typeof item.payload !== "object" ||
    Array.isArray(item.payload) ||
    typeof (item.payload as { word?: unknown }).word !== "string" ||
    !hasValidStudyItemTermFields({
      exerciseType: "vocab",
      payload: item.payload as unknown as Record<string, unknown>,
    })
  ) {
    return null;
  }
  const rawItem = item as unknown as Record<string, unknown>;
  const defiSubLessonIndex =
    typeof rawItem.defiSubLessonIndex === "number" &&
    Number.isInteger(rawItem.defiSubLessonIndex) &&
    rawItem.defiSubLessonIndex >= 0 &&
    rawItem.defiSubLessonIndex < 4
      ? rawItem.defiSubLessonIndex
      : undefined;
  const cleanItem: StudyItem = {
    id: trimmedId,
    unitId: trimmedUnitId,
    language: item.language,
    exerciseType: "vocab",
    isQuickEligible: Boolean(rawItem.isQuickEligible),
    payload: item.payload,
    ...(typeof rawItem.sourceRef === "string" ? { sourceRef: rawItem.sourceRef } : {}),
    ...(defiSubLessonIndex !== undefined ? { defiSubLessonIndex } : {}),
  };
  if (isGrammarPatternVocabCard(cleanItem)) {
    return null;
  }
  return cleanItem;
}

function toReaderVocabRowPayload(item: StudyItem): ReaderVocabRowEnvelope {
  return { __kind: "reader_vocab", item };
}

export async function upsertReaderVocabItem(
  supabase: SupabaseClient,
  userId: string,
  item: StudyItem
) {
  const clean = sanitizeReaderVocabItem({ __kind: "reader_vocab", item });
  if (!clean) return;
  const nowIso = new Date().toISOString();
  const { error } = await supabase.from("user_custom_readings").upsert(
    {
      id: clean.id,
      user_id: userId,
      language: clean.language,
      payload: toReaderVocabRowPayload(clean),
      updated_at: nowIso,
    },
    { onConflict: "user_id,id" }
  );
  if (error) {
    if (isMissingRelationError(error)) return;
    throw error;
  }
}

export async function upsertReaderVocabBatch(
  supabase: SupabaseClient,
  userId: string,
  items: StudyItem[]
): Promise<string[]> {
  const byId = new Map<string, StudyItem>();
  for (const item of items) {
    const clean = sanitizeReaderVocabItem({ __kind: "reader_vocab", item });
    if (clean) byId.set(clean.id, clean);
  }
  const valid = Array.from(byId.values());
  const keptIds = valid.map((item) => item.id);
  if (valid.length === 0) return keptIds;
  const baseMs = Date.now();
  const rows = valid.map((item, idx) => ({
    id: item.id,
    user_id: userId,
    language: item.language,
    payload: toReaderVocabRowPayload(item),
    created_at: new Date(baseMs - idx * 1000).toISOString(),
    updated_at: new Date(baseMs).toISOString(),
  }));
  for (let i = 0; i < rows.length; i += REVIEW_BATCH_SIZE) {
    const chunk = rows.slice(i, i + REVIEW_BATCH_SIZE);
    const { error } = await supabase
      .from("user_custom_readings")
      .upsert(chunk, { onConflict: "user_id,id" });
    if (error) {
      if (isMissingRelationError(error)) return keptIds;
      throw error;
    }
  }
  return keptIds;
}

export async function deleteReaderVocabItem(
  supabase: SupabaseClient,
  userId: string,
  itemId: string
) {
  const trimmedId = typeof itemId === "string" ? itemId.trim() : "";
  if (!trimmedId || UNSAFE_SYNC_KEYS.has(trimmedId)) return;
  const { error } = await supabase
    .from("user_custom_readings")
    .delete()
    .eq("user_id", userId)
    .eq("id", trimmedId);
  if (error) {
    if (isMissingRelationError(error)) return;
    throw error;
  }
}

interface DbAskLogRow {
  id: string;
  user_id: string;
  thread_key: string;
  title: string;
  language: "JP" | "FR" | "ALL";
  context_label: string;
  starred: boolean;
  messages: unknown;
  created_at: string;
  updated_at: string;
}

function mapDbAskLogRow(row: DbAskLogRow): AskLogEntry | null {
  const sanitized = sanitizeAskLogs([
    {
      id: row.id,
      threadKey: row.thread_key,
      title: row.title,
      language: row.language,
      contextLabel: row.context_label,
      starred: row.starred,
      messages: row.messages,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    },
  ]);
  return sanitized?.[0] ?? null;
}

function toDbAskLogRow(userId: string, entry: AskLogEntry): DbAskLogRow {
  return {
    id: entry.id,
    user_id: userId,
    thread_key: entry.threadKey,
    title: entry.title,
    language: entry.language,
    context_label: entry.contextLabel,
    starred: entry.starred,
    messages: entry.messages.map((m) => ({ id: m.id, role: m.role, text: m.text })),
    created_at: entry.createdAt,
    updated_at: entry.updatedAt,
  };
}

/**
 * Fetch all starred/Saved Ask nook logs plus the newest `recentLimit` unstarred Recent logs
 * from the dedicated `user_ask_logs` table. Gracefully degrades if the migration hasn't run yet.
 */
export async function fetchInitialAskLogs(
  supabase: SupabaseClient,
  userId: string,
  recentLimit = LOCAL_CACHE_RECENT_ASK_LOGS
): Promise<{ logs: AskLogEntry[]; hasMoreOlder: boolean; tableAvailable: boolean }> {
  let starredRows: DbAskLogRow[];
  let recentRes: { data: unknown; error: unknown };
  try {
    [starredRows, recentRes] = await Promise.all([
      fetchAllPagedRows<DbAskLogRow>((from, to) =>
        supabase
          .from("user_ask_logs")
          .select("*")
          .eq("user_id", userId)
          .eq("starred", true)
          .order("updated_at", { ascending: false })
          .order("id", { ascending: false })
          .range(from, to)
      ),
      supabase
        .from("user_ask_logs")
        .select("*")
        .eq("user_id", userId)
        .eq("starred", false)
        .order("updated_at", { ascending: false })
        .order("id", { ascending: false })
        .limit(recentLimit + 1),
    ]);
  } catch (err) {
    if (isMissingRelationError(err)) {
      return { logs: [], hasMoreOlder: false, tableAvailable: false };
    }
    throw err;
  }

  if (recentRes.error) {
    if (isMissingRelationError(recentRes.error)) {
      return { logs: [], hasMoreOlder: false, tableAvailable: false };
    }
    throw recentRes.error;
  }

  const starredEntries = starredRows
    .map(mapDbAskLogRow)
    .filter((e): e is AskLogEntry => e !== null);

  const rawRecent = (recentRes.data ?? []) as DbAskLogRow[];
  const hasMoreOlder = rawRecent.length > recentLimit;
  const recentEntries = rawRecent
    .slice(0, recentLimit)
    .map(mapDbAskLogRow)
    .filter((e): e is AskLogEntry => e !== null);

  return {
    logs: mergeAskLogs(starredEntries, recentEntries),
    hasMoreOlder,
    tableAvailable: true,
  };
}

/**
 * Load the next page of older unstarred Recent Ask nook logs from Supabase on demand.
 */
export async function fetchOlderAskLogs(
  supabase: SupabaseClient,
  userId: string,
  beforeUpdatedAtIso: string,
  limit = LOCAL_CACHE_RECENT_ASK_LOGS,
  beforeId?: string
): Promise<{ logs: AskLogEntry[]; hasMoreOlder: boolean }> {
  const parsedMs = Date.parse(beforeUpdatedAtIso);
  const normalizedIso = Number.isFinite(parsedMs)
    ? new Date(parsedMs).toISOString()
    : beforeUpdatedAtIso.trim();
  const hasValidBeforeId =
    typeof beforeId === "string" && /^[a-zA-Z0-9_.:-]{1,128}$/.test(beforeId);

  let query = supabase
    .from("user_ask_logs")
    .select("*")
    .eq("user_id", userId)
    .eq("starred", false);
  if (hasValidBeforeId && !normalizedIso.includes(",")) {
    query = query.or(
      `updated_at.lt.${normalizedIso},and(updated_at.eq.${normalizedIso},id.lt.${beforeId})`
    );
  } else {
    query = query.lt("updated_at", normalizedIso);
  }

  const { data, error } = await query
    .order("updated_at", { ascending: false })
    .order("id", { ascending: false })
    .limit(limit + 1);

  if (error) {
    if (isMissingRelationError(error)) {
      return { logs: [], hasMoreOlder: false };
    }
    throw error;
  }

  const rows = (data ?? []) as DbAskLogRow[];
  const hasMoreOlder = rows.length > limit;
  const logs = rows
    .slice(0, limit)
    .map(mapDbAskLogRow)
    .filter((e): e is AskLogEntry => e !== null);

  return { logs, hasMoreOlder };
}

export async function upsertAskLogRow(
  supabase: SupabaseClient,
  userId: string,
  entry: AskLogEntry
): Promise<void> {
  const trimmedId = typeof entry?.id === "string" ? entry.id.trim() : "";
  if (!trimmedId || UNSAFE_SYNC_KEYS.has(trimmedId)) return;
  const normalized = trimmedId === entry.id ? entry : { ...entry, id: trimmedId };
  const { error } = await supabase
    .from("user_ask_logs")
    .upsert(toDbAskLogRow(userId, normalized), { onConflict: "user_id,id" });
  if (error) {
    if (isMissingRelationError(error)) return;
    throw error;
  }
}

export async function upsertAskLogsBatch(
  supabase: SupabaseClient,
  userId: string,
  entries: AskLogEntry[]
): Promise<string[]> {
  const byId = new Map<string, AskLogEntry>();
  for (const e of entries) {
    const trimmedId = typeof e?.id === "string" ? e.id.trim() : "";
    if (!trimmedId || UNSAFE_SYNC_KEYS.has(trimmedId)) continue;
    const normalized = trimmedId === e.id ? e : { ...e, id: trimmedId };
    const existing = byId.get(trimmedId);
    if (!existing || normalized.updatedAt >= existing.updatedAt) {
      byId.set(trimmedId, normalized);
    }
  }
  const deduped = Array.from(byId.values());
  const keptIds = deduped.map((e) => e.id);
  if (deduped.length === 0) return keptIds;
  const rows = deduped.map((e) => toDbAskLogRow(userId, e));
  for (let i = 0; i < rows.length; i += REVIEW_BATCH_SIZE) {
    const chunk = rows.slice(i, i + REVIEW_BATCH_SIZE);
    const { error } = await supabase
      .from("user_ask_logs")
      .upsert(chunk, { onConflict: "user_id,id" });
    if (error) {
      if (isMissingRelationError(error)) return keptIds;
      throw error;
    }
  }
  return keptIds;
}

export async function deleteAskLogRow(
  supabase: SupabaseClient,
  userId: string,
  logId: string
): Promise<void> {
  const trimmedId = typeof logId === "string" ? logId.trim() : "";
  if (!trimmedId || UNSAFE_SYNC_KEYS.has(trimmedId)) return;
  const { error } = await supabase
    .from("user_ask_logs")
    .delete()
    .eq("user_id", userId)
    .eq("id", trimmedId);
  if (error) {
    if (isMissingRelationError(error)) return;
    throw error;
  }
}

export interface CloudDailyBackupMeta {
  date: string;
  savedAt: string;
  summary: BackupSummary;
}

/**
 * Read-only server/client snapshot builder: fetches a user's full cloud state from Supabase
 * without ever mutating any rows, returning a standard `NookBackupFile` ready for storage or email.
 */
export async function fetchCloudBackupPayload(
  supabase: SupabaseClient,
  userId: string,
  now: Date = new Date()
): Promise<NookBackupFile | null> {
  const today = todayIsoDate(now, NOOK_TIMEZONE);
  const yesterday = previousIsoDate(now, NOOK_TIMEZONE);
  const tomorrow = tomorrowIsoDate(now, NOOK_TIMEZONE);

  const [
    unitStatesRes,
    allReviewRows,
    effortRes,
    activeRes,
    allBloomRows,
    allCompRows,
    settingsRes,
    docCursorsRes,
    readingProgressOutcome,
    customReadingsOutcome,
    askLogsOutcome,
    koreaderCards,
  ] = await Promise.all([
    supabase.from("user_unit_states").select("*").eq("user_id", userId),
    fetchAllPagedRows<DbReviewStateRow>((from, to) =>
      supabase
        .from("review_states")
        .select("*")
        .eq("user_id", userId)
        .order("item_id", { ascending: true })
        .range(from, to)
    ),
    supabase
      .from("daily_effort")
      .select("*")
      .eq("user_id", userId)
      .in("study_date", [yesterday, today, tomorrow]),
    supabase.from("garden_active").select("*").eq("user_id", userId).maybeSingle(),
    fetchAllPagedRows<Record<string, unknown>>((from, to) =>
      supabase
        .from("garden_blooms")
        .select("*")
        .eq("user_id", userId)
        .order("bloomed_at", { ascending: false })
        .order("id", { ascending: false })
        .range(from, to)
    ),
    fetchAllPagedRows<Record<string, unknown>>((from, to) =>
      supabase
        .from("compositions")
        .select("*")
        .eq("user_id", userId)
        .order("created_at", { ascending: false })
        .order("id", { ascending: false })
        .range(from, to)
    ),
    supabase.from("user_settings").select("*").eq("user_id", userId).maybeSingle(),
    supabase
      .from("doc_sync_cursors")
      .select("doc_id, doc_kind, synced_block_hashes, last_synced_at")
      .eq("user_id", userId),
    supabase
      .from("user_reading_progress")
      .select("*")
      .eq("user_id", userId)
      .maybeSingle()
      .then((res) => {
        if (res.error) {
          if (isMissingRelationError(res.error)) return { available: false as const, row: null };
          throw res.error;
        }
        return {
          available: true as const,
          row: (res.data ?? null) as Record<string, unknown> | null,
        };
      }),
    fetchAllPagedRows<Record<string, unknown>>((from, to) =>
      supabase
        .from("user_custom_readings")
        .select("id, payload, created_at")
        .eq("user_id", userId)
        .order("created_at", { ascending: false })
        .order("id", { ascending: false })
        .range(from, to)
    )
      .then((rows) => ({ available: true as const, rows }))
      .catch((err) => {
        if (isMissingRelationError(err)) {
          return { available: false as const, rows: [] as Array<Record<string, unknown>> };
        }
        throw err;
      }),
    fetchAllPagedRows<Record<string, unknown>>((from, to) =>
      supabase
        .from("user_ask_logs")
        .select("id, thread_key, title, language, context_label, starred, created_at, updated_at, messages")
        .eq("user_id", userId)
        .order("updated_at", { ascending: false })
        .order("id", { ascending: false })
        .range(from, to)
    )
      .then((rows) => ({ available: true as const, rows }))
      .catch((err) => {
        if (isMissingRelationError(err)) {
          return { available: false as const, rows: [] as Array<Record<string, unknown>> };
        }
        throw err;
      }),
    fetchAllPagedRows<Record<string, unknown>>((from, to) =>
      supabase
        .from("koreader_cards")
        .select(
          "id, external_id, word, language, language_locked, definition, definitions, phonetic, context, book, looked_up_at, source"
        )
        .eq("user_id", userId)
        .is("deleted_at", null)
        .order("looked_up_at", { ascending: false })
        .order("external_id", { ascending: true })
        .range(from, to)
    )
      .then((rows): KoreaderClientCard[] =>
        rows.map((r) => ({
          id: String(r.id),
          external_id: String(r.external_id),
          word: String(r.word),
          language: String(r.language),
          language_locked: Boolean(r.language_locked),
          definition: typeof r.definition === "string" ? r.definition : null,
          definitions: Array.isArray(r.definitions)
            ? (r.definitions as KoreaderClientCard["definitions"])
            : [],
          phonetic: typeof r.phonetic === "string" ? r.phonetic : null,
          context: (r.context ?? null) as KoreaderClientCard["context"],
          book: typeof r.book === "string" ? r.book : null,
          looked_up_at: String(r.looked_up_at),
          source: typeof r.source === "string" && r.source.trim() ? r.source : "koreader",
        }))
      )
      .catch((err) => {
        if (isMissingRelationError(err)) return undefined;
        throw err;
      }),
  ]);

  if (unitStatesRes.error) throw unitStatesRes.error;
  if (effortRes.error) throw effortRes.error;
  if (activeRes.error) throw activeRes.error;
  if (settingsRes.error) throw settingsRes.error;
  if (docCursorsRes.error) throw docCursorsRes.error;

  const hasCloudData = Boolean(
    settingsRes.data ||
      (unitStatesRes.data && unitStatesRes.data.length > 0) ||
      allReviewRows.length > 0 ||
      activeRes.data ||
      (effortRes.data && effortRes.data.length > 0) ||
      allBloomRows.length > 0 ||
      allCompRows.length > 0 ||
      readingProgressOutcome.row ||
      customReadingsOutcome.rows.length > 0 ||
      askLogsOutcome.rows.length > 0 ||
      (docCursorsRes.data && docCursorsRes.data.length > 0) ||
      (koreaderCards !== undefined && koreaderCards.length > 0)
  );
  if (!hasCloudData) return null;

  const unitStates: Record<string, UnitStatus> = {};
  for (const row of unitStatesRes.data ?? []) {
    const unitId = typeof row.unit_id === "string" ? row.unit_id.trim() : "";
    if (!unitId || UNSAFE_SYNC_KEYS.has(unitId)) continue;
    unitStates[unitId] = row.status as UnitStatus;
  }

  const reviewStates: Record<string, ReviewState> = {};
  for (const row of allReviewRows) {
    const cleanItemId = typeof row.item_id === "string" ? row.item_id.trim() : "";
    if (!cleanItemId || UNSAFE_SYNC_KEYS.has(cleanItemId)) continue;
    reviewStates[cleanItemId] = mapDbReviewRowToState(row);
  }

  const dailyEffort = selectCloudDailyEffort(
    (effortRes.data ?? []) as DbDailyEffortRow[],
    now
  );

  const rawActiveRow = activeRes.data as {
    species_id?: string | null;
    stage?: number | null;
    effort_in_stage?: number | null;
    planted_at?: string | null;
    secondary_species_id?: string | null;
    secondary_stage?: number | null;
    secondary_effort_in_stage?: number | null;
    secondary_planted_at?: string | null;
  } | null;

  const primarySpecies: BotanicalSpeciesId =
    rawActiveRow?.species_id && isBotanicalSpeciesId(rawActiveRow.species_id)
      ? rawActiveRow.species_id
      : "sakura";
  const secondarySpecies =
    rawActiveRow?.secondary_species_id &&
    isBotanicalSpeciesId(rawActiveRow.secondary_species_id) &&
    BOTANICAL_SPECIES[rawActiveRow.secondary_species_id].language !==
      BOTANICAL_SPECIES[primarySpecies].language
      ? rawActiveRow.secondary_species_id
      : undefined;

  const gardenActive: GardenActiveState = {
    speciesId: primarySpecies,
    language: BOTANICAL_SPECIES[primarySpecies].language,
    stage: clampPlantStage(Number(rawActiveRow?.stage ?? 0)),
    ...(typeof rawActiveRow?.effort_in_stage === "number"
      ? { effortInStage: Math.max(0, rawActiveRow.effort_in_stage) }
      : {}),
    ...(typeof rawActiveRow?.planted_at === "string"
      ? { plantedAt: rawActiveRow.planted_at }
      : {}),
    ...(secondarySpecies ? { secondarySpeciesId: secondarySpecies } : {}),
    ...(typeof rawActiveRow?.secondary_stage === "number"
      ? { secondaryStage: clampPlantStage(rawActiveRow.secondary_stage) }
      : {}),
    ...(typeof rawActiveRow?.secondary_effort_in_stage === "number"
      ? { secondaryEffortInStage: Math.max(0, rawActiveRow.secondary_effort_in_stage) }
      : {}),
    ...(typeof rawActiveRow?.secondary_planted_at === "string"
      ? { secondaryPlantedAt: rawActiveRow.secondary_planted_at }
      : {}),
  };

  const gardenBlooms: GardenBloomEvent[] = allBloomRows
    .filter((r) => isBotanicalSpeciesId(String(r.species_id)))
    .map((r) => ({
      id: r.id as string,
      speciesId: r.species_id as BotanicalSpeciesId,
      language: r.language as Language,
      reason: r.reason as string,
      bloomedAt: r.bloomed_at as string,
      ...(typeof r.planted_at === "string" ? { plantedAt: r.planted_at } : {}),
    }));

  const compositions: CompositionEntry[] = allCompRows.map((r) => {
    const language = r.language as Language;
    return {
      id: r.id as string,
      language,
      prompt: r.prompt as string,
      essayText: r.essay_text as string,
      grading: sanitizeEssayGradingResult(r.grading, language),
      createdAt: r.created_at as string,
    };
  });

  const rawDocItems: StudyItem[] = [];
  let latestDocSyncIso: string | null = null;
  const sortedDocCursorRows = [...(docCursorsRes.data ?? [])].sort((a, b) => {
    const idA = typeof a.doc_id === "string" ? a.doc_id : "";
    const idB = typeof b.doc_id === "string" ? b.doc_id : "";
    return idA.localeCompare(idB);
  });
  for (const row of sortedDocCursorRows) {
    const raw = row.synced_block_hashes as { items?: unknown[] } | null;
    if (raw && !Array.isArray(raw) && Array.isArray(raw.items)) {
      rawDocItems.push(
        ...raw.items
          .filter(
            (i): i is StudyItem =>
              isValidDocSyncStudyItem(i) &&
              !isGrammarPatternVocabCard(i) &&
              !UNSAFE_SYNC_KEYS.has(i.id.trim()) &&
              !UNSAFE_SYNC_KEYS.has(i.unitId.trim())
          )
          .map(projectCleanDocSyncStudyItem)
      );
    }
    const syncedAt = row.last_synced_at as string | null;
    if (syncedAt && (!latestDocSyncIso || syncedAt > latestDocSyncIso)) {
      latestDocSyncIso = syncedAt;
    }
  }
  const extraItemsFromDocs = deduplicateExtractedDocItems(rawDocItems, SEED_STUDY_ITEMS);
  const readerVocabItems: StudyItem[] = [];

  let readingProgress: ReadingProgressState | undefined;
  let customReadings: GradedReadingItem[] | undefined;
  let customVideos: WatchVideoItem[] | undefined;
  if (readingProgressOutcome.available) {
    readingProgress = readingProgressOutcome.row
      ? sanitizeReadingProgress({
          completedIds: readingProgressOutcome.row.completed_ids,
          chapterProgress: readingProgressOutcome.row.chapter_progress,
          completedChapters: readingProgressOutcome.row.completed_chapters,
        })
      : sanitizeReadingProgress(null);
  }
  if (customReadingsOutcome.available) {
    const readings: GradedReadingItem[] = [];
    const videos: WatchVideoItem[] = [];
    for (const row of customReadingsOutcome.rows) {
      if (isReaderVocabRowPayload(row.payload)) {
        const cleanVocab = sanitizeReaderVocabItem(row.payload);
        if (cleanVocab) readerVocabItems.push(cleanVocab);
      } else if (isCustomWatchRowPayload(row.payload)) {
        const cleanVideo = sanitizeCustomWatchVideo(row.payload);
        if (cleanVideo) videos.push(cleanVideo);
      } else {
        const clean = sanitizeCustomReadingItem(row.payload);
        if (clean) readings.push(clean);
      }
    }
    customReadings = readings;
    customVideos = videos;
  }
  const extraItems: StudyItem[] = [...readerVocabItems, ...extraItemsFromDocs];

  const askLogs: AskLogEntry[] | undefined =
    askLogsOutcome.available && askLogsOutcome.rows.length > 0
      ? sanitizeAskLogs(
          askLogsOutcome.rows.map((r) => ({
            id: r.id,
            threadKey: r.thread_key,
            title: r.title,
            language: r.language,
            contextLabel: r.context_label,
            starred: r.starred,
            createdAt: r.created_at,
            updatedAt: r.updated_at,
            messages: r.messages,
          }))
        )
      : undefined;

  const decodedDefi =
    settingsRes.data?.defi_unlocked_lessons &&
    typeof settingsRes.data.defi_unlocked_lessons === "object"
      ? decodeDefiLessonsFromDb(settingsRes.data.defi_unlocked_lessons)
      : null;

  const decodedVocabPrep =
    settingsRes.data && "defi_vocab_prep_lessons" in settingsRes.data
      ? decodeDefiVocabPrepFromDb(settingsRes.data.defi_vocab_prep_lessons)
      : null;

  const decodedSaved =
    settingsRes.data && "saved_for_later" in settingsRes.data
      ? decodeSavedForLaterFromDb(settingsRes.data.saved_for_later)
      : null;

  const settings: UserSettings = {
    theme: (settingsRes.data?.theme as "dark" | "light") ?? "dark",
    uiLocale:
      settingsRes.data?.ui_locale === "pt" || settingsRes.data?.ui_locale === "en"
        ? settingsRes.data.ui_locale
        : "en",
    studyLanguages:
      settingsRes.data && "study_languages" in settingsRes.data
        ? sanitizeStudyLanguages(settingsRes.data.study_languages)
        : DEFAULT_STUDY_LANGUAGES,
    showAllLang: Boolean(settingsRes.data?.show_all_lang),
    koreaderSync:
      settingsRes.data && "koreader_sync_settings" in settingsRes.data
        ? sanitizeKoreaderSyncSettings(settingsRes.data.koreader_sync_settings)
        : DEFAULT_KOREADER_SYNC_SETTINGS,
    ...(() => {
      const rawKs = settingsRes.data?.koreader_sync_settings;
      const out: Partial<UserSettings> = {};
      if (rawKs && typeof rawKs === "object" && !Array.isArray(rawKs)) {
        if ("_orchard" in rawKs) {
          const orchard = sanitizeOrchardState((rawKs as { _orchard?: unknown })._orchard);
          if (Object.keys(orchard.active).length > 0 || orchard.harvests.length > 0) {
            out.orchard = orchard;
          }
        }
        if ("_gardenScaleVersion" in rawKs) {
          const v = (rawKs as { _gardenScaleVersion?: unknown })._gardenScaleVersion;
          if (typeof v === "number" && Number.isFinite(v) && v >= 1) {
            out.gardenScaleVersion = Math.floor(v);
          }
        }
        if ("_gardenWaitingQueue" in rawKs) {
          const q = sanitizeGardenWaitingQueue(
            (rawKs as { _gardenWaitingQueue?: unknown })._gardenWaitingQueue
          );
          if (q) {
            out.gardenWaitingQueue = q;
          }
        }
        if ("_devTimerStartedAt" in rawKs) {
          const v = (rawKs as { _devTimerStartedAt?: unknown })._devTimerStartedAt;
          if (typeof v === "string" && Number.isFinite(Date.parse(v))) {
            out.devTimerStartedAt = v;
          }
        }
        if ("_dailyPlantGrowth" in rawKs) {
          const g = sanitizeDailyPlantGrowth(
            (rawKs as { _dailyPlantGrowth?: unknown })._dailyPlantGrowth
          );
          if (g) {
            out.dailyPlantGrowth = g;
          }
        }
      }
      return out;
    })(),
    autoGuidedKanji: Boolean(settingsRes.data?.auto_guided_kanji),
    autoPlayAudio: Boolean(settingsRes.data?.auto_play_audio),
    tripModeStartedAt: (settingsRes.data?.trip_mode_started_at as string | null) ?? null,
    essayCredits: Number(settingsRes.data?.essay_credits ?? 1),
    essayNextCreditAt:
      (settingsRes.data?.essay_next_credit_at as string) ?? now.toISOString(),
    lastDocsSyncedAt: latestDocSyncIso,
    ...(decodedDefi
      ? {
          defiUnlockedLessons: decodedDefi.defiUnlockedLessons,
          defiSprintLessons: decodedDefi.defiSprintLessons,
        }
      : decodedVocabPrep?.hasPackedDefiState
        ? {
            defiUnlockedLessons: decodedVocabPrep.defiUnlockedLessons,
            defiSprintLessons: decodedVocabPrep.defiSprintLessons,
          }
        : {}),
    ...(decodedVocabPrep
      ? {
          defiVocabPrepLessons: decodedVocabPrep.defiVocabPrepLessons,
        }
      : {}),
    ...(decodedSaved
      ? {
          savedForLater: decodedSaved.savedForLater,
          skippedStudyCards: decodedSaved.skippedStudyCards,
          studyStreamLock: decodedSaved.studyStreamLock,
          pinnedStudyCards: decodedSaved.pinnedStudyCards,
          deskDrafts: decodedSaved.deskDrafts,
          deletedItemIds: decodedSaved.deletedItemIds,
          pinnedDeskItems: decodedSaved.pinnedDeskItems,
        }
      : {}),
    ...(settingsRes.data && "weekly_doc_sync" in settingsRes.data
      ? {
          weeklyDocSync: sanitizeWeeklyDocSyncSchedule(settingsRes.data.weekly_doc_sync),
        }
      : {}),
    ...(settingsRes.data && "study_calendar" in settingsRes.data
      ? {
          studyCalendar: sanitizeStudyCalendarLog(settingsRes.data.study_calendar),
        }
      : {}),
    ...(askLogs && askLogs.length > 0 ? { askLogs } : {}),
  };

  const state: NookStoreState = {
    unitStates,
    reviewStates,
    dailyEffort,
    gardenActive,
    gardenBlooms,
    compositions,
    settings,
    extraItems,
  };

  const docSyncCursors = normalizeDocSyncCursorRows(docCursorsRes.data);

  return createBackupPayload(state, now, {
    readingProgress,
    customReadings,
    customVideos,
    koreaderCards,
    docSyncCursors,
    askLogsComplete: askLogsOutcome.available,
  });
}

function normalizeDocSyncCursorRows(
  rows: ReadonlyArray<Record<string, unknown>> | null | undefined
): DocSyncCursorBackup[] {
  if (!rows || rows.length === 0) return [];
  const validDocKinds = new Set<DocSyncCursorKind>([
    "fr_teacher",
    "jp_teacher",
    "jp_personal",
    "fr_personal",
    "jp_archived",
  ]);
  const out: DocSyncCursorBackup[] = [];
  for (const r of rows) {
    if (
      r &&
      typeof r.doc_id === "string" &&
      r.doc_id.trim().length > 0 &&
      !UNSAFE_SYNC_KEYS.has(r.doc_id.trim()) &&
      typeof r.doc_kind === "string" &&
      validDocKinds.has(r.doc_kind as DocSyncCursorKind)
    ) {
      out.push({
        doc_id: r.doc_id.trim(),
        doc_kind: r.doc_kind as DocSyncCursorKind,
        synced_block_hashes: r.synced_block_hashes ?? [],
        last_synced_at: typeof r.last_synced_at === "string" ? r.last_synced_at : null,
      });
    }
  }
  out.sort((a, b) => a.doc_id.localeCompare(b.doc_id));
  return out;
}

export async function fetchDocSyncCursors(
  supabase: SupabaseClient,
  userId: string
): Promise<DocSyncCursorBackup[]> {
  const { data, error } = await supabase
    .from("doc_sync_cursors")
    .select("doc_id, doc_kind, synced_block_hashes, last_synced_at")
    .eq("user_id", userId);
  if (error) {
    if (isMissingRelationError(error)) return [];
    throw error;
  }
  return normalizeDocSyncCursorRows(data as ReadonlyArray<Record<string, unknown>> | null);
}

export async function fetchAllAskLogsForBackup(
  supabase: SupabaseClient,
  userId: string
): Promise<AskLogEntry[]> {
  try {
    const rows = await fetchAllPagedRows<Record<string, unknown>>((from, to) =>
      supabase
        .from("user_ask_logs")
        .select(
          "id, thread_key, title, language, context_label, starred, created_at, updated_at, messages"
        )
        .eq("user_id", userId)
        .order("updated_at", { ascending: false })
        .order("id", { ascending: false })
        .range(from, to)
    );
    if (rows.length === 0) return [];
    return (
      sanitizeAskLogs(
        rows.map((r) => ({
          id: r.id,
          threadKey: r.thread_key,
          title: r.title,
          language: r.language,
          contextLabel: r.context_label,
          starred: r.starred,
          createdAt: r.created_at,
          updatedAt: r.updated_at,
          messages: r.messages,
        }))
      ) ?? []
    );
  } catch (err) {
    if (isMissingRelationError(err)) return [];
    throw err;
  }
}

export async function listCloudDailyBackups(
  supabase: SupabaseClient,
  userId: string
): Promise<{ available: boolean; snapshots: CloudDailyBackupMeta[] }> {
  const { data, error } = await supabase
    .from("daily_backups")
    .select("backup_date, created_at, summary")
    .eq("user_id", userId)
    .order("backup_date", { ascending: false })
    .limit(DAILY_CLOUD_BACKUP_RETENTION_DAYS);

  if (error) {
    if (isMissingRelationError(error)) {
      return { available: false, snapshots: [] };
    }
    throw error;
  }

  const snapshots: CloudDailyBackupMeta[] = (data ?? []).map((row) => {
    const rawSummary = (row.summary ?? {}) as Record<string, unknown>;
    const savedAt =
      typeof row.created_at === "string" ? row.created_at : new Date().toISOString();
    return {
      date: String(row.backup_date),
      savedAt,
      summary: {
        exportedAt:
          typeof rawSummary.exportedAt === "string" ? rawSummary.exportedAt : savedAt,
        studiedUnitCount: Number(rawSummary.studiedUnitCount ?? 0) || 0,
        reviewCount: Number(rawSummary.reviewCount ?? 0) || 0,
        bloomCount: Number(rawSummary.bloomCount ?? 0) || 0,
        essayCount: Number(rawSummary.essayCount ?? 0) || 0,
      },
    };
  });

  return { available: true, snapshots };
}

export async function fetchCloudDailyBackupPayload(
  supabase: SupabaseClient,
  userId: string,
  backupDate: string
): Promise<NookBackupFile | null> {
  const { data, error } = await supabase
    .from("daily_backups")
    .select("payload")
    .eq("user_id", userId)
    .eq("backup_date", backupDate)
    .maybeSingle();

  if (error) {
    if (isMissingRelationError(error)) return null;
    throw error;
  }
  if (!data?.payload || typeof data.payload !== "object") return null;
  return data.payload as NookBackupFile;
}

export interface CloudDailyBackupSummary extends BackupSummary {
  contentHash?: string;
  lastEmailedHash?: string;
  emailedAt?: string;
}

export interface LatestCloudDailyBackupMeta {
  backupDate: string;
  summary: Record<string, unknown>;
  contentHash: string | null;
  lastEmailedHash: string | null;
}

export async function fetchLatestCloudDailyBackupMeta(
  supabase: SupabaseClient,
  userId: string
): Promise<LatestCloudDailyBackupMeta | null> {
  const { data, error } = await supabase
    .from("daily_backups")
    .select("backup_date, summary")
    .eq("user_id", userId)
    .order("backup_date", { ascending: false })
    .range(0, 0);

  if (error) {
    if (isMissingRelationError(error)) return null;
    throw error;
  }

  const row = Array.isArray(data) ? data[0] : data;
  if (!row || typeof row !== "object" || typeof row.backup_date !== "string") {
    return null;
  }

  const rawSummary =
    row.summary && typeof row.summary === "object" && !Array.isArray(row.summary)
      ? (row.summary as Record<string, unknown>)
      : {};

  return {
    backupDate: row.backup_date,
    summary: rawSummary,
    contentHash:
      typeof rawSummary.contentHash === "string" && rawSummary.contentHash.length > 0
        ? rawSummary.contentHash
        : null,
    lastEmailedHash:
      typeof rawSummary.lastEmailedHash === "string" && rawSummary.lastEmailedHash.length > 0
        ? rawSummary.lastEmailedHash
        : null,
  };
}

export async function markCloudDailyBackupEmailed(
  supabase: SupabaseClient,
  userId: string,
  backupDate: string,
  existingSummary: Record<string, unknown>,
  emailedHash: string,
  now: Date = new Date()
): Promise<void> {
  const { error } = await supabase
    .from("daily_backups")
    .update({
      summary: {
        ...existingSummary,
        lastEmailedHash: emailedHash,
        emailedAt: now.toISOString(),
      },
    })
    .eq("user_id", userId)
    .eq("backup_date", backupDate);
  if (error && !isMissingRelationError(error)) {
    throw error;
  }
}

export async function upsertCloudDailyBackup(
  supabase: SupabaseClient,
  userId: string,
  backupDate: string,
  payload: NookBackupFile,
  summary: CloudDailyBackupSummary,
  now: Date = new Date()
): Promise<void> {
  const { error } = await supabase.from("daily_backups").upsert(
    {
      user_id: userId,
      backup_date: backupDate,
      payload,
      summary,
      created_at: now.toISOString(),
    },
    { onConflict: "user_id,backup_date" }
  );
  if (error) throw error;

  // Prune rolling snapshots so exactly DAILY_CLOUD_BACKUP_RETENTION_DAYS dates remain
  // (D-29 through D), matching the newest-30 list shown in Settings.
  const cutoff = new Date(
    now.getTime() - DAILY_CLOUD_BACKUP_RETENTION_DAYS * 24 * 60 * 60 * 1000
  );
  const cutoffDate = todayIsoDate(cutoff, NOOK_TIMEZONE);
  const { error: pruneError } = await supabase
    .from("daily_backups")
    .delete()
    .eq("user_id", userId)
    .lte("backup_date", cutoffDate);
  if (pruneError && !isMissingRelationError(pruneError)) {
    throw pruneError;
  }
}

