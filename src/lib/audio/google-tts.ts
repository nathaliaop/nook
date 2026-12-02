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
 * Resolve the Google Cloud TTS voice for JP or FR (plain code constants).
 */
export function resolveGoogleTtsVoice(
  language: "JP" | "FR"
): { languageCode: string; voiceName: string } {
  return {
    languageCode: LANGUAGE_CODES[language],
    voiceName: DEFAULT_GOOGLE_TTS_VOICES[language],
  };
}

export function isGoogleCloudTtsConfigured(
  env: Record<string, string | undefined> = process.env
): boolean {
  return isGoogleServiceAccountConfigured(env);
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
 * Synthesize MP3 audio via Google Cloud Text-to-Speech (Chirp 3: HD).
 * Authenticates via GOOGLE_SERVICE_ACCOUNT_JSON.
 */
export async function synthesizeWithGoogleCloudTts(params: {
  text: string;
  language: "JP" | "FR";
  env?: Record<string, string | undefined>;
  fetchImpl?: typeof fetch;
  getAccessToken?: () => Promise<string>;
}): Promise<{ audio: Buffer; voiceName: string }> {
  const env = params.env ?? process.env;
  const fetchFn = params.fetchImpl ?? fetch;
  const { languageCode, voiceName } = resolveGoogleTtsVoice(params.language);

  const token = params.getAccessToken
    ? await params.getAccessToken()
    : await getCachedCloudTtsToken(env);

  const res = await fetchFn(GOOGLE_TTS_ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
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
