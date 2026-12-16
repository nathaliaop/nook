import { afterEach, describe, expect, it, vi } from "vitest";
import {
  convertJapaneseRomajiAtCaret,
  finalizeJapaneseRomaji,
  japaneseKanaToRomaji,
} from "@/lib/romaji";
import { sanitizeChatDraftSlot } from "@/lib/desk-drafts";
import { sanitizeReadingProgress } from "@/lib/reading-progress";
import { sanitizeCustomReadingItem } from "@/lib/custom-readings";
import { sanitizeCustomWatchVideo } from "@/lib/custom-videos";
import { decodeHtmlEntities, isSafePublicHttpUrl } from "@/lib/article-extract";
import { annotateJapaneseText, filterKanaFlagsToStudiedKanji } from "@/lib/furigana";
import { normalizeSpokenText } from "@/lib/audio/speech";
import { startVoiceRecording } from "@/lib/audio/recorder";
import { gradeWeeklyComposition, askNookTutorWithAudio } from "@/lib/ai/openrouter";

describe("Round 2 Batch A fixes — Desk, AI, Ask, Audio", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it("handles 4,000-char Japanese and romaji inputs without overflowing the call stack", () => {
    const longHiragana = "あ".repeat(4000);
    const liveHira = convertJapaneseRomajiAtCaret(longHiragana, longHiragana.length);
    expect(liveHira.value).toBe(longHiragana);
    expect(liveHira.nextCaret).toBe(4000);
    expect(finalizeJapaneseRomaji(longHiragana)).toBe(longHiragana);

    const longKanji = "日".repeat(4000);
    expect(finalizeJapaneseRomaji(longKanji)).toBe(longKanji);

    const longRomaji = "ka".repeat(2000);
    expect(finalizeJapaneseRomaji(longRomaji)).toBe("か".repeat(2000));

    const longRomajiTrailingN = `${"ka".repeat(1999)}nihon`;
    expect(convertJapaneseRomajiAtCaret(longRomajiTrailingN, longRomajiTrailingN.length).value.endsWith("にほn")).toBe(true);
    expect(finalizeJapaneseRomaji(longRomajiTrailingN).endsWith("にほん")).toBe(true);

    const longWithNBeforeKanji = `${"あ".repeat(600)}n日${"あ".repeat(600)}`;
    expect(convertJapaneseRomajiAtCaret(longWithNBeforeKanji, longWithNBeforeKanji.length).value).toBe(
      `${"あ".repeat(600)}ん日${"あ".repeat(600)}`
    );

    const longKanaToRomaji = "あ".repeat(4000);
    expect(japaneseKanaToRomaji(longKanaToRomaji)).toBe("a".repeat(4000));

    const longCombined = "きゃ".repeat(1000);
    expect(japaneseKanaToRomaji(longCombined)).toBe("kya".repeat(1000));
  });

  it("clamps chat draft userTurnCount and turnLimit to API bounds", () => {
    const truncatedHistory = Array.from({ length: 40 }, (_, i) => ({
      role: i % 2 === 0 ? "assistant" : "user",
      text: `msg ${i}`,
    }));
    const clean = sanitizeChatDraftSlot({
      activeTopic: "Coffee",
      messages: truncatedHistory,
      userTurnCount: 99,
      turnLimit: 120,
      savedAt: "2026-12-15T00:00:00Z",
    });
    expect(clean && "userTurnCount" in clean ? clean.userTurnCount : null).toBe(40);
    expect(clean && "turnLimit" in clean ? clean.turnLimit : null).toBe(40);

    const low = sanitizeChatDraftSlot({
      activeTopic: "Coffee",
      messages: [{ role: "assistant", text: "Hi!" }],
      userTurnCount: 0,
      turnLimit: 1,
      savedAt: "2026-12-15T00:00:00Z",
    });
    expect(low && "turnLimit" in low ? low.turnLimit : null).toBe(3);
  });

  it("strips prototype-polluting keys from reading progress, custom readings, and custom videos", () => {
    const rawProgress = JSON.parse(
      '{"completedIds":["ok"],"chapterProgress":{"__proto__":1,"constructor":2,"ok":0},"completedChapters":{"__proto__":[1],"prototype":[2],"ok":[0]}}'
    ) as unknown;
    const progress = sanitizeReadingProgress(rawProgress);
    expect(Object.getPrototypeOf(progress.completedChapters)).toBe(Object.prototype);
    expect(Object.getPrototypeOf(progress.chapterProgress)).toBe(Object.prototype);
    expect(Object.keys(progress.completedChapters)).toEqual(["ok"]);
    expect(Object.keys(progress.chapterProgress)).toEqual(["ok"]);

    expect(
      sanitizeCustomReadingItem({
        id: "constructor",
        language: "FR",
        title: "Test",
        chapters: [{ title: "C1", paragraphs: [{ text: "Bonjour", english: "Hello" }] }],
      })
    ).toBeNull();
    expect(
      sanitizeCustomWatchVideo({
        id: "__proto__",
        language: "JP",
        youtubeId: "dQw4w9WgXcQ",
        title: "Test",
      })
    ).toBeNull();
  });

  it("guards NAMED_ENTITIES against prototype keys and permits public IPv6 literals while blocking private ones", () => {
    expect(decodeHtmlEntities("\u0026constructor;")).toBe("\u0026constructor;");
    expect(decodeHtmlEntities("\u0026oelig;")).toBe("œ");
    expect(isSafePublicHttpUrl("https://[2606:4700:4700::1111]/")).not.toBeNull();
    expect(isSafePublicHttpUrl("http://[::1]/")).toBeNull();
    expect(isSafePublicHttpUrl("http://[fe80::1]/")).toBeNull();
    expect(isSafePublicHttpUrl("http://localhost/")).toBeNull();
  });

  it("folds French œ and æ ligatures in normalizeSpokenText", () => {
    expect(normalizeSpokenText("ma sœur", "FR")).toBe("ma soeur");
    expect(normalizeSpokenText("cœur et cætera", "FR")).toBe("coeur et caetera");
  });

  it("annotates the full 真っ白 compound and ignores malformed kanaForLearnedKanji entries", () => {
    expect(annotateJapaneseText("真っ白", new Set(), true)).toEqual([
      { text: "真っ白", furigana: "まっしろ" },
    ]);

    const filtered = filterKanaFlagsToStudiedKanji({
      flags: [
        null,
        { kana: 123, kanji: "白" },
        { kana: "しろ", kanji: "白", unitCode: "" },
      ] as unknown as Array<{ kana: string; kanji: string; unitCode?: string }>,
      essayText: "しろい",
      studiedKanji: new Set(["白"]),
      unitCodeMap: new Map(),
    });
    expect(filtered).toEqual([{ kana: "しろ", kanji: "白", unitCode: "BKB" }]);
  });

  it("normalizes malformed kanaForLearnedKanji in gradeWeeklyComposition without failing", async () => {
    vi.stubEnv("OPENROUTER_API_KEY", "sk-or-test-key-12345");
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(
          JSON.stringify({
            choices: [
              {
                message: {
                  content: JSON.stringify({
                    accuracyScore: 88,
                    naturalnessSummary: "Good work.",
                    corrections: [],
                    patternsUsed: [],
                    kanjiUsed: [],
                    kanaForLearnedKanji: [
                      null,
                      { kana: 42, kanji: "水" },
                      { kana: "みず", kanji: "水", unitCode: { bad: true } },
                    ],
                  }),
                },
              },
            ],
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        )
      )
    );
    const result = await gradeWeeklyComposition({
      language: "JP",
      prompt: "Write about water.",
      essayText: "みずをのみます。",
      unlockedBoundary: "MNN L1",
    });
    expect(result.kanaForLearnedKanji).toEqual([{ kana: "みず", kanji: "水", unitCode: "BKB" }]);
  });

  it("retries voice Ask without response_format when provider returns HTTP 400 on input_audio", async () => {
    vi.stubEnv("OPENROUTER_API_KEY", "sk-or-test-key-12345");
    const fetchMock = vi
      .fn()
      // Turn 1 with tools -> 400
      .mockResolvedValueOnce(new Response("no tools with audio", { status: 400 }))
      // Retry no-tools with json_object -> 400
      .mockResolvedValueOnce(new Response("no json_object with audio", { status: 400 }))
      // Retry no-tools without response_format -> 200
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            choices: [
              {
                message: {
                  content: JSON.stringify({ transcript: "こんにちは", answer: "Hello!" }),
                },
              },
            ],
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        )
      );
    vi.stubGlobal("fetch", fetchMock);

    const res = await askNookTutorWithAudio({
      language: "JP",
      cardContext: "Greeting",
      audioBase64Wav: "UklGRg==",
      weakSpots: [],
    });
    expect(res).toEqual({ transcript: "こんにちは", answer: "Hello!" });
    expect(fetchMock).toHaveBeenCalledTimes(3);
    const thirdBody = JSON.parse(String(fetchMock.mock.calls[2][1]?.body)) as Record<string, unknown>;
    expect(thirdBody.response_format).toBeUndefined();
    expect(thirdBody.tools).toBeUndefined();
  });

  it("swallows recorder.stop() throw in cancel() and detaches onstop in onerror()", async () => {
    const stopTrack = vi.fn();
    const fakeStream = { getTracks: () => [{ stop: stopTrack }] } as unknown as MediaStream;
    const recorders: FakeMediaRecorder[] = [];
    class FakeMediaRecorder {
      state: RecordingState = "inactive";
      mimeType = "audio/webm";
      ondataavailable: ((e: { data: Blob }) => void) | null = null;
      onstop: (() => void) | null = null;
      onerror: (() => void) | null = null;
      static isTypeSupported = () => true;
      constructor() {
        recorders.push(this);
      }
      start() {
        this.state = "recording";
      }
      stop() {
        throw new Error("InvalidStateError");
      }
    }
    vi.stubGlobal("window", globalThis);
    vi.stubGlobal("MediaRecorder", FakeMediaRecorder);
    vi.stubGlobal("navigator", {
      mediaDevices: { getUserMedia: vi.fn().mockResolvedValue(fakeStream) },
    });

    const handle1 = await startVoiceRecording();
    expect(() => handle1.cancel()).not.toThrow();
    expect(stopTrack).toHaveBeenCalledTimes(1);

    const handle2 = await startVoiceRecording();
    const rec2 = recorders[1];
    rec2.stop = () => {};
    const stopPromise = handle2.stop();
    rec2.onerror?.();
    await expect(stopPromise).rejects.toThrow("Recording failed");
    expect(rec2.onstop).toBeNull();
  });
});
