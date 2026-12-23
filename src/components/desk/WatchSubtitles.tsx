"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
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
    ? "Destacar palavra falada"
    : "Highlight spoken word";
  const sizeLevel = subtitleSize === "sm" ? 1 : subtitleSize === "lg" ? 3 : 2;
  const sizeLabel = isPt ? "Tamanho da legenda" : "Subtitle size";
  const fullscreenLabel = isFullscreen
    ? isPt
      ? "Sair da tela cheia"
      : "Exit fullscreen"
    : isPt
      ? "Entrar na tela cheia"
      : "Enter fullscreen";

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

interface WatchPlayerBarProps {
  variant: "docked" | "fullscreen";
  visible?: boolean;
  isPt: boolean;
  isPlaying: boolean;
  currentTimeSec: number;
  durationSec: number;
  hasCues: boolean;
  highlightEnabled: boolean;
  subtitleSize: WatchSubtitleSize;
  isFullscreen: boolean;
  onTogglePlay: () => void;
  onPrevCue: () => void;
  onReplayCue: () => void;
  onSeek: (sec: number) => void;
  onScrubStateChange?: (scrubbing: boolean) => void;
  onToggleHighlight: () => void;
  onCycleSubtitleSize: () => void;
  onToggleFullscreen: () => void;
  onInteract?: () => void;
}

export function WatchPlayerBar({
  variant,
  visible = true,
  isPt,
  isPlaying,
  currentTimeSec,
  durationSec,
  hasCues,
  highlightEnabled,
  subtitleSize,
  isFullscreen,
  onTogglePlay,
  onPrevCue,
  onReplayCue,
  onSeek,
  onScrubStateChange,
  onToggleHighlight,
  onCycleSubtitleSize,
  onToggleFullscreen,
  onInteract,
}: WatchPlayerBarProps) {
  const [dragSec, setDragSec] = useState<number | null>(null);
  const draggingRef = useRef(false);
  const latestDragSecRef = useRef(0);
  const onSeekRef = useRef(onSeek);
  const onScrubStateChangeRef = useRef(onScrubStateChange);

  useEffect(() => {
    onSeekRef.current = onSeek;
    onScrubStateChangeRef.current = onScrubStateChange;
  }, [onSeek, onScrubStateChange]);

  const finishScrub = useCallback(() => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    onScrubStateChangeRef.current?.(false);
    const target = latestDragSecRef.current;
    setDragSec(null);
    onSeekRef.current(target);
  }, []);

  useEffect(() => {
    if (dragSec === null) return;
    const onGlobalEnd = () => finishScrub();
    window.addEventListener("pointerup", onGlobalEnd);
    window.addEventListener("pointercancel", onGlobalEnd);
    window.addEventListener("blur", onGlobalEnd);
    return () => {
      window.removeEventListener("pointerup", onGlobalEnd);
      window.removeEventListener("pointercancel", onGlobalEnd);
      window.removeEventListener("blur", onGlobalEnd);
    };
  }, [dragSec, finishScrub]);

  useEffect(() => {
    return () => {
      if (draggingRef.current) {
        draggingRef.current = false;
        onScrubStateChangeRef.current?.(false);
      }
    };
  }, []);

  const isOverlay = variant === "fullscreen";
  const safeDuration =
    Number.isFinite(durationSec) && durationSec > 0 ? durationSec : 0;
  const clampedCurrent = Math.max(
    0,
    safeDuration > 0 ? Math.min(safeDuration, currentTimeSec) : currentTimeSec
  );
  const displayedSec = dragSec !== null ? dragSec : clampedCurrent;
  const pct =
    safeDuration > 0
      ? Math.max(0, Math.min(100, (displayedSec / safeDuration) * 100))
      : 0;

  const playLabel = isPlaying
    ? isPt
      ? "Pausar"
      : "Pause"
    : isPt
      ? "Reproduzir"
      : "Play";
  const prevLabel = isPt ? "Legenda anterior" : "Previous line";
  const replayLabel = isPt ? "Repetir legenda" : "Replay line";
  const highlightLabel = isPt
    ? "Destacar palavra falada"
    : "Highlight spoken word";
  const sizeLabel = isPt ? "Tamanho da legenda" : "Subtitle size";
  const fullscreenLabel = isFullscreen
    ? isPt
      ? "Sair da tela cheia"
      : "Exit fullscreen"
    : isPt
      ? "Entrar na tela cheia"
      : "Enter fullscreen";
  const sizeLevel = subtitleSize === "sm" ? 1 : subtitleSize === "lg" ? 3 : 2;

  const secondaryBtnClass = isOverlay
    ? "group relative inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-white/15 bg-black/65 text-white/90 backdrop-blur-xs transition-colors hover:border-[#86B89A]/60 hover:text-[#86B89A] min-[390px]:h-8 min-[390px]:w-8"
    : "group relative inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[var(--nook-border)] bg-[var(--nook-bg)] text-[var(--nook-ink)] transition-colors hover:border-[var(--nook-accent-border)] hover:text-[var(--nook-accent)]";

  const highlightBtnClass = highlightEnabled
    ? isOverlay
      ? "group relative inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[#86B89A]/50 bg-[#86B89A]/20 text-[#86B89A] backdrop-blur-xs transition-colors min-[390px]:h-8 min-[390px]:w-8"
      : "group relative inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)] text-[var(--nook-accent)] transition-colors"
    : isOverlay
      ? "group relative inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-white/15 bg-black/65 text-white/75 backdrop-blur-xs transition-colors hover:border-[#86B89A]/60 hover:text-white min-[390px]:h-8 min-[390px]:w-8"
      : "group relative inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[var(--nook-border)] bg-[var(--nook-bg)] text-[var(--nook-ink-muted)] transition-colors hover:border-[var(--nook-border-strong)] hover:text-[var(--nook-ink)]";

  const playBtnClass = isOverlay
    ? "group relative inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#86B89A] text-[#121315] transition-opacity hover:opacity-90 min-[390px]:h-8 min-[390px]:w-8"
    : "group relative inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[var(--nook-accent)] text-[var(--nook-accent-ink)] transition-opacity hover:opacity-90";

  return (
    <div
      onPointerMove={(e) => {
        if (e.pointerType === "mouse") onInteract?.();
      }}
      onPointerDown={onInteract}
      className={
        isOverlay
          ? `absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-black/92 via-black/75 to-transparent px-2.5 pt-6 pb-[max(0.75rem,env(safe-area-inset-bottom))] transition-opacity duration-200 min-[390px]:px-4 sm:px-5 ${
              visible
                ? "opacity-100"
                : "pointer-events-none opacity-0"
            }`
          : "border-t border-[var(--nook-border)] bg-[var(--nook-surface-muted,var(--nook-surface))] px-3.5 pt-1.5 pb-2.5 sm:px-4"
      }
    >
      <div className="space-y-1.5">
        {/* Nook sage scrubber */}
        <div className="flex items-center">
          <input
            type="range"
            min={0}
            max={safeDuration > 0 ? Math.ceil(safeDuration) : 100}
            step={0.5}
            value={safeDuration > 0 ? displayedSec : 0}
            disabled={safeDuration <= 0}
            aria-label={isPt ? "Linha do tempo do vídeo" : "Video timeline"}
            style={{ ["--nook-audio-pct" as string]: `${pct}%` }}
            onPointerDown={(e) => {
              try {
                e.currentTarget.setPointerCapture(e.pointerId);
              } catch {
                // Ignore if pointer capture is unsupported
              }
              draggingRef.current = true;
              latestDragSecRef.current = displayedSec;
              setDragSec(displayedSec);
              onScrubStateChange?.(true);
              onInteract?.();
            }}
            onChange={(e) => {
              const next = Number(e.target.value);
              latestDragSecRef.current = next;
              onInteract?.();
              if (draggingRef.current) {
                setDragSec(next);
              } else {
                onSeek(next);
              }
            }}
            onPointerUp={finishScrub}
            onPointerCancel={finishScrub}
            onLostPointerCapture={finishScrub}
            className={`nook-audio-range w-full disabled:cursor-default disabled:opacity-45 ${
              isOverlay ? "nook-audio-range-overlay" : ""
            }`}
          />
        </div>

        {/* Controls row */}
        <div className="flex items-center justify-between gap-1.5 min-[390px]:gap-2">
          <div className="flex min-w-0 flex-1 items-center gap-1 min-[390px]:gap-1.5 sm:flex-initial">
            <button
              type="button"
              onClick={() => {
                onInteract?.();
                onTogglePlay();
              }}
              aria-label={playLabel}
              className={playBtnClass}
            >
              {isPlaying ? (
                <svg
                  className="h-3.5 w-3.5"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <rect x="6" y="4" width="4" height="16" rx="1" />
                  <rect x="14" y="4" width="4" height="16" rx="1" />
                </svg>
              ) : (
                <svg
                  className="ml-0.5 h-3.5 w-3.5"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <polygon points="6 4 20 12 6 20 6 4" />
                </svg>
              )}
              <WatchControlTooltip
                label={playLabel}
                align="left"
                overlay={isOverlay}
              />
            </button>

            {hasCues && (
              <>
                <button
                  type="button"
                  onClick={() => {
                    onInteract?.();
                    onPrevCue();
                  }}
                  aria-label={prevLabel}
                  className={secondaryBtnClass}
                >
                  <WatchPrevCueIcon />
                  <WatchControlTooltip
                    label={prevLabel}
                    align="left"
                    overlay={isOverlay}
                  />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onInteract?.();
                    onReplayCue();
                  }}
                  aria-label={replayLabel}
                  className={secondaryBtnClass}
                >
                  <WatchReplayCueIcon />
                  <WatchControlTooltip
                    label={replayLabel}
                    align="left"
                    overlay={isOverlay}
                  />
                </button>
              </>
            )}

            <span
              className={`whitespace-nowrap font-mono tabular-nums ${
                isOverlay
                  ? "ml-0.5 text-[11px] text-white/85 min-[390px]:ml-1.5 min-[390px]:text-xs"
                  : "ml-auto text-xs text-[var(--nook-ink-muted)] sm:ml-1.5"
              }`}
            >
              {formatSubtitleTimestamp(displayedSec)}
              {safeDuration > 0 ? ` / ${formatSubtitleTimestamp(safeDuration)}` : ""}
            </span>
          </div>

          <div
            className={
              isOverlay
                ? "flex shrink-0 items-center gap-1 min-[390px]:gap-1.5"
                : "hidden shrink-0 items-center gap-1.5 sm:flex"
            }
          >
            <button
              type="button"
              aria-pressed={highlightEnabled}
              aria-label={highlightLabel}
              onClick={() => {
                onInteract?.();
                onToggleHighlight();
              }}
              className={highlightBtnClass}
            >
              <WordHighlightIcon enabled={highlightEnabled} />
              <WatchControlTooltip
                label={highlightLabel}
                align="right"
                overlay={isOverlay}
              />
            </button>

            <button
              type="button"
              aria-label={sizeLabel}
              onClick={() => {
                onInteract?.();
                onCycleSubtitleSize();
              }}
              className={`${secondaryBtnClass} flex-col gap-0.5`}
            >
              <span
                className="text-[11px] font-semibold leading-none tracking-tight"
                aria-hidden="true"
              >
                Aa
              </span>
              <span className="flex items-center gap-0.5" aria-hidden="true">
                {[1, 2, 3].map((step) => (
                  <span
                    key={step}
                    className={`h-1 w-1 rounded-full ${
                      step <= sizeLevel
                        ? isOverlay
                          ? "bg-[#86B89A]"
                          : "bg-[var(--nook-accent)]"
                        : isOverlay
                          ? "bg-white/35"
                          : "bg-[var(--nook-ink-muted)]/35"
                    }`}
                  />
                ))}
              </span>
              <WatchControlTooltip
                label={sizeLabel}
                align="right"
                overlay={isOverlay}
              />
            </button>

            <button
              type="button"
              onClick={() => {
                onInteract?.();
                onToggleFullscreen();
              }}
              aria-label={fullscreenLabel}
              className={secondaryBtnClass}
            >
              {isFullscreen ? (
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
                  <polyline points="4 14 10 14 10 20" />
                  <polyline points="20 10 14 10 14 4" />
                  <line x1="14" y1="10" x2="21" y2="3" />
                  <line x1="3" y1="21" x2="10" y2="14" />
                </svg>
              ) : (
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
              )}
              <WatchControlTooltip
                label={fullscreenLabel}
                align="right"
                overlay={isOverlay}
              />
            </button>
          </div>
        </div>
      </div>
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
