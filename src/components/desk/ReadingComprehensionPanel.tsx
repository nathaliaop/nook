"use client";

import React, { useState } from "react";
import { RubyText } from "@/components/study/RubyText";
import { splitExplanationClues } from "@/lib/comprehension-evidence";
import type { MasteredJapaneseWords } from "@/lib/furigana";
import type { ReadingComprehensionQuestion } from "@/data/graded-reading-types";
import type { Language, UiLocale } from "@/types/nook";

interface ReadingComprehensionPanelProps {
  questions: ReadingComprehensionQuestion[];
  language: Language;
  studiedKanji: Set<string>;
  masteredWords?: MasteredJapaneseWords;
  showAllFurigana?: boolean;
  locale: UiLocale;
  heading?: string;
  noTopBorder?: boolean;
  onJumpToClue?: (phrase: string, questionIdx: number) => void;
  onClearEvidence?: () => void;
  onAllAnswered?: () => void;
  questionCardRefs?: React.MutableRefObject<Record<number, HTMLDivElement | null>>;
}

const OPTION_LETTERS = ["A", "B", "C", "D"] as const;

export function ReadingComprehensionPanel({
  questions,
  language,
  studiedKanji,
  masteredWords,
  showAllFurigana = false,
  locale,
  heading,
  noTopBorder = false,
  onJumpToClue,
  onClearEvidence,
  onAllAnswered,
  questionCardRefs,
}: ReadingComprehensionPanelProps) {
  const isPt = locale === "pt";
  const isJp = language === "JP";
  const resolvedHeading =
    heading ?? (isPt ? "Perguntas de compreensão" : "Comprehension check");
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
    const nextAnswers = { ...answers, [qIdx]: optIdx };
    setAnswers(nextAnswers);
    if (Object.keys(nextAnswers).length === questions.length) {
      onAllAnswered?.();
    }
  };

  const handleReset = () => {
    setAnswers({});
    onClearEvidence?.();
  };

  return (
    <section
      aria-label={resolvedHeading}
      className={noTopBorder ? undefined : "border-t border-[var(--nook-border)] pt-4"}
    >
      <div className="space-y-4">
        <div className="space-y-3.5">
          {questions.map((q, qIdx) => {
            const selected = answers[qIdx];
            const isAnswered = selected !== undefined;
            const isCorrect = selected === q.correctIndex;
            const stem = q.question;
            const options = q.options;
            const explanation =
              isPt && q.explanationPt ? q.explanationPt : q.explanation;
            const rawExplanationParts =
              isAnswered && explanation && onJumpToClue
                ? splitExplanationClues(explanation)
                : null;
            const explanationParts = rawExplanationParts
              ? (() => {
                  const cloned = rawExplanationParts.map((p) => ({ ...p }));
                  for (let i = 0; i < cloned.length; i += 1) {
                    if (cloned[i].type !== "clue") continue;
                    const prev = i > 0 ? cloned[i - 1] : null;
                    const next = i + 1 < cloned.length ? cloned[i + 1] : null;
                    if (
                      prev &&
                      prev.type === "text" &&
                      next &&
                      next.type === "text" &&
                      /[(\uFF08]\s*$/.test(prev.text) &&
                      /^\s*[)\uFF09]/.test(next.text)
                    ) {
                      prev.text = prev.text.replace(/[(\uFF08]\s*$/, "");
                      next.text = next.text.replace(/^\s*[)\uFF09]/, "");
                    }
                  }
                  const last = cloned[cloned.length - 1];
                  const prevToLast = cloned.length >= 2 ? cloned[cloned.length - 2] : null;
                  if (
                    last &&
                    last.type === "text" &&
                    prevToLast &&
                    prevToLast.type === "clue" &&
                    /^\s*[.。]\s*$/.test(last.text)
                  ) {
                    last.text = "";
                  }
                  return cloned.filter((p) => p.type !== "text" || p.text.length > 0);
                })()
              : null;

            return (
              <div
                key={qIdx}
                ref={(el) => {
                  if (questionCardRefs) {
                    questionCardRefs.current[qIdx] = el;
                  }
                }}
                className="space-y-2.5 rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] p-3.5 sm:p-4"
              >
                <p
                  className={`text-xs font-medium text-[var(--nook-ink)] sm:text-[13px] ${
                    isJp ? "leading-[2.1]" : "leading-relaxed"
                  }`}
                >
                  <span className="mr-1.5 font-mono text-[11px] text-[var(--nook-ink-subtle)]">
                    {qIdx + 1}.
                  </span>
                  {isJp ? (
                    <RubyText
                      text={stem}
                      studiedKanji={studiedKanji}
                      masteredWords={masteredWords}
                      showAll={showAllFurigana}
                    />
                  ) : (
                    stem
                  )}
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

                    const optionClass = `flex w-full items-start gap-2.5 rounded-lg border px-3 py-2 text-left text-xs transition-colors ${
                      isJp ? "leading-[2]" : "leading-relaxed"
                    } ${btnStyle}`;
                    const optionInner = (
                      <>
                        <span
                          className={`mt-0.5 inline-flex h-4 w-4 shrink-0 select-none items-center justify-center rounded text-[10px] font-semibold ${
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
                        <span className="flex-1">
                          {isJp ? (
                            <RubyText
                              text={opt}
                              studiedKanji={studiedKanji}
                              masteredWords={masteredWords}
                              showAll={showAllFurigana}
                            />
                          ) : (
                            opt
                          )}
                        </span>
                      </>
                    );

                    if (isAnswered) {
                      return (
                        <div key={optIdx} className={`${optionClass} select-text`}>
                          {optionInner}
                        </div>
                      );
                    }

                    return (
                      <button
                        key={optIdx}
                        type="button"
                        onClick={() => handleSelect(qIdx, optIdx)}
                        className={optionClass}
                      >
                        {optionInner}
                      </button>
                    );
                  })}
                </div>

                {isAnswered && explanation && (
                  <p
                    className={`pt-0.5 text-xs ${
                      isJp ? "leading-[2]" : "leading-relaxed"
                    } ${
                      isCorrect
                        ? "text-[var(--nook-accent)]"
                        : "text-[var(--nook-ink-muted)]"
                    }`}
                  >
                    {explanationParts && explanationParts.length > 0 ? (
                      explanationParts.map((part, pIdx) =>
                        part.type === "clue" ? (
                          <button
                            key={pIdx}
                            type="button"
                            onClick={() => onJumpToClue?.(part.phrase, qIdx)}
                            title={
                              isPt
                                ? "Destacar este trecho no texto acima"
                                : "Highlight this phrase in the passage above"
                            }
                            className="mx-0.5 inline-flex cursor-pointer items-baseline gap-1 rounded-md border border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)] px-1.5 py-0.5 text-left align-baseline font-medium text-[var(--nook-accent)] transition-colors hover:bg-[var(--nook-accent)]/20"
                          >
                            <span aria-hidden="true">↑</span>
                            <span>
                              {isJp ? <RubyText text={part.display} showAll /> : part.display}
                            </span>
                          </button>
                        ) : (
                          <React.Fragment key={pIdx}>
                            {isJp ? <RubyText text={part.text} showAll /> : part.text}
                          </React.Fragment>
                        )
                      )
                    ) : isJp ? (
                      <RubyText text={explanation} showAll />
                    ) : (
                      explanation
                    )}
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
                  ? `${correctCount}/${questions.length}: Excelente compreensão!`
                  : `${correctCount}/${questions.length}: Spot-on comprehension!`
                : isPt
                  ? `${correctCount}/${questions.length}: Bom trabalho. Releia os trechos acima se quiser.`
                  : `${correctCount}/${questions.length}: Good catch. Revisit the highlighted clues above anytime.`}
            </span>
            <button
              type="button"
              onClick={handleReset}
              className="font-semibold underline decoration-dotted underline-offset-2 hover:opacity-80"
            >
              {isPt ? "Tentar de novo" : "Try again"}
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
