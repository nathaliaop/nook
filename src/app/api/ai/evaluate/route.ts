import { NextResponse } from "next/server";
import { z } from "zod";
import { AI_INPUT_LIMITS } from "@/lib/ai/input-limits";
import { AiUpstreamError, evaluateProductionAnswer } from "@/lib/ai/openrouter";
import { extractUiLocale, requireAllowedAiUser } from "@/lib/supabase/ai-auth";

export const maxDuration = 60;

const schema = z.object({
  language: z.enum(["JP", "FR"]),
  exerciseType: z.enum(["transform", "produce"]).optional(),
  cue: z.string().min(1).max(600),
  userAnswer: z.string().max(AI_INPUT_LIMITS.exerciseAnswerChars),
  sampleAnswer: z.string().max(600),
  requiredKeywords: z.array(z.string().max(100)).max(20).default([]),
  explanation: z.string().max(1000).default(""),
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
        { error: isPt ? "Dados da resposta inválidos." : "Invalid answer payload." },
        { status: 400 }
      );
    }
    const body = schema.parse(rawBody);
    const result = await evaluateProductionAnswer(body);
    return NextResponse.json(result);
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json(
        { error: isPt ? "Dados da resposta inválidos." : "Invalid answer payload." },
        { status: 400 }
      );
    }
    return NextResponse.json(
      {
        error:
          err instanceof AiUpstreamError
            ? err.message
            : isPt
              ? "Não foi possível verificar sua resposta agora. Tente novamente."
              : "AI grading is temporarily unavailable. Please try again.",
      },
      { status: 503 }
    );
  }
}
