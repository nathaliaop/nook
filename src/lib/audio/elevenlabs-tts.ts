const ELEVENLABS_BASE_URL = "https://api.elevenlabs.io/v1/text-to-speech";

export const DEFAULT_ELEVENLABS_MODEL_ID = "eleven_flash_v2_5";

export const DEFAULT_ELEVENLABS_VOICES: Record<"JP" | "FR", string> = {
  JP: "aeSoL0KdzuUqQLHdivlx",
  FR: "AmMsHJaCw4BtwV3KoUXF",
};

export function isElevenLabsTtsConfigured(
  env: Record<string, string | undefined> = process.env
): boolean {
  return Boolean(env.ELEVENLABS_API_KEY?.trim());
}

export function resolveElevenLabsConfig(
  language: "JP" | "FR",
  env: Record<string, string | undefined> = process.env
): { voiceId: string; modelId: string } {
  const voiceOverride =
    language === "JP"
      ? env.ELEVENLABS_VOICE_ID_JP?.trim()
      : env.ELEVENLABS_VOICE_ID_FR?.trim();
  const modelOverride = env.ELEVENLABS_MODEL_ID?.trim();

  return {
    voiceId: voiceOverride || DEFAULT_ELEVENLABS_VOICES[language],
    modelId: modelOverride || DEFAULT_ELEVENLABS_MODEL_ID,
  };
}

/**
 * Synthesize MP3 audio via ElevenLabs Text-to-Speech API.
 */
export async function synthesizeWithElevenLabsTts(params: {
  text: string;
  language: "JP" | "FR";
  env?: Record<string, string | undefined>;
  fetchImpl?: typeof fetch;
}): Promise<{ audio: Buffer; voiceId: string; modelId: string }> {
  const env = params.env ?? process.env;
  const fetchFn = params.fetchImpl ?? fetch;
  const apiKey = env.ELEVENLABS_API_KEY?.trim();
  if (!apiKey) {
    throw new Error("ELEVENLABS_API_KEY is not configured.");
  }

  const { voiceId, modelId } = resolveElevenLabsConfig(params.language, env);
  const url = `${ELEVENLABS_BASE_URL}/${encodeURIComponent(voiceId)}?output_format=mp3_44100_128`;

  const res = await fetchFn(url, {
    method: "POST",
    headers: {
      "xi-api-key": apiKey,
      "Content-Type": "application/json",
      Accept: "audio/mpeg",
    },
    body: JSON.stringify({
      text: params.text,
      model_id: modelId,
    }),
    signal: AbortSignal.timeout(10_000),
  });

  if (!res.ok) {
    throw new Error(`ElevenLabs TTS request failed (${res.status}).`);
  }

  const bytes = Buffer.from(await res.arrayBuffer());
  if (bytes.length === 0) {
    throw new Error("ElevenLabs TTS returned empty audio.");
  }

  return { audio: bytes, voiceId, modelId };
}
