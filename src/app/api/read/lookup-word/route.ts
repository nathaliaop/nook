import { NextResponse } from "next/server";
import { z } from "zod";
import { translateHighlightSelection } from "@/lib/ai/openrouter";
import { translateWordWithDeepL } from "@/lib/deepl";
import { requireAllowedAiUser } from "@/lib/supabase/ai-auth";

const schema = z.object({
  word: z.string().min(1).max(420),
  language: z.enum(["JP", "FR"]),
  reading: z.string().max(120).optional(),
  contextSentence: z.string().max(420).optional(),
  uiLocale: z.enum(["en", "pt"]).optional(),
});

interface JishoResponse {
  data?: Array<{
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
): Promise<{ reading?: string; meaning: string } | null> {
  try {
    const url = `https://jisho.org/api/v1/search/words?keyword=${encodeURIComponent(word)}`;
    const res = await fetch(url, {
      method: "GET",
      signal: AbortSignal.timeout(6_000),
      headers: { Accept: "application/json" },
    });
    if (!res.ok) return null;
    const data = (await res.json()) as JishoResponse;
    const first = data.data?.[0];
    if (!first) return null;

    const reading = first.japanese?.[0]?.reading?.trim() || undefined;
    const defs = (first.senses ?? [])
      .slice(0, 2)
      .flatMap((s) => (s.english_definitions ?? []).slice(0, 2))
      .filter(Boolean)
      .slice(0, 3);

    if (defs.length === 0) return null;
    return { reading, meaning: defs.join(", ") };
  } catch {
    return null;
  }
}

async function lookupMyMemory(
  text: string,
  sourceLang: "fr" | "ja",
  targetLang: "en" | "pt-BR"
): Promise<string | null> {
  try {
    const url = new URL("https://api.mymemory.translated.net/get");
    url.searchParams.set("q", text.slice(0, 420));
    url.searchParams.set("langpair", `${sourceLang}|${targetLang}`);
    const res = await fetch(url.toString(), {
      method: "GET",
      signal: AbortSignal.timeout(6_000),
      headers: { Accept: "application/json" },
    });
    if (!res.ok) return null;
    const data = (await res.json()) as {
      responseData?: { translatedText?: string };
    };
    const translated = data.responseData?.translatedText?.trim();
    if (!translated) return null;
    if (translated.toLowerCase() === text.trim().toLowerCase()) return null;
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

  const parsed = schema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid lookup request." }, { status: 400 });
  }

  const { word, language, reading: readingHint, contextSentence, uiLocale } = parsed.data;
  const isPt = uiLocale === "pt";
  const cleanWord = word.trim();
  const deeplTarget = isPt ? "PT-BR" : "EN-US";
  const phraseMode = isPhraseOrSentence(cleanWord);

  // Highlighted phrase or full sentence:
  // - JP: OpenRouter fast model (~$0.0001/sentence) for natural grammar, with DeepL/MyMemory fallback
  // - FR: DeepL Free -> MyMemory ($0) -> OpenRouter fast model fallback
  if (phraseMode) {
    if (language === "JP") {
      try {
        const auth = await requireAllowedAiUser(uiLocale);
        if (auth.allowed) {
          const aiTranslation = await translateHighlightSelection({
            text: cleanWord,
            language: "JP",
            uiLocale,
          });
          if (aiTranslation) {
            return NextResponse.json({
              word: cleanWord,
              meaning: aiTranslation,
            });
          }
        }
      } catch {
        // Fall through to free providers
      }

      const jpDeepL = await translateWordWithDeepL({
        text: cleanWord,
        sourceLang: "JA",
        targetLang: deeplTarget,
      }).catch(() => null);
      if (jpDeepL) {
        return NextResponse.json({ word: cleanWord, meaning: jpDeepL });
      }

      const jpMyMemory = await lookupMyMemory(
        cleanWord,
        "ja",
        isPt ? "pt-BR" : "en"
      );
      if (jpMyMemory) {
        return NextResponse.json({ word: cleanWord, meaning: jpMyMemory });
      }
    } else {
      const frDeepL = await translateWordWithDeepL({
        text: cleanWord,
        sourceLang: "FR",
        targetLang: deeplTarget,
      }).catch(() => null);
      if (frDeepL) {
        return NextResponse.json({ word: cleanWord, meaning: frDeepL });
      }

      const frMyMemory = await lookupMyMemory(
        cleanWord,
        "fr",
        isPt ? "pt-BR" : "en"
      );
      if (frMyMemory) {
        return NextResponse.json({ word: cleanWord, meaning: frMyMemory });
      }

      try {
        const auth = await requireAllowedAiUser(uiLocale);
        if (auth.allowed) {
          const aiTranslation = await translateHighlightSelection({
            text: cleanWord,
            language: "FR",
            uiLocale,
          });
          if (aiTranslation) {
            return NextResponse.json({ word: cleanWord, meaning: aiTranslation });
          }
        }
      } catch {
        // Fall through to 404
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

  // Single-word lookup (100% free via Jisho.org, DeepL Free, and MyMemory)
  if (language === "JP") {
    const jisho = await lookupJisho(cleanWord);
    const resolvedReading = readingHint?.trim() || jisho?.reading;

    if (jisho?.meaning) {
      if (isPt) {
        const ptFromDeepL = await translateWordWithDeepL({
          text: jisho.meaning,
          sourceLang: "EN",
          targetLang: "PT-BR",
        }).catch(() => null);
        if (ptFromDeepL) {
          return NextResponse.json({
            word: cleanWord,
            reading: resolvedReading,
            meaning: ptFromDeepL,
          });
        }
      } else {
        return NextResponse.json({
          word: cleanWord,
          reading: resolvedReading,
          meaning: jisho.meaning,
        });
      }
    }

    const jpDeepL = await translateWordWithDeepL({
      text: cleanWord,
      sourceLang: "JA",
      targetLang: deeplTarget,
      context: contextSentence,
    }).catch(() => null);
    if (jpDeepL) {
      return NextResponse.json({
        word: cleanWord,
        reading: resolvedReading,
        meaning: jpDeepL,
      });
    }

    const jpMyMemory = await lookupMyMemory(
      cleanWord,
      "ja",
      isPt ? "pt-BR" : "en"
    );
    if (jpMyMemory) {
      return NextResponse.json({
        word: cleanWord,
        reading: resolvedReading,
        meaning: jpMyMemory,
      });
    }

    if (jisho?.meaning) {
      return NextResponse.json({
        word: cleanWord,
        reading: resolvedReading,
        meaning: jisho.meaning,
      });
    }
  } else {
    const frDeepL = await translateWordWithDeepL({
      text: cleanWord,
      sourceLang: "FR",
      targetLang: deeplTarget,
      context: contextSentence,
    }).catch(() => null);
    if (frDeepL) {
      return NextResponse.json({
        word: cleanWord,
        meaning: frDeepL,
      });
    }

    const frMyMemory = await lookupMyMemory(
      cleanWord,
      "fr",
      isPt ? "pt-BR" : "en"
    );
    if (frMyMemory) {
      return NextResponse.json({
        word: cleanWord,
        meaning: frMyMemory,
      });
    }
  }

  return NextResponse.json(
    {
      error: isPt
        ? "Não foi possível traduzir esta palavra agora."
        : "Could not translate this word right now.",
    },
    { status: 404 }
  );
}
