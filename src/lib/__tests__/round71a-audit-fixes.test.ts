import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import {
  isSameJapaneseAnswerIgnoringScript,
  prepareJpInlineDiff,
  WrongAnswerInlineDiff,
} from "@/components/study/ProductionFeedbackCard";
import { computeInlineSentenceDiff } from "@/lib/minor-slips";

function renderJpDiffHtml(typed: string, model: string): string {
  const ops = computeInlineSentenceDiff(typed, model, "JP");
  expect(ops).not.toBeNull();
  return renderToStaticMarkup(
    createElement(WrongAnswerInlineDiff, { ops: ops!, language: "JP" })
  );
}

describe("Round 71a audit fixes", () => {
  describe("Track 1: WrongAnswerInlineDiff compound ruby snapping", () => {
    it("snaps diff ops around multi-kanji compounds instead of applying wrong kun'yomi", () => {
      const cases: Array<{
        typed: string;
        model: string;
        expectedRuby: string;
        forbiddenRuby: string[];
      }> = [
        {
          typed: "自転車で学校に行きます。",
          model: "電車で学校に行きます。",
          expectedRuby: "<ruby>電車<rt",
          forbiddenRuby: ["<ruby>車<rt"],
        },
        {
          typed: "日曜日に友達と会います。",
          model: "月曜日に友達と会います。",
          expectedRuby: "げつようび",
          forbiddenRuby: [">つき</rt>"],
        },
        {
          typed: "日曜日に友達と会います。",
          model: "水曜日に友達と会います。",
          expectedRuby: "すいようび",
          forbiddenRuby: [">みず</rt>"],
        },
        {
          typed: "今月日本へ行きます。",
          model: "来月日本へ行きます。",
          expectedRuby: "<ruby>来月<rt",
          forbiddenRuby: [">つき</rt>"],
        },
        {
          typed: "アメリカ人です。",
          model: "日本人です。",
          expectedRuby: "にほんじん",
          forbiddenRuby: [">ひと</rt>"],
        },
        {
          typed: "時計があります。",
          model: "時間があります。",
          expectedRuby: "<ruby>時間<rt",
          forbiddenRuby: [">とき</rt>", ">あいだ</rt>"],
        },
        {
          typed: "使用中です。",
          model: "工事中です。",
          expectedRuby: "こうじちゅう",
          forbiddenRuby: [">なか</rt>"],
        },
        {
          typed: "電気をつけました。",
          model: "電話をかけました。",
          expectedRuby: "<ruby>電話<rt",
          forbiddenRuby: [">はなし</rt>"],
        },
        {
          typed: "大学で勉強します。",
          model: "学校で勉強します。",
          expectedRuby: "<ruby>学校<rt",
          forbiddenRuby: [],
        },
      ];

      for (const c of cases) {
        const ops = computeInlineSentenceDiff(c.typed, c.model, "JP")!;
        const prepared = prepareJpInlineDiff(ops);
        const concatTyped = prepared.ops.map((o) => o.typed ?? "").join("");
        const concatCorrected = prepared.ops.map((o) => o.corrected ?? "").join("");
        expect(concatTyped).toBe(c.typed);
        expect(concatCorrected).toBe(c.model);

        const html = renderJpDiffHtml(c.typed, c.model);
        expect(html).toContain(c.expectedRuby);
        for (const bad of c.forbiddenRuby) {
          expect(html).not.toContain(bad);
        }
      }
    });

    it("coalesces interior deletes inside a compound span and preserves mixed kana+kanji prefix diffs", () => {
      const deleteInside = prepareJpInlineDiff([
        { type: "equal", typed: "電", corrected: "電" },
        { type: "delete", typed: "気" },
        { type: "equal", typed: "話", corrected: "話" },
      ]);
      expect(deleteInside.ops).toEqual([
        { type: "replace", typed: "電気話", corrected: "電話" },
      ]);

      const mixedPrefix = prepareJpInlineDiff([
        { type: "insert", corrected: "お" },
        { type: "equal", typed: "手洗い", corrected: "手洗い" },
      ]);
      expect(mixedPrefix.ops).toEqual([
        { type: "insert", corrected: "お" },
        { type: "equal", typed: "手洗い", corrected: "手洗い" },
      ]);
    });
  });

  describe("Track 1: foldJapaneseWidth fullwidth hyphen & apostrophes", () => {
    it("matches fullwidth romaji apostrophes and hyphens in isSameJapaneseAnswerIgnoringScript", () => {
      expect(isSameJapaneseAnswerIgnoringScript("ｈｏｎ＇ｙａ", "稀少", "ほんや")).toBe(true);
      expect(isSameJapaneseAnswerIgnoringScript("hon’ya", "稀少", "ほんや")).toBe(true);
      expect(isSameJapaneseAnswerIgnoringScript("ｋｏ－ｈｉ－", "稀少", "こおひい")).toBe(true);
      expect(isSameJapaneseAnswerIgnoringScript("ｋｏ－ｈｉ－", "コーヒー")).toBe(true);
    });
  });
});
