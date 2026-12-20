import { describe, expect, it } from "vitest";
import { decodeHtmlEntities, extractArticleFromHtml } from "@/lib/article-extract";
import { splitEssayCorrectionNote } from "@/lib/essay-annotations";
import { getFrenchHomographCacheScope } from "@/lib/reading-helpers";
import { parseTimedTextXml } from "@/lib/youtube-captions";

describe("Round 77b audit fixes", () => {
  describe("Track 5: caption and article text decoding", () => {
    it("strips entity-escaped caption formatting tags after decoding without splitting Japanese words", () => {
      const xml =
        "<transcript>" +
        '<text start="0" dur="2">&lt;i&gt;Bonjour&lt;/i&gt; à tous</text>' +
        '<text start="2" dur="2">&lt;font color=&quot;#E5E5E5&quot;&gt;今日は&lt;/font&gt;いい天気</text>' +
        '<text start="4" dur="2">a &lt; b et c&lt;d</text>' +
        "</transcript>";
      expect(parseTimedTextXml(xml)).toBe("Bonjour à tous 今日はいい天気 a < b et c<d");
    });

    it("remaps numeric references 128-159 through windows-1252 and replaces NUL with U+FFFD", () => {
      expect(decodeHtmlEntities("L&#146;homme &#133; &#128; &#x96; &#0;x")).toBe(
        "L\u2019homme \u2026 \u20ac \u2013 \uFFFDx"
      );
      // &#151; is the windows-1252 em dash and goes through the prose em-dash rewrite
      expect(decodeHtmlEntities("Bonjour &#151; dit-il")).toBe("Bonjour, dit-il");
    });

    it("rewrites literal prose em dashes in article paragraphs like the &mdash; entity form", () => {
      const article = extractArticleFromHtml(
        "<article>" +
          "<p>Le gouvernement a annoncé une réforme importante \u2014 selon le ministre, demain.</p>" +
          "<p>Le gouvernement a annoncé une autre réforme importante &mdash; selon le ministre, demain.</p>" +
          "</article>",
        "https://example.fr/a"
      );
      expect(article.paragraphs).toEqual([
        "Le gouvernement a annoncé une réforme importante, selon le ministre, demain.",
        "Le gouvernement a annoncé une autre réforme importante, selon le ministre, demain.",
      ]);
    });
  });

  describe("Track 7: essay notes and French homograph scoping", () => {
    it("keeps French guillemet quotes intact when splitting correction notes", () => {
      expect(splitEssayCorrectionNote("Utilisez « Je suis allé. » au lieu de « J’ai allé ».")).toEqual([
        "Utilisez « Je suis allé. » au lieu de « J’ai allé ».",
      ]);
      expect(splitEssayCorrectionNote("Dites « Tu viens ? » pour poser la question.")).toEqual([
        "Dites « Tu viens ? » pour poser la question.",
      ]);
      expect(splitEssayCorrectionNote("Use the past tense here. Also check the agreement.")).toEqual([
        "Use the past tense here.",
        "Also check the agreement.",
      ]);
    });

    it("separates homograph senses by the preceding function word", () => {
      expect(getFrenchHomographCacheScope("tour", "faire le ")).not.toBe(
        getFrenchHomographCacheScope("tour", "tout en haut de la ")
      );
      expect(getFrenchHomographCacheScope("son", "Le ")).not.toBe(
        getFrenchHomographCacheScope("son", "Il range le livre dans ")
      );
      expect(getFrenchHomographCacheScope("suite", "tout de ")).not.toBe(
        getFrenchHomographCacheScope("suite", "la ")
      );
      // Elided forms stay unambiguous
      expect(getFrenchHomographCacheScope("est", "à l’")).toBe("nom");
      expect(getFrenchHomographCacheScope("est", "c’")).toBe("verb");
      // Verb uses are flagged so Chat skips the article-stripped noun catalog
      expect(getFrenchHomographCacheScope("montre", "Ton ami te ")).toMatch(/^verb/);
      expect(getFrenchHomographCacheScope("poste", "Elle ")).toMatch(/^verb/);
    });
  });
});
