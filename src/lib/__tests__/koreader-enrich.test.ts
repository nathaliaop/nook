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

  it("uses Free Dictionary API for English and skips OpenRouter fallback", async () => {
    const mockFetch = vi.fn(async () =>
      new Response(
        JSON.stringify([
          {
            phonetic: "/ɪˈfɛmərəl/",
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
    const aiFallback = vi.fn();

    const result = await enrichKoreaderCardDefinition(
      { word: "ephemeral", bcp47: "en" },
      { fetchImpl: mockFetch, aiFallback }
    );

    expect(result).toEqual({
      definition: "Lasting for a very short time.",
      definitions: [{ part_of_speech: "adjective", text: "Lasting for a very short time." }],
      phonetic: "/ɪˈfɛmərəl/",
      provider: "free_dictionary",
    });
    expect(aiFallback).not.toHaveBeenCalled();
  });

  it("uses Jisho API for Japanese and returns reading + English definitions", async () => {
    const mockFetch = vi.fn(async () =>
      new Response(
        JSON.stringify({
          data: [
            {
              japanese: [{ word: "木漏れ日", reading: "こもれび" }],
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
    const aiFallback = vi.fn();

    const result = await enrichKoreaderCardDefinition(
      { word: "木漏れ日", bcp47: "ja" },
      { fetchImpl: mockFetch, aiFallback }
    );

    expect(result).toEqual({
      definition: "sunlight filtering through trees",
      definitions: [
        { part_of_speech: "Noun", text: "sunlight filtering through trees" },
      ],
      phonetic: "こもれび",
      provider: "jisho",
    });
    expect(aiFallback).not.toHaveBeenCalled();
  });

  it("falls back to OpenRouter only when free dictionary APIs find nothing", async () => {
    const mockFetch = vi.fn(async () => new Response("Not Found", { status: 404 })) as unknown as typeof fetch;
    const aiFallback = vi.fn(async () => ({
      definition: "trouxe: passado do verbo trazer",
      definitions: [{ part_of_speech: "verbo", text: "passado do verbo trazer" }],
      phonetic: null,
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
    expect(result).toEqual({
      definition: "trouxe: passado do verbo trazer",
      definitions: [{ part_of_speech: "verbo", text: "passado do verbo trazer" }],
      phonetic: null,
      provider: "openrouter",
    });
  });
});
