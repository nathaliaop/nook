"use client";

import { Fragment, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { RubyText } from "@/components/study/RubyText";
import { useMessages } from "@/i18n/useMessages";
import {
  getEssayCategoryLabel,
  resolveEssayCorrectionCategory,
  segmentEssayWithCorrections,
  splitEssayCorrectionNote,
  trimSharedCorrectionAffixes,
} from "@/lib/essay-annotations";
import type { EssayCorrection, Language } from "@/types/nook";

interface PopoverPosition {
  left: number;
  top: number;
  width: number;
  placement: "below" | "above";
  arrowLeft: number;
}

type AnnotatedSegment = ReturnType<typeof segmentEssayWithCorrections>[number];

function splitSegmentsIntoParagraphs(segments: AnnotatedSegment[]): AnnotatedSegment[][] {
  const paragraphs: AnnotatedSegment[][] = [[]];
  const blankLineRe = /\r?\n[ \t]*\r?\n+/;
  for (const seg of segments) {
    const parts = seg.text.split(blankLineRe);
    for (let i = 0; i < parts.length; i += 1) {
      if (i > 0) {
        paragraphs.push([]);
      }
      if (parts[i].length > 0) {
        paragraphs[paragraphs.length - 1].push(
          seg.correctionIndex !== undefined
            ? { ...seg, text: parts[i] }
            : { text: parts[i] }
        );
      }
    }
  }
  return paragraphs.filter((p) => p.some((s) => s.text.trim().length > 0));
}

export function AnnotatedEssayText({
  essayText,
  corrections,
  language,
  heading,
  framed = false,
  sectionPrompts,
  studiedKanji,
}: {
  essayText: string;
  corrections: EssayCorrection[];
  language?: Language;
  heading?: string;
  framed?: boolean;
  sectionPrompts?: string[];
  studiedKanji?: Set<string>;
}) {
  const { locale } = useMessages();
  const isPt = locale === "pt";
  const isJp = language === "JP";

  const containerRef = useRef<HTMLDivElement | null>(null);
  const popoverRef = useRef<HTMLDivElement | null>(null);
  const hideTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [pinnedIndex, setPinnedIndex] = useState<number | null>(null);
  const [popoverPos, setPopoverPos] = useState<PopoverPosition | null>(null);

  const segments = useMemo(
    () => segmentEssayWithCorrections(essayText, corrections),
    [essayText, corrections]
  );

  const paragraphSegments = useMemo(
    () =>
      sectionPrompts && sectionPrompts.length > 0
        ? splitSegmentsIntoParagraphs(segments)
        : null,
    [sectionPrompts, segments]
  );

  const hasAnnotations = useMemo(
    () => segments.some((seg) => seg.correctionIndex !== undefined),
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
    setActiveIndex(null);
    setPinnedIndex(null);
    setPopoverPos(null);
  }, [clearHideTimer]);

  useEffect(() => {
    return () => clearHideTimer();
  }, [clearHideTimer]);

  useEffect(() => {
    let cancelled = false;
    queueMicrotask(() => {
      if (!cancelled) closePopover();
    });
    return () => {
      cancelled = true;
    };
  }, [essayText, corrections, closePopover]);

  useEffect(() => {
    if (activeIndex === null) return;

    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as Node | null;
      if (!target) return;
      if (popoverRef.current?.contains(target)) return;
      if (
        target instanceof Element &&
        target.closest("[data-essay-annotation='true']") &&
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
  }, [activeIndex, closePopover]);

  const openPopoverForButton = useCallback(
    (correctionIndex: number, buttonEl: HTMLButtonElement) => {
      clearHideTimer();
      const containerEl = containerRef.current;
      const corr = corrections[correctionIndex];
      if (!containerEl || !corr) {
        setActiveIndex(correctionIndex);
        return;
      }

      const containerRect = containerEl.getBoundingClientRect();
      const btnRect = buttonEl.getBoundingClientRect();

      const width = Math.min(300, Math.max(210, containerRect.width - 8));
      const centerX = btnRect.left - containerRect.left + btnRect.width / 2;
      const left = Math.max(
        4,
        Math.min(containerRect.width - width - 4, centerX - width / 2)
      );
      const arrowLeft = Math.max(16, Math.min(width - 16, centerX - left));

      const spaceBelow = window.innerHeight - btnRect.bottom;
      const placeAbove = spaceBelow < 165 && btnRect.top > 175;
      const top = placeAbove
        ? btnRect.top - containerRect.top - 10
        : btnRect.bottom - containerRect.top + 10;

      setActiveIndex(correctionIndex);
      setPopoverPos({
        left,
        top,
        width,
        placement: placeAbove ? "above" : "below",
        arrowLeft,
      });
    },
    [clearHideTimer, corrections]
  );

  const scheduleHoverClose = useCallback(() => {
    if (pinnedIndex !== null) return;
    clearHideTimer();
    hideTimerRef.current = setTimeout(() => {
      setActiveIndex(null);
      setPopoverPos(null);
    }, 140);
  }, [clearHideTimer, pinnedIndex]);

  const handleSpanMouseEnter = (
    correctionIndex: number,
    buttonEl: HTMLButtonElement
  ) => {
    if (
      typeof window === "undefined" ||
      !window.matchMedia("(hover: hover)").matches
    ) {
      return;
    }
    if (pinnedIndex !== null && pinnedIndex !== correctionIndex) {
      setPinnedIndex(null);
    }
    openPopoverForButton(correctionIndex, buttonEl);
  };

  const handleSpanClick = (
    correctionIndex: number,
    buttonEl: HTMLButtonElement
  ) => {
    if (pinnedIndex === correctionIndex) {
      closePopover();
      return;
    }
    setPinnedIndex(correctionIndex);
    openPopoverForButton(correctionIndex, buttonEl);
  };

  const activeCorrection =
    activeIndex !== null && activeIndex >= 0 && activeIndex < corrections.length
      ? corrections[activeIndex]
      : null;
  const activeCategoryLabel = activeCorrection
    ? getEssayCategoryLabel(
        activeCorrection.category ?? resolveEssayCorrectionCategory(activeCorrection),
        locale
      )
    : "";

  const renderInlineText = (text: string) =>
    isJp ? <RubyText text={text} studiedKanji={studiedKanji} showAll /> : text;

  const renderSegments = (list: AnnotatedSegment[]) =>
    list.map((seg, idx) => {
      if (seg.correctionIndex === undefined) {
        return <span key={idx}>{renderInlineText(seg.text)}</span>;
      }
      const corrIdx = seg.correctionIndex;
      const corr = corrections[corrIdx];
      if (!corr) {
        return <span key={idx}>{renderInlineText(seg.text)}</span>;
      }
      const isOpen = activeIndex === corrIdx;
      const trimmed = trimSharedCorrectionAffixes(seg.text, corr.suggestion);
      if (!trimmed.suggestion) {
        // Pure deletion: make the crossed-out word itself interactive without re-adding unchanged neighbors
        return (
          <Fragment key={idx}>
            {trimmed.prefix ? renderInlineText(trimmed.prefix) : null}
            <button
              type="button"
              data-essay-annotation="true"
              aria-expanded={isOpen}
              onMouseEnter={(e) => handleSpanMouseEnter(corrIdx, e.currentTarget)}
              onMouseLeave={scheduleHoverClose}
              onClick={(e) => handleSpanClick(corrIdx, e.currentTarget)}
              className={`inline cursor-pointer rounded-sm text-left text-[var(--nook-ink-muted)] line-through decoration-[var(--nook-accent)]/80 decoration-[1.5px] transition-colors hover:bg-[var(--nook-accent-soft)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--nook-accent)] ${
                isOpen ? "bg-[var(--nook-accent-soft)]" : ""
              }`}
            >
              {renderInlineText(trimmed.original)}
            </button>
            {trimmed.suffix ? renderInlineText(trimmed.suffix) : null}
          </Fragment>
        );
      }
      return (
        <Fragment key={idx}>
          {trimmed.prefix ? renderInlineText(trimmed.prefix) : null}
          {trimmed.original && (
            <>
              <span className="text-[var(--nook-ink-muted)] line-through decoration-[var(--nook-ink-muted)]/85">
                {renderInlineText(trimmed.original)}
              </span>{" "}
            </>
          )}
          <button
            type="button"
            data-essay-annotation="true"
            aria-expanded={isOpen}
            onMouseEnter={(e) => handleSpanMouseEnter(corrIdx, e.currentTarget)}
            onMouseLeave={scheduleHoverClose}
            onClick={(e) => handleSpanClick(corrIdx, e.currentTarget)}
            className={`inline cursor-pointer rounded-sm text-left font-semibold text-[var(--nook-accent)] underline decoration-dotted decoration-[var(--nook-accent)]/75 decoration-[1.5px] underline-offset-4 transition-colors hover:bg-[var(--nook-accent-soft)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--nook-accent)] ${
              isOpen ? "bg-[var(--nook-accent-soft)]" : ""
            }`}
          >
            {renderInlineText(trimmed.suggestion)}
          </button>
          {trimmed.suffix ? renderInlineText(trimmed.suffix) : null}
        </Fragment>
      );
    });

  return (
    <div
      ref={containerRef}
      className={
        framed
          ? "relative space-y-2.5 rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)] p-5"
          : "relative space-y-2"
      }
    >
      {(heading || hasAnnotations) && (
        <div className="flex flex-wrap items-center justify-between gap-2">
          {heading ? (
            <div className="text-xs font-semibold text-[var(--nook-ink)]">
              {heading}
            </div>
          ) : (
            <span />
          )}
          {hasAnnotations && (
            <span className="text-[11px] text-[var(--nook-ink-subtle)]">
              {isPt
                ? "Passe o mouse ou toque nos trechos verdes para ver o comentário"
                : "Hover or tap any green edit for its note"}
            </span>
          )}
        </div>
      )}

      {paragraphSegments && paragraphSegments.length > 0 ? (
        <div className="divide-y divide-[var(--nook-border)]">
          {paragraphSegments.map((paraSegs, pIdx) => {
            const promptText = sectionPrompts?.[pIdx];
            return (
              <div
                key={pIdx}
                className={
                  pIdx === 0
                    ? paragraphSegments.length > 1
                      ? "space-y-2 pb-3.5"
                      : "space-y-2"
                    : pIdx === paragraphSegments.length - 1
                      ? "space-y-2 pt-3.5"
                      : "space-y-2 py-3.5"
                }
              >
                {promptText && (
                  <div
                    className={`border-l-2 border-[var(--nook-accent)]/45 pl-2.5 text-xs text-[var(--nook-ink-muted)] ${
                      isJp ? "leading-[1.9]" : "leading-relaxed"
                    }`}
                  >
                    {paragraphSegments.length > 1 && (
                      <span className="mr-1 font-mono text-[10.5px] text-[var(--nook-accent)]">
                        {pIdx + 1}.
                      </span>
                    )}
                    {isJp ? (
                      <RubyText text={promptText} studiedKanji={studiedKanji} showAll />
                    ) : (
                      promptText
                    )}
                  </div>
                )}
                <p
                  className={`whitespace-pre-wrap text-sm text-[var(--nook-ink)] ${
                    isJp ? "leading-[2.15]" : "leading-relaxed"
                  }`}
                >
                  {renderSegments(paraSegs)}
                </p>
              </div>
            );
          })}
        </div>
      ) : (
        <p
          className={`whitespace-pre-wrap text-sm text-[var(--nook-ink)] ${
            isJp ? "leading-[2.15]" : "leading-relaxed"
          }`}
        >
          {renderSegments(segments)}
        </p>
      )}

      {activeCorrection && popoverPos && (
        <div
          ref={popoverRef}
          role="dialog"
          aria-label={activeCategoryLabel}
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
              {activeCategoryLabel}
            </span>
            <button
              type="button"
              onClick={closePopover}
              aria-label={isPt ? "Fechar comentário" : "Close note"}
              className="-m-1 rounded-md p-1.5 text-[var(--nook-ink-subtle)] transition-colors hover:bg-[var(--nook-bg)] hover:text-[var(--nook-ink)]"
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
          {activeCorrection.note ? (() => {
            const noteBullets = splitEssayCorrectionNote(activeCorrection.note);
            if (noteBullets.length >= 2) {
              return (
                <ul
                  className={`mt-1.5 list-disc space-y-1 pl-4 text-[var(--nook-ink-muted)] ${
                    isJp ? "leading-[1.9]" : "leading-relaxed"
                  }`}
                >
                  {noteBullets.map((item, idx) => (
                    <li key={idx}>
                      {isJp ? <RubyText text={item} showAll /> : item}
                    </li>
                  ))}
                </ul>
              );
            }
            return (
              <p
                className={`mt-1.5 text-[var(--nook-ink-muted)] ${
                  isJp ? "leading-[2]" : "leading-relaxed"
                }`}
              >
                {isJp ? (
                  <RubyText text={activeCorrection.note} showAll />
                ) : (
                  activeCorrection.note
                )}
              </p>
            );
          })() : (
            <div className="mt-1.5 flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5">
              <span className="text-[var(--nook-ink-muted)] line-through">
                {isJp ? (
                  <RubyText text={activeCorrection.original} showAll />
                ) : (
                  activeCorrection.original
                )}
              </span>
              <span className="text-[var(--nook-ink-subtle)]">→</span>
              <span className="font-medium text-[var(--nook-accent)]">
                {isJp ? (
                  <RubyText text={activeCorrection.suggestion} showAll />
                ) : (
                  activeCorrection.suggestion
                )}
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
