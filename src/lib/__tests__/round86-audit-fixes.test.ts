import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { BUNDLED_READER_VOCAB_ITEMS } from "@/data/bundled-reader-vocab";
import { localizeStudyItem } from "@/i18n/localize";
import { checkClozeAnswer } from "@/lib/formation-drill";
import { annotateJapaneseText } from "@/lib/furigana";
import { segmentJpPlainTappableWords } from "@/lib/reading-helpers";
import { buildUnifiedSavedWords } from "@/lib/saved-words";
import {
  buildStudyCalendarMap,
  DEV_AWAY_TIMEOUT_SECONDS,
} from "@/lib/study-calendar";
import { detectCustomChatLanguage } from "@/components/essays/ChatPracticePanel";
import type { ClozePayload, NookStoreState, NuancePayload } from "@/types/nook";

const root = join(__dirname, "..", "..", "..");
const readSrc = (rel: string) => readFileSync(join(root, rel), "utf8");

describe("Round 86 audit fixes and user feature updates", () => {
  describe("Track 2: カ月 reading fold, 何+counter furigana, and digit-counter nouns", () => {
    it("accepts full-width katakana カ月 in JP Cloze grading", () => {
      expect(
        checkClozeAnswer({
          userInput: "にほんごを7カ月べんきょうしました。",
          acceptedAnswers: ["ななかげつ", "7か月"],
          language: "JP",
          before: "日本語を",
          after: "勉強しました。",
        }).passed
      ).toBe(true);

      expect(
        checkClozeAnswer({
          userInput: "一カ月",
          acceptedAnswers: ["いっかげつ"],
          language: "JP",
        }).passed
      ).toBe(true);

      expect(
        checkClozeAnswer({
          userInput: "何カ月",
          acceptedAnswers: ["なんかげつ"],
          language: "JP",
        }).passed
      ).toBe(true);
    });

    it("annotates 何+counter compounds, カ月, and standalone nouns following digit counters", () => {
      const read = (text: string) =>
        annotateJapaneseText(text, new Set(), true)
          .map((s) => s.furigana || s.text)
          .join("");

      expect(read("一カ月")).toBe("いっかげつ");
      expect(read("何か月")).toBe("なんかげつ");
      expect(read("何ヶ月")).toBe("なんかげつ");
      expect(read("何カ月")).toBe("なんかげつ");
      expect(read("何杯")).toBe("なんばい");
      expect(read("何冊")).toBe("なんさつ");
      expect(read("何匹")).toBe("なんびき");
      expect(read("何足")).toBe("なんぞく");
      expect(read("何着")).toBe("なんちゃく");

      const medSegs = annotateJapaneseText("日に10回薬を飲みます。", new Set(), true);
      expect(medSegs.find((s) => s.text === "薬")?.furigana).toBe("くすり");
    });
  });

  describe("External JP nuance card (レポート vs 報告書) and Saved Words support", () => {
    it("includes the houkokusho-repoto nuance card with primary + variant and PT-BR overlay", () => {
      const item = BUNDLED_READER_VOCAB_ITEMS.find(
        (i) => i.id === "read-vocab-jp-1797769440000-houkokusho-repoto"
      );
      expect(item).toBeDefined();
      expect(item?.exerciseType).toBe("nuance");
      expect(item?.language).toBe("JP");
      expect(item?.isQuickEligible).toBe(true);
      const payload = item!.payload as NuancePayload;
      expect(payload.options).toHaveLength(2);
      expect(payload.options.find((o) => o.correct)?.text).toBe("今週の報告書を提出します。");
      expect(payload.variants).toHaveLength(1);
      expect(payload.variants?.[0].options.find((o) => o.correct)?.text).toBe(
        "金曜日までに大学のレポートを書かなければなりません。"
      );

      const ptItem = localizeStudyItem(item!, "pt");
      const ptPayload = ptItem.payload as NuancePayload;
      expect(ptPayload.prompt).toContain("relatório semanal formal");
      expect(ptPayload.options[0].explanation).toContain("trabalhos escolares");
      expect(ptPayload.options[1].explanation).toContain("termo corporativo");
      expect(ptPayload.askHint).toContain("Documento de escritório");
    });

    it("renders non-vocab external nuance cards cleanly in buildUnifiedSavedWords", () => {
      const item = BUNDLED_READER_VOCAB_ITEMS.find(
        (i) => i.id === "read-vocab-jp-1797769440000-houkokusho-repoto"
      )!;
      const rows = buildUnifiedSavedWords({
        allItems: [item],
        koreaderCards: [],
        koreaderSyncSettings: undefined,
        reviewStates: {},
        langFilter: "ALL",
        isAdmin: false,
        isPt: false,
      });
      expect(rows).toHaveLength(1);
      expect(rows[0].front).not.toBe(item.id);
      expect(rows[0].front).toContain("weekly status report");
      expect(rows[0].meaning).toBe("今週の報告書を提出します。");
      expect(rows[0].canEdit).toBe(false);
    });

    it("includes the kippu-chiketto nuance card with primary + variant, PT-BR overlay, and furigana", () => {
      const item = BUNDLED_READER_VOCAB_ITEMS.find(
        (i) => i.id === "read-vocab-jp-1797866100000-kippu-chiketto"
      );
      expect(item).toBeDefined();
      expect(item?.exerciseType).toBe("nuance");
      expect(item?.language).toBe("JP");
      expect(item?.isQuickEligible).toBe(true);
      const payload = item!.payload as NuancePayload;
      expect(payload.options).toHaveLength(2);
      expect(payload.options.find((o) => o.correct)?.text).toBe(
        "すみません、電車の切符はどこで買えますか。"
      );
      expect(payload.variants).toHaveLength(1);
      expect(payload.variants?.[0].options.find((o) => o.correct)?.text).toBe(
        "土曜日のコンサートのチケットを二枚買いました。"
      );

      const ptItem = localizeStudyItem(item!, "pt");
      const ptPayload = ptItem.payload as NuancePayload;
      expect(ptPayload.prompt).toContain("estação da JR");
      expect(ptPayload.options[0].explanation).toContain("entretenimento");
      expect(ptPayload.options[1].explanation).toContain("きっぷうりば");
      expect(ptPayload.askHint).toContain("Transporte terrestre");

      const rows = buildUnifiedSavedWords({
        allItems: [item!],
        koreaderCards: [],
        koreaderSyncSettings: undefined,
        reviewStates: {},
        langFilter: "ALL",
        isAdmin: false,
        isPt: false,
      });
      expect(rows).toHaveLength(1);
      expect(rows[0].source).toBe("stories");
      expect(rows[0].front).toContain("JR station");
      expect(rows[0].meaning).toBe("すみません、電車の切符はどこで買えますか。");
      expect(rows[0].canEdit).toBe(false);

      const trainSegs = annotateJapaneseText(
        "すみません、電車の切符はどこで買えますか。",
        new Set(),
        true
      );
      expect(trainSegs.find((s) => s.text === "電車")?.furigana).toBe("でんしゃ");
      expect(trainSegs.find((s) => s.text === "切符")?.furigana).toBe("きっぷ");
      expect(trainSegs.find((s) => s.text === "買")?.furigana).toBe("か");

      const concertSegs = annotateJapaneseText(
        "土曜日のコンサートのチケットを二枚買いました。",
        new Set(),
        true
      );
      expect(concertSegs.find((s) => s.text === "土曜日")?.furigana).toBe("どようび");
      expect(concertSegs.find((s) => s.text === "二枚")?.furigana).toBe("にまい");
    });

    it("includes external JP spelling cloze cards (チケット and りょこう) with strict grading and PT-BR overlays", () => {
      const chiketto = BUNDLED_READER_VOCAB_ITEMS.find(
        (i) => i.id === "read-vocab-jp-1797866200000-spell-chiketto"
      );
      const ryokou = BUNDLED_READER_VOCAB_ITEMS.find(
        (i) => i.id === "read-vocab-jp-1797866260000-spell-ryokou"
      );
      expect(chiketto).toBeDefined();
      expect(ryokou).toBeDefined();

      for (const item of [chiketto!, ryokou!]) {
        expect(item.exerciseType).toBe("cloze");
        expect(item.language).toBe("JP");
        expect(item.isQuickEligible).toBe(true);
      }

      const cPayload = chiketto!.payload as ClozePayload;
      const rPayload = ryokou!.payload as ClozePayload;
      expect(cPayload.acceptedAnswers).toEqual(["チケット"]);
      expect(rPayload.acceptedAnswers).toEqual(["りょこう"]);
      expect(rPayload.cue).not.toContain("旅行");
      expect(rPayload.baseVerb).not.toContain("旅行");

      expect(
        checkClozeAnswer({
          userInput: "チケット",
          acceptedAnswers: cPayload.acceptedAnswers,
          before: cPayload.before,
          after: cPayload.after,
          language: "JP",
        }).passed
      ).toBe(true);
      expect(
        checkClozeAnswer({
          userInput: "ティケット",
          acceptedAnswers: cPayload.acceptedAnswers,
          before: cPayload.before,
          after: cPayload.after,
          language: "JP",
        }).passed
      ).toBe(false);
      expect(
        checkClozeAnswer({
          userInput: "チケト",
          acceptedAnswers: cPayload.acceptedAnswers,
          before: cPayload.before,
          after: cPayload.after,
          language: "JP",
        }).passed
      ).toBe(false);

      expect(
        checkClozeAnswer({
          userInput: "りょこう",
          acceptedAnswers: rPayload.acceptedAnswers,
          before: rPayload.before,
          after: rPayload.after,
          language: "JP",
        }).passed
      ).toBe(true);
      expect(
        checkClozeAnswer({
          userInput: "りょこ",
          acceptedAnswers: rPayload.acceptedAnswers,
          before: rPayload.before,
          after: rPayload.after,
          language: "JP",
        }).passed
      ).toBe(false);
      expect(
        checkClozeAnswer({
          userInput: "りょうこう",
          acceptedAnswers: rPayload.acceptedAnswers,
          before: rPayload.before,
          after: rPayload.after,
          language: "JP",
        }).passed
      ).toBe(false);

      const ptC = localizeStudyItem(chiketto!, "pt").payload as ClozePayload;
      const ptR = localizeStudyItem(ryokou!, "pt").payload as ClozePayload;
      expect(ptC.cue).toContain("katakana");
      expect(ptC.explanation).toContain("ッ pequeno");
      expect(ptR.cue).toContain("hiragana");
      expect(ptR.explanation).toContain("vogal longa");

      const rows = buildUnifiedSavedWords({
        allItems: [chiketto!, ryokou!],
        koreaderCards: [],
        koreaderSyncSettings: undefined,
        reviewStates: {},
        langFilter: "ALL",
        isAdmin: false,
        isPt: false,
      });
      expect(rows).toHaveLength(2);
      expect(rows.every((r) => r.source === "stories")).toBe(true);
      expect(rows.map((r) => r.meaning)).toEqual(["チケット", "りょこう"]);

      const tripSegs = annotateJapaneseText("来月、北海道へ", new Set(), true);
      expect(tripSegs.find((s) => s.text === "来月")?.furigana).toBe("らいげつ");
      expect(tripSegs.find((s) => s.text === "北海道")?.furigana).toBe("ほっかいどう");
    });
  });

  describe("Track 7: JP segmentation fixes & Desk Chat cleanup", () => {
    const words = (text: string) => segmentJpPlainTappableWords(text).map((s) => s.text);

    it("keeps ちゃんと separate after multi-char particles, pronouns, and time nouns", () => {
      expect(words("今からちゃんと勉強します。")).toContain("ちゃんと");
      expect(words("今からちゃんと勉強します。")).not.toContain("今からちゃん");
      expect(words("毎朝ちゃんと起きます。")).toContain("ちゃんと");
      expect(words("毎朝ちゃんと起きます。")).not.toContain("毎朝ちゃん");
      expect(words("わたしちゃんと聞きました。")).toContain("ちゃんと");
      expect(words("わたしちゃんと聞きました。")).not.toContain("わたしちゃん");
      expect(words("自分ちゃんと確認しました。")).toContain("ちゃんと");
      expect(words("自分ちゃんと確認しました。")).not.toContain("自分ちゃん");
      expect(words("あめちゃんと三匹")).toContain("あめちゃん");
    });

    it("merges pure-kana verb stem inflections instead of leaving truncated stems", () => {
      expect(words("雨が始まった。")).toEqual(["雨", "始まった"]);
      expect(words("授業がはじまった。")).toContain("はじまった");
      expect(words("映画がはじまっていた。")).toContain("はじまっていた");
      expect(words("仕事がおわった。")).toContain("おわった");
      expect(words("試合がおわっていた。")).toContain("おわっていた");
      expect(words("道に迷ってこまった。")).toContain("こまった");
      expect(words("ずっとこまっていた。")).toContain("こまっていた");
      expect(words("鍵をみつけた。")).toContain("みつけた");
      expect(words("本をみつけて読んだ。")).toContain("みつけて");
      expect(words("猫をみつけていた。")).toContain("みつけていた");
      expect(words("財布をわすれた。")).toContain("わすれた");
      expect(words("約束をわすれていた。")).toContain("わすれていた");
      expect(words("名前をおぼえています。")).toContain("おぼえています");
    });

    it("keeps newly audited built-in story words intact", () => {
      expect(words("「ついて来て」と言っているようでした。")).toContain("ついて");
      expect(words("茶色い紙袋につめてお客さんへ渡しました。")).toContain("つめて");
      expect(words("気持ちが静かにわいてきました。")).toContain("わいて");
      expect(words("明かりが窓からもれていました。")).toContain("もれていました");
      expect(words("なんどもわたしをふりかえります。")).toContain("なんども");
      expect(words("あめちゃんはドアの前に立って")).toContain("あめちゃん");
      expect(words("ぼうや、ひとりで行っておくれ")).toContain("ぼうや");
      expect(words("奥のあたたかいすみっこは")).toContain("すみっこ");
      expect(words("ひとりぼっちの兵十も、ひとりぼっちの自分も")).toContain("ひとりぼっち");
      expect(words("ひとりぼっちで町へ入っていきました。")).toContain("ひとりぼっち");
    });

    it("auto-detects custom chat topic languages cleanly without misclassifying EN/PT", () => {
      expect(detectCustomChatLanguage("カフェで注文する", "FR")).toBe("JP");
      expect(detectCustomChatLanguage("Ordering at a Japanese ramen shop", "FR")).toBe("JP");
      expect(detectCustomChatLanguage("Falar em japonês sobre viagens", "FR")).toBe("JP");
      expect(detectCustomChatLanguage("Commander dans un café à Paris", "JP")).toBe("FR");
      expect(detectCustomChatLanguage("Parler d'un voyage", "JP")).toBe("FR");
      expect(detectCustomChatLanguage("Praticar francês no restaurante", "JP")).toBe("FR");
      // Neutral EN / PT prompts stay on fallback language
      expect(detectCustomChatLanguage("Weekend plans", "JP")).toBe("JP");
      expect(detectCustomChatLanguage("Weekend plans", "FR")).toBe("FR");
      expect(detectCustomChatLanguage("Falar sobre café e viagens", "JP")).toBe("JP");
      expect(detectCustomChatLanguage("Rotina da manhã de férias", "JP")).toBe("JP");
    });

    it("removes language pills from Desk Chat and separates tombstones + FR object clitics", () => {
      const chat = readSrc("src/components/essays/ChatPracticePanel.tsx");
      expect(chat).not.toContain("setCustomLang");
      expect(chat).not.toContain('aria-label={isPt ? "Idioma da conversa" : "Chat language"}');
      expect(chat).not.toContain("px-1.5 py-0.5 font-mono text-[10px] font-semibold");
      expect(chat).toContain("clearedTargets");
      expect(chat).toContain("isFrObjectCliticCtx");
      expect(chat).toContain("`:nom:${frDeterminer}`");
    });
  });

  describe("Kanji tap guard, TopNav label, Ask Nook unrevealed prompt, animations, and Dev timer", () => {
    it("removes backdrop tap-to-dismiss on KanjiCanvas compare overlay", () => {
      const kanji = readSrc("src/components/study/KanjiCanvas.tsx");
      expect(kanji).toContain(
        '<div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-[var(--nook-bg)]/94 p-4 backdrop-blur-[2px]">'
      );
      expect(kanji).not.toContain("onClick={(e) => e.stopPropagation()}");
    });

    it("keeps concise Ask / Perguntar label on TopNav with Dev timer toggle", () => {
      const topNav = readSrc("src/components/TopNav.tsx");
      expect(topNav).toContain("t.common.ask");
      expect(topNav).toContain("devAutoPaused");
      expect(topNav).toContain('data-dev-timer-toggle="1"');
    });

    it("instructs Ask Nook not to volunteer unsolicited hints on unrevealed cards", () => {
      const stream = readSrc("src/components/study/StudyStream.tsx");
      const deck = readSrc("src/components/lessons/LessonPracticeDeck.tsx");
      const expected =
        "Answer only what the learner asked (for example, the meaning of a word). Do NOT volunteer hints on how to solve the card unless the learner asks for a hint";
      expect(stream).toContain(expected);
      expect(deck).toContain(expected);
    });

    it("slows down StageGrowthModal and ActiveBloomModal plant growth transitions", () => {
      const stageModal = readSrc("src/components/garden/StageGrowthModal.tsx");
      const bloomModal = readSrc("src/components/garden/ActiveBloomModal.tsx");
      expect(stageModal).toContain("scheduleUnfold(950)");
      expect(stageModal).toContain("duration-[1400ms]");
      expect(bloomModal).toContain("prefersReducedMotion ? 0 : 1800");
      expect(bloomModal).toContain("duration-[2000ms]");
      expect(bloomModal).toContain("onClick={replayBloom}");
    });

    it("keeps non-core external languages (EN/PT) out of the Garden Roots All-tab dropdown", () => {
      const gardenStats = readSrc("src/components/garden/GardenCardStats.tsx");
      expect(gardenStats).toContain(
        'if (entry.languageTag === "JP" || entry.languageTag === "FR")'
      );
    });

    it("labels reader-vocab study cards as External/Externo and removes mnn-34 ikagadesuka-2ed", () => {
      const stream = readSrc("src/components/study/StudyStream.tsx");
      expect(stream).toContain('{currentItem.language} / {locale === "pt" ? "Externo" : "External"}');
      expect(stream).not.toContain('{currentItem.language} / {locale === "pt" ? "Histórias" : "Stories"}');
      expect(stream).toContain("const exitSavedTitle =");
      expect(readSrc("src/data/seed-mnn-vocab.json")).not.toContain("ikagadesuka-2ed");
      expect(readSrc("src/i18n/overlays/pt-vocab-mnn-3.json")).not.toContain(
        "mnn-34-v-ikagadesuka-2ed"
      );
    });

    it("enforces 60-minute away discard on live Dev timer and gives Study priority over Dev", () => {
      expect(DEV_AWAY_TIMEOUT_SECONDS).toBe(3600);

      const baseState = {
        unitStates: {},
        reviewStates: {},
        dailyEffort: {
          studyDate: "2026-12-20",
          points: 0,
          cardsReviewed: 0,
          dailyStageAwarded: false,
        },
        gardenActive: {
          active: [],
          jp: { speciesId: "sakura", stage: 1, startedAt: "2026-12-20T00:00:00Z" },
          fr: { speciesId: "lavande", stage: 1, startedAt: "2026-12-20T00:00:00Z" },
        },
        gardenBlooms: [],
        compositions: [],
        settings: {
          theme: "dark",
          studyLanguages: "BOTH",
          showAllLang: true,
          autoGuidedKanji: false,
          autoPlayAudio: false,
          studyCalendar: {},
        },
      } as unknown as NookStoreState;

      const now = new Date("2026-12-20T12:00:00-03:00");
      // 45 minutes ago (<= 60m): included in live devSeconds
      const withinMap = buildStudyCalendarMap({
        state: {
          ...baseState,
          settings: {
            ...baseState.settings,
            devTimerStartedAt: "2026-12-20T11:15:00-03:00",
          },
        },
        langFilter: "ALL",
        locale: "en",
        now,
      });
      expect(withinMap.get("2026-12-20")?.devSeconds).toBe(45 * 60);

      // 65 minutes ago (> 60m): discarded (0 live devSeconds)
      const expiredMap = buildStudyCalendarMap({
        state: {
          ...baseState,
          settings: {
            ...baseState.settings,
            devTimerStartedAt: "2026-12-20T10:55:00-03:00",
          },
        },
        langFilter: "ALL",
        locale: "en",
        now,
      });
      expect(expiredMap.get("2026-12-20")?.devSeconds ?? 0).toBe(0);

      const tracker = readSrc("src/components/ActiveStudyTimeTracker.tsx");
      const provider = readSrc("src/context/NookProvider.tsx");
      expect(tracker).not.toContain("useStudyTimePaused() || devTimerActive");
      expect(tracker).toContain("pauseDevRef.current");
      expect(tracker).toContain("resumeDevRef.current");
      expect(tracker).toContain("expireDevRef.current");
      expect(provider).not.toContain("if (prev.settings.devTimerStartedAt && !options?.allowPreDevFlush)");
      expect(provider).toContain("rawElapsedSec > DEV_AWAY_TIMEOUT_SECONDS");
    });
  });
});
