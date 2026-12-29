import { NextResponse } from "next/server";
import { z } from "zod";
import { AI_INPUT_LIMITS } from "@/lib/ai/input-limits";
import { AiUpstreamError, generateWatchVideoQuiz } from "@/lib/ai/openrouter";
import { extractYoutubeVideoId } from "@/lib/custom-videos";
import { extractUiLocale, requireAllowedAiUser } from "@/lib/supabase/ai-auth";
import {
  cleanPastedTranscript,
  fetchYoutubeCaptions,
} from "@/lib/youtube-captions";

export const maxDuration = 60;

const payloadSchema = z.object({
  youtubeId: z.string().trim().min(1).max(200),
  language: z.enum(["JP", "FR"]),
  title: z.string().trim().max(300).optional(),
  trimToThreeMin: z.boolean().optional().default(false),
  manualTranscript: z
    .string()
    .max(200_000)
    .transform((s) => s.slice(0, AI_INPUT_LIMITS.watchRawTranscriptChars))
    .optional(),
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
        { error: isPt ? "Pedido de quiz inválido." : "Invalid video quiz request." },
        { status: 400 }
      );
    }
    const body = payloadSchema.parse(rawBody);
    const videoId = extractYoutubeVideoId(body.youtubeId);
    if (!videoId) {
      return NextResponse.json(
        { error: isPt ? "ID de vídeo do YouTube inválido." : "Invalid YouTube video ID." },
        { status: 400 }
      );
    }

    let transcript = "";
    let transcriptSource: "manual" | "youtube" | "supadata" = "manual";
    let failureReason: "no_captions" | "quota_exceeded" | "unavailable" = "no_captions";

    if (body.manualTranscript && body.manualTranscript.trim().length > 0) {
      transcript = cleanPastedTranscript(body.manualTranscript, {
        trimToThreeMin: body.trimToThreeMin,
      });
    } else {
      const fetched = await fetchYoutubeCaptions(videoId, body.language, {
        maxSeconds: body.trimToThreeMin ? 180 : undefined,
      });
      if (fetched.available) {
        transcript = fetched.transcript;
        transcriptSource = fetched.source ?? "youtube";
      } else if (fetched.reason) {
        failureReason = fetched.reason;
      }
    }

    if (transcript.length < 40) {
      return NextResponse.json({
        status: "no_captions",
        reason: failureReason,
        comprehension: [],
        keyPhrases: [],
      });
    }

    const quiz = await generateWatchVideoQuiz({
      language: body.language,
      title: body.title ?? "",
      transcript,
      trimmedToThreeMin: body.trimToThreeMin,
      uiLocale: body.uiLocale,
    });

    if (quiz.comprehension.length === 0) {
      return NextResponse.json({
        status: "no_captions",
        reason: "no_captions",
        comprehension: [],
        keyPhrases: quiz.keyPhrases,
      });
    }

    return NextResponse.json({
      status: "ready",
      transcriptSource,
      comprehension: quiz.comprehension,
      keyPhrases: quiz.keyPhrases,
      ...(quiz.levelBadge ? { levelBadge: quiz.levelBadge } : {}),
    });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json(
        { error: isPt ? "Pedido de quiz inválido." : "Invalid video quiz request." },
        { status: 400 }
      );
    }
    return NextResponse.json(
      {
        error:
          err instanceof AiUpstreamError
            ? err.message
            : isPt
              ? "Não foi possível gerar perguntas de compreensão agora."
              : "Could not generate comprehension questions right now.",
      },
      { status: 503 }
    );
  }
}
