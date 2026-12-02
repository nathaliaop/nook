import { describe, expect, it, vi } from "vitest";
import {
  DEFAULT_ELEVENLABS_MODEL_ID,
  DEFAULT_ELEVENLABS_VOICES,
  isElevenLabsTtsConfigured,
  resolveElevenLabsConfig,
  synthesizeWithElevenLabsTts,
} from "@/lib/audio/elevenlabs-tts";

describe("ElevenLabs TTS voice synthesis", () => {
  it("resolves JP and FR voice IDs from env overrides with built-in fallbacks", () => {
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
      resolveElevenLabsConfig("JP", {
        ELEVENLABS_VOICE_ID_JP: " custom_jp_voice ",
        ELEVENLABS_VOICE_ID_FR: "custom_fr_voice",
      })
    ).toEqual({
      voiceId: "custom_jp_voice",
      modelId: DEFAULT_ELEVENLABS_MODEL_ID,
    });
    expect(
      resolveElevenLabsConfig("FR", {
        ELEVENLABS_VOICE_ID_JP: "custom_jp_voice",
        ELEVENLABS_VOICE_ID_FR: " custom_fr_voice ",
      })
    ).toEqual({
      voiceId: "custom_fr_voice",
      modelId: DEFAULT_ELEVENLABS_MODEL_ID,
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
