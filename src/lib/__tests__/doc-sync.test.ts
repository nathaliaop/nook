import { describe, expect, it } from "vitest";
import {
  diffFrenchDateBlocks,
  diffParagraphBlocks,
  hashBlock,
  normalizePersonalJpLine,
} from "@/lib/doc-sync";

describe("Google Docs incremental diffing & romaji normalizer", () => {
  it("hashes whitespace-normalized blocks deterministically", () => {
    expect(hashBlock("  hello   world \n")).toBe(hashBlock("hello world"));
  });

  it("splits French DD/MM session blocks and ignores previously synced hashes", () => {
    const doc = [
      "12/11",
      "Bien que + subjonctif : Bien qu'il pleuve, nous sortons.",
      "19/11",
      "En + gérondif : En lisant chaque matin, on progresse.",
    ].join("\n");

    const firstPass = diffFrenchDateBlocks(doc, new Set());
    expect(firstPass).toHaveLength(2);
    expect(firstPass[0].sectionLabel).toBe("12/11");
    expect(firstPass[1].sectionLabel).toBe("19/11");

    const secondPass = diffFrenchDateBlocks(doc, new Set([firstPass[0].hash]));
    expect(secondPass).toHaveLength(1);
    expect(secondPass[0].sectionLabel).toBe("19/11");
  });

  it("splits sparse-date Japanese notes into incremental paragraph blocks", () => {
    const doc = "伝える（つたえる）to convey\n\n間に合う（まにあう）to be in time";
    const first = diffParagraphBlocks(doc, new Set());
    expect(first).toHaveLength(2);

    const second = diffParagraphBlocks(doc, new Set(first.map((b) => b.hash)));
    expect(second).toHaveLength(0);
  });

  it("normalizes personal JP romaji shorthand into hiragana reading + gloss", () => {
    const parsed = normalizePersonalJpLine("mimau - visitar doente");
    expect(parsed).toEqual({
      original: "mimau - visitar doente",
      readingKana: "みまう",
      rawGloss: "visitar doente",
    });

    expect(normalizePersonalJpLine("not a valid line without delimiter")).toBeNull();
  });
});
