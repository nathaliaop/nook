import { NextResponse } from "next/server";
import { MsEdgeTTS, OUTPUT_FORMAT } from "msedge-tts";
import { z } from "zod";
import {
  getElevenLabsMonthlyUsage,
  recordElevenLabsUsageEvent,
} from "@/lib/ai/credits";
import {
  CHAT_ELEVENLABS_SPEED,
  DEFAULT_ELEVENLABS_MODEL_ID,
  estimateElevenLabsCredits,
  isElevenLabsTtsConfigured,
  resolveElevenLabsCapConfig,
  synthesizeWithElevenLabsTts,
} from "@/lib/audio/elevenlabs-tts";
import { extractUiLocale, requireAllowedAiUser } from "@/lib/supabase/ai-auth";

const ttsRequestSchema = z.object({
  text: z.string().trim().min(1).max(1000),
  language: z.enum(["JP", "FR"]),
  uiLocale: z.enum(["en", "pt"]).optional(),
  provider: z.enum(["elevenlabs", "edge"]).optional(),
  surface: z.enum(["chat"]).optional(),
});

const EDGE_VOICES: Record<"JP" | "FR", string> = {
  JP: "ja-JP-NanamiNeural",
  FR: "fr-FR-DeniseNeural",
};

function cleanTextForSpeech(raw: string): string {
  // Strip inline furigana brackets e.g. 漢字[かんじ] -> 漢字, and collapse whitespace
  return raw
    .replace(/\[[^\]\s]{1,24}\]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

async function synthesizeWithEdgeTts(
  spokenText: string,
  language: "JP" | "FR"
): Promise<Buffer> {
  const voice = EDGE_VOICES[language];
  const tts = new MsEdgeTTS();

  return new Promise<Buffer>(async (resolve, reject) => {
    const timeout = setTimeout(() => {
      try {
        tts.close();
      } catch {
        // ignore close errors
      }
      reject(new Error("TTS synthesis timed out."));
    }, 10_000);

    try {
      await tts.setMetadata(voice, OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3);
      const { audioStream } = tts.toStream(spokenText);
      const chunks: Buffer[] = [];
      for await (const chunk of audioStream) {
        chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
      }
      clearTimeout(timeout);
      const merged = Buffer.concat(chunks);
      if (merged.length === 0) {
        reject(new Error("Empty audio stream."));
        return;
      }
      resolve(merged);
    } catch (err) {
      clearTimeout(timeout);
      reject(err);
    } finally {
      try {
        tts.close();
      } catch {
        // ignore close errors
      }
    }
  });
}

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
        { error: isPt ? "Pedido de áudio inválido." : "Invalid TTS payload." },
        { status: 400 }
      );
    }
    const body = ttsRequestSchema.parse(rawBody);
    const spokenText = cleanTextForSpeech(body.text);
    if (!spokenText) {
      return NextResponse.json(
        { error: isPt ? "Texto vazio." : "Empty text." },
        { status: 400 }
      );
    }

    let audioBuffer: Buffer | null = null;
    let providerHeader = "edge-tts";
    let elevenLabsCapBlocked = false;
    const preferEdge = body.provider === "edge";

    if (!preferEdge && isElevenLabsTtsConfigured()) {
      const capConfig = resolveElevenLabsCapConfig();
      if (capConfig.monthlyCreditCap !== null) {
        const monthly = await getElevenLabsMonthlyUsage();
        const estimated = estimateElevenLabsCredits(
          spokenText,
          DEFAULT_ELEVENLABS_MODEL_ID
        );
        if (
          monthly.capReached ||
          monthly.usedCredits + estimated > capConfig.monthlyCreditCap
        ) {
          elevenLabsCapBlocked = true;
        }
      }

      if (!elevenLabsCapBlocked) {
        try {
          const result = await synthesizeWithElevenLabsTts({
            text: spokenText,
            language: body.language,
            speed: body.surface === "chat" ? CHAT_ELEVENLABS_SPEED : undefined,
          });
          audioBuffer = result.audio;
          providerHeader = `elevenlabs (${result.voiceId})`;
          await recordElevenLabsUsageEvent({
            chars: result.chars,
            credits: result.credits,
            model: result.modelId,
            language: body.language,
          });
        } catch (elevenErr) {
          console.warn(
            "[tts] ElevenLabs TTS unavailable, falling back to Edge TTS:",
            elevenErr instanceof Error ? elevenErr.message : String(elevenErr)
          );
        }
      }
    }

    if (!audioBuffer) {
      audioBuffer = await synthesizeWithEdgeTts(spokenText, body.language);
      providerHeader = preferEdge
        ? "edge-tts (user-preference)"
        : elevenLabsCapBlocked
          ? "edge-tts (elevenlabs-cap-reached)"
          : "edge-tts";
    }

    return new NextResponse(new Uint8Array(audioBuffer), {
      status: 200,
      headers: {
        "Content-Type": "audio/mpeg",
        "Cache-Control": "private, max-age=3600",
        "X-Nook-TTS-Provider": providerHeader,
      },
    });
  } catch (err) {
    if (err instanceof z.ZodError || err instanceof SyntaxError) {
      return NextResponse.json(
        { error: isPt ? "Pedido de áudio inválido." : "Invalid TTS payload." },
        { status: 400 }
      );
    }
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : isPt
              ? "A síntese de voz está indisponível no momento."
              : "Neural voice synthesis unavailable right now.",
      },
      { status: 503 }
    );
  }
}
