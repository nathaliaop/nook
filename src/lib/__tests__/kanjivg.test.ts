import { describe, expect, it } from "vitest";
import {
  KANJI_GEOMETRIES,
  getStrokeInitialDirection,
  layoutKanjiGuidedLabels,
  placeKanjiCompareLabels,
  resolveKanjiGrade,
  stripHaneHook,
  validateKanjiFreestyle,
} from "@/lib/kanjivg";

describe("KanjiVG Freestyle validation & Guided invariant", () => {
  const CANVAS = 240;

  it("accepts accurate 4-stroke Freestyle input for 止", () => {
    const strokes = KANJI_GEOMETRIES["止"].strokes.map((s) =>
      s.points.map((p) => ({ x: p.x * CANVAS, y: p.y * CANVAS }))
    );
    const result = validateKanjiFreestyle("止", strokes, CANVAS);
    expect(result.passed).toBe(true);
  });

  it("rejects wrong stroke count", () => {
    const strokes = KANJI_GEOMETRIES["止"].strokes
      .slice(0, 3)
      .map((s) => s.points.map((p) => ({ x: p.x * CANVAS, y: p.y * CANVAS })));
    const result = validateKanjiFreestyle("止", strokes, CANVAS);
    expect(result.passed).toBe(false);
    expect(result.reason).toContain("Count: Expected 4, drew 3");
  });

  it("rejects reversed stroke direction", () => {
    const strokes = KANJI_GEOMETRIES["止"].strokes.map((s, idx) => {
      const pts = idx === 0 ? [...s.points].reverse() : s.points;
      return pts.map((p) => ({ x: p.x * CANVAS, y: p.y * CANVAS }));
    });
    const result = validateKanjiFreestyle("止", strokes, CANVAS);
    expect(result.passed).toBe(false);
    expect(result.failedStrokeIndex).toBe(0);
  });

  it("strips tiny trailing hane hooks (< 12% length) without breaking valid strokes", () => {
    // Downward vertical stroke with a tiny sharp upward-left hane hook at the end
    const strokeWithHook = [
      { x: 0.5, y: 0.1 },
      { x: 0.5, y: 0.4 },
      { x: 0.5, y: 0.8 },
      { x: 0.47, y: 0.77 }, // tiny sharp reversal
    ];
    const trimmed = stripHaneHook(strokeWithHook);
    expect(trimmed.length).toBe(3);
    expect(trimmed[trimmed.length - 1]).toEqual({ x: 0.5, y: 0.8 });
  });

  it("enforces Guided mode NEVER counts as Right unless already passed unassisted", () => {
    expect(resolveKanjiGrade("guided", true)).toBe(false);
    expect(resolveKanjiGrade("guided", false)).toBe(false);
    expect(resolveKanjiGrade("guided", true, false)).toBe(false);
    expect(resolveKanjiGrade("guided", true, true)).toBe(true);
    expect(resolveKanjiGrade("guided", false, true)).toBe(true);
    expect(resolveKanjiGrade("freestyle", true)).toBe(true);
    expect(resolveKanjiGrade("paper", true)).toBe(true);
  });

  it("includes 325+ official KanjiVG stroke geometries (incl. BKB L18–L22) that validate cleanly on a 380px canvas", () => {
    const allChars = Object.keys(KANJI_GEOMETRIES);
    expect(allChars.length).toBeGreaterThanOrEqual(325);

    for (const ch of ["止", "早", "伝", "山", "見", "行", "右", "地", "都", "練", "政", "医"]) {
      const geom = KANJI_GEOMETRIES[ch];
      expect(geom).toBeDefined();
      const strokes = geom.strokes.map((s) =>
        s.points.map((p) => ({ x: p.x * 380, y: p.y * 380 }))
      );
      expect(validateKanjiFreestyle(ch, strokes, 380).passed).toBe(true);
    }
  });

  it("accepts accurate kanji drawn smaller and off-center via bounding-box alignment", () => {
    // Draw 止 at 45% scale shifted toward the top-left corner
    const smallShifted = KANJI_GEOMETRIES["止"].strokes.map((s) =>
      s.points.map((p) => ({
        x: (p.x * 0.45 + 0.06) * CANVAS,
        y: (p.y * 0.45 + 0.05) * CANVAS,
      }))
    );
    expect(validateKanjiFreestyle("止", smallShifted, CANVAS).passed).toBe(true);
  });

  it("rejects a straight diagonal slash drawn in place of a bent corner stroke (口)", () => {
    const geom = KANJI_GEOMETRIES["口"];
    expect(geom).toBeDefined();
    // Replace stroke 2 (┐ corner) with a straight diagonal from its start to its end
    const cheatedStrokes = geom.strokes.map((s, idx) => {
      if (idx === 1) {
        const start = s.points[0];
        const end = s.points[s.points.length - 1];
        return [
          { x: start.x * CANVAS, y: start.y * CANVAS },
          { x: ((start.x + end.x) / 2) * CANVAS, y: ((start.y + end.y) / 2) * CANVAS },
          { x: end.x * CANVAS, y: end.y * CANVAS },
        ];
      }
      return s.points.map((p) => ({ x: p.x * CANVAS, y: p.y * CANVAS }));
    });
    const res = validateKanjiFreestyle("口", cheatedStrokes, CANVAS);
    expect(res.passed).toBe(false);
    expect(res.failedStrokeIndex).toBe(1);
  });

  it("includes official KanjiVG geometries for all 46 base hiragana and 46 base katakana", () => {
    const allKana =
      "あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもやゆよらりるれろわをん" +
      "アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲン";
    for (const ch of allKana) {
      const geom = KANJI_GEOMETRIES[ch];
      expect(geom, `Missing KanjiVG geometry for ${ch}`).toBeDefined();
      expect(geom.strokes.length).toBeGreaterThan(0);
    }
  });

  it("distinguishes lookalike katakana pairs (シ vs ツ and ソ vs ン) by stroke direction", () => {
    const drawCanonical = (ch: string) =>
      KANJI_GEOMETRIES[ch].strokes.map((s) =>
        s.points.map((p) => ({ x: p.x * CANVAS, y: p.y * CANVAS }))
      );

    // シ vs ツ
    expect(validateKanjiFreestyle("シ", drawCanonical("シ"), CANVAS).passed).toBe(true);
    expect(validateKanjiFreestyle("ツ", drawCanonical("ツ"), CANVAS).passed).toBe(true);
    expect(validateKanjiFreestyle("シ", drawCanonical("ツ"), CANVAS).passed).toBe(false);
    expect(validateKanjiFreestyle("ツ", drawCanonical("シ"), CANVAS).passed).toBe(false);

    // ソ vs ン
    expect(validateKanjiFreestyle("ソ", drawCanonical("ソ"), CANVAS).passed).toBe(true);
    expect(validateKanjiFreestyle("ン", drawCanonical("ン"), CANVAS).passed).toBe(true);
    expect(validateKanjiFreestyle("ソ", drawCanonical("ン"), CANVAS).passed).toBe(false);
    expect(validateKanjiFreestyle("ン", drawCanonical("ソ"), CANVAS).passed).toBe(false);
  });

  it("identifies the exact omitted outer stroke without blaming drawn strokes", () => {
    const drawWithout = (ch: string, dropIdx: number) =>
      KANJI_GEOMETRIES[ch].strokes
        .filter((_, idx) => idx !== dropIdx)
        .map((s) => s.points.map((p) => ({ x: p.x * CANVAS, y: p.y * CANVAS })));

    const michi = validateKanjiFreestyle("道", drawWithout("道", 11), CANVAS);
    expect(michi.passed).toBe(false);
    expect(michi.diagnosis?.missingGhostStrokeIndices).toEqual([11]);
    expect(michi.diagnosis?.wrongUserStrokeIndices).toEqual([]);

    const han = validateKanjiFreestyle("半", drawWithout("半", 4), CANVAS);
    expect(han.passed).toBe(false);
    expect(han.diagnosis?.missingGhostStrokeIndices).toEqual([4]);
    expect(han.diagnosis?.wrongUserStrokeIndices).toEqual([]);
  });

  it("highlights the extra top vertical tick on 近 instead of blaming the lower horizontal bar", () => {
    const geom = KANJI_GEOMETRIES["近"];
    const toCanvas = (pts: Array<{ x: number; y: number }>) =>
      pts.map((p) => ({ x: p.x * CANVAS, y: p.y * CANVAS }));
    // Reproduce drawing 広-style extra top vertical tick + flat upper bar + lower horizontal bar + 辶
    const attempt = [
      // 0: extra short vertical tick at top center of 斤
      toCanvas([
        { x: 0.61, y: 0.14 },
        { x: 0.61, y: 0.23 },
      ]),
      // 1: upper horizontal bar (corresponding to stroke 1 ↙ of 近, drawn flat and slightly low)
      toCanvas([
        { x: 0.46, y: 0.27 },
        { x: 0.84, y: 0.27 },
      ]),
      // 2: left vertical curve (stroke 2)
      toCanvas(geom.strokes[1].points),
      // 3: lower horizontal bar (corresponding to stroke 3 → of 近, slightly lower)
      toCanvas([
        { x: 0.47, y: 0.48 },
        { x: 0.78, y: 0.48 },
      ]),
      // 4: right vertical (stroke 4)
      toCanvas(geom.strokes[3].points),
      // 5..7: 辶 strokes
      toCanvas(geom.strokes[4].points),
      toCanvas(geom.strokes[5].points),
      toCanvas(geom.strokes[6].points),
    ];

    const res = validateKanjiFreestyle("近", attempt, CANVAS);
    expect(res.passed).toBe(false);
    expect(res.diagnosis?.isClose).toBe(true);
    expect(res.diagnosis?.missingGhostStrokeIndices).toEqual([]);
    expect(res.diagnosis?.wrongUserStrokeIndices).toEqual([0]);
  });

  it("pinpoints missing short top tick (stroke 4 of 薬) instead of letting horizontal bars steal it and blame stroke 13", () => {
    const pt = (x: number, y: number) => ({ x: x * CANVAS, y: y * CANVAS });
    const line = (x1: number, y1: number, x2: number, y2: number, n = 6) =>
      Array.from({ length: n }, (_, k) => {
        const t = k / (n - 1);
        return pt(x1 + (x2 - x1) * t, y1 + (y2 - y1) * t);
      });

    // 15-stroke 薬 written with 日 instead of 白 (missing stroke 4 top tick) and a compact 木 horizontal bar
    const attempt = [
      line(0.32, 0.30, 0.62, 0.29),
      line(0.38, 0.26, 0.41, 0.34),
      line(0.53, 0.26, 0.51, 0.34),
      // stroke 4 (top tick of 白) omitted
      line(0.41, 0.38, 0.43, 0.47),
      [pt(0.41, 0.38), pt(0.51, 0.38), pt(0.53, 0.47)],
      line(0.42, 0.42, 0.52, 0.42),
      line(0.42, 0.47, 0.53, 0.46),
      line(0.31, 0.36, 0.37, 0.42),
      line(0.31, 0.47, 0.37, 0.44),
      line(0.64, 0.36, 0.57, 0.42),
      line(0.57, 0.42, 0.67, 0.47),
      line(0.37, 0.55, 0.59, 0.55),
      line(0.48, 0.50, 0.47, 0.74),
      line(0.48, 0.58, 0.35, 0.69),
      line(0.48, 0.58, 0.64, 0.71),
    ];

    const res = validateKanjiFreestyle("薬", attempt, CANVAS);
    expect(res.passed).toBe(false);
    expect(res.diagnosis?.isClose).toBe(true);
    expect(res.diagnosis?.wrongUserStrokeIndices).toEqual([]);
    expect(res.diagnosis?.missingGhostStrokeIndices).toEqual([3]);
    expect(res.reason).toContain("stroke 4 missing");
    expect(res.reasonPt).toContain("faltou o traço 4");
  });

  it("pinpoints missing vertical trunk (stroke 14 of 薬) when 大 is drawn instead of 木", () => {
    const pt = (x: number, y: number) => ({ x: x * CANVAS, y: y * CANVAS });
    const line = (x1: number, y1: number, x2: number, y2: number, n = 6) =>
      Array.from({ length: n }, (_, k) => {
        const t = k / (n - 1);
        return pt(x1 + (x2 - x1) * t, y1 + (y2 - y1) * t);
      });

    // 15-stroke 薬 with all 12 upper strokes intact, but bottom drawn as 大 (missing stroke 14 vertical trunk of 木)
    const attempt = [
      line(0.32, 0.29, 0.63, 0.28),
      line(0.38, 0.24, 0.41, 0.32),
      line(0.54, 0.24, 0.51, 0.32),
      line(0.45, 0.33, 0.47, 0.38),
      line(0.41, 0.41, 0.41, 0.52),
      [pt(0.41, 0.41), pt(0.53, 0.41), pt(0.53, 0.52)],
      line(0.41, 0.46, 0.53, 0.46),
      line(0.41, 0.52, 0.53, 0.52),
      line(0.28, 0.38, 0.34, 0.42),
      line(0.27, 0.51, 0.33, 0.47),
      line(0.67, 0.37, 0.60, 0.41),
      line(0.59, 0.47, 0.66, 0.53),
      line(0.30, 0.61, 0.63, 0.60),
      [pt(0.47, 0.54), pt(0.46, 0.62), pt(0.40, 0.70), pt(0.28, 0.72)],
      [pt(0.46, 0.63), pt(0.49, 0.70), pt(0.53, 0.76), pt(0.58, 0.78)],
    ];

    const res = validateKanjiFreestyle("薬", attempt, CANVAS);
    expect(res.passed).toBe(false);
    expect(res.diagnosis?.isClose).toBe(true);
    expect(res.diagnosis?.wrongUserStrokeIndices).toEqual([]);
    expect(res.diagnosis?.missingGhostStrokeIndices).toEqual([13]);
    expect(res.reason).toContain("stroke 14 missing");
    expect(res.reasonPt).toContain("faltou o traço 14");
  });

  it("reports exact swapped stroke numbers and specific stroke directions on failure", () => {
    const geom = KANJI_GEOMETRIES["止"];
    const canonical = geom.strokes.map((s) =>
      s.points.map((p) => ({ x: p.x * CANVAS, y: p.y * CANVAS }))
    );

    // Swap stroke 2 (index 1) and stroke 3 (index 2)
    const swapped = [canonical[0], canonical[2], canonical[1], canonical[3]];
    const swapRes = validateKanjiFreestyle("止", swapped, CANVAS);
    expect(swapRes.passed).toBe(false);
    expect(swapRes.reason).toBe("Order: Drew stroke 3 before stroke 2.");
    expect(swapRes.reasonPt).toBe("Ordem: Fez o traço 3 antes do traço 2.");

    // Reverse stroke 1 (top→bottom drawn bottom→top)
    const reversed = [[...canonical[0]].reverse(), canonical[1], canonical[2], canonical[3]];
    const dirRes = validateKanjiFreestyle("止", reversed, CANVAS);
    expect(dirRes.passed).toBe(false);
    expect(dirRes.reason).toBe("Direction: Stroke 1 went bottom→top instead of top→bottom.");
    expect(dirRes.reasonPt).toBe("Direção: Traço 1 foi baixo→cima em vez de cima→baixo.");
  });

  it("marks far-off wrong-shape drawings as isClose=false instead of misleadingly highlighting strokes", () => {
    // Draw a 7-stroke wrong kanji (見) when asked for 9-stroke 乗
    const wrongKanji = KANJI_GEOMETRIES["見"].strokes.map((s) =>
      s.points.map((p) => ({ x: p.x * CANVAS, y: p.y * CANVAS }))
    );
    const res = validateKanjiFreestyle("乗", wrongKanji, CANVAS);
    expect(res.passed).toBe(false);
    expect(res.diagnosis?.isClose).toBe(false);
    expect(res.reason).toBe("Count: Expected 9, drew 7.");
  });

  it("diagnoses same-stroke-count wrong kanji as Mismatch while preserving Order and Direction", () => {
    // Draw 10-stroke 降 when asked for 10-stroke 通 -> Mismatch (not a misleading Order swap)
    const drewFuru = KANJI_GEOMETRIES["降"].strokes.map((s) =>
      s.points.map((p) => ({ x: p.x * CANVAS, y: p.y * CANVAS }))
    );
    const mismatchRes = validateKanjiFreestyle("通", drewFuru, CANVAS);
    expect(mismatchRes.passed).toBe(false);
    expect(mismatchRes.reason).toBe("Mismatch: Doesn’t match the target character.");
    expect(mismatchRes.reasonPt).toBe("Diferente: Não bateu com o caractere esperado.");
    expect(mismatchRes.diagnosis?.isClose).toBe(false);

    // Draw 通 with its radicals swapped (shinnyu strokes 7..9 drawn before inner strokes 0..6) -> Order
    const canonicalToo = KANJI_GEOMETRIES["通"].strokes.map((s) =>
      s.points.map((p) => ({ x: p.x * CANVAS, y: p.y * CANVAS }))
    );
    const swappedToo = [...canonicalToo.slice(7), ...canonicalToo.slice(0, 7)];
    const orderRes = validateKanjiFreestyle("通", swappedToo, CANVAS);
    expect(orderRes.passed).toBe(false);
    expect(orderRes.reason).toMatch(/^Order:/);
    expect(orderRes.reasonPt).toMatch(/^Ordem:/);

    // Draw 一 backwards -> Direction, whereas a vertical stroke for 一 -> Mismatch
    const canonicalIchi = KANJI_GEOMETRIES["一"].strokes.map((s) =>
      s.points.map((p) => ({ x: p.x * CANVAS, y: p.y * CANVAS }))
    );
    const reversedIchi = [[...canonicalIchi[0]].reverse()];
    const dirRes = validateKanjiFreestyle("一", reversedIchi, CANVAS);
    expect(dirRes.passed).toBe(false);
    expect(dirRes.reason).toMatch(/^Direction:/);
    expect(dirRes.reasonPt).toMatch(/^Direção:/);

    const verticalLine = [[
      { x: CANVAS * 0.5, y: CANVAS * 0.1 },
      { x: CANVAS * 0.5, y: CANVAS * 0.9 },
    ]];
    const verticalMismatch = validateKanjiFreestyle("一", verticalLine, CANVAS);
    expect(verticalMismatch.passed).toBe(false);
    expect(verticalMismatch.reason).toBe("Mismatch: Doesn’t match the target character.");
    expect(verticalMismatch.reasonPt).toBe("Diferente: Não bateu com o caractere esperado.");
  });

  it("places Guided stroke labels with zero bounding-box overlaps across all KanjiVG characters", () => {
    const charsWithOverlap: string[] = [];
    for (const [ch, geom] of Object.entries(KANJI_GEOMETRIES)) {
      const labels = layoutKanjiGuidedLabels(geom.strokes, 380);
      let hasOverlap = false;
      for (let i = 0; i < labels.length && !hasOverlap; i++) {
        for (let j = i + 1; j < labels.length; j++) {
          const a = labels[i];
          const b = labels[j];
          if (a.x < b.x + b.w && a.x + a.w > b.x && a.y - a.h < b.y && a.y > b.y - b.h) {
            hasOverlap = true;
            break;
          }
        }
      }
      if (hasOverlap) charsWithOverlap.push(ch);
    }
    expect(charsWithOverlap).toEqual([]);
  });

  it("highlights both strokes of every close swap (even when only one fails drift) and reports multi-stroke shape drift as Shape", () => {
    // 車 swapping strokes 3 & 4 previously failed only index 2, leaving stroke 4 unhighlighted
    const kuruma = KANJI_GEOMETRIES["車"].strokes.map((s) =>
      s.points.map((p) => ({ x: p.x * CANVAS, y: p.y * CANVAS }))
    );
    const swappedKuruma = [...kuruma];
    [swappedKuruma[2], swappedKuruma[3]] = [swappedKuruma[3], swappedKuruma[2]];
    const swapRes = validateKanjiFreestyle("車", swappedKuruma, CANVAS);
    expect(swapRes.passed).toBe(false);
    expect(swapRes.reason).toBe("Order: Drew stroke 4 before stroke 3.");
    expect(swapRes.diagnosis?.isClose).toBe(true);
    expect(swapRes.diagnosis?.wrongUserStrokeIndices).toEqual([2, 3]);
    expect(swapRes.diagnosis?.expectedGhostStrokeIndices).toEqual([2, 3]);

    // 2 strokes shifted off-position in correct order on ふ should report Shape, not Order
    const fu = KANJI_GEOMETRIES["ふ"].strokes.map((s) =>
      s.points.map((p) => ({ x: p.x * CANVAS, y: p.y * CANVAS }))
    );
    const driftedFu = fu.map((s, idx) =>
      idx <= 1 ? s.map((p) => ({ x: p.x + 0.27 * CANVAS, y: p.y })) : s
    );
    const shapeRes = validateKanjiFreestyle("ふ", driftedFu, CANVAS);
    expect(shapeRes.passed).toBe(false);
    expect(shapeRes.reason).toMatch(/^Shape: Strokes /);
    expect(shapeRes.reasonPt).toMatch(/^Formato: Os traços /);

    // 4+-stroke order error (渡 drawing 广 before 氵) marks isGrossMismatch=false so compare overlay can show full 1..N order labels
    const wataru = KANJI_GEOMETRIES["渡"].strokes.map((s) =>
      s.points.map((p) => ({ x: p.x * CANVAS, y: p.y * CANVAS }))
    );
    const madareFirst = [
      wataru[3],
      wataru[4],
      wataru[5],
      wataru[0],
      wataru[1],
      wataru[2],
      ...wataru.slice(6),
    ];
    const orderRes = validateKanjiFreestyle("渡", madareFirst, CANVAS);
    expect(orderRes.passed).toBe(false);
    expect(orderRes.diagnosis?.isClose).toBe(false);
    expect(orderRes.diagnosis?.isGrossMismatch).toBe(false);

    // Gross wrong-character mismatch marks isGrossMismatch=true
    const furu = KANJI_GEOMETRIES["古"].strokes.map((s) =>
      s.points.map((p) => ({ x: p.x * CANVAS, y: p.y * CANVAS }))
    );
    const mismatchRes = validateKanjiFreestyle("通", [...furu, ...furu], CANVAS);
    expect(mismatchRes.passed).toBe(false);
    expect(mismatchRes.diagnosis?.isGrossMismatch).toBe(true);
  });

  it("places swapped T-junction labels (作 strokes 4 & 5) in identical mirrored spots on attempt and target", () => {
    const SIZE = 380;
    const saku = KANJI_GEOMETRIES["作"];
    expect(saku).toBeDefined();
    const horiz = saku.strokes[3]; // stroke 4: horizontal top bar (→)
    const vert = saku.strokes[4]; // stroke 5: vertical trunk (↓)

    const horizDir = getStrokeInitialDirection(horiz.points);
    const vertDir = getStrokeInitialDirection(vert.points);
    expect(Math.abs(horizDir.ux)).toBeGreaterThan(Math.abs(horizDir.uy));
    expect(vertDir.uy).toBeGreaterThan(Math.abs(vertDir.ux));

    const targetPlaced = placeKanjiCompareLabels(
      [
        {
          key: "t-4",
          x: horiz.points[0].x * SIZE,
          y: horiz.points[0].y * SIZE,
          text: "4→",
          ux: horizDir.ux,
          uy: horizDir.uy,
        },
        {
          key: "t-5",
          x: vert.points[0].x * SIZE,
          y: vert.points[0].y * SIZE,
          text: "5↓",
          ux: vertDir.ux,
          uy: vertDir.uy,
        },
      ],
      SIZE
    );

    // User drew vertical 4th (4↓) and horizontal 5th (5→)
    const attemptPlaced = placeKanjiCompareLabels(
      [
        {
          key: "u-4",
          x: vert.points[0].x * SIZE,
          y: vert.points[0].y * SIZE,
          text: "4↓",
          ux: vertDir.ux,
          uy: vertDir.uy,
        },
        {
          key: "u-5",
          x: horiz.points[0].x * SIZE,
          y: horiz.points[0].y * SIZE,
          text: "5→",
          ux: horizDir.ux,
          uy: horizDir.uy,
        },
      ],
      SIZE
    );

    const targetHoriz = targetPlaced.find((l) => l.key === "t-4")!;
    const targetVert = targetPlaced.find((l) => l.key === "t-5")!;
    const attemptHoriz = attemptPlaced.find((l) => l.key === "u-5")!;
    const attemptVert = attemptPlaced.find((l) => l.key === "u-4")!;

    // Horizontal label sits above the bar; vertical label sits below the junction beside the shaft
    expect(targetHoriz.y).toBeLessThan(horiz.points[0].y * SIZE);
    expect(targetVert.y).toBeGreaterThan(vert.points[0].y * SIZE);
    expect(attemptHoriz.y).toBeLessThan(horiz.points[0].y * SIZE);
    expect(attemptVert.y).toBeGreaterThan(vert.points[0].y * SIZE);

    // Attempt and target mirror the exact same spatial positions regardless of draw order
    expect(attemptHoriz.x).toBeCloseTo(targetHoriz.x, 1);
    expect(attemptHoriz.y).toBeCloseTo(targetHoriz.y, 1);
    expect(attemptVert.x).toBeCloseTo(targetVert.x, 1);
    expect(attemptVert.y).toBeCloseTo(targetVert.y, 1);
  });

  it("pinpoints missing stroke 1 on narrow/proportion-shifted 妻 instead of blaming stroke 8", () => {
    const SIZE = 380;
    const pt = (x: number, y: number) => ({ x: x * SIZE, y: y * SIZE });
    const line = (x1: number, y1: number, x2: number, y2: number, n = 6) =>
      Array.from({ length: n }, (_, k) =>
        pt(x1 + (x2 - x1) * (k / (n - 1)), y1 + (y2 - y1) * (k / (n - 1)))
      );

    // Narrow phone handwriting of 妻 with upper 彐 compact (missing stroke 1 top bar) and 女 intact
    const attempt = [
      [pt(0.37, 0.21), pt(0.46, 0.20), pt(0.55, 0.20), pt(0.55, 0.28), pt(0.54, 0.36)],
      line(0.30, 0.27, 0.65, 0.24),
      line(0.35, 0.36, 0.56, 0.36),
      line(0.45, 0.14, 0.45, 0.36),
      [pt(0.41, 0.44), pt(0.39, 0.50), pt(0.37, 0.56), pt(0.46, 0.64), pt(0.56, 0.72)],
      [pt(0.49, 0.47), pt(0.48, 0.55), pt(0.46, 0.63), pt(0.43, 0.70), pt(0.39, 0.76)],
      line(0.31, 0.51, 0.54, 0.54),
    ];

    const res = validateKanjiFreestyle("妻", attempt, SIZE);
    expect(res.passed).toBe(false);
    expect(res.diagnosis?.isClose).toBe(true);
    expect(res.diagnosis?.wrongUserStrokeIndices).toEqual([]);
    expect(res.diagnosis?.missingGhostStrokeIndices).toEqual([0]);
    expect(res.reason).toContain("stroke 1 missing");
    expect(res.reasonPt).toContain("faltou o traço 1");

    // Even if drawn in reverse order, structural topology still identifies stroke 1 as missing
    const reversedRes = validateKanjiFreestyle("妻", [...attempt].reverse(), SIZE);
    expect(reversedRes.passed).toBe(false);
    expect(reversedRes.diagnosis?.isClose).toBe(true);
    expect(reversedRes.diagnosis?.missingGhostStrokeIndices).toEqual([0]);

    // Unrelated 7-stroke kanji (見 / 車) drawn for 8-stroke 妻 must stay isClose=false
    const draw = (ch: string) =>
      KANJI_GEOMETRIES[ch].strokes.map((s) => s.points.map((p) => pt(p.x, p.y)));
    expect(validateKanjiFreestyle("妻", draw("見"), SIZE).diagnosis?.isClose).toBe(false);
    expect(validateKanjiFreestyle("妻", draw("車"), SIZE).diagnosis?.isClose).toBe(false);
  });

  it("rejects drawing 彳+糸 (小 instead of 夂) for 後 as a Shape error rather than passing or blaming Order", () => {
    const SIZE = 380;
    const pt = (x: number, y: number) => ({ x: x * SIZE, y: y * SIZE });
    const atoWithIto = [
      [pt(0.32, 0.30), pt(0.26, 0.39), pt(0.15, 0.45)],
      [pt(0.36, 0.40), pt(0.28, 0.54), pt(0.17, 0.62)],
      [pt(0.29, 0.56), pt(0.33, 0.70), pt(0.34, 0.85)],
      [pt(0.58, 0.14), pt(0.53, 0.27), pt(0.47, 0.34), pt(0.57, 0.34)],
      [pt(0.67, 0.24), pt(0.59, 0.36), pt(0.52, 0.45), pt(0.67, 0.45)],
      [pt(0.69, 0.39), pt(0.69, 0.46), pt(0.70, 0.52)],
      // 小 instead of 夂 (with gently curved left tick)
      [pt(0.59, 0.48), pt(0.62, 0.65), pt(0.58, 0.80)],
      [pt(0.55, 0.62), pt(0.53, 0.68), pt(0.50, 0.74), pt(0.44, 0.77)],
      [pt(0.68, 0.68), pt(0.73, 0.74), pt(0.78, 0.79)],
    ];

    const res = validateKanjiFreestyle("後", atoWithIto, SIZE);
    expect(res.passed).toBe(false);
    expect(res.reason).toMatch(/^Shape:/);
    expect(res.reasonPt).toMatch(/^Formato:/);
    expect(res.diagnosis?.isClose).toBe(true);
    expect(res.diagnosis?.wrongUserStrokeIndices).toEqual([7, 8]);
    expect(res.diagnosis?.expectedGhostStrokeIndices).toEqual([7, 8]);
  });

  it("rejects same-count lookalike wrong-shape kanji while accepting narrow and wide valid handwriting", () => {
    const SIZE = 380;
    const draw = (ch: string) =>
      KANJI_GEOMETRIES[ch].strokes.map((s) =>
        s.points.map((p) => ({ x: p.x * SIZE, y: p.y * SIZE }))
      );

    for (const [target, wrong] of [
      ["牛", "中"],
      ["貝", "見"],
      ["思", "急"],
      ["一", "ひ"],
      ["忙", "竹"],
    ] as const) {
      expect(validateKanjiFreestyle(target, draw(wrong), SIZE).passed, `${target} <- ${wrong}`).toBe(
        false
      );
    }

    // Valid narrow and wide drawings across all 423 geometries must still pass
    for (const [ch, geom] of Object.entries(KANJI_GEOMETRIES)) {
      const narrow = geom.strokes.map((s) =>
        s.points.map((p) => ({ x: (0.15 + p.x * 0.58) * SIZE, y: (0.08 + p.y * 0.78) * SIZE }))
      );
      const wide = geom.strokes.map((s) =>
        s.points.map((p) => ({ x: (0.08 + p.x * 0.8) * SIZE, y: (0.15 + p.y * 0.6) * SIZE }))
      );
      expect(validateKanjiFreestyle(ch, narrow, SIZE).passed, `narrow ${ch}`).toBe(true);
      expect(validateKanjiFreestyle(ch, wide, SIZE).passed, `wide ${ch}`).toBe(true);
    }
  });

  it("highlights all 3 strokes symmetrically on 3-stroke order cycles and catches narrow close-parallel swaps", () => {
    const SIZE = 380;
    for (const ch of ["学", "言", "話", "年", "四"]) {
      const base = KANJI_GEOMETRIES[ch].strokes.map((s) =>
        s.points.map((p) => ({ x: p.x * SIZE, y: p.y * SIZE }))
      );
      const cycled = [base[1], base[2], base[0], ...base.slice(3)];
      const res = validateKanjiFreestyle(ch, cycled, SIZE);
      expect(res.passed).toBe(false);
      expect(res.reason).toMatch(/^Order:/);
      expect(res.diagnosis?.isClose).toBe(true);
      expect(res.diagnosis?.wrongUserStrokeIndices).toEqual([0, 1, 2]);
      expect(res.diagnosis?.expectedGhostStrokeIndices).toEqual([0, 1, 2]);
    }

    // Narrow 駅 swapping closely spaced 灬 dots (strokes 8 & 9)
    const eki = KANJI_GEOMETRIES["駅"].strokes.map((s) =>
      s.points.map((p) => ({ x: (0.12 + p.x * 0.52) * SIZE, y: (0.08 + p.y * 0.72) * SIZE }))
    );
    const swappedEki = [...eki];
    [swappedEki[7], swappedEki[8]] = [swappedEki[8], swappedEki[7]];
    const ekiRes = validateKanjiFreestyle("駅", swappedEki, SIZE);
    expect(ekiRes.passed).toBe(false);
    expect(ekiRes.reason).toBe("Order: Drew stroke 9 before stroke 8.");
    expect(ekiRes.diagnosis?.wrongUserStrokeIndices).toEqual([7, 8]);
    expect(ekiRes.diagnosis?.expectedGhostStrokeIndices).toEqual([7, 8]);
  });

  it("computes accurate initial arrows for corners and smooth curved strokes in guided labels", () => {
    const SIZE = 380;
    const labelOf = (ch: string, idx: number) =>
      layoutKanjiGuidedLabels(KANJI_GEOMETRIES[ch].strokes, SIZE)[idx]?.text;

    expect(labelOf("妻", 1)).toBe("2→");
    expect(labelOf("口", 1)).toBe("2→");
    expect(labelOf("お", 0)).toBe("1→");
    expect(labelOf("手", 3)).toBe("4↓");
    expect(labelOf("女", 1)).toBe("2↙");
    expect(labelOf("こ", 1)).toBe("2→");
  });
});
