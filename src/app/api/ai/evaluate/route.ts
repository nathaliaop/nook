import { NextResponse } from "next/server";
import { z } from "zod";
import { AI_INPUT_LIMITS } from "@/lib/ai/input-limits";
import { evaluateProductionAnswer } from "@/lib/ai/openrouter";
import { requireAllowedAiUser } from "@/lib/supabase/ai-auth";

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
  const auth = await requireAllowedAiUser();
  if (!auth.allowed) return auth.response;

  try {
    const body = schema.parse(await req.json());
    const result = await evaluateProductionAnswer(body);
    return NextResponse.json(result);
  } catch (err) {
    if (err instanceof z.ZodError || err instanceof SyntaxError) {
      return NextResponse.json({ error: "Invalid answer payload." }, { status: 400 });
    }
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "AI grading is temporarily unavailable. Please tap Retry.",
      },
      { status: 503 }
    );
  }
}
