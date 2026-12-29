import { describe, expect, it } from "vitest";
import { encodeMonoPcm16Wav, resolveAdaptiveWavSampleRate } from "@/lib/audio/recorder";

describe("PCM16 WAV voice recorder encoder", () => {
  it("writes valid RIFF/WAVE headers and downsamples 48kHz audio cleanly to 16kHz mono", () => {
    const samples = new Float32Array(4800); // 0.1s at 48kHz
    for (let i = 0; i < samples.length; i++) {
      samples[i] = Math.sin((2 * Math.PI * 440 * i) / 48000) * 0.5;
    }

    const wav = encodeMonoPcm16Wav(samples, 48000, 16000);
    const view = new DataView(wav.buffer);

    const header = String.fromCharCode(wav[0], wav[1], wav[2], wav[3]);
    const wave = String.fromCharCode(wav[8], wav[9], wav[10], wav[11]);
    expect(header).toBe("RIFF");
    expect(wave).toBe("WAVE");
    expect(view.getUint16(22, true)).toBe(1); // mono
    expect(view.getUint32(24, true)).toBe(16000); // 16 kHz
    expect(view.getUint16(34, true)).toBe(16); // 16-bit PCM
    expect(wav.byteLength).toBe(44 + 1600 * 2);
  });

  it("picks adaptive sample rates (16kHz / 12kHz / 8kHz) that stay safely under the 4.3MB upload cap", () => {
    expect(resolveAdaptiveWavSampleRate(35)).toBe(16000);
    expect(resolveAdaptiveWavSampleRate(80)).toBe(16000);
    expect(resolveAdaptiveWavSampleRate(90)).toBe(12000);
    expect(resolveAdaptiveWavSampleRate(115)).toBe(12000);
    expect(resolveAdaptiveWavSampleRate(150)).toBe(8000);
    expect(resolveAdaptiveWavSampleRate(190)).toBe(8000);

    for (const dur of [35, 75, 80, 90, 115, 150, 190]) {
      const rate = resolveAdaptiveWavSampleRate(dur);
      const base64Chars = Math.ceil(((dur * rate * 2 + 44) * 4) / 3);
      expect(base64Chars).toBeLessThan(4_300_000);
    }
  });
});
