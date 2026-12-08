import { describe, expect, it } from "vitest";
import { createEmptyCard } from "ts-fsrs";
import { SEED_STUDY_ITEMS } from "@/data/curriculum-seed";
import { ALL_EXERCISE_VARIANTS } from "@/data/exercise-variants-catalog";
import {
  getExerciseVariantIndex,
  resolveExerciseVariant,
} from "@/lib/exercise-variants";
import { gradeBinaryReview } from "@/lib/fsrs";
import type {
  ClozePayload,
  NuancePayload,
  ProducePayload,
  ReviewState,
  TransformPayload,
} from "@/types/nook";

function makeReview(reps: number, lapseCount: number): ReviewState {
  const card = createEmptyCard(new Date("2026-12-08T00:00:00Z"));
  card.reps = reps;
  return {
    itemId: "test-item",
    fsrsCard: card,
    sprintRightCount: 0,
    isBacklogTrickle: false,
    deferredUntil: null,
    lapseCount,
    lastMissedAt: null,
  };
}

describe("exercise-variants rotation", () => {
  it("advances variant index strictly on Right answers and stays put on Wrong answers", () => {
    expect(getExerciseVariantIndex(undefined)).toBe(0);
    expect(getExerciseVariantIndex(makeReview(0, 0))).toBe(0);

    // Simulate real FSRS grading sequence: Wrong, Wrong, Right, Wrong, Right
    const t0 = new Date("2026-12-08T10:00:00Z");
    const r1 = gradeBinaryReview(undefined, "mnn33-cloze-prohibitive", false, {
      now: t0,
      unitStatus: "sprint",
    });
    expect(getExerciseVariantIndex(r1)).toBe(0);

    const r2 = gradeBinaryReview(r1, "mnn33-cloze-prohibitive", false, {
      now: new Date(t0.getTime() + 60_000),
      unitStatus: "sprint",
    });
    expect(getExerciseVariantIndex(r2)).toBe(0);

    const r3 = gradeBinaryReview(r2, "mnn33-cloze-prohibitive", true, {
      now: new Date(t0.getTime() + 120_000),
      unitStatus: "sprint",
    });
    expect(getExerciseVariantIndex(r3)).toBe(1);

    const r4 = gradeBinaryReview(r3, "mnn33-cloze-prohibitive", false, {
      now: new Date(t0.getTime() + 180_000),
      unitStatus: "sprint",
    });
    expect(getExerciseVariantIndex(r4)).toBe(1);

    const r5 = gradeBinaryReview(r4, "mnn33-cloze-prohibitive", true, {
      now: new Date(t0.getTime() + 240_000),
      unitStatus: "sprint",
    });
    expect(getExerciseVariantIndex(r5)).toBe(2);
  });

  it("rotates across primary and variants and wraps cleanly modulo pool size", () => {
    const clozeItem = SEED_STUDY_ITEMS.find((i) => i.id === "mnn33-cloze-prohibitive");
    expect(clozeItem).toBeDefined();
    if (!clozeItem) return;

    const v0 = resolveExerciseVariant(clozeItem, makeReview(0, 0));
    const v1 = resolveExerciseVariant(clozeItem, makeReview(1, 0));
    const v2 = resolveExerciseVariant(clozeItem, makeReview(2, 0));
    const v3 = resolveExerciseVariant(clozeItem, makeReview(3, 0));

    expect((v0.payload as ClozePayload).baseVerb).toBe("捨てる");
    expect((v1.payload as ClozePayload).baseVerb).toBe("入る");
    expect((v2.payload as ClozePayload).baseVerb).toBe("触る");
    // Wraps back to primary
    expect((v3.payload as ClozePayload).baseVerb).toBe("捨てる");
    // Preserves base askHint fallback when variant omits askHint
    expect((v1.payload as ClozePayload).askHint).toBe((v0.payload as ClozePayload).askHint);
  });

  it("attaches valid 3+ prompt pools to all 492 grammar cards across the full catalog", () => {
    const grammarTypes = new Set(["cloze", "transform", "nuance", "produce"]);
    const allGrammar = SEED_STUDY_ITEMS.filter((i) => grammarTypes.has(i.exerciseType));

    expect(allGrammar.length).toBe(492);

    // Every registry key should match an actual seed item
    const seedIds = new Set(SEED_STUDY_ITEMS.map((i) => i.id));
    for (const key of Object.keys(ALL_EXERCISE_VARIANTS)) {
      expect(seedIds.has(key)).toBe(true);
    }

    for (const item of allGrammar) {
      if (item.exerciseType === "cloze") {
        const p = item.payload as ClozePayload;
        expect(p.variants?.length ?? 0, `cloze ${item.id}`).toBeGreaterThanOrEqual(2);
        for (const v of p.variants ?? []) {
          expect(v.acceptedAnswers.length, `cloze ${item.id}`).toBeGreaterThan(0);
          expect(v.answerDisplay.trim().length, `cloze ${item.id}`).toBeGreaterThan(0);
        }
      } else if (item.exerciseType === "transform") {
        const p = item.payload as TransformPayload;
        expect(p.variants?.length ?? 0, `transform ${item.id}`).toBeGreaterThanOrEqual(2);
        for (const v of p.variants ?? []) {
          expect(v.sourceSentence.trim().length, `transform ${item.id}`).toBeGreaterThan(0);
          expect(v.sampleAnswer.trim().length, `transform ${item.id}`).toBeGreaterThan(0);
        }
      } else if (item.exerciseType === "nuance") {
        const p = item.payload as NuancePayload;
        expect(p.variants?.length ?? 0, `nuance ${item.id}`).toBeGreaterThanOrEqual(2);
        for (const v of p.variants ?? []) {
          expect(v.options.filter((o) => o.correct).length, `nuance ${item.id}`).toBe(1);
          expect(
            v.options.filter((o) => !o.correct).length,
            `nuance ${item.id}`
          ).toBeGreaterThanOrEqual(1);
        }
      } else if (item.exerciseType === "produce") {
        const p = item.payload as ProducePayload;
        expect(p.variants?.length ?? 0, `produce ${item.id}`).toBeGreaterThanOrEqual(2);
        for (const v of p.variants ?? []) {
          expect(v.cue.trim().length, `produce ${item.id}`).toBeGreaterThan(0);
          expect(v.sampleAnswer.trim().length, `produce ${item.id}`).toBeGreaterThan(0);
        }
      }
    }
  });
});
