"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useNook } from "@/context/NookProvider";
import { useMessages } from "@/i18n/useMessages";
import { resolveEffectiveStudyDate } from "@/lib/fsrs";
import {
  buildStudyCalendarMap,
  formatShortWeekdayForKey,
  getCalendarDayLevel,
  getLastNDaysKeys,
  parseDateKey,
} from "@/lib/study-calendar";
import {
  CalendarDayIconStack,
  CalendarGlyph,
  CalendarTooltipCard,
  getCalendarTilePalette,
  useIsLightTheme,
} from "./StudyCalendarIcons";

export function GardenWeekStrip() {
  const { state, langFilter, nowMs } = useNook();
  const { locale } = useMessages();
  const isPt = locale === "pt";
  const isLight = useIsLightTheme();

  const [hovered, setHovered] = useState<{
    dateKey: string;
    x: number;
    y: number;
  } | null>(null);

  const now = useMemo(() => new Date(nowMs), [nowMs]);
  const todayKey = useMemo(
    () => resolveEffectiveStudyDate(state.dailyEffort, now),
    [state.dailyEffort, now]
  );

  const daysMap = useMemo(
    () =>
      buildStudyCalendarMap({
        state,
        langFilter,
        locale,
        now,
      }),
    [state, langFilter, locale, now]
  );

  const last7Keys = useMemo(() => getLastNDaysKeys(todayKey, 7), [todayKey]);

  const updateHover = (dateKey: string, clientX: number, clientY: number) => {
    const tooltipWidth = 240;
    const x = Math.min(
      Math.max(12, clientX - tooltipWidth / 2),
      window.innerWidth - tooltipWidth - 12
    );
    const y = Math.max(12, clientY - 128);
    setHovered({ dateKey, x, y });
  };

  return (
    <section className="space-y-3 rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)] p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="inline-flex items-center gap-2">
          <span className="text-[var(--nook-accent)]">
            <CalendarGlyph type="calendar" size={14} />
          </span>
          <span className="text-sm font-semibold text-[var(--nook-ink)]">
            {isPt ? "Últimos 7 dias" : "Last 7 days"}
          </span>
        </div>

        <Link
          href="/garden/calendar"
          className="font-medium text-[var(--nook-accent)] transition-opacity hover:opacity-80"
        >
          {isPt ? "Abrir calendário completo →" : "Open full calendar →"}
        </Link>
      </div>

      <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
        {last7Keys.map((dateKey) => {
          const day = daysMap.get(dateKey);
          const level = getCalendarDayLevel(day);
          const palette = getCalendarTilePalette(level, isLight);
          const isToday = dateKey === todayKey;
          const hasBloom = Boolean(day?.items.some((i) => i.type === "bloom"));
          const parsed = parseDateKey(dateKey);
          const weekday = formatShortWeekdayForKey(dateKey, locale);

          return (
            <Link
              key={dateKey}
              href={`/garden/calendar?date=${dateKey}`}
              onMouseMove={(e) => updateHover(dateKey, e.clientX, e.clientY)}
              onMouseLeave={() => setHovered(null)}
              className="flex min-h-[76px] min-w-0 flex-col justify-between overflow-hidden rounded-xl p-1.5 transition-colors hover:brightness-105 sm:min-h-[82px] sm:p-2.5"
              style={{
                backgroundColor: palette.bg,
                border: `1px solid ${hasBloom ? "var(--nook-accent)" : palette.border}`,
              }}
            >
              <div className="flex flex-col items-center gap-1 sm:flex-row sm:items-baseline sm:justify-between">
                <span
                  className={`text-[11px] leading-none ${
                    isToday
                      ? "font-semibold text-[var(--nook-ink)]"
                      : "text-[var(--nook-ink-muted)]"
                  }`}
                >
                  {weekday.slice(0, 3)}
                </span>
                <span
                  className={`font-mono text-[11px] leading-none tabular-nums ${
                    isToday
                      ? "font-semibold text-[var(--nook-ink)]"
                      : "text-[var(--nook-ink-subtle)]"
                  }`}
                >
                  {parsed?.day ?? ""}
                </span>
              </div>

              <div className="flex justify-center pt-1 sm:justify-start">
                <CalendarDayIconStack
                  day={day}
                  iconColor={palette.icon}
                  size={12}
                />
              </div>
            </Link>
          );
        })}
      </div>

      {hovered && (
        <CalendarTooltipCard
          dateKey={hovered.dateKey}
          day={daysMap.get(hovered.dateKey)}
          locale={locale}
          position={{ x: hovered.x, y: hovered.y }}
        />
      )}
    </section>
  );
}
