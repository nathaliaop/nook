import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { isSameJapaneseAnswerIgnoringScript } from "@/components/study/ProductionFeedbackCard";
import {
  isHydratedGraceYesterdayUndo,
  normalizeGraceRolloverForRepUndo,
  resolveRevertDailyQueueCompleteTarget,
} from "@/context/NookProvider";
import { SEED_STUDY_ITEMS } from "@/data/curriculum-seed";
import { isBlockedIpAddress, isSafePublicHttpUrl } from "@/lib/article-extract";
import { segmentChatWords } from "@/lib/chat-word-segments";
import {
  buildReadingWordLookup,
  lookupJpKanjiDefinition,
  segmentJpPlainTappableWords,
  tokenizeTextWithGlossary,
} from "@/lib/reading-helpers";
import { parseTimedTextXml } from "@/lib/youtube-captions";
import type { NookStoreState } from "@/types/nook";

const words = (
  text: string,
  options?: { leadingKanji?: string; precededByTeDe?: boolean }
) => segmentJpPlainTappableWords(text, options).map((s) => s.text);

describe("Round 74b audit fixes", () => {
  describe("Track 1: ProductionFeedbackCard inline ruby & StudyStream Counter Cloze particle hints", () => {
    it("matches JP exact kanji and mixed kanji+kana answers when modelAnswer has inline ruby annotations", () => {
      expect(isSameJapaneseAnswerIgnoringScript("薔薇を買います", "薔薇[ばら]を買います")).toBe(true);
      expect(
        isSameJapaneseAnswerIgnoringScript("薔薇を買います", "薔薇[ばら]を買います", "ばらをかいます")
      ).toBe(true);
      expect(isSameJapaneseAnswerIgnoringScript("薔薇をかいます", "薔薇[ばら]を買います")).toBe(true);
      expect(
        isSameJapaneseAnswerIgnoringScript("薔薇をかいます", "薔薇[ばら]を買います", "ばらをかいます")
      ).toBe(true);
      expect(
        isSameJapaneseAnswerIgnoringScript("開いた店で買います", "開[ひら]いた店で買います")
      ).toBe(true);
      expect(
        isSameJapaneseAnswerIgnoringScript("開いたみせで買います", "開[ひら]いた店で買います")
      ).toBe(true);
      expect(
        isSameJapaneseAnswerIgnoringScript(
          "開いたみせで買います",
          "開[ひら]いた店で買います",
          "ひらいたみせでかいます"
        )
      ).toBe(true);
      expect(isSameJapaneseAnswerIgnoringScript("私です", "私[わたくし]です")).toBe(true);
      expect(
        isSameJapaneseAnswerIgnoringScript("私です", "私[わたくし]です", "わたくしです")
      ).toBe(true);

      // Must not corrupt unrelated compounds containing an annotated kanji
      expect(
        isSameJapaneseAnswerIgnoringScript("開始みせで買う", "開[ひら]いた店で買う")
      ).toBe(false);
    });

    it("wires particleTypingHint and typing-tip banner into Counter Cloze in StudyStream.tsx", () => {
      const src = fs.readFileSync(
        path.resolve(process.cwd(), "src/components/study/StudyStream.tsx"),
        "utf8"
      );
      const counterCheckStart = src.indexOf("if (counterClozeStep) {");
      const clozeCheckStart = src.indexOf('if (currentItem.exerciseType === "cloze") {');
      expect(counterCheckStart).toBeGreaterThan(-1);
      expect(clozeCheckStart).toBeGreaterThan(counterCheckStart);
      const counterCheckBlock = src.slice(counterCheckStart, clozeCheckStart);
      expect(counterCheckBlock).toContain("if (!match.passed && match.particleTypingHint)");
      expect(counterCheckBlock).toContain("setParticleHint(match.particleTypingHint)");

      const counterJsxStart = src.indexOf("<ClozeSlippedInline");
      const counterJsxEnd = src.indexOf("{!isCounterCloze &&", counterJsxStart);
      expect(counterJsxStart).toBeGreaterThan(-1);
      expect(counterJsxEnd).toBeGreaterThan(counterJsxStart);
      const counterJsxBlock = src.slice(counterJsxStart, counterJsxEnd);
      expect(counterJsxBlock).toContain("{particleHint && !revealed && (");
      expect(counterJsxBlock).toContain("Dica de digitação:");
    });
  });

  describe("Track 3: grace-window rollover Undo preservation and revertDailyQueueComplete", () => {
    // 2026-12-19 00:15 BRT == 2026-12-19T03:15:00Z
    const graceNow = new Date("2026-12-19T03:15:00Z");

    it("normalizes clean grace-window dailyEffort rollover in syncDownForUser while still detecting real remote changes", () => {
      const prev = {
        dailyEffort: { studyDate: "2026-12-18", effortPoints: 51, dailyStageAwarded: true },
        settings: {
          studyCalendar: {
            "2026-12-18": { effortPoints: 51, cardsReviewed: 20, dailyGoalReached: true },
          },
        },
      } as unknown as NookStoreState;

      const noOpRolledNext = {
        dailyEffort: { studyDate: "2026-12-19", effortPoints: 0, dailyStageAwarded: false },
        settings: {
          studyCalendar: {
            "2026-12-18": { effortPoints: 51, cardsReviewed: 20, dailyGoalReached: true },
          },
        },
      } as unknown as NookStoreState;

      expect(normalizeGraceRolloverForRepUndo(prev, noOpRolledNext, graceNow).dailyEffort).toEqual(
        prev.dailyEffort
      );

      // If another device changed yesterday's effortPoints, do NOT mask the remote change
      const remoteEditedNext = {
        dailyEffort: { studyDate: "2026-12-19", effortPoints: 0, dailyStageAwarded: false },
        settings: {
          studyCalendar: {
            "2026-12-18": { effortPoints: 55, cardsReviewed: 22, dailyGoalReached: true },
          },
        },
      } as unknown as NookStoreState;

      expect(normalizeGraceRolloverForRepUndo(prev, remoteEditedNext, graceNow).dailyEffort).toEqual(
        remoteEditedNext.dailyEffort
      );
    });

    it("hydrates yesterday grace-window Undo even after dailyEffort rolled over to calendarToday", () => {
      expect(
        isHydratedGraceYesterdayUndo({
          undoDate: "2026-12-18",
          dailyEffort: { studyDate: "2026-12-19", effortPoints: 0, dailyStageAwarded: false },
          studyCalendar: {
            "2026-12-18": { effortPoints: 51, cardsReviewed: 20, dailyGoalReached: true },
          },
          now: graceNow,
        })
      ).toBe(true);

      // Once user starts studying calendarToday (effortPoints > 0), yesterday Undo must not hydrate
      expect(
        isHydratedGraceYesterdayUndo({
          undoDate: "2026-12-18",
          dailyEffort: { studyDate: "2026-12-19", effortPoints: 2, dailyStageAwarded: false },
          studyCalendar: {
            "2026-12-18": { effortPoints: 51, cardsReviewed: 20, dailyGoalReached: true },
          },
          now: graceNow,
        })
      ).toBe(false);

      // Past 4:00 AM BRT cutoff (07:05Z), yesterday Undo expires
      expect(
        isHydratedGraceYesterdayUndo({
          undoDate: "2026-12-18",
          dailyEffort: { studyDate: "2026-12-19", effortPoints: 0, dailyStageAwarded: false },
          studyCalendar: {
            "2026-12-18": { effortPoints: 51, cardsReviewed: 20, dailyGoalReached: true },
          },
          now: new Date("2026-12-19T07:05:00Z"),
        })
      ).toBe(false);
    });

    it("resolves revertDailyQueueComplete target for yesterday even after grace-window cloud rollover", () => {
      expect(
        resolveRevertDailyQueueCompleteTarget(
          {
            dailyEffort: { studyDate: "2026-12-19", effortPoints: 0, dailyStageAwarded: false },
            settings: {
              studyCalendar: {
                "2026-12-18": {
                  effortPoints: 20,
                  cardsReviewed: 15,
                  dailyGoalReached: true,
                  newCards: { regular: 15 },
                },
              },
            },
          } as unknown as NookStoreState,
          graceNow,
          "2026-12-18"
        )
      ).toEqual({
        targetDate: "2026-12-18",
        nextDailyEffort: {
          studyDate: "2026-12-18",
          effortPoints: 20,
          dailyStageAwarded: false,
        },
      });
    });
  });

  describe("Track 5: SSRF octal/multi-dot guards & YouTube double-encoded &amp;amp;", () => {
    it("blocks octal IPv4 octets and consecutive-dot hostnames in isBlockedIpAddress and isSafePublicHttpUrl", () => {
      expect(isBlockedIpAddress("012.0.0.1")).toBe(true);
      expect(isBlockedIpAddress("172.032.0.1")).toBe(true);
      expect(isBlockedIpAddress("172.037.0.1")).toBe(true);
      expect(isBlockedIpAddress("::ffff:012.0.0.1")).toBe(true);
      expect(isBlockedIpAddress("64:ff9b::012.0.0.1")).toBe(true);
      expect(isBlockedIpAddress("1.1.1.1")).toBe(false);

      expect(isSafePublicHttpUrl("http://0x7f.0.0.1../")).toBeNull();
      expect(isSafePublicHttpUrl("http://0x7f.1../")).toBeNull();
      expect(isSafePublicHttpUrl("http://012.0.0.1../")).toBeNull();
      expect(isSafePublicHttpUrl("http://172.032.0.1../")).toBeNull();
      expect(isSafePublicHttpUrl("http://a..b/")).toBeNull();
      expect(isSafePublicHttpUrl("https://1.1.1.1../")).toBeNull();
      expect(isSafePublicHttpUrl("https://.example.com/")).toBeNull();

      // Single FQDN trailing dot and normal public domains still allowed
      expect(isSafePublicHttpUrl("https://example.com/article")?.hostname).toBe("example.com");
      expect(isSafePublicHttpUrl("https://example.com./article")?.hostname).toBe("example.com.");
    });

    it("decodes double-encoded &amp;amp; ampersands in YouTube timedtext XML", () => {
      expect(
        parseTimedTextXml(
          '<transcript><text start="0">R&amp;amp;B music and Q&amp;amp;A session</text></transcript>'
        )
      ).toBe("R&B music and Q&A session");
    });
  });

  describe("Track 7: JP segmentation, suru/ichidan conjugation, post-kanji いで, and Chat suru stems", () => {
    it("merges 〜ていく/〜ていきます/〜ていかない/〜ていけば without leaking きます", () => {
      expect(words("歩いていく。")).toEqual(["歩いていく"]);
      expect(words("歩いていきます。")).toEqual(["歩いていきます"]);
      expect(words("出ていきました。")).toEqual(["出ていきました"]);
      expect(words("食べていきます。")).toEqual(["食べていきます"]);
      expect(words("見ていく。")).toEqual(["見ていく"]);
      expect(words("歩いていかない。")).toEqual(["歩いていかない"]);
      expect(words("歩いていかなければ。")).toEqual(["歩いていかなければ"]);
      expect(words("歩いていけば。")).toEqual(["歩いていけば"]);
      expect(words("いていきます。", { leadingKanji: "書" })).toEqual([]);
      expect(segmentChatWords("歩[ある]いていきます。", "JP")).toEqual([
        { text: "歩[ある]いていきます", isWord: true },
        { text: "。", isWord: false },
      ]);
    });

    it("merges verb + すぎる/すぎた/すぎました/やすい/にくい and けたい", () => {
      expect(words("食べやすい。")).toEqual(["食べやすい"]);
      expect(words("食べにくい。")).toEqual(["食べにくい"]);
      expect(words("開けにくい。")).toEqual(["開けにくい"]);
      expect(words("食べすぎる。")).toEqual(["食べすぎる"]);
      expect(words("食べすぎた。")).toEqual(["食べすぎた"]);
      expect(words("飲みすぎた。")).toEqual(["飲みすぎた"]);
      expect(words("食べすぎました。")).toEqual(["食べすぎました"]);
      expect(words("読みすぎた。")).toEqual(["読みすぎた"]);
      expect(words("読みすぎました。")).toEqual(["読みすぎました"]);
      expect(words("続けたい。")).toEqual(["続けたい"]);
      expect(words("開けたい。")).toEqual(["開けたい"]);
    });

    it("merges 〜まる verb negatives and -なくて/-なければ continuatives", () => {
      expect(words("始まらない。")).toEqual(["始まらない"]);
      expect(words("始まらなかった。")).toEqual(["始まらなかった"]);
      expect(words("止まらない。")).toEqual(["止まらない"]);
      expect(words("決まらない。")).toEqual(["決まらない"]);
      expect(words("集まらない。")).toEqual(["集まらない"]);
      expect(words("泳がなくて。")).toEqual(["泳がなくて"]);
      expect(words("上がらなくて。")).toEqual(["上がらなくて"]);
      expect(words("立ち上がらなくて。")).toEqual(["立ち上がらなくて"]);
      expect(words("分からなくて。")).toEqual(["分からなくて"]);
      expect(words("終わらなくて。")).toEqual(["終わらなくて"]);
      expect(words("見つからなくて。")).toEqual(["見つからなくて"]);
      expect(words("読んでいなくて。")).toEqual(["読んでいなくて"]);
      expect(words("読んでいなければ。")).toEqual(["読んでいなければ"]);
      expect(words("食べてしまわなくて。")).toEqual(["食べてしまわなくて"]);
      expect(words("食べてしまわなければ。")).toEqual(["食べてしまわなければ"]);
      expect(words("しまわなければ。")).toEqual([]);
      expect(words("んでしまわなくて。", { leadingKanji: "読" })).toEqual([]);
    });

    it("suppresses 〜てくださった without leaking さった and merges 小さく/冷たく/気持ちよさそう/気持ちよかった", () => {
      expect(words("にしまっておいてくださったのですね", { leadingKanji: "大切" })).toEqual([]);
      expect(words("教えてくださった。")).toEqual(["教えて"]);
      expect(words("待ってくださったのですね。")).toEqual(["待って"]);
      expect(
        segmentChatWords("教[おし]えてくださったんですね！", "JP").some(
          (s) => s.isWord && s.text === "さった"
        )
      ).toBe(false);

      expect(words("小さく拍手をしました。")).toEqual(["小さく", "拍手"]);
      expect(words("小さく書いてありました。")).toEqual(["小さく", "書いて", "ありました"]);
      expect(words("小さくうなずきました。")).toEqual(["小さく", "うなずきました"]);
      expect(words("冷たく澄んだ潮風が頬をなでた。")).toEqual([
        "冷たく",
        "澄んだ",
        "潮風",
        "頬",
        "なでた",
      ]);
      expect(words("気持ちよさそうにお昼寝をします。")).toEqual(["気持ちよさそう", "昼寝"]);
      expect(words("気持ちよかった。")).toEqual(["気持ちよかった"]);
    });

    it("conjugates 〜する passive/causative/conditional, rejects 〜しられる, handles -ます ichidan られ-, and skips post-kanji いで aux spans", () => {
      const seedLookup = buildReadingWordLookup({
        language: "JP",
        glossary: [],
        allItems: SEED_STUDY_ITEMS,
        uiLocale: "en",
      });

      expect(
        lookupJpKanjiDefinition("予約", "されている", seedLookup, {
          plainSentence: "予約されている",
          start: 0,
          end: 2,
        })?.word
      ).toBe("予約する");
      expect(
        lookupJpKanjiDefinition("説明", "されている", seedLookup, {
          plainSentence: "説明されている",
          start: 0,
          end: 2,
        })?.word
      ).toBe("説明する");

      for (const [surface, expected] of [
        ["よやくされる", "予約する"],
        ["べんきょうされる", "勉強する"],
        ["べんきょうさせる", "勉強する"],
        ["べんきょうすれば", "勉強する"],
      ] as const) {
        const toks = tokenizeTextWithGlossary(surface, "JP", seedLookup);
        expect(toks.length).toBe(1);
        expect(toks[0].entry?.word).toBe(expected);
      }

      // Ungrammatical べんきょうしられる must not match 勉強する
      expect(
        tokenizeTextWithGlossary("べんきょうしられる", "JP", seedLookup).some(
          (t) => t.entry?.word === "勉強する"
        )
      ).toBe(false);

      // Glossary -ます ichidan passive/potential forms
      const masuLookup = buildReadingWordLookup({
        language: "JP",
        glossary: [{ word: "食べます", reading: "たべます", meaning: "to eat" }],
        allItems: [],
        uiLocale: "en",
      });
      for (const tail of [
        "べられました",
        "べられている",
        "べられなかった",
        "べられて",
        "べられなければ",
      ]) {
        expect(lookupJpKanjiDefinition("食", tail, masuLookup)?.word).toBe("食べます");
      }
      for (const surface of ["たべられました", "たべられている", "たべられなかった"]) {
        const toks = tokenizeTextWithGlossary(surface, "JP", masuLookup);
        expect(toks.length).toBe(1);
        expect(toks[0].entry?.word).toBe("食べます");
      }

      // Post-kanji godan -gu いで aux spans must not match しまう/くれる
      for (const run of [
        "いでしまわなくて。",
        "いでしまわなければ。",
        "いでくれなくて。",
        "いでくれなければ。",
      ]) {
        const toks = tokenizeTextWithGlossary(run, "JP", seedLookup, { startsAfterKanji: true });
        expect(toks.every((t) => !t.entry)).toBe(true);
      }
    });

    it("registers bare stems of JP 〜する/〜します curriculum verbs in ChatPracticePanel localVocabMap", () => {
      const src = fs.readFileSync(
        path.resolve(process.cwd(), "src/components/essays/ChatPracticePanel.tsx"),
        "utf8"
      );
      const localMapIdx = src.indexOf("const localVocabMap = useMemo");
      const handleTapIdx = src.indexOf("const handleTapWord = async");
      expect(localMapIdx).toBeGreaterThan(-1);
      expect(handleTapIdx).toBeGreaterThan(localMapIdx);
      const block = src.slice(localMapIdx, handleTapIdx);
      expect(block).toContain('normWord.endsWith("する")');
      expect(block).toContain('normWord.endsWith("します")');
      expect(block).toContain(".replace(/(?:する|します)$/, \"\")");
    });
  });
});
