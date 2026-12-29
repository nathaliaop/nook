import { NextResponse } from "next/server";
import { z } from "zod";
import { AI_INPUT_LIMITS } from "@/lib/ai/input-limits";
import { AiUpstreamError, generateCustomReading } from "@/lib/ai/openrouter";
import { extractUiLocale, requireAllowedAiUser } from "@/lib/supabase/ai-auth";

export const maxDuration = 120;

const schema = z.object({
  language: z.enum(["JP", "FR"]),
  genre: z.string().min(2).max(80),
  topic: z.string().max(AI_INPUT_LIMITS.readingTopicChars).optional(),
  unlockedBoundary: z.string().max(300).optional(),
  weakSpots: z.array(z.string().max(60)).max(6).optional(),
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
        { error: isPt ? "Pedido de leitura inválido." : "Invalid reading request." },
        { status: 400 }
      );
    }
    const body = schema.parse(rawBody);
    const story = await generateCustomReading(body);
    return NextResponse.json(story);
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json(
        { error: isPt ? "Pedido de leitura inválido." : "Invalid reading request." },
        { status: 400 }
      );
    }
    return NextResponse.json(
      {
        error:
          err instanceof AiUpstreamError
            ? err.message
            : isPt
              ? "Não foi possível gerar uma leitura agora. Tente novamente em instantes."
              : "Unable to generate a story right now. Please try again in a moment.",
      },
      { status: 503 }
    );
  }
}
