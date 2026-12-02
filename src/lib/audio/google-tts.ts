import {
  fetchGoogleServiceAccountAccessToken,
  GOOGLE_CLOUD_PLATFORM_SCOPE,
  isGoogleServiceAccountConfigured,
} from "@/lib/google-service-account";

const GOOGLE_TTS_ENDPOINT = "https://texttospeech.googleapis.com/v1/text:synthesize";

export const DEFAULT_GOOGLE_TTS_VOICES: Record<"JP" | "FR", string> = {
  JP: "ja-JP-Chirp3-HD-Leda",
  FR: "fr-FR-Chirp3-HD-Aoede",
};

const LANGUAGE_CODES: Record<"JP" | "FR", string> = {
  JP: "ja-JP",
  FR: "fr-FR",
};

let cachedAccessToken: { token: string; expiresAtMs: number } | null = null;

/**
 * Resolve the Google Cloud TTS voice name for JP or FR.
 * Accepts either a full voice ID (e.g. "ja-JP-Chirp3-HD-Orus", "ja-JP-Neural2-B")
 * or a short Chirp 3: HD style name (e.g. "Orus", "Aoede", "Leda").
 */
export function resolveGoogleTtsVoice(
  language: "JP" | "FR",
  env: Record<string, string | undefined> = process.env
): { languageCode: string; voiceName: string } {
  const languageCode = LANGUAGE_CODES[language];
  const raw =
    language === "JP"
      ? env.GOOGLE_TTS_VOICE_JP?.trim()
      : env.GOOGLE_TTS_VOICE_FR?.trim();

  if (!raw) {
    return { languageCode, voiceName: DEFAULT_GOOGLE_TTS_VOICES[language] };
  }
  if (raw.includes("-")) {
    return { languageCode, voiceName: raw };
  }
  return { languageCode, voiceName: `${languageCode}-Chirp3-HD-${raw}` };
}

export function isGoogleCloudTtsConfigured(
  env: Record<string, string | undefined> = process.env
): boolean {
  return Boolean(env.GOOGLE_TTS_API_KEY?.trim()) || isGoogleServiceAccountConfigured(env);
}

async function getCachedCloudTtsToken(
  env: Record<string, string | undefined>
): Promise<string> {
  const now = Date.now();
  if (cachedAccessToken && cachedAccessToken.expiresAtMs > now + 60_000) {
    return cachedAccessToken.token;
  }
  const token = await fetchGoogleServiceAccountAccessToken(GOOGLE_CLOUD_PLATFORM_SCOPE, env);
  cachedAccessToken = { token, expiresAtMs: now + 50 * 60 * 1000 };
  return token;
}

export function resetGoogleTtsTokenCache(): void {
  cachedAccessToken = null;
}

/**
 * Synthesize MP3 audio via Google Cloud Text-to-Speech (Chirp 3: HD / Neural2).
 * Authenticates via GOOGLE_TTS_API_KEY when set, or reuses GOOGLE_SERVICE_ACCOUNT_JSON.
 */
export async function synthesizeWithGoogleCloudTts(params: {
  text: string;
  language: "JP" | "FR";
  env?: Record<string, string | undefined>;
  fetchImpl?: typeof fetch;
}): Promise<{ audio: Buffer; voiceName: string }> {
  const env = params.env ?? process.env;
  const fetchFn = params.fetchImpl ?? fetch;
  const { languageCode, voiceName } = resolveGoogleTtsVoice(params.language, env);

  const apiKey = env.GOOGLE_TTS_API_KEY?.trim();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  let url = GOOGLE_TTS_ENDPOINT;

  if (apiKey) {
    url = `${GOOGLE_TTS_ENDPOINT}?key=${encodeURIComponent(apiKey)}`;
  } else {
    const token = await getCachedCloudTtsToken(env);
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetchFn(url, {
    method: "POST",
    headers,
    body: JSON.stringify({
      input: { text: params.text },
      voice: {
        languageCode,
        name: voiceName,
      },
      audioConfig: {
        audioEncoding: "MP3",
      },
    }),
    signal: AbortSignal.timeout(10_000),
  });

  if (!res.ok) {
    if (res.status === 401) {
      cachedAccessToken = null;
    }
    throw new Error(`Google Cloud TTS request failed (${res.status}).`);
  }

  const json = (await res.json()) as { audioContent?: unknown };
  if (typeof json.audioContent !== "string" || !json.audioContent) {
    throw new Error("Google Cloud TTS response missing audioContent.");
  }

  const audio = Buffer.from(json.audioContent, "base64");
  if (audio.length === 0) {
    throw new Error("Google Cloud TTS returned empty audio.");
  }

  return { audio, voiceName };
}
