"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { LessonPracticeDeck } from "@/components/lessons/LessonPracticeDeck";
import { useNook } from "@/context/NookProvider";
import { useMessages } from "@/i18n/useMessages";
import type { Messages } from "@/i18n/en";
import { getMasteredJapaneseWords, getStudiedBkbKanjiSet } from "@/lib/furigana";
import type { StudyItem } from "@/types/nook";

type WeakSpotFilter = "all" | "recent" | "recurring";

function parseWeakSpotFilter(raw: string | null): WeakSpotFilter {
  if (raw === "recent" || raw === "recurring") return raw;
  return "all";
}

function describeItem(item: StudyItem, t: Messages): { primary: string; secondary: string } {
  switch (item.exerciseType) {
    case "vocab": {
      const p = item.payload as { word: string; meaning: string };
      return { primary: p.word, secondary: p.meaning };
    }
    case "nuance": {
      const p = item.payload as { prompt: string };
      return { primary: p.prompt, secondary: t.exerciseTypes.nuance };
    }
    case "reading": {
      const p = item.payload as { translation: string };
      return { primary: p.translation, secondary: t.exerciseTypes.reading };
    }
    case "kanji": {
      const p = item.payload as { fullWord: string; promptMeaning: string };
      return { primary: p.fullWord, secondary: p.promptMeaning };
    }
    case "cloze": {
      const p = item.payload as { cue: string; answerDisplay: string };
      return { primary: p.answerDisplay, secondary: p.cue };
    }
    case "transform": {
      const p = item.payload as { cue: string; sourceSentence: string };
      return { primary: p.sourceSentence, secondary: p.cue };
    }
    case "produce": {
      const p = item.payload as { cue: string };
      return { primary: p.cue, secondary: t.exerciseTypes.produce };
    }
    case "speak": {
      const p = item.payload as { targetText: string; englishGloss: string };
      return { primary: p.targetText, secondary: p.englishGloss };
    }
    case "listen": {
      const p = item.payload as { variants?: Array<{ question: string; transcript: string }> };
      const first = p.variants?.[0];
      return {
        primary: first?.question ?? t.exerciseTypes.listen,
        secondary: first?.transcript ?? t.exerciseTypes.listen,
      };
    }
  }
}

export default function WeakSpotsPage() {
  const {
    state,
    hydrated,
    hasLocalCache,
    cloudSyncReady,
    units,
    allItems,
    weakSpots,
    canListen,
    aiAllowed,
  } = useNook();
  const { t, locale } = useMessages();
  const isPt = locale === "pt";
  const [filter, setFilter] = useState<WeakSpotFilter>("all");
  const [urlSynced, setUrlSynced] = useState(false);
  const [drillItems, setDrillItems] = useState<StudyItem[] | null>(null);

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
  const studiedKanji = useMemo(
    () => getStudiedBkbKanjiSet(state.unitStates, allItems),
    [state.unitStates, allItems]
  );
  const masteredWords = useMemo(
    () => getMasteredJapaneseWords(state.reviewStates, allItems),
    [state.reviewStates, allItems]
  );

  const filteredWeakSpots = useMemo(() => {
    if (filter === "recent") return weakSpots.filter((w) => w.isRecent);
    if (filter === "recurring") return weakSpots.filter((w) => w.isRecurring);
    return weakSpots;
  }, [filter, weakSpots]);

  const filterOptions: Array<{ key: WeakSpotFilter; label: string }> = [
    { key: "all", label: isPt ? "Todos" : "All" },
    { key: "recent", label: isPt ? "Recentes" : "Recent" },
    { key: "recurring", label: isPt ? "Recorrentes" : "Recurring" },
  ];

  const handleStartDrill = () => {
    if (filteredWeakSpots.length === 0) return;
    setDrillItems(filteredWeakSpots.map((w) => w.item));
    window.scrollTo(0, 0);
  };

  if (!hydrated || (!hasLocalCache && !cloudSyncReady) || !urlSynced) {
    return (
      <div className="space-y-4" aria-hidden="true">
        <div className="h-9 w-40 rounded-xl border border-[var(--nook-border)] bg-[var(--nook-surface)]" />
        <div className="min-h-[220px] rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)]" />
      </div>
    );
  }

  if (drillItems) {
    return (
      <div className="space-y-4">
        <LessonPracticeDeck
          unitById={unitById}
          items={drillItems}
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
          onBackToRecap={() => {
            setDrillItems(null);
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

      <h1 className="text-lg font-semibold text-[var(--nook-ink)]">{t.lessons.weakSpots}</h1>

      {weakSpots.length === 0 ? (
        <div className="rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)] p-8 text-center text-xs text-[var(--nook-ink-muted)]">
          {t.lessons.weakSpotsEmpty}
        </div>
      ) : (
        <div className="space-y-3">
          {/* Filter bar and single zero-FSRS Drill button */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex rounded-lg border border-[var(--nook-border)] bg-[var(--nook-surface)] p-0.5 text-xs">
              {filterOptions.map((opt) => {
                const active = filter === opt.key;
                return (
                  <button
                    key={opt.key}
                    type="button"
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
              disabled={filteredWeakSpots.length === 0}
              onClick={handleStartDrill}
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
            <div className="divide-y divide-[var(--nook-border)] overflow-hidden rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)]">
              {filteredWeakSpots.map(({ item, isRecurring }) => {
                const unit = unitById.get(item.unitId);
                const { primary, secondary } = describeItem(item, t);

                return (
                  <div
                    key={item.id}
                    className={`px-5 py-3.5 space-y-0.5 transition-colors ${
                      isRecurring ? "bg-[var(--nook-accent-row)]" : ""
                    }`}
                  >
                    <div className="flex items-center gap-1.5 text-xs text-[var(--nook-ink-muted)]">
                      <span className="font-mono">{unit?.code ?? item.unitId}</span>
                      <span>/</span>
                      <span>{t.exerciseTypes[item.exerciseType]}</span>
                    </div>
                    <div className="truncate text-sm font-medium text-[var(--nook-ink)]">
                      {primary}
                    </div>
                    <div className="truncate text-xs text-[var(--nook-ink-muted)]">
                      {secondary}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
