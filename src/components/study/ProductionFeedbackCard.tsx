"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { RubyText } from "@/components/study/RubyText";
import { useMessages } from "@/i18n/useMessages";
import { getEssayCategoryLabel } from "@/lib/essay-annotations";
import {
  applyMinorSlipsToSentence,
  classifyMinorSlips,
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

interface SlipPopoverPos {
  left: number;
  top: number;
  width: number;
  placement: "below" | "above";
  arrowLeft: number;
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
  "inline cursor-pointer rounded-sm text-left text-inherit underline decoration-dotted decoration-[var(--nook-accent)] decoration-2 underline-offset-4 transition-colors hover:bg-[var(--nook-accent-soft)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--nook-accent)]";

/**
 * Displays the learner's typed Transform/Produce answer after checking when
 * there are minor spelling or accent slips, underlining each slipped word
 * with a monochrome sage dotted underline and opening a compact correction
 * popover on hover (desktop) or tap (mobile and desktop).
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
  const { locale } = useMessages();
  const isPt = locale === "pt";

  const containerRef = useRef<HTMLDivElement | null>(null);
  const popoverRef = useRef<HTMLDivElement | null>(null);
  const hideTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [activeKey, setActiveKey] = useState<string | null>(null);
  const [pinnedKey, setPinnedKey] = useState<string | null>(null);
  const [activeSlip, setActiveSlip] = useState<MinorSlip | null>(null);
  const [popoverPos, setPopoverPos] = useState<SlipPopoverPos | null>(null);

  const segments = useMemo(
    () => segmentSentenceWithSlips(answer, minorSlips, "typed"),
    [answer, minorSlips]
  );

  const hasMatchedSlips = useMemo(
    () => segments.some((seg) => Boolean(seg.slip)),
    [segments]
  );

  const clearHideTimer = useCallback(() => {
    if (hideTimerRef.current !== null) {
      clearTimeout(hideTimerRef.current);
      hideTimerRef.current = null;
    }
  }, []);

  const closePopover = useCallback(() => {
    clearHideTimer();
    setActiveKey(null);
    setPinnedKey(null);
    setActiveSlip(null);
    setPopoverPos(null);
  }, [clearHideTimer]);

  useEffect(() => {
    return () => clearHideTimer();
  }, [clearHideTimer]);

  useEffect(() => {
    if (activeKey === null) return;

    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as Node | null;
      if (!target) return;
      if (popoverRef.current?.contains(target)) return;
      if (
        target instanceof Element &&
        target.closest("[data-slip-annotation='true']") &&
        containerRef.current?.contains(target)
      ) {
        return;
      }
      closePopover();
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        closePopover();
      }
    };

    const handleResize = () => {
      closePopover();
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    window.addEventListener("resize", handleResize);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("resize", handleResize);
    };
  }, [activeKey, closePopover]);

  const openPopoverForButton = useCallback(
    (key: string, slip: MinorSlip, buttonEl: HTMLButtonElement) => {
      clearHideTimer();
      const containerEl = containerRef.current;
      if (!containerEl) {
        setActiveKey(key);
        setActiveSlip(slip);
        return;
      }

      const containerRect = containerEl.getBoundingClientRect();
      const btnRect = buttonEl.getBoundingClientRect();

      const width = Math.min(232, Math.max(168, containerRect.width - 8));
      const centerX = btnRect.left - containerRect.left + btnRect.width / 2;
      const left = Math.max(
        4,
        Math.min(containerRect.width - width - 4, centerX - width / 2)
      );
      const arrowLeft = Math.max(16, Math.min(width - 16, centerX - left));

      const spaceBelow = window.innerHeight - btnRect.bottom;
      const placeAbove = spaceBelow < 115 && btnRect.top > 125;
      const top = placeAbove
        ? btnRect.top - containerRect.top - 10
        : btnRect.bottom - containerRect.top + 10;

      setActiveKey(key);
      setActiveSlip(slip);
      setPopoverPos({
        left,
        top,
        width,
        placement: placeAbove ? "above" : "below",
        arrowLeft,
      });
    },
    [clearHideTimer]
  );

  const scheduleHoverClose = useCallback(() => {
    if (pinnedKey !== null) return;
    clearHideTimer();
    hideTimerRef.current = setTimeout(() => {
      setActiveKey(null);
      setActiveSlip(null);
      setPopoverPos(null);
    }, 140);
  }, [clearHideTimer, pinnedKey]);

  const handleMouseEnter = (
    key: string,
    slip: MinorSlip,
    buttonEl: HTMLButtonElement
  ) => {
    if (
      typeof window === "undefined" ||
      !window.matchMedia("(hover: hover)").matches
    ) {
      return;
    }
    if (pinnedKey !== null && pinnedKey !== key) {
      setPinnedKey(null);
    }
    openPopoverForButton(key, slip, buttonEl);
  };

  const handleClick = (
    key: string,
    slip: MinorSlip,
    buttonEl: HTMLButtonElement
  ) => {
    if (pinnedKey === key) {
      closePopover();
      return;
    }
    setPinnedKey(key);
    openPopoverForButton(key, slip, buttonEl);
  };

  const activeCategory = activeSlip ? classifyMinorSlips([activeSlip]) : null;

  return (
    <div
      ref={containerRef}
      className={`relative flex flex-col justify-between ${minHeightClass} w-full rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] p-4 text-base leading-relaxed text-[var(--nook-ink)]`}
    >
      <div className="whitespace-pre-wrap">
        {segments.map((seg, i) => {
          if (!seg.slip) {
            return <span key={i}>{seg.text}</span>;
          }
          const slip = seg.slip;
          const key = `${i}-${slip.typed.toLowerCase()}`;
          const isOpen = activeKey === key;
          return (
            <button
              key={key}
              type="button"
              data-slip-annotation="true"
              aria-expanded={isOpen}
              onMouseEnter={(e) => handleMouseEnter(key, slip, e.currentTarget)}
              onMouseLeave={scheduleHoverClose}
              onClick={(e) => handleClick(key, slip, e.currentTarget)}
              className={`${SLIP_WORD_UNDERLINE_CLASS} ${
                isOpen ? "bg-[var(--nook-accent-soft)]" : ""
              }`}
            >
              {seg.text}
            </button>
          );
        })}
      </div>

      {hasMatchedSlips && (
        <div className="mt-2 text-[11px] text-[var(--nook-ink-subtle)]">
          {isPt
            ? "Passe o mouse ou toque na palavra sublinhada"
            : "Hover or tap an underlined word"}
        </div>
      )}

      {activeSlip && activeCategory && popoverPos && (
        <div
          ref={popoverRef}
          role="dialog"
          aria-label={getEssayCategoryLabel(activeCategory, locale)}
          onMouseEnter={clearHideTimer}
          onMouseLeave={scheduleHoverClose}
          style={{
            left: `${popoverPos.left}px`,
            top: `${popoverPos.top}px`,
            width: `${popoverPos.width}px`,
            transform:
              popoverPos.placement === "above" ? "translateY(-100%)" : undefined,
          }}
          className="absolute z-30 rounded-xl border border-[var(--nook-accent-border)] bg-[var(--nook-surface)] p-3 text-xs shadow-lg"
        >
          <span
            aria-hidden="true"
            style={{ left: `${popoverPos.arrowLeft - 5}px` }}
            className={`absolute h-2.5 w-2.5 rotate-45 border-[var(--nook-accent-border)] bg-[var(--nook-surface)] ${
              popoverPos.placement === "above"
                ? "-bottom-[6px] border-r border-b"
                : "-top-[6px] border-l border-t"
            }`}
          />
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center rounded-full bg-[var(--nook-accent-soft)] px-2 py-0.5 text-[11px] font-medium text-[var(--nook-accent)]">
              {getEssayCategoryLabel(activeCategory, locale)}
            </span>
            <button
              type="button"
              onClick={closePopover}
              aria-label={isPt ? "Fechar sugestão" : "Close fix"}
              className="rounded-md p-0.5 text-[var(--nook-ink-subtle)] transition-colors hover:bg-[var(--nook-bg)] hover:text-[var(--nook-ink)]"
            >
              <svg
                viewBox="0 0 16 16"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                className="h-3.5 w-3.5"
                aria-hidden="true"
              >
                <path d="M4 4l8 8M12 4l-8 8" />
              </svg>
            </button>
          </div>
          <div className="mt-1.5 flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5">
            <span className="text-[var(--nook-ink-muted)] line-through">
              {activeSlip.typed}
            </span>
            <span className="text-[var(--nook-ink-subtle)]">→</span>
            <span className="font-medium text-[var(--nook-accent)]">
              {activeSlip.corrected}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}

function SlipFootnote({ slips }: { slips: MinorSlip[] }) {
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-[var(--nook-accent-border)]/70 pt-2 text-xs">
      {slips.map((slip) => (
        <span key={slip.typed.toLowerCase()} className="inline-flex items-center gap-1.5">
          {slip.typed && (
            <>
              <span className="text-[var(--nook-ink-muted)]">{slip.typed}</span>
              <span className="text-[var(--nook-ink-subtle)]">→</span>
            </>
          )}
          <span className="font-semibold text-[var(--nook-ink)]">{slip.corrected}</span>
        </span>
      ))}
    </div>
  );
}

/**
 * Shared Cloze feedback card:
 * - Passed cleanly: sage green card with "Exact match" / "Correto!"
 * - Passed with accent or minor spelling slip: monochrome sage card with
 *   "Watch the accent" / "Watch the spelling" + calm hairline footnote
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
  const hasSlip = passed && Boolean(accentHint);
  const resolvedExact = exactLabel ?? (locale === "pt" ? "Correto!" : "Exact match");
  const slippedTypedWord =
    hasSlip && accentHint && typedAnswer
      ? resolveClozeAccentTypedWord(typedAnswer, accentHint)
      : "";
  const clozeSlip: MinorSlip[] =
    hasSlip && accentHint ? [{ typed: slippedTypedWord, corrected: accentHint }] : [];
  const slipCategory =
    clozeSlip.length > 0 && slippedTypedWord
      ? classifyMinorSlips(clozeSlip)
      : "accent";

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
            ? hasSlip
              ? slipCategory === "accent"
                ? t.study.watchAccent
                : t.study.watchSpelling
              : resolvedExact
            : `${t.study.expected}: ${expectedDisplay}`}
        </div>
        {feedback && (
          <div className="leading-relaxed text-[var(--nook-ink)]">{feedback}</div>
        )}
      </div>

      {hasSlip && clozeSlip.length > 0 && <SlipFootnote slips={clozeSlip} />}
    </div>
  );
}

/**
 * Shared Produce and Transform feedback card:
 * - Passed with minor slip(s): monochrome sage card with "Watch the accent" or
 *   "Watch the spelling" (auto-classified). Inline-matched slips are shown via
 *   hover/tap popovers on the dotted underlines in SlippedAnswerPreview, so the
 *   feedback card stays clutter-free (falling back to SlipFootnote only if a
 *   slip could not match in userAnswer). "Another way" renders only when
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
  const slips = useMemo(
    () => (passed && minorSlips && minorSlips.length > 0 ? minorSlips : []),
    [passed, minorSlips]
  );
  const hasMinorSlips = slips.length > 0;
  const slipCategory = hasMinorSlips ? classifyMinorSlips(slips) : "spelling";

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
          {passed
            ? hasMinorSlips
              ? slipCategory === "accent"
                ? t.study.watchAccent
                : t.study.watchSpelling
              : t.study.natural
            : t.study.reviewPattern}
        </div>
        {feedback && (
          <div className="leading-relaxed text-[var(--nook-ink)]">{feedback}</div>
        )}
      </div>

      {unmatchedSlips.length > 0 && <SlipFootnote slips={unmatchedSlips} />}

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
