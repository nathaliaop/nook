import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { splitEssayCorrectionNote } from "@/lib/essay-annotations";
import { annotateJapaneseText } from "@/lib/furigana";
import { getFrenchHomographCacheScope } from "@/lib/reading-helpers";

const root = join(__dirname, "..", "..", "..");
const read = (rel: string) => readFileSync(join(root, rel), "utf8");

describe("Round 78b audit fixes", () => {
  describe("Track 1: toggle buttons expose aria-pressed", () => {
    it.each([
      "src/app/weak-spots/page.tsx",
      "src/app/extra-cards/page.tsx",
      "src/components/study/DayCompleteCard.tsx",
      "src/components/study/StudyStream.tsx",
    ])("%s", (rel) => {
      expect(read(rel)).toContain("aria-pressed=");
    });
  });

  describe("Track 2: inline ruby straddle guard stays cheap", () => {
    it("annotates a long inline-ruby passage quickly", () => {
      const unit = "明日[あした]本[ほん]を読[よ]みます。日[に]本[ほん]語[ご]を勉強[べんきょう]します。";
      const text = unit.repeat(Math.ceil(13000 / unit.length));
      const started = Date.now();
      const segs = annotateJapaneseText(text, new Set(), true);
      expect(segs.length).toBeGreaterThan(0);
      expect(Date.now() - started).toBeLessThan(5000);
    });
  });

  describe("Track 7: French homograph scopes for clitic object pronouns", () => {
    it("treats le/la/les after a clitic host as verb uses", () => {
      expect(getFrenchHomographCacheScope("montre", "Je te le ")).toMatch(/^verb/);
      expect(getFrenchHomographCacheScope("poste", "Je le ")).toMatch(/^verb/);
      expect(getFrenchHomographCacheScope("garde", "Je la ")).toBe("verb:la");
    });

    it("keeps determiner uses as nouns", () => {
      expect(getFrenchHomographCacheScope("poste", "Je vais à la ")).toBe("nom:la");
      expect(getFrenchHomographCacheScope("porte", "Il sort en ")).toBe("nom:en");
    });

    it("resolves elided l’ by what precedes it", () => {
      expect(getFrenchHomographCacheScope("est", "Fatiguée ? Oui, elle l’")).toBe("verb");
      expect(getFrenchHomographCacheScope("est", "de l’")).toBe("nom");
      expect(getFrenchHomographCacheScope("est", "à l’")).toBe("nom");
      expect(getFrenchHomographCacheScope("est", "c’")).toBe("verb");
    });
  });

  describe("Track 7: correction notes do not split inside quoted examples", () => {
    it("keeps quoted multi-sentence examples whole", () => {
      expect(splitEssayCorrectionNote("Write “I went home. Then I slept.” instead of the run-on.")).toEqual([
        "Write “I went home. Then I slept.” instead of the run-on.",
      ]);
      expect(splitEssayCorrectionNote("Use 「家に帰りました。それから寝ました。」 here instead.")).toEqual([
        "Use 「家に帰りました。それから寝ました。」 here instead.",
      ]);
      expect(
        splitEssayCorrectionNote("Écrivez « Je suis allé au marché. Il faisait beau. » pour séparer les idées.")
      ).toEqual(["Écrivez « Je suis allé au marché. Il faisait beau. » pour séparer les idées."]);
      expect(splitEssayCorrectionNote("Dites « Bonjour M. Dupont » au lieu de « Salut ».")).toEqual([
        "Dites « Bonjour M. Dupont » au lieu de « Salut ».",
      ]);
    });

    it("still splits real sentences outside quotes", () => {
      expect(
        splitEssayCorrectionNote("Use « je suis allé » here. The verb aller takes être in the passé composé.")
      ).toEqual(["Use « je suis allé » here.", "The verb aller takes être in the passé composé."]);
      expect(splitEssayCorrectionNote("Ask M. Dupont about it first. Then write the reply.")).toEqual([
        "Ask M. Dupont about it first.",
        "Then write the reply.",
      ]);
    });
  });
});
