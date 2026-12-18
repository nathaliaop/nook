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
  const rawReps = reviewState.fsrsCard?.reps;
  const rawLapses = reviewState.lapseCount;
  const reps =
    typeof rawReps === "number" && Number.isFinite(rawReps) ? Math.max(0, Math.floor(rawReps)) : 0;
  const lapses =
    typeof rawLapses === "number" && Number.isFinite(rawLapses)
      ? Math.max(0, Math.floor(rawLapses))
      : 0;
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

  if (!item?.payload || typeof item.payload !== "object") return item;

  if (item.exerciseType === "cloze") {
    const p = item.payload as ClozePayload;
    if (!Array.isArray(p.variants) || p.variants.length === 0) return item;
    const total = 1 + p.variants.length;
    const slot = rawIdx % total;
    if (slot === 0) return item;
    const variant = p.variants[slot - 1];
    if (!variant || typeof variant !== "object") return item;
    const next: ClozePayload = {
      ...p,
      ...variant,
      askHint: variant.askHint ?? p.askHint,
    };
    return { ...item, payload: next };
  }

  if (item.exerciseType === "transform") {
    const p = item.payload as TransformPayload;
    if (!Array.isArray(p.variants) || p.variants.length === 0) return item;
    const total = 1 + p.variants.length;
    const slot = rawIdx % total;
    if (slot === 0) return item;
    const variant = p.variants[slot - 1];
    if (!variant || typeof variant !== "object") return item;
    const next: TransformPayload = {
      ...p,
      ...variant,
      askHint: variant.askHint ?? p.askHint,
    };
    return { ...item, payload: next };
  }

  if (item.exerciseType === "nuance") {
    const p = item.payload as NuancePayload;
    if (!Array.isArray(p.variants) || p.variants.length === 0) return item;
    const total = 1 + p.variants.length;
    const slot = rawIdx % total;
    if (slot === 0) return item;
    const variant = p.variants[slot - 1];
    if (!variant || typeof variant !== "object") return item;
    const next: NuancePayload = {
      ...p,
      ...variant,
      askHint: variant.askHint ?? p.askHint,
    };
    return { ...item, payload: next };
  }

  if (item.exerciseType === "produce") {
    const p = item.payload as ProducePayload;
    if (!Array.isArray(p.variants) || p.variants.length === 0) return item;
    const total = 1 + p.variants.length;
    const slot = rawIdx % total;
    if (slot === 0) return item;
    const variant = p.variants[slot - 1];
    if (!variant || typeof variant !== "object") return item;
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
    if (!item?.payload || typeof item.payload !== "object" || !Object.hasOwn(registry, item.id)) {
      return item;
    }
    const entry = registry[item.id];
    if (
      !entry ||
      entry.exerciseType !== item.exerciseType ||
      !Array.isArray(entry.variants) ||
      entry.variants.length === 0
    ) {
      return item;
    }
    if (entry.exerciseType === "cloze") {
      const p = item.payload as ClozePayload;
      const existing = Array.isArray(p.variants) ? p.variants : [];
      return {
        ...item,
        payload: { ...p, variants: [...existing, ...entry.variants] },
      };
    }
    if (entry.exerciseType === "transform") {
      const p = item.payload as TransformPayload;
      const existing = Array.isArray(p.variants) ? p.variants : [];
      return {
        ...item,
        payload: { ...p, variants: [...existing, ...entry.variants] },
      };
    }
    if (entry.exerciseType === "nuance") {
      const p = item.payload as NuancePayload;
      const existing = Array.isArray(p.variants) ? p.variants : [];
      return {
        ...item,
        payload: { ...p, variants: [...existing, ...entry.variants] },
      };
    }
    if (entry.exerciseType === "produce") {
      const p = item.payload as ProducePayload;
      const existing = Array.isArray(p.variants) ? p.variants : [];
      return {
        ...item,
        payload: { ...p, variants: [...existing, ...entry.variants] },
      };
    }
    return item;
  });
}

/**
 * Returns the active variant slot index (0 for primary payload, 1..N for variants[0..N-1]).
 * Always returns 0 for items without exercise variants.
 */
export function getActiveExerciseVariantSlot(
  item: StudyItem,
  reviewState?: ReviewState,
  explicitIndex?: number
): number {
  const rawIdx =
    typeof explicitIndex === "number" && Number.isFinite(explicitIndex)
      ? Math.max(0, Math.floor(explicitIndex))
      : getExerciseVariantIndex(reviewState);

  if (
    item?.payload &&
    typeof item.payload === "object" &&
    (item.exerciseType === "cloze" ||
      item.exerciseType === "transform" ||
      item.exerciseType === "nuance" ||
      item.exerciseType === "produce")
  ) {
    const variants = (item.payload as { variants?: unknown }).variants;
    if (!Array.isArray(variants) || variants.length === 0) return 0;
    return rawIdx % (1 + variants.length);
  }
  return 0;
}

function normalizeVariantMatchText(text: string): string {
  return text
    .toLowerCase()
    .replace(/[’‘`]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/\s+/g, " ")
    .trim();
}

function extractVariantPhrases(item: StudyItem): string[] {
  if (!item?.payload || typeof item.payload !== "object") return [];
  if (item.exerciseType === "produce") {
    const p = item.payload as ProducePayload;
    return [p.cue, p.sampleAnswer].filter((s): s is string => typeof s === "string" && Boolean(s));
  }
  if (item.exerciseType === "transform") {
    const p = item.payload as TransformPayload;
    return [p.sourceSentence, p.sampleAnswer].filter(
      (s): s is string => typeof s === "string" && Boolean(s)
    );
  }
  if (item.exerciseType === "cloze") {
    const p = item.payload as ClozePayload;
    const frame =
      typeof p.before === "string" || typeof p.after === "string"
        ? `${typeof p.before === "string" ? p.before : ""} ${typeof p.after === "string" ? p.after : ""}`.trim()
        : "";
    return [p.answerDisplay, frame].filter((s): s is string => typeof s === "string" && Boolean(s));
  }
  if (item.exerciseType === "nuance") {
    const p = item.payload as NuancePayload;
    const optionTexts = Array.isArray(p.options)
      ? p.options.map((o) => (o && typeof o.text === "string" ? o.text : ""))
      : [];
    return [p.prompt, ...optionTexts].filter((s): s is string => typeof s === "string" && Boolean(s));
  }
  return [];
}

function extractVariantTokens(phrases: string[]): Set<string> {
  const tokens = new Set<string>();
  for (const raw of phrases) {
    const norm = normalizeVariantMatchText(raw);
    const matches = norm.match(/[\p{L}\p{N}]{4,}/gu) ?? [];
    for (const token of matches) {
      tokens.add(token);
    }
    const jpMatches = norm.match(/[\u3040-\u30ff\u3400-\u9fff]{2,}/g) ?? [];
    for (const token of jpMatches) {
      tokens.add(token);
    }
  }
  return tokens;
}

/**
 * Infers which variant of a StudyItem an Ask conversation was about when
 * opening a legacy log whose threadKey did not encode the variant slot.
 * Falls back to the learner's current reviewState variant when messages are ambiguous.
 */
export function inferExerciseVariantForMessages(
  item: StudyItem,
  messages: Array<{ text: string }>,
  fallbackReviewState?: ReviewState
): StudyItem {
  if (
    !item?.payload ||
    typeof item.payload !== "object" ||
    (item.exerciseType !== "cloze" &&
      item.exerciseType !== "transform" &&
      item.exerciseType !== "nuance" &&
      item.exerciseType !== "produce")
  ) {
    return item;
  }
  const variants = (item.payload as { variants?: unknown }).variants;
  if (!Array.isArray(variants) || variants.length === 0) {
    return item;
  }

  const total = 1 + variants.length;
  const candidates = Array.from({ length: total }, (_, slot) =>
    resolveExerciseVariant(item, undefined, slot)
  );
  const haystack = normalizeVariantMatchText(messages.map((m) => m.text).join("\n"));

  if (haystack.length > 0) {
    const candidatePhrases = candidates.map((c) =>
      extractVariantPhrases(c).map(normalizeVariantMatchText)
    );
    const candidateTokens = candidatePhrases.map((phrases) => extractVariantTokens(phrases));

    const tokenDocFreq = new Map<string, number>();
    for (const tokenSet of candidateTokens) {
      for (const token of tokenSet) {
        tokenDocFreq.set(token, (tokenDocFreq.get(token) ?? 0) + 1);
      }
    }

    let bestSlot = -1;
    let bestScore = 0;
    let tied = false;

    for (let slot = 0; slot < total; slot++) {
      let score = 0;
      for (const phrase of candidatePhrases[slot]) {
        if (phrase.length >= 4 && haystack.includes(phrase)) {
          score += 10;
        }
      }
      for (const token of candidateTokens[slot]) {
        if ((tokenDocFreq.get(token) ?? 0) === 1 && haystack.includes(token)) {
          score += 3;
        }
      }
      if (score > bestScore) {
        bestScore = score;
        bestSlot = slot;
        tied = false;
      } else if (score > 0 && score === bestScore) {
        tied = true;
      }
    }

    if (bestSlot >= 0 && bestScore > 0 && !tied) {
      return candidates[bestSlot];
    }
  }

  return resolveExerciseVariant(item, fallbackReviewState);
}
