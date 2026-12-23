import { describe, expect, it } from "vitest";
import {
  combineNuanceWrongExplanation,
  computeNuanceOptionDiffs,
  stripLeadingCorrectPraise,
} from "@/lib/nuance-diff";

describe("computeNuanceOptionDiffs", () => {
  it("highlights the differing ending in similar Japanese sentences", () => {
    const parts = computeNuanceOptionDiffs(
      [
        "佐藤さんに会議は3時からだと伝えていただけませんか。",
        "佐藤さんに会議は3時からだと伝えてください。",
      ],
      "JP"
    );
    expect(parts).toEqual([
      {
        prefix: "佐藤さんに会議は3時からだと伝えて",
        diff: "いただけませんか",
        suffix: "。",
      },
      {
        prefix: "佐藤さんに会議は3時からだと伝えて",
        diff: "ください",
        suffix: "。",
      },
    ]);
  });

  it("keeps kanji stems together with their okurigana when Japanese verbs differ", () => {
    const parts = computeNuanceOptionDiffs(
      ["ここから富士山が見えます。", "ここから富士山が見られます。"],
      "JP"
    );
    expect(parts).toEqual([
      { prefix: "ここから富士山が", diff: "見え", suffix: "ます。" },
      { prefix: "ここから富士山が", diff: "見られ", suffix: "ます。" },
    ]);
  });

  it("snaps French diffs to whole word boundaries", () => {
    const parts = computeNuanceOptionDiffs(
      ["Il faut que tu viennes demain.", "Il faut que tu viens demain."],
      "FR"
    );
    expect(parts).toEqual([
      { prefix: "Il faut que tu ", diff: "viennes", suffix: " demain." },
      { prefix: "Il faut que tu ", diff: "viens", suffix: " demain." },
    ]);
  });

  it("does not pull a shared kanji stem into diff when only a preceding particle differs", () => {
    const parts = computeNuanceOptionDiffs(
      ["来週、京都で大きいお祭りがあります。", "来週、京都に大きいお祭りがあります。"],
      "JP"
    );
    expect(parts).not.toBeNull();
    expect(parts![0].suffix.startsWith("大きい")).toBe(true);
    expect(parts![1].suffix.startsWith("大きい")).toBe(true);
  });

  it("returns null when sentences are genuinely different (< 40% overlap)", () => {
    expect(
      computeNuanceOptionDiffs(["ごちそうさまでした。", "いただきます。"], "JP")
    ).toBeNull();
    expect(
      computeNuanceOptionDiffs(
        ["Bonjour, comment allez-vous ?", "À demain soir !"],
        "FR"
      )
    ).toBeNull();
  });
});

describe("combineNuanceWrongExplanation", () => {
  it("strips contradictory leading Correto!/Correct! praise when combining wrong + right explanations", () => {
    const combinedPt = combineNuanceWrongExplanation(
      "Faltou o d’: a forma falada exige d’ (l’année d’après), nunca l’année après sem preposição.",
      "Correto! Tanto l’année suivante quanto l’année d’après estão corretas, mas suivant(e) é mais formal."
    );
    expect(combinedPt).not.toContain("Correto!");
    expect(combinedPt).toBe(
      "Faltou o d’: a forma falada exige d’ (l’année d’après), nunca l’année après sem preposição. Tanto l’année suivante quanto l’année d’après estão corretas, mas suivant(e) é mais formal."
    );

    const combinedEn = combineNuanceWrongExplanation(
      "Missing d’: the spoken form requires d’.",
      "Correct! Both forms are right, but suivant(e) is more formal."
    );
    expect(combinedEn).not.toContain("Correct!");
    expect(combinedEn).toBe(
      "Missing d’: the spoken form requires d’. Both forms are right, but suivant(e) is more formal."
    );
  });

  it("strips leading praise cleanly and preserves normal sentences", () => {
    expect(stripLeadingCorrectPraise("Exato! Use suivante na escrita.")).toBe(
      "Use suivante na escrita."
    );
    expect(stripLeadingCorrectPraise("Yes, use suivante in formal writing.")).toBe(
      "Use suivante in formal writing."
    );
    expect(stripLeadingCorrectPraise("Suivant(e) agrees in gender.")).toBe(
      "Suivant(e) agrees in gender."
    );
  });
});
