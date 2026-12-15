import { afterEach, describe, expect, it, vi } from "vitest";
import { CURRICULUM_UNITS } from "@/data/curriculum-units";
import { AiUpstreamError, generateWatchVideoQuiz } from "@/lib/ai/openrouter";
import {
  getCachedAudioPublicUrl,
  isCachedAudioKnownMissing,
  playCachedAudioOrTts,
  stopAllAudio,
} from "@/lib/audio/cached-audio";
import { startVoiceRecording } from "@/lib/audio/recorder";
import { speakText, stopSpeaking } from "@/lib/audio/tts";
import { buildUnlockedChatGrammarTopics } from "@/lib/curriculum-context";
import { isClearedChatDraft, sanitizeChatDraftSlot } from "@/lib/desk-drafts";
import { sanitizeCustomReadingItem } from "@/lib/custom-readings";
import { sanitizeCustomWatchVideo } from "@/lib/custom-videos";
import type { UnitStatus } from "@/types/nook";

describe("Batch 3 regression tests: AI parsing, audio lifecycle, drafts, and Desk sanitizers", () => {
  const originalFetch = globalThis.fetch;
  const originalApiKey = process.env.OPENROUTER_API_KEY;
  const originalSupabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;

  afterEach(() => {
    globalThis.fetch = originalFetch;
    if (originalApiKey === undefined) {
      delete process.env.OPENROUTER_API_KEY;
    } else {
      process.env.OPENROUTER_API_KEY = originalApiKey;
    }
    if (originalSupabaseUrl === undefined) {
      delete process.env.NEXT_PUBLIC_SUPABASE_URL;
    } else {
      process.env.NEXT_PUBLIC_SUPABASE_URL = originalSupabaseUrl;
    }
    vi.unstubAllGlobals();
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it("remaps correctIndex and aligns optionsPt when custom reading comprehension drops blank options", () => {
    const reading = sanitizeCustomReadingItem({
      id: "custom-fr-1",
      language: "FR",
      format: "short",
      origin: "custom",
      title: "Test",
      englishTitle: "Test",
      levelBadge: "Steady (B1)",
      readTimeLabel: "2 min",
      blurb: "Blurb",
      chapters: [
        {
          title: "Ch 1",
          paragraphs: [{ text: "Bonjour.", english: "Hello." }],
          glossary: [],
          comprehension: [
            {
              question: "Q1?",
              options: ["   ", "Alpha", "Beta", "Gamma"],
              optionsPt: ["", "Alfa", "Beta", "Gama"],
              correctIndex: 2,
              explanation: "Because Beta.",
            },
            {
              question: "Q2 dropped?",
              options: ["", "One", "Two"],
              correctIndex: 0,
              explanation: "Pointed at blank.",
            },
          ],
        },
      ],
    });
    expect(reading).not.toBeNull();
    const qs = reading?.chapters[0].comprehension ?? [];
    expect(qs).toHaveLength(1);
    expect(qs[0].options).toEqual(["Alpha", "Beta", "Gamma"]);
    expect(qs[0].optionsPt).toEqual(["Alfa", "Beta", "Gama"]);
    expect(qs[0].correctIndex).toBe(1);
  });

  it("remaps correctIndex and drops invalid questions in custom video comprehension", () => {
    const video = sanitizeCustomWatchVideo({
      id: "custom-yt-1",
      language: "JP",
      origin: "custom",
      youtubeId: "dQw4w9WgXcQ",
      title: "Video",
      channel: "Chan",
      comprehension: [
        {
          question: "Q1",
          options: ["", "A", "B"],
          correctIndex: 2,
          explanation: "B is right.",
        },
        {
          question: "Q2",
          options: ["A", "", "B"],
          correctIndex: 1,
          explanation: "Blank was correct.",
        },
      ],
    });
    expect(video).not.toBeNull();
    expect(video?.comprehension).toHaveLength(1);
    expect(video?.comprehension?.[0].options).toEqual(["A", "B"]);
    expect(video?.comprehension?.[0].correctIndex).toBe(1);
  });

  it("keeps the tail of chat draft messages and notes and clamps lengths to API limits", () => {
    const messages = Array.from({ length: 50 }, (_, i) => ({
      role: i % 2 === 0 ? "assistant" : "user",
      text: `${i}:${"x".repeat(2500)}`,
    }));
    const notes = Array.from({ length: 60 }, (_, i) => `note-${i}-${"n".repeat(500)}`);
    const slot = sanitizeChatDraftSlot({
      activeTopic: "t".repeat(300),
      activeGrammar: "g".repeat(250),
      activeCategory: "favorites",
      messages,
      pronunciationNotes: notes,
      userTurnCount: 10,
      turnLimit: 8,
      shouldWrapUp: false,
      savedAt: "2026-12-01T12:00:00.000Z",
    });
    expect(slot).toBeDefined();
    expect(slot && !isClearedChatDraft(slot)).toBe(true);
    if (!slot || isClearedChatDraft(slot)) return;
    expect(slot.activeTopic.length).toBeLessThanOrEqual(200);
    expect((slot.activeGrammar ?? "").length).toBeLessThanOrEqual(160);
    expect(slot.messages[slot.messages.length - 1].text.startsWith("49:")).toBe(true);
    expect(slot.messages[0].text.length).toBeLessThanOrEqual(2000);
    expect(slot.pronunciationNotes[slot.pronunciationNotes.length - 1].startsWith("note-59-")).toBe(
      true
    );
  });

  it("clamps targetGrammar to at most 160 characters in buildUnlockedChatGrammarTopics", () => {
    const unitStates: Record<string, UnitStatus> = {};
    for (const u of CURRICULUM_UNITS) {
      unitStates[u.id] = "sprint";
    }
    const jp = buildUnlockedChatGrammarTopics({
      units: CURRICULUM_UNITS,
      unitStates,
      language: "JP",
      maxCount: 200,
    });
    const fr = buildUnlockedChatGrammarTopics({
      units: CURRICULUM_UNITS,
      unitStates,
      language: "FR",
      maxCount: 200,
    });
    expect(jp.length + fr.length).toBeGreaterThan(0);
    for (const topic of [...jp, ...fr]) {
      expect(topic.targetGrammar.length).toBeLessThanOrEqual(160);
    }
  });

  it("suppresses stale utterance onstart and onend callbacks after stopSpeaking or superseding speakText", () => {
    const utterances: Array<{
      text: string;
      lang: string;
      rate: number;
      voice: unknown;
      onstart: (() => void) | null;
      onend: (() => void) | null;
      onerror: ((ev: { error?: string }) => void) | null;
    }> = [];
    class FakeUtterance {
      text: string;
      lang = "";
      rate = 1;
      voice: unknown = null;
      onstart: (() => void) | null = null;
      onend: (() => void) | null = null;
      onerror: ((ev: { error?: string }) => void) | null = null;
      constructor(text: string) {
        this.text = text;
        utterances.push(this);
      }
    }
    const synth = {
      speaking: false,
      pending: false,
      paused: false,
      getVoices: () => [{ name: "Google 日本語", lang: "ja-JP", localService: false, default: true }],
      speak: vi.fn(),
      cancel: vi.fn(() => {
        synth.speaking = false;
      }),
      resume: vi.fn(),
    };
    vi.stubGlobal("window", {
      speechSynthesis: synth,
      setTimeout: globalThis.setTimeout.bind(globalThis),
      clearTimeout: globalThis.clearTimeout.bind(globalThis),
    });
    vi.stubGlobal("SpeechSynthesisUtterance", FakeUtterance);

    const starts: string[] = [];
    const ends: string[] = [];
    speakText("first", "JP", {
      onStart: () => starts.push("first"),
      onEnd: () => ends.push("first"),
    });
    const firstUtter = utterances[utterances.length - 1];
    expect(firstUtter).toBeDefined();

    stopSpeaking();
    firstUtter.onstart?.();
    firstUtter.onend?.();
    expect(starts).toEqual([]);
    expect(ends).toEqual([]);
  });

  it("stops tracks on early MediaRecorder error and clears stopTimer when onstop fires", async () => {
    vi.useFakeTimers();
    const stopTrack = vi.fn();
    const recorders: Array<{
      state: string;
      mimeType: string;
      ondataavailable: ((ev: { data: Blob }) => void) | null;
      onstop: (() => void) | null;
      onerror: (() => void) | null;
      start: ReturnType<typeof vi.fn>;
      stop: ReturnType<typeof vi.fn>;
    }> = [];
    class FakeMediaRecorder {
      static isTypeSupported = () => true;
      state = "inactive";
      mimeType = "audio/webm";
      ondataavailable: ((ev: { data: Blob }) => void) | null = null;
      onstop: (() => void) | null = null;
      onerror: (() => void) | null = null;
      start = vi.fn(() => {
        this.state = "recording";
      });
      stop = vi.fn(() => {
        this.state = "inactive";
      });
      constructor() {
        recorders.push(this);
      }
    }
    vi.stubGlobal("window", {
      MediaRecorder: FakeMediaRecorder,
      setTimeout: globalThis.setTimeout.bind(globalThis),
      clearTimeout: globalThis.clearTimeout.bind(globalThis),
    });
    vi.stubGlobal("MediaRecorder", FakeMediaRecorder);
    vi.stubGlobal("navigator", {
      mediaDevices: {
        getUserMedia: vi.fn(async () => ({ getTracks: () => [{ stop: stopTrack }] })),
      },
    });

    const onError = vi.fn();
    const handle1 = await startVoiceRecording({ onError });
    recorders[0].onerror?.();
    expect(stopTrack).toHaveBeenCalledTimes(1);
    expect(onError).toHaveBeenCalledTimes(1);
    await expect(handle1.stop()).rejects.toThrow(/Recording failed/i);

    const handle2 = await startVoiceRecording();
    const stopPromise = handle2.stop();
    // Simulate early onstop before the 120ms tail grace timer expires (empty chunks rejects cleanly)
    recorders[1].onstop?.();
    await expect(stopPromise).rejects.toThrow(/No audio captured/i);
    vi.advanceTimersByTime(200);
    expect(recorders[1].stop).not.toHaveBeenCalled();
  });

  it("does not blacklist cached audio on non-4 errors and tears down element; blacklists code 4 when online", () => {
    process.env.NEXT_PUBLIC_SUPABASE_URL = "https://example.supabase.co";
    const instances: FakeAudio[] = [];
    class FakeAudio {
      crossOrigin = "";
      preload = "";
      src = "";
      playbackRate = 1;
      error: { code: number } | null = null;
      onplaying: (() => void) | null = null;
      onended: (() => void) | null = null;
      onerror: (() => void) | null = null;
      pause = vi.fn();
      removeAttribute = vi.fn();
      load = vi.fn();
      play = vi.fn(() => Promise.resolve());
      constructor() {
        instances.push(this);
      }
    }
    vi.stubGlobal("window", {
      speechSynthesis: {
        speaking: false,
        pending: false,
        paused: false,
        getVoices: () => [{ name: "Google US", lang: "fr-FR", localService: false, default: true }],
        speak: vi.fn(),
        cancel: vi.fn(),
        resume: vi.fn(),
      },
      setTimeout: globalThis.setTimeout.bind(globalThis),
      clearTimeout: globalThis.clearTimeout.bind(globalThis),
    });
    vi.stubGlobal("SpeechSynthesisUtterance", class {
      text: string;
      constructor(t: string) {
        this.text = t;
      }
    });
    vi.stubGlobal("Audio", FakeAudio);
    vi.stubGlobal("navigator", { onLine: true });

    const netKey = "listening/fr/batch3-net-err.mp3";
    const netUrl = getCachedAudioPublicUrl(netKey)!;
    playCachedAudioOrTts({ objectKey: netKey, fallbackText: "bonjour", language: "FR" });
    const a1 = instances[instances.length - 1];
    a1.error = { code: 2 };
    a1.onerror?.();
    expect(isCachedAudioKnownMissing(netUrl)).toBe(false);
    expect(a1.pause).toHaveBeenCalled();
    expect(a1.removeAttribute).toHaveBeenCalledWith("src");
    expect(a1.load).toHaveBeenCalled();

    const missingKey = "listening/fr/batch3-missing-4.mp3";
    const missingUrl = getCachedAudioPublicUrl(missingKey)!;
    playCachedAudioOrTts({ objectKey: missingKey, fallbackText: "salut", language: "FR" });
    const a2 = instances[instances.length - 1];
    a2.error = { code: 4 };
    a2.onerror?.();
    expect(isCachedAudioKnownMissing(missingUrl)).toBe(true);
    stopAllAudio();
  });

  it("throws AiUpstreamError on invalid or non-object OpenRouter JSON and remaps/drops watch quiz correctIndex", async () => {
    process.env.OPENROUTER_API_KEY = "sk-or-test-key-12345";

    globalThis.fetch = vi.fn(async () => new Response("not-json", { status: 200 }));
    await expect(
      generateWatchVideoQuiz({ language: "FR", title: "T", transcript: "Bonjour le monde." })
    ).rejects.toBeInstanceOf(AiUpstreamError);

    globalThis.fetch = vi.fn(async () => new Response("[]", { status: 200 }));
    await expect(
      generateWatchVideoQuiz({ language: "FR", title: "T", transcript: "Bonjour le monde." })
    ).rejects.toBeInstanceOf(AiUpstreamError);

    const payload = {
      comprehension: [
        {
          question: "Shifted",
          options: ["  ", "First", "Second", "Third"],
          correctIndex: 2,
          explanation: "Second wins.",
          explanationPt: "Segunda vence.",
        },
        {
          question: "Blank target",
          options: ["", "A", "B"],
          correctIndex: 0,
          explanation: "Should drop.",
        },
        {
          question: "Out of range",
          options: ["A", "B"],
          correctIndex: 5,
          explanation: "Should drop.",
        },
        {
          question: "Missing index",
          options: ["A", "B"],
          explanation: "Should drop.",
        },
        {
          question: "Capped out target",
          options: ["1", "2", "3", "4", "5"],
          correctIndex: 4,
          explanation: "Should drop.",
        },
        {
          question: "Kept within cap",
          options: ["1", "2", "3", "4", "5"],
          correctIndex: 3,
          explanation: "Fourth stays.",
        },
      ],
      keyPhrases: [],
    };
    globalThis.fetch = vi.fn(
      async () =>
        new Response(
          JSON.stringify({
            choices: [{ message: { content: JSON.stringify(payload) } }],
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        )
    );
    const quiz = await generateWatchVideoQuiz({
      language: "FR",
      title: "T",
      transcript: "Bonjour le monde.",
    });
    expect(quiz.comprehension).toHaveLength(2);
    expect(quiz.comprehension[0]).toMatchObject({
      question: "Shifted",
      options: ["First", "Second", "Third"],
      correctIndex: 1,
    });
    expect(quiz.comprehension[1]).toMatchObject({
      question: "Kept within cap",
      options: ["1", "2", "3", "4"],
      correctIndex: 3,
    });
  });
});
