import { afterEach, describe, expect, it, vi } from "vitest";
import {
  getDeepLEndpoint,
  translateArticleToFrenchWithDeepL,
} from "@/lib/deepl";

describe("DeepL French article translation", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("picks the free endpoint for :fx keys and pro endpoint otherwise", () => {
    expect(getDeepLEndpoint("abc123:fx")).toBe(
      "https://api-free.deepl.com/v2/translate"
    );
    expect(getDeepLEndpoint("abc123-pro")).toBe(
      "https://api.deepl.com/v2/translate"
    );
  });

  it("translates title and paragraphs in one batch and keeps original glosses", async () => {
    const fetchMock = vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          translations: [
            { text: "Pourquoi une courte marche aide la mémoire" },
            { text: "Marcher vingt minutes dehors aide le cerveau." },
            { text: "Les chercheurs ont remarqué une vraie différence." },
          ],
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      )
    );

    const res = await translateArticleToFrenchWithDeepL({
      apiKey: "test-key:fx",
      title: "Why a Short Walk Helps Memory",
      body: "Walking twenty minutes outside helps the brain.\n\nResearchers noticed a real difference.",
    });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(res).toEqual({
      title: "Pourquoi une courte marche aide la mémoire",
      blurb: "",
      paragraphs: [
        {
          text: "Marcher vingt minutes dehors aide le cerveau.",
          english: "Walking twenty minutes outside helps the brain.",
        },
        {
          text: "Les chercheurs ont remarqué une vraie différence.",
          english: "Researchers noticed a real difference.",
        },
      ],
    });
  });

  it("returns null gracefully when DeepL returns an error so OpenRouter fallback can run", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response("Quota exceeded", { status: 456 })
    );

    const res = await translateArticleToFrenchWithDeepL({
      apiKey: "test-key:fx",
      title: "Test",
      body: "A short paragraph to translate.",
    });

    expect(res).toBeNull();
  });
});
