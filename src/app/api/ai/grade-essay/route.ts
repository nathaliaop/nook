import { NextResponse } from "next/server";
import { z } from "zod";
import { gradeWeeklyComposition } from "@/lib/ai/openrouter";
import { requireAllowedAiUser } from "@/lib/supabase/ai-auth";

const schema = z.object({
  language: z.enum(["JP", "FR"]),
  prompt: z.string().min(1).max(2000),
  essayText: z.string().min(1).max(12_000),
  studiedKanji: z.array(z.string().max(4)).max(1000).optional(),
  studiedKanjiUnitCodes: z.record(z.string().max(4), z.string().max(32)).optional(),
  unlockedBoundary: z.string().max(300).optional(),
  uiLocale: z.enum(["en", "pt"]).optional(),
});

export async function POST(req: Request) {
  const auth = await requireAllowedAiUser();
  if (!auth.allowed) return auth.response;

  try {
    const body = schema.parse(await req.json());
    const grading = await gradeWeeklyComposition(body);
    return NextResponse.json(grading);
  } catch (err) {
    if (err instanceof z.ZodError || err instanceof SyntaxError) {
      return NextResponse.json({ error: "Invalid essay payload." }, { status: 400 });
    }
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "AI essay grading is temporarily unavailable — your draft and credit are safe, please try again.",
      },
      { status: 503 }
    );
  }
}
