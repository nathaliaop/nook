import { NextResponse } from "next/server";
import { z } from "zod";
import { askNookTutor } from "@/lib/ai/openrouter";
import { requireAllowedAiUser } from "@/lib/supabase/ai-auth";

const schema = z.object({
  language: z.enum(["JP", "FR"]),
  cardContext: z.string(),
  question: z.string().default(""),
  weakSpots: z.array(z.string()).default([]),
  defaultHint: z.string().optional(),
  unlockedBoundary: z.string().max(300).optional(),
});

export async function POST(req: Request) {
  const auth = await requireAllowedAiUser();
  if (!auth.allowed) return auth.response;

  try {
    const body = schema.parse(await req.json());
    const answer = await askNookTutor(body);
    return NextResponse.json({ answer });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Invalid request" },
      { status: 400 }
    );
  }
}
