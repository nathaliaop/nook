"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { LessonPracticeDeck } from "@/components/lessons/LessonPracticeDeck";
import { RubyText } from "@/components/study/RubyText";
import { useNook } from "@/context/NookProvider";
import { useMessages } from "@/i18n/useMessages";
import { resolveCustomOverrideMeaning } from "@/lib/card-pt-translate";
import { isAiOnlyExerciseType } from "@/lib/fsrs";
import { getMasteredJapaneseWords, getStudiedBkbKanjiSet } from "@/lib/furigana";
import { groupWeakSpots } from "@/lib/weak-spots-grouping";
import { normalizeCardDefinition } from "@/lib/typography";
import type { StudyItem, VocabPayload } from "@/types/nook";

type WeakSpotFilter = "all" | "recent" | "recurring";

function parseWeakSpotFilter(raw: string | null): WeakSpotFilter {
  if (raw === "recent" || raw === "recurring") return raw;
  return "all";
}

export default function WeakSpotsPage() {
  const {
    state,
    hydrated,
    hasLocalCache,
    cloudUser,
    cloudSyncReady,
    units,
    allItems,
    langFilter,
    weakSpots,
    canSpeak,
    snoozeSpeakOneHour,
    canListen,
    aiAllowed,
    aiStatusLoaded,
  } = useNook();
  const { t, locale } = useMessages();
  const isPt = locale === "pt";
  const [filter, setFilter] = useState<WeakSpotFilter>("all");
  const [urlSynced, setUrlSynced] = useState(false);
  const [drillSession, setDrillSession] = useState<{
    itemIds: string[];
    filter: WeakSpotFilter;
    startedBeforeAiLoaded: boolean;
  } | null>(null);
  const drillScopeKey = `${cloudUser?.id ?? ""}:${langFilter}`;
  const prevDrillScopeKeyRef = useRef<string>(drillScopeKey);

  useEffect(() => {
    if (prevDrillScopeKeyRef.current === drillScopeKey) return;
    prevDrillScopeKeyRef.current = drillScopeKey;
    let cancelled = false;
    queueMicrotask(() => {
      if (!cancelled) setDrillSession(null);
    });
    return () => {
      cancelled = true;
    };
  }, [drillScopeKey]);

  useEffect(() => {
    let cancelled = false;
    const syncFilter = () => {
      const raw = new URLSearchParams(window.location.search).get("filter");
      setFilter(parseWeakSpotFilter(raw));
      setUrlSynced(true);
    };
    queueMicrotask(() => {
      if (!cancelled) syncFilter();
    });
    window.addEventListener("popstate", syncFilter);
    return () => {
      cancelled = true;
      window.removeEventListener("popstate", syncFilter);
    };
  }, []);

  const handleSelectFilter = (nextFilter: WeakSpotFilter) => {
    setFilter(nextFilter);
    try {
      const url = new URL(window.location.href);
      if (nextFilter === "all") {
        url.searchParams.delete("filter");
      } else {
        url.searchParams.set("filter", nextFilter);
      }
      window.history.replaceState(null, "", `${url.pathname}${url.search}`);
    } catch {
      // Ignore history API errors
    }
  };

  const unitById = useMemo(() => new Map(units.map((u) => [u.id, u])), [units]);
  const liveWeakSpotItemById = useMemo(
    () =>
      new Map(
        weakSpots.map((w) => {
          const item = w.item;
          const overrides = w.review.customOverrides;
          if (
            overrides &&
            (item.exerciseType === "vocab" || item.exerciseType === "kanji_read") &&
            item.payload &&
            typeof item.payload === "object"
          ) {
            const p = item.payload as VocabPayload;
            const baseWord = typeof p.word === "string" ? p.word : "";
            const baseMeaning = typeof p.meaning === "string" ? p.meaning : "";
            const overrideFront = overrides.front?.trim();
            const overrideMeaning = resolveCustomOverrideMeaning(overrides, locale);
            const frontChanged = Boolean(overrideFront && overrideFront !== baseWord.trim());
            if (overrideFront || overrideMeaning) {
              const nextPayload: VocabPayload = {
                ...p,
                word: overrideFront || baseWord,
                meaning: overrideMeaning || baseMeaning,
                ...(frontChanged ? { reading: "", kanjiRuby: undefined } : {}),
              };
              return [
                item.id,
                {
                  ...item,
                  payload: nextPayload,
                },
              ] as const;
            }
          }
          return [item.id, item] as const;
        })
      ),
    [locale, weakSpots]
  );
  const studiedKanji = useMemo(
    () => getStudiedBkbKanjiSet(state.unitStates, allItems),
    [state.unitStates, allItems]
  );
  const masteredWords = useMemo(
    () => getMasteredJapaneseWords(state.reviewStates, allItems, studiedKanji),
    [state.reviewStates, allItems, studiedKanji]
  );

  const filteredWeakSpots = useMemo(() => {
    if (filter === "recent") return weakSpots.filter((w) => w.isRecent);
    if (filter === "recurring") return weakSpots.filter((w) => w.isRecurring);
    return weakSpots;
  }, [filter, weakSpots]);

  const groupedWeakSpots = useMemo(
    () => groupWeakSpots(filteredWeakSpots, unitById, allItems, locale),
    [filteredWeakSpots, unitById, allItems, locale]
  );

  const filterOptions: Array<{ key: WeakSpotFilter; label: string }> = [
    { key: "all", label: isPt ? "Todos" : "All" },
    { key: "recent", label: isPt ? "Recentes" : "Recent" },
    { key: "recurring", label: isPt ? "Recorrentes" : "Recurring" },
  ];

  const isItemDrillable = useCallback(
    (item: StudyItem) => {
      if (!canListen && item.exerciseType === "listen") return false;
      if (!canSpeak && item.exerciseType === "speak") return false;
      if (!aiAllowed && isAiOnlyExerciseType(item.exerciseType)) return false;
      return true;
    },
    [aiAllowed, canListen, canSpeak]
  );

  const drillableWeakSpots = useMemo(
    () => filteredWeakSpots.filter((w) => isItemDrillable(w.item)),
    [filteredWeakSpots, isItemDrillable]
  );

  const handleStartDrill = () => {
    const target = Array.from(new Set(drillableWeakSpots.map((w) => w.item.id)));
    if (target.length === 0) return;
    setDrillSession({
      itemIds: target,
      filter,
      startedBeforeAiLoaded: !aiStatusLoaded,
    });
    window.scrollTo(0, 0);
  };

  if (
    !hydrated ||
    (!hasLocalCache && !cloudSyncReady) ||
    (!drillSession &&
      filteredWeakSpots.length === 0 &&
      (!cloudSyncReady || (!aiStatusLoaded && !aiAllowed))) ||
    !urlSynced
  ) {
    return (
      <div className="space-y-4" aria-hidden="true">
        <div className="h-9 w-40 rounded-xl border border-[var(--nook-border)] bg-[var(--nook-surface)]" />
        <div className="min-h-[220px] rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)]" />
      </div>
    );
  }

  if (drillSession) {
    const baseIdSet = new Set(drillSession.itemIds);
    const mergedIds = [...drillSession.itemIds];
    if (drillSession.startedBeforeAiLoaded && aiAllowed) {
      for (const w of weakSpots) {
        if (baseIdSet.has(w.item.id)) continue;
        if (!isAiOnlyExerciseType(w.item.exerciseType)) continue;
        if (drillSession.filter === "recent" && !w.isRecent) continue;
        if (drillSession.filter === "recurring" && !w.isRecurring) continue;
        mergedIds.push(w.item.id);
        baseIdSet.add(w.item.id);
      }
    }
    const visibleDrillItems = mergedIds
      .map((id) => liveWeakSpotItemById.get(id))
      .filter((item): item is StudyItem => item !== undefined && isItemDrillable(item));
    return (
      <div className="space-y-4">
        <LessonPracticeDeck
          unitById={unitById}
          items={visibleDrillItems}
          studiedKanji={studiedKanji}
          masteredWords={masteredWords}
          autoGuidedKanji={state.settings.autoGuidedKanji}
          canListen={canListen}
          autoPlayAudio={Boolean(state.settings.autoPlayAudio)}
          aiAllowed={aiAllowed}
          backLabel={t.lessons.weakSpots}
          completeTitle={isPt ? "Treino concluído" : "Finished weak spots drill"}
          emptyTitle={isPt ? "Nenhum ponto de atenção para treinar" : "No weak spots to drill"}
          modeLabel="Weak spots drill"
          onCantSpeakNow={snoozeSpeakOneHour}
          onBackToRecap={() => {
            setDrillSession(null);
            window.scrollTo(0, 0);
          }}
        />
      </div>
    );
  }

  const emptySliceCopy =
    filter === "recent"
      ? isPt
        ? "Nenhum ponto de atenção recente agora."
        : "No recent weak spots right now."
      : filter === "recurring"
        ? isPt
          ? "Nenhum ponto de atenção recorrente agora."
          : "No recurring weak spots right now."
        : t.lessons.weakSpotsEmpty;

  return (
    <div className="space-y-4">
      <div>
        <Link
          href="/lessons"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--nook-ink-muted)] transition-colors hover:text-[var(--nook-ink)]"
        >
          ← {t.lessons.backToLessons}
        </Link>
      </div>

      <div className="space-y-1">
        <h1 className="text-lg font-semibold text-[var(--nook-ink)]">{t.lessons.weakSpots}</h1>
        <p className="text-xs leading-relaxed text-[var(--nook-ink-muted)]">
          {isPt
            ? "Cartões que voltam aos Pontos de atenção mais de uma vez ficam marcados como Recorrentes."
            : "Cards that return to Weak spots more than once are marked Recurring."}
        </p>
      </div>

      {weakSpots.length === 0 ? (
        <div className="rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)] p-8 text-center text-xs text-[var(--nook-ink-muted)]">
          {t.lessons.weakSpotsEmpty}
        </div>
      ) : (
        <div className="space-y-4">
          {/* Filter bar and single zero-FSRS Drill button */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex rounded-lg border border-[var(--nook-border)] bg-[var(--nook-surface)] p-0.5 text-xs">
              {filterOptions.map((opt) => {
                const active = filter === opt.key;
                return (
                  <button
                    key={opt.key}
                    type="button"
                    aria-pressed={active}
                    onClick={() => handleSelectFilter(opt.key)}
                    className={`rounded-md px-2.5 py-1 font-medium transition-colors ${
                      active
                        ? "bg-[var(--nook-accent)] text-[var(--nook-accent-ink)]"
                        : "text-[var(--nook-ink-muted)] hover:text-[var(--nook-ink)]"
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              disabled={drillableWeakSpots.length === 0}
              onClick={() => handleStartDrill()}
              className="rounded-xl border border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)] px-3.5 py-1.5 text-xs font-medium text-[var(--nook-accent)] transition-colors hover:bg-[var(--nook-accent-row)] disabled:cursor-not-allowed disabled:opacity-40"
            >
              {isPt ? "Treinar" : "Drill"}
            </button>
          </div>

          {filteredWeakSpots.length === 0 ? (
            <div className="rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)] p-8 text-center text-xs text-[var(--nook-ink-muted)]">
              {emptySliceCopy}
            </div>
          ) : (
            <div className="space-y-4">
              {groupedWeakSpots.grammarGroups.length > 0 && (
                <section className="space-y-2">
                  <h2 className="text-xs font-medium text-[var(--nook-ink-muted)]">
                    {isPt ? "Pontos gramaticais" : "Grammar points"}
                  </h2>
                  <div className="divide-y divide-[var(--nook-border)] overflow-hidden rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)]">
                    {groupedWeakSpots.grammarGroups.map((group) => {
                      const count = group.entries.length;
                      const countLabel = isPt
                        ? `${count} ${count === 1 ? "cartão" : "cartões"}`
                        : `${count} ${count === 1 ? "card" : "cards"}`;
                      return (
                        <Link
                          key={group.key}
                          href={group.href}
                          className={`flex items-baseline justify-between gap-3 px-4 py-3.5 transition-colors hover:bg-[var(--nook-surface-2)] sm:px-5 ${
                            group.hasRecurring ? "bg-[var(--nook-accent-row)]" : ""
                          }`}
                        >
                          <div className="min-w-0 space-y-0.5">
                            <div className="truncate text-sm font-medium text-[var(--nook-ink)]">
                              {group.title}
                            </div>
                            <div className="text-xs text-[var(--nook-ink-muted)]">
                              {countLabel}
                            </div>
                          </div>
                          <span className="shrink-0 font-mono text-xs text-[var(--nook-ink-muted)]">
                            {group.lessonCode}
                          </span>
                        </Link>
                      );
                    })}
                  </div>
                </section>
              )}

              {groupedWeakSpots.wordItems.length > 0 && (
                <section className="space-y-2">
                  <h2 className="text-xs font-medium text-[var(--nook-ink-muted)]">
                    {isPt ? "Palavras e kanji" : "Words and Kanji"}
                  </h2>
                  <div className="divide-y divide-[var(--nook-border)] overflow-hidden rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)]">
                    {groupedWeakSpots.wordItems.map((wordItem) => {
                      const overrides = wordItem.entry.review.customOverrides;
                      const overrideFront = overrides?.front?.trim();
                      const overrideMeaning = resolveCustomOverrideMeaning(overrides, locale);
                      const frontChanged = Boolean(
                        overrideFront && overrideFront !== wordItem.word.trim()
                      );
                      const displayWord = overrideFront || wordItem.word;
                      const displayReading = frontChanged ? undefined : wordItem.reading;
                      const displayMeaning = overrideMeaning || wordItem.meaning;

                      return (
                        <Link
                          key={wordItem.entry.item.id}
                          href={wordItem.href}
                          className={`flex items-baseline justify-between gap-3 px-4 py-3.5 transition-colors hover:bg-[var(--nook-surface-2)] sm:px-5 ${
                            wordItem.entry.isRecurring ? "bg-[var(--nook-accent-row)]" : ""
                          }`}
                        >
                          <div className="min-w-0 space-y-0.5">
                            <div
                              className={`text-sm font-medium text-[var(--nook-ink)] ${
                                wordItem.entry.item.language === "JP" && displayReading
                                  ? "leading-[1.9]"
                                  : "truncate"
                              }`}
                            >
                              {wordItem.entry.item.language === "JP" && displayReading ? (
                                <RubyText
                                  text={displayWord}
                                  reading={displayReading}
                                  showAll
                                />
                              ) : (
                                displayWord
                              )}
                            </div>
                            <div className="truncate text-xs text-[var(--nook-ink-muted)]">
                              {normalizeCardDefinition(displayMeaning)}
                            </div>
                          </div>
                          <span className="shrink-0 font-mono text-xs text-[var(--nook-ink-muted)]">
                            {wordItem.lessonCode}
                          </span>
                        </Link>
                      );
                    })}
                  </div>
                </section>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
