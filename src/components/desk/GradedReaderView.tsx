"use client";

import { useEffect, useMemo, useState } from "react";
import { SpecimenSvg } from "@/components/garden/BotanicalSvg";
import { useNook } from "@/context/NookProvider";
import type { GradedReadingItem } from "@/data/graded-reading-types";
import { parseRubySegments } from "@/data/seed-helpers";
import { speakText, stopSpeaking } from "@/lib/audio/tts";
import { getStudiedBkbKanjiSet, hasUnstudiedKanji } from "@/lib/furigana";
import { BOTANICAL_SPECIES } from "@/lib/garden";
import { stripInlineRuby } from "@/lib/reading-progress";
import type { BotanicalSpeciesId } from "@/types/nook";

interface GradedReaderViewProps {
  reading: GradedReadingItem;
  initialChapterIndex: number;
  isCompleted: boolean;
  onBack: () => void;
}

function SmartReadingParagraph({
  text,
  language,
  studiedKanji,
  showAllFurigana,
  peekedKeyPrefix,
  peekedWords,
  onTogglePeek,
}: {
  text: string;
  language: "JP" | "FR";
  studiedKanji: Set<string>;
  showAllFurigana: boolean;
  peekedKeyPrefix: string;
  peekedWords: Record<string, boolean>;
  onTogglePeek: (key: string) => void;
}) {
  const segments = useMemo(
    () => (language === "JP" ? parseRubySegments(text) : [{ text }]),
    [language, text]
  );

  if (language !== "JP") {
    return <>{text}</>;
  }

  return (
    <>
      {segments.map((seg, i) => {
        if (!seg.kanji) return <span key={i}>{seg.text}</span>;
        const key = `${peekedKeyPrefix}-${i}`;
        const autoShow = showAllFurigana || hasUnstudiedKanji(seg.kanji, studiedKanji);
        const shown = autoShow || Boolean(peekedWords[key]);
        return (
          <ruby
            key={i}
            onClick={() => onTogglePeek(key)}
            className={`furi-word ${shown ? "shown" : ""}`}
          >
            {seg.kanji}
            <rt>{seg.furigana}</rt>
          </ruby>
        );
      })}
    </>
  );
}

export function GradedReaderView({
  reading,
  initialChapterIndex,
  isCompleted,
  onBack,
}: GradedReaderViewProps) {
  const {
    state,
    allItems,
    saveReadingChapter,
    completeGradedReading,
    toggleReadingCompleted,
  } = useNook();

  const isBook = reading.format === "book";
  const totalChapters = reading.chapters.length;
  const [chapterIdx, setChapterIdx] = useState(
    Math.min(Math.max(0, initialChapterIndex), totalChapters - 1)
  );
  const [showAllFurigana, setShowAllFurigana] = useState(false);
  const [peekedWords, setPeekedWords] = useState<Record<string, boolean>>({});
  const [shownTranslations, setShownTranslations] = useState<Record<number, boolean>>({});
  const [glossaryOpen, setGlossaryOpen] = useState(false);
  const [playingMode, setPlayingMode] = useState<"normal" | "slow" | null>(null);
  const [completionBanner, setCompletionBanner] = useState<{
    message: string;
    bloomSpecies: BotanicalSpeciesId | null;
  } | null>(null);

  const studiedBkbKanji = useMemo(
    () => getStudiedBkbKanjiSet(state.unitStates, allItems),
    [state.unitStates, allItems]
  );

  const chapter = reading.chapters[chapterIdx] ?? reading.chapters[0];
  const isLastChapter = chapterIdx >= totalChapters - 1;

  useEffect(() => {
    return () => {
      stopSpeaking();
    };
  }, []);

  const fullChapterPlainText = useMemo(
    () => chapter.paragraphs.map((p) => stripInlineRuby(p.text)).join(" "),
    [chapter.paragraphs]
  );

  const handlePlay = (mode: "normal" | "slow") => {
    if (playingMode === mode) {
      stopSpeaking();
      setPlayingMode(null);
      return;
    }
    setPlayingMode(mode);
    speakText(fullChapterPlainText, reading.language, {
      rate: mode === "slow" ? 0.78 : 1.0,
      onEnd: () => setPlayingMode(null),
    });
  };

  const goToChapter = (nextIdx: number) => {
    stopSpeaking();
    setPlayingMode(null);
    const clamped = Math.min(Math.max(0, nextIdx), totalChapters - 1);
    setChapterIdx(clamped);
    setShownTranslations({});
    setPeekedWords({});
    setGlossaryOpen(false);
    setCompletionBanner(null);
    if (isBook) {
      saveReadingChapter(reading.id, clamped);
    }
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleFinish = () => {
    stopSpeaking();
    setPlayingMode(null);
    const res = completeGradedReading({
      id: reading.id,
      title: reading.title,
      language: reading.language,
      format: reading.format,
    });

    if (res.bookBloomSpecies) {
      const meta = BOTANICAL_SPECIES[res.bookBloomSpecies];
      setCompletionBanner({
        message: `Finished! A ${meta.singleName} bloomed in your Garden.`,
        bloomSpecies: res.bookBloomSpecies,
      });
      return;
    }

    if (res.shortReadPipAwarded) {
      setCompletionBanner({
        message: `Marked as read — watered your ${reading.language === "JP" ? "Japanese" : "French"} plant (+1 pip today).`,
        bloomSpecies: null,
      });
      return;
    }

    setCompletionBanner({
      message: isBook ? "Mini-book marked as read." : "Marked as read.",
      bloomSpecies: null,
    });
  };

  const allTranslationsShown =
    chapter.paragraphs.length > 0 &&
    chapter.paragraphs.every((_, idx) => Boolean(shownTranslations[idx]));

  const toggleAllTranslations = () => {
    if (allTranslationsShown) {
      setShownTranslations({});
    } else {
      const next: Record<number, boolean> = {};
      chapter.paragraphs.forEach((_, idx) => {
        next[idx] = true;
      });
      setShownTranslations(next);
    }
  };

  return (
    <div className="space-y-4">
      {/* Top reader bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <button
          type="button"
          onClick={() => {
            stopSpeaking();
            onBack();
          }}
          className="inline-flex items-center gap-1 text-[var(--nook-ink-muted)] transition-colors hover:text-[var(--nook-ink)]"
        >
          <span>←</span>
          <span>Back to shelf</span>
        </button>

        <div className="flex flex-wrap items-center gap-2">
          {reading.language === "JP" && (
            <button
              type="button"
              onClick={() => setShowAllFurigana((v) => !v)}
              className="text-[var(--nook-ink-muted)] underline decoration-dotted underline-offset-2 transition-colors hover:text-[var(--nook-ink)]"
            >
              {showAllFurigana ? "Smart furigana" : "All furigana"}
            </button>
          )}
          <button
            type="button"
            onClick={toggleAllTranslations}
            className="text-[var(--nook-ink-muted)] underline decoration-dotted underline-offset-2 transition-colors hover:text-[var(--nook-ink)]"
          >
            {allTranslationsShown ? "Hide English" : "Show English"}
          </button>
        </div>
      </div>

      {/* Main story sheet */}
      <article className="space-y-6 rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)] p-5 sm:p-8">
        {/* Story header */}
        <header className="space-y-3 border-b border-[var(--nook-border)] pb-5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-medium text-[var(--nook-accent)]">
              {isBook
                ? `Mini-book · Ch. ${chapterIdx + 1} of ${totalChapters}`
                : `Short read · ${reading.readTimeLabel ?? "3 min"}`}
            </span>
            <span className="text-[var(--nook-ink-muted)]">
              {reading.language} · {reading.levelBadge}
            </span>
          </div>

          <div className="space-y-1">
            <h1 className="text-xl font-semibold leading-snug text-[var(--nook-ink)] sm:text-2xl">
              {reading.language === "JP" && reading.titleRuby ? (
                <SmartReadingParagraph
                  text={reading.titleRuby}
                  language="JP"
                  studiedKanji={studiedBkbKanji}
                  showAllFurigana={showAllFurigana}
                  peekedKeyPrefix="title"
                  peekedWords={peekedWords}
                  onTogglePeek={(key) =>
                    setPeekedWords((prev) => ({ ...prev, [key]: !prev[key] }))
                  }
                />
              ) : (
                reading.title
              )}
            </h1>
            <p className="text-xs text-[var(--nook-ink-muted)]">{reading.englishTitle}</p>
          </div>

          {isBook && (
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <div className="text-xs font-medium text-[var(--nook-ink)]">
                {chapter.title}
                {chapter.subtitle ? (
                  <span className="ml-2 font-normal text-[var(--nook-ink-subtle)]">
                    — {chapter.subtitle}
                  </span>
                ) : null}
              </div>

              <div className="flex items-center gap-1">
                {reading.chapters.map((ch, idx) => (
                  <button
                    key={ch.title}
                    type="button"
                    onClick={() => goToChapter(idx)}
                    aria-label={`Chapter ${idx + 1}`}
                    className={`h-6 min-w-6 rounded-md px-2 text-xs font-medium transition-colors ${
                      idx === chapterIdx
                        ? "bg-[var(--nook-accent-soft)] font-semibold text-[var(--nook-accent)]"
                        : "text-[var(--nook-ink-muted)] hover:bg-[var(--nook-bg)] hover:text-[var(--nook-ink)]"
                    }`}
                  >
                    {idx + 1}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Clean Listen + quiet Play slowly bar */}
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => handlePlay("normal")}
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--nook-border)] bg-[var(--nook-bg)] px-3.5 py-1.5 text-xs font-medium text-[var(--nook-ink)] transition-colors hover:border-[var(--nook-accent-border)] hover:text-[var(--nook-accent)]"
            >
              <svg
                className="h-3.5 w-3.5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
              </svg>
              <span>{playingMode === "normal" ? "Stop" : "Listen"}</span>
            </button>

            <button
              type="button"
              onClick={() => handlePlay("slow")}
              className={`text-xs underline decoration-dotted underline-offset-2 transition-colors ${
                playingMode === "slow"
                  ? "font-medium text-[var(--nook-accent)]"
                  : "text-[var(--nook-ink-subtle)] hover:text-[var(--nook-ink)]"
              }`}
            >
              {playingMode === "slow" ? "Stop slow" : "Play slowly"}
            </button>
          </div>
        </header>

        {/* Story paragraphs */}
        <div className="space-y-5">
          {chapter.paragraphs.map((para, pIdx) => {
            const translationVisible = Boolean(shownTranslations[pIdx]);
            return (
              <div key={pIdx} className="space-y-2">
                <p
                  className={
                    reading.language === "JP"
                      ? "text-base leading-[2.25] text-[var(--nook-ink)] sm:text-lg"
                      : "text-base leading-8 text-[var(--nook-ink)] sm:text-[17px]"
                  }
                >
                  <SmartReadingParagraph
                    text={para.text}
                    language={reading.language}
                    studiedKanji={studiedBkbKanji}
                    showAllFurigana={showAllFurigana}
                    peekedKeyPrefix={`p${chapterIdx}-${pIdx}`}
                    peekedWords={peekedWords}
                    onTogglePeek={(key) =>
                      setPeekedWords((prev) => ({ ...prev, [key]: !prev[key] }))
                    }
                  />
                </p>

                {translationVisible ? (
                  <div className="space-y-1 rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] px-3.5 py-2.5 text-xs leading-relaxed text-[var(--nook-ink-muted)]">
                    <p>{para.english}</p>
                    <button
                      type="button"
                      onClick={() =>
                        setShownTranslations((prev) => ({ ...prev, [pIdx]: false }))
                      }
                      className="text-[11px] text-[var(--nook-ink-subtle)] underline decoration-dotted underline-offset-2 hover:text-[var(--nook-ink)]"
                    >
                      Hide
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() =>
                      setShownTranslations((prev) => ({ ...prev, [pIdx]: true }))
                    }
                    className="text-[11px] text-[var(--nook-ink-subtle)] underline decoration-dotted underline-offset-2 transition-colors hover:text-[var(--nook-ink-muted)]"
                  >
                    English
                  </button>
                )}
              </div>
            );
          })}
        </div>

        {/* Optional expandable Key words glossary */}
        {chapter.glossary.length > 0 && (
          <div className="border-t border-[var(--nook-border)] pt-4">
            <button
              type="button"
              onClick={() => setGlossaryOpen((o) => !o)}
              className="flex w-full items-center justify-between text-xs font-medium text-[var(--nook-ink-muted)] transition-colors hover:text-[var(--nook-ink)]"
            >
              <span>Key words ({chapter.glossary.length})</span>
              <span className="text-[var(--nook-ink-subtle)]">
                {glossaryOpen ? "Hide" : "Show"}
              </span>
            </button>

            {glossaryOpen && (
              <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                {chapter.glossary.map((entry) => (
                  <div
                    key={entry.word}
                    className="rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] px-3.5 py-2.5 text-xs"
                  >
                    <div className="flex items-baseline gap-2">
                      <span className="font-semibold text-[var(--nook-ink)]">
                        {entry.word}
                      </span>
                      {entry.reading && (
                        <span className="text-[11px] text-[var(--nook-ink-subtle)]">
                          {entry.reading}
                        </span>
                      )}
                    </div>
                    <div className="mt-0.5 text-[var(--nook-ink-muted)]">{entry.meaning}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Completion celebration banner */}
        {completionBanner && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)] px-4 py-3 text-xs text-[var(--nook-accent)]">
            <div className="flex items-center gap-3">
              {completionBanner.bloomSpecies && (
                <SpecimenSvg
                  speciesId={completionBanner.bloomSpecies}
                  tier={1}
                  className="h-10 w-10 shrink-0"
                />
              )}
              <span className="font-medium">{completionBanner.message}</span>
            </div>
            <button
              type="button"
              onClick={onBack}
              className="rounded-lg border border-[var(--nook-accent-border)] bg-[var(--nook-surface)] px-3 py-1.5 font-medium text-[var(--nook-ink)] transition-colors hover:bg-[var(--nook-bg)]"
            >
              Back to shelf
            </button>
          </div>
        )}

        {/* Footer chapter navigation / finish */}
        <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--nook-border)] pt-4">
          <div>
            {isBook && chapterIdx > 0 ? (
              <button
                type="button"
                onClick={() => goToChapter(chapterIdx - 1)}
                className="rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] px-3.5 py-2 text-xs font-medium text-[var(--nook-ink-muted)] transition-colors hover:text-[var(--nook-ink)]"
              >
                ← Previous chapter
              </button>
            ) : isCompleted ? (
              <button
                type="button"
                onClick={() => {
                  toggleReadingCompleted(reading.id, false);
                  setCompletionBanner(null);
                }}
                className="text-xs text-[var(--nook-ink-subtle)] underline decoration-dotted underline-offset-2 hover:text-[var(--nook-ink)]"
              >
                Move back to To read
              </button>
            ) : (
              <span />
            )}
          </div>

          <div className="flex items-center gap-2">
            {isBook && !isLastChapter ? (
              <button
                type="button"
                onClick={() => goToChapter(chapterIdx + 1)}
                className="rounded-xl bg-[var(--nook-accent)] px-4 py-2 text-xs font-semibold text-[var(--nook-accent-ink)] transition-opacity hover:opacity-90"
              >
                Next chapter →
              </button>
            ) : isCompleted && !completionBanner ? (
              <span className="rounded-xl border border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)] px-3.5 py-2 text-xs font-medium text-[var(--nook-accent)]">
                Read ✓
              </span>
            ) : !completionBanner ? (
              <button
                type="button"
                onClick={handleFinish}
                className="rounded-xl bg-[var(--nook-accent)] px-4 py-2 text-xs font-semibold text-[var(--nook-accent-ink)] transition-opacity hover:opacity-90"
              >
                {isBook ? "Finish mini-book" : "Mark as read"}
              </button>
            ) : null}
          </div>
        </footer>
      </article>
    </div>
  );
}
