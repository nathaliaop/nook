import { describe, expect, it } from "vitest";
import { parseGrammarConceptSegments } from "@/lib/grammar-concept-links";

describe("parseGrammarConceptSegments", () => {
  it("links subjonctif présent in a French Cloze cue to Défi 3 U2 L69", () => {
    const segs = parseGrammarConceptSegments(
      "Conjugate comprendre in the subjonctif présent after pour que (goal with two different subjects)",
      "FR"
    );
    expect(segs).toEqual([
      { type: "text", text: "Conjugate comprendre in the " },
      {
        type: "link",
        text: "subjonctif présent",
        href: "/lessons/defi-3-2?lesson=0",
        label: "Défi 3 U2 L69",
      },
      {
        type: "text",
        text: " after pour que (goal with two different subjects)",
      },
    ]);
  });

  it("matches subjonctif passé before subjonctif and links to Défi 3 U5 L83", () => {
    const segs = parseGrammarConceptSegments(
      "Use the subjonctif passé when the action happened earlier",
      "FR"
    );
    const links = segs.filter((s) => s.type === "link");
    expect(links).toHaveLength(1);
    expect(links[0]).toMatchObject({
      text: "subjonctif passé",
      href: "/lessons/defi-3-5?lesson=3",
      label: "Défi 3 U5 L83",
    });
  });

  it("distinguishes conditionnel passé from conditionnel présent", () => {
    const segs = parseGrammarConceptSegments(
      "Rewrite using si + plus-que-parfait and conditionnel passé",
      "FR"
    );
    const links = segs.filter((s) => s.type === "link");
    expect(links).toEqual([
      {
        type: "link",
        text: "plus-que-parfait",
        href: "/lessons/defi-3-4?lesson=2",
        label: "Défi 3 U4 L78",
      },
      {
        type: "link",
        text: "conditionnel passé",
        href: "/lessons/defi-3-9?lesson=0",
        label: "Défi 3 U9 L94",
      },
    ]);
  });

  it("links Japanese grammar concepts in both English and Portuguese cues", () => {
    const en = parseGrammarConceptSegments("Conjugate into the potential form", "JP");
    expect(en.filter((s) => s.type === "link")).toEqual([
      {
        type: "link",
        text: "potential form",
        href: "/lessons/mnn-27",
        label: "MNN L27",
      },
    ]);

    const pt = parseGrammarConceptSegments("Conjugue na forma causativa (使役形)", "JP");
    expect(pt.filter((s) => s.type === "link")).toHaveLength(2);
    expect(pt.filter((s) => s.type === "link")[0].href).toBe("/lessons/mnn-48");
  });

  it("links passive voice alongside passé composé in English French-grammar cues", () => {
    const segs = parseGrammarConceptSegments(
      "Put partager into the passive voice at the passé composé",
      "FR"
    );
    expect(segs.filter((s) => s.type === "link")).toEqual([
      {
        type: "link",
        text: "passive voice",
        href: "/lessons/defi-3-6?lesson=0",
        label: "Défi 3 U6 L84",
      },
      {
        type: "link",
        text: "passé composé",
        href: "/lessons/defi-2-1?lesson=3",
        label: "Défi 2 U1 L36",
      },
    ]);
  });

  it("returns plain text unchanged when no grammar concept matches", () => {
    const segs = parseGrammarConceptSegments("Fill in the missing connector", "FR");
    expect(segs).toEqual([{ type: "text", text: "Fill in the missing connector" }]);
  });

  it("links English tense aliases in Class Notes FR cues", () => {
    const subj = parseGrammarConceptSegments("subjunctive of aller, with elles", "FR");
    expect(subj.filter((s) => s.type === "link")).toEqual([
      {
        type: "link",
        text: "subjunctive",
        href: "/lessons/defi-3-2?lesson=0",
        label: "Défi 3 U2 L69",
      },
    ]);

    const pastSubj = parseGrammarConceptSegments("Use the past subjunctive here", "FR");
    expect(pastSubj.filter((s) => s.type === "link")).toEqual([
      {
        type: "link",
        text: "past subjunctive",
        href: "/lessons/defi-3-5?lesson=3",
        label: "Défi 3 U5 L83",
      },
    ]);

    const hyp = parseGrammarConceptSegments("Combine pluperfect with past conditional", "FR");
    expect(hyp.filter((s) => s.type === "link").map((s) => s.href)).toEqual([
      "/lessons/defi-3-4?lesson=2",
      "/lessons/defi-3-9?lesson=0",
    ]);
  });
});
