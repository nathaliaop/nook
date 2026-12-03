"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useMessages } from "@/i18n/useMessages";
import {
  getEssayCategoryLabel,
  resolveEssayCorrectionCategory,
  segmentEssayWithCorrections,
} from "@/lib/essay-annotations";
import type { EssayCorrection } from "@/types/nook";

interface PopoverPosition {
  left: number;
  top: number;
  width: number;
  placement: "below" | "above";
  arrowLeft: number;
}

export function AnnotatedEssayText({
  essayText,
  corrections,
  heading,
  framed = false,
}: {
  essayText: string;
  corrections: EssayCorrection[];
  heading?: string;
  framed?: boolean;
}) {
  const { locale } = useMessages();
  const isPt = locale === "pt";

  const containerRef = useRef<HTMLDivElement | null>(null);
  const popoverRef = useRef<HTMLDivElement | null>(null);

  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [popoverPos, setPopoverPos] = useState<PopoverPosition | null>(null);

  const segments = useMemo(
    () => segmentEssayWithCorrections(essayText, corrections),
    [essayText, corrections]
  );

  const hasAnnotations = useMemo(
    () => segments.some((seg) => seg.correctionIndex !== undefined),
    [segments]
  );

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
      setActiveIndex(null);
      setPopoverPos(null);
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setActiveIndex(null);
        setPopoverPos(null);
      }
    };

    const handleResize = () => {
      setActiveIndex(null);
      setPopoverPos(null);
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    window.addEventListener("resize", handleResize);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("resize", handleResize);
    };
  }, [activeIndex]);

  const handleSpanClick = (
    correctionIndex: number,
    buttonEl: HTMLButtonElement
  ) => {
    if (activeIndex === correctionIndex) {
      setActiveIndex(null);
      setPopoverPos(null);
      return;
    }

    const containerEl = containerRef.current;
    if (!containerEl) {
      setActiveIndex(correctionIndex);
      return;
    }

    const containerRect = containerEl.getBoundingClientRect();
    const btnRect = buttonEl.getBoundingClientRect();

    const width = Math.min(312, Math.max(220, containerRect.width - 8));
    const centerX = btnRect.left - containerRect.left + btnRect.width / 2;
    const left = Math.max(
      4,
      Math.min(containerRect.width - width - 4, centerX - width / 2)
    );
    const arrowLeft = Math.max(16, Math.min(width - 16, centerX - left));

    const spaceBelow = window.innerHeight - btnRect.bottom;
    const placeAbove = spaceBelow < 185 && btnRect.top > 190;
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
  };

  const activeCorrection =
    activeIndex !== null && activeIndex >= 0 && activeIndex < corrections.length
      ? corrections[activeIndex]
      : null;

  const activeCategory = activeCorrection
    ? resolveEssayCorrectionCategory(activeCorrection)
    : null;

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
                ? "Toque em um trecho sublinhado para ver a nota"
                : "Tap an underlined passage to see its note"}
            </span>
          )}
        </div>
      )}

      <p className="whitespace-pre-wrap text-sm leading-relaxed text-[var(--nook-ink)]">
        {segments.map((seg, idx) => {
          if (seg.correctionIndex === undefined) {
            return <span key={idx}>{seg.text}</span>;
          }
          const corrIdx = seg.correctionIndex;
          const isOpen = activeIndex === corrIdx;
          return (
            <button
              key={idx}
              type="button"
              data-essay-annotation="true"
              aria-expanded={isOpen}
              onClick={(e) => handleSpanClick(corrIdx, e.currentTarget)}
              className={`inline cursor-pointer rounded-sm text-left text-inherit underline decoration-dotted decoration-[var(--nook-accent)] decoration-2 underline-offset-4 transition-colors hover:bg-[var(--nook-accent-soft)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--nook-accent)] ${
                isOpen ? "bg-[var(--nook-accent-soft)]" : ""
              }`}
            >
              {seg.text}
            </button>
          );
        })}
      </p>

      {activeCorrection && activeCategory && popoverPos && (
        <div
          ref={popoverRef}
          role="dialog"
          aria-label={getEssayCategoryLabel(activeCategory, locale)}
          style={{
            left: `${popoverPos.left}px`,
            top: `${popoverPos.top}px`,
            width: `${popoverPos.width}px`,
            transform:
              popoverPos.placement === "above" ? "translateY(-100%)" : undefined,
          }}
          className="absolute z-30 rounded-xl border border-[var(--nook-accent-border)] bg-[var(--nook-surface)] p-3.5 text-xs shadow-lg"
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
              onClick={() => {
                setActiveIndex(null);
                setPopoverPos(null);
              }}
              aria-label={isPt ? "Fechar nota" : "Close note"}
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
          <div className="mt-2 text-[var(--nook-ink-muted)] line-through">
            {activeCorrection.original}
          </div>
          <div className="mt-0.5 font-medium text-[var(--nook-accent)]">
            → {activeCorrection.suggestion}
          </div>
          {activeCorrection.note && (
            <p className="mt-1.5 leading-relaxed text-[var(--nook-ink-muted)]">
              {activeCorrection.note}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
