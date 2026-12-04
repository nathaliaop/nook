import { NextResponse } from "next/server";
import { z } from "zod";
import { translateWordWithDeepL } from "@/lib/deepl";

const schema = z.object({
  word: z.string().min(1).max(60),
  language: z.enum(["JP", "FR"]),
  reading: z.string().max(60).optional(),
  contextSentence: z.string().max(400).optional(),
  uiLocale: z.enum(["en", "pt"]).optional(),
});

interface JishoResponse {
  data?: Array<{
    japanese?: Array<{ word?: string; reading?: string }>;
    senses?: Array<{ english_definitions?: string[] }>;
  }>;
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
  word: string,
  sourceLang: "fr" | "ja",
  targetLang: "en" | "pt-BR"
): Promise<string | null> {
  try {
    const url = new URL("https://api.mymemory.translated.net/get");
    url.searchParams.set("q", word);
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
    if (translated.toLowerCase() === word.trim().toLowerCase()) return null;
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

    // If PT failed to translate Jisho's English meaning, still return Jisho's English definition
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
