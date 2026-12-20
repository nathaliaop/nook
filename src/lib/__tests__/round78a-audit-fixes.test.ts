import { describe, expect, it } from "vitest";
import { checkClozeAnswer } from "@/lib/formation-drill";
import { annotateJapaneseText, getMasteredJapaneseWords } from "@/lib/furigana";
import { parseTimedTextXml } from "@/lib/youtube-captions";
import type { ReviewState, StudyItem } from "@/types/nook";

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

const wrapCue = (s: string) => `<transcript><text start="0" dur="2">${s}</text></transcript>`;

describe("Round 78a audit fixes", () => {
  describe("Track 2: Smart Furigana and inline ruby parsing", () => {
    it("still hides a mastered word after a 日-final word whose dictionary window straddles explicit ruby", () => {
      const items = [makeJpVocabItem("a", "本", "ほん"), makeJpVocabItem("c", "明日", "あした")];
      const reviews: Record<string, ReviewState> = {};
      for (const item of items) reviews[item.id] = makeMasteredReview(item.id);
      const mastered = getMasteredJapaneseWords(reviews, items);

      const segs = annotateJapaneseText("明日[あした]本[ほん]を返[かえ]す", new Set(), false, mastered);
      expect(segs.find((s) => s.text === "本")).toEqual({ text: "本" });
      const segs2 = annotateJapaneseText("毎日[まいにち]本[ほん]を読[よ]む", new Set(), false, mastered);
      expect(segs2.find((s) => s.text === "本")).toEqual({ text: "本" });

      // Compound guard from Round 77a still keeps constituents of unmastered compounds annotated
      expect(annotateJapaneseText("日[に]本[ほん]語[ご]", new Set(), false, mastered)).toEqual([
        { text: "日", furigana: "に" },
        { text: "本", furigana: "ほん" },
        { text: "語", furigana: "ご" },
      ]);
    });

    it("parses inline ruby on 〆, CJK Extension-A, and compatibility kanji", () => {
      expect(annotateJapaneseText("〆切[しめきり]", new Set(), true)).toEqual([
        { text: "〆切", furigana: "しめきり" },
      ]);
      const ext = annotateJapaneseText("㐂[よろこ]びの日[ひ]", new Set(), true);
      expect(ext.map((s) => s.text).join("")).toBe("㐂びの日");
      expect(ext.some((s) => s.text.includes("["))).toBe(false);
      const shime = annotateJapaneseText("締[し]め〆[しめ]る", new Set(), true);
      expect(shime.some((s) => s.text.includes("["))).toBe(false);

      expect(
        checkClozeAnswer({ userInput: "しめきり", acceptedAnswers: ["〆切[しめきり]"], language: "JP" })
          .passed
      ).toBe(true);
    });
  });

  describe("Track 5: caption line breaks and ruby readings", () => {
    it("turns escaped <br> into a word separator", () => {
      expect(parseTimedTextXml(wrapCue("first line&lt;br&gt;second line"))).toBe(
        "first line second line"
      );
      expect(parseTimedTextXml(wrapCue("first line&lt;br/&gt;second line"))).toBe(
        "first line second line"
      );
    });

    it("drops escaped ruby rt/rp reading content instead of duplicating it", () => {
      expect(
        parseTimedTextXml(
          wrapCue(
            "&lt;ruby&gt;漢字&lt;rp&gt;(&lt;/rp&gt;&lt;rt&gt;かんじ&lt;/rt&gt;&lt;rp&gt;)&lt;/rp&gt;&lt;/ruby&gt;を読む"
          )
        )
      ).toBe("漢字を読む");
      expect(
        parseTimedTextXml(
          wrapCue("&lt;font color=&quot;#E5E5E5&quot;&gt;今日は&lt;/font&gt;いい天気")
        )
      ).toBe("今日はいい天気");
    });
  });
});
