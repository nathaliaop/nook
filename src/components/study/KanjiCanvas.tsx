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

function strokesToSvgPaths(strokes: Point[][]): Array<{ d?: string; dot?: Point }> {
  return strokes
    .filter((s) => s.length > 0)
    .map((s) => {
      if (s.length === 1) return { dot: s[0] };
      const parts = s.map((pt, i) => `${i === 0 ? "M" : "L"}${pt.x.toFixed(1)},${pt.y.toFixed(1)}`);
      return { d: parts.join(" ") };
    });
}

function strokeDirectionArrow(stroke: Point[]): string {
  if (stroke.length < 2) return "";
  const start = stroke[0];
  const end = stroke[stroke.length - 1];
  const dx = end.x - start.x;
  const dy = end.y - start.y;
  if (Math.hypot(dx, dy) < 6) return "";
  const deg = (Math.atan2(dy, dx) * 180) / Math.PI;
  if (deg >= -22.5 && deg < 22.5) return "→";
  if (deg >= 22.5 && deg < 67.5) return "↘";
  if (deg >= 67.5 && deg < 112.5) return "↓";
  if (deg >= 112.5 && deg < 157.5) return "↙";
  if (deg >= 157.5 || deg < -157.5) return "←";
  if (deg >= -157.5 && deg < -112.5) return "↖";
  if (deg >= -112.5 && deg < -67.5) return "↑";
  return "↗";
}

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
  // Once graded (right or wrong), gradedResult stays locked as the official SRS grade,
  // while displayResult and feedback can update on subsequent practice re-checks.
  const [gradedResult, setGradedResult] = useState<"right" | "wrong" | null>(null);
  const [displayResult, setDisplayResult] = useState<"right" | "wrong" | null>(null);
  const [hasUncheckedEdits, setHasUncheckedEdits] = useState(false);
  const [strokes, setStrokes] = useState<Point[][]>([]);
  const [gradedStrokes, setGradedStrokes] = useState<Point[][] | null>(null);
  const [lastDiagnosis, setLastDiagnosis] = useState<FreestyleStrokeDiagnosis | null>(null);
  const [compareOpen, setCompareOpen] = useState(false);
  const strokesCountRef = useRef(0);
  const [drawing, setDrawing] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [themeRevision, setThemeRevision] = useState(0);

  const redraw = (
    currentStrokes: Point[][],
    currentMode: "freestyle" | "guided"
  ) => {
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
    const targetKanji = typeof payload?.targetKanji === "string" ? payload.targetKanji : "";
    if (currentMode === "guided") {
      const geom =
        targetKanji && Object.hasOwn(KANJI_GEOMETRIES, targetKanji)
          ? KANJI_GEOMETRIES[targetKanji]
          : undefined;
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

  const targetKanji = typeof payload?.targetKanji === "string" ? payload.targetKanji : "";
  const promptKana = typeof payload?.promptKana === "string" ? payload.promptKana : "";
  const promptMeaning = typeof payload?.promptMeaning === "string" ? payload.promptMeaning : "";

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
    redraw(strokes, mode);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [strokes, mode, targetKanji, themeRevision]);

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
          setHasUncheckedEdits(true);
          setStrokes((prev) => prev.slice(0, -1));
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
    setHasUncheckedEdits(true);
    setStrokes((prev) => [...prev, [p]]);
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
    setHasUncheckedEdits(true);
    setStrokes([]);
  };

  const undoLastStroke = () => {
    activePointerIdRef.current = null;
    setDrawing(false);
    setHasUncheckedEdits(true);
    setStrokes((prev) => prev.slice(0, -1));
  };

  const checkFreestyle = () => {
    if (strokes.length === 0) return;
    const isFirstGrade = gradedResult === null;
    const res = validateKanjiFreestyle(targetKanji, strokes, CANVAS_SIZE);
    const captured = strokes.map((s) => [...s]);
    setGradedStrokes(captured);
    setLastDiagnosis(res.diagnosis ?? null);
    setHasUncheckedEdits(false);
    if (res.passed) {
      if (isFirstGrade) setGradedResult("right");
      setDisplayResult("right");
      setCompareOpen(false);
      setFeedback(
        locale === "pt"
          ? "Ótimo traçado: ordem e direção certinhas."
          : "Clean match: stroke order and direction verified."
      );
    } else {
      if (isFirstGrade) setGradedResult("wrong");
      setDisplayResult("wrong");
      setCompareOpen(true);
      setFeedback(
        locale === "pt"
          ? (res.reasonPt ??
              (autoGuided
                ? "A ordem dos traços não bateu. Siga o guia ou tente de novo."
                : "A ordem dos traços não bateu. Tente de novo ou ative o guia."))
          : (res.reason ?? "Stroke order didn’t match.")
      );
      activePointerIdRef.current = null;
      setDrawing(false);
      setStrokes([]);
      if (isFirstGrade && autoGuided) {
        setMode("guided");
      }
    }
  };

  const targetGeom = Object.hasOwn(KANJI_GEOMETRIES, targetKanji)
    ? KANJI_GEOMETRIES[targetKanji]
    : undefined;
  const userHighlightSet = new Set(
    lastDiagnosis?.isClose ? lastDiagnosis.wrongUserStrokeIndices : []
  );
  const targetHighlightSet = new Set(
    lastDiagnosis?.isClose
      ? [...lastDiagnosis.missingGhostStrokeIndices, ...lastDiagnosis.expectedGhostStrokeIndices]
      : []
  );
  const showCheckButton =
    (gradedResult === null && mode !== "guided") ||
    (gradedResult !== null && strokes.length > 0 && hasUncheckedEdits);

  return (
    <div className="space-y-3">
      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 flex-1 flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
          <span className="shrink-0 text-2xl font-semibold text-[var(--nook-ink)] sm:text-3xl">
            {promptKana}
          </span>
          {promptMeaning.trim().length > 0 && (
            <span className="text-sm text-[var(--nook-ink-muted)]">({promptMeaning})</span>
          )}
        </div>

        <button
          type="button"
          disabled={strokes.length === 0}
          onClick={clearCanvas}
          className="mt-1 shrink-0 rounded-lg border border-[var(--nook-border)] bg-[var(--nook-bg)] px-2.5 py-1 text-xs text-[var(--nook-ink-muted)] transition-colors hover:text-[var(--nook-ink)] disabled:cursor-not-allowed disabled:opacity-40"
        >
          {t.common.clear}
        </button>
      </div>

      <div className="flex flex-col items-center gap-2.5">
        <div
          className="relative aspect-square overflow-hidden rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-bg)]"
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

          {compareOpen && gradedStrokes && (
            <div
              onClick={() => setCompareOpen(false)}
              className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-[var(--nook-bg)]/94 p-4 backdrop-blur-[2px]"
            >
              <div
                onClick={(e) => e.stopPropagation()}
                className="grid w-full grid-cols-2 gap-2.5"
              >
                <div className="rounded-xl border border-[var(--nook-border)] bg-[var(--nook-surface)] p-2.5 text-center">
                  <div className="mb-1 text-[10px] font-medium text-[var(--nook-ink-muted)]">
                    {locale === "pt"
                      ? `Sua tentativa (${gradedStrokes.length})`
                      : `Your attempt (${gradedStrokes.length})`}
                  </div>
                  <svg
                    viewBox={`0 0 ${CANVAS_SIZE} ${CANVAS_SIZE}`}
                    className="aspect-square w-full"
                    aria-hidden="true"
                  >
                    {strokesToSvgPaths(gradedStrokes).map((p, idx) => {
                      const isBad = userHighlightSet.has(idx);
                      const strokeColor = isBad ? "var(--nook-warn)" : "var(--nook-stroke)";
                      return p.dot ? (
                        <circle
                          key={idx}
                          cx={p.dot.x}
                          cy={p.dot.y}
                          r="7"
                          fill={strokeColor}
                          opacity={isBad ? 1 : 0.78}
                        />
                      ) : (
                        <path
                          key={idx}
                          d={p.d}
                          fill="none"
                          stroke={strokeColor}
                          strokeWidth={isBad ? "15" : "13"}
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          opacity={isBad ? 1 : 0.78}
                        />
                      );
                    })}
                    {gradedStrokes.map((s, idx) => {
                      const start = s[0];
                      if (!start) return null;
                      const isBad = userHighlightSet.has(idx);
                      const arrow = strokeDirectionArrow(s);
                      return (
                        <text
                          key={`u-lbl-${idx}`}
                          x={Math.min(CANVAS_SIZE - 44, Math.max(6, start.x + 8))}
                          y={Math.min(CANVAS_SIZE - 8, Math.max(24, start.y - 6))}
                          fill={isBad ? "var(--nook-warn)" : "var(--nook-ink-muted)"}
                          fontSize="24"
                          fontWeight="700"
                        >
                          {`${idx + 1}${arrow}`}
                        </text>
                      );
                    })}
                  </svg>
                </div>

                <div className="rounded-xl border border-[var(--nook-border)] bg-[var(--nook-surface)] p-2.5 text-center">
                  <div className="mb-1 text-[10px] font-medium text-[var(--nook-ink-muted)]">
                    {locale === "pt"
                      ? `Guia (${targetGeom?.strokes.length ?? "?"})`
                      : `Guided target (${targetGeom?.strokes.length ?? "?"})`}
                  </div>
                  <svg
                    viewBox={`0 0 ${CANVAS_SIZE} ${CANVAS_SIZE}`}
                    className="aspect-square w-full"
                    aria-hidden="true"
                  >
                    {targetGeom?.strokes.map((s, idx) => {
                      const isHi = targetHighlightSet.has(idx);
                      const d = s.points
                        .map(
                          (pt, i) =>
                            `${i === 0 ? "M" : "L"}${(pt.x * CANVAS_SIZE).toFixed(1)},${(pt.y * CANVAS_SIZE).toFixed(1)}`
                        )
                        .join(" ");
                      return (
                        <path
                          key={idx}
                          d={d}
                          fill="none"
                          stroke={isHi ? "var(--nook-warn)" : "var(--nook-accent)"}
                          strokeWidth={isHi ? "15" : "13"}
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          opacity={isHi ? 0.92 : 0.45}
                        />
                      );
                    })}
                    {targetGeom?.strokes.map((s, idx) => {
                      const start = s.points[0];
                      if (!start) return null;
                      const isHi = targetHighlightSet.has(idx);
                      return (
                        <text
                          key={`t-lbl-${idx}`}
                          x={Math.min(CANVAS_SIZE - 44, Math.max(6, start.x * CANVAS_SIZE + 8))}
                          y={Math.min(CANVAS_SIZE - 8, Math.max(24, start.y * CANVAS_SIZE - 6))}
                          fill={isHi ? "var(--nook-warn)" : "var(--nook-accent)"}
                          fontSize="24"
                          fontWeight="700"
                          opacity={isHi ? 1 : 0.8}
                        >
                          {s.guideLabel}
                        </text>
                      );
                    })}
                  </svg>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setCompareOpen(false)}
                className="rounded-lg border border-[var(--nook-border)] bg-[var(--nook-surface)] px-3 py-1.5 text-xs font-medium text-[var(--nook-ink-muted)] transition-colors hover:border-[var(--nook-border-strong)] hover:text-[var(--nook-ink)]"
              >
                {locale === "pt" ? "Voltar ao treino" : "Back to tracing"}
              </button>
            </div>
          )}
        </div>

        {feedback && (
          <div
            className={`rounded-lg px-3 py-1.5 text-xs ${
              displayResult === "right"
                ? "bg-[var(--nook-accent-soft)] text-[var(--nook-accent)]"
                : "bg-[var(--nook-warn-soft)] text-[var(--nook-warn)]"
            }`}
          >
            {feedback}
          </div>
        )}

        {/* Single divider-free control row: Guided (left), Undo (center below canvas), Check/Continue (right) */}
        <div className="grid w-full grid-cols-[auto_1fr_auto] items-center gap-2 pt-0.5">
          <button
            type="button"
            onClick={() => {
              activePointerIdRef.current = null;
              setDrawing(false);
              const turningOnGuided = mode !== "guided";
              setMode(turningOnGuided ? "guided" : "freestyle");
              // Before grading, toggling Guided clears the canvas so tracing cannot be graded as Freestyle.
              // After grading, strokes stay untouched so the learner can compare or practice freely.
              if (gradedResult === null) {
                setStrokes([]);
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
            {showCheckButton ? (
              <button
                type="button"
                disabled={strokes.length === 0}
                onClick={checkFreestyle}
                className="rounded-xl bg-[var(--nook-accent)] px-5 py-2 text-xs font-semibold text-[var(--nook-accent-ink)] disabled:cursor-not-allowed disabled:opacity-40"
              >
                {t.common.check}
              </button>
            ) : (
              <button
                type="button"
                onClick={() =>
                  onGrade(
                    resolveKanjiGrade(
                      mode,
                      gradedResult === "right",
                      gradedResult === "right"
                    )
                  )
                }
                className="rounded-xl bg-[var(--nook-accent)] px-5 py-2 text-xs font-semibold text-[var(--nook-accent-ink)] hover:opacity-90"
              >
                {t.common.continue}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
