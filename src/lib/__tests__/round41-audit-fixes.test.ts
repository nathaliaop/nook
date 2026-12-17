import { afterEach, describe, expect, it, vi } from "vitest";
import { SEED_STUDY_ITEMS } from "@/data/curriculum-seed";
import {
  AiUpstreamError,
  defineWordInContext,
  gradeWeeklyComposition,
} from "@/lib/ai/openrouter";
import { resolveSpeechBcp47, scoreVoiceForBcp47, scoreVoiceForLanguage } from "@/lib/audio/tts";
import { parseBackupPayload } from "@/lib/backup";
import { sendBackupEmailViaResend } from "@/lib/backup-email";
import {
  buildReadingWordLookup,
  segmentJpPlainTappableWords,
  tokenizeTextWithGlossary,
} from "@/lib/reading-helpers";
import type { NookStoreState } from "@/types/nook";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("Round 41 — sendBackupEmailViaResend returns final filename", () => {
  it("returns ok: true with filename on successful send", async () => {
    const prevKey = process.env.RESEND_API_KEY;
    process.env.RESEND_API_KEY = "re_test_key";
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response(JSON.stringify({ id: "email-1" }), { status: 200 }))
    );
    try {
      const res = await sendBackupEmailViaResend({
        toEmail: "user@example.com",
        isPt: false,
        filename: "nook-backup-2026-12-17.json",
        content: '{"version":1}',
        summary: {
          studiedLessons: 1,
          studiedCards: 2,
          gardenBlooms: 0,
          essays: 0,
          voiceChats: 0,
          reads: 0,
          watches: 0,
        },
      });
      expect(res).toEqual({ ok: true, filename: "nook-backup-2026-12-17.json" });
    } finally {
      if (prevKey === undefined) delete process.env.RESEND_API_KEY;
      else process.env.RESEND_API_KEY = prevKey;
    }
  });
});

describe("Round 41 — backup.ts UUID normalization, unsafe keys, and koreaderCards trimming", () => {
  it("deduplicates case-insensitive UUIDs, strips __proto__, and trims koreaderCards external_id", () => {
    const uuidUpper = "550E8400-E29B-41D4-A716-446655440000";
    const uuidLower = uuidUpper.toLowerCase();
    const payload = {
      schemaVersion: 1,
      exportedAt: "2026-12-17T20:00:00.000Z",
      state: {
        reviewStates: {},
        unitStates: {},
        dailyEffort: { studyDate: "2026-12-17", effortPoints: 0, dailyStageAwarded: false },
        gardenActive: { speciesId: "camellia", language: "JP", stage: 1, effortInStage: 0 },
        gardenBlooms: [
          { id: uuidUpper, speciesId: "sakura", reason: "Old", bloomedAt: "2026-12-10T10:00:00.000Z" },
          { id: uuidLower, speciesId: "maple", reason: "New", bloomedAt: "2026-12-11T10:00:00.000Z" },
          { id: "__proto__", speciesId: "camellia", reason: "Unsafe", bloomedAt: "2026-12-12T10:00:00.000Z" },
        ],
        compositions: [
          { id: uuidUpper, language: "JP", prompt: "old", essayText: "e1", grading: {}, createdAt: "2026-12-10T10:00:00.000Z" },
          { id: uuidLower, language: "JP", prompt: "new", essayText: "e2", grading: {}, createdAt: "2026-12-11T10:00:00.000Z" },
          { id: "__proto__", language: "JP", prompt: "bad", essayText: "e3", grading: {}, createdAt: "2026-12-12T10:00:00.000Z" },
        ],
      },
      koreaderCards: [
        { id: " k-1 ", external_id: " ext-1 ", word: "猫", language: "ja", definition: "old" },
        { id: "k-2", external_id: "ext-1", word: "猫", language: "ja", definition: "new" },
      ],
    };
    const fallbackDefaults = {
      unitStates: {},
      reviewStates: {},
      dailyEffort: { studyDate: "2026-12-17", effortPoints: 0, dailyStageAwarded: false },
      gardenActive: { speciesId: "camellia", language: "JP", stage: 1, effortInStage: 0 },
      gardenBlooms: [],
      compositions: [],
      extraItems: [],
      settings: {
        uiLocale: "en",
        theme: "dark",
        showAllLang: true,
        autoGuidedKanji: false,
        autoPlayAudio: false,
        tripModeStartedAt: null,
        essayCredits: 2,
      },
    } as unknown as NookStoreState;

    const parsed = parseBackupPayload(JSON.stringify(payload), fallbackDefaults);
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    expect(parsed.state.gardenBlooms.map((b) => b.id)).toEqual([uuidLower, "restored-0"]);
    expect(parsed.state.gardenBlooms[0]?.reason).toBe("New");
    expect(parsed.state.compositions).toHaveLength(1);
    expect(parsed.state.compositions[0]?.id).toBe(uuidLower);
    expect(parsed.state.compositions[0]?.prompt).toBe("new");
    expect(parsed.koreaderCards).toHaveLength(1);
    expect(parsed.koreaderCards?.[0]?.external_id).toBe("ext-1");
    expect(parsed.koreaderCards?.[0]?.definition).toBe("new");
  });
});

describe("Round 41 — openrouter NFD normalization, exclusions, adverbs, and AiUpstreamError", () => {
  it("normalizes NFD French text and handles updated exclusions/adverbs/participles", async () => {
    const prevKey = process.env.OPENROUTER_API_KEY;
    delete process.env.OPENROUTER_API_KEY;
    try {
      for (const phrase of [
        "Il cre\u0301ait lundi un plan.",
        "Il cre\u0301ait trois ide\u0301es.",
        "Bien que ce soit lundi.",
        "Bien qu'il soit mauvais.",
        "Bien qu'il soit français.",
        "Bien que ce soit celui que je veux.",
        "Il faut soit trois, soit quatre pommes.",
        "Il faut qu'il ait foi en lui.",
        "Il faut qu'il soit étroit.",
      ]) {
        const res = await gradeWeeklyComposition({ language: "FR", prompt: "test", essayText: phrase });
        expect(res.patternsUsed, phrase).not.toContain("subjonctif passé (Défi 3 U5)");
      }

      for (const phrase of [
        "Bien qu'il ait parle\u0301.",
        "Je suis content qu'il ait beaucoup travaillé.",
        "Je suis ravi qu'il soit enfin arrivé.",
        "Bien qu'il ait vraiment compris.",
        "Je regrette qu'elle n'ait même pas répondu.",
        "Bien que la réponse soit due demain.",
        "Je suis surpris qu'il se soit tu.",
      ]) {
        const res = await gradeWeeklyComposition({ language: "FR", prompt: "test", essayText: phrase });
        expect(res.patternsUsed, phrase).toContain("subjonctif passé (Défi 3 U5)");
      }

      await expect(
        defineWordInContext({ word: "猫", language: "JP", sentence: "猫が好きです。" })
      ).rejects.toBeInstanceOf(AiUpstreamError);
    } finally {
      if (prevKey !== undefined) process.env.OPENROUTER_API_KEY = prevKey;
    }
  });
});

describe("Round 41 — TTS BCP-47 primary subtag boundary and underscore normalization", () => {
  it("does not cross-match fi/fil or ko/kok and normalizes underscores", () => {
    expect(resolveSpeechBcp47("en_US", "JP")).toBe("en-US");
    expect(
      scoreVoiceForBcp47(
        { name: "Google Filipino", lang: "fil-PH", localService: false, default: false },
        "fi-FI"
      )
    ).toBe(-1000);
    expect(
      scoreVoiceForBcp47(
        { name: "Konkani", lang: "kok-IN", localService: false, default: false },
        "ko-KR"
      )
    ).toBe(-1000);
    expect(
      scoreVoiceForLanguage(
        { name: "Nanami", lang: "ja_JP", localService: false, default: false },
        "JP"
      )
    ).toBe(
      scoreVoiceForLanguage(
        { name: "Nanami", lang: "ja-JP", localService: false, default: false },
        "JP"
      )
    );
  });
});

describe("Round 41 — JP reading-helpers segmentation and ambiguous stem fixes", () => {
  it("handles precededByTeDe split pass, ambiguous stems, ておきます, and shipped splits", () => {
    const texts = (s: string, opts?: { leadingKanji?: string; precededByTeDe?: boolean }) =>
      segmentJpPlainTappableWords(s, opts).map((t) => t.text);

    expect(texts("はいけない", { precededByTeDe: true })).toEqual(["いけない"]);
    expect(texts("れたよ", { leadingKanji: "忘" })).not.toContain("たよ");
    expect(texts("彼らしく")).toEqual(["彼らしく"]);
    expect(texts("のむこう")).toEqual(["むこう"]);
    expect(texts("べたいと", { leadingKanji: "食" })).not.toContain("いと");
    expect(texts("しそうなお", { leadingKanji: "悲" })).not.toContain("なお");

    const lookup = buildReadingWordLookup({
      language: "JP",
      glossary: [],
      allItems: SEED_STUDY_ITEMS,
    });
    const matchedWords = (s: string) =>
      tokenizeTextWithGlossary(s, "JP", lookup)
        .filter((t) => t.entry)
        .map((t) => t.entry!.word);

    expect(matchedWords("やさしいおじいさん")).not.toContain("易しい");
    expect(matchedWords("目にとまりました")).not.toContain("泊まります");
    expect(matchedWords("目にとまりました")).not.toContain("泊まる");
    expect(matchedWords("生まれてはじめて雪を見た")).not.toContain("始めます");
    expect(matchedWords("かえって人が")).not.toContain("帰ります");
    expect(matchedWords("仙人にはなれなかったな")).not.toContain("慣れます");
    expect(matchedWords("肩までつかった")).not.toContain("使います");
    expect(matchedWords("食べておきます")).not.toContain("起きます");
    expect(matchedWords("しまっておきました")).not.toContain("起きます");
    expect(matchedWords("どこからか")).not.toContain("どこか");
  });
});
