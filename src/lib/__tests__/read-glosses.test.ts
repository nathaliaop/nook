import { describe, expect, it } from "vitest";
import {
  buildReadChapterCacheKey,
  extractUniqueReadChapterWords,
  matchPreprocessedReadGloss,
  sanitizeReadWordGlosses,
  type ReadWordGloss,
} from "@/lib/read-glosses";
import { buildReadingWordLookup } from "@/lib/reading-helpers";

describe("Desk Read preprocessed chapter glosses", () => {
  it("builds safe cache keys for built-in and custom chapters", () => {
    expect(buildReadChapterCacheKey("fr-book-chat-toits", 1, "FR")).toBe(
      "read_glosses:FR:fr-book-chat-toits:ch1"
    );
    expect(buildReadChapterCacheKey("custom/weird id", -3, "JP")).toBe(
      "read_glosses:JP:custom_weird_id:ch0"
    );
  });

  it("extracts unique FR chapter words while skipping existing Study/glossary entries and capturing homograph scope", () => {
    const existingLookup = buildReadingWordLookup({
      language: "FR",
      glossary: [{ word: "renard", meaning: "fox" }],
      allItems: [],
      uiLocale: "en",
    });

    const words = extractUniqueReadChapterWords({
      language: "FR",
      existingLookup,
      paragraphs: [
        {
          text: "Cet été, un petit renard traverse le jardin silencieux.",
        },
      ],
    });

    const wordMap = new Map(words.map((w) => [w.word.toLowerCase(), w]));
    expect(wordMap.has("renard")).toBe(false);
    expect(wordMap.has("cet")).toBe(false);
    expect(wordMap.has("un")).toBe(false);
    expect(wordMap.has("le")).toBe(false);
    expect(wordMap.has("silencieux")).toBe(true);
    expect(wordMap.get("été")?.cacheScope).toBe("noun");
    expect(wordMap.get("silencieux")?.sampleSentence).toContain("jardin silencieux");
  });

  it("extracts unique JP chapter words from ruby kanji and kana segments while skipping known glossary entries", () => {
    const existingLookup = buildReadingWordLookup({
      language: "JP",
      glossary: [{ word: "森", reading: "もり", meaning: "forest" }],
      allItems: [],
      uiLocale: "en",
    });

    const words = extractUniqueReadChapterWords({
      language: "JP",
      existingLookup,
      paragraphs: [
        {
          text: "静[しず]かな森[もり]の奥[おく]で、子猫[こねこ]がゆっくり歩[ある]いていた。",
        },
      ],
    });

    const extracted = words.map((w) => w.word);
    expect(extracted).not.toContain("森");
    expect(extracted).toContain("子猫");
    expect(extracted).toContain("ゆっくり");
    expect(words.some((w) => w.word.includes("歩"))).toBe(true);
  });

  it("matches preprocessed glosses by locale and rejects conflicting homograph scope or JP reading hints", () => {
    const glosses: ReadWordGloss[] = [
      {
        word: "été",
        baseWord: "un été",
        meaningEn: "summer",
        meaningPt: "verão",
        level: "A1",
        cacheScope: "noun",
      },
      {
        word: "開く",
        baseWord: "開く",
        reading: "ひらく",
        meaningEn: "to open",
        meaningPt: "abrir",
        level: "N4",
        readingHint: "ひら",
      },
    ];
    const map = new Map(glosses.map((g) => [g.word, g]));

    const ptHit = matchPreprocessedReadGloss({
      glossMap: map,
      word: "été",
      language: "FR",
      locale: "pt",
      cacheScope: "noun",
      cacheKey: "FR:pt:été:noun",
    });
    expect(ptHit?.meaning).toBe("verão");
    expect(ptHit?.baseWord).toBe("un été");

    // Different French homograph scope ("aux" = been) must miss so live lookup handles it
    const homographMiss = matchPreprocessedReadGloss({
      glossMap: map,
      word: "été",
      language: "FR",
      locale: "en",
      cacheScope: "aux",
      cacheKey: "FR:en:été:aux",
    });
    expect(homographMiss).toBeNull();

    // Conflicting Japanese reading hint must miss so live lookup handles it
    const jpReadingMiss = matchPreprocessedReadGloss({
      glossMap: map,
      word: "開く",
      language: "JP",
      locale: "en",
      readingHint: "あ",
      cacheKey: "JP:en:開く:あ",
    });
    expect(jpReadingMiss).toBeNull();

    const jpReadingHit = matchPreprocessedReadGloss({
      glossMap: map,
      word: "開く",
      language: "JP",
      locale: "en",
      readingHint: "ひら",
      cacheKey: "JP:en:開く:ひら",
    });
    expect(jpReadingHit?.meaning).toBe("to open");
  });

  it("sanitizes cached gloss payloads safely", () => {
    const cleaned = sanitizeReadWordGlosses([
      null,
      { word: "  ", meaningEn: "empty" },
      { word: "Forêt", baseWord: "une forêt", meaningEn: "forest", meaningPt: "", level: "A2" },
    ]);
    expect(cleaned).toEqual([
      {
        word: "forêt",
        baseWord: "une forêt",
        meaningEn: "forest",
        meaningPt: "forest",
        level: "A2",
      },
    ]);
  });
});
