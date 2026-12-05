const ELEVENLABS_BASE_URL = "https://api.elevenlabs.io/v1/text-to-speech";

export const DEFAULT_ELEVENLABS_MODEL_ID = "eleven_flash_v2_5";

export const DEFAULT_ELEVENLABS_VOICES: Record<"JP" | "FR", string> = {
  JP: "aeSoL0KdzuUqQLHdivlx",
  FR: "AmMsHJaCw4BtwV3KoUXF",
};

/**
 * Default UTC day of month (1 to 28) when Nook's monthly ElevenLabs credit cap resets
 * if ELEVENLABS_RESET_DAY is not set.
 */
export const ELEVENLABS_MONTHLY_RESET_DAY = 1;

export interface ElevenLabsCapConfig {
  configured: boolean;
  monthlyCreditCap: number | null;
  resetDay: number;
}

export function isElevenLabsTtsConfigured(
  env: Record<string, string | undefined> = process.env
): boolean {
  return Boolean(env.ELEVENLABS_API_KEY?.trim());
}

/**
 * Parse optional ELEVENLABS_MONTHLY_CREDIT_CAP and ELEVENLABS_RESET_DAY (1 to 28).
 */
export function resolveElevenLabsCapConfig(
  env: Record<string, string | undefined> = process.env
): ElevenLabsCapConfig {
  const configured = isElevenLabsTtsConfigured(env);

  const rawCap = env.ELEVENLABS_MONTHLY_CREDIT_CAP?.trim();
  let monthlyCreditCap: number | null = null;
  if (rawCap) {
    const parsedCap = Number.parseInt(rawCap.replace(/[,_\s]/g, ""), 10);
    if (Number.isFinite(parsedCap) && parsedCap > 0) {
      monthlyCreditCap = parsedCap;
    }
  }

  let resetDay = ELEVENLABS_MONTHLY_RESET_DAY;
  const rawResetDay = env.ELEVENLABS_RESET_DAY?.trim();
  if (rawResetDay) {
    const parsedDay = Number.parseInt(rawResetDay, 10);
    if (Number.isFinite(parsedDay) && parsedDay >= 1) {
      resetDay = Math.min(28, parsedDay);
    }
  }

  return {
    configured,
    monthlyCreditCap,
    resetDay,
  };
}

/**
 * Compute the active UTC monthly billing cycle [cycleStart, cycleEnd) for a given reset day (1-28).
 */
export function getMonthlyCycleWindow(
  now: Date = new Date(),
  resetDay: number = 1
): { cycleStart: Date; cycleEnd: Date } {
  const safeDay = Math.min(28, Math.max(1, Math.floor(resetDay || 1)));
  const year = now.getUTCFullYear();
  const month = now.getUTCMonth();
  const day = now.getUTCDate();

  if (day >= safeDay) {
    return {
      cycleStart: new Date(Date.UTC(year, month, safeDay, 0, 0, 0, 0)),
      cycleEnd: new Date(Date.UTC(year, month + 1, safeDay, 0, 0, 0, 0)),
    };
  }
  return {
    cycleStart: new Date(Date.UTC(year, month - 1, safeDay, 0, 0, 0, 0)),
    cycleEnd: new Date(Date.UTC(year, month, safeDay, 0, 0, 0, 0)),
  };
}

/**
 * Count Unicode code points (ElevenLabs bills astral characters as 1 character).
 */
export function countUnicodeCodePoints(text: string): number {
  return Array.from(text).length;
}

/**
 * Estimate ElevenLabs credits for a TTS request.
 * Flash and Turbo models bill 0.5 credits per character (rounded up); standard models bill 1 credit per character.
 */
export function estimateElevenLabsCredits(
  text: string,
  modelId: string = DEFAULT_ELEVENLABS_MODEL_ID
): number {
  const chars = countUnicodeCodePoints(text);
  if (chars === 0) return 0;
  const lower = modelId.toLowerCase();
  const isHalfCreditModel = lower.includes("flash") || lower.includes("turbo");
  return isHalfCreditModel ? Math.ceil(chars * 0.5) : chars;
}

export function resolveElevenLabsConfig(
  language: "JP" | "FR",
  env: Record<string, string | undefined> = process.env
): { voiceId: string; modelId: string } {
  const configuredVoiceId =
    language === "JP"
      ? env.ELEVENLABS_VOICE_ID_JP?.trim()
      : env.ELEVENLABS_VOICE_ID_FR?.trim();
  return {
    voiceId: configuredVoiceId || DEFAULT_ELEVENLABS_VOICES[language],
    modelId: DEFAULT_ELEVENLABS_MODEL_ID,
  };
}

export const CHAT_ELEVENLABS_SPEED = 0.85;

/**
 * Synthesize MP3 audio via ElevenLabs Text-to-Speech API.
 */
export async function synthesizeWithElevenLabsTts(params: {
  text: string;
  language: "JP" | "FR";
  speed?: number;
  env?: Record<string, string | undefined>;
  fetchImpl?: typeof fetch;
}): Promise<{
  audio: Buffer;
  voiceId: string;
  modelId: string;
  chars: number;
  credits: number;
}> {
  const env = params.env ?? process.env;
  const fetchFn = params.fetchImpl ?? fetch;
  const apiKey = env.ELEVENLABS_API_KEY?.trim();
  if (!apiKey) {
    throw new Error("ELEVENLABS_API_KEY is not configured.");
  }

  const { voiceId, modelId } = resolveElevenLabsConfig(params.language, env);
  const url = `${ELEVENLABS_BASE_URL}/${encodeURIComponent(voiceId)}?output_format=mp3_44100_128`;

  const clampedSpeed =
    typeof params.speed === "number" && Number.isFinite(params.speed)
      ? Math.max(0.7, Math.min(1.2, params.speed))
      : undefined;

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
      ...(clampedSpeed !== undefined ? { voice_settings: { speed: clampedSpeed } } : {}),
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

  const chars = countUnicodeCodePoints(params.text);
  const headerCostRaw = res.headers.get("character-cost");
  const parsedHeaderCost =
    headerCostRaw !== null ? Number.parseInt(headerCostRaw, 10) : Number.NaN;
  const credits =
    Number.isFinite(parsedHeaderCost) && parsedHeaderCost >= 0
      ? parsedHeaderCost
      : estimateElevenLabsCredits(params.text, modelId);

  return { audio: bytes, voiceId, modelId, chars, credits };
}
