import { describe, expect, it, vi } from "vitest";
import { normalizeCreditFeatureId } from "@/lib/ai/credits";
import {
  enrichKoreaderCardDefinition,
  parsePtWiktionaryExtract,
} from "@/lib/koreader-enrich";

describe("koreader-enrich 2-step dictionary pipeline", () => {
  it("registers koreader_definitions in AI Credits feature normalization", () => {
    expect(normalizeCreditFeatureId("koreader_definitions")).toBe("koreader_definitions");
  });

  it("parses Portuguese definitions from pt.wiktionary.org Action API extracts", () => {
    const sample = `
== Português ==

=== Substantivo ===
efêmero, masculino
1. Aquilo que dura muito pouco tempo ou é passageiro.
2. Planta ou inseto de vida breve.

=== Sinônimos ===
transitório, fugaz

== Espanhol ==
=== Adjetivo ===
Que dura poco.
`;
    const defs = parsePtWiktionaryExtract(sample);
    expect(defs).toEqual([
      {
        part_of_speech: "substantivo",
        text: "Aquilo que dura muito pouco tempo ou é passageiro.",
      },
      {
        part_of_speech: "substantivo",
        text: "Planta ou inseto de vida breve.",
      },
    ]);
  });

  it("uses OpenRouter first for context-aware definitions and skips free APIs", async () => {
    const mockFetch = vi.fn() as unknown as typeof fetch;
    const aiFallback = vi.fn(async () => ({
      baseWord: "trazer",
      definition: "passado do verbo trazer",
      definitions: [{ part_of_speech: "verbo", text: "passado do verbo trazer" }],
    }));

    const result = await enrichKoreaderCardDefinition(
      {
        word: "trouxe",
        bcp47: "pt-BR",
        contextSentence: "Ele trouxe o livro ontem.",
      },
      { fetchImpl: mockFetch, aiFallback }
    );

    expect(aiFallback).toHaveBeenCalledTimes(1);
    expect(mockFetch).not.toHaveBeenCalled();
    expect(result).toEqual({
      baseWord: "trazer",
      definition: "passado do verbo trazer",
      definitions: [{ part_of_speech: "verbo", text: "passado do verbo trazer" }],
      provider: "openrouter",
    });
  });

  it("falls back to Free Dictionary API for English when OpenRouter returns null", async () => {
    const mockFetch = vi.fn(async () =>
      new Response(
        JSON.stringify([
          {
            meanings: [
              {
                partOfSpeech: "adjective",
                definitions: [{ definition: "Lasting for a very short time." }],
              },
            ],
          },
        ]),
        { status: 200 }
      )
    ) as unknown as typeof fetch;
    const aiFallback = vi.fn(async () => null);

    const result = await enrichKoreaderCardDefinition(
      { word: "ephemeral", bcp47: "en" },
      { fetchImpl: mockFetch, aiFallback }
    );

    expect(aiFallback).toHaveBeenCalledTimes(1);
    expect(result).toEqual({
      definition: "Lasting for a very short time.",
      definitions: [{ part_of_speech: "adjective", text: "Lasting for a very short time." }],
      provider: "free_dictionary",
    });
  });

  it("falls back to Jisho API for Japanese when OpenRouter fails", async () => {
    const mockFetch = vi.fn(async () =>
      new Response(
        JSON.stringify({
          data: [
            {
              senses: [
                {
                  parts_of_speech: ["Noun"],
                  english_definitions: ["sunlight filtering through trees"],
                },
              ],
            },
          ],
        }),
        { status: 200 }
      )
    ) as unknown as typeof fetch;
    const aiFallback = vi.fn(async () => {
      throw new Error("OpenRouter timeout");
    });

    const result = await enrichKoreaderCardDefinition(
      { word: "木漏れ日", bcp47: "ja" },
      { fetchImpl: mockFetch, aiFallback }
    );

    expect(result).toEqual({
      definition: "sunlight filtering through trees",
      definitions: [
        { part_of_speech: "Noun", text: "sunlight filtering through trees" },
      ],
      provider: "jisho",
    });
  });

  it("instructs OpenRouter KOReader enrichment to lemmatize verb participles to dictionary infinitive form", async () => {
    const fs = await import("node:fs");
    const path = await import("node:path");
    const openrouterSrc = fs.readFileSync(
      path.join(process.cwd(), "src/lib/ai/openrouter.ts"),
      "utf8"
    );
    const fnStart = openrouterSrc.indexOf("export async function enrichKoreaderDefinitionWithAi");
    expect(fnStart).toBeGreaterThan(-1);
    const fnBlock = openrouterSrc.slice(fnStart, fnStart + 2600);
    expect(fnBlock).toContain("'strewn' -> 'strew'");
    expect(fnBlock).toContain("'parsemer' for 'parsemé'");
    expect(fnBlock).toContain("never define it as '(past participle of X)'");
  });
});
