"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";

interface NookAudioClipPlayerProps {
  src: string;
  fallbackDurationSec: number;
  clipLabel?: string;
  isActive: boolean;
  onActivate: () => void;
  onDeactivate: () => void;
  playLabel: string;
  pauseLabel: string;
  seekLabel: string;
}

function formatClock(sec: number): string {
  const safe = Math.max(0, Math.round(Number.isFinite(sec) ? sec : 0));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

export function NookAudioClipPlayer({
  src,
  fallbackDurationSec,
  clipLabel,
  isActive,
  onActivate,
  onDeactivate,
  playLabel,
  pauseLabel,
  seekLabel,
}: NookAudioClipPlayerProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(() => Math.max(1, fallbackDurationSec));

  useEffect(() => {
    setDuration((prev) => (prev > 0 ? prev : Math.max(1, fallbackDurationSec)));
  }, [fallbackDurationSec]);

  useEffect(() => {
    if (!isActive && audioRef.current && !audioRef.current.paused) {
      audioRef.current.pause();
    }
  }, [isActive]);

  useEffect(() => {
    if (!playing) return;
    let rafId = 0;
    const tick = () => {
      const el = audioRef.current;
      if (el) {
        setCurrentTime(el.currentTime);
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [playing]);

  const handleTogglePlay = () => {
    const el = audioRef.current;
    if (!el) return;
    if (!el.paused) {
      el.pause();
      return;
    }
    if (duration > 0 && el.currentTime >= duration - 0.15) {
      el.currentTime = 0;
      setCurrentTime(0);
    }
    onActivate();
    const playPromise = el.play();
    if (playPromise && typeof playPromise.catch === "function") {
      playPromise.catch(() => {
        setPlaying(false);
        onDeactivate();
      });
    }
  };

  const handleSeek = (nextSec: number) => {
    const clamped = Math.max(0, Math.min(duration, nextSec));
    setCurrentTime(clamped);
    if (audioRef.current) {
      audioRef.current.currentTime = clamped;
    }
  };

  const pct = duration > 0 ? Math.min(100, Math.max(0, (currentTime / duration) * 100)) : 0;
  const rangeStyle = { "--nook-audio-pct": `${pct}%` } as CSSProperties;

  return (
    <div
      className={`flex items-center gap-2.5 rounded-xl border bg-[var(--nook-surface)] px-2.5 py-1.5 transition-colors ${
        playing ? "border-[var(--nook-accent-border)]" : "border-[var(--nook-border)]"
      }`}
    >
      <audio
        ref={audioRef}
        src={src}
        preload="metadata"
        onLoadedMetadata={(e) => {
          const d = e.currentTarget.duration;
          if (Number.isFinite(d) && d > 0) setDuration(d);
        }}
        onDurationChange={(e) => {
          const d = e.currentTarget.duration;
          if (Number.isFinite(d) && d > 0) setDuration(d);
        }}
        onTimeUpdate={(e) => {
          setCurrentTime(e.currentTarget.currentTime);
        }}
        onPlay={() => {
          setPlaying(true);
        }}
        onPause={() => {
          setPlaying(false);
          onDeactivate();
        }}
        onEnded={() => {
          setPlaying(false);
          setCurrentTime(0);
          if (audioRef.current) {
            audioRef.current.currentTime = 0;
          }
          onDeactivate();
        }}
      />

      <button
        type="button"
        onClick={handleTogglePlay}
        aria-label={playing ? pauseLabel : playLabel}
        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-all active:scale-95 ${
          playing
            ? "bg-[var(--nook-accent)] text-[var(--nook-accent-ink)]"
            : "bg-[var(--nook-accent-soft)] text-[var(--nook-accent)] hover:bg-[var(--nook-accent)] hover:text-[var(--nook-accent-ink)]"
        }`}
      >
        {playing ? (
          <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <rect x="6" y="4" width="4" height="16" rx="1" />
            <rect x="14" y="4" width="4" height="16" rx="1" />
          </svg>
        ) : (
          <svg
            className="h-3.5 w-3.5 translate-x-[0.5px]"
            viewBox="0 0 24 24"
            fill="currentColor"
            aria-hidden="true"
          >
            <polygon points="6 4 20 12 6 20 6 4" />
          </svg>
        )}
      </button>

      {clipLabel && (
        <span
          className={`w-5 shrink-0 text-center text-xs font-semibold tabular-nums ${
            playing ? "text-[var(--nook-accent)]" : "text-[var(--nook-ink-subtle)]"
          }`}
        >
          {clipLabel}
        </span>
      )}

      <input
        type="range"
        min={0}
        max={duration}
        step={0.1}
        value={Math.min(duration, currentTime)}
        onChange={(e) => handleSeek(Number(e.target.value))}
        aria-label={seekLabel}
        style={rangeStyle}
        className="nook-audio-range min-w-0 flex-1"
      />

      <span className="shrink-0 font-mono text-[11px] tabular-nums text-[var(--nook-ink-muted)]">
        {`${formatClock(currentTime)} / ${formatClock(duration)}`}
      </span>
    </div>
  );
}
