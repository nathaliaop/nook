import { NextResponse } from "next/server";
import { z } from "zod";
import { AiUpstreamError, gradeVoiceMonologue } from "@/lib/ai/openrouter";
import { extractUiLocale, requireAllowedAiUser } from "@/lib/supabase/ai-auth";

export const maxDuration = 180;

const clipSchema = z.object({
  prompt: z.string().min(1).max(400),
  audioBase64Wav: z.string().min(100).max(4_300_000),
  durationSec: z.number().min(0).max(260).optional(),
});

const payloadSchema = z
  .object({
    language: z.enum(["JP", "FR"]),
    topic: z.string().min(1).max(300),
    targetGrammar: z.string().max(400).optional(),
    storyBeats: z.array(z.string().max(300)).max(6).optional(),
    unlockedBoundary: z.string().max(1000).optional(),
    audioBase64Wav: z.string().min(100).max(4_300_000).optional(),
    clips: z.array(clipSchema).min(1).max(3).optional(),
    durationSec: z.number().min(0).max(260).optional(),
    followUpQuestion: z.string().max(400).optional(),
    priorTranscript: z.string().max(2500).optional(),
    uiLocale: z.enum(["en", "pt"]).optional(),
  })
  .refine(
    (data) => Boolean(data.audioBase64Wav) || Boolean(data.clips && data.clips.length > 0),
    { message: "Missing audio payload" }
  )
  .refine(
    (data) => {
      const totalChars = data.clips
        ? data.clips.reduce((sum, c) => sum + c.audioBase64Wav.length, 0)
        : (data.audioBase64Wav?.length ?? 0);
      return totalChars <= 4_300_000;
    },
    { message: "Audio payload too large" }
  );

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
    const result = await gradeVoiceMonologue({
      language: body.language,
      topic: body.topic,
      targetGrammar: body.targetGrammar,
      storyBeats: body.storyBeats,
      unlockedBoundary: body.unlockedBoundary,
      audioBase64Wav: body.audioBase64Wav,
      clips: body.clips,
      durationSec: body.durationSec,
      followUpQuestion: body.followUpQuestion,
      priorTranscript: body.priorTranscript,
      uiLocale: body.uiLocale,
    });
    return NextResponse.json(result);
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json(
        { error: isPt ? "Dados de áudio inválidos ou gravação longa demais." : "Invalid audio payload or recording too long." },
        { status: 400 }
      );
    }
    return NextResponse.json(
      {
        error:
          err instanceof AiUpstreamError
            ? err.message
            : isPt
              ? "Não foi possível avaliar seu monólogo agora. Tente novamente."
              : "Unable to evaluate your voice monologue right now. Please try again.",
      },
      { status: 503 }
    );
  }
}
