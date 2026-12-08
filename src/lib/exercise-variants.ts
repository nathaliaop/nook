import type {
  ClozePayload,
  ClozeVariant,
  NuancePayload,
  NuanceVariant,
  ProducePayload,
  ProduceVariant,
  ReviewState,
  StudyItem,
  TransformPayload,
  TransformVariant,
} from "@/types/nook";

export type ExerciseVariantEntry =
  | { exerciseType: "cloze"; variants: ClozeVariant[] }
  | { exerciseType: "transform"; variants: TransformVariant[] }
  | { exerciseType: "nuance"; variants: NuanceVariant[] }
  | { exerciseType: "produce"; variants: ProduceVariant[] };

export type ExerciseVariantsRegistry = Record<string, ExerciseVariantEntry>;

/**
 * Computes the variant rotation index from FSRS review state.
 * Advances strictly on Right answers: every Right answer increments fsrsCard.reps
 * while leaving lapseCount unchanged, whereas every Wrong answer increments both
 * reps and lapseCount so the card stays on the same variant until answered right.
 */
export function getExerciseVariantIndex(reviewState?: ReviewState): number {
  if (!reviewState) return 0;
  const reps = reviewState.fsrsCard?.reps ?? 0;
  const lapses = reviewState.lapseCount ?? 0;
  return Math.max(0, reps - lapses);
}

/**
 * Resolves the active variant for Cloze, Transform, Nuance, and Produce items.
 * Slot 0 is always the item's primary payload; slots 1..N map to payload.variants[0..N-1].
 */
export function resolveExerciseVariant(
  item: StudyItem,
  reviewState?: ReviewState,
  explicitIndex?: number
): StudyItem {
  const rawIdx =
    typeof explicitIndex === "number" && Number.isFinite(explicitIndex)
      ? Math.max(0, Math.floor(explicitIndex))
      : getExerciseVariantIndex(reviewState);

  if (item.exerciseType === "cloze") {
    const p = item.payload as ClozePayload;
    if (!p.variants || p.variants.length === 0) return item;
    const total = 1 + p.variants.length;
    const slot = rawIdx % total;
    if (slot === 0) return item;
    const variant = p.variants[slot - 1];
    if (!variant) return item;
    const next: ClozePayload = {
      ...p,
      ...variant,
      askHint: variant.askHint ?? p.askHint,
    };
    return { ...item, payload: next };
  }

  if (item.exerciseType === "transform") {
    const p = item.payload as TransformPayload;
    if (!p.variants || p.variants.length === 0) return item;
    const total = 1 + p.variants.length;
    const slot = rawIdx % total;
    if (slot === 0) return item;
    const variant = p.variants[slot - 1];
    if (!variant) return item;
    const next: TransformPayload = {
      ...p,
      ...variant,
      askHint: variant.askHint ?? p.askHint,
    };
    return { ...item, payload: next };
  }

  if (item.exerciseType === "nuance") {
    const p = item.payload as NuancePayload;
    if (!p.variants || p.variants.length === 0) return item;
    const total = 1 + p.variants.length;
    const slot = rawIdx % total;
    if (slot === 0) return item;
    const variant = p.variants[slot - 1];
    if (!variant) return item;
    const next: NuancePayload = {
      ...p,
      ...variant,
      askHint: variant.askHint ?? p.askHint,
    };
    return { ...item, payload: next };
  }

  if (item.exerciseType === "produce") {
    const p = item.payload as ProducePayload;
    if (!p.variants || p.variants.length === 0) return item;
    const total = 1 + p.variants.length;
    const slot = rawIdx % total;
    if (slot === 0) return item;
    const variant = p.variants[slot - 1];
    if (!variant) return item;
    const next: ProducePayload = {
      ...p,
      ...variant,
      askHint: variant.askHint ?? p.askHint,
    };
    return { ...item, payload: next };
  }

  return item;
}

/**
 * Attaches curated grammar variants from a registry onto matching seed items.
 */
export function attachExerciseVariants(
  items: StudyItem[],
  registry: ExerciseVariantsRegistry
): StudyItem[] {
  return items.map((item) => {
    const entry = registry[item.id];
    if (!entry || entry.exerciseType !== item.exerciseType || entry.variants.length === 0) {
      return item;
    }
    if (entry.exerciseType === "cloze") {
      const p = item.payload as ClozePayload;
      return {
        ...item,
        payload: { ...p, variants: [...(p.variants ?? []), ...entry.variants] },
      };
    }
    if (entry.exerciseType === "transform") {
      const p = item.payload as TransformPayload;
      return {
        ...item,
        payload: { ...p, variants: [...(p.variants ?? []), ...entry.variants] },
      };
    }
    if (entry.exerciseType === "nuance") {
      const p = item.payload as NuancePayload;
      return {
        ...item,
        payload: { ...p, variants: [...(p.variants ?? []), ...entry.variants] },
      };
    }
    if (entry.exerciseType === "produce") {
      const p = item.payload as ProducePayload;
      return {
        ...item,
        payload: { ...p, variants: [...(p.variants ?? []), ...entry.variants] },
      };
    }
    return item;
  });
}
