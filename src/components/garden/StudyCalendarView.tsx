"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useNook } from "@/context/NookProvider";
import {
  getCachedGradedReadings,
  loadGradedReadings,
} from "@/data/graded-reading-loader";
import { TADOKU_BOOKS } from "@/data/tadoku-books";
import { CURATED_WATCH_VIDEOS } from "@/data/watch-videos";
import { useMessages } from "@/i18n/useMessages";
import { resolveEffectiveStudyDate } from "@/lib/fsrs";
import {
  buildStudyCalendarMap,
  computeKnownSoFar,
  formatAbbrevMonthName,
  formatDateKey,
  formatMonthTitle,
  formatReadableDateKey,
  formatShortMonthName,
  formatStudyDuration,
  getCalendarDayLevel,
  getCalendarNavigationBounds,
  getDaysInMonth,
  getFirstWeekdayOfMonth,
  getMonthDateKeys,
  getYearDateKeys,
  isBeforeCalendarStartMonth,
  isCalendarDayActive,
  parseDateKey,
  resolveCalendarItemHref,
  summarizeCalendarRange,
  summarizeCalendarTimeRange,
} from "@/lib/study-calendar";
import {
  CalendarDayIconStack,
  CalendarGlyph,
  CalendarStatsCards,
  CalendarTooltipCard,
  getCalendarTilePalette,
  getStudyTimeBreakdownEntries,
  useIsLightTheme,
} from "./StudyCalendarIcons";

type CalendarViewMode = "month" | "year";

const DOW_EN = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const DOW_PT = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

export function StudyCalendarView() {
  const {
    state,
    hydrated,
    hasLocalCache,
    cloudSyncReady,
    units,
    allItems,
    customReadings,
    customVideos,
    langFilter,
    nowMs,
    aiAllowed,
    isAdmin,
  } = useNook();
  const { locale } = useMessages();
  const searchParams = useSearchParams();
  const isPt = locale === "pt";
  const isLight = useIsLightTheme();

  const [builtInReadingIds, setBuiltInReadingIds] = useState<string[]>(() =>
    (getCachedGradedReadings() ?? []).map((r) => r.id)
  );
  useEffect(() => {
    if (builtInReadingIds.length > 0) return;
    let cancelled = false;
    void loadGradedReadings()
      .then((items) => {
        if (!cancelled) {
          setBuiltInReadingIds(items.map((r) => r.id));
        }
      })
      .catch(() => {
        // Leave empty if catalog chunk fails offline
      });
    return () => {
      cancelled = true;
    };
  }, [builtInReadingIds.length]);

  const calendarLinkTargets = useMemo(() => {
    const validReadingIds = new Set<string>(builtInReadingIds);
    for (const r of customReadings) validReadingIds.add(r.id);
    if (aiAllowed || isAdmin) {
      for (const b of TADOKU_BOOKS) validReadingIds.add(b.id);
    }
    const validVideoIds = new Set<string>();
    for (const v of CURATED_WATCH_VIDEOS) validVideoIds.add(v.id);
    for (const v of customVideos) validVideoIds.add(v.id);
    const validCompositionIds = new Set<string>(state.compositions.map((c) => c.id));
    const validSpeciesIds = new Set<string>(state.gardenBlooms.map((b) => b.speciesId));
    return {
      validReadingIds,
      validVideoIds,
      validCompositionIds,
      validSpeciesIds,
    };
  }, [
    aiAllowed,
    builtInReadingIds,
    customReadings,
    customVideos,
    isAdmin,
    state.compositions,
    state.gardenBlooms,
  ]);

  const now = useMemo(() => new Date(nowMs), [nowMs]);
  const todayKey = useMemo(
    () => resolveEffectiveStudyDate(state.dailyEffort, now),
    [state.dailyEffort, now]
  );
  const todayParsed = useMemo(
    () =>
      parseDateKey(todayKey) ?? {
        year: now.getFullYear(),
        monthIndex: now.getMonth(),
        day: now.getDate(),
      },
    [todayKey, now]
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

  const allDaysMap = useMemo(
    () =>
      langFilter === "ALL"
        ? daysMap
        : buildStudyCalendarMap({
            state,
            langFilter: "ALL",
            locale,
            now,
          }),
    [daysMap, langFilter, state, locale, now]
  );

  const calendarBounds = useMemo(
    () =>
      getCalendarNavigationBounds(
        allDaysMap,
        todayParsed.year,
        todayParsed.monthIndex
      ),
    [allDaysMap, todayParsed.year, todayParsed.monthIndex]
  );
  const {
    minYear: minCalendarYear,
    minMonthIndex: minCalendarMonth,
    maxYear: maxCalendarYear,
  } = calendarBounds;

  const urlViewParam = searchParams.get("view");
  const urlDateParam = searchParams.get("date");
  const urlDateParsed = useMemo(() => {
    if (!urlDateParam) return null;
    const parsed = parseDateKey(urlDateParam);
    if (!parsed || parsed.year < minCalendarYear || parsed.year > maxCalendarYear) {
      return null;
    }
    return parsed;
  }, [urlDateParam, minCalendarYear, maxCalendarYear]);

  const [manualViewMode, setManualViewMode] = useState<CalendarViewMode | null>(null);
  const [manualCursor, setManualCursor] = useState<{
    year: number;
    monthIndex: number;
  } | null>(null);
  const [manualSelectedDateKey, setManualSelectedDateKey] = useState<string | null>(null);
  const [timeBreakdownOpen, setTimeBreakdownOpen] = useState(false);
  const [hovered, setHovered] = useState<{
    dateKey: string;
    x: number;
    y: number;
  } | null>(null);

  const viewMode: CalendarViewMode =
    manualViewMode ??
    (urlViewParam === "year" || urlViewParam === "month" ? urlViewParam : "month");
  const rawCursorYear = manualCursor?.year ?? urlDateParsed?.year ?? todayParsed.year;
  const cursorYear = Math.min(maxCalendarYear, Math.max(minCalendarYear, rawCursorYear));
  const rawCursorMonth =
    manualCursor?.monthIndex ?? urlDateParsed?.monthIndex ?? todayParsed.monthIndex;
  const minMonthForCursorYear =
    cursorYear === minCalendarYear ? minCalendarMonth : 0;
  const cursorMonth = Math.min(11, Math.max(minMonthForCursorYear, rawCursorMonth));
  const rawSelectedDateKey =
    manualSelectedDateKey ?? (urlDateParsed && urlDateParam ? urlDateParam : todayKey);
  const selectedParsed = parseDateKey(rawSelectedDateKey);
  const selectedDateKey =
    selectedParsed &&
    selectedParsed.year >= minCalendarYear &&
    selectedParsed.year <= maxCalendarYear &&
    selectedParsed.year === cursorYear &&
    selectedParsed.monthIndex === cursorMonth
      ? rawSelectedDateKey
      : cursorYear === todayParsed.year && cursorMonth === todayParsed.monthIndex
        ? todayKey
        : formatDateKey(cursorYear, cursorMonth, 1);

  const monthKeys = useMemo(
    () => getMonthDateKeys(cursorYear, cursorMonth),
    [cursorYear, cursorMonth]
  );
  const yearKeys = useMemo(() => getYearDateKeys(cursorYear), [cursorYear]);

  const activePeriodKeys = viewMode === "month" ? monthKeys : yearKeys;

  const activeSummary = useMemo(
    () => summarizeCalendarRange(daysMap, activePeriodKeys),
    [daysMap, activePeriodKeys]
  );

  const activeTimeSummary = useMemo(
    () => summarizeCalendarTimeRange(daysMap, activePeriodKeys),
    [daysMap, activePeriodKeys]
  );

  const knownSoFar = useMemo(
    () =>
      computeKnownSoFar({
        items: allItems,
        units,
        reviewStates: state.reviewStates,
        langFilter,
        periodDateKeys: activePeriodKeys,
        aiEnabled: aiAllowed,
      }),
    [allItems, units, state.reviewStates, langFilter, activePeriodKeys, aiAllowed]
  );

  const isViewingCurrentPeriod =
    viewMode === "month"
      ? cursorYear === todayParsed.year && cursorMonth === todayParsed.monthIndex
      : cursorYear === todayParsed.year;

  const syncCalendarUrl = (nextView: CalendarViewMode, nextDateKey: string | null) => {
    try {
      const url = new URL(window.location.href);
      if (nextView === "year") {
        url.searchParams.set("view", "year");
      } else {
        url.searchParams.delete("view");
      }
      if (nextDateKey && nextDateKey !== todayKey) {
        url.searchParams.set("date", nextDateKey);
      } else {
        url.searchParams.delete("date");
      }
      window.history.replaceState(null, "", `${url.pathname}${url.search}`);
    } catch {
      // Ignore history API errors
    }
  };

  const atMinPeriod =
    viewMode === "year"
      ? cursorYear <= minCalendarYear
      : cursorYear < minCalendarYear ||
        (cursorYear === minCalendarYear && cursorMonth <= minCalendarMonth);
  const atMaxPeriod =
    viewMode === "year"
      ? cursorYear >= maxCalendarYear
      : cursorYear > maxCalendarYear || (cursorYear === maxCalendarYear && cursorMonth >= 11);

  const stepPrev = () => {
    if (atMinPeriod) return;
    setHovered(null);
    if (viewMode === "year") {
      const nextYear = cursorYear - 1;
      const nextMonth =
        nextYear === minCalendarYear
          ? Math.max(minCalendarMonth, cursorMonth)
          : cursorMonth;
      setManualCursor({ year: nextYear, monthIndex: nextMonth });
      const isCurrentMonth =
        nextYear === todayParsed.year && nextMonth === todayParsed.monthIndex;
      const nextDate = isCurrentMonth ? todayKey : formatDateKey(nextYear, nextMonth, 1);
      setManualSelectedDateKey(nextDate);
      syncCalendarUrl("year", nextYear === todayParsed.year ? null : nextDate);
      return;
    }
    const nextYear = cursorMonth === 0 ? cursorYear - 1 : cursorYear;
    const nextMonth = cursorMonth === 0 ? 11 : cursorMonth - 1;
    if (isBeforeCalendarStartMonth(nextYear, nextMonth, calendarBounds)) return;
    setManualCursor({ year: nextYear, monthIndex: nextMonth });
    const isCurrentMonth =
      nextYear === todayParsed.year && nextMonth === todayParsed.monthIndex;
    const nextMonthDate = isCurrentMonth ? todayKey : formatDateKey(nextYear, nextMonth, 1);
    setManualSelectedDateKey(nextMonthDate);
    syncCalendarUrl("month", isCurrentMonth ? null : nextMonthDate);
  };

  const stepNext = () => {
    if (atMaxPeriod) return;
    setHovered(null);
    if (viewMode === "year") {
      const nextYear = cursorYear + 1;
      setManualCursor({ year: nextYear, monthIndex: cursorMonth });
      const isCurrentMonth =
        nextYear === todayParsed.year && cursorMonth === todayParsed.monthIndex;
      const nextDate = isCurrentMonth ? todayKey : formatDateKey(nextYear, cursorMonth, 1);
      setManualSelectedDateKey(nextDate);
      syncCalendarUrl("year", nextYear === todayParsed.year ? null : nextDate);
      return;
    }
    const nextYear = cursorMonth === 11 ? cursorYear + 1 : cursorYear;
    const nextMonth = cursorMonth === 11 ? 0 : cursorMonth + 1;
    setManualCursor({ year: nextYear, monthIndex: nextMonth });
    const isCurrentMonth =
      nextYear === todayParsed.year && nextMonth === todayParsed.monthIndex;
    const nextMonthDate = isCurrentMonth ? todayKey : formatDateKey(nextYear, nextMonth, 1);
    setManualSelectedDateKey(nextMonthDate);
    syncCalendarUrl("month", isCurrentMonth ? null : nextMonthDate);
  };

  const jumpToToday = () => {
    setHovered(null);
    setManualCursor({ year: todayParsed.year, monthIndex: todayParsed.monthIndex });
    setManualSelectedDateKey(todayKey);
    syncCalendarUrl(viewMode, null);
  };

  useEffect(() => {
    if (!hovered) return;
    const handleScroll = () => setHovered(null);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [hovered]);

  const handleSelectDay = (dateKey: string) => {
    setHovered(null);
    setManualSelectedDateKey(dateKey);
    syncCalendarUrl(viewMode, dateKey);
  };

  const updateHover = (dateKey: string, clientX: number, clientY: number) => {
    if (typeof window === "undefined" || !window.matchMedia("(hover: hover)").matches) {
      return;
    }
    const tooltipWidth = 240;
    const x = Math.min(
      Math.max(12, clientX - tooltipWidth / 2),
      window.innerWidth - tooltipWidth - 12
    );
    const y = Math.max(12, clientY - 128);
    setHovered({ dateKey, x, y });
  };

  const openMonthFromYear = (monthIndex: number, focusDateKey?: string) => {
    if (isBeforeCalendarStartMonth(cursorYear, monthIndex, calendarBounds)) return;
    setHovered(null);
    setManualCursor({ year: cursorYear, monthIndex });
    setManualViewMode("month");
    const targetDate = focusDateKey ?? formatDateKey(cursorYear, monthIndex, 1);
    setManualSelectedDateKey(targetDate);
    syncCalendarUrl("month", targetDate);
    window.scrollTo(0, 0);
  };

  const dowHeaders = isPt ? DOW_PT : DOW_EN;
  const firstDow = getFirstWeekdayOfMonth(cursorYear, cursorMonth);
  const totalMonthDays = getDaysInMonth(cursorYear, cursorMonth);
  const selectedDay = daysMap.get(selectedDateKey);
  const selectedActive = isCalendarDayActive(selectedDay);

  if (!hydrated || (!hasLocalCache && !cloudSyncReady)) {
    return (
      <div className="space-y-5" aria-hidden="true">
        <div className="h-9 w-48 rounded-xl border border-[var(--nook-border)] bg-[var(--nook-surface)]" />
        <div className="grid grid-cols-3 gap-3">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="h-20 rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)]"
            />
          ))}
        </div>
        <div className="min-h-[320px] rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)] p-4" />
      </div>
    );
  }

  return (
    <div className="-mt-3 space-y-2 sm:mt-0 sm:space-y-5">
      {/* Top navigation + view switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/garden"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--nook-ink-muted)] transition-colors hover:text-[var(--nook-ink)]"
        >
          ← {isPt ? "Voltar ao Jardim" : "Back to Garden"}
        </Link>

        <div className="inline-flex rounded-xl border border-[var(--nook-border)] bg-[var(--nook-surface)] p-0.5 text-xs">
          {(["month", "year"] as const).map((mode) => {
            const active = viewMode === mode;
            return (
              <button
                key={mode}
                type="button"
                onClick={() => {
                  setHovered(null);
                  setManualCursor({ year: cursorYear, monthIndex: cursorMonth });
                  setManualSelectedDateKey(selectedDateKey);
                  setManualViewMode(mode);
                  const dateForUrl =
                    mode === "year"
                      ? cursorYear === todayParsed.year
                        ? null
                        : formatDateKey(cursorYear, cursorMonth, 1)
                      : selectedDateKey;
                  syncCalendarUrl(mode, dateForUrl);
                }}
                className={`rounded-lg px-3 py-1 font-medium transition-colors ${
                  active
                    ? "bg-[var(--nook-accent-soft)] text-[var(--nook-accent)]"
                    : "text-[var(--nook-ink-muted)] hover:text-[var(--nook-ink)]"
                }`}
              >
                {mode === "month"
                  ? isPt
                    ? "Mês"
                    : "Month"
                  : isPt
                    ? "Ano"
                    : "Year"}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main calendar card */}
      <section className="space-y-2.5 rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)] p-2.5 sm:space-y-5 sm:p-6">
        {/* Period header + arrows */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={atMinPeriod}
              onClick={stepPrev}
              aria-label={isPt ? "Período anterior" : "Previous period"}
              className="flex h-7 w-7 items-center justify-center rounded-lg border border-[var(--nook-border)] bg-[var(--nook-bg)] text-xs text-[var(--nook-ink-muted)] transition-colors hover:border-[var(--nook-border-strong)] hover:text-[var(--nook-ink)] disabled:cursor-not-allowed disabled:opacity-35 sm:h-8 sm:w-8"
            >
              ‹
            </button>
            <h1 className="min-w-[140px] text-center text-sm font-semibold text-[var(--nook-ink)] sm:min-w-[148px] sm:text-base">
              {viewMode === "month"
                ? formatMonthTitle(cursorYear, cursorMonth, locale)
                : String(cursorYear)}
            </h1>
            <button
              type="button"
              onClick={stepNext}
              disabled={atMaxPeriod}
              aria-label={isPt ? "Próximo período" : "Next period"}
              className="flex h-7 w-7 items-center justify-center rounded-lg border border-[var(--nook-border)] bg-[var(--nook-bg)] text-xs text-[var(--nook-ink-muted)] transition-colors hover:border-[var(--nook-border-strong)] hover:text-[var(--nook-ink)] disabled:cursor-not-allowed disabled:opacity-35 sm:h-8 sm:w-8"
            >
              ›
            </button>
          </div>

          {!isViewingCurrentPeriod && (
            <button
              type="button"
              onClick={jumpToToday}
              className="rounded-lg border border-[var(--nook-border)] bg-[var(--nook-bg)] px-2.5 py-1 text-xs font-medium text-[var(--nook-ink-muted)] transition-colors hover:border-[var(--nook-accent-border)] hover:text-[var(--nook-accent)]"
            >
              {isPt ? "Hoje" : "Today"}
            </button>
          )}
        </div>

        {/* Unified stat header across both Month and Year */}
        <CalendarStatsCards
          summary={activeSummary}
          timeSummary={activeTimeSummary}
          isAdmin={isAdmin}
          locale={locale}
        />

        {/* Month view */}
        {viewMode === "month" ? (
          <div className="space-y-1 sm:space-y-2">
            <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-medium text-[var(--nook-ink-subtle)] sm:gap-2">
              {dowHeaders.map((dow) => (
                <div key={dow} className="py-0.5 sm:py-1">
                  {dow}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-1 sm:gap-2">
              {Array.from({ length: firstDow }, (_, idx) => (
                <div key={`pad-${idx}`} aria-hidden="true" />
              ))}

              {Array.from({ length: totalMonthDays }, (_, idx) => {
                const dayNum = idx + 1;
                const dateKey = formatDateKey(cursorYear, cursorMonth, dayNum);
                const day = daysMap.get(dateKey);
                const level = getCalendarDayLevel(day);
                const palette = getCalendarTilePalette(level, isLight);
                const isToday = dateKey === todayKey;
                const isSelected = dateKey === selectedDateKey;
                const hasBloom = Boolean(
                  day?.items.some((i) => i.type === "bloom")
                );
                const isFuture = dateKey > todayKey;

                return (
                  <button
                    key={dateKey}
                    type="button"
                    onClick={() => handleSelectDay(dateKey)}
                    onMouseMove={(e) => updateHover(dateKey, e.clientX, e.clientY)}
                    onMouseLeave={() => setHovered(null)}
                    className={`flex min-h-[50px] min-w-0 flex-col justify-between overflow-hidden rounded-lg px-[3px] py-1 text-left transition-all hover:brightness-105 sm:min-h-[78px] sm:rounded-xl sm:p-2 ${
                      isFuture ? "opacity-45" : ""
                    } ${isSelected ? "ring-1 ring-[var(--nook-accent)]" : ""}`}
                    style={{
                      backgroundColor: palette.bg,
                      border: `1px solid ${
                        isSelected || hasBloom
                          ? "var(--nook-accent)"
                          : palette.border
                      }`,
                    }}
                  >
                    <div className="flex items-center justify-between gap-0.5 px-0.5 sm:px-0">
                      <span
                        className={`font-mono text-[11px] leading-none tabular-nums sm:text-xs ${
                          isToday
                            ? "font-semibold text-[var(--nook-ink)] underline decoration-[var(--nook-ink-subtle)] underline-offset-2"
                            : "text-[var(--nook-ink)]"
                        }`}
                      >
                        {dayNum}
                      </span>
                      {day?.tripDay ? (
                        <CalendarGlyph
                          type="trip"
                          size={10}
                          className="shrink-0 text-[var(--nook-warn)] opacity-85 sm:h-[11px] sm:w-[11px]"
                        />
                      ) : day?.autoPausedDay ? (
                        <CalendarGlyph
                          type="freeze"
                          size={10}
                          className="shrink-0 text-[var(--nook-freeze)] opacity-85 sm:h-[11px] sm:w-[11px]"
                        />
                      ) : null}
                    </div>

                    <div className="flex justify-end pt-0.5 sm:pt-1">
                      <CalendarDayIconStack
                        day={day}
                        iconColor={palette.icon}
                        size={12}
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          /* Year view: 4x3 borderless on mobile so all 12 months + Perennials fit on one screen, 3x4 boxed on sm, 4x3 boxed on desktop (md+) */
          <div className="grid grid-cols-4 gap-x-2 gap-y-2.5 sm:grid-cols-3 sm:gap-3 md:grid-cols-4 md:gap-2.5">
            {Array.from({ length: 12 }, (_, monthIndex) => {
              const mFirstDow = getFirstWeekdayOfMonth(cursorYear, monthIndex);
              const mDays = getDaysInMonth(cursorYear, monthIndex);
              const mName = formatShortMonthName(monthIndex, locale);
              const mAbbrev = formatAbbrevMonthName(monthIndex, locale);
              const isBeforeStart = isBeforeCalendarStartMonth(
                cursorYear,
                monthIndex,
                calendarBounds
              );

              return (
                <div
                  key={monthIndex}
                  className="min-w-0 space-y-1 sm:space-y-2 sm:rounded-xl sm:border sm:border-[var(--nook-border)] sm:bg-[var(--nook-bg)] sm:p-3 md:space-y-1.5 md:p-2.5"
                >
                  {isBeforeStart ? (
                    <div className="flex w-full items-center justify-between text-left text-[11px] font-semibold leading-none text-[var(--nook-ink-subtle)] opacity-60 sm:text-xs sm:leading-normal">
                      <span className="sm:hidden">{mAbbrev}</span>
                      <span className="hidden sm:inline">{mName}</span>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => openMonthFromYear(monthIndex)}
                      className="flex w-full items-center justify-between text-left text-[11px] font-semibold leading-none text-[var(--nook-ink)] transition-colors hover:text-[var(--nook-accent)] sm:text-xs sm:leading-normal"
                    >
                      <span className="sm:hidden">{mAbbrev}</span>
                      <span className="hidden sm:inline">{mName}</span>
                      <span className="hidden text-[11px] font-normal text-[var(--nook-ink-subtle)] sm:inline">
                        →
                      </span>
                    </button>
                  )}

                  <div className="grid grid-cols-7 gap-[1.5px] sm:gap-1 md:gap-[3px]">
                    {Array.from({ length: mFirstDow }, (_, padIdx) => (
                      <div key={`ypad-${monthIndex}-${padIdx}`} aria-hidden="true" />
                    ))}

                    {Array.from({ length: mDays }, (_, dIdx) => {
                      const dayNum = dIdx + 1;
                      const dateKey = formatDateKey(cursorYear, monthIndex, dayNum);
                      const day = daysMap.get(dateKey);
                      const level = getCalendarDayLevel(day);
                      const palette = getCalendarTilePalette(level, isLight);
                      const isFuture = dateKey > todayKey;

                      if (isBeforeStart) {
                        return (
                          <div
                            key={dateKey}
                            aria-hidden="true"
                            className="aspect-square w-full rounded-[2px] opacity-35 sm:rounded-[4px] md:rounded-[3px]"
                            style={{
                              backgroundColor: palette.bg,
                              border: `1px solid ${palette.border}`,
                            }}
                          />
                        );
                      }

                      return (
                        <button
                          key={dateKey}
                          type="button"
                          aria-label={formatReadableDateKey(dateKey, locale, true)}
                          onClick={() => openMonthFromYear(monthIndex, dateKey)}
                          onMouseMove={(e) =>
                            updateHover(dateKey, e.clientX, e.clientY)
                          }
                          onMouseLeave={() => setHovered(null)}
                          className={`aspect-square w-full rounded-[2px] transition-transform hover:scale-110 sm:rounded-[4px] md:rounded-[3px] ${
                            isFuture ? "opacity-35" : ""
                          }`}
                          style={{
                            backgroundColor: palette.bg,
                            border: `1px solid ${palette.border}`,
                          }}
                        />
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Perennials shelf below grid (Mastered 21+ days only, zero denominators) */}
        <div className="space-y-1.5 border-t border-[var(--nook-border)] pt-2.5 sm:space-y-2.5 sm:pt-4">
          <h2 className="text-xs font-semibold text-[var(--nook-ink)]">
            {isPt ? "Perenes" : "Perennials"}
          </h2>

          {(() => {
            const periodGainLabel = isViewingCurrentPeriod
              ? viewMode === "month"
                ? isPt
                  ? "este mês"
                  : "this month"
                : isPt
                  ? "este ano"
                  : "this year"
              : viewMode === "month"
                ? isPt
                  ? `em ${formatAbbrevMonthName(cursorMonth, locale)}`
                  : `in ${formatAbbrevMonthName(cursorMonth, locale)}`
                : isPt
                  ? `em ${cursorYear}`
                  : `in ${cursorYear}`;
            return (
              <div
                className={`grid gap-1.5 text-xs sm:gap-2 ${
                  langFilter === "FR" ? "grid-cols-2" : "grid-cols-3"
                }`}
              >
                <div className="min-w-0 rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] px-2 py-1.5 sm:px-3 sm:py-2.5">
                  <div className="flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5">
                    <span className="font-mono text-sm font-semibold tabular-nums text-[var(--nook-ink)] sm:text-base">
                      {knownSoFar.words.total.toLocaleString(isPt ? "pt-BR" : "en-US")}
                    </span>
                    {knownSoFar.words.gained > 0 && (
                      <span className="text-[11px] font-medium tabular-nums text-[var(--nook-accent)]">
                        ({knownSoFar.words.gained} {periodGainLabel})
                      </span>
                    )}
                  </div>
                  <div className="text-[11px] leading-tight text-[var(--nook-ink-muted)] sm:text-xs sm:leading-snug">
                    {isPt ? "Palavras" : "Words"}
                  </div>
                </div>

                {langFilter !== "FR" && (
                  <div className="min-w-0 rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] px-2 py-1.5 sm:px-3 sm:py-2.5">
                    <div className="flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5">
                      <span className="font-mono text-sm font-semibold tabular-nums text-[var(--nook-ink)] sm:text-base">
                        {knownSoFar.kanji.total.toLocaleString(isPt ? "pt-BR" : "en-US")}
                      </span>
                      {knownSoFar.kanji.gained > 0 && (
                        <span className="text-[11px] font-medium tabular-nums text-[var(--nook-accent)]">
                          ({knownSoFar.kanji.gained} {periodGainLabel})
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] leading-tight text-[var(--nook-ink-muted)] sm:text-xs sm:leading-snug">
                      Kanji
                    </div>
                  </div>
                )}

                <div className="min-w-0 rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] px-2 py-1.5 sm:px-3 sm:py-2.5">
                  <div className="flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5">
                    <span className="font-mono text-sm font-semibold tabular-nums text-[var(--nook-ink)] sm:text-base">
                      {knownSoFar.grammarPoints.total.toLocaleString(
                        isPt ? "pt-BR" : "en-US"
                      )}
                    </span>
                    {knownSoFar.grammarPoints.gained > 0 && (
                      <span className="text-[11px] font-medium tabular-nums text-[var(--nook-accent)]">
                        ({knownSoFar.grammarPoints.gained} {periodGainLabel})
                      </span>
                    )}
                  </div>
                  <div className="text-[11px] leading-tight text-[var(--nook-ink-muted)] sm:text-xs sm:leading-snug">
                    {isPt ? "Pontos de gramática" : "Grammar points"}
                  </div>
                </div>
              </div>
            );
          })()}
        </div>
      </section>

      {/* Calm Day Journal Card below the Month grid */}
      {viewMode === "month" && (() => {
        const timeEntries = getStudyTimeBreakdownEntries(selectedDay, locale);
        const hasStudyTime = Boolean(selectedDay && selectedDay.totalStudySeconds >= 1);
        const hasDevTime = Boolean(selectedDay && (selectedDay.devSeconds ?? 0) >= 1);

        return (
          <section className="space-y-3 rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)] p-4 sm:p-5">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="space-y-0.5">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-sm font-semibold text-[var(--nook-ink)]">
                    {formatReadableDateKey(selectedDateKey, locale, true)}
                  </h2>
                  {selectedDay?.tripDay ? (
                    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--nook-warn)]">
                      <CalendarGlyph type="trip" size={11} />
                      <span>{isPt ? "Modo viagem" : "Trip mode"}</span>
                    </span>
                  ) : selectedDay?.autoPausedDay ? (
                    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--nook-freeze)]">
                      <CalendarGlyph type="freeze" size={11} />
                      <span>{isPt ? "Pausa automática" : "Auto-paused"}</span>
                    </span>
                  ) : null}
                </div>
                {(hasStudyTime || hasDevTime) && selectedDay && (
                  <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-medium tabular-nums">
                    {hasStudyTime && (
                      <button
                        type="button"
                        onClick={() => setTimeBreakdownOpen((v) => !v)}
                        aria-expanded={timeBreakdownOpen}
                        className="inline-flex items-center gap-1 text-[var(--nook-accent)] transition-opacity hover:opacity-80"
                      >
                        <span>
                          {isPt
                            ? `${formatStudyDuration(selectedDay.totalStudySeconds)} estudados`
                            : `${formatStudyDuration(selectedDay.totalStudySeconds)} studied`}
                        </span>
                        <span aria-hidden="true">{timeBreakdownOpen ? "▴" : "▾"}</span>
                      </button>
                    )}
                    {hasStudyTime && hasDevTime && (
                      <span
                        className="h-2.5 w-px bg-[var(--nook-border)]"
                        aria-hidden="true"
                      />
                    )}
                    {hasDevTime && (
                      <span className="inline-flex items-center gap-1 text-[var(--nook-ink-muted)]">
                        <CalendarGlyph type="dev" size={11} />
                        <span>{formatStudyDuration(selectedDay.devSeconds ?? 0)} dev</span>
                      </span>
                    )}
                  </div>
                )}
              </div>
              {selectedDay && selectedDay.cardsReviewed > 0 && (
                <span className="pt-0.5 text-xs tabular-nums text-[var(--nook-ink-muted)]">
                  <strong className="font-semibold text-[var(--nook-ink)]">
                    {selectedDay.cardsReviewed}
                  </strong>{" "}
                  {isPt
                    ? selectedDay.cardsReviewed === 1
                      ? "cartão revisado"
                      : "cartões revisados"
                    : selectedDay.cardsReviewed === 1
                      ? "card reviewed"
                      : "cards reviewed"}
                </span>
              )}
            </div>

            {hasStudyTime && timeBreakdownOpen && timeEntries.length > 0 && (
              <div className="flex flex-wrap gap-x-4 gap-y-1 rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] px-3.5 py-2 text-[11px] tabular-nums text-[var(--nook-ink-muted)]">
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

          {!selectedActive ? (
            <p className="text-xs text-[var(--nook-ink-muted)]">
              {hasStudyTime
                ? isPt
                  ? "Tempo de estudo registrado."
                  : "Study time logged."
                : isPt
                  ? "Nenhum estudo registrado."
                  : "No study logged."}
            </p>
          ) : selectedDay && selectedDay.items.length > 0 ? (
            <ul className="divide-y divide-[var(--nook-border)] overflow-hidden rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)]">
              {selectedDay.items.map((item) => {
                const href = resolveCalendarItemHref(item, calendarLinkTargets);
                const rowContent = (
                  <>
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span className="shrink-0 text-[var(--nook-accent)]">
                        <CalendarGlyph type={item.type} size={14} />
                      </span>
                      <span className="truncate text-[var(--nook-ink)]">
                        {item.text}
                      </span>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      {langFilter === "ALL" && (
                        <span className="font-mono text-[11px] text-[var(--nook-ink-subtle)]">
                          {item.language}
                        </span>
                      )}
                      {href && (
                        <span
                          aria-hidden="true"
                          className="text-sm leading-none text-[var(--nook-ink-subtle)] transition-colors group-hover:text-[var(--nook-accent)]"
                        >
                          ›
                        </span>
                      )}
                    </div>
                  </>
                );
                return (
                  <li key={item.id}>
                    {href ? (
                      <Link
                        href={href}
                        className="group flex items-center justify-between gap-3 px-3.5 py-2.5 text-xs transition-colors hover:bg-[var(--nook-surface-2)]"
                      >
                        {rowContent}
                      </Link>
                    ) : (
                      <div className="flex items-center justify-between gap-3 px-3.5 py-2.5 text-xs">
                        {rowContent}
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="text-xs text-[var(--nook-ink-muted)]">
              {selectedDay?.dailyGoalReached
                ? isPt
                  ? "Meta diária de estudo concluída."
                  : "Daily study goal reached."
                : isPt
                  ? "Sessão de cartões registrada."
                  : "Study card session logged."}
            </p>
          )}
        </section>
        );
      })()}

      {hovered && (
        <CalendarTooltipCard
          dateKey={hovered.dateKey}
          day={daysMap.get(hovered.dateKey)}
          locale={locale}
          position={{ x: hovered.x, y: hovered.y }}
        />
      )}
    </div>
  );
}
