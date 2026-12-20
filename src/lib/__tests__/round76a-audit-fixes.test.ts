import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { isSameJapaneseAnswerIgnoringScript } from "@/components/study/ProductionFeedbackCard";
import { SEED_STUDY_ITEMS } from "@/data/curriculum-seed";
import { detectArticleLanguage } from "@/lib/article-extract";
import { checkClozeAnswer } from "@/lib/formation-drill";
import {
  annotateJapaneseParts,
  annotateJapaneseText,
  getMasteredJapaneseWords,
  segmentWordWithReading,
} from "@/lib/furigana";
import {
  buildCurriculumVocabIndex,
  deduplicateExtractedDocItems,
  isWordInCurriculumIndex,
} from "@/lib/vocab-filter";
import { parseTimedTextXml } from "@/lib/youtube-captions";
import type { ReviewState, StudyItem, VocabPayload } from "@/types/nook";

function makeJpVocabItem(id: string, word: string, reading: string): StudyItem {
  return {
    id,
    unitId: "doc-jp",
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

describe("Round 76a audit fixes", () => {
  describe("Track 1: ProductionFeedbackCard and StudyStream", () => {
    it("never stitches cross-run inline ruby across separate clauses or bare kanji compounds", () => {
      expect(
        isSameJapaneseAnswerIgnoringScript(
          "今日がしずんでいます。",
          "今[いま]、日[ひ]が沈[しず]んでいます。"
        )
      ).toBe(false);

      expect(
        isSameJapaneseAnswerIgnoringScript("上手をあらう", "上[うえ]・手[て]を洗[あら]う")
      ).toBe(false);

      expect(
        isSameJapaneseAnswerIgnoringScript(
          "大きい花が開いて、人も大人りょうりをたべた",
          "大[おお]きい花が開[ひら]いて、人[ひと]も大人料理を食べた"
        )
      ).toBe(true);

      // Context-checked allSame projection does not corrupt extra or out-of-context occurrences.
      expect(
        isSameJapaneseAnswerIgnoringScript(
          "空の下で、おなかが空きました。",
          "空[そら]の下で、おなかがすきました。"
        )
      ).toBe(true);

      expect(
        isSameJapaneseAnswerIgnoringScript(
          "そらのしたで、おなかが空きました。",
          "空[そら]の下で、おなかがすきました。"
        )
      ).toBe(true);

      // Intra-run contiguous sub-run projection still works for partial kanji spelling of one run.
      expect(
        isSameJapaneseAnswerIgnoringScript("私たちです", "私[わたくし]達[たち]です")
      ).toBe(true);

      // Particle typo still returns false even when adjacent inline ruby projects.
      expect(
        isSameJapaneseAnswerIgnoringScript("薔薇おかいます。", "薔薇[ばら]を買います。")
      ).toBe(false);
    });

    it("clamps positive daily progress effort to at least 1 in StudyStream", () => {
      const src = fs.readFileSync(
        path.resolve(process.cwd(), "src/components/study/StudyStream.tsx"),
        "utf8"
      );
      expect(src).toContain(
        "dailyRatio > 0 ? Math.max(1, Math.round(dailyRatio * DAILY_EFFORT_TARGET)) : 0"
      );
    });
  });

  describe("Track 2: vocab-filter, furigana, and formation-drill", () => {
    it("matches paired JP headwords against themselves, reversed order, and same-batch duplicates without dropping half-new pairs", () => {
      const seedIdx = buildCurriculumVocabIndex(SEED_STUDY_ITEMS);

      // Every paired JP seed vocab card must self-match the curriculum index.
      const pairedSeeds = SEED_STUDY_ITEMS.filter((item) => {
        if (item.language !== "JP" || item.exerciseType !== "vocab") return false;
        const w = (item.payload as VocabPayload).word ?? "";
        const noParens = w.replace(/[（(][^）)]*[）)]/g, "").trim();
        return /[\/／・、]/.test(noParens) || /\s+と\s+/.test(noParens);
      });
      expect(pairedSeeds.length).toBeGreaterThanOrEqual(11);
      for (const item of pairedSeeds) {
        const p = item.payload as VocabPayload;
        expect(
          isWordInCurriculumIndex(p.word, p.reading, "JP", seedIdx),
          `Expected seed card ${item.id} (${p.word}) to match curriculum index`
        ).toBe(true);
      }

      expect(
        deduplicateExtractedDocItems(
          [makeJpVocabItem("doc-1", "治る／直る", "なおる")],
          SEED_STUDY_ITEMS
        )
      ).toEqual([]);

      expect(
        deduplicateExtractedDocItems(
          [
            makeJpVocabItem("doc-a", "綻びる／直る", "ほころびる / なおる"),
            makeJpVocabItem("doc-b", "綻びる／直る", "ほころびる / なおる"),
          ],
          []
        )
      ).toHaveLength(1);

      expect(isWordInCurriculumIndex("直る / 治る", "なおる", "JP", seedIdx)).toBe(true);
      expect(isWordInCurriculumIndex("綻びる", "ほころびる", "JP", seedIdx)).toBe(false);
      expect(isWordInCurriculumIndex("治る／綻びる", "なおる / ほころびる", "JP", seedIdx)).toBe(
        false
      );
    });

    it("segments paired JP vocab with mixed delimiters and parenthetical notes while keeping numeric pairs intact", () => {
      expect(segmentWordWithReading("夫／主人", "おっと・しゅじん", new Set(), undefined, true)).toEqual(
        [
          { text: "夫", furigana: "おっと" },
          { text: "／" },
          { text: "主人", furigana: "しゅじん" },
        ]
      );

      expect(
        segmentWordWithReading("暑い、寒い", "あつい、さむい（note）", new Set(), undefined, true)
      ).toEqual([
        { text: "暑", furigana: "あつ" },
        { text: "い" },
        { text: "、" },
        { text: "寒", furigana: "さむ" },
        { text: "い" },
      ]);

      expect(segmentWordWithReading("右・左", "みぎ、ひだり", new Set(), undefined, true)).toEqual([
        { text: "右", furigana: "みぎ" },
        { text: "・" },
        { text: "左", furigana: "ひだり" },
      ]);

      expect(
        segmentWordWithReading("暑い、寒い", "あつい・さむい", new Set(), undefined, true)
      ).toEqual([
        { text: "暑", furigana: "あつ" },
        { text: "い" },
        { text: "、" },
        { text: "寒", furigana: "さむ" },
        { text: "い" },
      ]);

      // Numeric/irregular pairs stay intact as single whole-word segments.
      expect(
        segmentWordWithReading("1日／2日", "ついたち／ふつか", new Set(), undefined, true)
      ).toEqual([{ text: "1日／2日", furigana: "ついたち／ふつか" }]);
      expect(segmentWordWithReading("2、3日", "にさんにち", new Set(), undefined, true)).toEqual([
        { text: "2、3日", furigana: "にさんにち" },
      ]);
    });

    it("does not stitch cross-run tokens or misproject allSame ruby onto out-of-context occurrences in checkClozeAnswer", () => {
      expect(
        checkClozeAnswer({
          userInput: "開店",
          acceptedAnswers: ["開[ひら]いた店[みせ]"],
          language: "JP",
        }).passed
      ).toBe(false);

      expect(
        checkClozeAnswer({
          userInput: "今日がしずんでいます。",
          acceptedAnswers: ["今[いま]、日[ひ]が沈[しず]んでいます。"],
          language: "JP",
        }).passed
      ).toBe(false);

      expect(
        checkClozeAnswer({
          userInput: "空の下で、おなかが空きました。",
          acceptedAnswers: ["下で、おなかがすきました。"],
          language: "JP",
          before: "空[そら]の",
          after: "",
        }).passed
      ).toBe(true);

      expect(
        checkClozeAnswer({
          userInput: "そらのしたで、おなかが空きました。",
          acceptedAnswers: ["下で、おなかがすきました。"],
          language: "JP",
          before: "空[そら]の",
          after: "",
        }).passed
      ).toBe(true);

      expect(
        checkClozeAnswer({
          userInput: "あめがそらからふって、おなかが空きました。",
          acceptedAnswers: ["からふって、おなかがすきました。"],
          language: "JP",
          before: "雨が空[そら]",
          after: "",
        }).passed
      ).toBe(true);

      expect(
        checkClozeAnswer({
          userInput: "大きい花が開いて、人も大人りょうりをたべた",
          acceptedAnswers: ["大[おお]きい花が開[ひら]いて、人[ひと]も大人料理を食べた"],
          language: "JP",
        }).passed
      ).toBe(true);
    });

    it("suppresses explicit inline ruby inside mastered enclosing exact words and multi-kanji stems without leaking onto unmastered compounds", () => {
      const items: StudyItem[] = [
        makeJpVocabItem("v-okane", "お金", "おかね"),
        makeJpVocabItem("v-okaasan", "お母さん", "おかあさん"),
        makeJpVocabItem("v-toshokan", "図書館", "としょかん"),
        makeJpVocabItem("v-hikkosu", "引っ越す", "ひっこす"),
        makeJpVocabItem("v-kumitateru", "組み立てる", "くみたてる"),
        makeJpVocabItem("v-gakusei", "学生", "がくせい"),
      ];
      const reviews: Record<string, ReviewState> = {};
      for (const item of items) {
        reviews[item.id] = makeMasteredReview(item.id);
      }
      const mastered = getMasteredJapaneseWords(reviews, items);

      const hasAnyFurigana = (segs: Array<{ text: string; furigana?: string }>) =>
        segs.some((s) => Boolean(s.furigana));

      expect(hasAnyFurigana(annotateJapaneseText("お金[かね]", new Set(), false, mastered))).toBe(
        false
      );
      expect(
        hasAnyFurigana(annotateJapaneseText("お母[かあ]さん", new Set(), false, mastered))
      ).toBe(false);
      expect(
        hasAnyFurigana(
          annotateJapaneseParts(["図", "書[しょ]", "館"], new Set(), false, mastered)
        )
      ).toBe(false);
      expect(
        hasAnyFurigana(annotateJapaneseText("図[と]書[しょ]館[かん]", new Set(), false, mastered))
      ).toBe(false);
      expect(
        hasAnyFurigana(annotateJapaneseText("引[ひ]っ越[こ]しました", new Set(), false, mastered))
      ).toBe(false);
      expect(
        hasAnyFurigana(annotateJapaneseText("組[く]み立[た]てました", new Set(), false, mastered))
      ).toBe(false);

      // Wrong reading on mastered word stays annotated.
      expect(hasAnyFurigana(annotateJapaneseText("お金[きん]", new Set(), false, mastered))).toBe(
        true
      );
      expect(
        hasAnyFurigana(annotateJapaneseText("図[ず]書[しょ]館[かん]", new Set(), false, mastered))
      ).toBe(true);

      // Unmastered compound containing a mastered sub-word stays annotated.
      const unmasteredCompound = annotateJapaneseText(
        "大[だい]学[がく]生[せい]",
        new Set(),
        false,
        mastered
      );
      expect(unmasteredCompound.every((s) => Boolean(s.furigana))).toBe(true);
      expect(
        hasAnyFurigana(annotateJapaneseText("お金[かね]持[も]ち", new Set(), false, mastered))
      ).toBe(true);
    });
  });

  describe("Track 5: article-extract and youtube-captions", () => {
    it("normalizes NFD samples before language detection and avoids false FR boost on English apostrophe contractions", () => {
      const nfdFr = "L'éducation à l'école est très importante pour les élèves.".normalize("NFD");
      expect(detectArticleLanguage(nfdFr)).toBe("FR");

      const nfdPt = "A educação não está fácil para os alunos também.".normalize("NFD");
      expect(detectArticleLanguage(nfdPt)).toBe("PT");

      // English text with rock'n'roll / I'd've and minimal stop words must not get a bogus FR +3 boost.
      expect(
        detectArticleLanguage(
          "Classic rock'n'roll bands play loud music, I'd've gone early if we had tickets."
        )
      ).toBe("OTHER");
      expect(
        detectArticleLanguage(
          "We went to the show with classic rock'n'roll guitars and I'd've stayed longer."
        )
      ).toBe("EN");
    });

    it("parses valid <text> tags with flexible whitespace while ignoring <text-style> and data-start attributes", () => {
      const xml = [
        '<transcript>',
        '<text-style start="0">IGNORE STYLE</text-style>',
        '<text:span start="0">IGNORE NAMESPACE</text:span>',
        '<text data-start="999" start = "5.0" dur="2">Keep early cue</text >',
        '<text start="45.0" dur="2">Skip late cue</text>',
        '</transcript>',
      ].join("");

      expect(parseTimedTextXml(xml, { maxSeconds: 10 })).toBe("Keep early cue");
    });
  });
});
