"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { toHiragana } from "wanakana";
import { useNook } from "@/context/NookProvider";
import { speakText } from "@/lib/audio/tts";
import { getStudiedBkbKanjiSet, hasUnstudiedKanji } from "@/lib/furigana";
import { StageBotanicalSvg } from "@/components/garden/BotanicalSvg";
import { KanjiCanvas } from "./KanjiCanvas";
import { DayCompleteCard } from "./DayCompleteCard";
import { RubyText } from "./RubyText";
import { SpeakCard } from "./SpeakCard";
import type {
  ClozePayload,
  KanjiPayload,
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
    langFilter,
    studyQueue,
    nextDueDate,
    weakSpots,
    quickOnly,
    setQuickOnly,
    canSpeak,
    setCanSpeak,
    focusUnitId,
    setFocusUnitId,
    dayJustCompleted,
    activeBloomedSpecies,
    dismissDayCompleteAndPlant,
    recordRep,
    deferItem,
    editItem,
    getLessonKaiwaAudioUrl,
    cloudUser,
  } = useNook();

  const [cursor, setCursor] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [contextPeeked, setContextPeeked] = useState(false);
  const [selectedNuance, setSelectedNuance] = useState<number | null>(null);
  const [textInput, setTextInput] = useState("");
  const [evalResult, setEvalResult] = useState<{
    passed: boolean;
    feedback: string;
    modelAnswer?: string;
  } | null>(null);
  const [evaluating, setEvaluating] = useState(false);
  const [shownFurigana, setShownFurigana] = useState<Record<number, boolean>>({});
  const [overflowOpen, setOverflowOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [editFrontVal, setEditFrontVal] = useState("");
  const [editMeaningVal, setEditMeaningVal] = useState("");
  const [askOpen, setAskOpen] = useState(false);
  const [askAnswer, setAskAnswer] = useState("");
  const [askQuestion, setAskQuestion] = useState("");
  const [askLoading, setAskLoading] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [kaiwaAudio, setKaiwaAudio] = useState<{ unitId: string; url: string } | null>(null);

  const unitMap = useMemo(() => new Map(units.map((u) => [u.id, u])), [units]);
  const studiedBkbKanji = useMemo(
    () => getStudiedBkbKanjiSet(state.unitStates),
    [state.unitStates]
  );
  const currentItem = studyQueue.length > 0 ? studyQueue[cursor % studyQueue.length] : null;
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

  const resetLocalCard = () => {
    setRevealed(false);
    setContextPeeked(false);
    setSelectedNuance(null);
    setTextInput("");
    setEvalResult(null);
    setShownFurigana({});
    setOverflowOpen(false);
    setAskOpen(false);
    setAskAnswer("");
    setAskQuestion("");
  };

  const advance = (incrementCursor: boolean) => {
    resetLocalCard();
    if (incrementCursor) {
      setCursor((c) => (studyQueue.length > 0 ? (c + 1) % studyQueue.length : 0));
    }
  };

  const handleGrade = (isRight: boolean, customMsg?: string) => {
    if (!currentItem) return;
    const { unitGraduated } = recordRep(currentItem, isRight);
    // In the default stream, a Right answer schedules the card into the future so it leaves
    // studyQueue immediately; keep cursor steady so we don't skip the next card.
    const itemStaysInQueue = !isRight || Boolean(focusUnitId);

    const msg =
      customMsg ??
      (unitGraduated
        ? `Right · ${unitGraduated} graduated to Maintenance and bloomed a specimen.`
        : isRight
          ? "Right · Saved."
          : null);

    if (!msg) {
      advance(itemStaysInQueue);
      return;
    }

    setToastMsg(msg);
    setTimeout(() => {
      setToastMsg(null);
      advance(itemStaysInQueue);
    }, 650);
  };

  const handleDefer = () => {
    if (!currentItem) return;
    setOverflowOpen(false);
    deferItem(currentItem.id);
    setToastMsg("Deferred to tomorrow.");
    setTimeout(() => {
      setToastMsg(null);
      advance(false);
    }, 550);
  };

  const openEdit = () => {
    if (!currentItem) return;
    setOverflowOpen(false);
    const rev = state.reviewStates[currentItem.id];
    const p = currentItem.payload;
    const defaultFront =
      rev?.customOverrides?.front ??
      ("word" in p
        ? p.word
        : "promptKana" in p
          ? p.promptKana
          : "targetText" in p
            ? p.targetText
            : "prompt" in p
              ? p.prompt
              : "cue" in p
                ? p.cue
                : "");
    const defaultMeaning =
      rev?.customOverrides?.meaning ??
      ("meaning" in p
        ? p.meaning
        : "promptMeaning" in p
          ? p.promptMeaning
          : "englishGloss" in p
            ? p.englishGloss
            : "sampleAnswer" in p
              ? p.sampleAnswer
              : "answerDisplay" in p
                ? p.answerDisplay
                : "");
    setEditFrontVal(defaultFront);
    setEditMeaningVal(defaultMeaning);
    setEditOpen(true);
  };

  const saveEdit = () => {
    if (!currentItem) return;
    editItem(currentItem.id, editFrontVal, editMeaningVal);
    setEditOpen(false);
  };

  const checkClozeOrProduction = async () => {
    if (!currentItem) return;
    if (currentItem.exerciseType === "cloze") {
      const p = currentItem.payload as ClozePayload;
      const cleaned = textInput.trim();
      const kanaNormalized = currentItem.language === "JP" ? toHiragana(cleaned) : cleaned.toLowerCase();
      const pass = p.acceptedAnswers.some(
        (ans) =>
          ans.toLowerCase() === cleaned.toLowerCase() ||
          ans.toLowerCase() === kanaNormalized.toLowerCase()
      );
      setEvalResult({
        passed: pass,
        feedback: pass ? p.explanation : `Expected: ${p.answerDisplay}. ${p.explanation}`,
      });
      setRevealed(true);
      return;
    }

    if (currentItem.exerciseType === "transform" || currentItem.exerciseType === "produce") {
      const p = currentItem.payload as TransformPayload | ProducePayload;
      setEvaluating(true);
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
        const data = (await res.json()) as {
          passed?: boolean;
          feedback?: string;
          modelAnswer?: string;
          error?: string;
        };
        if (!res.ok) {
          setEvalResult({
            passed: false,
            feedback: data.error ? `${data.error} ${p.explanation}` : p.explanation,
            modelAnswer: p.sampleAnswer,
          });
        } else {
          setEvalResult({
            passed: Boolean(data.passed),
            feedback: data.feedback ?? p.explanation,
            modelAnswer: data.modelAnswer ?? p.sampleAnswer,
          });
        }
        setRevealed(true);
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
      .slice(0, 3)
      .map((w) => ("word" in w.item.payload ? w.item.payload.word : w.item.id));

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
        langFilter={langFilter}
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

  return (
    <section className="space-y-5">
      {/* Minimalist 2-toggle utility row: ONLY Quick only & Can speak */}
      <div className="flex flex-wrap items-center justify-between gap-4 text-xs">
        <div className="flex items-center gap-5">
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
              onChange={(e) => setCanSpeak(e.target.checked)}
            />
            <span>{canSpeak ? "Can speak" : "Can’t speak"}</span>
          </label>
        </div>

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

            <div className="relative">
              <button
                type="button"
                onClick={() => setOverflowOpen((o) => !o)}
                aria-label="Card options"
                className="flex h-8 w-8 items-center justify-center rounded-lg text-[var(--nook-ink-muted)] hover:bg-[var(--nook-surface-2)] hover:text-[var(--nook-ink)]"
              >
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
                  <circle cx="5" cy="12" r="1.8" />
                  <circle cx="12" cy="12" r="1.8" />
                  <circle cx="19" cy="12" r="1.8" />
                </svg>
              </button>
              {overflowOpen && (
                <div className="absolute right-0 z-20 mt-1 w-44 rounded-xl border border-[var(--nook-border-strong)] bg-[var(--nook-surface-2)] py-1 text-xs shadow-xl">
                  <button
                    type="button"
                    onClick={handleDefer}
                    className="w-full px-3 py-2 text-left text-[var(--nook-ink)] hover:bg-[var(--nook-surface)]"
                  >
                    Defer to tomorrow
                  </button>
                  <button
                    type="button"
                    onClick={openEdit}
                    className="w-full px-3 py-2 text-left text-[var(--nook-ink)] hover:bg-[var(--nook-surface)]"
                  >
                    Edit card
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Modality Body */}
          {currentItem.exerciseType === "kanji" ? (
            <KanjiCanvas
              key={currentItem.id}
              payload={currentItem.payload as KanjiPayload}
              autoGuided={state.settings.autoGuidedKanji}
              onGrade={handleGrade}
              onOpenAsk={() => openAskTutor()}
            />
          ) : currentItem.exerciseType === "speak" ? (
            <SpeakCard
              key={currentItem.id}
              language={currentItem.language}
              payload={currentItem.payload as SpeakPayload}
              studiedKanji={studiedBkbKanji}
              onGrade={handleGrade}
              onOpenAsk={() => openAskTutor()}
            />
          ) : (
            <>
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
                      {!revealed && !contextPeeked && (
                        <button
                          type="button"
                          onClick={() => setContextPeeked(true)}
                          className="rounded-full border border-[var(--nook-border)] px-2.5 py-1 text-xs text-[var(--nook-ink-muted)] transition-colors hover:border-[var(--nook-accent-border)] hover:text-[var(--nook-accent)]"
                        >
                          Context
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
                        <div className="text-base font-medium text-[var(--nook-accent)]">{p.reading}</div>
                        <div className="text-base font-medium text-[var(--nook-ink)]">
                          {overrides?.meaning || p.meaning}
                        </div>
                        <div className="space-y-1.5 pt-2 text-xs leading-relaxed text-[var(--nook-ink-muted)]">
                          <div className="leading-loose text-[var(--nook-ink)]">
                            {currentItem.language === "JP" ? (
                              <RubyText text={p.exampleSentence} studiedKanji={studiedBkbKanji} />
                            ) : (
                              p.exampleSentence
                            )}
                          </div>
                          <div className="text-[var(--nook-ink-subtle)]">{p.exampleEnglish}</div>
                          <div className="pt-1">
                            <ListenButton
                              text={p.exampleSentence}
                              language={currentItem.language}
                              label="Listen sentence"
                            />
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })()}

              {currentItem.exerciseType === "nuance" && (() => {
                const p = currentItem.payload as NuancePayload;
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
                              "border-[var(--nook-border)] bg-[var(--nook-bg)] text-[var(--nook-ink-muted)] opacity-60";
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
                            className={`w-full space-y-1 rounded-xl border p-3.5 text-left transition-colors ${cls}`}
                          >
                            <div className="text-sm font-medium leading-loose">
                              {currentItem.language === "JP" ? (
                                <RubyText text={opt.text} studiedKanji={studiedBkbKanji} />
                              ) : (
                                opt.text
                              )}
                            </div>
                            {selectedNuance !== null && (
                              <div className="text-xs text-[var(--nook-ink-muted)]">
                                {opt.explanation}
                              </div>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })()}

              {currentItem.exerciseType === "reading" && (() => {
                const p = currentItem.payload as ReadingPayload;
                const fullPassage = p.segments.map((s) => s.kanji ?? s.text ?? "").join("");
                return (
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="text-xs text-[var(--nook-ink-muted)]">{p.instruction}</div>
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
                        <span className="font-medium text-[var(--nook-accent)]">Meaning:</span>{" "}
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
                            if (e.key === "Enter" && !revealed) checkClozeOrProduction();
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
                          {evalResult.passed ? "Exact match" : `Expected: ${p.answerDisplay}`}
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
                    {"patternHint" in p && (
                      <div className="text-xs text-[var(--nook-ink-subtle)]">{p.patternHint}</div>
                    )}
                    <textarea
                      rows={4}
                      value={textInput}
                      onChange={(e) => setTextInput(e.target.value)}
                      placeholder={p.placeholder}
                      className="min-h-[120px] w-full rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] p-4 text-base leading-relaxed text-[var(--nook-ink)] placeholder:text-[var(--nook-ink-subtle)] focus:border-[var(--nook-accent-border)] focus:outline-none"
                    />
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
                            {evalResult.passed
                              ? "AI check: Natural & accurate"
                              : "AI check: Review pattern below"}
                          </span>
                          <ListenButton
                            text={evalResult.modelAnswer ?? p.sampleAnswer}
                            language={currentItem.language}
                            label="Listen"
                          />
                        </div>
                        <div className="leading-loose text-[var(--nook-ink)]">
                          <span className="text-[var(--nook-ink-muted)]">Model answer:</span>{" "}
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
              <div className="flex items-center justify-between gap-3 border-t border-[var(--nook-border)] pt-3">
                {!revealed ? (
                  currentItem.exerciseType === "nuance" ? (
                    <span className="text-xs text-[var(--nook-ink-subtle)]">Tap an option</span>
                  ) : (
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
                        className="rounded-xl bg-[var(--nook-accent)] px-5 py-2 text-xs font-semibold text-[var(--nook-accent-ink)] hover:opacity-90 disabled:opacity-50"
                      >
                        {evaluating
                          ? "Checking..."
                          : currentItem.exerciseType === "vocab" ||
                              currentItem.exerciseType === "reading"
                            ? "Reveal"
                            : "Check"}
                      </button>
                    </>
                  )
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => openAskTutor()}
                      className="rounded-lg border border-transparent px-3 py-1.5 text-xs font-medium text-[var(--nook-ink-muted)] transition-colors hover:border-[var(--nook-accent-border)] hover:bg-[var(--nook-accent-soft)] hover:text-[var(--nook-accent)]"
                    >
                      Ask
                    </button>
                    {currentItem.exerciseType === "vocab" ||
                    currentItem.exerciseType === "reading" ? (
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleGrade(false)}
                          className="rounded-xl bg-[var(--nook-danger-soft)] px-5 py-2 text-xs font-semibold text-[var(--nook-danger)] hover:opacity-90"
                        >
                          Wrong
                        </button>
                        <button
                          type="button"
                          onClick={() => handleGrade(true)}
                          className="rounded-xl bg-[var(--nook-accent)] px-5 py-2 text-xs font-semibold text-[var(--nook-accent-ink)] hover:opacity-90"
                        >
                          Right
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          if (currentItem.exerciseType === "nuance") {
                            const p = currentItem.payload as NuancePayload;
                            const isRight =
                              selectedNuance !== null &&
                              Boolean(p.options[selectedNuance]?.correct);
                            handleGrade(isRight);
                          } else {
                            handleGrade(Boolean(evalResult?.passed));
                          }
                        }}
                        className="rounded-xl bg-[var(--nook-accent)] px-5 py-2 text-xs font-semibold text-[var(--nook-accent-ink)] hover:opacity-90"
                      >
                        Continue
                      </button>
                    )}
                  </>
                )}
              </div>
            </>
          )}

          {/* Calm Instant Toast */}
          {toastMsg && (
            <div className="rounded-lg border border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)] px-3 py-2 text-xs text-[var(--nook-accent)]">
              {toastMsg}
            </div>
          )}

          {/* Post-Reveal Ask Tutor */}
          {askOpen && (
            <div className="space-y-3 rounded-xl border border-[var(--nook-border)] bg-[var(--nook-surface-2)] p-4 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[var(--nook-accent)]">Ask nook</span>
                <button
                  type="button"
                  onClick={() => setAskOpen(false)}
                  className="text-xs text-[var(--nook-ink-muted)] hover:text-[var(--nook-ink)]"
                >
                  Close
                </button>
              </div>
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

      {/* Edit Card Modal */}
      {editOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-md space-y-4 rounded-2xl border border-[var(--nook-border-strong)] bg-[var(--nook-surface)] p-5">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-[var(--nook-ink)]">Edit card</h3>
              <button
                type="button"
                onClick={() => setEditOpen(false)}
                className="text-xs text-[var(--nook-ink-muted)] hover:text-[var(--nook-ink)]"
              >
                Cancel
              </button>
            </div>
            <div className="space-y-3 text-xs">
              <div>
                <label className="mb-1 block text-[var(--nook-ink-muted)]">Front prompt</label>
                <input
                  type="text"
                  value={editFrontVal}
                  onChange={(e) => setEditFrontVal(e.target.value)}
                  className="w-full rounded-lg border border-[var(--nook-border)] bg-[var(--nook-bg)] px-3 py-2 text-[var(--nook-ink)]"
                />
              </div>
              <div>
                <label className="mb-1 block text-[var(--nook-ink-muted)]">Meaning / Answer</label>
                <input
                  type="text"
                  value={editMeaningVal}
                  onChange={(e) => setEditMeaningVal(e.target.value)}
                  className="w-full rounded-lg border border-[var(--nook-border)] bg-[var(--nook-bg)] px-3 py-2 text-[var(--nook-ink)]"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditOpen(false)}
                className="rounded-lg border border-[var(--nook-border)] px-3 py-1.5 text-xs text-[var(--nook-ink-muted)]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={saveEdit}
                className="rounded-lg bg-[var(--nook-accent)] px-3.5 py-1.5 text-xs font-semibold text-[var(--nook-accent-ink)]"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
