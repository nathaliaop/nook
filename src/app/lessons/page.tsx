"use client";

import { useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useNook } from "@/context/NookProvider";
import { useMessages } from "@/i18n/useMessages";
import {
  buildDefiLessonHref,
  formatDefiLessonTitle,
  getDefiSubLessons,
  getDefiSubLessonStatus,
} from "@/lib/defi-lessons";
import {
  getUnitMasteryStats,
  isAiOnlyExerciseType,
  isStudyStreamExcludedType,
  SPRINT_MASTERY_THRESHOLD,
} from "@/lib/fsrs";
import type { CurriculumUnit, StudyItem, Track, UiLocale, UnitStatus } from "@/types/nook";

interface TextbookSection {
  track: Track;
  title: string;
  language: "JP" | "FR";
}

const TEXTBOOKS: TextbookSection[] = [
  { track: "mnn", title: "Minna no Nihongo 1 and 2", language: "JP" },
  { track: "bkb", title: "Basic Kanji Book Vol. 1", language: "JP" },
  { track: "defi", title: "Défi 1–3", language: "FR" },
];

function LessonStatusCheckbox({
  status,
  label,
  locale,
  onCycle,
}: {
  status: UnitStatus;
  label: string;
  locale: UiLocale;
  onCycle: () => void;
}) {
  const isPt = locale === "pt";
  const stateTitle =
    status === "sprint"
      ? isPt
        ? "Sprint (clique para Manutenção)"
        : "Sprint (click for Maintenance)"
      : status === "maintenance"
        ? isPt
          ? "Manutenção (clique para desmarcar)"
          : "Maintenance (click to uncheck)"
        : isPt
          ? "Não estudada (clique para Sprint)"
          : "Not studied (click for Sprint)";

  const ariaLabel =
    status === "sprint"
      ? isPt
        ? `${label}: em Sprint. Mudar para Manutenção`
        : `${label}: in Sprint. Switch to Maintenance`
      : status === "maintenance"
        ? isPt
          ? `${label}: em Manutenção. Desmarcar lição`
          : `${label}: in Maintenance. Uncheck lesson`
        : isPt
          ? `${label}: não estudada. Marcar como Sprint`
          : `${label}: not studied. Mark as Sprint`;

  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={status === "sprint" ? "mixed" : status === "maintenance"}
      aria-label={ariaLabel}
      title={stateTitle}
      onClick={(e) => {
        e.stopPropagation();
        onCycle();
      }}
      className={`mt-0.5 flex h-4 w-4 shrink-0 cursor-pointer items-center justify-center rounded-[4px] border-[1.5px] transition-colors sm:mt-0 ${
        status === "sprint" || status === "maintenance"
          ? "border-[var(--nook-border-strong)] bg-[var(--nook-surface-2)] text-[var(--nook-ink-muted)] hover:border-[var(--nook-ink-muted)]"
          : "border-[var(--nook-border-strong)] bg-transparent hover:border-[var(--nook-ink-muted)]"
      }`}
    >
      {status === "sprint" ? (
        <span className="h-1.5 w-1.5 rounded-full bg-current" />
      ) : status === "maintenance" ? (
        <svg
          className="h-3 w-3"
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M3.5 8.5l3 3 6-6" />
        </svg>
      ) : null}
    </button>
  );
}

export default function LessonsPage() {
  const router = useRouter();
  const {
    state,
    units,
    allItems,
    langFilter,
    weakSpots,
    aiAllowed,
    toggleUnitStudied,
    setUnitMode,
    toggleDefiLessonStudied,
    setDefiLessonMode,
  } = useNook();
  const { t, locale } = useMessages();

  const itemsByUnit = useMemo(() => {
    const map = new Map<string, StudyItem[]>();
    for (const item of allItems) {
      const bucket = map.get(item.unitId);
      if (bucket) bucket.push(item);
      else map.set(item.unitId, [item]);
    }
    return map;
  }, [allItems]);

  const visibleBooks = TEXTBOOKS.filter(
    (b) => langFilter === "ALL" || b.language === langFilter
  );

  const handleOpenLesson = (unit: CurriculumUnit, defiLessonIndex?: number) => {
    router.push(
      defiLessonIndex !== undefined
        ? buildDefiLessonHref(unit.id, defiLessonIndex)
        : `/lessons/${unit.id}`
    );
  };

  const cycleUnitStatus = (unitId: string, currentStatus: UnitStatus) => {
    if (currentStatus === "locked") {
      toggleUnitStudied(unitId, true);
    } else if (currentStatus === "sprint") {
      setUnitMode(unitId, "maintenance");
    } else {
      toggleUnitStudied(unitId, false);
    }
  };

  const cycleDefiSubLessonStatus = (
    unitId: string,
    lessonIndex: number,
    currentStatus: UnitStatus
  ) => {
    if (currentStatus === "locked") {
      toggleDefiLessonStudied(unitId, lessonIndex, true);
    } else if (currentStatus === "sprint") {
      setDefiLessonMode(unitId, lessonIndex, "maintenance");
    } else {
      toggleDefiLessonStudied(unitId, lessonIndex, false);
    }
  };

  const totalWeakSpotCount = weakSpots.length;

  return (
    <div className="space-y-5">
      {/* Compact sage-green Weak spots row (hidden when there are no weak spots) */}
      {totalWeakSpotCount > 0 && (
        <Link
          href="/weak-spots"
          className="flex items-center justify-between gap-4 rounded-2xl border border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)] px-5 py-3.5 transition-colors hover:bg-[var(--nook-accent-row)]"
        >
          <span className="text-sm font-medium text-[var(--nook-accent)]">
            {t.lessons.weakSpots}
          </span>
          <span className="shrink-0 text-xs font-medium text-[var(--nook-accent)]">
            {`${totalWeakSpotCount} →`}
          </span>
        </Link>
      )}

      {/* Pure textbook cards */}
      <div className="space-y-5">
        {visibleBooks.map((book) => {
          const bookUnits = units
            .filter((u) => u.track === book.track)
            .sort((a, b) => b.sortOrder - a.sortOrder);

          if (bookUnits.length === 0) return null;

          if (book.track === "defi") {
            const flatDefiRows = bookUnits.flatMap((unit) => {
              const unitItems = itemsByUnit.get(unit.id) ?? [];
              const subLessons = getDefiSubLessons(unit.id, unitItems);
              // Reverse within unit so L68 -> L1 matches MNN L50 -> L1 ordering
              return [...subLessons].reverse().map((sub) => ({ unit, unitItems, sub }));
            });

            return (
              <section
                key={book.track}
                className="overflow-hidden rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)]"
              >
                <div className="border-b border-[var(--nook-border)] px-5 py-3.5">
                  <h2 className="text-sm font-semibold text-[var(--nook-ink)]">
                    {book.title}
                  </h2>
                </div>

                <div className="divide-y divide-[var(--nook-border)]">
                  {flatDefiRows.map(({ unit, unitItems, sub }) => {
                    const status = state.unitStates[unit.id] ?? "locked";
                    const subStatus = getDefiSubLessonStatus(
                      unit.id,
                      sub.index,
                      status,
                      state.settings.defiUnlockedLessons,
                      state.settings.defiSprintLessons
                    );
                    const isChecked = subStatus !== "locked";
                    const isSprint = subStatus === "sprint";
                    const lessonCode = `${unit.code} ${sub.code}`;
                    const rowTitle = formatDefiLessonTitle(unit.title, sub, locale);

                    const subItemIdSet = new Set(sub.itemIds);
                    const eligibleSubItems = unitItems.filter(
                      (i) =>
                        subItemIdSet.has(i.id) &&
                        !isStudyStreamExcludedType(i.exerciseType) &&
                        (aiAllowed || !isAiOnlyExerciseType(i.exerciseType))
                    );
                    const subTotal = eligibleSubItems.length;
                    const subMastered = eligibleSubItems.filter(
                      (i) =>
                        (state.reviewStates[i.id]?.sprintRightCount ?? 0) >=
                        SPRINT_MASTERY_THRESHOLD
                    ).length;
                    const pct = subTotal > 0 ? Math.round((subMastered / subTotal) * 100) : 0;

                    return (
                      <div
                        key={`${unit.id}-${sub.index}`}
                        onClick={() => handleOpenLesson(unit, sub.index)}
                        className={`flex cursor-pointer flex-col gap-2 px-5 py-3.5 transition-colors sm:flex-row sm:items-center sm:justify-between sm:gap-4 ${
                          isSprint
                            ? "bg-[var(--nook-accent-row)] hover:bg-[var(--nook-accent-soft)]"
                            : isChecked
                              ? "hover:bg-[var(--nook-surface-2)]/60"
                              : "opacity-70 hover:bg-[var(--nook-surface-2)]/40 hover:opacity-90"
                        }`}
                      >
                        <div className="flex min-w-0 items-start gap-3.5 sm:items-center">
                          <LessonStatusCheckbox
                            status={subStatus}
                            label={`${lessonCode} ${rowTitle}`}
                            locale={locale}
                            onCycle={() =>
                              cycleDefiSubLessonStatus(unit.id, sub.index, subStatus)
                            }
                          />
                          <div className="min-w-0 flex-1">
                            <div className="text-sm font-medium leading-snug text-[var(--nook-ink)] sm:truncate">
                              <span className="mr-2 font-mono text-xs text-[var(--nook-ink-muted)]">
                                {lessonCode}
                              </span>
                              {rowTitle}
                            </div>
                          </div>
                        </div>

                        {isSprint && subTotal > 0 && (
                          <div className="flex shrink-0 items-center gap-2.5 pl-[30px] sm:pl-0">
                            <span className="text-xs font-medium text-[var(--nook-accent)]">
                              {subMastered}/{subTotal}
                              <span className="hidden sm:inline">
                                {" "}
                                {locale === "pt" ? "dominados" : "mastered"}
                              </span>
                            </span>
                            <div className="h-1.5 w-16 overflow-hidden rounded-full bg-[var(--nook-border)]">
                              <div
                                className="h-full rounded-full bg-[var(--nook-accent)] transition-all"
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>
            );
          }

          return (
            <section
              key={book.track}
              className="overflow-hidden rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)]"
            >
              <div className="border-b border-[var(--nook-border)] px-5 py-3.5">
                <h2 className="text-sm font-semibold text-[var(--nook-ink)]">
                  {book.title}
                </h2>
              </div>

              <div className="divide-y divide-[var(--nook-border)]">
                {bookUnits.map((unit) => {
                  const status = state.unitStates[unit.id] ?? "locked";
                  const isStudied = status !== "locked";
                  const isSprint = status === "sprint";
                  const stats = getUnitMasteryStats(
                    unit.id,
                    itemsByUnit.get(unit.id) ?? [],
                    state.reviewStates,
                    { aiEnabled: aiAllowed }
                  );
                  const pct =
                    stats.total > 0
                      ? Math.round((stats.mastered / stats.total) * 100)
                      : 0;

                  return (
                    <div
                      key={unit.id}
                      onClick={() => handleOpenLesson(unit)}
                      className={`flex cursor-pointer flex-col gap-2 px-5 py-3.5 transition-colors sm:flex-row sm:items-center sm:justify-between sm:gap-4 ${
                        isSprint
                          ? "bg-[var(--nook-accent-row)] hover:bg-[var(--nook-accent-soft)]"
                          : isStudied
                            ? "hover:bg-[var(--nook-surface-2)]/60"
                            : "opacity-70 hover:bg-[var(--nook-surface-2)]/40 hover:opacity-90"
                      }`}
                    >
                      <div className="flex min-w-0 items-start gap-3.5 sm:items-center">
                        <LessonStatusCheckbox
                          status={status}
                          label={`${unit.code} ${unit.title}`}
                          locale={locale}
                          onCycle={() => cycleUnitStatus(unit.id, status)}
                        />
                        <div className="min-w-0 flex-1">
                          <div className="text-sm font-medium leading-snug text-[var(--nook-ink)] sm:truncate">
                            <span className="mr-2 font-mono text-xs text-[var(--nook-ink-muted)]">
                              {unit.code}
                            </span>
                            {unit.title}
                          </div>
                        </div>
                      </div>

                      {isSprint && stats.total > 0 && (
                        <div className="flex shrink-0 items-center gap-2.5 pl-[30px] sm:pl-0">
                          <span className="text-xs font-medium text-[var(--nook-accent)]">
                            {stats.mastered}/{stats.total}
                            <span className="hidden sm:inline">
                              {" "}
                              {locale === "pt" ? "dominados" : "mastered"}
                            </span>
                          </span>
                          <div className="h-1.5 w-16 overflow-hidden rounded-full bg-[var(--nook-border)]">
                            <div
                              className="h-full rounded-full bg-[var(--nook-accent)] transition-all"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
