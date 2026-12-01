"use client";

import { useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useNook } from "@/context/NookProvider";
import { useMessages } from "@/i18n/useMessages";
import {
  getDefiSubLessons,
  getDefiSubLessonStatus,
} from "@/lib/defi-lessons";
import {
  getUnitMasteryStats,
  isAiOnlyExerciseType,
  isStudyStreamExcludedType,
  SPRINT_MASTERY_THRESHOLD,
} from "@/lib/fsrs";
import type { CurriculumUnit, StudyItem, Track } from "@/types/nook";

interface TextbookSection {
  track: Track;
  title: string;
  language: "JP" | "FR";
}

const TEXTBOOKS: TextbookSection[] = [
  { track: "mnn", title: "Minna no Nihongo 1 and 2", language: "JP" },
  { track: "bkb", title: "Basic Kanji Book Vol. 1", language: "JP" },
  { track: "defi", title: "Défi 2–3", language: "FR" },
];

function stripTrailingParen(title: string): string {
  return title.replace(/\s*\([^)]*\)\s*$/, "").trim();
}

function shortTopicName(topic: string): string {
  return topic.replace(/\s*\([^)]*\)\s*$/, "").trim();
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

  const handleOpenLesson = (unit: CurriculumUnit) => {
    router.push(`/lessons/${unit.id}`);
  };

  return (
    <div className="space-y-5">
      {/* Compact sage-green Weak spots row */}
      <Link
        href="/weak-spots"
        className="flex items-center justify-between gap-4 rounded-2xl border border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)] px-5 py-3.5 transition-colors hover:bg-[var(--nook-accent-row)]"
      >
        <span className="text-sm font-medium text-[var(--nook-accent)]">
          {t.lessons.weakSpots}
        </span>
        <span className="shrink-0 text-xs font-medium text-[var(--nook-accent)]">
          {weakSpots.length > 0 ? `${weakSpots.length} →` : "→"}
        </span>
      </Link>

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
                    const unitTheme = stripTrailingParen(unit.title);
                    const detailLabel = sub.topic
                      ? shortTopicName(sub.topic)
                      : locale === "pt"
                        ? sub.dossierLabelPt
                        : sub.dossierLabelEn;
                    const rowTitle = `${unitTheme} · ${detailLabel}`;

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
                        onClick={() => handleOpenLesson(unit)}
                        className={`flex cursor-pointer flex-col gap-2 px-5 py-3.5 transition-colors sm:flex-row sm:items-center sm:justify-between sm:gap-4 ${
                          isSprint
                            ? "bg-[var(--nook-accent-row)] hover:bg-[var(--nook-accent-soft)]"
                            : isChecked
                              ? "hover:bg-[var(--nook-surface-2)]/60"
                              : "opacity-70 hover:bg-[var(--nook-surface-2)]/40 hover:opacity-90"
                        }`}
                      >
                        <div className="flex min-w-0 items-start gap-3.5 sm:items-center">
                          <input
                            type="checkbox"
                            className="nook-check mt-0.5 sm:mt-0"
                            checked={isChecked}
                            aria-label={
                              locale === "pt"
                                ? `Marcar ${lessonCode} ${rowTitle} como estudada`
                                : `Mark ${lessonCode} ${rowTitle} as studied`
                            }
                            onClick={(e) => e.stopPropagation()}
                            onChange={(e) =>
                              toggleDefiLessonStudied(unit.id, sub.index, e.target.checked)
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

                        {isChecked && (
                          <div className="flex shrink-0 items-center gap-2.5 pl-[30px] sm:pl-0">
                            {isSprint && subTotal > 0 && (
                              <>
                                <span className="text-xs font-medium text-[var(--nook-accent)]">
                                  {subMastered}/{subTotal}{" "}
                                  {locale === "pt" ? "dominados" : "mastered"}
                                </span>
                                <div className="h-1.5 w-16 overflow-hidden rounded-full bg-[var(--nook-border)]">
                                  <div
                                    className="h-full rounded-full bg-[var(--nook-accent)] transition-all"
                                    style={{ width: `${pct}%` }}
                                  />
                                </div>
                              </>
                            )}
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setDefiLessonMode(
                                  unit.id,
                                  sub.index,
                                  isSprint ? "maintenance" : "sprint"
                                );
                              }}
                              title={
                                isSprint
                                  ? locale === "pt"
                                    ? "Mudar para Manutenção"
                                    : "Switch to Maintenance"
                                  : locale === "pt"
                                    ? "Mudar para Sprint"
                                    : "Switch to Sprint"
                              }
                              aria-label={
                                isSprint
                                  ? locale === "pt"
                                    ? `Mudar ${lessonCode} para Manutenção`
                                    : `Switch ${lessonCode} to Maintenance`
                                  : locale === "pt"
                                    ? `Mudar ${lessonCode} para Sprint`
                                    : `Switch ${lessonCode} to Sprint`
                              }
                              className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium transition-colors ${
                                isSprint
                                  ? "border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)] text-[var(--nook-accent)] hover:bg-[var(--nook-bg)]"
                                  : "border-[var(--nook-border)] bg-[var(--nook-bg)] text-[var(--nook-ink-subtle)] hover:border-[var(--nook-border-strong)] hover:text-[var(--nook-ink)]"
                              }`}
                            >
                              {isSprint ? t.lessons.sprint : t.lessons.maintenance}
                            </button>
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
                        <input
                          type="checkbox"
                          className="nook-check mt-0.5 sm:mt-0"
                          checked={isStudied}
                          aria-label={
                            locale === "pt"
                              ? `Marcar ${unit.code} ${unit.title} como estudada`
                              : `Mark ${unit.code} ${unit.title} as studied`
                          }
                          onClick={(e) => e.stopPropagation()}
                          onChange={(e) =>
                            toggleUnitStudied(unit.id, e.target.checked)
                          }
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

                      {isStudied && (
                        <div className="flex shrink-0 items-center gap-2.5 pl-[30px] sm:pl-0">
                          {isSprint && stats.total > 0 && (
                            <>
                              <span className="text-xs font-medium text-[var(--nook-accent)]">
                                {stats.mastered}/{stats.total}{" "}
                                {locale === "pt" ? "dominados" : "mastered"}
                              </span>
                              <div className="h-1.5 w-16 overflow-hidden rounded-full bg-[var(--nook-border)]">
                                <div
                                  className="h-full rounded-full bg-[var(--nook-accent)] transition-all"
                                  style={{ width: `${pct}%` }}
                                />
                              </div>
                            </>
                          )}
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setUnitMode(unit.id, isSprint ? "maintenance" : "sprint");
                            }}
                            title={
                              isSprint
                                ? locale === "pt"
                                  ? "Mudar para Manutenção"
                                  : "Switch to Maintenance"
                                : locale === "pt"
                                  ? "Mudar para Sprint"
                                  : "Switch to Sprint"
                            }
                            aria-label={
                              isSprint
                                ? locale === "pt"
                                  ? `Mudar ${unit.code} para Manutenção`
                                  : `Switch ${unit.code} to Maintenance`
                                : locale === "pt"
                                  ? `Mudar ${unit.code} para Sprint`
                                  : `Switch ${unit.code} to Sprint`
                            }
                            className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium transition-colors ${
                              isSprint
                                ? "border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)] text-[var(--nook-accent)] hover:bg-[var(--nook-bg)]"
                                : "border-[var(--nook-border)] bg-[var(--nook-bg)] text-[var(--nook-ink-subtle)] hover:border-[var(--nook-border-strong)] hover:text-[var(--nook-ink)]"
                            }`}
                          >
                            {isSprint ? t.lessons.sprint : t.lessons.maintenance}
                          </button>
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
