import type { ExerciseVariantsRegistry } from "@/lib/exercise-variants";
import { ACTIVE_UNIT_EXERCISE_VARIANTS } from "./exercise-variants-active";
import { FR_VARIANTS_1 } from "./variants/fr-1";
import { FR_VARIANTS_2 } from "./variants/fr-2";
import { FR_VARIANTS_3 } from "./variants/fr-3";
import { JP_VARIANTS_1 } from "./variants/jp-1";
import { JP_VARIANTS_2 } from "./variants/jp-2";
import { JP_VARIANTS_3 } from "./variants/jp-3";
import { JP_VARIANTS_4 } from "./variants/jp-4";
import { JP_VARIANTS_5 } from "./variants/jp-5";

/**
 * Full curated rotating grammar variants registry covering all 492 Cloze,
 * Transform, Nuance, and Produce cards across Japanese (MNN) and French (Défi).
 */
export const ALL_EXERCISE_VARIANTS: ExerciseVariantsRegistry = {
  ...ACTIVE_UNIT_EXERCISE_VARIANTS,
  ...JP_VARIANTS_1,
  ...JP_VARIANTS_2,
  ...JP_VARIANTS_3,
  ...JP_VARIANTS_4,
  ...JP_VARIANTS_5,
  ...FR_VARIANTS_1,
  ...FR_VARIANTS_2,
  ...FR_VARIANTS_3,
};
