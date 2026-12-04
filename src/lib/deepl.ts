export interface DeepLTranslationResult {
  title: string;
  blurb: string;
  paragraphs: Array<{ text: string; english: string }>;
}

const MAX_PARAGRAPHS = 12;
const MAX_TOTAL_CHARS = 5_500;

export function getDeepLEndpoint(apiKey: string): string {
  return apiKey.trim().endsWith(":fx")
    ? "https://api-free.deepl.com/v2/translate"
    : "https://api.deepl.com/v2/translate";
}

export function isDeepLConfigured(): boolean {
  return Boolean(process.env.DEEPL_API_KEY?.trim());
}

/**
 * Translate an article title and paragraphs into natural French via DeepL API
 * (500,000 free characters/month on DeepL API Free with keys ending in `:fx`).
 * Preserves each original paragraph as the revealable gloss.
 */
export async function translateArticleToFrenchWithDeepL(params: {
  title?: string;
  body: string;
  apiKey?: string;
}): Promise<DeepLTranslationResult | null> {
  const apiKey = (params.apiKey ?? process.env.DEEPL_API_KEY ?? "").trim();
  if (!apiKey) return null;

  const rawBlocks = params.body
    .replace(/\r\n/g, "\n")
    .trim()
    .split(/\n{2,}/)
    .map((p) => p.replace(/\n+/g, " ").trim())
    .filter(Boolean);

  const sourceParagraphs: string[] = [];
  let charCount = 0;
  for (const block of rawBlocks) {
    if (sourceParagraphs.length >= MAX_PARAGRAPHS) break;
    if (charCount + block.length > MAX_TOTAL_CHARS && sourceParagraphs.length > 0) {
      break;
    }
    sourceParagraphs.push(block);
    charCount += block.length;
  }

  if (sourceParagraphs.length === 0) return null;

  const sourceTitle = (params.title ?? "").trim().slice(0, 200);
  const textsToTranslate = sourceTitle
    ? [sourceTitle, ...sourceParagraphs]
    : [...sourceParagraphs];

  const endpoint = getDeepLEndpoint(apiKey);
  const res = await fetch(endpoint, {
    method: "POST",
    signal: AbortSignal.timeout(20_000),
    headers: {
      Authorization: `DeepL-Auth-Key ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      text: textsToTranslate,
      target_lang: "FR",
    }),
  });

  if (!res.ok) {
    return null;
  }

  const data = (await res.json()) as {
    translations?: Array<{ text?: string }>;
  };
  const translated = Array.isArray(data.translations)
    ? data.translations.map((t) => (typeof t?.text === "string" ? t.text.trim() : ""))
    : [];

  if (translated.length !== textsToTranslate.length) {
    return null;
  }

  const translatedTitle = sourceTitle
    ? translated[0] || sourceTitle
    : translated[0]?.slice(0, 60) || "Article traduit";
  const translatedBody = sourceTitle ? translated.slice(1) : translated;

  const paragraphs = translatedBody
    .map((text, idx) => ({
      text,
      english: sourceParagraphs[idx] ?? "",
    }))
    .filter((p) => p.text.length > 0);

  if (paragraphs.length === 0) return null;

  return {
    title: translatedTitle,
    blurb: "",
    paragraphs,
  };
}

/**
 * Translate a single word or short phrase with optional sentence context via DeepL.
 */
export async function translateWordWithDeepL(params: {
  text: string;
  sourceLang: "FR" | "JA" | "EN";
  targetLang: "EN-US" | "PT-BR" | "FR";
  context?: string;
  apiKey?: string;
}): Promise<string | null> {
  const apiKey = (params.apiKey ?? process.env.DEEPL_API_KEY ?? "").trim();
  const cleanText = params.text.trim();
  if (!apiKey || !cleanText) return null;

  const endpoint = getDeepLEndpoint(apiKey);
  const res = await fetch(endpoint, {
    method: "POST",
    signal: AbortSignal.timeout(8_000),
    headers: {
      Authorization: `DeepL-Auth-Key ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      text: [cleanText],
      source_lang: params.sourceLang,
      target_lang: params.targetLang,
      ...(params.context?.trim()
        ? { context: params.context.trim().slice(0, 400) }
        : {}),
    }),
  });

  if (!res.ok) return null;
  const data = (await res.json()) as {
    translations?: Array<{ text?: string }>;
  };
  const out = data.translations?.[0]?.text?.trim();
  return out || null;
}

