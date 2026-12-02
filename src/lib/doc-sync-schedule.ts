import {
  getLocalHour,
  isValidIanaTimezone,
  NOOK_TIMEZONE,
  todayIsoDate,
} from "@/lib/fsrs";
import type { WeeklyDocSyncSchedule } from "@/types/nook";

const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

/** Default weekly auto-sync schedule: Wednesdays at 12:00 local time. */
export const DEFAULT_WEEKLY_DOC_SYNC_SCHEDULE: WeeklyDocSyncSchedule = {
  enabled: true,
  dayOfWeek: 3, // Wednesday
  hourBrt: 12,
};

export function sanitizeWeeklyDocSyncSchedule(
  raw: unknown
): WeeklyDocSyncSchedule | undefined {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return undefined;
  const obj = raw as {
    enabled?: unknown;
    dayOfWeek?: unknown;
    hourBrt?: unknown;
    timezone?: unknown;
  };
  const hasAny =
    typeof obj.enabled === "boolean" ||
    typeof obj.dayOfWeek === "number" ||
    typeof obj.hourBrt === "number" ||
    typeof obj.timezone === "string";
  if (!hasAny) return undefined;

  const day = Number(obj.dayOfWeek);
  const hour = Number(obj.hourBrt);
  const timezone = isValidIanaTimezone(obj.timezone) ? obj.timezone.trim() : undefined;

  return {
    enabled:
      typeof obj.enabled === "boolean"
        ? obj.enabled
        : DEFAULT_WEEKLY_DOC_SYNC_SCHEDULE.enabled,
    dayOfWeek:
      Number.isInteger(day) && day >= 0 && day <= 6
        ? day
        : DEFAULT_WEEKLY_DOC_SYNC_SCHEDULE.dayOfWeek,
    hourBrt:
      Number.isInteger(hour) && hour >= 0 && hour <= 23
        ? hour
        : DEFAULT_WEEKLY_DOC_SYNC_SCHEDULE.hourBrt,
    ...(timezone ? { timezone } : {}),
  };
}

/** Day of week (0 = Sunday .. 6 = Saturday) in the specified (or active) timezone. */
export function getLocalDayOfWeek(now: Date = new Date(), timeZone?: string): number {
  const [y, m, d] = todayIsoDate(now, timeZone).split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay();
}

/** Backward-compatible alias for getLocalDayOfWeek. */
export const getBrasiliaDayOfWeek = getLocalDayOfWeek;

/**
 * Check whether a user's weekly Google Docs auto-sync should execute at `now`.
 * - Evaluates in `schedule.timezone` (falling back to America/Sao_Paulo when unset).
 * - Respects `enabled` and `dayOfWeek`.
 * - When `matchHour` is true (hourly trigger), requires exact hour match.
 * - When `matchHour` is false (daily Vercel Hobby fallback), runs once on the matching `dayOfWeek`.
 * - Travel catch-up: if `lastSyncedAt` is 7+ days ago, runs on the next cron tick even if a
 *   timezone jump skipped over the scheduled day/hour so you never miss a week.
 * - Never runs twice on the same local calendar day if `lastSyncedAt` is already today.
 */
export function shouldRunWeeklyDocSyncNow(
  schedule: WeeklyDocSyncSchedule | undefined,
  now: Date = new Date(),
  options?: { lastSyncedAt?: string | null; matchHour?: boolean }
): boolean {
  const effective = schedule ?? DEFAULT_WEEKLY_DOC_SYNC_SCHEDULE;
  if (!effective.enabled) return false;

  const tz = isValidIanaTimezone(effective.timezone) ? effective.timezone : NOOK_TIMEZONE;

  let overdueCatchUp = false;
  if (options?.lastSyncedAt) {
    const last = new Date(options.lastSyncedAt);
    if (!Number.isNaN(last.getTime())) {
      if (todayIsoDate(last, tz) === todayIsoDate(now, tz)) {
        return false;
      }
      if (now.getTime() - last.getTime() >= SEVEN_DAYS_MS) {
        overdueCatchUp = true;
      }
    }
  }

  if (overdueCatchUp) return true;

  if (getLocalDayOfWeek(now, tz) !== effective.dayOfWeek) return false;

  const matchHour = options?.matchHour ?? true;
  if (matchHour && getLocalHour(now, tz) !== effective.hourBrt) return false;

  return true;
}
