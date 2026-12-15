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

function polylineLength(pts: Point[]): number {
  let total = 0;
  for (let i = 1; i < pts.length; i++) {
    total += dist(pts[i - 1], pts[i]);
  }
  return total;
}

/**
 * Evenly resample a polyline to `count` points by cumulative arc length.
 */
export function resamplePolyline(pts: Point[], count: number = 6): Point[] {
  if (pts.length === 0) return [];
  if (pts.length === 1 || count <= 1) return [pts[0]];

  const totalLen = polylineLength(pts);
  if (totalLen < 1e-5) {
    return Array.from({ length: count }, () => pts[0]);
  }

  const sampled: Point[] = [pts[0]];
  const step = totalLen / (count - 1);
  let targetDist = step;
  let acc = 0;

  for (let i = 1; i < pts.length && sampled.length < count - 1; i++) {
    const segStart = pts[i - 1];
    const segEnd = pts[i];
    const segLen = dist(segStart, segEnd);
    if (segLen < 1e-6) continue;

    while (acc + segLen >= targetDist && sampled.length < count - 1) {
      const t = (targetDist - acc) / segLen;
      sampled.push({
        x: segStart.x + (segEnd.x - segStart.x) * t,
        y: segStart.y + (segEnd.y - segStart.y) * t,
      });
      targetDist += step;
    }
    acc += segLen;
  }

  while (sampled.length < count) {
    sampled.push(pts[pts.length - 1]);
  }
  return sampled;
}

interface BoundingBox {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
  width: number;
  height: number;
  cx: number;
  cy: number;
}

function computeBoundingBox(strokes: Point[][]): BoundingBox {
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  for (const stroke of strokes) {
    for (const p of stroke) {
      if (p.x < minX) minX = p.x;
      if (p.x > maxX) maxX = p.x;
      if (p.y < minY) minY = p.y;
      if (p.y > maxY) maxY = p.y;
    }
  }
  if (!Number.isFinite(minX)) {
    return { minX: 0, maxX: 1, minY: 0, maxY: 1, width: 1, height: 1, cx: 0.5, cy: 0.5 };
  }
  const width = maxX - minX;
  const height = maxY - minY;
  return {
    minX,
    maxX,
    minY,
    maxY,
    width,
    height,
    cx: (minX + maxX) / 2,
    cy: (minY + maxY) / 2,
  };
}

/**
 * Strip tiny trailing hane hooks (< 14% of total stroke length with sharp reversal)
 * so decorative hooks remain visual-only and never penalize a valid Freestyle stroke.
 */
export function stripHaneHook(stroke: Point[]): Point[] {
  if (stroke.length < 4) return stroke;
  const totalLen = polylineLength(stroke);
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
 * Validate Freestyle strokes (in canvas pixel coordinates) against KanjiVG stroke order,
 * direction, and multi-point stroke shape, using uniform bounding-box alignment so
 * writing slightly smaller or off-center never causes false rejections.
 */
export function validateKanjiFreestyle(
  kanji: string,
  rawStrokes: Point[][],
  canvasSize: number
): FreestyleValidationResult {
  if (!Number.isFinite(canvasSize) || canvasSize <= 0) {
    return { passed: false, reason: "Invalid canvas size." };
  }
  const hasInvalidPoint = rawStrokes.some((stroke) =>
    stroke.some((p) => !Number.isFinite(p.x) || !Number.isFinite(p.y))
  );
  if (hasInvalidPoint) {
    return { passed: false, reason: "Invalid stroke coordinates." };
  }
  const geom = Object.hasOwn(KANJI_GEOMETRIES, kanji) ? KANJI_GEOMETRIES[kanji] : undefined;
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

  const refStrokes = geom.strokes.map((s) => stripHaneHook(s.points));
  const rawNormUser = rawStrokes.map((s) =>
    stripHaneHook(s.map((p) => ({ x: p.x / canvasSize, y: p.y / canvasSize })))
  );

  // Uniformly align the whole drawn character's bounding box to the reference bounding box
  // so natural size and placement differences don't trigger false fails.
  const refBox = computeBoundingBox(refStrokes);
  const userBox = computeBoundingBox(rawNormUser);
  const refSpan = Math.max(refBox.width, refBox.height, 0.15);
  const userSpan = Math.max(userBox.width, userBox.height, 0.05);
  const scale = refSpan / userSpan;

  const alignedUserStrokes = rawNormUser.map((stroke) =>
    stroke.map((p) => ({
      x: refBox.cx + (p.x - userBox.cx) * scale,
      y: refBox.cy + (p.y - userBox.cy) * scale,
    }))
  );

  for (let i = 0; i < refStrokes.length; i++) {
    const refPts = refStrokes[i];
    const normUser = alignedUserStrokes[i];

    if (normUser.length < 2 || polylineLength(normUser) < 0.02) {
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
    const refChord = dist(rStart, rEnd);
    if (refChord > 0.1) {
      const cos = directionCosine(uStart, uEnd, rStart, rEnd);
      if (cos < 0.45) {
        return {
          passed: false,
          failedStrokeIndex: i,
          reason: "Stroke order didn’t match.",
        };
      }
    }

    // Multi-point shape & position check (6 evenly spaced waypoints along each stroke)
    const rSamples = resamplePolyline(refPts, 6);
    const uSamples = resamplePolyline(normUser, 6);
    let totalDrift = 0;
    let maxDrift = 0;
    for (let k = 0; k < rSamples.length; k++) {
      const d = dist(uSamples[k], rSamples[k]);
      totalDrift += d;
      if (d > maxDrift) maxDrift = d;
    }
    const avgDrift = totalDrift / rSamples.length;

    if (avgDrift > 0.24 || maxDrift > 0.34) {
      return {
        passed: false,
        failedStrokeIndex: i,
        reason: "Stroke order didn’t match.",
      };
    }

    // Corner / curve bend check: catches drawing a straight diagonal slash for bent strokes (e.g. ┐ in 口/日/田)
    const refLen = polylineLength(refPts);
    const refBendRatio = refLen / Math.max(refChord, 0.05);
    if (refBendRatio >= 1.22) {
      const userLen = polylineLength(normUser);
      const userChord = dist(uStart, uEnd);
      const userBendRatio = userLen / Math.max(userChord, 0.05);
      if (userBendRatio < 1.09) {
        return {
          passed: false,
          failedStrokeIndex: i,
          reason: "Stroke order didn’t match.",
        };
      }
    }
  }

  return { passed: true };
}

/**
 * Invariant helper: Guided mode completions NEVER count as Right unless the
 * learner already passed Freestyle unassisted on this card before opening the guide.
 */
export function resolveKanjiGrade(
  mode: "freestyle" | "guided" | "paper",
  selfPassed: boolean,
  passedUnassisted = false
): boolean {
  if (passedUnassisted) return true;
  if (mode === "guided") return false;
  return selfPassed;
}
