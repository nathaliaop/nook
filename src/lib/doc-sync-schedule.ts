import { getBrasiliaHour, todayIsoDate } from "@/lib/fsrs";
import type { WeeklyDocSyncSchedule } from "@/types/nook";

/** Default weekly auto-sync schedule: Wednesdays at 12:00 Brasília time. */
export const DEFAULT_WEEKLY_DOC_SYNC_SCHEDULE: WeeklyDocSyncSchedule = {
  enabled: true,
  dayOfWeek: 3, // Wednesday
  hourBrt: 12,
};

export function sanitizeWeeklyDocSyncSchedule(
  raw: unknown
): WeeklyDocSyncSchedule | undefined {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return undefined;
  const obj = raw as { enabled?: unknown; dayOfWeek?: unknown; hourBrt?: unknown };
  const hasAny =
    typeof obj.enabled === "boolean" ||
    typeof obj.dayOfWeek === "number" ||
    typeof obj.hourBrt === "number";
  if (!hasAny) return undefined;

  const day = Number(obj.dayOfWeek);
  const hour = Number(obj.hourBrt);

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
  };
}

/** Day of week (0 = Sunday .. 6 = Saturday) in Brasília time. */
export function getBrasiliaDayOfWeek(now: Date = new Date()): number {
  const [y, m, d] = todayIsoDate(now).split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay();
}

/**
 * Check whether a user's weekly Google Docs auto-sync should execute at `now` (Brasília time).
 * - Respects `enabled` and `dayOfWeek`.
 * - When `matchHour` is true (hourly trigger), requires exact `hourBrt` match.
 * - When `matchHour` is false (daily Vercel Hobby fallback), runs once on the matching `dayOfWeek`.
 * - Never runs twice on the same Brasília calendar day if `lastSyncedAt` is already today.
 */
export function shouldRunWeeklyDocSyncNow(
  schedule: WeeklyDocSyncSchedule | undefined,
  now: Date = new Date(),
  options?: { lastSyncedAt?: string | null; matchHour?: boolean }
): boolean {
  const effective = schedule ?? DEFAULT_WEEKLY_DOC_SYNC_SCHEDULE;
  if (!effective.enabled) return false;

  if (getBrasiliaDayOfWeek(now) !== effective.dayOfWeek) return false;

  const matchHour = options?.matchHour ?? true;
  if (matchHour && getBrasiliaHour(now) !== effective.hourBrt) return false;

  if (options?.lastSyncedAt) {
    const last = new Date(options.lastSyncedAt);
    if (!Number.isNaN(last.getTime()) && todayIsoDate(last) === todayIsoDate(now)) {
      return false;
    }
  }

  return true;
}
