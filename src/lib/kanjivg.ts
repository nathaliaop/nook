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

function stripTrailingHookForBendCheck(stroke: Point[]): Point[] {
  if (stroke.length < 4) return stroke;
  const totalLen = polylineLength(stroke);
  if (totalLen < 1e-4) return stroke;

  const trimmed = [...stroke];
  let tailLen = 0;
  while (trimmed.length > 3) {
    const segLen = dist(trimmed[trimmed.length - 2], trimmed[trimmed.length - 1]);
    if ((tailLen + segLen) / totalLen > 0.2) break;
    const prevDx = trimmed[trimmed.length - 2].x - trimmed[trimmed.length - 3].x;
    const prevDy = trimmed[trimmed.length - 2].y - trimmed[trimmed.length - 3].y;
    const curDx = trimmed[trimmed.length - 1].x - trimmed[trimmed.length - 2].x;
    const curDy = trimmed[trimmed.length - 1].y - trimmed[trimmed.length - 2].y;
    const mag = Math.hypot(prevDx, prevDy) * Math.hypot(curDx, curDy);
    if (mag > 0 && (prevDx * curDx + prevDy * curDy) / mag < 0.2) {
      trimmed.pop();
      tailLen += segLen;
    } else {
      break;
    }
  }
  return trimmed;
}

function polylineBendRatio(pts: Point[]): number {
  if (pts.length < 2) return 1;
  const chord = dist(pts[0], pts[pts.length - 1]);
  return polylineLength(pts) / Math.max(chord, 0.05);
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

export interface FreestyleStrokeDiagnosis {
  /** True when the attempt is close enough (<= 3 problem strokes) to highlight specific strokes. */
  isClose: boolean;
  /** True when the attempt looks like a different/unrecognizable character rather than an order error. */
  isGrossMismatch?: boolean;
  /** Indices in the learner's drawn strokes that were off (reversed, off-shape, or extra). */
  wrongUserStrokeIndices: number[];
  /** Indices in the reference KanjiVG strokes that were missed (not drawn). */
  missingGhostStrokeIndices: number[];
  /** Indices in the reference KanjiVG strokes matching wrongUserStrokeIndices. */
  expectedGhostStrokeIndices: number[];
}

export interface FreestyleValidationResult {
  passed: boolean;
  reason?: string;
  reasonPt?: string;
  failedStrokeIndex?: number;
  diagnosis?: FreestyleStrokeDiagnosis;
}

function describeStrokeDirection(start: Point, end: Point, locale: "en" | "pt"): string {
  const deg = (Math.atan2(end.y - start.y, end.x - start.x) * 180) / Math.PI;
  if (deg >= -22.5 && deg < 22.5) return locale === "pt" ? "esquerda→direita" : "left→right";
  if (deg >= 22.5 && deg < 67.5) return locale === "pt" ? "cima-esq→baixo-dir" : "top-left→bottom-right";
  if (deg >= 67.5 && deg < 112.5) return locale === "pt" ? "cima→baixo" : "top→bottom";
  if (deg >= 112.5 && deg < 157.5) return locale === "pt" ? "cima-dir→baixo-esq" : "top-right→bottom-left";
  if (deg >= 157.5 || deg < -157.5) return locale === "pt" ? "direita→esquerda" : "right→left";
  if (deg >= -157.5 && deg < -112.5) return locale === "pt" ? "baixo-dir→cima-esq" : "bottom-right→top-left";
  if (deg >= -112.5 && deg < -67.5) return locale === "pt" ? "baixo→cima" : "bottom→top";
  return locale === "pt" ? "baixo-esq→cima-dir" : "bottom-left→top-right";
}

function alignByBoxes(
  strokes: Point[][],
  userBox: BoundingBox,
  refBox: BoundingBox,
  anisotropic: boolean
): { aligned: Point[][]; aspectDistortion: number } {
  const refSpan = Math.max(refBox.width, refBox.height, 0.15);
  const userSpan = Math.max(userBox.width, userBox.height, 0.05);
  let sx = refSpan / userSpan;
  let sy = sx;
  if (
    anisotropic &&
    refBox.width >= 0.12 &&
    refBox.height >= 0.12 &&
    userBox.width >= 0.08 &&
    userBox.height >= 0.08
  ) {
    const rawSx = refBox.width / userBox.width;
    const rawSy = refBox.height / userBox.height;
    const ratio = rawSx / rawSy;
    const maxAspect = 1.75;
    if (ratio > maxAspect) {
      const mid = Math.sqrt(rawSx * rawSy);
      sx = mid * Math.sqrt(maxAspect);
      sy = mid / Math.sqrt(maxAspect);
    } else if (ratio < 1 / maxAspect) {
      const mid = Math.sqrt(rawSx * rawSy);
      sx = mid / Math.sqrt(maxAspect);
      sy = mid * Math.sqrt(maxAspect);
    } else {
      sx = rawSx;
      sy = rawSy;
    }
  }
  const aligned = strokes.map((stroke) =>
    stroke.map((p) => ({
      x: refBox.cx + (p.x - userBox.cx) * sx,
      y: refBox.cy + (p.y - userBox.cy) * sy,
    }))
  );
  return { aligned, aspectDistortion: Math.abs(Math.log(sx / sy)) };
}

function alignUserStrokesToRef(
  rawStrokes: Point[][],
  refStrokes: Point[][],
  canvasSize: number
): Point[][] {
  const rawNormUser = rawStrokes.map((s) =>
    stripHaneHook(s.map((p) => ({ x: p.x / canvasSize, y: p.y / canvasSize })))
  );
  const refBox = computeBoundingBox(refStrokes);
  const userBox = computeBoundingBox(rawNormUser);
  return alignByBoxes(rawNormUser, userBox, refBox, false).aligned;
}

function segmentsProperlyCross(a1: Point, a2: Point, b1: Point, b2: Point): boolean {
  const cross = (o: Point, a: Point, b: Point) =>
    (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);
  const d1 = cross(b1, b2, a1);
  const d2 = cross(b1, b2, a2);
  const d3 = cross(a1, a2, b1);
  const d4 = cross(a1, a2, b2);
  return (
    ((d1 > 0 && d2 < 0) || (d1 < 0 && d2 > 0)) &&
    ((d3 > 0 && d4 < 0) || (d3 < 0 && d4 > 0))
  );
}

function pointToSegmentDistance(p: Point, a: Point, b: Point): number {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const lenSq = dx * dx + dy * dy;
  if (lenSq < 1e-10) return dist(p, a);
  const t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / lenSq));
  return Math.hypot(p.x - (a.x + t * dx), p.y - (a.y + t * dy));
}

function segmentToSegmentRelation(
  a1: Point,
  a2: Point,
  b1: Point,
  b2: Point
): { d: number; crosses: boolean } {
  if (segmentsProperlyCross(a1, a2, b1, b2)) return { d: 0, crosses: true };
  return {
    d: Math.min(
      pointToSegmentDistance(a1, b1, b2),
      pointToSegmentDistance(a2, b1, b2),
      pointToSegmentDistance(b1, a1, a2),
      pointToSegmentDistance(b2, a1, a2)
    ),
    crosses: false,
  };
}

interface StrokeStructure {
  span: number;
  cx: number[];
  cy: number[];
  minY: number[];
  maxY: number[];
  minX: number[];
  maxX: number[];
  crosses: boolean[][];
  minDist: number[][];
}

function buildStrokeStructure(strokes: Point[][]): StrokeStructure {
  const n = strokes.length;
  const box = computeBoundingBox(strokes);
  const span = Math.max(box.width, box.height, 0.1);
  const sampled = strokes.map((s) => (s.length >= 2 ? resamplePolyline(s, 6) : s));
  const cx: number[] = [];
  const cy: number[] = [];
  const minY: number[] = [];
  const maxY: number[] = [];
  const minX: number[] = [];
  const maxX: number[] = [];

  for (let i = 0; i < n; i++) {
    const pts = sampled[i];
    let sx = 0;
    let sy = 0;
    let mnY = Infinity;
    let mxY = -Infinity;
    let mnX = Infinity;
    let mxX = -Infinity;
    for (const p of pts) {
      sx += p.x;
      sy += p.y;
      if (p.y < mnY) mnY = p.y;
      if (p.y > mxY) mxY = p.y;
      if (p.x < mnX) mnX = p.x;
      if (p.x > mxX) mxX = p.x;
    }
    const len = pts.length || 1;
    cx.push(sx / len);
    cy.push(sy / len);
    minY.push(Number.isFinite(mnY) ? mnY : 0);
    maxY.push(Number.isFinite(mxY) ? mxY : 0);
    minX.push(Number.isFinite(mnX) ? mnX : 0);
    maxX.push(Number.isFinite(mxX) ? mxX : 0);
  }

  const crosses: boolean[][] = Array.from({ length: n }, () => new Array<boolean>(n).fill(false));
  const minDist: number[][] = Array.from({ length: n }, () => new Array<number>(n).fill(0));
  for (let i = 0; i < n; i++) {
    const a = sampled[i];
    for (let j = i + 1; j < n; j++) {
      const b = sampled[j];
      let bestD = Infinity;
      let anyCross = false;
      for (let ai = 1; ai < a.length; ai++) {
        for (let bi = 1; bi < b.length; bi++) {
          const rel = segmentToSegmentRelation(a[ai - 1], a[ai], b[bi - 1], b[bi]);
          if (rel.crosses) anyCross = true;
          if (rel.d < bestD) bestD = rel.d;
        }
      }
      const normD = Number.isFinite(bestD) ? bestD / span : 1;
      crosses[i][j] = anyCross;
      crosses[j][i] = anyCross;
      minDist[i][j] = normD;
      minDist[j][i] = normD;
    }
  }
  return { span, cx, cy, minY, maxY, minX, maxX, crosses, minDist };
}

interface RefStrokeMeta {
  samples: Point[];
  len: number;
  chord: number;
  bend: number;
  trimmedBend: number;
  start: Point;
  end: Point;
}

interface BipartiteEdgeInfo {
  r: number;
  drift: number;
  maxDrift: number;
  absCos: number;
  cost: number;
  isReversed: boolean;
}

function buildRefStrokeMeta(refStrokes: Point[][]): RefStrokeMeta[] {
  return refStrokes.map((pts) => ({
    samples: resamplePolyline(pts, 6),
    len: polylineLength(pts),
    chord: pts.length >= 2 ? dist(pts[0], pts[pts.length - 1]) : 0,
    bend: polylineBendRatio(pts),
    trimmedBend: polylineBendRatio(stripTrailingHookForBendCheck(pts)),
    start: pts[0],
    end: pts[pts.length - 1],
  }));
}

function evaluateStrokePairEdge(
  uPts: Point[],
  uSamples: Point[],
  rMeta: RefStrokeMeta,
  opts: {
    maxDrift: number;
    strictBendGuard?: boolean;
    orientationWeight: number;
    dirPenalty: number;
  }
): Omit<BipartiteEdgeInfo, "r"> | null {
  const uLen = polylineLength(uPts);
  const uStart = uPts[0];
  const uEnd = uPts[uPts.length - 1];
  const uChord = dist(uStart, uEnd);
  const uBend = polylineBendRatio(uPts);
  const uTrimmedBend = polylineBendRatio(stripTrailingHookForBendCheck(uPts));
  const rSamples = rMeta.samples;

  let fwd = 0;
  let rev = 0;
  let maxFwd = 0;
  let maxRev = 0;
  for (let k = 0; k < rSamples.length; k++) {
    const df = dist(uSamples[k], rSamples[k]);
    const dr = dist(uSamples[rSamples.length - 1 - k], rSamples[k]);
    fwd += df;
    rev += dr;
    if (df > maxFwd) maxFwd = df;
    if (dr > maxRev) maxRev = dr;
  }
  const fwdAvg = fwd / rSamples.length;
  const revAvg = rev / rSamples.length;
  const rawCos =
    rMeta.chord > 0.05 && uChord > 0.05
      ? directionCosine(uStart, uEnd, rMeta.start, rMeta.end)
      : 1;
  const isReversed =
    revAvg + 0.025 < fwdAvg &&
    (rMeta.chord <= 0.1 || rMeta.trimmedBend >= 1.35 || rawCos < 0.25);
  const drift = Math.min(fwdAvg, revAvg);
  const maxDrift = revAvg < fwdAvg ? maxRev : maxFwd;
  if (drift > opts.maxDrift) return null;

  // Prevent tiny dots/ticks from stealing full-length strokes in either direction
  const maxLen = Math.max(uLen, rMeta.len, 1e-6);
  const lenRatio = Math.min(uLen, rMeta.len) / maxLen;
  if (maxLen > 0.14 && lenRatio < 0.36) return null;

  // Prevent sharply bent corner strokes (e.g. ┐, フ) from matching straight strokes/ticks
  const bendDiff = Math.abs(uBend - rMeta.bend);
  if (
    ((uBend >= 1.35 && rMeta.bend < 1.12) || (rMeta.bend >= 1.35 && uBend < 1.12)) &&
    Math.min(uLen, rMeta.len) < 0.12
  ) {
    return null;
  }
  if (
    opts.strictBendGuard &&
    maxLen > 0.22 &&
    ((rMeta.trimmedBend >= 1.45 && uTrimmedBend < 1.15) ||
      (uTrimmedBend >= 1.45 && rMeta.trimmedBend < 1.15))
  ) {
    return null;
  }

  // Prevent perpendicular straight strokes from stealing orthogonal reference strokes
  let absCos = 1;
  if (rMeta.bend < 1.35 && uBend < 1.35 && rMeta.chord > 0.05 && uChord > 0.05) {
    absCos = Math.abs(rawCos);
    if (absCos < 0.55) return null;
  }

  const dirPenalty = revAvg < fwdAvg && rMeta.chord > 0.12 ? opts.dirPenalty : 0;
  const bendPenalty = bendDiff > 0.15 ? (bendDiff - 0.15) * 0.12 : 0;
  const cost =
    drift + (1 - absCos) * opts.orientationWeight + (1 - lenRatio) * 0.04 + dirPenalty + bendPenalty;
  return { drift, maxDrift, absCos, cost, isReversed };
}

/**
 * Exact min-cost max-cardinality bipartite matching via successive shortest
 * augmenting paths (Bellman-Ford on the tiny residual graph of size U + R).
 */
function solveMinCostBipartiteMatch(
  uStrokes: Point[][],
  rMetaList: RefStrokeMeta[],
  opts: {
    uAllowed?: Set<number>;
    rAllowed?: Set<number>;
    maxDrift: number;
    strictBendGuard?: boolean;
    orientationWeight: number;
    dirPenalty: number;
  }
): {
  matchU: number[];
  matchR: number[];
  edgeByPair: Map<string, BipartiteEdgeInfo>;
} {
  const uCount = uStrokes.length;
  const rCount = rMetaList.length;
  const uSamplesList = uStrokes.map((pts) => (pts.length >= 2 ? resamplePolyline(pts, 6) : null));
  const adj: Array<BipartiteEdgeInfo[]> = Array.from({ length: uCount }, () => []);
  const edgeByPair = new Map<string, BipartiteEdgeInfo>();

  for (let u = 0; u < uCount; u++) {
    if (opts.uAllowed && !opts.uAllowed.has(u)) continue;
    const uPts = uStrokes[u];
    const uSamples = uSamplesList[u];
    if (!uSamples || uPts.length < 2) continue;
    for (let r = 0; r < rCount; r++) {
      if (opts.rAllowed && !opts.rAllowed.has(r)) continue;
      const evaluated = evaluateStrokePairEdge(uPts, uSamples, rMetaList[r], opts);
      if (!evaluated) continue;
      const edge: BipartiteEdgeInfo = { r, ...evaluated };
      adj[u].push(edge);
      edgeByPair.set(`${u}:${r}`, edge);
    }
  }

  const matchU = new Array<number>(uCount).fill(-1);
  const matchR = new Array<number>(rCount).fill(-1);
  const INF = 1e9;
  const totalNodes = uCount + rCount;

  while (true) {
    const distNode = new Array<number>(totalNodes).fill(INF);
    const parentNode = new Array<number>(totalNodes).fill(-1);
    for (let u = 0; u < uCount; u++) {
      if (matchU[u] === -1 && (!opts.uAllowed || opts.uAllowed.has(u))) {
        distNode[u] = 0;
      }
    }

    for (let iter = 0; iter < totalNodes - 1; iter++) {
      let updated = false;
      for (let u = 0; u < uCount; u++) {
        const du = distNode[u];
        if (du >= INF / 2) continue;
        for (const edge of adj[u]) {
          if (matchU[u] === edge.r) continue;
          const rNode = uCount + edge.r;
          const nd = du + edge.cost;
          if (nd + 1e-9 < distNode[rNode]) {
            distNode[rNode] = nd;
            parentNode[rNode] = u;
            updated = true;
          }
        }
      }
      for (let r = 0; r < rCount; r++) {
        const u = matchR[r];
        if (u === -1) continue;
        const rNode = uCount + r;
        const dr = distNode[rNode];
        if (dr >= INF / 2) continue;
        const edge = edgeByPair.get(`${u}:${r}`);
        if (!edge) continue;
        const nd = dr - edge.cost;
        if (nd + 1e-9 < distNode[u]) {
          distNode[u] = nd;
          parentNode[u] = rNode;
          updated = true;
        }
      }
      if (!updated) break;
    }

    let bestR = -1;
    let bestCost = INF;
    for (let r = 0; r < rCount; r++) {
      if (matchR[r] !== -1 || (opts.rAllowed && !opts.rAllowed.has(r))) continue;
      const d = distNode[uCount + r];
      if (d < bestCost) {
        bestCost = d;
        bestR = r;
      }
    }
    if (bestR === -1 || bestCost >= INF / 2) break;

    let curR = bestR;
    while (curR !== -1) {
      const u = parentNode[uCount + curR];
      if (u === -1) break;
      const prevRNode = parentNode[u];
      const prevR = prevRNode >= uCount ? prevRNode - uCount : -1;
      matchU[u] = curR;
      matchR[curR] = u;
      curR = prevR;
    }
  }

  return { matchU, matchR, edgeByPair };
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
    return {
      passed: false,
      reason: "Invalid canvas size.",
      reasonPt: "Tamanho da tela inválido.",
    };
  }
  const hasInvalidPoint = rawStrokes.some((stroke) =>
    stroke.some((p) => !Number.isFinite(p.x) || !Number.isFinite(p.y))
  );
  if (hasInvalidPoint) {
    return {
      passed: false,
      reason: "Invalid stroke coordinates.",
      reasonPt: "Coordenadas de traço inválidas.",
    };
  }
  const geom = Object.hasOwn(KANJI_GEOMETRIES, kanji) ? KANJI_GEOMETRIES[kanji] : undefined;
  if (!geom) {
    return {
      passed: rawStrokes.length > 0,
      reason: rawStrokes.length > 0 ? undefined : "Draw the kanji first.",
      reasonPt: rawStrokes.length > 0 ? undefined : "Desenhe o kanji primeiro.",
    };
  }

  const refStrokes = geom.strokes.map((s) => stripHaneHook(s.points));
  const rMetaList = buildRefStrokeMeta(refStrokes);

  if (rawStrokes.length !== geom.strokes.length) {
    const countDiff = Math.abs(rawStrokes.length - geom.strokes.length);
    const farDiagnosis: FreestyleStrokeDiagnosis = {
      isClose: false,
      isGrossMismatch: true,
      wrongUserStrokeIndices: [],
      missingGhostStrokeIndices: [],
      expectedGhostStrokeIndices: [],
    };
    if (
      rawStrokes.length === 0 ||
      countDiff > 3 ||
      rawStrokes.length < Math.ceil(geom.strokes.length * 0.5)
    ) {
      return {
        passed: false,
        reason: `Count: Expected ${geom.strokes.length}, drew ${rawStrokes.length}.`,
        reasonPt: `Traços: Esperava ${geom.strokes.length}, você fez ${rawStrokes.length}.`,
        diagnosis: farDiagnosis,
      };
    }

    // Close stroke count: generate candidate matchings across raw, uniform, and
    // aspect-matched alignments (plus leave-one-out inlier alignments when off by 1
    // stroke), then select the globally best match using inlier re-alignment +
    // pairwise stroke topology (crossings, contacts, spatial ordering) so omitted
    // or narrow strokes never cascade-shift onto strokes in another radical.
    const rawNormUser = rawStrokes.map((s) =>
      stripHaneHook(s.map((p) => ({ x: p.x / canvasSize, y: p.y / canvasSize })))
    );
    const uCount = rawNormUser.length;
    const rCount = refStrokes.length;
    const uStruct = buildStrokeStructure(rawNormUser);
    const rStruct = buildStrokeStructure(refStrokes);
    const fullUBox = computeBoundingBox(rawNormUser);
    const fullRBox = computeBoundingBox(refStrokes);

    const matchOpts = {
      maxDrift: 0.24,
      orientationWeight: 0.24,
      dirPenalty: 0.03,
    };

    const seenMatchings = new Set<string>();
    const candidateMatchings: number[][] = [];
    const addCandidate = (matchU: number[]) => {
      const key = matchU.join(",");
      if (!seenMatchings.has(key)) {
        seenMatchings.add(key);
        candidateMatchings.push(matchU);
      }
    };

    addCandidate(solveMinCostBipartiteMatch(rawNormUser, rMetaList, matchOpts).matchU);
    addCandidate(
      solveMinCostBipartiteMatch(
        alignByBoxes(rawNormUser, fullUBox, fullRBox, false).aligned,
        rMetaList,
        matchOpts
      ).matchU
    );
    addCandidate(
      solveMinCostBipartiteMatch(
        alignByBoxes(rawNormUser, fullUBox, fullRBox, true).aligned,
        rMetaList,
        matchOpts
      ).matchU
    );

    if (rCount - uCount === 1) {
      for (let m = 0; m < rCount; m++) {
        const rSub = refStrokes.filter((_, i) => i !== m);
        const rAllowed = new Set<number>();
        for (let i = 0; i < rCount; i++) {
          if (i !== m) rAllowed.add(i);
        }
        const rSubBox = computeBoundingBox(rSub);
        addCandidate(
          solveMinCostBipartiteMatch(
            alignByBoxes(rawNormUser, fullUBox, rSubBox, false).aligned,
            rMetaList,
            { ...matchOpts, rAllowed }
          ).matchU
        );
        addCandidate(
          solveMinCostBipartiteMatch(
            alignByBoxes(rawNormUser, fullUBox, rSubBox, true).aligned,
            rMetaList,
            { ...matchOpts, rAllowed }
          ).matchU
        );
        const mono = new Array<number>(uCount).fill(-1);
        let ri = 0;
        for (let u = 0; u < uCount; u++) {
          if (ri === m) ri++;
          mono[u] = ri++;
        }
        addCandidate(mono);
      }
    } else if (uCount - rCount === 1) {
      for (let e = 0; e < uCount; e++) {
        const uSub = rawNormUser.filter((_, i) => i !== e);
        const uAllowed = new Set<number>();
        for (let i = 0; i < uCount; i++) {
          if (i !== e) uAllowed.add(i);
        }
        const uSubBox = computeBoundingBox(uSub);
        addCandidate(
          solveMinCostBipartiteMatch(
            alignByBoxes(rawNormUser, uSubBox, fullRBox, false).aligned,
            rMetaList,
            { ...matchOpts, uAllowed }
          ).matchU
        );
        addCandidate(
          solveMinCostBipartiteMatch(
            alignByBoxes(rawNormUser, uSubBox, fullRBox, true).aligned,
            rMetaList,
            { ...matchOpts, uAllowed }
          ).matchU
        );
        const mono = new Array<number>(uCount).fill(-1);
        let ri = 0;
        for (let u = 0; u < uCount; u++) {
          if (u === e) continue;
          mono[u] = ri++;
        }
        addCandidate(mono);
      }
    }

    let bestMatch: {
      missing: number[];
      wrong: number[];
      matchedCount: number;
      avgMatchedDrift: number;
      totalProblems: number;
      score: number;
      topoViolations: number;
    } | null = null;

    for (const matchU of candidateMatchings) {
      const matchedPairs: Array<[number, number]> = [];
      for (let u = 0; u < uCount; u++) {
        if (matchU[u] !== -1) matchedPairs.push([u, matchU[u]]);
      }
      const matchedCount = matchedPairs.length;
      if (matchedCount === 0) continue;

      // Evaluate geometric fit under raw, full-kanji, and inlier-subset alignments
      // so omitting an edge-touching stroke (e.g. 薬 stroke 14) is compared fairly
      // against interior omissions in both the full character frame and the inlier frame.
      const uInliers = matchedPairs.map(([u]) => rawNormUser[u]);
      const rInliers = matchedPairs.map(([, r]) => refStrokes[r]);
      const fullAsp = alignByBoxes(rawNormUser, fullUBox, fullRBox, true);
      const alignOpts: Array<{ aligned: Point[][]; aspectPen: number }> = [
        { aligned: rawNormUser, aspectPen: 0 },
        {
          aligned: alignByBoxes(rawNormUser, fullUBox, fullRBox, false).aligned,
          aspectPen: 0,
        },
        {
          aligned: fullAsp.aligned,
          aspectPen: fullAsp.aspectDistortion * 0.03 * matchedCount,
        },
      ];
      if (matchedCount >= 2) {
        const uBox = computeBoundingBox(uInliers);
        const rBox = computeBoundingBox(rInliers);
        alignOpts.push({
          aligned: alignByBoxes(rawNormUser, uBox, rBox, false).aligned,
          aspectPen: 0,
        });
        const asp = alignByBoxes(rawNormUser, uBox, rBox, true);
        alignOpts.push({
          aligned: asp.aligned,
          aspectPen: asp.aspectDistortion * 0.03 * matchedCount,
        });
      }

      let bestGeoCost = Infinity;
      let bestDriftSum = Infinity;
      let validInAnyAlign = false;

      for (const opt of alignOpts) {
        let geoCost = opt.aspectPen;
        let driftSum = 0;
        let allCompatible = true;
        for (const [u, r] of matchedPairs) {
          const uPts = opt.aligned[u];
          if (uPts.length < 2) {
            allCompatible = false;
            break;
          }
          const edge = evaluateStrokePairEdge(uPts, resamplePolyline(uPts, 6), rMetaList[r], {
            maxDrift: 0.25,
            orientationWeight: 0.24,
            dirPenalty: 0.03,
          });
          if (!edge) {
            allCompatible = false;
            break;
          }
          geoCost += edge.cost;
          driftSum += edge.drift;
        }
        if (allCompatible && geoCost < bestGeoCost) {
          bestGeoCost = geoCost;
          bestDriftSum = driftSum;
          validInAnyAlign = true;
        }
      }

      if (!validInAnyAlign) continue;

      // Pairwise structural consistency: intersections, contacts, spatial ordering, and weak draw-order coherence
      let topoPenalty = 0;
      let topoViolations = 0;
      let orderInversions = 0;
      for (let a = 0; a < matchedPairs.length; a++) {
        const [u1, r1] = matchedPairs[a];
        for (let b = a + 1; b < matchedPairs.length; b++) {
          const [u2, r2] = matchedPairs[b];
          const uCross = uStruct.crosses[u1][u2];
          const rCross = rStruct.crosses[r1][r2];
          const uD = uStruct.minDist[u1][u2];
          const rD = rStruct.minDist[r1][r2];
          const uContact = uCross || uD <= 0.035;
          const rContact = rCross || rD <= 0.035;
          const uFar = !uCross && uD >= 0.085;
          const rFar = !rCross && rD >= 0.085;

          if ((uContact && rFar) || (rContact && uFar)) {
            topoPenalty += 0.24;
            topoViolations += 1;
          } else if (uCross !== rCross && Math.max(uD, rD) >= 0.03) {
            topoPenalty += 0.12;
            topoViolations += 0.5;
          } else if (uCross !== rCross) {
            topoPenalty += 0.06;
          }

          const xOverlapMargin = 0.15 * uStruct.span;
          const rXOverlapMargin = 0.15 * rStruct.span;
          const sharesXBand =
            uStruct.maxX[u1] + xOverlapMargin >= uStruct.minX[u2] &&
            uStruct.maxX[u2] + xOverlapMargin >= uStruct.minX[u1] &&
            rStruct.maxX[r1] + rXOverlapMargin >= rStruct.minX[r2] &&
            rStruct.maxX[r2] + rXOverlapMargin >= rStruct.minX[r1];

          const yOverlapMargin = 0.15 * uStruct.span;
          const rYOverlapMargin = 0.15 * rStruct.span;
          const sharesYBand =
            uStruct.maxY[u1] + yOverlapMargin >= uStruct.minY[u2] &&
            uStruct.maxY[u2] + yOverlapMargin >= uStruct.minY[u1] &&
            rStruct.maxY[r1] + rYOverlapMargin >= rStruct.minY[r2] &&
            rStruct.maxY[r2] + rYOverlapMargin >= rStruct.minY[r1];

          if (sharesXBand) {
            const duY = (uStruct.cy[u1] - uStruct.cy[u2]) / uStruct.span;
            const drY = (rStruct.cy[r1] - rStruct.cy[r2]) / rStruct.span;
            if (Math.abs(duY) >= 0.06 && Math.abs(drY) >= 0.06 && duY * drY < 0) {
              topoPenalty += 0.2;
              topoViolations += 1;
            }
            // Top-boundary relation (e.g. a horizontal bar sitting above vs below a ┐ corner or lower radical)
            const checkTopRel = (uVal: number, rVal: number) => {
              if (Math.abs(uVal) >= 0.05 && Math.abs(rVal) >= 0.05 && uVal * rVal < 0) {
                topoPenalty += 0.12;
                topoViolations += 0.5;
              }
            };
            checkTopRel(
              (uStruct.cy[u1] - uStruct.minY[u2]) / uStruct.span,
              (rStruct.cy[r1] - rStruct.minY[r2]) / rStruct.span
            );
            checkTopRel(
              (uStruct.cy[u2] - uStruct.minY[u1]) / uStruct.span,
              (rStruct.cy[r2] - rStruct.minY[r1]) / rStruct.span
            );
          }

          if (sharesYBand) {
            const duX = (uStruct.cx[u1] - uStruct.cx[u2]) / uStruct.span;
            const drX = (rStruct.cx[r1] - rStruct.cx[r2]) / rStruct.span;
            if (Math.abs(duX) >= 0.06 && Math.abs(drX) >= 0.06 && duX * drX < 0) {
              topoPenalty += 0.2;
              topoViolations += 1;
            }
          }

          if ((u1 < u2 && r1 > r2) || (u1 > u2 && r1 < r2)) {
            orderInversions += 1;
          }
        }
      }

      const pairScale = Math.max(1, matchedCount / 6);
      const totalScore = bestGeoCost + topoPenalty / pairScale + (orderInversions * 0.04) / pairScale;

      const usedR = new Set(matchedPairs.map(([, r]) => r));
      const missing: number[] = [];
      for (let r = 0; r < rCount; r++) {
        if (!usedR.has(r)) missing.push(r);
      }
      const wrong: number[] = [];
      for (let u = 0; u < uCount; u++) {
        if (matchU[u] === -1) wrong.push(u);
      }
      const totalProblems = missing.length + wrong.length;
      const avgMatchedDrift = bestDriftSum / matchedCount;

      if (
        !bestMatch ||
        totalProblems < bestMatch.totalProblems ||
        (totalProblems === bestMatch.totalProblems && totalScore < bestMatch.score)
      ) {
        bestMatch = {
          missing,
          wrong,
          matchedCount,
          avgMatchedDrift,
          totalProblems,
          score: totalScore,
          topoViolations,
        };
      }
    }

    const missingGhostStrokeIndices = bestMatch?.missing ?? [];
    const wrongUserStrokeIndices = bestMatch?.wrong ?? [];
    const totalProblems = bestMatch?.totalProblems ?? countDiff;
    const matchedCount = bestMatch?.matchedCount ?? 0;
    const avgMatchedDrift = bestMatch?.avgMatchedDrift ?? 1;
    const topoViolations = bestMatch?.topoViolations ?? Infinity;
    const minMatchedRequired = Math.ceil(refStrokes.length * 0.65);
    const maxAllowedTopo = Math.max(1.5, matchedCount * 0.3);
    const isClose =
      totalProblems > 0 &&
      totalProblems <= 3 &&
      matchedCount >= minMatchedRequired &&
      avgMatchedDrift <= 0.14 &&
      topoViolations <= maxAllowedTopo;

    let reason = `Count: Expected ${geom.strokes.length}, drew ${rawStrokes.length}.`;
    let reasonPt = `Traços: Esperava ${geom.strokes.length}, você fez ${rawStrokes.length}.`;
    if (
      isClose &&
      missingGhostStrokeIndices.length >= 1 &&
      missingGhostStrokeIndices.length <= 3 &&
      wrongUserStrokeIndices.length === 0
    ) {
      const nums = missingGhostStrokeIndices.map((i) => i + 1).join(", ");
      const single = missingGhostStrokeIndices.length === 1;
      reason = `Count: Expected ${geom.strokes.length}, drew ${rawStrokes.length} (${single ? "stroke" : "strokes"} ${nums} missing).`;
      reasonPt = `Traços: Esperava ${geom.strokes.length}, você fez ${rawStrokes.length} (${single ? "faltou o traço" : "faltaram os traços"} ${nums}).`;
    }

    return {
      passed: false,
      reason,
      reasonPt,
      diagnosis: isClose
        ? {
            isClose: true,
            wrongUserStrokeIndices,
            missingGhostStrokeIndices,
            expectedGhostStrokeIndices: [],
          }
        : farDiagnosis,
    };
  }

  const alignedUserStrokes = alignUserStrokesToRef(rawStrokes, refStrokes, canvasSize);

  const failedIndices: number[] = [];
  const reversedIndices = new Set<number>();
  let firstShortIndex: number | null = null;
  let firstDirectionIndex: number | null = null;

  for (let i = 0; i < refStrokes.length; i++) {
    const refPts = refStrokes[i];
    const normUser = alignedUserStrokes[i];
    const uLen = polylineLength(normUser);

    if (normUser.length < 2 || uLen < 0.02) {
      failedIndices.push(i);
      if (firstShortIndex === null) firstShortIndex = i;
      continue;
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
        failedIndices.push(i);
        if (cos < -0.35) {
          reversedIndices.add(i);
          if (firstDirectionIndex === null) firstDirectionIndex = i;
        }
        continue;
      }
    }

    // Multi-point shape & position check (6 evenly spaced waypoints along each stroke)
    const rSamples = rMetaList[i].samples;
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
      failedIndices.push(i);
      continue;
    }

    // Symmetric stroke length-ratio check: catches tiny ticks passing as long strokes
    // (e.g. drawing 糸's 小 ticks in place of 後's long 夂 strokes) or vice versa.
    const rLen = rMetaList[i].len;
    const maxLen = Math.max(uLen, rLen, 1e-6);
    if (maxLen > 0.22 && Math.min(uLen, rLen) / maxLen < 0.42) {
      failedIndices.push(i);
      continue;
    }

    // Corner / curve bend check (symmetric):
    // 1. Catches straight or gently bowed ticks masquerading as sharp corner strokes (e.g. フ in 後, ┐ in 口/日/田).
    // 2. For sharp corners (refBend >= 1.35), verifies initial segment travel direction so e.g. ↙ cannot pass for フ (→ then ↙).
    // 3. Catches drawing a sharp corner or loop (e.g. ┐, 乚, ひ, ぬ) in place of a straight stroke.
    const refTrimmed = stripTrailingHookForBendCheck(refPts);
    const refBendRatio = polylineBendRatio(refTrimmed);
    const userTrimmed = stripTrailingHookForBendCheck(normUser);
    const userTrimmedBend = polylineBendRatio(userTrimmed);

    if (refBendRatio >= 1.22) {
      const userBendRatio = polylineBendRatio(normUser);
      const minRequiredBend = Math.min(1.22, 1 + (refBendRatio - 1) * 0.36);
      if (userBendRatio < minRequiredBend) {
        failedIndices.push(i);
        continue;
      }
      if (refBendRatio >= 1.35 && rLen > 0.25) {
        const uInit = getStrokeInitialDirection(normUser);
        const rInit = getStrokeInitialDirection(refTrimmed);
        if (uInit.ux * rInit.ux + uInit.uy * rInit.uy < 0.15) {
          failedIndices.push(i);
          continue;
        }
      }
    } else if (
      polylineBendRatio(refPts) < 1.12 &&
      refBendRatio < 1.12 &&
      userTrimmedBend >= 1.32 &&
      maxLen > 0.2
    ) {
      failedIndices.push(i);
      continue;
    }
  }

  // Close parallel strokes (adjacent like 目's inner bars or 駅's 灬 dots, or non-adjacent
  // like 生's strokes 2 & 4) can each sit within drift tolerance of the other's reference.
  // Flag every pair (i, j) that fits clearly better swapped so it reaches swap diagnosis.
  if (failedIndices.length === 0) {
    const resampledUser = alignedUserStrokes.map((pts) => resamplePolyline(pts, 6));
    const sampleDrift = (uSamples: Point[], rSamples: Point[]): number => {
      let total = 0;
      for (let k = 0; k < rSamples.length; k++) total += dist(uSamples[k], rSamples[k]);
      return total / rSamples.length;
    };
    const swappedSet = new Set<number>();
    for (let i = 0; i < refStrokes.length; i++) {
      for (let j = i + 1; j < refStrokes.length; j++) {
        const identity =
          sampleDrift(resampledUser[i], rMetaList[i].samples) +
          sampleDrift(resampledUser[j], rMetaList[j].samples);
        const swapped =
          sampleDrift(resampledUser[i], rMetaList[j].samples) +
          sampleDrift(resampledUser[j], rMetaList[i].samples);
        if (swapped + 0.08 < identity || (swapped + 0.045 < identity && swapped < identity * 0.65)) {
          swappedSet.add(i);
          swappedSet.add(j);
        }
      }
    }
    if (swappedSet.size > 0) {
      failedIndices.push(...Array.from(swappedSet).sort((a, b) => a - b));
    }
  }

  if (failedIndices.length > 0) {
    // Match each user stroke to its closest physical reference stroke using exact
    // min-cost bipartite matching with orientation, length, and bend guards so wrong-radical
    // strokes cannot steal incompatible reference strokes and trigger false order swaps.
    const { matchU, edgeByPair } = solveMinCostBipartiteMatch(alignedUserStrokes, rMetaList, {
      maxDrift: 0.3,
      strictBendGuard: true,
      orientationWeight: 0.14,
      dirPenalty: 0.02,
    });

    const userToRef = new Map<number, { r: number; isReversed: boolean; drift: number }>();
    let matchedDriftSum = 0;
    let tightMatchCount = 0;
    for (let u = 0; u < matchU.length; u++) {
      const r = matchU[u];
      if (r === -1) continue;
      const edge = edgeByPair.get(`${u}:${r}`);
      if (!edge) continue;
      userToRef.set(u, { r, isReversed: edge.isReversed, drift: edge.drift });
      matchedDriftSum += edge.drift;
      if (edge.drift <= 0.16 && edge.maxDrift <= 0.25 && edge.absCos >= 0.45) {
        tightMatchCount += 1;
      }
    }

    // 1. Check for an explicit out-of-order stroke permutation (closed cycle of length >= 2,
    //    so all involved strokes were genuinely drawn, just out of order — never a wrong-radical
    //    shape substitution where the expected stroke was never drawn).
    let swapDiagnosis: {
      en: string;
      pt: string;
      userIndices: number[];
      expectedIndices: number[];
    } | null = null;

    const allCycleIndices = new Set<number>();
    for (const u of failedIndices) {
      const matched = userToRef.get(u);
      if (!matched || matched.r === u) continue;

      const cycle: number[] = [];
      const visited = new Set<number>();
      let cur: number | undefined = u;
      while (cur !== undefined && !visited.has(cur)) {
        visited.add(cur);
        cycle.push(cur);
        const next: number | undefined = userToRef.get(cur)?.r;
        if (next === undefined || next === cur) {
          cur = undefined;
          break;
        }
        cur = next;
      }
      if (cur !== u || cycle.length < 2) continue;

      for (const idx of cycle) allCycleIndices.add(idx);

      if (!swapDiagnosis) {
        const sortedCycle = [...cycle].sort((a, b) => a - b);
        if (sortedCycle.length === 2) {
          const [a, b] = sortedCycle;
          swapDiagnosis = {
            en: `Order: Drew stroke ${b + 1} before stroke ${a + 1}.`,
            pt: `Ordem: Fez o traço ${b + 1} antes do traço ${a + 1}.`,
            userIndices: sortedCycle,
            expectedIndices: sortedCycle,
          };
        } else {
          const earliestU = sortedCycle[0];
          const drawnRef = userToRef.get(earliestU)?.r ?? matched.r;
          swapDiagnosis = {
            en: `Order: Drew stroke ${drawnRef + 1} in position ${earliestU + 1}.`,
            pt: `Ordem: Fez o traço ${drawnRef + 1} na posição ${earliestU + 1}.`,
            userIndices: sortedCycle,
            expectedIndices: sortedCycle,
          };
        }
      }
    }

    const rawHighlightUser = Array.from(
      new Set([...failedIndices, ...allCycleIndices, ...(swapDiagnosis ? swapDiagnosis.userIndices : [])])
    ).sort((a, b) => a - b);
    const rawHighlightExpected = Array.from(
      new Set([...failedIndices, ...allCycleIndices, ...(swapDiagnosis ? swapDiagnosis.expectedIndices : [])])
    ).sort((a, b) => a - b);
    const effectiveProblemCount = Math.max(
      failedIndices.length,
      rawHighlightUser.length,
      rawHighlightExpected.length
    );

    const isClose =
      effectiveProblemCount <= 3 &&
      (effectiveProblemCount < refStrokes.length || refStrokes.length <= 3);
    const matchedCount = userToRef.size;
    const avgMatchedDrift = matchedCount > 0 ? matchedDriftSum / matchedCount : 1;
    const minTightMatches = Math.ceil(refStrokes.length * 0.65);
    const isGrossMismatch =
      (!isClose && (tightMatchCount < minTightMatches || avgMatchedDrift > 0.17)) ||
      (failedIndices.length === refStrokes.length && tightMatchCount === 0);

    if (isGrossMismatch) {
      return {
        passed: false,
        failedStrokeIndex: failedIndices[0],
        reason: "Mismatch: Doesn’t match the target character.",
        reasonPt: "Diferente: Não bateu com o caractere esperado.",
        diagnosis: {
          isClose: false,
          isGrossMismatch: true,
          wrongUserStrokeIndices: [],
          missingGhostStrokeIndices: [],
          expectedGhostStrokeIndices: [],
        },
      };
    }

    let reason = "Order: Stroke order didn’t match.";
    let reasonPt = "Ordem: A ordem dos traços não bateu.";

    // 2. Check for a reversed direction on a stroke drawn in its proper position
    const reversedMatchedIdx = failedIndices.find((idx) => {
      const m = userToRef.get(idx);
      return (
        (m && m.r === idx && (m.isReversed || reversedIndices.has(idx))) ||
        (!m && reversedIndices.has(idx))
      );
    });

    if (swapDiagnosis) {
      reason = swapDiagnosis.en;
      reasonPt = swapDiagnosis.pt;
    } else if (reversedMatchedIdx !== undefined) {
      const normUser = alignedUserStrokes[reversedMatchedIdx];
      const refPts = refStrokes[reversedMatchedIdx];
      const actualEn = describeStrokeDirection(normUser[0], normUser[normUser.length - 1], "en");
      const expectedEn = describeStrokeDirection(refPts[0], refPts[refPts.length - 1], "en");
      const actualPt = describeStrokeDirection(normUser[0], normUser[normUser.length - 1], "pt");
      const expectedPt = describeStrokeDirection(refPts[0], refPts[refPts.length - 1], "pt");
      if (actualEn !== expectedEn) {
        reason = `Direction: Stroke ${reversedMatchedIdx + 1} went ${actualEn} instead of ${expectedEn}.`;
        reasonPt = `Direção: Traço ${reversedMatchedIdx + 1} foi ${actualPt} em vez de ${expectedPt}.`;
      } else {
        reason = `Direction: Stroke ${reversedMatchedIdx + 1} went the wrong way.`;
        reasonPt = `Direção: Traço ${reversedMatchedIdx + 1} foi na direção errada.`;
      }
    } else if (firstShortIndex !== null) {
      reason = `Shape: Stroke ${firstShortIndex + 1} was too short.`;
      reasonPt = `Formato: Traço ${firstShortIndex + 1} ficou curto demais.`;
    } else if (firstDirectionIndex !== null) {
      const normUser = alignedUserStrokes[firstDirectionIndex];
      const refPts = refStrokes[firstDirectionIndex];
      const actualEn = describeStrokeDirection(normUser[0], normUser[normUser.length - 1], "en");
      const expectedEn = describeStrokeDirection(refPts[0], refPts[refPts.length - 1], "en");
      const actualPt = describeStrokeDirection(normUser[0], normUser[normUser.length - 1], "pt");
      const expectedPt = describeStrokeDirection(refPts[0], refPts[refPts.length - 1], "pt");
      reason =
        actualEn !== expectedEn
          ? `Direction: Stroke ${firstDirectionIndex + 1} went ${actualEn} instead of ${expectedEn}.`
          : `Direction: Stroke ${firstDirectionIndex + 1} went the wrong way.`;
      reasonPt =
        actualPt !== expectedPt
          ? `Direção: Traço ${firstDirectionIndex + 1} foi ${actualPt} em vez de ${expectedPt}.`
          : `Direção: Traço ${firstDirectionIndex + 1} foi na direção errada.`;
    } else if (failedIndices.length === 1) {
      reason = `Shape: Stroke ${failedIndices[0] + 1} didn’t match the expected shape or position.`;
      reasonPt = `Formato: Traço ${failedIndices[0] + 1} não bateu com o formato ou posição esperados.`;
    } else if (isClose) {
      const nums = failedIndices.map((i) => i + 1).join(", ");
      reason = `Shape: Strokes ${nums} didn’t match the expected shape or position.`;
      reasonPt = `Formato: Os traços ${nums} não bateram com o formato ou posição esperados.`;
    }

    const highlightUserIndices = isClose ? rawHighlightUser : [];
    const highlightExpectedIndices = isClose ? rawHighlightExpected : [];

    return {
      passed: false,
      failedStrokeIndex: failedIndices[0],
      reason,
      reasonPt,
      diagnosis: {
        isClose,
        isGrossMismatch: false,
        wrongUserStrokeIndices: highlightUserIndices,
        missingGhostStrokeIndices: [],
        expectedGhostStrokeIndices: highlightExpectedIndices,
      },
    };
  }

  return { passed: true };
}

export interface PlacedGuidedLabel {
  x: number;
  y: number;
  w: number;
  h: number;
  text: string;
}

/**
 * Direction-aware collision-free placement for KanjiVG guided stroke labels.
 * Biases each label slightly along its own stroke's initial direction so strokes
 * sharing a starting corner (like 1→ and 3↓ on 降 or 口) separate naturally, then
 * guarantees zero bounding-box overlaps across all 423 kanji and kana.
 */
export function layoutKanjiGuidedLabels(
  strokes: readonly KanjiStrokeRef[],
  canvasSize: number,
  opts?: { charWidth?: number; labelHeight?: number; pad?: number }
): PlacedGuidedLabel[] {
  const charWidth = opts?.charWidth ?? 8.5;
  const h = opts?.labelHeight ?? 15;
  const pad = opts?.pad ?? 4;
  const placed: PlacedGuidedLabel[] = [];
  const arrows = ["→", "↘", "↓", "↙", "←", "↖", "↑", "↗"];

  for (const s of strokes) {
    if (!s.points.length) continue;
    const p0 = { x: s.points[0].x * canvasSize, y: s.points[0].y * canvasSize };
    const { ux, uy, usesInitial } = getStrokeInitialDirectionMeta(s.points);
    const px = -uy;
    const py = ux;

    let text = s.guideLabel;
    // For bent/corner strokes (e.g. ┐ in 妻/奥/口/日/国, フ in 後, し), the start->end chord
    // points diagonally even though the stroke begins horizontally or vertically.
    if (usesInitial) {
      const deg = (Math.atan2(uy, ux) * 180) / Math.PI;
      const arrowIdx = ((Math.round(deg / 45) % 8) + 8) % 8;
      const numMatch = /^\d+/.exec(s.guideLabel);
      if (numMatch) {
        text = `${numMatch[0]}${arrows[arrowIdx]}`;
      }
    }
    const w = text.length * charWidth + 4;
    const scale = h / 15;

    const clamp = (x: number, y: number) => ({
      x: Math.min(canvasSize - w - 6, Math.max(6, x)),
      y: Math.min(canvasSize - 6, Math.max(h + 4, y)),
    });

    const rawCandidates = [
      { x: p0.x + ux * 10 * scale - w * 0.2, y: p0.y + uy * 10 * scale - 5 * scale },
      // Slide along the stroke (staying on/above the bar) before pushing into a box interior
      { x: p0.x + ux * 22 * scale - w * 0.2, y: p0.y + uy * 22 * scale - 5 * scale },
      { x: p0.x + (ux * 16 - px * 8) * scale - w * 0.3, y: p0.y + (uy * 16 - py * 8) * scale + 4 * scale },
      { x: p0.x + ux * 32 * scale - w * 0.2, y: p0.y + uy * 32 * scale - 5 * scale },
      { x: p0.x + (ux * 16 + px * 8) * scale - w * 0.3, y: p0.y + (uy * 16 + py * 8) * scale + 4 * scale },
      { x: p0.x + 6 * scale, y: p0.y - 6 * scale },
      { x: p0.x - w - 4 * scale, y: p0.y + 4 * scale },
      { x: p0.x + 6 * scale, y: p0.y + h + 4 * scale },
      { x: p0.x - w * 0.5, y: p0.y - 10 * scale },
      { x: p0.x - w - 4 * scale, y: p0.y - 6 * scale },
      { x: p0.x + (ux * 28 - px * 10) * scale - w * 0.3, y: p0.y + (uy * 28 - py * 10) * scale + 4 * scale },
      { x: p0.x + (ux * 28 + px * 10) * scale - w * 0.3, y: p0.y + (uy * 28 + py * 10) * scale + 4 * scale },
      { x: p0.x + 18 * scale, y: p0.y - 14 * scale },
      { x: p0.x - w - 10 * scale, y: p0.y + h + 4 * scale },
      { x: p0.x + 18 * scale, y: p0.y + h + 10 * scale },
      { x: p0.x - w * 0.5, y: p0.y + h + 14 * scale },
      { x: p0.x - w * 0.5, y: p0.y - 24 * scale },
    ];

    const overlapsAny = (cx: number, cy: number) =>
      placed.some(
        (b) =>
          cx < b.x + b.w + pad &&
          cx + w + pad > b.x &&
          cy - h < b.y + pad &&
          cy + pad > b.y - b.h
      );

    let chosen: { x: number; y: number } | null = null;
    for (const c of rawCandidates) {
      const cl = clamp(c.x, c.y);
      if (!overlapsAny(cl.x, cl.y)) {
        chosen = cl;
        break;
      }
    }
    if (!chosen) {
      outer: for (let r = 18 * scale; r <= 96 * scale; r += 10 * scale) {
        for (let a = 0; a < 16; a++) {
          const ang = (a / 16) * Math.PI * 2;
          const cl = clamp(
            p0.x + Math.cos(ang) * r - w * 0.5,
            p0.y + Math.sin(ang) * r + h * 0.5
          );
          if (!overlapsAny(cl.x, cl.y)) {
            chosen = cl;
            break outer;
          }
        }
      }
    }
    if (!chosen) chosen = clamp(p0.x + 6 * scale, p0.y - 6 * scale);
    placed.push({ x: chosen.x, y: chosen.y, w, h, text });
  }

  return placed;
}

function getStrokeInitialDirectionMeta(stroke: readonly Point[]): {
  ux: number;
  uy: number;
  usesInitial: boolean;
} {
  if (stroke.length < 2) return { ux: 1, uy: 0, usesInitial: false };
  const sampled = resamplePolyline([...stroke], 6);
  const start = sampled[0];
  const end = sampled[sampled.length - 1];
  const chordDx = end.x - start.x;
  const chordDy = end.y - start.y;
  const chordLen = Math.hypot(chordDx, chordDy);
  const arcLen = polylineLength(sampled);
  if (arcLen < 1e-6) return { ux: 1, uy: 0, usesInitial: false };

  let dx = chordDx;
  let dy = chordDy;
  let usesInitial = false;
  const bend = arcLen / Math.max(chordLen, 1e-6);

  // For genuinely bent/corner strokes (e.g. ┐, フ, し, 乚, く, loops), use the initial
  // segment direction rather than the start->end diagonal chord. Skip tiny entry-hook
  // dips on nearly straight strokes (e.g. こ#2, お#1, 手#4) where bend < 1.15.
  if (sampled.length >= 3 && bend >= 1.15) {
    const initDx = sampled[1].x - start.x;
    const initDy = sampled[1].y - start.y;
    const initLen = Math.hypot(initDx, initDy);
    if (initLen > 1e-6) {
      dx = initDx;
      dy = initDy;
      usesInitial = true;
    }
  }
  const len = Math.hypot(dx, dy) || 1;
  return { ux: dx / len, uy: dy / len, usesInitial };
}

export function getStrokeInitialDirection(stroke: readonly Point[]): { ux: number; uy: number } {
  const { ux, uy } = getStrokeInitialDirectionMeta(stroke);
  return { ux, uy };
}

export interface CompareLabelInput {
  key: string;
  x: number;
  y: number;
  text: string;
  /** Optional unit initial direction of the stroke (dx/len, dy/len). */
  ux?: number;
  uy?: number;
}

/**
 * Places high-visibility compare-overlay labels (36px) with direction-aware offsets and
 * geometric ordering (top-to-bottom, horizontal before vertical at the same junction) so
 * swapped strokes on "Your attempt" and "Guided target" mirror the same spatial spots.
 */
export function placeKanjiCompareLabels(
  items: readonly CompareLabelInput[],
  canvasSize: number
): Array<{ key: string; x: number; y: number; text: string }> {
  const placed: Array<{ key: string; x: number; y: number; w: number; h: number; text: string }> =
    [];
  const labelH = 36;
  const pad = 8;

  const ordered = [...items].sort((a, b) => {
    const aVert = (a.uy ?? 0) > Math.abs(a.ux ?? 1) ? 1 : 0;
    const bVert = (b.uy ?? 0) > Math.abs(b.ux ?? 1) ? 1 : 0;
    const dy = a.y - b.y;
    if (Math.abs(dy) > 20) return dy;
    if (aVert !== bVert) return aVert - bVert;
    return a.x - b.x;
  });

  for (const item of ordered) {
    // 36px font-weight 800 + 12px stroke halo: keep wide 2-digit labels (e.g. "16↘") inside viewBox
    const w = Math.max(46, item.text.length * 24 + 14);
    const clamp = (cx: number, cy: number) => ({
      x: Math.min(canvasSize - w - 6, Math.max(8, cx)),
      y: Math.min(canvasSize - 10, Math.max(labelH + 4, cy)),
    });
    const overlapsAny = (cx: number, cy: number) =>
      placed.some(
        (b) =>
          cx < b.x + b.w + pad &&
          cx + w + pad > b.x &&
          cy - labelH < b.y + pad &&
          cy + pad > b.y - b.h
      );

    const isDownwardVertical = (item.uy ?? 0) > Math.abs(item.ux ?? 1);
    const candidates = isDownwardVertical
      ? [
          { x: item.x + 12, y: item.y + labelH + 6 },
          { x: item.x - w - 10, y: item.y + labelH + 6 },
          { x: item.x + 12, y: item.y - 10 },
          { x: item.x - w - 10, y: item.y - 10 },
          { x: item.x + 12, y: item.y + labelH * 1.8 },
          { x: item.x - w * 0.5, y: item.y - 18 },
        ]
      : [
          { x: item.x + 12, y: item.y - 10 },
          { x: item.x - w * 0.35, y: item.y - 12 },
          { x: item.x - w - 10, y: item.y - 10 },
          { x: item.x + 12, y: item.y + labelH + 6 },
          { x: item.x - w - 10, y: item.y + labelH + 6 },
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
          const cl = clamp(
            item.x + Math.cos(ang) * r - w * 0.5,
            item.y + Math.sin(ang) * r + labelH * 0.5
          );
          if (!overlapsAny(cl.x, cl.y)) {
            chosen = cl;
            break outer;
          }
        }
      }
    }
    if (!chosen) {
      const fallback = candidates[0];
      chosen = clamp(fallback.x, fallback.y);
    }
    placed.push({ key: item.key, x: chosen.x, y: chosen.y, w, h: labelH, text: item.text });
  }
  return placed.map(({ key, x, y, text }) => ({ key, x, y, text }));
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
