"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useNook } from "@/context/NookProvider";
import {
  areLessonRecapPtOverlaysLoaded,
  loadLessonRecapPtOverlays,
} from "@/i18n/localize";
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
  SPRINT_MASTERY_THRESHOLD,
} from "@/lib/fsrs";
import {
  buildDefiSubLessonSearchText,
  buildUnitSearchText,
  matchesLessonSearchTokens,
  tokenizeLessonSearchQuery,
} from "@/lib/lesson-search";
import { buildUnifiedSavedWords } from "@/lib/saved-words";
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
    koreaderCards,
    aiAllowed,
    isAdmin,
    toggleUnitStudied,
    setUnitMode,
    toggleDefiLessonStudied,
    setDefiLessonMode,
  } = useNook();
  const { t, locale } = useMessages();
  const isPt = locale === "pt";

  const savedWordsCount = useMemo(
    () =>
      buildUnifiedSavedWords({
        allItems,
        koreaderCards,
        koreaderSyncSettings: state.settings.koreaderSync,
        reviewStates: state.reviewStates,
        langFilter,
        isAdmin,
        isPt,
      }).length,
    [
      allItems,
      isAdmin,
      isPt,
      koreaderCards,
      langFilter,
      state.reviewStates,
      state.settings.koreaderSync,
    ]
  );

  const itemsByUnit = useMemo(() => {
    const map = new Map<string, StudyItem[]>();
    for (const item of allItems) {
      const bucket = map.get(item.unitId);
      if (bucket) bucket.push(item);
      else map.set(item.unitId, [item]);
    }
    return map;
  }, [allItems]);

  const [ptRecapsReady, setPtRecapsReady] = useState(() =>
    areLessonRecapPtOverlaysLoaded()
  );

  useEffect(() => {
    if (locale !== "pt" || ptRecapsReady) return;
    let cancelled = false;
    const load = () => {
      void loadLessonRecapPtOverlays()
        .then(() => {
          if (!cancelled) setPtRecapsReady(true);
        })
        .catch(() => {});
    };
    load();
    window.addEventListener("online", load);
    return () => {
      cancelled = true;
      window.removeEventListener("online", load);
    };
  }, [locale, ptRecapsReady]);

  const [searchQuery, setSearchQuery] = useState("");
  const searchTokens = useMemo(
    () => tokenizeLessonSearchQuery(searchQuery),
    [searchQuery]
  );
  const isSearching = searchTokens.length > 0;

  const visibleBooks = useMemo(
    () =>
      TEXTBOOKS.filter(
        (b) => langFilter === "ALL" || b.language === langFilter
      ),
    [langFilter]
  );

  const indexedBooks = useMemo(() => {
    const effectiveLocale: UiLocale =
      locale === "pt" && ptRecapsReady ? "pt" : "en";
    return visibleBooks.map((book) => {
      const bookUnits = units
        .filter(
          (u) =>
            u.track === book.track &&
            !(isAdmin && u.track === "kana" && u.id.startsWith("kana-h"))
        )
        .sort((a, b) => b.sortOrder - a.sortOrder);

      if (book.track === "defi") {
        const defiRows = bookUnits.flatMap((unit) => {
          const unitItems = itemsByUnit.get(unit.id) ?? [];
          const subLessons = getDefiSubLessons(unit.id, unitItems);
          // Reverse within unit so L68 -> L1 matches MNN L50 -> L1 ordering
          return [...subLessons].reverse().map((sub) => {
            const lessonCode = `Défi ${sub.code}`;
            const rowTitle = formatDefiLessonTitle(unit.title, sub, locale);
            const searchText = buildDefiSubLessonSearchText({
              unit,
              sub,
              lessonCode,
              rowTitle,
              bookTitle: book.title,
              locale: effectiveLocale,
            });
            return { unit, unitItems, sub, lessonCode, rowTitle, searchText };
          });
        });
        return { book, kind: "defi" as const, defiRows };
      }

      const unitRows = bookUnits.map((unit) => ({
        unit,
        searchText: buildUnitSearchText({
          unit,
          bookTitle: book.title,
          bookTitlePt: book.titlePt,
          locale: effectiveLocale,
        }),
      }));
      return { book, kind: "unit" as const, unitRows };
    });
  }, [visibleBooks, units, itemsByUnit, isAdmin, locale, ptRecapsReady]);

  const filteredBooks = useMemo(() => {
    if (!isSearching) return indexedBooks;
    return indexedBooks
      .map((entry) => {
        if (entry.kind === "defi") {
          return {
            ...entry,
            defiRows: entry.defiRows.filter((row) =>
              matchesLessonSearchTokens(row.searchText, searchTokens)
            ),
          };
        }
        return {
          ...entry,
          unitRows: entry.unitRows.filter((row) =>
            matchesLessonSearchTokens(row.searchText, searchTokens)
          ),
        };
      })
      .filter((entry) =>
        entry.kind === "defi"
          ? entry.defiRows.length > 0
          : entry.unitRows.length > 0
      );
  }, [indexedBooks, isSearching, searchTokens]);

  const totalMatches = useMemo(
    () =>
      filteredBooks.reduce(
        (sum, entry) =>
          sum +
          (entry.kind === "defi"
            ? entry.defiRows.length
            : entry.unitRows.length),
        0
      ),
    [filteredBooks]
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
    currentStatus: UnitStatus
  ) => {
    if (currentStatus === "locked") {
      toggleDefiLessonStudied(unitId, lessonIndex, true, "vocab_prep");
    } else if (currentStatus === "vocab_prep") {
      setDefiLessonMode(unitId, lessonIndex, "sprint");
    } else if (currentStatus === "sprint") {
      setDefiLessonMode(unitId, lessonIndex, "maintenance");
    } else {
      toggleDefiLessonStudied(unitId, lessonIndex, false);
    }
  };

  const totalWeakSpotCount = weakSpots.length;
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
      {/* Lesson search bar */}
      <div className="relative flex items-center">
        <svg
          className="pointer-events-none absolute left-4 h-4 w-4 text-[var(--nook-ink-muted)]"
          viewBox="0 0 20 20"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle cx="9" cy="9" r="6" />
          <path d="M13.5 13.5L17 17" />
        </svg>
        <input
          type="text"
          inputMode="search"
          enterKeyHint="search"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Escape" && searchQuery) {
              setSearchQuery("");
            }
          }}
          placeholder={t.lessons.searchPlaceholder}
          aria-label={t.lessons.searchAriaLabel}
          className="w-full rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)] py-3 pl-11 pr-20 text-sm text-[var(--nook-ink)] placeholder:text-[var(--nook-ink-subtle)] transition-colors focus:border-[var(--nook-accent-border)] focus:outline-none"
        />
        {searchQuery.length > 0 && (
          <div className="absolute right-3 flex items-center gap-2">
            {isSearching && (
              <span className="text-xs tabular-nums text-[var(--nook-ink-muted)]">
                {totalMatches}
              </span>
            )}
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              aria-label={t.lessons.searchClear}
              title={t.lessons.searchClear}
              className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-full text-[var(--nook-ink-muted)] transition-colors hover:bg-[var(--nook-surface-2)] hover:text-[var(--nook-ink)]"
            >
              <svg
                className="h-3.5 w-3.5"
                viewBox="0 0 16 16"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                aria-hidden="true"
              >
                <path d="M4 4l8 8M12 4l-8 8" />
              </svg>
            </button>
          </div>
        )}
      </div>

      {/* Option B: Sage Weak spots row (when non-empty) + calm neutral Words row */}
      {!isSearching && (totalWeakSpotCount > 0 || isAdmin || savedWordsCount > 0) && (
        <div className="space-y-2.5">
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

          {(isAdmin || savedWordsCount > 0) && (
            <Link
              href="/extra-cards"
              className="flex items-center justify-between gap-4 rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)] px-5 py-3.5 transition-colors hover:border-[var(--nook-border-strong)]"
            >
              <span className="text-sm font-medium text-[var(--nook-ink)]">
                {isPt ? "Cartões extras" : "Extra cards"}
              </span>
              <span className="shrink-0 text-xs font-medium text-[var(--nook-ink-muted)]">
                {`${savedWordsCount} →`}
              </span>
            </Link>
          )}
        </div>
      )}

      {/* Empty state when search matches no lessons */}
      {isSearching && totalMatches === 0 && (
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)] px-5 py-8 text-center">
          <p className="text-sm text-[var(--nook-ink-muted)]">
            {t.lessons.searchEmpty}
          </p>
          <button
            type="button"
            onClick={() => setSearchQuery("")}
            className="cursor-pointer rounded-xl border border-[var(--nook-border)] bg-[var(--nook-surface-2)] px-3.5 py-1.5 text-xs font-medium text-[var(--nook-ink)] transition-colors hover:border-[var(--nook-border-strong)]"
          >
            {t.lessons.searchClear}
          </button>
        </div>
      )}

      {/* Pure textbook cards */}
      <div className="space-y-5">
        {filteredBooks.map((entry) => {
          const { book } = entry;

          if (entry.kind === "defi") {
            if (entry.defiRows.length === 0) return null;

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
                  {entry.defiRows.map(({ unit, unitItems, sub, lessonCode, rowTitle }) => {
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

                    const subItemIdSet = new Set(sub.itemIds);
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
                          supportsVocabPrep={true}
                          onCycle={() =>
                            cycleDefiSubLessonStatus(unit.id, sub.index, subStatus)
                          }
                        />
                        <Link
                          href={lessonHref}
                          className="flex min-w-0 flex-1 flex-col gap-2 sm:flex-row sm:items-center sm:justify-between sm:gap-4"
                        >
                          <div className="min-w-0 flex-1">
                            <div className="text-sm font-medium leading-snug text-[var(--nook-ink)] sm:truncate">
                              <span className="mr-2 font-mono text-xs text-[var(--nook-ink-muted)]">
                                {sub.code}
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
                      </div>
                    );
                  })}
                </div>
              </section>
            );
          }

          if (entry.unitRows.length === 0) return null;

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
                {entry.unitRows.map(({ unit }) => {
                  const status = state.unitStates[unit.id] ?? "locked";
                  const isStudied = status !== "locked";
                  const isVocabPrep = status === "vocab_prep";
                  const isSprint = status === "sprint";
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
                              {book.track === "kana" && !isAdmin
                                ? unit.code
                                : unit.code.replace(/^(?:MNN|BKB|Katakana|Hiragana)\s+/i, "")}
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
