"use client";

import { RubyText } from "@/components/study/RubyText";
import { useMessages } from "@/i18n/useMessages";
import type { Language } from "@/types/nook";

interface ProductionFeedbackCardProps {
  passed: boolean;
  feedback: string;
  modelAnswer: string;
  userAnswer?: string;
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

/**
 * Shared Produce and Transform feedback card:
 * - Passed: sage green outer card + recessed inset box labeled "Another way"
 *   (omitted when the learner's answer already matches modelAnswer)
 * - Missed: all-amber outer card + recessed inset box labeled "Natural phrasing"
 */
export function ProductionFeedbackCard({
  passed,
  feedback,
  modelAnswer,
  userAnswer,
  language,
  studiedKanji,
}: ProductionFeedbackCardProps) {
  const { t } = useMessages();
  const isJp = language === "JP";
  const showModelBox =
    Boolean(modelAnswer) && !(passed && isSameProductionAnswer(userAnswer, modelAnswer, language));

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
          {passed ? t.study.natural : t.study.reviewPattern}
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
