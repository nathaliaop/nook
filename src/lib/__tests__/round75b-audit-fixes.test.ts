import { describe, expect, it } from "vitest";
import { isFrenchEtePastParticiple } from "@/components/essays/ChatPracticePanel";
import { isYesterdayCompletedInGraceWindow } from "@/components/study/StudyStream";
import { normalizeGraceRolloverForRepUndo } from "@/context/NookProvider";
import { SEED_STUDY_ITEMS } from "@/data/curriculum-seed";
import { detectArticleLanguage } from "@/lib/article-extract";
import { segmentChatWords } from "@/lib/chat-word-segments";
import {
  sanitizeEssayCorrections,
  splitEssayCorrectionNote,
} from "@/lib/essay-annotations";
import {
  buildReadingWordLookup,
  lookupJpKanjiDefinition,
  segmentJpPlainTappableWords,
  tokenizeTextWithGlossary,
} from "@/lib/reading-helpers";
import type { NookStoreState } from "@/types/nook";

const words = (
  text: string,
  options?: { leadingKanji?: string; precededByTeDe?: boolean }
) => segmentJpPlainTappableWords(text, options).map((s) => s.text);

describe("Round 75b audit fixes", () => {
  describe("Track 1: StudyStream grace-window skip/delete while dailyEffort is still on yesterday", () => {
    const graceNow = new Date("2026-12-19T03:15:00Z"); // 00:15 BRT

    it("allows today's Day Complete when skipping or deleting today's last card even before dailyEffort rolls over", () => {
      const yesterdayCompletedEffort = {
        studyDate: "2026-12-18",
        effortPoints: 50,
        dailyStageAwarded: true,
      };
      const studyCalendar = {
        "2026-12-18": { effortPoints: 50, cardsReviewed: 20, dailyGoalReached: true },
      };

      expect(
        isYesterdayCompletedInGraceWindow({
          dailyEffort: yesterdayCompletedEffort,
          studyCalendar,
          todayKey: "2026-12-19",
          now: graceNow,
          lastSkippedUndoStudyDate: "2026-12-19",
        })
      ).toBe(false);
      expect(
        isYesterdayCompletedInGraceWindow({
          dailyEffort: yesterdayCompletedEffort,
          studyCalendar,
          todayKey: "2026-12-19",
          now: graceNow,
          lastDeletedUndoStudyDate: "2026-12-19",
        })
      ).toBe(false);

      // Without a today undo (or with yesterday's undo), yesterday's completion still suppresses today
      expect(
        isYesterdayCompletedInGraceWindow({
          dailyEffort: yesterdayCompletedEffort,
          studyCalendar,
          todayKey: "2026-12-19",
          now: graceNow,
        })
      ).toBe(true);
      expect(
        isYesterdayCompletedInGraceWindow({
          dailyEffort: yesterdayCompletedEffort,
          studyCalendar,
          todayKey: "2026-12-19",
          now: graceNow,
          lastRepUndoStudyDate: "2026-12-18",
        })
      ).toBe(true);
    });
  });

  describe("Track 3: NookProvider daytime & skipped-day Rep Undo rollover preservation", () => {
    it("masks clean stale-date zero-progress rollovers during daytime and after skipped days", () => {
      const daytimeNow = new Date("2026-12-19T12:00:00Z"); // 09:00 BRT
      const prev = {
        dailyEffort: { studyDate: "2026-12-18", effortPoints: 50, dailyStageAwarded: true },
        settings: {
          studyCalendar: {
            "2026-12-18": { effortPoints: 50, cardsReviewed: 20, dailyGoalReached: true },
          },
        },
      } as unknown as NookStoreState;
      const rolledNext = {
        dailyEffort: { studyDate: "2026-12-19", effortPoints: 0, dailyStageAwarded: false },
        settings: {
          studyCalendar: {
            "2026-12-18": { effortPoints: 50, cardsReviewed: 20, dailyGoalReached: true },
          },
        },
      } as unknown as NookStoreState;

      expect(normalizeGraceRolloverForRepUndo(prev, rolledNext, daytimeNow).dailyEffort).toEqual(
        prev.dailyEffort
      );

      // Skipped-day grace rollover (prev was 2026-12-17, now 2026-12-19 00:15 BRT -> active 2026-12-18)
      const graceNow = new Date("2026-12-19T03:15:00Z");
      const prevSkipped = {
        dailyEffort: { studyDate: "2026-12-17", effortPoints: 30, dailyStageAwarded: true },
        settings: {
          studyCalendar: {
            "2026-12-17": { effortPoints: 30, cardsReviewed: 12, dailyGoalReached: true },
          },
        },
      } as unknown as NookStoreState;
      const rolledSkippedNext = {
        dailyEffort: { studyDate: "2026-12-18", effortPoints: 0, dailyStageAwarded: false },
        settings: {
          studyCalendar: {
            "2026-12-17": { effortPoints: 30, cardsReviewed: 12, dailyGoalReached: true },
          },
        },
      } as unknown as NookStoreState;
      expect(
        normalizeGraceRolloverForRepUndo(prevSkipped, rolledSkippedNext, graceNow).dailyEffort
      ).toEqual(prevSkipped.dailyEffort);

      // Remote early-tomorrow start must NOT be masked
      const earlyTomorrowNext = {
        dailyEffort: { studyDate: "2026-12-20", effortPoints: 0, dailyStageAwarded: false },
        settings: prev.settings,
      } as unknown as NookStoreState;
      expect(
        normalizeGraceRolloverForRepUndo(prev, earlyTomorrowNext, daytimeNow).dailyEffort
      ).toEqual(earlyTomorrowNext.dailyEffort);
    });
  });

  describe("Track 5: detectArticleLanguage Unicode French elision boundary", () => {
    it("does not misclassify accented possessives or quoted single letters as French", () => {
      expect(
        detectArticleLanguage(
          "Martín's new album brings the vibrant guitar melodies, warm vocal harmonies, and memorable acoustic performances across twelve original tracks."
        )
      ).toBe("EN");
      expect(
        detectArticleLanguage(
          "In Section 'C' and Section 'D', students compare diagrams, solve equations, write concise summaries, and review laboratory notes."
        )
      ).toBe("EN");
      expect(
        detectArticleLanguage(
          "Classic rock 'n' roll records still inspire young musicians, producers, and independent concert venues across the country."
        )
      ).toBe("EN");
      expect(
        detectArticleLanguage(
          "Martín's café serve bolos caseiros, cafés especiais, sucos naturais para amigos, mas serve almoço como hábito local."
        )
      ).toBe("PT");
      expect(
        detectArticleLanguage(
          "Vitamina 'D' ajuda ossos fortes, energia diária, boa imunidade para jovens e adultos como hábito saudável."
        )
      ).toBe("PT");
      // Genuine French elisions still detect FR
      expect(
        detectArticleLanguage(
          "L'histoire d'un voyage raconte qu'il n'a jamais oublié c'est vrai."
        )
      ).toBe("FR");
    });
  });

  describe("Track 7: reading-helpers, ChatPracticePanel, and essay-annotations fixes", () => {
    const seedLookup = buildReadingWordLookup({
      language: "JP",
      glossary: [],
      allItems: SEED_STUDY_ITEMS,
    });

    it("prevents 2-char verb stems (行く/置く/折る) from colliding with 生きる/起きる/降りる", () => {
      const matchedEntries = (s: string) =>
        tokenizeTextWithGlossary(s, "JP", seedLookup)
          .filter((seg) => seg.entry)
          .map((seg) => ({ text: seg.text, word: seg.entry!.word }));

      expect(matchedEntries("学校へいきます。")).toEqual([]);
      expect(matchedEntries("昨日いきました。")).toEqual([]);
      expect(matchedEntries("日本へいきたいです。")).toEqual([]);
      expect(matchedEntries("一緒にいきましょう。")).toEqual([]);
      expect(matchedEntries("読んでいきましょう。")).toEqual([]);
      expect(matchedEntries("ここにおきます。")).toEqual([]);
      expect(matchedEntries("そこにおります。")).toEqual([]);
      expect(matchedEntries("紙をおります。")).toEqual([]);
    });

    it("classifies godan -る verbs accurately and prevents bogus particle/kanji matches", () => {
      const matchedEntries = (s: string) =>
        tokenizeTextWithGlossary(s, "JP", seedLookup)
          .filter((seg) => seg.entry)
          .map((seg) => ({ text: seg.text, word: seg.entry!.word }));

      expect(matchedEntries("勉強はしない。")).toEqual([]);
      expect(matchedEntries("仕事はします。")).toEqual([]);
      expect(matchedEntries("ここにはいない。")).toEqual([]);
      expect(matchedEntries("そこにはいます。")).toEqual([]);
      expect(matchedEntries("部屋にはいなかった。")).toEqual([]);
      expect(matchedEntries("水をまいてください。")).toEqual([]);
      expect(lookupJpKanjiDefinition("切", "ない", seedLookup)).toBeUndefined();
      expect(lookupJpKanjiDefinition("知", "ない", seedLookup)).toBeUndefined();
    });

    it("enforces word boundaries for short pure-hiragana inlineMatchers (きょう/しかし/それで/すると)", () => {
      const matchedWords = (s: string, opts?: { startsAfterKanji?: boolean }) =>
        tokenizeTextWithGlossary(s, "JP", seedLookup, opts)
          .filter((seg) => seg.entry)
          .map((seg) => seg.text);

      expect(matchedWords("べんきょうをする。")).not.toContain("きょう");
      expect(matchedWords("きょうしつにはいる。")).not.toContain("きょう");
      expect(matchedWords("きょうみがある。")).not.toContain("きょう");
      expect(matchedWords("もしかして")).not.toContain("しかし");
      expect(matchedWords("それではまた")).not.toContain("それで");
      expect(matchedWords("にするといつも", { startsAfterKanji: true })).toEqual(["いつも"]);
      expect(matchedWords("きょうはいい天気です。")).toContain("きょう");
      expect(matchedWords("しかし、雨が降った。")).toContain("しかし");
    });

    it("handles godan -す verbs in 〜します form without registering bogus suru stems", () => {
      const customLookup = buildReadingWordLookup({
        language: "JP",
        glossary: [{ word: "話します", reading: "はなします", meaning: "to speak" }],
        allItems: [],
      });

      expect(lookupJpKanjiDefinition("話", "さない", customLookup)?.word).toBe("話します");
      expect(lookupJpKanjiDefinition("話", "す", customLookup)?.word).toBe("話します");
      expect(
        tokenizeTextWithGlossary("はなさない", "JP", customLookup).some(
          (s) => s.entry?.word === "話します"
        )
      ).toBe(true);
      expect(
        tokenizeTextWithGlossary("はなする", "JP", customLookup).some((s) => s.entry)
      ).toBe(false);
      expect(seedLookup.exactMap.get("失礼いた")).toBeUndefined();
    });

    it("excludes non-i-adjectives (きれい) and non-verb つ nouns/counters (あいさつ/九つ) from kana stemmers", () => {
      const matchedWords = (s: string) =>
        tokenizeTextWithGlossary(s, "JP", seedLookup)
          .filter((seg) => seg.entry)
          .map((seg) => seg.entry!.word);

      expect(matchedWords("電池がきれそうだ。")).toEqual([]);
      expect(matchedWords("糸がきれそう。")).toEqual([]);
      expect(matchedWords("あいさちます")).toEqual([]);
      expect(matchedWords("ここのちます")).toEqual([]);
    });

    it("merges ichidan volitional 〜よう and 〜てみよう without leaking dangling よう", () => {
      expect(words("えようとしました。", { leadingKanji: "耐" })).toEqual([]);
      expect(words("耐えようとしました。")).toEqual(["耐えよう"]);
      expect(segmentChatWords("耐[た]えようとしました。", "JP").some((s) => s.isWord && s.text === "よう")).toBe(
        false
      );
      expect(words("してみようか」と", { leadingKanji: "試" })).toEqual([]);
      expect(words("試してみようか。")).toEqual(["試してみよう"]);
      expect(words("考えよう。")).toEqual(["考えよう"]);
      expect(words("決めよう。")).toEqual(["決めよう"]);
    });

    it("preserves pure-hiragana 〜ました endings and reassembles broken shipped-story hiragana words", () => {
      expect(words("がふりました。")).toEqual(["ふりました"]);
      expect(words("をのぼりました。")).toEqual(["のぼりました"]);
      expect(words("ペダルをこぎました。")).toEqual(["ペダル", "こぎました"]);
      expect(words("つぶやきました。")).toEqual(["つぶやきました"]);
      expect(words("いらっしゃいました。")).toEqual(["いらっしゃいました"]);
      expect(words("になりました。")).toEqual(["なりました"]);
      expect(words("時間がかかりました。")).toEqual(["時間", "かかりました"]);
      expect(words("やわらかな光の差す")).toEqual(["やわらか", "光", "差す"]);
      expect(words("わめきました。")).toEqual(["わめきました"]);
      expect(words("鳴りひびきました。")).toEqual(["鳴り", "ひびきました"]);
      expect(words("ロビーでくつろいでいたあかりさん")).toEqual([
        "ロビー",
        "くつろいでいた",
        "あかり",
        "さん",
      ]);
      expect(words("雪の夜にそっとつぶやいたのでした。")).toContain("つぶやいた");
      expect(words("雪の夜にそっとつぶやいたのでした。")).not.toContain("つぶ");
      expect(words("ぴったりくっついてねむっていました。")).toEqual([
        "ぴったり",
        "くっついて",
        "ねむっていました",
      ]);
      expect(words("をさげた")).toEqual(["さげた"]);
      expect(words("にとまりました。")).toEqual(["とまりました"]);
      expect(words("をかしげました。")).toEqual(["かしげました"]);
      expect(words("がりくねった", { leadingKanji: "曲" })).toEqual([]);
      expect(words("をまがり、")).toEqual(["まがり"]);
      expect(words("にまたがり、")).toEqual(["またがり"]);
      expect(words("よいかわからず、")).toEqual(["よい", "わからず"]);
      expect(words("ハンドルにつけたランタンを")).toEqual(["ハンドル", "つけた", "ランタン"]);
      expect(words("けつけた", { leadingKanji: "駆" })).toEqual([]);
      expect(words("きしめて", { leadingKanji: "抱" })).toEqual([]);
      expect(words("きしめました", { leadingKanji: "抱" })).toEqual([]);
      expect(words("りしめました", { leadingKanji: "握" })).toEqual([]);
      expect(words("「めいちゃんの気持ち")).toEqual(["めいちゃん", "気持ち"]);
    });

    it("resolves 〜にくい/〜すぎる, godan volitional 〜おう, contracted causative-passive, and godan potential verbs", () => {
      expect(
        lookupJpKanjiDefinition("見", "えにくいのですが", seedLookup, {
          plainSentence: "見えにくいのですが",
          start: 0,
          end: 1,
          furigana: "み",
        })?.word
      ).toBe("見える");
      expect(
        tokenizeTextWithGlossary("たべにくい", "JP", seedLookup).some((s) => s.entry?.word === "食べる")
      ).toBe(true);
      expect(
        tokenizeTextWithGlossary("たべすぎた", "JP", seedLookup).some((s) => s.entry?.word === "食べる")
      ).toBe(true);
      expect(lookupJpKanjiDefinition("行", "こうと", seedLookup)?.word).toBe("行く");
      expect(lookupJpKanjiDefinition("会", "おうと", seedLookup)?.word).toBe("会う");
      expect(lookupJpKanjiDefinition("言", "おう", seedLookup)?.word).toBe("言う");
      expect(lookupJpKanjiDefinition("遊", "ぼうね", seedLookup)?.word).toBe("遊ぶ");
      expect(lookupJpKanjiDefinition("帰", "ろう", seedLookup)?.word).toBe("帰る");
      expect(lookupJpKanjiDefinition("読", "まされた", seedLookup)?.word).toBe("読む");
      expect(lookupJpKanjiDefinition("直", "せる", seedLookup)?.word).toMatch(/直す/);
      expect(lookupJpKanjiDefinition("渡", "せない", seedLookup)?.word).toBe("渡す");
      expect(lookupJpKanjiDefinition("測", "れない", seedLookup)?.word).toMatch(/測る/);
      expect(lookupJpKanjiDefinition("行", "けないの", seedLookup)?.word).toBe("行く");
      expect(lookupJpKanjiDefinition("言", "えない", seedLookup)?.word).toBe("言う");
      expect(lookupJpKanjiDefinition("話", "せる", seedLookup)?.word).toBe("話す");
      // Real ichidan verb still wins over godan potential homograph
      expect(lookupJpKanjiDefinition("開", "ける", seedLookup)?.word).toBe("開ける");
      expect(lookupJpKanjiDefinition("入", "れる", seedLookup)?.word).toBe("入れる");
    });

    it("detects French past-participle été with common adverbs while preserving nominal summer uses", () => {
      expect(
        isFrenchEtePastParticiple("été", "Je n'ai pas encore été à Paris.", "Je n'ai pas encore ")
      ).toBe(true);
      expect(
        isFrenchEtePastParticiple("été", "Il a même été surpris.", "Il a même ")
      ).toBe(true);
      expect(
        isFrenchEtePastParticiple("été", "Elle a enfin été acceptée.", "Elle a enfin ")
      ).toBe(true);
      expect(
        isFrenchEtePastParticiple("été", "Tu as peut-être été occupé.", "Tu as peut-être ")
      ).toBe(true);
      expect(
        isFrenchEtePastParticiple("été", "Il a beaucoup été aidé.", "Il a beaucoup ")
      ).toBe(true);
      expect(
        isFrenchEtePastParticiple("été", "Il n'a même pas été invité.", "Il n'a même pas ")
      ).toBe(true);
      // Nominal summer contexts still return false
      expect(
        isFrenchEtePastParticiple("été", "J'ai passé un bel été.", "J'ai passé un bel ")
      ).toBe(false);
      expect(
        isFrenchEtePastParticiple("été", "Nous avons voyagé en été.", "Nous avons voyagé en ")
      ).toBe(false);
      expect(
        isFrenchEtePastParticiple("été", "J'ai adoré l'été.", "J'ai adoré l'")
      ).toBe(false);
    });

    it("drops no-op and duplicate essay corrections and splits Japanese notes on 。", () => {
      expect(
        sanitizeEssayCorrections([
          { original: "bonjour", suggestion: "bonjour", note: "good" },
          { original: "je suis aller", suggestion: "je suis allé", note: "Past participle" },
          { original: "je suis aller", suggestion: "je suis allé", note: "Past participle" },
        ])
      ).toHaveLength(1);

      expect(
        splitEssayCorrectionNote("助詞が違います。ここでは「に」を使います。")
      ).toEqual(["助詞が違います。", "ここでは「に」を使います。"]);
    });
  });
});
