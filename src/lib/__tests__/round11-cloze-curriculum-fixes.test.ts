import { describe, expect, it } from "vitest";
import { CURRICULUM_UNITS } from "@/data/curriculum-units";
import { getLessonRecap } from "@/data/lesson-recaps";
import { selectUnlockedGrammarNudges } from "@/lib/curriculum-context";
import { resolveClozeAccentTypedWord } from "@/lib/minor-slips";

describe("Round 11 Batch A: elided French Cloze slip extraction and Défi sub-lesson preferredNudges filtering", () => {
  it("extracts the slipped blank span for elided French Cloze blanks ending with an apostrophe", () => {
    expect(resolveClozeAccentTypedWord("Je prefere aller a l'ecole.", "à l'")).toBe("a l'");
    expect(resolveClozeAccentTypedWord("Je prefere aller a l’ecole.", "à l’")).toBe("a l’");
    expect(resolveClozeAccentTypedWord("Il marche jusqu'a l'entree.", "jusqu'à l'")).toBe(
      "jusqu'a l'"
    );
    expect(resolveClozeAccentTypedWord("Nous avons parle d'un projet.", "parlé d'")).toBe(
      "parle d'"
    );
    expect(resolveClozeAccentTypedWord("La ville ou l'on habite.", "où l'")).toBe("ou l'");
    expect(resolveClozeAccentTypedWord("Je prefere aller a l' ecole.", "à l'")).toBe("a l'");
    expect(resolveClozeAccentTypedWord("Qu'a l'ecole.", "à l'")).toBe("a l'");
  });

  it("filters locked or vocab_prep-only Défi sub-lesson nudges out of preferredNudges and backfills unlocked sub-lessons", () => {
    // 1. Only sub-lesson 0 of defi-2-8 unlocked; preferredNudge targets locked sub-lesson 3 ("en + gérondif")
    const defi28Recap = getLessonRecap("defi-2-8");
    expect(defi28Recap).toBeTruthy();
    const nudgesLockedSub = selectUnlockedGrammarNudges({
      preferredNudges: [{ label: "en + gérondif", unitId: "defi-2-8", unitCode: "Défi 2 U8" }],
      units: CURRICULUM_UNITS,
      unitStates: { "defi-2-8": "sprint" },
      language: "FR",
      maxCount: 1,
      defiUnlockedLessons: { "defi-2-8": [0] },
      defiSprintLessons: { "defi-2-8": [0] },
    });
    expect(nudgesLockedSub).toHaveLength(1);
    expect(nudgesLockedSub[0].label).toBe(defi28Recap!.grammarPoints[0].pattern);

    // 2. Mixed vocab_prep: sub-lesson 3 ("subjonctif passé") is in vocab_prep while sub-lesson 0 is maintenance
    const defi35Recap = getLessonRecap("defi-3-5");
    expect(defi35Recap).toBeTruthy();
    const nudgesVocabPrepSub = selectUnlockedGrammarNudges({
      preferredNudges: [
        { label: "subjonctif passé", unitId: "defi-3-5", unitCode: "Défi 3 U5" },
      ],
      units: CURRICULUM_UNITS,
      unitStates: { "defi-3-5": "vocab_prep" },
      language: "FR",
      maxCount: 1,
      defiUnlockedLessons: { "defi-3-5": [0, 3] },
      defiVocabPrepLessons: { "defi-3-5": [3] },
    });
    expect(nudgesVocabPrepSub).toHaveLength(1);
    expect(nudgesVocabPrepSub[0].label).toBe(defi35Recap!.grammarPoints[0].pattern);
  });
});
