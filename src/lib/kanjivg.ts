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
  const refSpan = Math.max(refBox.width, refBox.height, 0.15);
  const userSpan = Math.max(userBox.width, userBox.height, 0.05);
  const scale = refSpan / userSpan;
  return rawNormUser.map((stroke) =>
    stroke.map((p) => ({
      x: refBox.cx + (p.x - userBox.cx) * scale,
      y: refBox.cy + (p.y - userBox.cy) * scale,
    }))
  );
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

    // Close stroke count: compute an orientation- and length-aware minimum-cost
    // maximum-cardinality bipartite matching between drawn and reference strokes
    // so tiny perpendicular ticks cannot steal full strokes and upper/lower
    // parallel bars stay globally aligned instead of greedily colliding.
    const rSamplesList = refStrokes.map((pts) => resamplePolyline(pts, 6));
    const rMetaList = refStrokes.map((pts) => ({
      len: polylineLength(pts),
      chord: pts.length >= 2 ? dist(pts[0], pts[pts.length - 1]) : 0,
      bend: polylineBendRatio(pts),
      start: pts[0],
      end: pts[pts.length - 1],
    }));

    const matchCandidate = (candidateUser: Point[][]) => {
      const uCount = candidateUser.length;
      const rCount = rSamplesList.length;
      const uSamplesList = candidateUser.map((pts) =>
        pts.length >= 2 ? resamplePolyline(pts, 6) : null
      );

      // Build adjacency list of compatible (u, r) stroke pairs with drift + cost.
      const adj: Array<Array<{ r: number; drift: number; cost: number }>> = Array.from(
        { length: uCount },
        () => []
      );
      const edgeByPair = new Map<string, { drift: number; cost: number }>();

      for (let u = 0; u < uCount; u++) {
        const uPts = candidateUser[u];
        const uSamples = uSamplesList[u];
        if (!uSamples || uPts.length < 2) continue;
        const uLen = polylineLength(uPts);
        const uStart = uPts[0];
        const uEnd = uPts[uPts.length - 1];
        const uChord = dist(uStart, uEnd);
        const uBend = polylineBendRatio(uPts);

        for (let r = 0; r < rCount; r++) {
          const rSamples = rSamplesList[r];
          const rMeta = rMetaList[r];
          let fwd = 0;
          let rev = 0;
          for (let k = 0; k < rSamples.length; k++) {
            fwd += dist(uSamples[k], rSamples[k]);
            rev += dist(uSamples[rSamples.length - 1 - k], rSamples[k]);
          }
          const drift = Math.min(fwd, rev) / rSamples.length;
          if (drift > 0.19) continue;

          // Prevent tiny dots/ticks from stealing full-length strokes in either direction
          const maxLen = Math.max(uLen, rMeta.len, 1e-6);
          const lenRatio = Math.min(uLen, rMeta.len) / maxLen;
          if (maxLen > 0.14 && lenRatio < 0.36) continue;

          // Prevent a sharply bent corner stroke (e.g. ┐) from stealing a tiny straight tick
          const bendDiff = Math.abs(uBend - rMeta.bend);
          if (
            ((uBend >= 1.35 && rMeta.bend < 1.12) || (rMeta.bend >= 1.35 && uBend < 1.12)) &&
            Math.min(uLen, rMeta.len) < 0.12
          ) {
            continue;
          }

          // Prevent perpendicular straight strokes (including short directional ticks >= 0.05)
          // from stealing an orthogonal reference stroke (e.g. a horizontal bar stealing a vertical tick).
          let absCos = 1;
          if (
            rMeta.bend < 1.35 &&
            uBend < 1.35 &&
            rMeta.chord > 0.05 &&
            uChord > 0.05
          ) {
            absCos = Math.abs(directionCosine(uStart, uEnd, rMeta.start, rMeta.end));
            if (absCos < 0.55) continue;
          }

          const dirPenalty = rev < fwd && rMeta.chord > 0.12 ? 0.03 : 0;
          const bendPenalty = bendDiff > 0.15 ? (bendDiff - 0.15) * 0.12 : 0;
          const cost =
            drift + (1 - absCos) * 0.24 + (1 - lenRatio) * 0.04 + dirPenalty + bendPenalty;
          adj[u].push({ r, drift, cost });
          edgeByPair.set(`${u}:${r}`, { drift, cost });
        }
      }

      // Exact min-cost max-cardinality bipartite matching via successive shortest
      // augmenting paths (Bellman-Ford on the tiny residual graph of size U + R).
      const matchU = new Array<number>(uCount).fill(-1);
      const matchR = new Array<number>(rCount).fill(-1);
      const INF = 1e9;
      const totalNodes = uCount + rCount;

      while (true) {
        const distNode = new Array<number>(totalNodes).fill(INF);
        const parentNode = new Array<number>(totalNodes).fill(-1);
        for (let u = 0; u < uCount; u++) {
          if (matchU[u] === -1) distNode[u] = 0;
        }

        // Relax residual edges up to totalNodes - 1 times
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

        // Pick the cheapest reachable unmatched reference stroke
        let bestR = -1;
        let bestCost = INF;
        for (let r = 0; r < rCount; r++) {
          if (matchR[r] !== -1) continue;
          const d = distNode[uCount + r];
          if (d < bestCost) {
            bestCost = d;
            bestR = r;
          }
        }
        if (bestR === -1 || bestCost >= INF / 2) break;

        // Augment along the shortest path back to an unmatched user stroke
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

      const missing: number[] = [];
      let totalDrift = 0;
      let totalCost = 0;
      let matchedCount = 0;
      for (let r = 0; r < rCount; r++) {
        const u = matchR[r];
        if (u === -1) {
          missing.push(r);
        } else {
          matchedCount += 1;
          const edge = edgeByPair.get(`${u}:${r}`);
          if (edge) {
            totalDrift += edge.drift;
            totalCost += edge.cost;
          }
        }
      }
      const wrong: number[] = [];
      for (let u = 0; u < uCount; u++) {
        if (matchU[u] === -1) wrong.push(u);
      }
      const avgMatchedDrift = matchedCount > 0 ? totalDrift / matchedCount : 1;
      return {
        missing,
        wrong,
        matchedCount,
        avgMatchedDrift,
        totalProblems: missing.length + wrong.length,
        totalDrift,
        totalCost,
      };
    };

    const rawNormUser = rawStrokes.map((s) =>
      stripHaneHook(s.map((p) => ({ x: p.x / canvasSize, y: p.y / canvasSize })))
    );
    const alignedUser = alignUserStrokesToRef(rawStrokes, refStrokes, canvasSize);
    const rawMatch = matchCandidate(rawNormUser);
    const alignedMatch = matchCandidate(alignedUser);
    const bestMatch =
      rawMatch.totalProblems < alignedMatch.totalProblems ||
      (rawMatch.totalProblems === alignedMatch.totalProblems &&
        rawMatch.totalCost <= alignedMatch.totalCost)
        ? rawMatch
        : alignedMatch;

    const missingGhostStrokeIndices = bestMatch.missing;
    const wrongUserStrokeIndices = bestMatch.wrong;
    const totalProblems = bestMatch.totalProblems;
    const minMatchedRequired = Math.ceil(refStrokes.length * 0.65);
    const isClose =
      totalProblems > 0 &&
      totalProblems <= 3 &&
      bestMatch.matchedCount >= minMatchedRequired &&
      bestMatch.avgMatchedDrift <= 0.14;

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

    if (normUser.length < 2 || polylineLength(normUser) < 0.02) {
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
      failedIndices.push(i);
      continue;
    }

    // Corner / curve bend check: catches drawing a straight diagonal slash for bent strokes (e.g. ┐ in 口/日/田).
    // Strip decorative trailing hooks up to 20% of length from the reference before classifying it as bent,
    // and compare against both trimmed and raw user stroke so asymmetric hook stripping never rejects honest strokes.
    const refBendRatio = polylineBendRatio(stripTrailingHookForBendCheck(refPts));
    if (refBendRatio >= 1.22) {
      const rawNormStroke = rawStrokes[i].map((p) => ({ x: p.x / canvasSize, y: p.y / canvasSize }));
      const userBendRatio = Math.max(polylineBendRatio(normUser), polylineBendRatio(rawNormStroke));
      if (userBendRatio < 1.09) {
        failedIndices.push(i);
        continue;
      }
    }
  }

  // Close parallel strokes (adjacent like 目's inner bars, or non-adjacent like 生's strokes 2 & 4)
  // can each sit within the drift tolerance of the other's reference, so a swapped pair passes the
  // per-stroke check. Flag any pair (i, j) that fits clearly better swapped so it reaches swap diagnosis.
  if (failedIndices.length === 0) {
    const resampledUser = alignedUserStrokes.map((pts) => resamplePolyline(pts, 6));
    const resampledRef = refStrokes.map((pts) => resamplePolyline(pts, 6));
    const sampleDrift = (uSamples: Point[], rSamples: Point[]): number => {
      let total = 0;
      for (let k = 0; k < rSamples.length; k++) total += dist(uSamples[k], rSamples[k]);
      return total / rSamples.length;
    };
    outerSwapCheck: for (let i = 0; i < refStrokes.length; i++) {
      for (let j = i + 1; j < refStrokes.length; j++) {
        const identity =
          sampleDrift(resampledUser[i], resampledRef[i]) +
          sampleDrift(resampledUser[j], resampledRef[j]);
        const swapped =
          sampleDrift(resampledUser[i], resampledRef[j]) +
          sampleDrift(resampledUser[j], resampledRef[i]);
        if (swapped + 0.08 < identity) {
          failedIndices.push(i, j);
          break outerSwapCheck;
        }
      }
    }
  }

  if (failedIndices.length > 0) {
    // Match each user stroke to its closest physical reference stroke to diagnose exact swaps vs reversed directions.
    const rSamplesList = refStrokes.map((pts) => resamplePolyline(pts, 6));
    const uSamplesList = alignedUserStrokes.map((pts) =>
      pts.length >= 2 ? resamplePolyline(pts, 6) : null
    );
    const pairs: Array<{
      u: number;
      r: number;
      drift: number;
      maxDrift: number;
      absCos: number;
      cost: number;
      isReversed: boolean;
    }> = [];
    for (let u = 0; u < uSamplesList.length; u++) {
      const uSamples = uSamplesList[u];
      if (!uSamples) continue;
      const uPts = alignedUserStrokes[u];
      const uLen = polylineLength(uPts);
      const uBend = polylineBendRatio(uPts);
      for (let r = 0; r < rSamplesList.length; r++) {
        const rSamples = rSamplesList[r];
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
        const isReversed = rev + 0.05 < fwd;
        const drift = (isReversed ? rev : fwd) / rSamples.length;
        const maxDrift = isReversed ? maxRev : maxFwd;
        if (drift <= 0.3) {
          const refPts = refStrokes[r];
          const refLen = polylineLength(refPts);
          const refChord = dist(refPts[0], refPts[refPts.length - 1]);
          const refBend = polylineBendRatio(refPts);
          const absCos =
            refChord > 0.08 && refBend < 1.35 && uBend < 1.35
              ? Math.abs(directionCosine(uPts[0], uPts[uPts.length - 1], refPts[0], refPts[refPts.length - 1]))
              : 1;
          const maxLen = Math.max(uLen, refLen, 1e-6);
          const lenRatio = Math.min(uLen, refLen) / maxLen;
          const cost = drift + (1 - absCos) * 0.14 + (1 - lenRatio) * 0.04;
          pairs.push({ u, r, drift, maxDrift, absCos, cost, isReversed });
        }
      }
    }
    pairs.sort((a, b) => a.cost - b.cost);
    const userToRef = new Map<number, { r: number; isReversed: boolean; drift: number }>();
    const usedRefs = new Set<number>();
    let matchedDriftSum = 0;
    let tightMatchCount = 0;
    for (const pair of pairs) {
      if (userToRef.has(pair.u) || usedRefs.has(pair.r)) continue;
      userToRef.set(pair.u, { r: pair.r, isReversed: pair.isReversed, drift: pair.drift });
      usedRefs.add(pair.r);
      matchedDriftSum += pair.drift;
      if (pair.drift <= 0.16 && pair.maxDrift <= 0.25 && pair.absCos >= 0.45) {
        tightMatchCount += 1;
      }
    }

    const isClose =
      failedIndices.length <= 3 &&
      (failedIndices.length < refStrokes.length || refStrokes.length <= 3);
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

    // 1. Check for an explicit out-of-order stroke swap (e.g., drew stroke 3 before stroke 2)
    let swapDiagnosis: {
      en: string;
      pt: string;
      userIndices: number[];
      expectedIndices: number[];
    } | null = null;
    for (const u of failedIndices) {
      const matched = userToRef.get(u);
      if (matched && matched.r !== u) {
        const r = matched.r;
        const reciprocal = userToRef.get(r);
        if (reciprocal && reciprocal.r === u) {
          const firstDrawnRef = Math.max(u, r) + 1;
          const expectedEarlierRef = Math.min(u, r) + 1;
          swapDiagnosis = {
            en: `Order: Drew stroke ${firstDrawnRef} before stroke ${expectedEarlierRef}.`,
            pt: `Ordem: Fez o traço ${firstDrawnRef} antes do traço ${expectedEarlierRef}.`,
            userIndices: [u, r],
            expectedIndices: [u, r],
          };
        } else {
          swapDiagnosis = {
            en: `Order: Drew stroke ${r + 1} in position ${u + 1}.`,
            pt: `Ordem: Fez o traço ${r + 1} na posição ${u + 1}.`,
            userIndices: [u],
            expectedIndices: [u, r],
          };
        }
        break;
      }
    }

    // 2. Check for a reversed direction on a stroke drawn in its proper position
    const reversedMatchedIdx = failedIndices.find((idx) => {
      const m = userToRef.get(idx);
      return (m && m.r === idx && (m.isReversed || reversedIndices.has(idx))) ||
        (!m && reversedIndices.has(idx));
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

    const highlightUserIndices = isClose
      ? Array.from(
          new Set([...failedIndices, ...(swapDiagnosis ? swapDiagnosis.userIndices : [])])
        ).sort((a, b) => a - b)
      : [];
    const highlightExpectedIndices = isClose
      ? Array.from(
          new Set([...failedIndices, ...(swapDiagnosis ? swapDiagnosis.expectedIndices : [])])
        ).sort((a, b) => a - b)
      : [];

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

  for (const s of strokes) {
    if (!s.points.length) continue;
    const p0 = { x: s.points[0].x * canvasSize, y: s.points[0].y * canvasSize };
    const p1Raw = s.points[Math.min(1, s.points.length - 1)];
    const pEnd = { x: p1Raw.x * canvasSize, y: p1Raw.y * canvasSize };
    const dx = pEnd.x - p0.x;
    const dy = pEnd.y - p0.y;
    const len = Math.hypot(dx, dy) || 1;
    const ux = dx / len;
    const uy = dy / len;
    const px = -uy;
    const py = ux;

    const pLastRaw = s.points[s.points.length - 1];
    const pLast = { x: pLastRaw.x * canvasSize, y: pLastRaw.y * canvasSize };
    const chordDx = pLast.x - p0.x;
    const chordDy = pLast.y - p0.y;
    const chordLen = Math.hypot(chordDx, chordDy) || 1;
    const dotInitChord = (ux * chordDx + uy * chordDy) / chordLen;

    let text = s.guideLabel;
    // For sharp-corner strokes (e.g. ┐ in 奥/口/日/国), the start->end chord points ↘
    // even though the stroke begins going →. Use the initial segment direction instead.
    if (dotInitChord < 0.85) {
      const deg = (Math.atan2(uy, ux) * 180) / Math.PI;
      const arrows = ["→", "↘", "↓", "↙", "←", "↖", "↑", "↗"];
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

export function getStrokeInitialDirection(stroke: readonly Point[]): { ux: number; uy: number } {
  if (stroke.length < 2) return { ux: 1, uy: 0 };
  const sampled = resamplePolyline([...stroke], 6);
  const start = sampled[0];
  const end = sampled[sampled.length - 1];
  const chordDx = end.x - start.x;
  const chordDy = end.y - start.y;
  const chordLen = Math.hypot(chordDx, chordDy);
  if (chordLen < 1e-6) return { ux: 1, uy: 0 };

  let dx = chordDx;
  let dy = chordDy;
  // Match layoutKanjiGuidedLabels: for bent/corner strokes (e.g. ┐, フ, し),
  // use the initial segment direction rather than the start->end diagonal chord.
  if (sampled.length >= 3) {
    const initDx = sampled[1].x - start.x;
    const initDy = sampled[1].y - start.y;
    const initLen = Math.hypot(initDx, initDy);
    if (initLen > 1e-6) {
      const dotInitChord = (initDx * chordDx + initDy * chordDy) / (initLen * chordLen);
      if (dotInitChord < 0.85) {
        dx = initDx;
        dy = initDy;
      }
    }
  }
  const len = Math.hypot(dx, dy) || 1;
  return { ux: dx / len, uy: dy / len };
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
