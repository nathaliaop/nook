/**
 * Kanji stroke validation & Guided overlay engine.
 *
 * Stroke path data in `src/data/kanjivg-subset.json` is derived from KanjiVG
 * (Copyright (C) 2009-2011 Ulrich Apel, https://kanjivg.tagaini.net),
 * licensed under Creative Commons Attribution-Share Alike 3.0 (CC BY-SA 3.0).
 */
import kanjivgSubset from "@/data/kanjivg-subset.json";

export interface Point {
  x: number;
  y: number;
}

export interface KanjiStrokeRef {
  /** Normalized 0..1 polyline waypoints representing canonical KanjiVG stroke direction */
  points: Point[];
  /** Visual-only label for Guided mode (e.g., "1↓", "2→") */
  guideLabel: string;
}

export interface KanjiGeometry {
  kanji: string;
  strokes: KanjiStrokeRef[];
}

export const KANJI_GEOMETRIES: Record<string, KanjiGeometry> =
  kanjivgSubset as Record<string, KanjiGeometry>;

function dist(a: Point, b: Point): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

/**
 * Strip tiny trailing hane hooks (< 12% of total stroke length with sharp reversal)
 * so decorative hooks remain visual-only and never penalize a valid Freestyle stroke.
 */
export function stripHaneHook(stroke: Point[]): Point[] {
  if (stroke.length < 4) return stroke;
  let totalLen = 0;
  for (let i = 1; i < stroke.length; i++) {
    totalLen += dist(stroke[i - 1], stroke[i]);
  }
  if (totalLen < 1e-4) return stroke;

  const trimmed = [...stroke];
  let tailLen = 0;
  while (trimmed.length > 3) {
    const segLen = dist(trimmed[trimmed.length - 2], trimmed[trimmed.length - 1]);
    if ((tailLen + segLen) / totalLen > 0.14) break;
    const prevDx = trimmed[trimmed.length - 2].x - trimmed[trimmed.length - 3].x;
    const prevDy = trimmed[trimmed.length - 2].y - trimmed[trimmed.length - 3].y;
    const curDx = trimmed[trimmed.length - 1].x - trimmed[trimmed.length - 2].x;
    const curDy = trimmed[trimmed.length - 1].y - trimmed[trimmed.length - 2].y;
    const mag = Math.hypot(prevDx, prevDy) * Math.hypot(curDx, curDy);
    if (mag > 0 && (prevDx * curDx + prevDy * curDy) / mag < -0.15) {
      trimmed.pop();
      tailLen += segLen;
    } else {
      break;
    }
  }
  return trimmed;
}

function directionCosine(aStart: Point, aEnd: Point, bStart: Point, bEnd: Point): number {
  const ax = aEnd.x - aStart.x;
  const ay = aEnd.y - aStart.y;
  const bx = bEnd.x - bStart.x;
  const by = bEnd.y - bStart.y;
  const mag = Math.hypot(ax, ay) * Math.hypot(bx, by);
  if (mag < 1e-5) return 0;
  return (ax * bx + ay * by) / mag;
}

export interface FreestyleValidationResult {
  passed: boolean;
  reason?: string;
  failedStrokeIndex?: number;
}

/**
 * Validate Freestyle strokes (in canvas pixel coordinates) against KanjiVG stroke order
 * and stroke direction.
 */
export function validateKanjiFreestyle(
  kanji: string,
  rawStrokes: Point[][],
  canvasSize: number
): FreestyleValidationResult {
  const geom = KANJI_GEOMETRIES[kanji];
  if (!geom) {
    return {
      passed: rawStrokes.length > 0,
      reason: rawStrokes.length > 0 ? undefined : "Draw the kanji first.",
    };
  }

  if (rawStrokes.length !== geom.strokes.length) {
    return {
      passed: false,
      reason: `Expected ${geom.strokes.length} strokes, drew ${rawStrokes.length}.`,
    };
  }

  for (let i = 0; i < geom.strokes.length; i++) {
    const refPts = stripHaneHook(geom.strokes[i].points);
    const normUser = stripHaneHook(
      rawStrokes[i].map((p) => ({ x: p.x / canvasSize, y: p.y / canvasSize }))
    );

    if (normUser.length < 2) {
      return {
        passed: false,
        failedStrokeIndex: i,
        reason: `Stroke ${i + 1} was too short.`,
      };
    }

    const uStart = normUser[0];
    const uEnd = normUser[normUser.length - 1];
    const rStart = refPts[0];
    const rEnd = refPts[refPts.length - 1];

    // Direction check (rejects reversed strokes or wrong stroke order)
    const cos = directionCosine(uStart, uEnd, rStart, rEnd);
    if (cos < 0.45) {
      return {
        passed: false,
        failedStrokeIndex: i,
        reason: `Stroke ${i + 1} direction or order didn’t match KanjiVG.`,
      };
    }

    // Position check (tolerant of natural handwriting proportions, catches swapped order)
    const startDrift = dist(uStart, rStart);
    const endDrift = dist(uEnd, rEnd);
    if (startDrift > 0.38 || endDrift > 0.4) {
      return {
        passed: false,
        failedStrokeIndex: i,
        reason: `Stroke ${i + 1} placement didn’t match expected stroke order.`,
      };
    }
  }

  return { passed: true };
}

/**
 * Invariant helper: Guided mode completions NEVER count as Right.
 */
export function resolveKanjiGrade(
  mode: "freestyle" | "guided" | "paper",
  selfPassed: boolean
): boolean {
  if (mode === "guided") return false;
  return selfPassed;
}
