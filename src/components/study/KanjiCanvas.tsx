"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  KANJI_GEOMETRIES,
  resolveKanjiGrade,
  validateKanjiFreestyle,
  type Point,
} from "@/lib/kanjivg";
import { useMessages } from "@/i18n/useMessages";
import type { KanjiPayload } from "@/types/nook";

const CANVAS_SIZE = 380;

interface KanjiCanvasProps {
  payload: KanjiPayload;
  autoGuided: boolean;
  onGrade: (isRight: boolean, customMsg?: string) => void;
  onOpenAsk?: () => void;
  askOpen?: boolean;
}

export function KanjiCanvas({
  payload,
  autoGuided,
  onGrade,
  onOpenAsk,
  askOpen = false,
}: KanjiCanvasProps) {
  const { t, locale } = useMessages();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const activePointerIdRef = useRef<number | null>(null);
  const [mode, setMode] = useState<"freestyle" | "guided">("freestyle");
  const [strokes, setStrokes] = useState<Point[][]>([]);
  const [drawing, setDrawing] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [freestyleChecked, setFreestyleChecked] = useState(false);
  const [freestylePassed, setFreestylePassed] = useState(false);
  const [themeRevision, setThemeRevision] = useState(0);

  const redraw = (currentStrokes: Point[][], currentMode: "freestyle" | "guided") => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const styles = getComputedStyle(document.documentElement);
    const gridColor = styles.getPropertyValue("--nook-canvas-grid").trim() || "rgba(255,255,255,0.08)";
    const ghostColor = styles.getPropertyValue("--nook-ghost").trim() || "rgba(134,184,154,0.3)";
    const accentColor = styles.getPropertyValue("--nook-accent").trim() || "#86B89A";
    const strokeColor = styles.getPropertyValue("--nook-stroke").trim() || "#F2F3F5";

    ctx.clearRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);

    // Subtle crosshair guides
    ctx.save();
    ctx.strokeStyle = gridColor;
    ctx.setLineDash([5, 5]);
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(CANVAS_SIZE / 2, 0);
    ctx.lineTo(CANVAS_SIZE / 2, CANVAS_SIZE);
    ctx.moveTo(0, CANVAS_SIZE / 2);
    ctx.lineTo(CANVAS_SIZE, CANVAS_SIZE / 2);
    ctx.stroke();
    ctx.restore();

    // Guided ghost paths & directional numbering
    if (currentMode === "guided") {
      const geom = KANJI_GEOMETRIES[payload.targetKanji];
      if (geom) {
        ctx.save();
        ctx.strokeStyle = ghostColor;
        ctx.lineWidth = 14;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        for (const s of geom.strokes) {
          ctx.beginPath();
          s.points.forEach((pt, idx) => {
            const x = pt.x * CANVAS_SIZE;
            const y = pt.y * CANVAS_SIZE;
            if (idx === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          });
          ctx.stroke();
        }
        ctx.fillStyle = accentColor;
        ctx.font = "600 14px sans-serif";
        for (const s of geom.strokes) {
          const start = s.points[0];
          ctx.fillText(s.guideLabel, start.x * CANVAS_SIZE + 6, start.y * CANVAS_SIZE - 6);
        }
        ctx.restore();
      }
    }

    // Render user strokes (including single-tap dot strokes like 丶 / top of 主)
    ctx.save();
    ctx.strokeStyle = strokeColor;
    ctx.fillStyle = strokeColor;
    ctx.lineWidth = 8.5;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    for (const s of currentStrokes) {
      if (s.length === 0) continue;
      if (s.length === 1) {
        ctx.beginPath();
        ctx.arc(s[0].x, s[0].y, 4.25, 0, Math.PI * 2);
        ctx.fill();
        continue;
      }
      ctx.beginPath();
      ctx.moveTo(s[0].x, s[0].y);
      for (let i = 1; i < s.length; i++) {
        ctx.lineTo(s[i].x, s[i].y);
      }
      ctx.stroke();
    }
    ctx.restore();
  };

  useEffect(() => {
    if (typeof MutationObserver === "undefined") return;
    const observer = new MutationObserver(() => {
      setThemeRevision((r) => r + 1);
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    redraw(strokes, mode);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [strokes, mode, payload.targetKanji, themeRevision]);

  const getPos = (e: React.PointerEvent<HTMLCanvasElement>): Point => {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * CANVAS_SIZE,
      y: ((e.clientY - rect.top) / rect.height) * CANVAS_SIZE,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    // Ignore secondary touches / palm rests while an active stroke is in progress
    if (activePointerIdRef.current !== null) return;
    activePointerIdRef.current = e.pointerId;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore synthetic events without pointer capture
    }
    const p = getPos(e);
    setDrawing(true);
    setFeedback(null);
    setFreestyleChecked(false);
    setStrokes((prev) => [...prev, [p]]);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawing || activePointerIdRef.current !== e.pointerId) return;
    const p = getPos(e);
    setStrokes((prev) => {
      if (prev.length === 0) return prev;
      const copy = [...prev];
      copy[copy.length - 1] = [...copy[copy.length - 1], p];
      return copy;
    });
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (activePointerIdRef.current !== e.pointerId) return;
    activePointerIdRef.current = null;
    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // Ignore release errors
    }
    setDrawing(false);
  };

  const clearCanvas = () => {
    setStrokes([]);
    setFeedback(null);
    setFreestyleChecked(false);
    setFreestylePassed(false);
  };

  const undoLastStroke = () => {
    setStrokes((prev) => prev.slice(0, -1));
    setFeedback(null);
    setFreestyleChecked(false);
    setFreestylePassed(false);
  };

  const checkFreestyle = () => {
    const res = validateKanjiFreestyle(payload.targetKanji, strokes, CANVAS_SIZE);
    setFreestyleChecked(true);
    if (res.passed) {
      setFreestylePassed(true);
      setFeedback(
        locale === "pt"
          ? "Traçado limpo — ordem e direção verificadas."
          : "Clean match — stroke order & direction verified."
      );
    } else {
      setFreestylePassed(false);
      setFeedback(
        locale === "pt"
          ? "A ordem dos traços não bateu — tente de novo ou ative o guia."
          : (res.reason ?? "Stroke order didn’t match.")
      );
      if (autoGuided) {
        setMode("guided");
        setStrokes([]);
        setFreestyleChecked(false);
      }
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div className="flex items-baseline gap-2.5">
          <span className="text-2xl font-semibold text-[var(--nook-ink)] sm:text-3xl">
            {payload.promptKana}
          </span>
          <span className="text-sm text-[var(--nook-ink-muted)]">· {payload.promptMeaning}</span>
        </div>

        <button
          type="button"
          disabled={strokes.length === 0}
          onClick={clearCanvas}
          className="rounded-lg border border-[var(--nook-border)] bg-[var(--nook-bg)] px-2.5 py-1 text-xs text-[var(--nook-ink-muted)] transition-colors hover:text-[var(--nook-ink)] disabled:cursor-not-allowed disabled:opacity-40"
        >
          {t.common.clear}
        </button>
      </div>

      <div className="flex flex-col items-center gap-3">
        <div className="aspect-square w-full max-w-[380px] overflow-hidden rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-bg)] sm:max-w-[420px]">
          <canvas
            ref={canvasRef}
            width={CANVAS_SIZE}
            height={CANVAS_SIZE}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            onLostPointerCapture={handlePointerUp}
            className="block h-full w-full touch-none cursor-crosshair"
          />
        </div>
        <div className="grid w-full grid-cols-3 items-center">
          <button
            type="button"
            disabled={strokes.length === 0}
            onClick={undoLastStroke}
            aria-label={t.common.undo}
            title={t.common.undo}
            className="justify-self-start inline-flex items-center justify-center rounded-lg p-2 -ml-1 text-[var(--nook-ink-muted)] transition-colors hover:bg-[var(--nook-surface-2)] hover:text-[var(--nook-ink)] disabled:cursor-not-allowed disabled:opacity-35"
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M9 14 4 9l5-5" />
              <path d="M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5a5.5 5.5 0 0 1-5.5 5.5H11" />
            </svg>
          </button>
          <button
            type="button"
            onClick={() => {
              setMode(mode === "guided" ? "freestyle" : "guided");
              setStrokes([]);
              setFreestyleChecked(false);
              setFreestylePassed(false);
            }}
            className={`justify-self-center rounded-lg border px-2.5 py-1 text-xs transition-colors ${
              mode === "guided"
                ? "border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)] font-medium text-[var(--nook-accent)]"
                : "border-[var(--nook-border)] bg-[var(--nook-bg)] text-[var(--nook-ink-muted)] hover:text-[var(--nook-ink)]"
            }`}
          >
            {mode === "guided"
              ? locale === "pt"
                ? "Guia ativo"
                : "Guided on"
              : locale === "pt"
                ? "Guia"
                : "Guided"}
          </button>
          <span aria-hidden="true" />
        </div>
        {feedback && (
          <div
            className={`rounded-lg px-3 py-1.5 text-xs ${
              freestylePassed
                ? "bg-[var(--nook-accent-soft)] text-[var(--nook-accent)]"
                : "bg-[var(--nook-warn-soft)] text-[var(--nook-warn)]"
            }`}
          >
            {feedback}
          </div>
        )}
      </div>

      {/* Action Footer */}
      <div className="flex items-center justify-between gap-3 border-t border-[var(--nook-border)] pt-3">
        {mode === "guided" ? (
          <>
            {onOpenAsk ? (
              <button
                type="button"
                onClick={onOpenAsk}
                aria-expanded={askOpen}
                className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                  askOpen
                    ? "border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)] text-[var(--nook-accent)]"
                    : "border-transparent text-[var(--nook-ink-muted)] hover:bg-[var(--nook-surface-2)] hover:text-[var(--nook-ink)]"
                }`}
              >
                {askOpen ? t.common.close : t.common.ask}
              </button>
            ) : (
              <span />
            )}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setMode("freestyle");
                  clearCanvas();
                }}
                className="rounded-xl border border-[var(--nook-border)] px-3.5 py-2 text-xs font-medium text-[var(--nook-ink)] hover:border-[var(--nook-border-strong)]"
              >
                {locale === "pt" ? "Tentar livre" : "Try Freestyle"}
              </button>
              <button
                type="button"
                onClick={() => onGrade(resolveKanjiGrade("guided", true))}
                className="rounded-xl bg-[var(--nook-accent)] px-5 py-2 text-xs font-semibold text-[var(--nook-accent-ink)] hover:opacity-90"
              >
                {t.common.continue}
              </button>
            </div>
          </>
        ) : freestyleChecked ? (
          <>
            {onOpenAsk ? (
              <button
                type="button"
                onClick={onOpenAsk}
                aria-expanded={askOpen}
                className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                  askOpen
                    ? "border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)] text-[var(--nook-accent)]"
                    : "border-transparent text-[var(--nook-ink-muted)] hover:bg-[var(--nook-surface-2)] hover:text-[var(--nook-ink)]"
                }`}
              >
                {askOpen ? t.common.close : t.common.ask}
              </button>
            ) : (
              <span />
            )}
            <div className="flex items-center gap-2">
              {!freestylePassed && (
                <button
                  type="button"
                  onClick={clearCanvas}
                  className="rounded-xl border border-[var(--nook-border)] px-3.5 py-2 text-xs font-medium text-[var(--nook-ink)] hover:border-[var(--nook-border-strong)]"
                >
                  {t.common.retry}
                </button>
              )}
              <button
                type="button"
                onClick={() => onGrade(resolveKanjiGrade("freestyle", freestylePassed))}
                className="rounded-xl bg-[var(--nook-accent)] px-5 py-2 text-xs font-semibold text-[var(--nook-accent-ink)] hover:opacity-90"
              >
                {t.common.continue}
              </button>
            </div>
          </>
        ) : (
          <>
            {onOpenAsk ? (
              <button
                type="button"
                onClick={onOpenAsk}
                aria-expanded={askOpen}
                className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                  askOpen
                    ? "border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)] text-[var(--nook-accent)]"
                    : "border-transparent text-[var(--nook-ink-muted)] hover:bg-[var(--nook-surface-2)] hover:text-[var(--nook-ink)]"
                }`}
              >
                {askOpen ? t.common.close : t.common.ask}
              </button>
            ) : (
              <span />
            )}
            <button
              type="button"
              onClick={checkFreestyle}
              className="rounded-xl bg-[var(--nook-accent)] px-5 py-2 text-xs font-semibold text-[var(--nook-accent-ink)]"
            >
              {t.common.check}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
