"use client";

import { useEffect, useMemo, useRef } from "react";
import { RubyText } from "@/components/study/RubyText";
import type { MasteredJapaneseWords } from "@/lib/furigana";
import {
  findActiveWordIndex,
  formatSubtitleTimestamp,
  splitSubtitleCueTokens,
  type WatchSubtitleSize,
} from "@/lib/watch-subtitles";
import type { SubtitleCue } from "@/lib/youtube-captions";
import type { Language } from "@/types/nook";

export interface WatchSubtitleWordEvent {
  key: string;
  word: string;
  readingHint?: string;
  contextSentence: string;
  precedingText: string;
  element: HTMLElement;
}

interface WatchSubtitleLineProps {
  cue: SubtitleCue | null;
  cueIndex: number;
  nextCueStartSec?: number;
  currentTimeSec: number;
  language: Language;
  highlightEnabled: boolean;
  variant: "overlay" | "bar";
  isFullscreen?: boolean;
  subtitleSize?: WatchSubtitleSize;
  studiedKanji: Set<string>;
  masteredWords: MasteredJapaneseWords;
  emptyLabel: string;
  activeWordKey?: string | null;
  onWordHover?: (ev: WatchSubtitleWordEvent) => void;
  onWordHoverLeave?: () => void;
  onWordClick?: (ev: WatchSubtitleWordEvent) => void;
}

export function WatchSubtitleLine({
  cue,
  cueIndex,
  nextCueStartSec,
  currentTimeSec,
  language,
  highlightEnabled,
  variant,
  isFullscreen = false,
  subtitleSize = "md",
  studiedKanji,
  masteredWords,
  emptyLabel,
  activeWordKey = null,
  onWordHover,
  onWordHoverLeave,
  onWordClick,
}: WatchSubtitleLineProps) {
  const tokens = useMemo(
    () => (cue ? splitSubtitleCueTokens(cue, language) : []),
    [cue, language]
  );

  const activeWordIndex = useMemo(() => {
    if (!cue || !highlightEnabled) return -1;
    return findActiveWordIndex(cue, tokens, currentTimeSec, nextCueStartSec);
  }, [cue, currentTimeSec, highlightEnabled, nextCueStartSec, tokens]);

  if (!cue) {
    if (variant === "overlay") return null;
    return (
      <div className="flex min-h-[64px] items-center justify-center rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] px-3 py-2.5 text-center text-xs text-[var(--nook-ink-subtle)]">
        {emptyLabel}
      </div>
    );
  }

  const isOverlay = variant === "overlay";
  const sizeClass = isOverlay
    ? isFullscreen
      ? subtitleSize === "sm"
        ? "text-[clamp(1rem,2.1vw,1.35rem)]"
        : subtitleSize === "lg"
          ? "text-[clamp(1.35rem,3vw,2.05rem)]"
          : "text-[clamp(1.15rem,2.5vw,1.65rem)]"
      : subtitleSize === "sm"
        ? "text-sm"
        : subtitleSize === "lg"
          ? "text-lg"
          : "text-base"
    : subtitleSize === "sm"
      ? "text-sm"
      : subtitleSize === "lg"
        ? "text-[17px]"
        : "text-[15px]";

  const baseTextClass = isOverlay
    ? isFullscreen
      ? language === "JP"
        ? `${sizeClass} leading-[1.85] text-[#F2F3F5]`
        : `${sizeClass} leading-snug text-[#F2F3F5]`
      : language === "JP"
        ? `${sizeClass} leading-[1.95] text-[#F2F3F5]`
        : `${sizeClass} leading-snug text-[#F2F3F5]`
    : language === "JP"
      ? `${sizeClass} leading-[2.05] text-[var(--nook-ink)]`
      : `${sizeClass} leading-relaxed text-[var(--nook-ink)]`;

  const content = (
    <div className={`text-center font-medium ${baseTextClass}`}>
      {tokens.map((tok, idx) => {
        if (!tok.isWord) {
          return <span key={idx}>{tok.text}</span>;
        }
        const wordKey = `${variant}:${cueIndex}:${idx}`;
        const isSelected = activeWordKey === wordKey;
        const isCurrent = highlightEnabled && tok.wordIndex === activeWordIndex;
        const wordClass = isSelected
          ? isOverlay
            ? "bg-[#86B89A]/30 text-[#F2F3F5]"
            : "bg-[var(--nook-accent-soft)] text-[var(--nook-accent)]"
          : isCurrent
            ? isOverlay
              ? "text-[#9AD1B0] hover:bg-[#86B89A]/25"
              : "text-[var(--nook-accent)] hover:bg-[var(--nook-accent-soft)]"
            : isOverlay
              ? "hover:bg-[#86B89A]/25"
              : "hover:bg-[var(--nook-accent-soft)]";

        const buildEvent = (el: HTMLElement): WatchSubtitleWordEvent => ({
          key: wordKey,
          word: tok.cleanText,
          readingHint: tok.readingHint,
          contextSentence: cue.text,
          precedingText: tokens
            .slice(0, idx)
            .map((t) => t.cleanText || t.text)
            .join(""),
          element: el,
        });

        return (
          <button
            key={idx}
            type="button"
            onMouseEnter={(e) => {
              if (onWordHover) onWordHover(buildEvent(e.currentTarget));
            }}
            onMouseLeave={() => {
              if (onWordHoverLeave) onWordHoverLeave();
            }}
            onClick={(e) => {
              e.stopPropagation();
              if (onWordClick) onWordClick(buildEvent(e.currentTarget));
            }}
            className={`inline cursor-pointer rounded ${isFullscreen ? "px-1" : "px-0.5"} transition-colors duration-100 ${wordClass}`}
          >
            {language === "JP" ? (
              <RubyText
                text={tok.text}
                studiedKanji={studiedKanji}
                masteredWords={masteredWords}
              />
            ) : (
              tok.text
            )}
          </button>
        );
      })}
    </div>
  );

  if (isOverlay) {
    return (
      <div
        className={`pointer-events-auto bg-black/75 shadow-lg backdrop-blur-xs ${
          isFullscreen
            ? "max-w-[90%] rounded-2xl px-4 py-2 sm:px-5 sm:py-2.5"
            : "max-w-[90%] rounded-xl px-3.5 py-1.5"
        }`}
      >
        {content}
      </div>
    );
  }

  return (
    <div className="flex min-h-[68px] items-center justify-center rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] px-3.5 py-2.5">
      {content}
    </div>
  );
}

interface WatchSubtitleControlsProps {
  isPt: boolean;
  highlightEnabled: boolean;
  subtitleSize: WatchSubtitleSize;
  isFullscreen: boolean;
  onToggleHighlight: () => void;
  onCycleSubtitleSize: () => void;
  onToggleFullscreen: () => void;
}

export function WordHighlightIcon({ enabled }: { enabled: boolean }) {
  return (
    <svg
      className="h-4 w-4"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M7.5 14.5 12 4.5l4.5 10"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M9.2 11.2h5.6"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
      />
      <rect
        x="4"
        y="17.5"
        width="16"
        height="3.2"
        rx="1.6"
        fill="currentColor"
        opacity={enabled ? 1 : 0.32}
      />
    </svg>
  );
}

export function WatchPrevCueIcon() {
  return (
    <svg
      className="h-3.5 w-3.5"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <polygon points="19 20 9 12 19 4 19 20" />
      <line x1="5" y1="19" x2="5" y2="5" />
    </svg>
  );
}

export function WatchReplayCueIcon() {
  return (
    <svg
      className="h-3.5 w-3.5"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
      <path d="M3 3v5h5" />
    </svg>
  );
}

export function WatchControlTooltip({
  label,
  align = "left",
  placement = "top",
  overlay = false,
}: {
  label: string;
  align?: "left" | "right";
  placement?: "top" | "bottom";
  overlay?: boolean;
}) {
  const alignClass = align === "right" ? "right-0" : "left-0";
  const posClass = placement === "bottom" ? "top-full mt-1.5" : "bottom-full mb-1.5";
  const toneClass = overlay
    ? "border-white/15 bg-black/90 text-[#F2F3F5]"
    : "border-[var(--nook-border-strong)] bg-[var(--nook-surface)] text-[var(--nook-ink)]";
  return (
    <span
      role="tooltip"
      className={`pointer-events-none absolute ${posClass} ${alignClass} z-30 hidden whitespace-nowrap rounded-md border px-2 py-1 text-[11px] font-medium leading-none shadow-md opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100 [@media(hover:hover)]:block ${toneClass}`}
    >
      {label}
    </span>
  );
}

export function WatchSubtitleControls({
  isPt,
  highlightEnabled,
  subtitleSize,
  isFullscreen,
  onToggleHighlight,
  onCycleSubtitleSize,
  onToggleFullscreen,
}: WatchSubtitleControlsProps) {
  const highlightLabel = isPt
    ? highlightEnabled
      ? "Destacar palavra falada: Ativo"
      : "Destacar palavra falada: Desativado"
    : highlightEnabled
      ? "Highlight spoken word: On"
      : "Highlight spoken word: Off";
  const sizeLevel = subtitleSize === "sm" ? 1 : subtitleSize === "lg" ? 3 : 2;
  const sizeName =
    subtitleSize === "sm"
      ? isPt
        ? "Pequeno"
        : "Small"
      : subtitleSize === "lg"
        ? isPt
          ? "Grande"
          : "Large"
        : isPt
          ? "Médio"
          : "Medium";
  const sizeLabel = isPt
    ? `Tamanho da legenda: ${sizeName}`
    : `Subtitle size: ${sizeName}`;
  const fullscreenLabel = isFullscreen
    ? isPt
      ? "Sair da tela cheia"
      : "Exit fullscreen"
    : isPt
      ? "Tela cheia com legendas"
      : "Fullscreen with subtitles";

  return (
    <div className="flex items-center justify-between gap-2">
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          aria-pressed={highlightEnabled}
          aria-label={highlightLabel}
          onClick={onToggleHighlight}
          className={`group relative inline-flex h-8 w-8 items-center justify-center rounded-lg border transition-colors ${
            highlightEnabled
              ? "border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)] text-[var(--nook-accent)]"
              : "border-[var(--nook-border)] bg-[var(--nook-bg)] text-[var(--nook-ink-muted)] hover:border-[var(--nook-border-strong)] hover:text-[var(--nook-ink)]"
          }`}
        >
          <WordHighlightIcon enabled={highlightEnabled} />
          <WatchControlTooltip label={highlightLabel} align="left" />
        </button>

        <button
          type="button"
          aria-label={sizeLabel}
          onClick={onCycleSubtitleSize}
          className="group relative inline-flex h-8 w-8 flex-col items-center justify-center gap-0.5 rounded-lg border border-[var(--nook-border)] bg-[var(--nook-bg)] text-[var(--nook-ink)] transition-colors hover:border-[var(--nook-accent-border)] hover:text-[var(--nook-accent)]"
        >
          <span className="text-[11px] font-semibold leading-none tracking-tight" aria-hidden="true">
            Aa
          </span>
          <span className="flex items-center gap-0.5" aria-hidden="true">
            {[1, 2, 3].map((step) => (
              <span
                key={step}
                className={`h-1 w-1 rounded-full ${
                  step <= sizeLevel
                    ? "bg-[var(--nook-accent)]"
                    : "bg-[var(--nook-ink-muted)]/35"
                }`}
              />
            ))}
          </span>
          <WatchControlTooltip label={sizeLabel} align="left" />
        </button>
      </div>

      <button
        type="button"
        onClick={onToggleFullscreen}
        aria-label={fullscreenLabel}
        className="group relative inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--nook-border)] bg-[var(--nook-bg)] text-xs text-[var(--nook-ink)] transition-colors hover:border-[var(--nook-accent-border)] hover:text-[var(--nook-accent)]"
      >
        <svg
          className="h-3.5 w-3.5"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <polyline points="15 3 21 3 21 9" />
          <polyline points="9 21 3 21 3 15" />
          <line x1="21" y1="3" x2="14" y2="10" />
          <line x1="3" y1="21" x2="10" y2="14" />
        </svg>
        <WatchControlTooltip label={fullscreenLabel} align="right" />
      </button>
    </div>
  );
}

interface WatchSubtitleLinesListProps {
  cues: SubtitleCue[];
  activeCueIndex: number;
  language: Language;
  studiedKanji: Set<string>;
  masteredWords: MasteredJapaneseWords;
  onSelectCue: (cue: SubtitleCue, index: number) => void;
}

export function WatchSubtitleLinesList({
  cues,
  activeCueIndex,
  language,
  studiedKanji,
  masteredWords,
  onSelectCue,
}: WatchSubtitleLinesListProps) {
  const listRef = useRef<HTMLDivElement | null>(null);
  const manualScrollUntilRef = useRef<number>(0);

  const pauseAutoScroll = () => {
    manualScrollUntilRef.current = Date.now() + 5_000;
  };

  useEffect(() => {
    if (activeCueIndex < 0) return;
    if (Date.now() < manualScrollUntilRef.current) return;
    const container = listRef.current;
    if (!container) return;
    const row = container.children[activeCueIndex] as HTMLElement | undefined;
    if (!row) return;
    const targetTop =
      row.offsetTop - container.clientHeight / 2 + row.clientHeight / 2;
    container.scrollTo({
      top: Math.max(0, targetTop),
      behavior: "smooth",
    });
  }, [activeCueIndex]);

  if (cues.length === 0) return null;

  return (
    <div
      ref={listRef}
      onWheel={pauseAutoScroll}
      onTouchStart={pauseAutoScroll}
      className="max-h-[200px] overflow-y-auto rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] sm:max-h-[240px]"
    >
      {cues.map((cue, idx) => {
        const isCurrent = idx === activeCueIndex;
        const displayText = language === "JP" && cue.rubyText ? cue.rubyText : cue.text;
        return (
          <button
            key={`${cue.startSec}-${idx}`}
            type="button"
            onClick={() => onSelectCue(cue, idx)}
            className={`flex w-full items-start gap-2.5 border-t border-[var(--nook-border)] px-3 py-2 text-left transition-colors first:border-t-0 ${
              isCurrent
                ? "bg-[var(--nook-accent-soft)] text-[var(--nook-ink)]"
                : "text-[var(--nook-ink-muted)] hover:bg-[var(--nook-surface)] hover:text-[var(--nook-ink)]"
            }`}
          >
            <span className="w-9 shrink-0 pt-0.5 font-mono text-[11px] tabular-nums text-[var(--nook-ink-subtle)]">
              {formatSubtitleTimestamp(cue.startSec)}
            </span>
            <span
              className={`min-w-0 flex-1 text-xs sm:text-[13px] ${
                language === "JP" ? "leading-[1.95]" : "leading-snug"
              }`}
            >
              {language === "JP" ? (
                <RubyText
                  text={displayText}
                  studiedKanji={studiedKanji}
                  masteredWords={masteredWords}
                />
              ) : (
                displayText
              )}
            </span>
          </button>
        );
      })}
    </div>
  );
}
