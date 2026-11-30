import { NextResponse } from "next/server";
import { z } from "zod";
import { askNookTutor } from "@/lib/ai/openrouter";
import { requireAllowedAiUser } from "@/lib/supabase/ai-auth";

const schema = z.object({
  language: z.enum(["JP", "FR"]),
  cardContext: z.string().min(1).max(2000),
  question: z.string().max(1000).default(""),
  weakSpots: z.array(z.string().max(120)).max(15).default([]),
  defaultHint: z.string().max(1000).optional(),
  unlockedBoundary: z.string().max(300).optional(),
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
            : "AI tutor is temporarily unavailable — please try again in a moment.",
      },
      { status: 503 }
    );
  }
}
