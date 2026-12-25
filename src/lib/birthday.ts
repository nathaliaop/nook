const GOOGLE_PEOPLE_BIRTHDAY_URL =
  "https://people.googleapis.com/v1/people/me?personFields=birthdays";

export interface BirthdayMonthDay {
  /** Calendar month (1 = January .. 12 = December) */
  month: number;
  /** Calendar day of month (1..31) */
  day: number;
}

const MAX_DAYS_BY_MONTH: Record<number, number> = {
  1: 31,
  2: 29,
  3: 31,
  4: 30,
  5: 31,
  6: 30,
  7: 31,
  8: 31,
  9: 30,
  10: 31,
  11: 30,
  12: 31,
};

export function sanitizeBirthdayMonthDay(
  month: unknown,
  day: unknown
): BirthdayMonthDay | null {
  const parsePart = (v: unknown): number => {
    if (typeof v === "number") return v;
    if (typeof v === "string" && /^\d+$/.test(v.trim())) return Number(v.trim());
    return NaN;
  };
  const m = parsePart(month);
  const d = parsePart(day);
  if (!Number.isInteger(m) || !Number.isInteger(d)) return null;
  const maxDay = MAX_DAYS_BY_MONTH[m];
  if (!maxDay || d < 1 || d > maxDay) return null;
  return { month: m, day: d };
}

/**
 * Extract only month and day (never storing birth year) from a Google People API
 * `people/me?personFields=birthdays` response.
 */
export function extractBirthdayFromGooglePeoplePayload(
  payload: unknown
): BirthdayMonthDay | null {
  if (!payload || typeof payload !== "object") return null;
  const entries = (payload as { birthdays?: unknown }).birthdays;
  if (!Array.isArray(entries) || entries.length === 0) return null;

  let fallback: BirthdayMonthDay | null = null;
  for (const raw of entries) {
    if (!raw || typeof raw !== "object") continue;
    const entry = raw as {
      metadata?: { primary?: unknown; source?: { type?: unknown } };
      date?: { month?: unknown; day?: unknown };
    };
    const parsed = sanitizeBirthdayMonthDay(entry.date?.month, entry.date?.day);
    if (!parsed) continue;
    if (
      entry.metadata?.source?.type === "ACCOUNT" ||
      entry.metadata?.primary === true
    ) {
      return parsed;
    }
    if (!fallback) {
      fallback = parsed;
    }
  }
  return fallback;
}

/**
 * Fetch the signed-in Google account's birthday (month and day only) using the
 * short-lived OAuth provider access token. Never throws on errors.
 */
export async function fetchGoogleAccountBirthday(
  accessToken: string,
  fetchImpl: typeof fetch = fetch
): Promise<BirthdayMonthDay | null> {
  const token = accessToken.trim();
  if (!token) return null;
  try {
    const res = await fetchImpl(GOOGLE_PEOPLE_BIRTHDAY_URL, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/json",
      },
      cache: "no-store",
      signal: AbortSignal.timeout(6_000),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as unknown;
    return extractBirthdayFromGooglePeoplePayload(data);
  } catch {
    return null;
  }
}

export function extractBirthdayFromUserMetadata(
  metadata: Record<string, unknown> | null | undefined
): BirthdayMonthDay | null {
  if (!metadata || typeof metadata !== "object") return null;
  return sanitizeBirthdayMonthDay(metadata.birthday_month, metadata.birthday_day);
}

function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

function matchesBirthdayCalendarDate(
  birthday: BirthdayMonthDay,
  year: number,
  month: number,
  day: number
): boolean {
  if (birthday.month === month && birthday.day === day) {
    return true;
  }
  if (
    birthday.month === 2 &&
    birthday.day === 29 &&
    !isLeapYear(year) &&
    month === 2 &&
    day === 28
  ) {
    return true;
  }
  return false;
}

const STUDY_DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;

/**
 * Return true when the user's local calendar date — or their active effective study
 * date (e.g. when studying tomorrow early after 22:00) — matches their birthday.
 * Leap-day (Feb 29) birthdays celebrate on Feb 28 in non-leap years.
 */
export function isBirthdayToday(
  birthday: BirthdayMonthDay | null | undefined,
  now: Date = new Date(),
  effectiveStudyDate?: string | null
): boolean {
  if (!birthday) return false;
  if (
    matchesBirthdayCalendarDate(
      birthday,
      now.getFullYear(),
      now.getMonth() + 1,
      now.getDate()
    )
  ) {
    return true;
  }
  if (typeof effectiveStudyDate === "string") {
    const m = STUDY_DATE_RE.exec(effectiveStudyDate.trim());
    if (m) {
      const year = Number(m[1]);
      const month = Number(m[2]);
      const day = Number(m[3]);
      if (matchesBirthdayCalendarDate(birthday, year, month, day)) {
        return true;
      }
    }
  }
  return false;
}
