import { describe, expect, it } from "vitest";
import {
  getEssayCategoryLabel,
  resolveEssayCorrectionCategory,
  sanitizeEssayCorrections,
  segmentEssayWithCorrections,
} from "@/lib/essay-annotations";
import type { EssayCorrection } from "@/types/nook";

describe("resolveEssayCorrectionCategory", () => {
  it("classifies diacritic-only differences as accent even if labeled spelling", () => {
    expect(
      resolveEssayCorrectionCategory({
        original: "ete",
        suggestion: "été",
        note: "Missing acute accents.",
        category: "spelling",
      })
    ).toBe("accent");

    expect(
      resolveEssayCorrectionCategory({
        original: "ou",
        suggestion: "où",
        note: "Accent on où for location.",
      })
    ).toBe("accent");
  });

  it("respects explicit AI categories when not diacritic-only", () => {
    expect(
      resolveEssayCorrectionCategory({
        original: "faire une décision",
        suggestion: "prendre une décision",
        note: "French pairs décision with prendre.",
        category: "naturalness",
      })
    ).toBe("naturalness");

    expect(
      resolveEssayCorrectionCategory({
        original: "je suis allé au maison",
        suggestion: "je suis allé à la maison",
        note: "Maison is feminine.",
        category: "grammar",
      })
    ).toBe("grammar");
  });

  it("infers clean categories for legacy archived corrections without category", () => {
    expect(
      resolveEssayCorrectionCategory({
        original: "j'ai beaucoup aimé le temps",
        suggestion: "j'ai adoré le séjour",
        note: "More natural phrasing in French.",
      })
    ).toBe("naturalness");

    expect(
      resolveEssayCorrectionCategory({
        original: "beacoup",
        suggestion: "beaucoup",
        note: "Check the vowels.",
      })
    ).toBe("spelling");

    expect(
      resolveEssayCorrectionCategory({
        original: "qu'il vient",
        suggestion: "qu'il vienne",
        note: "Use subjunctive after bien que.",
      })
    ).toBe("grammar");
  });
});

describe("getEssayCategoryLabel", () => {
  it("returns English and Portuguese labels for every category", () => {
    expect(getEssayCategoryLabel("accent", "en")).toBe("Accent");
    expect(getEssayCategoryLabel("spelling", "en")).toBe("Spelling");
    expect(getEssayCategoryLabel("grammar", "en")).toBe("Grammar");
    expect(getEssayCategoryLabel("naturalness", "en")).toBe("Naturalness");

    expect(getEssayCategoryLabel("accent", "pt")).toBe("Acento");
    expect(getEssayCategoryLabel("spelling", "pt")).toBe("Grafia");
    expect(getEssayCategoryLabel("grammar", "pt")).toBe("Gramática");
    expect(getEssayCategoryLabel("naturalness", "pt")).toBe("Naturalidade");
  });
});

describe("sanitizeEssayCorrections", () => {
  it("normalizes categories and filters malformed items", () => {
    const cleaned = sanitizeEssayCorrections([
      {
        original: "  ete ",
        suggestion: "été",
        note: "Add accents.",
        category: "SPELLING",
      },
      {
        original: "faire du sens",
        suggestion: "avoir du sens",
        note: "More idiomatic in French.",
        category: "NATURALNESS",
      },
      { original: "", suggestion: "ok", note: "skip me" },
      null,
    ]);

    expect(cleaned).toEqual([
      {
        original: "ete",
        suggestion: "été",
        note: "Add accents.",
        category: "accent",
      },
      {
        original: "faire du sens",
        suggestion: "avoir du sens",
        note: "More idiomatic in French.",
        category: "naturalness",
      },
    ]);
  });
});

describe("segmentEssayWithCorrections", () => {
  it("respects Latin word boundaries and preserves full essay text", () => {
    const essay = "J'ai beaucoup aimé la ville ou j'ai passé l'ete dernier.";
    const corrections: EssayCorrection[] = [
      {
        original: "ou",
        suggestion: "où",
        note: "Use où for place.",
        category: "accent",
      },
      {
        original: "ete",
        suggestion: "été",
        note: "Add acute accents.",
        category: "accent",
      },
    ];

    const segments = segmentEssayWithCorrections(essay, corrections);
    expect(segments.map((s) => s.text).join("")).toBe(essay);

    const annotated = segments.filter((s) => s.correctionIndex !== undefined);
    expect(annotated).toEqual([
      { text: "ou", correctionIndex: 0 },
      { text: "ete", correctionIndex: 1 },
    ]);
    // Make sure "beaucoup" was NOT split on its internal "ou"
    expect(segments[0].text).toContain("beaucoup");
  });

  it("matches Japanese phrases without requiring whitespace boundaries", () => {
    const essay = "昨日、友だちとカフェに行って、とても大きい楽しみがありました。";
    const corrections: EssayCorrection[] = [
      {
        original: "大きい楽しみがありました",
        suggestion: "とても楽しかったです",
        note: "More natural Japanese phrasing.",
        category: "naturalness",
      },
    ];

    const segments = segmentEssayWithCorrections(essay, corrections);
    expect(segments.map((s) => s.text).join("")).toBe(essay);
    expect(segments.filter((s) => s.correctionIndex !== undefined)).toEqual([
      { text: "大きい楽しみがありました", correctionIndex: 0 },
    ]);
  });

  it("skips overlapping spans cleanly", () => {
    const essay = "Je suis très content de faire une décision aujourd'hui.";
    const corrections: EssayCorrection[] = [
      {
        original: "faire une décision",
        suggestion: "prendre une décision",
        note: "Natural collocation.",
        category: "naturalness",
      },
      {
        original: "décision",
        suggestion: "décision",
        note: "Overlaps prior span.",
        category: "spelling",
      },
    ];

    const segments = segmentEssayWithCorrections(essay, corrections);
    expect(segments.map((s) => s.text).join("")).toBe(essay);
    expect(segments.filter((s) => s.correctionIndex !== undefined)).toEqual([
      { text: "faire une décision", correctionIndex: 0 },
    ]);
  });
});
