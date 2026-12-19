import { describe, expect, it } from "vitest";
import { createEmptyCard } from "ts-fsrs";
import { CURRICULUM_UNITS, SEED_STUDY_ITEMS } from "@/data/curriculum-seed";
import { segmentChatWords } from "@/lib/chat-word-segments";
import {
  buildReadingWordLookup,
  lookupJpKanjiDefinition,
  segmentJpPlainTappableWords,
  splitParagraphIntoSentences,
} from "@/lib/reading-helpers";
import { applyStudyCalendarDelta } from "@/lib/study-calendar";
import { summarizeWeakSpotLabels } from "@/lib/weak-spots-grouping";
import type { WeakSpotEntry } from "@/lib/fsrs";

const words = (text: string) => segmentJpPlainTappableWords(text).map((w) => w.text);
const chatWords = (text: string) =>
  segmentChatWords(text, "JP")
    .filter((w) => w.isWord)
    .map((w) => w.text);

describe("Round 70b audit fixes", () => {
  describe("Track 7: reading-helpers.ts JP segmentation, lookup & sentence splitting", () => {
    it("restores -かかった i-adjective past forms without breaking counter かかった guards", () => {
      expect(words("暖かかった。")).toEqual(["暖かかった"]);
      expect(words("暖かかったら。")).toEqual(["暖かかったら"]);
      expect(words("暖かかったんです。")).toEqual(["暖かかったんです"]);
      expect(words("温かかった。")).toEqual(["温かかった"]);
      expect(words("細かかった。")).toEqual(["細かかった"]);
      expect(words("柔かかった。")).toEqual(["柔かかった"]);
      expect(chatWords("暖[あたた]かかった。")).toEqual(["暖[あたた]かかった"]);
      expect(words("5分かかった。")).not.toContain("分かかった");
      expect(words("誰かかった。")).not.toContain("誰かかった");
      expect(words("静かかった。")).not.toContain("静かかった");
    });

    it("prevents non-suru time, interrogative, adverb, and counter words from merging with したい/しました", () => {
      expect(words("今日したいことがある。")).toEqual(["今日", "こと", "ある"]);
      expect(words("明日したい。")).toEqual(["明日"]);
      expect(words("昨日したかった。")).toEqual(["昨日"]);
      expect(words("明日したくない。")).toEqual(["明日", "ない"]);
      expect(words("何したい？")).toEqual(["何"]);
      expect(words("少ししたい。")).toEqual(["少し"]);
      expect(words("今しました。")).toEqual(["今"]);
      expect(words("今日しました。")).toEqual(["今日"]);
      expect(words("何しましたか。")).toEqual(["何"]);
      expect(words("500円しました。")).not.toContain("円しました");
      expect(words("30分しました。")).not.toContain("分しました");
      // 回す remains intact
      expect(words("回しました。")).toEqual(["回しました"]);
      expect(words("回したい。")).toEqual(["回したい"]);
    });

    it("merges 見つかる and -づく conjugations without leaking bogus fragments", () => {
      expect(words("見つかりました。")).toEqual(["見つかりました"]);
      expect(words("見つかります。")).toEqual(["見つかります"]);
      expect(words("見つかりません。")).toEqual(["見つかりません"]);
      expect(words("見つからない。")).toEqual(["見つからない"]);
      expect(words("見つからなかった。")).toEqual(["見つからなかった"]);
      expect(chatWords("見[み]つかりました。")).toEqual(["見[み]つかりました"]);
      expect(
        segmentJpPlainTappableWords("つからないようにそっと", { leadingKanji: "見" }).map(
          (w) => w.text
        )
      ).toEqual(["よう", "そっと"]);

      expect(words("気づかなかった。")).toEqual(["気づかなかった"]);
      expect(words("近づかなかった。")).toEqual(["近づかなかった"]);
      expect(words("気づきたい。")).toEqual(["気づきたい"]);
      expect(words("近づきたい。")).toEqual(["近づきたい"]);
      expect(words("近づきたかった。")).toEqual(["近づきたかった"]);
      expect(words("近づきたくない。")).toEqual(["近づきたくない"]);
    });

    it("merges godan causative forms and resolves ichidan/godan causatives in local lookup", () => {
      expect(words("待たせる。")).toEqual(["待たせる"]);
      expect(chatWords("待[ま]たせる。")).toEqual(["待[ま]たせる"]);
      expect(words("話させる。")).toEqual(["話させる"]);
      expect(words("落とさせる。")).toEqual(["落とさせる"]);
      expect(words("呼ばせる。")).toEqual(["呼ばせる"]);
      expect(words("選ばせる。")).toEqual(["選ばせる"]);
      expect(words("死なせる。")).toEqual(["死なせる"]);
      expect(words("泳がせた。")).toEqual(["泳がせた"]);
      expect(words("泳がせて。")).toEqual(["泳がせて"]);
      expect(words("泳がせない。")).toEqual(["泳がせない"]);
      expect(words("泳がせます。")).toEqual(["泳がせます"]);
      expect(words("急がせる。")).toEqual(["急がせる"]);
      expect(words("急がせた。")).toEqual(["急がせた"]);
      expect(words("脱がせた。")).toEqual(["脱がせた"]);
      expect(words("言わせる。")).toEqual(["言わせる"]);
      expect(words("言わせた。")).toEqual(["言わせた"]);
      expect(words("言わせて。")).toEqual(["言わせて"]);
      expect(words("言わせない。")).toEqual(["言わせない"]);
      expect(words("買わせた。")).toEqual(["買わせた"]);
      expect(words("笑わせた。")).toEqual(["笑わせた"]);
      expect(words("思わせた。")).toEqual(["思わせた"]);

      const lookup = buildReadingWordLookup({
        language: "JP",
        glossary: [],
        allItems: SEED_STUDY_ITEMS,
        uiLocale: "en",
      });
      expect(lookupJpKanjiDefinition("食", "べさせて", lookup)?.word).toBe("食べる");
      expect(lookupJpKanjiDefinition("食", "べさせられた", lookup)?.word).toBe("食べる");
      expect(lookupJpKanjiDefinition("見", "させて", lookup)?.word).toBe("見る");
      expect(lookupJpKanjiDefinition("待", "たせる", lookup)?.word).toBe("待つ");
      expect(lookupJpKanjiDefinition("待", "たせて", lookup)?.word).toBe("待つ");
    });

    it("merges standard -ば conditionals and resolves godan -ば forms in local lookup", () => {
      expect(words("食べれば。")).toEqual(["食べれば"]);
      expect(words("見れば。")).toEqual(["見れば"]);
      expect(words("来れば。")).toEqual(["来れば"]);
      expect(words("書けば。")).toEqual(["書けば"]);
      expect(words("行けば。")).toEqual(["行けば"]);
      expect(words("泳げば。")).toEqual(["泳げば"]);
      expect(words("話せば。")).toEqual(["話せば"]);
      expect(words("飲めば。")).toEqual(["飲めば"]);
      expect(words("買えば。")).toEqual(["買えば"]);
      expect(words("待てば。")).toEqual(["待てば"]);
      expect(words("死ねば。")).toEqual(["死ねば"]);
      expect(words("遊べば。")).toEqual(["遊べば"]);
      expect(words("帰れば。")).toEqual(["帰れば"]);
      expect(words("分かれば。")).toEqual(["分かれば"]);
      expect(words("高ければ。")).toEqual(["高ければ"]);
      expect(words("安ければ。")).toEqual(["安ければ"]);
      expect(words("暖かければ。")).toEqual(["暖かければ"]);
      expect(words("面白ければ。")).toEqual(["面白ければ"]);
      expect(words("美味しければ。")).toEqual(["美味しければ"]);

      const lookup = buildReadingWordLookup({
        language: "JP",
        glossary: [],
        allItems: SEED_STUDY_ITEMS,
        uiLocale: "en",
      });
      expect(lookupJpKanjiDefinition("書", "けば", lookup)?.word).toBe("書く");
      expect(lookupJpKanjiDefinition("行", "けば", lookup)?.word).toBe("行く");
      expect(lookupJpKanjiDefinition("話", "せば", lookup)?.word).toBe("話す");
      expect(lookupJpKanjiDefinition("飲", "めば", lookup)?.word).toBe("飲む");
      expect(lookupJpKanjiDefinition("買", "えば", lookup)?.word).toBe("買う");
      expect(lookupJpKanjiDefinition("待", "てば", lookup)?.word).toBe("待つ");
    });

    it("handles standalone と-adverbs after !/? and keeps quoted 。」と attributions attached", () => {
      expect(splitParagraphIntoSentences("すごい！とても嬉しい。", "JP").map((s) => s.raw)).toEqual(
        ["すごい！", "とても嬉しい。"]
      );
      expect(splitParagraphIntoSentences("本当？ときどき行くよ。", "JP").map((s) => s.raw)).toEqual(
        ["本当？", "ときどき行くよ。"]
      );
      expect(splitParagraphIntoSentences("えっ？ところが違った。", "JP").map((s) => s.raw)).toEqual(
        ["えっ？", "ところが違った。"]
      );
      expect(splitParagraphIntoSentences("「分かった。」と言った。", "JP").map((s) => s.raw)).toEqual(
        ["「分かった。」と言った。"]
      );
      expect(
        splitParagraphIntoSentences("しまった、まちがえた！と子ぎつねは思った。", "JP").map(
          (s) => s.raw
        )
      ).toEqual(["しまった、まちがえた！と子ぎつねは思った。"]);
    });
  });

  describe("Track 3/4/8: studyCalendarDelta removeGraduatedUnitId", () => {
    it("removes undone graduatedUnitId and prunes empty day record", () => {
      const onlyGrad = applyStudyCalendarDelta(
        {
          "2026-12-19": {
            effortPoints: 2,
            cardsReviewed: 1,
            graduatedUnitIds: ["mnn-10"],
          },
        },
        {
          date: "2026-12-19",
          removeGraduatedUnitId: "mnn-10",
          revertRep: { effortDelta: 2, cardsDelta: 1 },
        }
      );
      expect(onlyGrad["2026-12-19"]).toBeUndefined();

      const keptOther = applyStudyCalendarDelta(
        {
          "2026-12-19": {
            effortPoints: 5,
            cardsReviewed: 2,
            graduatedUnitIds: ["mnn-9", "mnn-10"],
          },
        },
        {
          date: "2026-12-19",
          removeGraduatedUnitId: "mnn-10",
          revertRep: { effortDelta: 2, cardsDelta: 1 },
        }
      );
      expect(keptOther["2026-12-19"]?.graduatedUnitIds).toEqual(["mnn-9"]);
    });
  });

  describe("Track 8/6: summarizeWeakSpotLabels with allItems", () => {
    it("resolves Défi grammar weak spots to focused sub-lesson topic labels when allItems is provided", () => {
      const item = SEED_STUDY_ITEMS.find((i) => i.id === "defi34-cloze-dont");
      expect(item).toBeDefined();
      const unitById = new Map(CURRICULUM_UNITS.map((u) => [u.id, u]));
      const entry: WeakSpotEntry = {
        item: item!,
        review: {
          itemId: item!.id,
          fsrsCard: createEmptyCard(new Date("2026-12-19T12:00:00.000Z")),
          sprintRightCount: 4,
          isBacklogTrickle: false,
          deferredUntil: null,
          lapseCount: 2,
          lastMissedAt: "2026-12-19T12:00:00.000Z",
        },
        isRecent: true,
        isRecurring: false,
      };
      const labels = summarizeWeakSpotLabels([entry], unitById, 6, SEED_STUDY_ITEMS);
      expect(labels.length).toBe(1);
      expect(labels[0]).not.toContain("Bêtes de scène");
      expect(labels[0].toLowerCase()).toContain("dont");
    });
  });
});
