import { NextResponse } from "next/server";
import { MsEdgeTTS, OUTPUT_FORMAT } from "msedge-tts";
import { z } from "zod";
import {
  isElevenLabsTtsConfigured,
  synthesizeWithElevenLabsTts,
} from "@/lib/audio/elevenlabs-tts";
import {
  isGoogleCloudTtsConfigured,
  synthesizeWithGoogleCloudTts,
} from "@/lib/audio/google-tts";
import { requireAllowedAiUser } from "@/lib/supabase/ai-auth";

const ttsRequestSchema = z.object({
  text: z.string().trim().min(1).max(1000),
  language: z.enum(["JP", "FR"]),
  provider: z.enum(["google", "elevenlabs"]).optional(),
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
  const auth = await requireAllowedAiUser();
  if (!auth.allowed) return auth.response;

  try {
    const body = ttsRequestSchema.parse(await req.json());
    const spokenText = cleanTextForSpeech(body.text);
    if (!spokenText) {
      return NextResponse.json({ error: "Empty text." }, { status: 400 });
    }

    let audioBuffer: Buffer | null = null;
    let providerHeader = "edge-tts";

    // Admin-only opt-in to ElevenLabs for side-by-side comparison with Google Cloud TTS
    if (body.provider === "elevenlabs" && auth.isAdmin && isElevenLabsTtsConfigured()) {
      try {
        const result = await synthesizeWithElevenLabsTts({
          text: spokenText,
          language: body.language,
        });
        audioBuffer = result.audio;
        providerHeader = `elevenlabs (${result.voiceId})`;
      } catch (elevenErr) {
        console.warn(
          "[tts] ElevenLabs TTS unavailable, falling back:",
          elevenErr instanceof Error ? elevenErr.message : String(elevenErr)
        );
      }
    }

    if (!audioBuffer && isGoogleCloudTtsConfigured()) {
      try {
        const result = await synthesizeWithGoogleCloudTts({
          text: spokenText,
          language: body.language,
        });
        audioBuffer = result.audio;
        providerHeader = `google-tts (${result.voiceName})`;
      } catch (googleErr) {
        console.warn(
          "[tts] Google Cloud TTS unavailable, falling back to Edge TTS:",
          googleErr instanceof Error ? googleErr.message : String(googleErr)
        );
      }
    }

    if (!audioBuffer) {
      audioBuffer = await synthesizeWithEdgeTts(spokenText, body.language);
      providerHeader = "edge-tts";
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
      return NextResponse.json({ error: "Invalid TTS payload." }, { status: 400 });
    }
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Neural voice synthesis unavailable right now.",
      },
      { status: 503 }
    );
  }
}
