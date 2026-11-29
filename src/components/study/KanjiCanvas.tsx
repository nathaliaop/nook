"use client";

import React, { useEffect, useRef, useState, useSyncExternalStore } from "react";
import {
  KANJI_GEOMETRIES,
  resolveKanjiGrade,
  validateKanjiFreestyle,
  type Point,
} from "@/lib/kanjivg";
import type { KanjiPayload } from "@/types/nook";

const CANVAS_SIZE = 380;

function subscribeFinePointer(callback: () => void) {
  if (typeof window === "undefined") return () => {};
  const mq = window.matchMedia("(pointer: fine)");
  mq.addEventListener("change", callback);
  return () => mq.removeEventListener("change", callback);
}

function getFinePointerSnapshot() {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(pointer: fine)").matches;
}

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
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [mode, setMode] = useState<"freestyle" | "guided" | "paper">("freestyle");
  const [strokes, setStrokes] = useState<Point[][]>([]);
  const [drawing, setDrawing] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [freestyleChecked, setFreestyleChecked] = useState(false);
  const [freestylePassed, setFreestylePassed] = useState(false);
  const [paperRevealed, setPaperRevealed] = useState(false);
  const isDesktopHint = useSyncExternalStore(
    subscribeFinePointer,
    getFinePointerSnapshot,
    () => false
  );

  const redraw = (currentStrokes: Point[][], currentMode: "freestyle" | "guided" | "paper") => {
    const canvas = canvasRef.current;
    if (!canvas || currentMode === "paper") return;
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

    // Guided KanjiVG ghost paths & directional numbering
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

    // Render user strokes
    ctx.save();
    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = 8.5;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    for (const s of currentStrokes) {
      if (s.length < 2) continue;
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
    redraw(strokes, mode);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [strokes, mode, payload.targetKanji]);

  const getPos = (e: React.PointerEvent<HTMLCanvasElement>): Point => {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * CANVAS_SIZE,
      y: ((e.clientY - rect.top) / rect.height) * CANVAS_SIZE,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    const p = getPos(e);
    setDrawing(true);
    setFeedback(null);
    setFreestyleChecked(false);
    setStrokes((prev) => [...prev, [p]]);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawing) return;
    const p = getPos(e);
    setStrokes((prev) => {
      if (prev.length === 0) return prev;
      const copy = [...prev];
      copy[copy.length - 1] = [...copy[copy.length - 1], p];
      return copy;
    });
  };

  const handlePointerUp = () => {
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
      setFeedback("Clean Freestyle match — stroke order & direction verified.");
    } else {
      setFreestylePassed(false);
      setFeedback(res.reason ?? "Stroke order or direction missed.");
      if (autoGuided) {
        setMode("guided");
        setStrokes([]);
        setFreestyleChecked(false);
      }
    }
  };

  const geom = KANJI_GEOMETRIES[payload.targetKanji];
  const expectedStrokes = geom?.strokes.length ?? payload.strokeCount;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div className="flex items-baseline gap-2.5">
          <span className="text-2xl font-semibold text-[var(--nook-ink)] sm:text-3xl">
            {payload.promptKana}
          </span>
          <span className="text-sm text-[var(--nook-ink-muted)]">· {payload.promptMeaning}</span>
        </div>

        <div className="flex items-center gap-1.5 text-xs">
          <button
            type="button"
            onClick={() => {
              setMode(mode === "guided" ? "freestyle" : "guided");
              setStrokes([]);
              setFreestyleChecked(false);
              setFreestylePassed(false);
            }}
            className={`rounded-lg border px-2.5 py-1 transition-colors ${
              mode === "guided"
                ? "border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)] font-medium text-[var(--nook-accent)]"
                : "border-[var(--nook-border)] bg-[var(--nook-bg)] text-[var(--nook-ink-muted)] hover:text-[var(--nook-ink)]"
            }`}
          >
            {mode === "guided" ? "Guided on" : "Guided"}
          </button>
          <button
            type="button"
            onClick={() => {
              setMode(mode === "paper" ? "freestyle" : "paper");
              setPaperRevealed(false);
              setFreestyleChecked(false);
              setFreestylePassed(false);
            }}
            className={`rounded-lg border px-2.5 py-1 transition-colors ${
              mode === "paper"
                ? "border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)] font-medium text-[var(--nook-accent)]"
                : "border-[var(--nook-border)] bg-[var(--nook-bg)] text-[var(--nook-ink-muted)] hover:text-[var(--nook-ink)]"
            }`}
          >
            {isDesktopHint && mode !== "paper" ? "Paper mode" : "Paper mode"}
          </button>
        </div>
      </div>

      {mode === "paper" ? (
        <div className="space-y-3 rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-bg)] p-6 text-center">
          <p className="text-xs text-[var(--nook-ink-muted)]">
            Write <strong>{payload.promptKana}</strong> on physical paper, then reveal the stroke reference.
          </p>
          {paperRevealed && (
            <div className="inline-flex flex-col items-center gap-1 pt-2">
              <span className="text-7xl font-normal text-[var(--nook-ink)]">
                {payload.targetKanji}
              </span>
              <span className="text-xs text-[var(--nook-accent)]">
                {payload.fullWord} · {expectedStrokes} strokes
              </span>
            </div>
          )}
        </div>
      ) : (
        <div className="flex flex-col items-center gap-3">
          <div className="aspect-square w-full max-w-[380px] overflow-hidden rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-bg)] sm:max-w-[420px]">
            <canvas
              ref={canvasRef}
              width={CANVAS_SIZE}
              height={CANVAS_SIZE}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              className="block h-full w-full touch-none cursor-crosshair"
            />
          </div>
          <div className="flex items-center gap-3 text-xs text-[var(--nook-ink-muted)]">
            <span>
              {strokes.length} / {expectedStrokes} strokes
            </span>
            <button
              type="button"
              disabled={strokes.length === 0}
              onClick={undoLastStroke}
              className="underline decoration-dotted hover:text-[var(--nook-ink)] disabled:cursor-not-allowed disabled:opacity-40"
            >
              Undo
            </button>
            <button
              type="button"
              disabled={strokes.length === 0}
              onClick={clearCanvas}
              className="underline decoration-dotted hover:text-[var(--nook-ink)] disabled:cursor-not-allowed disabled:opacity-40"
            >
              Clear
            </button>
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
      )}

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
                {askOpen ? "Close" : "Ask"}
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
                Try Freestyle
              </button>
              <button
                type="button"
                onClick={() => onGrade(resolveKanjiGrade("guided", true))}
                className="rounded-xl bg-[var(--nook-accent)] px-5 py-2 text-xs font-semibold text-[var(--nook-accent-ink)] hover:opacity-90"
              >
                Continue
              </button>
            </div>
          </>
        ) : mode === "paper" ? (
          paperRevealed ? (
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
                  {askOpen ? "Close" : "Ask"}
                </button>
              ) : (
                <span />
              )}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onGrade(false)}
                  className="rounded-xl bg-[var(--nook-danger-soft)] px-5 py-2 text-xs font-semibold text-[var(--nook-danger)]"
                >
                  Wrong
                </button>
                <button
                  type="button"
                  onClick={() => onGrade(resolveKanjiGrade("paper", true))}
                  className="rounded-xl bg-[var(--nook-accent)] px-5 py-2 text-xs font-semibold text-[var(--nook-accent-ink)]"
                >
                  Right
                </button>
              </div>
            </>
          ) : (
            <>
              <span className="text-xs text-[var(--nook-ink-subtle)]">Paper mode · self-grade</span>
              <button
                type="button"
                onClick={() => setPaperRevealed(true)}
                className="rounded-xl bg-[var(--nook-accent)] px-5 py-2 text-xs font-semibold text-[var(--nook-accent-ink)]"
              >
                Reveal
              </button>
            </>
          )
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
                {askOpen ? "Close" : "Ask"}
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
                  Try again
                </button>
              )}
              <button
                type="button"
                onClick={() => onGrade(resolveKanjiGrade("freestyle", freestylePassed))}
                className="rounded-xl bg-[var(--nook-accent)] px-5 py-2 text-xs font-semibold text-[var(--nook-accent-ink)] hover:opacity-90"
              >
                Continue
              </button>
            </div>
          </>
        ) : (
          <>
            <span className="text-xs text-[var(--nook-ink-subtle)]">
              Freestyle · stroke order & direction
            </span>
            <button
              type="button"
              onClick={checkFreestyle}
              className="rounded-xl bg-[var(--nook-accent)] px-5 py-2 text-xs font-semibold text-[var(--nook-accent-ink)]"
            >
              Check
            </button>
          </>
        )}
      </div>
    </div>
  );
}
