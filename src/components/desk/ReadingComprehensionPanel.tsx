"use client";

import { useState } from "react";
import type { ReadingComprehensionQuestion } from "@/data/graded-reading-types";
import type { UiLocale } from "@/types/nook";

interface ReadingComprehensionPanelProps {
  questions: ReadingComprehensionQuestion[];
  locale: UiLocale;
}

const OPTION_LETTERS = ["A", "B", "C", "D"] as const;

export function ReadingComprehensionPanel({
  questions,
  locale,
}: ReadingComprehensionPanelProps) {
  const isPt = locale === "pt";
  const [open, setOpen] = useState(false);
  const [answers, setAnswers] = useState<Record<number, number>>({});

  if (questions.length === 0) return null;

  const answeredCount = Object.keys(answers).length;
  const correctCount = questions.reduce(
    (sum, q, idx) => sum + (answers[idx] === q.correctIndex ? 1 : 0),
    0
  );
  const allAnswered = answeredCount === questions.length;

  const handleSelect = (qIdx: number, optIdx: number) => {
    if (answers[qIdx] !== undefined) return;
    setAnswers((prev) => ({ ...prev, [qIdx]: optIdx }));
  };

  const handleReset = () => {
    setAnswers({});
  };

  return (
    <section
      aria-label={isPt ? "Verificação de leitura" : "Comprehension check"}
      className="border-t border-[var(--nook-border)] pt-4"
    >
      {!open ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] px-4 py-3">
          <div className="space-y-0.5">
            <div className="flex items-center gap-2 text-xs font-semibold text-[var(--nook-ink)]">
              <svg
                className="h-3.5 w-3.5 shrink-0 text-[var(--nook-accent)]"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <circle cx="12" cy="12" r="10" />
                <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
                <line x1="12" y1="17" x2="12.01" y2="17" />
              </svg>
              <span>{isPt ? "Verificação de leitura" : "Comprehension check"}</span>
              {allAnswered && (
                <span className="rounded-md border border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)] px-1.5 py-0.5 font-mono text-[11px] font-semibold text-[var(--nook-accent)]">
                  {correctCount}/{questions.length}
                </span>
              )}
            </div>
            <p className="text-xs text-[var(--nook-ink-muted)]">
              {isPt
                ? `${questions.length} perguntas rápidas sobre o texto`
                : `${questions.length} quick questions to check what you read`}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setOpen(true)}
            className="rounded-xl border border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)] px-3.5 py-1.5 text-xs font-semibold text-[var(--nook-accent)] transition-opacity hover:opacity-90"
          >
            {allAnswered
              ? isPt
                ? "Ver respostas"
                : "Review answers"
              : answeredCount > 0
                ? isPt
                  ? `Continuar (${answeredCount}/${questions.length})`
                  : `Continue (${answeredCount}/${questions.length})`
                : isPt
                  ? "Responder"
                  : "Check comprehension"}
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-semibold text-[var(--nook-ink)]">
              <span>{isPt ? "Verificação de leitura" : "Comprehension check"}</span>
              <span className="font-mono text-[11px] font-medium text-[var(--nook-ink-subtle)]">
                {answeredCount > 0
                  ? `${correctCount}/${questions.length}`
                  : isPt
                    ? `${questions.length} perguntas`
                    : `${questions.length} questions`}
              </span>
            </div>

            <div className="flex items-center gap-3 text-xs">
              {answeredCount > 0 && (
                <button
                  type="button"
                  onClick={handleReset}
                  className="text-[var(--nook-ink-muted)] underline decoration-dotted underline-offset-2 transition-colors hover:text-[var(--nook-ink)]"
                >
                  {isPt ? "Refazer" : "Try again"}
                </button>
              )}
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="text-[var(--nook-ink-subtle)] transition-colors hover:text-[var(--nook-ink)]"
              >
                {isPt ? "Ocultar" : "Hide"}
              </button>
            </div>
          </div>

          <div className="space-y-3.5">
            {questions.map((q, qIdx) => {
              const selected = answers[qIdx];
              const isAnswered = selected !== undefined;
              const isCorrect = selected === q.correctIndex;
              const stem = isPt && q.questionPt ? q.questionPt : q.question;
              const options =
                isPt && q.optionsPt && q.optionsPt.length === q.options.length
                  ? q.optionsPt
                  : q.options;
              const explanation =
                isPt && q.explanationPt ? q.explanationPt : q.explanation;

              return (
                <div
                  key={qIdx}
                  className="space-y-2.5 rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] p-3.5 sm:p-4"
                >
                  <p className="text-xs font-medium leading-relaxed text-[var(--nook-ink)] sm:text-[13px]">
                    <span className="mr-1.5 font-mono text-[11px] text-[var(--nook-ink-subtle)]">
                      {qIdx + 1}.
                    </span>
                    {stem}
                  </p>

                  <div className="grid grid-cols-1 gap-1.5">
                    {options.map((opt, optIdx) => {
                      const isPicked = selected === optIdx;
                      const isRightOption = optIdx === q.correctIndex;

                      let btnStyle =
                        "border-[var(--nook-border)] bg-[var(--nook-surface)] text-[var(--nook-ink)] hover:border-[var(--nook-border-strong)] hover:bg-[var(--nook-surface-2)]";
                      if (isAnswered) {
                        if (isRightOption) {
                          btnStyle =
                            "border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)] text-[var(--nook-ink)]";
                        } else if (isPicked) {
                          btnStyle =
                            "border-[var(--nook-danger)]/50 bg-[var(--nook-danger)]/10 text-[var(--nook-ink)]";
                        } else {
                          btnStyle =
                            "border-[var(--nook-border)] bg-[var(--nook-surface)] text-[var(--nook-ink-muted)] opacity-65";
                        }
                      }

                      return (
                        <button
                          key={optIdx}
                          type="button"
                          disabled={isAnswered}
                          onClick={() => handleSelect(qIdx, optIdx)}
                          className={`flex w-full items-start gap-2.5 rounded-lg border px-3 py-2 text-left text-xs leading-relaxed transition-colors ${btnStyle}`}
                        >
                          <span
                            className={`mt-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded text-[10px] font-semibold ${
                              isAnswered && isRightOption
                                ? "bg-[var(--nook-accent)] text-[var(--nook-accent-ink)]"
                                : isAnswered && isPicked
                                  ? "bg-[var(--nook-danger)] text-white"
                                  : "bg-[var(--nook-bg)] text-[var(--nook-ink-subtle)]"
                            }`}
                          >
                            {isAnswered && isRightOption
                              ? "✓"
                              : isAnswered && isPicked
                                ? "×"
                                : OPTION_LETTERS[optIdx] ?? optIdx + 1}
                          </span>
                          <span className="flex-1">{opt}</span>
                        </button>
                      );
                    })}
                  </div>

                  {isAnswered && explanation && (
                    <p
                      className={`pt-0.5 text-xs leading-relaxed ${
                        isCorrect
                          ? "text-[var(--nook-accent)]"
                          : "text-[var(--nook-ink-muted)]"
                      }`}
                    >
                      {explanation}
                    </p>
                  )}
                </div>
              );
            })}
          </div>

          {allAnswered && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)] px-3.5 py-2.5 text-xs text-[var(--nook-accent)]">
              <span className="font-medium">
                {correctCount === questions.length
                  ? isPt
                    ? `${correctCount}/${questions.length} · Excelente compreensão!`
                    : `${correctCount}/${questions.length} · Spot-on comprehension!`
                  : isPt
                    ? `${correctCount}/${questions.length} · Bom trabalho — releia os trechos acima se quiser.`
                    : `${correctCount}/${questions.length} · Good catch — revisit the highlighted clues above anytime.`}
              </span>
              {correctCount < questions.length && (
                <button
                  type="button"
                  onClick={handleReset}
                  className="font-semibold underline decoration-dotted underline-offset-2 hover:opacity-80"
                >
                  {isPt ? "Tentar de novo" : "Try again"}
                </button>
              )}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
