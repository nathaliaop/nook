import { describe, expect, it } from "vitest";
import {
  isSameJapaneseAnswerIgnoringScript,
  isSameProductionAnswer,
  resolveJapaneseModelKana,
} from "@/components/study/ProductionFeedbackCard";
import {
  buildCurriculumSyllabusIndex,
  lookupCurriculumSyllabus,
} from "@/lib/ai/curriculum-syllabus";
import {
  applyMinorSlipsToSentence,
  computeInlineSentenceDiff,
  diffWordChars,
  resolveClozeAccentTypedWord,
  sanitizeMinorSlips,
  segmentSentenceWithSlips,
} from "@/lib/minor-slips";

describe("Minor spelling and accent slip helpers", () => {
  it("sanitizes AI minorSlips to only real changed words present in the learner answer", () => {
    const answer =
      "Bien que l'anglais soit la langue la plus utile, on trouve du contenu dans plusiers langues.";

    expect(
      sanitizeMinorSlips(
        [
          { typed: "plusiers", corrected: "plusieurs" },
          { typed: "plusiers", corrected: "plusieurs" }, // duplicate
          { typed: "langues", corrected: "langues" }, // identical
          { typed: "notpresent", corrected: "present" }, // absent from answer
          { typed: 123, corrected: "bad" }, // invalid shape
        ],
        answer
      )
    ).toEqual([{ typed: "plusiers", corrected: "plusieurs" }]);

    expect(
      sanitizeMinorSlips(
        [{ typed: "Le mairie", corrected: "Le maire" }],
        "Le mairie a annoncé qu'ils ouvriraient une nouvelle médiathèque en septembre."
      )
    ).toEqual([{ typed: "mairie", corrected: "maire" }]);

    // "la" also appears correctly in "la nouvelle", so the shared context word is kept
    // instead of trimming to a bare "la" that would cross out both occurrences.
    expect(
      sanitizeMinorSlips(
        [{ typed: "la maire", corrected: "le maire" }],
        "la maire a annoncé la nouvelle."
      )
    ).toEqual([{ typed: "la maire", corrected: "le maire" }]);
    expect(
      sanitizeMinorSlips([{ typed: "la maire", corrected: "le maire" }], "la maire a annoncé.")
    ).toEqual([{ typed: "la", corrected: "le" }]);

    // Hallucinated multi-word slip whose full typed phrase never appeared in userAnswer
    // must be rejected before trimming shared words (must not match "la" in "la nouvelle").
    expect(
      sanitizeMinorSlips(
        [{ typed: "la maire", corrected: "le maire" }],
        "Le maire a annoncé la nouvelle."
      )
    ).toEqual([]);
  });

  it("highlights only changed characters across accent slips and missing letters", () => {
    const accentDiff = diffWordChars("verifiées", "vérifiées");
    expect(accentDiff.typedSegments).toEqual([
      { text: "v", changed: false },
      { text: "e", changed: true },
      { text: "rifiées", changed: false },
    ]);
    expect(accentDiff.correctedSegments).toEqual([
      { text: "v", changed: false },
      { text: "é", changed: true },
      { text: "rifiées", changed: false },
    ]);

    const doubleAccent = diffWordChars("verifiee", "vérifiée");
    expect(doubleAccent.correctedSegments.filter((s) => s.changed).map((s) => s.text)).toEqual([
      "é",
      "é",
    ]);

    const typoDiff = diffWordChars("plusiers", "plusieurs");
    expect(typoDiff.correctedSegments).toEqual([
      { text: "plusie", changed: false },
      { text: "u", changed: true },
      { text: "rs", changed: false },
    ]);
  });

  it("segments full sentences without matching partial words", () => {
    const slips = [{ typed: "plusiers", corrected: "plusieurs" }];
    const typedSegs = segmentSentenceWithSlips(
      "On trouve du contenu dans plusiers langues.",
      slips,
      "typed"
    );
    expect(typedSegs).toEqual([
      { text: "On trouve du contenu dans " },
      { text: "plusiers", slip: slips[0] },
      { text: " langues." },
    ]);

    const fixedSegs = segmentSentenceWithSlips(
      "On trouve du contenu dans plusieurs langues.",
      slips,
      "corrected"
    );
    expect(fixedSegs).toEqual([
      { text: "On trouve du contenu dans " },
      { text: "plusieurs", slip: slips[0] },
      { text: " langues." },
    ]);
  });

  it("applies minor slips to distinguish typo-only matches from genuinely different phrasings", () => {
    const slips = [{ typed: "plusiers", corrected: "plusieurs" }];
    const typedSamePhrasing =
      "Bien que l'anglais soit la langue la plus utile, on trouve du contenu dans plusiers langues.";
    const reference =
      "Bien que l'anglais soit la langue la plus utile, on trouve du contenu dans plusieurs langues.";

    const fixedSame = applyMinorSlipsToSentence(typedSamePhrasing, slips);
    expect(fixedSame).toBe(reference);
    expect(isSameProductionAnswer(fixedSame, reference, "FR")).toBe(true);

    const typedDifferentPhrasing =
      "Bien que l'anglais soit très utile, il y a du contenu dans plusiers langues.";
    const fixedDifferent = applyMinorSlipsToSentence(typedDifferentPhrasing, slips);
    expect(isSameProductionAnswer(fixedDifferent, reference, "FR")).toBe(false);
  });

  it("highlights missing Japanese kana in minor slips via diffWordChars and sentence segmentation", () => {
    const answer = "たちりきんしはなかにはいるなといういみです。";
    const slips = sanitizeMinorSlips(
      [{ typed: "たちりきんし", corrected: "たちいりきんし" }],
      answer
    );
    expect(slips).toEqual([{ typed: "たちりきんし", corrected: "たちいりきんし" }]);

    const { typedSegments, correctedSegments } = diffWordChars(
      "たちりきんし",
      "たちいりきんし"
    );
    expect(typedSegments).toEqual([{ text: "たちりきんし", changed: false }]);
    expect(correctedSegments).toEqual([
      { text: "たち", changed: false },
      { text: "い", changed: true },
      { text: "りきんし", changed: false },
    ]);

    const segs = segmentSentenceWithSlips(answer, slips, "typed");
    expect(segs).toEqual([
      { text: "たちりきんし", slip: slips[0] },
      { text: "はなかにはいるなといういみです。" },
    ]);
  });

  it("computes localized inline diffs for wrong FR/JP answers and falls back on full rewrites", () => {
    const frOps = computeInlineSentenceDiff(
      "Ce journal indépendant est lu par des milliers d'étudiants et respecter des journalistes.",
      "Ce journal indépendant est lu par des milliers d'étudiants et respecté des journalistes.",
      "FR"
    );
    expect(frOps).toEqual([
      {
        type: "equal",
        typed: "Ce journal indépendant est lu par des milliers d'étudiants et ",
        corrected: "Ce journal indépendant est lu par des milliers d'étudiants et ",
      },
      { type: "replace", typed: "respecter", corrected: "respecté" },
      {
        type: "equal",
        typed: " des journalistes.",
        corrected: " des journalistes.",
      },
    ]);

    const jpOps = computeInlineSentenceDiff(
      "図書館を勉強します。",
      "図書館で勉強します。",
      "JP"
    );
    expect(jpOps).toEqual([
      { type: "equal", typed: "図書館", corrected: "図書館" },
      { type: "replace", typed: "を", corrected: "で" },
      { type: "equal", typed: "勉強します。", corrected: "勉強します。" },
    ]);

    const jpKanaScriptOps = computeInlineSentenceDiff(
      "すずきさんは金曜日までにレポートを出しましていました。",
      "鈴木さんは金曜日までにレポートを出すと言っていました。",
      "JP"
    );
    expect(jpKanaScriptOps).toEqual([
      {
        type: "equal",
        typed: "すずきさんは金曜日までにレポートを出",
        corrected: "すずきさんは金曜日までにレポートを出",
      },
      { type: "replace", typed: "しまし", corrected: "すと言っ" },
      { type: "equal", typed: "ていました。", corrected: "ていました。" },
    ]);

    const multiFixFrOps = computeInlineSentenceDiff(
      "La librarie ancienne a été renové par la ville et est aimé des toute voisins.",
      "L'ancienne bibliothèque a été rénovée par la ville et est aimée de tout le quartier.",
      "FR"
    );
    expect(multiFixFrOps).not.toBeNull();
    expect(multiFixFrOps?.filter((op) => op.type !== "equal")).toEqual([
      { type: "replace", typed: "La librarie ancienne", corrected: "L'ancienne bibliothèque" },
      { type: "replace", typed: "renové", corrected: "rénovée" },
      { type: "replace", typed: "aimé des toute voisins", corrected: "aimée de tout le quartier" },
    ]);

    // Hyphenated suffix removal (appareil-là -> appareil) keeps `appareil` equal instead of highlighting it
    const hyphenOps = computeInlineSentenceDiff(
      "Le client a demandé à la vendeuse si cet appareil-là était encore sous garantie.",
      "Le client a demandé à la vendeuse si cet appareil était encore sous garantie.",
      "FR"
    );
    expect(hyphenOps).not.toBeNull();
    expect(hyphenOps?.filter((op) => op.type !== "equal")).toEqual([
      { type: "delete", typed: "-là" },
    ]);

    // Space <-> hyphen replacement never fabricates or doubles spaces
    const reconstruct = (ops: ReturnType<typeof computeInlineSentenceDiff>) => ({
      typed: (ops ?? []).map((o) => o.typed ?? "").join(""),
      corrected: (ops ?? []).map((o) => o.corrected ?? "").join(""),
    });
    expect(
      reconstruct(
        computeInlineSentenceDiff("Est ce que tu viens demain?", "Est-ce que tu viens demain?", "FR")
      )
    ).toEqual({
      typed: "Est ce que tu viens demain?",
      corrected: "Est-ce que tu viens demain?",
    });
    expect(
      reconstruct(
        computeInlineSentenceDiff("Est-ce que tu viens demain?", "Est ce que tu viens demain?", "FR")
      )
    ).toEqual({
      typed: "Est-ce que tu viens demain?",
      corrected: "Est ce que tu viens demain?",
    });
    expect(
      reconstruct(
        computeInlineSentenceDiff(
          "Peut etre demain nous irons.",
          "Peut-être demain nous irons.",
          "FR"
        )
      )
    ).toEqual({
      typed: "Peut etre demain nous irons.",
      corrected: "Peut-être demain nous irons.",
    });
    expect(
      reconstruct(computeInlineSentenceDiff("Il semble content.", "Il est très content.", "FR"))
    ).toEqual({
      typed: "Il semble content.",
      corrected: "Il est très content.",
    });
    expect(
      reconstruct(computeInlineSentenceDiff("Oui, tu viens.", "Oui vous venez.", "FR"))
    ).toEqual({
      typed: "Oui, tu viens.",
      corrected: "Oui vous venez.",
    });
    expect(
      reconstruct(computeInlineSentenceDiff("Oui tu viens.", "Oui, vous venez.", "FR"))
    ).toEqual({
      typed: "Oui tu viens.",
      corrected: "Oui, vous venez.",
    });

    // Wrong JP homophone kanji must NOT be hidden as equal
    const homophoneDiff = computeInlineSentenceDiff(
      "私は橋を買います。",
      "私は箸を買いました。",
      "JP"
    );
    expect(homophoneDiff?.some((op) => op.type === "replace" && op.typed === "橋" && op.corrected === "箸")).toBe(
      true
    );
    // Valid JP kana for okurigana-bearing verb stems must NOT be struck out
    expect(
      computeInlineSentenceDiff("おすしをたべました。", "おすしを食べました。", "JP")
    ).toBeNull();

    // Full rewrite falls back cleanly to null
    expect(
      computeInlineSentenceDiff(
        "Je vais au cinéma demain.",
        "Ce journal indépendant est respecté des journalistes.",
        "FR"
      )
    ).toBeNull();
    expect(computeInlineSentenceDiff("", "Bonjour.", "FR")).toBeNull();
  });

  it("extracts multi-word French Cloze accent slips from full typed sentences", () => {
    expect(resolveClozeAccentTypedWord("Hier, il a parle avec son ami.", "a parlé")).toBe(
      "a parle"
    );
    expect(resolveClozeAccentTypedWord("Ils se reveillent tot le matin.", "se réveillent")).toBe(
      "se reveillent"
    );
    expect(
      resolveClozeAccentTypedWord(
        "Ca m'etonne qu'il n'ait pas encore vu ce message.",
        "n’ait pas encore vu"
      )
    ).toBe("n'ait pas encore vu");
    expect(
      resolveClozeAccentTypedWord(
        "J'aurais du écouter tes conseils avant de signer ce contrat.",
        "aurais dû"
      )
    ).toBe("aurais du");
    expect(
      resolveClozeAccentTypedWord(
        "Quand j'etais étudiant, je passais mes soirées au cinéma.",
        "étais"
      )
    ).toBe("etais");
  });
});

describe("Ask nook curriculum syllabus tool lookup", () => {
  it("grounds MNN and Défi lesson numbers in nook's real lesson recaps", () => {
    const jpIndex = buildCurriculumSyllabusIndex("JP");
    expect(jpIndex).toContain("MNN L18:");
    expect(jpIndex).toContain("ことができます");
    expect(jpIndex).toContain("MNN L38:");
    expect(jpIndex).toContain("Nominalizer の");

    const frIndex = buildCurriculumSyllabusIndex("FR");
    expect(frIndex).toContain("Défi 3 U5:");
  });

  it("searches by romaji, kana, lessonCode, and French grammar patterns cleanly", () => {
    const romajiKoto = lookupCurriculumSyllabus({ language: "JP", query: "koto" });
    expect(romajiKoto).toContain("MNN L18 (Shokyū I / N5)");
    expect(romajiKoto).toContain("ことができます");

    const byLessonCode = lookupCurriculumSyllabus({ language: "JP", lessonCode: "L32" });
    expect(byLessonCode).toContain("MNN L32 (Shokyū II / N4)");

    const frConcession = lookupCurriculumSyllabus({ language: "FR", query: "bien que" });
    expect(frConcession).toContain("Défi 3 U5");
  });

  it("ignores kanji vs kana differences when comparing JP production answers", () => {
    const model = "佐藤さんに後で電話すると伝えていただけませんか。";
    const kana = "さとうさんにあとででんわするとつたえていただけませんか。";
    expect(
      isSameJapaneseAnswerIgnoringScript("さとうさんにあとででんわするとつたえていただけませんか", model, kana)
    ).toBe(true);
    expect(
      isSameJapaneseAnswerIgnoringScript("satousanniatodedenwasurutotsutaeteitadakemasenka", model, kana)
    ).toBe(true);
    expect(
      isSameJapaneseAnswerIgnoringScript("さとうさんにあとででんわするとつたえてください", model, kana)
    ).toBe(false);
    expect(isSameJapaneseAnswerIgnoringScript("さとうさんにあとで", model, undefined)).toBe(false);
    expect(resolveJapaneseModelKana("漢字[かんじ]をかきます", undefined)).toBe("かんじをかきます");
    expect(resolveJapaneseModelKana(model, undefined)).toBeNull();
    expect(resolveJapaneseModelKana(model, "佐藤さん")).toBeNull();
  });
});
