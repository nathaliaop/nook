"use client";

import { RubyText } from "@/components/study/RubyText";
import { useMessages } from "@/i18n/useMessages";
import {
  diffWordChars,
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

function DiffHighlightedWord({
  typed,
  corrected,
  mode,
}: {
  typed: string;
  corrected: string;
  mode: "typed" | "corrected";
}) {
  const { typedSegments, correctedSegments } = diffWordChars(typed, corrected);
  const segments = mode === "typed" ? typedSegments : correctedSegments;

  return (
    <>
      {segments.map((seg, i) =>
        seg.changed ? (
          mode === "typed" ? (
            <span
              key={i}
              className="text-[var(--nook-warn)] underline decoration-dotted decoration-[var(--nook-warn)] decoration-2 underline-offset-4"
            >
              {seg.text}
            </span>
          ) : (
            <span key={i} className="font-semibold text-[var(--nook-warn)]">
              {seg.text}
            </span>
          )
        ) : (
          <span key={i}>{seg.text}</span>
        )
      )}
    </>
  );
}

/**
 * Displays the learner's typed Transform/Produce answer after checking when
 * there are minor spelling or accent slips, underlining each slipped word
 * with a soft amber dotted underline.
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
          <span
            key={i}
            className="underline decoration-dotted decoration-[var(--nook-warn)] decoration-2 underline-offset-4"
          >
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
 * occurred, highlighting the exact missing-accent character(s) with a dotted
 * warm-amber underline.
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
            <DiffHighlightedWord
              key={i}
              typed={seg.text}
              corrected={seg.slip.corrected}
              mode="typed"
            />
          ) : (
            <span key={i}>{seg.text}</span>
          )
        )}
      </span>
    );
  }

  return (
    <span className="inline-block min-w-[9rem] text-base font-medium text-[var(--nook-ink)] sm:min-w-[11rem]">
      <DiffHighlightedWord typed={matchedWord} corrected={corrected} mode="typed" />
    </span>
  );
}

/**
 * Shared Cloze feedback card:
 * - Passed cleanly: sage green card with "Exact match" / "Correto!"
 * - Passed with accent slip: sage green card with "Almost there" + warm-amber
 *   left-bordered Accent inset showing the exact character diff
 * - Missed: amber card with Expected answer
 */
export function ClozeFeedbackCard({
  passed,
  feedback,
  expectedDisplay,
  typedAnswer,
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
  const slippedTypedWord =
    hasAccentSlip && accentHint && typedAnswer
      ? resolveClozeAccentTypedWord(typedAnswer, accentHint)
      : "";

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
            ? hasAccentSlip
              ? t.study.almostThere
              : resolvedExact
            : `${t.study.expected}: ${expectedDisplay}`}
        </div>
        {feedback && (
          <div className="leading-relaxed text-[var(--nook-ink)]">{feedback}</div>
        )}
      </div>

      {hasAccentSlip && accentHint && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[var(--nook-border)] border-l-[2.5px] border-l-[var(--nook-warn)] bg-[var(--nook-bg)] px-3 py-2">
          <span className="text-xs font-semibold text-[var(--nook-warn)]">
            {t.study.accentLabel}
          </span>
          <span className="inline-flex flex-wrap items-center gap-2 text-sm font-medium text-[var(--nook-ink)]">
            {slippedTypedWord && (
              <span className="text-[var(--nook-ink-muted)] line-through decoration-[var(--nook-warn)]/60">
                {slippedTypedWord}
              </span>
            )}
            <span>
              <DiffHighlightedWord
                typed={slippedTypedWord || accentHint}
                corrected={accentHint}
                mode="corrected"
              />
            </span>
          </span>
        </div>
      )}
    </div>
  );
}

/**
 * Shared Produce and Transform feedback card:
 * - Passed with minor spelling/accent slip: sage green outer card with "Almost there"
 *   + warm-amber left-bordered "Small fix" inset highlighting exact corrected letters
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
  const showModelBox =
    Boolean(modelAnswer) &&
    (hasMinorSlips || !(passed && isSameProductionAnswer(userAnswer, modelAnswer, language)));

  const outerTone = passed
    ? "border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)]"
    : "border-[var(--nook-warn-border)] bg-[var(--nook-warn-soft)]";
  const labelTone = passed
    ? "text-[var(--nook-accent)]"
    : "text-[var(--nook-warn)]";

  const correctedSegments =
    hasMinorSlips && !isJp ? segmentSentenceWithSlips(modelAnswer, slips, "corrected") : null;

  return (
    <div className={`space-y-2.5 rounded-xl border p-3.5 text-xs ${outerTone}`}>
      <div className="space-y-1">
        <div className={`font-semibold ${labelTone}`}>
          {passed
            ? hasMinorSlips
              ? t.study.almostThere
              : t.study.natural
            : t.study.reviewPattern}
        </div>
        {feedback && (
          <div className="leading-relaxed text-[var(--nook-ink)]">{feedback}</div>
        )}
      </div>

      {showModelBox && (
        <div
          className={`space-y-1 rounded-lg border border-[var(--nook-border)] bg-[var(--nook-bg)] px-3 py-2.5 ${
            hasMinorSlips ? "border-l-[2.5px] border-l-[var(--nook-warn)]" : ""
          }`}
        >
          <div
            className={`text-xs font-semibold ${
              hasMinorSlips ? "text-[var(--nook-warn)]" : labelTone
            }`}
          >
            {passed
              ? hasMinorSlips
                ? t.study.smallFix
                : t.study.anotherWay
              : t.study.naturalPhrasing}
          </div>
          <div
            className={`text-sm text-[var(--nook-ink)] ${
              isJp ? "leading-loose" : "leading-relaxed"
            }`}
          >
            {isJp ? (
              <RubyText text={modelAnswer} studiedKanji={studiedKanji} />
            ) : correctedSegments ? (
              correctedSegments.map((seg, i) =>
                seg.slip ? (
                  <span key={i} className="font-medium">
                    <DiffHighlightedWord
                      typed={seg.slip.typed}
                      corrected={seg.text}
                      mode="corrected"
                    />
                  </span>
                ) : (
                  <span key={i}>{seg.text}</span>
                )
              )
            ) : (
              modelAnswer
            )}
          </div>
        </div>
      )}
    </div>
  );
}
