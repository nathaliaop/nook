import { enrichKoreaderDefinitionWithAi } from "@/lib/ai/openrouter";
import { decodeHtmlEntities } from "@/lib/article-extract";

export interface KoreaderDefinitionEntry {
  part_of_speech: string | null;
  text: string;
}

export interface KoreaderEnrichmentResult {
  baseWord?: string | null;
  definition: string;
  definitions: KoreaderDefinitionEntry[];
  example?: string | null;
  nativeDefinition?: string | null;
  provider: "free_dictionary" | "jisho" | "en_wiktionary" | "pt_wiktionary" | "openrouter";
}

function stripHtmlTags(raw: string): string {
  return decodeHtmlEntities(raw.replace(/<[^>]*>/g, " "))
    .replace(/\s+/g, " ")
    .replace(/\s+([,:.!?)])/g, "$1")
    .replace(/\s+\x3b/g, "\x3b")
    .replace(/\(\s+/g, "(")
    .trim();
}

/**
 * Tier 1a (English): Free Dictionary API (dictionaryapi.dev).
 */
export async function lookupFreeEnglishDictionary(
  word: string,
  fetchImpl: typeof fetch = fetch
): Promise<KoreaderEnrichmentResult | null> {
  try {
    const url = `https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(word)}`;
    const res = await fetchImpl(url, {
      method: "GET",
      signal: AbortSignal.timeout(5_000),
      headers: { Accept: "application/json" },
    });
    if (!res.ok) return null;

    const data = (await res.json()) as Array<{
      meanings?: Array<{
        partOfSpeech?: string;
        definitions?: Array<{ definition?: string }>;
      }>;
    }>;
    const entry = Array.isArray(data) ? data[0] : null;
    if (!entry) return null;

    const definitions: KoreaderDefinitionEntry[] = [];
    for (const meaning of entry.meanings ?? []) {
      const pos = meaning.partOfSpeech?.trim() || null;
      for (const def of (meaning.definitions ?? []).slice(0, 2)) {
        const text = def.definition?.trim();
        if (text) {
          definitions.push({ part_of_speech: pos, text });
        }
        if (definitions.length >= 3) break;
      }
      if (definitions.length >= 3) break;
    }

    if (definitions.length === 0) return null;
    return {
      definition: definitions[0].text,
      definitions,
      provider: "free_dictionary",
    };
  } catch {
    return null;
  }
}

/**
 * Tier 1b (Japanese): Jisho API (English definitions).
 */
export async function lookupJishoDictionary(
  word: string,
  fetchImpl: typeof fetch = fetch
): Promise<KoreaderEnrichmentResult | null> {
  try {
    const url = `https://jisho.org/api/v1/search/words?keyword=${encodeURIComponent(word)}`;
    const res = await fetchImpl(url, {
      method: "GET",
      signal: AbortSignal.timeout(5_000),
      // jisho.org answers 403 to Node's default "node" User-Agent
      headers: { Accept: "application/json", "User-Agent": "nook-vocab-app/1.0" },
    });
    if (!res.ok) return null;

    const data = (await res.json()) as {
      data?: Array<{
        senses?: Array<{
          parts_of_speech?: string[];
          english_definitions?: string[];
        }>;
      }>;
    };
    const first = data.data?.[0];
    if (!first) return null;

    const definitions: KoreaderDefinitionEntry[] = [];
    for (const sense of (first.senses ?? []).slice(0, 3)) {
      const text = (sense.english_definitions ?? []).slice(0, 3).join(", ").trim();
      if (!text) continue;
      const pos = sense.parts_of_speech?.[0]?.trim() || null;
      definitions.push({ part_of_speech: pos, text });
    }

    if (definitions.length === 0) return null;
    return {
      definition: definitions[0].text,
      definitions,
      provider: "jisho",
    };
  } catch {
    return null;
  }
}

/**
 * Tier 1c (English definitions for EN / FR / other languages): en.wiktionary.org REST API.
 */
export async function lookupEnglishWiktionary(
  word: string,
  sectionLang: string,
  fetchImpl: typeof fetch = fetch
): Promise<KoreaderEnrichmentResult | null> {
  const lowered = word.toLowerCase();
  const candidates = lowered !== word ? [word, lowered] : [word];

  for (const candidate of candidates) {
    try {
      const url = `https://en.wiktionary.org/api/rest_v1/page/definition/${encodeURIComponent(candidate)}`;
      const res = await fetchImpl(url, {
        method: "GET",
        signal: AbortSignal.timeout(5_000),
        headers: {
          Accept: "application/json",
          "User-Agent": "nook-vocab-app/1.0",
        },
      });
      if (!res.ok) continue;

      const data = (await res.json()) as Record<
        string,
        Array<{
          partOfSpeech?: string;
          definitions?: Array<{ definition?: string }>;
        }>
      >;
      const sections = data[sectionLang.toLowerCase()];
      if (!Array.isArray(sections) || sections.length === 0) continue;

      const definitions: KoreaderDefinitionEntry[] = [];
      for (const sec of sections) {
        const pos = sec.partOfSpeech?.trim() || null;
        for (const def of (sec.definitions ?? []).slice(0, 2)) {
          const text = def.definition ? stripHtmlTags(def.definition) : "";
          if (text) {
            definitions.push({ part_of_speech: pos, text });
          }
          if (definitions.length >= 3) break;
        }
        if (definitions.length >= 3) break;
      }

      if (definitions.length === 0) continue;
      return {
        definition: definitions[0].text,
        definitions,
        provider: "en_wiktionary",
      };
    } catch {
      continue;
    }
  }
  return null;
}

/**
 * Parse concise Portuguese definitions from a pt.wiktionary.org plain-text extract.
 */
export function parsePtWiktionaryExtract(extract: string): KoreaderDefinitionEntry[] {
  const lines = extract.replace(/\r\n/g, "\n").split("\n");
  let inPortuguese = false;
  let portugueseLevel = 2;
  let currentPos: string | null = null;
  const results: KoreaderDefinitionEntry[] = [];

  const POS_HEADINGS = new Map<string, string>([
    ["substantivo", "substantivo"],
    ["adjetivo", "adjetivo"],
    ["verbo", "verbo"],
    ["advérbio", "advérbio"],
    ["interjeição", "interjeição"],
    ["locução", "locução"],
    ["preposição", "preposição"],
    ["conjunção", "conjunção"],
  ]);

  const STOP_HEADINGS = new Set([
    "sinônimos",
    "sinónimos",
    "antônimos",
    "antónimos",
    "tradução",
    "traduções",
    "etimologia",
    "pronúncia",
    "ligações externas",
    "referências",
    "ver também",
    "anagramas",
  ]);

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;

    // Headings: the live Action API uses "= Português =" then "== Substantivo ==", while
    // older extracts use one more "=" per level, so compare levels relative to the language.
    const headingMatch = /^(={1,4})\s*([^=]+?)\s*\1$/.exec(line);
    if (headingMatch) {
      const level = headingMatch[1].length;
      const heading = headingMatch[2].trim().toLowerCase();
      if (!inPortuguese) {
        if (heading === "português" && level <= 2) {
          inPortuguese = true;
          portugueseLevel = level;
          currentPos = null;
        }
        continue;
      }
      if (level <= portugueseLevel) {
        // Reached the next language section
        break;
      }
      currentPos = null;
      if (STOP_HEADINGS.has(heading)) {
        continue;
      }
      for (const [key, label] of POS_HEADINGS.entries()) {
        if (heading.includes(key)) {
          currentPos = label;
          break;
        }
      }
      continue;
    }

    if (!inPortuguese) continue;

    if (!currentPos) continue;
    // Skip headword / grammatical gender / inflection lines and short metadata
    if (line.length < 8) continue;
    if (/^(plural|feminino|masculino|singular|comparativo|superlativo)\b/i.test(line)) continue;
    if (
      line.length < 48 &&
      !/^\d+[.)]\s*/.test(line) &&
      /\b(masculino|feminino|invariável|comum aos dois|transitivo|intransitivo|pronominal)\b/i.test(line)
    ) {
      continue;
    }
    // Skip the syllabified headword line ("bo.ni.to", "ca.sa, feminino")
    if (/^[\p{L}-]+(?:\.[\p{L}-]+)+(?:,|$)/u.test(line)) continue;
    // Skip unnumbered example sentences: pt.wiktionary definitions start lowercase or with "("
    if (/^\p{Lu}/u.test(line)) continue;
    // Strip leading numbering or bullets
    const cleaned = line.replace(/^(?:\d+[.)]\s*|[-*•]\s*)/, "").trim();
    if (cleaned.length < 8) continue;

    results.push({ part_of_speech: currentPos, text: cleaned });
    if (results.length >= 3) break;
  }

  return results;
}

/**
 * Tier 1d (Brazilian / European Portuguese): pt.wiktionary.org MediaWiki Action API.
 */
export async function lookupPtWiktionaryActionApi(
  word: string,
  fetchImpl: typeof fetch = fetch
): Promise<KoreaderEnrichmentResult | null> {
  try {
    const url = new URL("https://pt.wiktionary.org/w/api.php");
    url.searchParams.set("action", "query");
    url.searchParams.set("prop", "extracts");
    url.searchParams.set("explaintext", "1");
    url.searchParams.set("redirects", "1");
    url.searchParams.set("titles", word.toLowerCase());
    url.searchParams.set("format", "json");

    const res = await fetchImpl(url.toString(), {
      method: "GET",
      signal: AbortSignal.timeout(5_000),
      headers: {
        Accept: "application/json",
        "User-Agent": "nook-vocab-app/1.0",
      },
    });
    if (!res.ok) return null;

    const data = (await res.json()) as {
      query?: { pages?: Record<string, { missing?: string; extract?: string }> };
    };
    const pages = data.query?.pages;
    if (!pages) return null;

    for (const page of Object.values(pages)) {
      if ("missing" in page || !page.extract) continue;
      const definitions = parsePtWiktionaryExtract(page.extract);
      if (definitions.length > 0) {
        return {
          definition: definitions[0].text,
          definitions,
          provider: "pt_wiktionary",
        };
      }
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * 2-step enrichment pipeline for a KOReader card:
 * 1. Context-aware OpenRouter lookup first (surface "koreader_definitions")
 *    using word + context.sentence so every card gets the exact sense from the book.
 * 2. Free dictionary fallback ($0) if OpenRouter is unconfigured or unavailable:
 *    - en: Free Dictionary API -> en.wiktionary.org REST
 *    - pt / pt-BR / pt-PT: pt.wiktionary.org Action API (native Portuguese)
 *    - ja: Jisho API (English definitions)
 *    - fr / other: en.wiktionary.org REST (English definitions)
 */
export async function enrichKoreaderCardDefinition(
  params: {
    word: string;
    bcp47: string;
    contextSentence?: string | null;
    book?: string | null;
  },
  deps?: {
    fetchImpl?: typeof fetch;
    aiFallback?: typeof enrichKoreaderDefinitionWithAi;
  }
): Promise<KoreaderEnrichmentResult | null> {
  const fetchImpl = deps?.fetchImpl ?? fetch;
  const aiLookup = deps?.aiFallback ?? enrichKoreaderDefinitionWithAi;
  const cleanWord = params.word.trim();
  if (!cleanWord) return null;

  // Step 1: Context-aware OpenRouter definition (logged under "koreader_definitions")
  try {
    const aiResult = await aiLookup({
      word: cleanWord,
      bcp47: params.bcp47,
      contextSentence: params.contextSentence,
      book: params.book,
    });
    if (aiResult) {
      return {
        ...aiResult,
        provider: "openrouter",
      };
    }
  } catch (err) {
    console.error("[koreader-enrich] OpenRouter lookup failed, falling back to free dictionary:", err);
  }

  // Step 2: Free dictionary fallback
  const base = params.bcp47.toLowerCase().split("-")[0] ?? "en";
  if (base === "en") {
    return (
      (await lookupFreeEnglishDictionary(cleanWord, fetchImpl)) ??
      (await lookupEnglishWiktionary(cleanWord, "en", fetchImpl))
    );
  }
  if (base === "pt") {
    return lookupPtWiktionaryActionApi(cleanWord, fetchImpl);
  }
  if (base === "ja") {
    return lookupJishoDictionary(cleanWord, fetchImpl);
  }
  return lookupEnglishWiktionary(cleanWord, base, fetchImpl);
}
