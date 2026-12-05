import { describe, expect, it, vi } from "vitest";
import {
  CHAT_ELEVENLABS_SPEED,
  DEFAULT_ELEVENLABS_MODEL_ID,
  DEFAULT_ELEVENLABS_VOICES,
  ELEVENLABS_MONTHLY_RESET_DAY,
  estimateElevenLabsCredits,
  getMonthlyCycleWindow,
  isElevenLabsTtsConfigured,
  resolveElevenLabsCapConfig,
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

  it("calls ElevenLabs TTS API with xi-api-key and returns MP3 bytes, chars, and credits", async () => {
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
        headers: {
          "Content-Type": "audio/mpeg",
          "character-cost": "4",
        },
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
    expect(res.chars).toBe(7);
    expect(res.credits).toBe(4);
  });

  it("estimates Flash/Turbo credits at 0.5 per Unicode code point and standard models at 1.0", () => {
    expect(estimateElevenLabsCredits("Bonjour", "eleven_flash_v2_5")).toBe(4);
    expect(estimateElevenLabsCredits("おはようございます", "eleven_flash_v2_5")).toBe(5);
    expect(estimateElevenLabsCredits("Bonjour", "eleven_multilingual_v2")).toBe(7);
    expect(estimateElevenLabsCredits("", "eleven_flash_v2_5")).toBe(0);
  });

  it("parses ELEVENLABS_MONTHLY_CREDIT_CAP and optional ELEVENLABS_RESET_DAY", () => {
    expect(resolveElevenLabsCapConfig({})).toEqual({
      configured: false,
      monthlyCreditCap: null,
      resetDay: ELEVENLABS_MONTHLY_RESET_DAY,
    });

    expect(
      resolveElevenLabsCapConfig({
        ELEVENLABS_API_KEY: "sk_test",
        ELEVENLABS_MONTHLY_CREDIT_CAP: "30,000",
        ELEVENLABS_RESET_DAY: "20",
      })
    ).toEqual({
      configured: true,
      monthlyCreditCap: 30000,
      resetDay: 20,
    });

    expect(
      resolveElevenLabsCapConfig({
        ELEVENLABS_API_KEY: "sk_test",
        ELEVENLABS_MONTHLY_CREDIT_CAP: "30000",
        ELEVENLABS_RESET_DAY: "31",
      })
    ).toEqual({
      configured: true,
      monthlyCreditCap: 30000,
      resetDay: 28,
    });

    expect(
      resolveElevenLabsCapConfig({
        ELEVENLABS_API_KEY: "sk_test",
        ELEVENLABS_MONTHLY_CREDIT_CAP: "-500",
        ELEVENLABS_RESET_DAY: "0",
      })
    ).toEqual({
      configured: true,
      monthlyCreditCap: null,
      resetDay: ELEVENLABS_MONTHLY_RESET_DAY,
    });
  });

  it("computes UTC monthly cycle boundaries for default reset day 1 and custom reset days", () => {
    const dec2 = new Date("2026-12-02T15:00:00Z");
    const defaultWindow = getMonthlyCycleWindow(dec2, 1);
    expect(defaultWindow.cycleStart.toISOString()).toBe("2026-12-01T00:00:00.000Z");
    expect(defaultWindow.cycleEnd.toISOString()).toBe("2027-01-01T00:00:00.000Z");

    const beforeReset = getMonthlyCycleWindow(new Date("2026-12-10T10:00:00Z"), 15);
    expect(beforeReset.cycleStart.toISOString()).toBe("2026-11-15T00:00:00.000Z");
    expect(beforeReset.cycleEnd.toISOString()).toBe("2026-12-15T00:00:00.000Z");

    const onReset = getMonthlyCycleWindow(new Date("2026-12-15T00:00:00Z"), 15);
    expect(onReset.cycleStart.toISOString()).toBe("2026-12-15T00:00:00.000Z");
    expect(onReset.cycleEnd.toISOString()).toBe("2027-01-15T00:00:00.000Z");
  });

  it("passes clamped voice_settings.speed only when speed is requested (e.g. Chat)", async () => {
    const fakeMp3 = Buffer.from([0x49, 0x44, 0x33, 0x03]);
    const bodies: Array<Record<string, unknown>> = [];
    const fetchMock = vi.fn(async (_url: string, init?: RequestInit) => {
      bodies.push(JSON.parse(String(init?.body)) as Record<string, unknown>);
      return new Response(fakeMp3, { status: 200, headers: { "Content-Type": "audio/mpeg" } });
    });

    await synthesizeWithElevenLabsTts({
      text: "Salut",
      language: "FR",
      speed: CHAT_ELEVENLABS_SPEED,
      env: { ELEVENLABS_API_KEY: "sk_test_123" },
      fetchImpl: fetchMock as unknown as typeof fetch,
    });

    await synthesizeWithElevenLabsTts({
      text: "Salut",
      language: "FR",
      env: { ELEVENLABS_API_KEY: "sk_test_123" },
      fetchImpl: fetchMock as unknown as typeof fetch,
    });

    expect(bodies[0].voice_settings).toEqual({ speed: CHAT_ELEVENLABS_SPEED });
    expect(bodies[1].voice_settings).toBeUndefined();
  });
});
