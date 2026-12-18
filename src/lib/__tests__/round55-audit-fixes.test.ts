import { describe, expect, it } from "vitest";
import { FR_VOCAB_ENRICHED_VARIANTS } from "@/data/variants/fr-vocab-enriched";
import { JP_VOCAB_ENRICHED_VARIANTS } from "@/data/variants/jp-vocab-enriched";

describe("Round 55 audit regression fixes", () => {
  it("preserves full clause in mnn43-transform-tekuru sampleAnswer and full prefix in defi31-transform-1 placeholder", () => {
    const jpVariant = JP_VOCAB_ENRICHED_VARIANTS["mnn43-transform-tekuru"]?.variants[0];
    if (jpVariant && "sampleAnswer" in jpVariant) {
      expect(jpVariant.sampleAnswer).toBe("ちょっと台所で火を消したかどうか見てきます。");
    }

    const frVariant = FR_VOCAB_ENRICHED_VARIANTS["defi31-transform-1"]?.variants[0];
    if (frVariant && "placeholder" in frVariant && "sampleAnswer" in frVariant) {
      expect(frVariant.placeholder).toBe("J’avais le mal du pays à l’étranger quand…");
      expect(frVariant.sampleAnswer.startsWith("J’avais le mal du pays à l’étranger quand")).toBe(
        true
      );
    }
  });
});
