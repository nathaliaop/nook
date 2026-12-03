"use client";

import { Fragment, useMemo } from "react";
import { RubyText } from "@/components/study/RubyText";
import { useMessages } from "@/i18n/useMessages";
import {
  applyMinorSlipsToSentence,
  resolveClozeAccentTypedWord,
  segmentSentenceWithSlips,
  type MinorSlip,
} from "@/lib/minor-slips";
import type { Language } from "@/types/nook";

interface ProductionFeedbackCardProps {
  passed: boolean;
  feedback: string;
  modelAnswer: string;
  userAnswer?: string;
  minorSlips?: MinorSlip[];
  language: Language;
  studiedKanji: Set<string>;
}

function normalizeProductionForCompare(text: string, language: Language): string {
  let normalized = text
    .normalize("NFC")
    .trim()
    .replace(/[‘’`´]/g, "'")
    .replace(/[“”«»「」『』]/g, '"')
    .replace(/[\u3000\u00a0\s]+/g, language === "JP" ? "" : " ")
    .replace(/^["']+|["']+$/g, "")
    .replace(/[.!?。！？…]+$/g, "")
    .trim();

  if (language === "FR") {
    normalized = normalized
      .replace(/\s+([?!;:])/g, "$1")
      .replace(/\s*'\s*/g, "'")
      .toLowerCase();
  }

  return normalized;
}

export function isSameProductionAnswer(
  userAnswer: string | undefined,
  modelAnswer: string,
  language: Language
): boolean {
  if (!userAnswer || !modelAnswer) return false;
  const a = normalizeProductionForCompare(userAnswer, language);
  const b = normalizeProductionForCompare(modelAnswer, language);
  return a.length > 0 && a === b;
}

const SLIP_STRIKE_CLASS =
  "text-[var(--nook-ink-muted)] line-through decoration-[var(--nook-ink-muted)]/85";

/**
 * Displays the learner's typed Transform/Produce answer after checking when
 * there are minor spelling or accent slips, showing each slipped word struck
 * through in muted ink followed immediately by the sage green fix.
 */
export function SlippedAnswerPreview({
  answer,
  minorSlips,
  minHeightClass = "min-h-[120px]",
}: {
  answer: string;
  minorSlips: MinorSlip[];
  minHeightClass?: string;
}) {
  const segments = useMemo(
    () => segmentSentenceWithSlips(answer, minorSlips, "typed"),
    [answer, minorSlips]
  );

  return (
    <div
      className={`${minHeightClass} w-full whitespace-pre-wrap rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] p-4 text-base leading-relaxed text-[var(--nook-ink)]`}
    >
      {segments.map((seg, i) =>
        seg.slip ? (
          <Fragment key={i}>
            <span className={SLIP_STRIKE_CLASS}>{seg.text}</span>{" "}
            <span className="font-semibold text-[var(--nook-accent)]">
              {seg.slip.corrected}
            </span>
          </Fragment>
        ) : (
          <span key={i}>{seg.text}</span>
        )
      )}
    </div>
  );
}

/**
 * Displays an inline Cloze fix directly inside the checked blank:
 * struck-through typed word followed by the corrected answer in sage (minor
 * slip on a passing card) or amber (wrong answer).
 */
export function ClozeSlippedInline({
  typedAnswer,
  corrected,
  tone = "accent",
}: {
  typedAnswer: string;
  corrected: string;
  tone?: "accent" | "warn";
}) {
  const typedWord =
    tone === "warn"
      ? typedAnswer.trim()
      : resolveClozeAccentTypedWord(typedAnswer, corrected) || typedAnswer.trim();
  const correctedTone =
    tone === "warn" ? "text-[var(--nook-warn)]" : "text-[var(--nook-accent)]";
  return (
    <span className="inline-flex flex-wrap items-baseline gap-1.5 text-base font-medium">
      {typedWord && <span className={SLIP_STRIKE_CLASS}>{typedWord}</span>}
      <span className={`font-semibold ${correctedTone}`}>{corrected}</span>
    </span>
  );
}

function SlipInlineFallback({ slips }: { slips: MinorSlip[] }) {
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-[var(--nook-accent-border)]/70 pt-2 text-xs">
      {slips.map((slip) => (
        <span key={slip.typed.toLowerCase()} className="inline-flex items-baseline gap-1.5">
          {slip.typed && <span className={SLIP_STRIKE_CLASS}>{slip.typed}</span>}
          <span className="font-semibold text-[var(--nook-accent)]">{slip.corrected}</span>
        </span>
      ))}
    </div>
  );
}

/**
 * Shared Cloze feedback card:
 * - Passed (clean or with inline slip): calm sage card with "Correct" / "Correto"
 *   (any slip is shown inline right inside the Cloze blank via ClozeSlippedInline,
 *   or falls back cleanly here when inlineSlipShown is false)
 * - Missed: amber card with "Wrong" / "Incorreto" when the correction is already
 *   shown inline in the blank, or Expected answer fallback otherwise.
 */
export function ClozeFeedbackCard({
  passed,
  feedback,
  expectedDisplay,
  typedAnswer,
  accentHint,
  exactLabel,
  inlineSlipShown = false,
  inlineWrongShown = false,
}: {
  passed: boolean;
  feedback: string;
  expectedDisplay: string;
  typedAnswer?: string;
  accentHint?: string;
  exactLabel?: string;
  inlineSlipShown?: boolean;
  inlineWrongShown?: boolean;
}) {
  const { t } = useMessages();
  const hasSlip = passed && Boolean(accentHint);
  const resolvedExact = exactLabel ?? t.study.correct;
  const slippedTypedWord =
    hasSlip && accentHint && typedAnswer
      ? resolveClozeAccentTypedWord(typedAnswer, accentHint)
      : "";
  const clozeSlip: MinorSlip[] =
    hasSlip && accentHint ? [{ typed: slippedTypedWord, corrected: accentHint }] : [];

  return (
    <div
      className={`space-y-2 rounded-xl border p-3.5 text-xs ${
        passed
          ? "border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)]"
          : "border-[var(--nook-warn)]/40 bg-[var(--nook-warn-soft)]"
      }`}
    >
      <div className="space-y-1">
        <div
          className={`font-semibold ${
            passed ? "text-[var(--nook-accent)]" : "text-[var(--nook-warn)]"
          }`}
        >
          {passed
            ? resolvedExact
            : inlineWrongShown
              ? t.study.wrong
              : `${t.study.expected}: ${expectedDisplay}`}
        </div>
        {feedback && (
          <div className="leading-relaxed text-[var(--nook-ink)]">{feedback}</div>
        )}
      </div>

      {hasSlip && !inlineSlipShown && clozeSlip.length > 0 && (
        <SlipInlineFallback slips={clozeSlip} />
      )}
    </div>
  );
}

/**
 * Shared Produce and Transform feedback card:
 * - Passed (clean or with inline slips): calm sage card with "Natural".
 *   Minor slips are shown directly inline in SlippedAnswerPreview
 *   (`~~typed~~ corrected`), so no extra inset or footnote is needed unless a
 *   slip failed to match inline. "Another way" renders only when modelAnswer
 *   is genuinely a different phrasing beyond the typo fix.
 * - Missed: warm amber outer card + recessed "Natural phrasing" inset
 */
export function ProductionFeedbackCard({
  passed,
  feedback,
  modelAnswer,
  userAnswer,
  minorSlips,
  language,
  studiedKanji,
}: ProductionFeedbackCardProps) {
  const { t } = useMessages();
  const isJp = language === "JP";
  const slips = useMemo(
    () => (passed && minorSlips && minorSlips.length > 0 ? minorSlips : []),
    [passed, minorSlips]
  );
  const hasMinorSlips = slips.length > 0;

  const unmatchedSlips = useMemo(() => {
    if (!hasMinorSlips) return [];
    if (!userAnswer) return slips;
    const matched = new Set(
      segmentSentenceWithSlips(userAnswer, slips, "typed")
        .map((seg) => seg.slip?.typed.toLowerCase())
        .filter((v): v is string => Boolean(v))
    );
    return slips.filter((s) => !matched.has(s.typed.toLowerCase()));
  }, [hasMinorSlips, slips, userAnswer]);

  const comparableUserAnswer =
    hasMinorSlips && userAnswer ? applyMinorSlipsToSentence(userAnswer, slips) : userAnswer;
  const showModelBox =
    Boolean(modelAnswer) &&
    !(passed && isSameProductionAnswer(comparableUserAnswer, modelAnswer, language));

  const outerTone = passed
    ? "border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)]"
    : "border-[var(--nook-warn-border)] bg-[var(--nook-warn-soft)]";
  const labelTone = passed
    ? "text-[var(--nook-accent)]"
    : "text-[var(--nook-warn)]";

  return (
    <div className={`space-y-2.5 rounded-xl border p-3.5 text-xs ${outerTone}`}>
      <div className="space-y-1">
        <div className={`font-semibold ${labelTone}`}>
          {passed ? t.study.correct : t.study.wrong}
        </div>
        {passed && showModelBox ? (
          <div
            className={`text-sm text-[var(--nook-ink)] ${
              isJp ? "leading-loose" : "leading-relaxed"
            }`}
          >
            <span className="text-xs font-semibold text-[var(--nook-ink)]">
              {t.study.anotherWay}:
            </span>{" "}
            {isJp ? (
              <RubyText text={modelAnswer} studiedKanji={studiedKanji} />
            ) : (
              modelAnswer
            )}
          </div>
        ) : (
          feedback && (
            <div className="leading-relaxed text-[var(--nook-ink)]">{feedback}</div>
          )
        )}
      </div>

      {unmatchedSlips.length > 0 && <SlipInlineFallback slips={unmatchedSlips} />}

      {!passed && showModelBox && (
        <div
          className={`text-sm text-[var(--nook-ink)] ${
            isJp ? "leading-loose" : "leading-relaxed"
          }`}
        >
          <span className="text-xs font-semibold text-[var(--nook-ink)]">
            {t.study.naturalPhrasing}:
          </span>{" "}
          {isJp ? (
            <RubyText text={modelAnswer} studiedKanji={studiedKanji} />
          ) : (
            modelAnswer
          )}
        </div>
      )}
    </div>
  );
}
