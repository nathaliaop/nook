import { beforeAll, describe, expect, it } from "vitest";
import { createEmptyCard } from "ts-fsrs";
import { CURRICULUM_UNITS, SEED_STUDY_ITEMS } from "@/data/curriculum-seed";
import { DEFI_GENDER_TRAP_ITEMS } from "@/data/seed-defi-gender-traps";
import { FR_GENDER_TRAP_VARIANTS } from "@/data/variants/fr-gender-traps";
import { PT_DEFI_GENDER_TRAP_OVERLAYS } from "@/i18n/overlays/pt-gender-traps";
import { loadStudyItemPtOverlays, localizeStudyItem } from "@/i18n/localize";
import { normalizeClozeStudyItem } from "@/lib/cloze-normalize";
import { getDefiSubLessonCount } from "@/lib/defi-lessons";
import { resolveExerciseVariant } from "@/lib/exercise-variants";
import { checkClozeAnswer } from "@/lib/formation-drill";
import type { ClozePayload, ReviewState } from "@/types/nook";

function makeReview(reps: number): ReviewState {
  const card = createEmptyCard(new Date("2026-12-28T00:00:00Z"));
  card.reps = reps;
  return {
    itemId: "test",
    fsrsCard: card,
    sprintRightCount: 0,
    isBacklogTrickle: false,
    deferredUntil: null,
    lapseCount: 0,
    lastMissedAt: null,
  };
}

const OPPOSITE_GENDER_DISTRACTOR: Record<string, string> = {
  un: "une",
  une: "un",
  le: "la",
  la: "le",
  du: "de la",
  ce: "cette",
  cet: "cette",
  cette: "ce",
  celui: "celle",
  celle: "celui",
  quel: "quelle",
  quelle: "quel",
  lequel: "laquelle",
  laquelle: "lequel",
  aucun: "aucune",
  aucune: "aucun",
  "un beau": "une belle",
  "un bon": "une bonne",
  "un grand": "une grande",
  "un gros": "une grosse",
  "une bonne": "un bon",
  "une grande": "un grand",
  "une grosse": "un gros",
  "une longue": "un long",
};

describe("French ↔ Brazilian Portuguese gender-flip Cloze pack", () => {
  beforeAll(async () => {
    await loadStudyItemPtOverlays();
  });

  it("wires all 14 cards across valid Défi 1–3 units with 4 rotating variants each (70 drills)", () => {
    expect(DEFI_GENDER_TRAP_ITEMS).toHaveLength(14);
    const validDefiUnits = new Set(
      CURRICULUM_UNITS.filter((u) => u.track === "defi").map((u) => u.id)
    );

    let totalDrills = 0;
    for (const base of DEFI_GENDER_TRAP_ITEMS) {
      expect(validDefiUnits.has(base.unitId), `${base.id} invalid unitId`).toBe(true);
      expect(typeof base.defiSubLessonIndex).toBe("number");
      expect(base.defiSubLessonIndex!).toBeGreaterThanOrEqual(0);
      expect(base.defiSubLessonIndex!).toBeLessThan(getDefiSubLessonCount(base.unitId));

      const seeded = SEED_STUDY_ITEMS.find((s) => s.id === base.id);
      expect(seeded, `${base.id} missing from SEED_STUDY_ITEMS`).toBeDefined();
      const payload = seeded!.payload as ClozePayload;
      expect(payload.variants, `${base.id} missing variants`).toHaveLength(4);
      expect(FR_GENDER_TRAP_VARIANTS[base.id]?.variants).toHaveLength(4);
      totalDrills += 1 + (payload.variants?.length ?? 0);
    }

    expect(totalDrills).toBe(70);
  });

  it("grades every prompt accurately, rejects Portuguese-interference opposite gender, and has no cue/baseVerb spoilers", () => {
    const spoilerRe =
      /\b(?:masc|fém|fem|opposite|oposto|portuguese|português|gender|gênero)\b|\([mf]\.\)/i;

    for (const base of DEFI_GENDER_TRAP_ITEMS) {
      const seeded = SEED_STUDY_ITEMS.find((s) => s.id === base.id)!;
      expect(normalizeClozeStudyItem(seeded)).toBe(seeded);

      for (let slot = 0; slot < 5; slot += 1) {
        const resolved = resolveExerciseVariant(seeded, makeReview(slot));
        const p = resolved.payload as ClozePayload;

        expect(p.cue, `${base.id}[${slot}] cue spoiler`).not.toMatch(spoilerRe);
        expect(p.baseVerb, `${base.id}[${slot}] baseVerb spoiler`).not.toMatch(spoilerRe);
        expect(p.before, `${base.id}[${slot}] trailing apostrophe before blank`).not.toMatch(
          /['\u2019]$/
        );

        const rightMatch = checkClozeAnswer({
          userInput: p.answerDisplay,
          acceptedAnswers: p.acceptedAnswers,
          language: "FR",
          answerDisplay: p.answerDisplay,
          before: p.before,
          after: p.after,
          baseVerb: p.baseVerb,
        });
        expect(rightMatch.passed, `${base.id}[${slot}] should accept "${p.answerDisplay}"`).toBe(
          true
        );

        const distractor = OPPOSITE_GENDER_DISTRACTOR[p.answerDisplay];
        expect(distractor, `Add opposite-gender distractor for "${p.answerDisplay}"`).toBeDefined();
        const wrongMatch = checkClozeAnswer({
          userInput: distractor,
          acceptedAnswers: p.acceptedAnswers,
          language: "FR",
          answerDisplay: p.answerDisplay,
          before: p.before,
          after: p.after,
          baseVerb: p.baseVerb,
        });
        expect(
          wrongMatch.passed,
          `${base.id}[${slot}] must reject opposite-gender "${distractor}"`
        ).toBe(false);
      }
    }
  });

  it("rotates all 5 prompts in full PT-BR with zero English leakage while preserving French answers", () => {
    const ptSpoilerRe =
      /\b(?:masc|fém|fem|opposite|oposto|portuguese|português|gender|gênero)\b|\([mf]\.\)/i;

    for (const base of DEFI_GENDER_TRAP_ITEMS) {
      const seeded = SEED_STUDY_ITEMS.find((s) => s.id === base.id)!;
      expect(PT_DEFI_GENDER_TRAP_OVERLAYS[base.id]?.clozeVariants).toHaveLength(4);

      const ptItem = localizeStudyItem(seeded, "pt");
      const seenAfters = new Set<string>();

      for (let slot = 0; slot < 5; slot += 1) {
        const enResolved = resolveExerciseVariant(seeded, makeReview(slot)).payload as ClozePayload;
        const ptResolved = resolveExerciseVariant(ptItem, makeReview(slot)).payload as ClozePayload;

        seenAfters.add(ptResolved.after);
        expect(ptResolved.before).toBe(enResolved.before);
        expect(ptResolved.after).toBe(enResolved.after);
        expect(ptResolved.acceptedAnswers).toEqual(enResolved.acceptedAnswers);
        expect(ptResolved.answerDisplay).toBe(enResolved.answerDisplay);

        expect(ptResolved.cue, `${base.id}[${slot}] cue not localized`).not.toBe(enResolved.cue);
        expect(ptResolved.cue, `${base.id}[${slot}] PT cue spoiler`).not.toMatch(ptSpoilerRe);
        expect(
          ptResolved.explanation,
          `${base.id}[${slot}] explanation not localized`
        ).not.toBe(enResolved.explanation);
        expect(ptResolved.cue).not.toMatch(/\b(?:Choose|Complete with)\b/);
        expect(ptResolved.explanation).not.toMatch(/\b(?:is masculine in French|is feminine in French)\b/);
      }

      expect(seenAfters.size, `${base.id} should rotate across 5 distinct prompts in PT-BR`).toBe(5);
    }
  });
});
