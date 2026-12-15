import { describe, expect, it } from "vitest";
import { createEmptyCard, State } from "ts-fsrs";
import { toKana, toRomaji } from "wanakana";
import { checkClozeAnswer } from "@/lib/formation-drill";
import { gradeBinaryReview, hydrateCard } from "@/lib/fsrs";
import { getStudiedBkbKanjiSet, summarizeUnlockedCurriculum } from "@/lib/furigana";
import {
  convertJapaneseRomajiAtCaret,
  finalizeJapaneseRomaji,
  japaneseKanaToRomaji,
} from "@/lib/romaji";
import { shouldClearRepUndoAfterSync } from "@/lib/undo";
import type { NookStoreState, ReviewState, StudyItem, UserSettings } from "@/types/nook";

function makeBaseSettings(): UserSettings {
  return {
    theme: "dark",
    uiLocale: "en",
    showAllLang: true,
    autoGuidedKanji: false,
    autoPlayAudio: false,
    tripModeStartedAt: null,
    essayCredits: 2,
    essayNextCreditAt: "2026-12-22T00:00:00.000Z",
    lastDocsSyncedAt: null,
  };
}

function makeBaseState(): NookStoreState {
  return {
    unitStates: {},
    reviewStates: {},
    dailyEffort: {
      studyDate: "2026-12-15",
      effortPoints: 8,
      dailyStageAwarded: false,
    },
    gardenActive: {
      speciesId: "camellia",
      language: "JP",
      stage: 1,
      effortInStage: 4,
      plantedAt: "2026-12-10T12:00:00.000Z",
    },
    gardenBlooms: [],
    compositions: [],
    extraItems: [],
    settings: makeBaseSettings(),
  };
}

describe("Round 4 Batch B — FSRS v6 memory bounds and backward clock skew", () => {
  it("repairs invalid FSRS v6 memory states (sub-sMin stability, half-zero fresh pairs) so gradeBinaryReview never throws", () => {
    const now = new Date("2026-12-15T12:00:00.000Z");
    const corruptCases = [
      {
        ...createEmptyCard(now),
        state: 99 as unknown as State,
        stability: 5,
        difficulty: Number.NaN,
      },
      {
        ...createEmptyCard(now),
        state: State.New,
        stability: 0,
        difficulty: 5,
      },
      {
        ...createEmptyCard(now),
        state: State.New,
        stability: 1,
        difficulty: 0.5,
      },
      {
        ...createEmptyCard(now),
        state: State.Review,
        stability: 0.0005,
        difficulty: 5,
        reps: 2,
        last_review: new Date("2026-12-14T12:00:00.000Z"),
      },
    ];

    for (const badCard of corruptCases) {
      const hydrated = hydrateCard(badCard);
      const rev: ReviewState = {
        itemId: "item-1",
        fsrsCard: hydrated,
        sprintRightCount: 1,
        isBacklogTrickle: false,
        deferredUntil: null,
        lapseCount: 0,
        lastMissedAt: null,
      };
      const graded = gradeBinaryReview(rev, "item-1", true, { now });
      expect(Number.isFinite(graded.fsrsCard.stability)).toBe(true);
      expect(graded.fsrsCard.stability).toBeGreaterThanOrEqual(0.001);
      expect(graded.fsrsCard.difficulty).toBeGreaterThanOrEqual(1);
      expect(graded.fsrsCard.difficulty).toBeLessThanOrEqual(10);
    }
  });

  it("clamps future last_review caused by backward clock skew across UTC midnight", () => {
    const now = new Date("2026-12-15T23:59:00.000Z");
    const card = {
      ...createEmptyCard(now),
      state: State.Review,
      stability: 5,
      difficulty: 5,
      reps: 2,
      last_review: new Date("2026-12-16T00:01:00.000Z"),
    };
    const rev: ReviewState = {
      itemId: "skew-1",
      fsrsCard: card,
      sprintRightCount: 1,
      isBacklogTrickle: false,
      deferredUntil: null,
      lapseCount: 0,
      lastMissedAt: null,
    };
    const graded = gradeBinaryReview(rev, "skew-1", true, { now });
    expect(graded.fsrsCard.reps).toBe(3);
    expect(graded.fsrsCard.due.getTime()).toBeGreaterThan(now.getTime());
  });
});

describe("Round 4 Batch B — Romaji and Cloze wanakana edge cases", () => {
  it("matches wanakana toKana across 512-char boundaries for xn, xnn, l/x+t runs, and uppercase consonants", () => {
    const cases = [
      "b".repeat(507) + "xn" + "b".repeat(5),
      "b".repeat(506) + "xn" + "b".repeat(6),
      "b".repeat(505) + "xnn" + "b".repeat(5),
      "b".repeat(505) + "xnnn" + "b".repeat(5),
      "b".repeat(506) + "ltttttsu",
      "b".repeat(507) + "xttttsu",
      "K".repeat(513),
      "b".repeat(507) + "K" + "b".repeat(5),
      "b".repeat(508) + "cchya",
      "b".repeat(508) + "sshya",
    ];
    for (const input of cases) {
      expect(convertJapaneseRomajiAtCaret(input, input.length).value).toBe(
        toKana(input, { IMEMode: true })
      );
      expect(finalizeJapaneseRomaji(input)).toBe(toKana(input, { IMEMode: false }));
    }
  });

  it("matches wanakana toRomaji across 512-char boundaries for ・/ヵ/ヶ before ー and long ー/ッ/ン runs", () => {
    const cases = [
      "コ".repeat(511) + "・ー",
      "ア".repeat(510) + "コ・ー",
      "コ".repeat(511) + "ヵー",
      "コ".repeat(511) + "ヶー",
      "コ".repeat(496) + "ー".repeat(18),
      "コ" + "ー".repeat(600),
      "キャ" + "ー".repeat(600),
      "ン" + "ー".repeat(511) + "ア",
      "ッ" + "ー".repeat(511) + "コ",
      "ん" + "ー".repeat(511) + "あ",
    ];
    for (const input of cases) {
      expect(japaneseKanaToRomaji(input)).toBe(toRomaji(input).toLowerCase());
    }
  });

  it("does not overflow call stack in checkClozeAnswer on very long non-kana inputs", () => {
    const res = checkClozeAnswer({
      userInput: "b".repeat(20_000),
      acceptedAnswers: ["たべる"],
      language: "JP",
    });
    expect(res.passed).toBe(false);

    // Still accepts katakana -> hiragana and choonpu folding
    expect(
      checkClozeAnswer({
        userInput: "コーヒー",
        acceptedAnswers: ["こーひー"],
        language: "JP",
      }).passed
    ).toBe(true);
  });
});

describe("Round 4 Batch B — Undo sync invalidation and furigana prototype safety", () => {
  it("invalidates active rep undo when cloud sync changes orchard or unit/Defi/stream-lock slices captured by snapshot", () => {
    const prev = makeBaseState();
    prev.settings.orchard = {
      active: {
        PT: {
          speciesId: "jabuticaba",
          language: "PT",
          stage: 4,
          effortInStage: 0,
          plantedAt: "2026-12-01T00:00:00.000Z",
        },
      },
      harvests: [],
    };
    const nextAfterHarvest: NookStoreState = {
      ...prev,
      settings: {
        ...prev.settings,
        orchard: {
          active: {
            PT: {
              speciesId: "caju",
              language: "PT",
              stage: 0,
              effortInStage: 0,
              plantedAt: "2026-12-15T11:00:00.000Z",
            },
          },
          harvests: [
            {
              id: "h-1",
              speciesId: "jabuticaba",
              language: "PT",
              harvestedAt: "2026-12-15T11:00:00.000Z",
            },
          ],
        },
      },
    };

    expect(
      shouldClearRepUndoAfterSync(prev, nextAfterHarvest, "ko:pt:1", {
        unitId: "koreader",
        prevOrchard: prev.settings.orchard,
      })
    ).toBe(true);

    // Formatting-only timestamp difference in orchard should NOT invalidate undo
    const nextSameInstant: NookStoreState = {
      ...prev,
      settings: {
        ...prev.settings,
        orchard: {
          active: {
            PT: {
              speciesId: "jabuticaba",
              language: "PT",
              stage: 4,
              effortInStage: 0,
              plantedAt: "2026-12-01T00:00:00+00:00",
            },
          },
          harvests: [],
        },
      },
    };
    expect(
      shouldClearRepUndoAfterSync(prev, nextSameInstant, "ko:pt:1", {
        unitId: "koreader",
        prevOrchard: prev.settings.orchard,
      })
    ).toBe(false);

    // Remote change to unit status captured by snapshot invalidates undo
    const prevUnit = { ...prev, unitStates: { "mnn-1": "maintenance" as const } };
    const nextUnit = { ...prev, unitStates: { "mnn-1": "sprint" as const } };
    expect(
      shouldClearRepUndoAfterSync(prevUnit, nextUnit, "item-1", {
        unitId: "mnn-1",
        prevUnitStatus: "sprint",
      })
    ).toBe(true);
  });

  it("ignores Object.prototype keys in getStudiedBkbKanjiSet and summarizeUnlockedCurriculum", () => {
    const fakeKanji: StudyItem = {
      id: "k-proto",
      unitId: "toString",
      language: "JP",
      exerciseType: "kanji",
      isQuickEligible: true,
      payload: {
        targetKanji: "漢",
        fullWord: "漢字",
        promptKana: "かんじ",
        promptMeaning: "kanji",
        strokeCount: 13,
      },
    };
    expect(getStudiedBkbKanjiSet({}, [fakeKanji]).size).toBe(0);

    const summary = summarizeUnlockedCurriculum(
      [{ id: "toString", track: "mnn", language: "JP", code: "L1", sortOrder: 1 }],
      {},
      "JP"
    );
    expect(summary).toContain("no textbook lessons unlocked yet");
  });
});
