import { NextResponse } from "next/server";
import { z } from "zod";
import { AI_INPUT_LIMITS } from "@/lib/ai/input-limits";
import { AiUpstreamError, askNookTutor, askNookTutorWithAudio } from "@/lib/ai/openrouter";
import { extractUiLocale, requireAllowedAiUser } from "@/lib/supabase/ai-auth";

export const maxDuration = 60;

// 30s of 16 kHz mono 16-bit PCM WAV is ~1.28 MB base64; allow small tail grace buffer.
const MAX_ASK_AUDIO_BASE64_CHARS = 1_800_000;

const schema = z.object({
  language: z.enum(["JP", "FR", "ALL"]).default("ALL"),
  cardContext: z.string().min(1).max(8000),
  question: z.string().max(AI_INPUT_LIMITS.askQuestionChars).default(""),
  audioBase64Wav: z.string().min(100).max(MAX_ASK_AUDIO_BASE64_CHARS).optional(),
  history: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        text: z.string().min(1).max(4000),
      })
    )
    .max(16)
    .default([]),
  weakSpots: z.array(z.string().max(120)).max(15).default([]),
  defaultHint: z.string().max(1000).optional(),
  unlockedBoundary: z.string().max(1000).optional(),
  source: z.string().trim().max(200).optional(),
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
        { error: isPt ? "Dados da pergunta inválidos." : "Invalid question payload." },
        { status: 400 }
      );
    }
    const body = schema.parse(rawBody);
    if (body.audioBase64Wav) {
      const result = await askNookTutorWithAudio({
        ...body,
        audioBase64Wav: body.audioBase64Wav,
      });
      return NextResponse.json(result);
    }
    const answer = await askNookTutor(body);
    return NextResponse.json({ answer });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json(
        { error: isPt ? "Dados da pergunta inválidos." : "Invalid question payload." },
        { status: 400 }
      );
    }
    return NextResponse.json(
      {
        error:
          err instanceof AiUpstreamError
            ? err.message
            : isPt
              ? "O tutor de IA não conseguiu responder agora. Tente novamente em instantes."
              : "AI tutor is temporarily unavailable. Please try again in a moment.",
      },
      { status: 503 }
    );
  }
}
