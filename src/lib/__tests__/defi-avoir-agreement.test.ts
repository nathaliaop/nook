import { beforeAll, describe, expect, it } from "vitest";
import { SEED_STUDY_ITEMS } from "@/data/curriculum-seed";
import { DEFI_AVOIR_AGREEMENT_ITEMS } from "@/data/seed-defi-avoir-agreement";
import { FR_AVOIR_AGREEMENT_VARIANTS } from "@/data/variants/fr-avoir-agreement";
import { PT_DEFI_AVOIR_AGREEMENT_OVERLAYS } from "@/i18n/overlays/pt-avoir-agreement";
import { loadStudyItemPtOverlays, localizeStudyItem } from "@/i18n/localize";
import { looksLikeEnglishText } from "@/lib/card-pt-translate";
import { resolveExerciseVariant } from "@/lib/exercise-variants";
import type { ClozePayload, NuancePayload } from "@/types/nook";

describe("Défi avoir past-participle agreement pack", () => {
  beforeAll(async () => {
    await loadStudyItemPtOverlays();
  });

  it("wires all 4 cards into SEED_STUDY_ITEMS with 4 rotating variants each (20 drills total)", () => {
    expect(DEFI_AVOIR_AGREEMENT_ITEMS).toHaveLength(4);
    const byId = new Map(SEED_STUDY_ITEMS.map((item) => [item.id, item]));

    let totalDrills = 0;
    for (const base of DEFI_AVOIR_AGREEMENT_ITEMS) {
      const seeded = byId.get(base.id);
      expect(seeded, `missing in SEED_STUDY_ITEMS: ${base.id}`).toBeDefined();
      expect(FR_AVOIR_AGREEMENT_VARIANTS[base.id]?.variants).toHaveLength(4);

      if (base.exerciseType === "cloze") {
        const p = seeded!.payload as ClozePayload;
        expect(p.variants).toHaveLength(4);
        totalDrills += 1 + (p.variants?.length ?? 0);
      } else if (base.exerciseType === "nuance") {
        const p = seeded!.payload as NuancePayload;
        expect(p.variants).toHaveLength(4);
        totalDrills += 1 + (p.variants?.length ?? 0);
      }
    }
    expect(totalDrills).toBe(20);
  });

  it("localizes every primary card and all 16 rotating variants cleanly into PT-BR with zero English leakage", () => {
    const byId = new Map(SEED_STUDY_ITEMS.map((item) => [item.id, item]));

    for (const base of DEFI_AVOIR_AGREEMENT_ITEMS) {
      const overlay = PT_DEFI_AVOIR_AGREEMENT_OVERLAYS[base.id];
      expect(overlay, `missing PT overlay: ${base.id}`).toBeDefined();

      const seeded = byId.get(base.id)!;
      const localized = localizeStudyItem(seeded, "pt");

      if (base.exerciseType === "cloze") {
        expect(overlay.clozeVariants).toHaveLength(4);
        const p = localized.payload as ClozePayload;
        expect(p.variants).toHaveLength(4);
        for (let slot = 0; slot < 5; slot++) {
          const resolved = resolveExerciseVariant(localized, undefined, slot)
            .payload as ClozePayload;
          expect(looksLikeEnglishText(resolved.cue), `EN cue leak ${base.id}#${slot}`).toBe(false);
          expect(
            looksLikeEnglishText(resolved.explanation),
            `EN explanation leak ${base.id}#${slot}`
          ).toBe(false);
          expect(resolved.acceptedAnswers.length).toBeGreaterThan(0);
        }
      } else if (base.exerciseType === "nuance") {
        expect(overlay.nuanceVariants).toHaveLength(4);
        const p = localized.payload as NuancePayload;
        expect(p.variants).toHaveLength(4);
        for (let slot = 0; slot < 5; slot++) {
          const resolved = resolveExerciseVariant(localized, undefined, slot)
            .payload as NuancePayload;
          expect(looksLikeEnglishText(resolved.prompt), `EN prompt leak ${base.id}#${slot}`).toBe(
            false
          );
          expect(resolved.options.filter((o) => o.correct)).toHaveLength(1);
          for (const opt of resolved.options) {
            expect(
              looksLikeEnglishText(opt.explanation),
              `EN option explanation leak ${base.id}#${slot}`
            ).toBe(false);
          }
        }
      }
    }
  });

  it("mixes both agreement and no-agreement answers in the position contrast card", () => {
    const card = SEED_STUDY_ITEMS.find((i) => i.id === "defi31-pp-avoir-position-contrast")!;
    const answers = Array.from({ length: 5 }, (_, slot) => {
      const p = resolveExerciseVariant(card, undefined, slot).payload as ClozePayload;
      return p.answerDisplay;
    });
    // 3 invariable (COD after verb) + 2 agreed (COD before verb)
    expect(answers).toEqual(["gardé", "prise", "écrit", "découvertes", "ouvert"]);
  });
});
