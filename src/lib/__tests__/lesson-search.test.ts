import { beforeAll, describe, expect, it } from "vitest";
import { CURRICULUM_UNITS } from "@/data/curriculum-units";
import { loadLessonRecapPtOverlays } from "@/i18n/localize";
import { formatDefiLessonTitle, getDefiSubLessons } from "@/lib/defi-lessons";
import {
  buildDefiSubLessonSearchText,
  buildUnitSearchText,
  matchesLessonSearchTokens,
  normalizeLessonSearchText,
  tokenizeLessonSearchQuery,
} from "@/lib/lesson-search";

describe("Lesson search", () => {
  beforeAll(async () => {
    await loadLessonRecapPtOverlays();
  });
  it("normalizes accents, case, curly apostrophes, and dashes while preserving Japanese", () => {
    expect(normalizeLessonSearchText("Défi 2 U4 — L’imparfait")).toBe(
      "defi 2 u4 - l'imparfait"
    );
    expect(normalizeLessonSearchText("  Passé   Composé  ")).toBe(
      "passe compose"
    );
    expect(normalizeLessonSearchText("〜ように・水")).toBe("〜ように・水");
  });

  it("matches Défi sub-lessons precisely without bleeding sibling grammar points", () => {
    const unit = CURRICULUM_UNITS.find((u) => u.id === "defi-2-4")!;
    const subs = getDefiSubLessons(unit.id, []);

    const indexed = subs.map((sub) => {
      const lessonCode = `${unit.code} ${sub.code}`;
      const rowTitle = formatDefiLessonTitle(unit.title, sub, "en");
      return {
        sub,
        lessonCode,
        searchText: buildDefiSubLessonSearchText({
          unit,
          sub,
          lessonCode,
          rowTitle,
          bookTitle: "Défi 1–3",
          locale: "en",
        }),
      };
    });

    // Searching "conditionnel" should match only the conditionnel présent sub-lesson (index 2)
    const condTokens = tokenizeLessonSearchQuery("conditionnel");
    const condMatches = indexed.filter((r) =>
      matchesLessonSearchTokens(r.searchText, condTokens)
    );
    expect(condMatches.map((r) => r.sub.index)).toEqual([2]);

    // Accent-insensitive multi-token query across book/unit/grammar
    const multiTokens = tokenizeLessonSearchQuery("defi 2 u4 devoir");
    const multiMatches = indexed.filter((r) =>
      matchesLessonSearchTokens(r.searchText, multiTokens)
    );
    expect(multiMatches.map((r) => r.sub.index)).toEqual([2]);

    // Unit theme name ("en pleine forme") matches all sub-lessons in the unit
    const themeTokens = tokenizeLessonSearchQuery("en pleine forme");
    const themeMatches = indexed.filter((r) =>
      matchesLessonSearchTokens(r.searchText, themeTokens)
    );
    expect(themeMatches).toHaveLength(subs.length);
  });

  it("searches MNN units by lesson code, grammar pattern, and recap summary", () => {
    const mnn36 = CURRICULUM_UNITS.find((u) => u.id === "mnn-36")!;
    const mnn50 = CURRICULUM_UNITS.find((u) => u.id === "mnn-50")!;

    const text36 = buildUnitSearchText({
      unit: mnn36,
      bookTitle: "Minna no Nihongo 1 and 2",
      bookTitlePt: "Minna no Nihongo 1 e 2",
      locale: "en",
    });
    const text50 = buildUnitSearchText({
      unit: mnn50,
      bookTitle: "Minna no Nihongo 1 and 2",
      bookTitlePt: "Minna no Nihongo 1 e 2",
      locale: "en",
    });

    expect(
      matchesLessonSearchTokens(text36, tokenizeLessonSearchQuery("ように"))
    ).toBe(true);
    expect(
      matchesLessonSearchTokens(text36, tokenizeLessonSearchQuery("mnn l36"))
    ).toBe(true);
    expect(
      matchesLessonSearchTokens(text50, tokenizeLessonSearchQuery("humble"))
    ).toBe(true);
    expect(
      matchesLessonSearchTokens(text50, tokenizeLessonSearchQuery("ように"))
    ).toBe(false);
  });

  it("finds Basic Kanji Book lessons by individual kanji character", () => {
    const bkb2 = CURRICULUM_UNITS.find((u) => u.id === "bkb-2")!;
    const text = buildUnitSearchText({
      unit: bkb2,
      bookTitle: "Basic Kanji Book Vol. 1",
      locale: "en",
    });

    expect(
      matchesLessonSearchTokens(text, tokenizeLessonSearchQuery("水"))
    ).toBe(true);
    expect(
      matchesLessonSearchTokens(text, tokenizeLessonSearchQuery("bkb 水"))
    ).toBe(true);
    expect(
      matchesLessonSearchTokens(text, tokenizeLessonSearchQuery("山"))
    ).toBe(false);
  });

  it("matches Portuguese localized recap summaries when locale is pt", () => {
    const defi39 = CURRICULUM_UNITS.find((u) => u.id === "defi-3-9")!;
    const subs = getDefiSubLessons(defi39.id, []);
    const sub0 = subs[0];
    const lessonCode = `${defi39.code} ${sub0.code}`;
    const rowTitle = formatDefiLessonTitle(defi39.title, sub0, "pt");

    const textPt = buildDefiSubLessonSearchText({
      unit: defi39,
      sub: sub0,
      lessonCode,
      rowTitle,
      bookTitle: "Défi 1–3",
      locale: "pt",
    });

    expect(
      matchesLessonSearchTokens(
        textPt,
        tokenizeLessonSearchQuery("arrependimentos")
      )
    ).toBe(true);
    expect(
      matchesLessonSearchTokens(textPt, tokenizeLessonSearchQuery("hipoteses"))
    ).toBe(true);
  });

  it("returns true for empty or whitespace-only queries", () => {
    expect(tokenizeLessonSearchQuery("")).toEqual([]);
    expect(tokenizeLessonSearchQuery("   ")).toEqual([]);
    expect(matchesLessonSearchTokens("anything", [])).toBe(true);
  });

  it("matches Japanese lessons when searching in romaji (full and mid-syllable prefixes)", () => {
    const mnn36 = CURRICULUM_UNITS.find((u) => u.id === "mnn-36")!;
    const mnn40 = CURRICULUM_UNITS.find((u) => u.id === "mnn-40")!;
    const mnn50 = CURRICULUM_UNITS.find((u) => u.id === "mnn-50")!;
    const kanaK5 = CURRICULUM_UNITS.find((u) => u.id === "kana-k5")!;

    const text36 = buildUnitSearchText({
      unit: mnn36,
      bookTitle: "Minna no Nihongo 1 and 2",
      locale: "en",
    });
    const text40 = buildUnitSearchText({
      unit: mnn40,
      bookTitle: "Minna no Nihongo 1 and 2",
      locale: "en",
    });
    const text50 = buildUnitSearchText({
      unit: mnn50,
      bookTitle: "Minna no Nihongo 1 and 2",
      locale: "en",
    });
    const textK5 = buildUnitSearchText({
      unit: kanaK5,
      bookTitle: "Kana",
      locale: "en",
    });

    // Full romaji grammar terms
    expect(
      matchesLessonSearchTokens(text36, tokenizeLessonSearchQuery("youni"))
    ).toBe(true);
    expect(
      matchesLessonSearchTokens(text40, tokenizeLessonSearchQuery("temimasu"))
    ).toBe(true);
    expect(
      matchesLessonSearchTokens(text50, tokenizeLessonSearchQuery("kenjougo"))
    ).toBe(true);
    // Mid-syllable romaji prefix
    expect(
      matchesLessonSearchTokens(text50, tokenizeLessonSearchQuery("kenjou"))
    ).toBe(true);
    // Katakana lesson matched via romaji
    expect(
      matchesLessonSearchTokens(textK5, tokenizeLessonSearchQuery("ra"))
    ).toBe(true);
    // Multi-token mix of English/track + romaji
    expect(
      matchesLessonSearchTokens(text36, tokenizeLessonSearchQuery("mnn youni"))
    ).toBe(true);
    // Non-matching romaji stays false
    expect(
      matchesLessonSearchTokens(text50, tokenizeLessonSearchQuery("temimasu"))
    ).toBe(false);
  });
});
