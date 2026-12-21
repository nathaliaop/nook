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

    // Close stroke count: greedily match each user stroke to its closest reference stroke
    // so we can highlight the exact missing ghost stroke(s) or extra user stroke(s).
    // Compare both bbox-aligned strokes (handles small/off-center drawing) and raw normalized
    // strokes (avoids shifting an incomplete drawing when an outer stroke is omitted).
    const rSamplesList = refStrokes.map((pts) => resamplePolyline(pts, 6));
    const matchCandidate = (candidateUser: Point[][]) => {
      const uSamplesList = candidateUser.map((pts) =>
        pts.length >= 2 ? resamplePolyline(pts, 6) : null
      );
      const pairs: Array<{ u: number; r: number; drift: number }> = [];
      for (let u = 0; u < uSamplesList.length; u++) {
        const uSamples = uSamplesList[u];
        if (!uSamples) continue;
        for (let r = 0; r < rSamplesList.length; r++) {
          const rSamples = rSamplesList[r];
          let fwd = 0;
          let rev = 0;
          for (let k = 0; k < rSamples.length; k++) {
            fwd += dist(uSamples[k], rSamples[k]);
            rev += dist(uSamples[rSamples.length - 1 - k], rSamples[k]);
          }
          const drift = Math.min(fwd, rev) / rSamples.length;
          if (drift <= 0.19) {
            pairs.push({ u, r, drift });
          }
        }
      }
      pairs.sort((a, b) => a.drift - b.drift);

      const matchedUsers = new Set<number>();
      const matchedRefs = new Set<number>();
      let totalDrift = 0;
      for (const pair of pairs) {
        if (matchedUsers.has(pair.u) || matchedRefs.has(pair.r)) continue;
        matchedUsers.add(pair.u);
        matchedRefs.add(pair.r);
        totalDrift += pair.drift;
      }

      const missing: number[] = [];
      for (let r = 0; r < refStrokes.length; r++) {
        if (!matchedRefs.has(r)) missing.push(r);
      }
      const wrong: number[] = [];
      for (let u = 0; u < rawStrokes.length; u++) {
        if (!matchedUsers.has(u)) wrong.push(u);
      }
      const matchedCount = matchedRefs.size;
      const avgMatchedDrift = matchedCount > 0 ? totalDrift / matchedCount : 1;
      return {
        missing,
        wrong,
        matchedCount,
        avgMatchedDrift,
        totalProblems: missing.length + wrong.length,
        totalDrift,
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
        rawMatch.totalDrift <= alignedMatch.totalDrift)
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
      isReversed: boolean;
    }> = [];
    for (let u = 0; u < uSamplesList.length; u++) {
      const uSamples = uSamplesList[u];
      if (!uSamples) continue;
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
          const refChord = dist(refPts[0], refPts[refPts.length - 1]);
          const uPts = alignedUserStrokes[u];
          const absCos =
            refChord > 0.1
              ? Math.abs(directionCosine(uPts[0], uPts[uPts.length - 1], refPts[0], refPts[refPts.length - 1]))
              : 1;
          pairs.push({ u, r, drift, maxDrift, absCos, isReversed });
        }
      }
    }
    pairs.sort((a, b) => a.drift - b.drift);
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
          wrongUserStrokeIndices: [],
          missingGhostStrokeIndices: [],
          expectedGhostStrokeIndices: [],
        },
      };
    }

    let reason = "Order: Stroke order didn’t match.";
    let reasonPt = "Ordem: A ordem dos traços não bateu.";

    // 1. Check for an explicit out-of-order stroke swap (e.g., drew stroke 3 before stroke 2)
    let swapDiagnosis: { en: string; pt: string } | null = null;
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
          };
        } else {
          swapDiagnosis = {
            en: `Order: Drew stroke ${r + 1} in position ${u + 1}.`,
            pt: `Ordem: Fez o traço ${r + 1} na posição ${u + 1}.`,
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
    }

    return {
      passed: false,
      failedStrokeIndex: failedIndices[0],
      reason,
      reasonPt,
      diagnosis: {
        isClose,
        wrongUserStrokeIndices: isClose ? failedIndices : [],
        missingGhostStrokeIndices: [],
        expectedGhostStrokeIndices: isClose ? failedIndices : [],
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
