import { NextResponse } from "next/server";
import { z } from "zod";
import {
  defineWordInContext,
  translateHighlightSelection,
} from "@/lib/ai/openrouter";
import { requireAllowedAiUser } from "@/lib/supabase/ai-auth";
import { normalizeCardDefinition } from "@/lib/typography";

const schema = z.object({
  word: z.string().trim().min(1).max(420),
  language: z.enum(["JP", "FR"]),
  contextSentence: z
    .string()
    .max(8_000)
    .transform((s) => s.slice(0, 420))
    .optional(),
  isSelection: z.boolean().optional(),
  uiLocale: z.enum(["en", "pt"]).optional(),
});

interface JishoResponse {
  data?: Array<{
    jlpt?: string[];
    japanese?: Array<{ word?: string; reading?: string }>;
    senses?: Array<{ english_definitions?: string[] }>;
  }>;
}

function isPhraseOrSentence(text: string): boolean {
  return (
    text.length > 20 ||
    /\s/.test(text) ||
    /[。、！？.,!?]/.test(text)
  );
}

async function lookupJisho(
  word: string
): Promise<{ reading?: string; meaning: string; level?: string } | null> {
  try {
    const url = `https://jisho.org/api/v1/search/words?keyword=${encodeURIComponent(word)}`;
    const res = await fetch(url, {
      method: "GET",
      signal: AbortSignal.timeout(6_000),
      // jisho.org answers 403 to Node's default "node" User-Agent
      headers: { Accept: "application/json", "User-Agent": "nook-vocab-app/1.0" },
    });
    if (!res.ok) return null;
    const data = (await res.json()) as JishoResponse;
    const first = data.data?.[0];
    if (!first) return null;

    const reading = first.japanese?.[0]?.reading?.trim() || undefined;
    const jlptRaw = first.jlpt?.find((tag) => /^jlpt-n[1-5]$/i.test(tag));
    const level = jlptRaw ? jlptRaw.replace(/^jlpt-/i, "").toUpperCase() : undefined;
    const defs = (first.senses ?? [])
      .slice(0, 2)
      .flatMap((s) => (s.english_definitions ?? []).slice(0, 2))
      .filter(Boolean)
      .slice(0, 3);

    if (defs.length === 0) return null;
    const meaning = normalizeCardDefinition(defs.join(", "));
    if (!meaning) return null;
    return { reading, meaning, ...(level ? { level } : {}) };
  } catch {
    return null;
  }
}

const MYMEMORY_ERROR_BANNER_RE =
  /^(?:MYMEMORY WARNING|QUERY LENGTH LIMIT EXCEEDED|INVALID LANGUAGE PAIR|PLEASE SELECT TWO DISTINCT LANGUAGES)\b/i;

function truncateUtf8Bytes(input: string, maxBytes: number): string {
  const encoder = new TextEncoder();
  if (encoder.encode(input).length <= maxBytes) return input;
  let out = "";
  let bytes = 0;
  for (const ch of input) {
    const len = encoder.encode(ch).length;
    if (bytes + len > maxBytes) break;
    out += ch;
    bytes += len;
  }
  return out.trim();
}

async function lookupMyMemory(
  text: string,
  sourceLang: "fr" | "ja",
  targetLang: "en" | "pt-BR"
): Promise<string | null> {
  try {
    const query = truncateUtf8Bytes(text.trim().slice(0, 420), 480);
    if (!query) return null;
    const url = new URL("https://api.mymemory.translated.net/get");
    url.searchParams.set("q", query);
    url.searchParams.set("langpair", `${sourceLang}|${targetLang}`);
    const res = await fetch(url.toString(), {
      method: "GET",
      signal: AbortSignal.timeout(6_000),
      headers: { Accept: "application/json" },
    });
    if (!res.ok) return null;
    const data = (await res.json()) as {
      responseStatus?: number | string;
      quotaFinished?: boolean;
      responseData?: { translatedText?: string };
    };
    if (data.quotaFinished) return null;
    if (data.responseStatus !== undefined && Number(data.responseStatus) !== 200) {
      return null;
    }
    const rawTranslated = data.responseData?.translatedText;
    if (typeof rawTranslated !== "string") return null;
    const translated = normalizeCardDefinition(rawTranslated);
    if (!translated || MYMEMORY_ERROR_BANNER_RE.test(translated)) return null;
    const translatedLower = translated.toLowerCase();
    if (
      translatedLower === query.toLowerCase() ||
      translatedLower === normalizeCardDefinition(query).toLowerCase() ||
      translatedLower === text.trim().toLowerCase()
    ) {
      return null;
    }
    return translated;
  } catch {
    return null;
  }
}

export async function POST(req: Request) {
  let rawBody: unknown;
  try {
    rawBody = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const rawIsPt =
    typeof rawBody === "object" &&
    rawBody !== null &&
    "uiLocale" in rawBody &&
    (rawBody as { uiLocale?: unknown }).uiLocale === "pt";
  const parsed = schema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      { error: rawIsPt ? "Solicitação de consulta inválida." : "Invalid lookup request." },
      { status: 400 }
    );
  }

  const { word, language, contextSentence, isSelection, uiLocale } = parsed.data;
  const isPt = uiLocale === "pt";
  const cleanWord = word.trim();
  const cleanContext = contextSentence?.trim() || undefined;
  const phraseMode = isPhraseOrSentence(cleanWord);

  const PLACEHOLDER_MEANINGS = new Set([
    "no definition found.",
    "sem definição encontrada.",
  ]);
  let aiAttempted = false;
  let jishoAttempted = false;

  // Whenever sentence context is available (both single-tap words and highlighted selections),
  // prefer context-aware AI translation first so multi-sense words and grammar suffixes match
  // the sentence cleanly, falling back to free dictionaries if AI is unavailable.
  if (cleanContext) {
    aiAttempted = true;
    try {
      const auth = await requireAllowedAiUser(uiLocale);
      if (auth.allowed) {
        const isSingleWord = !isSelection && !phraseMode;
        if (isSingleWord) {
          const def = await defineWordInContext({
            language,
            word: cleanWord,
            sentence: cleanContext,
            uiLocale,
          });
          const cleanedMeaning = normalizeCardDefinition(def.meaning ?? "");
          if (cleanedMeaning && !PLACEHOLDER_MEANINGS.has(cleanedMeaning.toLowerCase())) {
            return NextResponse.json({
              word: cleanWord,
              baseWord: def.baseWord || cleanWord,
              reading: def.reading || undefined,
              meaning: cleanedMeaning,
              ...(def.level ? { level: def.level } : {}),
            });
          }
        } else {
          const aiTranslation = await translateHighlightSelection({
            text: cleanWord,
            language,
            contextSentence: cleanContext,
            isSingleWord: false,
            uiLocale,
          });
          const cleanedTranslation = aiTranslation ? normalizeCardDefinition(aiTranslation) : "";
          if (cleanedTranslation) {
            return NextResponse.json({
              word: cleanWord,
              meaning: cleanedTranslation,
            });
          }
        }
      }
    } catch {
      // Fall through to free providers
    }
  }

  if (language === "JP") {
    // Short single JP word in English: try free Jisho.org dictionary first
    if (!phraseMode && !isPt) {
      jishoAttempted = true;
      const jisho = await lookupJisho(cleanWord);
      if (jisho?.meaning) {
        return NextResponse.json({
          word: cleanWord,
          reading: jisho.reading,
          meaning: jisho.meaning,
          ...(jisho.level ? { level: jisho.level } : {}),
        });
      }
    }

    // Highlighted JP phrase/sentence (or PT): OpenRouter fast model (~$0.0001)
    if (!aiAttempted) {
      try {
        const auth = await requireAllowedAiUser(uiLocale);
        if (auth.allowed) {
          const aiTranslation = await translateHighlightSelection({
            text: cleanWord,
            language: "JP",
            contextSentence: cleanContext,
            uiLocale,
          });
          const cleanedTranslation = aiTranslation ? normalizeCardDefinition(aiTranslation) : "";
          if (cleanedTranslation) {
            return NextResponse.json({
              word: cleanWord,
              meaning: cleanedTranslation,
            });
          }
        }
      } catch {
        // Fall through to free providers
      }
    }

    const jpMyMemory = await lookupMyMemory(
      cleanWord,
      "ja",
      isPt ? "pt-BR" : "en"
    );
    if (jpMyMemory) {
      return NextResponse.json({ word: cleanWord, meaning: jpMyMemory });
    }

    if (!phraseMode && !jishoAttempted) {
      const jisho = await lookupJisho(cleanWord);
      if (jisho?.meaning) {
        return NextResponse.json({
          word: cleanWord,
          reading: jisho.reading,
          meaning: jisho.meaning,
          ...(jisho.level ? { level: jisho.level } : {}),
        });
      }
    }
  } else {
    // French: free MyMemory first, then OpenRouter fast model fallback
    const frMyMemory = await lookupMyMemory(
      cleanWord,
      "fr",
      isPt ? "pt-BR" : "en"
    );
    if (frMyMemory) {
      return NextResponse.json({ word: cleanWord, meaning: frMyMemory });
    }

    if (!aiAttempted) {
      try {
        const auth = await requireAllowedAiUser(uiLocale);
        if (auth.allowed) {
          const aiTranslation = await translateHighlightSelection({
            text: cleanWord,
            language: "FR",
            contextSentence: cleanContext,
            uiLocale,
          });
          const cleanedTranslation = aiTranslation ? normalizeCardDefinition(aiTranslation) : "";
          if (cleanedTranslation) {
            return NextResponse.json({ word: cleanWord, meaning: cleanedTranslation });
          }
        }
      } catch {
        // Fall through to 404
      }
    }
  }

  return NextResponse.json(
    {
      error: isPt
        ? "Não foi possível traduzir este trecho agora."
        : "Could not translate this selection right now.",
    },
    { status: 404 }
  );
}
