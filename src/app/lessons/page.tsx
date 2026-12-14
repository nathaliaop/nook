"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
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
  LESSON_ROOTED_THRESHOLD,
  makeDefiPriorityLessonId,
  SPRINT_MASTERY_THRESHOLD,
} from "@/lib/fsrs";
import type { StudyItem, Track, UiLocale, UnitStatus } from "@/types/nook";

interface TextbookSection {
  track: Track;
  title: string;
  titlePt?: string;
  language: "JP" | "FR";
}

const TEXTBOOKS: TextbookSection[] = [
  {
    track: "mnn",
    title: "Minna no Nihongo 1 and 2",
    titlePt: "Minna no Nihongo 1 e 2",
    language: "JP",
  },
  { track: "bkb", title: "Basic Kanji Book Vol. 1", language: "JP" },
  { track: "kana", title: "Kana", language: "JP" },
  { track: "defi", title: "Défi 1–3", language: "FR" },
];

function LessonStatusCheckbox({
  status,
  label,
  locale,
  supportsVocabPrep = true,
  onCycle,
}: {
  status: UnitStatus;
  label: string;
  locale: UiLocale;
  supportsVocabPrep?: boolean;
  onCycle: () => void;
}) {
  const isPt = locale === "pt";
  const stateTitle =
    status === "vocab_prep"
      ? isPt
        ? "Vocabulário (clique para mudar para Sprint)"
        : "Vocab prep (click for Sprint)"
      : status === "sprint"
        ? isPt
          ? "Sprint (clique para mudar para Manutenção)"
          : "Sprint (click for Maintenance)"
        : status === "maintenance"
          ? isPt
            ? "Manutenção (clique para desmarcar)"
            : "Maintenance (click to uncheck)"
          : supportsVocabPrep
            ? isPt
              ? "Não estudada (clique para preparar vocabulário)"
              : "Not studied (click for Vocab prep)"
            : isPt
              ? "Não estudada (clique para marcar em Sprint)"
              : "Not studied (click for Sprint)";

  const ariaLabel =
    status === "vocab_prep"
      ? isPt
        ? `${label}: em Vocabulário. Mudar para Sprint`
        : `${label}: in Vocab prep. Switch to Sprint`
      : status === "sprint"
        ? isPt
          ? `${label}: em Sprint. Mudar para Manutenção`
          : `${label}: in Sprint. Switch to Maintenance`
        : status === "maintenance"
          ? isPt
            ? `${label}: em Manutenção. Desmarcar lição`
            : `${label}: in Maintenance. Uncheck lesson`
          : supportsVocabPrep
            ? isPt
              ? `${label}: não estudada. Marcar para Vocabulário`
              : `${label}: not studied. Mark for Vocab prep`
            : isPt
              ? `${label}: não estudada. Marcar como Sprint`
              : `${label}: not studied. Mark as Sprint`;

  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={
        status === "vocab_prep" || status === "sprint"
          ? "mixed"
          : status === "maintenance"
      }
      aria-label={ariaLabel}
      title={stateTitle}
      onClick={(e) => {
        e.stopPropagation();
        onCycle();
      }}
      className="group/chk -m-2 mt-[-6px] flex shrink-0 cursor-pointer items-center justify-center p-2 sm:mt-[-8px]"
    >
      <span
        className={`flex h-4 w-4 items-center justify-center rounded-[4px] border-[1.5px] transition-colors ${
          status !== "locked"
            ? "border-[var(--nook-border-strong)] bg-[var(--nook-surface-2)] text-[var(--nook-ink-muted)] group-hover/chk:border-[var(--nook-ink-muted)]"
            : "border-[var(--nook-border-strong)] bg-transparent group-hover/chk:border-[var(--nook-ink-muted)]"
        }`}
      >
        {status === "vocab_prep" ? (
          <span className="h-[7px] w-[7px] rounded-full border-[1.5px] border-current" />
        ) : status === "sprint" ? (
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
      </span>
    </button>
  );
}

function LessonPriorityStar({
  isStarred,
  label,
  locale,
  onToggle,
}: {
  isStarred: boolean;
  label: string;
  locale: UiLocale;
  onToggle: () => void;
}) {
  const isPt = locale === "pt";
  const title = isStarred
    ? isPt
      ? "Remover prioridade nas revisões"
      : "Clear review priority"
    : isPt
      ? "Priorizar esta lição nas revisões (1 por vez)"
      : "Prioritize this lesson in reviews (1 at a time)";
  const ariaLabel = isStarred
    ? isPt
      ? `${label}: prioritária nas revisões. Remover prioridade`
      : `${label}: prioritized in reviews. Clear priority`
    : isPt
      ? `Priorizar ${label} nas revisões`
      : `Prioritize ${label} in reviews`;

  return (
    <button
      type="button"
      aria-pressed={isStarred}
      aria-label={ariaLabel}
      title={title}
      onClick={(e) => {
        e.stopPropagation();
        onToggle();
      }}
      className={`-mr-1 flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-lg transition-colors ${
        isStarred
          ? "text-[var(--nook-accent)] hover:bg-[var(--nook-accent-soft)]"
          : "text-[var(--nook-ink-muted)]/60 hover:bg-[var(--nook-surface-2)]/70 hover:text-[var(--nook-accent)]"
      }`}
    >
      <svg
        className="h-4 w-4"
        viewBox="0 0 24 24"
        fill={isStarred ? "currentColor" : "none"}
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
      </svg>
    </button>
  );
}

export default function LessonsPage() {
  const {
    state,
    hydrated,
    hasLocalCache,
    cloudSyncReady,
    units,
    allItems,
    langFilter,
    weakSpots,
    aiAllowed,
    isAdmin,
    toggleUnitStudied,
    setUnitMode,
    toggleDefiLessonStudied,
    setDefiLessonMode,
    setPriorityLesson,
  } = useNook();
  const { t, locale } = useMessages();
  const [priorityToast, setPriorityToast] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const showPriorityToast = (message: string) => {
    setPriorityToast(message);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setPriorityToast(null);
      toastTimerRef.current = null;
    }, 3000);
  };

  const handleTogglePriority = (lessonKey: string, lessonLabel: string) => {
    const current = state.settings.priorityLessonId;
    const isPt = locale === "pt";
    if (current === lessonKey) {
      setPriorityLesson(null);
      showPriorityToast(isPt ? "Prioridade removida" : "Priority cleared");
    } else if (current) {
      setPriorityLesson(lessonKey);
      showPriorityToast(
        isPt
          ? `Prioridade movida para ${lessonLabel} (1 lição por vez)`
          : `Priority moved to ${lessonLabel} (1 lesson at a time)`
      );
    } else {
      setPriorityLesson(lessonKey);
      showPriorityToast(
        isPt
          ? `Prioridade definida para ${lessonLabel} (1 lição por vez)`
          : `Priority set to ${lessonLabel} (1 lesson at a time)`
      );
    }
  };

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

  const cycleUnitStatus = (
    unitId: string,
    currentStatus: UnitStatus,
    supportsVocabPrep: boolean
  ) => {
    if (currentStatus === "locked") {
      toggleUnitStudied(unitId, true, supportsVocabPrep ? "vocab_prep" : "sprint");
    } else if (currentStatus === "vocab_prep") {
      setUnitMode(unitId, "sprint");
    } else if (currentStatus === "sprint") {
      setUnitMode(unitId, "maintenance");
    } else {
      toggleUnitStudied(unitId, false);
    }
  };

  const cycleDefiSubLessonStatus = (
    unitId: string,
    lessonIndex: number,
    currentStatus: UnitStatus,
    supportsVocabPrep: boolean
  ) => {
    if (currentStatus === "locked") {
      toggleDefiLessonStudied(
        unitId,
        lessonIndex,
        true,
        supportsVocabPrep ? "vocab_prep" : "sprint"
      );
    } else if (currentStatus === "vocab_prep") {
      setDefiLessonMode(unitId, lessonIndex, "sprint");
    } else if (currentStatus === "sprint") {
      setDefiLessonMode(unitId, lessonIndex, "maintenance");
    } else {
      toggleDefiLessonStudied(unitId, lessonIndex, false);
    }
  };

  const totalWeakSpotCount = weakSpots.length;
  const priorityLessonId = state.settings.priorityLessonId;
  const isReady = hydrated && (hasLocalCache || cloudSyncReady);
  const restoredScrollRef = useRef(false);

  // Remember and restore scroll position so returning from a lesson recap lands where you left off
  useEffect(() => {
    if (!isReady) return;
    const SCROLL_KEY = "nook_lessons_scroll_y_v1";
    let canSave = false;

    const rafId = window.requestAnimationFrame(() => {
      if (!restoredScrollRef.current) {
        restoredScrollRef.current = true;
        try {
          const raw = window.sessionStorage.getItem(SCROLL_KEY);
          const savedY = raw ? Number(raw) : 0;
          if (Number.isFinite(savedY) && savedY > 0) {
            window.scrollTo({ top: savedY, behavior: "instant" });
          }
        } catch {
          // Ignore storage errors
        }
      }
      canSave = true;
    });

    const saveScroll = () => {
      if (!canSave) return;
      try {
        window.sessionStorage.setItem(SCROLL_KEY, String(Math.round(window.scrollY)));
      } catch {
        // Ignore storage errors
      }
    };

    window.addEventListener("scroll", saveScroll, { passive: true });
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", saveScroll);
    };
  }, [isReady]);

  if (!isReady) {
    return (
      <div className="space-y-5" aria-hidden="true">
        {[0, 1].map((idx) => (
          <div
            key={idx}
            className="overflow-hidden rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)]"
          >
            <div className="h-12 border-b border-[var(--nook-border)] px-5 py-3.5" />
            <div className="divide-y divide-[var(--nook-border)]">
              {[0, 1, 2, 3].map((row) => (
                <div key={row} className="h-12 px-5 py-3" />
              ))}
            </div>
          </div>
        ))}
      </div>
    );
  }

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
            .filter(
              (u) =>
                u.track === book.track &&
                !(isAdmin && u.track === "kana" && u.id.startsWith("kana-h"))
            )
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
                      state.settings.defiSprintLessons,
                      state.settings.defiVocabPrepLessons
                    );
                    const isChecked = subStatus !== "locked";
                    const isVocabPrep = subStatus === "vocab_prep";
                    const isSprint = subStatus === "sprint";
                    const lessonCode = `${unit.code} ${sub.code}`;
                    const rowTitle = formatDefiLessonTitle(unit.title, sub, locale);

                    const subItemIdSet = new Set(sub.itemIds);
                    const hasSubVocab = unitItems.some(
                      (i) => subItemIdSet.has(i.id) && i.exerciseType === "vocab"
                    );
                    const eligibleSubItems = unitItems.filter(
                      (i) =>
                        subItemIdSet.has(i.id) &&
                        !isStudyStreamExcludedType(i.exerciseType) &&
                        (!isVocabPrep || i.exerciseType === "vocab") &&
                        (aiAllowed || !isAiOnlyExerciseType(i.exerciseType))
                    );
                    const subTotal = eligibleSubItems.length;
                    const subRooted = eligibleSubItems.filter(
                      (i) =>
                        (state.reviewStates[i.id]?.sprintRightCount ?? 0) >=
                        LESSON_ROOTED_THRESHOLD
                    ).length;
                    const subMastered = eligibleSubItems.filter(
                      (i) =>
                        (state.reviewStates[i.id]?.sprintRightCount ?? 0) >=
                        SPRINT_MASTERY_THRESHOLD
                    ).length;
                    const subAllRooted = subTotal > 0 && subRooted >= subTotal;
                    const subDisplayCount = subAllRooted ? subMastered : subRooted;
                    const pct = subTotal > 0 ? Math.round((subDisplayCount / subTotal) * 100) : 0;

                    const lessonHref = buildDefiLessonHref(unit.id, sub.index);
                    const defiPriorityKey = makeDefiPriorityLessonId(unit.id, sub.index);
                    const isStarred = priorityLessonId === defiPriorityKey;

                    return (
                      <div
                        key={`${unit.id}-${sub.index}`}
                        className={`flex select-none items-start gap-3.5 px-5 py-3.5 transition-colors sm:items-center ${
                          isSprint || isVocabPrep
                            ? "bg-[var(--nook-accent-row)] hover:bg-[var(--nook-accent-soft)]"
                            : isChecked
                              ? "hover:bg-[var(--nook-surface-2)]/60"
                              : "opacity-70 hover:bg-[var(--nook-surface-2)]/40 hover:opacity-90"
                        }`}
                      >
                        <LessonStatusCheckbox
                          status={subStatus}
                          label={`${lessonCode} ${rowTitle}`}
                          locale={locale}
                          supportsVocabPrep={hasSubVocab}
                          onCycle={() =>
                            cycleDefiSubLessonStatus(unit.id, sub.index, subStatus, hasSubVocab)
                          }
                        />
                        <Link
                          href={lessonHref}
                          className="flex min-w-0 flex-1 flex-col gap-2 sm:flex-row sm:items-center sm:justify-between sm:gap-4"
                        >
                          <div className="min-w-0 flex-1">
                            <div className="text-sm font-medium leading-snug text-[var(--nook-ink)] sm:truncate">
                              <span className="mr-2 font-mono text-xs text-[var(--nook-ink-muted)]">
                                {lessonCode}
                              </span>
                              {rowTitle}
                            </div>
                          </div>

                          {(isSprint || isVocabPrep) && subTotal > 0 && (
                            <div className="flex shrink-0 items-center gap-2.5">
                              <span className="text-xs font-medium text-[var(--nook-accent)]">
                                {subDisplayCount}/{subTotal}{" "}
                                {subAllRooted
                                  ? locale === "pt"
                                    ? "dominados"
                                    : "mastered"
                                  : isVocabPrep
                                    ? locale === "pt"
                                      ? "vocabulário"
                                      : "vocab"
                                    : locale === "pt"
                                      ? "enraizados"
                                      : "rooted"}
                              </span>
                              <div className="h-1.5 w-16 overflow-hidden rounded-full bg-[var(--nook-border)]">
                                <div
                                  className="h-full rounded-full bg-[var(--nook-accent)] transition-all"
                                  style={{ width: `${pct}%` }}
                                />
                              </div>
                            </div>
                          )}
                        </Link>
                        {(isSprint || isVocabPrep) && (
                          <LessonPriorityStar
                            isStarred={isStarred}
                            label={lessonCode}
                            locale={locale}
                            onToggle={() =>
                              handleTogglePriority(defiPriorityKey, lessonCode)
                            }
                          />
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>
            );
          }

          const supportsVocabPrep = book.track === "mnn";

          return (
            <section
              key={book.track}
              className="overflow-hidden rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)]"
            >
              <div className="border-b border-[var(--nook-border)] px-5 py-3.5">
                <h2 className="text-sm font-semibold text-[var(--nook-ink)]">
                  {book.track === "kana" && isAdmin
                    ? "Katakana"
                    : locale === "pt" && book.titlePt
                      ? book.titlePt
                      : book.title}
                </h2>
              </div>

              <div className="divide-y divide-[var(--nook-border)]">
                {bookUnits.map((unit) => {
                  const status = state.unitStates[unit.id] ?? "locked";
                  const isStudied = status !== "locked";
                  const isVocabPrep = status === "vocab_prep";
                  const isSprint = status === "sprint";
                  const isStarred = priorityLessonId === unit.id;
                  const stats = getUnitMasteryStats(
                    unit.id,
                    itemsByUnit.get(unit.id) ?? [],
                    state.reviewStates,
                    { aiEnabled: aiAllowed, vocabOnly: isVocabPrep }
                  );
                  const allRooted = stats.total > 0 && stats.rooted >= stats.total;
                  const displayCount = allRooted ? stats.mastered : stats.rooted;
                  const pct =
                    stats.total > 0
                      ? Math.round((displayCount / stats.total) * 100)
                      : 0;

                  return (
                    <div
                      key={unit.id}
                      className={`flex select-none items-start gap-3.5 px-5 py-3.5 transition-colors sm:items-center ${
                        isSprint || isVocabPrep
                          ? "bg-[var(--nook-accent-row)] hover:bg-[var(--nook-accent-soft)]"
                          : isStudied
                            ? "hover:bg-[var(--nook-surface-2)]/60"
                            : "opacity-70 hover:bg-[var(--nook-surface-2)]/40 hover:opacity-90"
                      }`}
                    >
                      <LessonStatusCheckbox
                        status={status}
                        label={`${unit.code} ${unit.title}`}
                        locale={locale}
                        supportsVocabPrep={supportsVocabPrep}
                        onCycle={() => cycleUnitStatus(unit.id, status, supportsVocabPrep)}
                      />
                      <Link
                        href={`/lessons/${unit.id}`}
                        className="flex min-w-0 flex-1 flex-col gap-2 sm:flex-row sm:items-center sm:justify-between sm:gap-4"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="text-sm font-medium leading-snug text-[var(--nook-ink)] sm:truncate">
                            <span className="mr-2 font-mono text-xs text-[var(--nook-ink-muted)]">
                              {unit.code}
                            </span>
                            {unit.title}
                          </div>
                        </div>

                        {(isSprint || isVocabPrep) && stats.total > 0 && (
                          <div className="flex shrink-0 items-center gap-2.5">
                            <span className="text-xs font-medium text-[var(--nook-accent)]">
                              {displayCount}/{stats.total}{" "}
                              {allRooted
                                ? locale === "pt"
                                  ? "dominados"
                                  : "mastered"
                                : isVocabPrep
                                  ? locale === "pt"
                                    ? "vocabulário"
                                    : "vocab"
                                  : locale === "pt"
                                    ? "enraizados"
                                    : "rooted"}
                            </span>
                            <div className="h-1.5 w-16 overflow-hidden rounded-full bg-[var(--nook-border)]">
                              <div
                                className="h-full rounded-full bg-[var(--nook-accent)] transition-all"
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          </div>
                        )}
                      </Link>
                      {(isSprint || isVocabPrep) && (
                        <LessonPriorityStar
                          isStarred={isStarred}
                          label={unit.code}
                          locale={locale}
                          onToggle={() => handleTogglePriority(unit.id, unit.code)}
                        />
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>

      {priorityToast && (
        <div
          role="status"
          aria-live="polite"
          className="pointer-events-none fixed bottom-20 left-1/2 z-40 w-max max-w-[calc(100vw-2rem)] -translate-x-1/2 rounded-full border border-[var(--nook-border-strong)] bg-[var(--nook-surface)] px-4 py-2 text-center text-xs font-medium text-[var(--nook-ink)] shadow-lg sm:bottom-6"
        >
          {priorityToast}
        </div>
      )}
    </div>
  );
}
