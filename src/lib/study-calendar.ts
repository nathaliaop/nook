import { LESSON_RECAPS } from "@/data/lesson-recaps";
import { getLocalizedSpeciesName } from "@/i18n/pt-garden";
import {
  isAiOnlyExerciseType,
  MASTERED_INTERVAL_DAYS,
  nextIsoDate,
  resolveEffectiveStudyDate,
  studyDateForTimestamp,
} from "@/lib/fsrs";
import {
  DAILY_EFFORT_TARGET,
  isCompletedChatEntry,
  SPEAK_PROMPT_PREFIX,
} from "@/lib/garden";
import { stripRubyBrackets } from "@/lib/speak-prompts";
import type {
  CurriculumUnit,
  Language,
  LanguageFilter,
  NookStoreState,
  ReviewState,
  StudyCalendarActivityEntry,
  StudyCalendarDayRecord,
  StudyCalendarLog,
  StudyItem,
  StudyTimeCategory,
  UiLocale,
} from "@/types/nook";

export type CalendarActivityType = "bloom" | "read" | "watch" | "chat" | "essay";

/** Minimum time Trip mode must be active during a study day to mark it on the calendar (1 hour). */
export const TRIP_DAY_MIN_MS = 60 * 60 * 1000;
/** Minimum duration for a manual dev timer session to be logged (10 seconds, filters quick test toggles). */
export const MIN_DEV_SESSION_SECONDS = 10;
/** Safety cap for a single manual dev timer session (12 hours) in case it is left on overnight. */
export const MAX_DEV_SESSION_SECONDS = 12 * 3600;
/** Away timeout (60 minutes): unconfirmed dev stretches longer than this are discarded and dev mode turns off. */
export const DEV_AWAY_TIMEOUT_SECONDS = 60 * 60;

export const STUDY_TIME_CATEGORIES: readonly StudyTimeCategory[] = [
  "study",
  "lesson_recap",
  "lesson_practice",
  "weak_spots",
  "read",
  "watch",
  "chat",
  "essay",
  "ask",
] as const;

export interface ResolvedCalendarItem {
  id: string;
  type: CalendarActivityType;
  language: Language;
  text: string;
  /** Underlying entity ID for deep-linking (speciesId for bloom, composition id for essay/chat, readingId for read, videoId for watch). */
  targetId?: string;
  /** 1-based chapter number for chapter read activities. */
  chapterNumber?: number;
}

export interface CalendarLinkTargets {
  validReadingIds?: ReadonlySet<string>;
  validVideoIds?: ReadonlySet<string>;
  validCompositionIds?: ReadonlySet<string>;
  validSpeciesIds?: ReadonlySet<string>;
}

/**
 * Resolve an in-app destination URL for a calendar day-journal item, returning `null`
 * when the underlying target is missing or was removed so the UI never renders dead links.
 */
export function resolveCalendarItemHref(
  item: Pick<ResolvedCalendarItem, "type" | "targetId" | "chapterNumber">,
  targets?: CalendarLinkTargets
): string | null {
  const targetId = item.targetId?.trim();
  if (!targetId) return null;

  switch (item.type) {
    case "bloom":
      if (targets?.validSpeciesIds && !targets.validSpeciesIds.has(targetId)) {
        return null;
      }
      return `/garden?specimen=${encodeURIComponent(targetId)}`;
    case "read":
      if (targets?.validReadingIds && !targets.validReadingIds.has(targetId)) {
        return null;
      }
      return item.chapterNumber && Number.isInteger(item.chapterNumber) && item.chapterNumber >= 1
        ? `/desk?tab=read&story=${encodeURIComponent(targetId)}&chapter=${item.chapterNumber}`
        : `/desk?tab=read&story=${encodeURIComponent(targetId)}`;
    case "watch":
      if (targets?.validVideoIds && !targets.validVideoIds.has(targetId)) {
        return null;
      }
      return `/desk?tab=watch&video=${encodeURIComponent(targetId)}`;
    case "chat":
      if (targets?.validCompositionIds && !targets.validCompositionIds.has(targetId)) {
        return null;
      }
      return `/desk?tab=chat&view=archive&entry=${encodeURIComponent(targetId)}`;
    case "essay":
      if (targets?.validCompositionIds && !targets.validCompositionIds.has(targetId)) {
        return null;
      }
      return `/desk?tab=essays&view=archive&entry=${encodeURIComponent(targetId)}`;
    default:
      return null;
  }
}

export interface ResolvedCalendarDay {
  dateKey: string; // YYYY-MM-DD
  effortPoints: number;
  cardsReviewed: number;
  dailyGoalReached: boolean;
  items: ResolvedCalendarItem[];
  timeSeconds: Partial<Record<StudyTimeCategory, number>>;
  totalStudySeconds: number;
  tripDay?: boolean;
  autoPausedDay?: boolean;
  devSeconds?: number;
}

export interface CalendarRangeSummary {
  activeDays: number;
  counts: Record<CalendarActivityType, number>;
  activitiesTotal: number;
}

export interface CalendarTimeRangeSummary {
  totalStudySeconds: number;
  studyDaysWithTime: number;
  avgStudySecondsPerDay: number;
  categorySeconds: Partial<Record<StudyTimeCategory, number>>;
  totalDevSeconds: number;
  devDaysWithTime: number;
  avgDevSecondsPerDay: number;
}

export interface KnownSoFarSummary {
  words: { total: number; gained: number };
  kanji: { total: number; gained: number };
  grammarPoints: { total: number; gained: number };
}

const DATE_KEY_RE = /^\d{4}-\d{2}-\d{2}$/;
const CHAT_PREFIX = "[Chat] ";
const ICON_ORDER: CalendarActivityType[] = [
  "bloom",
  "read",
  "watch",
  "chat",
  "essay",
];

function isLanguage(value: unknown): value is Language {
  return value === "JP" || value === "FR";
}

function sanitizeActivityEntry(raw: unknown): StudyCalendarActivityEntry | null {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const obj = raw as Record<string, unknown>;
  const id = typeof obj.id === "string" ? obj.id.trim().slice(0, 160) : "";
  const kind = obj.kind === "read" || obj.kind === "watch" ? obj.kind : null;
  const language = isLanguage(obj.language) ? obj.language : null;
  const title = typeof obj.title === "string" ? obj.title.trim().slice(0, 160) : "";
  if (!id || !kind || !language || !title) return null;

  const chapterNumber =
    typeof obj.chapterNumber === "number" &&
    Number.isInteger(obj.chapterNumber) &&
    obj.chapterNumber >= 1
      ? obj.chapterNumber
      : undefined;
  const bookFinished = obj.bookFinished === true ? true : undefined;

  return {
    id,
    kind,
    language,
    title,
    ...(chapterNumber !== undefined ? { chapterNumber } : {}),
    ...(bookFinished ? { bookFinished: true } : {}),
  };
}

const MAX_DAILY_CATEGORY_SECONDS = 16 * 3600;
const DEVICE_ID_RE = /^[a-zA-Z0-9_-]{1,32}$/;
const UNSAFE_DEVICE_IDS = new Set(["__proto__", "constructor", "prototype"]);
const isValidDeviceId = (id: string): boolean => DEVICE_ID_RE.test(id) && !UNSAFE_DEVICE_IDS.has(id);
const DEVICE_ID_STORAGE_KEY = "nook_study_device_id";
const LEGACY_DEVICE_ID = "legacy";

export function getOrCreateStudyDeviceId(): string {
  if (typeof window === "undefined") return LEGACY_DEVICE_ID;
  try {
    const existing = window.localStorage.getItem(DEVICE_ID_STORAGE_KEY);
    if (existing && isValidDeviceId(existing)) return existing;
    const rand =
      typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
        ? crypto.randomUUID().replace(/-/g, "").slice(0, 12)
        : `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
    const nextId = `d_${rand}`;
    window.localStorage.setItem(DEVICE_ID_STORAGE_KEY, nextId);
    return nextId;
  } catch {
    return LEGACY_DEVICE_ID;
  }
}

function sanitizeTimeSeconds(
  raw: unknown
): Partial<Record<StudyTimeCategory, number>> | undefined {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return undefined;
  const obj = raw as Record<string, unknown>;
  const out: Partial<Record<StudyTimeCategory, number>> = {};
  let hasAny = false;
  for (const cat of STUDY_TIME_CATEGORIES) {
    const val = obj[cat];
    if (typeof val === "number" && Number.isFinite(val) && val > 0) {
      // Cap single-day single-category duration at 16h to guard against malformed inputs
      const rounded = Math.min(MAX_DAILY_CATEGORY_SECONDS, Math.round(val));
      if (rounded > 0) {
        out[cat] = rounded;
        hasAny = true;
      }
    }
  }
  // Fold any historical extra_study seconds directly into study so past totals are preserved.
  const legacyExtra = obj.extra_study;
  if (typeof legacyExtra === "number" && Number.isFinite(legacyExtra) && legacyExtra > 0) {
    const extraRounded = Math.min(MAX_DAILY_CATEGORY_SECONDS, Math.round(legacyExtra));
    if (extraRounded > 0) {
      out.study = Math.min(MAX_DAILY_CATEGORY_SECONDS, (out.study ?? 0) + extraRounded);
      hasAny = true;
    }
  }
  return hasAny ? out : undefined;
}

function sanitizeTimeByDevice(
  raw: unknown
): Record<string, Partial<Record<StudyTimeCategory, number>>> | undefined {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return undefined;
  const obj = raw as Record<string, unknown>;
  const out: Record<string, Partial<Record<StudyTimeCategory, number>>> = {};
  let count = 0;
  for (const [deviceId, devVal] of Object.entries(obj)) {
    if (!isValidDeviceId(deviceId)) continue;
    const cleanMap = sanitizeTimeSeconds(devVal);
    if (!cleanMap) continue;
    out[deviceId] = cleanMap;
    count += 1;
    if (count >= 32) break;
  }
  return count > 0 ? out : undefined;
}

function sumTimeByDevice(
  byDevice: Record<string, Partial<Record<StudyTimeCategory, number>>> | undefined
): Partial<Record<StudyTimeCategory, number>> | undefined {
  if (!byDevice) return undefined;
  const totals: Partial<Record<StudyTimeCategory, number>> = {};
  let hasAny = false;
  for (const cat of STUDY_TIME_CATEGORIES) {
    let sum = 0;
    for (const devMap of Object.values(byDevice)) {
      const v = devMap[cat];
      if (typeof v === "number" && Number.isFinite(v) && v > 0) {
        sum += v;
      }
    }
    if (sum > 0) {
      totals[cat] = Math.min(MAX_DAILY_CATEGORY_SECONDS, Math.round(sum));
      hasAny = true;
    }
  }
  return hasAny ? totals : undefined;
}

function normalizeTimeByDevice(
  rec: Pick<StudyCalendarDayRecord, "timeSeconds" | "timeByDevice"> | undefined
): Record<string, Partial<Record<StudyTimeCategory, number>>> | undefined {
  const byDevice: Record<string, Partial<Record<StudyTimeCategory, number>>> = {};
  if (rec?.timeByDevice) {
    for (const [devId, devMap] of Object.entries(rec.timeByDevice)) {
      byDevice[devId] = { ...devMap };
    }
  }
  if (rec?.timeSeconds) {
    const accounted = sumTimeByDevice(byDevice);
    for (const cat of STUDY_TIME_CATEGORIES) {
      const total = rec.timeSeconds[cat] ?? 0;
      const already = accounted?.[cat] ?? 0;
      if (total > already) {
        const diff = total - already;
        byDevice[LEGACY_DEVICE_ID] = {
          ...(byDevice[LEGACY_DEVICE_ID] ?? {}),
          [cat]: Math.min(
            MAX_DAILY_CATEGORY_SECONDS,
            (byDevice[LEGACY_DEVICE_ID]?.[cat] ?? 0) + diff
          ),
        };
      }
    }
  }
  return Object.keys(byDevice).length > 0 ? byDevice : undefined;
}

export function sumStudyTimeSeconds(
  map: Partial<Record<StudyTimeCategory, number>> | undefined
): number {
  if (!map) return 0;
  let total = 0;
  for (const cat of STUDY_TIME_CATEGORIES) {
    const v = map[cat];
    if (typeof v === "number" && Number.isFinite(v) && v > 0) {
      total += v;
    }
  }
  return total;
}

export function formatStudyDuration(totalSeconds: number): string {
  if (!Number.isFinite(totalSeconds) || totalSeconds <= 0) return "0m";
  if (totalSeconds < 60) return "<1m";
  const mins = Math.round(totalSeconds / 60);
  if (mins < 60) return `${mins}m`;
  const hours = Math.floor(mins / 60);
  const rem = mins % 60;
  return rem > 0 ? `${hours}h ${rem}m` : `${hours}h`;
}

export function sanitizeStudyCalendarLog(raw: unknown): StudyCalendarLog {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return {};
  }
  const out: StudyCalendarLog = {};
  for (const [dateKey, val] of Object.entries(raw as Record<string, unknown>)) {
    if (!parseDateKey(dateKey)) continue;
    if (!val || typeof val !== "object" || Array.isArray(val)) continue;
    const obj = val as Record<string, unknown>;

    const effortPoints =
      typeof obj.effortPoints === "number" && Number.isFinite(obj.effortPoints)
        ? Math.max(0, Math.round(obj.effortPoints))
        : 0;
    const cardsReviewed =
      typeof obj.cardsReviewed === "number" && Number.isFinite(obj.cardsReviewed)
        ? Math.max(0, Math.round(obj.cardsReviewed))
        : 0;
    const languages = Array.isArray(obj.languages)
      ? Array.from(new Set(obj.languages.filter(isLanguage)))
      : undefined;
    const dailyGoalReached = obj.dailyGoalReached === true ? true : undefined;
    const graduatedUnitIds = Array.isArray(obj.graduatedUnitIds)
      ? Array.from(
          new Set(
            obj.graduatedUnitIds
              .filter((id): id is string => typeof id === "string")
              .map((id) => id.trim())
              .filter(Boolean)
          )
        )
      : undefined;

    const activitiesMap = new Map<string, StudyCalendarActivityEntry>();
    if (Array.isArray(obj.activities)) {
      for (const rawEntry of obj.activities) {
        const clean = sanitizeActivityEntry(rawEntry);
        if (clean) activitiesMap.set(clean.id, clean);
      }
    }
    const activities =
      activitiesMap.size > 0 ? Array.from(activitiesMap.values()) : undefined;
    const rawTimeSeconds = sanitizeTimeSeconds(obj.timeSeconds);
    const timeByDevice = sanitizeTimeByDevice(obj.timeByDevice);
    const timeSeconds = timeByDevice
      ? sumTimeByDevice(normalizeTimeByDevice({ timeSeconds: rawTimeSeconds, timeByDevice }))
      : rawTimeSeconds;

    let newCards: { regular?: number; classNotes?: number; koreader?: number } | undefined;
    if (obj.newCards && typeof obj.newCards === "object" && !Array.isArray(obj.newCards)) {
      const nc = obj.newCards as Record<string, unknown>;
      const cleanNc: { regular?: number; classNotes?: number; koreader?: number } = {};
      if (typeof nc.regular === "number" && Number.isFinite(nc.regular)) {
        const rounded = Math.round(nc.regular);
        if (rounded > 0) cleanNc.regular = rounded;
      }
      if (typeof nc.classNotes === "number" && Number.isFinite(nc.classNotes)) {
        const rounded = Math.round(nc.classNotes);
        if (rounded > 0) cleanNc.classNotes = rounded;
      }
      if (typeof nc.koreader === "number" && Number.isFinite(nc.koreader)) {
        const rounded = Math.round(nc.koreader);
        if (rounded > 0) cleanNc.koreader = rounded;
      }
      if (Object.keys(cleanNc).length > 0) newCards = cleanNc;
    }

    let newCardIds: { regular?: string[]; classNotes?: string[]; koreader?: string[] } | undefined;
    if (obj.newCardIds && typeof obj.newCardIds === "object" && !Array.isArray(obj.newCardIds)) {
      const rawIds = obj.newCardIds as Record<string, unknown>;
      const cleanBucket = (arr: unknown): string[] | undefined => {
        if (!Array.isArray(arr)) return undefined;
        const set = new Set<string>();
        for (const id of arr) {
          if (typeof id === "string") {
            const trimmed = id.trim();
            if (trimmed) set.add(trimmed);
          }
          if (set.size >= 64) break;
        }
        return set.size > 0 ? Array.from(set) : undefined;
      };
      const regIds = cleanBucket(rawIds.regular);
      const notesIds = cleanBucket(rawIds.classNotes);
      const koIds = cleanBucket(rawIds.koreader);
      const cleanIds: { regular?: string[]; classNotes?: string[]; koreader?: string[] } = {
        ...(regIds ? { regular: regIds } : {}),
        ...(notesIds ? { classNotes: notesIds } : {}),
        ...(koIds ? { koreader: koIds } : {}),
      };
      if (Object.keys(cleanIds).length > 0) {
        newCardIds = cleanIds;
        const reconciledNc: { regular?: number; classNotes?: number; koreader?: number } = {
          ...(newCards ?? {}),
        };
        if (regIds) reconciledNc.regular = Math.max(reconciledNc.regular ?? 0, regIds.length);
        if (notesIds) {
          reconciledNc.classNotes = Math.max(reconciledNc.classNotes ?? 0, notesIds.length);
        }
        if (koIds) reconciledNc.koreader = Math.max(reconciledNc.koreader ?? 0, koIds.length);
        if (Object.keys(reconciledNc).length > 0) newCards = reconciledNc;
      }
    }

    const tripDay = obj.tripDay === true ? true : undefined;
    const autoPausedDay = obj.autoPausedDay === true ? true : undefined;
    const rawDevSec =
      typeof obj.devSeconds === "number" && Number.isFinite(obj.devSeconds) && obj.devSeconds > 0
        ? Math.min(MAX_DAILY_CATEGORY_SECONDS, Math.round(obj.devSeconds))
        : 0;
    const devSeconds = rawDevSec > 0 ? rawDevSec : undefined;

    if (
      effortPoints > 0 ||
      cardsReviewed > 0 ||
      dailyGoalReached ||
      (graduatedUnitIds && graduatedUnitIds.length > 0) ||
      (activities && activities.length > 0) ||
      timeSeconds ||
      newCards ||
      newCardIds ||
      tripDay ||
      autoPausedDay ||
      devSeconds
    ) {
      out[dateKey] = {
        effortPoints,
        cardsReviewed,
        ...(languages && languages.length > 0 ? { languages } : {}),
        ...(dailyGoalReached ? { dailyGoalReached: true } : {}),
        ...(graduatedUnitIds && graduatedUnitIds.length > 0
          ? { graduatedUnitIds }
          : {}),
        ...(activities ? { activities } : {}),
        ...(timeSeconds ? { timeSeconds } : {}),
        ...(timeByDevice ? { timeByDevice } : {}),
        ...(newCards ? { newCards } : {}),
        ...(newCardIds ? { newCardIds } : {}),
        ...(tripDay ? { tripDay: true } : {}),
        ...(autoPausedDay ? { autoPausedDay: true } : {}),
        ...(devSeconds ? { devSeconds } : {}),
      };
    }
  }
  return out;
}

export function mergeStudyCalendarLogs(
  localLog: StudyCalendarLog | undefined,
  cloudLog: StudyCalendarLog | undefined
): StudyCalendarLog {
  const local = sanitizeStudyCalendarLog(localLog);
  const cloud = sanitizeStudyCalendarLog(cloudLog);
  const allDates = new Set([...Object.keys(local), ...Object.keys(cloud)]);
  const merged: StudyCalendarLog = {};

  for (const dateKey of allDates) {
    const a = local[dateKey];
    const b = cloud[dateKey];
    if (!a && b) {
      merged[dateKey] = b;
      continue;
    }
    if (a && !b) {
      merged[dateKey] = a;
      continue;
    }
    if (!a || !b) continue;

    const langSet = new Set<Language>([
      ...(a.languages ?? []),
      ...(b.languages ?? []),
    ]);
    const gradSet = new Set<string>([
      ...(a.graduatedUnitIds ?? []),
      ...(b.graduatedUnitIds ?? []),
    ]);
    const actMap = new Map<string, StudyCalendarActivityEntry>();
    for (const entry of [...(b.activities ?? []), ...(a.activities ?? [])]) {
      const prev = actMap.get(entry.id);
      if (prev) {
        actMap.set(entry.id, {
          ...prev,
          ...entry,
          ...(prev.bookFinished || entry.bookFinished ? { bookFinished: true } : {}),
        });
      } else {
        actMap.set(entry.id, entry);
      }
    }

    // Merge per-device counters via per-device max (CRDT G-Counter), then sum across devices
    const aDevices = normalizeTimeByDevice(a);
    const bDevices = normalizeTimeByDevice(b);
    const allDeviceIds = new Set([
      ...Object.keys(aDevices ?? {}),
      ...Object.keys(bDevices ?? {}),
    ]);
    const mergedByDevice: Record<string, Partial<Record<StudyTimeCategory, number>>> = {};
    for (const devId of allDeviceIds) {
      const devMerged: Partial<Record<StudyTimeCategory, number>> = {};
      let devHasTime = false;
      for (const cat of STUDY_TIME_CATEGORIES) {
        const maxSec = Math.max(
          aDevices?.[devId]?.[cat] ?? 0,
          bDevices?.[devId]?.[cat] ?? 0
        );
        if (maxSec > 0) {
          devMerged[cat] = maxSec;
          devHasTime = true;
        }
      }
      if (devHasTime) {
        mergedByDevice[devId] = devMerged;
      }
    }
    const hasDeviceTime = Object.keys(mergedByDevice).length > 0;
    const mergedTime = hasDeviceTime ? sumTimeByDevice(mergedByDevice) : undefined;
    const keepByDevice =
      hasDeviceTime &&
      (Boolean(a.timeByDevice) || Boolean(b.timeByDevice) || allDeviceIds.size > 1);

    const languages = langSet.size > 0 ? Array.from(langSet) : undefined;
    const graduatedUnitIds = gradSet.size > 0 ? Array.from(gradSet) : undefined;
    const activities = actMap.size > 0 ? Array.from(actMap.values()) : undefined;

    const unionIds = (left?: string[], right?: string[]): string[] | undefined => {
      if (!left?.length && !right?.length) return undefined;
      const set = new Set<string>([...(left ?? []), ...(right ?? [])]);
      const arr = Array.from(set).slice(0, 64);
      return arr.length > 0 ? arr : undefined;
    };
    const mergedRegIds = unionIds(a.newCardIds?.regular, b.newCardIds?.regular);
    const mergedNotesIds = unionIds(a.newCardIds?.classNotes, b.newCardIds?.classNotes);
    const mergedKoIds = unionIds(a.newCardIds?.koreader, b.newCardIds?.koreader);
    const mergedNewCardIds: { regular?: string[]; classNotes?: string[]; koreader?: string[] } = {
      ...(mergedRegIds ? { regular: mergedRegIds } : {}),
      ...(mergedNotesIds ? { classNotes: mergedNotesIds } : {}),
      ...(mergedKoIds ? { koreader: mergedKoIds } : {}),
    };

    const mergedNewCards: { regular?: number; classNotes?: number; koreader?: number } = {};
    const maxReg = Math.max(
      a.newCards?.regular ?? 0,
      b.newCards?.regular ?? 0,
      mergedRegIds?.length ?? 0
    );
    const maxNotes = Math.max(
      a.newCards?.classNotes ?? 0,
      b.newCards?.classNotes ?? 0,
      mergedNotesIds?.length ?? 0
    );
    const maxKo = Math.max(
      a.newCards?.koreader ?? 0,
      b.newCards?.koreader ?? 0,
      mergedKoIds?.length ?? 0
    );
    if (maxReg > 0) mergedNewCards.regular = maxReg;
    if (maxNotes > 0) mergedNewCards.classNotes = maxNotes;
    if (maxKo > 0) mergedNewCards.koreader = maxKo;

    const maxDevSeconds = Math.max(a.devSeconds ?? 0, b.devSeconds ?? 0);

    merged[dateKey] = {
      effortPoints: Math.max(a.effortPoints, b.effortPoints),
      cardsReviewed: Math.max(a.cardsReviewed, b.cardsReviewed),
      ...(languages ? { languages } : {}),
      ...(a.dailyGoalReached || b.dailyGoalReached ? { dailyGoalReached: true } : {}),
      ...(graduatedUnitIds ? { graduatedUnitIds } : {}),
      ...(activities ? { activities } : {}),
      ...(mergedTime ? { timeSeconds: mergedTime } : {}),
      ...(keepByDevice ? { timeByDevice: mergedByDevice } : {}),
      ...(Object.keys(mergedNewCards).length > 0 ? { newCards: mergedNewCards } : {}),
      ...(Object.keys(mergedNewCardIds).length > 0 ? { newCardIds: mergedNewCardIds } : {}),
      ...(a.tripDay || b.tripDay ? { tripDay: true } : {}),
      ...(a.autoPausedDay || b.autoPausedDay ? { autoPausedDay: true } : {}),
      ...(maxDevSeconds > 0 ? { devSeconds: maxDevSeconds } : {}),
    };
  }

  return merged;
}

/**
 * Adds manually tracked admin dev/building seconds onto a calendar study day (separate from study time).
 */
export function recordStudyCalendarDevDuration(
  log: StudyCalendarLog | undefined,
  dateKey: string,
  secondsDelta: number
): StudyCalendarLog {
  const cleanDelta = Math.min(MAX_DEV_SESSION_SECONDS, Math.round(secondsDelta));
  if (
    !parseDateKey(dateKey) ||
    !Number.isFinite(cleanDelta) ||
    cleanDelta < MIN_DEV_SESSION_SECONDS
  ) {
    return sanitizeStudyCalendarLog(log);
  }
  const clean = sanitizeStudyCalendarLog(log);
  const existing = clean[dateKey];
  const nextDevSeconds = Math.min(
    MAX_DAILY_CATEGORY_SECONDS,
    (existing?.devSeconds ?? 0) + cleanDelta
  );
  return {
    ...clean,
    [dateKey]: existing
      ? { ...existing, devSeconds: nextDevSeconds }
      : { effortPoints: 0, cardsReviewed: 0, devSeconds: nextDevSeconds },
  };
}

/**
 * Returns every study date (YYYY-MM-DD, under the 4 AM study-day cutoff) during which
 * Trip mode was active for at least `minDurationMs` (default 1 hour).
 */
export function getTripModeDateKeys(
  startedAtIso: string | null | undefined,
  endedAt: Date = new Date(),
  minDurationMs: number = TRIP_DAY_MIN_MS,
  timeZone?: string
): string[] {
  if (!startedAtIso) return [];
  const startMs = Date.parse(startedAtIso);
  const endMs = endedAt.getTime();
  if (!Number.isFinite(startMs) || !Number.isFinite(endMs)) return [];
  if (endMs - startMs < minDurationMs) return [];

  const dStart = studyDateForTimestamp(new Date(startMs), timeZone);
  const dEnd = studyDateForTimestamp(new Date(endMs), timeZone);

  if (dStart === dEnd) {
    return [dStart];
  }

  const out: string[] = [];
  // First day qualifies iff at least minDurationMs elapsed before the next study day starts.
  if (studyDateForTimestamp(new Date(startMs + minDurationMs - 1), timeZone) === dStart) {
    out.push(dStart);
  }

  // Every strictly intermediate day has ~24h of Trip mode (always >= minDurationMs).
  let cursor = nextIsoDate(dStart);
  let safety = 0;
  while (cursor < dEnd && safety < 400) {
    out.push(cursor);
    cursor = nextIsoDate(cursor);
    safety += 1;
  }

  // Final day qualifies iff at least minDurationMs elapsed after that study day started.
  if (studyDateForTimestamp(new Date(endMs - minDurationMs), timeZone) === dEnd) {
    out.push(dEnd);
  }

  return out;
}

/**
 * Marks all qualifying Trip mode study days (>= 1 hour active) in the calendar log.
 */
export function recordStudyCalendarTripDays(
  log: StudyCalendarLog | undefined,
  startedAtIso: string | null | undefined,
  endedAt: Date = new Date(),
  minDurationMs: number = TRIP_DAY_MIN_MS,
  timeZone?: string
): StudyCalendarLog {
  const clean = sanitizeStudyCalendarLog(log);
  const tripKeys = getTripModeDateKeys(startedAtIso, endedAt, minDurationMs, timeZone);
  if (tripKeys.length === 0) return clean;
  const next: StudyCalendarLog = { ...clean };
  for (const dateKey of tripKeys) {
    const existing = next[dateKey];
    next[dateKey] = existing
      ? { ...existing, tripDay: true }
      : { effortPoints: 0, cardsReviewed: 0, tripDay: true };
  }
  return next;
}

/**
 * Marks zero-review study days compensated by automatic inactivity pause.
 */
export function recordStudyCalendarAutoPausedDays(
  log: StudyCalendarLog | undefined,
  dateKeys: string[]
): StudyCalendarLog {
  const clean = sanitizeStudyCalendarLog(log);
  const validKeys = dateKeys.filter((k) => Boolean(parseDateKey(k)));
  if (validKeys.length === 0) return clean;
  const next: StudyCalendarLog = { ...clean };
  for (const dateKey of validKeys) {
    const existing = next[dateKey];
    next[dateKey] = existing
      ? { ...existing, autoPausedDay: true }
      : { effortPoints: 0, cardsReviewed: 0, autoPausedDay: true };
  }
  return next;
}

/**
 * Clears autoPausedDay markers for the specified dates (used when undoing an automatic pause).
 */
export function clearStudyCalendarAutoPausedDays(
  log: StudyCalendarLog | undefined,
  dateKeys: string[]
): StudyCalendarLog {
  const clean = sanitizeStudyCalendarLog(log);
  if (dateKeys.length === 0) return clean;
  const next: StudyCalendarLog = { ...clean };
  for (const dateKey of dateKeys) {
    const existing = Object.hasOwn(next, dateKey) ? next[dateKey] : undefined;
    if (!existing?.autoPausedDay) continue;
    const { autoPausedDay: _removed, ...rest } = existing;
    void _removed;
    next[dateKey] = rest;
  }
  return sanitizeStudyCalendarLog(next);
}

export function recordStudyCalendarDuration(
  log: StudyCalendarLog | undefined,
  dateKey: string,
  category: StudyTimeCategory,
  secondsDelta: number,
  deviceId: string = LEGACY_DEVICE_ID
): StudyCalendarLog {
  const cleanDelta = Math.round(secondsDelta);
  if (!parseDateKey(dateKey) || !Number.isFinite(cleanDelta) || cleanDelta <= 0) {
    return sanitizeStudyCalendarLog(log);
  }
  const cleanDeviceId = isValidDeviceId(deviceId) ? deviceId : LEGACY_DEVICE_ID;
  const clean = sanitizeStudyCalendarLog(log);
  const existing = clean[dateKey] ?? { effortPoints: 0, cardsReviewed: 0 };
  const nextByDevice = normalizeTimeByDevice(existing) ?? {};
  const prevDevMap = Object.hasOwn(nextByDevice, cleanDeviceId) ? nextByDevice[cleanDeviceId] : {};
  nextByDevice[cleanDeviceId] = {
    ...prevDevMap,
    [category]: Math.min(
      MAX_DAILY_CATEGORY_SECONDS,
      (prevDevMap[category] ?? 0) + cleanDelta
    ),
  };
  const nextTime = sumTimeByDevice(nextByDevice);
  return {
    ...clean,
    [dateKey]: {
      ...existing,
      ...(nextTime ? { timeSeconds: nextTime } : {}),
      timeByDevice: nextByDevice,
    },
  };
}

export function recordStudyCalendarEffort(
  log: StudyCalendarLog | undefined,
  dateKey: string,
  params: {
    effortPoints: number;
    cardsDelta?: number;
    language?: Language;
    dailyGoalReached?: boolean;
    graduatedUnitId?: string;
    newCards?: { regular?: number; classNotes?: number; koreader?: number };
    newCardItem?: { kind: "regular" | "classNotes" | "koreader"; itemId: string };
  }
): StudyCalendarLog {
  if (!parseDateKey(dateKey)) return log ?? {};
  const prev = log?.[dateKey];
  const langSet = new Set<Language>(prev?.languages ?? []);
  if (params.language) langSet.add(params.language);
  const gradSet = new Set<string>(prev?.graduatedUnitIds ?? []);
  if (params.graduatedUnitId) gradSet.add(params.graduatedUnitId);

  const nextNewCardIds: { regular?: string[]; classNotes?: string[]; koreader?: string[] } = {
    ...(prev?.newCardIds?.regular ? { regular: [...prev.newCardIds.regular] } : {}),
    ...(prev?.newCardIds?.classNotes ? { classNotes: [...prev.newCardIds.classNotes] } : {}),
    ...(prev?.newCardIds?.koreader ? { koreader: [...prev.newCardIds.koreader] } : {}),
  };
  if (params.newCardItem) {
    const cleanItemId = params.newCardItem.itemId.trim();
    if (cleanItemId) {
      const bucket = nextNewCardIds[params.newCardItem.kind] ?? [];
      if (!bucket.includes(cleanItemId) && bucket.length < 64) {
        nextNewCardIds[params.newCardItem.kind] = [...bucket, cleanItemId];
      }
    }
  }

  const nextNewCards: { regular?: number; classNotes?: number; koreader?: number } = {
    ...(prev?.newCards ?? {}),
  };
  if (params.newCards) {
    if (typeof params.newCards.regular === "number" && Number.isFinite(params.newCards.regular)) {
      const rounded = Math.round(params.newCards.regular);
      if (rounded > 0) {
        nextNewCards.regular = Math.max(nextNewCards.regular ?? 0, rounded);
      }
    }
    if (
      typeof params.newCards.classNotes === "number" &&
      Number.isFinite(params.newCards.classNotes)
    ) {
      const rounded = Math.round(params.newCards.classNotes);
      if (rounded > 0) {
        nextNewCards.classNotes = Math.max(nextNewCards.classNotes ?? 0, rounded);
      }
    }
    if (
      typeof params.newCards.koreader === "number" &&
      Number.isFinite(params.newCards.koreader)
    ) {
      const rounded = Math.round(params.newCards.koreader);
      if (rounded > 0) {
        nextNewCards.koreader = Math.max(nextNewCards.koreader ?? 0, rounded);
      }
    }
  }
  if (nextNewCardIds.regular?.length) {
    nextNewCards.regular = Math.max(nextNewCards.regular ?? 0, nextNewCardIds.regular.length);
  }
  if (nextNewCardIds.classNotes?.length) {
    nextNewCards.classNotes = Math.max(
      nextNewCards.classNotes ?? 0,
      nextNewCardIds.classNotes.length
    );
  }
  if (nextNewCardIds.koreader?.length) {
    nextNewCards.koreader = Math.max(nextNewCards.koreader ?? 0, nextNewCardIds.koreader.length);
  }

  const safeEffort = Number.isFinite(params.effortPoints) ? Math.round(params.effortPoints) : 0;
  const safeCardsDelta =
    typeof params.cardsDelta === "number" && Number.isFinite(params.cardsDelta)
      ? Math.round(params.cardsDelta)
      : 0;

  const nextDay: StudyCalendarDayRecord = {
    effortPoints: Math.max(prev?.effortPoints ?? 0, safeEffort),
    cardsReviewed: Math.max(0, (prev?.cardsReviewed ?? 0) + safeCardsDelta),
    ...(langSet.size > 0 ? { languages: Array.from(langSet) } : {}),
    ...(prev?.dailyGoalReached || params.dailyGoalReached
      ? { dailyGoalReached: true }
      : {}),
    ...(gradSet.size > 0 ? { graduatedUnitIds: Array.from(gradSet) } : {}),
    ...(prev?.activities && prev.activities.length > 0
      ? { activities: prev.activities }
      : {}),
    ...(prev?.timeSeconds && Object.keys(prev.timeSeconds).length > 0
      ? { timeSeconds: prev.timeSeconds }
      : {}),
    ...(prev?.timeByDevice && Object.keys(prev.timeByDevice).length > 0
      ? { timeByDevice: prev.timeByDevice }
      : {}),
    ...(Object.keys(nextNewCards).length > 0 ? { newCards: nextNewCards } : {}),
    ...(Object.keys(nextNewCardIds).length > 0 ? { newCardIds: nextNewCardIds } : {}),
    ...(prev?.tripDay ? { tripDay: true } : {}),
    ...(prev?.autoPausedDay ? { autoPausedDay: true } : {}),
    ...(prev?.devSeconds && prev.devSeconds > 0 ? { devSeconds: prev.devSeconds } : {}),
  };

  // Prune newCardIds older than 7 days so study_calendar JSONB stays compact over time.
  const baseLog: StudyCalendarLog = {};
  const parsedCurrent = parseDateKey(dateKey);
  const currentDateMs = parsedCurrent
    ? Date.UTC(parsedCurrent.year, parsedCurrent.monthIndex, parsedCurrent.day)
    : 0;
  const pruneBeforeMs = currentDateMs - 7 * 24 * 60 * 60 * 1000;
  for (const [k, rec] of Object.entries(log ?? {})) {
    if (k === dateKey) continue;
    if (rec?.newCardIds) {
      const parsedK = parseDateKey(k);
      const kMs = parsedK ? Date.UTC(parsedK.year, parsedK.monthIndex, parsedK.day) : 0;
      if (kMs > 0 && kMs < pruneBeforeMs) {
        const rest = { ...rec };
        delete rest.newCardIds;
        baseLog[k] = rest;
        continue;
      }
    }
    baseLog[k] = rec;
  }

  return {
    ...baseLog,
    [dateKey]: nextDay,
  };
}

export function recordStudyCalendarActivity(
  log: StudyCalendarLog | undefined,
  dateKey: string,
  entry: StudyCalendarActivityEntry
): StudyCalendarLog {
  if (!parseDateKey(dateKey)) return log ?? {};
  const clean = sanitizeActivityEntry(entry);
  if (!clean) return log ?? {};

  const prev = log?.[dateKey];
  const langSet = new Set<Language>(prev?.languages ?? []);
  langSet.add(clean.language);

  const nextActivities = [...(prev?.activities ?? [])];
  const existingIdx = nextActivities.findIndex((a) => a.id === clean.id);
  if (existingIdx >= 0) {
    const existing = nextActivities[existingIdx];
    nextActivities[existingIdx] = {
      ...existing,
      ...clean,
      ...(existing.bookFinished || clean.bookFinished ? { bookFinished: true } : {}),
    };
  } else {
    nextActivities.push(clean);
  }

  return {
    ...(log ?? {}),
    [dateKey]: {
      effortPoints: prev?.effortPoints ?? 0,
      cardsReviewed: prev?.cardsReviewed ?? 0,
      languages: Array.from(langSet),
      ...(prev?.dailyGoalReached ? { dailyGoalReached: true } : {}),
      ...(prev?.graduatedUnitIds && prev.graduatedUnitIds.length > 0
        ? { graduatedUnitIds: prev.graduatedUnitIds }
        : {}),
      ...(prev?.timeSeconds && Object.keys(prev.timeSeconds).length > 0
        ? { timeSeconds: prev.timeSeconds }
        : {}),
      ...(prev?.timeByDevice && Object.keys(prev.timeByDevice).length > 0
        ? { timeByDevice: prev.timeByDevice }
        : {}),
      ...(prev?.newCards && Object.keys(prev.newCards).length > 0
        ? { newCards: prev.newCards }
        : {}),
      ...(prev?.newCardIds && Object.keys(prev.newCardIds).length > 0
        ? { newCardIds: prev.newCardIds }
        : {}),
      ...(prev?.tripDay ? { tripDay: true } : {}),
      ...(prev?.autoPausedDay ? { autoPausedDay: true } : {}),
      ...(prev?.devSeconds && prev.devSeconds > 0 ? { devSeconds: prev.devSeconds } : {}),
      activities: nextActivities,
    },
  };
}

export function removeStudyCalendarActivity(
  log: StudyCalendarLog | undefined,
  dateKey: string,
  entryId: string
): StudyCalendarLog {
  if (!log || !log[dateKey]) return log ?? {};
  const prev = log[dateKey];
  const filtered = (prev.activities ?? []).filter(
    (a) => a.id !== entryId && !a.id.startsWith(`${entryId}:ch:`)
  );
  if (filtered.length === (prev.activities ?? []).length) return log;

  const next = { ...log };
  const hasNewCards = Boolean(
    prev.newCards &&
      ((prev.newCards.regular ?? 0) > 0 ||
        (prev.newCards.classNotes ?? 0) > 0 ||
        (prev.newCards.koreader ?? 0) > 0)
  );
  const hasNewCardIds = Boolean(
    prev.newCardIds &&
      ((prev.newCardIds.regular?.length ?? 0) > 0 ||
        (prev.newCardIds.classNotes?.length ?? 0) > 0 ||
        (prev.newCardIds.koreader?.length ?? 0) > 0)
  );
  const hasTimeByDevice = Boolean(
    prev.timeByDevice && Object.keys(prev.timeByDevice).length > 0
  );
  if (
    filtered.length === 0 &&
    prev.effortPoints <= 0 &&
    prev.cardsReviewed <= 0 &&
    !prev.dailyGoalReached &&
    (!prev.graduatedUnitIds || prev.graduatedUnitIds.length === 0) &&
    (!prev.timeSeconds || Object.keys(prev.timeSeconds).length === 0) &&
    !hasNewCards &&
    !hasNewCardIds &&
    !hasTimeByDevice &&
    !prev.tripDay &&
    !prev.autoPausedDay &&
    !(prev.devSeconds && prev.devSeconds > 0)
  ) {
    delete next[dateKey];
    return next;
  }

  const noOtherLanguageSources =
    prev.effortPoints <= 0 &&
    prev.cardsReviewed <= 0 &&
    (!prev.graduatedUnitIds || prev.graduatedUnitIds.length === 0);
  const recomputedLanguages = noOtherLanguageSources
    ? Array.from(new Set(filtered.map((a) => a.language)))
    : prev.languages;
  next[dateKey] = {
    ...prev,
    ...(filtered.length > 0 ? { activities: filtered } : { activities: undefined }),
    ...(recomputedLanguages && recomputedLanguages.length > 0
      ? { languages: recomputedLanguages }
      : { languages: undefined }),
  };
  return next;
}

export function applyStudyCalendarDelta(
  log: StudyCalendarLog | undefined,
  delta: {
    date: string;
    removeActivityId?: string;
    removeGraduatedUnitId?: string;
    setDailyGoalReached?: boolean;
    revertRep?: {
      effortDelta: number;
      cardsDelta: number;
      newCardKind?: "regular" | "classNotes" | "koreader";
      itemId?: string;
    };
  }
): StudyCalendarLog {
  let next = sanitizeStudyCalendarLog(log);
  if (!parseDateKey(delta.date)) return next;
  if (delta.removeActivityId) {
    next = removeStudyCalendarActivity(next, delta.date, delta.removeActivityId);
  }
  const existing = next[delta.date];
  if (
    existing &&
    (delta.revertRep ||
      delta.setDailyGoalReached !== undefined ||
      delta.removeGraduatedUnitId)
  ) {
    const updated: StudyCalendarDayRecord = { ...existing };
    if (delta.revertRep) {
      const effortSub =
        Number.isFinite(delta.revertRep.effortDelta) && delta.revertRep.effortDelta > 0
          ? Math.round(delta.revertRep.effortDelta)
          : 0;
      const cardsSub =
        Number.isFinite(delta.revertRep.cardsDelta) && delta.revertRep.cardsDelta > 0
          ? Math.round(delta.revertRep.cardsDelta)
          : 0;
      updated.effortPoints = Math.max(0, updated.effortPoints - effortSub);
      updated.cardsReviewed = Math.max(0, updated.cardsReviewed - cardsSub);
      if (delta.revertRep.newCardKind) {
        const kind = delta.revertRep.newCardKind;
        const removeId = delta.revertRep.itemId?.trim();
        let nextCount: number | undefined;
        if (updated.newCards) {
          const nextNc = { ...updated.newCards };
          const prevCount = nextNc[kind] ?? 0;
          if (prevCount <= 1) {
            delete nextNc[kind];
            nextCount = 0;
          } else {
            nextNc[kind] = prevCount - 1;
            nextCount = prevCount - 1;
          }
          updated.newCards = Object.keys(nextNc).length > 0 ? nextNc : undefined;
        }
        if (updated.newCardIds?.[kind]?.length) {
          const remaining = removeId
            ? updated.newCardIds[kind]!.filter((id) => id !== removeId)
            : nextCount !== undefined && updated.newCardIds[kind]!.length > nextCount
              ? updated.newCardIds[kind]!.slice(0, nextCount)
              : updated.newCardIds[kind]!;
          const nextIds = { ...updated.newCardIds };
          if (remaining.length > 0) {
            nextIds[kind] = remaining;
          } else {
            delete nextIds[kind];
          }
          updated.newCardIds = Object.keys(nextIds).length > 0 ? nextIds : undefined;
        }
      }
    }
    if (delta.removeGraduatedUnitId && updated.graduatedUnitIds?.length) {
      const remainingGrad = updated.graduatedUnitIds.filter(
        (id) => id !== delta.removeGraduatedUnitId
      );
      if (remainingGrad.length > 0) {
        updated.graduatedUnitIds = remainingGrad;
      } else {
        delete updated.graduatedUnitIds;
      }
    }
    if (delta.setDailyGoalReached === false) {
      delete updated.dailyGoalReached;
    } else if (delta.setDailyGoalReached === true) {
      updated.dailyGoalReached = true;
    }
    next = sanitizeStudyCalendarLog({ ...next, [delta.date]: updated });
  }
  return next;
}

function formatReadActivityLabel(
  entry: StudyCalendarActivityEntry,
  locale: UiLocale
): string {
  const isPt = locale === "pt";
  if (entry.chapterNumber !== undefined) {
    const suffix = entry.bookFinished
      ? isPt
        ? `Cap. ${entry.chapterNumber}, livro concluído`
        : `Ch. ${entry.chapterNumber}, book finished`
      : isPt
        ? `Cap. ${entry.chapterNumber}`
        : `Ch. ${entry.chapterNumber}`;
    return `${entry.title} (${suffix})`;
  }
  return entry.title;
}

function trimLabel(raw: string, maxLen = 76): string {
  const cleaned = raw.replace(/\s+/g, " ").trim();
  if (cleaned.length <= maxLen) return cleaned;
  return `${cleaned.slice(0, maxLen - 1).trimEnd()}…`;
}

/**
 * Build a complete date-keyed calendar map combining persisted StudyCalendarLog,
 * live dailyEffort, gardenBlooms, compositions (Essays and Chats), and review timestamps.
 */
export function buildStudyCalendarMap(params: {
  state: NookStoreState;
  langFilter: LanguageFilter;
  locale: UiLocale;
  now?: Date;
}): Map<string, ResolvedCalendarDay> {
  const { state, langFilter, locale } = params;
  const now = params.now ?? new Date();
  const isPt = locale === "pt";
  const map = new Map<string, ResolvedCalendarDay>();

  const ensureDay = (dateKey: string): ResolvedCalendarDay => {
    let day = map.get(dateKey);
    if (!day) {
      day = {
        dateKey,
        effortPoints: 0,
        cardsReviewed: 0,
        dailyGoalReached: false,
        items: [],
        timeSeconds: {},
        totalStudySeconds: 0,
      };
      map.set(dateKey, day);
    }
    return day;
  };

  // 1. Persisted studyCalendar log (daily effort, cards, reads, watched videos, active time)
  const todayKey = resolveEffectiveStudyDate(state.dailyEffort, now);
  const storedLog = sanitizeStudyCalendarLog(state.settings.studyCalendar);
  for (const [dateKey, rec] of Object.entries(storedLog)) {
    const matchesLang =
      langFilter === "ALL" ||
      !rec.languages ||
      rec.languages.length === 0 ||
      rec.languages.includes(langFilter);

    const matchingActivities = (rec.activities ?? []).filter(
      (a) => langFilter === "ALL" || a.language === langFilter
    );

    if (
      !matchesLang &&
      matchingActivities.length === 0 &&
      !rec.tripDay &&
      !rec.autoPausedDay &&
      !rec.devSeconds
    ) {
      continue;
    }

    const day = ensureDay(dateKey);
    if (rec.tripDay) {
      day.tripDay = true;
    }
    if (rec.autoPausedDay) {
      day.autoPausedDay = true;
    }
    if (rec.devSeconds && rec.devSeconds > 0) {
      day.devSeconds = Math.max(day.devSeconds ?? 0, rec.devSeconds);
    }
    if (matchesLang) {
      day.effortPoints = Math.max(day.effortPoints, rec.effortPoints);
      day.cardsReviewed = Math.max(day.cardsReviewed, rec.cardsReviewed);
      if (
        rec.dailyGoalReached ||
        (dateKey !== todayKey && rec.effortPoints >= DAILY_EFFORT_TARGET)
      ) {
        day.dailyGoalReached = true;
      }
      if (rec.timeSeconds) {
        for (const cat of STUDY_TIME_CATEGORIES) {
          const sec = rec.timeSeconds[cat];
          if (typeof sec === "number" && sec > 0) {
            day.timeSeconds[cat] = Math.max(day.timeSeconds[cat] ?? 0, sec);
          }
        }
        day.totalStudySeconds = sumStudyTimeSeconds(day.timeSeconds);
      }
    }

    for (const act of matchingActivities) {
      let targetId: string | undefined;
      let chapterNumber = act.chapterNumber;
      if (act.kind === "watch") {
        targetId = act.id.startsWith("watch:") ? act.id.slice("watch:".length).trim() : act.id;
      } else if (act.kind === "read") {
        const chapterMatch = /^read:(.+?):ch:(\d+)$/.exec(act.id);
        if (chapterMatch) {
          targetId = chapterMatch[1].trim();
          if (chapterNumber === undefined) {
            const parsedIdx = Number(chapterMatch[2]);
            if (Number.isInteger(parsedIdx) && parsedIdx >= 0) {
              chapterNumber = parsedIdx + 1;
            }
          }
        } else {
          targetId = act.id.startsWith("read:") ? act.id.slice("read:".length).trim() : act.id;
        }
      }
      day.items.push({
        id: act.id,
        type: act.kind,
        language: act.language,
        text:
          act.kind === "read"
            ? formatReadActivityLabel(act, locale)
            : trimLabel(act.title),
        ...(targetId ? { targetId } : {}),
        ...(chapterNumber !== undefined ? { chapterNumber } : {}),
      });
    }
  }

  // 2. Live today effort from state.dailyEffort
  const todayLogRecord = storedLog[todayKey];
  const todayMatchesFilter =
    langFilter === "ALL" ||
    !todayLogRecord?.languages ||
    todayLogRecord.languages.length === 0 ||
    todayLogRecord.languages.includes(langFilter);
  if (
    todayMatchesFilter &&
    state.dailyEffort.studyDate === todayKey &&
    (state.dailyEffort.effortPoints > 0 || state.dailyEffort.dailyStageAwarded)
  ) {
    const day = ensureDay(todayKey);
    day.effortPoints = Math.max(day.effortPoints, state.dailyEffort.effortPoints);
    if (state.dailyEffort.dailyStageAwarded) {
      day.dailyGoalReached = true;
    }
  }

  // 3. Plant Full Blooms from state.gardenBlooms
  for (const bloom of state.gardenBlooms) {
    if (langFilter !== "ALL" && bloom.language !== langFilter) continue;
    const ts = new Date(bloom.bloomedAt);
    if (Number.isNaN(ts.getTime())) continue;
    const dateKey = studyDateForTimestamp(ts);
    const day = ensureDay(dateKey);
    const speciesName = getLocalizedSpeciesName(bloom.speciesId, locale, 1);
    day.items.push({
      id: `bloom:${bloom.id}`,
      type: "bloom",
      language: bloom.language,
      text: isPt
        ? `${speciesName} floresceu`
        : `${speciesName} reached Full Bloom`,
      targetId: bloom.speciesId,
    });
  }

  // 4. Essays and Monologues from state.compositions
  for (const comp of state.compositions) {
    if (langFilter !== "ALL" && comp.language !== langFilter) continue;
    const ts = new Date(comp.createdAt);
    if (Number.isNaN(ts.getTime())) continue;
    const dateKey = studyDateForTimestamp(ts);
    const isSpeak = comp.prompt.startsWith(SPEAK_PROMPT_PREFIX);
    const isChat = isSpeak || comp.prompt.startsWith(CHAT_PREFIX);
    if (isChat) {
      if (!isCompletedChatEntry(comp)) continue;
      const day = ensureDay(dateKey);
      const prefixLen = isSpeak ? SPEAK_PROMPT_PREFIX.length : CHAT_PREFIX.length;
      const topic = trimLabel(stripRubyBrackets(comp.prompt.slice(prefixLen)), 64);
      day.items.push({
        id: `chat:${comp.id}`,
        type: "chat",
        language: comp.language,
        text: topic
          ? isPt
            ? `Fala: ${topic}`
            : `Speaking: ${topic}`
          : isPt
            ? "Prática de fala concluída"
            : "Speaking completed",
        targetId: comp.id,
      });
    } else {
      const day = ensureDay(dateKey);
      const snippet = trimLabel(comp.prompt, 64);
      day.items.push({
        id: `essay:${comp.id}`,
        type: "essay",
        language: comp.language,
        text: snippet
          ? isPt
            ? `Redação: ${snippet}`
            : `Essay: ${snippet}`
          : isPt
            ? "Redação corrigida"
            : "Essay graded",
        targetId: comp.id,
      });
    }
  }

  // 5. Historical card-review dates from reviewStates (so past review days show light shade)
  if (langFilter === "ALL") {
    for (const rev of Object.values(state.reviewStates)) {
      const rawLast = rev.fsrsCard?.last_review;
      if (!rawLast) continue;
      const ts = new Date(rawLast);
      if (Number.isNaN(ts.getTime())) continue;
      const dateKey = studyDateForTimestamp(ts);
      const day = ensureDay(dateKey);
      if (day.effortPoints === 0 && day.cardsReviewed === 0) {
        day.cardsReviewed = 1;
      }
    }
  }

  // 6. Active Trip mode session (mark days where Trip mode has been active >= 1 hour)
  if (state.settings.tripModeStartedAt) {
    for (const dateKey of getTripModeDateKeys(state.settings.tripModeStartedAt, now)) {
      ensureDay(dateKey).tripDay = true;
    }
  }

  // 7. Live running admin Dev timer session (separate from study time, discarded after 60m away)
  if (state.settings.devTimerStartedAt) {
    const startMs = Date.parse(state.settings.devTimerStartedAt);
    if (Number.isFinite(startMs)) {
      const rawElapsedSec = Math.max(0, Math.round((now.getTime() - startMs) / 1000));
      if (
        rawElapsedSec >= MIN_DEV_SESSION_SECONDS &&
        rawElapsedSec <= DEV_AWAY_TIMEOUT_SECONDS
      ) {
        const liveSec = Math.min(MAX_DEV_SESSION_SECONDS, rawElapsedSec);
        const day = ensureDay(todayKey);
        day.devSeconds = Math.min(
          MAX_DAILY_CATEGORY_SECONDS,
          (day.devSeconds ?? 0) + liveSec
        );
      }
    }
  }

  // Sort items within each day in canonical icon order
  const orderIndex = (type: CalendarActivityType) => ICON_ORDER.indexOf(type);
  for (const day of map.values()) {
    day.items.sort((a, b) => orderIndex(a.type) - orderIndex(b.type));
  }

  return map;
}

export function isCalendarDayActive(day: ResolvedCalendarDay | undefined): boolean {
  if (!day) return false;
  return (
    day.effortPoints > 0 ||
    day.cardsReviewed > 0 ||
    day.dailyGoalReached ||
    day.items.length > 0
  );
}

export interface CalendarNavigationBounds {
  minYear: number;
  minMonthIndex: number;
  maxYear: number;
}

/**
 * Resolve navigable calendar bounds from the user's earliest logged activity:
 * - minYear / minMonthIndex: earliest year and 0-based month with any logged entry
 *   (falls back to currentYear / currentMonthIndex when no earlier entry exists)
 * - maxYear: currentYear
 */
export function getCalendarNavigationBounds(
  daysMap: Map<string, ResolvedCalendarDay>,
  currentYear: number,
  currentMonthIndex: number
): CalendarNavigationBounds {
  const clampedCurrentMonth = Math.min(11, Math.max(0, Math.trunc(currentMonthIndex)));
  let minYear = currentYear;
  let minMonthIndex = clampedCurrentMonth;
  for (const [dateKey, day] of daysMap.entries()) {
    const hasLoggedEntry =
      isCalendarDayActive(day) ||
      day.totalStudySeconds > 0 ||
      Boolean(day.tripDay) ||
      Boolean(day.autoPausedDay) ||
      (day.devSeconds ?? 0) > 0;
    if (!hasLoggedEntry) continue;
    const parsed = parseDateKey(dateKey);
    if (
      parsed &&
      (parsed.year < minYear ||
        (parsed.year === minYear && parsed.monthIndex < minMonthIndex))
    ) {
      minYear = parsed.year;
      minMonthIndex = parsed.monthIndex;
    }
  }
  return {
    minYear,
    minMonthIndex,
    maxYear: currentYear,
  };
}

/**
 * Returns true when (year, monthIndex) is strictly before the user's first month on Nook.
 */
export function isBeforeCalendarStartMonth(
  year: number,
  monthIndex: number,
  bounds: Pick<CalendarNavigationBounds, "minYear" | "minMonthIndex">
): boolean {
  return (
    year < bounds.minYear ||
    (year === bounds.minYear && monthIndex < bounds.minMonthIndex)
  );
}

/**
 * Resolve navigable calendar year bounds:
 * - minYear: earliest year with any logged calendar entry (or currentYear if none)
 * - maxYear: currentYear
 */
export function getCalendarYearBounds(
  daysMap: Map<string, ResolvedCalendarDay>,
  currentYear: number
): { minYear: number; maxYear: number } {
  const { minYear, maxYear } = getCalendarNavigationBounds(daysMap, currentYear, 0);
  return {
    minYear,
    maxYear,
  };
}

/**
 * Sage heatmap intensity level (0 = none, 1 = light, 2 = medium, 3 = full daily goal or bloom).
 */
export function getCalendarDayLevel(
  day: ResolvedCalendarDay | undefined
): 0 | 1 | 2 | 3 {
  if (!day || !isCalendarDayActive(day)) return 0;
  if (
    day.dailyGoalReached ||
    day.items.some((i) => i.type === "bloom")
  ) {
    return 3;
  }
  if (day.effortPoints >= DAILY_EFFORT_TARGET / 2 || day.items.length >= 2) {
    return 2;
  }
  return 1;
}

/**
 * Unique activity icon types present on a day, in consistent canonical order.
 */
export function getOrderedDayIcons(
  day: ResolvedCalendarDay | undefined
): CalendarActivityType[] {
  if (!day || day.items.length === 0) return [];
  const present = new Set(day.items.map((i) => i.type));
  return ICON_ORDER.filter((type) => present.has(type));
}

/**
 * Bottom-anchored icon stacking:
 * - 1 to 3 icons: single bottom row
 * - 4 icons: 1 overflow icon on top (right-aligned in UI), 3 on bottom
 * - 5 icons: 2 overflow icons on top (right-aligned in UI), 3 on bottom
 */
export function splitBottomAnchoredIcons(icons: CalendarActivityType[]): {
  topRow: CalendarActivityType[];
  bottomRow: CalendarActivityType[];
} {
  if (icons.length <= 3) {
    return { topRow: [], bottomRow: icons };
  }
  const splitAt = icons.length - 3;
  return {
    topRow: icons.slice(0, splitAt),
    bottomRow: icons.slice(splitAt),
  };
}

export function summarizeCalendarRange(
  daysMap: Map<string, ResolvedCalendarDay>,
  dateKeys: string[]
): CalendarRangeSummary {
  const counts: Record<CalendarActivityType, number> = {
    bloom: 0,
    essay: 0,
    chat: 0,
    read: 0,
    watch: 0,
  };
  let activeDays = 0;

  for (const key of dateKeys) {
    const day = daysMap.get(key);
    if (!day || !isCalendarDayActive(day)) continue;
    activeDays += 1;
    for (const item of day.items) {
      counts[item.type] += 1;
    }
  }

  return {
    activeDays,
    counts,
    activitiesTotal: counts.essay + counts.chat + counts.read + counts.watch,
  };
}

export function summarizeCalendarTimeRange(
  daysMap: Map<string, ResolvedCalendarDay>,
  dateKeys: string[]
): CalendarTimeRangeSummary {
  let totalStudySeconds = 0;
  let studyDaysWithTime = 0;
  let totalDevSeconds = 0;
  let devDaysWithTime = 0;
  const categorySeconds: Partial<Record<StudyTimeCategory, number>> = {};

  for (const key of dateKeys) {
    const day = daysMap.get(key);
    if (!day) continue;

    if (day.totalStudySeconds >= 1) {
      totalStudySeconds += day.totalStudySeconds;
      studyDaysWithTime += 1;
      for (const cat of STUDY_TIME_CATEGORIES) {
        const secs = day.timeSeconds[cat] ?? 0;
        if (secs >= 1) {
          categorySeconds[cat] = (categorySeconds[cat] ?? 0) + secs;
        }
      }
    }

    const devSecs = day.devSeconds ?? 0;
    if (devSecs >= 1) {
      totalDevSeconds += devSecs;
      devDaysWithTime += 1;
    }
  }

  return {
    totalStudySeconds,
    studyDaysWithTime,
    avgStudySecondsPerDay:
      studyDaysWithTime > 0 ? Math.round(totalStudySeconds / studyDaysWithTime) : 0,
    categorySeconds,
    totalDevSeconds,
    devDaysWithTime,
    avgDevSecondsPerDay:
      devDaysWithTime > 0 ? Math.round(totalDevSeconds / devDaysWithTime) : 0,
  };
}

export function formatDateKey(year: number, monthIndex: number, day: number): string {
  return `${year}-${String(monthIndex + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

export function parseDateKey(
  dateKey: string
): { year: number; monthIndex: number; day: number } | null {
  if (!DATE_KEY_RE.test(dateKey)) return null;
  const [y, m, d] = dateKey.split("-").map(Number);
  if (!y || m < 1 || m > 12 || d < 1 || d > 31) return null;
  const check = new Date(Date.UTC(y, m - 1, d));
  if (
    check.getUTCFullYear() !== y ||
    check.getUTCMonth() !== m - 1 ||
    check.getUTCDate() !== d
  ) {
    return null;
  }
  return { year: y, monthIndex: m - 1, day: d };
}

export function getDaysInMonth(year: number, monthIndex: number): number {
  return new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate();
}

export function getFirstWeekdayOfMonth(year: number, monthIndex: number): number {
  return new Date(Date.UTC(year, monthIndex, 1)).getUTCDay();
}

export function getMonthDateKeys(year: number, monthIndex: number): string[] {
  const total = getDaysInMonth(year, monthIndex);
  const out: string[] = [];
  for (let d = 1; d <= total; d += 1) {
    out.push(formatDateKey(year, monthIndex, d));
  }
  return out;
}

export function getYearDateKeys(year: number): string[] {
  const out: string[] = [];
  for (let m = 0; m < 12; m += 1) {
    out.push(...getMonthDateKeys(year, m));
  }
  return out;
}

export function getLastNDaysKeys(todayKey: string, count: number): string[] {
  const parsed = parseDateKey(todayKey);
  if (!parsed || count <= 0) return [];
  const baseMs = Date.UTC(parsed.year, parsed.monthIndex, parsed.day);
  const out: string[] = [];
  for (let offset = count - 1; offset >= 0; offset -= 1) {
    const dt = new Date(baseMs - offset * 24 * 60 * 60 * 1000);
    out.push(formatDateKey(dt.getUTCFullYear(), dt.getUTCMonth(), dt.getUTCDate()));
  }
  return out;
}

export function formatReadableDateKey(
  dateKey: string,
  locale: UiLocale,
  includeYear: boolean = false
): string {
  const parsed = parseDateKey(dateKey);
  if (!parsed) return dateKey;
  const dt = new Date(Date.UTC(parsed.year, parsed.monthIndex, parsed.day));
  return new Intl.DateTimeFormat(locale === "pt" ? "pt-BR" : "en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    ...(includeYear ? { year: "numeric" } : {}),
    timeZone: "UTC",
  }).format(dt);
}

export function formatMonthTitle(
  year: number,
  monthIndex: number,
  locale: UiLocale
): string {
  const dt = new Date(Date.UTC(year, monthIndex, 1));
  const raw = new Intl.DateTimeFormat(locale === "pt" ? "pt-BR" : "en-US", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(dt);
  return raw.charAt(0).toUpperCase() + raw.slice(1);
}

export function formatShortMonthName(monthIndex: number, locale: UiLocale): string {
  const dt = new Date(Date.UTC(2026, monthIndex, 1));
  const raw = new Intl.DateTimeFormat(locale === "pt" ? "pt-BR" : "en-US", {
    month: "long",
    timeZone: "UTC",
  }).format(dt);
  return raw.charAt(0).toUpperCase() + raw.slice(1);
}

export function formatAbbrevMonthName(monthIndex: number, locale: UiLocale): string {
  const dt = new Date(Date.UTC(2026, monthIndex, 1));
  const raw = new Intl.DateTimeFormat(locale === "pt" ? "pt-BR" : "en-US", {
    month: "short",
    timeZone: "UTC",
  })
    .format(dt)
    .replace(/\.$/, "");
  return raw.charAt(0).toUpperCase() + raw.slice(1);
}

export function formatShortWeekdayForKey(dateKey: string, locale: UiLocale): string {
  const parsed = parseDateKey(dateKey);
  if (!parsed) return "";
  const dt = new Date(Date.UTC(parsed.year, parsed.monthIndex, parsed.day));
  const raw = new Intl.DateTimeFormat(locale === "pt" ? "pt-BR" : "en-US", {
    weekday: "short",
    timeZone: "UTC",
  })
    .format(dt)
    .replace(/\.$/, "");
  return raw.charAt(0).toUpperCase() + raw.slice(1);
}

const GRAMMAR_EXERCISE_TYPES = new Set<StudyItem["exerciseType"]>([
  "nuance",
  "cloze",
  "transform",
  "produce",
]);

function resolveMasteredDateKey(rev: ReviewState): string | null {
  if (rev.masteredAt) return rev.masteredAt;
  if (rev.fsrsCard?.last_review) {
    const ts = new Date(rev.fsrsCard.last_review);
    if (!Number.isNaN(ts.getTime())) {
      return studyDateForTimestamp(ts);
    }
  }
  return null;
}

/**
 * Compute cumulative Mastered counts (strictly 21+ days FSRS interval for Words, Kanji,
 * and textbook Grammar points earned only once 100% of a lesson's grammar cards
 * nuance, cloze, transform, produce are mastered at 21+ days) plus how many crossed
 * into mastery during `periodDateKeys` (selected Month or Year).
 */
export function computeKnownSoFar(params: {
  items: StudyItem[];
  units: CurriculumUnit[];
  reviewStates: Record<string, ReviewState>;
  langFilter: LanguageFilter;
  periodDateKeys: string[];
  aiEnabled?: boolean;
}): KnownSoFarSummary {
  const { items, units, reviewStates, langFilter, periodDateKeys, aiEnabled = true } = params;

  const periodSet = new Set(periodDateKeys);
  const periodStart =
    periodDateKeys.length > 0
      ? periodDateKeys.reduce((min, key) => (key < min ? key : min))
      : null;

  const words = { total: 0, gained: 0 };
  const kanji = { total: 0, gained: 0 };
  const grammarPoints = { total: 0, gained: 0 };
  const unitTrackById = new Map(units.map((u) => [u.id, u.track]));

  const unitGrammarStats = new Map<
    string,
    {
      totalCards: number;
      masteredTotal: number;
      masteredBeforeStart: number;
      masteredInPeriod: number;
    }
  >();

  for (const item of items) {
    if (langFilter !== "ALL" && item.language !== langFilter) continue;
    if (!aiEnabled && isAiOnlyExerciseType(item.exerciseType)) continue;

    if (
      item.exerciseType === "vocab" ||
      item.exerciseType === "kanji_read" ||
      item.exerciseType === "kanji"
    ) {
      if (
        item.exerciseType === "kanji" &&
        (item.unitId.startsWith("kana-") || unitTrackById.get(item.unitId) === "kana")
      ) {
        continue;
      }
      const rev = reviewStates[item.id];
      const interval = rev?.fsrsCard?.scheduled_days ?? 0;
      if (!rev || interval < MASTERED_INTERVAL_DAYS) continue;

      const masteredDateKey = resolveMasteredDateKey(rev);
      const bucket = item.exerciseType === "kanji" ? kanji : words;
      bucket.total += 1;
      if (masteredDateKey && periodSet.has(masteredDateKey)) {
        bucket.gained += 1;
      }
      continue;
    }

    if (GRAMMAR_EXERCISE_TYPES.has(item.exerciseType)) {
      let stats = unitGrammarStats.get(item.unitId);
      if (!stats) {
        stats = {
          totalCards: 0,
          masteredTotal: 0,
          masteredBeforeStart: 0,
          masteredInPeriod: 0,
        };
        unitGrammarStats.set(item.unitId, stats);
      }
      stats.totalCards += 1;

      const rev = reviewStates[item.id];
      const interval = rev?.fsrsCard?.scheduled_days ?? 0;
      if (!rev || interval < MASTERED_INTERVAL_DAYS) continue;

      stats.masteredTotal += 1;
      const masteredDateKey = resolveMasteredDateKey(rev);
      if (masteredDateKey && periodSet.has(masteredDateKey)) {
        stats.masteredInPeriod += 1;
      } else if (
        !masteredDateKey ||
        (periodStart !== null && masteredDateKey < periodStart)
      ) {
        stats.masteredBeforeStart += 1;
      }
    }
  }

  for (const unit of units) {
    if (langFilter !== "ALL" && unit.language !== langFilter) continue;
    const recap = Object.hasOwn(LESSON_RECAPS, unit.id) ? LESSON_RECAPS[unit.id] : undefined;
    const totalUnitPts = recap?.grammarPoints.length ?? 0;
    if (totalUnitPts === 0) continue;

    const stats = unitGrammarStats.get(unit.id);
    if (!stats || stats.totalCards === 0 || stats.masteredTotal < stats.totalCards) {
      continue;
    }

    const earnedBefore =
      stats.masteredBeforeStart === stats.totalCards ? totalUnitPts : 0;
    const earnedThrough =
      stats.masteredBeforeStart + stats.masteredInPeriod === stats.totalCards
        ? totalUnitPts
        : 0;
    const gained = Math.max(0, earnedThrough - earnedBefore);

    grammarPoints.total += totalUnitPts;
    grammarPoints.gained += gained;
  }

  return { words, kanji, grammarPoints };
}
