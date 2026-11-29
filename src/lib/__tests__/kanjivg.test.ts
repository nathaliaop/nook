import { describe, expect, it } from "vitest";
import {
  KANJI_GEOMETRIES,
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
    expect(result.reason).toContain("Expected 4 strokes");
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

  it("enforces Guided mode NEVER counts as Right", () => {
    expect(resolveKanjiGrade("guided", true)).toBe(false);
    expect(resolveKanjiGrade("guided", false)).toBe(false);
    expect(resolveKanjiGrade("freestyle", true)).toBe(true);
    expect(resolveKanjiGrade("paper", true)).toBe(true);
  });

  it("includes 250+ official KanjiVG stroke geometries that validate cleanly on a 380px canvas", () => {
    const allChars = Object.keys(KANJI_GEOMETRIES);
    expect(allChars.length).toBeGreaterThanOrEqual(250);

    for (const ch of ["止", "早", "伝", "山", "見", "行"]) {
      const geom = KANJI_GEOMETRIES[ch];
      expect(geom).toBeDefined();
      const strokes = geom.strokes.map((s) =>
        s.points.map((p) => ({ x: p.x * 380, y: p.y * 380 }))
      );
      expect(validateKanjiFreestyle(ch, strokes, 380).passed).toBe(true);
    }
  });
});
