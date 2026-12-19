import fs from "node:fs";
import path from "node:path";
import { createEmptyCard, State } from "ts-fsrs";
import { describe, expect, it } from "vitest";
import { isSameJapaneseAnswerIgnoringScript } from "@/components/study/ProductionFeedbackCard";
import { isYesterdayCompletedInGraceWindow } from "@/components/study/StudyStream";
import {
  isRepUndoSnapshotValidForNow,
  resolveRevertDailyQueueCompleteTarget,
} from "@/context/NookProvider";
import { SEED_STUDY_ITEMS } from "@/data/curriculum-seed";
import { checkClozeAnswer } from "@/lib/formation-drill";
import {
  annotateJapaneseParts,
  annotateJapaneseText,
  getMasteredJapaneseWords,
  isRubyTokenMastered,
  segmentWordWithReading,
} from "@/lib/furigana";
import { resolveClozeAccentTypedWord } from "@/lib/minor-slips";
import { buildCurriculumVocabIndex, isWordInCurriculumIndex } from "@/lib/vocab-filter";
import { parseTimedTextXml } from "@/lib/youtube-captions";
import type { NookStoreState, ReviewState, StudyItem } from "@/types/nook";

function makeMastered(itemId: string): ReviewState {
  const card = createEmptyCard(new Date("2026-12-10T12:00:00.000Z"));
  card.state = State.Review;
  card.reps = 5;
  card.scheduled_days = 30;
  card.last_review = new Date("2026-12-10T12:00:00.000Z");
  return {
    itemId,
    fsrsCard: card,
    sprintRightCount: 4,
    isBacklogTrickle: false,
    deferredUntil: null,
    lapseCount: 0,
    lastMissedAt: null,
    masteredAt: "2026-12-10",
  };
}

function makeJpVocab(id: string, word: string, reading: string): StudyItem {
  return {
    id,
    unitId: "mnn-1",
    language: "JP",
    exerciseType: "vocab",
    isQuickEligible: true,
    payload: {
      word,
      reading,
      meaning: "test",
      contextSentence: word,
      exampleSentence: word,
      exampleEnglish: "test",
    },
  };
}

describe("Round 75a audit fixes", () => {
  describe("Track 1: StudyStream grace-window undo date & ProductionFeedbackCard compound ruby", () => {
    // 2026-12-19 00:15 BRT == 2026-12-19T03:15:00Z
    const graceNow = new Date("2026-12-19T03:15:00Z");

    it("does not suppress today's Day Complete when skipping/deleting today's card after yesterday finished in grace", () => {
      const rolledDailyEffort = {
        studyDate: "2026-12-19",
        effortPoints: 0,
        dailyStageAwarded: false,
      };
      const studyCalendar = {
        "2026-12-18": { effortPoints: 50, cardsReviewed: 20, dailyGoalReached: true },
      };

      // Deleting or skipping today's last card must NOT look like yesterday's completion
      expect(
        isYesterdayCompletedInGraceWindow({
          dailyEffort: rolledDailyEffort,
          studyCalendar,
          todayKey: "2026-12-19",
          now: graceNow,
          lastDeletedUndoStudyDate: "2026-12-19",
          lastRepUndoStudyDate: "2026-12-18",
        })
      ).toBe(false);
      expect(
        isYesterdayCompletedInGraceWindow({
          dailyEffort: rolledDailyEffort,
          studyCalendar,
          todayKey: "2026-12-19",
          now: graceNow,
          lastSkippedUndoStudyDate: "2026-12-19",
        })
      ).toBe(false);

      // Yesterday's own skip/delete/rep undo right after cloud rollover STILL suppresses premature today completion
      expect(
        isYesterdayCompletedInGraceWindow({
          dailyEffort: rolledDailyEffort,
          studyCalendar,
          todayKey: "2026-12-19",
          now: graceNow,
          lastDeletedUndoStudyDate: "2026-12-18",
        })
      ).toBe(true);
      expect(
        isYesterdayCompletedInGraceWindow({
          dailyEffort: rolledDailyEffort,
          studyCalendar,
          todayKey: "2026-12-19",
          now: graceNow,
          lastSkippedUndoStudyDate: "2026-12-18",
        })
      ).toBe(true);
      expect(
        isYesterdayCompletedInGraceWindow({
          dailyEffort: rolledDailyEffort,
          studyCalendar,
          todayKey: "2026-12-19",
          now: graceNow,
          lastRepUndoStudyDate: "2026-12-18",
        })
      ).toBe(true);

      // Past 4:00 AM BRT cutoff, grace suppression ends
      expect(
        isYesterdayCompletedInGraceWindow({
          dailyEffort: rolledDailyEffort,
          studyCalendar,
          todayKey: "2026-12-19",
          now: new Date("2026-12-19T07:05:00Z"),
          lastDeletedUndoStudyDate: "2026-12-18",
        })
      ).toBe(false);
    });

    it("gates revertDailyQueueComplete on dayCompleteUndoTokenRef in StudyStream.tsx", () => {
      const src = fs.readFileSync(
        path.resolve(process.cwd(), "src/components/study/StudyStream.tsx"),
        "utf8"
      );
      expect(src).toContain("if (dayCompleteUndoTokenRef.current === lastDeletedUndo)");
      expect(src).toContain("if (dayCompleteUndoTokenRef.current === lastSkippedUndo)");
      expect(src).not.toContain("triggeredDayComplete");
    });

    it("matches contiguous per-kanji inline ruby compounds and polyphonic kanji in ProductionFeedbackCard", () => {
      expect(
        isSameJapaneseAnswerIgnoringScript(
          "一冊の本と一つのりんご",
          "一[いっ]冊[さつ]の本[ほん]と一[ひと]つのリンゴ"
        )
      ).toBe(true);
      expect(
        isSameJapaneseAnswerIgnoringScript(
          "生魚をたべて生きる",
          "生[なま]魚[ざかな]を食[た]べて生[い]きる"
        )
      ).toBe(true);
      expect(
        isSameJapaneseAnswerIgnoringScript(
          "空のしたで、おなかが空いた。",
          "空[そら]の下で、おなかが空いた。"
        )
      ).toBe(true);
      expect(
        isSameJapaneseAnswerIgnoringScript(
          "空のしたで、おなかが空きました。",
          "空[そら]の下で、おなかが空[す]きました。"
        )
      ).toBe(true);
      expect(
        isSameJapaneseAnswerIgnoringScript("開始みせで買う", "開[ひら]いた店で買う")
      ).toBe(false);
    });
  });

  describe("Track 2: formation-drill, vocab-filter, furigana, and minor-slips fixes", () => {
    it("projects inline ruby contextually without corrupting repeated polyphonic kanji in checkClozeAnswer", () => {
      expect(
        checkClozeAnswer({
          userInput: "空の下で、おなかが空いた。",
          acceptedAnswers: ["下で、おなかが空いた。"],
          language: "JP",
          before: "空[そら]の",
          after: "",
        }).passed
      ).toBe(true);

      expect(
        checkClozeAnswer({
          userInput: "空のしたで、おなかが空いた。",
          acceptedAnswers: ["下で、おなかが空いた。"],
          language: "JP",
          before: "空[そら]の",
          after: "",
        }).passed
      ).toBe(true);

      const trapRes = checkClozeAnswer({
        userInput: "空のしたわ、おなかが空いた。",
        acceptedAnswers: ["下は、おなかが空いた。"],
        language: "JP",
        before: "空[そら]の",
        after: "",
      });
      expect(trapRes.passed).toBe(false);
      expect(trapRes.particleTypingHint).toEqual({
        expectedParticle: "は",
        romajiKey: "ha",
      });

      expect(
        checkClozeAnswer({
          userInput: "空のしたで、おなかがすきました。",
          acceptedAnswers: ["下で、おなかが空[す]きました。"],
          language: "JP",
          before: "空[そら]の",
          after: "",
        }).passed
      ).toBe(true);

      expect(
        checkClozeAnswer({
          userInput: "空のしたで、おなかが空きました。",
          acceptedAnswers: ["下で、おなかが空[す]きました。"],
          language: "JP",
          before: "空[そら]の",
          after: "",
        }).passed
      ).toBe(true);

      expect(
        checkClozeAnswer({
          userInput: "開始みせで買う",
          acceptedAnswers: ["開[ひら]いた店で買う"],
          language: "JP",
        }).passed
      ).toBe(false);
    });

    it("indexes paired headwords, optional brackets, and parenthetical alternatives in buildCurriculumVocabIndex", () => {
      const idx = buildCurriculumVocabIndex(SEED_STUDY_ITEMS);
      expect(isWordInCurriculumIndex("治る", "なおる", "JP", idx)).toBe(true);
      expect(isWordInCurriculumIndex("直る", "なおる", "JP", idx)).toBe(true);
      expect(isWordInCurriculumIndex("暑い", "あつい", "JP", idx)).toBe(true);
      expect(isWordInCurriculumIndex("熱い", "あつい", "JP", idx)).toBe(true);
      expect(isWordInCurriculumIndex("暖かい", "あたたかい", "JP", idx)).toBe(true);
      expect(isWordInCurriculumIndex("温かい", "あたたかい", "JP", idx)).toBe(true);
      expect(isWordInCurriculumIndex("測る", "はかる", "JP", idx)).toBe(true);
      expect(isWordInCurriculumIndex("量る", "はかる", "JP", idx)).toBe(true);
      expect(isWordInCurriculumIndex("降ろす", "おろす", "JP", idx)).toBe(true);
      expect(isWordInCurriculumIndex("下ろす", "おろす", "JP", idx)).toBe(true);
      expect(isWordInCurriculumIndex("仕事", "しごと", "JP", idx)).toBe(true);
      expect(isWordInCurriculumIndex("土産", "みやげ", "JP", idx)).toBe(true);
      expect(isWordInCurriculumIndex("お手洗い", "おてあらい", "JP", idx)).toBe(true);
      expect(isWordInCurriculumIndex("夫", "おっと", "JP", idx)).toBe(true);
      expect(isWordInCurriculumIndex("主人", "しゅじん", "JP", idx)).toBe(true);

      // Must not split non-pair phrases or leak fragments
      expect(isWordInCurriculumIndex("すごい人ですね", "すごいひとですね", "JP", idx)).toBe(false);
      expect(isWordInCurriculumIndex("キャプテン", "きゃぷてん", "JP", idx)).toBe(false);
      expect(isWordInCurriculumIndex("クック", "くっく", "JP", idx)).toBe(false);
      expect(isWordInCurriculumIndex("蚊", "か", "JP", idx)).toBe(false);
    });

    it("derives readings on both sides of an interior explicit ruby span in annotateJapaneseParts", () => {
      expect(annotateJapaneseParts(["図", "書[しょ]", "館"], new Set(), true)).toEqual([
        { text: "図", furigana: "と" },
        { text: "書", furigana: "しょ" },
        { text: "館", furigana: "かん" },
      ]);
      expect(annotateJapaneseParts(["日", "本[ほん]", "語"], new Set(), true)).toEqual([
        { text: "日", furigana: "に" },
        { text: "本", furigana: "ほん" },
        { text: "語", furigana: "ご" },
      ]);
    });

    it("ignores punctuation differences and folds French ligatures œ/æ in resolveClozeAccentTypedWord", () => {
      expect(resolveClozeAccentTypedWord("Hier, oui j'ai etudie.", "oui, j'ai étudié")).toBe(
        "oui j'ai etudie"
      );
      expect(resolveClozeAccentTypedWord("Alors, oui, j'ai etudie.", "oui j'ai étudié")).toBe(
        "oui, j'ai etudie"
      );
      expect(resolveClozeAccentTypedWord("Il a dit tres bien", "très bien!")).toBe("tres bien");
      expect(
        resolveClozeAccentTypedWord("Ma soeur aînée aime sa soeur ainee.", "sœur aînée")
      ).toBe("soeur ainee");
      expect(
        resolveClozeAccentTypedWord(
          "Alors, oui, j'ai étudié et oui, j'ai etudie.",
          "oui j'ai étudié"
        )
      ).toBe("oui, j'ai etudie");
    });

    it("aligns slash-separated pairs and shared-reading homophone pairs in segmentWordWithReading", () => {
      expect(
        segmentWordWithReading("夫 / 主人", "おっと／しゅじん", new Set(), undefined, true)
      ).toEqual([
        { text: "夫", furigana: "おっと" },
        { text: " / " },
        { text: "主人", furigana: "しゅじん" },
      ]);
      expect(
        segmentWordWithReading("暑い、熱い", "あつい", new Set(), undefined, true)
      ).toEqual([
        { text: "暑", furigana: "あつ" },
        { text: "い" },
        { text: "、" },
        { text: "熱", furigana: "あつ" },
        { text: "い" },
      ]);
      expect(
        segmentWordWithReading("治る／直る", "なおる", new Set(), undefined, true)
      ).toEqual([
        { text: "治", furigana: "なお" },
        { text: "る" },
        { text: "／" },
        { text: "直", furigana: "なお" },
        { text: "る" },
      ]);
      expect(
        segmentWordWithReading("速い・早い", "はやい", new Set(), undefined, true)
      ).toEqual([
        { text: "速", furigana: "はや" },
        { text: "い" },
        { text: "・" },
        { text: "早", furigana: "はや" },
        { text: "い" },
      ]);
      expect(
        segmentWordWithReading("暖かい・温かい", "あたたかい", new Set(), undefined, true)
      ).toEqual([
        { text: "暖", furigana: "あたた" },
        { text: "かい" },
        { text: "・" },
        { text: "温", furigana: "あたた" },
        { text: "かい" },
      ]);
      // Numeric/irregular pairs must remain intact
      expect(
        segmentWordWithReading("1日／2日", "ついたち／ふつか", new Set(), undefined, true)
      ).toEqual([{ text: "1日／2日", furigana: "ついたち／ふつか" }]);
      expect(
        segmentWordWithReading("2、3日", "に、さんにち", new Set(), undefined, true)
      ).toEqual([{ text: "2、3日", furigana: "に、さんにち" }]);
    });

    it("normalizes katakana stem readings and registers multi-kanji-run compound verb stems", () => {
      const items = [
        makeJpVocab("v-maniau", "間に合う", "まにあう"),
        makeJpVocab("v-hikkosu", "引っ越す", "ひっこす"),
        makeJpVocab("v-meshiagaru", "召し上がる", "めしあがる"),
        makeJpVocab("v-kiniiru", "気に入る", "きにいる"),
        makeJpVocab("v-taberu-kata", "食べる", "タベル"),
      ];
      const mastered = getMasteredJapaneseWords(
        {
          "v-maniau": makeMastered("v-maniau"),
          "v-hikkosu": makeMastered("v-hikkosu"),
          "v-meshiagaru": makeMastered("v-meshiagaru"),
          "v-kiniiru": makeMastered("v-kiniiru"),
          "v-taberu-kata": makeMastered("v-taberu-kata"),
        },
        items
      );

      expect(mastered.stemReadings.has("間に合|まにあ")).toBe(true);
      expect(mastered.stemReadings.has("引っ越|ひっこ")).toBe(true);
      expect(mastered.stemReadings.has("召し上|めしあ")).toBe(true);
      expect(mastered.stemReadings.has("気に入|きにい")).toBe(true);
      expect(mastered.stemReadings.has("食|た")).toBe(true);
      expect(isRubyTokenMastered("食", "タ", "べます", mastered)).toBe(true);

      const maniauSegs = annotateJapaneseText("間に合いました。", new Set(), false, mastered);
      expect(maniauSegs.some((s) => s.furigana)).toBe(false);
      const hikkosuSegs = annotateJapaneseText("引っ越しました。", new Set(), false, mastered);
      expect(hikkosuSegs.some((s) => s.furigana)).toBe(false);
      const meshiSegs = annotateJapaneseText("召し上がります。", new Set(), false, mastered);
      expect(meshiSegs.some((s) => s.furigana)).toBe(false);
      const kiniiruSegs = annotateJapaneseText("気に入ります。", new Set(), false, mastered);
      expect(kiniiruSegs.some((s) => s.furigana)).toBe(false);

      expect(
        segmentWordWithReading("間に合いました", "まにあいました", new Set(), mastered, false)
      ).toEqual([{ text: "間に合いました" }]);
    });
  });

  describe("Track 3: NookProvider revertDailyQueueComplete gating & stale repUndoSnapshot expiration", () => {
    // 2026-12-19 00:15 BRT == 2026-12-19T03:15:00Z
    const graceNow = new Date("2026-12-19T03:15:00Z");

    it("refuses to revert yesterday in resolveRevertDailyQueueCompleteTarget unless this session completed yesterday", () => {
      const rolledPrev = {
        dailyEffort: { studyDate: "2026-12-19", effortPoints: 0, dailyStageAwarded: false },
        settings: {
          studyCalendar: {
            "2026-12-18": { effortPoints: 50, cardsReviewed: 20, dailyGoalReached: true },
          },
        },
      } as unknown as NookStoreState;

      expect(resolveRevertDailyQueueCompleteTarget(rolledPrev, graceNow, null)).toBeNull();
      expect(resolveRevertDailyQueueCompleteTarget(rolledPrev, graceNow, "2026-12-19")).toBeNull();
      expect(resolveRevertDailyQueueCompleteTarget(rolledPrev, graceNow, "2026-12-18")).toEqual({
        targetDate: "2026-12-18",
        nextDailyEffort: {
          studyDate: "2026-12-18",
          effortPoints: 50,
          dailyStageAwarded: false,
        },
      });

      // When today was awarded via reps (lastQueueCompletedDate is null), do not strip today's goal
      const repEarnedToday = {
        dailyEffort: { studyDate: "2026-12-19", effortPoints: 25, dailyStageAwarded: true },
        settings: { studyCalendar: {} },
      } as unknown as NookStoreState;
      expect(resolveRevertDailyQueueCompleteTarget(repEarnedToday, graceNow, null)).toBeNull();
      expect(
        resolveRevertDailyQueueCompleteTarget(repEarnedToday, graceNow, "2026-12-19")
      ).toEqual({
        targetDate: "2026-12-19",
        nextDailyEffort: {
          studyDate: "2026-12-19",
          effortPoints: 25,
          dailyStageAwarded: false,
        },
      });
    });

    it("expires stale repUndoSnapshot once clock passes 4:00 AM BRT cutoff even without dailyEffort mutation", () => {
      const yesterdaySnap = {
        prevDailyEffort: { studyDate: "2026-12-18", effortPoints: 18, dailyStageAwarded: false },
        createdAtMs: Date.parse("2026-12-19T02:55:00Z"), // 23:55 BRT Dec 18
      };
      const studyCalendar = {
        "2026-12-18": { effortPoints: 20, cardsReviewed: 10, dailyGoalReached: true },
      };

      // Valid before 4 AM BRT cutoff (both direct and grace-rolled)
      expect(
        isRepUndoSnapshotValidForNow({
          snap: yesterdaySnap,
          dailyEffort: { studyDate: "2026-12-18", effortPoints: 20, dailyStageAwarded: true },
          studyCalendar,
          now: graceNow,
        })
      ).toBe(true);
      expect(
        isRepUndoSnapshotValidForNow({
          snap: yesterdaySnap,
          dailyEffort: { studyDate: "2026-12-19", effortPoints: 0, dailyStageAwarded: false },
          studyCalendar,
          now: graceNow,
        })
      ).toBe(true);

      // Expired at 04:05 BRT (07:05Z) even when dailyEffort still shows 2026-12-18
      const postCutoff = new Date("2026-12-19T07:05:00Z");
      expect(
        isRepUndoSnapshotValidForNow({
          snap: yesterdaySnap,
          dailyEffort: { studyDate: "2026-12-18", effortPoints: 20, dailyStageAwarded: true },
          studyCalendar,
          now: postCutoff,
        })
      ).toBe(false);
      expect(
        isRepUndoSnapshotValidForNow({
          snap: yesterdaySnap,
          dailyEffort: { studyDate: "2026-12-18", effortPoints: 20, dailyStageAwarded: false },
          studyCalendar: {},
          now: postCutoff,
        })
      ).toBe(false);

      // Early-tomorrow rep remains valid across midnight into its target day, then expires next morning
      const earlyTomorrowSnap = {
        prevDailyEffort: { studyDate: "2026-12-19", effortPoints: 0, dailyStageAwarded: false },
        createdAtMs: Date.parse("2026-12-19T01:05:00Z"), // 22:05 BRT Dec 18
      };
      expect(
        isRepUndoSnapshotValidForNow({
          snap: earlyTomorrowSnap,
          dailyEffort: { studyDate: "2026-12-19", effortPoints: 2, dailyStageAwarded: false },
          studyCalendar: {},
          now: new Date("2026-12-19T12:00:00Z"), // 09:00 BRT Dec 19
        })
      ).toBe(true);
      expect(
        isRepUndoSnapshotValidForNow({
          snap: earlyTomorrowSnap,
          dailyEffort: { studyDate: "2026-12-19", effortPoints: 2, dailyStageAwarded: false },
          studyCalendar: {},
          now: new Date("2026-12-20T07:05:00Z"), // 04:05 BRT Dec 20
        })
      ).toBe(false);
    });
  });

  describe("Track 5: YouTube timedtext self-closing / single-quoted cues & TLS SNI trailing dot", () => {
    it("skips self-closing <text .../> tags and parses single-quoted start attributes", () => {
      const selfClosingXml =
        '<transcript><text start="1" dur="2"/><text start="5" dur="2">Hello world</text></transcript>';
      expect(parseTimedTextXml(selfClosingXml)).toBe("Hello world");
      expect(parseTimedTextXml(selfClosingXml, { maxSeconds: 2 })).toBe("");

      const singleQuotedXml =
        "<transcript><text start='10' dur='2'>Early cue</text><text start='120' dur='2'>Late cue</text></transcript>";
      expect(parseTimedTextXml(singleQuotedXml, { maxSeconds: 30 })).toBe("Early cue");
      expect(parseTimedTextXml(singleQuotedXml)).toBe("Early cue Late cue");
    });

    it("strips FQDN trailing dot before setting TLS SNI servername in /api/read/extract", () => {
      const src = fs.readFileSync(
        path.resolve(process.cwd(), "src/app/api/read/extract/route.ts"),
        "utf8"
      );
      expect(src).toContain('const sniHost = rawHost.replace(/\\.$/, "");');
      expect(src).toContain(
        "...(isHttps && sniHost && isIP(sniHost) === 0 ? { servername: sniHost } : {}),"
      );
    });
  });
});
