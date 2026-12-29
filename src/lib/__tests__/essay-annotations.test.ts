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
  splitEssayCorrectionNote,
  trimSharedCorrectionAffixes,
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
    expect(getEssayCategoryLabel("vocabulary", "en")).toBe("Vocabulary");
    expect(getEssayCategoryLabel("naturalness", "en")).toBe("Naturalness");
    expect(getEssayCategoryLabel("kanji", "en")).toBe("Kanji");

    expect(getEssayCategoryLabel("accent", "pt")).toBe("Acento");
    expect(getEssayCategoryLabel("spelling", "pt")).toBe("Grafia");
    expect(getEssayCategoryLabel("agreement", "en")).toBe("Agreement");
    expect(getEssayCategoryLabel("agreement", "pt")).toBe("Concordância");
    expect(getEssayCategoryLabel("grammar", "pt")).toBe("Gramática");
    expect(getEssayCategoryLabel("vocabulary", "pt")).toBe("Vocabulário");
    expect(getEssayCategoryLabel("naturalness", "pt")).toBe("Naturalidade");
    expect(getEssayCategoryLabel("kanji", "pt")).toBe("Kanji");

    expect(getEssayAspectLabel("agreement", "en")).toBe("Agreement");
    expect(getEssayAspectLabel("agreement", "pt")).toBe("Concordância");
    expect(getEssayAspectLabel("accents", "en")).toBe("Accents");
    expect(getEssayAspectLabel("accents", "pt")).toBe("Acentos");
    expect(getEssayAspectLabel("kanji", "en")).toBe("Kanji");
  });
});

describe("sanitizeEssayAspectScores", () => {
  it("returns 5 FR aspects (grammar, naturalness, agreement, spelling, accents) and 3 JP aspects (grammar, naturalness, kanji)", () => {
    expect(
      sanitizeEssayAspectScores(
        { grammar: 84.4, naturalness: 82, agreement: 91, spelling: 105, accents: 88, kanji: 70 },
        "FR",
        86
      )
    ).toEqual({
      grammar: 84,
      naturalness: 82,
      agreement: 91,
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

  it("falls back to fallbackOverall when an aspect score is null or blank instead of coercing to 0", () => {
    expect(
      sanitizeEssayAspectScores({ grammar: 92, naturalness: 90, kanji: null }, "JP", 91)
    ).toEqual({
      grammar: 92,
      naturalness: 90,
      kanji: 91,
    });
    expect(
      sanitizeEssayAspectScores({ grammar: "", naturalness: 88, kanji: undefined }, "JP", 85)
    ).toEqual({
      grammar: 85,
      naturalness: 88,
      kanji: 85,
    });
    const segs = segmentEssayWithCorrections("J’ai visité l’ecole hier.", [
      { original: "l'ecole", suggestion: "l'école", note: "Missing accent.", category: "accent" },
    ]);
    expect(segs.some((s) => s.correctionIndex === 0 && s.text === "l’ecole")).toBe(true);
  });
});

describe("computeWeightedEssayScore", () => {
  it("computes FR overall score as 30% grammar, 30% naturalness, 15% agreement, 15% spelling, 10% accents", () => {
    // 80*0.30 + 100*0.30 + 80*0.15 + 60*0.15 + 80*0.10 = 24 + 30 + 12 + 9 + 8 = 83
    expect(
      computeWeightedEssayScore(
        { grammar: 80, naturalness: 100, agreement: 80, spelling: 60, accents: 80 },
        "FR"
      )
    ).toBe(83);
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

  it("does not misclassify capitalization-only fixes as accent and matches Portuguese stem notes", () => {
    expect(
      resolveEssayCorrectionCategory({
        original: "france",
        suggestion: "France",
        note: "Capitalize country names.",
        category: "spelling",
      })
    ).toBe("spelling");
    expect(
      resolveEssayCorrectionCategory({
        original: "grand",
        suggestion: "grande",
        note: "Erro de concordância de gênero.",
      })
    ).toBe("agreement");
    expect(
      resolveEssayCorrectionCategory({
        original: "beacoup",
        suggestion: "beaucoup",
        note: "Erro de digitação e ortografia.",
      })
    ).toBe("spelling");
  });
});

describe("splitEssayCorrectionNote", () => {
  it("splits newline-separated bullets and strips leading markers", () => {
    expect(
      splitEssayCorrectionNote("- いっしょ needs the small っ\n- りょこう has a short こ\n- Extra の is not needed")
    ).toEqual([
      "いっしょ needs the small っ",
      "りょこう has a short こ",
      "Extra の is not needed",
    ]);
  });

  it("splits 3-clause Oxford-comma lists into scannable bullets", () => {
    expect(
      splitEssayCorrectionNote("いっしょ needs the small っ, りょこう has a short こ, and the extra の is not needed.")
    ).toEqual([
      "いっしょ needs the small っ",
      "りょこう has a short こ",
      "the extra の is not needed.",
    ]);
  });

  it("splits multi-sentence notes while keeping single-point notes with commas intact", () => {
    expect(
      splitEssayCorrectionNote("Use が after 好き. The particle を does not pair with 好き.")
    ).toEqual([
      "Use が after 好き.",
      "The particle を does not pair with 好き.",
    ]);

    expect(splitEssayCorrectionNote("In French, use avoir with this verb.")).toEqual([
      "In French, use avoir with this verb.",
    ]);
  });

  it("trims unchanged leading/trailing words from inline correction spans", () => {
    expect(
      trimSharedCorrectionAffixes(
        "beaucoup de déjets jetté à la rue",
        "beaucoup de déchets jetés dans la rue"
      )
    ).toEqual({
      prefix: "beaucoup de ",
      original: "déjets jetté à",
      suggestion: "déchets jetés dans",
      suffix: " la rue",
    });

    expect(
      trimSharedCorrectionAffixes("jetés à la rue", "jetés dans la rue")
    ).toEqual({
      prefix: "jetés ",
      original: "à",
      suggestion: "dans",
      suffix: " la rue",
    });

    // Pure insertion renders ONLY the added text without crossing out "Monsieur,"
    expect(
      trimSharedCorrectionAffixes(
        "Madame, Monsieur,",
        "Madame, Monsieur,\nObjet : Déchets jetés dans la rue"
      )
    ).toEqual({
      prefix: "Madame, Monsieur,\n",
      original: "",
      suggestion: "Objet : Déchets jetés dans la rue",
      suffix: "",
    });

    // Pure insertion mid-sentence keeps spacing clean with zero strikethrough
    expect(
      trimSharedCorrectionAffixes("je vais maison", "je vais à la maison")
    ).toEqual({
      prefix: "je vais ",
      original: "",
      suggestion: "à la",
      suffix: " maison",
    });

    // Pure deletion crosses out ONLY the removed word without re-adding unchanged neighbors
    expect(
      trimSharedCorrectionAffixes("les personnes plus âgées", "les personnes âgées")
    ).toEqual({
      prefix: "les personnes ",
      original: "plus",
      suggestion: "",
      suffix: " âgées",
    });

    // Never splits Japanese inline [furigana] bracket notation when plain text is unchanged
    expect(
      trimSharedCorrectionAffixes("電車で 行きます", "電車[でんしゃ]で 行[い]きます")
    ).toEqual({
      prefix: "",
      original: "電車で 行きます",
      suggestion: "電車[でんしゃ]で 行[い]きます",
      suffix: "",
    });
  });

  it("trims unchanged Japanese sentence prefixes and suffixes without splitting kanji compounds or ruby tokens", () => {
    expect(
      trimSharedCorrectionAffixes(
        "毎日フランス語を勉強していますから。",
        "毎日[まいにち]フランス語[ご]を勉強[べんきょう]しているので。"
      )
    ).toEqual({
      prefix: "毎日[まいにち]フランス語[ご]を勉強[べんきょう]してい",
      original: "ますから",
      suggestion: "るので",
      suffix: "。",
    });

    expect(
      trimSharedCorrectionAffixes("ともだちをあいました", "ともだちにあいました")
    ).toEqual({
      prefix: "ともだち",
      original: "を",
      suggestion: "に",
      suffix: "あいました",
    });

    expect(
      trimSharedCorrectionAffixes(
        "旅行はちょっと疲れただから",
        "旅行[りょこう]はちょっと疲[つか]れたから"
      )
    ).toEqual({
      prefix: "旅行[りょこう]はちょっと疲[つか]れた",
      original: "だ",
      suggestion: "",
      suffix: "から",
    });

    // Kanji compound 来週/今週 stays atomic; shared trailing verb is trimmed cleanly
    expect(
      trimSharedCorrectionAffixes("来週行きます", "今週[こんしゅう]行[い]きます")
    ).toEqual({
      prefix: "",
      original: "来週",
      suggestion: "今週[こんしゅう]",
      suffix: "行[い]きます",
    });

    // Single shared hiragana is not peeled off a verb stem (あります -> あった)
    expect(
      trimSharedCorrectionAffixes("ありますから", "あったので")
    ).toEqual({
      prefix: "",
      original: "ありますから",
      suggestion: "あったので",
      suffix: "",
    });
  });
});
