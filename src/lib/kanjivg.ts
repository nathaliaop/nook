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

/**
 * Canonical KanjiVG-normalized stroke geometries (0..1 space, tiny hane hooks omitted
 * so hooks remain visual-only and never cause false misses).
 */
export const KANJI_GEOMETRIES: Record<string, KanjiGeometry> = {
  "止": {
    kanji: "止",
    strokes: [
      { points: [{ x: 0.52, y: 0.18 }, { x: 0.52, y: 0.80 }], guideLabel: "1↓" },
      { points: [{ x: 0.52, y: 0.46 }, { x: 0.78, y: 0.46 }], guideLabel: "2→" },
      { points: [{ x: 0.30, y: 0.40 }, { x: 0.30, y: 0.80 }], guideLabel: "3↓" },
      { points: [{ x: 0.14, y: 0.80 }, { x: 0.86, y: 0.80 }], guideLabel: "4→" },
    ],
  },
  "早": {
    kanji: "早",
    strokes: [
      { points: [{ x: 0.28, y: 0.16 }, { x: 0.28, y: 0.48 }], guideLabel: "1↓" },
      { points: [{ x: 0.28, y: 0.16 }, { x: 0.72, y: 0.16 }, { x: 0.72, y: 0.48 }], guideLabel: "2┐" },
      { points: [{ x: 0.28, y: 0.32 }, { x: 0.72, y: 0.32 }], guideLabel: "3→" },
      { points: [{ x: 0.28, y: 0.48 }, { x: 0.72, y: 0.48 }], guideLabel: "4→" },
      { points: [{ x: 0.14, y: 0.66 }, { x: 0.86, y: 0.66 }], guideLabel: "5→" },
      { points: [{ x: 0.50, y: 0.48 }, { x: 0.50, y: 0.88 }], guideLabel: "6↓" },
    ],
  },
  "元": {
    kanji: "元",
    strokes: [
      { points: [{ x: 0.28, y: 0.22 }, { x: 0.72, y: 0.22 }], guideLabel: "1→" },
      { points: [{ x: 0.16, y: 0.44 }, { x: 0.84, y: 0.44 }], guideLabel: "2→" },
      { points: [{ x: 0.40, y: 0.44 }, { x: 0.34, y: 0.68 }, { x: 0.18, y: 0.84 }], guideLabel: "3↙" },
      { points: [{ x: 0.58, y: 0.44 }, { x: 0.58, y: 0.80 }, { x: 0.84, y: 0.80 }], guideLabel: "4└" },
    ],
  },
  "切": {
    kanji: "切",
    strokes: [
      { points: [{ x: 0.14, y: 0.44 }, { x: 0.46, y: 0.36 }], guideLabel: "1↗" },
      { points: [{ x: 0.28, y: 0.18 }, { x: 0.28, y: 0.68 }, { x: 0.44, y: 0.68 }], guideLabel: "2└" },
      { points: [{ x: 0.50, y: 0.26 }, { x: 0.84, y: 0.26 }, { x: 0.78, y: 0.82 }], guideLabel: "3┐" },
      { points: [{ x: 0.66, y: 0.26 }, { x: 0.52, y: 0.82 }], guideLabel: "4↙" },
    ],
  },
  "友": {
    kanji: "友",
    strokes: [
      { points: [{ x: 0.18, y: 0.30 }, { x: 0.82, y: 0.30 }], guideLabel: "1→" },
      { points: [{ x: 0.48, y: 0.14 }, { x: 0.34, y: 0.56 }, { x: 0.16, y: 0.82 }], guideLabel: "2↙" },
      { points: [{ x: 0.42, y: 0.48 }, { x: 0.74, y: 0.48 }, { x: 0.40, y: 0.84 }], guideLabel: "3┐" },
      { points: [{ x: 0.42, y: 0.56 }, { x: 0.82, y: 0.84 }], guideLabel: "4↘" },
    ],
  },
  "夫": {
    kanji: "夫",
    strokes: [
      { points: [{ x: 0.24, y: 0.32 }, { x: 0.76, y: 0.32 }], guideLabel: "1→" },
      { points: [{ x: 0.16, y: 0.52 }, { x: 0.84, y: 0.52 }], guideLabel: "2→" },
      { points: [{ x: 0.50, y: 0.14 }, { x: 0.46, y: 0.58 }, { x: 0.18, y: 0.86 }], guideLabel: "3↙" },
      { points: [{ x: 0.50, y: 0.52 }, { x: 0.82, y: 0.86 }], guideLabel: "4↘" },
    ],
  },
  "名": {
    kanji: "名",
    strokes: [
      { points: [{ x: 0.48, y: 0.14 }, { x: 0.24, y: 0.46 }], guideLabel: "1↙" },
      { points: [{ x: 0.46, y: 0.24 }, { x: 0.72, y: 0.24 }, { x: 0.22, y: 0.62 }], guideLabel: "2┐" },
      { points: [{ x: 0.38, y: 0.36 }, { x: 0.52, y: 0.46 }], guideLabel: "3↘" },
      { points: [{ x: 0.34, y: 0.58 }, { x: 0.34, y: 0.86 }], guideLabel: "4↓" },
      { points: [{ x: 0.34, y: 0.58 }, { x: 0.76, y: 0.58 }, { x: 0.76, y: 0.84 }], guideLabel: "5┐" },
      { points: [{ x: 0.34, y: 0.84 }, { x: 0.76, y: 0.84 }], guideLabel: "6→" },
    ],
  },
  "伝": {
    kanji: "伝",
    strokes: [
      { points: [{ x: 0.32, y: 0.16 }, { x: 0.14, y: 0.54 }], guideLabel: "1↙" },
      { points: [{ x: 0.24, y: 0.40 }, { x: 0.24, y: 0.86 }], guideLabel: "2↓" },
      { points: [{ x: 0.44, y: 0.26 }, { x: 0.82, y: 0.26 }], guideLabel: "3→" },
      { points: [{ x: 0.38, y: 0.48 }, { x: 0.88, y: 0.48 }], guideLabel: "4→" },
      { points: [{ x: 0.62, y: 0.48 }, { x: 0.44, y: 0.80 }, { x: 0.80, y: 0.76 }], guideLabel: "5∠" },
      { points: [{ x: 0.72, y: 0.64 }, { x: 0.86, y: 0.84 }], guideLabel: "6↘" },
    ],
  },
  "山": {
    kanji: "山",
    strokes: [
      { points: [{ x: 0.50, y: 0.16 }, { x: 0.50, y: 0.82 }], guideLabel: "1↓" },
      { points: [{ x: 0.22, y: 0.44 }, { x: 0.22, y: 0.82 }, { x: 0.78, y: 0.82 }], guideLabel: "2└" },
      { points: [{ x: 0.78, y: 0.42 }, { x: 0.78, y: 0.86 }], guideLabel: "3↓" },
    ],
  },
  "川": {
    kanji: "川",
    strokes: [
      { points: [{ x: 0.28, y: 0.20 }, { x: 0.26, y: 0.60 }, { x: 0.18, y: 0.84 }], guideLabel: "1↙" },
      { points: [{ x: 0.50, y: 0.22 }, { x: 0.50, y: 0.74 }], guideLabel: "2↓" },
      { points: [{ x: 0.74, y: 0.16 }, { x: 0.74, y: 0.86 }], guideLabel: "3↓" },
    ],
  },
  "手": {
    kanji: "手",
    strokes: [
      { points: [{ x: 0.72, y: 0.16 }, { x: 0.26, y: 0.24 }], guideLabel: "1↙" },
      { points: [{ x: 0.24, y: 0.42 }, { x: 0.76, y: 0.42 }], guideLabel: "2→" },
      { points: [{ x: 0.14, y: 0.62 }, { x: 0.86, y: 0.62 }], guideLabel: "3→" },
      { points: [{ x: 0.50, y: 0.22 }, { x: 0.50, y: 0.86 }], guideLabel: "4↓" },
    ],
  },
  "見": {
    kanji: "見",
    strokes: [
      { points: [{ x: 0.30, y: 0.14 }, { x: 0.30, y: 0.56 }], guideLabel: "1↓" },
      { points: [{ x: 0.30, y: 0.14 }, { x: 0.70, y: 0.14 }, { x: 0.70, y: 0.56 }], guideLabel: "2┐" },
      { points: [{ x: 0.30, y: 0.28 }, { x: 0.70, y: 0.28 }], guideLabel: "3→" },
      { points: [{ x: 0.30, y: 0.42 }, { x: 0.70, y: 0.42 }], guideLabel: "4→" },
      { points: [{ x: 0.30, y: 0.56 }, { x: 0.70, y: 0.56 }], guideLabel: "5→" },
      { points: [{ x: 0.42, y: 0.56 }, { x: 0.34, y: 0.74 }, { x: 0.18, y: 0.88 }], guideLabel: "6↙" },
      { points: [{ x: 0.58, y: 0.56 }, { x: 0.58, y: 0.84 }, { x: 0.84, y: 0.84 }], guideLabel: "7└" },
    ],
  },
  "行": {
    kanji: "行",
    strokes: [
      { points: [{ x: 0.36, y: 0.16 }, { x: 0.18, y: 0.38 }], guideLabel: "1↙" },
      { points: [{ x: 0.38, y: 0.36 }, { x: 0.16, y: 0.64 }], guideLabel: "2↙" },
      { points: [{ x: 0.28, y: 0.50 }, { x: 0.28, y: 0.88 }], guideLabel: "3↓" },
      { points: [{ x: 0.48, y: 0.24 }, { x: 0.82, y: 0.24 }], guideLabel: "4→" },
      { points: [{ x: 0.44, y: 0.48 }, { x: 0.88, y: 0.48 }], guideLabel: "5→" },
      { points: [{ x: 0.68, y: 0.48 }, { x: 0.68, y: 0.88 }], guideLabel: "6↓" },
    ],
  },
};

function dist(a: Point, b: Point): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

/**
 * Strip tiny trailing hane hooks (< 12% of total stroke length with sharp reversal)
 * so decorative hooks never penalize a valid Freestyle stroke.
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
    if ((tailLen + segLen) / totalLen > 0.12) break;
    const prevDx = trimmed[trimmed.length - 2].x - trimmed[trimmed.length - 3].x;
    const prevDy = trimmed[trimmed.length - 2].y - trimmed[trimmed.length - 3].y;
    const curDx = trimmed[trimmed.length - 1].x - trimmed[trimmed.length - 2].x;
    const curDy = trimmed[trimmed.length - 1].y - trimmed[trimmed.length - 2].y;
    const mag = Math.hypot(prevDx, prevDy) * Math.hypot(curDx, curDy);
    if (mag > 0 && (prevDx * curDx + prevDy * curDy) / mag < -0.2) {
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
    const refPts = geom.strokes[i].points;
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
    if (startDrift > 0.36 || endDrift > 0.38) {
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
export function resolveKanjiGrade(mode: "freestyle" | "guided" | "paper", selfPassed: boolean): boolean {
  if (mode === "guided") return false;
  return selfPassed;
}
