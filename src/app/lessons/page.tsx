"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useNook } from "@/context/NookProvider";
import { useMessages } from "@/i18n/useMessages";
import {
  DEFI_SUB_LESSON_COUNT,
  getDefiSubLessonLabel,
  getDefiSubLessons,
  getUnlockedDefiLessonIndices,
} from "@/lib/defi-lessons";
import { getUnitMasteryStats } from "@/lib/fsrs";
import type { CurriculumUnit, StudyItem, Track } from "@/types/nook";

interface TextbookSection {
  track: Track;
  title: string;
  language: "JP" | "FR";
}

const TEXTBOOKS: TextbookSection[] = [
  { track: "mnn", title: "Minna no Nihongo 1 & 2", language: "JP" },
  { track: "bkb", title: "Basic Kanji Book Vol. 1", language: "JP" },
  { track: "defi", title: "Défi 1–3", language: "FR" },
];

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
    toggleDefiLessonStudied,
  } = useNook();
  const { t, locale } = useMessages();
  // Explicit user expand/collapse overrides for Défi units; partially studied units default to expanded
  const [expandedDefiUnits, setExpandedDefiUnits] = useState<Record<string, boolean>>({});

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
                  const isDefi = unit.track === "defi";
                  const unitItems = itemsByUnit.get(unit.id) ?? [];
                  const defiUnlockedIndices = isDefi
                    ? getUnlockedDefiLessonIndices(
                        unit.id,
                        status,
                        state.settings.defiUnlockedLessons
                      )
                    : [];
                  const isDefiPartial =
                    isDefi &&
                    defiUnlockedIndices.length > 0 &&
                    defiUnlockedIndices.length < DEFI_SUB_LESSON_COUNT;
                  const isDefiAllChecked =
                    isDefi && defiUnlockedIndices.length >= DEFI_SUB_LESSON_COUNT;
                  const isExpanded = isDefi
                    ? (expandedDefiUnits[unit.id] ?? isDefiPartial)
                    : false;
                  const defiSubLessons =
                    isDefi && isExpanded ? getDefiSubLessons(unit.id, unitItems) : [];

                  const stats = getUnitMasteryStats(
                    unit.id,
                    unitItems,
                    state.reviewStates,
                    {
                      aiEnabled: aiAllowed,
                      defiUnlockedLessons: state.settings.defiUnlockedLessons,
                    }
                  );
                  const pct =
                    stats.total > 0
                      ? Math.round((stats.mastered / stats.total) * 100)
                      : 0;

                  return (
                    <div key={unit.id}>
                      <div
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
                            ref={(el) => {
                              if (el) el.indeterminate = isDefiPartial;
                            }}
                            className="nook-check mt-0.5 sm:mt-0"
                            checked={isDefi ? isDefiAllChecked : isStudied}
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

                        <div className="flex shrink-0 items-center justify-between gap-2.5 pl-[30px] sm:justify-end sm:pl-0">
                          {isSprint && stats.total > 0 && (
                            <div className="flex items-center gap-2.5">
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
                            </div>
                          )}

                          {isDefi && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setExpandedDefiUnits((prev) => ({
                                  ...prev,
                                  [unit.id]: !isExpanded,
                                }));
                              }}
                              aria-expanded={isExpanded}
                              aria-label={
                                locale === "pt"
                                  ? `Mostrar lições de ${unit.code}`
                                  : `Show lessons in ${unit.code}`
                              }
                              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--nook-border)] bg-[var(--nook-bg)] px-2 py-1 text-[11px] font-medium text-[var(--nook-ink-muted)] transition-colors hover:border-[var(--nook-border-strong)] hover:text-[var(--nook-ink)]"
                            >
                              <span className="font-mono">
                                {defiUnlockedIndices.length}/{DEFI_SUB_LESSON_COUNT}
                              </span>
                              <svg
                                width="12"
                                height="12"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                aria-hidden="true"
                                className={`transition-transform ${isExpanded ? "rotate-180" : ""}`}
                              >
                                <polyline points="6 9 12 15 18 9" />
                              </svg>
                            </button>
                          )}
                        </div>
                      </div>

                      {isDefi && isExpanded && (
                        <div className="divide-y divide-[var(--nook-border)]/70 border-t border-[var(--nook-border)]/70 bg-[var(--nook-bg)]/60">
                          {defiSubLessons.map((sub) => {
                            const checked = defiUnlockedIndices.includes(sub.index);
                            const label = getDefiSubLessonLabel(sub, locale);
                            return (
                              <label
                                key={sub.index}
                                className="flex cursor-pointer items-center justify-between gap-3 py-2.5 pl-12 pr-5 text-xs transition-colors hover:bg-[var(--nook-surface-2)]/50"
                              >
                                <div className="flex min-w-0 items-start gap-3 sm:items-center">
                                  <input
                                    type="checkbox"
                                    className="nook-check mt-0.5 sm:mt-0"
                                    checked={checked}
                                    onChange={(e) =>
                                      toggleDefiLessonStudied(
                                        unit.id,
                                        sub.index,
                                        e.target.checked
                                      )
                                    }
                                  />
                                  <div className="min-w-0">
                                    <span
                                      className={
                                        checked
                                          ? "font-medium text-[var(--nook-ink)]"
                                          : "text-[var(--nook-ink-muted)]"
                                      }
                                    >
                                      {label}
                                    </span>
                                    {sub.topic && (
                                      <span className="ml-2 text-[11px] text-[var(--nook-ink-subtle)]">
                                        · {sub.topic}
                                      </span>
                                    )}
                                  </div>
                                </div>
                                <span className="shrink-0 font-mono text-[11px] text-[var(--nook-ink-subtle)]">
                                  {sub.itemIds.length}
                                </span>
                              </label>
                            );
                          })}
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
