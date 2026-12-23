import { describe, expect, it } from "vitest";
import { SEED_STUDY_ITEMS } from "@/data/curriculum-seed";
import {
  normalizeClozeStudyItem,
  normalizeFrClozeLeadingSubject,
  normalizeFrClozeLeadingY,
  normalizeJpClozeSpoilerBaseVerb,
} from "@/lib/cloze-normalize";
import type { ClozePayload, StudyItem } from "@/types/nook";

function makeCloze(
  payload: Record<string, unknown>,
  language: "FR" | "JP" = "FR"
): StudyItem {
  return {
    id: `doc-${language.toLowerCase()}_teacher-test-1`,
    unitId: language === "FR" ? "defi-3-6" : "mnn-24",
    language,
    exerciseType: "cloze",
    isQuickEligible: true,
    payload: {
      cue: "test cue",
      baseVerb: language === "FR" ? "avoir" : "食べる",
      after: language === "FR" ? "." : "。",
      explanation: "x",
      ...payload,
    },
  } as unknown as StudyItem;
}

describe("normalizeFrClozeLeadingY", () => {
  it("moves a leading y out of the blank into the sentence", () => {
    const item = makeCloze({
      before: "Le ministre a demandé s'il ",
      answerDisplay: "y aurait",
      acceptedAnswers: ["y aurait"],
    });
    const out = normalizeFrClozeLeadingY(item);
    const p = out.payload as ClozePayload;
    expect(p.before).toBe("Le ministre a demandé s'il y ");
    expect(p.answerDisplay).toBe("aurait");
    expect(p.acceptedAnswers).toEqual(["aurait"]);
  });

  it("keeps elision tight after an apostrophe", () => {
    const out = normalizeFrClozeLeadingY(
      makeCloze({
        before: "Je ne crois pas qu'",
        answerDisplay: "y ait",
        acceptedAnswers: ["y ait"],
      })
    );
    expect((out.payload as ClozePayload).before).toBe("Je ne crois pas qu'y ");
  });

  it("leaves items untouched when not every answer starts with y", () => {
    const item = makeCloze({
      before: "s'il ",
      answerDisplay: "y aurait",
      acceptedAnswers: ["y aurait", "aurait"],
    });
    expect(normalizeFrClozeLeadingY(item)).toBe(item);
  });

  it("leaves gérondif en and non-FR items untouched", () => {
    const gerondif = makeCloze({
      before: "Il chante ",
      answerDisplay: "en marchant",
      acceptedAnswers: ["en marchant"],
    });
    expect(normalizeFrClozeLeadingY(gerondif)).toBe(gerondif);
    const jp = makeCloze(
      { before: "x", answerDisplay: "y aurait", acceptedAnswers: ["y aurait"] },
      "JP"
    );
    expect(normalizeFrClozeLeadingY(jp)).toBe(jp);
  });
});

describe("normalizeFrClozeLeadingSubject", () => {
  it("moves the subject nous out of a reflexive passé composé blank (keeping reflexive nous inside)", () => {
    const item = makeCloze({
      before: "Après cinquante minutes, ",
      baseVerb: "s'échapper",
      answerDisplay: "nous nous sommes échappés",
      acceptedAnswers: ["nous nous sommes échappés", "nous nous sommes échappées"],
      after: " de l'escape room.",
    });
    const out = normalizeFrClozeLeadingSubject(item);
    const p = out.payload as ClozePayload;
    expect(p.before).toBe("Après cinquante minutes, nous ");
    expect(p.answerDisplay).toBe("nous sommes échappés");
    expect(p.acceptedAnswers).toEqual([
      "nous sommes échappés",
      "nous sommes échappées",
    ]);
    // Idempotent on second pass (does NOT strip the reflexive `nous`)
    expect(normalizeFrClozeLeadingSubject(out)).toBe(out);
  });

  it("moves elided j' out of the blank tightly and deduplicates curly/straight apostrophe variants", () => {
    const item = makeCloze({
      before: "Si j'avais un million d'euros, ",
      baseVerb: "acheter",
      answerDisplay: "j'achèterais",
      acceptedAnswers: ["j'achèterais", "j’achèterais"],
      after: " beaucoup de choses chères.",
    });
    const out = normalizeFrClozeLeadingSubject(item);
    const p = out.payload as ClozePayload;
    expect(p.before).toBe("Si j'avais un million d'euros, j'");
    expect(p.answerDisplay).toBe("achèterais");
    expect(p.acceptedAnswers).toEqual(["achèterais"]);
  });

  it("attaches il tightly after s' and leaves negation inside when present", () => {
    const item = makeCloze({
      before: "Comment serait le monde, s'",
      baseVerb: "avoir (il y a)",
      answerDisplay: "il n'y avait pas",
      acceptedAnswers: ["il n'y avait pas"],
      after: " Internet ?",
    });
    const out = normalizeFrClozeLeadingSubject(item);
    const p = out.payload as ClozePayload;
    expect(p.before).toBe("Comment serait le monde, s'il ");
    expect(p.answerDisplay).toBe("n'y avait pas");
    expect(p.acceptedAnswers).toEqual(["n'y avait pas"]);
  });

  it("chains with normalizeFrClozeLeadingY inside normalizeClozeStudyItem (il y aurait -> aurait)", () => {
    const item = makeCloze({
      before: "Demain, s'",
      baseVerb: "avoir",
      answerDisplay: "il y aurait",
      acceptedAnswers: ["il y aurait"],
    });
    const out = normalizeClozeStudyItem(item);
    const p = out.payload as ClozePayload;
    expect(p.before).toBe("Demain, s'il y ");
    expect(p.answerDisplay).toBe("aurait");
  });

  it("does NOT strip reflexive nous when before already ends with nous ne", () => {
    const item = makeCloze({
      before: "Le samedi matin, nous ne",
      baseVerb: "se dépêcher",
      answerDisplay: "nous dépêchons",
      acceptedAnswers: ["nous dépêchons"],
      after: " pas.",
    });
    expect(normalizeFrClozeLeadingSubject(item)).toBe(item);
  });

  it("does NOT strip object pronoun nous after a noun subject", () => {
    const item = makeCloze({
      before: "Mon ami ",
      baseVerb: "aider",
      answerDisplay: "nous a aidés",
      acceptedAnswers: ["nous a aidés"],
    });
    expect(normalizeFrClozeLeadingSubject(item)).toBe(item);
  });
});

describe("normalizeJpClozeSpoilerBaseVerb", () => {
  it("clears giving/receiving spoiler baseVerb like くれる", () => {
    const item = makeCloze(
      {
        cue: "gave (to me)",
        before: "友達は私にプレゼントを",
        baseVerb: "くれる",
        answerDisplay: "くれました",
        acceptedAnswers: ["くれました"],
      },
      "JP"
    );
    const out = normalizeJpClozeSpoilerBaseVerb(item);
    expect((out.payload as ClozePayload).baseVerb).toBe("");
    expect(normalizeClozeStudyItem(out)).toBe(out);
  });

  it("clears auxiliary しまう when before ends in て, but keeps main verb しまう (put away)", () => {
    const aux = makeCloze(
      {
        before: "宿題を忘れて",
        baseVerb: "しまう",
        answerDisplay: "しまいました",
        acceptedAnswers: ["しまいました"],
      },
      "JP"
    );
    expect((normalizeJpClozeSpoilerBaseVerb(aux).payload as ClozePayload).baseVerb).toBe("");

    const mainVerb = makeCloze(
      {
        before: "このお皿は、棚に",
        baseVerb: "しまう",
        answerDisplay: "しまっておきましょう",
        acceptedAnswers: ["しまっておきましょう"],
      },
      "JP"
    );
    expect(normalizeJpClozeSpoilerBaseVerb(mainVerb)).toBe(mainVerb);
  });

  it("clears spontaneous 見える / readiness できる spoilers, while keeping する -> できます", () => {
    const mieru = makeCloze(
      {
        before: "この部屋の窓から海が",
        baseVerb: "見える",
        answerDisplay: "見えます",
        acceptedAnswers: ["見えます"],
      },
      "JP"
    );
    expect((normalizeJpClozeSpoilerBaseVerb(mieru).payload as ClozePayload).baseVerb).toBe("");

    const dekiru = makeCloze(
      {
        before: "晩ご飯が",
        baseVerb: "できる",
        answerDisplay: "できました",
        acceptedAnswers: ["できました"],
      },
      "JP"
    );
    expect((normalizeJpClozeSpoilerBaseVerb(dekiru).payload as ClozePayload).baseVerb).toBe("");

    const suruPotential = makeCloze(
      {
        before: "図書館で日本語が勉強",
        baseVerb: "する",
        answerDisplay: "できます",
        acceptedAnswers: ["できます"],
      },
      "JP"
    );
    expect(normalizeJpClozeSpoilerBaseVerb(suruPotential)).toBe(suruPotential);
  });

  it("clears misleading Japanese baseVerb on particle blanks and already-visible words", () => {
    const particle = makeCloze(
      {
        before: "毎朝、公園",
        baseVerb: "散歩する",
        answerDisplay: "を",
        acceptedAnswers: ["を"],
        after: "散歩します。",
      },
      "JP"
    );
    expect((normalizeJpClozeSpoilerBaseVerb(particle).payload as ClozePayload).baseVerb).toBe("");

    const repeatedNoun = makeCloze(
      {
        before: "日曜日",
        baseVerb: "日曜日",
        answerDisplay: "でも",
        acceptedAnswers: ["でも"],
        after: "、会社に行きます。",
      },
      "JP"
    );
    expect(
      (normalizeJpClozeSpoilerBaseVerb(repeatedNoun).payload as ClozePayload).baseVerb
    ).toBe("");

    // English descriptor hints on curriculum particle cards stay intact
    const englishHint = makeCloze(
      {
        before: "毎日バス",
        baseVerb: "means of transport particle",
        answerDisplay: "で",
        acceptedAnswers: ["で"],
        after: "会社へ行きます。",
      },
      "JP"
    );
    expect(normalizeJpClozeSpoilerBaseVerb(englishHint)).toBe(englishHint);
  });

  it("keeps mnn41-cloze-1 and its variants free of giving-verb spoilers in curriculum seed", () => {
    const mnn41 = SEED_STUDY_ITEMS.find((i) => i.id === "mnn41-cloze-1");
    expect(mnn41).toBeDefined();
    const p = mnn41!.payload as ClozePayload;
    expect(p.baseVerb).toBe("");
    for (const v of p.variants ?? []) {
      expect(v.baseVerb).toBe("");
    }
  });

  it("strips redundant (il y a) from FR Cloze baseVerb when il y is already visible", () => {
    const card = makeCloze({
      before: "Ça me surprend qu'il y ",
      baseVerb: "avoir (il y a)",
      answerDisplay: "ait",
      acceptedAnswers: ["ait"],
      after: " beaucoup de personnes plus âgées capables d'utiliser un portable.",
    });
    const out = normalizeClozeStudyItem(card).payload as ClozePayload;
    expect(out.baseVerb).toBe("avoir");

    // Legitimate tense/gender parentheticals stay intact
    const legit = makeCloze({
      before: "Demain, il ",
      baseVerb: "courir (futur simple)",
      answerDisplay: "courra",
      acceptedAnswers: ["courra"],
      after: " dix kilomètres.",
    });
    expect(normalizeClozeStudyItem(legit)).toBe(legit);
  });
});
