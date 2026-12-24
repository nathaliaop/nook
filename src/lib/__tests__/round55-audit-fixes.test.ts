import { describe, expect, it } from "vitest";
import { SEED_STUDY_ITEMS } from "@/data/curriculum-seed";
import { FR_VARIANTS_3 } from "@/data/variants/fr-3";
import { FR_VOCAB_ENRICHED_VARIANTS } from "@/data/variants/fr-vocab-enriched";
import { JP_VOCAB_ENRICHED_VARIANTS } from "@/data/variants/jp-vocab-enriched";
import type { TransformPayload } from "@/types/nook";

describe("Round 55 audit regression fixes", () => {
  it("preserves full clause in mnn43-transform-tekuru sampleAnswer and keeps defi31-transform-1 in present tense without spoiling tenses", () => {
    const jpVariant = JP_VOCAB_ENRICHED_VARIANTS["mnn43-transform-tekuru"]?.variants[0];
    if (jpVariant && "sampleAnswer" in jpVariant) {
      expect(jpVariant.sampleAnswer).toBe("ちょっと台所で火を消したかどうか見てきます。");
    }

    const baseCard = SEED_STUDY_ITEMS.find((i) => i.id === "defi31-transform-1");
    expect(baseCard).toBeDefined();
    const basePayload = baseCard!.payload as TransformPayload;
    expect(basePayload.sourceSentence).toBe("Nous dînons sur la terrasse. L’orage éclate d’un coup.");
    expect(basePayload.cue).not.toMatch(/imparfait|passé composé/i);

    const frVariant = FR_VOCAB_ENRICHED_VARIANTS["defi31-transform-1"]?.variants[0];
    if (frVariant && "placeholder" in frVariant && "sampleAnswer" in frVariant && "sourceSentence" in frVariant) {
      expect(frVariant.sourceSentence).toBe(
        "J’ai le mal du pays à l’étranger. Un ancien ami m’écrit pour garder le lien."
      );
      expect(frVariant.cue).not.toMatch(/imparfait|passé composé/i);
      expect(frVariant.placeholder).toBe("Type the rewritten French sentence...");
      expect(frVariant.sampleAnswer.startsWith("J’avais le mal du pays à l’étranger quand")).toBe(
        true
      );
    }

    const rotating = FR_VARIANTS_3["defi31-transform-1"]?.variants ?? [];
    expect(rotating.length).toBeGreaterThanOrEqual(2);
    for (const v of rotating) {
      if ("cue" in v && "sourceSentence" in v) {
        expect(v.cue).not.toMatch(/imparfait|passé composé/i);
        expect(v.sourceSentence).not.toMatch(/marchais|jouaient|ai croisé|a commencé/);
      }
    }
  });
});

