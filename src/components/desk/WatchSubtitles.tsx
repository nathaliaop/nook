"use client";

import { useEffect, useMemo, useRef } from "react";
import { RubyText } from "@/components/study/RubyText";
import type { MasteredJapaneseWords } from "@/lib/furigana";
import {
  findActiveWordIndex,
  formatSubtitleTimestamp,
  splitSubtitleCueTokens,
} from "@/lib/watch-subtitles";
import type { CaptionTrackKind, SubtitleCue } from "@/lib/youtube-captions";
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
  const baseTextClass = isOverlay
    ? language === "JP"
      ? "text-lg leading-[1.95] text-[#F2F3F5]"
      : "text-lg leading-snug text-[#F2F3F5]"
    : language === "JP"
      ? "text-base leading-[2.05] text-[var(--nook-ink)]"
      : "text-base leading-relaxed text-[var(--nook-ink)]";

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
            className={`inline cursor-pointer rounded px-0.5 transition-colors duration-100 ${wordClass}`}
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
      <div className="pointer-events-auto max-w-[90%] rounded-xl bg-black/75 px-4 py-2 shadow-lg backdrop-blur-xs">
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
  playing: boolean;
  canStepPrev: boolean;
  canStepNext: boolean;
  subtitlesVisible: boolean;
  highlightEnabled: boolean;
  hoverPauseEnabled: boolean;
  isFullscreen: boolean;
  trackKind: CaptionTrackKind;
  transcribing: boolean;
  transcribePausedLowCredits: boolean;
  onPrevLine: () => void;
  onTogglePlay: () => void;
  onNextLine: () => void;
  onToggleSubtitles: () => void;
  onToggleHighlight: () => void;
  onToggleHoverPause: () => void;
  onToggleFullscreen: () => void;
  onRequestTranscribe: () => void;
}

export function WatchSubtitleControls({
  isPt,
  playing,
  canStepPrev,
  canStepNext,
  subtitlesVisible,
  highlightEnabled,
  hoverPauseEnabled,
  isFullscreen,
  trackKind,
  transcribing,
  transcribePausedLowCredits,
  onPrevLine,
  onTogglePlay,
  onNextLine,
  onToggleSubtitles,
  onToggleHighlight,
  onToggleHoverPause,
  onToggleFullscreen,
  onRequestTranscribe,
}: WatchSubtitleControlsProps) {
  const showManualNote = trackKind === "manual";

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={!canStepPrev}
            onClick={onPrevLine}
            title={isPt ? "Linha anterior" : "Previous line"}
            aria-label={isPt ? "Linha anterior" : "Previous line"}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--nook-border)] bg-[var(--nook-bg)] text-xs text-[var(--nook-ink)] transition-colors hover:border-[var(--nook-border-strong)] disabled:opacity-40"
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
              <polygon points="19 20 9 12 19 4 19 20" />
              <line x1="5" y1="19" x2="5" y2="5" />
            </svg>
          </button>

          <button
            type="button"
            onClick={onTogglePlay}
            title={playing ? (isPt ? "Pausar" : "Pause") : isPt ? "Reproduzir" : "Play"}
            aria-label={playing ? (isPt ? "Pausar" : "Pause") : isPt ? "Reproduzir" : "Play"}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--nook-border)] bg-[var(--nook-bg)] text-xs text-[var(--nook-ink)] transition-colors hover:border-[var(--nook-border-strong)]"
          >
            {playing ? (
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
                className="h-3.5 w-3.5"
                viewBox="0 0 24 24"
                fill="currentColor"
                aria-hidden="true"
              >
                <polygon points="6 4 20 12 6 20 6 4" />
              </svg>
            )}
          </button>

          <button
            type="button"
            disabled={!canStepNext}
            onClick={onNextLine}
            title={isPt ? "Próxima linha" : "Next line"}
            aria-label={isPt ? "Próxima linha" : "Next line"}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--nook-border)] bg-[var(--nook-bg)] text-xs text-[var(--nook-ink)] transition-colors hover:border-[var(--nook-border-strong)] disabled:opacity-40"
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
              <polygon points="5 4 15 12 5 20 5 4" />
              <line x1="19" y1="5" x2="19" y2="19" />
            </svg>
          </button>

          <button
            type="button"
            onClick={onToggleFullscreen}
            title={
              isFullscreen
                ? isPt
                  ? "Sair da tela cheia"
                  : "Exit fullscreen"
                : isPt
                  ? "Tela cheia com legendas"
                  : "Fullscreen with subtitles"
            }
            aria-label={
              isFullscreen
                ? isPt
                  ? "Sair da tela cheia"
                  : "Exit fullscreen"
                : isPt
                  ? "Tela cheia com legendas"
                  : "Fullscreen with subtitles"
            }
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--nook-border)] bg-[var(--nook-bg)] text-xs text-[var(--nook-ink)] transition-colors hover:border-[var(--nook-accent-border)] hover:text-[var(--nook-accent)]"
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
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            aria-pressed={subtitlesVisible}
            onClick={onToggleSubtitles}
            className={`rounded-lg border px-2.5 py-1 text-[11px] font-medium transition-colors ${
              subtitlesVisible
                ? "border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)] text-[var(--nook-accent)]"
                : "border-[var(--nook-border)] bg-[var(--nook-bg)] text-[var(--nook-ink-muted)] hover:text-[var(--nook-ink)]"
            }`}
          >
            {isPt ? "Legendas" : "Subtitles"}
          </button>

          <button
            type="button"
            aria-pressed={highlightEnabled}
            onClick={onToggleHighlight}
            className={`rounded-lg border px-2.5 py-1 text-[11px] font-medium transition-colors ${
              highlightEnabled
                ? "border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)] text-[var(--nook-accent)]"
                : "border-[var(--nook-border)] bg-[var(--nook-bg)] text-[var(--nook-ink-muted)] hover:text-[var(--nook-ink)]"
            }`}
          >
            {isPt ? "Destacar palavra" : "Word highlight"}
          </button>

          <button
            type="button"
            aria-pressed={hoverPauseEnabled}
            onClick={onToggleHoverPause}
            className={`hidden rounded-lg border px-2.5 py-1 text-[11px] font-medium transition-colors sm:inline-flex ${
              hoverPauseEnabled
                ? "border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)] text-[var(--nook-accent)]"
                : "border-[var(--nook-border)] bg-[var(--nook-bg)] text-[var(--nook-ink-muted)] hover:text-[var(--nook-ink)]"
            }`}
          >
            {isPt ? "Pausar ao passar" : "Pause on hover"}
          </button>
        </div>
      </div>

      {showManualNote && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] px-3 py-2 text-[11.5px] text-[var(--nook-ink-muted)]">
          <span>
            {transcribePausedLowCredits
              ? isPt
                ? "Transcrição pausada por falta de créditos mensais. Usando legendas enviadas."
                : "Transcribe is paused due to low monthly credits. Using uploaded captions."
              : isPt
                ? "Estas legendas podem não bater palavra por palavra com o áudio."
                : "These captions may not match the audio word for word."}
          </span>
          {!transcribePausedLowCredits && (
            <button
              type="button"
              disabled={transcribing}
              onClick={onRequestTranscribe}
              className="shrink-0 rounded-lg border border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)] px-2.5 py-1 text-[11px] font-medium text-[var(--nook-accent)] transition-opacity hover:opacity-90 disabled:opacity-50"
            >
              {transcribing
                ? isPt
                  ? "Transcrevendo..."
                  : "Transcribing..."
                : isPt
                  ? "Transcrever áudio"
                  : "Transcribe audio"}
            </button>
          )}
        </div>
      )}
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
