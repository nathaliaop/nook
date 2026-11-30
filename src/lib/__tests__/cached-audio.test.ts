import { describe, expect, it } from "vitest";
import {
  estimateParagraphIndexForProgress,
  formatAudioTime,
  getListeningAudioKey,
  getReadingAudioKey,
} from "@/lib/audio/cached-audio";
import { buildPastedReadingItem } from "@/lib/custom-readings";

describe("Cached neural .mp3 audio helpers & custom pasted readings", () => {
  it("builds deterministic Supabase Storage object keys for Listening and Reading clips", () => {
    expect(getListeningAudioKey("JP", "mnn33-listen-1", 0)).toBe(
      "listening/jp/mnn33-listen-1-v0.mp3"
    );
    expect(getListeningAudioKey("FR", "defi-3-5-listen-2", 2)).toBe(
      "listening/fr/defi-3-5-listen-2-v2.mp3"
    );
    expect(getReadingAudioKey("JP", "jp-classic-tebukuro", 1)).toBe(
      "reading/jp/jp-classic-tebukuro/ch-1.mp3"
    );
    expect(getReadingAudioKey("FR", "fr-classic-parure", 0)).toBe(
      "reading/fr/fr-classic-parure/ch-0.mp3"
    );
  });

  it("maps MP3 playback time proportionally onto chapter paragraphs", () => {
    const lengths = [100, 100, 200]; // 25%, 25%, 50%
    expect(estimateParagraphIndexForProgress(lengths, 0, 80)).toBe(0);
    expect(estimateParagraphIndexForProgress(lengths, 15, 80)).toBe(0);
    expect(estimateParagraphIndexForProgress(lengths, 30, 80)).toBe(1);
    expect(estimateParagraphIndexForProgress(lengths, 50, 80)).toBe(2);
    expect(estimateParagraphIndexForProgress(lengths, 80, 80)).toBe(2);
    expect(estimateParagraphIndexForProgress([], 10, 80)).toBe(-1);
  });

  it("formats audio playback durations cleanly", () => {
    expect(formatAudioTime(0)).toBe("0:00");
    expect(formatAudioTime(9.7)).toBe("0:09");
    expect(formatAudioTime(65)).toBe("1:05");
    expect(formatAudioTime(-3)).toBe("0:00");
  });

  it("builds custom pasted readings with paragraph splitting and origin='custom'", () => {
    const pasted = buildPastedReadingItem({
      language: "FR",
      title: "Un matin calme",
      rawText: "Il pleut doucement sur les toits.\n\nJe prépare un café chaud près de la fenêtre.",
    });
    expect(pasted.origin).toBe("custom");
    expect(pasted.format).toBe("short");
    expect(pasted.chapters).toHaveLength(1);
    expect(pasted.chapters[0].paragraphs).toHaveLength(2);
    expect(pasted.chapters[0].paragraphs[0].text).toBe("Il pleut doucement sur les toits.");
  });
});
