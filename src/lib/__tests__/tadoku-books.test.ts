import { describe, expect, it } from "vitest";
import { TADOKU_BOOKS } from "@/data/tadoku-books";

describe("Curated Tadoku books catalog", () => {
  it("contains verified Level 1, Level 2, and Level 3 tadoku.org links with 3 comprehension questions each", () => {
    expect(TADOKU_BOOKS.length).toBeGreaterThanOrEqual(10);

    const level1 = TADOKU_BOOKS.filter((b) => b.levelNumber === 1);
    const level2 = TADOKU_BOOKS.filter((b) => b.levelNumber === 2);
    const level3 = TADOKU_BOOKS.filter((b) => b.levelNumber === 3);
    expect(level1.length).toBeGreaterThanOrEqual(3);
    expect(level2.length).toBeGreaterThanOrEqual(3);
    expect(level3.length).toBeGreaterThanOrEqual(3);

    const seenIds = new Set<string>();
    const seenUrls = new Set<string>();
    for (const book of TADOKU_BOOKS) {
      expect(seenIds.has(book.id)).toBe(false);
      expect(seenUrls.has(book.tadokuUrl)).toBe(false);
      seenIds.add(book.id);
      seenUrls.add(book.tadokuUrl);

      expect(book.language).toBe("JP");
      expect(book.tadokuUrl).toMatch(/^https:\/\/tadoku\.org\/japanese\/book\/\d+\/$/);
      expect(book.title.length).toBeGreaterThan(0);
      expect(book.englishTitle.length).toBeGreaterThan(0);
      expect(book.portugueseTitle.length).toBeGreaterThan(0);

      expect(book.comprehension).toHaveLength(3);
      for (const q of book.comprehension) {
        expect(q.options).toHaveLength(3);
        expect(q.correctIndex).toBeGreaterThanOrEqual(0);
        expect(q.correctIndex).toBeLessThan(q.options.length);
        expect(q.explanation.length).toBeGreaterThan(15);
        expect((q.explanationPt ?? "").length).toBeGreaterThan(15);
      }
    }
  });
});
