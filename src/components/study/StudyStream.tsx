"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { checkClozeAnswer } from "@/lib/formation-drill";
import { todayIsoDate } from "@/lib/fsrs";
import { DAILY_EFFORT_TARGET, getGentleDailyPhrase } from "@/lib/garden";
import { useNook } from "@/context/NookProvider";
import { speakText } from "@/lib/audio/tts";
import {
  getStudiedBkbKanjiSet,
  hasUnstudiedKanji,
  summarizeUnlockedCurriculum,
} from "@/lib/furigana";
import { StageBotanicalSvg } from "@/components/garden/BotanicalSvg";
import { KanjiCanvas } from "./KanjiCanvas";
import { DayCompleteCard } from "./DayCompleteCard";
import { ListenCard } from "./ListenCard";
import { RubyText } from "./RubyText";
import { SpeakCard } from "./SpeakCard";
import type {
  ClozePayload,
  KanjiPayload,
  ListenPayload,
  NuancePayload,
  ProducePayload,
  ReadingPayload,
  SpeakPayload,
  StudyItem,
  TransformPayload,
  VocabPayload,
} from "@/types/nook";

const TYPE_LABELS: Record<StudyItem["exerciseType"], string> = {
  vocab: "Vocab",
  nuance: "Nuance",
  reading: "Reading",
  kanji: "Kanji",
  cloze: "Cloze",
  transform: "Transform",
  produce: "Produce",
  speak: "Speak",
  listen: "Listen",
};

function ListenButton({ text, language, label = "Listen" }: { text: string; language: "JP" | "FR"; label?: string }) {
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        speakText(text, language);
      }}
      title={label}
      aria-label={label}
      className="inline-flex items-center gap-1 rounded-full border border-[var(--nook-border)] bg-[var(--nook-bg)] px-2.5 py-1 text-xs text-[var(--nook-ink-muted)] transition-colors hover:border-[var(--nook-accent-border)] hover:text-[var(--nook-accent)]"
    >
      <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
        <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
      </svg>
      <span>{label}</span>
    </button>
  );
}

function formatNextDue(nextDue: Date, nowMs: number): string {
  const diffMs = nextDue.getTime() - nowMs;
  if (diffMs <= 0) return "shortly";
  const diffMins = Math.round(diffMs / 60000);
  if (diffMins < 60) {
    return diffMins <= 1 ? "in 1 minute" : `in ${diffMins} minutes`;
  }
  const nowDate = new Date(nowMs);
  const sameDay =
    nextDue.getFullYear() === nowDate.getFullYear() &&
    nextDue.getMonth() === nowDate.getMonth() &&
    nextDue.getDate() === nowDate.getDate();
  if (sameDay) {
    return `today at ${nextDue.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" })}`;
  }
  const tomorrow = new Date(nowMs + 24 * 60 * 60 * 1000);
  const isTomorrow =
    nextDue.getFullYear() === tomorrow.getFullYear() &&
    nextDue.getMonth() === tomorrow.getMonth() &&
    nextDue.getDate() === tomorrow.getDate();
  if (isTomorrow) return "tomorrow";
  return `on ${nextDue.toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" })}`;
}

export function StudyStream() {
  const {
    state,
    nowMs,
    units,
    allItems,
    langFilter,
    studiedLanguages,
    studyQueue,
    nextDueDate,
    weakSpots,
    quickOnly,
    setQuickOnly,
    canSpeak,
    setCanSpeak,
    canListen,
    setCanListen,
    focusUnitId,
    setFocusUnitId,
    dayJustCompleted,
    activeBloomedSpecies,
    dismissDayCompleteAndPlant,
    recordRep,
    lastRepUndo,
    undoLastRep,
    getLessonKaiwaAudioUrl,
    cloudUser,
    aiAllowed,
  } = useNook();

  const [cursor, setCursor] = useState(0);
  const [pendingUndoItemId, setPendingUndoItemId] = useState<string | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [contextPeeked, setContextPeeked] = useState(false);
  const [selectedNuance, setSelectedNuance] = useState<number | null>(null);
  const [textInput, setTextInput] = useState("");
  const [evalResult, setEvalResult] = useState<{
    passed: boolean;
    feedback: string;
    modelAnswer?: string;
    accentHint?: string;
  } | null>(null);
  const [evalError, setEvalError] = useState<string | null>(null);
  const [evaluating, setEvaluating] = useState(false);
  const [shownFurigana, setShownFurigana] = useState<Record<number, boolean>>({});
  const [askOpen, setAskOpen] = useState(false);
  const [askAnswer, setAskAnswer] = useState("");
  const [askQuestion, setAskQuestion] = useState("");
  const [askLoading, setAskLoading] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [pendingAdvance, setPendingAdvance] = useState<{ incrementCursor: boolean } | null>(null);
  const [kaiwaAudio, setKaiwaAudio] = useState<{ unitId: string; url: string } | null>(null);

  const unitMap = useMemo(() => new Map(units.map((u) => [u.id, u])), [units]);
  const studiedBkbKanji = useMemo(
    () => getStudiedBkbKanjiSet(state.unitStates, allItems),
    [state.unitStates, allItems]
  );
  const activeIndex = useMemo(() => {
    if (studyQueue.length === 0) return 0;
    if (pendingUndoItemId) {
      const idx = studyQueue.findIndex((item) => item.id === pendingUndoItemId);
      if (idx >= 0) return idx;
    }
    return cursor % studyQueue.length;
  }, [studyQueue, pendingUndoItemId, cursor]);
  const currentItem = studyQueue.length > 0 ? studyQueue[activeIndex] : null;
  const focusUnit = focusUnitId ? unitMap.get(focusUnitId) : null;

  // Fetch optional private Supabase Storage Kaiwa MP3 when focusing an MNN lesson
  useEffect(() => {
    if (!focusUnitId || !focusUnitId.startsWith("mnn-")) return;
    let cancelled = false;
    void getLessonKaiwaAudioUrl(focusUnitId).then((url) => {
      if (cancelled) return;
      setKaiwaAudio(url ? { unitId: focusUnitId, url } : null);
    });
    return () => {
      cancelled = true;
    };
  }, [focusUnitId, getLessonKaiwaAudioUrl]);

  const resetLocalCard = useCallback(() => {
    setRevealed(false);
    setContextPeeked(false);
    setSelectedNuance(null);
    setTextInput("");
    setEvalResult(null);
    setEvalError(null);
    setShownFurigana({});
    setAskOpen(false);
    setAskAnswer("");
    setAskQuestion("");
  }, []);

  const advance = useCallback(
    (incrementCursor: boolean) => {
      setPendingUndoItemId(null);
      resetLocalCard();
      if (incrementCursor) {
        setCursor((c) => (studyQueue.length > 0 ? (c + 1) % studyQueue.length : 0));
      } else {
        setCursor(activeIndex);
      }
    },
    [activeIndex, resetLocalCard, studyQueue.length]
  );

  useEffect(() => {
    if (!pendingAdvance) return;
    const timer = setTimeout(() => {
      setToastMsg(null);
      setPendingAdvance(null);
      advance(pendingAdvance.incrementCursor);
    }, 650);
    return () => clearTimeout(timer);
  }, [advance, pendingAdvance]);

  const handleGrade = useCallback(
    (isRight: boolean, customMsg?: string) => {
      if (!currentItem) return;
      setPendingUndoItemId(null);
      const { unitGraduated } = recordRep(currentItem, isRight);
      // In the default stream, a Right answer schedules the card into the future so it leaves
      // studyQueue immediately; keep cursor steady so we don't skip the next card.
      const itemStaysInQueue = !isRight || Boolean(focusUnitId);

      const msg =
        customMsg ??
        (unitGraduated
          ? `${unitGraduated} graduated to Maintenance and bloomed a specimen.`
          : null);

      if (!msg) {
        advance(itemStaysInQueue);
        return;
      }

      setToastMsg(msg);
      setPendingAdvance({ incrementCursor: itemStaysInQueue });
    },
    [advance, currentItem, focusUnitId, recordRep]
  );

  const handleContinueAutoGraded = useCallback(() => {
    if (!currentItem) return;
    if (currentItem.exerciseType === "nuance") {
      const p = currentItem.payload as NuancePayload;
      const isRight =
        selectedNuance !== null && Boolean(p.options[selectedNuance]?.correct);
      handleGrade(isRight);
      return;
    }
    handleGrade(Boolean(evalResult?.passed));
  }, [currentItem, evalResult?.passed, handleGrade, selectedNuance]);

  const handleUndo = useCallback(() => {
    setPendingAdvance(null);
    setToastMsg(null);
    const undoneId = undoLastRep();
    if (!undoneId) return;
    resetLocalCard();
    setPendingUndoItemId(undoneId);
  }, [resetLocalCard, undoLastRep]);

  // Subtle desktop keyboard shortcuts: Space to reveal, 1/2 for Wrong/Right, Enter to continue, Z to undo
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.isComposing) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "z" && !e.shiftKey) {
        if (lastRepUndo) {
          e.preventDefault();
          handleUndo();
        }
        return;
      }

      if (e.metaKey || e.ctrlKey || e.altKey) return;

      if (e.key.toLowerCase() === "z" && lastRepUndo && !dayJustCompleted) {
        e.preventDefault();
        handleUndo();
        return;
      }

      if (dayJustCompleted || !currentItem || askOpen) return;

      const isTapReveal =
        currentItem.exerciseType === "vocab" || currentItem.exerciseType === "reading";
      const isAutoGraded =
        currentItem.exerciseType === "nuance" ||
        currentItem.exerciseType === "listen" ||
        currentItem.exerciseType === "cloze" ||
        currentItem.exerciseType === "transform" ||
        currentItem.exerciseType === "produce";

      if (e.code === "Space" && isTapReveal && !revealed) {
        e.preventDefault();
        setRevealed(true);
        return;
      }

      if (isTapReveal && revealed) {
        if (e.key === "1") {
          e.preventDefault();
          handleGrade(false);
          return;
        }
        if (e.key === "2") {
          e.preventDefault();
          handleGrade(true);
          return;
        }
      }

      if (e.key === "Enter" && isAutoGraded && revealed) {
        e.preventDefault();
        handleContinueAutoGraded();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    askOpen,
    currentItem,
    dayJustCompleted,
    handleContinueAutoGraded,
    handleGrade,
    handleUndo,
    lastRepUndo,
    revealed,
  ]);

  const checkClozeOrProduction = async () => {
    if (!currentItem) return;
    if (currentItem.exerciseType === "cloze") {
      const p = currentItem.payload as ClozePayload;
      const match = checkClozeAnswer({
        userInput: textInput,
        acceptedAnswers: p.acceptedAnswers,
        language: currentItem.language,
        answerDisplay: p.answerDisplay,
        before: p.before,
        after: p.after,
      });
      setEvalError(null);
      setEvalResult({
        passed: match.passed,
        feedback: p.explanation,
        accentHint: match.accentHint,
      });
      setRevealed(true);
      return;
    }

    if (currentItem.exerciseType === "transform" || currentItem.exerciseType === "produce") {
      const p = currentItem.payload as TransformPayload | ProducePayload;
      setEvaluating(true);
      setEvalError(null);
      try {
        const res = await fetch("/api/ai/evaluate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            language: currentItem.language,
            cue: p.cue,
            userAnswer: textInput,
            sampleAnswer: p.sampleAnswer,
            requiredKeywords: p.requiredKeywords,
            explanation: p.explanation,
          }),
        });
        const data = (await res.json().catch(() => ({}))) as {
          passed?: boolean;
          feedback?: string;
          modelAnswer?: string;
          error?: string;
        };
        if (!res.ok) {
          setEvalError(
            data.error ??
              "AI check couldn’t reach the server right now — tap Retry."
          );
          return;
        }
        setEvalResult({
          passed: Boolean(data.passed),
          feedback: data.feedback ?? p.explanation,
          modelAnswer: data.modelAnswer ?? p.sampleAnswer,
        });
        setRevealed(true);
      } catch {
        setEvalError("Network error while checking your answer — tap Retry.");
      } finally {
        setEvaluating(false);
      }
    }
  };

  const openAskTutor = async (customQuestion?: string) => {
    if (!currentItem) return;
    setAskOpen(true);
    const trimmed = (customQuestion ?? "").trim();
    if (!trimmed) return;

    setAskLoading(true);
    const p = currentItem.payload;
    const defaultHint = "askHint" in p ? p.askHint : undefined;
    const weakLabels = weakSpots
      .filter((w) => w.item.language === currentItem.language)
      .slice(0, 3)
      .map((w) => ("word" in w.item.payload ? w.item.payload.word : w.item.id));
    const unlockedBoundary = summarizeUnlockedCurriculum(
      units,
      state.unitStates,
      currentItem.language
    );

    try {
      const res = await fetch("/api/ai/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          language: currentItem.language,
          cardContext: JSON.stringify(p),
          question: trimmed,
          weakSpots: weakLabels,
          defaultHint,
          unlockedBoundary,
        }),
      });
      const data = (await res.json()) as { answer?: string; error?: string };
      if (!res.ok) {
        setAskAnswer(data.error ?? defaultHint ?? "Sign in with an approved account to use AI tutor.");
      } else {
        setAskAnswer(data.answer ?? defaultHint ?? "Focus on the target structure shown on this card.");
      }
    } catch {
      setAskAnswer(defaultHint ?? "Focus on the target structure shown on this card.");
    } finally {
      setAskLoading(false);
    }
  };

  if (dayJustCompleted) {
    return (
      <DayCompleteCard
        gardenActive={state.gardenActive}
        studiedLanguages={studiedLanguages}
        bloomedSpecies={activeBloomedSpecies}
        onSelectNextSeed={dismissDayCompleteAndPlant}
      />
    );
  }

  const unit = currentItem ? unitMap.get(currentItem.unitId) : null;
  const unitStatus = currentItem ? (state.unitStates[currentItem.unitId] ?? "sprint") : "sprint";
  const overrides = currentItem ? state.reviewStates[currentItem.id]?.customOverrides : undefined;
  const hasUnlockedUnits = units.some((u) => {
    if (langFilter !== "ALL" && u.language !== langFilter) return false;
    const st = state.unitStates[u.id] ?? "locked";
    return st !== "locked";
  });

  const todayKey = todayIsoDate(new Date(nowMs));
  const todayEffort =
    state.dailyEffort.studyDate === todayKey ? state.dailyEffort.effortPoints : 0;
  const dailyRatio = Math.min(1, Math.max(0, todayEffort / DAILY_EFFORT_TARGET));
  const solidPips = Math.floor(dailyRatio * 5);
  const hasGrowingPip = todayEffort > 0 && solidPips < 5;
  const dailyDone = dailyRatio >= 1;
  const dailyPhrase = dailyDone ? "Done for today ✓" : getGentleDailyPhrase(todayEffort);

  return (
    <section className="space-y-5">
      {/* Minimalist utility row: Quick only, Can speak, Can listen + Five pips daily goal */}
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2.5 text-xs">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 sm:gap-x-5">
          <label className="inline-flex cursor-pointer select-none items-center gap-2 text-[var(--nook-ink-muted)] hover:text-[var(--nook-ink)]">
            <input
              type="checkbox"
              className="nook-check"
              checked={quickOnly}
              onChange={(e) => {
                setQuickOnly(e.target.checked);
                setCursor(0);
                resetLocalCard();
              }}
            />
            <span>Quick only</span>
          </label>

          <label className="inline-flex cursor-pointer select-none items-center gap-2 text-[var(--nook-ink-muted)] hover:text-[var(--nook-ink)]">
            <input
              type="checkbox"
              className="nook-check"
              checked={canSpeak}
              onChange={(e) => {
                setCanSpeak(e.target.checked);
                setCursor(0);
                resetLocalCard();
              }}
            />
            <span>{canSpeak ? "Can speak" : "Can’t speak"}</span>
          </label>

          <label className="inline-flex cursor-pointer select-none items-center gap-2 text-[var(--nook-ink-muted)] hover:text-[var(--nook-ink)]">
            <input
              type="checkbox"
              className="nook-check"
              checked={canListen}
              onChange={(e) => {
                setCanListen(e.target.checked);
                setCursor(0);
                resetLocalCard();
              }}
            />
            <span>{canListen ? "Can listen" : "Can’t listen"}</span>
          </label>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {focusUnit && (
            <div className="inline-flex items-center gap-2 rounded-full border border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)] px-2.5 py-1 text-xs text-[var(--nook-accent)]">
              <span>{focusUnit.code}</span>
              <button
                type="button"
                onClick={() => {
                  setFocusUnitId(null);
                  setCursor(0);
                  resetLocalCard();
                }}
                aria-label="Clear focused lesson"
                className="font-semibold hover:opacity-75"
              >
                ×
              </button>
            </div>
          )}

          <Link
            href="/garden"
            aria-label={`Daily study goal: ${dailyPhrase}`}
            className="inline-flex items-center gap-2 text-xs transition-opacity hover:opacity-85"
          >
            <span className="inline-flex items-center gap-1.5" aria-hidden="true">
              {Array.from({ length: 5 }, (_, idx) => {
                if (idx < solidPips) {
                  return (
                    <span
                      key={idx}
                      className="inline-block h-2 w-2 rounded-full bg-[var(--nook-accent)] transition-all"
                    />
                  );
                }
                if (idx === solidPips && hasGrowingPip) {
                  return (
                    <span
                      key={idx}
                      className="nook-pip-growing inline-block h-2 w-2 rounded-full bg-[var(--nook-accent)] ring-2 ring-[var(--nook-accent-border)]"
                    />
                  );
                }
                return (
                  <span
                    key={idx}
                    className="inline-block h-2 w-2 rounded-full border border-[var(--nook-border-strong)] bg-transparent transition-all"
                  />
                );
              })}
            </span>
            <span
              className={
                dailyDone
                  ? "font-medium text-[var(--nook-accent)]"
                  : "text-[var(--nook-ink-muted)]"
              }
            >
              {dailyPhrase}
            </span>
          </Link>
        </div>
      </div>

      {/* Optional Lesson Kaiwa Audio Player (from private Supabase Storage mnn-audio bucket) */}
      {focusUnit && kaiwaAudio && kaiwaAudio.unitId === focusUnit.id && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--nook-border)] bg-[var(--nook-surface)] px-4 py-2.5">
          <span className="text-xs font-medium text-[var(--nook-ink-muted)]">
            {focusUnit.code} · Kaiwa audio
          </span>
          <audio controls preload="none" src={kaiwaAudio.url} className="h-8 max-w-full" />
        </div>
      )}

      {/* Bar-free Primary Study Card */}
      {!currentItem ? (
        <div className="space-y-4 rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)] p-8 text-center sm:p-10">
          {focusUnit ? (
            <>
              <div className="text-sm font-medium text-[var(--nook-ink)]">
                No active cards in {focusUnit.code} with this filter.
              </div>
              <button
                type="button"
                onClick={() => setFocusUnitId(null)}
                className="rounded-xl border border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)] px-4 py-2 text-xs font-medium text-[var(--nook-accent)] hover:opacity-90"
              >
                Return to full stream
              </button>
            </>
          ) : !hasUnlockedUnits ? (
            <>
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-bg)]">
                <StageBotanicalSvg stage={1} className="h-11 w-11" />
              </div>
              <div className="space-y-1.5">
                <div className="text-base font-semibold text-[var(--nook-ink)]">
                  Welcome to nook
                </div>
                <p className="mx-auto max-w-sm text-xs leading-relaxed text-[var(--nook-ink-muted)]">
                  {cloudUser
                    ? "Check off the lessons you’ve already studied in Lessons to start your calm Japanese & French study stream."
                    : "Check off the lessons you’ve already studied in Lessons to begin — or sign in to sync your existing progress."}
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
                <Link
                  href="/lessons"
                  className="inline-flex items-center rounded-xl bg-[var(--nook-accent)] px-4 py-2 text-xs font-semibold text-[var(--nook-accent-ink)] transition-opacity hover:opacity-90"
                >
                  Choose your lessons
                </Link>
                {!cloudUser && (
                  <Link
                    href="/settings"
                    className="inline-flex items-center rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] px-4 py-2 text-xs font-medium text-[var(--nook-ink)] transition-colors hover:border-[var(--nook-border-strong)] hover:bg-[var(--nook-surface-2)]"
                  >
                    Sign in to sync
                  </Link>
                )}
              </div>
            </>
          ) : (
            <>
              <div className="text-base font-semibold text-[var(--nook-ink)]">
                All caught up for now
              </div>
              <p className="mx-auto max-w-sm text-xs leading-relaxed text-[var(--nook-ink-muted)]">
                {nextDueDate
                  ? `Every active Sprint and due Maintenance card is done. Your next review is due ${formatNextDue(nextDueDate, nowMs)}.`
                  : "Every active card in this filter is mastered or scheduled ahead."}
              </p>
              <div className="pt-1">
                <Link
                  href="/lessons"
                  className="inline-flex items-center rounded-xl border border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)] px-4 py-2 text-xs font-medium text-[var(--nook-accent)] transition-colors hover:bg-[var(--nook-accent-row)]"
                >
                  Open Lessons to unlock or review early
                </Link>
              </div>
            </>
          )}
        </div>
      ) : (
        <div className="relative space-y-6 rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)] p-5 sm:p-7">
          {/* Card Metadata Line */}
          <div className="flex items-center justify-between gap-2">
            <div className="flex min-w-0 flex-wrap items-center gap-2">
              <span className="rounded-md border border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)] px-2 py-0.5 text-xs font-medium text-[var(--nook-accent)]">
                {TYPE_LABELS[currentItem.exerciseType]}
              </span>
              <Link
                href={`/lessons/${currentItem.unitId}`}
                title={`Open ${unit ? `${unit.code} ${unit.title}` : currentItem.unitId} lesson recap`}
                className="truncate rounded-md border border-transparent px-1.5 py-0.5 text-xs text-[var(--nook-ink-muted)] transition-colors hover:border-[var(--nook-border)] hover:bg-[var(--nook-surface-2)] hover:text-[var(--nook-ink)]"
              >
                {currentItem.language} · {unit ? unit.code : currentItem.unitId} ·{" "}
                {unitStatus === "sprint" ? "Sprint" : "Maint"}
              </Link>
            </div>
          </div>

          {/* Modality Body */}
          {currentItem.exerciseType === "kanji" ? (
            <KanjiCanvas
              key={currentItem.id}
              payload={currentItem.payload as KanjiPayload}
              autoGuided={state.settings.autoGuidedKanji}
              onGrade={handleGrade}
              askOpen={askOpen}
              onOpenAsk={aiAllowed ? () => setAskOpen((o) => !o) : undefined}
            />
          ) : currentItem.exerciseType === "speak" ? (
            <SpeakCard
              key={currentItem.id}
              language={currentItem.language}
              payload={currentItem.payload as SpeakPayload}
              studiedKanji={studiedBkbKanji}
              aiAllowed={aiAllowed}
              onGrade={handleGrade}
              askOpen={askOpen}
              onOpenAsk={aiAllowed ? () => setAskOpen((o) => !o) : undefined}
            />
          ) : (
            <>
              {currentItem.exerciseType === "listen" && (
                <ListenCard
                  key={`${currentItem.id}-${state.reviewStates[currentItem.id]?.fsrsCard.reps ?? 0}`}
                  payload={currentItem.payload as ListenPayload}
                  language={currentItem.language}
                  studiedKanji={studiedBkbKanji}
                  repIndex={state.reviewStates[currentItem.id]?.fsrsCard.reps ?? 0}
                  onAnswered={(isRight) => {
                    setEvalResult({ passed: isRight, feedback: "" });
                    setRevealed(true);
                  }}
                />
              )}

              {currentItem.exerciseType === "vocab" && (() => {
                const p = currentItem.payload as VocabPayload;
                const displayWord = overrides?.front || p.word;
                return (
                  <div className="space-y-3 py-6 text-center">
                    <div className="text-4xl font-semibold leading-snug tracking-tight text-[var(--nook-ink)] sm:text-5xl">
                      {currentItem.language === "JP" ? (
                        <RubyText
                          text={displayWord}
                          reading={overrides?.front ? undefined : p.reading}
                          studiedKanji={studiedBkbKanji}
                          scale="display"
                        />
                      ) : (
                        displayWord
                      )}
                    </div>
                    <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                      <ListenButton
                        text={displayWord}
                        language={currentItem.language}
                        label="Listen"
                      />
                      {!revealed && (
                        <button
                          type="button"
                          onClick={() => setContextPeeked((v) => !v)}
                          aria-expanded={contextPeeked}
                          className={`rounded-full border px-2.5 py-1 text-xs transition-colors ${
                            contextPeeked
                              ? "border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)] text-[var(--nook-accent)]"
                              : "border-[var(--nook-border)] bg-[var(--nook-bg)] text-[var(--nook-ink-muted)] hover:border-[var(--nook-accent-border)] hover:text-[var(--nook-accent)]"
                          }`}
                        >
                          {contextPeeked ? "Hide" : "Context"}
                        </button>
                      )}
                    </div>
                    {!revealed ? (
                      contextPeeked && (
                        <p className="mx-auto max-w-md pt-1 text-sm leading-loose text-[var(--nook-ink-muted)]">
                          {currentItem.language === "JP" ? (
                            <RubyText text={p.contextSentence} studiedKanji={studiedBkbKanji} />
                          ) : (
                            p.contextSentence
                          )}
                        </p>
                      )
                    ) : (
                      <div className="mx-auto max-w-md space-y-2 border-t border-[var(--nook-border)] pt-3">
                        {p.reading && p.reading.trim() !== displayWord.trim() && (
                          <div className="text-base font-medium text-[var(--nook-accent)]">
                            {p.reading}
                          </div>
                        )}
                        <div className="text-base font-medium text-[var(--nook-ink)]">
                          {overrides?.meaning || p.meaning}
                        </div>
                        <div className="space-y-1 pt-2 text-xs leading-relaxed text-[var(--nook-ink-muted)]">
                          <div className="flex items-center justify-center gap-1.5 leading-loose text-[var(--nook-ink)]">
                            <span>
                              {currentItem.language === "JP" ? (
                                <RubyText text={p.exampleSentence} studiedKanji={studiedBkbKanji} />
                              ) : (
                                p.exampleSentence
                              )}
                            </span>
                            <button
                              type="button"
                              onClick={() => speakText(p.exampleSentence, currentItem.language)}
                              title="Listen to example sentence"
                              aria-label="Listen to example sentence"
                              className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[var(--nook-ink-subtle)] transition-colors hover:bg-[var(--nook-surface-2)] hover:text-[var(--nook-accent)]"
                            >
                              <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                                <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                                <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                              </svg>
                            </button>
                          </div>
                          <div className="text-[var(--nook-ink-subtle)]">{p.exampleEnglish}</div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })()}

              {currentItem.exerciseType === "nuance" && (() => {
                const p = currentItem.payload as NuancePayload;
                const pickedOpt = selectedNuance !== null ? p.options[selectedNuance] : null;
                const correctOpt = p.options.find((o) => o.correct) ?? null;
                return (
                  <div className="space-y-4">
                    <p className="text-sm leading-loose text-[var(--nook-ink)] sm:text-base">
                      {currentItem.language === "JP" ? (
                        <RubyText text={p.prompt} studiedKanji={studiedBkbKanji} />
                      ) : (
                        p.prompt
                      )}
                    </p>
                    <div className="space-y-2.5">
                      {p.options.map((opt, idx) => {
                        let cls =
                          "border-[var(--nook-border)] bg-[var(--nook-bg)] text-[var(--nook-ink)] hover:border-[var(--nook-border-strong)]";
                        if (selectedNuance !== null) {
                          if (opt.correct) {
                            cls =
                              "border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)] text-[var(--nook-ink)]";
                          } else if (idx === selectedNuance) {
                            cls =
                              "border-[var(--nook-danger)] bg-[var(--nook-danger-soft)] text-[var(--nook-ink)]";
                          } else {
                            cls =
                              "border-[var(--nook-border)] bg-[var(--nook-bg)] text-[var(--nook-ink-muted)] opacity-55";
                          }
                        }
                        return (
                          <button
                            key={idx}
                            type="button"
                            disabled={selectedNuance !== null}
                            onClick={() => {
                              setSelectedNuance(idx);
                              setRevealed(true);
                            }}
                            className={`w-full rounded-xl border p-3.5 text-left transition-colors ${cls}`}
                          >
                            <div className="text-sm font-medium leading-loose">
                              {currentItem.language === "JP" ? (
                                <RubyText text={opt.text} studiedKanji={studiedBkbKanji} />
                              ) : (
                                opt.text
                              )}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                    {pickedOpt && (
                      <div className="space-y-1.5 rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] p-3.5 text-xs leading-relaxed text-[var(--nook-ink-muted)]">
                        {pickedOpt.correct ? (
                          <p className="text-[var(--nook-ink)]">{pickedOpt.explanation}</p>
                        ) : (
                          <>
                            <p>{pickedOpt.explanation}</p>
                            {correctOpt && (
                              <p className="text-[var(--nook-ink)]">
                                <span className="font-medium text-[var(--nook-accent)]">Why:</span>{" "}
                                {correctOpt.explanation}
                              </p>
                            )}
                          </>
                        )}
                      </div>
                    )}
                  </div>
                );
              })()}

              {currentItem.exerciseType === "reading" && (() => {
                const p = currentItem.payload as ReadingPayload;
                const fullPassage = p.segments.map((s) => s.kanji ?? s.text ?? "").join("");
                return (
                  <div className="space-y-4">
                    <div className="flex justify-end">
                      <ListenButton
                        text={fullPassage}
                        language={currentItem.language}
                        label="Listen"
                      />
                    </div>
                    <p className="text-lg leading-loose text-[var(--nook-ink)] sm:text-xl">
                      {p.segments.map((seg, i) => {
                        if (!seg.kanji) return <span key={i}>{seg.text}</span>;
                        const autoShow = hasUnstudiedKanji(seg.kanji, studiedBkbKanji);
                        return (
                          <ruby
                            key={i}
                            onClick={() =>
                              setShownFurigana((prev) => ({ ...prev, [i]: !prev[i] }))
                            }
                            className={`furi-word ${autoShow || shownFurigana[i] ? "shown" : ""}`}
                          >
                            {seg.kanji}
                            <rt>{seg.furigana}</rt>
                          </ruby>
                        );
                      })}
                    </p>
                    {revealed && (
                      <div className="border-t border-[var(--nook-border)] pt-3 text-xs leading-relaxed text-[var(--nook-ink-muted)]">
                        {p.translation}
                      </div>
                    )}
                  </div>
                );
              })()}

              {currentItem.exerciseType === "cloze" && (() => {
                const p = currentItem.payload as ClozePayload;
                return (
                  <div className="space-y-4">
                    <div className="text-xs text-[var(--nook-ink-muted)]">{p.cue}</div>
                    <div className="flex flex-wrap items-center gap-2 text-lg leading-loose text-[var(--nook-ink)] sm:text-xl">
                      <span>
                        {currentItem.language === "JP" ? (
                          <RubyText text={p.before} studiedKanji={studiedBkbKanji} />
                        ) : (
                          p.before
                        )}
                      </span>
                      <span className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--nook-border)] bg-[var(--nook-surface-2)] px-3 py-1.5 text-sm">
                        <span className="text-xs text-[var(--nook-ink-muted)]">
                          {currentItem.language === "JP" ? (
                            <RubyText text={p.baseVerb} studiedKanji={studiedBkbKanji} />
                          ) : (
                            p.baseVerb
                          )}{" "}
                          →
                        </span>
                        <input
                          type="text"
                          value={textInput}
                          onChange={(e) => setTextInput(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.nativeEvent.isComposing || e.key !== "Enter") return;
                            e.preventDefault();
                            if (!revealed) {
                              void checkClozeOrProduction();
                            } else {
                              handleContinueAutoGraded();
                            }
                          }}
                          placeholder="type..."
                          className="w-36 bg-transparent text-base font-medium text-[var(--nook-ink)] focus:outline-none sm:w-44"
                        />
                      </span>
                      <span>
                        {currentItem.language === "JP" ? (
                          <RubyText text={p.after} studiedKanji={studiedBkbKanji} />
                        ) : (
                          p.after
                        )}
                      </span>
                    </div>
                    {evalResult && (
                      <div
                        className={`space-y-1 rounded-xl border p-3.5 text-xs ${
                          evalResult.passed
                            ? "border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)]"
                            : "border-[var(--nook-warn)]/40 bg-[var(--nook-warn-soft)]"
                        }`}
                      >
                        <div
                          className={`font-semibold ${
                            evalResult.passed
                              ? "text-[var(--nook-accent)]"
                              : "text-[var(--nook-warn)]"
                          }`}
                        >
                          {evalResult.passed
                            ? evalResult.accentHint
                              ? `Correct — watch the accent: ${evalResult.accentHint}`
                              : "Exact match"
                            : `Expected: ${p.answerDisplay}`}
                        </div>
                        <div className="text-[var(--nook-ink)]">{evalResult.feedback}</div>
                      </div>
                    )}
                  </div>
                );
              })()}

              {(currentItem.exerciseType === "transform" ||
                currentItem.exerciseType === "produce") && (() => {
                const p = currentItem.payload as TransformPayload | ProducePayload;
                return (
                  <div className="space-y-3.5">
                    <div className="text-sm font-medium text-[var(--nook-ink)]">{p.cue}</div>
                    {"sourceSentence" in p && (
                      <div className="rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] p-3.5 text-sm italic leading-loose text-[var(--nook-ink-muted)]">
                        “
                        {currentItem.language === "JP" ? (
                          <RubyText text={p.sourceSentence} studiedKanji={studiedBkbKanji} />
                        ) : (
                          p.sourceSentence
                        )}
                        ”
                      </div>
                    )}
                    <textarea
                      rows={4}
                      value={textInput}
                      onChange={(e) => {
                        setTextInput(e.target.value);
                        if (evalError) setEvalError(null);
                      }}
                      placeholder={p.placeholder}
                      className="min-h-[120px] w-full rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] p-4 text-base leading-relaxed text-[var(--nook-ink)] placeholder:text-[var(--nook-ink-subtle)] focus:border-[var(--nook-accent-border)] focus:outline-none"
                    />
                    {evalError && (
                      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--nook-warn)]/40 bg-[var(--nook-warn-soft)] px-3.5 py-2.5 text-xs text-[var(--nook-warn)]">
                        <span>{evalError}</span>
                        <button
                          type="button"
                          disabled={evaluating}
                          onClick={() => void checkClozeOrProduction()}
                          className="shrink-0 rounded-lg border border-[var(--nook-border)] bg-[var(--nook-surface)] px-3 py-1 font-semibold text-[var(--nook-ink)] hover:border-[var(--nook-border-strong)] disabled:opacity-50"
                        >
                          {evaluating ? "Checking..." : "Retry"}
                        </button>
                      </div>
                    )}
                    {evalResult && (
                      <div
                        className={`space-y-1.5 rounded-xl border p-3.5 text-xs ${
                          evalResult.passed
                            ? "border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)]"
                            : "border-[var(--nook-warn)]/40 bg-[var(--nook-warn-soft)]"
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span
                            className={`font-semibold ${
                              evalResult.passed
                                ? "text-[var(--nook-accent)]"
                                : "text-[var(--nook-warn)]"
                            }`}
                          >
                            {evalResult.passed ? "Natural" : "Review pattern"}
                          </span>
                          <ListenButton
                            text={evalResult.modelAnswer ?? p.sampleAnswer}
                            language={currentItem.language}
                            label="Listen"
                          />
                        </div>
                        <div className="leading-loose text-[var(--nook-ink)]">
                          {currentItem.language === "JP" ? (
                            <RubyText
                              text={evalResult.modelAnswer ?? p.sampleAnswer}
                              studiedKanji={studiedBkbKanji}
                            />
                          ) : (
                            (evalResult.modelAnswer ?? p.sampleAnswer)
                          )}
                        </div>
                        <div className="text-[var(--nook-ink-muted)]">{evalResult.feedback}</div>
                      </div>
                    )}
                  </div>
                );
              })()}

              {/* Footer Actions (non-Kanji, non-Speak) */}
              {(revealed ||
                (currentItem.exerciseType !== "nuance" &&
                  currentItem.exerciseType !== "listen")) && (
                <div className="flex items-center justify-between gap-3 border-t border-[var(--nook-border)] pt-3">
                  {!revealed ? (
                    <>
                      <span />
                      <button
                        type="button"
                        disabled={evaluating}
                        onClick={() =>
                          currentItem.exerciseType === "vocab" ||
                          currentItem.exerciseType === "reading"
                            ? setRevealed(true)
                            : checkClozeOrProduction()
                        }
                        className="inline-flex items-center gap-2 rounded-xl bg-[var(--nook-accent)] px-5 py-2 text-xs font-semibold text-[var(--nook-accent-ink)] hover:opacity-90 disabled:opacity-50"
                      >
                        <span>
                          {evaluating
                            ? "Checking..."
                            : currentItem.exerciseType === "vocab" ||
                                currentItem.exerciseType === "reading"
                              ? "Reveal"
                              : "Check"}
                        </span>
                        {!evaluating &&
                          (currentItem.exerciseType === "vocab" ||
                            currentItem.exerciseType === "reading") && (
                            <kbd className="hidden font-mono text-[10px] font-normal opacity-65 sm:inline">
                              Space
                            </kbd>
                          )}
                      </button>
                    </>
                  ) : (
                  <>
                    {aiAllowed ? (
                      <button
                        type="button"
                        onClick={() => setAskOpen((o) => !o)}
                        aria-expanded={askOpen}
                        className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                          askOpen
                            ? "border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)] text-[var(--nook-accent)]"
                            : "border-transparent text-[var(--nook-ink-muted)] hover:bg-[var(--nook-surface-2)] hover:text-[var(--nook-ink)]"
                        }`}
                      >
                        {askOpen ? "Close" : "Ask"}
                      </button>
                    ) : (
                      <span />
                    )}
                    {currentItem.exerciseType === "vocab" ||
                    currentItem.exerciseType === "reading" ? (
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleGrade(false)}
                          className="inline-flex items-center gap-2 rounded-xl bg-[var(--nook-danger-soft)] px-5 py-2 text-xs font-semibold text-[var(--nook-danger)] hover:opacity-90"
                        >
                          <span>Wrong</span>
                          <kbd className="hidden font-mono text-[10px] font-normal opacity-65 sm:inline">
                            1
                          </kbd>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleGrade(true)}
                          className="inline-flex items-center gap-2 rounded-xl bg-[var(--nook-accent)] px-5 py-2 text-xs font-semibold text-[var(--nook-accent-ink)] hover:opacity-90"
                        >
                          <span>Right</span>
                          <kbd className="hidden font-mono text-[10px] font-normal opacity-65 sm:inline">
                            2
                          </kbd>
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={handleContinueAutoGraded}
                        className="inline-flex items-center gap-2 rounded-xl bg-[var(--nook-accent)] px-5 py-2 text-xs font-semibold text-[var(--nook-accent-ink)] hover:opacity-90"
                      >
                        <span>Continue</span>
                        <kbd className="hidden font-mono text-[10px] font-normal opacity-65 sm:inline">
                          ↵
                        </kbd>
                      </button>
                    )}
                  </>
                )}
              </div>
              )}
            </>
          )}

          {/* Calm Instant Toast */}
          {toastMsg && (
            <div className="rounded-lg border border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)] px-3 py-2 text-xs text-[var(--nook-accent)]">
              {toastMsg}
            </div>
          )}

          {/* Post-Reveal Ask Tutor */}
          {aiAllowed && askOpen && (
            <div className="space-y-3 rounded-xl border border-[var(--nook-border)] bg-[var(--nook-surface-2)] p-4 text-sm">
              <div className="text-xs font-medium text-[var(--nook-accent)]">Ask nook</div>
              {(askLoading || askAnswer) && (
                <p className="whitespace-pre-wrap text-xs leading-relaxed text-[var(--nook-ink)]">
                  {askLoading ? "Thinking..." : askAnswer}
                </p>
              )}
              <div className="space-y-2">
                <textarea
                  rows={2}
                  value={askQuestion}
                  onChange={(e) => setAskQuestion(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey && askQuestion.trim()) {
                      e.preventDefault();
                      void openAskTutor(askQuestion);
                      setAskQuestion("");
                    }
                  }}
                  placeholder="Ask anything about this card (e.g. nuance, grammar, particles)..."
                  className="min-h-[68px] w-full resize-y rounded-xl border border-[var(--nook-border)] bg-[var(--nook-surface)] px-3.5 py-2.5 text-sm leading-relaxed text-[var(--nook-ink)] placeholder:text-[var(--nook-ink-subtle)] focus:border-[var(--nook-accent-border)] focus:outline-none"
                />
                <div className="flex items-center justify-end">
                  <button
                    type="button"
                    disabled={askLoading || !askQuestion.trim()}
                    onClick={() => {
                      if (!askQuestion.trim()) return;
                      void openAskTutor(askQuestion);
                      setAskQuestion("");
                    }}
                    className="rounded-lg bg-[var(--nook-accent)] px-4 py-1.5 text-xs font-semibold text-[var(--nook-accent-ink)] disabled:opacity-40"
                  >
                    {askLoading ? "Asking..." : "Send"}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Quiet 5-second Undo rescue bar for accidental Wrong/Right taps */}
      {lastRepUndo && !dayJustCompleted && (
        <div
          role="status"
          aria-live="polite"
          className="flex items-center justify-between gap-3 rounded-xl border border-[var(--nook-border)] bg-[var(--nook-surface)] px-4 py-2.5 text-xs text-[var(--nook-ink-muted)]"
        >
          <span>
            Marked{" "}
            <span
              className={
                lastRepUndo.isRight
                  ? "font-medium text-[var(--nook-accent)]"
                  : "font-medium text-[var(--nook-danger)]"
              }
            >
              {lastRepUndo.isRight ? "Right" : "Wrong"}
            </span>
          </span>
          <button
            type="button"
            onClick={handleUndo}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--nook-border)] bg-[var(--nook-bg)] px-3 py-1 font-medium text-[var(--nook-ink)] transition-colors hover:border-[var(--nook-accent-border)] hover:text-[var(--nook-accent)]"
          >
            <span>Undo</span>
            <kbd className="hidden font-mono text-[10px] font-normal text-[var(--nook-ink-subtle)] sm:inline">
              Z
            </kbd>
          </button>
        </div>
      )}
    </section>
  );
}
