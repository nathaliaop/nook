import { describe, expect, it, vi } from "vitest";
import {
  DEFAULT_ELEVENLABS_MODEL_ID,
  DEFAULT_ELEVENLABS_VOICES,
  isElevenLabsTtsConfigured,
  resolveElevenLabsConfig,
  synthesizeWithElevenLabsTts,
} from "@/lib/audio/elevenlabs-tts";
import {
  DEFAULT_GOOGLE_TTS_VOICES,
  isGoogleCloudTtsConfigured,
  resolveGoogleTtsVoice,
  synthesizeWithGoogleCloudTts,
} from "@/lib/audio/google-tts";

describe("Google Cloud TTS (Chirp 3: HD) voice synthesis", () => {
  it("resolves default Chirp 3: HD voices, short style names, and full voice IDs", () => {
    expect(resolveGoogleTtsVoice("JP", {})).toEqual({
      languageCode: "ja-JP",
      voiceName: DEFAULT_GOOGLE_TTS_VOICES.JP,
    });
    expect(resolveGoogleTtsVoice("FR", {})).toEqual({
      languageCode: "fr-FR",
      voiceName: DEFAULT_GOOGLE_TTS_VOICES.FR,
    });

    // Short Chirp 3: HD style names auto-expand to locale-Chirp3-HD-<Name>
    expect(resolveGoogleTtsVoice("JP", { GOOGLE_TTS_VOICE_JP: "Orus" })).toEqual({
      languageCode: "ja-JP",
      voiceName: "ja-JP-Chirp3-HD-Orus",
    });
    expect(resolveGoogleTtsVoice("FR", { GOOGLE_TTS_VOICE_FR: "Charon" })).toEqual({
      languageCode: "fr-FR",
      voiceName: "fr-FR-Chirp3-HD-Charon",
    });

    // Full explicit voice IDs are preserved verbatim (e.g. Neural2 or Chirp 3)
    expect(resolveGoogleTtsVoice("JP", { GOOGLE_TTS_VOICE_JP: "ja-JP-Neural2-B" })).toEqual({
      languageCode: "ja-JP",
      voiceName: "ja-JP-Neural2-B",
    });
  });

  it("detects configuration from either GOOGLE_TTS_API_KEY or GOOGLE_SERVICE_ACCOUNT_JSON", () => {
    expect(isGoogleCloudTtsConfigured({})).toBe(false);
    expect(isGoogleCloudTtsConfigured({ GOOGLE_TTS_API_KEY: "AIza-test-key" })).toBe(true);
    expect(
      isGoogleCloudTtsConfigured({
        GOOGLE_SERVICE_ACCOUNT_JSON: JSON.stringify({
          client_email: "nook@example.iam.gserviceaccount.com",
          private_key: "-----BEGIN PRIVATE KEY-----\nabc\n-----END PRIVATE KEY-----",
        }),
      })
    ).toBe(true);
  });

  it("calls texttospeech.googleapis.com with MP3 encoding and decodes base64 audio", async () => {
    const fakeMp3 = Buffer.from("ID3-mock-mp3-bytes");
    const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      expect(url).toContain("https://texttospeech.googleapis.com/v1/text:synthesize?key=test-key");
      const payload = JSON.parse(String(init?.body)) as {
        input: { text: string };
        voice: { languageCode: string; name: string };
        audioConfig: { audioEncoding: string };
      };
      expect(payload).toEqual({
        input: { text: "こんにちは" },
        voice: { languageCode: "ja-JP", name: "ja-JP-Chirp3-HD-Leda" },
        audioConfig: { audioEncoding: "MP3" },
      });
      return new Response(JSON.stringify({ audioContent: fakeMp3.toString("base64") }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    });

    const result = await synthesizeWithGoogleCloudTts({
      text: "こんにちは",
      language: "JP",
      env: { GOOGLE_TTS_API_KEY: "test-key" },
      fetchImpl: fetchMock as unknown as typeof fetch,
    });

    expect(result.voiceName).toBe("ja-JP-Chirp3-HD-Leda");
    expect(result.audio.equals(fakeMp3)).toBe(true);
  });
});

describe("ElevenLabs TTS voice synthesis", () => {
  it("resolves default JP and FR voice IDs and allows env overrides", () => {
    expect(isElevenLabsTtsConfigured({})).toBe(false);
    expect(isElevenLabsTtsConfigured({ ELEVENLABS_API_KEY: "sk_test" })).toBe(true);

    expect(resolveElevenLabsConfig("JP", {})).toEqual({
      voiceId: DEFAULT_ELEVENLABS_VOICES.JP,
      modelId: DEFAULT_ELEVENLABS_MODEL_ID,
    });
    expect(resolveElevenLabsConfig("FR", {})).toEqual({
      voiceId: DEFAULT_ELEVENLABS_VOICES.FR,
      modelId: DEFAULT_ELEVENLABS_MODEL_ID,
    });
    expect(
      resolveElevenLabsConfig("FR", {
        ELEVENLABS_VOICE_ID_FR: "customFrVoice",
        ELEVENLABS_MODEL_ID: "eleven_multilingual_v2",
      })
    ).toEqual({
      voiceId: "customFrVoice",
      modelId: "eleven_multilingual_v2",
    });
  });

  it("calls ElevenLabs TTS API with xi-api-key and returns MP3 bytes", async () => {
    const fakeMp3 = Buffer.from("ID3-elevenlabs-mp3");
    const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      expect(String(input)).toBe(
        `https://api.elevenlabs.io/v1/text-to-speech/${DEFAULT_ELEVENLABS_VOICES.FR}?output_format=mp3_44100_128`
      );
      const headers = init?.headers as Record<string, string>;
      expect(headers["xi-api-key"]).toBe("sk_test_123");
      expect(JSON.parse(String(init?.body))).toEqual({
        text: "Bonjour",
        model_id: "eleven_flash_v2_5",
      });
      return new Response(fakeMp3, {
        status: 200,
        headers: { "Content-Type": "audio/mpeg" },
      });
    });

    const res = await synthesizeWithElevenLabsTts({
      text: "Bonjour",
      language: "FR",
      env: { ELEVENLABS_API_KEY: "sk_test_123" },
      fetchImpl: fetchMock as unknown as typeof fetch,
    });

    expect(res.voiceId).toBe(DEFAULT_ELEVENLABS_VOICES.FR);
    expect(res.audio.equals(fakeMp3)).toBe(true);
  });
});
