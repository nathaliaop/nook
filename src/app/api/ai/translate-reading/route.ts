import { NextResponse } from "next/server";
import { z } from "zod";
import { AiUpstreamError, translateReadingArticle } from "@/lib/ai/openrouter";
import { extractUiLocale, requireAllowedAiUser } from "@/lib/supabase/ai-auth";

export const maxDuration = 120;

const schema = z.object({
  targetLanguage: z.enum(["JP", "FR"]),
  title: z.string().max(240).optional(),
  body: z.string().min(20).max(8_000),
  unlockedBoundary: z.string().max(300).optional(),
  uiLocale: z.enum(["en", "pt"]).optional(),
});

export async function POST(req: Request) {
  let rawBody: unknown;
  let syntaxError = false;
  try {
    rawBody = await req.json();
  } catch {
    syntaxError = true;
  }
  const uiLocale = extractUiLocale(rawBody);
  const isPt = uiLocale === "pt";

  const auth = await requireAllowedAiUser(uiLocale);
  if (!auth.allowed) return auth.response;

  try {
    if (syntaxError) {
      return NextResponse.json(
        { error: isPt ? "Pedido de tradução inválido." : "Invalid translation request." },
        { status: 400 }
      );
    }
    const body = schema.parse(rawBody);
    const translated = await translateReadingArticle(body);
    return NextResponse.json(translated);
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json(
        { error: isPt ? "Pedido de tradução inválido." : "Invalid translation request." },
        { status: 400 }
      );
    }
    return NextResponse.json(
      {
        error:
          err instanceof AiUpstreamError
            ? err.message
            : isPt
              ? "Não foi possível traduzir o artigo agora. Tente novamente em instantes."
              : "Unable to translate that article right now. Please try again in a moment.",
      },
      { status: 503 }
    );
  }
}
