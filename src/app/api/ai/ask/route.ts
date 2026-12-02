import { NextResponse } from "next/server";
import { z } from "zod";
import { AI_INPUT_LIMITS } from "@/lib/ai/input-limits";
import { askNookTutor } from "@/lib/ai/openrouter";
import { requireAllowedAiUser } from "@/lib/supabase/ai-auth";

const schema = z.object({
  language: z.enum(["JP", "FR", "ALL"]).default("ALL"),
  cardContext: z.string().min(1).max(2500),
  question: z.string().max(AI_INPUT_LIMITS.askQuestionChars).default(""),
  history: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        text: z.string().min(1).max(2000),
      })
    )
    .max(16)
    .default([]),
  weakSpots: z.array(z.string().max(120)).max(15).default([]),
  defaultHint: z.string().max(1000).optional(),
  unlockedBoundary: z.string().max(400).optional(),
  source: z.string().trim().max(200).optional(),
  uiLocale: z.enum(["en", "pt"]).optional(),
});

export async function POST(req: Request) {
  const auth = await requireAllowedAiUser();
  if (!auth.allowed) return auth.response;

  try {
    const body = schema.parse(await req.json());
    const answer = await askNookTutor(body);
    return NextResponse.json({ answer });
  } catch (err) {
    if (err instanceof z.ZodError || err instanceof SyntaxError) {
      return NextResponse.json({ error: "Invalid question payload." }, { status: 400 });
    }
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "AI tutor is temporarily unavailable. Please try again in a moment.",
      },
      { status: 503 }
    );
  }
}
