import { describe, expect, it } from "vitest";
import { normalizeFrClozeLeadingY } from "@/lib/cloze-normalize";
import type { StudyItem } from "@/types/nook";

function frCloze(payload: Record<string, unknown>, language: "FR" | "JP" = "FR"): StudyItem {
  return {
    id: "doc-fr_teacher-test-1",
    unitId: "defi-3-6",
    language,
    exerciseType: "cloze",
    isQuickEligible: true,
    payload: {
      cue: "there would be",
      baseVerb: "avoir",
      after: " suffisamment d'eau potable dans 100 ans.",
      explanation: "x",
      ...payload,
    },
  } as unknown as StudyItem;
}

describe("normalizeFrClozeLeadingY", () => {
  it("moves a leading y out of the blank into the sentence", () => {
    const item = frCloze({
      before: "Le ministre a demandé s'il ",
      answerDisplay: "y aurait",
      acceptedAnswers: ["y aurait"],
    });
    const out = normalizeFrClozeLeadingY(item);
    const p = out.payload as { before: string; answerDisplay: string; acceptedAnswers: string[] };
    expect(p.before).toBe("Le ministre a demandé s'il y ");
    expect(p.answerDisplay).toBe("aurait");
    expect(p.acceptedAnswers).toEqual(["aurait"]);
  });

  it("keeps elision tight after an apostrophe", () => {
    const out = normalizeFrClozeLeadingY(
      frCloze({ before: "Je ne crois pas qu'", answerDisplay: "y ait", acceptedAnswers: ["y ait"] })
    );
    expect((out.payload as { before: string }).before).toBe("Je ne crois pas qu'y ");
  });

  it("leaves items untouched when not every answer starts with y", () => {
    const item = frCloze({
      before: "s'il ",
      answerDisplay: "y aurait",
      acceptedAnswers: ["y aurait", "aurait"],
    });
    expect(normalizeFrClozeLeadingY(item)).toBe(item);
  });

  it("leaves gérondif en and non-FR items untouched", () => {
    const gerondif = frCloze({ before: "Il chante ", answerDisplay: "en marchant", acceptedAnswers: ["en marchant"] });
    expect(normalizeFrClozeLeadingY(gerondif)).toBe(gerondif);
    const jp = frCloze({ before: "x", answerDisplay: "y aurait", acceptedAnswers: ["y aurait"] }, "JP");
    expect(normalizeFrClozeLeadingY(jp)).toBe(jp);
  });
});
