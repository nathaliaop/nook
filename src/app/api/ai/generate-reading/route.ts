import { NextResponse } from "next/server";
import { z } from "zod";
import { AI_INPUT_LIMITS } from "@/lib/ai/input-limits";
import { generateCustomReading } from "@/lib/ai/openrouter";
import { requireAllowedAiUser } from "@/lib/supabase/ai-auth";

const schema = z.object({
  language: z.enum(["JP", "FR"]),
  genre: z.string().min(2).max(80),
  topic: z.string().max(AI_INPUT_LIMITS.readingTopicChars).optional(),
  unlockedBoundary: z.string().max(300).optional(),
  weakSpots: z.array(z.string().max(60)).max(6).optional(),
  uiLocale: z.enum(["en", "pt"]).optional(),
});

export async function POST(req: Request) {
  const auth = await requireAllowedAiUser();
  if (!auth.allowed) return auth.response;

  try {
    const body = schema.parse(await req.json());
    const story = await generateCustomReading(body);
    return NextResponse.json(story);
  } catch (err) {
    if (err instanceof z.ZodError || err instanceof SyntaxError) {
      return NextResponse.json({ error: "Invalid reading request." }, { status: 400 });
    }
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Unable to generate a story right now. Please try again in a moment.",
      },
      { status: 503 }
    );
  }
}
