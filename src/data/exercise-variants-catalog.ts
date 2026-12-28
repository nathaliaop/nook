import type { ExerciseVariantEntry, ExerciseVariantsRegistry } from "@/lib/exercise-variants";
import { ACTIVE_UNIT_EXERCISE_VARIANTS } from "./exercise-variants-active";
import { FR_VARIANTS_1 } from "./variants/fr-1";
import { FR_VARIANTS_2 } from "./variants/fr-2";
import { FR_VARIANTS_3 } from "./variants/fr-3";
import { FR_AVOIR_AGREEMENT_VARIANTS } from "./variants/fr-avoir-agreement";
import { FR_GENDER_TRAP_VARIANTS } from "./variants/fr-gender-traps";
import { FR_VOCAB_ENRICHED_VARIANTS } from "./variants/fr-vocab-enriched";
import { JP_VARIANTS_1 } from "./variants/jp-1";
import { JP_VARIANTS_2 } from "./variants/jp-2";
import { JP_VARIANTS_3 } from "./variants/jp-3";
import { JP_VARIANTS_4 } from "./variants/jp-4";
import { JP_VARIANTS_5 } from "./variants/jp-5";
import { JP_VOCAB_ENRICHED_VARIANTS } from "./variants/jp-vocab-enriched";

function mergeEnrichedVariants(
  base: ExerciseVariantsRegistry,
  enriched: ExerciseVariantsRegistry
): ExerciseVariantsRegistry {
  const out: ExerciseVariantsRegistry = { ...base };
  for (const [id, extra] of Object.entries(enriched)) {
    const existing = out[id];
    if (!existing || existing.exerciseType !== extra.exerciseType) {
      out[id] = extra;
      continue;
    }
    if (existing.exerciseType === "transform" && extra.exerciseType === "transform") {
      out[id] = {
        exerciseType: "transform",
        variants: [...extra.variants, ...existing.variants],
      } as ExerciseVariantEntry;
    } else if (existing.exerciseType === "produce" && extra.exerciseType === "produce") {
      out[id] = {
        exerciseType: "produce",
        variants: [...extra.variants, ...existing.variants],
      } as ExerciseVariantEntry;
    }
  }
  return out;
}

const BASE_EXERCISE_VARIANTS: ExerciseVariantsRegistry = {
  ...ACTIVE_UNIT_EXERCISE_VARIANTS,
  ...JP_VARIANTS_1,
  ...JP_VARIANTS_2,
  ...JP_VARIANTS_3,
  ...JP_VARIANTS_4,
  ...JP_VARIANTS_5,
  ...FR_VARIANTS_1,
  ...FR_VARIANTS_2,
  ...FR_VARIANTS_3,
  ...FR_GENDER_TRAP_VARIANTS,
  ...FR_AVOIR_AGREEMENT_VARIANTS,
};

/**
 * Full curated rotating grammar variants registry covering all Cloze,
 * Transform, Nuance, and Produce cards across Japanese (MNN) and French (Défi),
 * enriched with same-lesson vocabulary & kanji variants for MNN L26–L50 and Défi 2/3.
 */
export const ALL_EXERCISE_VARIANTS: ExerciseVariantsRegistry = mergeEnrichedVariants(
  mergeEnrichedVariants(BASE_EXERCISE_VARIANTS, JP_VOCAB_ENRICHED_VARIANTS),
  FR_VOCAB_ENRICHED_VARIANTS
);
