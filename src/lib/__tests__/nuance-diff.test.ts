import { describe, expect, it } from "vitest";
import {
  combineNuanceWrongExplanation,
  computeNuanceOptionDiffs,
  computeNuanceOptionSegments,
  getNuanceDiffRanges,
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

describe("computeNuanceOptionSegments (multi-span diffs)", () => {
  it("dims the shared middle clause and highlights only the two differing verbs in FR options", () => {
    const options = [
      "Avant, nous pouvions venir tard, mais maintenant il faut que nous soyons là à 8 h.",
      "Avant, nous puissions venir tard, mais maintenant il faut que nous étions là à 8 h.",
      "Avant, nous pouvions venir tard, mais maintenant il faut que nous étions là à 8 h.",
    ];
    const segs = computeNuanceOptionSegments(options, "FR");
    expect(segs).not.toBeNull();
    expect(segs![0]).toEqual([
      { text: "Avant, nous ", diff: false },
      { text: "pouvions", diff: true },
      { text: " venir tard, mais maintenant il faut que nous ", diff: false },
      { text: "soyons", diff: true },
      { text: " là à 8 h.", diff: false },
    ]);
    expect(segs![1]).toEqual([
      { text: "Avant, nous ", diff: false },
      { text: "puissions", diff: true },
      { text: " venir tard, mais maintenant il faut que nous ", diff: false },
      { text: "étions", diff: true },
      { text: " là à 8 h.", diff: false },
    ]);
    expect(segs![2]).toEqual([
      { text: "Avant, nous ", diff: false },
      { text: "pouvions", diff: true },
      { text: " venir tard, mais maintenant il faut que nous ", diff: false },
      { text: "étions", diff: true },
      { text: " là à 8 h.", diff: false },
    ]);
    // Reconstructing text from segments matches each original option verbatim
    options.forEach((opt, i) => {
      expect(segs![i].map((s) => s.text).join("")).toBe(opt);
    });
  });

  it("highlights only the two differing spans in JP multi-clause options and produces exact ranges", () => {
    const options = [
      "昨日は雨だったので、家にいましたが、今日は晴れたので外へ出ました。",
      "昨日は雨だから、家にいましたが、今日は晴れたから外へ出ました。",
    ];
    const segs = computeNuanceOptionSegments(options, "JP");
    expect(segs).not.toBeNull();
    const diffTexts0 = segs![0].filter((s) => s.diff).map((s) => s.text);
    const diffTexts1 = segs![1].filter((s) => s.diff).map((s) => s.text);
    expect(diffTexts0).toEqual(["ったので", "ので"]);
    expect(diffTexts1).toEqual(["から", "から"]);

    const ranges0 = getNuanceDiffRanges(segs![0]);
    expect(ranges0.map((r) => options[0].slice(r.start, r.end))).toEqual(["ったので", "ので"]);
  });

  it("still returns null for genuinely distinct sentences", () => {
    expect(
      computeNuanceOptionSegments(
        ["Bonjour, comment allez-vous ?", "À demain soir !"],
        "FR"
      )
    ).toBeNull();
    expect(
      computeNuanceOptionSegments(["ごちそうさまでした。", "いただきます。"], "JP")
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
