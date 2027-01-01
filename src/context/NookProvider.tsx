"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type { SupabaseClient } from "@supabase/supabase-js";
import { trimAskLogsForLocalCache } from "@/lib/ask-logs";
import {
  applyTranslatedOverrideToCustomOverrides,
  buildManualEditedCustomOverrides,
  buildOverrideTranslationKey,
  claimOverrideTranslationKey,
  releaseOverrideTranslationKey,
} from "@/lib/card-pt-translate";
import { normalizeClozeStudyItem } from "@/lib/cloze-normalize";
import {
  computeWatchResumeStartSec,
  toWatchProgressAtKey,
  toWatchProgressDurKey,
  toWatchProgressTimeKey,
} from "@/lib/watch-subtitles";
import { retireCompetingActiveUnits } from "@/lib/unit-limits";
import {
  writeCounterClozeProgress,
  type CounterClozeProgress,
} from "@/data/jp-counters";
import { BUNDLED_READER_VOCAB_ITEMS } from "@/data/bundled-reader-vocab";
import {
  CURRICULUM_UNITS,
  INITIAL_GARDEN_BLOOMS,
  INITIAL_UNIT_STATES,
  SEED_STUDY_ITEMS,
} from "@/data/curriculum-seed";
import {
  buildStudyQueueDetailed,
  canStartTomorrowEarly,
  createInitialReviewState,
  DAY_GRACE_CUTOFF_HOUR_BRT,
  detectAutoPausePlan,
  getBrasiliaHour,
  getDefiSubLessonMasteryStats,
  getUnitMasteryStats,
  getWeakSpots,
  gradeBinaryReview,
  hydrateCard,
  isAiOnlyExerciseType,
  isMaintenanceLessonMastered,
  isNewStudyItem,
  isStudyStreamExcludedType,
  previousIsoDate,
  resolveActiveStudyQueue,
  resolveEffectiveStudyDate,
  resolveTripModeStartTimestamp,
  selectCappedNewQueue,
  shiftReviewsByDuration,
  shiftReviewsForTripResume,
  studyDateForTimestamp,
  todayIsoDate,
  tomorrowIsoDate,
  type AutoPausePlan,
  type WeakSpotEntry,
} from "@/lib/fsrs";
import {
  applyStudyEffort,
  BOTANICAL_SPECIES,
  clampPlantStage,
  GARDEN_SCALE_VERSION,
  getActiveGardenPlants,
  getExerciseEffortPoints,
  getLanguageWateringMultiplier,
  getMilestoneSpecies,
  getStudiedLanguages,
  isBotanicalSpeciesId,
  isCompletedChatEntry,
  MAX_PLANT_STAGE,
  mergeDailyPlantGrowthRecords,
  migrateGardenScaleToV2,
  revertDailyPlantGrowthAfterUndo,
  sanitizeDailyPlantGrowth,
  sanitizeGardenWaitingQueue,
  shouldAwardCompositionMilestoneBloom,
  startOfIsoWeekIsoDate,
  WEEKLY_CHAT_GOAL,
  WEEKLY_READ_GOAL,
  WEEKLY_WATCH_GOAL,
  type DailyPlantGrowthRecord,
  type StageGrowthEntry,
} from "@/lib/garden";
import {
  isBirthdayToday,
  sanitizeBirthdayMonthDay,
  type BirthdayMonthDay,
} from "@/lib/birthday";
import { getSignedMnnKaiwaUrl } from "@/lib/audio/kaiwa-storage";
import {
  enqueueOfflineMutation,
  listOfflineMutations,
  nextMutationSeq,
  OFFLINE_SYNC_LOCK_NAME,
  removeOfflineMutation,
  type OfflineMutation,
  type SavedForLaterPackedField,
} from "@/lib/storage/offline-queue";
import type { DocSyncCursorBackup } from "@/lib/backup";
import {
  clearDailyBackupSnapshots,
  saveDailyBackupSnapshot,
} from "@/lib/storage/daily-backups";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import {
  createUuid,
  fetchAllAskLogsForBackup,
  fetchDocSyncCursors,
  isPermanentSyncError,
  loadOrBootstrapCloudState,
  mergeCatalogItems,
  mergeCatalogUnits,
  replayOfflineMutation,
  syncRestoredBackupToCloud,
  type LocalReadingSnapshot,
} from "@/lib/supabase/sync";
import { normalizeCardDefinition } from "@/lib/typography";
import {
  buildCurriculumVocabIndex,
  deduplicateExtractedDocItems,
  isGrammarPatternVocabCard,
  isWordInCurriculumIndex,
} from "@/lib/vocab-filter";
import { WATCH_RESUME_STORAGE_KEY } from "@/lib/watch-subtitles";
import {
  LISTEN_SNOOZE_MS,
  readStudyTogglePrefs,
  resolveOnlineFirstActive,
  resolveQuickModeActive,
  resolveWriteFirstActive,
  SPEAK_SNOOZE_MS,
  writeStudyTogglePrefs,
} from "@/lib/study-prefs";
import {
  clearStudyCalendarAutoPausedDays,
  DEV_AWAY_TIMEOUT_SECONDS,
  getOrCreateStudyDeviceId,
  MAX_DEV_SESSION_SECONDS,
  mergeStudyCalendarLogs,
  MIN_DEV_SESSION_SECONDS,
  recordStudyCalendarActivity,
  recordStudyCalendarAutoPausedDays,
  recordStudyCalendarDevDuration,
  recordStudyCalendarDuration,
  recordStudyCalendarEffort,
  recordStudyCalendarTripDays,
  removeStudyCalendarActivity,
  sanitizeStudyCalendarLog,
} from "@/lib/study-calendar";
import {
  addSavedForLaterForDate,
  applySkippedStudyCardsDelta,
  applyStudyStreamLock,
  areStudyStreamLocksEqual,
  clearLegacySavedForLaterIds,
  getActiveSavedForLaterIds,
  getActiveSkippedStudyCards,
  getStudyStreamLockTimestamp,
  isLanguageNewCardsLocked,
  isStudyFilterNewCardsFullyLocked,
  mergeStudyStreamLocks,
  readLegacySavedForLaterIds,
  readLocalPinnedStudyCards,
  removePinnedDeskItemState,
  removeSavedForLaterForDate,
  sanitizeDeletedItemIds,
  sanitizePinnedStudyCards,
  sanitizeStudyStreamLock,
  togglePinnedDeskItemState,
  writeLocalPinnedStudyCards,
  type SkippedStudyCardsDelta,
} from "@/lib/saved-for-later";
import {
  buildDefiItemStatusMap,
  buildLockedDefiItemIdSet,
  computeDefiSubLessonModeChange,
  computeDefiSubLessonToggle,
  findDefiSubLessonForItem,
  getDefiSubLessonStatus,
  isDefiUnitId,
} from "@/lib/defi-lessons";
import { readCustomReadings, writeCustomReadings } from "@/lib/custom-readings";
import type { WatchVideoItem } from "@/data/watch-videos";
import {
  readCustomWatchVideos,
  toWatchCompletedId,
  writeCustomWatchVideos,
} from "@/lib/custom-videos";
import {
  DEFAULT_READING_PROGRESS,
  readReadingProgress,
  writeReadingProgress,
  type ReadingProgressState,
} from "@/lib/reading-progress";
import {
  applyRepUndo,
  shouldClearRepUndoAfterSync,
  type RepUndoSnapshot,
} from "@/lib/undo";
import {
  areStudyItemPtOverlaysLoaded,
  loadStudyItemPtOverlays,
  localizeStudyItem,
  localizeUnit,
} from "@/i18n/localize";
import {
  applyOrchardRightAnswer,
  getOrchardPlant,
  harvestAndPlantOrchardFruit,
  MAX_ORCHARD_STAGE,
  resolveOrchardLanguageFromTag,
} from "@/lib/orchard";
import {
  DEFAULT_KOREADER_SYNC_SETTINGS,
  DEFAULT_STUDY_LANGUAGES,
  sanitizeKoreaderSyncSettings,
  sanitizeStudyLanguages,
} from "@/lib/language-settings";
import {
  CLASS_NOTES_WEAVE_EVERY_N_CARDS,
  computeAutoAdjustedDailyNewBudgets,
  isClassNotesStudyItem,
  isKoreaderStudyItem,
  isReaderVocabStudyItem,
  koreaderCardMatchesCoreLanguage,
  partitionClassNotesStudyItems,
  partitionKoreaderStudyItems,
  partitionReaderVocabStudyItems,
  READER_VOCAB_UNIT_ID,
  sprinkleKoreaderItems,
  type KoreaderClientCard,
} from "@/lib/koreader-study";
import { sanitizeChatDraftSlot, sanitizeDeskDrafts } from "@/lib/desk-drafts";
import type { GradedReadingItem } from "@/data/graded-reading-types";
import type {
  AskLogEntry,
  BotanicalSpeciesId,
  ChatDraftEntry,
  CompositionEntry,
  CurriculumUnit,
  DeskDraftsState,
  EssayGradingResult,
  GardenActiveState,
  GardenBloomEvent,
  KoreaderSyncSettings,
  Language,
  DeskPinKind,
  LanguageFilter,
  NookStoreState,
  OrchardLanguage,
  OrchardSpeciesId,
  ReviewState,
  SkippedStudyCardEntry,
  StudyLanguageMode,
  StudyStreamLockState,
  UnitStatus,
  StudyItem,
  StudyTimeCategory,
  UiLocale,
  UserSettings,
  VocabPayload,
  WeeklyDocSyncSchedule,
} from "@/types/nook";

const STORAGE_KEY = "nook_v1_state";
const DAILY_PLANT_GROWTH_KEY = "nook_daily_plant_growth_v1";
const DAILY_NEW_CARDS_KEY = "nook_daily_new_cards_v1";
const DAILY_NEW_POOL_STORAGE_KEY = "nook_daily_new_pool_v1";
const LAST_REP_UNDO_KEY = "nook_last_rep_undo_v1";
const AUTO_PAUSE_DISMISSED_KEY = "nook_auto_pause_dismissed_date_v1";
const KOREADER_CARDS_CACHE_KEY = "nook_koreader_cards_v1";
const LAST_CLOUD_USER_KEY = "nook_cloud_user_v1";
const WEEKLY_AWARDED_ACTIVITIES_KEY = "nook_weekly_awarded_activities_v1";
const STAGE_GROWTH_SEEN_KEY = "nook_stage_growth_seen_v1";
const PENDING_GARDEN_MIG_STORAGE_KEY = "nook_pending_garden_mig_v4";
const STATIC_SEED_ISO = "2026-11-28T12:00:00Z";

const PER_USER_LOCAL_STORAGE_KEYS = [
  "nook_ai_status_cache_v1",
  KOREADER_CARDS_CACHE_KEY,
  STORAGE_KEY,
  DAILY_PLANT_GROWTH_KEY,
  STAGE_GROWTH_SEEN_KEY,
  DAILY_NEW_CARDS_KEY,
  DAILY_NEW_POOL_STORAGE_KEY,
  LAST_REP_UNDO_KEY,
  AUTO_PAUSE_DISMISSED_KEY,
  WEEKLY_AWARDED_ACTIVITIES_KEY,
  PENDING_GARDEN_MIG_STORAGE_KEY,
  "nook_pinned_study_cards_v1",
  "nook_reading_progress_v1",
  "nook_custom_readings_v1",
  "nook_custom_videos_v1",
  WATCH_RESUME_STORAGE_KEY,
  "nook_skipped_until_v1",
  "nook_essay_draft_JP",
  "nook_essay_draft_FR",
  "nook_essay_draft_JP_updated_at",
  "nook_essay_draft_FR_updated_at",
  "nook_chat_draft_JP",
  "nook_chat_draft_FR",
  "nook_study_input_drafts_v1",
  "nook_reading_lookup_cache_v3",
  "nook_counter_cloze_progress_v1",
  "nook_ask_logs_cloud_synced_v1",
] as const;

export type DailyNewCardKind = "regular" | "classNotes" | "koreader";

export interface DailyNewCardsTracker {
  date: string;
  regular: number;
  classNotes?: number;
  koreader: number;
}

export function reconcileDailyNewCardsAfterUndo(params: {
  current: DailyNewCardsTracker;
  restoredActiveDate: string;
  revertedCalendar?: UserSettings["studyCalendar"];
  incrementedNewCard?: { date: string; kind: DailyNewCardKind } | null;
}): DailyNewCardsTracker | null {
  const { current, restoredActiveDate, revertedCalendar, incrementedNewCard } = params;
  if (current.date !== restoredActiveDate) {
    const dayNew =
      revertedCalendar && Object.hasOwn(revertedCalendar, restoredActiveDate)
        ? revertedCalendar[restoredActiveDate]?.newCards
        : undefined;
    const restoredNotes = Math.max(0, Math.floor(dayNew?.classNotes ?? 0));
    return {
      date: restoredActiveDate,
      regular: Math.max(0, Math.floor(dayNew?.regular ?? 0)),
      ...(restoredNotes > 0 ? { classNotes: restoredNotes } : {}),
      koreader: Math.max(0, Math.floor(dayNew?.koreader ?? 0)),
    };
  }
  if (incrementedNewCard && current.date === incrementedNewCard.date) {
    const prevVal = current[incrementedNewCard.kind] ?? 0;
    return {
      ...current,
      [incrementedNewCard.kind]: Math.max(0, prevVal - 1),
    };
  }
  return null;
}

export function normalizeGraceRolloverForRepUndo(
  prev: NookStoreState,
  next: NookStoreState,
  now: Date
): NookStoreState {
  const expectedActiveDate = resolveEffectiveStudyDate(prev.dailyEffort, now);
  if (
    prev.dailyEffort.studyDate < expectedActiveDate &&
    next.dailyEffort.studyDate === expectedActiveDate &&
    next.dailyEffort.effortPoints === 0 &&
    !next.dailyEffort.dailyStageAwarded
  ) {
    const syncedPrevDay =
      next.settings.studyCalendar &&
      Object.hasOwn(next.settings.studyCalendar, prev.dailyEffort.studyDate)
        ? next.settings.studyCalendar[prev.dailyEffort.studyDate]
        : undefined;
    if (
      (syncedPrevDay?.effortPoints ?? 0) === prev.dailyEffort.effortPoints &&
      Boolean(syncedPrevDay?.dailyGoalReached) === Boolean(prev.dailyEffort.dailyStageAwarded)
    ) {
      return { ...next, dailyEffort: prev.dailyEffort };
    }
  }
  return next;
}

export function isHydratedGraceYesterdayUndo(params: {
  undoDate: string | undefined;
  dailyEffort: NookStoreState["dailyEffort"];
  studyCalendar: UserSettings["studyCalendar"];
  now: Date;
}): boolean {
  const { undoDate, dailyEffort, studyCalendar, now } = params;
  if (getBrasiliaHour(now) >= DAY_GRACE_CUTOFF_HOUR_BRT) return false;
  const yesterday = previousIsoDate(now);
  if (undoDate !== yesterday) return false;
  if (dailyEffort.studyDate === yesterday && Boolean(dailyEffort.dailyStageAwarded)) {
    return true;
  }
  const calendarToday = todayIsoDate(now);
  return (
    dailyEffort.studyDate === calendarToday &&
    dailyEffort.effortPoints === 0 &&
    !dailyEffort.dailyStageAwarded &&
    Boolean(studyCalendar?.[yesterday]?.dailyGoalReached)
  );
}

export function isRepUndoSnapshotValidForNow(params: {
  snap: Pick<RepUndoSnapshot, "prevDailyEffort" | "createdAtMs">;
  dailyEffort: NookStoreState["dailyEffort"];
  studyCalendar: UserSettings["studyCalendar"];
  now: Date;
}): boolean {
  const { snap, dailyEffort, studyCalendar, now } = params;
  const snapDate = resolveEffectiveStudyDate(snap.prevDailyEffort, new Date(snap.createdAtMs));
  const activeStudyDate = resolveEffectiveStudyDate(dailyEffort, now);
  if (snapDate === activeStudyDate) return true;
  return isHydratedGraceYesterdayUndo({
    undoDate: snapDate,
    dailyEffort,
    studyCalendar,
    now,
  });
}

export function resolveRevertDailyQueueCompleteTarget(
  prev: Pick<NookStoreState, "dailyEffort" | "settings">,
  now: Date,
  lastQueueCompletedDate?: string | null
): { targetDate: string; nextDailyEffort: NookStoreState["dailyEffort"] } | null {
  const today = resolveEffectiveStudyDate(prev.dailyEffort, now);
  const yesterday = previousIsoDate(now);
  const calendarToday = todayIsoDate(now);
  const inGraceWindow = getBrasiliaHour(now) < DAY_GRACE_CUTOFF_HOUR_BRT;
  const completedYesterdayHere = lastQueueCompletedDate === yesterday;
  const inGraceYesterdayDirect =
    inGraceWindow &&
    completedYesterdayHere &&
    prev.dailyEffort.studyDate === yesterday &&
    Boolean(prev.dailyEffort.dailyStageAwarded);
  const inGraceYesterdayRolledOver =
    inGraceWindow &&
    completedYesterdayHere &&
    prev.dailyEffort.studyDate === calendarToday &&
    prev.dailyEffort.effortPoints === 0 &&
    !prev.dailyEffort.dailyStageAwarded &&
    Boolean(prev.settings.studyCalendar?.[yesterday]?.dailyGoalReached);

  if (inGraceYesterdayDirect) {
    return {
      targetDate: yesterday,
      nextDailyEffort: {
        ...prev.dailyEffort,
        dailyStageAwarded: false,
      },
    };
  }
  if (inGraceYesterdayRolledOver) {
    const yesterdayEffort = Math.max(
      0,
      Math.floor(prev.settings.studyCalendar?.[yesterday]?.effortPoints ?? 0)
    );
    return {
      targetDate: yesterday,
      nextDailyEffort: {
        studyDate: yesterday,
        effortPoints: yesterdayEffort,
        dailyStageAwarded: false,
      },
    };
  }
  if (
    prev.dailyEffort.studyDate !== today ||
    !prev.dailyEffort.dailyStageAwarded ||
    (lastQueueCompletedDate !== undefined && lastQueueCompletedDate !== today)
  ) {
    return null;
  }
  return {
    targetDate: today,
    nextDailyEffort: {
      ...prev.dailyEffort,
      dailyStageAwarded: false,
    },
  };
}

function hasCalendarActivityInWeek(
  calendar: UserSettings["studyCalendar"],
  weekStart: string,
  today: string,
  entryId: string
): boolean {
  if (!calendar) return false;
  for (const [dateKey, day] of Object.entries(calendar)) {
    if (dateKey < weekStart || dateKey > today) continue;
    if (day?.activities?.some((a) => a.id === entryId)) {
      return true;
    }
  }
  return false;
}

export function readWeeklyAwardedSet(weekStart: string, userId: string | null = null): Set<string> {
  if (typeof window === "undefined") return new Set();
  try {
    const raw = window.localStorage.getItem(WEEKLY_AWARDED_ACTIVITIES_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw) as { userId?: unknown; weekStart?: unknown; ids?: unknown };
    if (parsed?.weekStart !== weekStart || !Array.isArray(parsed.ids)) return new Set();
    const storedUserId = typeof parsed.userId === "string" ? parsed.userId : null;
    if (storedUserId !== userId) return new Set();
    return new Set(parsed.ids.filter((id): id is string => typeof id === "string"));
  } catch {
    return new Set();
  }
}

export function writeWeeklyAwardedSet(
  weekStart: string,
  ids: Set<string>,
  userId: string | null = null
): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      WEEKLY_AWARDED_ACTIVITIES_KEY,
      JSON.stringify({ userId, weekStart, ids: Array.from(ids) })
    );
  } catch {
    // Ignore storage write errors
  }
}

export function clearMismatchedWeeklyAwardedSet(expectedUserId: string): void {
  if (typeof window === "undefined") return;
  try {
    const raw = window.localStorage.getItem(WEEKLY_AWARDED_ACTIVITIES_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw) as { userId?: unknown };
    const storedUserId = typeof parsed?.userId === "string" ? parsed.userId : null;
    if (storedUserId !== expectedUserId) {
      window.localStorage.removeItem(WEEKLY_AWARDED_ACTIVITIES_KEY);
    }
  } catch {
    try {
      window.localStorage.removeItem(WEEKLY_AWARDED_ACTIVITIES_KEY);
    } catch {
      // Ignore storage removal errors
    }
  }
}

export function countWeeklyChatAwardSlotsUnion(
  compositions: CompositionEntry[],
  awardedIds: ReadonlySet<string>,
  weekStart: string,
  today: string
): number {
  const ids = new Set<string>();
  for (const id of awardedIds) {
    if (id.startsWith("chat:")) ids.add(id);
  }
  for (const comp of compositions) {
    if (!isCompletedChatEntry(comp)) continue;
    const ts = new Date(comp.createdAt);
    if (Number.isNaN(ts.getTime())) continue;
    const compDate = studyDateForTimestamp(ts);
    if (compDate >= weekStart && compDate <= today) {
      ids.add(`chat:${comp.id}`);
    }
  }
  return ids.size;
}

export function sanitizeHydratedGardenActive(
  raw: unknown,
  fallback: GardenActiveState
): GardenActiveState {
  if (typeof raw !== "object" || raw === null || Array.isArray(raw)) {
    return { ...fallback };
  }
  const obj = raw as Record<string, unknown>;
  const speciesId =
    typeof obj.speciesId === "string" && isBotanicalSpeciesId(obj.speciesId)
      ? obj.speciesId
      : null;
  if (!speciesId) {
    return { ...fallback };
  }
  const primaryLang = BOTANICAL_SPECIES[speciesId].language;
  const secondarySpeciesId =
    typeof obj.secondarySpeciesId === "string" &&
    isBotanicalSpeciesId(obj.secondarySpeciesId) &&
    BOTANICAL_SPECIES[obj.secondarySpeciesId].language !== primaryLang
      ? obj.secondarySpeciesId
      : undefined;
  const stage =
    typeof obj.stage === "number" && Number.isFinite(obj.stage) ? clampPlantStage(obj.stage) : 0;
  const effortInStage =
    typeof obj.effortInStage === "number" && Number.isFinite(obj.effortInStage)
      ? Math.max(0, Math.floor(obj.effortInStage))
      : undefined;
  const plantedAt =
    typeof obj.plantedAt === "string" && obj.plantedAt.trim() ? obj.plantedAt : undefined;
  const secondaryStage =
    typeof obj.secondaryStage === "number" && Number.isFinite(obj.secondaryStage)
      ? clampPlantStage(obj.secondaryStage)
      : undefined;
  const secondaryEffortInStage =
    typeof obj.secondaryEffortInStage === "number" &&
    Number.isFinite(obj.secondaryEffortInStage)
      ? Math.max(0, Math.floor(obj.secondaryEffortInStage))
      : undefined;
  const secondaryPlantedAt =
    typeof obj.secondaryPlantedAt === "string" && obj.secondaryPlantedAt.trim()
      ? obj.secondaryPlantedAt
      : undefined;
  return {
    speciesId,
    language: primaryLang,
    stage,
    ...(effortInStage !== undefined ? { effortInStage } : {}),
    ...(plantedAt ? { plantedAt } : {}),
    ...(secondarySpeciesId ? { secondarySpeciesId } : {}),
    ...(secondaryStage !== undefined ? { secondaryStage } : {}),
    ...(secondaryEffortInStage !== undefined ? { secondaryEffortInStage } : {}),
    ...(secondaryPlantedAt ? { secondaryPlantedAt } : {}),
  };
}

function persistStateToLocalStorage(snapshot: NookStoreState): void {
  if (typeof window === "undefined") return;
  try {
    const stateForCache: NookStoreState = snapshot.settings.askLogs
      ? {
          ...snapshot,
          settings: {
            ...snapshot.settings,
            askLogs: trimAskLogsForLocalCache(snapshot.settings.askLogs),
          },
        }
      : snapshot;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(stateForCache));
  } catch {
    // Ignore quota errors
  }
}

function seedInactiveWeakSpotsForMaintenance(
  reviewStates: Record<string, ReviewState>,
  items: StudyItem[],
  prevUnitStates: Record<string, UnitStatus>,
  nextUnitStates: Record<string, UnitStatus>,
  prevSettings: UserSettings,
  nextSettings: UserSettings
): { reviewStates: Record<string, ReviewState>; updated: ReviewState[] } {
  const prevDefiMap = buildDefiItemStatusMap(
    items,
    prevUnitStates,
    prevSettings.defiUnlockedLessons,
    prevSettings.defiSprintLessons,
    prevSettings.defiVocabPrepLessons
  );
  const nextDefiMap = buildDefiItemStatusMap(
    items,
    nextUnitStates,
    nextSettings.defiUnlockedLessons,
    nextSettings.defiSprintLessons,
    nextSettings.defiVocabPrepLessons
  );
  let nextReviews: Record<string, ReviewState> | null = null;
  const updated: ReviewState[] = [];
  for (const item of items) {
    if (isKoreaderStudyItem(item) || isReaderVocabStudyItem(item) || isClassNotesStudyItem(item)) {
      continue;
    }
    const rev = Object.hasOwn(reviewStates, item.id) ? reviewStates[item.id] : undefined;
    if (!rev || rev.weakSpot !== undefined || rev.lapseCount <= 0) continue;
    const prevUnit = Object.hasOwn(prevUnitStates, item.unitId)
      ? prevUnitStates[item.unitId]
      : undefined;
    const nextUnit = Object.hasOwn(nextUnitStates, item.unitId)
      ? nextUnitStates[item.unitId]
      : undefined;
    const prevStatus = prevDefiMap.get(item.id) ?? prevUnit ?? "locked";
    const nextStatus = nextDefiMap.get(item.id) ?? nextUnit ?? "locked";
    if ((prevStatus === "sprint" || prevStatus === "vocab_prep") && nextStatus === "maintenance") {
      if (!nextReviews) nextReviews = { ...reviewStates };
      const seeded: ReviewState = {
        ...rev,
        weakSpot: {
          active: false,
          recurring: false,
          missCount: 0,
          entryCount: 0,
          rightStreak: 0,
          enteredAt: null,
        },
      };
      nextReviews[item.id] = seeded;
      updated.push(seeded);
    }
  }
  return { reviewStates: nextReviews ?? reviewStates, updated };
}

function readCachedCloudUser(): CloudUserInfo | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(LAST_CLOUD_USER_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { id?: unknown; email?: unknown };
    if (typeof parsed.id === "string" && parsed.id.trim().length > 0) {
      return {
        id: parsed.id,
        email: typeof parsed.email === "string" ? parsed.email : null,
      };
    }
  } catch {
    // Ignore storage read/parse errors
  }
  return null;
}

function writeCachedCloudUser(info: CloudUserInfo): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(LAST_CLOUD_USER_KEY, JSON.stringify(info));
  } catch {
    // Ignore storage write errors
  }
}

function clearCachedCloudUser(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(LAST_CLOUD_USER_KEY);
  } catch {
    // Ignore storage write errors
  }
}

export type DailyPlantGrowths = Partial<
  Record<Language, { fromStage: number; toStage: number }>
>;

export interface CloudUserInfo {
  id: string;
  email: string | null;
}

export type CloudSyncStatus = "local" | "syncing" | "synced" | "offline" | "error";

function applyWeeklyCreditAccrual(current: NookStoreState, nowMs: number): NookStoreState {
  const nextAt = new Date(current.settings.essayNextCreditAt).getTime();
  if (Number.isNaN(nextAt) || nowMs < nextAt) return current;
  const weekMs = 7 * 24 * 60 * 60 * 1000;
  const earned = Math.floor((nowMs - nextAt) / weekMs) + 1;
  const nextScheduled = new Date(nextAt + earned * weekMs).toISOString();
  return {
    ...current,
    settings: {
      ...current.settings,
      essayCredits: current.settings.essayCredits + earned,
      essayNextCreditAt: nextScheduled,
    },
  };
}

/**
 * Clean real starting state:
 * - Preserves all checkboxed completed/active lessons (MNN L1–L33, BKB L1–L16, Défi 2–3 U6)
 * - Clean empty Garden (Stage 0 Seed, 0 demo blooms)
 * - Clean Weak Spots (0 fake seeded lapses)
 * - Clean Essays archive (0 fake demo essays, 1 fresh weekly essay credit ready)
 */
export function buildDefaultState(
  referenceDate: Date = new Date(STATIC_SEED_ISO)
): NookStoreState {
  const now = referenceDate;
  const nextWeek = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000).toISOString();

  const reviewStates: Record<string, ReviewState> = {};
  for (const item of SEED_STUDY_ITEMS) {
    const unitStatus = INITIAL_UNIT_STATES[item.unitId] ?? "locked";
    if (unitStatus === "maintenance") {
      reviewStates[item.id] = createInitialReviewState(item.id, {
        isBacklogTrickle: true,
        now,
      });
    }
  }

  return {
    unitStates: { ...INITIAL_UNIT_STATES },
    reviewStates,
    dailyEffort: {
      studyDate: resolveEffectiveStudyDate(null, now),
      effortPoints: 0,
      dailyStageAwarded: false,
    },
    gardenActive: {
      speciesId: "camellia",
      language: "JP",
      stage: 0,
      secondaryStage: 0,
    },
    gardenBlooms: [...INITIAL_GARDEN_BLOOMS],
    compositions: [],
    settings: {
      theme: "dark",
      uiLocale: "en",
      studyLanguages: DEFAULT_STUDY_LANGUAGES,
      showAllLang: true,
      koreaderSync: {
        enabled: DEFAULT_KOREADER_SYNC_SETTINGS.enabled,
        languages: [...DEFAULT_KOREADER_SYNC_SETTINGS.languages],
      },
      gardenScaleVersion: GARDEN_SCALE_VERSION,
      autoGuidedKanji: true,
      autoPlayAudio: false,
      tripModeStartedAt: null,
      essayCredits: 1,
      essayNextCreditAt: nextWeek,
      lastDocsSyncedAt: null,
    },
    extraItems: [],
  };
}

export interface PendingWeeklyGardenBoost {
  kind: "read" | "watch" | "chat" | "essay";
  language: Language;
  speciesId: BotanicalSpeciesId;
  fromStage: number;
  stage: number;
  effortInStage: number;
}

interface NookContextValue {
  state: NookStoreState;
  hydrated: boolean;
  hasLocalCache: boolean;
  uiLocale: UiLocale;
  setUiLocale: (locale: UiLocale) => void;
  nowMs: number;
  units: CurriculumUnit[];
  allItems: StudyItem[];
  langFilter: LanguageFilter;
  setLangFilter: (f: LanguageFilter) => void;
  studiedLanguages: Language[];
  canSpeak: boolean;
  speakSnoozedUntil: number | null;
  snoozeSpeakOneHour: () => void;
  resumeSpeak: () => void;
  canListen: boolean;
  listenSnoozedUntil: number | null;
  snoozeListenOneHour: () => void;
  resumeListen: () => void;
  quickMode: boolean;
  toggleQuickMode: () => void;
  setQuickMode: (active: boolean) => void;
  onlineFirstMode: boolean;
  setOnlineFirstMode: (active: boolean) => void;
  writeFirstMode: boolean;
  setWriteFirstMode: (active: boolean) => void;
  focusUnitId: string | null;
  setFocusUnitId: (unitId: string | null) => void;
  dayCompleteVisible: boolean;
  setDayCompleteVisible: (visible: boolean) => void;
  pendingSpecialBlooms: GardenBloomEvent[];
  dismissSpecialBloom: () => void;
  pendingWeeklyBoost: PendingWeeklyGardenBoost | null;
  dismissWeeklyBoost: () => void;
  todayPlantGrowths: DailyPlantGrowths;
  markStageGrowthSeen: (entries: StageGrowthEntry[], studyDate: string) => void;
  dismissDayCompleteAndPlant: (
    choice?: BotanicalSpeciesId,
    secondaryChoice?: BotanicalSpeciesId
  ) => void;
  markDailyQueueComplete: () => void;
  revertDailyQueueComplete: () => void;
  startTomorrowEarly: (options?: { queueEmpty?: boolean }) => string | null;
  setStarterGardenSeeds: (
    jpSpecies: BotanicalSpeciesId,
    frSpecies: BotanicalSpeciesId
  ) => void;
  recordStudyTime: (
    category: StudyTimeCategory,
    secondsDelta: number,
    dateKey?: string,
    expectedUserId?: string | null,
    options?: { allowPreDevFlush?: boolean }
  ) => void;
  studyQueue: StudyItem[];
  waitingLearnAheadQueue: StudyItem[];
  otherLanguageQueue: StudyItem[];
  snoozedAudioPending: {
    speak: number;
    listen: number;
    otherLang: boolean;
    anyLang: boolean;
    afterGradeCurrent: boolean;
    afterGradeOther: boolean;
    afterSavedGradeCurrentIds: Set<string>;
    afterSavedGradeOtherIds: Set<string>;
  };
  deletingLastCardBackfills: boolean;
  deletingSavedCardBackfillIds: Set<string>;
  deletingLastCardBackfillsOther: boolean;
  deletingSavedCardBackfillOtherIds: Set<string>;
  gradingLastCardBackfills: boolean;
  gradingSavedCardBackfillIds: Set<string>;
  gradingLastCardBackfillsOther: boolean;
  gradingSavedCardBackfillOtherIds: Set<string>;
  weakSpots: WeakSpotEntry[];
  recordRep: (
    item: StudyItem,
    isRight: boolean,
    options?: {
      capMaxIntervalDays?: number;
      prevCounterProgress?: CounterClozeProgress;
      lockedSkippedIds?: string[];
      prevStreamLock?: { prev: StudyStreamLockState | undefined };
      mistakeTags?: string[];
    }
  ) => { unitGraduated?: string };
  lastRepUndo: {
    itemId: string;
    isRight: boolean;
    studyDate: string;
    wasSavedForLater?: boolean;
  } | null;
  undoLastRep: () => string | null;
  savedForLaterIds: string[];
  saveForLater: (itemId: string) => void;
  removeFromSavedForLater: (itemId: string) => void;
  skippedStudyCards: Record<string, SkippedStudyCardEntry>;
  mutateSkippedStudyCards: (
    delta: SkippedStudyCardsDelta,
    options?: { preserveRepUndo?: boolean }
  ) => void;
  setStudyStreamLock: (lock: StudyStreamLockState | undefined) => void;
  setPinnedStudyCard: (slotKey: string, itemId: string, nextItemId?: string | null) => void;
  togglePinnedDeskItem: (kind: DeskPinKind, itemId: string) => void;
  editItem: (itemId: string, front: string, meaning: string) => void;
  applyAutoTranslatedCard: (params: {
    itemId: string;
    translatedItem?: StudyItem;
    expectedOverrideMeaning?: string;
    translatedOverrideMeaning?: string;
    targetLocale?: UiLocale;
  }) => void;
  deleteItem: (itemId: string) => void;
  restoreDeletedItem: (itemId: string) => void;
  toggleUnitStudied: (
    unitId: string,
    studied: boolean,
    initialStatus?: "vocab_prep" | "sprint"
  ) => void;
  setUnitMode: (unitId: string, mode: "vocab_prep" | "sprint" | "maintenance") => void;
  toggleDefiLessonStudied: (
    unitId: string,
    lessonIndex: number,
    studied: boolean,
    initialMode?: "vocab_prep" | "sprint"
  ) => void;
  setDefiLessonMode: (
    unitId: string,
    lessonIndex: number,
    mode: "vocab_prep" | "sprint" | "maintenance"
  ) => void;
  saveEssayDraft: (
    language: Language,
    text: string,
    updatedAt?: string,
    expectedUserId?: string | null
  ) => boolean;
  saveChatDraft: (
    language: Language,
    draft: ChatDraftEntry | null,
    timestamp?: string,
    expectedUserId?: string | null
  ) => void;
  toggleTheme: () => void;
  setStudyLanguages: (mode: StudyLanguageMode) => void;
  setShowAllLang: (v: boolean) => void;
  setKoreaderSync: (next: KoreaderSyncSettings) => void;
  harvestOrchardFruit: (language: OrchardLanguage, nextSpeciesId: OrchardSpeciesId) => void;
  setAutoGuidedKanji: (v: boolean) => void;
  setAutoPlayAudio: (v: boolean) => void;
  saveAskLogs: (
    logs: AskLogEntry[],
    options?: {
      deletedIds?: string[];
      updatedEntries?: AskLogEntry[];
      authoritativeComplete?: boolean;
      authoritativeHasMoreOlder?: boolean;
    }
  ) => void;
  setTripMode: (enabled: boolean) => void;
  setTripModeStartDate: (dateIso: string) => void;
  pendingAutoPause: AutoPausePlan | null;
  committedAutoPause: {
    missedDateKeys: string[];
    missedDays: number;
    committedAtMs: number;
  } | null;
  skipPendingAutoPause: () => void;
  undoCommittedAutoPause: () => void;
  dismissCommittedAutoPause: () => void;
  devAutoPaused: boolean;
  toggleDevTimer: () => void;
  pauseDevTimerForStudy: (expectedUserId?: string | null) => void;
  resumeDevTimerFromStudy: (expectedUserId?: string | null) => void;
  heartbeatDevTimer: (expectedUserId?: string | null) => void;
  expireDevTimerIfStale: (
    expectedUserId?: string | null,
    options?: { force?: boolean; awayStartedAtMs?: number }
  ) => void;
  setWeeklyDocSync: (schedule: WeeklyDocSyncSchedule) => void;
  saveComposition: (
    entry: {
      language: Language;
      prompt: string;
      essayText: string;
      grading: EssayGradingResult;
      kind?: "essay" | "chat";
    },
    expectedUserId?: string | null
  ) => boolean;
  readingProgress: ReadingProgressState;
  customReadings: GradedReadingItem[];
  customVideos: WatchVideoItem[];
  addCustomReading: (item: GradedReadingItem, expectedUserId?: string | null) => boolean;
  deleteCustomReading: (readingId: string) => void;
  addCustomVocabItem: (params: {
    language: Language;
    word: string;
    reading?: string;
    meaning: string;
    contextSentence?: string;
    sourceTitle?: string;
  }) => StudyItem;
  removeCustomVocabItem: (itemId: string) => void;
  addCustomVideo: (video: WatchVideoItem, expectedUserId?: string | null) => boolean;
  deleteCustomVideo: (videoId: string) => void;
  toggleWatchVideoCompleted: (
    videoId: string,
    completed: boolean,
    meta?: { title?: string; language?: Language }
  ) => void;
  saveReadingChapter: (readingId: string, chapterIndex: number) => void;
  saveWatchProgress: (videoId: string, timeSec: number, durationSec?: number) => void;
  completeGradedReading: (reading: {
    id: string;
    title: string;
    language: Language;
    format: "short" | "book";
    chapterIndex?: number;
  }) => void;
  toggleReadingCompleted: (
    readingId: string,
    completed: boolean,
    meta?: { title?: string; language?: Language }
  ) => void;
  toggleReadingChapterCompleted: (
    readingId: string,
    chapterIndex: number,
    language?: Language,
    meta?: { title?: string; bookFinished?: boolean }
  ) => void;
  mergeSyncedDocItems: (
    items: StudyItem[],
    syncedAt: string,
    options?: { replaceDocItems?: boolean }
  ) => void;
  restoreBackupState: (
    restored: NookStoreState,
    reading?: Partial<LocalReadingSnapshot>
  ) => Promise<void>;
  cloudUser: CloudUserInfo | null;
  aiAllowed: boolean;
  isAdmin: boolean;
  koreaderCards: KoreaderClientCard[];
  koreaderCardsLoaded: boolean;
  refreshKoreaderCards: () => void;
  isBirthdayBoostActive: boolean;
  docsSyncAvailable: boolean;
  weeklyDocSyncEligible: boolean;
  aiStatusLoaded: boolean;
  cloudSyncReady: boolean;
  syncStatus: CloudSyncStatus;
  syncError: string | null;
  isRestoreBlocked: boolean;
  pendingOfflineCount: number;
  signOutCloud: () => Promise<void>;
  getLessonKaiwaAudioUrl: (unitId: string) => Promise<string | null>;
}

const NookContext = createContext<NookContextValue | null>(null);

export function NookProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<NookStoreState>(() => buildDefaultState());
  const [hydrated, setHydrated] = useState(false);
  const [hasLocalCache, setHasLocalCache] = useState(false);
  const [ptItemsReady, setPtItemsReady] = useState(() => areStudyItemPtOverlaysLoaded());
  const [clientNow, setClientNow] = useState<Date>(() => new Date(STATIC_SEED_ISO));

  const [remoteUnits, setRemoteUnits] = useState<CurriculumUnit[]>([]);
  const [remoteItems, setRemoteItems] = useState<StudyItem[]>([]);
  const [cloudUser, setCloudUser] = useState<CloudUserInfo | null>(null);
  const [aiAllowed, setAiAllowed] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [koreaderCards, setKoreaderCards] = useState<KoreaderClientCard[]>([]);
  const [koreaderCardsLoaded, setKoreaderCardsLoaded] = useState(false);
  const [dailyNewPool, setDailyNewPool] = useState<{ key: string; ids: string[] }>({
    key: "",
    ids: [],
  });
  const cloudDocSyncCursorsRef = useRef<DocSyncCursorBackup[]>([]);
  const cloudAllAskLogsRef = useRef<AskLogEntry[]>([]);
  const deletedAskLogIdsRef = useRef<Set<string>>(new Set());
  const localAskLogMutationsRef = useRef<Map<string, AskLogEntry>>(new Map());
  const backupExtrasFetchedForUserRef = useRef<string | null>(null);
  const askLogsBackupCompleteForUserRef = useRef<string | null>(null);
  const askLogsAuthoritativeEpochRef = useRef(0);
  const askLogsWindowEpochRef = useRef(0);
  const pendingEnqueueTokensRef = useRef<Set<symbol>>(new Set());
  const docCursorsBackupLoadedForUserRef = useRef<string | null>(null);
  const docCursorsEpochRef = useRef(0);
  const koreaderCardsLoadedForUserRef = useRef<string | null>(null);
  const koreaderCardsEverLoadedForUserRef = useRef<string | null>(null);
  const koreaderCardsInFlightRef = useRef<symbol | null>(null);
  const restoringBackupRef = useRef(false);
  const restoreEpochRef = useRef(0);
  const restoreFailedRef = useRef(false);
  const [isRestoreBlocked, setIsRestoreBlocked] = useState(false);
  const [backupExtrasVersion, setBackupExtrasVersion] = useState(0);
  const [restoreCompletedVersion, setRestoreCompletedVersion] = useState(0);
  const [koreaderRefreshVersion, setKoreaderRefreshVersion] = useState(0);
  const [adminBirthday, setAdminBirthday] = useState<BirthdayMonthDay | null>(null);
  const [docsSyncAvailable, setDocsSyncAvailable] = useState(false);
  const [weeklyDocSyncEligible, setWeeklyDocSyncEligible] = useState(false);
  const [aiStatusLoaded, setAiStatusLoaded] = useState(false);
  const [cloudSyncReady, setCloudSyncReady] = useState(false);
  const cloudSyncReadyRef = useRef(false);
  const [syncStatus, setSyncStatus] = useState<CloudSyncStatus>("local");
  const syncStatusRef = useRef<CloudSyncStatus>("local");
  const lastDevExpirySyncAttemptRef = useRef<number>(0);
  useEffect(() => {
    cloudSyncReadyRef.current = cloudSyncReady;
    syncStatusRef.current = syncStatus;
  }, [cloudSyncReady, syncStatus]);
  const [syncError, setSyncError] = useState<string | null>(null);
  const [pendingOfflineCount, setPendingOfflineCount] = useState(0);
  const [autoPauseDismissedDate, setAutoPauseDismissedDate] = useState<string | null>(null);
  const autoPauseDismissedDateRef = useRef<string | null>(null);
  const [committedAutoPause, setCommittedAutoPause] = useState<{
    missedDateKeys: string[];
    missedDays: number;
    committedAtMs: number;
  } | null>(null);
  const autoPauseUndoRef = useRef<{
    missedDateKeys: string[];
    missedDays: number;
    committedAtMs: number;
    preShiftReviewStates: Record<string, ReviewState>;
    reviewedItemIds: Set<string>;
  } | null>(null);
  useEffect(() => {
    autoPauseDismissedDateRef.current = autoPauseDismissedDate;
  }, [autoPauseDismissedDate]);
  useEffect(() => {
    if (!hydrated || typeof window === "undefined") return;
    try {
      const saved = window.localStorage.getItem(AUTO_PAUSE_DISMISSED_KEY);
      if (saved && /^\d{4}-\d{2}-\d{2}$/.test(saved)) {
        autoPauseDismissedDateRef.current = saved;
        setAutoPauseDismissedDate(saved);
      }
    } catch {
      // Ignore storage read errors
    }
  }, [hydrated]);

  const activeStudyLanguages = sanitizeStudyLanguages(state.settings.studyLanguages);
  const langFilter: LanguageFilter =
    activeStudyLanguages !== "BOTH" ? activeStudyLanguages : "ALL";
  const setLangFilter = useCallback(() => {
    // Active language scope follows Settings -> Study languages directly.
  }, []);
  const [canSpeak, setCanSpeakState] = useState(true);
  const [speakSnoozedUntil, setSpeakSnoozedUntil] = useState<number | null>(null);
  const [canListen, setCanListenState] = useState(true);
  const [listenSnoozedUntil, setListenSnoozedUntil] = useState<number | null>(null);
  const [quickModeDate, setQuickModeDate] = useState<string | null>(null);
  const [onlineFirstDate, setOnlineFirstDate] = useState<string | null>(null);
  const [writeFirstDate, setWriteFirstDate] = useState<string | null>(null);
  const [focusUnitId, setFocusUnitId] = useState<string | null>(null);
  const [dayCompleteVisible, setDayCompleteVisible] = useState(false);
  const [pendingSpecialBlooms, setPendingSpecialBlooms] = useState<GardenBloomEvent[]>([]);
  const dismissSpecialBloom = useCallback(() => {
    setPendingSpecialBlooms((prev) => prev.slice(1));
  }, []);
  const [pendingWeeklyBoost, setPendingWeeklyBoost] =
    useState<PendingWeeklyGardenBoost | null>(null);
  const dismissWeeklyBoost = useCallback(() => {
    setPendingWeeklyBoost(null);
  }, []);
  const maybeEnqueueWeeklyBoost = useCallback(
    (
      kind: "read" | "watch" | "chat" | "essay",
      language: Language,
      prevGardenActive: GardenActiveState,
      nextGardenActive: GardenActiveState
    ) => {
      const plant = getActiveGardenPlants(nextGardenActive, [language]).find(
        (p) => p.language === language
      );
      if (!plant || plant.stage >= MAX_PLANT_STAGE) return;
      const prevPlant = getActiveGardenPlants(prevGardenActive, [language]).find(
        (p) => p.language === language
      );
      const prevStage = prevPlant ? prevPlant.stage : plant.stage;
      if (plant.stage <= prevStage) return;
      setPendingWeeklyBoost({
        kind,
        language,
        speciesId: plant.speciesId,
        fromStage: prevStage,
        stage: plant.stage,
        effortInStage: plant.effortInStage ?? 0,
      });
    },
    []
  );
  const [dailyPlantGrowthRecord, setDailyPlantGrowthRecord] = useState<{
    date: string;
    growths: DailyPlantGrowths;
  }>({ date: "", growths: {} });
  const [repUndoSnapshot, setRepUndoSnapshot] = useState<RepUndoSnapshot | null>(null);
  const [readingProgress, setReadingProgress] = useState<ReadingProgressState>(
    () => ({ ...DEFAULT_READING_PROGRESS })
  );
  const [customReadings, setCustomReadings] = useState<GradedReadingItem[]>([]);
  const [customVideos, setCustomVideos] = useState<WatchVideoItem[]>([]);

  const supabaseRef = useRef<SupabaseClient | null>(null);
  const stateRef = useRef<NookStoreState>(state);
  const skipNextLocalPersistRef = useRef(false);
  const skipLocalPersistStateRef = useRef<NookStoreState | null>(null);
  const tabLocalStorageStaleRef = useRef(false);
  const storageClearedExternallyRef = useRef(false);
  const isExternalAccountMismatch = useCallback((expectedUserId: string | null): boolean => {
    return (
      storageClearedExternallyRef.current &&
      (readCachedCloudUser()?.id ?? null) !== expectedUserId
    );
  }, []);
  const lastLocalSyncStateRef = useRef<NookStoreState | null>(null);
  const readingProgressRef = useRef<ReadingProgressState>(readingProgress);
  const customReadingsRef = useRef<GradedReadingItem[]>(customReadings);
  const customVideosRef = useRef<WatchVideoItem[]>(customVideos);
  const skipReadingPersistStateRef = useRef<ReadingProgressState | null>(null);
  const skipCustomReadingsPersistStateRef = useRef<GradedReadingItem[] | null>(null);
  const skipCustomVideosPersistStateRef = useRef<WatchVideoItem[] | null>(null);
  const cloudUserRef = useRef<CloudUserInfo | null>(null);
  const cloudWriteChainRef = useRef<Promise<void>>(Promise.resolve());
  const localMutationEpochRef = useRef<number>(0);
  const authEpochRef = useRef<number>(0);
  const lastVisibilitySyncRef = useRef<number>(0);
  const syncDownInFlightTokensRef = useRef<Map<symbol, string>>(new Map());
  const repUndoRef = useRef<RepUndoSnapshot | null>(null);
  const lastQueueCompletedDateRef = useRef<string | null>(null);
  const lastQueueCompletedPrevLockRef = useRef<{
    date: string;
    prev: StudyStreamLockState | undefined;
  } | null>(null);
  const [dailyNewCards, setDailyNewCards] = useState<DailyNewCardsTracker>({
    date: "",
    regular: 0,
    classNotes: 0,
    koreader: 0,
  });
  const dailyNewCardsRef = useRef<DailyNewCardsTracker>({
    date: "",
    regular: 0,
    classNotes: 0,
    koreader: 0,
  });
  const lastIncrementedNewCardRef = useRef<{
    date: string;
    kind: DailyNewCardKind;
  } | null>(null);
  const dailyPlantGrowthRef = useRef<{
    date: string;
    growths: DailyPlantGrowths;
  }>({ date: "", growths: {} });
  const prevDailyPlantGrowthRef = useRef<{
    date: string;
    growths: DailyPlantGrowths;
  } | null>(null);

  const persistCloudMutationsRef = useRef<((mutations: OfflineMutation[]) => void) | null>(null);

  const recordDailyPlantGrowths = useCallback(
    (
      prevGardenActive: GardenActiveState,
      nextGardenActive: GardenActiveState,
      studyDate: string
    ): { date: string; growths: DailyPlantGrowths } | null => {
      const prevPlants = getActiveGardenPlants(prevGardenActive, ["JP", "FR"]);
      const nextPlants = getActiveGardenPlants(nextGardenActive, ["JP", "FR"]);
      const grew: Array<{ language: Language; fromStage: number; toStage: number }> = [];
      for (const nextPlant of nextPlants) {
        const prevPlant = prevPlants.find((p) => p.language === nextPlant.language);
        if (prevPlant && nextPlant.stage > prevPlant.stage) {
          grew.push({
            language: nextPlant.language,
            fromStage: prevPlant.stage,
            toStage: nextPlant.stage,
          });
        }
      }
      if (grew.length === 0) return null;
      const prevRec = dailyPlantGrowthRef.current;
      const cloudBase =
        stateRef.current.settings.dailyPlantGrowth?.date === studyDate
          ? stateRef.current.settings.dailyPlantGrowth.growths
          : {};
      const baseGrowths: DailyPlantGrowths = {
        ...cloudBase,
        ...(prevRec.date === studyDate ? prevRec.growths : {}),
      };
      for (const g of grew) {
        const existing = baseGrowths[g.language];
        baseGrowths[g.language] = {
          fromStage: existing ? Math.min(existing.fromStage, g.fromStage) : g.fromStage,
          toStage: Math.max(existing?.toStage ?? g.toStage, g.toStage),
        };
      }
      const nextRec = { date: studyDate, growths: baseGrowths };
      dailyPlantGrowthRef.current = nextRec;
      setDailyPlantGrowthRecord(nextRec);
      if (!isExternalAccountMismatch(cloudUserRef.current?.id ?? null)) {
        try {
          window.localStorage.setItem(DAILY_PLANT_GROWTH_KEY, JSON.stringify(nextRec));
        } catch {
          // Ignore storage write errors
        }
      }
      const prevState = stateRef.current;
      const mergedCloudGrowth = mergeDailyPlantGrowthRecords(
        prevState.settings.dailyPlantGrowth,
        nextRec
      );
      if (mergedCloudGrowth) {
        const nextSettings: UserSettings = {
          ...prevState.settings,
          dailyPlantGrowth: mergedCloudGrowth,
        };
        const nextState: NookStoreState = { ...prevState, settings: nextSettings };
        stateRef.current = nextState;
        setState(nextState);
        persistCloudMutationsRef.current?.([
          {
            id: createUuid(),
            createdAt: new Date().toISOString(),
            kind: "upsert_settings",
            settings: nextSettings,
            columns: ["koreader_sync_settings"],
            koreaderSettingsField: "dailyPlantGrowth",
          },
        ]);
      }
      return prevRec;
    },
    [isExternalAccountMismatch]
  );

  const enqueueCloudWork = useCallback((task: () => Promise<void>): Promise<void> => {
    const next = cloudWriteChainRef.current.then(task, task);
    cloudWriteChainRef.current = next.catch(() => {});
    return next;
  }, []);

  const clearRepUndo = useCallback(
    (options?: { skipLocalStorageClear?: boolean }) => {
      repUndoRef.current = null;
      lastIncrementedNewCardRef.current = null;
      prevDailyPlantGrowthRef.current = null;
      setRepUndoSnapshot(null);
      if (
        !options?.skipLocalStorageClear &&
        !isExternalAccountMismatch(cloudUserRef.current?.id ?? null)
      ) {
        try {
          window.localStorage.removeItem(LAST_REP_UNDO_KEY);
        } catch {
          // Ignore storage errors
        }
      }
    },
    [isExternalAccountMismatch]
  );

  const snoozeSpeakOneHour = useCallback(() => {
    clearRepUndo();
    setCanSpeakState(false);
    setSpeakSnoozedUntil(Date.now() + SPEAK_SNOOZE_MS);
  }, [clearRepUndo]);

  const resumeSpeak = useCallback(() => {
    setCanSpeakState(true);
    setSpeakSnoozedUntil(null);
  }, []);

  const snoozeListenOneHour = useCallback(() => {
    clearRepUndo();
    setCanListenState(false);
    setListenSnoozedUntil(Date.now() + LISTEN_SNOOZE_MS);
  }, [clearRepUndo]);

  const resumeListen = useCallback(() => {
    setCanListenState(true);
    setListenSnoozedUntil(null);
  }, []);

  const currentEffectiveStudyDate = resolveEffectiveStudyDate(
    state.dailyEffort,
    clientNow
  );
  const quickMode = resolveQuickModeActive(quickModeDate, currentEffectiveStudyDate);
  const onlineFirstMode =
    !quickMode && resolveOnlineFirstActive(onlineFirstDate, currentEffectiveStudyDate);
  const writeFirstMode =
    !quickMode &&
    !onlineFirstMode &&
    resolveWriteFirstActive(writeFirstDate, currentEffectiveStudyDate);

  const setQuickMode = useCallback((active: boolean) => {
    const studyDate = resolveEffectiveStudyDate(stateRef.current.dailyEffort, new Date());
    setQuickModeDate(active ? studyDate : null);
    if (active) {
      setOnlineFirstDate(null);
      setWriteFirstDate(null);
    }
  }, []);

  const toggleQuickMode = useCallback(() => {
    const studyDate = resolveEffectiveStudyDate(stateRef.current.dailyEffort, new Date());
    setQuickModeDate((prev) => {
      const nextActive = !resolveQuickModeActive(prev, studyDate);
      if (nextActive) {
        setOnlineFirstDate(null);
        setWriteFirstDate(null);
      }
      return nextActive ? studyDate : null;
    });
  }, []);

  const setOnlineFirstMode = useCallback((active: boolean) => {
    const studyDate = resolveEffectiveStudyDate(stateRef.current.dailyEffort, new Date());
    setOnlineFirstDate(active ? studyDate : null);
    if (active) {
      setQuickModeDate(null);
      setWriteFirstDate(null);
    }
  }, []);

  const setWriteFirstMode = useCallback((active: boolean) => {
    const studyDate = resolveEffectiveStudyDate(stateRef.current.dailyEffort, new Date());
    setWriteFirstDate(active ? studyDate : null);
    if (active) {
      setQuickModeDate(null);
      setOnlineFirstDate(null);
    }
  }, []);

  const isAdminRef = useRef(isAdmin);
  const adminBirthdayRef = useRef<BirthdayMonthDay | null>(adminBirthday);
  const signingOutRef = useRef(false);
  const signingOutUserIdRef = useRef<string | null>(null);
  const signOutSeqRef = useRef(0);
  const weeklyAwardedRef = useRef<{
    userId: string | null;
    weekStart: string;
    ids: Set<string>;
  } | null>(null);
  const cloudGardenScaleSyncedRef = useRef<string | null>(null);
  const pendingLocalGardenMigRef = useRef<{ migrated: boolean; removedBloomIds: string[] }>({
    migrated: false,
    removedBloomIds: [],
  });

  const [devAutoPausedRaw, setDevAutoPausedRaw] = useState(false);
  const devAutoPausedRef = useRef(false);
  const devPendingSecRef = useRef(0);
  const devAutoPaused = Boolean(state.settings.devTimerStartedAt) && devAutoPausedRaw;

  useEffect(() => {
    if (!state.settings.devTimerStartedAt) {
      devAutoPausedRef.current = false;
      devPendingSecRef.current = 0;
      if (devAutoPausedRaw) {
        queueMicrotask(() => setDevAutoPausedRaw(false));
      }
    }
  }, [state.settings.devTimerStartedAt, devAutoPausedRaw]);

  const resetAccountScopedState = useCallback(
    (options?: {
      keepAiStatusLoaded?: boolean;
      skipLocalStorageClear?: boolean;
      preserveExternalStorageFlag?: boolean;
    }) => {
      clearRepUndo({ skipLocalStorageClear: options?.skipLocalStorageClear });
      devAutoPausedRef.current = false;
      devPendingSecRef.current = 0;
      setDevAutoPausedRaw(false);
      lastQueueCompletedDateRef.current = null;
      lastVisibilitySyncRef.current = 0;
      syncDownInFlightTokensRef.current.clear();
      weeklyAwardedRef.current = null;
      cloudDocSyncCursorsRef.current = [];
      cloudAllAskLogsRef.current = [];
      deletedAskLogIdsRef.current.clear();
      localAskLogMutationsRef.current.clear();
      backupExtrasFetchedForUserRef.current = null;
      askLogsBackupCompleteForUserRef.current = null;
      askLogsAuthoritativeEpochRef.current += 1;
      askLogsWindowEpochRef.current += 1;
      pendingEnqueueTokensRef.current.clear();
      docCursorsBackupLoadedForUserRef.current = null;
      docCursorsEpochRef.current += 1;
      koreaderCardsLoadedForUserRef.current = null;
      koreaderCardsEverLoadedForUserRef.current = null;
      koreaderCardsInFlightRef.current = null;
      restoringBackupRef.current = false;
      restoreFailedRef.current = false;
      setIsRestoreBlocked(false);
      restoreEpochRef.current += 1;
      cloudGardenScaleSyncedRef.current = null;
      pendingLocalGardenMigRef.current = { migrated: false, removedBloomIds: [] };
      setHasLocalCache(false);
      const freshState = buildDefaultState(new Date());
      const freshReading: ReadingProgressState = {
        completedIds: [],
        chapterProgress: {},
        completedChapters: {},
      };
      stateRef.current = freshState;
      setState(freshState);
      skipNextLocalPersistRef.current = true;
      skipLocalPersistStateRef.current = freshState;
      lastLocalSyncStateRef.current = freshState;
      tabLocalStorageStaleRef.current = true;
      if (!options?.preserveExternalStorageFlag) {
        storageClearedExternallyRef.current = false;
      }
      const freshCustomReadings: GradedReadingItem[] = [];
      const freshCustomVideos: WatchVideoItem[] = [];
      readingProgressRef.current = freshReading;
      skipReadingPersistStateRef.current = freshReading;
      setReadingProgress(freshReading);
      customReadingsRef.current = freshCustomReadings;
      skipCustomReadingsPersistStateRef.current = freshCustomReadings;
      setCustomReadings(freshCustomReadings);
      customVideosRef.current = freshCustomVideos;
      skipCustomVideosPersistStateRef.current = freshCustomVideos;
      setCustomVideos(freshCustomVideos);
      setKoreaderCards([]);
      setKoreaderCardsLoaded(false);
      setRemoteUnits([]);
      setRemoteItems([]);
      setPendingSpecialBlooms([]);
      setPendingWeeklyBoost(null);
      setDayCompleteVisible(false);
      setFocusUnitId(null);
      lastQueueCompletedDateRef.current = null;
      lastQueueCompletedPrevLockRef.current = null;
      setPendingOfflineCount(0);
      setSyncError(null);
      dailyNewCardsRef.current = { date: "", regular: 0, koreader: 0 };
      setDailyNewCards({ date: "", regular: 0, koreader: 0 });
      setDailyNewPool({ key: "", ids: [] });
      dailyPlantGrowthRef.current = { date: "", growths: {} };
      setDailyPlantGrowthRecord({ date: "", growths: {} });
      isAdminRef.current = false;
      adminBirthdayRef.current = null;
      setAiAllowed(false);
      setIsAdmin(false);
      setAdminBirthday(null);
      setDocsSyncAvailable(false);
      setWeeklyDocSyncEligible(false);
      if (!options?.keepAiStatusLoaded) {
        setAiStatusLoaded(false);
      }
      try {
        if (!options?.skipLocalStorageClear) {
          for (const key of PER_USER_LOCAL_STORAGE_KEYS) {
            window.localStorage.removeItem(key);
          }
        }
        window.sessionStorage.removeItem("nook_last_lesson_path");
        window.sessionStorage.removeItem("nook_ai_credits_low_v1");
      } catch {
        // Ignore storage errors
      }
    },
    [clearRepUndo]
  );

  const getWeeklyAwardedIds = useCallback((weekStart: string): Set<string> => {
    const userId = cloudUserRef.current?.id ?? null;
    if (
      !weeklyAwardedRef.current ||
      weeklyAwardedRef.current.weekStart !== weekStart ||
      weeklyAwardedRef.current.userId !== userId
    ) {
      weeklyAwardedRef.current = {
        userId,
        weekStart,
        ids: readWeeklyAwardedSet(weekStart, userId),
      };
    }
    return weeklyAwardedRef.current.ids;
  }, []);

  const hasWeeklyActivityAwarded = useCallback(
    (weekStart: string, entryId: string): boolean => {
      return getWeeklyAwardedIds(weekStart).has(entryId);
    },
    [getWeeklyAwardedIds]
  );

  // Weekly read/watch cap: count both entries still logged this week and entries already
  // awarded this week, so un-marking on the same day cannot reopen the cap.
  const countWeeklyAwardSlotsUsed = useCallback(
    (
      calendar: UserSettings["studyCalendar"],
      weekStart: string,
      today: string,
      kind: "read" | "watch" | "chat"
    ): number => {
      const ids = new Set<string>();
      for (const id of getWeeklyAwardedIds(weekStart)) {
        if (id.startsWith(`${kind}:`)) ids.add(id);
      }
      for (const [dateKey, day] of Object.entries(calendar ?? {})) {
        if (dateKey < weekStart || dateKey > today) continue;
        for (const act of day?.activities ?? []) {
          if (act.kind === kind && act.id) ids.add(act.id);
        }
      }
      return ids.size;
    },
    [getWeeklyAwardedIds]
  );

  const recordWeeklyActivityAwarded = useCallback(
    (weekStart: string, entryId: string): void => {
      const userId = cloudUserRef.current?.id ?? null;
      const ids = getWeeklyAwardedIds(weekStart);
      if (ids.has(entryId)) return;
      ids.add(entryId);
      if (!isExternalAccountMismatch(userId)) {
        writeWeeklyAwardedSet(weekStart, ids, userId);
      }
    },
    [getWeeklyAwardedIds, isExternalAccountMismatch]
  );

  const getActiveEffortMultiplier = useCallback(
    (now: Date, effectiveStudyDate?: string): number => {
      const activeStudyDate =
        effectiveStudyDate ?? resolveEffectiveStudyDate(stateRef.current.dailyEffort, now);
      return isAdminRef.current &&
        isBirthdayToday(adminBirthdayRef.current, now, activeStudyDate)
        ? 2
        : 1;
    },
    []
  );

  const isBirthdayBoostActive = useMemo(() => {
    if (!hydrated || !isAdmin) return false;
    const activeStudyDate = resolveEffectiveStudyDate(state.dailyEffort, clientNow);
    return isBirthdayToday(adminBirthday, clientNow, activeStudyDate);
  }, [adminBirthday, clientNow, hydrated, isAdmin, state.dailyEffort]);

  // Check whether the signed-in account is allowlisted for AI features (Transform, Produce, Ask, Essays).
  // Hydrate last-known status from localStorage immediately so the Ask button does not pop in late,
  // then re-verify authoritatively with /api/ai/status in the background.
  useEffect(() => {
    if (!hydrated) return;
    let cancelled = false;
    const expectedUserId = cloudUser?.id ?? null;
    if (!expectedUserId) {
      // requireAllowedAiUser() is fail-closed when signed out; do not call /api/ai/status
      // while signOut() may still be clearing auth cookies in-flight.
      queueMicrotask(() => {
        if (cancelled || cloudUserRef.current?.id) return;
        isAdminRef.current = false;
        adminBirthdayRef.current = null;
        setAiAllowed(false);
        setIsAdmin(false);
        setAdminBirthday(null);
        setDocsSyncAvailable(false);
        setWeeklyDocSyncEligible(false);
        setAiStatusLoaded(true);
        try {
          window.localStorage.removeItem("nook_ai_status_cache_v1");
        } catch {
          // Ignore storage write errors
        }
      });
      return () => {
        cancelled = true;
      };
    }

    queueMicrotask(() => {
      if (cancelled || signingOutRef.current || cloudUserRef.current?.id !== expectedUserId) return;
      try {
        const cachedRaw = window.localStorage.getItem("nook_ai_status_cache_v1");
        if (cachedRaw) {
          const cached = JSON.parse(cachedRaw) as {
            userId?: string;
            allowed?: boolean;
            isAdmin?: boolean;
            docsSyncAvailable?: boolean;
            weeklyDocSyncEligible?: boolean;
            birthday?: { month?: unknown; day?: unknown } | null;
          };
          if (cached.userId === expectedUserId && typeof cached.allowed === "boolean") {
            const cachedIsAdmin = Boolean(cached.isAdmin);
            const cachedBirthday =
              cachedIsAdmin && cached.birthday
                ? sanitizeBirthdayMonthDay(cached.birthday.month, cached.birthday.day)
                : null;
            isAdminRef.current = cachedIsAdmin;
            adminBirthdayRef.current = cachedBirthday;
            setAiAllowed(cached.allowed);
            setIsAdmin(cachedIsAdmin);
            setAdminBirthday(cachedBirthday);
            setDocsSyncAvailable(Boolean(cached.docsSyncAvailable));
            setWeeklyDocSyncEligible(Boolean(cached.weeklyDocSyncEligible));
          }
        }
      } catch {
        // Ignore storage read errors
      }
    });

    let verifiedOk = false;
    let inFlight = false;
    let retryOnFinish = false;
    const fetchAiStatus = () => {
      if (
        cancelled ||
        verifiedOk ||
        signingOutRef.current ||
        (cloudUserRef.current?.id ?? null) !== expectedUserId
      ) {
        return;
      }
      if (inFlight) {
        retryOnFinish = true;
        return;
      }
      inFlight = true;
      retryOnFinish = false;
      void fetch("/api/ai/status", { cache: "no-store" })
        .then((res) => {
          if (!res.ok) {
            throw new Error(`AI status HTTP ${res.status}`);
          }
          return res.json();
        })
        .then(
          (data: {
            allowed?: boolean;
            isAdmin?: boolean;
            docsSyncAvailable?: boolean;
            weeklyDocSyncEligible?: boolean;
            birthday?: { month?: unknown; day?: unknown } | null;
          }) => {
            if (
              cancelled ||
              signingOutRef.current ||
              (cloudUserRef.current?.id ?? null) !== expectedUserId
            ) {
              return;
            }
            verifiedOk = true;
            const nextIsAdmin = Boolean(data.isAdmin);
            const nextBirthday =
              nextIsAdmin && data.birthday
                ? sanitizeBirthdayMonthDay(data.birthday.month, data.birthday.day)
                : null;
            const next = {
              userId: expectedUserId,
              allowed: Boolean(data.allowed),
              isAdmin: nextIsAdmin,
              docsSyncAvailable: Boolean(data.docsSyncAvailable),
              weeklyDocSyncEligible: Boolean(data.weeklyDocSyncEligible),
              birthday: nextBirthday,
            };
            if (
              !isAdminRef.current &&
              next.isAdmin &&
              (stateRef.current.settings.koreaderSync?.enabled ?? true) &&
              koreaderCardsEverLoadedForUserRef.current !== expectedUserId
            ) {
              koreaderCardsLoadedForUserRef.current = null;
              setKoreaderCardsLoaded(false);
            }
            isAdminRef.current = next.isAdmin;
            adminBirthdayRef.current = next.birthday;
            setAiAllowed(next.allowed);
            setIsAdmin(next.isAdmin);
            setAdminBirthday(next.birthday);
            setDocsSyncAvailable(next.docsSyncAvailable);
            setWeeklyDocSyncEligible(next.weeklyDocSyncEligible);
            setAiStatusLoaded(true);
            try {
              if (
                cloudUserRef.current?.id === expectedUserId &&
                !(
                  storageClearedExternallyRef.current &&
                  (readCachedCloudUser()?.id ?? null) !== expectedUserId
                )
              ) {
                window.localStorage.setItem("nook_ai_status_cache_v1", JSON.stringify(next));
              }
            } catch {
              // Ignore storage write errors
            }
          }
        )
        .catch(() => {
          if (
            cancelled ||
            signingOutRef.current ||
            (cloudUserRef.current?.id ?? null) !== expectedUserId
          ) {
            return;
          }
          setAiStatusLoaded(true);
        })
        .finally(() => {
          inFlight = false;
          if (retryOnFinish && !verifiedOk && !cancelled) {
            retryOnFinish = false;
            fetchAiStatus();
          }
        });
    };

    const onOnline = () => {
      if (!verifiedOk) {
        fetchAiStatus();
      }
    };
    const onVisibilityChange = () => {
      if (document.visibilityState === "visible" && !verifiedOk) {
        fetchAiStatus();
      }
    };
    window.addEventListener("online", onOnline);
    document.addEventListener("visibilitychange", onVisibilityChange);
    fetchAiStatus();

    return () => {
      cancelled = true;
      window.removeEventListener("online", onOnline);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [hydrated, cloudUser?.id]);

  const safeListOfflineMutations = useCallback(async (): Promise<OfflineMutation[]> => {
    try {
      return await listOfflineMutations();
    } catch {
      return [];
    }
  }, []);

  const flushOfflineQueue = useCallback(
    async (client: SupabaseClient, userId: string): Promise<number> => {
      const isFlushAborted = () =>
        cloudUserRef.current?.id !== userId ||
        isExternalAccountMismatch(userId) ||
        restoringBackupRef.current ||
        restoreFailedRef.current;
      const runFlush = async (): Promise<number> => {
        const skippedPermanentIds = new Set<string>();
        while (true) {
          if (isFlushAborted()) return -1;
          const queued = await safeListOfflineMutations();
          if (isFlushAborted()) return -1;
          let remaining = queued.length;
          setPendingOfflineCount(remaining);
          const actionable = queued.filter((m) => !skippedPermanentIds.has(m.id));
          if (actionable.length === 0) return remaining;

          for (const mut of actionable) {
            if (isFlushAborted()) return -1;
            if (mut.userId && mut.userId !== userId) {
              let removed = true;
              await removeOfflineMutation(mut.id).catch(() => {
                removed = false;
              });
              if (!removed) return remaining;
              remaining = Math.max(0, remaining - 1);
              if (cloudUserRef.current?.id === userId) {
                setPendingOfflineCount(remaining);
              }
              continue;
            }
            try {
              await replayOfflineMutation(client, userId, mut);
            } catch (err) {
              if (isPermanentSyncError(err)) {
                const nextAttempts = (mut.attempts ?? 0) + 1;
                if (nextAttempts >= 2) {
                  console.error(
                    "[nook] Dropping permanently failing offline mutation:",
                    mut.kind,
                    mut.id,
                    err
                  );
                  let removed = true;
                  await removeOfflineMutation(mut.id).catch(() => {
                    removed = false;
                  });
                  if (!removed) return remaining;
                  remaining = Math.max(0, remaining - 1);
                  if (cloudUserRef.current?.id === userId) {
                    setPendingOfflineCount(remaining);
                  }
                } else {
                  skippedPermanentIds.add(mut.id);
                  await enqueueOfflineMutation({ ...mut, attempts: nextAttempts }).catch(() => {});
                }
                continue;
              }
              throw err;
            }
            if (isFlushAborted()) return -1;
            let removed = true;
            await removeOfflineMutation(mut.id).catch(() => {
              removed = false;
            });
            if (!removed) return remaining;
            remaining = Math.max(0, remaining - 1);
            if (cloudUserRef.current?.id === userId) {
              setPendingOfflineCount(remaining);
            }
          }
        }
      };

      if (typeof navigator !== "undefined" && navigator.locks?.request) {
        return await navigator.locks.request(OFFLINE_SYNC_LOCK_NAME, async () => runFlush());
      }
      return await runFlush();
    },
    [isExternalAccountMismatch, safeListOfflineMutations]
  );

  const persistCloudMutations = useCallback(
    (mutations: OfflineMutation[]) => {
      localMutationEpochRef.current += 1;
      const client = supabaseRef.current;
      const user = cloudUserRef.current;
      if (!client || !user || mutations.length === 0) return;
      if (isExternalAccountMismatch(user.id)) return;
      if (restoreFailedRef.current) {
        setSyncStatus(
          typeof navigator !== "undefined" && !navigator.onLine ? "offline" : "error"
        );
        return;
      }

      // If this signed-in client migrated local pre-v4 garden state on hydration and writes
      // rescaled effort/garden_active before initial syncDownForUser completes, delete the
      // unbloomed daily-study rows first and then stamp gardenScaleVersion + gardenWaitingQueue
      // so loadOrBootstrapCloudState won't double-migrate or resurrect unbloomed cloud rows.
      // Fresh devices with no local pre-v4 migration must NOT stamp gardenScaleVersion pre-sync.
      const hasEffortWrite = mutations.some((m) => m.kind === "upsert_effort");
      const hasGardenActiveWrite = mutations.some((m) => m.kind === "upsert_garden_active");
      const hasGardenScaleWrite =
        hasEffortWrite ||
        hasGardenActiveWrite ||
        mutations.some((m) => m.kind === "insert_bloom" || m.kind === "delete_bloom");
      const shouldFlushLocalGardenMig =
        hasGardenScaleWrite &&
        cloudGardenScaleSyncedRef.current !== user.id &&
        pendingLocalGardenMigRef.current.migrated &&
        (stateRef.current.settings.gardenScaleVersion ?? 1) >= GARDEN_SCALE_VERSION;
      const effectiveMutations: OfflineMutation[] = shouldFlushLocalGardenMig
        ? (() => {
            const removedIds = pendingLocalGardenMigRef.current.removedBloomIds;
            const migNowIso = new Date().toISOString();
            const migSnapshot: OfflineMutation[] = [];
            if (!hasGardenActiveWrite) {
              migSnapshot.push({
                id: createUuid(),
                createdAt: migNowIso,
                kind: "upsert_garden_active",
                active: stateRef.current.gardenActive,
              });
            }
            if (!hasEffortWrite) {
              migSnapshot.push({
                id: createUuid(),
                createdAt: migNowIso,
                kind: "upsert_effort",
                effort: stateRef.current.dailyEffort,
              });
            }
            return [
              ...removedIds.map(
                (bloomId): OfflineMutation => ({
                  id: createUuid(),
                  createdAt: migNowIso,
                  kind: "delete_bloom",
                  bloomId,
                })
              ),
              ...migSnapshot,
              ...mutations,
              {
                id: createUuid(),
                createdAt: migNowIso,
                kind: "upsert_settings",
                settings: stateRef.current.settings,
                columns: ["koreader_sync_settings"],
                koreaderSettingsField: "gardenScaleVersion",
              },
            ];
          })()
        : mutations;

      // Write-ahead: assign monotonic sequence numbers synchronously and enqueue into
      // IndexedDB immediately before any network call so swipe-closing never drops or reorders writes.
      // Strip askLogs from upsert_settings (synced separately via user_ask_logs) to keep IDB payloads compact.
      const sequenced = effectiveMutations.map((m) => {
        if (m.kind === "upsert_settings" && m.settings.askLogs !== undefined) {
          const { askLogs: _omitAskLogs, ...cleanSettings } = m.settings;
          void _omitAskLogs;
          return {
            ...m,
            settings: cleanSettings,
            userId: m.userId ?? user.id,
            seq: m.seq ?? nextMutationSeq(),
          };
        }
        return {
          ...m,
          userId: m.userId ?? user.id,
          seq: m.seq ?? nextMutationSeq(),
        };
      });
      const startRestoreEpoch = restoreEpochRef.current;
      const deferIdbUntilAfterRestore = restoringBackupRef.current;
      const enqueueToken = Symbol("pending-idb-enqueue");
      pendingEnqueueTokensRef.current.add(enqueueToken);
      let enqueueFailed = false;
      let allPersistedToIdb = true;
      const clearPendingLocalGardenMig = () => {
        pendingLocalGardenMigRef.current = { migrated: false, removedBloomIds: [] };
        try {
          window.localStorage.removeItem(PENDING_GARDEN_MIG_STORAGE_KEY);
        } catch {
          // Ignore storage errors
        }
      };
      const enqueueAllToIdb = async () => {
        for (const m of sequenced) {
          if (cloudUserRef.current?.id !== user.id || isExternalAccountMismatch(user.id)) {
            allPersistedToIdb = false;
            return;
          }
          try {
            const persisted = await enqueueOfflineMutation(m);
            if (!persisted) allPersistedToIdb = false;
          } catch {
            enqueueFailed = true;
            allPersistedToIdb = false;
          }
        }
        if (
          shouldFlushLocalGardenMig &&
          allPersistedToIdb &&
          !enqueueFailed &&
          cloudUserRef.current?.id === user.id &&
          !isExternalAccountMismatch(user.id) &&
          !restoringBackupRef.current &&
          restoreEpochRef.current === startRestoreEpoch
        ) {
          clearPendingLocalGardenMig();
        }
      };
      const enqueuePromise = deferIdbUntilAfterRestore
        ? null
        : enqueueAllToIdb().catch(() => {
            enqueueFailed = true;
            allPersistedToIdb = false;
          });

      void enqueueCloudWork(async () => {
        let activeClient: SupabaseClient | null = null;
        let activeUser: CloudUserInfo | null = null;
        try {
          if (enqueuePromise) {
            try {
              await enqueuePromise;
            } catch {
              enqueueFailed = true;
              allPersistedToIdb = false;
            }
          }
          activeClient = supabaseRef.current;
          activeUser = cloudUserRef.current;
          if (
            !activeClient ||
            !activeUser ||
            activeUser.id !== user.id ||
            isExternalAccountMismatch(user.id)
          ) {
            return;
          }
          if (restoringBackupRef.current) return;
          if (restoreEpochRef.current !== startRestoreEpoch) return;
          if (restoreFailedRef.current) {
            if (!deferIdbUntilAfterRestore) {
              for (const m of sequenced) {
                await removeOfflineMutation(m.id).catch(() => {});
              }
            }
            const remaining = await safeListOfflineMutations();
            if (
              cloudUserRef.current?.id !== activeUser.id ||
              isExternalAccountMismatch(activeUser.id) ||
              restoringBackupRef.current ||
              restoreEpochRef.current !== startRestoreEpoch
            ) {
              return;
            }
            const userRemaining = remaining.filter(
              (m) => !m.userId || m.userId === activeUser!.id
            ).length;
            setPendingOfflineCount(userRemaining);
            setSyncStatus(
              typeof navigator !== "undefined" && !navigator.onLine ? "offline" : "error"
            );
            return;
          }
          if (deferIdbUntilAfterRestore) {
            try {
              await enqueueAllToIdb();
            } catch {
              enqueueFailed = true;
              allPersistedToIdb = false;
            }
          }
        } finally {
          pendingEnqueueTokensRef.current.delete(enqueueToken);
        }

        const isStalePostEnqueue = () =>
          !activeClient ||
          !activeUser ||
          cloudUserRef.current?.id !== activeUser.id ||
          isExternalAccountMismatch(activeUser.id) ||
          restoringBackupRef.current ||
          restoreFailedRef.current ||
          restoreEpochRef.current !== startRestoreEpoch;
        if (isStalePostEnqueue()) return;

        if (typeof navigator !== "undefined" && !navigator.onLine) {
          const remaining = await safeListOfflineMutations();
          if (isStalePostEnqueue()) return;
          setPendingOfflineCount(remaining.length);
          setSyncStatus("offline");
          setSyncError(null);
          lastVisibilitySyncRef.current = 0;
          return;
        }

        setSyncStatus("syncing");
        setSyncError(null);
        try {
          const remainingCount = await flushOfflineQueue(activeClient, activeUser.id);
          if (remainingCount < 0 || isStalePostEnqueue()) return;
          if (enqueueFailed) {
            setSyncStatus("error");
            setSyncError("Unable to queue change for cloud sync");
            lastVisibilitySyncRef.current = 0;
          } else if (remainingCount > 0) {
            setSyncStatus("error");
            setSyncError("Some changes remain queued offline for retry");
            lastVisibilitySyncRef.current = 0;
          } else {
            if (
              shouldFlushLocalGardenMig &&
              !allPersistedToIdb &&
              !restoringBackupRef.current &&
              restoreEpochRef.current === startRestoreEpoch
            ) {
              clearPendingLocalGardenMig();
            }
            setSyncStatus("synced");
          }
        } catch (err) {
          if (isStalePostEnqueue()) return;
          const remaining = await safeListOfflineMutations();
          if (isStalePostEnqueue()) return;
          setPendingOfflineCount(remaining.length);
          const isOffline = typeof navigator !== "undefined" && !navigator.onLine;
          setSyncStatus(isOffline ? "offline" : "error");
          setSyncError(
            isOffline ? null : err instanceof Error ? err.message : "Queued offline for retry"
          );
          lastVisibilitySyncRef.current = 0;
        }
      });
    },
    [enqueueCloudWork, flushOfflineQueue, isExternalAccountMismatch, safeListOfflineMutations]
  );

  useEffect(() => {
    persistCloudMutationsRef.current = persistCloudMutations;
  }, [persistCloudMutations]);

  const markStageGrowthSeen = useCallback(
    (entries: StageGrowthEntry[], studyDate: string) => {
      if (!studyDate || entries.length === 0) return;
      const prevState = stateRef.current;
      const seenPatch: Partial<Record<Language, { speciesId: BotanicalSpeciesId; toStage: number }>> = {};
      for (const entry of entries) {
        seenPatch[entry.language] = {
          speciesId: entry.speciesId,
          toStage: clampPlantStage(entry.toStage),
        };
      }
      const merged = mergeDailyPlantGrowthRecords(prevState.settings.dailyPlantGrowth, {
        date: studyDate,
        growths:
          dailyPlantGrowthRef.current.date === studyDate
            ? dailyPlantGrowthRef.current.growths
            : {},
        seen: seenPatch,
      });
      if (!merged) return;
      const nextSettings: UserSettings = {
        ...prevState.settings,
        dailyPlantGrowth: merged,
      };
      const nextState: NookStoreState = { ...prevState, settings: nextSettings };
      stateRef.current = nextState;
      setState(nextState);
      persistCloudMutations([
        {
          id: createUuid(),
          createdAt: new Date().toISOString(),
          kind: "upsert_settings",
          settings: nextSettings,
          columns: ["koreader_sync_settings"],
          koreaderSettingsField: "dailyPlantGrowth",
        },
      ]);
    },
    [persistCloudMutations]
  );

  const syncDownForUser = useCallback(
    async (client: SupabaseClient, user: CloudUserInfo) => {
      if (typeof navigator !== "undefined" && !navigator.onLine) {
        if (
          cloudUserRef.current?.id === user.id &&
          !restoringBackupRef.current &&
          !restoreFailedRef.current
        ) {
          setSyncStatus("offline");
          setSyncError(null);
          lastVisibilitySyncRef.current = 0;
        }
        return;
      }
      const syncToken = Symbol("syncDown");
      syncDownInFlightTokensRef.current.set(syncToken, user.id);
      const MAX_PULL_ATTEMPTS = 5;
      try {
        for (let attempt = 0; attempt < MAX_PULL_ATTEMPTS; attempt += 1) {
          let needsRetry = false;
          await enqueueCloudWork(async () => {
            const isExternalSignOut = () =>
              storageClearedExternallyRef.current && readCachedCloudUser()?.id !== user.id;
            if (
              cloudUserRef.current?.id !== user.id ||
              restoringBackupRef.current ||
              restoreFailedRef.current ||
              isExternalSignOut()
            ) {
              return;
            }
            // Yield to queued/deferred persistCloudMutations tasks that haven't finished writing
            // to IndexedDB yet so flushOfflineQueue does not miss them and overwrite local state.
            if (pendingEnqueueTokensRef.current.size > 0) {
              needsRetry = true;
              return;
            }
            if (typeof navigator !== "undefined" && !navigator.onLine) {
              setSyncStatus("offline");
              setSyncError(null);
              lastVisibilitySyncRef.current = 0;
              return;
            }
            setSyncStatus("syncing");
            setSyncError(null);
            let pullStarted = false;
            try {
              // First push any queued offline mutations before pulling latest cloud state
              const remainingCount = await flushOfflineQueue(client, user.id);
              if (remainingCount < 0 || cloudUserRef.current?.id !== user.id || isExternalSignOut()) {
                return;
              }
              if (remainingCount > 0) {
                setSyncStatus("error");
                setSyncError("Some changes remain queued offline for retry");
                lastVisibilitySyncRef.current = 0;
                return;
              }
              if (pendingEnqueueTokensRef.current.size > 0) {
                needsRetry = true;
                return;
              }

              const pullEpoch = localMutationEpochRef.current;
              const pullRestoreEpoch = restoreEpochRef.current;
              const pullBaseSeq = nextMutationSeq();
              const isPullAborted = () =>
                cloudUserRef.current?.id !== user.id ||
                restoringBackupRef.current ||
                restoreEpochRef.current !== pullRestoreEpoch ||
                isExternalSignOut();
              pullStarted = true;
              const res = await loadOrBootstrapCloudState(
                client,
                user.id,
                stateRef.current,
                {
                  readingProgress: readingProgressRef.current,
                  customReadings: customReadingsRef.current,
                  customVideos: customVideosRef.current,
                }
              );
              if (isPullAborted()) {
                if (!isExternalSignOut()) {
                  writeLocalPinnedStudyCards(stateRef.current.settings.pinnedStudyCards);
                }
                return;
              }
            if (res.catalogUnits.length > 0) setRemoteUnits(res.catalogUnits);
            if (res.catalogItems.length > 0) setRemoteItems(res.catalogItems);
            let migrationStillPending = false;
            if (res.gardenScaleMigrationPending) {
              migrationStillPending = true;
              cloudGardenScaleSyncedRef.current = null;
              const removedIds = res.gardenScaleMigrationPending.removedBloomIds;
              const migNowIso = new Date().toISOString();
              const migSettings = res.statePatch.settings ?? {
                ...stateRef.current.settings,
                gardenScaleVersion: GARDEN_SCALE_VERSION,
              };
              const { askLogs: _omitAskLogs, ...cleanMigSettings } = migSettings;
              void _omitAskLogs;
              const migMutations: OfflineMutation[] = [
                ...removedIds.map(
                  (bloomId, idx): OfflineMutation => ({
                    id: createUuid(),
                    createdAt: migNowIso,
                    kind: "delete_bloom",
                    bloomId,
                    userId: user.id,
                    seq: pullBaseSeq,
                    subSeq: idx,
                  })
                ),
                {
                  id: createUuid(),
                  createdAt: migNowIso,
                  kind: "upsert_garden_active",
                  active: res.statePatch.gardenActive ?? stateRef.current.gardenActive,
                  userId: user.id,
                  seq: pullBaseSeq,
                  subSeq: removedIds.length,
                },
                {
                  id: createUuid(),
                  createdAt: migNowIso,
                  kind: "upsert_effort",
                  effort: res.statePatch.dailyEffort ?? stateRef.current.dailyEffort,
                  userId: user.id,
                  seq: pullBaseSeq,
                  subSeq: removedIds.length + 1,
                },
                {
                  id: createUuid(),
                  createdAt: migNowIso,
                  kind: "upsert_settings",
                  settings: cleanMigSettings,
                  columns: ["koreader_sync_settings"],
                  koreaderSettingsField: "gardenScaleVersion",
                  userId: user.id,
                  seq: pullBaseSeq,
                  subSeq: removedIds.length + 2,
                },
              ];
              const enqueuedMigIds: string[] = [];
              let migEnqueueOk = true;
              for (const m of migMutations) {
                if (isPullAborted()) {
                  for (const enqId of enqueuedMigIds) {
                    await removeOfflineMutation(enqId).catch(() => {});
                  }
                  if (!isExternalSignOut()) {
                    writeLocalPinnedStudyCards(stateRef.current.settings.pinnedStudyCards);
                  }
                  return;
                }
                try {
                  const persisted = await enqueueOfflineMutation(m);
                  enqueuedMigIds.push(m.id);
                  if (!persisted) migEnqueueOk = false;
                } catch {
                  migEnqueueOk = false;
                }
                if (isPullAborted()) {
                  for (const enqId of enqueuedMigIds) {
                    await removeOfflineMutation(enqId).catch(() => {});
                  }
                  if (!isExternalSignOut()) {
                    writeLocalPinnedStudyCards(stateRef.current.settings.pinnedStudyCards);
                  }
                  return;
                }
              }
              if (migEnqueueOk) {
                pendingLocalGardenMigRef.current = { migrated: false, removedBloomIds: [] };
                try {
                  window.localStorage.removeItem(PENDING_GARDEN_MIG_STORAGE_KEY);
                } catch {
                  // Ignore storage errors
                }
              } else {
                const pendingMig = { migrated: true, removedBloomIds: removedIds };
                pendingLocalGardenMigRef.current = pendingMig;
                try {
                  window.localStorage.setItem(
                    PENDING_GARDEN_MIG_STORAGE_KEY,
                    JSON.stringify(pendingMig)
                  );
                } catch {
                  // Ignore storage errors
                }
              }
              const queuedNow = await safeListOfflineMutations();
              if (isPullAborted()) {
                if (!isExternalSignOut()) {
                  writeLocalPinnedStudyCards(stateRef.current.settings.pinnedStudyCards);
                }
                return;
              }
              setPendingOfflineCount(
                queuedNow.filter((m) => !m.userId || m.userId === user.id).length
              );
            }
            const queuedReadings = res.customReadings
              ? (await safeListOfflineMutations())
                  .filter(
                    (m): m is Extract<OfflineMutation, { kind: "upsert_custom_reading" }> =>
                      m.kind === "upsert_custom_reading" && (!m.userId || m.userId === user.id)
                  )
                  .map((m) => m.reading)
              : [];
            if (isPullAborted()) {
              if (!isExternalSignOut()) {
                writeLocalPinnedStudyCards(stateRef.current.settings.pinnedStudyCards);
              }
              return;
            }
            // If a local rep/undo/backup/setting mutation occurred while the pull was in flight,
            // skip applying the pre-mutation snapshot and re-pull after the queued mutation flushes.
            if (localMutationEpochRef.current !== pullEpoch) {
              if (!isExternalSignOut()) {
                writeLocalPinnedStudyCards(stateRef.current.settings.pinnedStudyCards);
              }
              if (migrationStillPending) {
                const isOffline = typeof navigator !== "undefined" && !navigator.onLine;
                setSyncStatus(isOffline ? "offline" : "error");
                setSyncError(isOffline ? null : "Some changes remain queued offline for retry");
                lastVisibilitySyncRef.current = 0;
              }
              needsRetry = true;
              return;
            }
            if (res.gardenScaleMigrated) {
              clearRepUndo();
              dailyPlantGrowthRef.current = { date: "", growths: {} };
              setDailyPlantGrowthRecord({ date: "", growths: {} });
              try {
                window.localStorage.removeItem(DAILY_PLANT_GROWTH_KEY);
              } catch {
                // Ignore storage errors
              }
            }
            if (
              !migrationStillPending &&
              (res.statePatch.settings?.gardenScaleVersion ??
                stateRef.current.settings.gardenScaleVersion ??
                1) >= GARDEN_SCALE_VERSION
            ) {
              cloudGardenScaleSyncedRef.current = user.id;
              pendingLocalGardenMigRef.current = { migrated: false, removedBloomIds: [] };
              try {
                window.localStorage.removeItem(PENDING_GARDEN_MIG_STORAGE_KEY);
              } catch {
                // Ignore storage errors
              }
            }
            if (Object.keys(res.statePatch).length > 0) {
              const prev = stateRef.current;
              let next = applyWeeklyCreditAccrual(
                {
                  ...prev,
                  ...res.statePatch,
                  extraItems: res.statePatch.extraItems ?? prev.extraItems,
                  settings: {
                    ...prev.settings,
                    ...(res.statePatch.settings ?? {}),
                    askLogs: prev.settings.askLogs,
                  },
                },
                Date.now()
              );
              const snap = repUndoRef.current;
              const syncNow = new Date();
              const nextForUndoCheck = snap
                ? normalizeGraceRolloverForRepUndo(prev, next, syncNow)
                : next;
              if (
                snap &&
                (!isRepUndoSnapshotValidForNow({
                  snap,
                  dailyEffort: nextForUndoCheck.dailyEffort,
                  studyCalendar: nextForUndoCheck.settings.studyCalendar,
                  now: syncNow,
                }) ||
                  shouldClearRepUndoAfterSync(prev, nextForUndoCheck, snap.itemId, snap))
              ) {
                clearRepUndo();
              }
              if (
                (dailyPlantGrowthRef.current.date || next.settings.dailyPlantGrowth) &&
                !res.gardenScaleMigrated
              ) {
                const prevPlants = getActiveGardenPlants(prev.gardenActive, ["JP", "FR"]);
                const nextPlants = getActiveGardenPlants(next.gardenActive, ["JP", "FR"]);
                const replacedLangs = new Set<Language>();
                const instanceReplacedLangs = new Set<Language>();
                for (const lang of ["JP", "FR"] as const) {
                  const prevPlant = prevPlants.find((p) => p.language === lang);
                  const nextPlant = nextPlants.find((p) => p.language === lang);
                  const samePlantedAt = (() => {
                    const a = prevPlant?.plantedAt;
                    const b = nextPlant?.plantedAt;
                    if (a == null && b == null) return true;
                    if (a == null || b == null) return false;
                    const aMs = Date.parse(a);
                    const bMs = Date.parse(b);
                    return Number.isFinite(aMs) && Number.isFinite(bMs) ? aMs === bMs : a === b;
                  })();
                  const instanceReplaced =
                    !prevPlant ||
                    !nextPlant ||
                    nextPlant.speciesId !== prevPlant.speciesId ||
                    !samePlantedAt;
                  const plantReplaced =
                    instanceReplaced ||
                    nextPlant.stage < prevPlant.stage;
                  if (instanceReplaced) {
                    instanceReplacedLangs.add(lang);
                  }
                  if (plantReplaced) {
                    replacedLangs.add(lang);
                  }
                }
                if (dailyPlantGrowthRef.current.date && replacedLangs.size > 0) {
                  let growthChanged = false;
                  const remainingGrowths: DailyPlantGrowths = {};
                  for (const lang of ["JP", "FR"] as const) {
                    const existingGrowth = dailyPlantGrowthRef.current.growths[lang];
                    if (!existingGrowth) continue;
                    if (replacedLangs.has(lang)) {
                      growthChanged = true;
                    } else {
                      remainingGrowths[lang] = existingGrowth;
                    }
                  }
                  if (growthChanged) {
                    const nextGrowthRec: { date: string; growths: DailyPlantGrowths } =
                      Object.keys(remainingGrowths).length > 0
                        ? { date: dailyPlantGrowthRef.current.date, growths: remainingGrowths }
                        : { date: "", growths: {} };
                    dailyPlantGrowthRef.current = nextGrowthRec;
                    setDailyPlantGrowthRecord(nextGrowthRec);
                    try {
                      if (nextGrowthRec.date) {
                        window.localStorage.setItem(
                          DAILY_PLANT_GROWTH_KEY,
                          JSON.stringify(nextGrowthRec)
                        );
                      } else {
                        window.localStorage.removeItem(DAILY_PLANT_GROWTH_KEY);
                      }
                    } catch {
                      // Ignore storage errors
                    }
                  }
                }
                if (next.settings.dailyPlantGrowth) {
                  const curGrowth = next.settings.dailyPlantGrowth;
                  let cloudPruned = false;
                  const prunedGrowths: DailyPlantGrowths = {};
                  for (const lang of ["JP", "FR"] as const) {
                    const g = curGrowth.growths[lang];
                    if (!g) continue;
                    const nextPlant = nextPlants.find((p) => p.language === lang);
                    if (!nextPlant || nextPlant.stage === 0 || g.toStage > nextPlant.stage) {
                      cloudPruned = true;
                    } else {
                      prunedGrowths[lang] = g;
                    }
                  }
                  const prunedSeen: NonNullable<DailyPlantGrowthRecord["seen"]> = {};
                  if (curGrowth.seen) {
                    for (const lang of ["JP", "FR"] as const) {
                      const s = curGrowth.seen[lang];
                      if (!s) continue;
                      const nextPlant = nextPlants.find((p) => p.language === lang);
                      if (
                        !nextPlant ||
                        s.speciesId !== nextPlant.speciesId ||
                        instanceReplacedLangs.has(lang)
                      ) {
                        cloudPruned = true;
                      } else {
                        prunedSeen[lang] = s;
                      }
                    }
                  }
                  if (cloudPruned) {
                    const nextCloudGrowth = sanitizeDailyPlantGrowth({
                      date: curGrowth.date,
                      growths: prunedGrowths,
                      ...(Object.keys(prunedSeen).length > 0 ? { seen: prunedSeen } : {}),
                    });
                    const updatedSettings: UserSettings = { ...next.settings };
                    if (nextCloudGrowth) {
                      updatedSettings.dailyPlantGrowth = nextCloudGrowth;
                    } else {
                      delete updatedSettings.dailyPlantGrowth;
                    }
                    next = { ...next, settings: updatedSettings };
                  }
                }
              }
              if (
                isAdminRef.current &&
                !(prev.settings.koreaderSync?.enabled ?? true) &&
                (next.settings.koreaderSync?.enabled ?? true)
              ) {
                koreaderCardsLoadedForUserRef.current = null;
                koreaderCardsEverLoadedForUserRef.current = null;
                setKoreaderCardsLoaded(false);
              }
              tabLocalStorageStaleRef.current = false;
              storageClearedExternallyRef.current = false;
              persistStateToLocalStorage(next);
              lastLocalSyncStateRef.current = next;
              skipNextLocalPersistRef.current = true;
              skipLocalPersistStateRef.current = next;
              stateRef.current = next;
              setState(next);

              const syncedCal = res.statePatch.settings?.studyCalendar;
              const syncedEffort = res.statePatch.dailyEffort ?? next.dailyEffort;
              if (!res.bootstrappedNewAccount && res.statePatch.settings !== undefined) {
                const activeDate = resolveEffectiveStudyDate(syncedEffort, new Date());
                const dayRec = syncedCal?.[activeDate];
                const authoritativeNew: DailyNewCardsTracker = {
                  date: activeDate,
                  regular: Math.max(0, Math.floor(dayRec?.newCards?.regular ?? 0)),
                  classNotes: Math.max(0, Math.floor(dayRec?.newCards?.classNotes ?? 0)),
                  koreader: Math.max(0, Math.floor(dayRec?.newCards?.koreader ?? 0)),
                };
                dailyNewCardsRef.current = authoritativeNew;
                setDailyNewCards(authoritativeNew);
                try {
                  window.localStorage.setItem(
                    DAILY_NEW_CARDS_KEY,
                    JSON.stringify(authoritativeNew)
                  );
                } catch {
                  // Ignore storage write errors
                }
              }
            } else if (res.bootstrappedNewAccount) {
              tabLocalStorageStaleRef.current = false;
              persistStateToLocalStorage(stateRef.current);
              lastLocalSyncStateRef.current = stateRef.current;
            }
            const weeklySyncActiveDate = resolveEffectiveStudyDate(
              res.statePatch.dailyEffort ?? stateRef.current.dailyEffort,
              new Date()
            );
            const weeklySyncWeekStart = startOfIsoWeekIsoDate(weeklySyncActiveDate);
            if (res.bootstrappedNewAccount) {
              storageClearedExternallyRef.current = false;
              const guestIds =
                weeklyAwardedRef.current &&
                weeklyAwardedRef.current.userId === null &&
                weeklyAwardedRef.current.weekStart === weeklySyncWeekStart
                  ? new Set(weeklyAwardedRef.current.ids)
                  : readWeeklyAwardedSet(weeklySyncWeekStart, null);
              if (guestIds.size > 0) {
                const mergedIds = new Set([
                  ...readWeeklyAwardedSet(weeklySyncWeekStart, user.id),
                  ...guestIds,
                ]);
                weeklyAwardedRef.current = {
                  userId: user.id,
                  weekStart: weeklySyncWeekStart,
                  ids: mergedIds,
                };
                writeWeeklyAwardedSet(weeklySyncWeekStart, mergedIds, user.id);
              }
            } else {
              if (weeklyAwardedRef.current && weeklyAwardedRef.current.userId !== user.id) {
                weeklyAwardedRef.current = null;
              }
              clearMismatchedWeeklyAwardedSet(user.id);
            }
            if (res.readingProgress) {
              readingProgressRef.current = res.readingProgress;
              setReadingProgress(res.readingProgress);
            }
            if (res.customReadings) {
              const cloudIds = new Set(res.customReadings.map((r) => r.id));
              const mergedCustomReadings = [
                ...queuedReadings.filter((r) => !cloudIds.has(r.id)),
                ...res.customReadings,
              ];
              customReadingsRef.current = mergedCustomReadings;
              setCustomReadings(mergedCustomReadings);
            }
            if (res.customVideos) {
              customVideosRef.current = res.customVideos;
              setCustomVideos(res.customVideos);
            }
            restoreFailedRef.current = false;
            setIsRestoreBlocked(false);
            lastVisibilitySyncRef.current = Date.now();
            if (
              isAdminRef.current &&
              (koreaderCardsLoadedForUserRef.current === user.id ||
                koreaderCardsInFlightRef.current === null)
            ) {
              koreaderCardsLoadedForUserRef.current = null;
              setKoreaderRefreshVersion((v) => v + 1);
            }
            if (migrationStillPending) {
              const isOffline = typeof navigator !== "undefined" && !navigator.onLine;
              setSyncStatus(isOffline ? "offline" : "error");
              setSyncError(isOffline ? null : "Some changes remain queued offline for retry");
              lastVisibilitySyncRef.current = 0;
            } else {
              setSyncStatus("synced");
            }
          } catch (err) {
            if (pullStarted && !isExternalSignOut()) {
              writeLocalPinnedStudyCards(stateRef.current.settings.pinnedStudyCards);
            }
            if (cloudUserRef.current?.id !== user.id || isExternalSignOut()) return;
            const isOffline = typeof navigator !== "undefined" && !navigator.onLine;
            setSyncStatus(isOffline ? "offline" : "error");
            setSyncError(
              isOffline ? null : err instanceof Error ? err.message : "Unable to sync with cloud"
            );
            lastVisibilitySyncRef.current = 0;
          }
        });
        if (!needsRetry || cloudUserRef.current?.id !== user.id) return;
      }
      // Exhausted retries under sustained local writes; allow immediate follow-up sync
      // and settle syncStatus out of "syncing" if no local enqueue is still pending.
      lastVisibilitySyncRef.current = 0;
      const exhaustedEpoch = localMutationEpochRef.current;
      if (
        cloudUserRef.current?.id === user.id &&
        !restoringBackupRef.current &&
        !restoreFailedRef.current &&
        pendingEnqueueTokensRef.current.size === 0
      ) {
        await enqueueCloudWork(async () => {
          if (
            cloudUserRef.current?.id !== user.id ||
            restoringBackupRef.current ||
            restoreFailedRef.current ||
            pendingEnqueueTokensRef.current.size > 0 ||
            localMutationEpochRef.current !== exhaustedEpoch
          ) {
            return;
          }
          if (typeof navigator !== "undefined" && !navigator.onLine) {
            setSyncStatus("offline");
            setSyncError(null);
            return;
          }
          const remaining = (await safeListOfflineMutations()).filter(
            (m) => !m.userId || m.userId === user.id
          );
          if (
            cloudUserRef.current?.id !== user.id ||
            restoringBackupRef.current ||
            restoreFailedRef.current ||
            pendingEnqueueTokensRef.current.size > 0 ||
            localMutationEpochRef.current !== exhaustedEpoch
          ) {
            return;
          }
          setPendingOfflineCount(remaining.length);
          if (remaining.length > 0) {
            setSyncStatus("error");
            setSyncError("Some changes remain queued offline for retry");
          } else {
            setSyncStatus("synced");
            setSyncError(null);
          }
        });
      }
      } finally {
        syncDownInFlightTokensRef.current.delete(syncToken);
      }
    },
    [clearRepUndo, enqueueCloudWork, flushOfflineQueue, safeListOfflineMutations]
  );

  // Hydrate persisted state from localStorage & sync real wall-clock time on client mount
  useEffect(() => {
    let cancelled = false;
    queueMicrotask(() => {
      if (cancelled) return;
      const liveNow = new Date();
      setClientNow(liveNow);
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const isPlain = (v: unknown): v is Record<string, unknown> =>
            typeof v === "object" && v !== null && !Array.isArray(v);
          const parsedRaw: unknown = JSON.parse(raw);
          const parsed = isPlain(parsedRaw) ? (parsedRaw as Partial<NookStoreState>) : {};
          const defaults = buildDefaultState(liveNow);
          const validDailyEffort =
            isPlain(parsed.dailyEffort) &&
            typeof parsed.dailyEffort.studyDate === "string" &&
            typeof parsed.dailyEffort.effortPoints === "number" &&
            Number.isFinite(parsed.dailyEffort.effortPoints) &&
            typeof parsed.dailyEffort.dailyStageAwarded === "boolean"
              ? { ...defaults.dailyEffort, ...parsed.dailyEffort }
              : defaults.dailyEffort;
          const validGardenActive = sanitizeHydratedGardenActive(
            parsed.gardenActive,
            defaults.gardenActive
          );
          const parsedSettings: Partial<UserSettings> = isPlain(parsed.settings)
            ? (parsed.settings as Partial<UserSettings>)
            : {};
          const cleanWaitingQueue = sanitizeGardenWaitingQueue(parsedSettings.gardenWaitingQueue);
          const rawGardenScaleVersion =
            typeof parsedSettings.gardenScaleVersion === "number" &&
            Number.isFinite(parsedSettings.gardenScaleVersion)
              ? parsedSettings.gardenScaleVersion
              : undefined;
          const rawGardenBlooms: GardenBloomEvent[] = Array.isArray(parsed.gardenBlooms)
            ? parsed.gardenBlooms.filter(
                (b): b is GardenBloomEvent =>
                  isPlain(b) &&
                  typeof b.id === "string" &&
                  typeof b.speciesId === "string" &&
                  isBotanicalSpeciesId(b.speciesId) &&
                  (b.language === "JP" || b.language === "FR") &&
                  typeof b.reason === "string" &&
                  typeof b.bloomedAt === "string"
              )
            : defaults.gardenBlooms;
          const gardenScaleMig = migrateGardenScaleToV2({
            gardenActive: validGardenActive,
            dailyEffort: validDailyEffort,
            gardenBlooms: rawGardenBlooms,
            gardenWaitingQueue: cleanWaitingQueue,
            gardenScaleVersion: rawGardenScaleVersion,
          });
          if (gardenScaleMig.migrated) {
            const pendingMig = {
              migrated: true,
              removedBloomIds: gardenScaleMig.removedBloomIds,
            };
            pendingLocalGardenMigRef.current = pendingMig;
            try {
              window.localStorage.removeItem(LAST_REP_UNDO_KEY);
              window.localStorage.removeItem(DAILY_PLANT_GROWTH_KEY);
            } catch {
              // Ignore storage errors
            }
            try {
              window.localStorage.setItem(
                PENDING_GARDEN_MIG_STORAGE_KEY,
                JSON.stringify(pendingMig)
              );
            } catch {
              // Ignore storage errors
            }
          } else {
            try {
              const rawPendingMig = window.localStorage.getItem(PENDING_GARDEN_MIG_STORAGE_KEY);
              if (rawPendingMig) {
                const parsedMig = JSON.parse(rawPendingMig) as {
                  migrated?: unknown;
                  removedBloomIds?: unknown;
                };
                if (parsedMig && parsedMig.migrated === true) {
                  pendingLocalGardenMigRef.current = {
                    migrated: true,
                    removedBloomIds: Array.isArray(parsedMig.removedBloomIds)
                      ? parsedMig.removedBloomIds.filter(
                          (id): id is string => typeof id === "string"
                        )
                      : [],
                  };
                }
              }
            } catch {
              // Ignore storage errors
            }
          }
          const validCompositions: CompositionEntry[] = Array.isArray(parsed.compositions)
            ? parsed.compositions.filter(
                (c): c is CompositionEntry =>
                  isPlain(c) &&
                  typeof c.id === "string" &&
                  (c.language === "JP" || c.language === "FR") &&
                  typeof c.prompt === "string" &&
                  typeof c.essayText === "string" &&
                  typeof c.createdAt === "string" &&
                  isPlain(c.grading)
              )
            : defaults.compositions;
          const validExtraItems: StudyItem[] = Array.isArray(parsed.extraItems)
            ? parsed.extraItems.filter(
                (item): item is StudyItem =>
                  isPlain(item) &&
                  typeof item.id === "string" &&
                  item.id.trim().length > 0 &&
                  typeof item.unitId === "string" &&
                  item.unitId.trim().length > 0 &&
                  (item.language === "JP" || item.language === "FR") &&
                  typeof item.exerciseType === "string" &&
                  item.exerciseType.trim().length > 0 &&
                  isPlain(item.payload) &&
                  !isGrammarPatternVocabCard(item)
              )
            : defaults.extraItems;
          const cleanDeletedItemIds = sanitizeDeletedItemIds(parsedSettings.deletedItemIds);
          const cleanStudyLanguages =
            parsedSettings.studyLanguages !== undefined
              ? sanitizeStudyLanguages(parsedSettings.studyLanguages)
              : defaults.settings.studyLanguages;
          const merged = applyWeeklyCreditAccrual(
            {
              ...defaults,
              unitStates: {
                ...defaults.unitStates,
                ...(isPlain(parsed.unitStates) ? parsed.unitStates : {}),
              },
              reviewStates: isPlain(parsed.reviewStates)
                ? parsed.reviewStates
                : defaults.reviewStates,
              dailyEffort: gardenScaleMig.dailyEffort,
              gardenActive: sanitizeHydratedGardenActive(
                gardenScaleMig.gardenActive,
                defaults.gardenActive
              ),
              gardenBlooms: gardenScaleMig.gardenBlooms ?? rawGardenBlooms,
              compositions: validCompositions,
              extraItems: validExtraItems,
              settings: {
                ...defaults.settings,
                ...parsedSettings,
                deletedItemIds: cleanDeletedItemIds,
                studyLanguages: cleanStudyLanguages,
                gardenScaleVersion: gardenScaleMig.gardenScaleVersion,
                gardenWaitingQueue: sanitizeGardenWaitingQueue(gardenScaleMig.gardenWaitingQueue),
              },
            },
            liveNow.getTime()
          );
          const legacySaved = readLegacySavedForLaterIds();
          if (legacySaved.length > 0 && !merged.settings.savedForLater) {
            const activeDate = resolveEffectiveStudyDate(merged.dailyEffort, liveNow);
            merged.settings = {
              ...merged.settings,
              savedForLater: { date: activeDate, ids: legacySaved },
            };
            clearLegacySavedForLaterIds();
          }
          stateRef.current = merged;
          lastLocalSyncStateRef.current = merged;
          setState(merged);
          setHasLocalCache(true);
          if (merged.settings.uiLocale === "pt" && !areStudyItemPtOverlaysLoaded()) {
            void loadStudyItemPtOverlays()
              .then(() => {
                if (!cancelled) setPtItemsReady(true);
              })
              .catch(() => {});
          }
        } else {
          const fresh = buildDefaultState(liveNow);
          const legacySaved = readLegacySavedForLaterIds();
          if (legacySaved.length > 0) {
            const activeDate = resolveEffectiveStudyDate(fresh.dailyEffort, liveNow);
            fresh.settings = {
              ...fresh.settings,
              savedForLater: { date: activeDate, ids: legacySaved },
            };
            clearLegacySavedForLaterIds();
          }
          const localPinned = readLocalPinnedStudyCards();
          if (localPinned) {
            fresh.settings = {
              ...fresh.settings,
              pinnedStudyCards: {
                ...(fresh.settings.pinnedStudyCards ?? {}),
                ...localPinned.cards,
              },
            };
          }
          stateRef.current = fresh;
          lastLocalSyncStateRef.current = fresh;
          setState(fresh);
        }
      } catch {
        const fresh = buildDefaultState(liveNow);
        stateRef.current = fresh;
        lastLocalSyncStateRef.current = fresh;
        setState(fresh);
      }
      const savedPrefs = readStudyTogglePrefs(undefined, liveNow.getTime());
      setCanSpeakState(savedPrefs.canSpeak);
      setSpeakSnoozedUntil(savedPrefs.speakSnoozedUntil);
      setCanListenState(savedPrefs.canListen);
      setListenSnoozedUntil(savedPrefs.listenSnoozedUntil);
      setQuickModeDate(savedPrefs.quickModeDate ?? null);
      setOnlineFirstDate(savedPrefs.onlineFirstDate ?? null);
      setWriteFirstDate(savedPrefs.writeFirstDate ?? null);

      const today = todayIsoDate(liveNow);
      const yesterday = previousIsoDate(liveNow);
      const activeStudyDate = resolveEffectiveStudyDate(stateRef.current.dailyEffort, liveNow);
      const isCurrentLocalDate = (d?: string): d is string =>
        Boolean(d && (d === today || d === yesterday || d === activeStudyDate));

      try {
        const rawNewCards = window.localStorage.getItem(DAILY_NEW_CARDS_KEY);
        let parsedNewCards: DailyNewCardsTracker | null = null;
        if (rawNewCards) {
          const parsed = JSON.parse(rawNewCards) as {
            date?: string;
            regular?: number;
            classNotes?: number;
            koreader?: number;
          };
          if (isCurrentLocalDate(parsed?.date)) {
            parsedNewCards = {
              date: parsed.date,
              regular: Math.max(0, Number(parsed.regular) || 0),
              classNotes: Math.max(0, Number(parsed.classNotes) || 0),
              koreader: Math.max(0, Number(parsed.koreader) || 0),
            };
          }
        }
        const calNew = stateRef.current.settings.studyCalendar?.[activeStudyDate]?.newCards;
        const targetDate = parsedNewCards?.date ?? activeStudyDate;
        const sameDateAsCal = targetDate === activeStudyDate;
        if (parsedNewCards || calNew) {
          const hydratedNewCards: DailyNewCardsTracker = {
            date: targetDate,
            regular: Math.max(
              parsedNewCards?.regular ?? 0,
              sameDateAsCal ? Math.max(0, Math.floor(calNew?.regular ?? 0)) : 0
            ),
            classNotes: Math.max(
              parsedNewCards?.classNotes ?? 0,
              sameDateAsCal ? Math.max(0, Math.floor(calNew?.classNotes ?? 0)) : 0
            ),
            koreader: Math.max(
              parsedNewCards?.koreader ?? 0,
              sameDateAsCal ? Math.max(0, Math.floor(calNew?.koreader ?? 0)) : 0
            ),
          };
          dailyNewCardsRef.current = hydratedNewCards;
          setDailyNewCards(hydratedNewCards);
        }
      } catch {
        // Ignore storage access errors
      }

      try {
        const rawNewPool = window.localStorage.getItem(DAILY_NEW_POOL_STORAGE_KEY);
        if (rawNewPool) {
          const parsedPool = JSON.parse(rawNewPool) as { key?: unknown; ids?: unknown };
          if (
            typeof parsedPool?.key === "string" &&
            parsedPool.key.length > 0 &&
            Array.isArray(parsedPool.ids)
          ) {
            const cleanIds = parsedPool.ids.filter(
              (id): id is string => typeof id === "string" && id.trim().length > 0
            );
            if (cleanIds.length > 0) {
              setDailyNewPool({ key: parsedPool.key, ids: cleanIds });
            }
          }
        }
      } catch {
        // Ignore storage access errors
      }

      try {
        const rawLastUndo = window.localStorage.getItem(LAST_REP_UNDO_KEY);
        if (rawLastUndo) {
          const parsedUndo = JSON.parse(rawLastUndo) as {
            date?: string;
            snapshot?: RepUndoSnapshot;
            incrementedNewCard?: { date: string; kind: DailyNewCardKind } | null;
            prevPlantGrowth?: { date: string; growths: DailyPlantGrowths } | null;
          };
          const inGraceYesterdayUndo = isHydratedGraceYesterdayUndo({
            undoDate: parsedUndo?.date,
            dailyEffort: stateRef.current.dailyEffort,
            studyCalendar: stateRef.current.settings.studyCalendar,
            now: liveNow,
          });
          const snapRaw = parsedUndo?.snapshot as unknown;
          const isPlainObj = (v: unknown): v is Record<string, unknown> =>
            typeof v === "object" && v !== null && !Array.isArray(v);
          const validUndoSnap =
            isPlainObj(snapRaw) &&
            typeof snapRaw.itemId === "string" &&
            snapRaw.itemId.length > 0 &&
            typeof snapRaw.createdAtMs === "number" &&
            Number.isFinite(snapRaw.createdAtMs) &&
            isPlainObj(snapRaw.prevDailyEffort) &&
            typeof snapRaw.prevDailyEffort.studyDate === "string" &&
            typeof snapRaw.prevDailyEffort.effortPoints === "number" &&
            Number.isFinite(snapRaw.prevDailyEffort.effortPoints) &&
            typeof snapRaw.prevDailyEffort.dailyStageAwarded === "boolean" &&
            isPlainObj(snapRaw.prevGardenActive) &&
            typeof snapRaw.prevGardenActive.speciesId === "string" &&
            isBotanicalSpeciesId(snapRaw.prevGardenActive.speciesId) &&
            Array.isArray(snapRaw.prevGardenBlooms) &&
            (snapRaw.prevReviewState === undefined || isPlainObj(snapRaw.prevReviewState));
          if ((parsedUndo?.date === activeStudyDate || inGraceYesterdayUndo) && validUndoSnap) {
            const snap = parsedUndo.snapshot!;
            const hydratedSnap: RepUndoSnapshot = {
              ...snap,
              prevGardenActive: sanitizeHydratedGardenActive(
                snap.prevGardenActive,
                stateRef.current.gardenActive
              ),
              prevReviewState: snap.prevReviewState
                ? {
                    ...snap.prevReviewState,
                    fsrsCard: hydrateCard(snap.prevReviewState.fsrsCard),
                  }
                : undefined,
            };
            repUndoRef.current = hydratedSnap;
            lastIncrementedNewCardRef.current = parsedUndo.incrementedNewCard ?? null;
            prevDailyPlantGrowthRef.current = parsedUndo.prevPlantGrowth ?? null;
            setRepUndoSnapshot(hydratedSnap);
          } else {
            window.localStorage.removeItem(LAST_REP_UNDO_KEY);
          }
        }
      } catch {
        // Ignore storage access errors
      }

      try {
        const rawKoreaderCards = window.localStorage.getItem(KOREADER_CARDS_CACHE_KEY);
        if (rawKoreaderCards) {
          const parsed = JSON.parse(rawKoreaderCards) as unknown;
          if (Array.isArray(parsed)) {
            setKoreaderCards(parsed as KoreaderClientCard[]);
          }
        }
      } catch {
        // Ignore storage access errors
      }

      try {
        const rawGrowth = window.localStorage.getItem(DAILY_PLANT_GROWTH_KEY);
        if (rawGrowth) {
          const parsed = JSON.parse(rawGrowth) as {
            date?: string;
            growths?: Record<string, unknown>;
          };
          if (
            isCurrentLocalDate(parsed?.date) &&
            parsed.growths &&
            typeof parsed.growths === "object" &&
            !Array.isArray(parsed.growths)
          ) {
            const cleanGrowths: DailyPlantGrowths = {};
            for (const lang of ["JP", "FR"] as const) {
              const entry = Object.hasOwn(parsed.growths, lang)
                ? parsed.growths[lang]
                : undefined;
              if (
                entry &&
                typeof entry === "object" &&
                typeof (entry as { fromStage?: unknown }).fromStage === "number" &&
                Number.isFinite((entry as { fromStage: number }).fromStage) &&
                typeof (entry as { toStage?: unknown }).toStage === "number" &&
                Number.isFinite((entry as { toStage: number }).toStage)
              ) {
                cleanGrowths[lang] = {
                  fromStage: clampPlantStage((entry as { fromStage: number }).fromStage),
                  toStage: clampPlantStage((entry as { toStage: number }).toStage),
                };
              }
            }
            const hydratedGrowth = {
              date: parsed.date,
              growths: cleanGrowths,
            };
            dailyPlantGrowthRef.current = hydratedGrowth;
            setDailyPlantGrowthRecord(hydratedGrowth);
          }
        }
      } catch {
        // Ignore storage access errors
      }

      const savedReading = readReadingProgress();
      readingProgressRef.current = savedReading;
      setReadingProgress(savedReading);
      const savedCustom = readCustomReadings();
      customReadingsRef.current = savedCustom;
      setCustomReadings(savedCustom);
      const savedVideos = readCustomWatchVideos();
      customVideosRef.current = savedVideos;
      setCustomVideos(savedVideos);
      void safeListOfflineMutations()
        .then((rows) => {
          if (!cancelled) setPendingOfflineCount(rows.length);
        })
        .catch(() => {});
      const bootClient = supabaseRef.current ?? createSupabaseBrowserClient();
      if (bootClient) {
        supabaseRef.current = bootClient;
        const cachedUser = readCachedCloudUser();
        if (cachedUser) {
          cloudUserRef.current = cachedUser;
          setCloudUser(cachedUser);
        }
      }
      setHydrated(true);
    });
    return () => {
      cancelled = true;
    };
  }, [safeListOfflineMutations]);

  // Keep clientNow fresh across midnight / overnight PWA sessions so daily goals and due queues roll over automatically
  useEffect(() => {
    if (!hydrated) return;
    const refreshClock = () => {
      const now = new Date();
      setClientNow(now);
      const accrued = applyWeeklyCreditAccrual(stateRef.current, now.getTime());
      if (accrued !== stateRef.current) {
        stateRef.current = accrued;
        setState(accrued);
      }
      const snap = repUndoRef.current;
      if (
        snap &&
        !isRepUndoSnapshotValidForNow({
          snap,
          dailyEffort: stateRef.current.dailyEffort,
          studyCalendar: stateRef.current.settings.studyCalendar,
          now,
        })
      ) {
        clearRepUndo();
      }
      if (lastQueueCompletedDateRef.current) {
        const activeDate = resolveEffectiveStudyDate(stateRef.current.dailyEffort, now);
        const inGraceYesterday =
          getBrasiliaHour(now) < DAY_GRACE_CUTOFF_HOUR_BRT &&
          lastQueueCompletedDateRef.current === previousIsoDate(now);
        if (lastQueueCompletedDateRef.current !== activeDate && !inGraceYesterday) {
          lastQueueCompletedDateRef.current = null;
        }
      }
    };
    const onVisibility = () => {
      if (document.visibilityState === "visible") refreshClock();
    };
    window.addEventListener("focus", refreshClock);
    document.addEventListener("visibilitychange", onVisibility);
    const intervalId = window.setInterval(() => {
      if (document.visibilityState === "visible") refreshClock();
    }, 60_000);
    return () => {
      window.removeEventListener("focus", refreshClock);
      document.removeEventListener("visibilitychange", onVisibility);
      window.clearInterval(intervalId);
    };
  }, [clearRepUndo, hydrated]);

  // Connect Supabase Auth, multi-device Postgres sync, and offline->online auto-replay
  useEffect(() => {
    if (!hydrated) return;
    const client = supabaseRef.current ?? createSupabaseBrowserClient();
    if (!client) {
      queueMicrotask(() => setCloudSyncReady(true));
      return;
    }
    supabaseRef.current = client;

    let active = true;
    const bootAuthEpoch = authEpochRef.current;
    let initialSessionEpoch: number | null = null;
    let initialSessionUserId: string | null = null;

    const scheduleAccountIndexedDbCleanup = (
      departingUserId: string | null,
      clearBackups: boolean
    ) => {
      void enqueueCloudWork(async () => {
        const queued = await safeListOfflineMutations();
        let remaining = 0;
        for (const m of queued) {
          const currentId = cloudUserRef.current?.id ?? null;
          const sharedCachedUserId = readCachedCloudUser()?.id ?? null;
          const isOwnedByActiveUser =
            (currentId !== null && m.userId === currentId) ||
            (sharedCachedUserId !== null && m.userId === sharedCachedUserId);
          const shouldRemove =
            !isOwnedByActiveUser &&
            ((departingUserId !== null && m.userId === departingUserId) ||
              (sharedCachedUserId === currentId &&
                (currentId === null || m.userId !== currentId)));
          if (shouldRemove) {
            let removed = true;
            await removeOfflineMutation(m.id).catch(() => {
              removed = false;
            });
            if (!removed && currentId !== null && (!m.userId || m.userId === currentId)) {
              remaining += 1;
            }
          } else if (currentId !== null && (!m.userId || m.userId === currentId)) {
            remaining += 1;
          }
        }
        const finalId = cloudUserRef.current?.id ?? null;
        const finalSharedId = readCachedCloudUser()?.id ?? null;
        if (
          clearBackups &&
          finalSharedId === finalId &&
          (finalId === null || (departingUserId !== null && finalId !== departingUserId))
        ) {
          await clearDailyBackupSnapshots().catch(() => {});
        }
        if ((cloudUserRef.current?.id ?? null) === finalId) {
          setPendingOfflineCount(finalId === null ? 0 : remaining);
        }
      });
    };

    client.auth
      .getUser()
      .then(async ({ data, error }) => {
        const isBootEpoch = authEpochRef.current === bootAuthEpoch;
        const isInitialSessionEpoch =
          initialSessionEpoch !== null && authEpochRef.current === initialSessionEpoch;
        if (!active || (!isBootEpoch && !isInitialSessionEpoch)) return;
        if (data.user) {
          if (isInitialSessionEpoch && initialSessionUserId === data.user.id) {
            return;
          }
          if (isInitialSessionEpoch) {
            authEpochRef.current += 1;
          }
          const info: CloudUserInfo = { id: data.user.id, email: data.user.email ?? null };
          const prevUserId = cloudUserRef.current?.id ?? null;
          const switchedAccount = Boolean(prevUserId && prevUserId !== info.id);
          const isNewSessionUser = prevUserId !== info.id;
          const sharedStorageAlreadyOwnedByIncoming = readCachedCloudUser()?.id === info.id;
          if (switchedAccount) {
            localMutationEpochRef.current += 1;
            resetAccountScopedState({
              skipLocalStorageClear: sharedStorageAlreadyOwnedByIncoming,
            });
          }
          if (isNewSessionUser) {
            setCloudSyncReady(false);
            setAiStatusLoaded(false);
            koreaderCardsLoadedForUserRef.current = null;
            koreaderCardsEverLoadedForUserRef.current = null;
            setKoreaderCardsLoaded(false);
          }
          writeCachedCloudUser(info);
          storageClearedExternallyRef.current = false;
          setCloudUser(info);
          cloudUserRef.current = info;
          if (switchedAccount) {
            scheduleAccountIndexedDbCleanup(prevUserId, !sharedStorageAlreadyOwnedByIncoming);
          }
          const syncAuthEpoch = authEpochRef.current;
          void syncDownForUser(client, info).finally(() => {
            if (active && authEpochRef.current === syncAuthEpoch) setCloudSyncReady(true);
          });
          return;
        }
        if (isInitialSessionEpoch) {
          const isAuthRevoked = error?.status === 401 || error?.status === 403;
          if (!isAuthRevoked || signingOutRef.current) return;
          authEpochRef.current += 1;
          localMutationEpochRef.current += 1;
          const departingUserId = cloudUserRef.current?.id ?? null;
          const hadSignedInUser = Boolean(departingUserId);
          const sharedCachedUser = readCachedCloudUser();
          const ownsSharedStorage =
            (Boolean(departingUserId) && sharedCachedUser?.id === departingUserId) ||
            (sharedCachedUser === null && !storageClearedExternallyRef.current);
          const hasForeignSharedUser =
            sharedCachedUser !== null && sharedCachedUser.id !== departingUserId;
          if (hadSignedInUser) {
            resetAccountScopedState({
              skipLocalStorageClear: !ownsSharedStorage,
              preserveExternalStorageFlag: !ownsSharedStorage,
            });
          }
          if (ownsSharedStorage || (!hadSignedInUser && !storageClearedExternallyRef.current)) {
            clearCachedCloudUser();
          } else if (hasForeignSharedUser) {
            storageClearedExternallyRef.current = true;
          }
          setCloudUser(null);
          cloudUserRef.current = null;
          setSyncStatus("local");
          setSyncError(null);
          setCloudSyncReady(true);
          scheduleAccountIndexedDbCleanup(departingUserId, hadSignedInUser && ownsSharedStorage);
          void client.auth.signOut({ scope: "local" }).catch(() => {});
          return;
        }
        const isOfflineNow = typeof navigator !== "undefined" && !navigator.onLine;
        const isOfflineOrNetworkErr =
          isOfflineNow ||
          error?.name === "AuthRetryableFetchError" ||
          error?.status === 0;
        if (isOfflineOrNetworkErr) {
          // When offline (especially >1h after the JWT expires), both getUser() and getSession()
          // can return null. Fall back to the cached session or LAST_CLOUD_USER_KEY so offline
          // mutations still enqueue in IndexedDB and replay cleanly on reconnect.
          const { data: sessionData } = await client.auth.getSession().catch(() => ({
            data: { session: null },
          }));
          if (!active || authEpochRef.current !== bootAuthEpoch) return;
          const cachedSessionUser = sessionData?.session?.user;
          const fallbackUser: CloudUserInfo | null = cachedSessionUser
            ? { id: cachedSessionUser.id, email: cachedSessionUser.email ?? null }
            : readCachedCloudUser();
          if (fallbackUser) {
            const prevUserId = cloudUserRef.current?.id ?? null;
            const switchedAccount = Boolean(prevUserId && prevUserId !== fallbackUser.id);
            const isNewSessionUser = prevUserId !== fallbackUser.id;
            const sharedStorageAlreadyOwnedByIncoming =
              readCachedCloudUser()?.id === fallbackUser.id;
            if (switchedAccount) {
              localMutationEpochRef.current += 1;
              resetAccountScopedState({
                skipLocalStorageClear: sharedStorageAlreadyOwnedByIncoming,
              });
              setSyncError(null);
            }
            if (isNewSessionUser) {
              setAiStatusLoaded(false);
              koreaderCardsLoadedForUserRef.current = null;
              koreaderCardsEverLoadedForUserRef.current = null;
              setKoreaderCardsLoaded(false);
            }
            if (cachedSessionUser) {
              writeCachedCloudUser(fallbackUser);
            }
            if (cachedSessionUser || sharedStorageAlreadyOwnedByIncoming) {
              storageClearedExternallyRef.current = false;
            }
            setCloudUser(fallbackUser);
            cloudUserRef.current = fallbackUser;
            if (switchedAccount) {
              scheduleAccountIndexedDbCleanup(prevUserId, !sharedStorageAlreadyOwnedByIncoming);
            }
            setSyncStatus(
              typeof navigator !== "undefined" && !navigator.onLine ? "offline" : "error"
            );
            setCloudSyncReady(true);
            return;
          }
        }
        const departingUserId = cloudUserRef.current?.id ?? null;
        const hadSignedInUser = Boolean(departingUserId) && !signingOutRef.current;
        const sharedCachedUser = readCachedCloudUser();
        const ownsSharedStorage =
          (Boolean(departingUserId) && sharedCachedUser?.id === departingUserId) ||
          (sharedCachedUser === null && !storageClearedExternallyRef.current);
        const hasForeignSharedUser =
          sharedCachedUser !== null &&
          sharedCachedUser.id !== departingUserId &&
          (hadSignedInUser || storageClearedExternallyRef.current);
        if (hadSignedInUser) {
          localMutationEpochRef.current += 1;
          resetAccountScopedState({
            skipLocalStorageClear: !ownsSharedStorage,
            preserveExternalStorageFlag: !ownsSharedStorage,
          });
        }
        if (ownsSharedStorage || (!hadSignedInUser && !storageClearedExternallyRef.current)) {
          clearCachedCloudUser();
        } else if (hasForeignSharedUser) {
          storageClearedExternallyRef.current = true;
        }
        setCloudUser(null);
        cloudUserRef.current = null;
        setSyncStatus("local");
        setSyncError(null);
        setCloudSyncReady(true);
        scheduleAccountIndexedDbCleanup(departingUserId, hadSignedInUser && ownsSharedStorage);
      })
      .catch(() => {
        if (active && authEpochRef.current === bootAuthEpoch) {
          const offline = typeof navigator !== "undefined" && !navigator.onLine;
          if (offline && !cloudUserRef.current) {
            const fallbackUser = readCachedCloudUser();
            if (fallbackUser) {
              setCloudUser(fallbackUser);
              cloudUserRef.current = fallbackUser;
            }
          }
          setSyncStatus(cloudUserRef.current ? (offline ? "offline" : "error") : "local");
          setCloudSyncReady(true);
        }
      });

    const { data: sub } = client.auth.onAuthStateChange((event, session) => {
      if (!active) return;
      if (session?.user) {
        if (
          signingOutRef.current &&
          (event !== "SIGNED_IN" ||
            (signingOutUserIdRef.current !== null &&
              session.user.id === signingOutUserIdRef.current))
        ) {
          return;
        }
        signingOutRef.current = false;
        signingOutUserIdRef.current = null;
        const syncAuthEpoch = ++authEpochRef.current;
        if (event === "INITIAL_SESSION") {
          initialSessionEpoch = syncAuthEpoch;
          initialSessionUserId = session.user.id;
        }
        const info: CloudUserInfo = {
          id: session.user.id,
          email: session.user.email ?? null,
        };
        const prevUserId = cloudUserRef.current?.id ?? null;
        const switchedAccount = Boolean(prevUserId && prevUserId !== info.id);
        const isNewSessionUser = prevUserId !== info.id;
        const sharedStorageAlreadyOwnedByIncoming = readCachedCloudUser()?.id === info.id;
        if (switchedAccount) {
          localMutationEpochRef.current += 1;
          resetAccountScopedState({
            skipLocalStorageClear: sharedStorageAlreadyOwnedByIncoming,
          });
        }
        if (isNewSessionUser) {
          setCloudSyncReady(false);
          setAiStatusLoaded(false);
          koreaderCardsLoadedForUserRef.current = null;
          koreaderCardsEverLoadedForUserRef.current = null;
          setKoreaderCardsLoaded(false);
        }
        writeCachedCloudUser(info);
        storageClearedExternallyRef.current = false;
        setCloudUser(info);
        cloudUserRef.current = info;
        if (switchedAccount) {
          scheduleAccountIndexedDbCleanup(prevUserId, !sharedStorageAlreadyOwnedByIncoming);
        }
        void syncDownForUser(client, info).finally(() => {
          if (active && authEpochRef.current === syncAuthEpoch) setCloudSyncReady(true);
        });
      } else {
        const offline = typeof navigator !== "undefined" && !navigator.onLine;
        if (event === "INITIAL_SESSION") {
          if (offline) {
            const fallbackUser = cloudUserRef.current ?? readCachedCloudUser();
            if (fallbackUser) {
              setCloudUser(fallbackUser);
              cloudUserRef.current = fallbackUser;
              setSyncStatus("offline");
              setCloudSyncReady(true);
            }
          }
          return;
        }
        // signOutCloud() synchronously owns state reset, authEpoch, and IndexedDB cleanup;
        // do not let Supabase's internal SIGNED_OUT callback bump authEpochRef mid-sign-out.
        if (signingOutRef.current) {
          return;
        }
        authEpochRef.current += 1;
        localMutationEpochRef.current += 1;
        const departingUserId = cloudUserRef.current?.id ?? null;
        const hadSignedInUser = Boolean(departingUserId);
        const sharedCachedUser = readCachedCloudUser();
        const ownsSharedStorage =
          (Boolean(departingUserId) && sharedCachedUser?.id === departingUserId) ||
          (sharedCachedUser === null && !storageClearedExternallyRef.current);
        const hasForeignSharedUser =
          sharedCachedUser !== null && sharedCachedUser.id !== departingUserId;
        if (hadSignedInUser) {
          resetAccountScopedState({
            skipLocalStorageClear: !ownsSharedStorage,
            preserveExternalStorageFlag: !ownsSharedStorage,
          });
        }
        if (ownsSharedStorage || (!hadSignedInUser && !storageClearedExternallyRef.current)) {
          clearCachedCloudUser();
        } else if (hasForeignSharedUser) {
          storageClearedExternallyRef.current = true;
        }
        setCloudUser(null);
        cloudUserRef.current = null;
        setSyncStatus("local");
        setSyncError(null);
        setCloudSyncReady(true);
        scheduleAccountIndexedDbCleanup(departingUserId, hadSignedInUser && ownsSharedStorage);
      }
    });

    const triggerForegroundSync = () => {
      if (document.visibilityState !== "visible") return;
      if (typeof navigator !== "undefined" && !navigator.onLine) return;
      if (restoringBackupRef.current || restoreFailedRef.current) return;
      const user = cloudUserRef.current;
      if (!user) return;
      if (Array.from(syncDownInFlightTokensRef.current.values()).includes(user.id)) return;
      if (Date.now() - lastVisibilitySyncRef.current < 15_000) return;
      void syncDownForUser(client, user);
    };

    const onVisibilityChange = () => {
      triggerForegroundSync();
    };

    const onWindowFocus = () => {
      triggerForegroundSync();
    };

    const onOnline = () => {
      if (restoringBackupRef.current) return;
      if (restoreFailedRef.current) {
        if (cloudUserRef.current) setSyncStatus("error");
        return;
      }
      const user = cloudUserRef.current;
      if (!user) return;
      void syncDownForUser(client, user);
    };

    const onOffline = () => {
      if (restoringBackupRef.current) return;
      lastVisibilitySyncRef.current = 0;
      if (cloudUserRef.current) {
        setSyncStatus("offline");
        if (!restoreFailedRef.current) {
          setSyncError(null);
        }
      }
    };

    document.addEventListener("visibilitychange", onVisibilityChange);
    window.addEventListener("focus", onWindowFocus);
    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOffline);

    return () => {
      active = false;
      sub.subscription.unsubscribe();
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.removeEventListener("focus", onWindowFocus);
      window.removeEventListener("online", onOnline);
      window.removeEventListener("offline", onOffline);
    };
  }, [enqueueCloudWork, hydrated, resetAccountScopedState, safeListOfflineMutations, syncDownForUser]);

  // Persist every rep & state mutation immediately to localStorage
  // (Ask logs are trimmed to newest 50 recent + all starred for local cache; full history lives in Supabase)
  useEffect(() => {
    if (!hydrated) return;
    if (state !== stateRef.current) return;
    if (skipNextLocalPersistRef.current) {
      const skippedState = skipLocalPersistStateRef.current;
      skipNextLocalPersistRef.current = false;
      skipLocalPersistStateRef.current = null;
      if (skippedState === state) {
        return;
      }
    }
    if (
      storageClearedExternallyRef.current &&
      ((cloudUserRef.current !== null &&
        readCachedCloudUser()?.id !== cloudUserRef.current.id) ||
        (cloudUserRef.current === null && readCachedCloudUser() !== null))
    ) {
      return;
    }
    tabLocalStorageStaleRef.current = false;
    storageClearedExternallyRef.current = false;
    persistStateToLocalStorage(state);
    lastLocalSyncStateRef.current = state;
  }, [state, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    const onStorage = (event: StorageEvent) => {
      if (event.key !== null && event.key !== STORAGE_KEY) return;
      tabLocalStorageStaleRef.current = true;
      if (!event.newValue) {
        storageClearedExternallyRef.current = true;
        const baseState = stateRef.current;
        if (baseState.settings.devTimerStartedAt) {
          devAutoPausedRef.current = false;
          devPendingSecRef.current = 0;
          setDevAutoPausedRaw(false);
          const syncedState: NookStoreState = {
            ...baseState,
            settings: {
              ...baseState.settings,
              devTimerStartedAt: null,
            },
          };
          const hasUnpersistedLocalChanges = baseState !== lastLocalSyncStateRef.current;
          if (!hasUnpersistedLocalChanges) {
            skipNextLocalPersistRef.current = true;
            skipLocalPersistStateRef.current = syncedState;
            lastLocalSyncStateRef.current = syncedState;
          } else {
            skipNextLocalPersistRef.current = false;
            skipLocalPersistStateRef.current = null;
          }
          stateRef.current = syncedState;
          setState(syncedState);
        }
        return;
      }
      if ((readCachedCloudUser()?.id ?? null) !== (cloudUserRef.current?.id ?? null)) {
        storageClearedExternallyRef.current = true;
        return;
      }
      storageClearedExternallyRef.current = false;
      try {
        const parsed = JSON.parse(event.newValue) as {
          settings?: {
            devTimerStartedAt?: string | null;
            studyCalendar?: NookStoreState["settings"]["studyCalendar"];
          };
        } | null;
        const incomingDev = parsed?.settings?.devTimerStartedAt ?? null;
        const incomingCalendar =
          parsed?.settings?.studyCalendar &&
          typeof parsed.settings.studyCalendar === "object"
            ? parsed.settings.studyCalendar
            : undefined;
        const baseState = stateRef.current;
        const currentDev = baseState.settings.devTimerStartedAt ?? null;
        if (incomingDev !== currentDev) {
          if (!incomingDev) {
            devAutoPausedRef.current = false;
            devPendingSecRef.current = 0;
            setDevAutoPausedRaw(false);
          }
          const mergedCalendar = incomingCalendar
            ? mergeStudyCalendarLogs(baseState.settings.studyCalendar, incomingCalendar)
            : baseState.settings.studyCalendar;
          const syncedState: NookStoreState = {
            ...baseState,
            settings: {
              ...baseState.settings,
              devTimerStartedAt: incomingDev,
              studyCalendar: mergedCalendar,
            },
          };
          const hasUnpersistedLocalChanges = baseState !== lastLocalSyncStateRef.current;
          if (!hasUnpersistedLocalChanges) {
            skipNextLocalPersistRef.current = true;
            skipLocalPersistStateRef.current = syncedState;
            lastLocalSyncStateRef.current = syncedState;
          } else {
            skipNextLocalPersistRef.current = false;
            skipLocalPersistStateRef.current = null;
          }
          stateRef.current = syncedState;
          setState(syncedState);
        }
      } catch {
        // Ignore malformed cross-tab storage event
      }
    };
    const onCloudUserStorage = (event: StorageEvent) => {
      if (event.key !== LAST_CLOUD_USER_KEY) return;
      if ((readCachedCloudUser()?.id ?? null) !== (cloudUserRef.current?.id ?? null)) {
        tabLocalStorageStaleRef.current = true;
        storageClearedExternallyRef.current = true;
      }
    };
    const onPageHide = () => {
      if (
        storageClearedExternallyRef.current &&
        ((cloudUserRef.current !== null &&
          readCachedCloudUser()?.id !== cloudUserRef.current.id) ||
          (cloudUserRef.current === null && readCachedCloudUser() !== null))
      ) {
        return;
      }
      if (
        tabLocalStorageStaleRef.current &&
        stateRef.current === lastLocalSyncStateRef.current
      ) {
        return;
      }
      persistStateToLocalStorage(stateRef.current);
      lastLocalSyncStateRef.current = stateRef.current;
    };
    window.addEventListener("storage", onStorage);
    window.addEventListener("storage", onCloudUserStorage);
    window.addEventListener("pagehide", onPageHide);
    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("storage", onCloudUserStorage);
      window.removeEventListener("pagehide", onPageHide);
    };
  }, [hydrated]);

  // Fetch docSyncCursors and full Ask nook threads once per signed-in session so
  // rolling 7-day local snapshots match Cloud snapshots and manual Exports with zero per-review overhead.
  useEffect(() => {
    if (!hydrated) return;
    if (!cloudUser?.id) {
      cloudDocSyncCursorsRef.current = [];
      cloudAllAskLogsRef.current = [];
      deletedAskLogIdsRef.current.clear();
      localAskLogMutationsRef.current.clear();
      backupExtrasFetchedForUserRef.current = null;
      askLogsBackupCompleteForUserRef.current = null;
      askLogsAuthoritativeEpochRef.current += 1;
      askLogsWindowEpochRef.current += 1;
      docCursorsBackupLoadedForUserRef.current = null;
      docCursorsEpochRef.current += 1;
      return;
    }
    if (restoringBackupRef.current || restoreFailedRef.current || syncStatus === "syncing") return;
    const needCursors = docCursorsBackupLoadedForUserRef.current !== cloudUser.id;
    const needAskLogs = askLogsBackupCompleteForUserRef.current !== cloudUser.id;
    if (!needCursors && !needAskLogs) {
      backupExtrasFetchedForUserRef.current = cloudUser.id;
      return;
    }
    if (backupExtrasFetchedForUserRef.current === cloudUser.id) return;
    const supabase = supabaseRef.current ?? createSupabaseBrowserClient();
    if (!supabase) return;

    const targetUserId = cloudUser.id;
    const startRestoreEpoch = restoreEpochRef.current;
    const startDocCursorsEpoch = docCursorsEpochRef.current;
    const startAskLogsEpoch = askLogsAuthoritativeEpochRef.current;
    const startAskLogsWindowEpoch = askLogsWindowEpochRef.current;
    let wasUnmigratedAtStart = false;
    if (needAskLogs) {
      try {
        wasUnmigratedAtStart =
          typeof window !== "undefined" &&
          window.localStorage.getItem("nook_ask_logs_cloud_synced_v1") !== targetUserId;
      } catch {
        wasUnmigratedAtStart = false;
      }
    }
    backupExtrasFetchedForUserRef.current = targetUserId;
    void Promise.all([
      needCursors
        ? fetchDocSyncCursors(supabase, targetUserId).catch(() => null)
        : Promise.resolve(undefined),
      needAskLogs
        ? fetchAllAskLogsForBackup(supabase, targetUserId).catch(() => null)
        : Promise.resolve(undefined),
    ]).then(([cursors, allLogs]) => {
      if (
        cloudUserRef.current?.id !== targetUserId ||
        restoringBackupRef.current ||
        restoreFailedRef.current ||
        restoreEpochRef.current !== startRestoreEpoch
      ) {
        return;
      }
      const docCursorsStillCurrent = docCursorsEpochRef.current === startDocCursorsEpoch;
      const askLogsStillCurrent = askLogsAuthoritativeEpochRef.current === startAskLogsEpoch;
      if (
        (needCursors && cursors === null && docCursorsStillCurrent) ||
        (needAskLogs && allLogs === null && askLogsStillCurrent)
      ) {
        if (backupExtrasFetchedForUserRef.current === targetUserId) {
          backupExtrasFetchedForUserRef.current = null;
        }
      }
      let appliedCursors = false;
      if (cursors !== undefined && cursors !== null && docCursorsStillCurrent) {
        cloudDocSyncCursorsRef.current = cursors;
        docCursorsBackupLoadedForUserRef.current = targetUserId;
        appliedCursors = true;
      }
      let appliedAllLogs = false;
      if (allLogs !== undefined && allLogs !== null && askLogsStillCurrent) {
        const deletedIds = deletedAskLogIdsRef.current;
        const mutatedEntries = localAskLogMutationsRef.current;
        const isFirstTimeUnmigrated =
          wasUnmigratedAtStart &&
          (allLogs.length === 0 || allLogs.every((entry) => mutatedEntries.has(entry.id)));
        const byId = new Map<string, AskLogEntry>();
        for (const entry of allLogs) {
          if (deletedIds.has(entry.id)) continue;
          byId.set(entry.id, entry);
        }
        const currentLocalLogs = stateRef.current.settings.askLogs ?? [];
        for (const localEntry of currentLocalLogs) {
          if (deletedIds.has(localEntry.id)) continue;
          if (!isFirstTimeUnmigrated && !mutatedEntries.has(localEntry.id)) continue;
          const existing = byId.get(localEntry.id);
          if (!existing || localEntry.updatedAt >= existing.updatedAt) {
            byId.set(localEntry.id, localEntry);
          }
        }
        for (const mutatedEntry of mutatedEntries.values()) {
          if (deletedIds.has(mutatedEntry.id)) continue;
          const existing = byId.get(mutatedEntry.id);
          if (!existing || mutatedEntry.updatedAt >= existing.updatedAt) {
            byId.set(mutatedEntry.id, mutatedEntry);
          }
        }
        if (askLogsWindowEpochRef.current !== startAskLogsWindowEpoch) {
          const windowById = new Map<string, AskLogEntry>();
          let oldestWindowUnstarred: string | null = null;
          for (const entry of currentLocalLogs) {
            if (deletedIds.has(entry.id)) continue;
            windowById.set(entry.id, entry);
            if (!entry.starred) {
              if (oldestWindowUnstarred === null || entry.updatedAt < oldestWindowUnstarred) {
                oldestWindowUnstarred = entry.updatedAt;
              }
            }
          }
          for (const [id, entry] of Array.from(byId.entries())) {
            if (windowById.has(id) || mutatedEntries.has(id)) continue;
            if (
              entry.starred ||
              (oldestWindowUnstarred !== null && entry.updatedAt > oldestWindowUnstarred)
            ) {
              byId.delete(id);
            }
          }
          for (const [id, entry] of windowById.entries()) {
            const existing = byId.get(id);
            if (!existing || entry.updatedAt >= existing.updatedAt) {
              byId.set(id, entry);
            }
          }
        }
        cloudAllAskLogsRef.current = Array.from(byId.values()).sort((a, b) =>
          b.updatedAt.localeCompare(a.updatedAt)
        );
        localAskLogMutationsRef.current.clear();
        askLogsBackupCompleteForUserRef.current = targetUserId;
        appliedAllLogs = true;
      }
      if (appliedCursors || appliedAllLogs) {
        setBackupExtrasVersion((v) => v + 1);
      }
    });
  }, [hydrated, cloudUser?.id, syncStatus]);

  // Automatically maintain a rolling 7-day daily backup snapshot in IndexedDB
  useEffect(() => {
    const snapshotUserId = cloudUser?.id ?? null;
    if (
      !hydrated ||
      signingOutRef.current ||
      restoringBackupRef.current ||
      restoreFailedRef.current ||
      !cloudSyncReady ||
      syncStatus === "syncing" ||
      (storageClearedExternallyRef.current &&
        (readCachedCloudUser()?.id ?? null) !== snapshotUserId)
    ) {
      return;
    }
    const timer = window.setTimeout(() => {
      if (
        signingOutRef.current ||
        restoringBackupRef.current ||
        restoreFailedRef.current ||
        (cloudUserRef.current?.id ?? null) !== snapshotUserId ||
        (storageClearedExternallyRef.current &&
          (readCachedCloudUser()?.id ?? null) !== snapshotUserId)
      ) {
        return;
      }
      const cloudLogs = cloudAllAskLogsRef.current;
      const hasAuthoritativeCloudLogs =
        snapshotUserId !== null &&
        (askLogsBackupCompleteForUserRef.current === snapshotUserId || cloudLogs.length > 0);
      const stateForBackup: NookStoreState = hasAuthoritativeCloudLogs
        ? {
            ...state,
            settings: {
              ...state.settings,
              askLogs: cloudLogs,
            },
          }
        : state;
      const askLogsComplete =
        snapshotUserId === null || askLogsBackupCompleteForUserRef.current === snapshotUserId;
      const docSyncCursors =
        snapshotUserId !== null && docCursorsBackupLoadedForUserRef.current === snapshotUserId
          ? cloudDocSyncCursorsRef.current
          : undefined;
      const snapshotKoreaderCards =
        snapshotUserId === null
          ? undefined
          : isAdminRef.current && koreaderCardsLoadedForUserRef.current === snapshotUserId
            ? koreaderCards
            : undefined;

      void saveDailyBackupSnapshot(
        stateForBackup,
        {
          readingProgress,
          customReadings,
          customVideos,
          koreaderCards: snapshotKoreaderCards,
          docSyncCursors,
          askLogsComplete,
        },
        new Date(),
        snapshotUserId
      ).catch(() => {
        // Ignore IndexedDB quota or private-browsing errors
      });
    }, 1500);
    return () => {
      window.clearTimeout(timer);
    };
  }, [
    hydrated,
    cloudUser?.id,
    cloudSyncReady,
    syncStatus,
    state,
    readingProgress,
    customReadings,
    customVideos,
    koreaderCards,
    backupExtrasVersion,
    restoreCompletedVersion,
  ]);

  // Persist Study session toggles (Can speak, Speak snooze, Can listen, Listen snooze, Quick mode, Online first, Write first) across refreshes
  useEffect(() => {
    if (!hydrated) return;
    writeStudyTogglePrefs({
      canSpeak,
      canListen,
      speakSnoozedUntil,
      listenSnoozedUntil,
      quickModeDate,
      onlineFirstDate,
      writeFirstDate,
    });
  }, [
    canSpeak,
    canListen,
    speakSnoozedUntil,
    listenSnoozedUntil,
    quickModeDate,
    onlineFirstDate,
    writeFirstDate,
    hydrated,
  ]);

  // Automatically turn Speak cards back on when the 1-hour snooze expires
  useEffect(() => {
    if (!hydrated || speakSnoozedUntil === null) return;
    const checkExpiry = () => {
      if (Date.now() >= speakSnoozedUntil) {
        setCanSpeakState(true);
        setSpeakSnoozedUntil(null);
      }
    };
    const remainingMs = speakSnoozedUntil - Date.now();
    const timer = window.setTimeout(checkExpiry, Math.max(0, remainingMs));
    const onVisible = () => {
      if (document.visibilityState === "visible") checkExpiry();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [hydrated, speakSnoozedUntil]);

  // Automatically turn Listen cards back on when the 1-hour snooze expires
  useEffect(() => {
    if (!hydrated || listenSnoozedUntil === null) return;
    const checkExpiry = () => {
      if (Date.now() >= listenSnoozedUntil) {
        setCanListenState(true);
        setListenSnoozedUntil(null);
      }
    };
    const remainingMs = listenSnoozedUntil - Date.now();
    const timer = window.setTimeout(checkExpiry, Math.max(0, remainingMs));
    const onVisible = () => {
      if (document.visibilityState === "visible") checkExpiry();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [hydrated, listenSnoozedUntil]);

  // Persist Graded Reading shelf & chapter progress locally
  useEffect(() => {
    if (!hydrated) return;
    if (readingProgress !== readingProgressRef.current) return;
    if (skipReadingPersistStateRef.current !== null) {
      const skipped = skipReadingPersistStateRef.current;
      skipReadingPersistStateRef.current = null;
      if (skipped === readingProgress) return;
    }
    if (
      storageClearedExternallyRef.current &&
      (readCachedCloudUser()?.id ?? null) !== (cloudUserRef.current?.id ?? null)
    ) {
      return;
    }
    writeReadingProgress(readingProgress);
  }, [readingProgress, hydrated]);

  // Persist user-pasted & AI-generated custom readings locally
  useEffect(() => {
    if (!hydrated) return;
    if (customReadings !== customReadingsRef.current) return;
    if (skipCustomReadingsPersistStateRef.current !== null) {
      const skipped = skipCustomReadingsPersistStateRef.current;
      skipCustomReadingsPersistStateRef.current = null;
      if (skipped === customReadings) return;
    }
    if (
      storageClearedExternallyRef.current &&
      (readCachedCloudUser()?.id ?? null) !== (cloudUserRef.current?.id ?? null)
    ) {
      return;
    }
    writeCustomReadings(customReadings);
  }, [customReadings, hydrated]);

  // Persist user-added custom YouTube videos locally
  useEffect(() => {
    if (!hydrated) return;
    if (customVideos !== customVideosRef.current) return;
    if (skipCustomVideosPersistStateRef.current !== null) {
      const skipped = skipCustomVideosPersistStateRef.current;
      skipCustomVideosPersistStateRef.current = null;
      if (skipped === customVideos) return;
    }
    if (
      storageClearedExternallyRef.current &&
      (readCachedCloudUser()?.id ?? null) !== (cloudUserRef.current?.id ?? null)
    ) {
      return;
    }
    writeCustomWatchVideos(customVideos);
  }, [customVideos, hydrated]);

  const uiLocale: UiLocale = state.settings.uiLocale === "pt" ? "pt" : "en";

  // Lazy-load PT study/vocab overlays ONLY when Portuguese is active (zero bytes for EN users)
  useEffect(() => {
    if (!hydrated || uiLocale !== "pt" || ptItemsReady) return;
    let cancelled = false;
    const load = () => {
      void loadStudyItemPtOverlays()
        .then(() => {
          if (!cancelled) setPtItemsReady(true);
        })
        .catch(() => {});
    };
    load();
    window.addEventListener("online", load);
    return () => {
      cancelled = true;
      window.removeEventListener("online", load);
    };
  }, [hydrated, uiLocale, ptItemsReady]);

  // Sync theme class, document language, and release pre-paint guard once hydrated (and PT overlays ready)
  useEffect(() => {
    if (!hydrated) return;
    const isLight = state.settings.theme === "light";
    document.documentElement.classList.toggle("nook-light", isLight);
    document.documentElement.lang = uiLocale === "pt" ? "pt-BR" : "en";
    const desiredTitle =
      uiLocale === "pt"
        ? "nook - Central de Estudos de Idiomas"
        : "nook - Language Study Hub";
    const desiredThemeColor = isLight ? "#F9F9F8" : "#0D0E11";
    const applyHead = () => {
      if (document.title !== desiredTitle) document.title = desiredTitle;
      document.querySelectorAll('meta[name="theme-color"]').forEach((themeMeta) => {
        if (themeMeta.getAttribute("content") !== desiredThemeColor) {
          themeMeta.setAttribute("content", desiredThemeColor);
        }
      });
    };
    applyHead();
    if (uiLocale !== "pt" || ptItemsReady) {
      document.documentElement.removeAttribute("data-nook-hydrating");
    }
    // Next remounts its metadata head on every client navigation (restoring the static
    // English title and dark theme-color), so re-apply whenever the head mutates.
    if (typeof MutationObserver === "undefined") return;
    const observer = new MutationObserver(applyHead);
    observer.observe(document.head, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeFilter: ["content"],
    });
    return () => observer.disconnect();
  }, [hydrated, state.settings.theme, uiLocale, ptItemsReady]);

  const units = useMemo(
    () =>
      mergeCatalogUnits(CURRICULUM_UNITS, remoteUnits)
        .filter((u) => !u.hiddenInV1)
        .map((u) => localizeUnit(u, uiLocale)),
    [remoteUnits, uiLocale]
  );

  const deletedItemIdSet = useMemo(
    () => new Set(state.settings.deletedItemIds ?? []),
    [state.settings.deletedItemIds]
  );

  const seedVocabIndex = useMemo(() => buildCurriculumVocabIndex(SEED_STUDY_ITEMS), []);

  const allItems = useMemo(() => {
    void ptItemsReady;
    const validUnitIds = new Set(units.map((u) => u.id));
    const mergedCatalog = mergeCatalogItems(SEED_STUDY_ITEMS, remoteItems, validUnitIds);
    const activeExtras = state.extraItems.filter(
      (i) => !deletedItemIdSet.has(i.id) && !isGrammarPatternVocabCard(i)
    );
    const extraIds = new Set(activeExtras.map((i) => i.id));
    const bundledReader = BUNDLED_READER_VOCAB_ITEMS.filter(
      (i) => !deletedItemIdSet.has(i.id) && !extraIds.has(i.id) && !isGrammarPatternVocabCard(i)
    );
    const dedupedExtras = deduplicateExtractedDocItems(
      [...bundledReader, ...activeExtras],
      mergedCatalog
    );
    return [
      ...mergedCatalog.filter(
        (item) => !deletedItemIdSet.has(item.id) && !isGrammarPatternVocabCard(item)
      ),
      ...dedupedExtras,
    ].map((item) => localizeStudyItem(normalizeClozeStudyItem(item), uiLocale));
  }, [units, remoteItems, state.extraItems, uiLocale, ptItemsReady, deletedItemIdSet]);

  const activeKoreaderCards = useMemo(
    () =>
      koreaderCards.filter((card) => {
        if (deletedItemIdSet.has(card.external_id)) return false;
        const coreLang = koreaderCardMatchesCoreLanguage(card.language);
        if (
          coreLang &&
          isWordInCurriculumIndex(card.word, card.phonetic ?? undefined, coreLang, seedVocabIndex)
        ) {
          return false;
        }
        return true;
      }),
    [koreaderCards, deletedItemIdSet, seedVocabIndex]
  );

  const koreaderEnabled = state.settings.koreaderSync?.enabled ?? true;
  const prevKoreaderEnabledRef = useRef(koreaderEnabled);
  const isSyncOffline = syncStatus === "offline";

  useEffect(() => {
    const wasKoreaderEnabled = prevKoreaderEnabledRef.current;
    prevKoreaderEnabledRef.current = koreaderEnabled;
    const expectedUserId = cloudUser?.id ?? null;
    if (!hydrated || !expectedUserId || (aiStatusLoaded && !isAdmin)) {
      koreaderCardsLoadedForUserRef.current = null;
      koreaderCardsEverLoadedForUserRef.current = null;
      if (!hydrated) return;
      let cancelled = false;
      queueMicrotask(() => {
        if (!cancelled) {
          setKoreaderCards([]);
          setKoreaderCardsLoaded(true);
        }
      });
      return () => {
        cancelled = true;
      };
    }
    if (!koreaderEnabled) {
      if (wasKoreaderEnabled && !restoringBackupRef.current) {
        koreaderCardsLoadedForUserRef.current = null;
        koreaderCardsEverLoadedForUserRef.current = null;
      }
      return;
    }
    if (!isAdmin || restoringBackupRef.current) {
      return;
    }
    if (isSyncOffline || restoreFailedRef.current) {
      let cancelled = false;
      queueMicrotask(() => {
        if (!cancelled) setKoreaderCardsLoaded(true);
      });
      return () => {
        cancelled = true;
      };
    }
    if (koreaderCardsLoadedForUserRef.current === expectedUserId) {
      let cancelled = false;
      queueMicrotask(() => {
        if (!cancelled) setKoreaderCardsLoaded(true);
      });
      return () => {
        cancelled = true;
      };
    }
    let cancelled = false;
    const startRestoreEpoch = restoreEpochRef.current;
    const fetchToken = Symbol("koreaderFetch");
    koreaderCardsInFlightRef.current = fetchToken;
    if (koreaderCardsEverLoadedForUserRef.current !== expectedUserId) {
      queueMicrotask(() => {
        if (
          !cancelled &&
          koreaderCardsInFlightRef.current === fetchToken &&
          koreaderCardsEverLoadedForUserRef.current !== expectedUserId
        ) {
          setKoreaderCardsLoaded(false);
        }
      });
    }
    void fetch("/api/cards", { cache: "no-store" })
      .then(async (res) => {
        if (!res.ok) return null;
        const data = (await res.json()) as { cards?: KoreaderClientCard[] };
        return Array.isArray(data.cards) ? data.cards : [];
      })
      .then((cards) => {
        if (
          !cancelled &&
          cards &&
          !signingOutRef.current &&
          !restoringBackupRef.current &&
          !restoreFailedRef.current &&
          restoreEpochRef.current === startRestoreEpoch &&
          cloudUserRef.current?.id === expectedUserId &&
          isAdminRef.current
        ) {
          koreaderCardsLoadedForUserRef.current = expectedUserId;
          koreaderCardsEverLoadedForUserRef.current = expectedUserId;
          setKoreaderCards(cards);
          setKoreaderCardsLoaded(true);
          try {
            if (
              !(
                storageClearedExternallyRef.current &&
                (readCachedCloudUser()?.id ?? null) !== expectedUserId
              )
            ) {
              window.localStorage.setItem(KOREADER_CARDS_CACHE_KEY, JSON.stringify(cards));
            }
          } catch {
            // Ignore storage write errors
          }
          if (cards.length === 0) {
            setBackupExtrasVersion((v) => v + 1);
          }
        }
      })
      .catch(() => {
        // Ignore network errors while offline
      })
      .finally(() => {
        if (koreaderCardsInFlightRef.current === fetchToken) {
          koreaderCardsInFlightRef.current = null;
          if (
            !cancelled &&
            !signingOutRef.current &&
            !restoringBackupRef.current &&
            restoreEpochRef.current === startRestoreEpoch &&
            cloudUserRef.current?.id === expectedUserId
          ) {
            setKoreaderCardsLoaded(true);
          }
        }
      });
    return () => {
      cancelled = true;
      if (koreaderCardsInFlightRef.current === fetchToken) {
        koreaderCardsInFlightRef.current = null;
      }
    };
  }, [
    hydrated,
    cloudUser?.id,
    aiStatusLoaded,
    isAdmin,
    koreaderEnabled,
    restoreCompletedVersion,
    koreaderRefreshVersion,
    isSyncOffline,
  ]);

  const refreshKoreaderCards = useCallback(() => {
    koreaderCardsLoadedForUserRef.current = null;
    setKoreaderRefreshVersion((v) => v + 1);
  }, []);

  const todayKey = resolveEffectiveStudyDate(state.dailyEffort, clientNow);

  const savedForLaterIds = useMemo(
    () => getActiveSavedForLaterIds(state.settings.savedForLater, todayKey),
    [state.settings.savedForLater, todayKey]
  );

  const skippedStudyCards = useMemo(
    () => getActiveSkippedStudyCards(state.settings.skippedStudyCards, clientNow.getTime(), todayKey),
    [state.settings.skippedStudyCards, clientNow, todayKey]
  );

  const dailyNewPoolKey = useMemo(
    () =>
      JSON.stringify({
        user: cloudUser?.id ?? "local",
        date: todayKey,
        langFilter,
        canSpeak,
        canListen,
        aiAllowed,
        koreaderEnabled,
        unitStates: state.unitStates,
        defiUnlocked: state.settings.defiUnlockedLessons ?? null,
        defiSprint: state.settings.defiSprintLessons ?? null,
        defiVocabPrep: state.settings.defiVocabPrepLessons ?? null,
      }),
    [
      cloudUser?.id,
      todayKey,
      langFilter,
      canSpeak,
      canListen,
      aiAllowed,
      koreaderEnabled,
      state.unitStates,
      state.settings.defiUnlockedLessons,
      state.settings.defiSprintLessons,
      state.settings.defiVocabPrepLessons,
    ]
  );

  const activePreferredNewIds = useMemo(
    () =>
      dailyNewPool.key === dailyNewPoolKey && dailyNewPool.ids.length > 0
        ? dailyNewPool.ids
        : undefined,
    [dailyNewPool, dailyNewPoolKey]
  );

  const pendingAutoPause = useMemo(() => {
    const syncEligible =
      hydrated &&
      cloudSyncReady &&
      (!cloudUser || syncStatus === "synced");
    if (!syncEligible) return null;
    if (autoPauseDismissedDate === todayKey) return null;
    return detectAutoPausePlan({
      reviewStates: state.reviewStates,
      studyCalendar: state.settings.studyCalendar,
      tripModeStartedAt: state.settings.tripModeStartedAt,
      effectiveStudyDate: todayKey,
    });
  }, [
    hydrated,
    cloudSyncReady,
    cloudUser,
    syncStatus,
    autoPauseDismissedDate,
    todayKey,
    state.reviewStates,
    state.settings.studyCalendar,
    state.settings.tripModeStartedAt,
  ]);

  const queueReviewStates = useMemo(
    () =>
      pendingAutoPause
        ? shiftReviewsByDuration(state.reviewStates, pendingAutoPause.shiftMs)
        : state.reviewStates,
    [pendingAutoPause, state.reviewStates]
  );

  const {
    studyQueue,
    waitingLearnAheadQueue,
    primarySelectedNewIds,
    otherLanguageQueue,
    snoozedAudioPending,
    deletingLastCardBackfills,
    deletingSavedCardBackfillIds,
    deletingLastCardBackfillsOther,
    deletingSavedCardBackfillOtherIds,
    gradingLastCardBackfills,
    gradingSavedCardBackfillIds,
    gradingLastCardBackfillsOther,
    gradingSavedCardBackfillOtherIds,
  } = useMemo(() => {
    const effectiveToday = todayKey;
    const calTodayNew = state.settings.studyCalendar?.[effectiveToday]?.newCards;
    const usedRegularNew = Math.max(
      dailyNewCards.date === effectiveToday ? dailyNewCards.regular : 0,
      calTodayNew?.regular ?? 0
    );
    const usedClassNotesNew = Math.max(
      dailyNewCards.date === effectiveToday ? (dailyNewCards.classNotes ?? 0) : 0,
      calTodayNew?.classNotes ?? 0
    );
    const usedKoreaderNew = Math.max(
      dailyNewCards.date === effectiveToday ? dailyNewCards.koreader : 0,
      calTodayNew?.koreader ?? 0
    );
    const tripModeActive = Boolean(state.settings.tripModeStartedAt);
    const totalRemainingNew = computeAutoAdjustedDailyNewBudgets({
      used: {
        regular: usedRegularNew,
        classNotes: usedClassNotesNew,
        koreader: usedKoreaderNew,
      },
      availableClassNotesNew: 0,
      availableExternalNew: 0,
      tripModeActive,
    }).totalRemaining;

    const getUsedDeltaForItem = (
      item: StudyItem | undefined,
      isKoreaderSaved = false
    ): { regular?: number; classNotes?: number; koreader?: number } => {
      if (isKoreaderSaved || isKoreaderStudyItem(item) || isReaderVocabStudyItem(item)) {
        return { koreader: 1 };
      }
      if (isClassNotesStudyItem(item)) {
        return { classNotes: 1 };
      }
      return { regular: 1 };
    };

    const hiddenIds = new Set<string>(savedForLaterIds);
    for (const id of Object.keys(skippedStudyCards)) {
      hiddenIds.add(id);
    }

    const activeStreamLock =
      state.settings.studyStreamLock?.date === effectiveToday
        ? state.settings.studyStreamLock
        : undefined;
    const getLockedAtMs = activeStreamLock
      ? (coreLanguage: Language | null) =>
          getStudyStreamLockTimestamp(activeStreamLock, effectiveToday, coreLanguage)
      : undefined;
    const isNewCardLocked = activeStreamLock
      ? (lang: Language) => isLanguageNewCardsLocked(activeStreamLock, effectiveToday, lang)
      : undefined;

    const textbookItems = allItems.filter(
      (item) => !isReaderVocabStudyItem(item) && !isClassNotesStudyItem(item)
    );

    const buildForFilter = (
      targetFilter: LanguageFilter,
      excludeItemId?: string,
      usedDelta?: { regular?: number; classNotes?: number; koreader?: number },
      audioOverride?: { canSpeak: boolean; canListen: boolean }
    ): { queue: StudyItem[]; waitingLearnAhead: StudyItem[]; selectedNewIds?: string[] } => {
      const effectiveCanSpeak = audioOverride ? audioOverride.canSpeak : canSpeak;
      const effectiveCanListen = audioOverride ? audioOverride.canListen : canListen;
      const scopedTextbookItems = excludeItemId
        ? textbookItems.filter((item) => item.id !== excludeItemId)
        : textbookItems;
      const scopedAllItems = excludeItemId
        ? allItems.filter((item) => item.id !== excludeItemId)
        : allItems;
      const scopedKoreaderCards = excludeItemId
        ? activeKoreaderCards.filter((card) => card.external_id !== excludeItemId)
        : activeKoreaderCards;

      if (focusUnitId) {
        const focusResult = buildStudyQueueDetailed({
          units,
          unitStates: state.unitStates,
          items: scopedTextbookItems,
          reviewStates: queueReviewStates,
          langFilter: targetFilter,
          canSpeak: effectiveCanSpeak,
          canListen: effectiveCanListen,
          aiEnabled: aiAllowed,
          focusUnitId,
          defiUnlockedLessons: state.settings.defiUnlockedLessons,
          defiSprintLessons: state.settings.defiSprintLessons,
          defiVocabPrepLessons: state.settings.defiVocabPrepLessons,
          maxNewCards: undefined,
          effectiveStudyDate: effectiveToday,
          now: clientNow,
          getLockedAtMs: undefined,
          promoteLearnAhead: false,
        });
        return resolveActiveStudyQueue(
          focusResult.queue,
          focusResult.waitingLearnAhead,
          hiddenIds
        );
      }

      const rawClassNotes = partitionClassNotesStudyItems({
        items: scopedAllItems,
        langFilter: targetFilter,
        reviewStates: queueReviewStates,
        now: clientNow,
        effectiveStudyDate: effectiveToday,
        canSpeak: effectiveCanSpeak,
        canListen: effectiveCanListen,
        aiEnabled: aiAllowed,
        getLockedAtMs,
      });

      const rawKoreader = isAdmin
        ? partitionKoreaderStudyItems({
            cards: scopedKoreaderCards,
            koreaderSync: state.settings.koreaderSync,
            langFilter: targetFilter,
            reviewStates: queueReviewStates,
            now: clientNow,
            effectiveStudyDate: effectiveToday,
            uiLocale,
            getLockedAtMs,
          })
        : { due: [], newItems: [], learnAhead: [] };

      const rawReader = partitionReaderVocabStudyItems({
        items: scopedAllItems,
        langFilter: targetFilter,
        reviewStates: queueReviewStates,
        now: clientNow,
        effectiveStudyDate: effectiveToday,
        getLockedAtMs,
      });

      const filterNewLocked = isStudyFilterNewCardsFullyLocked(
        activeStreamLock,
        effectiveToday,
        targetFilter
      );
      const unlockedClassNotesNew = filterNewLocked
        ? []
        : activeStreamLock
          ? rawClassNotes.newItems.filter(
              (item) => !isLanguageNewCardsLocked(activeStreamLock, effectiveToday, item.language)
            )
          : rawClassNotes.newItems;

      // Interleave Reader and Kindle unseen cards under the shared External/KOReader bucket
      const rawReadingNew: StudyItem[] = [];
      if (!filterNewLocked) {
        const maxExtLen = Math.max(rawReader.newItems.length, rawKoreader.newItems.length);
        for (let i = 0; i < maxExtLen; i += 1) {
          if (i < rawReader.newItems.length) {
            const readerItem = rawReader.newItems[i];
            if (
              !activeStreamLock ||
              !isLanguageNewCardsLocked(activeStreamLock, effectiveToday, readerItem.language)
            ) {
              rawReadingNew.push(readerItem);
            }
          }
          if (i < rawKoreader.newItems.length) {
            const koItem = rawKoreader.newItems[i];
            const koCoreLang = koreaderCardMatchesCoreLanguage(koItem.koreaderMeta?.bcp47 ?? "");
            if (
              !activeStreamLock ||
              !isLanguageNewCardsLocked(activeStreamLock, effectiveToday, koCoreLang)
            ) {
              rawReadingNew.push(koItem);
            }
          }
        }
      }

      const budgets = filterNewLocked
        ? { regular: 0, classNotes: 0, koreader: 0, totalRemaining: 0 }
        : computeAutoAdjustedDailyNewBudgets({
            used: {
              regular: usedRegularNew + (usedDelta?.regular ?? 0),
              classNotes: usedClassNotesNew + (usedDelta?.classNotes ?? 0),
              koreader: usedKoreaderNew + (usedDelta?.koreader ?? 0),
            },
            availableClassNotesNew: unlockedClassNotesNew.length,
            availableExternalNew: rawReadingNew.length,
            tripModeActive,
          });

      const preferredNewIdsForRun =
        targetFilter === langFilter && !audioOverride ? activePreferredNewIds : undefined;
      const textbookResult = buildStudyQueueDetailed({
        units,
        unitStates: state.unitStates,
        items: scopedTextbookItems,
        reviewStates: queueReviewStates,
        langFilter: targetFilter,
        canSpeak: effectiveCanSpeak,
        canListen: effectiveCanListen,
        aiEnabled: aiAllowed,
        focusUnitId,
        defiUnlockedLessons: state.settings.defiUnlockedLessons,
        defiSprintLessons: state.settings.defiSprintLessons,
        defiVocabPrepLessons: state.settings.defiVocabPrepLessons,
        maxNewCards: budgets.regular,
        effectiveStudyDate: effectiveToday,
        now: clientNow,
        getLockedAtMs,
        isNewCardLocked,
        promoteLearnAhead: false,
        preferredNewCardIds: preferredNewIdsForRun,
      });

      const classNotesNew = selectCappedNewQueue(
        unlockedClassNotesNew,
        budgets.classNotes,
        preferredNewIdsForRun
      );
      const readingNew = selectCappedNewQueue(
        rawReadingNew,
        budgets.koreader,
        preferredNewIdsForRun
      );
      const readingDue = [...rawKoreader.due, ...rawReader.due];
      const sideLearnAhead = [
        ...rawClassNotes.learnAhead,
        ...rawKoreader.learnAhead,
        ...rawReader.learnAhead,
      ];

      const withClassNotes = sprinkleKoreaderItems(
        textbookResult.queue,
        [...rawClassNotes.due, ...classNotesNew],
        CLASS_NOTES_WEAVE_EVERY_N_CARDS
      );
      const combined = sprinkleKoreaderItems(withClassNotes, [...readingDue, ...readingNew]);

      const combinedLearnAhead =
        textbookResult.waitingLearnAhead.length > 0 && sideLearnAhead.length > 0
          ? [...textbookResult.waitingLearnAhead, ...sideLearnAhead].sort((a, b) => {
              const dueA = Object.hasOwn(queueReviewStates, a.id)
                ? queueReviewStates[a.id]?.fsrsCard?.due
                : undefined;
              const dueB = Object.hasOwn(queueReviewStates, b.id)
                ? queueReviewStates[b.id]?.fsrsCard?.due
                : undefined;
              const msA = dueA ? new Date(dueA).getTime() : Number.POSITIVE_INFINITY;
              const msB = dueB ? new Date(dueB).getTime() : Number.POSITIVE_INFINITY;
              return msA - msB;
            })
          : textbookResult.waitingLearnAhead.length > 0
            ? textbookResult.waitingLearnAhead
            : sideLearnAhead.sort((a, b) => {
                const dueA = Object.hasOwn(queueReviewStates, a.id)
                  ? queueReviewStates[a.id]?.fsrsCard?.due
                  : undefined;
                const dueB = Object.hasOwn(queueReviewStates, b.id)
                  ? queueReviewStates[b.id]?.fsrsCard?.due
                  : undefined;
                const msA = dueA ? new Date(dueA).getTime() : Number.POSITIVE_INFINITY;
                const msB = dueB ? new Date(dueB).getTime() : Number.POSITIVE_INFINITY;
                return msA - msB;
              });
      const resolved = resolveActiveStudyQueue(combined, combinedLearnAhead, hiddenIds);
      const readingPoolReady = !isAdmin || !koreaderEnabled || koreaderCardsLoaded;
      return {
        ...resolved,
        selectedNewIds: [
          ...(textbookResult.selectedNewIds ?? []),
          ...classNotesNew.map((item) => item.id),
          ...(readingPoolReady ? readingNew.map((item) => item.id) : []),
        ],
      };
    };

    const primary = buildForFilter(langFilter);
    const speakSnoozedActive = !canSpeak && speakSnoozedUntil !== null;
    const listenSnoozedActive = !canListen && listenSnoozedUntil !== null;
    const snoozeAudioOverride =
      speakSnoozedActive || listenSnoozedActive
        ? {
            canSpeak: canSpeak || speakSnoozedActive,
            canListen: canListen || listenSnoozedActive,
          }
        : undefined;
    const hasSnoozedAudioItems = (res: { queue: StudyItem[]; waitingLearnAhead: StudyItem[] }) =>
      [...res.queue, ...res.waitingLearnAhead].some(
        (item) =>
          (speakSnoozedActive && item.exerciseType === "speak") ||
          (listenSnoozedActive && item.exerciseType === "listen")
      );
    const backfillsOnDelete = (() => {
      if (focusUnitId || primary.queue.length !== 1 || primary.waitingLearnAhead.length > 0) {
        return false;
      }
      const soleItem = primary.queue[0];
      const soleRev = Object.hasOwn(queueReviewStates, soleItem.id)
        ? queueReviewStates[soleItem.id]
        : undefined;
      if (!isNewStudyItem(soleRev)) return false;
      const afterDelete = buildForFilter(langFilter, soleItem.id, undefined, snoozeAudioOverride);
      return afterDelete.queue.length > 0 || afterDelete.waitingLearnAhead.length > 0;
    })();
    const backfillsOnSavedDeleteIds = new Set<string>();
    if (!focusUnitId && primary.queue.length === 0 && primary.waitingLearnAhead.length === 0) {
      for (const savedId of savedForLaterIds) {
        const savedRev = Object.hasOwn(queueReviewStates, savedId)
          ? queueReviewStates[savedId]
          : undefined;
        if (!isNewStudyItem(savedRev)) continue;
        const afterDelete = buildForFilter(langFilter, savedId, undefined, snoozeAudioOverride);
        if (afterDelete.queue.length > 0 || afterDelete.waitingLearnAhead.length > 0) {
          backfillsOnSavedDeleteIds.add(savedId);
        }
      }
    }
    const backfillsOnGrade = (() => {
      if (focusUnitId || primary.queue.length !== 1 || primary.waitingLearnAhead.length > 0) {
        return false;
      }
      const soleItem = primary.queue[0];
      const soleRev = Object.hasOwn(queueReviewStates, soleItem.id)
        ? queueReviewStates[soleItem.id]
        : undefined;
      if (!isNewStudyItem(soleRev)) return false;
      if (totalRemainingNew <= 1) return false;
      const afterGrade = buildForFilter(langFilter, soleItem.id, getUsedDeltaForItem(soleItem));
      return afterGrade.queue.length > 0 || afterGrade.waitingLearnAhead.length > 0;
    })();
    const backfillsOnSavedGradeIds = new Set<string>();
    if (!focusUnitId && primary.queue.length === 0 && primary.waitingLearnAhead.length === 0) {
      for (const savedId of savedForLaterIds) {
        const savedRev = Object.hasOwn(queueReviewStates, savedId)
          ? queueReviewStates[savedId]
          : undefined;
        if (!isNewStudyItem(savedRev)) continue;
        const isKoreaderSaved =
          isAdmin && activeKoreaderCards.some((card) => card.external_id === savedId);
        const savedItem = allItems.find((item) => item.id === savedId);
        if (!isKoreaderSaved && !savedItem) continue;
        if (totalRemainingNew <= 1) continue;
        const afterGrade = buildForFilter(
          langFilter,
          savedId,
          getUsedDeltaForItem(savedItem, isKoreaderSaved)
        );
        if (afterGrade.queue.length > 0 || afterGrade.waitingLearnAhead.length > 0) {
          backfillsOnSavedGradeIds.add(savedId);
        }
      }
    }
    const buildOtherQueue = (
      excludeItemId?: string,
      usedDelta?: { regular?: number; classNotes?: number; koreader?: number },
      audioOverride?: { canSpeak: boolean; canListen: boolean }
    ): StudyItem[] => {
      if (focusUnitId || activeStudyLanguages !== "BOTH" || langFilter === "ALL") return [];
      const coreOther = buildForFilter(
        langFilter === "JP" ? "FR" : "JP",
        excludeItemId,
        usedDelta,
        audioOverride
      ).queue;
      if (!isAdmin || !state.settings.showAllLang) return coreOther;
      const allResult = buildForFilter("ALL", excludeItemId, usedDelta, audioOverride);
      const isNonCore = (item: StudyItem) =>
        isKoreaderStudyItem(item) &&
        koreaderCardMatchesCoreLanguage(item.koreaderMeta?.bcp47 ?? "") === null;
      const nonCoreQueue = allResult.queue.filter(isNonCore);
      const nonCoreLearnAhead = allResult.waitingLearnAhead.filter(isNonCore);
      const nonCoreActive = nonCoreQueue.length > 0 ? nonCoreQueue : nonCoreLearnAhead;
      if (nonCoreActive.length === 0) return coreOther;
      return [...coreOther, ...nonCoreActive];
    };
    const otherQueue = buildOtherQueue();
    const backfillsOtherOnDelete = (() => {
      if (
        focusUnitId ||
        activeStudyLanguages !== "BOTH" ||
        langFilter === "ALL" ||
        otherQueue.length > 0 ||
        primary.queue.length !== 1 ||
        primary.waitingLearnAhead.length > 0
      ) {
        return false;
      }
      const soleItem = primary.queue[0];
      const soleRev = Object.hasOwn(queueReviewStates, soleItem.id)
        ? queueReviewStates[soleItem.id]
        : undefined;
      if (!isNewStudyItem(soleRev)) return false;
      return buildOtherQueue(soleItem.id, undefined, snoozeAudioOverride).length > 0;
    })();
    const backfillsOtherOnSavedDeleteIds = new Set<string>();
    if (
      !focusUnitId &&
      activeStudyLanguages === "BOTH" &&
      langFilter !== "ALL" &&
      otherQueue.length === 0 &&
      primary.queue.length === 0 &&
      primary.waitingLearnAhead.length === 0
    ) {
      for (const savedId of savedForLaterIds) {
        const savedRev = Object.hasOwn(queueReviewStates, savedId)
          ? queueReviewStates[savedId]
          : undefined;
        if (!isNewStudyItem(savedRev)) continue;
        if (buildOtherQueue(savedId, undefined, snoozeAudioOverride).length > 0) {
          backfillsOtherOnSavedDeleteIds.add(savedId);
        }
      }
    }
    const backfillsOtherOnGrade = (() => {
      if (
        focusUnitId ||
        activeStudyLanguages !== "BOTH" ||
        langFilter === "ALL" ||
        otherQueue.length > 0 ||
        primary.queue.length !== 1 ||
        primary.waitingLearnAhead.length > 0
      ) {
        return false;
      }
      const soleItem = primary.queue[0];
      const soleRev = Object.hasOwn(queueReviewStates, soleItem.id)
        ? queueReviewStates[soleItem.id]
        : undefined;
      if (!isNewStudyItem(soleRev)) return false;
      if (totalRemainingNew <= 1) return false;
      return buildOtherQueue(soleItem.id, getUsedDeltaForItem(soleItem)).length > 0;
    })();
    const backfillsOtherOnSavedGradeIds = new Set<string>();
    if (
      !focusUnitId &&
      activeStudyLanguages === "BOTH" &&
      langFilter !== "ALL" &&
      otherQueue.length === 0 &&
      primary.queue.length === 0 &&
      primary.waitingLearnAhead.length === 0
    ) {
      for (const savedId of savedForLaterIds) {
        const savedRev = Object.hasOwn(queueReviewStates, savedId)
          ? queueReviewStates[savedId]
          : undefined;
        if (!isNewStudyItem(savedRev)) continue;
        const isKoreaderSaved =
          isAdmin && activeKoreaderCards.some((card) => card.external_id === savedId);
        const savedItem = allItems.find((item) => item.id === savedId);
        if (!isKoreaderSaved && !savedItem) continue;
        if (totalRemainingNew <= 1) continue;
        if (
          buildOtherQueue(savedId, getUsedDeltaForItem(savedItem, isKoreaderSaved)).length > 0
        ) {
          backfillsOtherOnSavedGradeIds.add(savedId);
        }
      }
    }

    let snoozedSpeakCount = 0;
    let snoozedListenCount = 0;
    let snoozedOtherPending = false;
    let snoozedAfterGradeCurrent = false;
    let snoozedAfterGradeOther = false;
    const snoozedAfterSavedGradeCurrentIds = new Set<string>();
    const snoozedAfterSavedGradeOtherIds = new Set<string>();
    if (
      snoozeAudioOverride &&
      primary.queue.length <= 1 &&
      primary.waitingLearnAhead.length === 0
    ) {
      const withSnoozedPrimary = buildForFilter(langFilter, undefined, undefined, snoozeAudioOverride);
      for (const item of [...withSnoozedPrimary.queue, ...withSnoozedPrimary.waitingLearnAhead]) {
        if (speakSnoozedActive && item.exerciseType === "speak") snoozedSpeakCount += 1;
        if (listenSnoozedActive && item.exerciseType === "listen") snoozedListenCount += 1;
      }
      const checkOtherSnoozed =
        !focusUnitId &&
        activeStudyLanguages === "BOTH" &&
        langFilter !== "ALL" &&
        otherQueue.length === 0;
      const otherLang: LanguageFilter = langFilter === "JP" ? "FR" : "JP";
      if (checkOtherSnoozed) {
        snoozedOtherPending = hasSnoozedAudioItems(
          buildForFilter(otherLang, undefined, undefined, snoozeAudioOverride)
        );
      }

      if (primary.queue.length === 1) {
        const soleItem = primary.queue[0];
        const soleRev = Object.hasOwn(queueReviewStates, soleItem.id)
          ? queueReviewStates[soleItem.id]
          : undefined;
        const soleUsedDelta = isNewStudyItem(soleRev) ? getUsedDeltaForItem(soleItem) : undefined;
        snoozedAfterGradeCurrent = hasSnoozedAudioItems(
          buildForFilter(langFilter, soleItem.id, soleUsedDelta, snoozeAudioOverride)
        );
        if (checkOtherSnoozed) {
          snoozedAfterGradeOther = hasSnoozedAudioItems(
            buildForFilter(otherLang, soleItem.id, soleUsedDelta, snoozeAudioOverride)
          );
        }
      } else {
        snoozedAfterGradeCurrent = snoozedSpeakCount > 0 || snoozedListenCount > 0;
        snoozedAfterGradeOther = snoozedOtherPending;
        if (!focusUnitId && savedForLaterIds.length > 0) {
          for (const savedId of savedForLaterIds) {
            const isKoreaderSaved =
              isAdmin && activeKoreaderCards.some((card) => card.external_id === savedId);
            const savedItem = allItems.find((item) => item.id === savedId);
            if (!isKoreaderSaved && !savedItem) continue;
            const savedRev = Object.hasOwn(queueReviewStates, savedId)
              ? queueReviewStates[savedId]
              : undefined;
            const savedUsedDelta = isNewStudyItem(savedRev)
              ? getUsedDeltaForItem(savedItem, isKoreaderSaved)
              : undefined;
            if (
              hasSnoozedAudioItems(
                buildForFilter(langFilter, savedId, savedUsedDelta, snoozeAudioOverride)
              )
            ) {
              snoozedAfterSavedGradeCurrentIds.add(savedId);
            }
            if (
              checkOtherSnoozed &&
              hasSnoozedAudioItems(
                buildForFilter(otherLang, savedId, savedUsedDelta, snoozeAudioOverride)
              )
            ) {
              snoozedAfterSavedGradeOtherIds.add(savedId);
            }
          }
        }
      }
    }

    return {
      studyQueue: primary.queue,
      waitingLearnAheadQueue: primary.waitingLearnAhead,
      primarySelectedNewIds: primary.selectedNewIds ?? [],
      otherLanguageQueue: otherQueue,
      snoozedAudioPending: {
        speak: snoozedSpeakCount,
        listen: snoozedListenCount,
        otherLang: snoozedOtherPending,
        anyLang: snoozedSpeakCount > 0 || snoozedListenCount > 0 || snoozedOtherPending,
        afterGradeCurrent: snoozedAfterGradeCurrent,
        afterGradeOther: snoozedAfterGradeOther,
        afterSavedGradeCurrentIds: snoozedAfterSavedGradeCurrentIds,
        afterSavedGradeOtherIds: snoozedAfterSavedGradeOtherIds,
      },
      deletingLastCardBackfills: backfillsOnDelete,
      deletingSavedCardBackfillIds: backfillsOnSavedDeleteIds,
      deletingLastCardBackfillsOther: backfillsOtherOnDelete,
      deletingSavedCardBackfillOtherIds: backfillsOtherOnSavedDeleteIds,
      gradingLastCardBackfills: backfillsOnGrade,
      gradingSavedCardBackfillIds: backfillsOnSavedGradeIds,
      gradingLastCardBackfillsOther: backfillsOtherOnGrade,
      gradingSavedCardBackfillOtherIds: backfillsOtherOnSavedGradeIds,
    };
  }, [
    units,
    state.unitStates,
    todayKey,
    savedForLaterIds,
    skippedStudyCards,
    state.settings.studyStreamLock,
    state.settings.studyCalendar,
    state.settings.tripModeStartedAt,
    state.settings.showAllLang,
    allItems,
    queueReviewStates,
    activeStudyLanguages,
    langFilter,
    canSpeak,
    speakSnoozedUntil,
    canListen,
    listenSnoozedUntil,
    aiAllowed,
    focusUnitId,
    state.settings.defiUnlockedLessons,
    state.settings.defiSprintLessons,
    state.settings.defiVocabPrepLessons,
    state.settings.koreaderSync,
    koreaderEnabled,
    koreaderCardsLoaded,
    clientNow,
    dailyNewCards,
    isAdmin,
    activeKoreaderCards,
    uiLocale,
    activePreferredNewIds,
  ]);

  // Stabilize today's chosen new-card IDs (textbook, Class Notes, and reading) once hydrated
  // and cloud-synced so completing new cards out of order (Online-first / Write-first / Quick)
  // drains today's set monotonically instead of backfilling replacement cards of the same type
  // from deeper in the interleaved backlog.
  useEffect(() => {
    if (!hydrated || !cloudSyncReady || !aiStatusLoaded || focusUnitId) return;
    if (primarySelectedNewIds.length === 0) return;

    let cancelled = false;
    queueMicrotask(() => {
      if (cancelled) return;
      setDailyNewPool((prev) => {
        let next: { key: string; ids: string[] } | null = null;
        if (prev.key !== dailyNewPoolKey) {
          next = { key: dailyNewPoolKey, ids: primarySelectedNewIds };
        } else {
          const existingSet = new Set(prev.ids);
          const additions = primarySelectedNewIds.filter((id) => !existingSet.has(id));
          if (additions.length > 0) {
            next = { key: prev.key, ids: [...prev.ids, ...additions] };
          }
        }
        if (!next) return prev;
        try {
          window.localStorage.setItem(DAILY_NEW_POOL_STORAGE_KEY, JSON.stringify(next));
        } catch {
          // Ignore storage write errors
        }
        return next;
      });
    });
    return () => {
      cancelled = true;
    };
  }, [
    aiStatusLoaded,
    cloudSyncReady,
    dailyNewPoolKey,
    focusUnitId,
    hydrated,
    primarySelectedNewIds,
  ]);

  const weakSpots = useMemo(
    () =>
      getWeakSpots(allItems, state.reviewStates, state.unitStates, langFilter, {
        aiEnabled: aiAllowed,
        defiUnlockedLessons: state.settings.defiUnlockedLessons,
        defiSprintLessons: state.settings.defiSprintLessons,
        defiVocabPrepLessons: state.settings.defiVocabPrepLessons,
      }),
    [
      allItems,
      state.reviewStates,
      state.unitStates,
      langFilter,
      aiAllowed,
      state.settings.defiUnlockedLessons,
      state.settings.defiSprintLessons,
      state.settings.defiVocabPrepLessons,
    ]
  );

  const signOutCloud = useCallback(async () => {
    const client = supabaseRef.current;
    if (!client) return;
    const signedOutUserId = cloudUserRef.current?.id ?? null;
    signingOutRef.current = true;
    signingOutUserIdRef.current = signedOutUserId;
    const signOutSeq = ++signOutSeqRef.current;
    const signOutEpoch = ++authEpochRef.current;
    localMutationEpochRef.current += 1;
    const sharedCachedUser = readCachedCloudUser();
    const ownsSharedStorage =
      (Boolean(signedOutUserId) && sharedCachedUser?.id === signedOutUserId) ||
      (sharedCachedUser === null && !storageClearedExternallyRef.current);
    const hasForeignSharedUser =
      sharedCachedUser !== null && sharedCachedUser.id !== signedOutUserId;
    try {
      // Wipe in-memory state, localStorage, and sessionStorage before clearing cached
      // cloud user or awaiting network sign-out so a reload/pagehide cannot leak account data.
      cloudUserRef.current = null;
      resetAccountScopedState({
        keepAiStatusLoaded: true,
        skipLocalStorageClear: !ownsSharedStorage,
        preserveExternalStorageFlag: !ownsSharedStorage,
      });
      setAiStatusLoaded(true);
      if (ownsSharedStorage) {
        clearCachedCloudUser();
      } else if (hasForeignSharedUser) {
        storageClearedExternallyRef.current = true;
      }
      setCloudUser(null);
      setSyncStatus("local");
      setSyncError(null);
      setCloudSyncReady(true);
      const cleanupPromise = enqueueCloudWork(async () => {
        const queued = await safeListOfflineMutations();
        let remaining = 0;
        for (const m of queued) {
          const currentId = cloudUserRef.current?.id ?? null;
          const sharedCachedUserId = readCachedCloudUser()?.id ?? null;
          const isOwnedByActiveUser =
            (currentId !== null && m.userId === currentId) ||
            (sharedCachedUserId !== null && m.userId === sharedCachedUserId);
          const shouldRemove =
            !isOwnedByActiveUser &&
            ((signedOutUserId !== null && m.userId === signedOutUserId) ||
              (sharedCachedUserId === currentId &&
                (currentId === null || m.userId !== currentId)));
          if (shouldRemove) {
            let removed = true;
            await removeOfflineMutation(m.id).catch(() => {
              removed = false;
            });
            if (!removed && currentId !== null && (!m.userId || m.userId === currentId)) {
              remaining += 1;
            }
          } else if (currentId !== null && (!m.userId || m.userId === currentId)) {
            remaining += 1;
          }
        }
        const finalId = cloudUserRef.current?.id ?? null;
        const finalSharedId = readCachedCloudUser()?.id ?? null;
        if (
          ownsSharedStorage &&
          finalSharedId === finalId &&
          (finalId === null || (signedOutUserId && finalId !== signedOutUserId))
        ) {
          await clearDailyBackupSnapshots().catch(() => {
            // Ignore IndexedDB errors on sign-out
          });
        }
        if ((cloudUserRef.current?.id ?? null) === finalId) {
          setPendingOfflineCount(finalId === null ? 0 : remaining);
        }
      });
      const { error: signOutErr } = await client.auth
        .signOut()
        .catch((err: unknown) => ({ error: err }));
      if (signOutErr && authEpochRef.current === signOutEpoch && !cloudUserRef.current) {
        await client.auth.signOut({ scope: "local" }).catch(() => {});
      }
      if (signOutSeqRef.current === signOutSeq) {
        signingOutUserIdRef.current = null;
      }
      await cleanupPromise;
    } finally {
      if (signOutSeqRef.current === signOutSeq) {
        signingOutRef.current = false;
        signingOutUserIdRef.current = null;
      }
    }
  }, [enqueueCloudWork, resetAccountScopedState, safeListOfflineMutations]);

  const getLessonKaiwaAudioUrl = useCallback(async (unitId: string) => {
    return getSignedMnnKaiwaUrl(supabaseRef.current, unitId);
  }, []);

  const recordRep = (
    item: StudyItem,
    isRight: boolean,
    options?: {
      capMaxIntervalDays?: number;
      prevCounterProgress?: CounterClozeProgress;
      lockedSkippedIds?: string[];
      prevStreamLock?: { prev: StudyStreamLockState | undefined };
      mistakeTags?: string[];
    }
  ) => {
    const prev = stateRef.current;
    const now = new Date();
    setClientNow(now);
    lastQueueCompletedDateRef.current = null;
    const nowIso = now.toISOString();
    const isKoreader = isKoreaderStudyItem(item);
    const isReadingPool = isKoreader || isReaderVocabStudyItem(item);
    const isClassNotes = isClassNotesStudyItem(item);
    const isIndependentPool = isReadingPool || isClassNotes;
    const rawUnitStatus = isIndependentPool
      ? "maintenance"
      : Object.hasOwn(prev.unitStates, item.unitId)
        ? prev.unitStates[item.unitId]
        : "locked";
    const defiSub =
      !isIndependentPool && isDefiUnitId(item.unitId)
        ? findDefiSubLessonForItem(
            item.unitId,
            item.id,
            allItems.filter((candidate) => candidate.unitId === item.unitId)
          )
        : null;
    const effectiveStatus = defiSub
      ? getDefiSubLessonStatus(
          item.unitId,
          defiSub.index,
          rawUnitStatus,
          prev.settings.defiUnlockedLessons,
          prev.settings.defiSprintLessons,
          prev.settings.defiVocabPrepLessons
        )
      : rawUnitStatus;
    const effectiveStudyDate = resolveEffectiveStudyDate(prev.dailyEffort, now);
    const autoPauseSyncOk =
      cloudSyncReadyRef.current &&
      (!cloudUserRef.current || syncStatusRef.current === "synced");
    const autoPauseToCommit =
      autoPauseSyncOk && autoPauseDismissedDateRef.current !== effectiveStudyDate
        ? detectAutoPausePlan({
            reviewStates: prev.reviewStates,
            studyCalendar: prev.settings.studyCalendar,
            tripModeStartedAt: prev.settings.tripModeStartedAt,
            effectiveStudyDate,
          })
        : null;
    const baseReviewStates = autoPauseToCommit
      ? shiftReviewsByDuration(prev.reviewStates, autoPauseToCommit.shiftMs)
      : prev.reviewStates;
    const existingRev = Object.hasOwn(baseReviewStates, item.id)
      ? baseReviewStates[item.id]
      : undefined;
    const nextRev = gradeBinaryReview(existingRev, item.id, isRight, {
      isBacklogTrickle: !isIndependentPool && effectiveStatus === "maintenance",
      unitStatus: effectiveStatus,
      now,
      effectiveStudyDate,
      capMaxIntervalDays: options?.capMaxIntervalDays,
      mistakeTags: options?.mistakeTags,
    });

    let nextReviewStates = { ...baseReviewStates, [item.id]: nextRev };
    const nextUnitStates = { ...prev.unitStates };
    let nextSettings = prev.settings;
    let defiSprintChanged = false;
    const nextBlooms = [...prev.gardenBlooms];
    let unitGraduated: string | undefined;
    let graduationBloom: GardenBloomEvent | null = null;
    let seededWeakSpotReviews: ReviewState[] = [];

    if (effectiveStatus === "sprint" && isRight) {
      if (defiSub) {
        const subStats = getDefiSubLessonMasteryStats(
          item.unitId,
          defiSub.index,
          allItems,
          nextReviewStates,
          { aiEnabled: aiAllowed }
        );
        if (subStats.isComplete) {
          const {
            nextStatus,
            nextDefiSprintLessons,
            nextDefiVocabPrepLessons,
          } = computeDefiSubLessonModeChange({
            unitId: item.unitId,
            lessonIndex: defiSub.index,
            mode: "maintenance",
            currentStatus: rawUnitStatus,
            currentDefiUnlockedLessons: prev.settings.defiUnlockedLessons,
            currentDefiSprintLessons: prev.settings.defiSprintLessons,
            currentDefiVocabPrepLessons: prev.settings.defiVocabPrepLessons,
          });
          nextUnitStates[item.unitId] = nextStatus;
          nextSettings = {
            ...prev.settings,
            defiSprintLessons:
              Object.keys(nextDefiSprintLessons).length > 0 ? nextDefiSprintLessons : undefined,
            defiVocabPrepLessons:
              Object.keys(nextDefiVocabPrepLessons).length > 0
                ? nextDefiVocabPrepLessons
                : undefined,
          };
          defiSprintChanged = true;
          const unitObj = units.find((u) => u.id === item.unitId);
          const gradLabel = unitObj ? `${unitObj.code} ${defiSub.code}` : defiSub.code;
          unitGraduated = gradLabel;
          const graduatedReason = `Graduated ${gradLabel}`;
          const masteredReason = `Mastered ${gradLabel}`;
          const alreadyAwarded = prev.gardenBlooms.some(
            (b) => b.reason === graduatedReason || b.reason === masteredReason
          );
          if (!alreadyAwarded) {
            const speciesId = getMilestoneSpecies(item.language, "lesson");
            graduationBloom = {
              id: createUuid(),
              speciesId,
              language: item.language,
              reason: graduatedReason,
              bloomedAt: nowIso,
            };
            nextBlooms.unshift(graduationBloom);
          }
        }
      } else {
        const stats = getUnitMasteryStats(item.unitId, allItems, nextReviewStates, {
          aiEnabled: aiAllowed,
          defiUnlockedLessons: prev.settings.defiUnlockedLessons,
        });
        if (stats.isComplete) {
          nextUnitStates[item.unitId] = "maintenance";
          const unitObj = units.find((u) => u.id === item.unitId);
          const gradLabel = unitObj ? `${unitObj.code}` : item.unitId;
          unitGraduated = gradLabel;
          const graduatedReason = `Graduated ${gradLabel}`;
          const candidateLabels = new Set<string>([gradLabel]);
          if (unitObj?.track === "mnn") {
            const m = unitObj.code.match(/^MNN\s+L(\d+)$/i);
            if (m) candidateLabels.add(`M-L${m[1]}`);
          } else if (unitObj?.track === "bkb") {
            const m = unitObj.code.match(/^BKB\s+L(\d+)$/i);
            if (m) candidateLabels.add(`K-L${m[1]}`);
          } else if (unitObj?.track === "kana") {
            const hm = unitObj.code.match(/^Hiragana\s+L(\d+)$/i);
            if (hm) candidateLabels.add(`H-L${hm[1]}`);
            const km = unitObj.code.match(/^Katakana\s+L(\d+)$/i);
            if (km) {
              candidateLabels.add(`H-L${Number(km[1]) + 5}`);
              if (isAdmin) candidateLabels.add(`H-L${km[1]}`);
            }
          }
          const alreadyAwarded = prev.gardenBlooms.some((b) => {
            const m = b.reason.match(/^(?:Graduated|Mastered)\s+(.+)$/);
            return m ? candidateLabels.has(m[1]) : false;
          });
          if (!alreadyAwarded) {
            const speciesId = getMilestoneSpecies(item.language, "lesson");
            graduationBloom = {
              id: createUuid(),
              speciesId,
              language: item.language,
              reason: graduatedReason,
              bloomedAt: nowIso,
            };
            nextBlooms.unshift(graduationBloom);
          }
        }
      }
    } else if (effectiveStatus === "maintenance" && isRight && !isIndependentPool) {
      const wasMastered = isMaintenanceLessonMastered(
        item.unitId,
        allItems,
        prev.reviewStates,
        { aiEnabled: aiAllowed, defiLessonIndex: defiSub?.index }
      );
      if (
        !wasMastered &&
        isMaintenanceLessonMastered(item.unitId, allItems, nextReviewStates, {
          aiEnabled: aiAllowed,
          defiLessonIndex: defiSub?.index,
        })
      ) {
        const unitObj = units.find((u) => u.id === item.unitId);
        const lessonLabel = defiSub
          ? unitObj
            ? `${unitObj.code} ${defiSub.code}`
            : defiSub.code
          : (unitObj?.code ?? item.unitId);
        const masteredReason = `Mastered ${lessonLabel}`;
        const candidateLabels = new Set<string>([lessonLabel]);
        if (!defiSub) {
          if (unitObj?.track === "mnn") {
            const m = unitObj.code.match(/^MNN\s+L(\d+)$/i);
            if (m) candidateLabels.add(`M-L${m[1]}`);
          } else if (unitObj?.track === "bkb") {
            const m = unitObj.code.match(/^BKB\s+L(\d+)$/i);
            if (m) candidateLabels.add(`K-L${m[1]}`);
          } else if (unitObj?.track === "kana") {
            const hm = unitObj.code.match(/^Hiragana\s+L(\d+)$/i);
            if (hm) candidateLabels.add(`H-L${hm[1]}`);
            const km = unitObj.code.match(/^Katakana\s+L(\d+)$/i);
            if (km) {
              candidateLabels.add(`H-L${Number(km[1]) + 5}`);
              if (isAdmin) candidateLabels.add(`H-L${km[1]}`);
            }
          }
        }
        const alreadyAwarded = prev.gardenBlooms.some((b) => {
          const m = b.reason.match(/^(?:Graduated|Mastered)\s+(.+)$/);
          return m ? candidateLabels.has(m[1]) : false;
        });
        if (!alreadyAwarded) {
          const speciesId = getMilestoneSpecies(item.language, "backlog");
          graduationBloom = {
            id: createUuid(),
            speciesId,
            language: item.language,
            reason: masteredReason,
            bloomedAt: nowIso,
          };
          nextBlooms.unshift(graduationBloom);
        }
      }
    }

    if (unitGraduated) {
      const seeded = seedInactiveWeakSpotsForMaintenance(
        nextReviewStates,
        allItems,
        prev.unitStates,
        nextUnitStates,
        prev.settings,
        nextSettings
      );
      nextReviewStates = seeded.reviewStates;
      seededWeakSpotReviews = seeded.updated;
    }

    const today = resolveEffectiveStudyDate(prev.dailyEffort, now);
    const lockedDefiIds = prev.settings.defiUnlockedLessons
      ? buildLockedDefiItemIdSet(allItems, prev.unitStates, prev.settings.defiUnlockedLessons)
      : null;
    let unlockedJp = 0;
    let unlockedFr = 0;
    let totalJp = 0;
    let totalFr = 0;
    for (const candidate of allItems) {
      if (isStudyStreamExcludedType(candidate.exerciseType)) continue;
      if (!aiAllowed && isAiOnlyExerciseType(candidate.exerciseType)) continue;
      const effortWeight = getExerciseEffortPoints(candidate.exerciseType);
      if (candidate.language === "JP") totalJp += effortWeight;
      else totalFr += effortWeight;
      const candidateUnitStatus = Object.hasOwn(prev.unitStates, candidate.unitId)
        ? prev.unitStates[candidate.unitId]
        : "locked";
      if (candidateUnitStatus === "locked") continue;
      if (lockedDefiIds && lockedDefiIds.has(candidate.id)) continue;
      if (candidate.language === "JP") unlockedJp += effortWeight;
      else unlockedFr += effortWeight;
    }
    const isDualLanguageMode = sanitizeStudyLanguages(prev.settings.studyLanguages) === "BOTH";
    const cardCountsForRatio =
      unlockedJp > 0 && unlockedFr > 0
        ? { JP: unlockedJp, FR: unlockedFr }
        : { JP: totalJp, FR: totalFr };
    const koreaderCoreLang = isKoreader
      ? koreaderCardMatchesCoreLanguage(item.koreaderMeta?.bcp47 ?? "")
      : null;
    const effortLanguage: Language | null = isKoreader ? koreaderCoreLang : item.language;
    const shouldAwardCoreEffort = isRight && effortLanguage !== null;
    const plantWateringMultiplier = isDualLanguageMode
      ? getLanguageWateringMultiplier(
          effortLanguage ?? item.language,
          unlockedJp > 0 && unlockedFr > 0
            ? cardCountsForRatio
            : unlockedJp > 0 || unlockedFr > 0
              ? { JP: unlockedJp, FR: unlockedFr }
              : cardCountsForRatio
        )
      : 1;
    const effortRes = shouldAwardCoreEffort
      ? applyStudyEffort(
          prev.dailyEffort,
          prev.gardenActive,
          item.exerciseType,
          now,
          {
            language: effortLanguage,
            plantWateringMultiplier,
            effortMultiplier: getActiveEffortMultiplier(now),
          }
        )
      : {
          dailyEffort: prev.dailyEffort,
          gardenActive: prev.gardenActive,
        };

    const wasSavedForLater = Boolean(
      nextSettings.savedForLater?.date === today &&
        nextSettings.savedForLater.ids.includes(item.id)
    );
    const cleanedSavedForLater = removeSavedForLaterForDate(
      nextSettings.savedForLater,
      item.id,
      today
    );
    const wasNewCard = isNewStudyItem(existingRev);
    const newCardKind: DailyNewCardKind = isReadingPool
      ? "koreader"
      : isClassNotes
        ? "classNotes"
        : "regular";
    const baseNewCards: DailyNewCardsTracker =
      dailyNewCardsRef.current.date === today
        ? dailyNewCardsRef.current
        : { date: today, regular: 0, classNotes: 0, koreader: 0 };
    const nextNewCards: DailyNewCardsTracker = wasNewCard
      ? {
          ...baseNewCards,
          [newCardKind]: (baseNewCards[newCardKind] ?? 0) + 1,
        }
      : baseNewCards;
    if (wasNewCard) {
      dailyNewCardsRef.current = nextNewCards;
      setDailyNewCards(nextNewCards);
      try {
        window.localStorage.setItem(DAILY_NEW_CARDS_KEY, JSON.stringify(nextNewCards));
      } catch {
        // Ignore storage write errors
      }
    }

    const matchedKoreaderCard =
      isRight && isKoreader
        ? koreaderCards.find((card) => card.external_id === item.id)
        : undefined;
    const orchardLang = resolveOrchardLanguageFromTag(matchedKoreaderCard?.language);
    let orchardChanged = false;
    if (orchardLang) {
      const orchardRes = applyOrchardRightAnswer(nextSettings.orchard, orchardLang, now);
      nextSettings = {
        ...nextSettings,
        orchard: orchardRes.orchard,
      };
      orchardChanged = true;
    }

    const prevDayGradIds = prev.settings.studyCalendar?.[today]?.graduatedUnitIds ?? [];
    const addedGraduatedUnitId =
      unitGraduated && !prevDayGradIds.includes(item.unitId) ? item.unitId : undefined;

    const undoSnapshot: RepUndoSnapshot = {
      itemId: item.id,
      unitId: item.unitId,
      isRight,
      createdAtMs: now.getTime(),
      prevReviewState: existingRev,
      prevUnitStatus: isIndependentPool ? undefined : rawUnitStatus,
      prevDailyEffort: prev.dailyEffort,
      prevGardenActive: prev.gardenActive,
      prevGardenBlooms: prev.gardenBlooms,
      createdGraduationBloomId: graduationBloom?.id ?? null,
      prevDefiSprintLessons: defiSprintChanged
        ? (prev.settings.defiSprintLessons ?? null)
        : undefined,
      prevDefiVocabPrepLessons: defiSprintChanged
        ? (prev.settings.defiVocabPrepLessons ?? null)
        : undefined,
      prevOrchard: orchardChanged ? (prev.settings.orchard ?? null) : undefined,
      wasSavedForLater: wasSavedForLater || undefined,
      prevCounterProgress: options?.prevCounterProgress,
      lockedSkippedIds: options?.lockedSkippedIds?.length ? options.lockedSkippedIds : undefined,
      prevStreamLock: options?.prevStreamLock,
      ...(addedGraduatedUnitId ? { addedGraduatedUnitId } : {}),
    };

    const effortMatchesToday = effortRes.dailyEffort.studyDate === today;
    const calendarLanguage: Language | undefined = isKoreader
      ? (koreaderCardMatchesCoreLanguage(item.koreaderMeta?.bcp47 ?? "") ?? undefined)
      : item.language;
    const calendarWithAutoPause = autoPauseToCommit
      ? recordStudyCalendarAutoPausedDays(
          nextSettings.studyCalendar,
          autoPauseToCommit.missedDateKeys
        )
      : nextSettings.studyCalendar;
    const settingsWithCalendar: UserSettings = {
      ...nextSettings,
      studyCalendar: recordStudyCalendarEffort(calendarWithAutoPause, today, {
        effortPoints: effortMatchesToday ? effortRes.dailyEffort.effortPoints : 0,
        cardsDelta: 1,
        language: calendarLanguage,
        dailyGoalReached: effortMatchesToday ? effortRes.dailyEffort.dailyStageAwarded : false,
        ...(unitGraduated ? { graduatedUnitId: item.unitId } : {}),
        newCards: {
          regular: nextNewCards.regular,
          ...(nextNewCards.classNotes ? { classNotes: nextNewCards.classNotes } : {}),
          koreader: nextNewCards.koreader,
        },
        ...(wasNewCard ? { newCardItem: { kind: newCardKind, itemId: item.id } } : {}),
      }),
    };
    if (cleanedSavedForLater) {
      settingsWithCalendar.savedForLater = cleanedSavedForLater;
    } else {
      delete settingsWithCalendar.savedForLater;
    }

    const nextState: NookStoreState = {
      ...prev,
      unitStates: nextUnitStates,
      reviewStates: nextReviewStates,
      dailyEffort: effortRes.dailyEffort,
      gardenActive: effortRes.gardenActive,
      gardenBlooms: nextBlooms,
      settings: settingsWithCalendar,
    };
    stateRef.current = nextState;
    setState(nextState);

    if (autoPauseToCommit) {
      const notice = {
        missedDateKeys: autoPauseToCommit.missedDateKeys,
        missedDays: autoPauseToCommit.missedDays,
        committedAtMs: now.getTime(),
      };
      autoPauseUndoRef.current = {
        ...notice,
        preShiftReviewStates: prev.reviewStates,
        reviewedItemIds: new Set([item.id]),
      };
      setCommittedAutoPause(notice);
    } else if (autoPauseUndoRef.current) {
      autoPauseUndoRef.current.reviewedItemIds.add(item.id);
    }

    const prevGrowthBeforeRep = recordDailyPlantGrowths(
      prev.gardenActive,
      effortRes.gardenActive,
      today
    );

    const incrementedNewCard = wasNewCard
      ? { date: today, kind: newCardKind }
      : null;
    repUndoRef.current = undoSnapshot;
    lastIncrementedNewCardRef.current = incrementedNewCard;
    prevDailyPlantGrowthRef.current = prevGrowthBeforeRep;
    setRepUndoSnapshot(undoSnapshot);
    try {
      window.localStorage.setItem(
        LAST_REP_UNDO_KEY,
        JSON.stringify({
          date: today,
          snapshot: undoSnapshot,
          incrementedNewCard,
          prevPlantGrowth: prevGrowthBeforeRep,
        })
      );
    } catch {
      // Ignore storage write errors
    }

    const savedForLaterChanged =
      (nextSettings.savedForLater?.ids.length ?? 0) !== (cleanedSavedForLater?.ids.length ?? 0) ||
      nextSettings.savedForLater?.date !== cleanedSavedForLater?.date;
    const savedForLaterFields: SavedForLaterPackedField[] = [
      ...(savedForLaterChanged ? (["savedForLater"] as const) : []),
    ];
    const reviewSettingsColumns = [
      "study_calendar",
      ...(defiSprintChanged ? ["defi_unlocked_lessons", "defi_vocab_prep_lessons"] : []),
      ...(savedForLaterFields.length > 0 ? ["saved_for_later"] : []),
      ...(orchardChanged ? ["koreader_sync_settings"] : []),
    ];
    const mutations: OfflineMutation[] = [
      ...(shouldAwardCoreEffort
        ? [
            { id: createUuid(), createdAt: nowIso, kind: "upsert_effort" as const, effort: effortRes.dailyEffort },
            { id: createUuid(), createdAt: nowIso, kind: "upsert_garden_active" as const, active: effortRes.gardenActive },
          ]
        : []),
      {
        id: createUuid(),
        createdAt: nowIso,
        kind: "upsert_settings",
        settings: settingsWithCalendar,
        columns: reviewSettingsColumns,
        ...(savedForLaterFields.length > 0
          ? {
              savedForLaterField:
                savedForLaterFields.length === 1 ? savedForLaterFields[0] : savedForLaterFields,
              ...(savedForLaterChanged
                ? { savedForLaterDelta: { date: today, remove: item.id } }
                : {}),
            }
          : {}),
        ...(orchardChanged ? { koreaderSettingsField: "orchard" as const } : {}),
      },
      {
        id: createUuid(),
        createdAt: nowIso,
        kind: "upsert_reviews",
        reviews: autoPauseToCommit
          ? Object.values(nextReviewStates)
          : [
              nextReviewStates[item.id],
              ...seededWeakSpotReviews.filter((r) => r.itemId !== item.id),
            ],
      },
    ];
    if (
      !isIndependentPool &&
      Object.hasOwn(nextUnitStates, item.unitId) &&
      nextUnitStates[item.unitId] !== rawUnitStatus
    ) {
      mutations.push({
        id: createUuid(),
        createdAt: nowIso,
        kind: "upsert_unit",
        unitId: item.unitId,
        status: nextUnitStates[item.unitId],
      });
    }
    if (graduationBloom) {
      setPendingSpecialBlooms((prevQueue) => [...prevQueue, graduationBloom]);
      mutations.push({
        id: createUuid(),
        createdAt: nowIso,
        kind: "insert_bloom",
        bloom: graduationBloom,
      });
    }
    persistCloudMutations(mutations);

    return { unitGraduated };
  };

  const undoLastRep = useCallback((): string | null => {
    const snap = repUndoRef.current;
    if (!snap) return null;

    const now = new Date();
    const beforeUndo = stateRef.current;
    if (
      !isRepUndoSnapshotValidForNow({
        snap,
        dailyEffort: beforeUndo.dailyEffort,
        studyCalendar: beforeUndo.settings.studyCalendar,
        now,
      })
    ) {
      clearRepUndo();
      return null;
    }

    lastQueueCompletedDateRef.current = null;
    lastQueueCompletedPrevLockRef.current = null;
    const incrementedNewCard = lastIncrementedNewCardRef.current;
    const prevPlantGrowth = prevDailyPlantGrowthRef.current;
    clearRepUndo();

    if (snap.prevCounterProgress !== undefined) {
      writeCounterClozeProgress(snap.itemId, snap.prevCounterProgress);
    }

    if (prevPlantGrowth !== null) {
      dailyPlantGrowthRef.current = prevPlantGrowth;
      setDailyPlantGrowthRecord(prevPlantGrowth);
      try {
        if (prevPlantGrowth.date) {
          window.localStorage.setItem(
            DAILY_PLANT_GROWTH_KEY,
            JSON.stringify(prevPlantGrowth)
          );
        } else {
          window.localStorage.removeItem(DAILY_PLANT_GROWTH_KEY);
        }
      } catch {
        // Ignore storage write errors
      }
    }

    const nowIso = now.toISOString();
    const effortChanged =
      beforeUndo.dailyEffort.studyDate !== snap.prevDailyEffort.studyDate ||
      beforeUndo.dailyEffort.effortPoints !== snap.prevDailyEffort.effortPoints ||
      Boolean(beforeUndo.dailyEffort.dailyStageAwarded) !==
        Boolean(snap.prevDailyEffort.dailyStageAwarded);
    const gardenActiveChanged =
      beforeUndo.gardenActive.speciesId !== snap.prevGardenActive.speciesId ||
      beforeUndo.gardenActive.stage !== snap.prevGardenActive.stage ||
      beforeUndo.gardenActive.effortInStage !== snap.prevGardenActive.effortInStage ||
      beforeUndo.gardenActive.secondarySpeciesId !== snap.prevGardenActive.secondarySpeciesId ||
      beforeUndo.gardenActive.secondaryStage !== snap.prevGardenActive.secondaryStage ||
      beforeUndo.gardenActive.secondaryEffortInStage !==
        snap.prevGardenActive.secondaryEffortInStage;
    const baseReverted = applyRepUndo(beforeUndo, snap);
    const snapDate = resolveEffectiveStudyDate(snap.prevDailyEffort, new Date(snap.createdAtMs));
    const sameDayPrev = snap.prevDailyEffort.studyDate === snapDate;
    const prevCalDay = baseReverted.settings.studyCalendar?.[snapDate];
    let revertedState = baseReverted;
    let studyCalendarDelta: Extract<
      OfflineMutation,
      { kind: "upsert_settings" }
    >["studyCalendarDelta"];
    if (prevCalDay) {
      const prevGoal = sameDayPrev ? Boolean(snap.prevDailyEffort.dailyStageAwarded) : false;
      const prevEffort = sameDayPrev ? snap.prevDailyEffort.effortPoints : 0;
      const nextCardsReviewed = Math.max(0, (prevCalDay.cardsReviewed ?? 0) - 1);
      let nextCalNewCards = prevCalDay.newCards;
      let nextCalNewCardIds = prevCalDay.newCardIds;
      let newCardsChanged = false;
      if (incrementedNewCard && incrementedNewCard.date === snapDate) {
        if (prevCalDay.newCardIds?.[incrementedNewCard.kind]?.includes(snap.itemId)) {
          const remainingIds = prevCalDay.newCardIds[incrementedNewCard.kind]!.filter(
            (id) => id !== snap.itemId
          );
          const updatedIds = { ...prevCalDay.newCardIds };
          if (remainingIds.length > 0) {
            updatedIds[incrementedNewCard.kind] = remainingIds;
          } else {
            delete updatedIds[incrementedNewCard.kind];
          }
          nextCalNewCardIds = Object.keys(updatedIds).length > 0 ? updatedIds : undefined;
          newCardsChanged = true;
        }
        if (prevCalDay.newCards) {
          const prevKindCount = prevCalDay.newCards[incrementedNewCard.kind] ?? 0;
          if (prevKindCount > 0) {
            const updatedNewCards = { ...prevCalDay.newCards };
            if (prevKindCount <= 1) {
              delete updatedNewCards[incrementedNewCard.kind];
            } else {
              updatedNewCards[incrementedNewCard.kind] = prevKindCount - 1;
            }
            nextCalNewCards =
              Object.keys(updatedNewCards).length > 0 ? updatedNewCards : undefined;
            newCardsChanged = true;
          }
        }
      }
      const hasGraduatedUnitToRemove = Boolean(
        snap.addedGraduatedUnitId &&
          prevCalDay.graduatedUnitIds?.includes(snap.addedGraduatedUnitId)
      );
      if (
        prevCalDay.dailyGoalReached !== prevGoal ||
        prevCalDay.cardsReviewed !== nextCardsReviewed ||
        prevCalDay.effortPoints !== prevEffort ||
        newCardsChanged ||
        hasGraduatedUnitToRemove
      ) {
        studyCalendarDelta = {
          date: snapDate,
          ...(Boolean(prevCalDay.dailyGoalReached) !== prevGoal
            ? { setDailyGoalReached: prevGoal }
            : {}),
          ...(hasGraduatedUnitToRemove && snap.addedGraduatedUnitId
            ? { removeGraduatedUnitId: snap.addedGraduatedUnitId }
            : {}),
          revertRep: {
            effortDelta: Math.max(0, (prevCalDay.effortPoints ?? 0) - prevEffort),
            cardsDelta: 1,
            ...(incrementedNewCard && incrementedNewCard.date === snapDate
              ? { newCardKind: incrementedNewCard.kind, itemId: snap.itemId }
              : {}),
          },
        };
        const nextGradIds = hasGraduatedUnitToRemove
          ? prevCalDay.graduatedUnitIds?.filter((id) => id !== snap.addedGraduatedUnitId)
          : prevCalDay.graduatedUnitIds;
        const nextDayRecord = {
          ...prevCalDay,
          effortPoints: prevEffort,
          cardsReviewed: nextCardsReviewed,
          dailyGoalReached: prevGoal,
          ...(nextCalNewCards ? { newCards: nextCalNewCards } : {}),
          ...(nextCalNewCardIds ? { newCardIds: nextCalNewCardIds } : {}),
          ...(nextGradIds && nextGradIds.length > 0 ? { graduatedUnitIds: nextGradIds } : {}),
        };
        if (!nextCalNewCards) {
          delete nextDayRecord.newCards;
        }
        if (!nextCalNewCardIds) {
          delete nextDayRecord.newCardIds;
        }
        if (!nextGradIds || nextGradIds.length === 0) {
          delete nextDayRecord.graduatedUnitIds;
        }
        revertedState = {
          ...baseReverted,
          settings: {
            ...baseReverted.settings,
            studyCalendar: sanitizeStudyCalendarLog({
              ...baseReverted.settings.studyCalendar,
              [snapDate]: nextDayRecord,
            }),
          },
        };
      }
    }
    let dailyPlantGrowthReverted = false;
    const beforeUndoPlants = getActiveGardenPlants(beforeUndo.gardenActive, ["JP", "FR"]);
    const revertedPlants = getActiveGardenPlants(revertedState.gardenActive, ["JP", "FR"]);
    const revertedGrowthResult = revertDailyPlantGrowthAfterUndo({
      current: revertedState.settings.dailyPlantGrowth,
      snapDate,
      prevPlantGrowth,
      beforeUndoPlants,
      revertedPlants,
    });
    if (revertedGrowthResult.changed) {
      const nextSettingsForGrowth: UserSettings = { ...revertedState.settings };
      if (revertedGrowthResult.record) {
        nextSettingsForGrowth.dailyPlantGrowth = revertedGrowthResult.record;
      } else {
        delete nextSettingsForGrowth.dailyPlantGrowth;
      }
      revertedState = { ...revertedState, settings: nextSettingsForGrowth };
      dailyPlantGrowthReverted = true;
    }
    stateRef.current = revertedState;
    setState(revertedState);
    setClientNow(now);

    const restoredActiveDate = resolveEffectiveStudyDate(revertedState.dailyEffort, now);
    const reconciledNewCards = reconcileDailyNewCardsAfterUndo({
      current: dailyNewCardsRef.current,
      restoredActiveDate,
      revertedCalendar: revertedState.settings.studyCalendar,
      incrementedNewCard,
    });
    if (reconciledNewCards) {
      dailyNewCardsRef.current = reconciledNewCards;
      setDailyNewCards(reconciledNewCards);
      try {
        window.localStorage.setItem(DAILY_NEW_CARDS_KEY, JSON.stringify(reconciledNewCards));
      } catch {
        // Ignore storage write errors
      }
    }

    const mutations: OfflineMutation[] = [
      ...(effortChanged
        ? [
            { id: createUuid(), createdAt: nowIso, kind: "upsert_effort" as const, effort: snap.prevDailyEffort },
            ...(!sameDayPrev
              ? [
                  {
                    id: createUuid(),
                    createdAt: nowIso,
                    kind: "upsert_effort" as const,
                    effort: { studyDate: snapDate, effortPoints: 0, dailyStageAwarded: false },
                  },
                ]
              : []),
          ]
        : []),
      ...(gardenActiveChanged
        ? [
            {
              id: createUuid(),
              createdAt: nowIso,
              kind: "upsert_garden_active" as const,
              active: snap.prevGardenActive,
            },
          ]
        : []),
      snap.prevReviewState
        ? { id: createUuid(), createdAt: nowIso, kind: "upsert_reviews", reviews: [snap.prevReviewState] }
        : { id: createUuid(), createdAt: nowIso, kind: "delete_review", itemId: snap.itemId },
    ];
    if (studyCalendarDelta) {
      mutations.push({
        id: createUuid(),
        createdAt: nowIso,
        kind: "upsert_settings",
        settings: revertedState.settings,
        columns: ["study_calendar"],
        studyCalendarDelta,
      });
    }
    if (snap.prevDefiSprintLessons !== undefined) {
      mutations.push({
        id: createUuid(),
        createdAt: nowIso,
        kind: "upsert_settings",
        settings: revertedState.settings,
        columns: ["defi_unlocked_lessons", "defi_vocab_prep_lessons"],
      });
    }
    if (
      snap.prevUnitStatus !== undefined &&
      (Object.hasOwn(beforeUndo.unitStates, snap.unitId)
        ? beforeUndo.unitStates[snap.unitId]
        : undefined) !== snap.prevUnitStatus
    ) {
      mutations.push({
        id: createUuid(),
        createdAt: nowIso,
        kind: "upsert_unit",
        unitId: snap.unitId,
        status: snap.prevUnitStatus,
      });
    }
    if (snap.createdGraduationBloomId) {
      setPendingSpecialBlooms((prevQueue) =>
        prevQueue.filter((b) => b.id !== snap.createdGraduationBloomId)
      );
      mutations.push({
        id: createUuid(),
        createdAt: nowIso,
        kind: "delete_bloom",
        bloomId: snap.createdGraduationBloomId,
      });
    }
    if (snap.prevOrchard !== undefined) {
      mutations.push({
        id: createUuid(),
        createdAt: nowIso,
        kind: "upsert_settings",
        settings: revertedState.settings,
        columns: ["koreader_sync_settings"],
        koreaderSettingsField: "orchard",
        replaceOrchard: true,
      });
    }
    if (dailyPlantGrowthReverted) {
      mutations.push({
        id: createUuid(),
        createdAt: nowIso,
        kind: "upsert_settings",
        settings: revertedState.settings,
        columns: ["koreader_sync_settings"],
        koreaderSettingsField: "dailyPlantGrowth",
        replaceDailyPlantGrowth: true,
      });
    }
    if (snap.wasSavedForLater) {
      mutations.push({
        id: createUuid(),
        createdAt: nowIso,
        kind: "upsert_settings",
        settings: revertedState.settings,
        columns: ["saved_for_later"],
        savedForLaterField: "savedForLater",
        savedForLaterDelta: { date: snapDate, add: snap.itemId },
      });
    }
    if (snap.lockedSkippedIds?.length && beforeUndo.settings.skippedStudyCards) {
      const unlockedUpsert: Record<string, SkippedStudyCardEntry> = {};
      for (const id of snap.lockedSkippedIds) {
        const entry = Object.hasOwn(beforeUndo.settings.skippedStudyCards, id)
          ? beforeUndo.settings.skippedStudyCards[id]
          : undefined;
        if (entry?.lockedForDay) {
          unlockedUpsert[id] = { until: entry.until, studyDate: entry.studyDate };
        }
      }
      if (Object.keys(unlockedUpsert).length > 0) {
        mutations.push({
          id: createUuid(),
          createdAt: nowIso,
          kind: "upsert_settings",
          settings: revertedState.settings,
          columns: ["saved_for_later"],
          savedForLaterField: "skippedStudyCards",
          skippedStudyCardsDelta: { upsert: unlockedUpsert },
        });
      }
    }
    if (snap.prevStreamLock !== undefined) {
      mutations.push({
        id: createUuid(),
        createdAt: nowIso,
        kind: "upsert_settings",
        settings: revertedState.settings,
        columns: ["saved_for_later"],
        savedForLaterField: "studyStreamLock",
        replaceStudyStreamLock: true,
      });
    }
    persistCloudMutations(mutations);

    return snap.itemId;
  }, [clearRepUndo, persistCloudMutations]);

  const studiedLanguages = useMemo(
    () =>
      activeStudyLanguages === "BOTH"
        ? getStudiedLanguages(units, state.unitStates, langFilter)
        : [activeStudyLanguages],
    [activeStudyLanguages, units, state.unitStates, langFilter]
  );

  const dismissDayCompleteAndPlant = (
    choice?: BotanicalSpeciesId,
    secondaryChoice?: BotanicalSpeciesId
  ) => {
    clearRepUndo();
    lastQueueCompletedDateRef.current = null;
    const prev = stateRef.current;
    const now = new Date();
    const nowIso = now.toISOString();
    const nextBlooms = [...prev.gardenBlooms];
    let nextActive: GardenActiveState = { ...prev.gardenActive };
    const createdBlooms: GardenBloomEvent[] = [];

    const picks = [choice, secondaryChoice].filter(
      (id): id is BotanicalSpeciesId => Boolean(id)
    );
    const pickedLangs = new Set<Language>(picks.map((id) => BOTANICAL_SPECIES[id].language));
    const currentStudyMode = sanitizeStudyLanguages(prev.settings.studyLanguages);
    const currentLangs =
      currentStudyMode === "BOTH"
        ? getStudiedLanguages(units, prev.unitStates, "ALL")
        : [currentStudyMode];
    const activePlants = getActiveGardenPlants(prev.gardenActive, currentLangs);
    const allBloomingPlants = activePlants.filter((p) => p.stage === MAX_PLANT_STAGE);
    const bloomingPlants =
      pickedLangs.size > 0
        ? allBloomingPlants.filter((p) => pickedLangs.has(p.language))
        : allBloomingPlants;

    if (bloomingPlants.length > 0) {
      for (const plant of bloomingPlants) {
        const bloomEvent: GardenBloomEvent = {
          id: createUuid(),
          speciesId: plant.speciesId,
          language: plant.language,
          reason: "Bloomed from daily study",
          bloomedAt: nowIso,
          ...(plant.plantedAt ? { plantedAt: plant.plantedAt } : {}),
        };
        createdBlooms.push(bloomEvent);
        nextBlooms.unshift(bloomEvent);
      }

      const primaryLang = BOTANICAL_SPECIES[prev.gardenActive.speciesId].language;
      const nextWaitingQueue: NonNullable<UserSettings["gardenWaitingQueue"]> = {
        ...(prev.settings.gardenWaitingQueue?.JP
          ? { JP: [...prev.settings.gardenWaitingQueue.JP] }
          : {}),
        ...(prev.settings.gardenWaitingQueue?.FR
          ? { FR: [...prev.settings.gardenWaitingQueue.FR] }
          : {}),
      };
      let waitingQueueChanged = false;

      for (const plant of bloomingPlants) {
        const queuedForLang = nextWaitingQueue[plant.language];
        let nextSpecies: BotanicalSpeciesId;
        let nextPlantedAt = nowIso;
        if (queuedForLang && queuedForLang.length > 0) {
          const [promoted, ...rest] = queuedForLang;
          nextSpecies = promoted.speciesId;
          nextPlantedAt = promoted.plantedAt ?? nowIso;
          if (rest.length > 0) {
            nextWaitingQueue[plant.language] = rest;
          } else {
            delete nextWaitingQueue[plant.language];
          }
          waitingQueueChanged = true;
        } else {
          nextSpecies =
            picks.find((id) => BOTANICAL_SPECIES[id].language === plant.language) ??
            plant.speciesId;
        }
        if (plant.language === primaryLang) {
          nextActive = {
            ...nextActive,
            speciesId: nextSpecies,
            language: BOTANICAL_SPECIES[nextSpecies].language,
            stage: 0,
            effortInStage: 0,
            plantedAt: nextPlantedAt,
          };
        } else {
          nextActive = {
            ...nextActive,
            secondarySpeciesId: nextSpecies,
            secondaryStage: 0,
            secondaryEffortInStage: 0,
            secondaryPlantedAt: nextPlantedAt,
          };
        }
      }

      const harvestedLangs = new Set<Language>(bloomingPlants.map((p) => p.language));
      const finalWaitingQueue =
        Object.keys(nextWaitingQueue).length > 0 ? nextWaitingQueue : undefined;
      let nextSettings: UserSettings = waitingQueueChanged
        ? { ...prev.settings, gardenWaitingQueue: finalWaitingQueue }
        : prev.settings;

      let dailyPlantGrowthCleared = false;
      if (nextSettings.dailyPlantGrowth) {
        const curCloud = nextSettings.dailyPlantGrowth;
        const remainingCloudGrowths: DailyPlantGrowths = {};
        let cloudChanged = false;
        for (const lang of ["JP", "FR"] as const) {
          const g = curCloud.growths[lang];
          if (!g) continue;
          if (harvestedLangs.has(lang)) {
            cloudChanged = true;
          } else {
            remainingCloudGrowths[lang] = g;
          }
        }
        const remainingCloudSeen: NonNullable<DailyPlantGrowthRecord["seen"]> = {};
        if (curCloud.seen) {
          for (const lang of ["JP", "FR"] as const) {
            const s = curCloud.seen[lang];
            if (!s) continue;
            if (harvestedLangs.has(lang)) {
              cloudChanged = true;
            } else {
              remainingCloudSeen[lang] = s;
            }
          }
        }
        if (cloudChanged) {
          const cleanedCloudGrowth = sanitizeDailyPlantGrowth({
            date: curCloud.date,
            growths: remainingCloudGrowths,
            ...(Object.keys(remainingCloudSeen).length > 0 ? { seen: remainingCloudSeen } : {}),
          });
          const updatedSettings: UserSettings = { ...nextSettings };
          if (cleanedCloudGrowth) {
            updatedSettings.dailyPlantGrowth = cleanedCloudGrowth;
          } else {
            delete updatedSettings.dailyPlantGrowth;
          }
          nextSettings = updatedSettings;
          dailyPlantGrowthCleared = true;
        }
      }

      const nextState: NookStoreState = {
        ...prev,
        gardenActive: nextActive,
        gardenBlooms: nextBlooms,
        settings: nextSettings,
      };
      stateRef.current = nextState;
      setState(nextState);

      let nextGrowthRec: { date: string; growths: DailyPlantGrowths } = { date: "", growths: {} };
      if (dailyPlantGrowthRef.current.date) {
        const remainingGrowths: DailyPlantGrowths = {};
        for (const lang of ["JP", "FR"] as const) {
          if (dailyPlantGrowthRef.current.growths[lang] && !harvestedLangs.has(lang)) {
            remainingGrowths[lang] = dailyPlantGrowthRef.current.growths[lang];
          }
        }
        if (Object.keys(remainingGrowths).length > 0) {
          nextGrowthRec = { date: dailyPlantGrowthRef.current.date, growths: remainingGrowths };
        }
      }
      dailyPlantGrowthRef.current = nextGrowthRec;
      setDailyPlantGrowthRecord(nextGrowthRec);
      try {
        if (nextGrowthRec.date) {
          window.localStorage.setItem(DAILY_PLANT_GROWTH_KEY, JSON.stringify(nextGrowthRec));
        } else {
          window.localStorage.removeItem(DAILY_PLANT_GROWTH_KEY);
        }
        const rawSeen = window.localStorage.getItem(STAGE_GROWTH_SEEN_KEY);
        if (rawSeen) {
          const parsedSeen = JSON.parse(rawSeen) as {
            date?: unknown;
            stages?: Partial<Record<Language, unknown>>;
          };
          if (parsedSeen && typeof parsedSeen === "object" && parsedSeen.stages) {
            let localSeenChanged = false;
            const nextStages = { ...parsedSeen.stages };
            for (const lang of harvestedLangs) {
              if (nextStages[lang] !== undefined) {
                delete nextStages[lang];
                localSeenChanged = true;
              }
            }
            if (localSeenChanged) {
              if (Object.keys(nextStages).length > 0 && typeof parsedSeen.date === "string") {
                window.localStorage.setItem(
                  STAGE_GROWTH_SEEN_KEY,
                  JSON.stringify({ date: parsedSeen.date, stages: nextStages })
                );
              } else {
                window.localStorage.removeItem(STAGE_GROWTH_SEEN_KEY);
              }
            }
          }
        }
      } catch {
        // Ignore storage write errors
      }

      if (createdBlooms.length > 0) {
        const harvestMutations: OfflineMutation[] = [
          ...createdBlooms.map(
            (bloom): OfflineMutation => ({
              id: createUuid(),
              createdAt: nowIso,
              kind: "insert_bloom",
              bloom,
            })
          ),
          { id: createUuid(), createdAt: nowIso, kind: "upsert_garden_active", active: nextActive },
        ];
        if (waitingQueueChanged) {
          harvestMutations.push({
            id: createUuid(),
            createdAt: nowIso,
            kind: "upsert_settings",
            settings: nextSettings,
            columns: ["koreader_sync_settings"],
            koreaderSettingsField: "gardenWaitingQueue",
          });
        }
        if (dailyPlantGrowthCleared) {
          harvestMutations.push({
            id: createUuid(),
            createdAt: nowIso,
            kind: "upsert_settings",
            settings: nextSettings,
            columns: ["koreader_sync_settings"],
            koreaderSettingsField: "dailyPlantGrowth",
            replaceDailyPlantGrowth: true,
          });
        }
        persistCloudMutations(harvestMutations);
      }
      return;
    }

    const nextState: NookStoreState = {
      ...prev,
      gardenActive: nextActive,
      gardenBlooms: nextBlooms,
    };
    stateRef.current = nextState;
    setState(nextState);
  };

  const markDailyQueueComplete = useCallback(() => {
    const prev = stateRef.current;
    const now = new Date();
    const today = resolveEffectiveStudyDate(prev.dailyEffort, now);
    const alreadyAwarded =
      prev.dailyEffort.studyDate === today && prev.dailyEffort.dailyStageAwarded;
    if (alreadyAwarded) return;

    const nowIso = now.toISOString();
    const nextDailyEffort: NookStoreState["dailyEffort"] = {
      studyDate: today,
      effortPoints: prev.dailyEffort.studyDate === today ? prev.dailyEffort.effortPoints : 0,
      dailyStageAwarded: true,
    };
    const nextCalendar = recordStudyCalendarEffort(prev.settings.studyCalendar, today, {
      effortPoints: nextDailyEffort.effortPoints,
      dailyGoalReached: true,
    });
    const nextStreamLock = applyStudyStreamLock(
      prev.settings.studyStreamLock,
      today,
      "ALL",
      now.getTime()
    );
    const streamLockChanged = !areStudyStreamLocksEqual(
      prev.settings.studyStreamLock,
      nextStreamLock
    );
    const nextSettings: UserSettings = {
      ...prev.settings,
      studyCalendar: nextCalendar,
      ...(streamLockChanged && nextStreamLock ? { studyStreamLock: nextStreamLock } : {}),
    };
    const nextState: NookStoreState = {
      ...prev,
      dailyEffort: nextDailyEffort,
      settings: nextSettings,
    };
    lastQueueCompletedDateRef.current = today;
    lastQueueCompletedPrevLockRef.current = streamLockChanged
      ? { date: today, prev: prev.settings.studyStreamLock }
      : null;
    stateRef.current = nextState;
    setState(nextState);
    setClientNow(now);

    persistCloudMutations([
      { id: createUuid(), createdAt: nowIso, kind: "upsert_effort", effort: nextDailyEffort },
      {
        id: createUuid(),
        createdAt: nowIso,
        kind: "upsert_settings",
        settings: nextSettings,
        columns: streamLockChanged ? ["study_calendar", "saved_for_later"] : ["study_calendar"],
        ...(streamLockChanged ? { savedForLaterField: "studyStreamLock" as const } : {}),
      },
    ]);
  }, [persistCloudMutations]);

  const revertDailyQueueComplete = useCallback(() => {
    const prev = stateRef.current;
    const now = new Date();
    const completedDate = lastQueueCompletedDateRef.current;
    const savedPrevLock = lastQueueCompletedPrevLockRef.current;
    const resolved = resolveRevertDailyQueueCompleteTarget(prev, now, completedDate);
    lastQueueCompletedDateRef.current = null;
    lastQueueCompletedPrevLockRef.current = null;
    if (!resolved) {
      return;
    }
    const { targetDate, nextDailyEffort } = resolved;

    const nowIso = now.toISOString();
    const prevCalDay = prev.settings.studyCalendar?.[targetDate];
    const shouldRevertLock = Boolean(savedPrevLock && savedPrevLock.date === targetDate);
    const nextSettings: UserSettings = prevCalDay
      ? {
          ...prev.settings,
          studyCalendar: {
            ...prev.settings.studyCalendar,
            [targetDate]: {
              ...prevCalDay,
              dailyGoalReached: false,
            },
          },
        }
      : { ...prev.settings };
    if (shouldRevertLock) {
      if (savedPrevLock?.prev) {
        nextSettings.studyStreamLock = savedPrevLock.prev;
      } else {
        delete nextSettings.studyStreamLock;
      }
    }
    const nextState: NookStoreState = {
      ...prev,
      dailyEffort: nextDailyEffort,
      settings: nextSettings,
    };
    stateRef.current = nextState;
    setState(nextState);
    setClientNow(now);

    const reconciledNewCards = reconcileDailyNewCardsAfterUndo({
      current: dailyNewCardsRef.current,
      restoredActiveDate: targetDate,
      revertedCalendar: nextState.settings.studyCalendar,
      incrementedNewCard: null,
    });
    if (reconciledNewCards) {
      dailyNewCardsRef.current = reconciledNewCards;
      setDailyNewCards(reconciledNewCards);
      try {
        window.localStorage.setItem(DAILY_NEW_CARDS_KEY, JSON.stringify(reconciledNewCards));
      } catch {
        // Ignore storage write errors
      }
    }

    const mutations: OfflineMutation[] = [
      { id: createUuid(), createdAt: nowIso, kind: "upsert_effort", effort: nextDailyEffort },
    ];
    if (prevCalDay) {
      mutations.push({
        id: createUuid(),
        createdAt: nowIso,
        kind: "upsert_settings",
        settings: nextSettings,
        columns: ["study_calendar"],
        studyCalendarDelta: { date: targetDate, setDailyGoalReached: false },
      });
    }
    if (shouldRevertLock) {
      mutations.push({
        id: createUuid(),
        createdAt: nowIso,
        kind: "upsert_settings",
        settings: nextSettings,
        columns: ["saved_for_later"],
        savedForLaterField: "studyStreamLock",
        replaceStudyStreamLock: true,
      });
    }
    persistCloudMutations(mutations);
  }, [persistCloudMutations]);

  const startTomorrowEarly = (options?: { queueEmpty?: boolean }): string | null => {
    const prev = stateRef.current;
    const now = new Date();
    if (!canStartTomorrowEarly(prev.dailyEffort, now, undefined, options)) {
      return null;
    }
    const tomorrow = tomorrowIsoDate(now);
    const nowIso = now.toISOString();
    clearRepUndo();
    lastQueueCompletedDateRef.current = null;

    const nextDailyEffort: NookStoreState["dailyEffort"] = {
      studyDate: tomorrow,
      effortPoints: 0,
      dailyStageAwarded: false,
    };
    const nextState: NookStoreState = {
      ...prev,
      dailyEffort: nextDailyEffort,
    };
    stateRef.current = nextState;
    setState(nextState);
    setClientNow(now);
    dailyPlantGrowthRef.current = { date: "", growths: {} };
    setDailyPlantGrowthRecord({ date: "", growths: {} });
    try {
      window.localStorage.removeItem(DAILY_PLANT_GROWTH_KEY);
    } catch {
      // Ignore storage errors
    }

    persistCloudMutations([
      { id: createUuid(), createdAt: nowIso, kind: "upsert_effort", effort: nextDailyEffort },
    ]);
    return tomorrow;
  };

  const setStarterGardenSeeds = (
    jpSpecies: BotanicalSpeciesId,
    frSpecies: BotanicalSpeciesId
  ) => {
    clearRepUndo();
    const prev = stateRef.current;
    const nowIso = new Date().toISOString();
    const primaryLang = BOTANICAL_SPECIES[prev.gardenActive.speciesId].language;
    const nextActive: GardenActiveState =
      primaryLang === "FR"
        ? {
            ...prev.gardenActive,
            speciesId: frSpecies,
            language: "FR",
            plantedAt: prev.gardenActive.plantedAt ?? nowIso,
            secondarySpeciesId: jpSpecies,
            secondaryPlantedAt: prev.gardenActive.secondaryPlantedAt ?? nowIso,
          }
        : {
            ...prev.gardenActive,
            speciesId: jpSpecies,
            language: "JP",
            plantedAt: prev.gardenActive.plantedAt ?? nowIso,
            secondarySpeciesId: frSpecies,
            secondaryPlantedAt: prev.gardenActive.secondaryPlantedAt ?? nowIso,
          };
    const nextState: NookStoreState = {
      ...prev,
      gardenActive: nextActive,
    };
    stateRef.current = nextState;
    setState(nextState);
    persistCloudMutations([
      { id: createUuid(), createdAt: nowIso, kind: "upsert_garden_active", active: nextActive },
    ]);
  };

  const reconcileDevTimerFromLocalStorage = useCallback(
    (
      prev: NookStoreState,
      runningSince: string,
      startMs: number
    ): { stopped: boolean; runningSince: string; startMs: number } => {
      if (typeof window === "undefined") {
        return { stopped: false, runningSince, startMs };
      }
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (!raw) {
          if (tabLocalStorageStaleRef.current) {
            devAutoPausedRef.current = false;
            devPendingSecRef.current = 0;
            setDevAutoPausedRaw(false);
            const hasUnpersistedLocalChanges = prev !== lastLocalSyncStateRef.current;
            const syncedState: NookStoreState = {
              ...prev,
              settings: {
                ...prev.settings,
                devTimerStartedAt: null,
              },
            };
            if (!hasUnpersistedLocalChanges) {
              skipNextLocalPersistRef.current = true;
              skipLocalPersistStateRef.current = syncedState;
              lastLocalSyncStateRef.current = syncedState;
            } else {
              skipNextLocalPersistRef.current = false;
              skipLocalPersistStateRef.current = null;
            }
            stateRef.current = syncedState;
            setState(syncedState);
            return { stopped: true, runningSince, startMs };
          }
          return { stopped: false, runningSince, startMs };
        }
        if (
          storageClearedExternallyRef.current &&
          (readCachedCloudUser()?.id ?? null) !== (cloudUserRef.current?.id ?? null)
        ) {
          return { stopped: true, runningSince, startMs };
        }
        const parsed = JSON.parse(raw) as {
          settings?: {
            devTimerStartedAt?: string | null;
            studyCalendar?: NookStoreState["settings"]["studyCalendar"];
          };
        } | null;
        if (!parsed || typeof parsed !== "object" || !parsed.settings) {
          return { stopped: false, runningSince, startMs };
        }
        const localDevStartedAt = parsed.settings.devTimerStartedAt;
        const localCalendar =
          parsed.settings.studyCalendar &&
          typeof parsed.settings.studyCalendar === "object"
            ? parsed.settings.studyCalendar
            : undefined;
        const mergedCalendar = localCalendar
          ? mergeStudyCalendarLogs(prev.settings.studyCalendar, localCalendar)
          : prev.settings.studyCalendar;
        const hasUnpersistedLocalChanges = prev !== lastLocalSyncStateRef.current;
        const commitReconciledState = (syncedState: NookStoreState) => {
          if (!hasUnpersistedLocalChanges) {
            skipNextLocalPersistRef.current = true;
            skipLocalPersistStateRef.current = syncedState;
            lastLocalSyncStateRef.current = syncedState;
          } else {
            skipNextLocalPersistRef.current = false;
            skipLocalPersistStateRef.current = null;
          }
          stateRef.current = syncedState;
          setState(syncedState);
        };
        // Treat both null and undefined as Dev OFF so another tab turning Dev off
        // (or legacy state without the key) never gets resurrected or clobbered.
        if (!localDevStartedAt) {
          devAutoPausedRef.current = false;
          devPendingSecRef.current = 0;
          setDevAutoPausedRaw(false);
          tabLocalStorageStaleRef.current = true;
          const syncedState: NookStoreState = {
            ...prev,
            settings: {
              ...prev.settings,
              devTimerStartedAt: null,
              studyCalendar: mergedCalendar,
            },
          };
          commitReconciledState(syncedState);
          return { stopped: true, runningSince, startMs };
        }
        if (typeof localDevStartedAt === "string") {
          const localMs = Date.parse(localDevStartedAt);
          if (Number.isFinite(localMs) && (!Number.isFinite(startMs) || localMs > startMs)) {
            tabLocalStorageStaleRef.current = true;
            const syncedState: NookStoreState = {
              ...prev,
              settings: {
                ...prev.settings,
                devTimerStartedAt: localDevStartedAt,
                studyCalendar: mergedCalendar,
              },
            };
            commitReconciledState(syncedState);
            return { stopped: false, runningSince: localDevStartedAt, startMs: localMs };
          }
        }
        if (tabLocalStorageStaleRef.current && localCalendar) {
          const syncedState: NookStoreState = {
            ...prev,
            settings: {
              ...prev.settings,
              studyCalendar: mergedCalendar,
            },
          };
          commitReconciledState(syncedState);
        }
      } catch {
        // Ignore malformed localStorage cache
      }
      return { stopped: false, runningSince, startMs };
    },
    []
  );

  const persistDevTimerPatchToLocalStorage = useCallback(
    (
      nextState: NookStoreState,
      includeStudyCalendar: boolean,
      includeDevTimerStartedAt = true,
      baseState?: NookStoreState
    ) => {
      const hasUnpersistedLocalChanges =
        baseState !== undefined && baseState !== lastLocalSyncStateRef.current;
      if (
        typeof window !== "undefined" &&
        storageClearedExternallyRef.current &&
        ((cloudUserRef.current !== null &&
          readCachedCloudUser()?.id !== cloudUserRef.current.id) ||
          (cloudUserRef.current === null && readCachedCloudUser() !== null))
      ) {
        lastLocalSyncStateRef.current = nextState;
        skipNextLocalPersistRef.current = true;
        skipLocalPersistStateRef.current = nextState;
        return;
      }
      if (
        !tabLocalStorageStaleRef.current ||
        hasUnpersistedLocalChanges ||
        typeof window === "undefined"
      ) {
        tabLocalStorageStaleRef.current = false;
        storageClearedExternallyRef.current = false;
        persistStateToLocalStorage(nextState);
        lastLocalSyncStateRef.current = nextState;
        if (typeof window !== "undefined") {
          skipNextLocalPersistRef.current = true;
          skipLocalPersistStateRef.current = nextState;
        } else {
          skipNextLocalPersistRef.current = false;
          skipLocalPersistStateRef.current = null;
        }
        return;
      }
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (!raw) {
          if (storageClearedExternallyRef.current || cloudUserRef.current !== null) {
            lastLocalSyncStateRef.current = nextState;
            skipNextLocalPersistRef.current = true;
            skipLocalPersistStateRef.current = nextState;
            return;
          }
        } else {
          const parsed = JSON.parse(raw) as NookStoreState | null;
          if (parsed && typeof parsed === "object" && parsed.settings) {
            const patched: NookStoreState = {
              ...parsed,
              settings: {
                ...parsed.settings,
                ...(includeDevTimerStartedAt
                  ? { devTimerStartedAt: nextState.settings.devTimerStartedAt }
                  : {}),
                ...(includeStudyCalendar
                  ? {
                      studyCalendar: mergeStudyCalendarLogs(
                        parsed.settings.studyCalendar,
                        nextState.settings.studyCalendar
                      ),
                    }
                  : {}),
              },
            };
            window.localStorage.setItem(STORAGE_KEY, JSON.stringify(patched));
            storageClearedExternallyRef.current = false;
            lastLocalSyncStateRef.current = nextState;
            skipNextLocalPersistRef.current = true;
            skipLocalPersistStateRef.current = nextState;
            return;
          }
        }
      } catch {
        // Fall through to full state persist if existing storage cannot be patched
      }
      tabLocalStorageStaleRef.current = false;
      storageClearedExternallyRef.current = false;
      persistStateToLocalStorage(nextState);
      lastLocalSyncStateRef.current = nextState;
      skipNextLocalPersistRef.current = true;
      skipLocalPersistStateRef.current = nextState;
    },
    []
  );

  const shouldDeferDevToCloudSync = useCallback(
    (nowMs: number, options?: { pullIfStale?: boolean }): boolean => {
      const activeUser = cloudUserRef.current;
      if (!activeUser) return false;
      if (
        !cloudSyncReadyRef.current ||
        restoringBackupRef.current ||
        Array.from(syncDownInFlightTokensRef.current.values()).includes(activeUser.id)
      ) {
        return true;
      }
      if (options?.pullIfStale && !restoreFailedRef.current) {
        const isOnline = typeof navigator === "undefined" || navigator.onLine !== false;
        if (
          isOnline &&
          syncStatusRef.current !== "error" &&
          nowMs - lastVisibilitySyncRef.current >= 15_000 &&
          nowMs - lastDevExpirySyncAttemptRef.current >= 15_000
        ) {
          lastDevExpirySyncAttemptRef.current = nowMs;
          const client = supabaseRef.current;
          if (client) {
            void syncDownForUser(client, activeUser);
            return true;
          }
        }
      }
      return false;
    },
    [syncDownForUser]
  );

  const recordStudyTime = useCallback(
    (
      category: StudyTimeCategory,
      secondsDelta: number,
      dateKey?: string,
      expectedUserId?: string | null,
      options?: { allowPreDevFlush?: boolean }
    ) => {
      if (!Number.isFinite(secondsDelta) || secondsDelta < 1) return;
      if (expectedUserId !== undefined && (cloudUserRef.current?.id ?? null) !== expectedUserId) {
        return;
      }
      if (
        storageClearedExternallyRef.current &&
        ((cloudUserRef.current !== null &&
          readCachedCloudUser()?.id !== cloudUserRef.current.id) ||
          (cloudUserRef.current === null && readCachedCloudUser() !== null))
      ) {
        return;
      }
      const prev = stateRef.current;
      void options;
      const now = new Date();
      const nowMs = now.getTime();
      const nowIso = now.toISOString();
      const targetDate =
        dateKey && /^\d{4}-\d{2}-\d{2}$/.test(dateKey)
          ? dateKey
          : resolveEffectiveStudyDate(prev.dailyEffort, now);
      const hasPausedDev = Boolean(
        devAutoPausedRef.current && prev.settings.devTimerStartedAt
      );
      let reconciledStopped = false;
      let reconciledDevStartMs = prev.settings.devTimerStartedAt
        ? Date.parse(prev.settings.devTimerStartedAt)
        : Number.NaN;
      if (hasPausedDev && prev.settings.devTimerStartedAt) {
        const reconciled = reconcileDevTimerFromLocalStorage(
          prev,
          prev.settings.devTimerStartedAt,
          reconciledDevStartMs
        );
        reconciledStopped = reconciled.stopped;
        reconciledDevStartMs = reconciled.startMs;
      }
      const latestPrev = stateRef.current;
      let baseCalendar = latestPrev.settings.studyCalendar;
      if (tabLocalStorageStaleRef.current && typeof window !== "undefined") {
        try {
          const raw = window.localStorage.getItem(STORAGE_KEY);
          if (raw) {
            const parsed = JSON.parse(raw) as {
              settings?: { studyCalendar?: NookStoreState["settings"]["studyCalendar"] };
            } | null;
            if (parsed?.settings?.studyCalendar && typeof parsed.settings.studyCalendar === "object") {
              baseCalendar = mergeStudyCalendarLogs(baseCalendar, parsed.settings.studyCalendar);
            }
          }
        } catch {
          // Ignore malformed localStorage cache
        }
      }
      const rawDevElapsedSec =
        hasPausedDev && !reconciledStopped && Number.isFinite(reconciledDevStartMs)
          ? Math.max(0, Math.round((nowMs - reconciledDevStartMs) / 1000))
          : 0;
      const isPausedDevStale = Boolean(
        hasPausedDev &&
          !reconciledStopped &&
          devAutoPausedRef.current &&
          latestPrev.settings.devTimerStartedAt &&
          rawDevElapsedSec > DEV_AWAY_TIMEOUT_SECONDS
      );
      let shouldExpirePausedDev = false;
      if (isPausedDevStale) {
        if (shouldDeferDevToCloudSync(nowMs, { pullIfStale: true })) {
          devAutoPausedRef.current = false;
          setDevAutoPausedRaw(false);
        } else {
          devAutoPausedRef.current = false;
          devPendingSecRef.current = 0;
          setDevAutoPausedRaw(false);
          shouldExpirePausedDev = true;
        }
      }
      const shouldRefreshPausedDev = Boolean(
        hasPausedDev &&
          !reconciledStopped &&
          !isPausedDevStale &&
          devAutoPausedRef.current &&
          latestPrev.settings.devTimerStartedAt &&
          rawDevElapsedSec <= DEV_AWAY_TIMEOUT_SECONDS &&
          !shouldDeferDevToCloudSync(nowMs)
      );
      const shouldUpdateDevStartedAt = shouldRefreshPausedDev || shouldExpirePausedDev;
      const nextSettings: UserSettings = {
        ...latestPrev.settings,
        ...(shouldExpirePausedDev
          ? { devTimerStartedAt: null }
          : shouldRefreshPausedDev
            ? { devTimerStartedAt: nowIso }
            : {}),
        studyCalendar: recordStudyCalendarDuration(
          baseCalendar,
          targetDate,
          category,
          secondsDelta,
          getOrCreateStudyDeviceId()
        ),
      };
      const nextState: NookStoreState = {
        ...latestPrev,
        settings: nextSettings,
      };
      stateRef.current = nextState;
      persistDevTimerPatchToLocalStorage(nextState, true, shouldUpdateDevStartedAt, latestPrev);
      setState(nextState);
      persistCloudMutations([
        {
          id: createUuid(),
          createdAt: nowIso,
          kind: "upsert_settings",
          settings: nextSettings,
          columns: shouldUpdateDevStartedAt
            ? ["study_calendar", "koreader_sync_settings"]
            : ["study_calendar"],
          ...(shouldUpdateDevStartedAt
            ? { koreaderSettingsField: "devTimerStartedAt" as const }
            : {}),
        },
      ]);
    },
    [
      persistCloudMutations,
      persistDevTimerPatchToLocalStorage,
      reconcileDevTimerFromLocalStorage,
      shouldDeferDevToCloudSync,
    ]
  );

  const saveForLater = useCallback(
    (itemId: string) => {
      clearRepUndo();
      const prev = stateRef.current;
      const now = new Date();
      const activeDate = resolveEffectiveStudyDate(prev.dailyEffort, now);
      const nextSaved = addSavedForLaterForDate(prev.settings.savedForLater, itemId, activeDate);
      const nextSettings = {
        ...prev.settings,
        savedForLater: nextSaved,
      };
      const nextState: NookStoreState = { ...prev, settings: nextSettings };
      stateRef.current = nextState;
      setState(nextState);
      setClientNow(now);
      persistCloudMutations([
        {
          id: createUuid(),
          createdAt: now.toISOString(),
          kind: "upsert_settings",
          settings: nextSettings,
          columns: ["saved_for_later"],
          savedForLaterField: "savedForLater",
          savedForLaterDelta: { date: activeDate, add: itemId },
        },
      ]);
    },
    [clearRepUndo, persistCloudMutations]
  );

  const removeFromSavedForLater = useCallback(
    (itemId: string) => {
      clearRepUndo();
      const prev = stateRef.current;
      const now = new Date();
      const activeDate = resolveEffectiveStudyDate(prev.dailyEffort, now);
      const nextSaved = removeSavedForLaterForDate(
        prev.settings.savedForLater,
        itemId,
        activeDate
      );
      const nextSettings = { ...prev.settings };
      if (nextSaved) {
        nextSettings.savedForLater = nextSaved;
      } else {
        delete nextSettings.savedForLater;
      }
      const nextState: NookStoreState = { ...prev, settings: nextSettings };
      stateRef.current = nextState;
      setState(nextState);
      setClientNow(now);
      persistCloudMutations([
        {
          id: createUuid(),
          createdAt: now.toISOString(),
          kind: "upsert_settings",
          settings: nextSettings,
          columns: ["saved_for_later"],
          savedForLaterField: "savedForLater",
          savedForLaterDelta: { date: activeDate, remove: itemId },
        },
      ]);
    },
    [clearRepUndo, persistCloudMutations]
  );

  const mutateSkippedStudyCards = useCallback(
    (delta: SkippedStudyCardsDelta, options?: { preserveRepUndo?: boolean }) => {
      const hasRemove = Boolean(delta.remove && delta.remove.length > 0);
      const hasUpsert = Boolean(delta.upsert && Object.keys(delta.upsert).length > 0);
      if (!hasRemove && !hasUpsert) return;
      if (!options?.preserveRepUndo) {
        clearRepUndo();
      }
      const prev = stateRef.current;
      const now = new Date();
      const activeDate = resolveEffectiveStudyDate(prev.dailyEffort, now);
      // Prune stale dates/expired snoozes locally while applying the delta
      const prunedBase = getActiveSkippedStudyCards(
        prev.settings.skippedStudyCards,
        now.getTime(),
        activeDate
      );
      const nextSkipped = applySkippedStudyCardsDelta(
        Object.keys(prunedBase).length > 0 ? prunedBase : undefined,
        delta
      );
      const nextSettings: UserSettings = { ...prev.settings };
      if (nextSkipped) {
        nextSettings.skippedStudyCards = nextSkipped;
      } else {
        delete nextSettings.skippedStudyCards;
      }
      const nextState: NookStoreState = { ...prev, settings: nextSettings };
      stateRef.current = nextState;
      setState(nextState);
      setClientNow(now);
      persistCloudMutations([
        {
          id: createUuid(),
          createdAt: now.toISOString(),
          kind: "upsert_settings",
          settings: nextSettings,
          columns: ["saved_for_later"],
          savedForLaterField: "skippedStudyCards",
          skippedStudyCardsDelta: delta,
        },
      ]);
    },
    [clearRepUndo, persistCloudMutations]
  );

  const setStudyStreamLock = useCallback(
    (lock: StudyStreamLockState | undefined) => {
      const prev = stateRef.current;
      const cleanNext = sanitizeStudyStreamLock(lock);
      const cleanPrev = sanitizeStudyStreamLock(prev.settings.studyStreamLock);
      if (areStudyStreamLocksEqual(cleanPrev, cleanNext)) return;
      const nextSettings: UserSettings = { ...prev.settings };
      if (cleanNext) {
        nextSettings.studyStreamLock = cleanNext;
      } else {
        delete nextSettings.studyStreamLock;
      }
      const nextState: NookStoreState = { ...prev, settings: nextSettings };
      stateRef.current = nextState;
      setState(nextState);
      const shouldReplace =
        !cleanNext ||
        (Boolean(cleanPrev) &&
          !areStudyStreamLocksEqual(mergeStudyStreamLocks(cleanPrev, cleanNext), cleanNext));
      persistCloudMutations([
        {
          id: createUuid(),
          createdAt: new Date().toISOString(),
          kind: "upsert_settings",
          settings: nextSettings,
          columns: ["saved_for_later"],
          savedForLaterField: "studyStreamLock",
          ...(shouldReplace ? { replaceStudyStreamLock: true } : {}),
        },
      ]);
    },
    [persistCloudMutations]
  );

  const setPinnedStudyCard = useCallback(
    (slotKey: string, itemId: string, nextItemId?: string | null) => {
      if (isExternalAccountMismatch(cloudUserRef.current?.id ?? null)) return;
      const cleanSlot = slotKey.trim();
      const cleanId = itemId.trim();
      if (!cleanSlot || !cleanId) return;
      const secondSlot = `${cleanSlot}#2`;
      const prev = stateRef.current;
      const pinnedMap = prev.settings.pinnedStudyCards;
      const prevFirst =
        pinnedMap && Object.hasOwn(pinnedMap, cleanSlot) ? pinnedMap[cleanSlot] : undefined;
      const prevSecond =
        pinnedMap && Object.hasOwn(pinnedMap, secondSlot) ? pinnedMap[secondSlot] : undefined;
      const cleanNextId =
        typeof nextItemId === "string" && nextItemId.trim() && nextItemId.trim() !== cleanId
          ? nextItemId.trim()
          : undefined;
      const resolvedSecond =
        nextItemId === undefined
          ? prevFirst && prevFirst !== cleanId
            ? prevFirst
            : prevSecond && prevSecond !== cleanId
              ? prevSecond
              : undefined
          : cleanNextId;
      if (prevFirst === cleanId && prevSecond === resolvedSecond) return;
      const now = new Date();
      const rawNext: Record<string, string> = {
        ...(prev.settings.pinnedStudyCards ?? {}),
        [cleanSlot]: cleanId,
      };
      if (resolvedSecond) {
        rawNext[secondSlot] = resolvedSecond;
      } else {
        delete rawNext[secondSlot];
      }
      const nextPinned = sanitizePinnedStudyCards(rawNext);
      const nextSettings: UserSettings = {
        ...prev.settings,
        ...(nextPinned ? { pinnedStudyCards: nextPinned } : {}),
      };
      const nextState: NookStoreState = { ...prev, settings: nextSettings };
      stateRef.current = nextState;
      setState(nextState);
      writeLocalPinnedStudyCards(nextPinned, now.getTime());
      persistCloudMutations([
        {
          id: createUuid(),
          createdAt: now.toISOString(),
          kind: "upsert_settings",
          settings: nextSettings,
          columns: ["saved_for_later"],
          savedForLaterField: "pinnedStudyCards",
        },
      ]);
    },
    [isExternalAccountMismatch, persistCloudMutations]
  );

  const togglePinnedDeskItem = useCallback(
    (kind: DeskPinKind, itemId: string) => {
      if (isExternalAccountMismatch(cloudUserRef.current?.id ?? null)) return;
      const cleanId = itemId.trim();
      if (!cleanId) return;
      const prev = stateRef.current;
      const nextPinnedDesk = togglePinnedDeskItemState(
        prev.settings.pinnedDeskItems,
        kind,
        cleanId
      );
      const nextSettings: UserSettings = { ...prev.settings };
      if (nextPinnedDesk) {
        nextSettings.pinnedDeskItems = nextPinnedDesk;
      } else {
        delete nextSettings.pinnedDeskItems;
      }
      const nextState: NookStoreState = { ...prev, settings: nextSettings };
      stateRef.current = nextState;
      setState(nextState);
      persistCloudMutations([
        {
          id: createUuid(),
          createdAt: new Date().toISOString(),
          kind: "upsert_settings",
          settings: nextSettings,
          columns: ["saved_for_later"],
          savedForLaterField: "pinnedDeskItems",
        },
      ]);
    },
    [isExternalAccountMismatch, persistCloudMutations]
  );

  const setWeeklyDocSync = useCallback(
    (schedule: WeeklyDocSyncSchedule) => {
      const prev = stateRef.current;
      const nextSettings = {
        ...prev.settings,
        weeklyDocSync: schedule,
      };
      const nextState: NookStoreState = { ...prev, settings: nextSettings };
      stateRef.current = nextState;
      setState(nextState);
      persistCloudMutations([
        {
          id: createUuid(),
          createdAt: new Date().toISOString(),
          kind: "upsert_settings",
          settings: nextSettings,
          columns: ["weekly_doc_sync"],
        },
      ]);
    },
    [persistCloudMutations]
  );

  const isUnseenMaintenanceItem = (prev: NookStoreState, itemId: string): boolean => {
    if (Object.hasOwn(prev.reviewStates, itemId) && prev.reviewStates[itemId]) return false;
    const item = allItems.find((candidate) => candidate.id === itemId);
    if (!item || isKoreaderStudyItem(item)) return false;
    const rawStatus = Object.hasOwn(prev.unitStates, item.unitId)
      ? prev.unitStates[item.unitId]
      : "locked";
    const defiSub = isDefiUnitId(item.unitId)
      ? findDefiSubLessonForItem(
          item.unitId,
          item.id,
          allItems.filter((candidate) => candidate.unitId === item.unitId)
        )
      : null;
    const effectiveStatus = defiSub
      ? getDefiSubLessonStatus(
          item.unitId,
          defiSub.index,
          rawStatus,
          prev.settings.defiUnlockedLessons,
          prev.settings.defiSprintLessons,
          prev.settings.defiVocabPrepLessons
        )
      : rawStatus;
    return effectiveStatus === "maintenance";
  };

  const applyAutoTranslatedCard = useCallback(
    (params: {
      itemId: string;
      translatedItem?: StudyItem;
      expectedOverrideMeaning?: string;
      translatedOverrideMeaning?: string;
      targetLocale?: UiLocale;
    }) => {
      const prev = stateRef.current;
      let nextExtra = prev.extraItems;
      let nextReviews = prev.reviewStates;
      let changed = false;
      let reviewToSync: ReviewState | null = null;

      if (params.translatedItem && params.translatedItem.id === params.itemId) {
        const idx = prev.extraItems.findIndex((i) => i.id === params.itemId);
        if (idx >= 0) {
          nextExtra = prev.extraItems.slice();
          nextExtra[idx] = params.translatedItem;
          changed = true;
        }
      }

      if (params.translatedOverrideMeaning && params.expectedOverrideMeaning) {
        const existing = Object.hasOwn(prev.reviewStates, params.itemId)
          ? prev.reviewStates[params.itemId]
          : undefined;
        const targetLocale: UiLocale = params.targetLocale === "en" ? "en" : "pt";
        const nextOverrides = applyTranslatedOverrideToCustomOverrides({
          existing: existing?.customOverrides,
          expectedSourceMeaning: params.expectedOverrideMeaning,
          translatedMeaning: params.translatedOverrideMeaning,
          targetLocale,
        });
        if (existing && nextOverrides) {
          const nextRev: ReviewState = {
            ...existing,
            customOverrides: nextOverrides,
          };
          nextReviews = { ...prev.reviewStates, [params.itemId]: nextRev };
          reviewToSync = nextRev;
          changed = true;
        }
      }

      if (!changed) return;

      const nextState: NookStoreState = {
        ...prev,
        extraItems: nextExtra,
        reviewStates: nextReviews,
      };
      stateRef.current = nextState;
      setState(nextState);

      if (reviewToSync) {
        persistCloudMutations([
          {
            id: createUuid(),
            createdAt: new Date().toISOString(),
            kind: "upsert_reviews",
            reviews: [reviewToSync],
          },
        ]);
      }
    },
    [persistCloudMutations]
  );

  const editItem = (itemId: string, front: string, meaning: string) => {
    clearRepUndo();
    const now = new Date();
    const prev = stateRef.current;
    const sourceLocale: UiLocale = prev.settings.uiLocale === "pt" ? "pt" : "en";
    const existing =
      (Object.hasOwn(prev.reviewStates, itemId) ? prev.reviewStates[itemId] : undefined) ??
      createInitialReviewState(itemId, {
        isBacklogTrickle: isUnseenMaintenanceItem(prev, itemId),
        now,
      });
    const { overrides: nextOverrides, meaningChanged } = buildManualEditedCustomOverrides({
      existing: existing.customOverrides,
      front,
      meaning,
      sourceLocale,
    });
    const nextRev: ReviewState = {
      ...existing,
      customOverrides: nextOverrides,
    };
    const nextState: NookStoreState = {
      ...prev,
      reviewStates: { ...prev.reviewStates, [itemId]: nextRev },
    };
    stateRef.current = nextState;
    setClientNow(now);
    setState(nextState);

    persistCloudMutations([
      {
        id: createUuid(),
        createdAt: now.toISOString(),
        kind: "upsert_reviews",
        reviews: [nextRev],
      },
    ]);

    const trimmedMeaning = meaning.trim();
    if (
      !meaningChanged ||
      !trimmedMeaning ||
      !aiAllowed ||
      (typeof navigator !== "undefined" && navigator.onLine === false)
    ) {
      return;
    }

    const targetItem = allItems.find((candidate) => candidate.id === itemId);
    const koCard = !targetItem
      ? koreaderCards.find((card) => card.external_id === itemId)
      : undefined;
    const isNonCoreKoreader = targetItem
      ? isKoreaderStudyItem(targetItem) &&
        koreaderCardMatchesCoreLanguage(targetItem.koreaderMeta?.bcp47 ?? "") === null
      : koCard
        ? koreaderCardMatchesCoreLanguage(koCard.language) === null
        : false;
    if (isNonCoreKoreader) return;

    const language: Language | null = targetItem
      ? targetItem.language
      : koCard
        ? koreaderCardMatchesCoreLanguage(koCard.language)
        : null;
    if (!language) return;

    const vocabPayload =
      targetItem &&
      (targetItem.exerciseType === "vocab" || targetItem.exerciseType === "kanji_read")
        ? (targetItem.payload as Partial<VocabPayload>)
        : undefined;
    const contextHint = vocabPayload
      ? {
          ...(front.trim() || vocabPayload.word
            ? { word: front.trim() || vocabPayload.word }
            : {}),
          ...(vocabPayload.reading ? { reading: vocabPayload.reading } : {}),
          ...(vocabPayload.exampleSentence
            ? { exampleSentence: vocabPayload.exampleSentence }
            : {}),
          ...(vocabPayload.meaning ? { builtInMeaning: vocabPayload.meaning } : {}),
        }
      : koCard
        ? {
            ...(front.trim() || koCard.word ? { word: front.trim() || koCard.word } : {}),
            ...(koCard.phonetic ? { reading: koCard.phonetic } : {}),
            ...(koCard.definition ? { builtInMeaning: koCard.definition } : {}),
          }
        : undefined;

    const targetLocale: UiLocale = sourceLocale === "pt" ? "en" : "pt";
    const overrideKey = buildOverrideTranslationKey(itemId, targetLocale, trimmedMeaning);
    if (!claimOverrideTranslationKey(overrideKey)) return;
    void fetch("/api/ai/translate-card", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        uiLocale: sourceLocale,
        targetLocale,
        language,
        ...(contextHint ? { contextHint } : {}),
        customOverrideMeaning: trimmedMeaning,
      }),
    })
      .then(async (res) => {
        if (!res.ok) return;
        const data = (await res.json().catch(() => null)) as {
          translatedOverrideMeaning?: string;
        } | null;
        if (!data?.translatedOverrideMeaning) return;
        applyAutoTranslatedCard({
          itemId,
          expectedOverrideMeaning: trimmedMeaning,
          translatedOverrideMeaning: data.translatedOverrideMeaning,
          targetLocale,
        });
      })
      .catch(() => {
        // Silent best-effort: StudyStream will lazily backfill if offline or transient error.
      })
      .finally(() => {
        releaseOverrideTranslationKey(overrideKey);
      });
  };

  const deleteItem = (itemId: string) => {
    const cleanId = itemId.trim();
    if (!cleanId) return;
    const prev = stateRef.current;
    const existingDeleted = prev.settings.deletedItemIds ?? [];
    if (existingDeleted.includes(cleanId)) return;
    clearRepUndo();

    const activeDate = resolveEffectiveStudyDate(prev.dailyEffort);
    const nextDeleted = [...existingDeleted, cleanId];
    const nextSaved = removeSavedForLaterForDate(prev.settings.savedForLater, cleanId, activeDate);
    const savedChanged =
      (prev.settings.savedForLater?.ids.length ?? 0) !== (nextSaved?.ids.length ?? 0) ||
      prev.settings.savedForLater?.date !== nextSaved?.date;

    let pinnedChanged = false;
    let nextPinned: Record<string, string> | undefined = prev.settings.pinnedStudyCards;
    if (prev.settings.pinnedStudyCards) {
      const cleaned: Record<string, string> = {};
      for (const [slot, pinnedId] of Object.entries(prev.settings.pinnedStudyCards)) {
        if (pinnedId === cleanId) {
          pinnedChanged = true;
        } else {
          cleaned[slot] = pinnedId;
        }
      }
      if (pinnedChanged) {
        nextPinned = Object.keys(cleaned).length > 0 ? cleaned : undefined;
        writeLocalPinnedStudyCards(nextPinned ?? {});
      }
    }

    const nextSettings: UserSettings = {
      ...prev.settings,
      deletedItemIds: nextDeleted,
    };
    if (nextSaved) {
      nextSettings.savedForLater = nextSaved;
    } else {
      delete nextSettings.savedForLater;
    }
    if (nextPinned) {
      nextSettings.pinnedStudyCards = nextPinned;
    } else {
      delete nextSettings.pinnedStudyCards;
    }

    const nextState: NookStoreState = {
      ...prev,
      settings: nextSettings,
    };
    stateRef.current = nextState;
    setState(nextState);

    const packedFields: SavedForLaterPackedField[] = [
      "deletedItemIds",
      ...(savedChanged ? (["savedForLater"] as const) : []),
      ...(pinnedChanged ? (["pinnedStudyCards"] as const) : []),
    ];
    persistCloudMutations([
      {
        id: createUuid(),
        createdAt: new Date().toISOString(),
        kind: "upsert_settings",
        settings: nextSettings,
        columns: ["saved_for_later"],
        savedForLaterField: packedFields.length === 1 ? packedFields[0] : packedFields,
        ...(savedChanged ? { savedForLaterDelta: { date: activeDate, remove: cleanId } } : {}),
        deletedItemDelta: { add: cleanId },
      },
    ]);
  };

  const restoreDeletedItem = (itemId: string) => {
    const cleanId = itemId.trim();
    if (!cleanId) return;
    const prev = stateRef.current;
    const existingDeleted = prev.settings.deletedItemIds ?? [];
    if (!existingDeleted.includes(cleanId)) return;
    clearRepUndo();

    const nextDeleted = existingDeleted.filter((id) => id !== cleanId);
    const nextSettings: UserSettings = { ...prev.settings };
    if (nextDeleted.length > 0) {
      nextSettings.deletedItemIds = nextDeleted;
    } else {
      delete nextSettings.deletedItemIds;
    }

    const nextState: NookStoreState = {
      ...prev,
      settings: nextSettings,
    };
    stateRef.current = nextState;
    setState(nextState);

    persistCloudMutations([
      {
        id: createUuid(),
        createdAt: new Date().toISOString(),
        kind: "upsert_settings",
        settings: nextSettings,
        columns: ["saved_for_later"],
        savedForLaterField: "deletedItemIds",
        deletedItemDelta: { remove: cleanId },
      },
    ]);
  };

  const toggleUnitStudied = (
    unitId: string,
    studied: boolean,
    initialStatus: "vocab_prep" | "sprint" = "sprint"
  ) => {
    clearRepUndo();
    const prev = stateRef.current;
    const status: UnitStatus = studied ? initialStatus : "locked";
    const nowIso = new Date().toISOString();
    let nextSettings = prev.settings;
    let settingsChanged = false;

    if (isDefiUnitId(unitId)) {
      let nextUnlocked = prev.settings.defiUnlockedLessons;
      let nextSprint = prev.settings.defiSprintLessons;
      let nextVocabPrep = prev.settings.defiVocabPrepLessons;
      if (nextUnlocked?.[unitId] !== undefined) {
        const copy = { ...nextUnlocked };
        delete copy[unitId];
        nextUnlocked = Object.keys(copy).length > 0 ? copy : undefined;
        settingsChanged = true;
      }
      if (nextSprint?.[unitId] !== undefined) {
        const copy = { ...nextSprint };
        delete copy[unitId];
        nextSprint = Object.keys(copy).length > 0 ? copy : undefined;
        settingsChanged = true;
      }
      if (nextVocabPrep?.[unitId] !== undefined) {
        const copy = { ...nextVocabPrep };
        delete copy[unitId];
        nextVocabPrep = Object.keys(copy).length > 0 ? copy : undefined;
        settingsChanged = true;
      }
      if (settingsChanged) {
        nextSettings = {
          ...prev.settings,
          defiUnlockedLessons: nextUnlocked,
          defiSprintLessons: nextSprint,
          defiVocabPrepLessons: nextVocabPrep,
        };
      }
    }

    let nextUnitStates: Record<string, UnitStatus> = { ...prev.unitStates, [unitId]: status };
    let retiredUnitIds: string[] = [];
    if (status === "sprint" || status === "vocab_prep") {
      const retired = retireCompetingActiveUnits({
        units,
        unitStates: nextUnitStates,
        targetUnitId: unitId,
        targetMode: status,
        defiSprintLessons: nextSettings.defiSprintLessons,
        defiVocabPrepLessons: nextSettings.defiVocabPrepLessons,
      });
      nextUnitStates = retired.nextUnitStates;
      retiredUnitIds = retired.retiredUnitIds;
      if (
        retired.defiSprintLessonsChanged ||
        retired.defiVocabPrepLessonsChanged
      ) {
        nextSettings = {
          ...nextSettings,
          ...(retired.defiSprintLessonsChanged
            ? { defiSprintLessons: retired.nextDefiSprintLessons }
            : {}),
          ...(retired.defiVocabPrepLessonsChanged
            ? { defiVocabPrepLessons: retired.nextDefiVocabPrepLessons }
            : {}),
        };
        settingsChanged = true;
      }
    }

    const seeded = seedInactiveWeakSpotsForMaintenance(
      prev.reviewStates,
      allItems,
      prev.unitStates,
      nextUnitStates,
      prev.settings,
      nextSettings
    );
    const nextState: NookStoreState = {
      ...prev,
      reviewStates: seeded.reviewStates,
      unitStates: nextUnitStates,
      settings: nextSettings,
    };
    stateRef.current = nextState;
    setState(nextState);

    const mutations: OfflineMutation[] = [];
    if (seeded.updated.length > 0) {
      mutations.push({
        id: createUuid(),
        createdAt: nowIso,
        kind: "upsert_reviews",
        reviews: seeded.updated,
      });
    }
    if (settingsChanged) {
      const defiUnlockedChanged =
        nextSettings.defiUnlockedLessons !== prev.settings.defiUnlockedLessons ||
        nextSettings.defiSprintLessons !== prev.settings.defiSprintLessons;
      const defiVocabPrepChanged =
        nextSettings.defiVocabPrepLessons !== prev.settings.defiVocabPrepLessons;
      const settingsColumns = [
        ...(defiUnlockedChanged ? ["defi_unlocked_lessons"] : []),
        ...(defiVocabPrepChanged ? ["defi_vocab_prep_lessons"] : []),
      ];
      if (settingsColumns.length > 0) {
        mutations.push({
          id: createUuid(),
          createdAt: nowIso,
          kind: "upsert_settings",
          settings: nextSettings,
          columns: settingsColumns,
        });
      }
    }
    for (const retiredId of retiredUnitIds) {
      mutations.push({
        id: createUuid(),
        createdAt: nowIso,
        kind: "upsert_unit",
        unitId: retiredId,
        status: nextUnitStates[retiredId] ?? "maintenance",
      });
    }
    mutations.push({ id: createUuid(), createdAt: nowIso, kind: "upsert_unit", unitId, status });
    persistCloudMutations(mutations);
  };

  const setUnitMode = (unitId: string, mode: "vocab_prep" | "sprint" | "maintenance") => {
    const prev = stateRef.current;
    const currentStatus = Object.hasOwn(prev.unitStates, unitId)
      ? prev.unitStates[unitId]
      : "locked";
    if (currentStatus === "locked") return;
    const nowIso = new Date().toISOString();
    let nextSettings = prev.settings;
    let settingsChanged = false;

    if (isDefiUnitId(unitId)) {
      let nextSprint = prev.settings.defiSprintLessons;
      let nextVocabPrep = prev.settings.defiVocabPrepLessons;
      if (nextSprint && Object.hasOwn(nextSprint, unitId) && nextSprint[unitId] !== undefined) {
        const copy = { ...nextSprint };
        delete copy[unitId];
        nextSprint = Object.keys(copy).length > 0 ? copy : undefined;
        settingsChanged = true;
      }
      if (
        nextVocabPrep &&
        Object.hasOwn(nextVocabPrep, unitId) &&
        nextVocabPrep[unitId] !== undefined
      ) {
        const copy = { ...nextVocabPrep };
        delete copy[unitId];
        nextVocabPrep = Object.keys(copy).length > 0 ? copy : undefined;
        settingsChanged = true;
      }
      if (settingsChanged) {
        nextSettings = {
          ...prev.settings,
          defiSprintLessons: nextSprint,
          defiVocabPrepLessons: nextVocabPrep,
        };
      }
    }

    let nextUnitStates: Record<string, UnitStatus> = { ...prev.unitStates, [unitId]: mode };
    let retiredUnitIds: string[] = [];
    if (mode === "sprint" || mode === "vocab_prep") {
      const retired = retireCompetingActiveUnits({
        units,
        unitStates: nextUnitStates,
        targetUnitId: unitId,
        targetMode: mode,
        defiSprintLessons: nextSettings.defiSprintLessons,
        defiVocabPrepLessons: nextSettings.defiVocabPrepLessons,
      });
      nextUnitStates = retired.nextUnitStates;
      retiredUnitIds = retired.retiredUnitIds;
      if (
        retired.defiSprintLessonsChanged ||
        retired.defiVocabPrepLessonsChanged
      ) {
        nextSettings = {
          ...nextSettings,
          ...(retired.defiSprintLessonsChanged
            ? { defiSprintLessons: retired.nextDefiSprintLessons }
            : {}),
          ...(retired.defiVocabPrepLessonsChanged
            ? { defiVocabPrepLessons: retired.nextDefiVocabPrepLessons }
            : {}),
        };
        settingsChanged = true;
      }
    }

    if (currentStatus === mode && !settingsChanged && retiredUnitIds.length === 0) return;
    clearRepUndo();

    const seeded = seedInactiveWeakSpotsForMaintenance(
      prev.reviewStates,
      allItems,
      prev.unitStates,
      nextUnitStates,
      prev.settings,
      nextSettings
    );
    const nextState: NookStoreState = {
      ...prev,
      reviewStates: seeded.reviewStates,
      unitStates: nextUnitStates,
      settings: nextSettings,
    };
    stateRef.current = nextState;
    setState(nextState);

    const mutations: OfflineMutation[] = [];
    if (seeded.updated.length > 0) {
      mutations.push({
        id: createUuid(),
        createdAt: nowIso,
        kind: "upsert_reviews",
        reviews: seeded.updated,
      });
    }
    if (settingsChanged) {
      const defiUnlockedChanged =
        nextSettings.defiUnlockedLessons !== prev.settings.defiUnlockedLessons ||
        nextSettings.defiSprintLessons !== prev.settings.defiSprintLessons;
      const defiVocabPrepChanged =
        nextSettings.defiVocabPrepLessons !== prev.settings.defiVocabPrepLessons;
      const settingsColumns = [
        ...(defiUnlockedChanged ? ["defi_unlocked_lessons"] : []),
        ...(defiVocabPrepChanged ? ["defi_vocab_prep_lessons"] : []),
      ];
      if (settingsColumns.length > 0) {
        mutations.push({
          id: createUuid(),
          createdAt: nowIso,
          kind: "upsert_settings",
          settings: nextSettings,
          columns: settingsColumns,
        });
      }
    }
    for (const retiredId of retiredUnitIds) {
      mutations.push({
        id: createUuid(),
        createdAt: nowIso,
        kind: "upsert_unit",
        unitId: retiredId,
        status: nextUnitStates[retiredId] ?? "maintenance",
      });
    }
    if (currentStatus !== mode) {
      mutations.push({
        id: createUuid(),
        createdAt: nowIso,
        kind: "upsert_unit",
        unitId,
        status: mode,
      });
    }
    persistCloudMutations(mutations);
  };

  const toggleDefiLessonStudied = (
    unitId: string,
    lessonIndex: number,
    studied: boolean,
    initialMode: "vocab_prep" | "sprint" = "sprint"
  ) => {
    clearRepUndo();
    const prev = stateRef.current;
    const currentStatus = Object.hasOwn(prev.unitStates, unitId)
      ? prev.unitStates[unitId]
      : "locked";
    const nowIso = new Date().toISOString();
    const {
      nextStatus,
      nextDefiUnlockedLessons,
      nextDefiSprintLessons,
      nextDefiVocabPrepLessons,
    } = computeDefiSubLessonToggle({
      unitId,
      lessonIndex,
      checked: studied,
      initialMode,
      currentStatus,
      currentDefiUnlockedLessons: prev.settings.defiUnlockedLessons,
      currentDefiSprintLessons: prev.settings.defiSprintLessons,
      currentDefiVocabPrepLessons: prev.settings.defiVocabPrepLessons,
    });

    let nextUnitStates: Record<string, UnitStatus> = { ...prev.unitStates, [unitId]: nextStatus };
    let finalSprintLessons: Record<string, number[]> | undefined =
      Object.keys(nextDefiSprintLessons).length > 0 ? nextDefiSprintLessons : undefined;
    let finalVocabPrepLessons: Record<string, number[]> | undefined =
      Object.keys(nextDefiVocabPrepLessons).length > 0 ? nextDefiVocabPrepLessons : undefined;
    let retiredUnitIds: string[] = [];

    if (studied && (initialMode === "sprint" || initialMode === "vocab_prep")) {
      const retired = retireCompetingActiveUnits({
        units,
        unitStates: nextUnitStates,
        targetUnitId: unitId,
        targetMode: initialMode,
        targetDefiLessonIndex: lessonIndex,
        defiSprintLessons: finalSprintLessons,
        defiVocabPrepLessons: finalVocabPrepLessons,
      });
      nextUnitStates = retired.nextUnitStates;
      finalSprintLessons = retired.nextDefiSprintLessons;
      finalVocabPrepLessons = retired.nextDefiVocabPrepLessons;
      retiredUnitIds = retired.retiredUnitIds;
    }

    const nextSettings = {
      ...prev.settings,
      defiUnlockedLessons:
        Object.keys(nextDefiUnlockedLessons).length > 0 ? nextDefiUnlockedLessons : undefined,
      defiSprintLessons: finalSprintLessons,
      defiVocabPrepLessons: finalVocabPrepLessons,
    };
    const seeded = seedInactiveWeakSpotsForMaintenance(
      prev.reviewStates,
      allItems,
      prev.unitStates,
      nextUnitStates,
      prev.settings,
      nextSettings
    );
    const nextState: NookStoreState = {
      ...prev,
      reviewStates: seeded.reviewStates,
      unitStates: nextUnitStates,
      settings: nextSettings,
    };
    stateRef.current = nextState;
    setState(nextState);

    // Persist defi_unlocked_lessons BEFORE user_unit_states so a partial write
    // never leaves unitStatus="sprint" without the exact sub-lesson sprint indices.
    const defiCols = ["defi_unlocked_lessons", "defi_vocab_prep_lessons"];
    const mutations: OfflineMutation[] = [
      ...(seeded.updated.length > 0
        ? [{ id: createUuid(), createdAt: nowIso, kind: "upsert_reviews" as const, reviews: seeded.updated }]
        : []),
      {
        id: createUuid(),
        createdAt: nowIso,
        kind: "upsert_settings",
        settings: nextSettings,
        columns: defiCols,
      },
    ];
    for (const retiredId of retiredUnitIds) {
      mutations.push({
        id: createUuid(),
        createdAt: nowIso,
        kind: "upsert_unit",
        unitId: retiredId,
        status: nextUnitStates[retiredId] ?? "maintenance",
      });
    }
    if (nextStatus !== currentStatus) {
      mutations.push({
        id: createUuid(),
        createdAt: nowIso,
        kind: "upsert_unit",
        unitId,
        status: nextStatus,
      });
    }
    persistCloudMutations(mutations);
  };

  const setDefiLessonMode = (
    unitId: string,
    lessonIndex: number,
    mode: "vocab_prep" | "sprint" | "maintenance"
  ) => {
    const prev = stateRef.current;
    const currentStatus = Object.hasOwn(prev.unitStates, unitId)
      ? prev.unitStates[unitId]
      : "locked";
    if (currentStatus === "locked") return;
    clearRepUndo();
    const nowIso = new Date().toISOString();
    const { nextStatus, nextDefiSprintLessons, nextDefiVocabPrepLessons } =
      computeDefiSubLessonModeChange({
        unitId,
        lessonIndex,
        mode,
        currentStatus,
        currentDefiUnlockedLessons: prev.settings.defiUnlockedLessons,
        currentDefiSprintLessons: prev.settings.defiSprintLessons,
        currentDefiVocabPrepLessons: prev.settings.defiVocabPrepLessons,
      });

    let nextUnitStates: Record<string, UnitStatus> = { ...prev.unitStates, [unitId]: nextStatus };
    let finalSprintLessons: Record<string, number[]> | undefined =
      Object.keys(nextDefiSprintLessons).length > 0 ? nextDefiSprintLessons : undefined;
    let finalVocabPrepLessons: Record<string, number[]> | undefined =
      Object.keys(nextDefiVocabPrepLessons).length > 0 ? nextDefiVocabPrepLessons : undefined;
    let retiredUnitIds: string[] = [];

    if (mode === "sprint" || mode === "vocab_prep") {
      const retired = retireCompetingActiveUnits({
        units,
        unitStates: nextUnitStates,
        targetUnitId: unitId,
        targetMode: mode,
        targetDefiLessonIndex: lessonIndex,
        defiSprintLessons: finalSprintLessons,
        defiVocabPrepLessons: finalVocabPrepLessons,
      });
      nextUnitStates = retired.nextUnitStates;
      finalSprintLessons = retired.nextDefiSprintLessons;
      finalVocabPrepLessons = retired.nextDefiVocabPrepLessons;
      retiredUnitIds = retired.retiredUnitIds;
    }

    const nextSettings = {
      ...prev.settings,
      defiSprintLessons: finalSprintLessons,
      defiVocabPrepLessons: finalVocabPrepLessons,
    };
    const seeded = seedInactiveWeakSpotsForMaintenance(
      prev.reviewStates,
      allItems,
      prev.unitStates,
      nextUnitStates,
      prev.settings,
      nextSettings
    );
    const nextState: NookStoreState = {
      ...prev,
      reviewStates: seeded.reviewStates,
      unitStates: nextUnitStates,
      settings: nextSettings,
    };
    stateRef.current = nextState;
    setState(nextState);

    // Persist defi_unlocked_lessons BEFORE user_unit_states so a partial write
    // never leaves unitStatus="sprint" without the exact sub-lesson sprint indices.
    const defiCols = ["defi_unlocked_lessons", "defi_vocab_prep_lessons"];
    const mutations: OfflineMutation[] = [
      ...(seeded.updated.length > 0
        ? [{ id: createUuid(), createdAt: nowIso, kind: "upsert_reviews" as const, reviews: seeded.updated }]
        : []),
      {
        id: createUuid(),
        createdAt: nowIso,
        kind: "upsert_settings",
        settings: nextSettings,
        columns: defiCols,
      },
    ];
    for (const retiredId of retiredUnitIds) {
      mutations.push({
        id: createUuid(),
        createdAt: nowIso,
        kind: "upsert_unit",
        unitId: retiredId,
        status: nextUnitStates[retiredId] ?? "maintenance",
      });
    }
    if (nextStatus !== currentStatus) {
      mutations.push({
        id: createUuid(),
        createdAt: nowIso,
        kind: "upsert_unit",
        unitId,
        status: nextStatus,
      });
    }
    persistCloudMutations(mutations);
  };

  const saveEssayDraft = useCallback(
    (
      language: Language,
      text: string,
      updatedAt?: string,
      expectedUserId?: string | null
    ): boolean => {
      if (
        (expectedUserId !== undefined && (cloudUserRef.current?.id ?? null) !== expectedUserId) ||
        isExternalAccountMismatch(cloudUserRef.current?.id ?? null)
      ) {
        return false;
      }
      const prev = stateRef.current;
      const nowIso = updatedAt ?? new Date().toISOString();
      const prevEntry = prev.settings.deskDrafts?.essays?.[language];
      if (prevEntry && prevEntry.text === text) return true;

      const nextDrafts: DeskDraftsState = {
        ...prev.settings.deskDrafts,
        essays: {
          ...prev.settings.deskDrafts?.essays,
          [language]: { text, updatedAt: nowIso },
        },
      };
      const cleanDrafts = sanitizeDeskDrafts(nextDrafts);
      const nextSettings: UserSettings = {
        ...prev.settings,
        ...(cleanDrafts ? { deskDrafts: cleanDrafts } : {}),
      };
      const nextState: NookStoreState = { ...prev, settings: nextSettings };
      stateRef.current = nextState;
      setState(nextState);

      persistCloudMutations([
        {
          id: createUuid(),
          createdAt: nowIso,
          kind: "upsert_settings",
          settings: nextSettings,
          columns: ["saved_for_later"],
          savedForLaterField: "deskDrafts",
        },
      ]);
      return true;
    },
    [isExternalAccountMismatch, persistCloudMutations]
  );

  const saveChatDraft = useCallback(
    (
      language: Language,
      draft: ChatDraftEntry | null,
      timestamp?: string,
      expectedUserId?: string | null
    ) => {
      if (
        (expectedUserId !== undefined && (cloudUserRef.current?.id ?? null) !== expectedUserId) ||
        isExternalAccountMismatch(cloudUserRef.current?.id ?? null)
      ) {
        return;
      }
      const prev = stateRef.current;
      const nowIso = timestamp ?? new Date().toISOString();
      const nextSlot = draft
        ? sanitizeChatDraftSlot({ ...draft, savedAt: draft.savedAt || nowIso })
        : { clearedAt: nowIso };
      if (!nextSlot) return;

      const prevSlot = prev.settings.deskDrafts?.chats?.[language];
      if (prevSlot && JSON.stringify(prevSlot) === JSON.stringify(nextSlot)) return;

      const nextDrafts: DeskDraftsState = {
        ...prev.settings.deskDrafts,
        chats: {
          ...prev.settings.deskDrafts?.chats,
          [language]: nextSlot,
        },
      };
      const cleanDrafts = sanitizeDeskDrafts(nextDrafts);
      const nextSettings: UserSettings = {
        ...prev.settings,
        ...(cleanDrafts ? { deskDrafts: cleanDrafts } : {}),
      };
      const nextState: NookStoreState = { ...prev, settings: nextSettings };
      stateRef.current = nextState;
      setState(nextState);

      persistCloudMutations([
        {
          id: createUuid(),
          createdAt: nowIso,
          kind: "upsert_settings",
          settings: nextSettings,
          columns: ["saved_for_later"],
          savedForLaterField: "deskDrafts",
        },
      ]);
    },
    [isExternalAccountMismatch, persistCloudMutations]
  );

  const toggleTheme = () => {
    const prev = stateRef.current;
    const nextSettings = {
      ...prev.settings,
      theme: (prev.settings.theme === "dark" ? "light" : "dark") as "dark" | "light",
    };
    const nextState: NookStoreState = { ...prev, settings: nextSettings };
    stateRef.current = nextState;
    setState(nextState);

    persistCloudMutations([
      {
        id: createUuid(),
        createdAt: new Date().toISOString(),
        kind: "upsert_settings",
        settings: nextSettings,
        columns: ["theme"],
      },
    ]);
  };

  const setUiLocale = (locale: UiLocale) => {
    const prev = stateRef.current;
    if ((prev.settings.uiLocale ?? "en") === locale) return;
    const nextSettings = {
      ...prev.settings,
      uiLocale: locale,
    };
    const nextState: NookStoreState = { ...prev, settings: nextSettings };
    stateRef.current = nextState;
    setState(nextState);

    persistCloudMutations([
      {
        id: createUuid(),
        createdAt: new Date().toISOString(),
        kind: "upsert_settings",
        settings: nextSettings,
        columns: ["ui_locale"],
      },
    ]);
  };

  const setStudyLanguages = (mode: StudyLanguageMode) => {
    const cleanMode = sanitizeStudyLanguages(mode);
    const prev = stateRef.current;
    const nextSettings = { ...prev.settings, studyLanguages: cleanMode };
    const nextState: NookStoreState = { ...prev, settings: nextSettings };
    stateRef.current = nextState;
    setState(nextState);

    persistCloudMutations([
      {
        id: createUuid(),
        createdAt: new Date().toISOString(),
        kind: "upsert_settings",
        settings: nextSettings,
        columns: ["study_languages"],
      },
    ]);
  };

  const setShowAllLang = (v: boolean) => {
    const prev = stateRef.current;
    const nextSettings = { ...prev.settings, showAllLang: v };
    const nextState: NookStoreState = { ...prev, settings: nextSettings };
    stateRef.current = nextState;
    setState(nextState);

    persistCloudMutations([
      {
        id: createUuid(),
        createdAt: new Date().toISOString(),
        kind: "upsert_settings",
        settings: nextSettings,
        columns: ["show_all_lang"],
      },
    ]);
  };

  const setKoreaderSync = (next: KoreaderSyncSettings) => {
    const clean = sanitizeKoreaderSyncSettings(next);
    const prev = stateRef.current;
    const wasEnabled = prev.settings.koreaderSync?.enabled ?? true;
    if (!wasEnabled && clean.enabled) {
      koreaderCardsLoadedForUserRef.current = null;
      koreaderCardsEverLoadedForUserRef.current = null;
      setKoreaderCardsLoaded(false);
    }
    const nextSettings = { ...prev.settings, koreaderSync: clean };
    const nextState: NookStoreState = { ...prev, settings: nextSettings };
    stateRef.current = nextState;
    setState(nextState);

    persistCloudMutations([
      {
        id: createUuid(),
        createdAt: new Date().toISOString(),
        kind: "upsert_settings",
        settings: nextSettings,
        columns: ["koreader_sync_settings"],
        koreaderSettingsField: "koreaderSync",
      },
    ]);
  };

  const harvestOrchardFruit = (
    language: OrchardLanguage,
    nextSpeciesId: OrchardSpeciesId
  ) => {
    const prev = stateRef.current;
    if (getOrchardPlant(prev.settings.orchard, language).stage < MAX_ORCHARD_STAGE) return;
    clearRepUndo();
    const now = new Date();
    const { orchard: nextOrchard } = harvestAndPlantOrchardFruit(
      prev.settings.orchard,
      language,
      nextSpeciesId,
      now
    );
    const nextSettings: UserSettings = {
      ...prev.settings,
      orchard: nextOrchard,
    };
    const nextState: NookStoreState = { ...prev, settings: nextSettings };
    stateRef.current = nextState;
    setState(nextState);

    persistCloudMutations([
      {
        id: createUuid(),
        createdAt: now.toISOString(),
        kind: "upsert_settings",
        settings: nextSettings,
        columns: ["koreader_sync_settings"],
        koreaderSettingsField: "orchard",
      },
    ]);
  };

  const setAutoGuidedKanji = (v: boolean) => {
    const prev = stateRef.current;
    const nextSettings = { ...prev.settings, autoGuidedKanji: v };
    const nextState: NookStoreState = { ...prev, settings: nextSettings };
    stateRef.current = nextState;
    setState(nextState);

    persistCloudMutations([
      {
        id: createUuid(),
        createdAt: new Date().toISOString(),
        kind: "upsert_settings",
        settings: nextSettings,
        columns: ["auto_guided_kanji"],
      },
    ]);
  };

  const setAutoPlayAudio = (v: boolean) => {
    const prev = stateRef.current;
    const nextSettings = { ...prev.settings, autoPlayAudio: v };
    const nextState: NookStoreState = { ...prev, settings: nextSettings };
    stateRef.current = nextState;
    setState(nextState);

    persistCloudMutations([
      {
        id: createUuid(),
        createdAt: new Date().toISOString(),
        kind: "upsert_settings",
        settings: nextSettings,
        columns: ["auto_play_audio"],
      },
    ]);
  };

  const saveAskLogs = useCallback(
    (
      logs: AskLogEntry[],
      options?: {
        deletedIds?: string[];
        updatedEntries?: AskLogEntry[];
        authoritativeComplete?: boolean;
        authoritativeHasMoreOlder?: boolean;
      }
    ) => {
      if (
        (options?.authoritativeComplete || options?.authoritativeHasMoreOlder) &&
        (restoringBackupRef.current || restoreFailedRef.current)
      ) {
        return;
      }
      const prev = stateRef.current;
      const nextSettings = { ...prev.settings, askLogs: logs };
      const nextState: NookStoreState = { ...prev, settings: nextSettings };
      stateRef.current = nextState;
      setState(nextState);

      const deletedSet =
        options?.deletedIds && options.deletedIds.length > 0
          ? new Set(options.deletedIds)
          : null;
      if (deletedSet) {
        for (const id of deletedSet) {
          deletedAskLogIdsRef.current.add(id);
          localAskLogMutationsRef.current.delete(id);
        }
      }
      const updatesById = new Map<string, AskLogEntry>();
      for (const entry of logs) {
        updatesById.set(entry.id, entry);
      }
      for (const entry of options?.updatedEntries ?? []) {
        updatesById.set(entry.id, entry);
      }
      for (const id of updatesById.keys()) {
        if (!deletedSet?.has(id)) {
          deletedAskLogIdsRef.current.delete(id);
        }
      }

      const activeUserId = cloudUserRef.current?.id ?? null;
      if (
        !options?.authoritativeComplete &&
        !options?.authoritativeHasMoreOlder &&
        (activeUserId === null || askLogsBackupCompleteForUserRef.current !== activeUserId)
      ) {
        const prevById = new Map((prev.settings.askLogs ?? []).map((entry) => [entry.id, entry]));
        for (const entry of options?.updatedEntries ?? []) {
          if (!deletedSet?.has(entry.id)) {
            localAskLogMutationsRef.current.set(entry.id, entry);
          }
        }
        for (const entry of logs) {
          if (deletedSet?.has(entry.id)) continue;
          const prevEntry = prevById.get(entry.id);
          if (
            !prevEntry ||
            prevEntry.updatedAt !== entry.updatedAt ||
            prevEntry.starred !== entry.starred ||
            prevEntry.title !== entry.title ||
            prevEntry.messages.length !== entry.messages.length
          ) {
            localAskLogMutationsRef.current.set(entry.id, entry);
          }
        }
      }

      if (options?.authoritativeComplete) {
        askLogsAuthoritativeEpochRef.current += 1;
        cloudAllAskLogsRef.current = logs;
        deletedAskLogIdsRef.current.clear();
        localAskLogMutationsRef.current.clear();
        if (
          activeUserId !== null &&
          !restoringBackupRef.current &&
          !restoreFailedRef.current
        ) {
          askLogsBackupCompleteForUserRef.current = activeUserId;
        }
        return;
      }
      if (options?.authoritativeHasMoreOlder) {
        askLogsWindowEpochRef.current += 1;
        localAskLogMutationsRef.current.clear();
      }
      const isCompleteTracked =
        activeUserId !== null && askLogsBackupCompleteForUserRef.current === activeUserId;
      if (cloudAllAskLogsRef.current.length === 0 && !isCompleteTracked) return;

      const seenIds = new Set<string>();
      let nextCloudLogs = cloudAllAskLogsRef.current
        .filter((entry) => !deletedSet?.has(entry.id))
        .map((entry) => {
          seenIds.add(entry.id);
          const updated = updatesById.get(entry.id);
          if (!updated) return entry;
          return updated.updatedAt >= entry.updatedAt ? updated : entry;
        });

      for (const [id, entry] of updatesById.entries()) {
        if (seenIds.has(id) || deletedSet?.has(id)) continue;
        nextCloudLogs.push(entry);
        seenIds.add(id);
      }

      if (options?.authoritativeHasMoreOlder) {
        let oldestWindowUnstarred: string | null = null;
        for (const entry of logs) {
          if (entry.starred) continue;
          if (oldestWindowUnstarred === null || entry.updatedAt < oldestWindowUnstarred) {
            oldestWindowUnstarred = entry.updatedAt;
          }
        }
        nextCloudLogs = nextCloudLogs.filter((entry) => {
          if (updatesById.has(entry.id)) return true;
          if (entry.starred) return false;
          if (oldestWindowUnstarred !== null && entry.updatedAt > oldestWindowUnstarred) {
            return false;
          }
          return true;
        });
      }
      nextCloudLogs.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
      cloudAllAskLogsRef.current = nextCloudLogs;
    },
    []
  );

  const setTripMode = (enabled: boolean) => {
    const prev = stateRef.current;
    const now = new Date();
    const nowIso = now.toISOString();
    autoPauseUndoRef.current = null;
    setCommittedAutoPause(null);
    if (enabled) {
      const nextSettings = { ...prev.settings, tripModeStartedAt: nowIso };
      const nextState: NookStoreState = { ...prev, settings: nextSettings };
      stateRef.current = nextState;
      setState(nextState);
      persistCloudMutations([
        {
          id: createUuid(),
          createdAt: nowIso,
          kind: "upsert_settings",
          settings: nextSettings,
          columns: ["trip_mode_started_at"],
        },
      ]);
      return;
    }

    clearRepUndo();
    const shifted = prev.settings.tripModeStartedAt
      ? shiftReviewsForTripResume(prev.reviewStates, prev.settings.tripModeStartedAt, now)
      : prev.reviewStates;
    const nextStudyCalendar = prev.settings.tripModeStartedAt
      ? recordStudyCalendarTripDays(
          prev.settings.studyCalendar,
          prev.settings.tripModeStartedAt,
          now
        )
      : prev.settings.studyCalendar;
    const nextSettings = {
      ...prev.settings,
      tripModeStartedAt: null,
      studyCalendar: nextStudyCalendar,
    };
    const nextState: NookStoreState = {
      ...prev,
      reviewStates: shifted,
      settings: nextSettings,
    };
    stateRef.current = nextState;
    setState(nextState);

    const allShifted = Object.values(shifted);
    const mutations: OfflineMutation[] = [
      {
        id: createUuid(),
        createdAt: nowIso,
        kind: "upsert_settings",
        settings: nextSettings,
        columns: ["trip_mode_started_at", "study_calendar"],
      },
    ];
    if (allShifted.length > 0) {
      mutations.push({
        id: createUuid(),
        createdAt: nowIso,
        kind: "upsert_reviews",
        reviews: allShifted,
      });
    }
    persistCloudMutations(mutations);
  };

  const setTripModeStartDate = (dateIso: string) => {
    const prev = stateRef.current;
    if (!prev.settings.tripModeStartedAt) return;
    const now = new Date();
    const nextStartedAt = resolveTripModeStartTimestamp(
      dateIso,
      now,
      undefined,
      prev.settings.tripModeStartedAt
    );
    if (!nextStartedAt || nextStartedAt === prev.settings.tripModeStartedAt) return;
    const nowIso = now.toISOString();
    const nextSettings = { ...prev.settings, tripModeStartedAt: nextStartedAt };
    const nextState: NookStoreState = { ...prev, settings: nextSettings };
    stateRef.current = nextState;
    setState(nextState);
    persistCloudMutations([
      {
        id: createUuid(),
        createdAt: nowIso,
        kind: "upsert_settings",
        settings: nextSettings,
        columns: ["trip_mode_started_at"],
      },
    ]);
  };

  const markAutoPauseDismissedToday = (dateIso: string) => {
    autoPauseDismissedDateRef.current = dateIso;
    setAutoPauseDismissedDate(dateIso);
    try {
      window.localStorage.setItem(AUTO_PAUSE_DISMISSED_KEY, dateIso);
    } catch {
      // Ignore storage write errors
    }
  };

  const skipPendingAutoPause = () => {
    markAutoPauseDismissedToday(todayKey);
  };

  const dismissCommittedAutoPause = () => {
    autoPauseUndoRef.current = null;
    setCommittedAutoPause(null);
  };

  const undoCommittedAutoPause = () => {
    const snap = autoPauseUndoRef.current;
    if (!snap) return;
    const prev = stateRef.current;
    const now = new Date();
    const nowIso = now.toISOString();
    const restoredReviews: Record<string, ReviewState> = { ...prev.reviewStates };
    const changedReviews: ReviewState[] = [];

    for (const [id, origRev] of Object.entries(snap.preShiftReviewStates)) {
      if (snap.reviewedItemIds.has(id)) continue;
      if (!Object.hasOwn(prev.reviewStates, id)) continue;
      const currentRev = prev.reviewStates[id];
      const origDueMs = new Date(origRev.fsrsCard.due).getTime();
      const curDueMs = new Date(currentRev.fsrsCard.due).getTime();
      if (!Number.isFinite(origDueMs) || origDueMs === curDueMs) continue;
      const reverted: ReviewState = {
        ...currentRev,
        fsrsCard: {
          ...hydrateCard(currentRev.fsrsCard),
          due: new Date(origDueMs),
        },
      };
      restoredReviews[id] = reverted;
      changedReviews.push(reverted);
    }

    const nextStudyCalendar = clearStudyCalendarAutoPausedDays(
      prev.settings.studyCalendar,
      snap.missedDateKeys
    );
    const nextSettings: UserSettings = {
      ...prev.settings,
      studyCalendar: nextStudyCalendar,
    };
    const nextState: NookStoreState = {
      ...prev,
      reviewStates: restoredReviews,
      settings: nextSettings,
    };
    stateRef.current = nextState;
    setState(nextState);
    autoPauseUndoRef.current = null;
    setCommittedAutoPause(null);
    markAutoPauseDismissedToday(resolveEffectiveStudyDate(prev.dailyEffort, now));

    const mutations: OfflineMutation[] = [
      {
        id: createUuid(),
        createdAt: nowIso,
        kind: "upsert_settings",
        settings: nextSettings,
        columns: ["study_calendar"],
        clearAutoPausedDates: snap.missedDateKeys,
      },
    ];
    if (changedReviews.length > 0) {
      mutations.push({
        id: createUuid(),
        createdAt: nowIso,
        kind: "upsert_reviews",
        reviews: changedReviews,
      });
    }
    persistCloudMutations(mutations);
  };

  const toggleDevTimer = useCallback(() => {
    if (isExternalAccountMismatch(cloudUserRef.current?.id ?? null)) return;
    const prev = stateRef.current;
    const now = new Date();
    const nowIso = now.toISOString();
    const runningSince = prev.settings.devTimerStartedAt;

    if (!runningSince) {
      devAutoPausedRef.current = false;
      devPendingSecRef.current = 0;
      setDevAutoPausedRaw(false);
      const nextSettings = { ...prev.settings, devTimerStartedAt: nowIso };
      const nextState: NookStoreState = { ...prev, settings: nextSettings };
      stateRef.current = nextState;
      persistDevTimerPatchToLocalStorage(nextState, false, true, prev);
      setState(nextState);
      persistCloudMutations([
        {
          id: createUuid(),
          createdAt: nowIso,
          kind: "upsert_settings",
          settings: nextSettings,
          columns: ["koreader_sync_settings"],
          koreaderSettingsField: "devTimerStartedAt",
        },
      ]);
      return;
    }

    const reconciled = reconcileDevTimerFromLocalStorage(
      prev,
      runningSince,
      Date.parse(runningSince)
    );
    if (reconciled.stopped) return;
    const latestPrev = stateRef.current;
    const startMs = reconciled.startMs;
    const rawElapsedSec = Number.isFinite(startMs)
      ? Math.max(0, Math.round((now.getTime() - startMs) / 1000))
      : 0;
    let totalSec = 0;
    if (devAutoPausedRef.current) {
      // Currently auto-paused for study: never log study time, only any buffered short dev gap.
      totalSec = devPendingSecRef.current;
    } else if (rawElapsedSec <= DEV_AWAY_TIMEOUT_SECONDS) {
      totalSec = rawElapsedSec + devPendingSecRef.current;
    }
    devAutoPausedRef.current = false;
    devPendingSecRef.current = 0;
    setDevAutoPausedRaw(false);

    const loggedSec = Math.min(MAX_DEV_SESSION_SECONDS, totalSec);
    const effectiveDate = resolveEffectiveStudyDate(latestPrev.dailyEffort, now);
    const shouldLogDev = loggedSec >= MIN_DEV_SESSION_SECONDS;
    const nextStudyCalendar = shouldLogDev
      ? recordStudyCalendarDevDuration(
          latestPrev.settings.studyCalendar,
          effectiveDate,
          loggedSec
        )
      : latestPrev.settings.studyCalendar;
    const nextSettings = {
      ...latestPrev.settings,
      devTimerStartedAt: null,
      studyCalendar: nextStudyCalendar,
    };
    const nextState: NookStoreState = { ...latestPrev, settings: nextSettings };
    stateRef.current = nextState;
    persistDevTimerPatchToLocalStorage(nextState, shouldLogDev, true, latestPrev);
    setState(nextState);
    persistCloudMutations([
      {
        id: createUuid(),
        createdAt: nowIso,
        kind: "upsert_settings",
        settings: nextSettings,
        columns: shouldLogDev
          ? ["koreader_sync_settings", "study_calendar"]
          : ["koreader_sync_settings"],
        koreaderSettingsField: "devTimerStartedAt",
      },
    ]);
  }, [
    isExternalAccountMismatch,
    persistCloudMutations,
    persistDevTimerPatchToLocalStorage,
    reconcileDevTimerFromLocalStorage,
  ]);

  const pauseDevTimerForStudy = useCallback(
    (expectedUserId?: string | null) => {
      if (expectedUserId !== undefined && (cloudUserRef.current?.id ?? null) !== expectedUserId) {
        return;
      }
      if (
        storageClearedExternallyRef.current &&
        (readCachedCloudUser()?.id ?? null) !== (cloudUserRef.current?.id ?? null)
      ) {
        return;
      }
      const prev = stateRef.current;
      const runningSince = prev.settings.devTimerStartedAt;
      if (!runningSince || devAutoPausedRef.current) return;

      const now = new Date();
      const nowMs = now.getTime();
      const nowIso = now.toISOString();
      const reconciled = reconcileDevTimerFromLocalStorage(
        prev,
        runningSince,
        Date.parse(runningSince)
      );
      if (reconciled.stopped) return;
      if (shouldDeferDevToCloudSync(nowMs)) return;

      const latestPrev = stateRef.current;
      const startMs = reconciled.startMs;
      const rawElapsedSec = Number.isFinite(startMs)
        ? Math.max(0, Math.round((nowMs - startMs) / 1000))
        : 0;

      // Away > 60 min without confirmation: discard unconfirmed stretch and auto-turn dev off.
      if (rawElapsedSec > DEV_AWAY_TIMEOUT_SECONDS) {
        if (shouldDeferDevToCloudSync(nowMs, { pullIfStale: true })) return;
        devAutoPausedRef.current = false;
        devPendingSecRef.current = 0;
        setDevAutoPausedRaw(false);
        const nextSettings = { ...latestPrev.settings, devTimerStartedAt: null };
        const nextState: NookStoreState = { ...latestPrev, settings: nextSettings };
        stateRef.current = nextState;
        persistDevTimerPatchToLocalStorage(nextState, false, true, latestPrev);
        setState(nextState);
        persistCloudMutations([
          {
            id: createUuid(),
            createdAt: nowIso,
            kind: "upsert_settings",
            settings: nextSettings,
            columns: ["koreader_sync_settings"],
            koreaderSettingsField: "devTimerStartedAt",
          },
        ]);
        return;
      }

      const totalSec = devPendingSecRef.current + rawElapsedSec;
      const shouldLogDev = totalSec >= MIN_DEV_SESSION_SECONDS;
      devAutoPausedRef.current = true;
      setDevAutoPausedRaw(true);

      if (shouldLogDev) {
        devPendingSecRef.current = 0;
        const loggedSec = Math.min(MAX_DEV_SESSION_SECONDS, totalSec);
        const effectiveDate = resolveEffectiveStudyDate(latestPrev.dailyEffort, now);
        const nextStudyCalendar = recordStudyCalendarDevDuration(
          latestPrev.settings.studyCalendar,
          effectiveDate,
          loggedSec
        );
        const nextSettings = {
          ...latestPrev.settings,
          devTimerStartedAt: nowIso,
          studyCalendar: nextStudyCalendar,
        };
        const nextState: NookStoreState = { ...latestPrev, settings: nextSettings };
        stateRef.current = nextState;
        persistDevTimerPatchToLocalStorage(nextState, true, true, latestPrev);
        setState(nextState);
        persistCloudMutations([
          {
            id: createUuid(),
            createdAt: nowIso,
            kind: "upsert_settings",
            settings: nextSettings,
            columns: ["koreader_sync_settings", "study_calendar"],
            koreaderSettingsField: "devTimerStartedAt",
          },
        ]);
      } else {
        devPendingSecRef.current = totalSec;
        const nextSettings = { ...latestPrev.settings, devTimerStartedAt: nowIso };
        const nextState: NookStoreState = { ...latestPrev, settings: nextSettings };
        stateRef.current = nextState;
        persistDevTimerPatchToLocalStorage(nextState, false, true, latestPrev);
        setState(nextState);
      }
    },
    [
      persistCloudMutations,
      persistDevTimerPatchToLocalStorage,
      reconcileDevTimerFromLocalStorage,
      shouldDeferDevToCloudSync,
    ]
  );

  const resumeDevTimerFromStudy = useCallback(
    (expectedUserId?: string | null) => {
      if (expectedUserId !== undefined && (cloudUserRef.current?.id ?? null) !== expectedUserId) {
        return;
      }
      if (
        storageClearedExternallyRef.current &&
        (readCachedCloudUser()?.id ?? null) !== (cloudUserRef.current?.id ?? null)
      ) {
        return;
      }
      const prev = stateRef.current;
      const runningSince = prev.settings.devTimerStartedAt;
      if (!runningSince || !devAutoPausedRef.current) return;

      const reconciled = reconcileDevTimerFromLocalStorage(
        prev,
        runningSince,
        Date.parse(runningSince)
      );
      if (reconciled.stopped) return;
      const now = new Date();
      const nowMs = now.getTime();
      const nowIso = now.toISOString();
      const startMs = reconciled.startMs;
      const rawElapsedSec = Number.isFinite(startMs)
        ? Math.max(0, Math.round((nowMs - startMs) / 1000))
        : 0;
      if (rawElapsedSec > DEV_AWAY_TIMEOUT_SECONDS) {
        if (shouldDeferDevToCloudSync(nowMs, { pullIfStale: true })) {
          devAutoPausedRef.current = false;
          setDevAutoPausedRaw(false);
          return;
        }
        const latestPrev = stateRef.current;
        devAutoPausedRef.current = false;
        devPendingSecRef.current = 0;
        setDevAutoPausedRaw(false);
        const nextSettings = { ...latestPrev.settings, devTimerStartedAt: null };
        const nextState: NookStoreState = { ...latestPrev, settings: nextSettings };
        stateRef.current = nextState;
        persistDevTimerPatchToLocalStorage(nextState, false, true, latestPrev);
        setState(nextState);
        persistCloudMutations([
          {
            id: createUuid(),
            createdAt: nowIso,
            kind: "upsert_settings",
            settings: nextSettings,
            columns: ["koreader_sync_settings"],
            koreaderSettingsField: "devTimerStartedAt",
          },
        ]);
        return;
      }
      if (shouldDeferDevToCloudSync(nowMs)) return;

      const latestPrev = stateRef.current;
      devAutoPausedRef.current = false;
      setDevAutoPausedRaw(false);
      const nextSettings = { ...latestPrev.settings, devTimerStartedAt: nowIso };
      const nextState: NookStoreState = { ...latestPrev, settings: nextSettings };
      stateRef.current = nextState;
      persistDevTimerPatchToLocalStorage(nextState, false, true, latestPrev);
      setState(nextState);
      persistCloudMutations([
        {
          id: createUuid(),
          createdAt: nowIso,
          kind: "upsert_settings",
          settings: nextSettings,
          columns: ["koreader_sync_settings"],
          koreaderSettingsField: "devTimerStartedAt",
        },
      ]);
    },
    [
      persistCloudMutations,
      persistDevTimerPatchToLocalStorage,
      reconcileDevTimerFromLocalStorage,
      shouldDeferDevToCloudSync,
    ]
  );

  const heartbeatDevTimer = useCallback(
    (expectedUserId?: string | null) => {
      if (expectedUserId !== undefined && (cloudUserRef.current?.id ?? null) !== expectedUserId) {
        return;
      }
      if (
        storageClearedExternallyRef.current &&
        (readCachedCloudUser()?.id ?? null) !== (cloudUserRef.current?.id ?? null)
      ) {
        return;
      }
      const prev = stateRef.current;
      const runningSince = prev.settings.devTimerStartedAt;
      if (!runningSince || devAutoPausedRef.current) return;

      const now = new Date();
      const nowMs = now.getTime();
      const nowIso = now.toISOString();
      const reconciled = reconcileDevTimerFromLocalStorage(
        prev,
        runningSince,
        Date.parse(runningSince)
      );
      if (reconciled.stopped) return;
      if (shouldDeferDevToCloudSync(nowMs)) return;

      const latestPrev = stateRef.current;
      const startMs = reconciled.startMs;
      const rawElapsedSec = Number.isFinite(startMs)
        ? Math.max(0, Math.round((nowMs - startMs) / 1000))
        : 0;

      if (rawElapsedSec > DEV_AWAY_TIMEOUT_SECONDS) {
        if (shouldDeferDevToCloudSync(nowMs, { pullIfStale: true })) return;
        devAutoPausedRef.current = false;
        devPendingSecRef.current = 0;
        setDevAutoPausedRaw(false);
        const nextSettings = { ...latestPrev.settings, devTimerStartedAt: null };
        const nextState: NookStoreState = { ...latestPrev, settings: nextSettings };
        stateRef.current = nextState;
        persistDevTimerPatchToLocalStorage(nextState, false, true, latestPrev);
        setState(nextState);
        persistCloudMutations([
          {
            id: createUuid(),
            createdAt: nowIso,
            kind: "upsert_settings",
            settings: nextSettings,
            columns: ["koreader_sync_settings"],
            koreaderSettingsField: "devTimerStartedAt",
          },
        ]);
        return;
      }

      if (rawElapsedSec < 60) return;

      const loggedSec = Math.min(
        MAX_DEV_SESSION_SECONDS,
        rawElapsedSec + devPendingSecRef.current
      );
      devPendingSecRef.current = 0;
      const effectiveDate = resolveEffectiveStudyDate(latestPrev.dailyEffort, now);
      const nextStudyCalendar = recordStudyCalendarDevDuration(
        latestPrev.settings.studyCalendar,
        effectiveDate,
        loggedSec
      );
      const nextSettings = {
        ...latestPrev.settings,
        devTimerStartedAt: nowIso,
        studyCalendar: nextStudyCalendar,
      };
      const nextState: NookStoreState = { ...latestPrev, settings: nextSettings };
      stateRef.current = nextState;
      persistDevTimerPatchToLocalStorage(nextState, true, true, latestPrev);
      setState(nextState);
      persistCloudMutations([
        {
          id: createUuid(),
          createdAt: nowIso,
          kind: "upsert_settings",
          settings: nextSettings,
          columns: ["koreader_sync_settings", "study_calendar"],
          koreaderSettingsField: "devTimerStartedAt",
        },
      ]);
    },
    [
      persistCloudMutations,
      persistDevTimerPatchToLocalStorage,
      reconcileDevTimerFromLocalStorage,
      shouldDeferDevToCloudSync,
    ]
  );

  const expireDevTimerIfStale = useCallback(
    (expectedUserId?: string | null, options?: { force?: boolean; awayStartedAtMs?: number }) => {
      if (expectedUserId !== undefined && (cloudUserRef.current?.id ?? null) !== expectedUserId) {
        return;
      }
      if (
        storageClearedExternallyRef.current &&
        (readCachedCloudUser()?.id ?? null) !== (cloudUserRef.current?.id ?? null)
      ) {
        return;
      }
      const prev = stateRef.current;
      const runningSince = prev.settings.devTimerStartedAt;
      if (!runningSince || (devAutoPausedRef.current && !options?.force)) return;

      const now = new Date();
      const nowMs = now.getTime();
      const nowIso = now.toISOString();

      // Re-read localStorage before expiring so a stale tab never clobbers another tab's
      // fresh localStorage state or kills a Dev timer refreshed in another tab.
      const reconciled = reconcileDevTimerFromLocalStorage(
        prev,
        runningSince,
        Date.parse(runningSince)
      );
      if (reconciled.stopped) return;

      const startMs = reconciled.startMs;
      const rawElapsedSec = Number.isFinite(startMs)
        ? Math.max(0, Math.round((nowMs - startMs) / 1000))
        : 0;
      // Unconditional 60m elapsed check: options.force bypasses devAutoPaused (e.g. OS sleep
      // during Study/Watch) without ever killing a Dev timer started or refreshed <= 60m ago,
      // and without skipping expiry for a pre-sleep timer started seconds after prevTick.
      if (rawElapsedSec <= DEV_AWAY_TIMEOUT_SECONDS && options?.force && devAutoPausedRef.current) {
        devAutoPausedRef.current = false;
        setDevAutoPausedRaw(false);
      }
      if (rawElapsedSec <= DEV_AWAY_TIMEOUT_SECONDS) return;

      // Signed-in multi-device protection (including forced sleep expiry): wait for initial or
      // in-flight sync, or pull fresh server state first so a waking second device never kills
      // an actively refreshed Dev timer on another device.
      if (shouldDeferDevToCloudSync(nowMs, { pullIfStale: true })) {
        if (devAutoPausedRef.current) {
          devAutoPausedRef.current = false;
          setDevAutoPausedRaw(false);
        }
        return;
      }

      const latestPrev = stateRef.current;
      devAutoPausedRef.current = false;
      devPendingSecRef.current = 0;
      setDevAutoPausedRaw(false);
      const nextSettings = { ...latestPrev.settings, devTimerStartedAt: null };
      const nextState: NookStoreState = { ...latestPrev, settings: nextSettings };
      stateRef.current = nextState;
      persistDevTimerPatchToLocalStorage(nextState, false, true, latestPrev);
      setState(nextState);
      persistCloudMutations([
        {
          id: createUuid(),
          createdAt: nowIso,
          kind: "upsert_settings",
          settings: nextSettings,
          columns: ["koreader_sync_settings"],
          koreaderSettingsField: "devTimerStartedAt",
        },
      ]);
    },
    [
      persistCloudMutations,
      persistDevTimerPatchToLocalStorage,
      reconcileDevTimerFromLocalStorage,
      shouldDeferDevToCloudSync,
    ]
  );

  const saveComposition = (
    entry: {
      language: Language;
      prompt: string;
      essayText: string;
      grading: EssayGradingResult;
      kind?: "essay" | "chat";
    },
    expectedUserId?: string | null
  ): boolean => {
    if (
      (expectedUserId !== undefined && (cloudUserRef.current?.id ?? null) !== expectedUserId) ||
      isExternalAccountMismatch(cloudUserRef.current?.id ?? null)
    ) {
      return false;
    }
    const now = new Date();
    const nowIso = now.toISOString();
    const isChat = entry.kind === "chat";
    const prev = isChat
      ? stateRef.current
      : applyWeeklyCreditAccrual(stateRef.current, now.getTime());
    const nextWeek = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000).toISOString();
    const comp: CompositionEntry = {
      id: createUuid(),
      language: entry.language,
      prompt: entry.prompt,
      essayText: entry.essayText,
      grading: entry.grading,
      createdAt: nowIso,
    };

    // Only archive and count voice chats that were spoken through to the end (all required turns).
    if (isChat && !isCompletedChatEntry(comp)) {
      return false;
    }
    clearRepUndo();

    // Essays award +40 pts to the active plant plus cumulative per-language milestone blooms (3 essays scoring 80+ -> Moss Bowl / Grapevine).
    // Completed Voice Chats award weekly active-plant growth (+25 pts, up to 2/week), matching Read & Watch.
    const milestone = shouldAwardCompositionMilestoneBloom({
      newComp: comp,
      priorCompositions: prev.compositions,
    });
    const bloom: GardenBloomEvent | null = milestone
      ? {
          id: createUuid(),
          speciesId: milestone.speciesId,
          language: entry.language,
          reason: milestone.reason,
          bloomedAt: nowIso,
        }
      : null;

    const today = resolveEffectiveStudyDate(prev.dailyEffort, now);
    // Chats are bucketed by createdAt, but awards go to the effective study date (Start
    // tomorrow early, grace window), so also count chats already awarded this effective week.
    const chatWeekStart = startOfIsoWeekIsoDate(today);
    const weeklyChatsBefore = isChat
      ? countWeeklyChatAwardSlotsUnion(
          prev.compositions,
          getWeeklyAwardedIds(chatWeekStart),
          chatWeekStart,
          today
        )
      : 0;
    const canAwardChatGrowth = isChat && weeklyChatsBefore < WEEKLY_CHAT_GOAL;

    const compEffortRes = canAwardChatGrowth
      ? applyStudyEffort(prev.dailyEffort, prev.gardenActive, "voice_chat", now, {
          language: entry.language,
          effortMultiplier: getActiveEffortMultiplier(now),
        })
      : !isChat
        ? applyStudyEffort(prev.dailyEffort, prev.gardenActive, "essay", now, {
            language: entry.language,
            effortMultiplier: getActiveEffortMultiplier(now),
          })
        : null;

    const existingNextMs = new Date(prev.settings.essayNextCreditAt).getTime();
    const preservedNextCreditAt =
      !Number.isNaN(existingNextMs) && existingNextMs > now.getTime()
        ? prev.settings.essayNextCreditAt
        : nextWeek;

    const nextCalendar = compEffortRes
      ? recordStudyCalendarEffort(prev.settings.studyCalendar, today, {
          effortPoints: compEffortRes.dailyEffort.effortPoints,
          language: entry.language,
          dailyGoalReached: compEffortRes.dailyEffort.dailyStageAwarded,
        })
      : prev.settings.studyCalendar;

    const nextSettings: UserSettings = isChat
      ? compEffortRes
        ? { ...prev.settings, studyCalendar: nextCalendar }
        : prev.settings
      : {
          ...prev.settings,
          studyCalendar: nextCalendar,
          essayCredits: Math.max(0, prev.settings.essayCredits - 1),
          essayNextCreditAt: preservedNextCreditAt,
        };

    const nextState: NookStoreState = {
      ...prev,
      ...(compEffortRes
        ? {
            dailyEffort: compEffortRes.dailyEffort,
            gardenActive: compEffortRes.gardenActive,
          }
        : {}),
      compositions: [comp, ...prev.compositions],
      gardenBlooms: bloom ? [bloom, ...prev.gardenBlooms] : prev.gardenBlooms,
      settings: nextSettings,
    };
    stateRef.current = nextState;
    setState(nextState);
    if (compEffortRes) {
      recordDailyPlantGrowths(prev.gardenActive, compEffortRes.gardenActive, today);
      setClientNow(now);
      if (isChat) {
        recordWeeklyActivityAwarded(chatWeekStart, `chat:${comp.id}`);
        maybeEnqueueWeeklyBoost("chat", entry.language, prev.gardenActive, compEffortRes.gardenActive);
      } else {
        maybeEnqueueWeeklyBoost("essay", entry.language, prev.gardenActive, compEffortRes.gardenActive);
      }
    }
    if (bloom) {
      setPendingSpecialBlooms((prevQueue) => [...prevQueue, bloom]);
    }

    const mutations: OfflineMutation[] = [
      { id: createUuid(), createdAt: nowIso, kind: "insert_composition", comp },
    ];
    if (bloom) {
      mutations.push({ id: createUuid(), createdAt: nowIso, kind: "insert_bloom", bloom });
    }
    if (compEffortRes) {
      mutations.push(
        {
          id: createUuid(),
          createdAt: nowIso,
          kind: "upsert_effort",
          effort: compEffortRes.dailyEffort,
        },
        {
          id: createUuid(),
          createdAt: nowIso,
          kind: "upsert_garden_active",
          active: compEffortRes.gardenActive,
        },
        {
          id: createUuid(),
          createdAt: nowIso,
          kind: "upsert_settings",
          settings: nextSettings,
          columns: ["study_calendar"],
        }
      );
    }
    if (!isChat) {
      mutations.push({
        id: createUuid(),
        createdAt: nowIso,
        kind: "upsert_settings",
        settings: nextSettings,
        columns: ["essay_credits", "essay_next_credit_at"],
      });
    }
    persistCloudMutations(mutations);
    return true;
  };

  const addCustomReading = useCallback(
    (item: GradedReadingItem, expectedUserId?: string | null): boolean => {
      if (
        (expectedUserId !== undefined && (cloudUserRef.current?.id ?? null) !== expectedUserId) ||
        isExternalAccountMismatch(cloudUserRef.current?.id ?? null)
      ) {
        return false;
      }
      const next = [item, ...customReadingsRef.current.filter((r) => r.id !== item.id)];
      customReadingsRef.current = next;
      writeCustomReadings(next);
      setCustomReadings(next);
      persistCloudMutations([
        {
          id: createUuid(),
          createdAt: new Date().toISOString(),
          kind: "upsert_custom_reading",
          reading: item,
        },
      ]);
      return true;
    },
    [isExternalAccountMismatch, persistCloudMutations]
  );

  const deleteCustomReading = useCallback(
    (readingId: string) => {
      if (isExternalAccountMismatch(cloudUserRef.current?.id ?? null)) return;
      const nowIso = new Date().toISOString();
      const next = customReadingsRef.current.filter((r) => r.id !== readingId);
      customReadingsRef.current = next;
      writeCustomReadings(next);
      setCustomReadings(next);

      const prevState = stateRef.current;
      const pinRes = removePinnedDeskItemState(prevState.settings.pinnedDeskItems, "read", readingId);
      let nextSettings = prevState.settings;
      if (pinRes.changed) {
        nextSettings = { ...prevState.settings };
        if (pinRes.next) nextSettings.pinnedDeskItems = pinRes.next;
        else delete nextSettings.pinnedDeskItems;
        const nextState: NookStoreState = { ...prevState, settings: nextSettings };
        stateRef.current = nextState;
        setState(nextState);
      }

      persistCloudMutations([
        {
          id: createUuid(),
          createdAt: nowIso,
          kind: "delete_custom_reading",
          readingId,
        },
        ...(pinRes.changed
          ? [
              {
                id: createUuid(),
                createdAt: nowIso,
                kind: "upsert_settings" as const,
                settings: nextSettings,
                columns: ["saved_for_later"],
                savedForLaterField: "pinnedDeskItems" as const,
              },
            ]
          : []),
      ]);
    },
    [isExternalAccountMismatch, persistCloudMutations]
  );

  const addCustomVideo = useCallback(
    (video: WatchVideoItem, expectedUserId?: string | null): boolean => {
      if (
        (expectedUserId !== undefined && (cloudUserRef.current?.id ?? null) !== expectedUserId) ||
        isExternalAccountMismatch(cloudUserRef.current?.id ?? null)
      ) {
        return false;
      }
      const next = [video, ...customVideosRef.current.filter((v) => v.id !== video.id)];
      customVideosRef.current = next;
      writeCustomWatchVideos(next);
      setCustomVideos(next);
      persistCloudMutations([
        {
          id: createUuid(),
          createdAt: new Date().toISOString(),
          kind: "upsert_custom_video",
          video,
        },
      ]);
      return true;
    },
    [isExternalAccountMismatch, persistCloudMutations]
  );

  const deleteCustomVideo = useCallback(
    (videoId: string) => {
      if (isExternalAccountMismatch(cloudUserRef.current?.id ?? null)) return;
      const nowIso = new Date().toISOString();
      const next = customVideosRef.current.filter((v) => v.id !== videoId);
      customVideosRef.current = next;
      writeCustomWatchVideos(next);
      setCustomVideos(next);

      const prevState = stateRef.current;
      const pinRes = removePinnedDeskItemState(prevState.settings.pinnedDeskItems, "watch", videoId);
      let nextSettings = prevState.settings;
      if (pinRes.changed) {
        nextSettings = { ...prevState.settings };
        if (pinRes.next) nextSettings.pinnedDeskItems = pinRes.next;
        else delete nextSettings.pinnedDeskItems;
        const nextState: NookStoreState = { ...prevState, settings: nextSettings };
        stateRef.current = nextState;
        setState(nextState);
      }

      persistCloudMutations([
        {
          id: createUuid(),
          createdAt: nowIso,
          kind: "delete_custom_video",
          videoId,
        },
        ...(pinRes.changed
          ? [
              {
                id: createUuid(),
                createdAt: nowIso,
                kind: "upsert_settings" as const,
                settings: nextSettings,
                columns: ["saved_for_later"],
                savedForLaterField: "pinnedDeskItems" as const,
              },
            ]
          : []),
      ]);
    },
    [isExternalAccountMismatch, persistCloudMutations]
  );

  const toggleWatchVideoCompleted = useCallback(
    (
      videoId: string,
      completed: boolean,
      meta?: { title?: string; language?: Language }
    ) => {
      clearRepUndo();
      const now = new Date();
      const nowIso = now.toISOString();
      const prev = readingProgressRef.current;
      const key = toWatchCompletedId(videoId);
      const set = new Set(prev.completedIds);
      if (completed) set.add(key);
      else set.delete(key);
      const nextChapterProgress = { ...prev.chapterProgress };
      if (completed) {
        delete nextChapterProgress[toWatchProgressTimeKey(videoId)];
        delete nextChapterProgress[toWatchProgressDurKey(videoId)];
        delete nextChapterProgress[toWatchProgressAtKey(videoId)];
      }
      const next: ReadingProgressState = {
        ...prev,
        completedIds: Array.from(set),
        chapterProgress: nextChapterProgress,
      };
      readingProgressRef.current = next;
      setReadingProgress(next);

      const prevState = stateRef.current;
      const pinRes = completed
        ? removePinnedDeskItemState(prevState.settings.pinnedDeskItems, "watch", videoId)
        : { next: prevState.settings.pinnedDeskItems, changed: false };
      const today = resolveEffectiveStudyDate(prevState.dailyEffort, now);
      const weekStart = startOfIsoWeekIsoDate(today);
      const language = meta?.language;
      const entryId = `watch:${videoId}`;
      let nextCalendar = completed
        ? recordStudyCalendarActivity(prevState.settings.studyCalendar, today, {
            id: entryId,
            kind: "watch",
            language: language ?? "JP",
            title: meta?.title?.trim() || videoId,
          })
        : removeStudyCalendarActivity(
            prevState.settings.studyCalendar,
            today,
            entryId
          );

      const alreadyInTodayCalendar = Boolean(
        prevState.settings.studyCalendar?.[today]?.activities?.some((a) => a.id === entryId)
      );
      const alreadyInWeekCalendar = hasCalendarActivityInWeek(
        prevState.settings.studyCalendar,
        weekStart,
        today,
        entryId
      );
      const canAwardDailyWatch =
        completed &&
        Boolean(language) &&
        !alreadyInWeekCalendar &&
        !hasWeeklyActivityAwarded(weekStart, entryId) &&
        countWeeklyAwardSlotsUsed(prevState.settings.studyCalendar, weekStart, today, "watch") <
          WEEKLY_WATCH_GOAL;

      if (!canAwardDailyWatch || !language) {
        const calendarChanged = nextCalendar !== prevState.settings.studyCalendar;
        const settingsChanged = calendarChanged || pinRes.changed;
        let nextSettings: UserSettings = prevState.settings;
        if (settingsChanged) {
          nextSettings = {
            ...prevState.settings,
            ...(calendarChanged ? { studyCalendar: nextCalendar } : {}),
          };
          if (pinRes.changed) {
            if (pinRes.next) nextSettings.pinnedDeskItems = pinRes.next;
            else delete nextSettings.pinnedDeskItems;
          }
          const nextState: NookStoreState = {
            ...prevState,
            settings: nextSettings,
          };
          stateRef.current = nextState;
          setState(nextState);
        }

        persistCloudMutations([
          {
            id: createUuid(),
            createdAt: nowIso,
            kind: "upsert_reading_progress",
            progress: next,
          },
          ...(settingsChanged
            ? [
                {
                  id: createUuid(),
                  createdAt: nowIso,
                  kind: "upsert_settings" as const,
                  settings: nextSettings,
                  columns: [
                    ...(calendarChanged ? ["study_calendar"] : []),
                    ...(pinRes.changed ? ["saved_for_later"] : []),
                  ],
                  ...(pinRes.changed ? { savedForLaterField: "pinnedDeskItems" as const } : {}),
                  ...(calendarChanged && !completed && alreadyInTodayCalendar
                    ? { studyCalendarDelta: { date: today, removeActivityId: entryId } }
                    : {}),
                },
              ]
            : []),
        ]);
        return;
      }

      recordWeeklyActivityAwarded(weekStart, entryId);
      const effortRes = applyStudyEffort(
        prevState.dailyEffort,
        prevState.gardenActive,
        "watch_video",
        now,
        {
          language,
          effortMultiplier: getActiveEffortMultiplier(now),
        }
      );
      nextCalendar = recordStudyCalendarEffort(nextCalendar, today, {
        effortPoints: effortRes.dailyEffort.effortPoints,
        language,
        dailyGoalReached: effortRes.dailyEffort.dailyStageAwarded,
      });
      const nextSettings: UserSettings = {
        ...prevState.settings,
        studyCalendar: nextCalendar,
      };
      if (pinRes.changed) {
        if (pinRes.next) nextSettings.pinnedDeskItems = pinRes.next;
        else delete nextSettings.pinnedDeskItems;
      }
      const nextState: NookStoreState = {
        ...prevState,
        dailyEffort: effortRes.dailyEffort,
        gardenActive: effortRes.gardenActive,
        settings: nextSettings,
      };
      stateRef.current = nextState;
      setState(nextState);
      recordDailyPlantGrowths(prevState.gardenActive, effortRes.gardenActive, today);
      setClientNow(now);
      maybeEnqueueWeeklyBoost("watch", language, prevState.gardenActive, effortRes.gardenActive);

      persistCloudMutations([
        {
          id: createUuid(),
          createdAt: nowIso,
          kind: "upsert_reading_progress",
          progress: next,
        },
        { id: createUuid(), createdAt: nowIso, kind: "upsert_effort", effort: effortRes.dailyEffort },
        { id: createUuid(), createdAt: nowIso, kind: "upsert_garden_active", active: effortRes.gardenActive },
        {
          id: createUuid(),
          createdAt: nowIso,
          kind: "upsert_settings",
          settings: nextSettings,
          columns: [
            "study_calendar",
            ...(pinRes.changed ? ["saved_for_later"] : []),
          ],
          ...(pinRes.changed ? { savedForLaterField: "pinnedDeskItems" as const } : {}),
        },
      ]);
    },
    [
      clearRepUndo,
      getActiveEffortMultiplier,
      hasWeeklyActivityAwarded,
      countWeeklyAwardSlotsUsed,
      maybeEnqueueWeeklyBoost,
      persistCloudMutations,
      recordDailyPlantGrowths,
      recordWeeklyActivityAwarded,
    ]
  );

  const saveReadingChapter = useCallback(
    (readingId: string, chapterIndex: number) => {
      const prev = readingProgressRef.current;
      const clamped = Math.max(0, chapterIndex);
      if (Object.hasOwn(prev.chapterProgress, readingId) && prev.chapterProgress[readingId] === clamped) return;
      const next: ReadingProgressState = {
        ...prev,
        chapterProgress: {
          ...prev.chapterProgress,
          [readingId]: clamped,
        },
      };
      readingProgressRef.current = next;
      setReadingProgress(next);
      persistCloudMutations([
        {
          id: createUuid(),
          createdAt: new Date().toISOString(),
          kind: "upsert_reading_progress",
          progress: next,
        },
      ]);
    },
    [persistCloudMutations]
  );

  const saveWatchProgress = useCallback(
    (videoId: string, timeSec: number, durationSec?: number) => {
      if (!videoId || !Number.isFinite(timeSec)) return;
      const prev = readingProgressRef.current;
      const timeKey = toWatchProgressTimeKey(videoId);
      const durKey = toWatchProgressDurKey(videoId);
      const atKey = toWatchProgressAtKey(videoId);
      const resumeStart = computeWatchResumeStartSec(timeSec, durationSec);

      if (resumeStart <= 0) {
        if (
          !Object.hasOwn(prev.chapterProgress, timeKey) &&
          !Object.hasOwn(prev.chapterProgress, durKey) &&
          !Object.hasOwn(prev.chapterProgress, atKey)
        ) {
          return;
        }
        const nextChapterProgress = { ...prev.chapterProgress };
        delete nextChapterProgress[timeKey];
        delete nextChapterProgress[durKey];
        delete nextChapterProgress[atKey];
        const next: ReadingProgressState = {
          ...prev,
          chapterProgress: nextChapterProgress,
        };
        readingProgressRef.current = next;
        setReadingProgress(next);
        persistCloudMutations([
          {
            id: createUuid(),
            createdAt: new Date().toISOString(),
            kind: "upsert_reading_progress",
            progress: next,
          },
        ]);
        return;
      }

      const flooredTime = Math.floor(timeSec);
      const roundedDur =
        typeof durationSec === "number" && Number.isFinite(durationSec) && durationSec > 0
          ? Math.round(durationSec)
          : undefined;
      const prevTime = Object.hasOwn(prev.chapterProgress, timeKey)
        ? prev.chapterProgress[timeKey]
        : -1;
      const prevDur = Object.hasOwn(prev.chapterProgress, durKey)
        ? prev.chapterProgress[durKey]
        : undefined;
      if (Math.abs(prevTime - flooredTime) < 2 && prevDur === roundedDur) return;

      const nextChapterProgress: Record<string, number> = {
        ...prev.chapterProgress,
        [timeKey]: flooredTime,
        [atKey]: Math.floor(Date.now() / 1000),
      };
      if (roundedDur !== undefined) {
        nextChapterProgress[durKey] = roundedDur;
      }
      const next: ReadingProgressState = {
        ...prev,
        chapterProgress: nextChapterProgress,
      };
      readingProgressRef.current = next;
      setReadingProgress(next);
      persistCloudMutations([
        {
          id: createUuid(),
          createdAt: new Date().toISOString(),
          kind: "upsert_reading_progress",
          progress: next,
        },
      ]);
    },
    [persistCloudMutations]
  );

  const toggleReadingCompleted = useCallback(
    (
      readingId: string,
      completed: boolean,
      meta?: { title?: string; language?: Language }
    ) => {
      clearRepUndo();
      const now = new Date();
      const nowIso = now.toISOString();
      const prev = readingProgressRef.current;
      const set = new Set(prev.completedIds);
      if (completed) set.add(readingId);
      else set.delete(readingId);
      const nextChapterProgress = { ...prev.chapterProgress };
      if (completed) delete nextChapterProgress[readingId];
      const nextCompletedChapters = { ...prev.completedChapters };
      if (!completed) delete nextCompletedChapters[readingId];
      const next: ReadingProgressState = {
        ...prev,
        completedIds: Array.from(set),
        chapterProgress: nextChapterProgress,
        completedChapters: nextCompletedChapters,
      };
      readingProgressRef.current = next;
      setReadingProgress(next);

      const prevState = stateRef.current;
      const pinRes = completed
        ? removePinnedDeskItemState(prevState.settings.pinnedDeskItems, "read", readingId)
        : { next: prevState.settings.pinnedDeskItems, changed: false };
      const today = resolveEffectiveStudyDate(prevState.dailyEffort, now);
      const weekStart = startOfIsoWeekIsoDate(today);
      const entryId = `read:${readingId}`;
      const rewardLanguage = meta?.language;
      const alreadyInWeekCalendar = hasCalendarActivityInWeek(
        prevState.settings.studyCalendar,
        weekStart,
        today,
        entryId
      );
      const hasMatchingEntryInTodayCalendar = Boolean(
        prevState.settings.studyCalendar?.[today]?.activities?.some(
          (a) => a.id === entryId || a.id.startsWith(`${entryId}:ch:`)
        )
      );
      const canAwardDailyPip =
        completed &&
        Boolean(rewardLanguage) &&
        !alreadyInWeekCalendar &&
        !hasWeeklyActivityAwarded(weekStart, entryId) &&
        countWeeklyAwardSlotsUsed(prevState.settings.studyCalendar, weekStart, today, "read") <
          WEEKLY_READ_GOAL;

      let nextCalendar = completed
        ? recordStudyCalendarActivity(prevState.settings.studyCalendar, today, {
            id: entryId,
            kind: "read",
            language: rewardLanguage ?? "JP",
            title: meta?.title?.trim() || readingId,
          })
        : removeStudyCalendarActivity(
            prevState.settings.studyCalendar,
            today,
            entryId
          );

      if (!canAwardDailyPip || !rewardLanguage) {
        const calendarChanged = nextCalendar !== prevState.settings.studyCalendar;
        const settingsChanged = calendarChanged || pinRes.changed;
        let nextSettings: UserSettings = prevState.settings;
        if (settingsChanged) {
          nextSettings = {
            ...prevState.settings,
            ...(calendarChanged ? { studyCalendar: nextCalendar } : {}),
          };
          if (pinRes.changed) {
            if (pinRes.next) nextSettings.pinnedDeskItems = pinRes.next;
            else delete nextSettings.pinnedDeskItems;
          }
          const nextState: NookStoreState = {
            ...prevState,
            settings: nextSettings,
          };
          stateRef.current = nextState;
          setState(nextState);
        }

        persistCloudMutations([
          {
            id: createUuid(),
            createdAt: nowIso,
            kind: "upsert_reading_progress",
            progress: next,
          },
          ...(settingsChanged
            ? [
                {
                  id: createUuid(),
                  createdAt: nowIso,
                  kind: "upsert_settings" as const,
                  settings: nextSettings,
                  columns: [
                    ...(calendarChanged ? ["study_calendar"] : []),
                    ...(pinRes.changed ? ["saved_for_later"] : []),
                  ],
                  ...(pinRes.changed ? { savedForLaterField: "pinnedDeskItems" as const } : {}),
                  ...(calendarChanged && !completed && hasMatchingEntryInTodayCalendar
                    ? { studyCalendarDelta: { date: today, removeActivityId: entryId } }
                    : {}),
                },
              ]
            : []),
        ]);
        return;
      }

      recordWeeklyActivityAwarded(weekStart, entryId);
      const effortRes = applyStudyEffort(
        prevState.dailyEffort,
        prevState.gardenActive,
        "short_read",
        now,
        {
          language: rewardLanguage,
          effortMultiplier: getActiveEffortMultiplier(now),
        }
      );
      nextCalendar = recordStudyCalendarEffort(nextCalendar, today, {
        effortPoints: effortRes.dailyEffort.effortPoints,
        language: rewardLanguage,
        dailyGoalReached: effortRes.dailyEffort.dailyStageAwarded,
      });
      const nextSettings: UserSettings = {
        ...prevState.settings,
        studyCalendar: nextCalendar,
      };
      if (pinRes.changed) {
        if (pinRes.next) nextSettings.pinnedDeskItems = pinRes.next;
        else delete nextSettings.pinnedDeskItems;
      }
      const nextState: NookStoreState = {
        ...prevState,
        dailyEffort: effortRes.dailyEffort,
        gardenActive: effortRes.gardenActive,
        settings: nextSettings,
      };
      stateRef.current = nextState;
      setState(nextState);
      recordDailyPlantGrowths(prevState.gardenActive, effortRes.gardenActive, today);
      setClientNow(now);
      maybeEnqueueWeeklyBoost("read", rewardLanguage, prevState.gardenActive, effortRes.gardenActive);

      persistCloudMutations([
        {
          id: createUuid(),
          createdAt: nowIso,
          kind: "upsert_reading_progress",
          progress: next,
        },
        { id: createUuid(), createdAt: nowIso, kind: "upsert_effort", effort: effortRes.dailyEffort },
        { id: createUuid(), createdAt: nowIso, kind: "upsert_garden_active", active: effortRes.gardenActive },
        {
          id: createUuid(),
          createdAt: nowIso,
          kind: "upsert_settings",
          settings: nextSettings,
          columns: [
            "study_calendar",
            ...(pinRes.changed ? ["saved_for_later"] : []),
          ],
          ...(pinRes.changed ? { savedForLaterField: "pinnedDeskItems" as const } : {}),
        },
      ]);
    },
    [
      clearRepUndo,
      getActiveEffortMultiplier,
      hasWeeklyActivityAwarded,
      countWeeklyAwardSlotsUsed,
      maybeEnqueueWeeklyBoost,
      persistCloudMutations,
      recordDailyPlantGrowths,
      recordWeeklyActivityAwarded,
    ]
  );

  const toggleReadingChapterCompleted = useCallback(
    (
      readingId: string,
      chapterIndex: number,
      language?: Language,
      meta?: { title?: string; bookFinished?: boolean }
    ) => {
      clearRepUndo();
      const now = new Date();
      const nowIso = now.toISOString();
      const prevState = stateRef.current;
      const today = resolveEffectiveStudyDate(prevState.dailyEffort, now);
      const weekStart = startOfIsoWeekIsoDate(today);
      const prev = readingProgressRef.current;
      const existing = new Set(
        Object.hasOwn(prev.completedChapters, readingId) ? prev.completedChapters[readingId] : []
      );
      const markingRead = !existing.has(chapterIndex);
      if (markingRead) {
        existing.add(chapterIndex);
      } else {
        existing.delete(chapterIndex);
      }
      const sorted = Array.from(existing).sort((a, b) => a - b);
      const nextCompletedChapters = { ...prev.completedChapters };
      if (sorted.length > 0) {
        nextCompletedChapters[readingId] = sorted;
      } else {
        delete nextCompletedChapters[readingId];
      }

      const entryId = `read:${readingId}:ch:${chapterIndex}`;
      const alreadyInTodayCalendar = Boolean(
        prevState.settings.studyCalendar?.[today]?.activities?.some((a) => a.id === entryId)
      );
      const alreadyInWeekCalendar = hasCalendarActivityInWeek(
        prevState.settings.studyCalendar,
        weekStart,
        today,
        entryId
      );
      const canAwardDailyPip =
        markingRead &&
        Boolean(language) &&
        !alreadyInWeekCalendar &&
        !hasWeeklyActivityAwarded(weekStart, entryId) &&
        countWeeklyAwardSlotsUsed(prevState.settings.studyCalendar, weekStart, today, "read") <
          WEEKLY_READ_GOAL;

      const next: ReadingProgressState = {
        ...prev,
        completedChapters: nextCompletedChapters,
      };
      readingProgressRef.current = next;
      setReadingProgress(next);

      let nextCalendar = markingRead
        ? recordStudyCalendarActivity(prevState.settings.studyCalendar, today, {
            id: entryId,
            kind: "read",
            language: language ?? "JP",
            title: meta?.title?.trim() || readingId,
            chapterNumber: chapterIndex + 1,
            ...(meta?.bookFinished ? { bookFinished: true } : {}),
          })
        : removeStudyCalendarActivity(
            prevState.settings.studyCalendar,
            today,
            entryId
          );

      if (!canAwardDailyPip || !language) {
        const calendarChanged = nextCalendar !== prevState.settings.studyCalendar;
        const nextSettings: UserSettings = calendarChanged
          ? { ...prevState.settings, studyCalendar: nextCalendar }
          : prevState.settings;
        if (calendarChanged) {
          const nextState: NookStoreState = {
            ...prevState,
            settings: nextSettings,
          };
          stateRef.current = nextState;
          setState(nextState);
        }
        persistCloudMutations([
          {
            id: createUuid(),
            createdAt: nowIso,
            kind: "upsert_reading_progress",
            progress: next,
          },
          ...(calendarChanged
            ? [
                {
                  id: createUuid(),
                  createdAt: nowIso,
                  kind: "upsert_settings" as const,
                  settings: nextSettings,
                  columns: ["study_calendar"],
                  ...(!markingRead && alreadyInTodayCalendar
                    ? { studyCalendarDelta: { date: today, removeActivityId: entryId } }
                    : {}),
                },
              ]
            : []),
        ]);
        return;
      }

      recordWeeklyActivityAwarded(weekStart, entryId);
      const effortRes = applyStudyEffort(
        prevState.dailyEffort,
        prevState.gardenActive,
        "short_read",
        now,
        {
          language,
          effortMultiplier: getActiveEffortMultiplier(now),
        }
      );
      nextCalendar = recordStudyCalendarEffort(nextCalendar, today, {
        effortPoints: effortRes.dailyEffort.effortPoints,
        language,
        dailyGoalReached: effortRes.dailyEffort.dailyStageAwarded,
      });
      const nextSettings: UserSettings = {
        ...prevState.settings,
        studyCalendar: nextCalendar,
      };
      const nextState: NookStoreState = {
        ...prevState,
        dailyEffort: effortRes.dailyEffort,
        gardenActive: effortRes.gardenActive,
        settings: nextSettings,
      };
      stateRef.current = nextState;
      setState(nextState);
      recordDailyPlantGrowths(prevState.gardenActive, effortRes.gardenActive, today);
      setClientNow(now);
      maybeEnqueueWeeklyBoost("read", language, prevState.gardenActive, effortRes.gardenActive);

      persistCloudMutations([
        {
          id: createUuid(),
          createdAt: nowIso,
          kind: "upsert_reading_progress",
          progress: next,
        },
        { id: createUuid(), createdAt: nowIso, kind: "upsert_effort", effort: effortRes.dailyEffort },
        { id: createUuid(), createdAt: nowIso, kind: "upsert_garden_active", active: effortRes.gardenActive },
        {
          id: createUuid(),
          createdAt: nowIso,
          kind: "upsert_settings",
          settings: nextSettings,
          columns: ["study_calendar"],
        },
      ]);
    },
    [
      clearRepUndo,
      getActiveEffortMultiplier,
      hasWeeklyActivityAwarded,
      countWeeklyAwardSlotsUsed,
      maybeEnqueueWeeklyBoost,
      persistCloudMutations,
      recordDailyPlantGrowths,
      recordWeeklyActivityAwarded,
    ]
  );

  const completeGradedReading = useCallback(
    (reading: {
      id: string;
      title: string;
      language: Language;
      format: "short" | "book";
      chapterIndex?: number;
    }): void => {
      clearRepUndo();
      const now = new Date();
      const nowIso = now.toISOString();
      const prevProgress = readingProgressRef.current;
      const prevState = stateRef.current;
      const pinRes = removePinnedDeskItemState(
        prevState.settings.pinnedDeskItems,
        "read",
        reading.id
      );
      const today = resolveEffectiveStudyDate(prevState.dailyEffort, now);
      const weekStart = startOfIsoWeekIsoDate(today);

      const completedSet = new Set(prevProgress.completedIds);
      completedSet.add(reading.id);
      const nextChapters = { ...prevProgress.chapterProgress };
      delete nextChapters[reading.id];

      const readEntryId =
        reading.format === "book" && reading.chapterIndex !== undefined
          ? `read:${reading.id}:ch:${reading.chapterIndex}`
          : `read:${reading.id}`;
      // Both Short Reads and Mini-Book chapters share the up-to-2x/week +150 pts reading bonus
      const alreadyInWeekCalendar = hasCalendarActivityInWeek(
        prevState.settings.studyCalendar,
        weekStart,
        today,
        readEntryId
      );
      const canAwardDailyPip =
        !alreadyInWeekCalendar &&
        !hasWeeklyActivityAwarded(weekStart, readEntryId) &&
        countWeeklyAwardSlotsUsed(prevState.settings.studyCalendar, weekStart, today, "read") <
          WEEKLY_READ_GOAL;
      const nextProgress: ReadingProgressState = {
        ...prevProgress,
        completedIds: Array.from(completedSet),
        chapterProgress: nextChapters,
      };
      readingProgressRef.current = nextProgress;
      setReadingProgress(nextProgress);

      let nextCalendar = recordStudyCalendarActivity(
        prevState.settings.studyCalendar,
        today,
        {
          id: readEntryId,
          kind: "read",
          language: reading.language,
          title: reading.title,
          ...(reading.format === "book" && reading.chapterIndex !== undefined
            ? { chapterNumber: reading.chapterIndex + 1, bookFinished: true }
            : reading.format === "book"
              ? { bookFinished: true }
              : {}),
        }
      );

      if (!canAwardDailyPip) {
        const nextSettings: UserSettings = {
          ...prevState.settings,
          studyCalendar: nextCalendar,
        };
        if (pinRes.changed) {
          if (pinRes.next) nextSettings.pinnedDeskItems = pinRes.next;
          else delete nextSettings.pinnedDeskItems;
        }
        const nextState: NookStoreState = {
          ...prevState,
          settings: nextSettings,
        };
        stateRef.current = nextState;
        setState(nextState);
        persistCloudMutations([
          {
            id: createUuid(),
            createdAt: nowIso,
            kind: "upsert_reading_progress",
            progress: nextProgress,
          },
          {
            id: createUuid(),
            createdAt: nowIso,
            kind: "upsert_settings",
            settings: nextSettings,
            columns: [
              "study_calendar",
              ...(pinRes.changed ? ["saved_for_later"] : []),
            ],
            ...(pinRes.changed ? { savedForLaterField: "pinnedDeskItems" as const } : {}),
          },
        ]);
        return;
      }

      recordWeeklyActivityAwarded(weekStart, readEntryId);
      const effortRes = applyStudyEffort(
        prevState.dailyEffort,
        prevState.gardenActive,
        "short_read",
        now,
        {
          language: reading.language,
          effortMultiplier: getActiveEffortMultiplier(now),
        }
      );
      nextCalendar = recordStudyCalendarEffort(nextCalendar, today, {
        effortPoints: effortRes.dailyEffort.effortPoints,
        language: reading.language,
        dailyGoalReached: effortRes.dailyEffort.dailyStageAwarded,
      });
      const nextSettings: UserSettings = {
        ...prevState.settings,
        studyCalendar: nextCalendar,
      };
      if (pinRes.changed) {
        if (pinRes.next) nextSettings.pinnedDeskItems = pinRes.next;
        else delete nextSettings.pinnedDeskItems;
      }
      const nextState: NookStoreState = {
        ...prevState,
        dailyEffort: effortRes.dailyEffort,
        gardenActive: effortRes.gardenActive,
        settings: nextSettings,
      };
      stateRef.current = nextState;
      setState(nextState);
      recordDailyPlantGrowths(prevState.gardenActive, effortRes.gardenActive, today);
      setClientNow(now);
      maybeEnqueueWeeklyBoost("read", reading.language, prevState.gardenActive, effortRes.gardenActive);

      persistCloudMutations([
        {
          id: createUuid(),
          createdAt: nowIso,
          kind: "upsert_reading_progress",
          progress: nextProgress,
        },
        { id: createUuid(), createdAt: nowIso, kind: "upsert_effort", effort: effortRes.dailyEffort },
        { id: createUuid(), createdAt: nowIso, kind: "upsert_garden_active", active: effortRes.gardenActive },
        {
          id: createUuid(),
          createdAt: nowIso,
          kind: "upsert_settings",
          settings: nextSettings,
          columns: [
            "study_calendar",
            ...(pinRes.changed ? ["saved_for_later"] : []),
          ],
          ...(pinRes.changed ? { savedForLaterField: "pinnedDeskItems" as const } : {}),
        },
      ]);
    },
    [
      clearRepUndo,
      getActiveEffortMultiplier,
      hasWeeklyActivityAwarded,
      countWeeklyAwardSlotsUsed,
      maybeEnqueueWeeklyBoost,
      persistCloudMutations,
      recordDailyPlantGrowths,
      recordWeeklyActivityAwarded,
    ]
  );

  const mergeSyncedDocItems = (
    items: StudyItem[],
    syncedAt: string,
    options?: { replaceDocItems?: boolean }
  ) => {
    const targetUserId = cloudUserRef.current?.id ?? null;
    if (
      !targetUserId ||
      signingOutRef.current ||
      restoringBackupRef.current ||
      restoreFailedRef.current
    ) {
      return;
    }
    localMutationEpochRef.current += 1;
    const prev = stateRef.current;
    const baseExtras = options?.replaceDocItems
      ? prev.extraItems.filter((i) => !i.id.startsWith("doc-"))
      : prev.extraItems;
    const existingIds = new Set(
      [...SEED_STUDY_ITEMS, ...remoteItems, ...baseExtras].map((i) => i.id)
    );
    const fresh = items.filter((i) => !existingIds.has(i.id));
    const nextState: NookStoreState = {
      ...prev,
      extraItems: [...baseExtras, ...fresh],
      settings: { ...prev.settings, lastDocsSyncedAt: syncedAt },
    };
    stateRef.current = nextState;
    setState(nextState);

    docCursorsBackupLoadedForUserRef.current = null;
    const startDocCursorsEpoch = ++docCursorsEpochRef.current;
    const supabase = supabaseRef.current ?? createSupabaseBrowserClient();
    if (!supabase) return;
    const startRestoreEpoch = restoreEpochRef.current;
    void fetchDocSyncCursors(supabase, targetUserId)
      .then((cursors) => {
        if (
          cloudUserRef.current?.id !== targetUserId ||
          signingOutRef.current ||
          restoringBackupRef.current ||
          restoreFailedRef.current ||
          restoreEpochRef.current !== startRestoreEpoch ||
          docCursorsEpochRef.current !== startDocCursorsEpoch
        ) {
          return;
        }
        cloudDocSyncCursorsRef.current = cursors;
        docCursorsBackupLoadedForUserRef.current = targetUserId;
        setBackupExtrasVersion((v) => v + 1);
      })
      .catch(() => {
        // Ignore transient network errors; next session will refresh cursors
      });
  };

  const addCustomVocabItem = useCallback(
    (params: {
      language: Language;
      word: string;
      reading?: string;
      meaning: string;
      contextSentence?: string;
      sourceTitle?: string;
    }): StudyItem => {
      localMutationEpochRef.current += 1;
      const cleanWord = params.word.trim();
      const cleanReading = (params.reading ?? "").trim();
      const cleanMeaning = normalizeCardDefinition(params.meaning);
      const cleanContext = (params.contextSentence ?? "").trim();

      const cleanSourceTitle = params.sourceTitle?.trim() || "";

      const created: StudyItem = {
        id: `read-vocab-${params.language.toLowerCase()}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        unitId: READER_VOCAB_UNIT_ID,
        language: params.language,
        exerciseType: "vocab",
        isQuickEligible: true,
        sourceRef: cleanSourceTitle || "Reader",
        payload: {
          word: cleanWord,
          reading: cleanReading,
          meaning: cleanMeaning,
          contextSentence: cleanContext,
          exampleSentence: cleanContext,
          exampleEnglish: "",
          ...(cleanSourceTitle
            ? { askHint: `Saved from reading: ${cleanSourceTitle}` }
            : {}),
        },
      };

      const prev = stateRef.current;
      const nextState: NookStoreState = {
        ...prev,
        extraItems: [created, ...prev.extraItems],
      };
      stateRef.current = nextState;
      setState(nextState);

      persistCloudMutations([
        {
          id: createUuid(),
          createdAt: new Date().toISOString(),
          kind: "upsert_reader_vocab",
          item: created,
        },
      ]);

      return created;
    },
    [persistCloudMutations]
  );

  const removeCustomVocabItem = useCallback(
    (itemId: string) => {
      clearRepUndo();
      localMutationEpochRef.current += 1;
      const isBundled = BUNDLED_READER_VOCAB_ITEMS.some((i) => i.id === itemId);
      const prev = stateRef.current;
      const nextExtra = prev.extraItems.filter((i) => i.id !== itemId);
      const nextReviews = { ...prev.reviewStates };
      delete nextReviews[itemId];

      const activeDate = resolveEffectiveStudyDate(prev.dailyEffort);
      const nextSaved = removeSavedForLaterForDate(
        prev.settings.savedForLater,
        itemId,
        activeDate
      );
      const savedChanged =
        (prev.settings.savedForLater?.ids.length ?? 0) !== (nextSaved?.ids.length ?? 0) ||
        prev.settings.savedForLater?.date !== nextSaved?.date;
      let nextPinned: Record<string, string> | undefined = prev.settings.pinnedStudyCards;
      let pinnedChanged = false;
      if (prev.settings.pinnedStudyCards) {
        const cleaned: Record<string, string> = {};
        for (const [slot, pinnedId] of Object.entries(prev.settings.pinnedStudyCards)) {
          if (pinnedId === itemId) {
            pinnedChanged = true;
          } else {
            cleaned[slot] = pinnedId;
          }
        }
        if (pinnedChanged) {
          nextPinned = Object.keys(cleaned).length > 0 ? cleaned : undefined;
          writeLocalPinnedStudyCards(nextPinned ?? {});
        }
      }

      let nextSettings = prev.settings;
      if (isBundled || savedChanged || pinnedChanged) {
        nextSettings = { ...prev.settings };
        if (isBundled) {
          const existingDeleted = prev.settings.deletedItemIds ?? [];
          nextSettings.deletedItemIds = existingDeleted.includes(itemId)
            ? existingDeleted
            : [...existingDeleted, itemId];
        }
        if (savedChanged) {
          if (nextSaved) {
            nextSettings.savedForLater = nextSaved;
          } else {
            delete nextSettings.savedForLater;
          }
        }
        if (pinnedChanged) {
          if (nextPinned) {
            nextSettings.pinnedStudyCards = nextPinned;
          } else {
            delete nextSettings.pinnedStudyCards;
          }
        }
      }

      const nextState: NookStoreState = {
        ...prev,
        extraItems: nextExtra,
        reviewStates: nextReviews,
        settings: nextSettings,
      };
      stateRef.current = nextState;
      setState(nextState);

      const packedFields: SavedForLaterPackedField[] = [
        ...(isBundled ? (["deletedItemIds"] as const) : []),
        ...(savedChanged ? (["savedForLater"] as const) : []),
        ...(pinnedChanged ? (["pinnedStudyCards"] as const) : []),
      ];
      const nowIso = new Date().toISOString();
      persistCloudMutations([
        ...(packedFields.length > 0
          ? [
              {
                id: createUuid(),
                createdAt: nowIso,
                kind: "upsert_settings" as const,
                settings: nextSettings,
                columns: ["saved_for_later"],
                savedForLaterField:
                  packedFields.length === 1 ? packedFields[0] : packedFields,
                ...(savedChanged
                  ? {
                      savedForLaterDelta: {
                        date: activeDate,
                        remove: itemId,
                      },
                    }
                  : {}),
                ...(isBundled ? { deletedItemDelta: { add: itemId } } : {}),
              },
            ]
          : []),
        ...(!isBundled
          ? [
              {
                id: createUuid(),
                createdAt: nowIso,
                kind: "delete_reader_vocab" as const,
                itemId,
              },
            ]
          : []),
        {
          id: createUuid(),
          createdAt: nowIso,
          kind: "delete_review",
          itemId,
        },
      ]);
    },
    [clearRepUndo, persistCloudMutations]
  );

  const restoreBackupState = useCallback(
    async (rawRestored: NookStoreState, reading?: Partial<LocalReadingSnapshot>) => {
      const restoreNow = new Date();
      const gardenScaleMig = migrateGardenScaleToV2({
        gardenActive: rawRestored.gardenActive,
        dailyEffort: rawRestored.dailyEffort,
        gardenBlooms: rawRestored.gardenBlooms,
        gardenWaitingQueue: rawRestored.settings.gardenWaitingQueue,
        gardenScaleVersion: rawRestored.settings.gardenScaleVersion,
      });
      const migratedRestored: NookStoreState = gardenScaleMig.migrated
        ? {
            ...rawRestored,
            gardenActive: gardenScaleMig.gardenActive,
            dailyEffort: gardenScaleMig.dailyEffort,
            gardenBlooms: gardenScaleMig.gardenBlooms ?? rawRestored.gardenBlooms,
            settings: {
              ...rawRestored.settings,
              gardenScaleVersion: gardenScaleMig.gardenScaleVersion,
              gardenWaitingQueue: gardenScaleMig.gardenWaitingQueue,
            },
          }
        : rawRestored;
      const restored = applyWeeklyCreditAccrual(migratedRestored, restoreNow.getTime());
      const expectedUserId = cloudUserRef.current?.id ?? null;
      const thisRestoreEpoch = ++restoreEpochRef.current;
      const restoreCutoffSeq = nextMutationSeq();
      restoringBackupRef.current = true;
      pendingLocalGardenMigRef.current = { migrated: false, removedBloomIds: [] };
      try {
        window.localStorage.removeItem(PENDING_GARDEN_MIG_STORAGE_KEY);
      } catch {
        // Ignore storage errors
      }
      restoreFailedRef.current = false;
      setIsRestoreBlocked(true);
      localMutationEpochRef.current += 1;
      clearRepUndo();
      devAutoPausedRef.current = false;
      devPendingSecRef.current = 0;
      setDevAutoPausedRaw(false);
      lastQueueCompletedDateRef.current = null;
      setPendingSpecialBlooms([]);
      setPendingWeeklyBoost(null);
      setDayCompleteVisible(false);
      setFocusUnitId(null);
      if (
        reading?.koreaderCards === undefined &&
        isAdminRef.current &&
        (restored.settings.koreaderSync?.enabled ?? true) &&
        (!(stateRef.current.settings.koreaderSync?.enabled ?? true) ||
          koreaderCardsEverLoadedForUserRef.current !== expectedUserId)
      ) {
        koreaderCardsLoadedForUserRef.current = null;
        koreaderCardsEverLoadedForUserRef.current = null;
        setKoreaderCardsLoaded(false);
      }
      tabLocalStorageStaleRef.current = false;
      storageClearedExternallyRef.current = false;
      persistStateToLocalStorage(restored);
      lastLocalSyncStateRef.current = restored;
      skipNextLocalPersistRef.current = true;
      skipLocalPersistStateRef.current = restored;
      stateRef.current = restored;
      setState(restored);
      setClientNow(restoreNow);

      const restoreActiveDate = resolveEffectiveStudyDate(restored.dailyEffort, restoreNow);
      const restoredDayNew = restored.settings.studyCalendar?.[restoreActiveDate]?.newCards;
      const nextDailyNew: DailyNewCardsTracker = restoredDayNew
        ? {
            date: restoreActiveDate,
            regular: Math.max(0, Math.floor(restoredDayNew.regular ?? 0)),
            classNotes: Math.max(0, Math.floor(restoredDayNew.classNotes ?? 0)),
            koreader: Math.max(0, Math.floor(restoredDayNew.koreader ?? 0)),
          }
        : { date: restoreActiveDate, regular: 0, classNotes: 0, koreader: 0 };
      dailyNewCardsRef.current = nextDailyNew;
      setDailyNewCards(nextDailyNew);
      dailyPlantGrowthRef.current = { date: "", growths: {} };
      setDailyPlantGrowthRecord({ date: "", growths: {} });
      setDailyNewPool({ key: "", ids: [] });
      weeklyAwardedRef.current = null;
      writeLocalPinnedStudyCards(restored.settings.pinnedStudyCards, restoreNow.getTime());
      try {
        window.localStorage.setItem(DAILY_NEW_CARDS_KEY, JSON.stringify(nextDailyNew));
        window.localStorage.removeItem(DAILY_NEW_POOL_STORAGE_KEY);
        window.localStorage.removeItem(DAILY_PLANT_GROWTH_KEY);
        window.localStorage.removeItem(STAGE_GROWTH_SEEN_KEY);
        window.localStorage.removeItem(WEEKLY_AWARDED_ACTIVITIES_KEY);
        for (const lang of ["JP", "FR"] as const) {
          const essayDraft = restored.settings.deskDrafts?.essays?.[lang];
          if (essayDraft) {
            window.localStorage.setItem(`nook_essay_draft_${lang}`, essayDraft.text);
            window.localStorage.setItem(
              `nook_essay_draft_${lang}_updated_at`,
              essayDraft.updatedAt
            );
          } else {
            window.localStorage.removeItem(`nook_essay_draft_${lang}`);
            window.localStorage.removeItem(`nook_essay_draft_${lang}_updated_at`);
          }
          const chatSlot = restored.settings.deskDrafts?.chats?.[lang];
          if (chatSlot && !("clearedAt" in chatSlot)) {
            window.localStorage.setItem(`nook_chat_draft_${lang}`, JSON.stringify(chatSlot));
          } else {
            window.localStorage.removeItem(`nook_chat_draft_${lang}`);
          }
        }
      } catch {
        // Ignore storage write errors
      }

      cloudAllAskLogsRef.current = restored.settings.askLogs ?? [];
      deletedAskLogIdsRef.current.clear();
      localAskLogMutationsRef.current.clear();
      if (reading?.docSyncCursors !== undefined) {
        cloudDocSyncCursorsRef.current = reading.docSyncCursors;
        docCursorsBackupLoadedForUserRef.current = expectedUserId;
      } else {
        cloudDocSyncCursorsRef.current = [];
        docCursorsBackupLoadedForUserRef.current = null;
      }
      // Keep backupExtrasFetchedForUserRef locked to expectedUserId until cloud restore finishes
      // so background effects never refetch pre-restore cloud rows mid-restore.
      backupExtrasFetchedForUserRef.current = expectedUserId;
      askLogsBackupCompleteForUserRef.current = reading?.askLogsComplete ? expectedUserId : null;
      docCursorsEpochRef.current += 1;
      askLogsAuthoritativeEpochRef.current += 1;
      askLogsWindowEpochRef.current += 1;

      let restoredReadingSnapshot: LocalReadingSnapshot | undefined;
      if (
        reading?.readingProgress ||
        reading?.customReadings ||
        reading?.customVideos ||
        reading?.koreaderCards !== undefined ||
        reading?.docSyncCursors !== undefined ||
        reading?.askLogsComplete !== undefined
      ) {
        const nextProgress = reading.readingProgress ?? readingProgressRef.current;
        const nextCustom = reading.customReadings ?? customReadingsRef.current;
        const nextVideos = reading.customVideos ?? customVideosRef.current;
        if (reading.readingProgress) {
          readingProgressRef.current = nextProgress;
          writeReadingProgress(nextProgress);
          setReadingProgress(nextProgress);
        }
        if (reading.customReadings) {
          customReadingsRef.current = nextCustom;
          writeCustomReadings(nextCustom);
          setCustomReadings(nextCustom);
        }
        if (reading.customVideos) {
          customVideosRef.current = nextVideos;
          writeCustomWatchVideos(nextVideos);
          setCustomVideos(nextVideos);
        }
        if (reading.koreaderCards !== undefined) {
          setKoreaderCards(reading.koreaderCards);
          if (expectedUserId && isAdminRef.current) {
            koreaderCardsLoadedForUserRef.current = expectedUserId;
            koreaderCardsEverLoadedForUserRef.current = expectedUserId;
            setKoreaderCardsLoaded(true);
          }
          try {
            window.localStorage.setItem(
              KOREADER_CARDS_CACHE_KEY,
              JSON.stringify(reading.koreaderCards)
            );
          } catch {
            // Ignore storage quota errors
          }
        }
        restoredReadingSnapshot = {
          readingProgress: nextProgress,
          customReadings: nextCustom,
          customVideos: nextVideos,
          ...(reading.koreaderCards !== undefined
            ? { koreaderCards: reading.koreaderCards }
            : {}),
          ...(reading.docSyncCursors !== undefined
            ? { docSyncCursors: reading.docSyncCursors }
            : {}),
          ...(reading.askLogsComplete !== undefined
            ? { askLogsComplete: reading.askLogsComplete }
            : {}),
        };
      }

      try {
        await enqueueCloudWork(async () => {
          try {
            if (
              (cloudUserRef.current?.id ?? null) !== expectedUserId ||
              restoreEpochRef.current !== thisRestoreEpoch
            ) {
              return;
            }
            const runRestore = async () => {
              if (
                (cloudUserRef.current?.id ?? null) !== expectedUserId ||
                restoreEpochRef.current !== thisRestoreEpoch
              ) {
                return;
              }
              // Remove only pre-restore offline mutations so post-restore mutations
              // queued while waiting for cloudWriteChainRef are preserved.
              const isPreRestoreStale = () =>
                (cloudUserRef.current?.id ?? null) !== expectedUserId ||
                restoreEpochRef.current !== thisRestoreEpoch;
              let remainingPending = 0;
              try {
                const queued = await listOfflineMutations();
                if (isPreRestoreStale()) return;
                for (const m of queued) {
                  if (isPreRestoreStale()) return;
                  const belongsToRestoreUser =
                    !expectedUserId || !m.userId || m.userId === expectedUserId;
                  if (belongsToRestoreUser && (m.seq === undefined || m.seq <= restoreCutoffSeq)) {
                    await removeOfflineMutation(m.id).catch(() => {});
                  } else if (belongsToRestoreUser) {
                    remainingPending += 1;
                  }
                }
              } catch {
                // Ignore IndexedDB read errors before cloud restore upload
              }
              if (
                (cloudUserRef.current?.id ?? null) !== expectedUserId ||
                restoreEpochRef.current !== thisRestoreEpoch
              ) {
                return;
              }
              setPendingOfflineCount(remainingPending);

              const client = supabaseRef.current;
              const user = cloudUserRef.current;
              if (!client || !user || user.id !== expectedUserId) return;

              setSyncStatus("syncing");
              setSyncError(null);
              try {
                const syncResult = await syncRestoredBackupToCloud(
                  client,
                  user.id,
                  restored,
                  restoredReadingSnapshot
                );
                if (
                  cloudUserRef.current?.id !== user.id ||
                  restoreEpochRef.current !== thisRestoreEpoch
                ) {
                  return;
                }
                const bloomRemaps = syncResult.remappedBloomIds;
                const compRemaps = syncResult.remappedCompositionIds;
                if (
                  Object.keys(bloomRemaps).length > 0 ||
                  Object.keys(compRemaps).length > 0
                ) {
                  const cur = stateRef.current;
                  const patched: NookStoreState = {
                    ...cur,
                    gardenBlooms: cur.gardenBlooms.map((b) =>
                      Object.hasOwn(bloomRemaps, b.id) ? { ...b, id: bloomRemaps[b.id] } : b
                    ),
                    compositions: cur.compositions.map((c) =>
                      Object.hasOwn(compRemaps, c.id) ? { ...c, id: compRemaps[c.id] } : c
                    ),
                  };
                  stateRef.current = patched;
                  setState(patched);
                }
                cloudGardenScaleSyncedRef.current = user.id;
                pendingLocalGardenMigRef.current = { migrated: false, removedBloomIds: [] };
                try {
                  window.localStorage.removeItem(PENDING_GARDEN_MIG_STORAGE_KEY);
                } catch {
                  // Ignore storage errors
                }
                lastVisibilitySyncRef.current = Date.now();
                restoringBackupRef.current = false;
                restoreFailedRef.current = false;
                setIsRestoreBlocked(false);
                backupExtrasFetchedForUserRef.current = null;
                setSyncStatus("synced");
              } catch (err) {
                if (
                  cloudUserRef.current?.id !== user.id ||
                  restoreEpochRef.current !== thisRestoreEpoch
                ) {
                  return;
                }
                restoreFailedRef.current = true;
                setIsRestoreBlocked(true);
                backupExtrasFetchedForUserRef.current = null;
                koreaderCardsLoadedForUserRef.current = null;
                koreaderCardsEverLoadedForUserRef.current = null;
                docCursorsBackupLoadedForUserRef.current = null;
                askLogsBackupCompleteForUserRef.current = null;
                const isRestoreStale = () =>
                  cloudUserRef.current?.id !== user.id ||
                  restoreEpochRef.current !== thisRestoreEpoch;
                try {
                  const queued = await listOfflineMutations();
                  if (isRestoreStale()) return;
                  for (const m of queued) {
                    if (isRestoreStale()) return;
                    if (!m.userId || m.userId === user.id) {
                      await removeOfflineMutation(m.id).catch(() => {});
                    }
                  }
                } catch {
                  // Ignore IndexedDB cleanup errors on failed restore
                }
                if (isRestoreStale()) return;
                setPendingOfflineCount(0);
                setSyncStatus("error");
                setSyncError(err instanceof Error ? err.message : "Unable to sync restored backup");
                throw err;
              }
            };

            if (typeof navigator !== "undefined" && navigator.locks?.request) {
              await navigator.locks.request(OFFLINE_SYNC_LOCK_NAME, async () => runRestore());
            } else {
              await runRestore();
            }
          } finally {
            if (restoreEpochRef.current === thisRestoreEpoch) {
              restoringBackupRef.current = false;
            }
          }
        });
      } finally {
        if (restoreEpochRef.current === thisRestoreEpoch) {
          restoringBackupRef.current = false;
          if (!restoreFailedRef.current) {
            setIsRestoreBlocked(false);
          }
          setRestoreCompletedVersion((v) => v + 1);
        }
      }
    },
    [clearRepUndo, enqueueCloudWork]
  );

  return (
    <NookContext.Provider
      value={{
        state,
        hydrated,
        hasLocalCache,
        uiLocale,
        setUiLocale,
        nowMs: clientNow.getTime(),
        units,
        allItems,
        langFilter,
        setLangFilter,
        studiedLanguages,
        canSpeak,
        speakSnoozedUntil,
        snoozeSpeakOneHour,
        resumeSpeak,
        canListen,
        listenSnoozedUntil,
        snoozeListenOneHour,
        resumeListen,
        quickMode,
        toggleQuickMode,
        setQuickMode,
        onlineFirstMode,
        setOnlineFirstMode,
        writeFirstMode,
        setWriteFirstMode,
        focusUnitId,
        setFocusUnitId,
        dayCompleteVisible,
        setDayCompleteVisible,
        pendingSpecialBlooms,
        dismissSpecialBloom,
        pendingWeeklyBoost,
        dismissWeeklyBoost,
        todayPlantGrowths:
          mergeDailyPlantGrowthRecords(
            dailyPlantGrowthRecord.date === todayKey ? dailyPlantGrowthRecord : undefined,
            state.settings.dailyPlantGrowth?.date === todayKey
              ? state.settings.dailyPlantGrowth
              : undefined
          )?.growths ?? {},
        markStageGrowthSeen,
        dismissDayCompleteAndPlant,
        markDailyQueueComplete,
        revertDailyQueueComplete,
        startTomorrowEarly,
        setStarterGardenSeeds,
        recordStudyTime,
        studyQueue,
        waitingLearnAheadQueue,
        otherLanguageQueue,
        snoozedAudioPending,
        deletingLastCardBackfills,
        deletingSavedCardBackfillIds,
        deletingLastCardBackfillsOther,
        deletingSavedCardBackfillOtherIds,
        gradingLastCardBackfills,
        gradingSavedCardBackfillIds,
        gradingLastCardBackfillsOther,
        gradingSavedCardBackfillOtherIds,
        weakSpots,
        recordRep,
        lastRepUndo: repUndoSnapshot
          ? {
              itemId: repUndoSnapshot.itemId,
              isRight: repUndoSnapshot.isRight,
              studyDate: resolveEffectiveStudyDate(
                repUndoSnapshot.prevDailyEffort,
                new Date(repUndoSnapshot.createdAtMs)
              ),
              ...(repUndoSnapshot.wasSavedForLater ? { wasSavedForLater: true } : {}),
            }
          : null,
        undoLastRep,
        savedForLaterIds,
        saveForLater,
        removeFromSavedForLater,
        skippedStudyCards,
        mutateSkippedStudyCards,
        setStudyStreamLock,
        setPinnedStudyCard,
        togglePinnedDeskItem,
        editItem,
        applyAutoTranslatedCard,
        deleteItem,
        restoreDeletedItem,
        toggleUnitStudied,
        setUnitMode,
        toggleDefiLessonStudied,
        setDefiLessonMode,
        saveEssayDraft,
        saveChatDraft,
        toggleTheme,
        setStudyLanguages,
        setShowAllLang,
        setKoreaderSync,
        harvestOrchardFruit,
        setAutoGuidedKanji,
        setAutoPlayAudio,
        saveAskLogs,
        setTripMode,
        setTripModeStartDate,
        pendingAutoPause,
        committedAutoPause,
        skipPendingAutoPause,
        undoCommittedAutoPause,
        dismissCommittedAutoPause,
        devAutoPaused,
        toggleDevTimer,
        pauseDevTimerForStudy,
        resumeDevTimerFromStudy,
        heartbeatDevTimer,
        expireDevTimerIfStale,
        setWeeklyDocSync,
        saveComposition,
        readingProgress,
        customReadings,
        customVideos,
        addCustomReading,
        deleteCustomReading,
        addCustomVocabItem,
        removeCustomVocabItem,
        addCustomVideo,
        deleteCustomVideo,
        toggleWatchVideoCompleted,
        saveReadingChapter,
        saveWatchProgress,
        completeGradedReading,
        toggleReadingCompleted,
        toggleReadingChapterCompleted,
        mergeSyncedDocItems,
        restoreBackupState,
        cloudUser,
        aiAllowed,
        isAdmin,
        koreaderCards: activeKoreaderCards,
        koreaderCardsLoaded,
        refreshKoreaderCards,
        isBirthdayBoostActive,
        docsSyncAvailable,
        weeklyDocSyncEligible,
        aiStatusLoaded,
        cloudSyncReady,
        syncStatus,
        syncError,
        isRestoreBlocked,
        pendingOfflineCount,
        signOutCloud,
        getLessonKaiwaAudioUrl,
      }}
    >
      {children}
    </NookContext.Provider>
  );
}

export function useNook() {
  const ctx = useContext(NookContext);
  if (!ctx) throw new Error("useNook must be used inside NookProvider");
  return ctx;
}
