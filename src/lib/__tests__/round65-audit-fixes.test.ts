import { describe, expect, it } from "vitest";
import { isSameJapaneseAnswerIgnoringScript } from "@/components/study/ProductionFeedbackCard";
import {
  clearMismatchedWeeklyAwardedSet,
  countWeeklyChatAwardSlotsUnion,
  readWeeklyAwardedSet,
  sanitizeHydratedGardenActive,
  writeWeeklyAwardedSet,
} from "@/context/NookProvider";
import { segmentJpPlainTappableWords } from "@/lib/reading-helpers";
import { computeChunkSeekRatio } from "@/components/desk/GradedReaderView";
import { checkFormationAnswerWithDetail } from "@/lib/formation-drill";
import { FORMATION_DRILLS } from "@/data/formation-drills";
import { CURATED_WATCH_VIDEOS } from "@/data/watch-videos";
import { SEED_STUDY_ITEMS } from "@/data/curriculum-seed";
import { TADOKU_BOOKS } from "@/data/tadoku-books";
import type { CompositionEntry, GardenActiveState, VocabPayload } from "@/types/nook";

const words = (s: string) => segmentJpPlainTappableWords(s).map((t) => t.text);

describe("Round 65 wave A audit regression fixes", () => {
  it("matches mixed kanji+kana and katakana long-vowel answers in isSameJapaneseAnswerIgnoringScript", () => {
    expect(
      isSameJapaneseAnswerIgnoringScript(
        "私はさくら大学の学生です。",
        "わたしはさくら大学の学生です。",
        "わたしはさくらだいがくのがくせいです。"
      )
    ).toBe(true);
    expect(
      isSameJapaneseAnswerIgnoringScript(
        "えれべーたーはあちらです",
        "エレベーターはあちらです。",
        "エレベーターはあちらです。"
      )
    ).toBe(true);
    expect(
      isSameJapaneseAnswerIgnoringScript(
        "えれべえたあはあちらです",
        "エレベーターはあちらです。",
        "エレベーターはあちらです。"
      )
    ).toBe(true);
  });

  it("sanitizes malformed gardenActive and unions cross-device weekly chat IDs", () => {
    const fallback: GardenActiveState = { speciesId: "camellia", language: "JP", stage: 0 };
    expect(
      sanitizeHydratedGardenActive({ speciesId: "unknown", language: "JP", stage: 1 }, fallback)
    ).toEqual(fallback);
    const cleaned = sanitizeHydratedGardenActive(
      { speciesId: "camellia", language: "JP", stage: 2, secondarySpeciesId: "unknown" },
      fallback
    );
    expect(cleaned.speciesId).toBe("camellia");
    expect(cleaned.secondarySpeciesId).toBeUndefined();

    // Device A awarded id-1 on Sunday evening (Start tomorrow early -> Monday week),
    // Device B completed id-2 on Monday afternoon -> union must equal 2, not max(1, 1).
    const chatB: CompositionEntry = {
      id: "id-2",
      language: "JP",
      prompt: "[Chat] Café",
      essayText: "You: こんにちは\nNook: こんにちは\nYou: コーヒーをください\nNook: はい\nYou: いくらですか\nNook: 500円です\nYou: ありがとう",
      grading: {
        accuracyScore: 90,
        naturalnessSummary: "ok",
        corrections: [],
        patternsUsed: [],
        kanjiUsed: [],
        kanaForLearnedKanji: [],
      },
      createdAt: "2026-12-14T17:00:00.000Z", // Monday 14:00 BRT
    };
    const slots = countWeeklyChatAwardSlotsUnion(
      [chatB],
      new Set(["chat:id-1"]),
      "2026-12-14",
      "2026-12-15"
    );
    expect(slots).toBe(2);
  });

  it("scopes weekly awarded storage by userId and clears mismatched guest awards", () => {
    const store = new Map<string, string>();
    const prevWindow = globalThis.window;
    Object.defineProperty(globalThis, "window", {
      configurable: true,
      value: {
        localStorage: {
          getItem: (k: string) => store.get(k) ?? null,
          setItem: (k: string, v: string) => store.set(k, v),
          removeItem: (k: string) => store.delete(k),
        },
      },
    });
    try {
      writeWeeklyAwardedSet("2026-12-14", new Set(["read:story-1"]), null);
      expect(readWeeklyAwardedSet("2026-12-14", null).has("read:story-1")).toBe(true);
      expect(readWeeklyAwardedSet("2026-12-14", "user-123").size).toBe(0);
      clearMismatchedWeeklyAwardedSet("user-123");
      expect(readWeeklyAwardedSet("2026-12-14", null).size).toBe(0);
    } finally {
      Object.defineProperty(globalThis, "window", {
        configurable: true,
        value: prevWindow,
      });
    }
  });

  it("fixes JP segmentation for 少し/同じ/split i-adjectives, 聞こえた/閉じた/過ごしました, and 寒くなった", () => {
    expect(words("少し待ってください。")).toEqual(["少し", "待って"]);
    expect(words("少し寝ます。")).toEqual(["少し", "寝ます"]);
    expect(words("同じ人がいます。")).toEqual(["同じ", "人"]);
    expect(words("高い山ない。")).toEqual(["高い", "山", "ない"]);
    expect(words("清い水が流れる。")).not.toContain("清い水");
    expect(words("清い水が流れる。")).toContain("水");
    expect(words("声が聞こえました。")).toEqual(["声", "聞こえました"]);
    expect(words("目を閉じた。")).toEqual(["目", "閉じた"]);
    expect(words("静かに過ごしました。")).toEqual(["静か", "過ごしました"]);
    expect(words("寒くなった。")).toEqual(["寒く"]);
    expect(words("立ち上がって")).toEqual(["立ち上がって"]);
    expect(words("思い込んでいます")).toEqual(["思い込んでいます"]);
  });

  it("computes proportional pre-play seek ratios for graded reader chunks", () => {
    const chunks = [{ text: "12345" }, { text: "12345" }, { text: "1234567890" }];
    expect(computeChunkSeekRatio(chunks, 0)).toBe(0);
    expect(computeChunkSeekRatio(chunks, 1)).toBeCloseTo(0.25, 5);
    expect(computeChunkSeekRatio(chunks, 2)).toBeCloseTo(0.5, 5);
  });

  it("accepts MNN full and kana forms in formation drills", () => {
    const drill = (pool: string, promptPart: string) => {
      const found = (FORMATION_DRILLS[pool] ?? []).find((d) => d.prompt.includes(promptPart));
      expect(found, `${pool}:${promptPart}`).toBeDefined();
      return found!;
    };
    expect(checkFormationAnswerWithDetail("花に水をやる", drill("mnn-41:0", "花に水をあげる").accepted, "JP").passed).toBe(true);
    expect(
      checkFormationAnswerWithDetail("パスポートをなくしたばあいは", drill("mnn-45:0", "パスポート").accepted, "JP").passed
    ).toBe(true);
    expect(
      checkFormationAnswerWithDetail("あめがふっているようです", drill("mnn-47:0", "雨が降っている").accepted, "JP").passed
    ).toBe(true);
  });

  it("uses English explanations in curated watch videos, removes duplicate BKB 毎月, and fixes BKB/Tadoku copy", () => {
    const allExps = CURATED_WATCH_VIDEOS.flatMap((v) => (v.comprehension ?? []).map((q) => q.explanation));
    expect(allExps.length).toBe(42);
    for (const exp of allExps) {
      expect(exp).not.toMatch(/^(?:Pendant|Durant|La vidéo|Les |Le |Comme |En |Un |Une |Avec |Plus |Grâce|Dans |C'est )/);
    }
    const bkb10Maigetsu = SEED_STUDY_ITEMS.filter(
      (i) => i.unitId === "bkb-10" && (i.payload as VocabPayload).word === "毎月"
    );
    expect(bkb10Maigetsu.length).toBe(1);
    const okureru = SEED_STUDY_ITEMS.find((i) => i.id === "bkb-14-v-to-delay-11");
    expect((okureru?.payload as VocabPayload).meaning).toBe("to be late, to be delayed");
    const nimotsu = SEED_STUDY_ITEMS.find((i) => i.id === "bkb-7-v-a-baggage-22");
    expect((nimotsu?.payload as VocabPayload).meaning).toBe("baggage, luggage");
    const nessy = TADOKU_BOOKS.find((b) => b.id === "tadoku-7029");
    expect(nessy?.comprehension?.[0]?.explanationPt).not.toContain("salmon trout");
  });
});
