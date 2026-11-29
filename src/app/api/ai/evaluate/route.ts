import { NextResponse } from "next/server";
import { z } from "zod";
import { evaluateProductionAnswer } from "@/lib/ai/openrouter";
import { requireAllowedAiUser } from "@/lib/supabase/ai-auth";

const schema = z.object({
  language: z.enum(["JP", "FR"]),
  cue: z.string().min(1),
  userAnswer: z.string(),
  sampleAnswer: z.string(),
  requiredKeywords: z.array(z.string()).default([]),
  explanation: z.string().default(""),
});

export async function POST(req: Request) {
  const auth = await requireAllowedAiUser();
  if (!auth.allowed) return auth.response;

  try {
    const body = schema.parse(await req.json());
    const result = await evaluateProductionAnswer(body);
    return NextResponse.json(result);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Invalid request" },
      { status: 400 }
    );
  }
}
