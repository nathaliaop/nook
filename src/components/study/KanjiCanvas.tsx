"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  KANJI_GEOMETRIES,
  resolveKanjiGrade,
  validateKanjiFreestyle,
  type FreestyleStrokeDiagnosis,
  type Point,
} from "@/lib/kanjivg";
import { useMessages } from "@/i18n/useMessages";
import type { KanjiPayload } from "@/types/nook";

const CANVAS_SIZE = 380;

interface KanjiCanvasProps {
  payload: KanjiPayload;
  autoGuided: boolean;
  onGrade: (isRight: boolean) => void;
  askOpen?: boolean;
}

export function KanjiCanvas({
  payload,
  autoGuided,
  onGrade,
  askOpen = false,
}: KanjiCanvasProps) {
  const { t, locale } = useMessages();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const activePointerIdRef = useRef<number | null>(null);
  const [mode, setMode] = useState<"freestyle" | "guided">("freestyle");
  // Once the learner passes Freestyle unassisted, turning on Guided afterwards still counts as Right.
  const [passedUnassisted, setPassedUnassisted] = useState(false);
  const [strokes, setStrokes] = useState<Point[][]>([]);
  const strokesCountRef = useRef(0);
  const [drawing, setDrawing] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [freestyleChecked, setFreestyleChecked] = useState(false);
  const [freestylePassed, setFreestylePassed] = useState(false);
  const [wrongDiagnosis, setWrongDiagnosis] = useState<FreestyleStrokeDiagnosis | null>(null);
  const [themeRevision, setThemeRevision] = useState(0);

  const redraw = (
    currentStrokes: Point[][],
    currentMode: "freestyle" | "guided",
    currentDiagnosis: FreestyleStrokeDiagnosis | null
  ) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const styles = getComputedStyle(document.documentElement);
    const gridColor = styles.getPropertyValue("--nook-canvas-grid").trim() || "rgba(255,255,255,0.08)";
    const ghostColor = styles.getPropertyValue("--nook-ghost").trim() || "rgba(134,184,154,0.3)";
    const accentColor = styles.getPropertyValue("--nook-accent").trim() || "#86B89A";
    const warnColor = styles.getPropertyValue("--nook-warn").trim() || "#FBBF24";
    const strokeColor = styles.getPropertyValue("--nook-stroke").trim() || "#F2F3F5";

    const closeDiag = currentDiagnosis?.isClose ? currentDiagnosis : null;
    const missingSet = new Set(closeDiag?.missingGhostStrokeIndices ?? []);
    const expectedSet = new Set(closeDiag?.expectedGhostStrokeIndices ?? []);
    const wrongUserSet = new Set(closeDiag?.wrongUserStrokeIndices ?? []);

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
      const geom = Object.hasOwn(KANJI_GEOMETRIES, payload.targetKanji)
        ? KANJI_GEOMETRIES[payload.targetKanji]
        : undefined;
      if (geom) {
        ctx.save();
        ctx.lineWidth = 14;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        geom.strokes.forEach((s, strokeIdx) => {
          const isMissing = missingSet.has(strokeIdx);
          const isExpected = expectedSet.has(strokeIdx);
          ctx.save();
          if (isMissing) {
            ctx.strokeStyle = warnColor;
            ctx.globalAlpha = 0.85;
            ctx.setLineDash([12, 9]);
          } else if (isExpected) {
            ctx.strokeStyle = accentColor;
            ctx.globalAlpha = 0.65;
          } else {
            ctx.strokeStyle = ghostColor;
          }
          ctx.beginPath();
          s.points.forEach((pt, idx) => {
            const x = pt.x * CANVAS_SIZE;
            const y = pt.y * CANVAS_SIZE;
            if (idx === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          });
          ctx.stroke();
          ctx.restore();
        });
        ctx.font = "600 14px sans-serif";
        geom.strokes.forEach((s, strokeIdx) => {
          const start = s.points[0];
          ctx.fillStyle = missingSet.has(strokeIdx) ? warnColor : accentColor;
          ctx.fillText(s.guideLabel, start.x * CANVAS_SIZE + 6, start.y * CANVAS_SIZE - 6);
        });
        ctx.restore();
      }
    }

    // Render user strokes (including single-tap dot strokes like 丶 / top of 主)
    const dimFarAttempt = Boolean(currentDiagnosis && !currentDiagnosis.isClose);
    ctx.save();
    ctx.lineWidth = 8.5;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    currentStrokes.forEach((s, strokeIdx) => {
      if (s.length === 0) return;
      const isWrongStroke = wrongUserSet.has(strokeIdx);
      ctx.save();
      ctx.strokeStyle = isWrongStroke ? warnColor : strokeColor;
      ctx.fillStyle = isWrongStroke ? warnColor : strokeColor;
      if (dimFarAttempt) {
        ctx.globalAlpha = 0.32;
      }
      if (s.length === 1) {
        ctx.beginPath();
        ctx.arc(s[0].x, s[0].y, 4.25, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        return;
      }
      ctx.beginPath();
      ctx.moveTo(s[0].x, s[0].y);
      for (let i = 1; i < s.length; i++) {
        ctx.lineTo(s[i].x, s[i].y);
      }
      ctx.stroke();
      ctx.restore();
    });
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
    strokesCountRef.current = strokes.length;
    redraw(strokes, mode, wrongDiagnosis);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [strokes, mode, wrongDiagnosis, payload.targetKanji, themeRevision]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (askOpen) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "z" && !e.shiftKey) {
        if (strokesCountRef.current > 0) {
          e.preventDefault();
          e.stopImmediatePropagation();
          activePointerIdRef.current = null;
          setDrawing(false);
          setStrokes((prev) => prev.slice(0, -1));
          setFeedback(null);
          setFreestyleChecked(false);
          setFreestylePassed(false);
          setWrongDiagnosis(null);
        }
      }
    };
    window.addEventListener("keydown", onKeyDown, true);
    return () => window.removeEventListener("keydown", onKeyDown, true);
  }, [askOpen]);

  const getPos = (e: React.PointerEvent<HTMLCanvasElement>): Point | null => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;
    return {
      x: ((e.clientX - rect.left) / rect.width) * CANVAS_SIZE,
      y: ((e.clientY - rect.top) / rect.height) * CANVAS_SIZE,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    // Ignore secondary touches / palm rests while an active stroke is in progress
    if (activePointerIdRef.current !== null) return;
    const p = getPos(e);
    if (!p) return;
    activePointerIdRef.current = e.pointerId;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore synthetic events without pointer capture
    }
    setDrawing(true);
    setFeedback(null);
    setFreestyleChecked(false);
    if (wrongDiagnosis) {
      // Auto-clear the failed overlay on first touch so the learner starts tracing cleanly right away
      setWrongDiagnosis(null);
      setStrokes([[p]]);
    } else {
      setStrokes((prev) => [...prev, [p]]);
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawing || activePointerIdRef.current !== e.pointerId) return;
    const p = getPos(e);
    if (!p) return;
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
    activePointerIdRef.current = null;
    setDrawing(false);
    setStrokes([]);
    setFeedback(null);
    setFreestyleChecked(false);
    setFreestylePassed(false);
    setWrongDiagnosis(null);
  };

  const undoLastStroke = () => {
    activePointerIdRef.current = null;
    setDrawing(false);
    setStrokes((prev) => prev.slice(0, -1));
    setFeedback(null);
    setFreestyleChecked(false);
    setFreestylePassed(false);
    setWrongDiagnosis(null);
  };

  const checkFreestyle = () => {
    if (strokes.length === 0) return;
    const res = validateKanjiFreestyle(payload.targetKanji, strokes, CANVAS_SIZE);
    setFreestyleChecked(true);
    if (res.passed) {
      setFreestylePassed(true);
      setPassedUnassisted(true);
      setWrongDiagnosis(null);
      setFeedback(
        locale === "pt"
          ? "Ótimo traçado: ordem e direção certinhas."
          : "Clean match: stroke order and direction verified."
      );
    } else {
      setFreestylePassed(false);
      setWrongDiagnosis(
        res.diagnosis ?? {
          isClose: false,
          wrongUserStrokeIndices: [],
          missingGhostStrokeIndices: [],
          expectedGhostStrokeIndices: [],
        }
      );
      setFeedback(
        locale === "pt"
          ? "A ordem dos traços não bateu. Tente de novo ou ative o guia."
          : (res.reason ?? "Stroke order didn’t match.")
      );
      if (autoGuided) {
        activePointerIdRef.current = null;
        setDrawing(false);
        setMode("guided");
        setFreestyleChecked(false);
      }
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div className="flex items-baseline gap-2.5">
          <span className="text-2xl font-semibold text-[var(--nook-ink)] sm:text-3xl">
            {passedUnassisted ? (() => {
              const bracketMatch = /^(.*?)\[([^\]]+)\](.*)$/.exec(payload.promptKana);
              if (bracketMatch) {
                const [, before, reading, after] = bracketMatch;
                return (
                  <>
                    {before}
                    <ruby className="nook-auto-ruby">
                      {payload.targetKanji}
                      <rt className="text-[0.42em] font-normal tracking-normal text-[var(--nook-accent)] select-none">
                        {reading}
                      </rt>
                    </ruby>
                    {after}
                  </>
                );
              }
              if (payload.fullWord && payload.fullWord !== payload.promptKana) {
                return (
                  <ruby className="nook-auto-ruby">
                    {payload.fullWord}
                    <rt className="text-[0.42em] font-normal tracking-normal text-[var(--nook-accent)] select-none">
                      {payload.promptKana}
                    </rt>
                  </ruby>
                );
              }
              return payload.targetKanji;
            })() : (
              payload.promptKana
            )}
          </span>
          {payload.promptMeaning.trim().length > 0 && (
            <span className="text-sm text-[var(--nook-ink-muted)]">({payload.promptMeaning})</span>
          )}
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

      <div className="flex flex-col items-center gap-2.5">
        <div
          className="aspect-square overflow-hidden rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-bg)]"
          style={{ width: "min(100%, 420px, max(190px, calc(100dvh - 375px)))" }}
        >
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

        {feedback && (
          <div
            className={`rounded-lg px-3 py-1.5 text-xs ${
              freestylePassed || passedUnassisted
                ? "bg-[var(--nook-accent-soft)] text-[var(--nook-accent)]"
                : "bg-[var(--nook-warn-soft)] text-[var(--nook-warn)]"
            }`}
          >
            {feedback}
          </div>
        )}

        {/* Single divider-free control row: Guided (left), Undo (center below canvas), Check/Continue (right) */}
        <div className="grid w-full grid-cols-3 items-center gap-2 pt-0.5">
          <button
            type="button"
            onClick={() => {
              activePointerIdRef.current = null;
              setDrawing(false);
              const turningOnGuided = mode !== "guided";
              setMode(turningOnGuided ? "guided" : "freestyle");
              if (!passedUnassisted) {
                setStrokes([]);
                setFreestyleChecked(false);
                setFreestylePassed(false);
                setFeedback(null);
                setWrongDiagnosis(null);
              }
            }}
            className={`justify-self-start rounded-lg border px-2.5 py-1.5 text-xs transition-colors ${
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

          <button
            type="button"
            disabled={strokes.length === 0}
            onClick={undoLastStroke}
            aria-label={t.common.undo}
            title={t.common.undo}
            className="justify-self-center inline-flex items-center justify-center rounded-lg p-2 text-[var(--nook-ink-muted)] transition-colors hover:bg-[var(--nook-surface-2)] hover:text-[var(--nook-ink)] disabled:cursor-not-allowed disabled:opacity-35"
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

          <div className="flex items-center justify-self-end gap-2">
            {mode === "guided" ? (
              <button
                type="button"
                onClick={() => onGrade(resolveKanjiGrade("guided", true, passedUnassisted))}
                className="rounded-xl bg-[var(--nook-accent)] px-5 py-2 text-xs font-semibold text-[var(--nook-accent-ink)] hover:opacity-90"
              >
                {t.common.continue}
              </button>
            ) : freestyleChecked || passedUnassisted ? (
              <>
                {!freestylePassed && !passedUnassisted && (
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
                  onClick={() =>
                    onGrade(
                      resolveKanjiGrade("freestyle", freestylePassed, passedUnassisted)
                    )
                  }
                  className="rounded-xl bg-[var(--nook-accent)] px-5 py-2 text-xs font-semibold text-[var(--nook-accent-ink)] hover:opacity-90"
                >
                  {t.common.continue}
                </button>
              </>
            ) : (
              <button
                type="button"
                disabled={strokes.length === 0}
                onClick={checkFreestyle}
                className="rounded-xl bg-[var(--nook-accent)] px-5 py-2 text-xs font-semibold text-[var(--nook-accent-ink)] disabled:cursor-not-allowed disabled:opacity-40"
              >
                {t.common.check}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
