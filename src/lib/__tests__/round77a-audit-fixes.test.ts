import { describe, expect, it } from "vitest";
import { isSameJapaneseAnswerIgnoringScript } from "@/components/study/ProductionFeedbackCard";
import { SEED_STUDY_ITEMS } from "@/data/curriculum-seed";
import { checkClozeAnswer } from "@/lib/formation-drill";
import {
  annotateJapaneseText,
  getMasteredJapaneseWords,
  segmentWordWithReading,
  summarizeUnlockedCurriculum,
} from "@/lib/furigana";
import { validateKanjiFreestyle } from "@/lib/kanjivg";
import { retireCompetingActiveUnits } from "@/lib/unit-limits";
import type { ReviewState, StudyItem, UnitStatus } from "@/types/nook";

function makeJpVocabItem(id: string, word: string, reading: string): StudyItem {
  return {
    id,
    unitId: "mnn-01",
    language: "JP",
    exerciseType: "vocab",
    isQuickEligible: true,
    payload: {
      word,
      reading,
      meaning: "test",
      contextSentence: "",
      exampleSentence: "",
      exampleEnglish: "",
    },
  };
}

function makeMasteredReview(itemId: string): ReviewState {
  return {
    itemId,
    sprintRightCount: 0,
    isBacklogTrickle: false,
    deferredUntil: null,
    lapseCount: 0,
    lastMissedAt: null,
    masteredAt: "2026-01-01T00:00:00.000Z",
    fsrsCard: {
      due: new Date("2026-06-01T00:00:00.000Z"),
      stability: 30,
      difficulty: 4,
      scheduled_days: 30,
      reps: 5,
      lapses: 0,
      state: 2,
      last_review: new Date("2026-05-01T00:00:00.000Z"),
      learning_steps: 0,
    },
  };
}

describe("Round 77a audit fixes", () => {
  describe("Track 1 and Track 2: Unified JP inline-ruby projection", () => {
    it("preserves full-sentence compound readings across partial-ruby boundaries and long ruby annotations", () => {
      const pairs: Array<[string, string]> = [
        ["電しゃに乗ります", "電[でん]車に乗ります"],
        ["上ずな", "上[じょう]手な"],
        ["毎にち行く", "毎[まい]日行く"],
        ["じ動しゃに乗ります", "自[じ]動[どう]車に乗ります"],
        [
          `あ${"か".repeat(29)}！薔薇`,
          `あ漢[${"か".repeat(29)}]！薔薇[ばら]`,
        ],
      ];
      for (const [user, model] of pairs) {
        expect(isSameJapaneseAnswerIgnoringScript(user, model)).toBe(true);
        expect(
          checkClozeAnswer({ userInput: user, acceptedAnswers: [model], language: "JP" }).passed
        ).toBe(true);
      }
    });

    it("matches adjacent custom inline-ruby kanji, unlisted kanji chains, and choonpu contexts (including particle hints)", () => {
      const passingPairs: Array<[string, string]> = [
        ["今日、明日もいく", "今日[こんにち]、明日[みょうにち]も行[い]く"],
        ["市場、店にいく", "市場[しじょう]、店[てん]に行[い]く"],
        ["薔薇、「市場」にいく", "薔薇[ばら]、「市場[しじょう]」に行[い]く"],
        ["檸檬、薔薇、葡萄をかう", "檸檬[れもん]、薔薇[ばら]、葡萄[ぶどう]を買[か]う"],
        ["かれえ、薔薇、檸檬をかう", "カレー、薔薇[ばら]、檸檬[れもん]を買[か]う"],
      ];
      for (const [user, model] of passingPairs) {
        expect(isSameJapaneseAnswerIgnoringScript(user, model)).toBe(true);
        expect(
          checkClozeAnswer({ userInput: user, acceptedAnswers: [model], language: "JP" }).passed
        ).toBe(true);
      }

      expect(
        checkClozeAnswer({
          userInput: "かれえ店わひろい",
          acceptedAnswers: ["カレー店[てん]は広[ひろ]い"],
          language: "JP",
        })
      ).toEqual({
        passed: false,
        particleTypingHint: { expectedParticle: "は", romajiKey: "ha" },
      });
    });

    it("pairs equal-sized ambiguous winner sets in document order even when unrelated sub-runs or full-runs coexist", () => {
      const pairs: Array<[string, string]> = [
        [
          "わたしたちは、これは私です。これは私です。",
          "私[わたし]達[たち]は、これは私[わたくし]です。これは私[わたし]です。",
        ],
        [
          "わたしは学生です。あの、私たちが来た。あの、私たちが来た。",
          "私[わたし]は学生です。あの、私[わたくし]達[たち]が来た。あの、私[わたし]達[たち]が来た。",
        ],
      ];
      for (const [user, model] of pairs) {
        expect(isSameJapaneseAnswerIgnoringScript(user, model)).toBe(true);
        expect(
          checkClozeAnswer({ userInput: user, acceptedAnswers: [model], language: "JP" }).passed
        ).toBe(true);
      }
    });

    it("reuses unambiguous inline ruby when learner writes kanji twice for a kanji+kana model while keeping mixed-reading and false-positive guards intact", () => {
      const reusePairs: Array<[string, string]> = [
        ["これは薔薇で、これは薔薇です", "これは薔薇[ばら]で、これはばらです"],
        ["店が開いた。店が開いた。", "店が開[ひら]いた。店がひらいた。"],
        // Mixed-reading case must still succeed on the primary 1-to-1 pass
        ["店が開いた。店が開いた。", "店が開[ひら]いた。店があいた。"],
      ];
      for (const [user, model] of reusePairs) {
        expect(isSameJapaneseAnswerIgnoringScript(user, model)).toBe(true);
        expect(
          checkClozeAnswer({ userInput: user, acceptedAnswers: [model], language: "JP" }).passed
        ).toBe(true);
      }

      // False-positive guards must remain intact (including conflicting-context reuse rejection)
      expect(
        isSameJapaneseAnswerIgnoringScript("りょこうしゃの行き", "旅[りょ]行[こう]社[しゃ]のこうき")
      ).toBe(false);
      expect(
        isSameJapaneseAnswerIgnoringScript(
          "空の下で、おなかが空きました。",
          "空[そら]の下で、おなかがすきました。"
        )
      ).toBe(true);
      expect(
        isSameJapaneseAnswerIgnoringScript(
          "空の下で、おなかが空きました。",
          "空[そら]の下で、おなかがそらきました。"
        )
      ).toBe(false);
    });
  });

  describe("Track 2: Smart Furigana compound boundaries and numeric expressions", () => {
    it("does not leak mastered sub-word/verb-stem status into unmastered compounds with inline ruby", () => {
      const items = [
        makeJpVocabItem("v-hon", "本", "ほん"),
        makeJpVocabItem("v-gakusei", "学生", "がくせい"),
        makeJpVocabItem("v-miru", "見る", "みる"),
        makeJpVocabItem("v-kane", "金", "かね"),
        makeJpVocabItem("v-motsu", "持つ", "もつ"),
      ];
      const reviews: Record<string, ReviewState> = {};
      for (const item of items) reviews[item.id] = makeMasteredReview(item.id);
      const mastered = getMasteredJapaneseWords(reviews, items);

      expect(annotateJapaneseText("本[ほん]屋[や]", new Set(), false, mastered)).toEqual([
        { text: "本", furigana: "ほん" },
        { text: "屋", furigana: "や" },
      ]);
      expect(annotateJapaneseText("日[に]本[ほん]語[ご]", new Set(), false, mastered)).toEqual([
        { text: "日", furigana: "に" },
        { text: "本", furigana: "ほん" },
        { text: "語", furigana: "ご" },
      ]);
      expect(annotateJapaneseText("大[だい]学生[がくせい]", new Set(), false, mastered)).toEqual([
        { text: "大", furigana: "だい" },
        { text: "学生", furigana: "がくせい" },
      ]);
      expect(annotateJapaneseText("花[はな]見[み]する", new Set(), false, mastered)).toEqual([
        { text: "花", furigana: "はな" },
        { text: "見", furigana: "み" },
        { text: "する" },
      ]);
      expect(annotateJapaneseText("お金[かね]持[も]ち", new Set(), false, mastered)).toEqual([
        { text: "お" },
        { text: "金", furigana: "かね" },
        { text: "持", furigana: "も" },
        { text: "ち" },
      ]);

      // Mastered enclosing compound still suppresses all constituent spans
      const honya = makeJpVocabItem("v-honya", "本屋", "ほんや");
      const masteredWithHonya = getMasteredJapaneseWords(
        { ...reviews, [honya.id]: makeMasteredReview(honya.id) },
        [...items, honya]
      );
      expect(annotateJapaneseText("本[ほん]屋[や]", new Set(), false, masteredWithHonya)).toEqual([
        { text: "本" },
        { text: "屋" },
      ]);
    });

    it("keeps numeric expression 2、3日 intact in getMasteredJapaneseWords and segmentWordWithReading", () => {
      const mnn23 = SEED_STUDY_ITEMS.find((i) => i.id === "mnn-17-v-two-or-three-days-26");
      expect(mnn23).toBeDefined();
      const mastered = getMasteredJapaneseWords({ [mnn23!.id]: makeMasteredReview(mnn23!.id) }, [
        mnn23!,
      ]);

      expect(mastered.exactWords.has("2、3日")).toBe(true);
      expect(mastered.exactWords.has("3日")).toBe(false);
      expect(segmentWordWithReading("3日", "さんにち", new Set(), mastered, false)).not.toEqual([
        { text: "3日" },
      ]);
      expect(segmentWordWithReading("2、3日", "に、さんにち", new Set(), mastered, false)).toEqual([
        { text: "2、3日" },
      ]);
      expect(segmentWordWithReading("2、3日", "にさんにち", new Set(), mastered, false)).toEqual([
        { text: "2、3日" },
      ]);
    });
  });

  describe("Track 2: KanjiVG Portuguese messages and Object.hasOwn guards", () => {
    it("populates Portuguese reasonPt on all early-return error paths in validateKanjiFreestyle", () => {
      const badCanvas = validateKanjiFreestyle("一", [], 0);
      expect(badCanvas.passed).toBe(false);
      expect(badCanvas.reasonPt).toBeTruthy();

      const badCoords = validateKanjiFreestyle("一", [[{ x: Number.NaN, y: 10 }]], 240);
      expect(badCoords.passed).toBe(false);
      expect(badCoords.reasonPt).toBeTruthy();

      const emptyUnknown = validateKanjiFreestyle("鬱", [], 240);
      expect(emptyUnknown.passed).toBe(false);
      expect(emptyUnknown.reasonPt).toBeTruthy();
    });

    it("handles Object.prototype keys safely in summarizeUnlockedCurriculum and retireCompetingActiveUnits", () => {
      expect(() =>
        summarizeUnlockedCurriculum(
          [{ id: "u1", track: "constructor", language: "JP", code: "L1", sortOrder: 1 }],
          { u1: "sprint" },
          "JP"
        )
      ).not.toThrow();

      const unitStates: Record<string, UnitStatus> = Object.fromEntries([
        ["hasOwnProperty", "sprint"],
        ["defi-2-1", "maintenance"],
      ]);
      const res = retireCompetingActiveUnits({
        units: [
          {
            id: "hasOwnProperty",
            track: "defi",
            language: "FR",
            code: "U1",
            title: "T",
            sortOrder: 1,
          },
          {
            id: "defi-2-1",
            track: "defi",
            language: "FR",
            code: "U2",
            title: "T2",
            sortOrder: 2,
          },
        ],
        unitStates,
        targetUnitId: "defi-2-1",
        targetMode: "sprint",
        targetDefiLessonIndex: 0,
        defiSprintLessons: { hasOwnProperty: [0] },
        defiVocabPrepLessons: { "defi-3-1": [0] },
      });
      expect(res.nextUnitStates.hasOwnProperty).toBe("maintenance");
    });
  });
});
