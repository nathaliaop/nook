import { NextResponse } from "next/server";
import { z } from "zod";
import { evaluateSpokenAudio } from "@/lib/ai/openrouter";
import { requireAllowedAiUser } from "@/lib/supabase/ai-auth";

const payloadSchema = z.object({
  language: z.enum(["JP", "FR"]),
  targetText: z.string().min(1).max(400),
  englishGloss: z.string().max(400).optional(),
  acceptedKeywords: z.array(z.string().max(100)).max(20).optional(),
  audioBase64Wav: z.string().min(100).max(4_000_000),
});

export async function POST(req: Request) {
  const auth = await requireAllowedAiUser();
  if (!auth.allowed) return auth.response;

  try {
    const body = payloadSchema.parse(await req.json());
    const result = await evaluateSpokenAudio({
      language: body.language,
      targetText: body.targetText,
      englishGloss: body.englishGloss,
      acceptedKeywords: body.acceptedKeywords,
      audioBase64Wav: body.audioBase64Wav,
    });
    return NextResponse.json(result);
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Unable to evaluate spoken audio right now.",
      },
      { status: 400 }
    );
  }
}
