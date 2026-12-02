"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useNook } from "@/context/NookProvider";
import { useMessages } from "@/i18n/useMessages";
import { resolveEffectiveStudyDate } from "@/lib/fsrs";
import {
  buildStudyCalendarMap,
  computeKnownSoFar,
  formatDateKey,
  formatMonthTitle,
  formatReadableDateKey,
  formatShortMonthName,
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
  const { state, units, allItems, langFilter, nowMs } = useNook();
  const { locale } = useMessages();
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

  const [viewMode, setViewMode] = useState<CalendarViewMode>("month");
  const [cursorYear, setCursorYear] = useState<number>(todayParsed.year);
  const [cursorMonth, setCursorMonth] = useState<number>(todayParsed.monthIndex);
  const [selectedDateKey, setSelectedDateKey] = useState<string>(todayKey);
  const [hovered, setHovered] = useState<{
    dateKey: string;
    x: number;
    y: number;
  } | null>(null);

  // Sync optional ?date=YYYY-MM-DD and ?view=year|month from URL on mount
  useEffect(() => {
    let cancelled = false;
    queueMicrotask(() => {
      if (cancelled) return;
      try {
        const params = new URLSearchParams(window.location.search);
        const urlView = params.get("view");
        if (urlView === "year" || urlView === "month") {
          setViewMode(urlView);
        }
        const urlDate = params.get("date");
        if (urlDate) {
          const parsed = parseDateKey(urlDate);
          if (parsed) {
            setCursorYear(parsed.year);
            setCursorMonth(parsed.monthIndex);
            setSelectedDateKey(urlDate);
          }
        }
      } catch {
        // Ignore URL parse issues
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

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
        unitStates: state.unitStates,
        reviewStates: state.reviewStates,
        gardenBlooms: state.gardenBlooms,
        studyCalendar: state.settings.studyCalendar,
        defiUnlockedLessons: state.settings.defiUnlockedLessons,
        langFilter,
        periodDateKeys: activePeriodKeys,
      }),
    [
      allItems,
      units,
      state.unitStates,
      state.reviewStates,
      state.gardenBlooms,
      state.settings.studyCalendar,
      state.settings.defiUnlockedLessons,
      langFilter,
      activePeriodKeys,
    ]
  );

  const isViewingCurrentPeriod =
    viewMode === "month"
      ? cursorYear === todayParsed.year && cursorMonth === todayParsed.monthIndex
      : cursorYear === todayParsed.year;

  const stepPrev = () => {
    setHovered(null);
    if (viewMode === "year") {
      setCursorYear((y) => y - 1);
      return;
    }
    if (cursorMonth === 0) {
      setCursorYear((y) => y - 1);
      setCursorMonth(11);
    } else {
      setCursorMonth((m) => m - 1);
    }
  };

  const stepNext = () => {
    setHovered(null);
    if (viewMode === "year") {
      setCursorYear((y) => y + 1);
      return;
    }
    if (cursorMonth === 11) {
      setCursorYear((y) => y + 1);
      setCursorMonth(0);
    } else {
      setCursorMonth((m) => m + 1);
    }
  };

  const jumpToToday = () => {
    setHovered(null);
    setCursorYear(todayParsed.year);
    setCursorMonth(todayParsed.monthIndex);
    setSelectedDateKey(todayKey);
  };

  const updateHover = (dateKey: string, clientX: number, clientY: number) => {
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
    setCursorMonth(monthIndex);
    setViewMode("month");
    if (focusDateKey) {
      setSelectedDateKey(focusDateKey);
    } else {
      setSelectedDateKey(formatDateKey(cursorYear, monthIndex, 1));
    }
  };

  const dowHeaders = isPt ? DOW_PT : DOW_EN;
  const firstDow = getFirstWeekdayOfMonth(cursorYear, cursorMonth);
  const totalMonthDays = getDaysInMonth(cursorYear, cursorMonth);
  const selectedDay = daysMap.get(selectedDateKey);
  const selectedActive = isCalendarDayActive(selectedDay);

  return (
    <div className="space-y-5">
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
                  setViewMode(mode);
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
      <section className="space-y-5 rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)] p-4 sm:p-6">
        {/* Period header + arrows */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={stepPrev}
              aria-label={isPt ? "Período anterior" : "Previous period"}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--nook-border)] bg-[var(--nook-bg)] text-xs text-[var(--nook-ink-muted)] transition-colors hover:border-[var(--nook-border-strong)] hover:text-[var(--nook-ink)]"
            >
              ‹
            </button>
            <h1 className="min-w-[148px] text-center text-sm font-semibold text-[var(--nook-ink)] sm:text-base">
              {viewMode === "month"
                ? formatMonthTitle(cursorYear, cursorMonth, locale)
                : String(cursorYear)}
            </h1>
            <button
              type="button"
              onClick={stepNext}
              aria-label={isPt ? "Próximo período" : "Next period"}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--nook-border)] bg-[var(--nook-bg)] text-xs text-[var(--nook-ink-muted)] transition-colors hover:border-[var(--nook-border-strong)] hover:text-[var(--nook-ink)]"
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
          <div className="space-y-2">
            <div className="grid grid-cols-7 gap-1.5 text-center text-[11px] font-medium text-[var(--nook-ink-subtle)] sm:gap-2">
              {dowHeaders.map((dow) => (
                <div key={dow} className="py-1">
                  {dow}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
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
                    onClick={() => setSelectedDateKey(dateKey)}
                    onMouseMove={(e) => updateHover(dateKey, e.clientX, e.clientY)}
                    onMouseLeave={() => setHovered(null)}
                    className={`flex min-h-[68px] flex-col justify-between rounded-xl p-1.5 text-left transition-all hover:brightness-105 sm:min-h-[78px] sm:p-2 ${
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
                      className={`font-mono text-xs leading-none tabular-nums ${
                        isToday
                          ? "font-semibold text-[var(--nook-ink)] underline decoration-[var(--nook-ink-subtle)] underline-offset-2"
                          : "text-[var(--nook-ink)]"
                      }`}
                    >
                      {dayNum}
                    </span>

                    <div className="pt-1">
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
          /* Year view: 12 mini-months with Pure sage heatmap tiles */
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 12 }, (_, monthIndex) => {
              const mFirstDow = getFirstWeekdayOfMonth(cursorYear, monthIndex);
              const mDays = getDaysInMonth(cursorYear, monthIndex);
              const mName = formatShortMonthName(monthIndex, locale);

              return (
                <div
                  key={monthIndex}
                  className="space-y-2 rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] p-3"
                >
                  <button
                    type="button"
                    onClick={() => openMonthFromYear(monthIndex)}
                    className="flex w-full items-center justify-between text-left text-xs font-semibold text-[var(--nook-ink)] transition-colors hover:text-[var(--nook-accent)]"
                  >
                    <span>{mName}</span>
                    <span className="text-[11px] font-normal text-[var(--nook-ink-subtle)]">
                      →
                    </span>
                  </button>

                  <div className="grid grid-cols-7 gap-1">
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
                          className={`aspect-square w-full rounded-[4px] transition-transform hover:scale-110 ${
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

        {/* Known so far shelf below grid (Mastered 21+ days only, zero denominators) */}
        <div className="space-y-2.5 border-t border-[var(--nook-border)] pt-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <h2 className="font-semibold text-[var(--nook-ink)]">
              {isPt ? "Conhecido até agora" : "Known so far"}
            </h2>
            <span className="text-[var(--nook-ink-subtle)]">
              {isPt
                ? `Dominados (21+ dias) e ganhos em ${
                    viewMode === "month"
                      ? formatShortMonthName(cursorMonth, locale)
                      : String(cursorYear)
                  }`
                : `Mastered (21+ days) and gained in ${
                    viewMode === "month"
                      ? formatShortMonthName(cursorMonth, locale)
                      : String(cursorYear)
                  }`}
            </span>
          </div>

          <div
            className={`grid gap-2 text-xs ${
              langFilter === "FR" ? "grid-cols-2" : "grid-cols-3"
            }`}
          >
            <div className="rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] px-3 py-2.5">
              <div className="flex items-baseline gap-1.5">
                <span className="font-mono text-sm font-semibold tabular-nums text-[var(--nook-ink)] sm:text-base">
                  {knownSoFar.words.total.toLocaleString(isPt ? "pt-BR" : "en-US")}
                </span>
                {knownSoFar.words.gained > 0 && (
                  <span className="font-mono text-xs font-medium tabular-nums text-[var(--nook-accent)]">
                    +{knownSoFar.words.gained}
                  </span>
                )}
              </div>
              <div className="text-[var(--nook-ink-muted)]">
                {isPt ? "Palavras" : "Words"}
              </div>
            </div>

            {langFilter !== "FR" && (
              <div className="rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] px-3 py-2.5">
                <div className="flex items-baseline gap-1.5">
                  <span className="font-mono text-sm font-semibold tabular-nums text-[var(--nook-ink)] sm:text-base">
                    {knownSoFar.kanji.total.toLocaleString(isPt ? "pt-BR" : "en-US")}
                  </span>
                  {knownSoFar.kanji.gained > 0 && (
                    <span className="font-mono text-xs font-medium tabular-nums text-[var(--nook-accent)]">
                      +{knownSoFar.kanji.gained}
                    </span>
                  )}
                </div>
                <div className="text-[var(--nook-ink-muted)]">Kanji</div>
              </div>
            )}

            <div className="rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] px-3 py-2.5">
              <div className="flex items-baseline gap-1.5">
                <span className="font-mono text-sm font-semibold tabular-nums text-[var(--nook-ink)] sm:text-base">
                  {knownSoFar.grammarPoints.total.toLocaleString(
                    isPt ? "pt-BR" : "en-US"
                  )}
                </span>
                {knownSoFar.grammarPoints.gained > 0 && (
                  <span className="font-mono text-xs font-medium tabular-nums text-[var(--nook-accent)]">
                    +{knownSoFar.grammarPoints.gained}
                  </span>
                )}
              </div>
              <div className="truncate text-[var(--nook-ink-muted)]">
                {isPt ? "Pontos de gramática" : "Grammar points"}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Calm Day Journal Card below the Month grid */}
      {viewMode === "month" && (
        <section className="space-y-3 rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)] p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-semibold text-[var(--nook-ink)]">
              {formatReadableDateKey(selectedDateKey, locale, true)}
            </h2>
            {selectedDay && selectedDay.cardsReviewed > 0 && (
              <span className="text-xs text-[var(--nook-ink-muted)]">
                {isPt
                  ? `${selectedDay.cardsReviewed} ${selectedDay.cardsReviewed === 1 ? "cartão revisado" : "cartões revisados"}`
                  : `${selectedDay.cardsReviewed} ${selectedDay.cardsReviewed === 1 ? "card reviewed" : "cards reviewed"}`}
              </span>
            )}
          </div>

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
                  ? "Sessão de cartões de estudo registrada."
                  : "Study card session logged."}
            </p>
          )}
        </section>
      )}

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
