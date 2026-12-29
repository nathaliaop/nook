import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ClozeSlippedInline } from "@/components/study/ProductionFeedbackCard";
import { BUNDLED_READER_VOCAB_ITEMS } from "@/data/bundled-reader-vocab";
import { loadStudyItemPtOverlays, localizeStudyItem } from "@/i18n/localize";
import { checkClozeAnswer } from "@/lib/formation-drill";
import { READER_VOCAB_UNIT_ID } from "@/lib/koreader-study";
import type { ClozePayload, NuancePayload, TransformPayload } from "@/types/nook";

describe("ClozeSlippedInline JP furigana", () => {
  it("renders furigana on JP kanji inline corrections", () => {
    const html = renderToStaticMarkup(
      createElement(ClozeSlippedInline, {
        typedAnswer: "をうてんする",
        corrected: "の運転",
        tone: "warn",
        extractAccentSpan: false,
        language: "JP",
      })
    );

    expect(html).toContain("をうてんする");
    expect(html).toContain("<ruby");
    expect(html).toContain("運転<rt");
    expect(html).toContain(">うんてん</rt>");
  });

  it("keeps FR inline corrections plain without ruby tags", () => {
    const html = renderToStaticMarkup(
      createElement(ClozeSlippedInline, {
        typedAnswer: "ailles",
        corrected: "aillent",
        tone: "warn",
        extractAccentSpan: false,
        language: "FR",
      })
    );

    expect(html).toContain("ailles");
    expect(html).toContain("aillent");
    expect(html).not.toContain("<ruby");
  });
});

describe("N1 の N2 ができます external cards", () => {
  const transformId = "read-vocab-jp-1798512000000-noun-ability-transform";
  const clozeId = "read-vocab-jp-1798512060000-noun-ability-cloze";
  const nuanceId = "read-vocab-jp-1798512120000-noun-ability-particle-trap";

  it("bundles transform, cloze (with variant), and nuance (with variant) in the External bucket with PT-BR overlays", async () => {
    await loadStudyItemPtOverlays();

    const transformItem = BUNDLED_READER_VOCAB_ITEMS.find((i) => i.id === transformId);
    const clozeItem = BUNDLED_READER_VOCAB_ITEMS.find((i) => i.id === clozeId);
    const nuanceItem = BUNDLED_READER_VOCAB_ITEMS.find((i) => i.id === nuanceId);

    expect(transformItem?.unitId).toBe(READER_VOCAB_UNIT_ID);
    expect(clozeItem?.unitId).toBe(READER_VOCAB_UNIT_ID);
    expect(nuanceItem?.unitId).toBe(READER_VOCAB_UNIT_ID);

    const ptTransform = localizeStudyItem(transformItem!, "pt").payload as TransformPayload;
    expect(ptTransform.cue).toContain("forma nominal");
    expect(ptTransform.sampleAnswer).toBe("このアプリでホテルの予約ができます。");

    const ptCloze = localizeStudyItem(clozeItem!, "pt").payload as ClozePayload;
    expect(ptCloze.cue).toContain("substantivo");
    expect(ptCloze.variants).toHaveLength(1);
    expect(ptCloze.variants?.[0]?.cue).toContain("substantivo");
    expect(ptCloze.variants?.[0]?.explanation).toContain("英語の翻訳ができます");

    const ptNuance = localizeStudyItem(nuanceItem!, "pt").payload as NuancePayload;
    expect(ptNuance.prompt).toContain("partícula");
    expect(ptNuance.options.filter((o) => o.correct)).toHaveLength(1);
    expect(ptNuance.variants).toHaveLength(1);
    expect(ptNuance.variants?.[0]?.prompt).toContain("reservar hotel");
    expect(ptNuance.variants?.[0]?.options.filter((o) => o.correct)).toHaveLength(1);
  });

  it("accepts both kanji and hiragana on the N1 の N2 ができます cloze and rejects を…する", () => {
    const clozeItem = BUNDLED_READER_VOCAB_ITEMS.find((i) => i.id === clozeId)!;
    const p = clozeItem.payload as ClozePayload;
    const v = p.variants![0]!;

    expect(
      checkClozeAnswer({
        userInput: "の修理",
        acceptedAnswers: p.acceptedAnswers,
        language: "JP",
        answerDisplay: p.answerDisplay,
        before: p.before,
        after: p.after,
      }).passed
    ).toBe(true);
    expect(
      checkClozeAnswer({
        userInput: "のしゅうり",
        acceptedAnswers: p.acceptedAnswers,
        language: "JP",
        answerDisplay: p.answerDisplay,
        before: p.before,
        after: p.after,
      }).passed
    ).toBe(true);
    expect(
      checkClozeAnswer({
        userInput: "を修理する",
        acceptedAnswers: p.acceptedAnswers,
        language: "JP",
        answerDisplay: p.answerDisplay,
        before: p.before,
        after: p.after,
      }).passed
    ).toBe(false);

    expect(
      checkClozeAnswer({
        userInput: "のほんやく",
        acceptedAnswers: v.acceptedAnswers,
        language: "JP",
        answerDisplay: v.answerDisplay,
        before: v.before,
        after: v.after,
      }).passed
    ).toBe(true);
  });
});
