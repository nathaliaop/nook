"use client";

import React, { useMemo, useState } from "react";
import { toHiragana } from "wanakana";
import { useNook } from "@/context/NookProvider";
import { KanjiCanvas } from "./KanjiCanvas";
import { DayCompleteCard } from "./DayCompleteCard";
import type {
  ClozePayload,
  KanjiPayload,
  NuancePayload,
  ProducePayload,
  ReadingPayload,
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
};

export function StudyStream() {
  const {
    state,
    units,
    studyQueue,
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

  const unitMap = useMemo(() => new Map(units.map((u) => [u.id, u])), [units]);
  const currentItem = studyQueue.length > 0 ? studyQueue[cursor % studyQueue.length] : null;
  const focusUnit = focusUnitId ? unitMap.get(focusUnitId) : null;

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

  const advance = () => {
    resetLocalCard();
    setCursor((c) => (studyQueue.length > 0 ? (c + 1) % studyQueue.length : 0));
  };

  const handleGrade = (isRight: boolean, customMsg?: string) => {
    if (!currentItem) return;
    const { unitGraduated } = recordRep(currentItem, isRight);
    const msg =
      customMsg ??
      (unitGraduated
        ? `Right · ${unitGraduated} graduated to Maintenance and bloomed a specimen.`
        : isRight
          ? "Right · Saved."
          : "Wrong · Saved to Weak spots & requeued.");
    setToastMsg(msg);
    setTimeout(() => {
      setToastMsg(null);
      advance();
    }, 650);
  };

  const handleDefer = () => {
    if (!currentItem) return;
    setOverflowOpen(false);
    deferItem(currentItem.id);
    setToastMsg("Deferred to tomorrow.");
    setTimeout(() => {
      setToastMsg(null);
      advance();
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
          passed: boolean;
          feedback: string;
          modelAnswer: string;
        };
        setEvalResult(data);
        setRevealed(true);
      } finally {
        setEvaluating(false);
      }
    }
  };

  const openAskTutor = async (customQuestion = "") => {
    if (!currentItem) return;
    setAskOpen(true);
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
          question: customQuestion,
          weakSpots: weakLabels,
          defaultHint,
        }),
      });
      const data = (await res.json()) as { answer: string };
      setAskAnswer(data.answer);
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
        bloomedSpecies={activeBloomedSpecies}
        onSelectNextSeed={dismissDayCompleteAndPlant}
      />
    );
  }

  const unit = currentItem ? unitMap.get(currentItem.unitId) : null;
  const unitStatus = currentItem ? (state.unitStates[currentItem.unitId] ?? "sprint") : "sprint";
  const overrides = currentItem ? state.reviewStates[currentItem.id]?.customOverrides : undefined;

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

      {/* Bar-free Primary Study Card */}
      {!currentItem ? (
        <div className="rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)] p-10 text-center text-sm text-[var(--nook-ink-muted)]">
          No active cards in this filter.{" "}
          {focusUnit && (
            <button
              type="button"
              onClick={() => setFocusUnitId(null)}
              className="text-[var(--nook-accent)] underline"
            >
              Return to full stream
            </button>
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
              <span className="truncate text-xs text-[var(--nook-ink-muted)]">
                {currentItem.language} · {unit ? unit.code : currentItem.unitId} ·{" "}
                {unitStatus === "sprint" ? "Sprint" : "Maint"}
              </span>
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
          ) : (
            <>
              {currentItem.exerciseType === "vocab" && (() => {
                const p = currentItem.payload as VocabPayload;
                return (
                  <div className="space-y-3 py-6 text-center">
                    <div className="text-4xl font-semibold tracking-tight text-[var(--nook-ink)] sm:text-5xl">
                      {overrides?.front || p.word}
                    </div>
                    {!revealed ? (
                      <div>
                        {contextPeeked ? (
                          <p className="mx-auto max-w-md pt-1 text-sm text-[var(--nook-ink-muted)]">
                            {p.contextSentence}
                          </p>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setContextPeeked(true)}
                            className="rounded-full border border-[var(--nook-border)] px-2.5 py-1 text-xs text-[var(--nook-ink-muted)] transition-colors hover:border-[var(--nook-accent-border)] hover:text-[var(--nook-accent)]"
                          >
                            Context
                          </button>
                        )}
                      </div>
                    ) : (
                      <div className="mx-auto max-w-md space-y-2 border-t border-[var(--nook-border)] pt-3">
                        <div className="text-base font-medium text-[var(--nook-accent)]">{p.reading}</div>
                        <div className="text-base font-medium text-[var(--nook-ink)]">
                          {overrides?.meaning || p.meaning}
                        </div>
                        <div className="pt-2 text-xs leading-relaxed text-[var(--nook-ink-muted)]">
                          <div className="text-[var(--nook-ink)]">{p.exampleSentence}</div>
                          <div className="mt-0.5 text-[var(--nook-ink-subtle)]">{p.exampleEnglish}</div>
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
                    <p className="text-sm leading-relaxed text-[var(--nook-ink)] sm:text-base">
                      {p.prompt}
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
                            <div className="text-sm font-medium">{opt.text}</div>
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
                return (
                  <div className="space-y-4">
                    <div className="text-xs text-[var(--nook-ink-muted)]">{p.instruction}</div>
                    <p className="text-lg leading-loose text-[var(--nook-ink)] sm:text-xl">
                      {p.segments.map((seg, i) =>
                        seg.kanji ? (
                          <ruby
                            key={i}
                            onClick={() =>
                              setShownFurigana((prev) => ({ ...prev, [i]: !prev[i] }))
                            }
                            className={`furi-word ${shownFurigana[i] ? "shown" : ""}`}
                          >
                            {seg.kanji}
                            <rt>{seg.furigana}</rt>
                          </ruby>
                        ) : (
                          <span key={i}>{seg.text}</span>
                        )
                      )}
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
                    <div className="flex flex-wrap items-center gap-2 text-lg leading-relaxed text-[var(--nook-ink)] sm:text-xl">
                      <span>{p.before}</span>
                      <span className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--nook-border)] bg-[var(--nook-surface-2)] px-2.5 py-1 text-sm">
                        <span className="text-xs text-[var(--nook-ink-muted)]">
                          {p.baseVerb} →
                        </span>
                        <input
                          type="text"
                          value={textInput}
                          onChange={(e) => setTextInput(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter" && !revealed) checkClozeOrProduction();
                          }}
                          placeholder="type..."
                          className="w-28 bg-transparent text-sm font-medium text-[var(--nook-ink)] focus:outline-none"
                        />
                      </span>
                      <span>{p.after}</span>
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
                      <div className="rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] p-3 text-sm italic text-[var(--nook-ink-muted)]">
                        “{p.sourceSentence}”
                      </div>
                    )}
                    {"patternHint" in p && (
                      <div className="text-xs text-[var(--nook-ink-subtle)]">{p.patternHint}</div>
                    )}
                    <textarea
                      rows={2}
                      value={textInput}
                      onChange={(e) => setTextInput(e.target.value)}
                      placeholder={p.placeholder}
                      className="w-full rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] p-3 text-sm text-[var(--nook-ink)] placeholder:text-[var(--nook-ink-subtle)] focus:border-[var(--nook-accent-border)] focus:outline-none"
                    />
                    {evalResult && (
                      <div
                        className={`space-y-1.5 rounded-xl border p-3.5 text-xs ${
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
                            ? "AI check: Natural & accurate"
                            : "AI check: Review pattern below"}
                        </div>
                        <div className="text-[var(--nook-ink)]">
                          <span className="text-[var(--nook-ink-muted)]">Model answer:</span>{" "}
                          {evalResult.modelAnswer ?? p.sampleAnswer}
                        </div>
                        <div className="text-[var(--nook-ink-muted)]">{evalResult.feedback}</div>
                      </div>
                    )}
                  </div>
                );
              })()}

              {/* Footer Actions (non-Kanji) */}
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
              <p className="text-xs leading-relaxed text-[var(--nook-ink)]">
                {askLoading ? "Thinking..." : askAnswer}
              </p>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={askQuestion}
                  onChange={(e) => setAskQuestion(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && askQuestion.trim()) {
                      openAskTutor(askQuestion);
                      setAskQuestion("");
                    }
                  }}
                  placeholder="Ask a follow-up..."
                  className="flex-1 rounded-lg border border-[var(--nook-border)] bg-[var(--nook-surface)] px-3 py-1.5 text-xs text-[var(--nook-ink)] placeholder:text-[var(--nook-ink-subtle)] focus:border-[var(--nook-accent-border)] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!askQuestion.trim()) return;
                    openAskTutor(askQuestion);
                    setAskQuestion("");
                  }}
                  className="rounded-lg bg-[var(--nook-accent)] px-3 py-1.5 text-xs font-medium text-[var(--nook-accent-ink)]"
                >
                  Send
                </button>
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
