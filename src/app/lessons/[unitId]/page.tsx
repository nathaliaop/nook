"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { useNook } from "@/context/NookProvider";
import { getLessonRecap, type GrammarPoint } from "@/data/lesson-recaps";
import { speakText } from "@/lib/audio/tts";
import { getUnitMasteryStats } from "@/lib/fsrs";
import { getStudiedBkbKanjiSet } from "@/lib/furigana";
import { LessonPracticeDeck } from "@/components/lessons/LessonPracticeDeck";
import { RubyText } from "@/components/study/RubyText";
import type { KanjiPayload, VocabPayload } from "@/types/nook";

const BOOK_NAMES: Record<string, string> = {
  mnn: "Minna no Nihongo",
  bkb: "Basic Kanji Book Vol. 1",
  defi: "Défi 1–3",
  docs: "Class Notes",
};

function GrammarPointCard({
  index,
  point,
  language,
  studiedKanji,
  fromEssays,
}: {
  index: number;
  point: GrammarPoint;
  language: "JP" | "FR";
  studiedKanji: Set<string>;
  fromEssays: boolean;
}) {
  const [showFormation, setShowFormation] = useState(false);

  return (
    <div className="space-y-3 rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)] p-5">
      <div className="space-y-1.5">
        <div className="flex items-baseline gap-2">
          <span className="font-mono text-xs text-[var(--nook-accent)]">{index + 1}.</span>
          <h3 className="text-sm font-semibold leading-snug text-[var(--nook-ink)]">
            {point.pattern}
          </h3>
        </div>
        <p className="text-xs leading-relaxed text-[var(--nook-ink-muted)]">
          {point.summary}
        </p>
      </div>

      {/* Expandable step-by-step formation / conjugation guide */}
      {point.formation && (
        <div className="space-y-2">
          <button
            type="button"
            onClick={() => setShowFormation((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--nook-border)] bg-[var(--nook-bg)] px-3 py-1.5 text-xs font-medium text-[var(--nook-ink)] transition-colors hover:border-[var(--nook-border-strong)] hover:bg-[var(--nook-surface-2)]"
          >
            <span>How to form it</span>
            <span className="text-[var(--nook-ink-muted)]">{showFormation ? "▴" : "▾"}</span>
          </button>

          {showFormation && (
            <div className="space-y-2.5 rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] p-3.5 text-xs">
              <p className="leading-relaxed text-[var(--nook-ink)]">{point.formation.rule}</p>
              {point.formation.exampleVerb && (
                <div className="font-mono text-[var(--nook-accent)]">
                  {point.formation.exampleVerb}
                </div>
              )}
              <div className="divide-y divide-[var(--nook-border)] rounded-lg border border-[var(--nook-border)] bg-[var(--nook-surface)]">
                {point.formation.rows.map((row) => (
                  <div
                    key={row.label}
                    className="flex flex-col gap-0.5 px-3 py-2 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4"
                  >
                    <span className="shrink-0 font-medium text-[var(--nook-ink-muted)]">
                      {row.label}
                    </span>
                    <span className="text-[var(--nook-ink)] sm:text-right">{row.value}</span>
                  </div>
                ))}
              </div>
              {point.formation.irregulars && (
                <p className="leading-relaxed text-[var(--nook-ink-muted)]">
                  {point.formation.irregulars}
                </p>
              )}
            </div>
          )}
        </div>
      )}

      {/* Example sentences */}
      {point.examples.length > 0 && (
        <div className="space-y-2 border-t border-[var(--nook-border)] pt-3">
          {point.examples.map((ex, i) => (
            <div key={i} className="flex items-start justify-between gap-3">
              <div className="min-w-0 space-y-0.5">
                <div className="text-sm leading-loose text-[var(--nook-ink)]">
                  {language === "JP" ? (
                    <RubyText text={ex.text} studiedKanji={studiedKanji} />
                  ) : (
                    ex.text
                  )}
                </div>
                <div className="text-xs text-[var(--nook-ink-muted)]">{ex.translation}</div>
              </div>
              <button
                type="button"
                onClick={() => speakText(ex.text, language)}
                aria-label="Listen to example"
                title="Listen"
                className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[var(--nook-border)] bg-[var(--nook-bg)] text-[var(--nook-ink-muted)] transition-colors hover:border-[var(--nook-border-strong)] hover:text-[var(--nook-ink)]"
              >
                <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                  <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                </svg>
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Subtle clickable prerequisite / related lesson links (no arrow icon, no blue text hover) */}
      {point.relatedLessons && point.relatedLessons.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 border-t border-[var(--nook-border)] pt-3 text-xs">
          <span className="text-[var(--nook-ink-subtle)]">Built on:</span>
          {point.relatedLessons.map((rel) => (
            <Link
              key={`${rel.unitId}-${rel.label}`}
              href={fromEssays ? `/lessons/${rel.unitId}?from=essays` : `/lessons/${rel.unitId}`}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--nook-border)] bg-[var(--nook-bg)] px-2.5 py-1 text-xs transition-colors hover:border-[var(--nook-border-strong)] hover:bg-[var(--nook-surface-2)]"
            >
              <span className="font-medium text-[var(--nook-ink)]">{rel.label}</span>
              <span className="font-mono text-[11px] text-[var(--nook-ink-subtle)]">
                {rel.unitCode}
              </span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

function LessonRecapContent() {
  const params = useParams<{ unitId: string }>();
  const searchParams = useSearchParams();
  const unitId = params?.unitId ?? "";
  const fromEssays = searchParams.get("from") === "essays";

  const {
    state,
    units,
    allItems,
    toggleUnitStudied,
    getLessonKaiwaAudioUrl,
  } = useNook();

  const [practicing, setPracticing] = useState(false);
  const [selectedKanjiIdx, setSelectedKanjiIdx] = useState(0);
  const [kaiwaAudioUrl, setKaiwaAudioUrl] = useState<string | null>(null);

  const unit = useMemo(
    () => units.find((u) => u.id === unitId) ?? null,
    [units, unitId]
  );

  const unitItems = useMemo(
    () => allItems.filter((item) => item.unitId === unitId),
    [allItems, unitId]
  );

  const studiedKanji = useMemo(
    () => getStudiedBkbKanjiSet(state.unitStates),
    [state.unitStates]
  );

  const recap = useMemo(() => getLessonRecap(unitId), [unitId]);

  // For BKB units: extract every kanji card and its related compound words from that lesson
  const bkbKanjiEntries = useMemo(() => {
    if (!unit || unit.track !== "bkb") return [];
    const kanjiItems = unitItems.filter((i) => i.exerciseType === "kanji");
    const vocabItems = unitItems.filter((i) => i.exerciseType === "vocab");

    return kanjiItems.map((ki) => {
      const p = ki.payload as KanjiPayload;
      const relatedWords = vocabItems
        .map((v) => v.payload as VocabPayload)
        .filter((vp) => vp.word.includes(p.targetKanji));
      return {
        id: ki.id,
        char: p.targetKanji,
        promptKana: p.promptKana,
        meaning: p.promptMeaning,
        fullWord: p.fullWord,
        strokeCount: p.strokeCount,
        words: relatedWords,
      };
    });
  }, [unit, unitItems]);

  // Optional private Kaiwa audio for MNN lessons
  useEffect(() => {
    if (!unit || unit.track !== "mnn") return;
    let cancelled = false;
    void getLessonKaiwaAudioUrl(unit.id).then((url) => {
      if (!cancelled) setKaiwaAudioUrl(url);
    });
    return () => {
      cancelled = true;
    };
  }, [unit, getLessonKaiwaAudioUrl]);

  if (!unit) {
    return (
      <div className="space-y-4 rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)] p-8 text-center">
        <div className="text-sm font-semibold text-[var(--nook-ink)]">Lesson not found</div>
        <Link
          href="/lessons"
          className="inline-flex rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] px-4 py-2 text-xs font-medium text-[var(--nook-ink)]"
        >
          ← Back to Lessons
        </Link>
      </div>
    );
  }

  if (practicing) {
    return (
      <LessonPracticeDeck
        unit={unit}
        items={unitItems}
        studiedKanji={studiedKanji}
        autoGuidedKanji={state.settings.autoGuidedKanji}
        onBackToRecap={() => setPracticing(false)}
      />
    );
  }

  const status = state.unitStates[unit.id] ?? "locked";
  const isLocked = status === "locked";
  const isSprint = status === "sprint";
  const stats = getUnitMasteryStats(unit.id, allItems, state.reviewStates);
  const selectedKanji =
    bkbKanjiEntries[selectedKanjiIdx] ?? bkbKanjiEntries[0] ?? null;

  return (
    <div className="space-y-6">
      {/* Top breadcrumb + status */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <Link
            href={fromEssays ? "/essays" : "/lessons"}
            className="font-medium text-[var(--nook-ink-muted)] transition-colors hover:text-[var(--nook-ink)]"
          >
            {fromEssays ? "← Back to your essay" : `← Lessons · ${BOOK_NAMES[unit.track] ?? unit.track}`}
          </Link>

          {isSprint && stats.total > 0 ? (
            <span className="font-medium text-[var(--nook-accent)]">
              {stats.mastered}/{stats.total} mastered
            </span>
          ) : isLocked ? (
            <span className="rounded-full border border-[var(--nook-border)] bg-[var(--nook-surface)] px-2.5 py-0.5 text-[var(--nook-ink-subtle)]">
              Locked
            </span>
          ) : (
            <span className="text-[var(--nook-ink-subtle)]">Studied</span>
          )}
        </div>

        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="font-mono text-xs text-[var(--nook-ink-muted)]">
              {unit.code} · Lesson recap
            </div>
            <h1 className="text-lg font-semibold leading-snug text-[var(--nook-ink)]">
              {unit.title}
            </h1>
          </div>

          {isLocked && (
            <button
              type="button"
              onClick={() => toggleUnitStudied(unit.id, true)}
              className="shrink-0 rounded-xl border border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)] px-3.5 py-2 text-xs font-medium text-[var(--nook-accent)] transition-colors hover:bg-[var(--nook-accent-row)]"
            >
              Mark as studied
            </button>
          )}
        </div>
      </div>

      {/* Optional MNN Kaiwa audio player */}
      {kaiwaAudioUrl && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)] px-5 py-3">
          <span className="text-xs font-medium text-[var(--nook-ink-muted)]">
            {unit.code} · Kaiwa dialogue audio
          </span>
          <audio controls preload="none" src={kaiwaAudioUrl} className="h-8 max-w-full" />
        </div>
      )}

      {/* BKB Kanji Grid Recap */}
      {unit.track === "bkb" ? (
        <section className="space-y-4">
          <div className="flex items-baseline justify-between gap-2 text-xs">
            <h2 className="font-semibold text-[var(--nook-ink)]">
              Kanji in {unit.code} ({bkbKanjiEntries.length})
            </h2>
            <span className="text-[var(--nook-ink-subtle)]">Tap a kanji to see its words</span>
          </div>

          <div className="grid grid-cols-4 gap-2 sm:grid-cols-6">
            {bkbKanjiEntries.map((k, i) => {
              const active = i === selectedKanjiIdx;
              return (
                <button
                  key={k.id}
                  type="button"
                  onClick={() => setSelectedKanjiIdx(i)}
                  className={`flex flex-col items-center rounded-xl border p-2.5 text-center transition-colors ${
                    active
                      ? "border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)]"
                      : "border-[var(--nook-border)] bg-[var(--nook-surface)] hover:border-[var(--nook-border-strong)] hover:bg-[var(--nook-surface-2)]"
                  }`}
                >
                  <span className="text-2xl font-semibold leading-tight text-[var(--nook-ink)]">
                    {k.char}
                  </span>
                  <span className="mt-1 max-w-full truncate text-[11px] text-[var(--nook-ink-muted)]">
                    {k.meaning.split(",")[0]}
                  </span>
                </button>
              );
            })}
          </div>

          {selectedKanji && (
            <div className="space-y-3 rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)] p-5">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3.5">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)] text-3xl font-semibold text-[var(--nook-ink)]">
                    {selectedKanji.char}
                  </div>
                  <div className="space-y-0.5">
                    <div className="text-sm font-semibold text-[var(--nook-ink)]">
                      {selectedKanji.fullWord} · {selectedKanji.meaning}
                    </div>
                    <div className="text-xs text-[var(--nook-accent)]">
                      {selectedKanji.promptKana}
                    </div>
                  </div>
                </div>
                <span className="shrink-0 rounded-full border border-[var(--nook-border)] bg-[var(--nook-bg)] px-2.5 py-0.5 text-xs text-[var(--nook-ink-muted)]">
                  {selectedKanji.strokeCount} strokes
                </span>
              </div>

              {selectedKanji.words.length > 0 && (
                <div className="space-y-1.5 border-t border-[var(--nook-border)] pt-3">
                  <div className="text-xs font-medium text-[var(--nook-ink-subtle)]">
                    Words in this lesson
                  </div>
                  <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                    {selectedKanji.words.slice(0, 12).map((w, idx) => (
                      <div
                        key={`${w.word}-${idx}`}
                        className="flex items-baseline justify-between gap-2 rounded-lg border border-[var(--nook-border)] bg-[var(--nook-bg)] px-3 py-2 text-xs"
                      >
                        <div className="min-w-0">
                          <span className="font-medium text-[var(--nook-ink)]">{w.word}</span>
                          {w.reading && (
                            <span className="ml-1.5 text-[var(--nook-accent)]">{w.reading}</span>
                          )}
                        </div>
                        <span className="truncate text-[var(--nook-ink-muted)]">{w.meaning}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </section>
      ) : (
        /* MNN & Défi Grammar Recap */
        <section className="space-y-3">
          {recap && recap.grammarPoints.length > 0 ? (
            recap.grammarPoints.map((pt, idx) => (
              <GrammarPointCard
                key={`${unit.id}-${idx}`}
                index={idx}
                point={pt}
                language={unit.language}
                studiedKanji={studiedKanji}
                fromEssays={fromEssays}
              />
            ))
          ) : (
            <div className="rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)] p-6 text-xs text-[var(--nook-ink-muted)]">
              Grammar summary coming soon for {unit.code}.
            </div>
          )}
        </section>
      )}

      {/* Bottom Study button (stays inside Lessons tab) */}
      {unitItems.length > 0 && (
        <section className="flex flex-col gap-3 rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)] p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-0.5">
            <div className="text-sm font-semibold text-[var(--nook-ink)]">
              {unit.code} cards
            </div>
            <div className="text-xs text-[var(--nook-ink-muted)]">
              {unitItems.length} {unitItems.length === 1 ? "card" : "cards"} ready to practice
            </div>
          </div>

          <button
            type="button"
            onClick={() => setPracticing(true)}
            className="shrink-0 rounded-xl bg-[var(--nook-accent)] px-5 py-2.5 text-xs font-semibold text-[var(--nook-accent-ink)] transition-opacity hover:opacity-90"
          >
            Study
          </button>
        </section>
      )}
    </div>
  );
}

export default function LessonRecapPage() {
  return (
    <Suspense
      fallback={
        <div className="rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)] p-6 text-xs text-[var(--nook-ink-muted)]">
          Loading lesson recap...
        </div>
      }
    >
      <LessonRecapContent />
    </Suspense>
  );
}
