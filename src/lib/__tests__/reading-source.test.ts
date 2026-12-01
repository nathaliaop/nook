import { describe, expect, it } from "vitest";
import { GRADED_READINGS } from "@/data/graded-reading";
import { buildPastedReadingItem, sanitizeCustomReadings } from "@/lib/custom-readings";
import {
  getReadingSourceBadgeClass,
  getReadingSourceKind,
  getReadingSourceLabel,
} from "@/lib/reading-source";

describe("Desk reading source provenance badges", () => {
  it("classifies all 56 built-in readings honestly (12 Adapted classics and 44 AI graded stories)", () => {
    const counts = { original: 0, adapted: 0, ai: 0, user: 0 };
    for (const item of GRADED_READINGS) {
      counts[getReadingSourceKind(item)] += 1;
    }
    expect(counts.adapted).toBe(12);
    expect(counts.ai).toBe(44);
    expect(counts.original).toBe(0);
    expect(counts.user).toBe(0);
  });

  it("distinguishes Original human text, AI custom stories, and user-pasted My text", () => {
    const pasted = buildPastedReadingItem({
      language: "FR",
      title: "Mon article",
      rawText: "Voici un texte collé.",
    });
    expect(getReadingSourceKind(pasted)).toBe("user");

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

  it("returns localized EN and PT labels and non-empty badge classes for all 4 source kinds", () => {
    expect(getReadingSourceLabel("original", "en")).toBe("Original");
    expect(getReadingSourceLabel("adapted", "en")).toBe("Adapted");
    expect(getReadingSourceLabel("ai", "en")).toBe("AI");
    expect(getReadingSourceLabel("user", "en")).toBe("My text");

    expect(getReadingSourceLabel("original", "pt")).toBe("Original");
    expect(getReadingSourceLabel("adapted", "pt")).toBe("Adaptado");
    expect(getReadingSourceLabel("ai", "pt")).toBe("IA");
    expect(getReadingSourceLabel("user", "pt")).toBe("Meu texto");

    for (const kind of ["original", "adapted", "ai", "user"] as const) {
      expect(getReadingSourceBadgeClass(kind).length).toBeGreaterThan(10);
    }
  });
});
