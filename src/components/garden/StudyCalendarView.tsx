"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useNook } from "@/context/NookProvider";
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
  getDaysInMonth,
  getFirstWeekdayOfMonth,
  getMonthDateKeys,
  getYearDateKeys,
  isCalendarDayActive,
  parseDateKey,
  summarizeCalendarRange,
} from "@/lib/study-calendar";
import {
  CalendarDayIconStack,
  CalendarGlyph,
  CalendarStatsCards,
  CalendarTooltipCard,
  getCalendarTilePalette,
  useIsLightTheme,
} from "./StudyCalendarIcons";

type CalendarViewMode = "month" | "year";

const DOW_EN = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const DOW_PT = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

export function StudyCalendarView() {
  const { state, hydrated, hasLocalCache, cloudSyncReady, units, allItems, langFilter, nowMs, aiAllowed } = useNook();
  const { locale } = useMessages();
  const searchParams = useSearchParams();
  const isPt = locale === "pt";
  const isLight = useIsLightTheme();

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

  const urlViewParam = searchParams.get("view");
  const urlDateParam = searchParams.get("date");
  const urlDateParsed = useMemo(
    () => (urlDateParam ? parseDateKey(urlDateParam) : null),
    [urlDateParam]
  );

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
  const cursorYear = manualCursor?.year ?? urlDateParsed?.year ?? todayParsed.year;
  const cursorMonth =
    manualCursor?.monthIndex ?? urlDateParsed?.monthIndex ?? todayParsed.monthIndex;
  const selectedDateKey =
    manualSelectedDateKey ?? (urlDateParsed && urlDateParam ? urlDateParam : todayKey);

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

  const stepPrev = () => {
    setHovered(null);
    if (viewMode === "year") {
      const nextYear = cursorYear - 1;
      setManualCursor({ year: nextYear, monthIndex: cursorMonth });
      const isCurrentMonth =
        nextYear === todayParsed.year && cursorMonth === todayParsed.monthIndex;
      const nextDate = isCurrentMonth ? todayKey : formatDateKey(nextYear, cursorMonth, 1);
      setManualSelectedDateKey(nextDate);
      syncCalendarUrl("year", nextYear === todayParsed.year ? null : nextDate);
      return;
    }
    const nextYear = cursorMonth === 0 ? cursorYear - 1 : cursorYear;
    const nextMonth = cursorMonth === 0 ? 11 : cursorMonth - 1;
    setManualCursor({ year: nextYear, monthIndex: nextMonth });
    const isCurrentMonth =
      nextYear === todayParsed.year && nextMonth === todayParsed.monthIndex;
    const nextMonthDate = isCurrentMonth ? todayKey : formatDateKey(nextYear, nextMonth, 1);
    setManualSelectedDateKey(nextMonthDate);
    syncCalendarUrl("month", isCurrentMonth ? null : nextMonthDate);
  };

  const stepNext = () => {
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
              onClick={stepPrev}
              aria-label={isPt ? "Período anterior" : "Previous period"}
              className="flex h-7 w-7 items-center justify-center rounded-lg border border-[var(--nook-border)] bg-[var(--nook-bg)] text-xs text-[var(--nook-ink-muted)] transition-colors hover:border-[var(--nook-border-strong)] hover:text-[var(--nook-ink)] sm:h-8 sm:w-8"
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
              aria-label={isPt ? "Próximo período" : "Next period"}
              className="flex h-7 w-7 items-center justify-center rounded-lg border border-[var(--nook-border)] bg-[var(--nook-bg)] text-xs text-[var(--nook-ink-muted)] transition-colors hover:border-[var(--nook-border-strong)] hover:text-[var(--nook-ink)] sm:h-8 sm:w-8"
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

        {/* Unified 3 stat cards (Option A) across both Month and Year */}
        <CalendarStatsCards summary={activeSummary} locale={locale} />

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
                    }`}
                    style={{
                      backgroundColor: palette.bg,
                      border: `1px solid ${
                        hasBloom
                          ? "var(--nook-accent)"
                          : isSelected
                            ? "var(--nook-ink-muted)"
                            : palette.border
                      }`,
                      boxShadow: isSelected
                        ? "0 0 0 1px var(--nook-border-strong)"
                        : undefined,
                    }}
                  >
                    <span
                      className={`px-0.5 font-mono text-[11px] leading-none tabular-nums sm:px-0 sm:text-xs ${
                        isToday
                          ? "font-semibold text-[var(--nook-ink)] underline decoration-[var(--nook-ink-subtle)] underline-offset-2"
                          : "text-[var(--nook-ink)]"
                      }`}
                    >
                      {dayNum}
                    </span>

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

              return (
                <div
                  key={monthIndex}
                  className="min-w-0 space-y-1 sm:space-y-2 sm:rounded-xl sm:border sm:border-[var(--nook-border)] sm:bg-[var(--nook-bg)] sm:p-3 md:space-y-1.5 md:p-2.5"
                >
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
            const periodGainLabel =
              viewMode === "month"
                ? isPt
                  ? "este mês"
                  : "this month"
                : isPt
                  ? "este ano"
                  : "this year";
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
        const lessonsSeconds = selectedDay
          ? (selectedDay.timeSeconds.lesson_recap ?? 0) +
            (selectedDay.timeSeconds.lesson_practice ?? 0) +
            (selectedDay.timeSeconds.weak_spots ?? 0)
          : 0;
        const timeEntries: Array<{ key: string; label: string; seconds: number }> = selectedDay
          ? [
              {
                key: "study",
                label: isPt ? "Estudo" : "Study",
                seconds: selectedDay.timeSeconds.study ?? 0,
              },
              {
                key: "extra_study",
                label: isPt ? "Estudo extra" : "Extra study",
                seconds: selectedDay.timeSeconds.extra_study ?? 0,
              },
              {
                key: "lessons",
                label: isPt ? "Lições" : "Lessons",
                seconds: lessonsSeconds,
              },
              {
                key: "read",
                label: isPt ? "Leitura" : "Read",
                seconds: selectedDay.timeSeconds.read ?? 0,
              },
              {
                key: "watch",
                label: isPt ? "Assistir" : "Watch",
                seconds: selectedDay.timeSeconds.watch ?? 0,
              },
              {
                key: "chat",
                label: isPt ? "Conversa" : "Chat",
                seconds: selectedDay.timeSeconds.chat ?? 0,
              },
              {
                key: "essay",
                label: isPt ? "Redação" : "Essays",
                seconds: selectedDay.timeSeconds.essay ?? 0,
              },
              {
                key: "ask",
                label: isPt ? "Perguntar ao nook" : "Ask nook",
                seconds: selectedDay.timeSeconds.ask ?? 0,
              },
            ].filter((e) => e.seconds >= 1)
          : [];
        const hasStudyTime = Boolean(selectedDay && selectedDay.totalStudySeconds >= 1);

        return (
          <section className="space-y-3 rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)] p-4 sm:p-5">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="space-y-0.5">
                <h2 className="text-sm font-semibold text-[var(--nook-ink)]">
                  {formatReadableDateKey(selectedDateKey, locale, true)}
                </h2>
                {hasStudyTime && selectedDay && (
                  <button
                    type="button"
                    onClick={() => setTimeBreakdownOpen((v) => !v)}
                    aria-expanded={timeBreakdownOpen}
                    className="inline-flex items-center gap-1 text-[11px] font-medium tabular-nums text-[var(--nook-accent)] transition-opacity hover:opacity-80"
                  >
                    <span>
                      {isPt
                        ? `${formatStudyDuration(selectedDay.totalStudySeconds)} estudados`
                        : `${formatStudyDuration(selectedDay.totalStudySeconds)} studied`}
                    </span>
                    <span aria-hidden="true">{timeBreakdownOpen ? "▴" : "▾"}</span>
                  </button>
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
              {isPt ? "Nenhum estudo registrado." : "No study logged."}
            </p>
          ) : selectedDay && selectedDay.items.length > 0 ? (
            <ul className="divide-y divide-[var(--nook-border)] rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)]">
              {selectedDay.items.map((item) => (
                <li
                  key={item.id}
                  className="flex items-center justify-between gap-3 px-3.5 py-2.5 text-xs"
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span className="shrink-0 text-[var(--nook-accent)]">
                      <CalendarGlyph type={item.type} size={14} />
                    </span>
                    <span className="truncate text-[var(--nook-ink)]">
                      {item.text}
                    </span>
                  </div>
                  {langFilter === "ALL" && (
                    <span className="shrink-0 font-mono text-[11px] text-[var(--nook-ink-subtle)]">
                      {item.language}
                    </span>
                  )}
                </li>
              ))}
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
