import { enrichKoreaderDefinitionWithAi } from "@/lib/ai/openrouter";

export interface KoreaderDefinitionEntry {
  part_of_speech: string | null;
  text: string;
}

export interface KoreaderEnrichmentResult {
  definition: string;
  definitions: KoreaderDefinitionEntry[];
  phonetic: string | null;
  provider: "free_dictionary" | "jisho" | "en_wiktionary" | "pt_wiktionary" | "openrouter";
}

function stripHtmlTags(raw: string): string {
  return raw
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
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
      phonetic?: string;
      phonetics?: Array<{ text?: string }>;
      meanings?: Array<{
        partOfSpeech?: string;
        definitions?: Array<{ definition?: string }>;
      }>;
    }>;
    const entry = Array.isArray(data) ? data[0] : null;
    if (!entry) return null;

    const phonetic =
      entry.phonetic?.trim() ||
      entry.phonetics?.find((p) => p.text?.trim())?.text?.trim() ||
      null;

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
      phonetic,
      provider: "free_dictionary",
    };
  } catch {
    return null;
  }
}

/**
 * Tier 1b (Japanese): Jisho API (English definitions + hiragana reading).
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
      headers: { Accept: "application/json" },
    });
    if (!res.ok) return null;

    const data = (await res.json()) as {
      data?: Array<{
        japanese?: Array<{ word?: string; reading?: string }>;
        senses?: Array<{
          parts_of_speech?: string[];
          english_definitions?: string[];
        }>;
      }>;
    };
    const first = data.data?.[0];
    if (!first) return null;

    const reading = first.japanese?.[0]?.reading?.trim() || null;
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
      phonetic: reading,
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
  try {
    const url = `https://en.wiktionary.org/api/rest_v1/page/definition/${encodeURIComponent(word)}`;
    const res = await fetchImpl(url, {
      method: "GET",
      signal: AbortSignal.timeout(5_000),
      headers: {
        Accept: "application/json",
        "User-Agent": "nook-vocab-app/1.0",
      },
    });
    if (!res.ok) return null;

    const data = (await res.json()) as Record<
      string,
      Array<{
        partOfSpeech?: string;
        definitions?: Array<{ definition?: string }>;
      }>
    >;
    const sections = data[sectionLang.toLowerCase()];
    if (!Array.isArray(sections) || sections.length === 0) return null;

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

    if (definitions.length === 0) return null;
    return {
      definition: definitions[0].text,
      definitions,
      phonetic: null,
      provider: "en_wiktionary",
    };
  } catch {
    return null;
  }
}

/**
 * Parse concise Portuguese definitions from a pt.wiktionary.org plain-text extract.
 */
export function parsePtWiktionaryExtract(extract: string): KoreaderDefinitionEntry[] {
  const lines = extract.replace(/\r\n/g, "\n").split("\n");
  let inPortuguese = false;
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

    // Top-level language heading: "== Português =="
    const langMatch = /^==\s*([^=]+?)\s*==$/.exec(line);
    if (langMatch) {
      const heading = langMatch[1].trim().toLowerCase();
      if (heading === "português") {
        inPortuguese = true;
        currentPos = null;
        continue;
      }
      if (inPortuguese) {
        // Reached the next language section
        break;
      }
      continue;
    }

    if (!inPortuguese) continue;

    // Subheading: "=== Substantivo ===" or "=== Sinônimos ==="
    const subMatch = /^={3,4}\s*([^=]+?)\s*={3,4}$/.exec(line);
    if (subMatch) {
      const heading = subMatch[1].trim().toLowerCase();
      if (STOP_HEADINGS.has(heading)) {
        currentPos = null;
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
          phonetic: null,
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
 * 1. Free dictionary API first ($0):
 *    - en: Free Dictionary API -> en.wiktionary.org REST
 *    - pt / pt-BR / pt-PT: pt.wiktionary.org Action API (native Portuguese)
 *    - ja: Jisho API (reading + English definitions)
 *    - fr / other: en.wiktionary.org REST (English definitions)
 * 2. OpenRouter fallback (surface "koreader_definitions") only when Step 1 finds nothing.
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
  const aiFallback = deps?.aiFallback ?? enrichKoreaderDefinitionWithAi;
  const cleanWord = params.word.trim();
  if (!cleanWord) return null;

  const base = params.bcp47.toLowerCase().split("-")[0] ?? "en";

  // Step 1: Free dictionary lookup
  let freeResult: KoreaderEnrichmentResult | null = null;
  if (base === "en") {
    freeResult =
      (await lookupFreeEnglishDictionary(cleanWord, fetchImpl)) ??
      (await lookupEnglishWiktionary(cleanWord, "en", fetchImpl));
  } else if (base === "pt") {
    freeResult = await lookupPtWiktionaryActionApi(cleanWord, fetchImpl);
  } else if (base === "ja") {
    freeResult = await lookupJishoDictionary(cleanWord, fetchImpl);
  } else {
    freeResult = await lookupEnglishWiktionary(cleanWord, base, fetchImpl);
  }

  if (freeResult) {
    return freeResult;
  }

  // Step 2: Context-aware OpenRouter fallback (logged under "koreader_definitions")
  try {
    const aiResult = await aiFallback({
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
    console.error("[koreader-enrich] OpenRouter fallback failed:", err);
  }

  return null;
}
