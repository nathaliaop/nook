import { describe, expect, it } from "vitest";
import { GRADED_READINGS } from "@/data/graded-reading";
import { buildPastedReadingItem, sanitizeCustomReadings } from "@/lib/custom-readings";
import {
  getReadingSourceBadgeClass,
  getReadingSourceKind,
  getReadingSourceLabel,
  reconcileExtractedSourceOnBodyChange,
  shouldPromptReadingTranslation,
  type ExtractedReadingSourceState,
} from "@/lib/reading-source";

describe("Desk reading source provenance badges", () => {
  it("classifies all 56 built-in readings honestly (12 AI-rewritten classics and 44 AI-authored graded stories)", () => {
    const counts = { original: 0, adapted: 0, translated: 0, ai: 0, user: 0 };
    for (const item of GRADED_READINGS) {
      counts[getReadingSourceKind(item)] += 1;
    }
    expect(counts.adapted).toBe(12);
    expect(counts.ai).toBe(44);
    expect(counts.translated).toBe(0);
    expect(counts.original).toBe(0);
    expect(counts.user).toBe(0);
  });

  it("classifies pasted texts and human texts as Original while keeping AI custom stories and translations distinct", () => {
    const pasted = buildPastedReadingItem({
      language: "FR",
      title: "Mon article",
      rawText: "Voici un texte collé.",
    });
    expect(getReadingSourceKind(pasted)).toBe("original");

    const legacyUserPasted = sanitizeCustomReadings([
      {
        id: "custom-fr-1700000000000-old",
        language: "FR",
        sourceKind: "user",
        title: "Ancien texte",
        chapters: [{ paragraphs: [{ text: "Bonjour.", english: "Hello." }] }],
      },
    ])[0];
    expect(getReadingSourceKind(legacyUserPasted)).toBe("original");

    const aiTranslated = sanitizeCustomReadings([
      {
        id: "custom-fr-1700000000001-tr",
        language: "FR",
        sourceKind: "translated",
        title: "Article traduit",
        chapters: [{ paragraphs: [{ text: "Bonjour tout le monde.", english: "Hello everyone." }] }],
      },
    ])[0];
    expect(getReadingSourceKind(aiTranslated)).toBe("translated");

    const legacyAiCustom = sanitizeCustomReadings([
      {
        id: "custom-ai-fr-1700000000000-abcd",
        language: "FR",
        title: "Le café du matin",
        chapters: [{ paragraphs: [{ text: "Bonjour tout le monde.", english: "Hello everyone." }] }],
      },
    ])[0];
    expect(getReadingSourceKind(legacyAiCustom)).toBe("ai");

    const explicitOriginal = {
      id: "vikidia-fr-chat",
      origin: "original" as const,
      sourceKind: "original" as const,
    };
    expect(getReadingSourceKind(explicitOriginal)).toBe("original");
  });

  it("returns localized EN and PT labels and non-empty badge classes for all source kinds", () => {
    expect(getReadingSourceLabel("original", "en")).toBe("Original");
    expect(getReadingSourceLabel("adapted", "en")).toBe("AI-rewritten");
    expect(getReadingSourceLabel("translated", "en")).toBe("AI-translated");
    expect(getReadingSourceLabel("ai", "en")).toBe("AI-authored");
    expect(getReadingSourceLabel("user", "en")).toBe("Original");

    expect(getReadingSourceLabel("original", "pt")).toBe("Original");
    expect(getReadingSourceLabel("adapted", "pt")).toBe("Reescrito por IA");
    expect(getReadingSourceLabel("translated", "pt")).toBe("Traduzido por IA");
    expect(getReadingSourceLabel("ai", "pt")).toBe("Escrito por IA");
    expect(getReadingSourceLabel("user", "pt")).toBe("Original");

    for (const kind of ["original", "adapted", "translated", "ai", "user"] as const) {
      expect(getReadingSourceBadgeClass(kind).length).toBeGreaterThan(10);
    }
  });

  it("clears stale hidden URL metadata on paste replacement or language switch while preserving inline JP/FR trims", () => {
    const bbcEn: ExtractedReadingSourceState = {
      title: "BBC World Headline",
      body: "An English news article with enough words to detect.",
      detectedLanguage: "EN",
      sourceHost: "www.bbc.com",
    };

    // Replacing a fetched EN article with pasted JP text clears stale BBC title and sourceHost
    const replacedWithJp = reconcileExtractedSourceOnBodyChange(
      bbcEn,
      "今日はいい天気です。公園を散歩しました。",
      "JP",
      false
    );
    expect(replacedWithJp.extractedSource).toBeNull();
    expect(replacedWithJp.manualPasteLangUpdate).toBe("JP");
    expect(replacedWithJp.resetTranslationBypass).toBe(true);

    // Selecting all and pasting a different EN text clears stale BBC metadata too
    const replacedWithDifferentEn = reconcileExtractedSourceOnBodyChange(
      bbcEn,
      "A completely different English essay pasted over the old article.",
      "EN",
      true
    );
    expect(replacedWithDifferentEn.extractedSource).toBeNull();
    expect(replacedWithDifferentEn.resetTranslationBypass).toBe(true);

    // Small inline edit of an extracted EN article keeps its title and sourceHost
    const inlineEditEn = reconcileExtractedSourceOnBodyChange(
      bbcEn,
      "An English news article with a small typo fix.",
      "EN",
      false
    );
    expect(inlineEditEn.extractedSource).toEqual({
      ...bbcEn,
      body: "An English news article with a small typo fix.",
    });
    expect(inlineEditEn.resetTranslationBypass).toBe(false);

    // Trimming a fetched FR article down to a short excerpt that scores OTHER does NOT
    // flip detectedLanguage to OTHER or trigger a translation lock
    const frArticle: ExtractedReadingSourceState = {
      title: "Journal du matin",
      body: "Voici un article complet en français pour les étudiants.",
      detectedLanguage: "FR",
      sourceHost: "example.fr",
    };
    const trimmedFr = reconcileExtractedSourceOnBodyChange(
      frArticle,
      "Bonjour Marie, à demain !",
      "OTHER",
      false
    );
    expect(trimmedFr.extractedSource).toEqual({
      ...frArticle,
      body: "Bonjour Marie, à demain !",
      detectedLanguage: "FR",
    });
    expect(
      shouldPromptReadingTranslation({
        hasTranslatedPreview: false,
        bypassTranslationPrompt: false,
        pasteBody: "Bonjour Marie, à demain !",
        extractedSource: trimmedFr.extractedSource,
        pastedArticleLang: trimmedFr.extractedSource?.detectedLanguage ?? null,
      })
    ).toBe(false);
  });

  it("allows dismissing the translation prompt via Keep as original for misclassified bilingual or JP/FR text", () => {
    const bilingualFrench =
      "Le film The Lord of the Rings and the Return of the King est sorti hier soir.";

    expect(
      shouldPromptReadingTranslation({
        hasTranslatedPreview: false,
        bypassTranslationPrompt: false,
        pasteBody: bilingualFrench,
        extractedSource: null,
        pastedArticleLang: "EN",
      })
    ).toBe(true);

    expect(
      shouldPromptReadingTranslation({
        hasTranslatedPreview: false,
        bypassTranslationPrompt: true,
        pasteBody: bilingualFrench,
        extractedSource: null,
        pastedArticleLang: "EN",
      })
    ).toBe(false);
  });
});
