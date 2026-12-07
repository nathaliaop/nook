import { describe, expect, it } from "vitest";
import {
  DEFAULT_KOREADER_LANGUAGES,
  formatBcp47LanguageLabel,
  sanitizeKoreaderSyncSettings,
  sanitizeStudyLanguages,
  summarizeKoreaderLanguageCounts,
} from "@/lib/language-settings";

describe("language-settings helpers", () => {
  it("sanitizes studyLanguages and defaults invalid values to BOTH", () => {
    expect(sanitizeStudyLanguages("JP")).toBe("JP");
    expect(sanitizeStudyLanguages("FR")).toBe("FR");
    expect(sanitizeStudyLanguages("BOTH")).toBe("BOTH");
    expect(sanitizeStudyLanguages("EN")).toBe("BOTH");
    expect(sanitizeStudyLanguages(undefined)).toBe("BOTH");
  });

  it("sanitizes koreaderSync settings with canonical BCP 47 tags and pt-BR default", () => {
    expect(sanitizeKoreaderSyncSettings(undefined)).toEqual({
      enabled: true,
      languages: [...DEFAULT_KOREADER_LANGUAGES],
    });
    expect(DEFAULT_KOREADER_LANGUAGES).toContain("pt-BR");

    expect(
      sanitizeKoreaderSyncSettings({
        enabled: false,
        languages: ["en", "pt-br", "PT_PT", "jp", "invalid-code", "en"],
      })
    ).toEqual({
      enabled: false,
      languages: ["en", "pt-BR", "pt-PT", "ja"],
    });
  });

  it("formats pt-BR and pt-PT distinctly in both EN and PT locales", () => {
    const brEn = formatBcp47LanguageLabel("pt-BR", "en");
    const ptEn = formatBcp47LanguageLabel("pt-PT", "en");
    expect(brEn).not.toBe(ptEn);
    expect(brEn.toLowerCase()).toContain("brazil");

    const brPt = formatBcp47LanguageLabel("pt-BR", "pt");
    const ptPt = formatBcp47LanguageLabel("pt-PT", "pt");
    expect(brPt).not.toBe(ptPt);
    expect(brPt.toLowerCase()).toContain("brasil");
  });

  it("summarizes only languages that actually have synced cards, sorted by count", () => {
    const summary = summarizeKoreaderLanguageCounts([
      { language: "pt-br" },
      { language: "en" },
      { language: "pt-BR" },
      { language: "pt-PT" },
      { language: "en" },
      { language: "en" },
      { language: null },
    ]);
    expect(summary).toEqual([
      { code: "en", count: 3 },
      { code: "pt-BR", count: 2 },
      { code: "pt-PT", count: 1 },
    ]);
  });
});
