import { createEmptyCard, fsrs, Rating, State, type Card } from "ts-fsrs";
import { isCounterClozeItem } from "@/data/jp-counters";
import {
  buildDefiItemStatusMap,
  buildLockedDefiItemIdSet,
  getDefiSubLessonCount,
  getDefiSubLessons,
  getUnlockedDefiLessonIndices,
  isDefiUnitId,
} from "./defi-lessons";
import { sanitizeGrammarMistakeTags } from "./grammar-concept-links";
import type {
  CurriculumUnit,
  Language,
  LanguageFilter,
  ReviewState,
  StudyItem,
  UnitStatus,
  WeakSpotEpisode,
  WeakSpotMemory,
} from "@/types/nook";

export const SPRINT_MASTERY_THRESHOLD = 4; // Fixed 4x Right per item to graduate out of Sprint into Maintenance
export const LESSON_ROOTED_THRESHOLD = 2; // 2x Right per item (~1 week class-prep "rooted" stage on Lessons)
export const LEARN_AHEAD_WINDOW_MS = 20 * 60 * 1000; // 20-minute Anki-style learn-ahead for short-term Learning/Relearning cards
export const WEAK_SPOT_ENTER_MISSES = 3; // 3 Maintenance misses -> Recent weak spot
export const WEAK_SPOT_CLEAR_RIGHTS = 3; // 3 consecutive Maintenance Rights -> clears Recent
export const WEAK_SPOT_RECURRING_ENTRIES = 2; // 2 total entries into Recent -> Recurring
export const WEAK_SPOT_RECURRING_CLEAR_RIGHTS = 6; // 6 consecutive Maintenance Rights -> clears Recurring
export const MAX_WEAK_SPOT_HISTORY_EPISODES = 50;

export interface WeakSpotEntry {
  item: StudyItem;
  review: ReviewState;
  isRecent: boolean;
  isRecurring: boolean;
}

const scheduler = fsrs({
  enable_fuzz: true,
  maximum_interval: 365,
  learning_steps: ["1m"],
  relearning_steps: ["10m"],
});

export const NOOK_TIMEZONE = "America/Sao_Paulo";
export const DAY_GRACE_CUTOFF_HOUR_BRT = 4;

const DATE_FMT_CACHE = new Map<string, Intl.DateTimeFormat>();
const HOUR_FMT_CACHE = new Map<string, Intl.DateTimeFormat>();

export function isValidIanaTimezone(tz: unknown): tz is string {
  if (typeof tz !== "string" || !tz.trim()) return false;
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: tz.trim() });
    return true;
  } catch {
    return false;
  }
}

/**
 * Resolve the active IANA timezone:
 * - Explicit `overrideTz` when valid.
 * - Device browser timezone (`Intl.DateTimeFormat().resolvedOptions().timeZone`) on the client.
 * - `NOOK_TIMEZONE` ("America/Sao_Paulo") on SSR/server when no override is supplied.
 */
export function getActiveTimezone(overrideTz?: string): string {
  if (isValidIanaTimezone(overrideTz)) return overrideTz.trim();
  if (typeof window !== "undefined") {
    try {
      const detected = Intl.DateTimeFormat().resolvedOptions().timeZone;
      if (isValidIanaTimezone(detected)) return detected;
    } catch {
      // Fall through to default timezone
    }
  }
  return NOOK_TIMEZONE;
}

function getDateFormatter(timeZone: string): Intl.DateTimeFormat {
  let fmt = DATE_FMT_CACHE.get(timeZone);
  if (!fmt) {
    fmt = new Intl.DateTimeFormat("en-CA", {
      timeZone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    });
    DATE_FMT_CACHE.set(timeZone, fmt);
  }
  return fmt;
}

function getHourFormatter(timeZone: string): Intl.DateTimeFormat {
  let fmt = HOUR_FMT_CACHE.get(timeZone);
  if (!fmt) {
    fmt = new Intl.DateTimeFormat("en-US", {
      timeZone,
      hour: "2-digit",
      hourCycle: "h23",
    });
    HOUR_FMT_CACHE.set(timeZone, fmt);
  }
  return fmt;
}

/** Short display label for a timezone (e.g. "BRT", "JST", "CET", "GMT-3"). */
export function getTimezoneShortLabel(
  now: Date = new Date(),
  timeZone?: string
): string {
  const tz = getActiveTimezone(timeZone);
  try {
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone: tz,
      timeZoneName: "short",
    }).formatToParts(now);
    const label = parts.find((p) => p.type === "timeZoneName")?.value;
    if (label) return label;
  } catch {
    // Ignore formatting errors
  }
  return tz;
}

/**
 * Compute the UTC timestamp (ms) corresponding to 00:00:00 local midnight of `isoDate` (YYYY-MM-DD)
 * in the active (or specified) IANA timezone, without hardcoding a fixed UTC offset.
 */
export function isoDateStartMs(isoDate: string, timeZone?: string): number {
  const [y, m, d] = isoDate.split("-").map(Number);
  if (!y || !m || !d) return Date.now();
  const tz = getActiveTimezone(timeZone);
  const utcMidnightMs = Date.UTC(y, m - 1, d, 0, 0, 0);
  try {
    const formatter = new Intl.DateTimeFormat("en-US", {
      timeZone: tz,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hourCycle: "h23",
    });
    const getOffsetMs = (instantMs: number): number => {
      const parts = formatter.formatToParts(new Date(instantMs));
      const py = Number(parts.find((p) => p.type === "year")?.value ?? y);
      const pm = Number(parts.find((p) => p.type === "month")?.value ?? m);
      const pd = Number(parts.find((p) => p.type === "day")?.value ?? d);
      const rawHour = Number(parts.find((p) => p.type === "hour")?.value ?? 0);
      const ph = rawHour === 24 ? 0 : rawHour;
      const pmin = Number(parts.find((p) => p.type === "minute")?.value ?? 0);
      const psec = Number(parts.find((p) => p.type === "second")?.value ?? 0);
      const wallMs = Date.UTC(py, pm - 1, pd, ph, pmin, psec);
      return wallMs - instantMs;
    };
    const guessMs = utcMidnightMs - getOffsetMs(utcMidnightMs);
    const refinedOffsetMs = getOffsetMs(guessMs);
    let resultMs = utcMidnightMs - refinedOffsetMs;
    if (todayIsoDate(new Date(resultMs), tz) < isoDate) {
      if (todayIsoDate(new Date(guessMs), tz) === isoDate) {
        resultMs = guessMs;
      } else {
        for (let step = 0; step < 16 && todayIsoDate(new Date(resultMs), tz) < isoDate; step += 1) {
          resultMs += 15 * 60 * 1000;
        }
      }
    }
    return resultMs;
  } catch {
    return utcMidnightMs;
  }
}

/** Format a Date as YYYY-MM-DD in the active device timezone (or explicit IANA timezone). */
export function todayIsoDate(now: Date = new Date(), timeZone?: string): string {
  const tz = getActiveTimezone(timeZone);
  const parts = getDateFormatter(tz).formatToParts(now);
  const y = parts.find((p) => p.type === "year")?.value ?? String(now.getUTCFullYear());
  const m =
    parts.find((p) => p.type === "month")?.value ??
    String(now.getUTCMonth() + 1).padStart(2, "0");
  const d =
    parts.find((p) => p.type === "day")?.value ?? String(now.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/** Current hour (0–23) in the active device timezone (or explicit IANA timezone). */
export function getLocalHour(now: Date = new Date(), timeZone?: string): number {
  const tz = getActiveTimezone(timeZone);
  const raw = getHourFormatter(tz).format(now);
  const parsed = Number.parseInt(raw, 10);
  if (Number.isNaN(parsed)) return now.getUTCHours();
  return parsed === 24 ? 0 : parsed;
}

/** Backward-compatible alias for getLocalHour. */
export const getBrasiliaHour = getLocalHour;

/** Yesterday's YYYY-MM-DD in the active device timezone (or explicit IANA timezone). */
export function previousIsoDate(now: Date = new Date(), timeZone?: string): string {
  const [y, m, d] = todayIsoDate(now, timeZone).split("-").map(Number);
  const prevUtc = new Date(Date.UTC(y, m - 1, d - 1));
  const py = prevUtc.getUTCFullYear();
  const pm = String(prevUtc.getUTCMonth() + 1).padStart(2, "0");
  const pd = String(prevUtc.getUTCDate()).padStart(2, "0");
  return `${py}-${pm}-${pd}`;
}

export function nextIsoDate(isoDate: string): string {
  const [y, m, d] = isoDate.split("-").map(Number);
  if (!y || !m || !d) return tomorrowIsoDate();
  const nextUtc = new Date(Date.UTC(y, m - 1, d + 1));
  const ny = nextUtc.getUTCFullYear();
  const nm = String(nextUtc.getUTCMonth() + 1).padStart(2, "0");
  const nd = String(nextUtc.getUTCDate()).padStart(2, "0");
  return `${ny}-${nm}-${nd}`;
}

export function tomorrowIsoDate(now: Date = new Date(), timeZone?: string): string {
  return nextIsoDate(todayIsoDate(now, timeZone));
}

/**
 * Resolve which study date (YYYY-MM-DD) a timestamp belongs to under the 4 AM cutoff.
 * Timestamps between 00:00 and 03:59 local time belong to the previous calendar day.
 */
export function studyDateForTimestamp(date: Date, timeZone?: string): string {
  return getLocalHour(date, timeZone) < DAY_GRACE_CUTOFF_HOUR_BRT
    ? previousIsoDate(date, timeZone)
    : todayIsoDate(date, timeZone);
}

/**
 * True when an FSRS card is due for review now:
 * - Intraday Learning/Relearning cards use exact timestamp comparison (`due <= now`).
 * - Multi-day Review cards roll over by study day (`studyDate(due) <= effectiveStudyDate`),
 *   matching Anki's 4 AM day boundary and syncing with Start tomorrow early / grace window.
 */
export function isCardDueNow(
  card: Card,
  nowMs: number,
  effectiveStudyDate: string,
  timeZone?: string
): boolean {
  if (card.due.getTime() <= nowMs) return true;
  if (card.state === State.Review) {
    return studyDateForTimestamp(card.due, timeZone) <= effectiveStudyDate;
  }
  return false;
}

/**
 * Effective study date (YYYY-MM-DD in local time) with a conditional 00:00–04:00 grace window:
 * - 04:00–23:59 local: always the current calendar date.
 * - 00:00–03:59 local:
 *   - If the previous calendar day was already completed (`dailyStageAwarded`), or today has already started,
 *     the next day starts right at 00:00 local midnight.
 *   - Otherwise, the previous calendar day remains open until 04:00 local so late-night study still finishes yesterday.
 */
export const EARLY_TOMORROW_START_HOUR = 22;

export function resolveEffectiveStudyDate(
  currentDaily?: { studyDate?: string; effortPoints?: number; dailyStageAwarded?: boolean } | null,
  now: Date = new Date(),
  timeZone?: string
): string {
  const calendarToday = todayIsoDate(now, timeZone);
  const hour = getLocalHour(now, timeZone);
  if (hour >= EARLY_TOMORROW_START_HOUR) {
    const calendarTomorrow = tomorrowIsoDate(now, timeZone);
    if (currentDaily?.studyDate === calendarTomorrow) {
      return calendarTomorrow;
    }
  }
  if (hour >= DAY_GRACE_CUTOFF_HOUR_BRT) {
    return calendarToday;
  }

  const calendarYesterday = previousIsoDate(now, timeZone);
  if (currentDaily?.studyDate === calendarToday) {
    return calendarToday;
  }
  if (currentDaily?.studyDate === calendarYesterday && currentDaily.dailyStageAwarded) {
    return calendarToday;
  }
  return calendarYesterday;
}

/**
 * True during the late-evening window (22:00 to 23:59 local time) once today's
 * daily study goal is already complete and the user has not yet started tomorrow.
 */
export function canStartTomorrowEarly(
  currentDaily?: { studyDate?: string; effortPoints?: number; dailyStageAwarded?: boolean } | null,
  now: Date = new Date(),
  timeZone?: string,
  options?: { queueEmpty?: boolean }
): boolean {
  if (getLocalHour(now, timeZone) < EARLY_TOMORROW_START_HOUR) return false;
  const calendarToday = todayIsoDate(now, timeZone);
  const calendarTomorrow = tomorrowIsoDate(now, timeZone);
  if (currentDaily?.studyDate === calendarTomorrow) return false;
  if (options?.queueEmpty) return true;
  if (!currentDaily || currentDaily.studyDate !== calendarToday) return false;
  return Boolean(currentDaily.dailyStageAwarded);
}

export function createInitialReviewState(
  itemId: string,
  options?: { isBacklogTrickle?: boolean; now?: Date }
): ReviewState {
  const now = options?.now ?? new Date();
  return {
    itemId,
    fsrsCard: createEmptyCard(now),
    sprintRightCount: 0,
    isBacklogTrickle: options?.isBacklogTrickle ?? false,
    deferredUntil: null,
    lapseCount: 0,
    lastMissedAt: null,
  };
}

/**
 * Normalize serialized FSRS Card date fields (strings -> Date instances)
 * after hydrating from localStorage or JSONB.
 */
function parseCardDateInput(raw: unknown): Date | null {
  if (raw instanceof Date) {
    return Number.isFinite(raw.getTime()) ? raw : null;
  }
  if (typeof raw === "string") {
    if (!raw.trim()) return null;
    const parsed = new Date(raw);
    return Number.isFinite(parsed.getTime()) ? parsed : null;
  }
  if (typeof raw === "number" && Number.isFinite(raw)) {
    const parsed = new Date(raw);
    return Number.isFinite(parsed.getTime()) ? parsed : null;
  }
  return null;
}

export function hydrateCard(raw: Card): Card {
  const safeRaw: Record<string, unknown> =
    raw && typeof raw === "object" && !Array.isArray(raw)
      ? (raw as unknown as Record<string, unknown>)
      : (createEmptyCard() as unknown as Record<string, unknown>);
  const due = parseCardDateInput(safeRaw.due) ?? new Date();
  const lastReview = parseCardDateInput(safeRaw.last_review) ?? undefined;
  const rawState =
    typeof safeRaw.state === "number" && Number.isFinite(safeRaw.state) ? safeRaw.state : NaN;
  const state: State =
    rawState === State.New ||
    rawState === State.Learning ||
    rawState === State.Review ||
    rawState === State.Relearning
      ? rawState
      : State.New;
  const toNonNegInt = (v: unknown): number =>
    typeof v === "number" && Number.isFinite(v) ? Math.max(0, Math.floor(v)) : 0;
  const reps = toNonNegInt(safeRaw.reps);
  const lapses = toNonNegInt(safeRaw.lapses);
  const scheduledDays = toNonNegInt(safeRaw.scheduled_days);
  const learningSteps = toNonNegInt(safeRaw.learning_steps);
  const rawStability =
    typeof safeRaw.stability === "number" && Number.isFinite(safeRaw.stability)
      ? safeRaw.stability
      : NaN;
  const rawDifficulty =
    typeof safeRaw.difficulty === "number" && Number.isFinite(safeRaw.difficulty)
      ? safeRaw.difficulty
      : NaN;
  const FSRS6_S_MIN = 0.001;
  const allowFreshZeroMemory =
    state === State.New ||
    (state === State.Learning && reps === 0 && rawStability === 0 && rawDifficulty === 0);
  const hasValidMemory =
    Number.isFinite(rawStability) &&
    rawStability >= FSRS6_S_MIN &&
    Number.isFinite(rawDifficulty) &&
    rawDifficulty >= 1 &&
    rawDifficulty <= 10;
  const stability = allowFreshZeroMemory
    ? hasValidMemory
      ? rawStability
      : 0
    : Number.isFinite(rawStability) && rawStability >= FSRS6_S_MIN
      ? rawStability
      : Math.max(1, scheduledDays);
  const difficulty = allowFreshZeroMemory
    ? hasValidMemory
      ? rawDifficulty
      : 0
    : Number.isFinite(rawDifficulty) && rawDifficulty >= 1 && rawDifficulty <= 10
      ? rawDifficulty
      : 5;

  return {
    due,
    ...(lastReview ? { last_review: lastReview } : { last_review: undefined }),
    state,
    stability,
    difficulty,
    reps,
    lapses,
    scheduled_days: scheduledDays,
    learning_steps: learningSteps,
  };
}

function sanitizeWeakSpotHistory(raw: unknown): WeakSpotEpisode[] {
  if (!Array.isArray(raw) || raw.length === 0) return [];
  const episodes: WeakSpotEpisode[] = [];
  for (let i = 0; i < raw.length; i += 1) {
    const entry = raw[i];
    if (!entry || typeof entry !== "object" || Array.isArray(entry)) continue;
    const obj = entry as Record<string, unknown>;
    const enteredAt =
      typeof obj.enteredAt === "string" && obj.enteredAt.trim()
        ? obj.enteredAt.trim()
        : null;
    if (!enteredAt) continue;
    const exitedAt =
      typeof obj.exitedAt === "string" && obj.exitedAt.trim()
        ? obj.exitedAt.trim()
        : null;
    const recurringClearedAt =
      typeof obj.recurringClearedAt === "string" && obj.recurringClearedAt.trim()
        ? obj.recurringClearedAt.trim()
        : undefined;
    const episodeNumber =
      typeof obj.episodeNumber === "number" &&
      Number.isFinite(obj.episodeNumber) &&
      obj.episodeNumber >= 1
        ? Math.floor(obj.episodeNumber)
        : episodes.length + 1;
    const missesInEpisode =
      typeof obj.missesInEpisode === "number" &&
      Number.isFinite(obj.missesInEpisode) &&
      obj.missesInEpisode >= 1
        ? Math.floor(obj.missesInEpisode)
        : WEAK_SPOT_ENTER_MISSES;
    const mistakeTags = sanitizeGrammarMistakeTags(obj.mistakeTags);
    episodes.push({
      enteredAt,
      exitedAt,
      ...(recurringClearedAt ? { recurringClearedAt } : {}),
      recurring: obj.recurring === true,
      episodeNumber,
      missesInEpisode,
      ...(mistakeTags.length > 0 ? { mistakeTags } : {}),
    });
  }
  return episodes.length > MAX_WEAK_SPOT_HISTORY_EPISODES
    ? episodes.slice(-MAX_WEAK_SPOT_HISTORY_EPISODES)
    : episodes;
}

function cloneWeakSpotHistory(history?: WeakSpotEpisode[]): WeakSpotEpisode[] {
  if (!history || history.length === 0) return [];
  return history.map((ep) => ({
    ...ep,
    ...(ep.mistakeTags && ep.mistakeTags.length > 0
      ? { mistakeTags: [...ep.mistakeTags] }
      : {}),
  }));
}

function mergeEpisodeMistakeTags(
  existing?: string[],
  incoming?: string[]
): string[] | undefined {
  const combined = new Set<string>();
  for (const tag of existing ?? []) combined.add(tag);
  for (const tag of incoming ?? []) combined.add(tag);
  return combined.size > 0 ? Array.from(combined) : undefined;
}

function nextLifetimeEpisodeNumber(
  history: WeakSpotEpisode[],
  nextEntryCount: number
): number {
  let maxSeen = 0;
  for (const ep of history) {
    if (ep.episodeNumber > maxSeen) maxSeen = ep.episodeNumber;
  }
  return Math.max(maxSeen + 1, nextEntryCount, history.length + 1);
}

export function sanitizeWeakSpotMemory(raw: unknown): WeakSpotMemory | undefined {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return undefined;
  const obj = raw as Record<string, unknown>;
  const toNonNegInt = (v: unknown): number =>
    typeof v === "number" && Number.isFinite(v) ? Math.max(0, Math.floor(v)) : 0;
  const missCount = toNonNegInt(obj.missCount);
  const entryCount = toNonNegInt(obj.entryCount);
  const rightStreak = toNonNegInt(obj.rightStreak);
  const enteredAt =
    typeof obj.enteredAt === "string" && obj.enteredAt.trim() ? obj.enteredAt.trim() : null;
  const mistakeTags = sanitizeGrammarMistakeTags(obj.mistakeTags);
  const history = sanitizeWeakSpotHistory(obj.history);
  return {
    active: obj.active === true,
    recurring: obj.recurring === true,
    missCount,
    entryCount,
    rightStreak,
    enteredAt,
    ...(mistakeTags.length > 0 ? { mistakeTags } : {}),
    ...(history.length > 0 ? { history } : {}),
  };
}

export function resolveWeakSpotFlags(
  review: ReviewState | undefined,
  unitStatus: UnitStatus
): { isRecent: boolean; isRecurring: boolean } {
  if (!review || unitStatus === "locked") {
    return { isRecent: false, isRecurring: false };
  }
  const cleanWeakSpot = sanitizeWeakSpotMemory(review.weakSpot);
  if (cleanWeakSpot) {
    return {
      isRecent: cleanWeakSpot.active,
      isRecurring: cleanWeakSpot.recurring,
    };
  }
  // Legacy migration: cards reviewed before weakSpot tracking existed only enter
  // if they are already in Maintenance with at least WEAK_SPOT_ENTER_MISSES lapses.
  if (unitStatus === "maintenance" && review.lapseCount >= WEAK_SPOT_ENTER_MISSES) {
    return { isRecent: true, isRecurring: false };
  }
  return { isRecent: false, isRecurring: false };
}

export function updateWeakSpotMemory(
  existing: WeakSpotMemory | undefined,
  legacyLapseCount: number,
  legacyLastMissedAt: string | null,
  isRight: boolean,
  nowIso: string,
  mistakeTags?: string[]
): WeakSpotMemory {
  const cleanExisting = sanitizeWeakSpotMemory(existing);
  const current: WeakSpotMemory = cleanExisting
    ? { ...cleanExisting }
    : legacyLapseCount >= WEAK_SPOT_ENTER_MISSES
      ? {
          active: true,
          recurring: false,
          missCount: 0,
          entryCount: 1,
          rightStreak: 0,
          enteredAt: legacyLastMissedAt,
        }
      : {
          active: false,
          recurring: false,
          missCount: 0,
          entryCount: 0,
          rightStreak: 0,
          enteredAt: null,
        };

  const history = cloneWeakSpotHistory(current.history);
  const withHistory = (list: WeakSpotEpisode[]): { history?: WeakSpotEpisode[] } =>
    list.length > 0
      ? {
          history:
            list.length > MAX_WEAK_SPOT_HISTORY_EPISODES
              ? list.slice(-MAX_WEAK_SPOT_HISTORY_EPISODES)
              : list,
        }
      : {};

  if (isRight) {
    const nextStreak = current.rightStreak + 1;
    let nextActive = current.active;
    let nextRecurring = current.recurring;
    let nextEntryCount = current.entryCount;

    if (nextActive && nextStreak >= WEAK_SPOT_CLEAR_RIGHTS) {
      nextActive = false;
    }
    if (nextRecurring && nextStreak >= WEAK_SPOT_RECURRING_CLEAR_RIGHTS) {
      nextRecurring = false;
      nextEntryCount = 0;
    }
    const nextMissCount =
      !nextActive && nextStreak >= WEAK_SPOT_CLEAR_RIGHTS ? 0 : current.missCount;
    const keepTags =
      (nextActive || nextRecurring) && current.mistakeTags && current.mistakeTags.length > 0
        ? current.mistakeTags
        : undefined;

    // Record exit timestamp when active weak-spot clears
    if (current.active && !nextActive) {
      const last = history[history.length - 1];
      if (last && last.exitedAt === null) {
        last.exitedAt = nowIso;
        if (current.recurring) last.recurring = true;
      } else {
        history.push({
          enteredAt: current.enteredAt ?? legacyLastMissedAt ?? nowIso,
          exitedAt: nowIso,
          recurring: current.recurring,
          episodeNumber: Math.max(1, current.entryCount, history.length + 1),
          missesInEpisode: WEAK_SPOT_ENTER_MISSES,
          ...(current.mistakeTags && current.mistakeTags.length > 0
            ? { mistakeTags: [...current.mistakeTags] }
            : {}),
        });
      }
    }

    // Record recurring-cleared timestamp when recurring status clears
    if (current.recurring && !nextRecurring) {
      const last = history[history.length - 1];
      if (last) {
        last.recurring = true;
        if (last.exitedAt === null) last.exitedAt = nowIso;
        last.recurringClearedAt = nowIso;
      } else {
        history.push({
          enteredAt: current.enteredAt ?? legacyLastMissedAt ?? nowIso,
          exitedAt: nowIso,
          recurringClearedAt: nowIso,
          recurring: true,
          episodeNumber: Math.max(1, current.entryCount, 1),
          missesInEpisode: WEAK_SPOT_ENTER_MISSES,
          ...(current.mistakeTags && current.mistakeTags.length > 0
            ? { mistakeTags: [...current.mistakeTags] }
            : {}),
        });
      }
    }

    return {
      active: nextActive,
      recurring: nextRecurring,
      missCount: nextMissCount,
      entryCount: nextEntryCount,
      rightStreak: nextStreak,
      enteredAt: current.enteredAt ?? null,
      ...(keepTags ? { mistakeTags: keepTags } : {}),
      ...withHistory(history),
    };
  }

  // Maintenance Wrong: refresh mistakeTags strictly to what was missed on this latest attempt
  const cleanNextTags = sanitizeGrammarMistakeTags(mistakeTags);
  const nextTagsField = cleanNextTags.length > 0 ? { mistakeTags: cleanNextTags } : {};

  if (current.active) {
    const last = history[history.length - 1];
    if (last && last.exitedAt === null) {
      last.missesInEpisode += 1;
      last.recurring = last.recurring || current.recurring;
      const mergedTags = mergeEpisodeMistakeTags(last.mistakeTags, cleanNextTags);
      if (mergedTags) last.mistakeTags = mergedTags;
    } else {
      const mergedTags = mergeEpisodeMistakeTags(current.mistakeTags, cleanNextTags);
      history.push({
        enteredAt: current.enteredAt ?? legacyLastMissedAt ?? nowIso,
        exitedAt: null,
        recurring: current.recurring,
        episodeNumber: Math.max(1, current.entryCount, history.length + 1),
        missesInEpisode: WEAK_SPOT_ENTER_MISSES + 1,
        ...(mergedTags ? { mistakeTags: mergedTags } : {}),
      });
    }
    return {
      active: current.active,
      recurring: current.recurring,
      missCount: 0,
      entryCount: current.entryCount,
      rightStreak: 0,
      enteredAt: nowIso,
      ...nextTagsField,
      ...withHistory(history),
    };
  }

  const nextMissCount = current.missCount + 1;
  if (nextMissCount >= WEAK_SPOT_ENTER_MISSES) {
    const nextEntryCount = current.entryCount + 1;
    const nextRecurring = current.recurring || nextEntryCount >= WEAK_SPOT_RECURRING_ENTRIES;
    const last = history[history.length - 1];
    if (last && last.exitedAt === null) {
      last.exitedAt = nowIso;
    }
    history.push({
      enteredAt: nowIso,
      exitedAt: null,
      recurring: nextRecurring,
      episodeNumber: nextLifetimeEpisodeNumber(history, nextEntryCount),
      missesInEpisode: nextMissCount,
      ...(cleanNextTags.length > 0 ? { mistakeTags: cleanNextTags } : {}),
    });
    return {
      active: true,
      recurring: nextRecurring,
      missCount: 0,
      entryCount: nextEntryCount,
      rightStreak: 0,
      enteredAt: nowIso,
      ...nextTagsField,
      ...withHistory(history),
    };
  }

  return {
    active: current.active,
    recurring: current.recurring,
    missCount: nextMissCount,
    entryCount: current.entryCount,
    rightStreak: 0,
    enteredAt: current.enteredAt ?? null,
    ...nextTagsField,
    ...withHistory(history),
  };
}

export const MASTERED_INTERVAL_DAYS = 21;

/**
 * Pure binary FSRS grading: Wrong -> Again, Right -> Good.
 * - Backlog trickle items graded Right on first sight jump 30+ days immediately.
 * - Vocab prep, Sprint, and Maintenance all use pure FSRS intervals; Wrong resets
 *   sprintRightCount to 0 while a card is still below SPRINT_MASTERY_THRESHOLD,
 *   but cards that have already reached 4/4 stay in maintenance on a miss.
 * - Maintenance items update Weak Spots memory under the 3/3/2/6 lifecycle.
 */
export function gradeBinaryReview(
  existing: ReviewState | undefined,
  itemId: string,
  isRight: boolean,
  options?: {
    isBacklogTrickle?: boolean;
    unitStatus?: UnitStatus;
    now?: Date;
    effectiveStudyDate?: string;
    timeZone?: string;
    capMaxIntervalDays?: number;
    mistakeTags?: string[];
  }
): ReviewState {
  const now = options?.now ?? new Date();
  const nowIso = now.toISOString();
  const base =
    existing ??
    createInitialReviewState(itemId, {
      isBacklogTrickle: options?.isBacklogTrickle,
      now,
    });

  const hydrated = hydrateCard(base.fsrsCard);
  const cardForSchedule: Card =
    hydrated.last_review && hydrated.last_review.getTime() > now.getTime()
      ? { ...hydrated, last_review: now }
      : hydrated;
  const rating = isRight ? Rating.Good : Rating.Again;
  const result = scheduler.repeat(cardForSchedule, now);
  const nextCard: Card = { ...result[rating].card };

  const isEffectiveBacklogTrickle =
    options?.isBacklogTrickle !== undefined
      ? options.isBacklogTrickle
      : options?.unitStatus !== undefined
        ? options.unitStatus === "maintenance" && base.isBacklogTrickle
        : base.isBacklogTrickle;

  // First-sight Right on a reverse-chronological backlog trickle item pushes it 30+ days out
  if (isRight && isEffectiveBacklogTrickle && hydrated.reps === 0 && !options?.capMaxIntervalDays) {
    const thirtyTwoDaysMs = 32 * 24 * 60 * 60 * 1000;
    nextCard.scheduled_days = Math.max(nextCard.scheduled_days, 32);
    nextCard.stability = Math.max(nextCard.stability, 32);
    nextCard.due = new Date(now.getTime() + thirtyTwoDaysMs);
  }

  // Optional short interval cap (used while cycling through a Counter Cloze's fixed number set)
  if (
    isRight &&
    typeof options?.capMaxIntervalDays === "number" &&
    options.capMaxIntervalDays > 0
  ) {
    const maxDays = options.capMaxIntervalDays;
    const maxDueMs = now.getTime() + maxDays * 24 * 60 * 60 * 1000;
    if (nextCard.due.getTime() > maxDueMs) {
      nextCard.due = new Date(maxDueMs);
      nextCard.scheduled_days = Math.min(nextCard.scheduled_days, maxDays);
    }
  }

  // When studying tomorrow early (22:00-23:59, effectiveStudyDate === tomorrow),
  // a 1-day FSRS Review interval anchored on today's `now` lands on tomorrow's date,
  // which is <= effectiveStudyDate and would make the card immediately due again twice in a row.
  // Shift such Review due dates forward by 1 day so they land strictly after effectiveStudyDate.
  if (isRight && nextCard.state === State.Review && options?.effectiveStudyDate) {
    const oneDayMs = 24 * 60 * 60 * 1000;
    for (let guard = 0; guard < 2; guard += 1) {
      if (studyDateForTimestamp(nextCard.due, options.timeZone) > options.effectiveStudyDate) {
        break;
      }
      nextCard.due = new Date(nextCard.due.getTime() + oneDayMs);
    }
  }

  const effectiveUnitStatus =
    options?.unitStatus ?? (options?.isBacklogTrickle ? "maintenance" : undefined);

  const nextSprintRightCount = isRight
    ? base.sprintRightCount + 1
    : base.sprintRightCount >= SPRINT_MASTERY_THRESHOLD
      ? base.sprintRightCount
      : 0;

  const nextWeakSpot =
    effectiveUnitStatus === "maintenance"
      ? updateWeakSpotMemory(
          base.weakSpot,
          base.lapseCount,
          base.lastMissedAt,
          isRight,
          nowIso,
          options?.mistakeTags
        )
      : base.weakSpot;

  const existingMasteredAt =
    typeof base.masteredAt === "string" && base.masteredAt.trim()
      ? base.masteredAt.trim()
      : undefined;
  const nextMasteredAt =
    nextCard.scheduled_days >= MASTERED_INTERVAL_DAYS
      ? existingMasteredAt ?? options?.effectiveStudyDate ?? todayIsoDate(now, options?.timeZone)
      : undefined;

  return {
    ...base,
    fsrsCard: nextCard,
    sprintRightCount: nextSprintRightCount,
    isBacklogTrickle: false,
    deferredUntil: null,
    lapseCount: isRight ? base.lapseCount : base.lapseCount + 1,
    lastMissedAt: isRight ? base.lastMissedAt : nowIso,
    masteredAt: nextMasteredAt,
    ...(nextWeakSpot ? { weakSpot: nextWeakSpot } : {}),
  };
}

export function isAiOnlyExerciseType(type: StudyItem["exerciseType"]): boolean {
  return type === "transform" || type === "produce";
}

/**
 * Check whether every eligible item in a Sprint unit has reached fixed mastery.
 * When `aiEnabled` is false, AI-only cards (transform, produce) are excluded so
 * non-AI learners graduate lessons cleanly without hidden blockers.
 */
export function isStudyStreamExcludedType(type: StudyItem["exerciseType"]): boolean {
  // Graded reading moved to Desk -> Read (Short Reads & Mini-Books) so Study stays focused on active recall & faster Sprint graduation.
  return type === "reading";
}

export function isClassNotesStudyItem(item: StudyItem | null | undefined): boolean {
  return Boolean(item && typeof item.id === "string" && item.id.startsWith("doc-"));
}

export function getUnitMasteryStats(
  unitId: string,
  allItems: StudyItem[],
  reviewStates: Record<string, ReviewState>,
  options?: {
    aiEnabled?: boolean;
    defiUnlockedLessons?: Record<string, number[]>;
    vocabOnly?: boolean;
  }
): { mastered: number; rooted: number; total: number; isComplete: boolean } {
  const aiEnabled = options?.aiEnabled ?? true;
  const vocabOnly = options?.vocabOnly ?? false;
  const lockedDefiIds = options?.defiUnlockedLessons
    ? buildLockedDefiItemIdSet(
        allItems,
        { [unitId]: "sprint" },
        options.defiUnlockedLessons
      )
    : null;
  const unitItems = allItems.filter(
    (i) =>
      i.unitId === unitId &&
      !isClassNotesStudyItem(i) &&
      !isStudyStreamExcludedType(i.exerciseType) &&
      (!vocabOnly || i.exerciseType === "vocab") &&
      (aiEnabled || !isAiOnlyExerciseType(i.exerciseType)) &&
      (!lockedDefiIds || !lockedDefiIds.has(i.id))
  );
  const total = unitItems.length;
  if (total === 0) return { mastered: 0, rooted: 0, total: 0, isComplete: false };

  const mastered = unitItems.filter(
    (item) =>
      ((Object.hasOwn(reviewStates, item.id) ? reviewStates[item.id] : undefined)
        ?.sprintRightCount ?? 0) >= SPRINT_MASTERY_THRESHOLD
  ).length;
  const rooted = unitItems.filter(
    (item) =>
      ((Object.hasOwn(reviewStates, item.id) ? reviewStates[item.id] : undefined)
        ?.sprintRightCount ?? 0) >= LESSON_ROOTED_THRESHOLD
  ).length;

  const allSubLessonsUnlocked =
    !isDefiUnitId(unitId) ||
    getUnlockedDefiLessonIndices(unitId, "sprint", options?.defiUnlockedLessons).length >=
      getDefiSubLessonCount(unitId);

  return { mastered, rooted, total, isComplete: allSubLessonsUnlocked && mastered >= total };
}

/**
 * Check Sprint mastery progress for a single Défi sub-lesson (0..3) so each
 * individual grammar-point lesson can graduate to Maintenance on its own.
 */
export function getDefiSubLessonMasteryStats(
  unitId: string,
  lessonIndex: number,
  allItems: StudyItem[],
  reviewStates: Record<string, ReviewState>,
  options?: { aiEnabled?: boolean }
): { mastered: number; total: number; isComplete: boolean } {
  const aiEnabled = options?.aiEnabled ?? true;
  const unitItems = allItems.filter((i) => i.unitId === unitId && !isClassNotesStudyItem(i));
  const sub = getDefiSubLessons(unitId, unitItems).find((s) => s.index === lessonIndex);
  if (!sub) return { mastered: 0, total: 0, isComplete: false };
  const subIdSet = new Set(sub.itemIds);
  const eligible = unitItems.filter(
    (i) =>
      subIdSet.has(i.id) &&
      !isStudyStreamExcludedType(i.exerciseType) &&
      (aiEnabled || !isAiOnlyExerciseType(i.exerciseType))
  );
  const total = eligible.length;
  if (total === 0) return { mastered: 0, total: 0, isComplete: false };
  const mastered = eligible.filter(
    (item) =>
      ((Object.hasOwn(reviewStates, item.id) ? reviewStates[item.id] : undefined)
        ?.sprintRightCount ?? 0) >= SPRINT_MASTERY_THRESHOLD
  ).length;
  return { mastered, total, isComplete: mastered >= total };
}

/**
 * Check whether every eligible card in a Maintenance (backlog) lesson or Défi
 * sub-lesson has reached long-term FSRS mastery (scheduled_days >= MASTERED_INTERVAL_DAYS).
 */
export function isMaintenanceLessonMastered(
  unitId: string,
  allItems: StudyItem[],
  reviewStates: Record<string, ReviewState>,
  options?: {
    aiEnabled?: boolean;
    defiLessonIndex?: number;
  }
): boolean {
  const aiEnabled = options?.aiEnabled ?? true;
  const unitItems = allItems.filter((i) => i.unitId === unitId && !isClassNotesStudyItem(i));
  let pool = unitItems;
  if (typeof options?.defiLessonIndex === "number") {
    const sub = getDefiSubLessons(unitId, unitItems).find(
      (s) => s.index === options.defiLessonIndex
    );
    if (!sub) return false;
    const subIdSet = new Set(sub.itemIds);
    pool = unitItems.filter((i) => subIdSet.has(i.id));
  }
  const eligible = pool.filter(
    (i) =>
      !isStudyStreamExcludedType(i.exerciseType) &&
      (aiEnabled || !isAiOnlyExerciseType(i.exerciseType))
  );
  if (eligible.length === 0) return false;
  return eligible.every(
    (item) =>
      ((Object.hasOwn(reviewStates, item.id) ? reviewStates[item.id] : undefined)?.fsrsCard
        ?.scheduled_days ?? 0) >= MASTERED_INTERVAL_DAYS
  );
}

/**
 * Shift all FSRS due timestamps forward cleanly when exiting Pause / Trip mode
 * so zero overdue backlog accumulates.
 */
export function shiftReviewsForTripResume(
  reviewStates: Record<string, ReviewState>,
  tripStartedAtIso: string,
  now: Date = new Date()
): Record<string, ReviewState> {
  const startedMs = new Date(tripStartedAtIso).getTime();
  if (!Number.isFinite(startedMs)) return reviewStates;
  const elapsedMs = now.getTime() - startedMs;
  if (!Number.isFinite(elapsedMs) || elapsedMs <= 0) return reviewStates;

  const nowMs = now.getTime();
  const updated: Record<string, ReviewState> = {};
  for (const [id, st] of Object.entries(reviewStates)) {
    if (
      id === "__proto__" ||
      id === "constructor" ||
      id === "prototype" ||
      !st ||
      typeof st !== "object"
    ) {
      continue;
    }
    const card = hydrateCard(st.fsrsCard);
    const lastReviewMs = card.last_review?.getTime();
    const anchorMs =
      typeof lastReviewMs === "number" && Number.isFinite(lastReviewMs)
        ? Math.max(startedMs, lastReviewMs)
        : startedMs;
    const shiftMs = nowMs - anchorMs;
    if (shiftMs <= 0) {
      updated[id] = st;
      continue;
    }
    updated[id] = {
      ...st,
      fsrsCard: {
        ...card,
        due: new Date(card.due.getTime() + shiftMs),
      },
    };
  }
  return updated;
}

const ISO_DATE_ONLY_RE = /^\d{4}-\d{2}-\d{2}$/;

function isValidIsoDateString(isoDate: string): boolean {
  if (!ISO_DATE_ONLY_RE.test(isoDate)) return false;
  const [y, m, d] = isoDate.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return (
    dt.getUTCFullYear() === y &&
    dt.getUTCMonth() === m - 1 &&
    dt.getUTCDate() === d
  );
}

/** Shift a YYYY-MM-DD calendar date by an integer number of days (positive or negative). */
export function shiftIsoDateDays(isoDate: string, deltaDays: number): string {
  if (!isValidIsoDateString(isoDate) || !Number.isFinite(deltaDays)) {
    return todayIsoDate();
  }
  const [y, m, d] = isoDate.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + Math.trunc(deltaDays)));
  const ny = dt.getUTCFullYear();
  const nm = String(dt.getUTCMonth() + 1).padStart(2, "0");
  const nd = String(dt.getUTCDate()).padStart(2, "0");
  return `${ny}-${nm}-${nd}`;
}

/** Maximum number of past days a user can backdate an active Trip mode start date. */
export const TRIP_MODE_BACKDATE_MAX_DAYS = 14;

/**
 * Valid [minIso, maxIso] YYYY-MM-DD bounds for adjusting an active Trip mode start date.
 * Always capped at today (never future) and allows up to 14 days back (or preserves an
 * already-earlier active trip start date as the lower bound).
 */
export function getTripModeBackdateBounds(
  now: Date = new Date(),
  timeZone?: string,
  currentStartedAtIso?: string | null
): { minIso: string; maxIso: string } {
  const maxIso = todayIsoDate(now, timeZone);
  const defaultMinIso = shiftIsoDateDays(maxIso, -TRIP_MODE_BACKDATE_MAX_DAYS);
  if (currentStartedAtIso) {
    const parsed = new Date(currentStartedAtIso);
    if (!Number.isNaN(parsed.getTime())) {
      const currentIso = todayIsoDate(parsed, timeZone);
      if (currentIso < defaultMinIso) {
        return { minIso: currentIso, maxIso };
      }
    }
  }
  return { minIso: defaultMinIso, maxIso };
}

/**
 * Convert a chosen YYYY-MM-DD Trip mode start date into a UTC ISO timestamp.
 * - Rejects malformed dates, future dates, or dates earlier than the allowed bound.
 * - Today maps to `now.toISOString()`.
 * - Past dates map to local ~09:00 AM (midnight + 9h, safely past the 4 AM study-day
 *   cutoff even across DST transitions), clamped to `<= now`.
 */
export function resolveTripModeStartTimestamp(
  dateIso: string,
  now: Date = new Date(),
  timeZone?: string,
  currentStartedAtIso?: string | null
): string | null {
  if (!isValidIsoDateString(dateIso)) return null;
  const { minIso, maxIso } = getTripModeBackdateBounds(now, timeZone, currentStartedAtIso);
  if (dateIso < minIso || dateIso > maxIso) return null;
  if (dateIso === maxIso) {
    return now.toISOString();
  }
  const morningMs = isoDateStartMs(dateIso, timeZone) + 9 * 60 * 60 * 1000;
  const clampedMs = Math.min(morningMs, now.getTime());
  return new Date(clampedMs).toISOString();
}

/** Minimum consecutive full study days with zero card reviews before automatic pause rescue activates. */
export const AUTO_PAUSE_MIN_MISSED_DAYS = 2;

export interface AutoPausePlan {
  /** Consecutive full study dates (YYYY-MM-DD, ascending) with 0 card reviews before today. */
  missedDateKeys: string[];
  /** Number of full missed study days (>= AUTO_PAUSE_MIN_MISSED_DAYS). */
  missedDays: number;
  /** Exact whole-day shift (ms) applied to due timestamps when resuming. */
  shiftMs: number;
}

/**
 * Shift all FSRS due timestamps forward by a fixed positive duration (ms),
 * used by automatic inactivity pause so missed days do not pile up as backlog.
 */
export function shiftReviewsByDuration(
  reviewStates: Record<string, ReviewState>,
  shiftMs: number
): Record<string, ReviewState> {
  if (!Number.isFinite(shiftMs) || shiftMs <= 0) return reviewStates;
  const updated: Record<string, ReviewState> = {};
  for (const [id, st] of Object.entries(reviewStates)) {
    if (
      id === "__proto__" ||
      id === "constructor" ||
      id === "prototype" ||
      !st ||
      typeof st !== "object"
    ) {
      continue;
    }
    const card = hydrateCard(st.fsrsCard);
    updated[id] = {
      ...st,
      fsrsCard: {
        ...card,
        due: new Date(card.due.getTime() + shiftMs),
      },
    };
  }
  return updated;
}

/**
 * Detect whether the user has 2+ consecutive full study days with zero card reviews
 * before `effectiveStudyDate` (while manual Trip mode is off and after at least one
 * historical review exists). Already-covered Trip days or Auto-Paused days are excluded
 * so days are never double-shifted.
 */
export function detectAutoPausePlan(params: {
  reviewStates: Record<string, ReviewState>;
  studyCalendar?: Record<
    string,
    { cardsReviewed?: number; tripDay?: boolean; autoPausedDay?: boolean } | undefined
  >;
  tripModeStartedAt?: string | null;
  effectiveStudyDate: string;
  timeZone?: string;
}): AutoPausePlan | null {
  const { reviewStates, studyCalendar, tripModeStartedAt, effectiveStudyDate, timeZone } = params;
  if (tripModeStartedAt) return null;
  if (!isValidIsoDateString(effectiveStudyDate)) return null;

  let hasAnyReview = false;
  let lastCoveredDate: string | null = null;

  for (const [id, rev] of Object.entries(reviewStates)) {
    if (
      id === "__proto__" ||
      id === "constructor" ||
      id === "prototype" ||
      !rev ||
      typeof rev !== "object"
    ) {
      continue;
    }
    const rawLast = rev.fsrsCard?.last_review;
    if (!rawLast) continue;
    const ts = new Date(rawLast);
    if (Number.isNaN(ts.getTime())) continue;
    hasAnyReview = true;
    const studyDate = studyDateForTimestamp(ts, timeZone);
    if (studyDate >= effectiveStudyDate) {
      return null;
    }
    if (!lastCoveredDate || studyDate > lastCoveredDate) {
      lastCoveredDate = studyDate;
    }
  }

  if (!hasAnyReview) return null;

  if (studyCalendar && typeof studyCalendar === "object") {
    for (const [dateKey, rec] of Object.entries(studyCalendar)) {
      if (!isValidIsoDateString(dateKey) || !rec || typeof rec !== "object") continue;
      const reviewed = typeof rec.cardsReviewed === "number" && rec.cardsReviewed > 0;
      const covered = reviewed || rec.tripDay === true || rec.autoPausedDay === true;
      if (!covered) continue;
      if (dateKey >= effectiveStudyDate) {
        return null;
      }
      if (!lastCoveredDate || dateKey > lastCoveredDate) {
        lastCoveredDate = dateKey;
      }
    }
  }

  if (!lastCoveredDate) return null;

  const missedDateKeys: string[] = [];
  let cursor = nextIsoDate(lastCoveredDate);
  while (cursor < effectiveStudyDate && missedDateKeys.length < 365) {
    missedDateKeys.push(cursor);
    cursor = nextIsoDate(cursor);
  }

  if (missedDateKeys.length < AUTO_PAUSE_MIN_MISSED_DAYS) return null;

  return {
    missedDateKeys,
    missedDays: missedDateKeys.length,
    shiftMs: missedDateKeys.length * 24 * 60 * 60 * 1000,
  };
}

/**
 * Japanese cadence inside each priority tier:
 * 80% Word & Kanji recognition/writing (even 40% vocab + 40% kanji) and
 * 20% Grammar & Context (biased 2:1 toward active grammar recall over Listen/Speak).
 */
export const JP_WORD_KANJI_CADENCE: ReadonlyArray<"vocab" | "kanji" | "grammar"> = [
  "vocab",
  "kanji",
  "vocab",
  "kanji",
  "grammar",
];

/**
 * French weighted rotation order: puts Cloze (verb conjugation & forms) 3x per cycle
 * alongside active Transform / Nuance / Produce, with Listen & Speak as lighter sprinkles.
 */
const FR_TYPE_ROTATION: ReadonlyArray<StudyItem["exerciseType"]> = [
  "cloze",
  "transform",
  "cloze",
  "nuance",
  "cloze",
  "produce",
  "listen",
  "speak",
  "vocab",
];

/**
 * Inside JP's 20% grammar slot, favor active production (Produce & Transform: 50% combined)
 * alongside Cloze & Nuance, with Listen/Speak as lighter sprinkles.
 */
const JP_GRAMMAR_TYPE_ROTATION: ReadonlyArray<StudyItem["exerciseType"]> = [
  "produce",
  "cloze",
  "transform",
  "nuance",
  "produce",
  "listen",
  "transform",
  "cloze",
  "produce",
  "nuance",
  "transform",
  "speak",
];

function rotateByExerciseType(
  items: StudyItem[],
  rotation: ReadonlyArray<StudyItem["exerciseType"]>
): StudyItem[] {
  if (items.length <= 2) return items;

  const buckets = new Map<StudyItem["exerciseType"], StudyItem[]>();
  for (const item of items) {
    const arr = buckets.get(item.exerciseType) ?? [];
    arr.push(item);
    buckets.set(item.exerciseType, arr);
  }

  const out: StudyItem[] = [];
  let added = true;
  while (added) {
    added = false;
    for (const type of rotation) {
      const q = buckets.get(type);
      if (q && q.length > 0) {
        out.push(q.shift()!);
        added = true;
      }
    }
    for (const [type, q] of buckets.entries()) {
      if (rotation.includes(type)) continue;
      if (q.length > 0) {
        out.push(q.shift()!);
        added = true;
      }
    }
  }
  return out;
}

function interleaveJapaneseTier(tierItems: StudyItem[]): StudyItem[] {
  if (tierItems.length <= 2) return tierItems;

  const vocabQ: StudyItem[] = [];
  const kanjiQ: StudyItem[] = [];
  const rawGrammarQ: StudyItem[] = [];

  for (const item of tierItems) {
    if (item.exerciseType === "vocab" || item.exerciseType === "kanji_read") vocabQ.push(item);
    else if (item.exerciseType === "kanji") kanjiQ.push(item);
    else rawGrammarQ.push(item);
  }

  const grammarQ = rotateByExerciseType(rawGrammarQ, JP_GRAMMAR_TYPE_ROTATION);

  const out: StudyItem[] = [];
  let slot = 0;

  while (vocabQ.length > 0 || kanjiQ.length > 0 || grammarQ.length > 0) {
    const desired = JP_WORD_KANJI_CADENCE[slot % JP_WORD_KANJI_CADENCE.length];
    slot += 1;

    let next: StudyItem | undefined;
    if (desired === "vocab") {
      next = vocabQ.shift() ?? kanjiQ.shift() ?? grammarQ.shift();
    } else if (desired === "kanji") {
      next = kanjiQ.shift() ?? vocabQ.shift() ?? grammarQ.shift();
    } else {
      next = grammarQ.shift() ?? vocabQ.shift() ?? kanjiQ.shift();
    }

    if (next) out.push(next);
  }

  return out;
}

function interleaveFrenchTier(tierItems: StudyItem[]): StudyItem[] {
  if (tierItems.length <= 2) return tierItems;

  const buckets = new Map<StudyItem["exerciseType"], StudyItem[]>();
  for (const item of tierItems) {
    const arr = buckets.get(item.exerciseType) ?? [];
    arr.push(item);
    buckets.set(item.exerciseType, arr);
  }

  const out: StudyItem[] = [];
  let added = true;
  while (added) {
    added = false;
    for (const type of FR_TYPE_ROTATION) {
      const q = buckets.get(type);
      if (q && q.length > 0) {
        out.push(q.shift()!);
        added = true;
      }
    }
    // Catch any remaining exercise types not listed in FR_TYPE_ROTATION
    for (const [type, q] of buckets.entries()) {
      if (FR_TYPE_ROTATION.includes(type)) continue;
      if (q.length > 0) {
        out.push(q.shift()!);
        added = true;
      }
    }
  }
  return out;
}

function interleaveTier(tierItems: StudyItem[]): StudyItem[] {
  if (tierItems.length <= 2) return tierItems;

  const jpItems = tierItems.filter((i) => i.language === "JP");
  const frItems = tierItems.filter((i) => i.language === "FR");

  const jpOrdered = interleaveJapaneseTier(jpItems);
  const frOrdered = interleaveFrenchTier(frItems);

  if (jpOrdered.length === 0) return frOrdered;
  if (frOrdered.length === 0) return jpOrdered;

  // In ALL mode, weave JP and FR proportionally to their card counts (smooth midpoint distribution)
  // while preserving each language's internal exercise-type cadence.
  const out: StudyItem[] = [];
  const jpTotal = jpOrdered.length;
  const frTotal = frOrdered.length;
  let ji = 0;
  let fi = 0;
  while (ji < jpTotal || fi < frTotal) {
    if (fi >= frTotal) {
      out.push(jpOrdered[ji++]);
    } else if (ji >= jpTotal) {
      out.push(frOrdered[fi++]);
    } else if ((2 * ji + 1) * frTotal <= (2 * fi + 1) * jpTotal) {
      out.push(jpOrdered[ji++]);
    } else {
      out.push(frOrdered[fi++]);
    }
  }
  return out;
}

function weaveStudyTiers(
  vocabPrepItems: StudyItem[],
  sprintItems: StudyItem[],
  maintItems: StudyItem[]
): StudyItem[] {
  const out: StudyItem[] = [];
  let vi = 0;
  let si = 0;
  let mi = 0;

  while (
    vi < vocabPrepItems.length ||
    si < sprintItems.length ||
    mi < maintItems.length
  ) {
    const hasVocab = vi < vocabPrepItems.length;
    const hasSprint = si < sprintItems.length;

    if (hasVocab && hasSprint) {
      out.push(vocabPrepItems[vi++]);
      out.push(sprintItems[si++]);
    } else if (hasVocab) {
      out.push(vocabPrepItems[vi++]);
      if (vi < vocabPrepItems.length) out.push(vocabPrepItems[vi++]);
    } else if (hasSprint) {
      out.push(sprintItems[si++]);
      if (si < sprintItems.length) out.push(sprintItems[si++]);
    }

    if (mi < maintItems.length) {
      out.push(maintItems[mi++]);
    }
  }

  return out;
}

/** Default daily cap on unseen regular cards introduced per study day. */
export const DAILY_NEW_CARDS_CAP = 25;

/**
 * Returns true if a card has never been reviewed yet (neither passed nor lapsed).
 * Used to separate Phase 1 (due reviews) from Phase 2 (new cards) and to count
 * newly introduced cards against the daily cap.
 */
export function isNewStudyItem(rev: ReviewState | undefined): boolean {
  if (!rev) return true;
  if (rev.isBacklogTrickle) return true;
  return (
    (rev.fsrsCard?.reps ?? 0) === 0 &&
    rev.sprintRightCount === 0 &&
    rev.lapseCount === 0
  );
}

/**
 * Returns true when a card is a missed short-term Learning/Relearning card
 * whose due timestamp falls within the 20-minute learn-ahead window.
 * Relearning cards are always lapses (even when a 4/4 card keeps its
 * sprintRightCount in maintenance), while Learning cards only qualify when
 * missed (sprintRightCount === 0) so freshly answered new cards aren't pulled early.
 */
export function isLearnAheadCandidate(rev: ReviewState, card: Card, nowMs: number): boolean {
  const dueMs = card.due.getTime();
  if (!(dueMs > nowMs && dueMs - nowMs <= LEARN_AHEAD_WINDOW_MS)) return false;
  if (card.state === State.Relearning) return true;
  return card.state === State.Learning && rev.sprintRightCount === 0;
}

/**
 * Resolve the effective timestamp used for intraday due and learn-ahead checks on a single card.
 * Once the regular stream finishes for the day (`lockedAtMs`), older cards stay evaluated at
 * `lockedAtMs` so cards becoming due minutes later do not pop back in until the next study day.
 * Cards explicitly reviewed after `lockedAtMs` (for instance, missing a saved-for-later card)
 * continue to use live `nowMs` so they are not silently dropped.
 */
export function resolveCardEvaluationNowMs(
  rev: ReviewState | undefined,
  card: Card,
  nowMs: number,
  lockedAtMs: number | null | undefined
): number {
  if (
    typeof lockedAtMs !== "number" ||
    !Number.isFinite(lockedAtMs) ||
    lockedAtMs <= 0 ||
    nowMs <= lockedAtMs
  ) {
    return nowMs;
  }
  const lastReviewMs =
    card.last_review?.getTime() ?? (rev?.lastMissedAt ? Date.parse(rev.lastMissedAt) : Number.NaN);
  if (Number.isFinite(lastReviewMs) && lastReviewMs > lockedAtMs) {
    return nowMs;
  }
  return lockedAtMs;
}

export interface BuildStudyQueueParams {
  units: CurriculumUnit[];
  unitStates: Record<string, UnitStatus>;
  items: StudyItem[];
  reviewStates: Record<string, ReviewState>;
  langFilter: LanguageFilter;
  canSpeak?: boolean;
  canListen?: boolean;
  aiEnabled?: boolean;
  focusUnitId?: string | null;
  defiUnlockedLessons?: Record<string, number[]>;
  defiSprintLessons?: Record<string, number[]>;
  defiVocabPrepLessons?: Record<string, number[]>;
  maxNewCards?: number;
  effectiveStudyDate?: string;
  now?: Date;
  /** Optional same-day stream completion cutoff (epoch ms) per core language (or null for non-core reading cards). */
  getLockedAtMs?: (language: Language | null) => number | null;
  /** Optional predicate returning true when unseen/new cards for a language are frozen because that stream finished today. */
  isNewCardLocked?: (language: Language) => boolean;
  /** Whether to promote waiting learn-ahead cards immediately when due and new buckets are empty (default true). */
  promoteLearnAhead?: boolean;
  /** Optional stabilized daily new-card IDs so completing new cards out of order (e.g. Online-first / Write-first) drains today's chosen set instead of backfilling replacement cards of the same exercise type from deeper in the backlog. */
  preferredNewCardIds?: readonly string[];
}

export interface StudyQueueDetailed {
  queue: StudyItem[];
  /** Missed Learning/Relearning cards due within 10 minutes that are waiting behind the active queue. */
  waitingLearnAhead: StudyItem[];
  /** Ordered IDs of the capped unseen/new textbook cards included in `queue`. */
  selectedNewIds?: string[];
}

/**
 * Selects up to `maxNewCards` items from `rawNewQueue`. When `preferredNewCardIds`
 * is provided (today's stabilized daily new-card pool), already-chosen cards still
 * present in `rawNewQueue` are kept first so completing new cards out of order
 * drains today's chosen set monotonically instead of pulling replacement cards of
 * the same exercise type from deeper in the interleaved backlog.
 */
export function selectCappedNewQueue<T extends { id: string }>(
  rawNewQueue: readonly T[],
  maxNewCards: number | undefined,
  preferredNewCardIds?: readonly string[]
): T[] {
  if (maxNewCards === undefined) return [...rawNewQueue];
  const limit = Math.max(0, Math.floor(maxNewCards));
  if (limit === 0 || rawNewQueue.length === 0) return [];
  if (!preferredNewCardIds || preferredNewCardIds.length === 0) {
    return rawNewQueue.slice(0, limit);
  }

  const preferredSet = new Set(preferredNewCardIds);
  const kept: T[] = [];
  const rest: T[] = [];
  for (const item of rawNewQueue) {
    if (preferredSet.has(item.id)) {
      kept.push(item);
    } else {
      rest.push(item);
    }
  }
  if (kept.length >= limit) {
    return kept.slice(0, limit);
  }
  return [...kept, ...rest.slice(0, limit - kept.length)];
}

/**
 * Build the prioritized Study queue:
 * - Phase 1 (Due cards first): all due reviews across priority lesson, Vocab prep,
 *   Sprint, and Maintenance woven together using the priority cadence.
 * - Phase 2 (New cards after due cards are cleared): unseen cards across priority lesson,
 *   Vocab prep, Sprint, and reverse-chronological Maintenance backlog trickle, woven together
 *   and capped to `maxNewCards` when provided.
 * Within each priority tier:
 * - JP follows a 40% Vocab / 40% Kanji / 20% Grammar & Context cadence.
 * - FR rotates equally across all exercise types (grammar, nuance, listening, speaking, vocab).
 */
export function buildStudyQueue(params: BuildStudyQueueParams): StudyItem[] {
  return buildStudyQueueDetailed(params).queue;
}

export function buildStudyQueueDetailed(params: BuildStudyQueueParams): StudyQueueDetailed {
  const now = params.now ?? new Date();
  const today = params.effectiveStudyDate ?? studyDateForTimestamp(now);
  const unitMap = new Map(params.units.map((u) => [u.id, u]));
  const defiStatusMap = buildDefiItemStatusMap(
    params.items,
    params.unitStates,
    params.defiUnlockedLessons,
    params.defiSprintLessons,
    params.defiVocabPrepLessons
  );
  const getReview = (id: string): ReviewState | undefined =>
    Object.hasOwn(params.reviewStates, id) ? params.reviewStates[id] : undefined;
  const getItemStatus = (item: StudyItem): UnitStatus =>
    defiStatusMap.get(item.id) ??
    (Object.hasOwn(params.unitStates, item.unitId) ? params.unitStates[item.unitId] : "locked");

  const eligible = params.items.filter((item) => {
    if (isStudyStreamExcludedType(item.exerciseType)) {
      return false;
    }
    if (params.langFilter !== "ALL" && item.language !== params.langFilter) {
      return false;
    }
    if (params.canSpeak === false && item.exerciseType === "speak") {
      return false;
    }
    if (params.canListen === false && item.exerciseType === "listen") {
      return false;
    }
    if (params.aiEnabled === false && isAiOnlyExerciseType(item.exerciseType)) {
      return false;
    }
    if (params.focusUnitId && item.unitId !== params.focusUnitId) {
      return false;
    }

    const status = getItemStatus(item);
    if (status === "locked") return false;
    if (status === "vocab_prep" && item.exerciseType !== "vocab") return false;

    const rev = getReview(item.id);
    if (rev?.deferredUntil && rev.deferredUntil > today) {
      return false;
    }
    return true;
  });

  if (params.focusUnitId) {
    const sorted = [...eligible].sort(
      (a, b) => (getReview(a.id)?.sprintRightCount ?? 0) - (getReview(b.id)?.sprintRightCount ?? 0)
    );
    return { queue: interleaveTier(sorted), waitingLearnAhead: [] };
  }

  // Group into calm priority tiers: ONLY items genuinely due right now (plus unseen cards).
  // Cards whose FSRS due date is in the future are excluded from the default stream so you can
  // truly reach "All caught up for now". Cards that hit 4x Right in Sprint / Vocab prep leave
  // their active slot immediately (future due date) and later surface in due Maintenance when due.
  const vocabPrepReview: StudyItem[] = [];
  const vocabPrepNew: StudyItem[] = [];
  const sprintReview: StudyItem[] = [];
  const sprintNew: StudyItem[] = [];
  const dueMaint: StudyItem[] = [];
  const trickle: StudyItem[] = [];
  const learnAhead: Array<{ item: StudyItem; dueMs: number }> = [];
  const nowMs = now.getTime();
  const getLockedAtMs = params.getLockedAtMs;

  const getEvalNowMs = (item: StudyItem, rev: ReviewState, card: Card) =>
    getLockedAtMs
      ? resolveCardEvaluationNowMs(rev, card, nowMs, getLockedAtMs(item.language))
      : nowMs;

  const maybeQueueLearnAhead = (item: StudyItem, rev: ReviewState, card: Card, evalNowMs: number) => {
    if (isLearnAheadCandidate(rev, card, evalNowMs)) {
      learnAhead.push({ item, dueMs: card.due.getTime() });
    }
  };

  for (const item of eligible) {
    const status = getItemStatus(item);
    const rev = getReview(item.id);
    if (status === "sprint" || status === "vocab_prep") {
      if ((rev?.sprintRightCount ?? 0) >= SPRINT_MASTERY_THRESHOLD) {
        if (rev) {
          const card = hydrateCard(rev.fsrsCard);
          const evalNowMs = getEvalNowMs(item, rev, card);
          if (isCardDueNow(card, evalNowMs, today)) {
            dueMaint.push(item);
          } else {
            maybeQueueLearnAhead(item, rev, card, evalNowMs);
          }
        }
        continue;
      }
      const reviewBucket = status === "vocab_prep" ? vocabPrepReview : sprintReview;
      const newBucket = status === "vocab_prep" ? vocabPrepNew : sprintNew;
      if (!rev || (rev.sprintRightCount === 0 && rev.lapseCount === 0)) {
        if (!params.isNewCardLocked?.(item.language)) {
          newBucket.push(item);
        }
      } else {
        const card = hydrateCard(rev.fsrsCard);
        const evalNowMs = getEvalNowMs(item, rev, card);
        if (isCardDueNow(card, evalNowMs, today)) {
          reviewBucket.push(item);
        } else {
          maybeQueueLearnAhead(item, rev, card, evalNowMs);
        }
      }
    } else if (
      !rev ||
      rev.isBacklogTrickle ||
      (Boolean(rev.customOverrides) &&
        isNewStudyItem(rev) &&
        (rev.fsrsCard?.scheduled_days ?? 0) === 0)
    ) {
      if (!params.isNewCardLocked?.(item.language)) {
        trickle.push(item);
      }
    } else {
      const card = hydrateCard(rev.fsrsCard);
      const evalNowMs = getEvalNowMs(item, rev, card);
      if (isCardDueNow(card, evalNowMs, today)) {
        dueMaint.push(item);
      } else {
        maybeQueueLearnAhead(item, rev, card, evalNowMs);
      }
    }
  }

  const getDueMs = (item: StudyItem): number => {
    const raw = getReview(item.id)?.fsrsCard?.due;
    if (!raw) return Number.POSITIVE_INFINITY;
    const ms = new Date(raw).getTime();
    return Number.isFinite(ms) ? ms : Number.POSITIVE_INFINITY;
  };
  const sortDueEarliestFirst = (a: StudyItem, b: StudyItem) => getDueMs(a) - getDueMs(b);

  // Recently missed active-tier items stay at the front of their due review bucket,
  // with earliest-due-first ordering inside each group.
  const sortLapsedThenDue = (a: StudyItem, b: StudyItem) => {
    const lapseA = getReview(a.id)?.lapseCount ?? 0;
    const lapseB = getReview(b.id)?.lapseCount ?? 0;
    if ((lapseA > 0) !== (lapseB > 0)) return lapseA > 0 ? -1 : 1;
    return getDueMs(a) - getDueMs(b);
  };
  vocabPrepReview.sort(sortLapsedThenDue);
  sprintReview.sort(sortLapsedThenDue);
  dueMaint.sort(sortDueEarliestFirst);

  // Reverse-chronological backlog trickle: newest completed lessons first, with a gentle
  // weave-in of up to 2 unseen unlocked Japanese counter cards ahead of regular Maintenance
  // trickle so foundational counters steadily surface alongside newer lessons.
  const counterTrickle: StudyItem[] = [];
  const regularTrickle: StudyItem[] = [];
  for (const item of trickle) {
    if (isCounterClozeItem(item.id)) {
      counterTrickle.push(item);
    } else {
      regularTrickle.push(item);
    }
  }
  counterTrickle.sort((a, b) => {
    const orderA = unitMap.get(a.unitId)?.sortOrder ?? 0;
    const orderB = unitMap.get(b.unitId)?.sortOrder ?? 0;
    return orderA - orderB;
  });
  regularTrickle.sort((a, b) => {
    const orderA = unitMap.get(a.unitId)?.sortOrder ?? 0;
    const orderB = unitMap.get(b.unitId)?.sortOrder ?? 0;
    return orderB - orderA;
  });
  const COUNTER_TRICKLE_WEAVE_CAP = 2;
  const orderedTrickle = [
    ...counterTrickle.slice(0, COUNTER_TRICKLE_WEAVE_CAP),
    ...regularTrickle,
    ...counterTrickle.slice(COUNTER_TRICKLE_WEAVE_CAP),
  ];

  // Phase 1: Due reviews woven across active and Maintenance tiers
  const dueQueue = weaveStudyTiers(
    interleaveTier(vocabPrepReview),
    interleaveTier(sprintReview),
    interleaveTier(dueMaint)
  );

  // Phase 2: Unseen/new cards capped by daily allowance
  const rawNewQueue = weaveStudyTiers(
    interleaveTier(vocabPrepNew),
    interleaveTier(sprintNew),
    interleaveTier(orderedTrickle)
  );
  const cappedNewQueue = selectCappedNewQueue(
    rawNewQueue,
    params.maxNewCards,
    params.preferredNewCardIds
  );
  const selectedNewIds = cappedNewQueue.map((item) => item.id);

  learnAhead.sort((a, b) => a.dueMs - b.dueMs);
  const sortedLearnAhead = learnAhead.map((entry) => entry.item);

  if (
    params.promoteLearnAhead !== false &&
    dueQueue.length === 0 &&
    cappedNewQueue.length === 0 &&
    sortedLearnAhead.length > 0
  ) {
    return { queue: sortedLearnAhead, waitingLearnAhead: [], selectedNewIds: [] };
  }

  return {
    queue: weaveNewIntoReviews(dueQueue, cappedNewQueue),
    waitingLearnAhead: sortedLearnAhead,
    selectedNewIds,
  };
}

/**
 * Filter saved/skipped items out of a capped study queue and promote any visible
 * waiting learn-ahead cards once no visible regular cards remain. Applying this after
 * `maxNewCards` slicing prevents saving or skipping a new card from drawing an extra unseen
 * card, while preventing saved/skipped cards from masking missed `<10m` cards until later.
 */
export function resolveActiveStudyQueue(
  queue: readonly StudyItem[],
  waitingLearnAhead: readonly StudyItem[],
  hiddenIds: ReadonlySet<string>
): StudyQueueDetailed {
  const visibleQueue =
    hiddenIds.size > 0 ? queue.filter((item) => !hiddenIds.has(item.id)) : [...queue];
  const visibleLearnAhead =
    hiddenIds.size > 0
      ? waitingLearnAhead.filter((item) => !hiddenIds.has(item.id))
      : [...waitingLearnAhead];
  if (visibleQueue.length === 0 && visibleLearnAhead.length > 0) {
    return { queue: visibleLearnAhead, waitingLearnAhead: [] };
  }
  return { queue: visibleQueue, waitingLearnAhead: visibleLearnAhead };
}

const WARMUP_DUE_CARDS = 3;
const MAX_REVIEWS_PER_NEW_CARD = 4;

/**
 * Mix new cards into the due-review queue (Anki-style "Mix with reviews"):
 * - Warm up with up to 3 due review cards first.
 * - Then weave 1 new card every 1..4 due reviews (evenly spaced to match queue ratio,
 *   capped at 4 so new cards still appear during a normal daily session even with a large due backlog).
 */
export function weaveNewIntoReviews<T>(
  dueQueue: readonly T[],
  newQueue: readonly T[]
): T[] {
  if (dueQueue.length === 0) return [...newQueue];
  if (newQueue.length === 0) return [...dueQueue];

  const out: T[] = [];
  const warmup = Math.min(WARMUP_DUE_CARDS, dueQueue.length);
  for (let i = 0; i < warmup; i += 1) {
    out.push(dueQueue[i]);
  }

  let di = warmup;
  let ni = 0;
  const remainingDue = dueQueue.length - warmup;
  const stride = Math.max(
    1,
    Math.min(MAX_REVIEWS_PER_NEW_CARD, Math.floor(remainingDue / newQueue.length))
  );

  while (di < dueQueue.length || ni < newQueue.length) {
    if (ni < newQueue.length) {
      out.push(newQueue[ni]);
      ni += 1;
    }
    for (let s = 0; s < stride && di < dueQueue.length; s += 1) {
      out.push(dueQueue[di]);
      di += 1;
    }
  }

  return out;
}

/**
 * Preserve the woven Study queue order across Right/Wrong answers so popping
 * the front card advances to the true next woven card instead of rebuilding
 * from slot 0 (which would otherwise drain one tier, language, or exercise
 * type completely before rotating).
 */
export function stabilizeStudyQueueOrder(
  freshQueue: StudyItem[],
  previousOrderIds: readonly string[]
): StudyItem[] {
  if (previousOrderIds.length === 0 || freshQueue.length <= 1) {
    return freshQueue;
  }
  const freshById = new Map<string, StudyItem>();
  for (const item of freshQueue) {
    freshById.set(item.id, item);
  }
  const out: StudyItem[] = [];
  const placed = new Set<string>();
  for (const id of previousOrderIds) {
    const item = freshById.get(id);
    if (item && !placed.has(id)) {
      out.push(item);
      placed.add(id);
    }
  }
  for (const item of freshQueue) {
    if (!placed.has(item.id)) {
      out.push(item);
      placed.add(item.id);
    }
  }
  return out;
}

/**
 * Weak Spots: Maintenance cards that entered Recent (3 misses) or Recurring (2 entries),
 * cleared after 3 consecutive Rights (Recent) and 6 consecutive Rights (Recurring).
 */
export function getWeakSpots(
  items: StudyItem[],
  reviewStates: Record<string, ReviewState>,
  unitStates: Record<string, UnitStatus>,
  langFilter: LanguageFilter = "ALL",
  options?: {
    aiEnabled?: boolean;
    defiUnlockedLessons?: Record<string, number[]>;
    defiSprintLessons?: Record<string, number[]>;
    defiVocabPrepLessons?: Record<string, number[]>;
  }
): WeakSpotEntry[] {
  const aiEnabled = options?.aiEnabled ?? true;
  const defiStatusMap = buildDefiItemStatusMap(
    items,
    unitStates,
    options?.defiUnlockedLessons,
    options?.defiSprintLessons,
    options?.defiVocabPrepLessons
  );

  const entries: WeakSpotEntry[] = [];
  for (const item of items) {
    if (isStudyStreamExcludedType(item.exerciseType)) continue;
    if (langFilter !== "ALL" && item.language !== langFilter) continue;
    if (!aiEnabled && isAiOnlyExerciseType(item.exerciseType)) continue;

    const status =
      defiStatusMap.get(item.id) ??
      (Object.hasOwn(unitStates, item.unitId) ? unitStates[item.unitId] : "locked");
    if (status === "locked") continue;
    if (status === "vocab_prep" && item.exerciseType !== "vocab") continue;

    const rev = Object.hasOwn(reviewStates, item.id) ? reviewStates[item.id] : undefined;
    const { isRecent, isRecurring } = resolveWeakSpotFlags(rev, status);
    if (!rev || (!isRecent && !isRecurring)) continue;

    entries.push({ item, review: rev, isRecent, isRecurring });
  }

  return entries.sort((a, b) => {
    if (a.isRecent !== b.isRecent) return a.isRecent ? -1 : 1;
    if (a.isRecurring !== b.isRecurring) return a.isRecurring ? -1 : 1;
    const aEnteredAt = sanitizeWeakSpotMemory(a.review.weakSpot)?.enteredAt;
    const bEnteredAt = sanitizeWeakSpotMemory(b.review.weakSpot)?.enteredAt;
    const aTime = Date.parse(aEnteredAt ?? a.review.lastMissedAt ?? "") || 0;
    const bTime = Date.parse(bEnteredAt ?? b.review.lastMissedAt ?? "") || 0;
    if (bTime !== aTime) return bTime - aTime;
    return b.review.lapseCount - a.review.lapseCount;
  });
}

export interface WeakSpotHistoryRecord {
  itemId: string;
  language?: Language;
  unitId?: string;
  exerciseType?: StudyItem["exerciseType"];
  enteredAt: string;
  exitedAt: string | null;
  recurringClearedAt?: string | null;
  recurring: boolean;
  episodeNumber: number;
  missesInEpisode: number;
  mistakeTags?: string[];
  isCurrentlyActive: boolean;
}

/**
 * Flatten lifetime weak-spot episodes across all review states, sorted newest first.
 * Includes a synthesized open record for legacy active cards that entered before history tracking existed.
 */
export function collectWeakSpotHistory(
  reviewStates: Record<string, ReviewState>,
  items?: StudyItem[]
): WeakSpotHistoryRecord[] {
  const itemById = new Map<string, StudyItem>();
  for (const item of items ?? []) {
    itemById.set(item.id, item);
  }
  const records: WeakSpotHistoryRecord[] = [];
  for (const [itemId, rev] of Object.entries(reviewStates)) {
    const clean = sanitizeWeakSpotMemory(rev.weakSpot);
    if (!clean) continue;
    const item = itemById.get(itemId);
    const meta = item
      ? {
          language: item.language,
          unitId: item.unitId,
          exerciseType: item.exerciseType,
        }
      : {};
    if (clean.history && clean.history.length > 0) {
      for (const ep of clean.history) {
        records.push({
          itemId,
          ...meta,
          enteredAt: ep.enteredAt,
          exitedAt: ep.exitedAt,
          ...(ep.recurringClearedAt ? { recurringClearedAt: ep.recurringClearedAt } : {}),
          recurring: ep.recurring,
          episodeNumber: ep.episodeNumber,
          missesInEpisode: ep.missesInEpisode,
          ...(ep.mistakeTags && ep.mistakeTags.length > 0
            ? { mistakeTags: [...ep.mistakeTags] }
            : {}),
          isCurrentlyActive: clean.active && ep.exitedAt === null,
        });
      }
    } else if (clean.active || clean.recurring) {
      const enteredAt = clean.enteredAt ?? rev.lastMissedAt;
      if (enteredAt) {
        records.push({
          itemId,
          ...meta,
          enteredAt,
          exitedAt: clean.active ? null : enteredAt,
          recurring: clean.recurring,
          episodeNumber: Math.max(1, clean.entryCount),
          missesInEpisode: WEAK_SPOT_ENTER_MISSES,
          ...(clean.mistakeTags && clean.mistakeTags.length > 0
            ? { mistakeTags: [...clean.mistakeTags] }
            : {}),
          isCurrentlyActive: clean.active,
        });
      }
    }
  }
  return records.sort((a, b) => {
    const bTime = Date.parse(b.enteredAt) || 0;
    const aTime = Date.parse(a.enteredAt) || 0;
    if (bTime !== aTime) return bTime - aTime;
    return b.episodeNumber - a.episodeNumber;
  });
}

export interface CardLifecycleStats {
  totalUnlocked: number;
  known: number;
  maintenance: number;
  sprint: number;
  vocabPrep: number;
  unreviewed: number;
  sprintUnreviewed: number;
  vocabPrepUnreviewed: number;
  sprintSteps: [number, number, number, number];
  vocabPrepSteps: [number, number, number, number];
  weakSpots: number;
}

/**
 * Partition all unlocked Study cards into mutually exclusive stages:
 * - Vocab prep (unreviewed + missed 0x + 1x to 3x still in progress)
 * - Sprint (unreviewed + missed 0x + 1x to 3x still in progress)
 * - Reviewed Maintenance: Perennials (known, 21d+), Active (maintenance, <21d), and Weak spots (zero overlap);
 *   includes 4x Sprint/Vocab prep cards since they now surface in the Maintenance slot when due.
 * - Unreviewed (completed Maintenance lessons waiting for first review)
 */
export function computeCardLifecycleStats(params: {
  items: StudyItem[];
  unitStates: Record<string, UnitStatus>;
  reviewStates: Record<string, ReviewState>;
  langFilter: LanguageFilter;
  aiEnabled?: boolean;
  defiUnlockedLessons?: Record<string, number[]>;
  defiSprintLessons?: Record<string, number[]>;
  defiVocabPrepLessons?: Record<string, number[]>;
}): CardLifecycleStats {
  const aiEnabled = params.aiEnabled ?? true;
  const defiStatusMap = buildDefiItemStatusMap(
    params.items,
    params.unitStates,
    params.defiUnlockedLessons,
    params.defiSprintLessons,
    params.defiVocabPrepLessons
  );

  let known = 0;
  let maintenance = 0;
  let weakSpots = 0;
  let sprint = 0;
  let vocabPrep = 0;
  let unreviewed = 0;
  let sprintUnreviewed = 0;
  let vocabPrepUnreviewed = 0;
  const sprintSteps: [number, number, number, number] = [0, 0, 0, 0];
  const vocabPrepSteps: [number, number, number, number] = [0, 0, 0, 0];

  for (const item of params.items) {
    if (isStudyStreamExcludedType(item.exerciseType)) continue;
    if (params.langFilter !== "ALL" && item.language !== params.langFilter) continue;
    if (!aiEnabled && isAiOnlyExerciseType(item.exerciseType)) continue;

    const isClassNotes = isClassNotesStudyItem(item);
    const status = isClassNotes
      ? "maintenance"
      : defiStatusMap.get(item.id) ??
        (Object.hasOwn(params.unitStates, item.unitId) ? params.unitStates[item.unitId] : "locked");
    if (status === "locked") continue;
    if (status === "vocab_prep" && item.exerciseType !== "vocab") continue;

    const rev = Object.hasOwn(params.reviewStates, item.id)
      ? params.reviewStates[item.id]
      : undefined;
    const rawRight = rev?.sprintRightCount;
    const rightCount =
      typeof rawRight === "number" && Number.isFinite(rawRight)
        ? Math.max(0, Math.floor(rawRight))
        : 0;
    if (status === "vocab_prep" && rightCount < SPRINT_MASTERY_THRESHOLD) {
      vocabPrep += 1;
      if (!rev || (rightCount === 0 && rev.lapseCount === 0)) {
        vocabPrepUnreviewed += 1;
      } else {
        vocabPrepSteps[rightCount] += 1;
      }
    } else if (status === "sprint" && rightCount < SPRINT_MASTERY_THRESHOLD) {
      sprint += 1;
      if (!rev || (rightCount === 0 && rev.lapseCount === 0)) {
        sprintUnreviewed += 1;
      } else {
        sprintSteps[rightCount] += 1;
      }
    } else if (
      status === "maintenance" &&
      (!rev ||
        rev.isBacklogTrickle ||
        (Boolean(rev.customOverrides) &&
          isNewStudyItem(rev) &&
          (rev.fsrsCard?.scheduled_days ?? 0) === 0))
    ) {
      unreviewed += 1;
    } else {
      const { isRecent, isRecurring } = resolveWeakSpotFlags(rev, status);
      if (isRecent || isRecurring) {
        weakSpots += 1;
      } else if ((rev?.fsrsCard?.scheduled_days ?? 0) >= MASTERED_INTERVAL_DAYS) {
        known += 1;
      } else {
        maintenance += 1;
      }
    }
  }

  return {
    totalUnlocked: known + maintenance + weakSpots + sprint + vocabPrep + unreviewed,
    known,
    maintenance,
    sprint,
    vocabPrep,
    unreviewed,
    sprintUnreviewed,
    vocabPrepUnreviewed,
    sprintSteps,
    vocabPrepSteps,
    weakSpots,
  };
}

/**
 * Estimate days until all cards in the target active stage ("sprint" or "vocab")
 * reach the target milestone: "rooted" (2x Right, default) or "graduated" (4x Right).
 * Simulates the exact `weaveStudyTiers` new-card drain across Sprint, Vocab,
 * and Maintenance trickle at `dailyNewCap` (scaled by `activeDaysPerWeek`),
 * adjusts the ramp by observed `accuracyRate`, and respects real `inFlightMaxDays`
 * from already-seen cards' FSRS due dates.
 */
export function estimateStageGraduationDays(params: {
  target: "sprint" | "vocab";
  sprintUnreviewed: number;
  vocabUnreviewed: number;
  maintUnreviewed: number;
  targetSteps: [number, number, number, number];
  milestone?: "rooted" | "graduated";
  dailyNewCap?: number;
  accuracyRate?: number;
  activeDaysPerWeek?: number;
  inFlightMaxDays?: number;
}): number {
  const milestone = params.milestone ?? "rooted";
  const baseCap = Math.max(0.5, params.dailyNewCap ?? DAILY_NEW_CARDS_CAP);
  const clampedAccuracy = Math.min(0.98, Math.max(0.55, params.accuracyRate ?? 0.85));
  const accuracyScale = 0.85 / clampedAccuracy;
  const clampedDaysPerWeek = Math.min(7, Math.max(2, params.activeDaysPerWeek ?? 7));
  const cadenceFactor = clampedDaysPerWeek / 7;
  const effectiveDailyCap = Math.max(0.5, baseCap * cadenceFactor);

  let s = Math.max(0, params.sprintUnreviewed);
  let v = Math.max(0, params.vocabUnreviewed);
  let m = Math.max(0, params.maintUnreviewed);
  const targetUnreviewed = params.target === "sprint" ? s : v;

  const fallbackInFlightRamp =
    milestone === "rooted"
      ? (params.targetSteps[0] ?? 0) > 0
        ? 4
        : (params.targetSteps[1] ?? 0) > 0
          ? 3
          : 0
      : (params.targetSteps[0] ?? 0) > 0
        ? 21
        : (params.targetSteps[1] ?? 0) > 0
          ? 18
          : (params.targetSteps[2] ?? 0) > 0
            ? 11
            : (params.targetSteps[3] ?? 0) > 0
              ? 5
              : 0;

  const inFlightBase =
    params.inFlightMaxDays !== undefined ? Math.max(0, params.inFlightMaxDays) : fallbackInFlightRamp;
  const adjustedInFlight = inFlightBase > 0 ? Math.max(1, Math.round(inFlightBase * accuracyScale)) : 0;

  if (targetUnreviewed === 0) {
    return adjustedInFlight;
  }

  let introDays = 0;
  for (let phase = 0; phase < 4; phase += 1) {
    const remainingTarget = params.target === "sprint" ? s : v;
    if (remainingTarget <= 0) break;

    const activeCount = (s > 0 ? 1 : 0) + (v > 0 ? 1 : 0);
    const wS = s > 0 ? (activeCount === 1 && m > 0 ? 2 : 1) : 0;
    const wV = v > 0 ? (activeCount === 1 && m > 0 ? 2 : 1) : 0;
    const wM = m > 0 ? 1 : 0;
    const wSum = wS + wV + wM;

    const rateS = (effectiveDailyCap * wS) / wSum;
    const rateV = (effectiveDailyCap * wV) / wSum;
    const rateM = (effectiveDailyCap * wM) / wSum;

    const tS = rateS > 0 ? s / rateS : Infinity;
    const tV = rateV > 0 ? v / rateV : Infinity;
    const tM = rateM > 0 ? m / rateM : Infinity;
    const dt = Math.min(tS, tV, tM);

    introDays += dt;
    s = Math.max(0, s - rateS * dt);
    v = Math.max(0, v - rateV * dt);
    m = Math.max(0, m - rateM * dt);
    if (s < 1e-6) s = 0;
    if (v < 1e-6) v = 0;
    if (m < 1e-6) m = 0;
  }

  // Final introduced batch ramp at 85% accuracy: ~4 days for 2x Right (rooted), ~21 days for 4x Right (graduated)
  const baseRampDays = milestone === "rooted" ? 4 : 21;
  const stageRampDays = Math.round(baseRampDays * accuracyScale);
  return Math.max(Math.ceil(introDays) + stageRampDays, adjustedInFlight);
}


