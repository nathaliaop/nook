"use client";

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

const SLIP_WORD_UNDERLINE_CLASS =
  "underline decoration-dotted decoration-[var(--nook-accent)] decoration-2 underline-offset-4";

/**
 * Displays the learner's typed Transform/Produce answer after checking when
 * there are minor spelling or accent slips, underlining each slipped word
 * with a clean monochrome sage dotted underline.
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
  const segments = segmentSentenceWithSlips(answer, minorSlips, "typed");
  return (
    <div
      className={`${minHeightClass} w-full whitespace-pre-wrap rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] p-4 text-base leading-relaxed text-[var(--nook-ink)]`}
    >
      {segments.map((seg, i) =>
        seg.slip ? (
          <span key={i} className={SLIP_WORD_UNDERLINE_CLASS}>
            {seg.text}
          </span>
        ) : (
          <span key={i}>{seg.text}</span>
        )
      )}
    </div>
  );
}

/**
 * Displays the learner's typed Cloze blank after checking when an accent slip
 * occurred, underlining the slipped word with a clean monochrome sage dotted underline.
 */
export function ClozeSlipBlank({
  typed,
  corrected,
}: {
  typed: string;
  corrected: string;
}) {
  const matchedWord = resolveClozeAccentTypedWord(typed, corrected);
  const isFullSentence = matchedWord !== typed.trim();

  if (isFullSentence) {
    const segments = segmentSentenceWithSlips(
      typed,
      [{ typed: matchedWord, corrected }],
      "typed"
    );
    return (
      <span className="inline-block min-w-[9rem] text-base font-medium text-[var(--nook-ink)] sm:min-w-[11rem]">
        {segments.map((seg, i) =>
          seg.slip ? (
            <span key={i} className={SLIP_WORD_UNDERLINE_CLASS}>
              {seg.text}
            </span>
          ) : (
            <span key={i}>{seg.text}</span>
          )
        )}
      </span>
    );
  }

  return (
    <span className="inline-block min-w-[9rem] text-base font-medium text-[var(--nook-ink)] sm:min-w-[11rem]">
      <span className={SLIP_WORD_UNDERLINE_CLASS}>{matchedWord}</span>
    </span>
  );
}

/**
 * Shared Cloze feedback card:
 * - Passed cleanly: sage green card with "Exact match" / "Correto!"
 * - Passed with accent slip: monochrome sage card with "Watch the accent" +
 *   compact inline pill showing the accented spelling (no nested box)
 * - Missed: amber card with Expected answer
 */
export function ClozeFeedbackCard({
  passed,
  feedback,
  expectedDisplay,
  accentHint,
  exactLabel,
}: {
  passed: boolean;
  feedback: string;
  expectedDisplay: string;
  typedAnswer?: string;
  accentHint?: string;
  exactLabel?: string;
}) {
  const { t, locale } = useMessages();
  const hasAccentSlip = passed && Boolean(accentHint);
  const resolvedExact = exactLabel ?? (locale === "pt" ? "Correto!" : "Exact match");

  return (
    <div
      className={`space-y-1.5 rounded-xl border p-3.5 text-xs ${
        passed
          ? "border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)]"
          : "border-[var(--nook-warn)]/40 bg-[var(--nook-warn-soft)]"
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div
          className={`font-semibold ${
            passed ? "text-[var(--nook-accent)]" : "text-[var(--nook-warn)]"
          }`}
        >
          {passed
            ? hasAccentSlip
              ? t.study.watchAccent
              : resolvedExact
            : `${t.study.expected}: ${expectedDisplay}`}
        </div>
        {hasAccentSlip && accentHint && (
          <span className="inline-flex items-center rounded-full border border-[var(--nook-accent-border)] bg-[var(--nook-bg)] px-2.5 py-0.5 text-xs font-semibold text-[var(--nook-ink)]">
            {accentHint}
          </span>
        )}
      </div>
      {feedback && (
        <div className="leading-relaxed text-[var(--nook-ink)]">{feedback}</div>
      )}
    </div>
  );
}

/**
 * Shared Produce and Transform feedback card:
 * - Passed with minor spelling/accent slip: monochrome sage card with "Watch the spelling"
 *   + compact corrected-word pill(s) on the header row, and only shows "Another way" if
 *   modelAnswer is genuinely a different phrasing beyond the typo fix.
 * - Passed cleanly (different phrasing): sage green outer card with "Natural"
 *   + recessed "Another way" inset
 * - Passed cleanly (identical phrasing): sage green outer card with "Natural" only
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
  const slips = passed && minorSlips && minorSlips.length > 0 ? minorSlips : [];
  const hasMinorSlips = slips.length > 0;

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
      <div className="space-y-1.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className={`font-semibold ${labelTone}`}>
            {passed
              ? hasMinorSlips
                ? t.study.watchSpelling
                : t.study.natural
              : t.study.reviewPattern}
          </div>
          {hasMinorSlips && (
            <div className="flex flex-wrap items-center gap-1.5">
              {slips.map((slip) => (
                <span
                  key={slip.typed.toLowerCase()}
                  className="inline-flex items-center rounded-full border border-[var(--nook-accent-border)] bg-[var(--nook-bg)] px-2.5 py-0.5 text-xs font-semibold text-[var(--nook-ink)]"
                >
                  {slip.corrected}
                </span>
              ))}
            </div>
          )}
        </div>
        {feedback && (
          <div className="leading-relaxed text-[var(--nook-ink)]">{feedback}</div>
        )}
      </div>

      {showModelBox && (
        <div className="space-y-1 rounded-lg border border-[var(--nook-border)] bg-[var(--nook-bg)] px-3 py-2.5">
          <div className={`text-xs font-semibold ${labelTone}`}>
            {passed ? t.study.anotherWay : t.study.naturalPhrasing}
          </div>
          <div
            className={`text-sm text-[var(--nook-ink)] ${
              isJp ? "leading-loose" : "leading-relaxed"
            }`}
          >
            {isJp ? (
              <RubyText text={modelAnswer} studiedKanji={studiedKanji} />
            ) : (
              modelAnswer
            )}
          </div>
        </div>
      )}
    </div>
  );
}
