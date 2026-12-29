import { NextResponse } from "next/server";
import { z } from "zod";
import { AiUpstreamError, evaluateSpokenAudio } from "@/lib/ai/openrouter";
import { extractUiLocale, requireAllowedAiUser } from "@/lib/supabase/ai-auth";

export const maxDuration = 60;

const payloadSchema = z.object({
  language: z.enum(["JP", "FR"]),
  targetText: z.string().min(1).max(400),
  cue: z.string().max(400).optional(),
  englishGloss: z.string().max(400).optional(),
  acceptedKeywords: z.array(z.string().max(100)).max(20).optional(),
  audioBase64Wav: z.string().min(100).max(4_000_000),
  recallMode: z.boolean().optional(),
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
        { error: isPt ? "Dados de áudio inválidos." : "Invalid audio payload." },
        { status: 400 }
      );
    }
    const body = payloadSchema.parse(rawBody);
    const result = await evaluateSpokenAudio({
      language: body.language,
      targetText: body.targetText,
      cue: body.cue,
      englishGloss: body.englishGloss,
      acceptedKeywords: body.acceptedKeywords,
      audioBase64Wav: body.audioBase64Wav,
      recallMode: body.recallMode,
      uiLocale: body.uiLocale,
    });
    return NextResponse.json(result);
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json(
        { error: isPt ? "Dados de áudio inválidos." : "Invalid audio payload." },
        { status: 400 }
      );
    }
    return NextResponse.json(
      {
        error:
          err instanceof AiUpstreamError
            ? err.message
            : isPt
              ? "Não foi possível avaliar sua fala agora. Tente novamente."
              : "Unable to evaluate spoken audio right now. Please try again.",
      },
      { status: 503 }
    );
  }
}
