import { describe, expect, it } from "vitest";
import {
  computeWeightedEssayScore,
  correctionNeedsNote,
  getEssayAspectLabel,
  getEssayCategoryLabel,
  getUnmatchedEssayCorrections,
  resolveEssayCorrectionCategory,
  sanitizeEssayAspectScores,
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
        note: "",
        category: "spelling",
      })
    ).toBe("accent");

    expect(
      resolveEssayCorrectionCategory({
        original: "ou",
        suggestion: "où",
        note: "",
      })
    ).toBe("accent");
  });

  it("respects explicit AI categories including naturalness and kanji", () => {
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
        original: "いって",
        suggestion: "行って",
        note: "Use the studied kanji for 行く.",
        category: "kanji",
      })
    ).toBe("kanji");
  });
});

describe("correctionNeedsNote", () => {
  it("enables notes across all essay correction categories", () => {
    expect(correctionNeedsNote("accent")).toBe(true);
    expect(correctionNeedsNote("spelling")).toBe(true);
    expect(correctionNeedsNote("kanji")).toBe(true);
    expect(correctionNeedsNote("grammar")).toBe(true);
    expect(correctionNeedsNote("naturalness")).toBe(true);
  });
});

describe("labels", () => {
  it("returns English and Portuguese labels for categories and aspects", () => {
    expect(getEssayCategoryLabel("accent", "en")).toBe("Accent");
    expect(getEssayCategoryLabel("spelling", "en")).toBe("Spelling");
    expect(getEssayCategoryLabel("grammar", "en")).toBe("Grammar");
    expect(getEssayCategoryLabel("naturalness", "en")).toBe("Naturalness");
    expect(getEssayCategoryLabel("kanji", "en")).toBe("Kanji");

    expect(getEssayCategoryLabel("accent", "pt")).toBe("Acento");
    expect(getEssayCategoryLabel("spelling", "pt")).toBe("Grafia");
    expect(getEssayCategoryLabel("grammar", "pt")).toBe("Gramática");
    expect(getEssayCategoryLabel("naturalness", "pt")).toBe("Naturalidade");
    expect(getEssayCategoryLabel("kanji", "pt")).toBe("Kanji");

    expect(getEssayAspectLabel("accents", "en")).toBe("Accents");
    expect(getEssayAspectLabel("accents", "pt")).toBe("Acentos");
    expect(getEssayAspectLabel("kanji", "en")).toBe("Kanji");
  });
});

describe("sanitizeEssayAspectScores", () => {
  it("returns 4 FR aspects (grammar, naturalness, spelling, accents) and 3 JP aspects (grammar, naturalness, kanji)", () => {
    expect(
      sanitizeEssayAspectScores(
        { grammar: 84.4, naturalness: 82, spelling: 105, accents: 88, kanji: 70 },
        "FR",
        86
      )
    ).toEqual({
      grammar: 84,
      naturalness: 82,
      spelling: 100,
      accents: 88,
    });

    expect(
      sanitizeEssayAspectScores(
        { grammar: 90, naturalness: 84, spelling: 94, kanji: 80, accents: 50 },
        "JP",
        88
      )
    ).toEqual({
      grammar: 90,
      naturalness: 84,
      kanji: 80,
    });
  });
});

describe("computeWeightedEssayScore", () => {
  it("computes FR overall score as 35% grammar, 35% naturalness, 15% spelling, 15% accents", () => {
    // 80*0.35 + 100*0.35 + 60*0.15 + 80*0.15 = 28 + 35 + 9 + 12 = 84
    expect(
      computeWeightedEssayScore(
        { grammar: 80, naturalness: 100, spelling: 60, accents: 80 },
        "FR"
      )
    ).toBe(84);
  });

  it("computes JP overall score as 40% grammar, 40% kanji, 20% naturalness", () => {
    // 90*0.4 + 70*0.4 + 100*0.2 = 36 + 28 + 20 = 84
    expect(
      computeWeightedEssayScore(
        { grammar: 90, kanji: 70, naturalness: 100 },
        "JP"
      )
    ).toBe(84);
  });
});

describe("sanitizeEssayCorrections", () => {
  it("normalizes categories and preserves notes across all categories", () => {
    const cleaned = sanitizeEssayCorrections([
      {
        original: "  ete ",
        suggestion: "été",
        note: "Add acute accents.",
        category: "SPELLING",
      },
      {
        original: "beacoup",
        suggestion: "beaucoup",
        note: "Typo in beaucoup.",
        category: "spelling",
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
        note: "Add acute accents.",
        category: "accent",
      },
      {
        original: "beacoup",
        suggestion: "beaucoup",
        note: "Typo in beaucoup.",
        category: "spelling",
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

describe("segmentEssayWithCorrections and getUnmatchedEssayCorrections", () => {
  it("respects Latin word boundaries and reports zero unmatched when all match inline", () => {
    const essay = "J'ai beaucoup aimé la ville ou j'ai passé l'ete dernier.";
    const corrections: EssayCorrection[] = [
      {
        original: "ou",
        suggestion: "où",
        note: "",
        category: "accent",
      },
      {
        original: "ete",
        suggestion: "été",
        note: "",
        category: "accent",
      },
    ];

    const segments = segmentEssayWithCorrections(essay, corrections);
    expect(segments.map((s) => s.text).join("")).toBe(essay);
    expect(segments.filter((s) => s.correctionIndex !== undefined)).toEqual([
      { text: "ou", correctionIndex: 0 },
      { text: "ete", correctionIndex: 1 },
    ]);
    expect(segments[0].text).toContain("beaucoup");
    expect(getUnmatchedEssayCorrections(essay, corrections)).toEqual([]);
  });

  it("matches Japanese phrases and isolates only unmatched corrections", () => {
    const essay = "昨日、友だちとカフェに行って、とても大きい楽しみがありました。";
    const corrections: EssayCorrection[] = [
      {
        original: "大きい楽しみがありました",
        suggestion: "とても楽しかったです",
        note: "More natural Japanese phrasing.",
        category: "naturalness",
      },
      {
        original: "not in essay",
        suggestion: "fallback",
        note: "Fallback note.",
        category: "grammar",
      },
    ];

    const segments = segmentEssayWithCorrections(essay, corrections);
    expect(segments.map((s) => s.text).join("")).toBe(essay);
    expect(getUnmatchedEssayCorrections(essay, corrections)).toEqual([
      corrections[1],
    ]);
  });
});
