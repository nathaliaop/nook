"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  KANJI_GEOMETRIES,
  layoutKanjiGuidedLabels,
  resamplePolyline,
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
  const sampled = resamplePolyline(stroke, 6);
  const start = sampled[0];
  const end = sampled[sampled.length - 1];
  const chordDx = end.x - start.x;
  const chordDy = end.y - start.y;
  const chordLen = Math.hypot(chordDx, chordDy);
  if (chordLen < 6) return "";

  let dx = chordDx;
  let dy = chordDy;
  // Match layoutKanjiGuidedLabels: for bent/corner strokes (e.g. ┐, フ, し),
  // show the initial segment direction instead of the start->end diagonal chord.
  if (sampled.length >= 3) {
    const initDx = sampled[1].x - start.x;
    const initDy = sampled[1].y - start.y;
    const initLen = Math.hypot(initDx, initDy);
    if (initLen > 2) {
      const dotInitChord = (initDx * chordDx + initDy * chordDy) / (initLen * chordLen);
      if (dotInitChord < 0.85) {
        dx = initDx;
        dy = initDy;
      }
    }
  }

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

function placeNonOverlappingLabels(
  items: Array<{ key: string; x: number; y: number; text: string }>
): Array<{ key: string; x: number; y: number; text: string }> {
  const placed: Array<{ key: string; x: number; y: number; w: number; h: number; text: string }> =
    [];
  const labelH = 36;
  const pad = 8;

  for (const item of items) {
    // 36px font-weight 800 + 12px stroke halo: keep wide 2-digit labels (e.g. "16↘") inside viewBox
    const w = Math.max(46, item.text.length * 24 + 14);
    const clamp = (cx: number, cy: number) => ({
      x: Math.min(CANVAS_SIZE - w - 6, Math.max(8, cx)),
      y: Math.min(CANVAS_SIZE - 10, Math.max(labelH + 4, cy)),
    });
    const overlapsAny = (cx: number, cy: number) =>
      placed.some(
        (b) =>
          cx < b.x + b.w + pad &&
          cx + w + pad > b.x &&
          cy - labelH < b.y + pad &&
          cy + pad > b.y - b.h
      );

    const candidates = [
      { x: item.x + 12, y: item.y - 10 },
      { x: item.x - w - 10, y: item.y - 10 },
      { x: item.x + 12, y: item.y + labelH + 6 },
      { x: item.x - w - 10, y: item.y + labelH + 6 },
      { x: item.x - w * 0.5, y: item.y - 18 },
      { x: item.x - w * 0.5, y: item.y + labelH + 14 },
    ];

    let chosen: { x: number; y: number } | null = null;
    for (const c of candidates) {
      const cl = clamp(c.x, c.y);
      if (!overlapsAny(cl.x, cl.y)) {
        chosen = cl;
        break;
      }
    }
    if (!chosen) {
      outer: for (let r = 44; r <= 140; r += 22) {
        for (let a = 0; a < 12; a++) {
          const ang = (a / 12) * Math.PI * 2;
          const cl = clamp(item.x + Math.cos(ang) * r - w * 0.5, item.y + Math.sin(ang) * r + labelH * 0.5);
          if (!overlapsAny(cl.x, cl.y)) {
            chosen = cl;
            break outer;
          }
        }
      }
    }
    if (!chosen) chosen = clamp(item.x + 12, item.y - 10);
    placed.push({ key: item.key, x: chosen.x, y: chosen.y, w, h: labelH, text: item.text });
  }
  return placed.map(({ key, x, y, text }) => ({ key, x, y, text }));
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
    const bgColor = styles.getPropertyValue("--nook-bg").trim() || "#121514";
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
        ctx.strokeStyle = bgColor;
        ctx.lineWidth = 3.5;
        ctx.lineJoin = "round";
        ctx.font = "600 14px sans-serif";
        for (const lbl of layoutKanjiGuidedLabels(geom.strokes, CANVAS_SIZE)) {
          ctx.strokeText(lbl.text, lbl.x, lbl.y);
          ctx.fillText(lbl.text, lbl.x, lbl.y);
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
      const usedGuidedOnFirstGrade = isFirstGrade && mode === "guided";
      if (isFirstGrade) setGradedResult(usedGuidedOnFirstGrade ? "wrong" : "right");
      setDisplayResult("right");
      setCompareOpen(false);
      setFeedback(
        locale === "pt"
          ? "Correto: Ordem e direção certas."
          : "Match: Stroke order and direction verified."
      );
    } else {
      if (isFirstGrade) setGradedResult("wrong");
      setDisplayResult("wrong");
      setCompareOpen(true);
      setFeedback(
        locale === "pt"
          ? (res.reasonPt ??
              (autoGuided
                ? "A ordem dos traços não bateu. Siga o modelo ou tente de novo."
                : "A ordem dos traços não bateu. Tente de novo ou ative o modo Guiado."))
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
    (gradedResult === null && (mode !== "guided" || strokes.length > 0)) ||
    (gradedResult !== null && strokes.length > 0 && hasUncheckedEdits);

  return (
    <div className="space-y-3">
      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="text-2xl font-semibold leading-tight text-[var(--nook-ink)] sm:text-3xl">
            {promptKana}
          </span>
          {promptMeaning.trim().length > 0 && (
            <span className="text-sm text-[var(--nook-ink-muted)]">{promptMeaning}</span>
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
        <div className="nook-kanji-canvas-box relative aspect-square overflow-hidden rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-bg)]">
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

          {compareOpen && gradedStrokes && (() => {
            const hasCloseHighlight = userHighlightSet.size > 0 || targetHighlightSet.size > 0;
            const showAllUserOrderLabels =
              !hasCloseHighlight &&
              !lastDiagnosis?.isGrossMismatch &&
              Boolean(targetGeom) &&
              gradedStrokes.length === targetGeom?.strokes.length &&
              gradedStrokes.length > 0;
            const userLabels = hasCloseHighlight
              ? placeNonOverlappingLabels(
                  gradedStrokes
                    .map((s, idx) => ({ s, idx }))
                    .filter(({ s, idx }) => s[0] && userHighlightSet.has(idx))
                    .map(({ s, idx }) => ({
                      key: `u-lbl-${idx}`,
                      x: s[0].x,
                      y: s[0].y,
                      text: `${idx + 1}${strokeDirectionArrow(s)}`,
                    }))
                )
              : showAllUserOrderLabels
                ? layoutKanjiGuidedLabels(
                    gradedStrokes.map((s, idx) => ({
                      points: resamplePolyline(s, 6).map((pt) => ({
                        x: pt.x / CANVAS_SIZE,
                        y: pt.y / CANVAS_SIZE,
                      })),
                      guideLabel: `${idx + 1}${strokeDirectionArrow(s)}`,
                    })),
                    CANVAS_SIZE,
                    {
                      charWidth: 14,
                      labelHeight: 24,
                      pad: 6,
                    }
                  ).map((lbl, idx) => ({
                    key: `u-lbl-${idx}`,
                    x: lbl.x,
                    y: lbl.y,
                    text: lbl.text,
                  }))
                : [];
            const targetLabels = targetGeom
              ? hasCloseHighlight
                ? placeNonOverlappingLabels(
                    targetGeom.strokes
                      .map((s, idx) => ({ s, idx }))
                      .filter(({ s, idx }) => s.points[0] && targetHighlightSet.has(idx))
                      .map(({ s, idx }) => ({
                        key: `t-lbl-${idx}`,
                        x: s.points[0].x * CANVAS_SIZE,
                        y: s.points[0].y * CANVAS_SIZE,
                        text: layoutKanjiGuidedLabels([s], CANVAS_SIZE)[0]?.text ?? s.guideLabel,
                      }))
                  )
                : layoutKanjiGuidedLabels(targetGeom.strokes, CANVAS_SIZE, {
                    charWidth: 14,
                    labelHeight: 24,
                    pad: 6,
                  }).map((lbl, idx) => ({
                    key: `t-lbl-${idx}`,
                    x: lbl.x,
                    y: lbl.y,
                    text: lbl.text,
                  }))
              : [];
            return (
              <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-[var(--nook-bg)]/94 p-4 backdrop-blur-[2px]">
                <div className="grid w-full grid-cols-2 gap-2.5">
                  <div className="rounded-xl border border-[var(--nook-border)] bg-[var(--nook-surface)] p-2.5 text-center">
                    <div className="mb-1 text-[10px] font-medium text-[var(--nook-ink-muted)]">
                      {locale === "pt" ? "Sua tentativa" : "Your attempt"}
                    </div>
                    <svg
                      viewBox={`0 0 ${CANVAS_SIZE} ${CANVAS_SIZE}`}
                      className="aspect-square w-full"
                      aria-hidden="true"
                    >
                      {strokesToSvgPaths(gradedStrokes).map((p, idx) => {
                        const isBad = hasCloseHighlight && userHighlightSet.has(idx);
                        const strokeColor = isBad ? "var(--nook-warn)" : "var(--nook-stroke)";
                        const strokeOpacity = hasCloseHighlight
                          ? isBad
                            ? 1
                            : 0.28
                          : showAllUserOrderLabels
                            ? 0.62
                            : 0.88;
                        return p.dot ? (
                          <circle
                            key={idx}
                            cx={p.dot.x}
                            cy={p.dot.y}
                            r="7"
                            fill={strokeColor}
                            opacity={strokeOpacity}
                          />
                        ) : (
                          <path
                            key={idx}
                            d={p.d}
                            fill="none"
                            stroke={strokeColor}
                            strokeWidth={isBad ? "17" : "13"}
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            opacity={strokeOpacity}
                          />
                        );
                      })}
                      {userLabels.map((lbl) => (
                        <text
                          key={lbl.key}
                          x={lbl.x}
                          y={lbl.y}
                          fill="var(--nook-ink)"
                          stroke="var(--nook-surface)"
                          strokeWidth="12"
                          paintOrder="stroke"
                          fontSize={hasCloseHighlight ? "36" : "24"}
                          fontWeight="800"
                        >
                          {lbl.text}
                        </text>
                      ))}
                    </svg>
                  </div>

                  <div className="rounded-xl border border-[var(--nook-border)] bg-[var(--nook-surface)] p-2.5 text-center">
                    <div className="mb-1 text-[10px] font-medium text-[var(--nook-ink-muted)]">
                      {locale === "pt" ? "Modelo" : "Guided target"}
                    </div>
                    <svg
                      viewBox={`0 0 ${CANVAS_SIZE} ${CANVAS_SIZE}`}
                      className="aspect-square w-full"
                      aria-hidden="true"
                    >
                      {targetGeom?.strokes.map((s, idx) => {
                        const isHi = hasCloseHighlight && targetHighlightSet.has(idx);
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
                            strokeWidth={isHi ? "17" : "13"}
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            opacity={hasCloseHighlight ? (isHi ? 1 : 0.28) : 0.6}
                          />
                        );
                      })}
                      {targetLabels.map((lbl) => (
                        <text
                          key={lbl.key}
                          x={lbl.x}
                          y={lbl.y}
                          fill={hasCloseHighlight ? "var(--nook-ink)" : "var(--nook-accent)"}
                          stroke="var(--nook-surface)"
                          strokeWidth="12"
                          paintOrder="stroke"
                          fontSize={hasCloseHighlight ? "36" : "24"}
                          fontWeight="800"
                        >
                          {lbl.text}
                        </text>
                      ))}
                    </svg>
                  </div>
                </div>
              </div>
            );
          })()}
        </div>

        {feedback && (() => {
          const colonIdx = feedback.indexOf(":");
          const hasPrefix = colonIdx > 0 && colonIdx <= 24;
          const prefix = hasPrefix ? feedback.slice(0, colonIdx) : null;
          const body = hasPrefix ? feedback.slice(colonIdx + 1).trim() : feedback;
          const isRight = displayResult === "right";
          return (
            <div
              className={`flex w-full items-center justify-center gap-2 rounded-xl border px-3 py-2 text-xs ${
                isRight
                  ? "border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)] text-[var(--nook-accent)]"
                  : "border-[var(--nook-warn-border)] bg-[var(--nook-warn-soft)] text-[var(--nook-warn)]"
              }`}
            >
              {prefix ? (
                <>
                  <span
                    className={`shrink-0 rounded-md px-1.5 py-0.5 text-[10.5px] font-semibold leading-tight ${
                      isRight
                        ? "bg-[var(--nook-accent-soft)]"
                        : "bg-[var(--nook-warn-soft)]"
                    }`}
                  >
                    {prefix}
                  </span>
                  <span className="leading-snug">{body}</span>
                </>
              ) : (
                <span className="leading-snug">{feedback}</span>
              )}
            </div>
          );
        })()}

        {/* Single divider-free control row: Retry (left) + Continue (right) on compare popup; Guided (left), Undo (center), Check/Continue (right) on canvas */}
        <div className="grid w-full grid-cols-[auto_1fr_auto] items-center gap-2 pt-0.5">
          {compareOpen ? (
            <button
              type="button"
              onClick={() => setCompareOpen(false)}
              className="justify-self-start rounded-lg border border-[var(--nook-border-strong)] bg-[var(--nook-surface-2)] px-3.5 py-1.5 text-xs font-medium text-[var(--nook-ink)] transition-colors hover:opacity-90"
            >
              {locale === "pt" ? "Refazer" : "Retry"}
            </button>
          ) : (
            <button
              type="button"
              aria-pressed={mode === "guided"}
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
              {locale === "pt" ? "Guiado" : "Guided"}
            </button>
          )}

          {compareOpen ? (
            <div />
          ) : (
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
          )}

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
                onClick={() => {
                  if (gradedResult === null) {
                    setGradedResult("wrong");
                    setDisplayResult("wrong");
                    setFeedback(
                      locale === "pt"
                        ? "Guiado: Marcado para revisão. Trace para praticar ou toque em Continuar."
                        : "Guided: Marked for review. Trace to practice or tap Continue."
                    );
                    return;
                  }
                  onGrade(
                    resolveKanjiGrade(
                      mode,
                      gradedResult === "right",
                      gradedResult === "right"
                    )
                  );
                }}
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
