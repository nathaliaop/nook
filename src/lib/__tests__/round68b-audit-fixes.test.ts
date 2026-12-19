import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { segmentChatWords } from "@/lib/chat-word-segments";
import { createInitialReviewState } from "@/lib/fsrs";
import { segmentJpPlainTappableWords } from "@/lib/reading-helpers";
import { groupWeakSpots, summarizeWeakSpotLabels } from "@/lib/weak-spots-grouping";
import type { CurriculumUnit, StudyItem } from "@/types/nook";

describe("Round 68 wave B audit regression fixes", () => {
  it("precaches /extra-cards in public/sw.js CORE_ASSETS", () => {
    const sw = fs.readFileSync(path.join(process.cwd(), "public/sw.js"), "utf8");
    expect(sw).toContain('"/extra-cards"');
  });

  it("merges curated -やす polite forms (増やしました/ません/ましょう, 燃やしました, 生やしました)", () => {
    expect(segmentJpPlainTappableWords("時間を増やしました。").map((t) => t.text)).toEqual([
      "時間",
      "増やしました",
    ]);
    expect(segmentJpPlainTappableWords("時間を増やしません。").map((t) => t.text)).toEqual([
      "時間",
      "増やしません",
    ]);
    expect(segmentJpPlainTappableWords("時間を増やしましょう。").map((t) => t.text)).toEqual([
      "時間",
      "増やしましょう",
    ]);
    expect(segmentJpPlainTappableWords("ゴミを燃やしました。").map((t) => t.text)).toEqual([
      "ゴミ",
      "燃やしました",
    ]);
    expect(segmentJpPlainTappableWords("ひげを生やしました。").map((t) => t.text)).toContain(
      "生やしました"
    );
    expect(segmentJpPlainTappableWords("笑顔を絶やしません。").map((t) => t.text)).toEqual([
      "笑顔",
      "絶やしません",
    ]);
    expect(
      segmentChatWords("増[ふ]やしました。", "JP")
        .filter((s) => s.isWord)
        .map((s) => s.text)
    ).toEqual(["増[ふ]やしました"]);
  });

  it("merges compound -がる volitional, causative, and passive forms without truncating stems", () => {
    expect(segmentJpPlainTappableWords("立ち上がろう。").map((t) => t.text)).toEqual([
      "立ち上がろう",
    ]);
    expect(segmentJpPlainTappableWords("這い上がろう。").map((t) => t.text)).toEqual([
      "這い上がろう",
    ]);
    expect(segmentJpPlainTappableWords("飛び上がろう。").map((t) => t.text)).toEqual([
      "飛び上がろう",
    ]);
    expect(segmentJpPlainTappableWords("立ち上がらせた。").map((t) => t.text)).toEqual([
      "立ち上がらせた",
    ]);
    expect(segmentJpPlainTappableWords("立ち上がられた。").map((t) => t.text)).toEqual([
      "立ち上がられた",
    ]);
    expect(
      segmentChatWords("立[た]ち上[あ]がろう。", "JP")
        .filter((s) => s.isWord)
        .map((s) => s.text)
    ).toEqual(["立[た]ち上[あ]がろう"]);
  });

  it("blocks 誰か/静か + desiderative and counter + かかった false merges, and merges godan -su たい", () => {
    expect(segmentJpPlainTappableWords("誰かしたかった。").map((t) => t.text)).not.toContain(
      "誰かしたかった"
    );
    expect(segmentJpPlainTappableWords("誰かしたくない。").map((t) => t.text)).not.toContain(
      "誰かしたくない"
    );
    expect(segmentJpPlainTappableWords("静かしたかった。").map((t) => t.text)).not.toContain(
      "静かしたかった"
    );

    expect(segmentJpPlainTappableWords("何日かかった。").map((t) => t.text)).not.toContain(
      "日かかった"
    );
    expect(segmentJpPlainTappableWords("3日かかった。").map((t) => t.text)).not.toContain(
      "日かかった"
    );
    expect(segmentJpPlainTappableWords("数年かかった。").map((t) => t.text)).not.toContain(
      "年かかった"
    );
    expect(segmentJpPlainTappableWords("何回かかった。").map((t) => t.text)).not.toContain(
      "回かかった"
    );
    expect(segmentJpPlainTappableWords("何度かかった。").map((t) => t.text)).not.toContain(
      "度かかった"
    );

    expect(segmentJpPlainTappableWords("静かに過ごしたい。").map((t) => t.text)).toEqual([
      "静か",
      "過ごしたい",
    ]);
    expect(segmentJpPlainTappableWords("彼を起こしたい。").map((t) => t.text)).toEqual([
      "彼",
      "起こしたい",
    ]);
    expect(segmentJpPlainTappableWords("時間を増やしたい。").map((t) => t.text)).toEqual([
      "時間",
      "増やしたい",
    ]);
    expect(segmentJpPlainTappableWords("手を伸ばしたい。").map((t) => t.text)).toEqual([
      "手",
      "伸ばしたい",
    ]);
  });

  it("applies customOverrides in groupWeakSpots and summarizeWeakSpotLabels", () => {
    const unit: CurriculumUnit = {
      id: "mnn-1",
      track: "mnn",
      language: "JP",
      code: "L1",
      title: "Lesson 1",
      sortOrder: 1,
    };
    const item: StudyItem = {
      id: "mnn-1-v1",
      unitId: "mnn-1",
      language: "JP",
      exerciseType: "vocab",
      isQuickEligible: true,
      payload: {
        word: "食べる",
        reading: "たべる",
        meaning: "to eat",
        contextSentence: "",
        exampleSentence: "",
        exampleEnglish: "",
      },
    };
    const baseReview = createInitialReviewState(item.id);
    const editedReview = {
      ...baseReview,
      customOverrides: { front: "飲む", meaning: "to drink" },
    };
    const sameFrontReview = {
      ...baseReview,
      customOverrides: { front: "食べる", meaning: "to dine" },
    };
    const unitById = new Map([[unit.id, unit]]);

    const changed = groupWeakSpots(
      [
        {
          item,
          review: editedReview,
          isRecent: true,
          isRecurring: false,
        },
      ],
      unitById
    );
    expect(changed.wordItems[0].word).toBe("飲む");
    expect(changed.wordItems[0].meaning).toBe("to drink");
    expect(changed.wordItems[0].reading).toBeUndefined();
    expect(
      summarizeWeakSpotLabels(
        [
          {
            item,
            review: editedReview,
            isRecent: true,
            isRecurring: false,
          },
        ],
        unitById
      )
    ).toEqual(["飲む"]);

    const meaningOnly = groupWeakSpots(
      [
        {
          item,
          review: sameFrontReview,
          isRecent: true,
          isRecurring: false,
        },
      ],
      unitById
    );
    expect(meaningOnly.wordItems[0].word).toBe("食べる");
    expect(meaningOnly.wordItems[0].meaning).toBe("to dine");
    expect(meaningOnly.wordItems[0].reading).toBe("たべる");
  });
});
