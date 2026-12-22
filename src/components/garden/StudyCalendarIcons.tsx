"use client";

import { useState } from "react";
import { useNook } from "@/context/NookProvider";
import {
  formatReadableDateKey,
  formatStudyDuration,
  getOrderedDayIcons,
  isCalendarDayActive,
  splitBottomAnchoredIcons,
  type CalendarActivityType,
  type CalendarRangeSummary,
  type ResolvedCalendarDay,
} from "@/lib/study-calendar";
import type { UiLocale } from "@/types/nook";

export function useIsLightTheme(): boolean {
  const { state } = useNook();
  return state.settings.theme === "light";
}

export function getCalendarTilePalette(
  level: 0 | 1 | 2 | 3,
  isLight: boolean
): { bg: string; border: string; icon: string } {
  if (isLight) {
    return [
      {
        bg: "rgba(24, 26, 29, 0.03)",
        border: "rgba(24, 26, 29, 0.09)",
        icon: "rgba(63, 110, 84, 0.72)",
      },
      {
        bg: "rgba(63, 110, 84, 0.13)",
        border: "rgba(63, 110, 84, 0.24)",
        icon: "rgba(44, 88, 63, 0.92)",
      },
      {
        bg: "rgba(63, 110, 84, 0.24)",
        border: "rgba(63, 110, 84, 0.38)",
        icon: "rgba(31, 70, 48, 0.96)",
      },
      {
        bg: "rgba(63, 110, 84, 0.38)",
        border: "rgba(63, 110, 84, 0.56)",
        icon: "rgba(21, 52, 35, 1)",
      },
    ][level];
  }
  return [
    {
      bg: "rgba(255, 255, 255, 0.025)",
      border: "rgba(255, 255, 255, 0.07)",
      icon: "rgba(170, 196, 178, 0.65)",
    },
    {
      bg: "rgba(134, 184, 154, 0.12)",
      border: "rgba(134, 184, 154, 0.22)",
      icon: "rgba(170, 214, 188, 0.9)",
    },
    {
      bg: "rgba(134, 184, 154, 0.24)",
      border: "rgba(134, 184, 154, 0.38)",
      icon: "rgba(202, 234, 214, 0.96)",
    },
    {
      bg: "rgba(134, 184, 154, 0.38)",
      border: "rgba(134, 184, 154, 0.58)",
      icon: "rgba(232, 250, 238, 1)",
    },
  ][level];
}

export function CalendarGlyph({
  type,
  size = 14,
  className = "",
}: {
  type: CalendarActivityType | "calendar" | "trip" | "dev";
  size?: number;
  className?: string;
}) {
  if (type === "dev") {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={className}
        aria-hidden="true"
      >
        <polyline points="16 18 22 12 16 6" />
        <polyline points="8 6 2 12 8 18" />
      </svg>
    );
  }
  if (type === "trip") {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={className}
        aria-hidden="true"
      >
        <path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z" />
      </svg>
    );
  }
  if (type === "bloom") {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.45"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={className}
        aria-hidden="true"
      >
        <path d="M3.2 13.4h9.6" opacity="0.55" />
        <path d="M8 13.4V5.2" />
        <path
          d="M8 10.2c-2.6-.35-4.1-1.85-4.1-3.7 2.25 0 3.75 1.5 4.1 3.7Z"
          fill="currentColor"
          fillOpacity="0.16"
        />
        <path
          d="M8 7.6c2.6-.35 4.1-1.85 4.1-3.7-2.25 0-3.75 1.5-4.1 3.7Z"
          fill="currentColor"
          fillOpacity="0.16"
        />
      </svg>
    );
  }
  if (type === "calendar") {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.45"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={className}
        aria-hidden="true"
      >
        <rect x="2" y="3.2" width="12" height="10.6" rx="2" />
        <path d="M5.2 2v2.4M10.8 2v2.4M2 6.8h12" />
      </svg>
    );
  }
  if (type === "essay") {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.45"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={className}
        aria-hidden="true"
      >
        <path d="M11.6 2.4a1.5 1.5 0 0 1 2.1 2.1L6.2 12l-3 .8.8-3 7.6-7.4Z" />
        <path d="M9.8 4.2l2 2" />
      </svg>
    );
  }
  if (type === "chat") {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.45"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={className}
        aria-hidden="true"
      >
        <path d="M3 4.2A1.7 1.7 0 0 1 4.7 2.5h6.6A1.7 1.7 0 0 1 13 4.2v4.6a1.7 1.7 0 0 1-1.7 1.7H7l-3 2.5v-2.5h-.3A1.7 1.7 0 0 1 2 8.8V4.2h1Z" />
      </svg>
    );
  }
  if (type === "read") {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.45"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={className}
        aria-hidden="true"
      >
        <path d="M8 4.2c-1.3-1-3.3-1.2-5-.7v8.4c1.7-.5 3.7-.3 5 .7m0-8.4c1.3-1 3.3-1.2 5-.7v8.4c-1.7-.5-3.7-.3-5 .7m0-8.4v8.4" />
      </svg>
    );
  }
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.45"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <rect x="2" y="3.2" width="12" height="9.6" rx="2.2" />
      <path d="M6.8 6.1l3.2 1.9-3.2 1.9V6.1Z" fill="currentColor" stroke="none" />
    </svg>
  );
}

/**
 * Responsive day icon stack:
 * - Mobile (< sm): 9px icons in a compact 2-row bottom-right stack (up to 3 on bottom, 1 to 2 above) so 5 icons fit inside 50px tiles without clipping.
 * - Narrow tablet (sm to < md): 2-row bottom-right stack (up to 3 across).
 * - Desktop (md+): all up to 5 icons sit cleanly on a single bottom-right row.
 */
export function CalendarDayIconStack({
  day,
  iconColor,
  size = 13,
}: {
  day: ResolvedCalendarDay | undefined;
  iconColor: string;
  size?: number;
}) {
  const icons = getOrderedDayIcons(day);
  if (icons.length === 0) return null;
  const { topRow, bottomRow } = splitBottomAnchoredIcons(icons);
  const desktopSize = Math.min(size, 12);

  return (
    <div style={{ color: iconColor }}>
      {/* Mobile: 9px icons in a 2-row bottom-right stack (up to 3 across = 30px wide, 20px tall) */}
      <div className="flex flex-col items-end gap-[2px] sm:hidden">
        {topRow.length > 0 && (
          <div className="flex items-center justify-end gap-[1.5px]">
            {topRow.map((type) => (
              <CalendarGlyph key={type} type={type} size={9} />
            ))}
          </div>
        )}
        <div className="flex items-center justify-end gap-[1.5px]">
          {bottomRow.map((type) => (
            <CalendarGlyph key={type} type={type} size={9} />
          ))}
        </div>
      </div>

      {/* Narrow tablet (sm to < md): bottom-anchored 3-across right-aligned stack */}
      <div className="hidden flex-col items-end gap-0.5 sm:flex md:hidden">
        {topRow.length > 0 && (
          <div className="flex items-center justify-end gap-1">
            {topRow.map((type) => (
              <CalendarGlyph key={type} type={type} size={size} />
            ))}
          </div>
        )}
        <div className="flex items-center justify-end gap-1">
          {bottomRow.map((type) => (
            <CalendarGlyph key={type} type={type} size={size} />
          ))}
        </div>
      </div>

      {/* Desktop (md+): all up to 5 icons in a single right-aligned bottom row */}
      <div className="hidden items-center justify-end gap-[3px] md:flex">
        {icons.map((type) => (
          <CalendarGlyph key={type} type={type} size={desktopSize} />
        ))}
      </div>
    </div>
  );
}

/**
 * Unified 3-card stat header (Option A), identical across Month and Year views.
 */
export function CalendarStatsCards({
  summary,
  locale,
}: {
  summary: CalendarRangeSummary;
  locale: UiLocale;
}) {
  const isPt = locale === "pt";
  const activityTypes: Array<{
    id: "read" | "watch" | "chat" | "essay";
    label: string;
  }> = [
    { id: "read", label: isPt ? "Leituras" : "Reads" },
    { id: "watch", label: isPt ? "Vídeos" : "Videos" },
    { id: "chat", label: isPt ? "Monólogos" : "Monologues" },
    { id: "essay", label: isPt ? "Redações" : "Essays" },
  ];

  return (
    <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3 sm:gap-2.5">
      <div className="flex min-w-0 items-center gap-2 rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] px-2.5 py-1.5 sm:gap-3 sm:px-3.5 sm:py-2.5">
        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[var(--nook-accent-soft)] text-[var(--nook-accent)] sm:h-8 sm:w-8">
          <CalendarGlyph type="calendar" size={14} />
        </span>
        <div className="min-w-0">
          <div className="font-mono text-xs font-semibold leading-tight tabular-nums text-[var(--nook-ink)] sm:text-sm">
            {summary.activeDays}
          </div>
          <div className="truncate text-[11px] leading-tight text-[var(--nook-ink-muted)] sm:text-xs">
            {isPt ? "Dias ativos" : "Active days"}
          </div>
        </div>
      </div>

      <div className="flex min-w-0 items-center gap-2 rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] px-2.5 py-1.5 sm:gap-3 sm:px-3.5 sm:py-2.5">
        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[var(--nook-accent-soft)] text-[var(--nook-accent)] sm:h-8 sm:w-8">
          <CalendarGlyph type="bloom" size={15} />
        </span>
        <div className="min-w-0">
          <div className="font-mono text-xs font-semibold leading-tight tabular-nums text-[var(--nook-ink)] sm:text-sm">
            {summary.counts.bloom}
          </div>
          <div className="truncate text-[11px] leading-tight text-[var(--nook-ink-muted)] sm:text-xs">
            {isPt ? "Florações" : "Full blooms"}
          </div>
        </div>
      </div>

      <div className="col-span-2 flex min-w-0 flex-row flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] px-2.5 py-1.5 sm:col-span-1 sm:flex-col sm:flex-nowrap sm:items-stretch sm:justify-center sm:gap-1 sm:px-3.5 sm:py-2.5">
        <div className="flex items-baseline gap-1.5 sm:justify-between sm:gap-2">
          <span className="font-mono text-xs font-semibold leading-tight tabular-nums text-[var(--nook-ink)] sm:text-sm">
            {summary.activitiesTotal}
          </span>
          <span className="text-[11px] text-[var(--nook-ink-muted)] sm:text-xs">
            {isPt ? "Atividades" : "Activities"}
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[var(--nook-ink-muted)] sm:flex-nowrap sm:justify-between sm:gap-2">
          {activityTypes.map((act) => (
            <span
              key={act.id}
              title={act.label}
              className="inline-flex items-center gap-1"
            >
              <CalendarGlyph
                type={act.id}
                size={12}
                className="text-[var(--nook-accent)]"
              />
              <span className="font-mono font-medium tabular-nums text-[var(--nook-ink)]">
                {summary.counts[act.id]}
              </span>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

function CalendarDayPreviewBody({
  day,
  locale,
}: {
  day: ResolvedCalendarDay | undefined;
  locale: UiLocale;
}) {
  const isPt = locale === "pt";
  const active = isCalendarDayActive(day);

  if (!active) {
    const hasStudyTime = Boolean(day && day.totalStudySeconds >= 1);
    return (
      <p className="text-[var(--nook-ink-muted)]">
        {hasStudyTime
          ? isPt
            ? "Tempo de estudo registrado."
            : "Study time logged."
          : isPt
            ? "Nenhum estudo registrado."
            : "No study logged."}
      </p>
    );
  }

  return (
    <div className="space-y-1.5">
      {day && day.items.length > 0 ? (
        day.items.slice(0, 7).map((item) => (
          <div
            key={item.id}
            className="flex items-start gap-2 leading-snug text-[var(--nook-ink-muted)]"
          >
            <span className="mt-0.5 shrink-0 text-[var(--nook-accent)]">
              <CalendarGlyph type={item.type} size={12} />
            </span>
            <span className="min-w-0 flex-1 text-[var(--nook-ink)]">
              {item.text}
            </span>
          </div>
        ))
      ) : (
        <p className="text-[var(--nook-ink-muted)]">
          {day && day.dailyGoalReached
            ? isPt
              ? "Meta diária de estudo concluída."
              : "Daily study goal reached."
            : isPt
              ? "Cartões revisados."
              : "Study cards reviewed."}
        </p>
      )}
      {day && day.items.length > 7 && (
        <p className="text-[11px] text-[var(--nook-ink-subtle)]">
          {isPt
            ? `+${day.items.length - 7} mais`
            : `+${day.items.length - 7} more`}
        </p>
      )}
    </div>
  );
}

/**
 * Quiet floating hover tooltip shared across Garden 7-day strip, Month view, and Year view.
 */
export function CalendarTooltipCard({
  dateKey,
  day,
  locale,
  position,
}: {
  dateKey: string;
  day: ResolvedCalendarDay | undefined;
  locale: UiLocale;
  position: { x: number; y: number };
}) {
  const isPt = locale === "pt";
  const hasStudyTime = Boolean(day && day.totalStudySeconds >= 1);
  const hasDevTime = Boolean(day && (day.devSeconds ?? 0) >= 1);

  return (
    <div
      className="pointer-events-none fixed z-50 w-60 rounded-xl border border-[var(--nook-border-strong)] bg-[var(--nook-surface)] p-3 text-xs shadow-xl"
      style={{
        left: `${position.x}px`,
        top: `${position.y}px`,
      }}
    >
      <div className="mb-1.5 space-y-0.5">
        <div className="flex items-center justify-between gap-2">
          <span className="font-semibold text-[var(--nook-ink)]">
            {formatReadableDateKey(dateKey, locale, true)}
          </span>
          {day?.tripDay && (
            <span className="inline-flex shrink-0 items-center gap-1 text-[10.5px] font-medium text-[var(--nook-warn)]">
              <CalendarGlyph type="trip" size={10} />
              <span>{isPt ? "Viagem" : "Trip"}</span>
            </span>
          )}
        </div>
        {(hasStudyTime || hasDevTime) && day && (
          <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-medium tabular-nums">
            {hasStudyTime && (
              <span className="text-[var(--nook-accent)]">
                {isPt
                  ? `${formatStudyDuration(day.totalStudySeconds)} estudados`
                  : `${formatStudyDuration(day.totalStudySeconds)} studied`}
              </span>
            )}
            {hasStudyTime && hasDevTime && (
              <span
                className="h-2.5 w-px bg-[var(--nook-border)]"
                aria-hidden="true"
              />
            )}
            {hasDevTime && (
              <span className="inline-flex items-center gap-1 text-[var(--nook-ink-muted)]">
                <CalendarGlyph type="dev" size={10} />
                <span>{formatStudyDuration(day.devSeconds ?? 0)} dev</span>
              </span>
            )}
          </div>
        )}
      </div>

      <CalendarDayPreviewBody day={day} locale={locale} />
    </div>
  );
}

export function getStudyTimeBreakdownEntries(
  day: ResolvedCalendarDay | undefined,
  locale: UiLocale
): Array<{ key: string; label: string; seconds: number }> {
  if (!day) return [];
  const isPt = locale === "pt";
  const lessonsSeconds =
    (day.timeSeconds.lesson_recap ?? 0) +
    (day.timeSeconds.lesson_practice ?? 0) +
    (day.timeSeconds.weak_spots ?? 0);

  return [
    {
      key: "study",
      label: isPt ? "Estudo" : "Study",
      seconds: day.timeSeconds.study ?? 0,
    },
    {
      key: "extra_study",
      label: isPt ? "Estudo extra" : "Extra study",
      seconds: day.timeSeconds.extra_study ?? 0,
    },
    {
      key: "lessons",
      label: isPt ? "Lições" : "Lessons",
      seconds: lessonsSeconds,
    },
    {
      key: "read",
      label: isPt ? "Leitura" : "Read",
      seconds: day.timeSeconds.read ?? 0,
    },
    {
      key: "watch",
      label: isPt ? "Assistir" : "Watch",
      seconds: day.timeSeconds.watch ?? 0,
    },
    {
      key: "chat",
      label: isPt ? "Conversa" : "Chat",
      seconds: day.timeSeconds.chat ?? 0,
    },
    {
      key: "essay",
      label: isPt ? "Redação" : "Essays",
      seconds: day.timeSeconds.essay ?? 0,
    },
    {
      key: "ask",
      label: isPt ? "Perguntar ao nook" : "Ask nook",
      seconds: day.timeSeconds.ask ?? 0,
    },
  ].filter((e) => e.seconds >= 1);
}

/**
 * Inline tap-to-peek day summary shown below the Garden 7-day Almanac strip on touch devices.
 */
export function CalendarDayPeekCard({
  dateKey,
  day,
  locale,
  onClose,
}: {
  dateKey: string;
  day: ResolvedCalendarDay | undefined;
  locale: UiLocale;
  onClose: () => void;
}) {
  const isPt = locale === "pt";
  const [expandedDateKey, setExpandedDateKey] = useState<string | null>(null);
  const timeBreakdownOpen = expandedDateKey === dateKey;
  const hasStudyTime = Boolean(day && day.totalStudySeconds >= 1);
  const hasDevTime = Boolean(day && (day.devSeconds ?? 0) >= 1);
  const timeEntries = hasStudyTime
    ? getStudyTimeBreakdownEntries(day, locale)
    : [];

  return (
    <div className="mt-2.5 rounded-xl border border-[var(--nook-border-strong)] bg-[var(--nook-bg)] p-3 text-xs">
      <div className="mb-1.5 flex items-start justify-between gap-2">
        <div className="space-y-0.5">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-[var(--nook-ink)]">
              {formatReadableDateKey(dateKey, locale, true)}
            </span>
            {day?.tripDay && (
              <span className="inline-flex shrink-0 items-center gap-1 text-[10.5px] font-medium text-[var(--nook-warn)]">
                <CalendarGlyph type="trip" size={10} />
                <span>{isPt ? "Modo viagem" : "Trip mode"}</span>
              </span>
            )}
          </div>
          {(hasStudyTime || hasDevTime) && day && (
            <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-medium tabular-nums">
              {hasStudyTime && (
                timeEntries.length > 0 ? (
                  <button
                    type="button"
                    onClick={() =>
                      setExpandedDateKey((prev) => (prev === dateKey ? null : dateKey))
                    }
                    aria-expanded={timeBreakdownOpen}
                    className="inline-flex items-center gap-1 text-[var(--nook-accent)] transition-opacity hover:opacity-80"
                  >
                    <span>
                      {isPt
                        ? `${formatStudyDuration(day.totalStudySeconds)} estudados`
                        : `${formatStudyDuration(day.totalStudySeconds)} studied`}
                    </span>
                    <span aria-hidden="true">{timeBreakdownOpen ? "▴" : "▾"}</span>
                  </button>
                ) : (
                  <span className="text-[var(--nook-accent)]">
                    {isPt
                      ? `${formatStudyDuration(day.totalStudySeconds)} estudados`
                      : `${formatStudyDuration(day.totalStudySeconds)} studied`}
                  </span>
                )
              )}
              {hasStudyTime && hasDevTime && (
                <span
                  className="h-2.5 w-px bg-[var(--nook-border)]"
                  aria-hidden="true"
                />
              )}
              {hasDevTime && (
                <span className="inline-flex items-center gap-1 text-[var(--nook-ink-muted)]">
                  <CalendarGlyph type="dev" size={10} />
                  <span>{formatStudyDuration(day.devSeconds ?? 0)} dev</span>
                </span>
              )}
            </div>
          )}
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label={isPt ? "Fechar" : "Close"}
          className="-m-1 rounded-md p-1 text-sm leading-none text-[var(--nook-ink-muted)] transition-colors hover:text-[var(--nook-ink)]"
        >
          ×
        </button>
      </div>

      {hasStudyTime && timeBreakdownOpen && timeEntries.length > 0 && (
        <div className="mb-2 flex flex-wrap gap-x-3.5 gap-y-1 rounded-lg border border-[var(--nook-border)] bg-[var(--nook-surface)] px-2.5 py-1.5 text-[11px] tabular-nums text-[var(--nook-ink-muted)]">
          {timeEntries.map((entry) => (
            <span key={entry.key}>
              {entry.label}{" "}
              <strong className="font-medium text-[var(--nook-ink)]">
                {formatStudyDuration(entry.seconds)}
              </strong>
            </span>
          ))}
        </div>
      )}

      <CalendarDayPreviewBody day={day} locale={locale} />
    </div>
  );
}
