import { describe, expect, it } from "vitest";
import { toRomaji } from "wanakana";
import { japaneseKanaToRomaji } from "@/lib/romaji";
import {
  buildStudyQueueDetailed,
  resolveActiveStudyQueue,
  resolveEffectiveStudyDate,
} from "@/lib/fsrs";
import {
  addSavedForLaterForDate,
  getActiveSavedForLaterIds,
} from "@/lib/saved-for-later";
import type { CurriculumUnit, StudyItem } from "@/types/nook";

describe("Round 5 Batch B — safeToRomaji long carry boundary accuracy", () => {
  it("preserves yoon digraphs and trigraphs across fallback chunk boundaries", () => {
    const cases = [
      `${"ー".repeat(511)}きゃ`,
      `${"っ".repeat(511)}きゃ`,
      `${"ッ".repeat(511)}キャ`,
      `${"ん".repeat(511)}きゃ`,
      `${"ー".repeat(510)}っきゃ`,
      `${"ー".repeat(511)}しゅ`,
      `${"ー".repeat(511)}ちぃ`,
      `${"ー".repeat(511)}フィ`,
    ];
    for (const input of cases) {
      expect(japaneseKanaToRomaji(input)).toBe(toRomaji(input).toLowerCase());
    }
  });

  it("does not re-attach ッ or ン carry across intervening ・/ヵ/ヶ before ー", () => {
    const cases = [
      `ッ${"・".repeat(511)}ーカ`,
      `ン${"・".repeat(511)}ーア`,
      `ッ${"ヵ".repeat(511)}ーカ`,
      `ン${"ヶ".repeat(511)}ーア`,
      `ッ${"ー".repeat(510)}・ーカ`,
      `ン${"ー".repeat(510)}・ーア`,
      `ッ${"ー".repeat(511)}カ`,
      `ン${"ー".repeat(511)}ア`,
      `ッ${"ー".repeat(511)}ーカ`,
      `ン${"ー".repeat(511)}ーア`,
    ];
    for (const input of cases) {
      expect(japaneseKanaToRomaji(input)).toBe(toRomaji(input).toLowerCase());
    }
  });

  it("matches direct toRomaji across randomized multi-boundary carry-heavy strings", () => {
    const alphabet = ["ー", "・", "ヵ", "ヶ", "っ", "ッ", "ん", "ン", "き", "ゃ", "カ", "ア", "シ", "ュ"];
    let seed = 0x5f3759df;
    const nextInt = (max: number) => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed % max;
    };
    for (let trial = 0; trial < 80; trial += 1) {
      const len = 510 + nextInt(600);
      let s = "";
      for (let i = 0; i < len; i += 1) {
        s += alphabet[nextInt(alphabet.length)];
      }
      expect(japaneseKanaToRomaji(s)).toBe(toRomaji(s).toLowerCase());
    }
  });
});

describe("Round 5 Batch B — Grading backfill detection and grace-window date ordering", () => {
  it("detects when grading the sole visible new card still backfills another unseen card", () => {
    const unit: CurriculumUnit = {
      id: "jp-test-1",
      track: "mnn",
      code: "L1",
      language: "JP",
      title: "Test Unit",
      sortOrder: 1,
    };
    const makeVocab = (id: string, word: string): StudyItem => ({
      id,
      unitId: unit.id,
      language: "JP",
      exerciseType: "vocab",
      isQuickEligible: true,
      payload: {
        word,
        reading: "あ",
        meaning: word,
        contextSentence: word,
        exampleSentence: word,
        exampleEnglish: word,
      },
    });
    const makeKanji = (id: string, kanji: string): StudyItem => ({
      id,
      unitId: unit.id,
      language: "JP",
      exerciseType: "kanji",
      isQuickEligible: false,
      payload: {
        promptKana: "[あ]",
        promptMeaning: kanji,
        targetKanji: kanji,
        fullWord: kanji,
        strokeCount: 3,
      },
    });

    const items = [
      makeVocab("v1", "一"),
      makeVocab("v2", "二"),
      makeKanji("k1", "山"),
      makeKanji("k2", "川"),
    ];
    const hiddenIds = new Set(["k1"]);
    const now = new Date("2026-12-15T12:00:00.000Z");

    const before = buildStudyQueueDetailed({
      units: [unit],
      unitStates: { [unit.id]: "sprint" },
      items,
      reviewStates: {},
      langFilter: "JP",
      canSpeak: true,
      canListen: true,
      aiEnabled: true,
      maxNewCards: 2,
      effectiveStudyDate: "2026-12-15",
      now,
      promoteLearnAhead: false,
    });
    const activeBefore = resolveActiveStudyQueue(before.queue, before.waitingLearnAhead, hiddenIds);
    expect(activeBefore.queue.map((i) => i.id)).toEqual(["v1"]);

    // After grading v1 right, remaining new-card budget drops 2 -> 1 and v1 leaves unseen items,
    // so v2 shifts into slot 0 and backfills the active stream.
    const after = buildStudyQueueDetailed({
      units: [unit],
      unitStates: { [unit.id]: "sprint" },
      items: items.filter((i) => i.id !== "v1"),
      reviewStates: {},
      langFilter: "JP",
      canSpeak: true,
      canListen: true,
      aiEnabled: true,
      maxNewCards: 1,
      effectiveStudyDate: "2026-12-15",
      now,
      promoteLearnAhead: false,
    });
    const activeAfter = resolveActiveStudyQueue(after.queue, after.waitingLearnAhead, hiddenIds);
    expect(activeAfter.queue.map((i) => i.id)).toEqual(["v2"]);
  });

  it("keeps saved-for-later attached to yesterday when grace-window undo reverts completion first", () => {
    const graceNow = new Date("2026-12-15T04:30:00.000Z"); // 01:30 America/Sao_Paulo
    const yesterday = "2026-12-14";
    const completedYesterday = {
      studyDate: yesterday,
      effortPoints: 5,
      dailyStageAwarded: true,
    };
    expect(resolveEffectiveStudyDate(completedYesterday, graceNow)).toBe("2026-12-15");

    const revertedYesterday = { ...completedYesterday, dailyStageAwarded: false };
    const effectiveAfterRevert = resolveEffectiveStudyDate(revertedYesterday, graceNow);
    expect(effectiveAfterRevert).toBe(yesterday);

    const saved = addSavedForLaterForDate(undefined, "card-s1", effectiveAfterRevert);
    expect(saved.date).toBe(yesterday);
    expect(getActiveSavedForLaterIds(saved, yesterday)).toEqual(["card-s1"]);
  });
});
