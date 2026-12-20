import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { detectCustomChatLanguage } from "@/components/essays/ChatPracticePanel";
import { checkClozeAnswer } from "@/lib/formation-drill";
import { annotateJapaneseText } from "@/lib/furigana";
import { segmentJpPlainTappableWords } from "@/lib/reading-helpers";

const REPO_ROOT = process.cwd();
const EMPTY_KANJI = new Set<string>();

function readSrc(relPath: string): string {
  return fs.readFileSync(path.join(REPO_ROOT, relPath), "utf8");
}

function words(text: string): string[] {
  return segmentJpPlainTappableWords(text).map((w) => w.text);
}

function fmt(text: string): string {
  return annotateJapaneseText(text, EMPTY_KANJI, true)
    .map((part) => (part.furigana ? `${part.text}[${part.furigana}]` : part.text))
    .join("");
}

describe("Round 90 audit fixes (Tracks 2, 3, 6, 7, and 8)", () => {
  describe("Track 2: FR/JP Cloze hints, katakana/digit+kana numeral folding, and furigana counter guards", () => {
    it("handles non-stem-s plural participles (endormis/conclus/exclus), non-finite forms, and mismatched object pronouns in FR Cloze", () => {
      // Non-stem-s plural participles still get agreement & auxiliary hints
      expect(
        checkClozeAnswer({
          userInput: "se sont endormi",
          acceptedAnswers: ["se sont endormis"],
          language: "FR",
          baseVerb: "s'endormir",
        }).mistakeHint?.en
      ).toMatch(/past participle agreement/i);
      expect(
        checkClozeAnswer({
          userInput: "se sont endormis",
          acceptedAnswers: ["se sont endormies"],
          language: "FR",
          baseVerb: "s'endormir",
        }).mistakeHint?.en
      ).toMatch(/past participle agreement/i);
      expect(
        checkClozeAnswer({
          userInput: "ont endormi",
          acceptedAnswers: ["sont endormis"],
          language: "FR",
          baseVerb: "endormir",
        }).mistakeHint?.en
      ).toMatch(/Use être as the auxiliary/);
      expect(
        checkClozeAnswer({
          userInput: "a conclus",
          acceptedAnswers: ["a conclu"],
          language: "FR",
          baseVerb: "conclure",
        }).mistakeHint?.en
      ).toMatch(/past participle agreement/i);
      expect(
        checkClozeAnswer({
          userInput: "a exclus",
          acceptedAnswers: ["a exclu"],
          language: "FR",
          baseVerb: "exclure",
        }).mistakeHint?.en
      ).toMatch(/past participle agreement/i);

      // Elided infinitif passé, gérondif, and participe présent must not trigger "Conjugate the verb"
      expect(
        checkClozeAnswer({
          userInput: "finir",
          before: "Merci d'avoir ",
          acceptedAnswers: ["fini"],
          language: "FR",
          baseVerb: "finir",
        }).mistakeHint
      ).toBeUndefined();
      expect(
        checkClozeAnswer({
          userInput: "finir",
          before: "Merci ",
          acceptedAnswers: ["d'avoir fini"],
          language: "FR",
          baseVerb: "finir",
        }).mistakeHint
      ).toBeUndefined();
      expect(
        checkClozeAnswer({
          userInput: "savoir",
          acceptedAnswers: ["en sachant"],
          language: "FR",
          baseVerb: "savoir",
        }).mistakeHint
      ).toBeUndefined();
      expect(
        checkClozeAnswer({
          userInput: "parler",
          acceptedAnswers: ["parlant"],
          language: "FR",
          baseVerb: "parler",
        }).mistakeHint
      ).toBeUndefined();

      // Mismatched subject + object pronoun (Elle + m'a parlé, Je + te parle, Il + me regarde)
      expect(
        checkClozeAnswer({
          userInput: "m'a parlé",
          before: "Elle ",
          acceptedAnswers: ["a parlé"],
          language: "FR",
          baseVerb: "parler",
        }).mistakeHint
      ).toBeUndefined();
      expect(
        checkClozeAnswer({
          userInput: "te parle",
          before: "Je ",
          acceptedAnswers: ["parle"],
          language: "FR",
          baseVerb: "parler",
        }).mistakeHint
      ).toBeUndefined();
      expect(
        checkClozeAnswer({
          userInput: "me regarde",
          before: "Il ",
          acceptedAnswers: ["regarde"],
          language: "FR",
          baseVerb: "regarder",
        }).mistakeHint
      ).toBeUndefined();
    });

    it("folds katakana/hiragana counter chars and digit+kana counters and suppresses JP dict-form hints on suppletive keigo", () => {
      // Real MNN card mnn36-cloze-youninaru#v0 katakana/hiragana counter folding
      expect(
        checkClozeAnswer({
          userInput: "まいあさプールでれんしゅうして、500めーとるおよげるようになりました。",
          before: "毎朝プールで練習して、五百メートル",
          after: "なりました。",
          acceptedAnswers: ["泳げるように", "およげるように"],
          language: "JP",
        }).passed
      ).toBe(true);
      expect(
        checkClozeAnswer({
          userInput: "あたらしい学校から五百めーとるです",
          acceptedAnswers: ["新しい学校から500メートルです"],
          language: "JP",
        }).passed
      ).toBe(true);

      // Digit+kana counter against kanji-numeral cards
      expect(
        checkClozeAnswer({
          userInput: "1じかんはん",
          acceptedAnswers: ["一時間半"],
          language: "JP",
        }).passed
      ).toBe(true);
      expect(
        checkClozeAnswer({
          userInput: "30ぷん",
          acceptedAnswers: ["三十分"],
          language: "JP",
        }).passed
      ).toBe(true);
      expect(
        checkClozeAnswer({
          userInput: "15ふん",
          acceptedAnswers: ["十五分"],
          language: "JP",
        }).passed
      ).toBe(true);
      expect(
        checkClozeAnswer({
          userInput: "2じかんまえ",
          acceptedAnswers: ["二時間前"],
          language: "JP",
        }).passed
      ).toBe(true);

      // Suppletive keigo cards must not say "Conjugate the verb instead of leaving it in the dictionary form."
      expect(
        checkClozeAnswer({
          userInput: "会う",
          before: "また先生に",
          after: "のを楽しみにしています。",
          acceptedAnswers: ["お目にかかる", "おめにかかる"],
          language: "JP",
          baseVerb: "会う",
        }).mistakeHint
      ).toBeUndefined();
      expect(
        checkClozeAnswer({
          userInput: "見る",
          acceptedAnswers: ["拝見", "はいけん"],
          language: "JP",
          baseVerb: "見る",
        }).mistakeHint
      ).toBeUndefined();
      expect(
        checkClozeAnswer({
          userInput: "いる",
          acceptedAnswers: ["いらっしゃいます"],
          language: "JP",
          baseVerb: "いる (respectful)",
        }).mistakeHint
      ).toBeUndefined();
    });

    it("guards matched-counter 分から/後ほど, multi-kanji digit counter hijacks, and annotates 〜か月間 / 〜時間後 / 週間後", () => {
      expect(fmt("1週間分から")).not.toContain("分[わ]");
      expect(fmt("2時間分から")).not.toContain("分[わ]");
      expect(fmt("三日分から")).not.toContain("分[わ]");
      expect(fmt("1週間後ほど")).not.toContain("後[のち]");
      expect(fmt("三日後ほど")).not.toContain("後[のち]");
      expect(fmt("半分分からない")).toContain("分[わ]からない");

      expect(fmt("3日本を読みます")).not.toContain("日本[にほん]");
      expect(fmt("3回答えました")).not.toContain("回答[かいとう]");
      expect(fmt("5人間に合わない")).not.toContain("人間[にんげん]");
      expect(fmt("1人気をつけて")).not.toContain("人気[にんき]");
      expect(fmt("3年上です")).not.toContain("年上[としうえ]");
      expect(fmt("3年下です")).not.toContain("年下[としした]");

      expect(fmt("新入社員は一か月間東京で研修します。")).toContain("一か月間[いっかげつかん]");
      expect(fmt("五か月間、東京に住んでいました。")).toContain("五か月間[ごかげつかん]");
      expect(fmt("3か月間")).toBe("3か月間[げつかん]");
      expect(fmt("三時間後")).toBe("三時間後[さんじかんご]");
      expect(fmt("3時間後")).toBe("3時間後[じかんご]");
      expect(fmt("1週間後")).toBe("1週間後[しゅうかんご]");
    });
  });

  describe("Track 3: NookProvider cross-tab calendar merge, recordStudyTime guards, offline sync, and state-keyed skip", () => {
    it("merges cross-tab calendars, protects recordStudyTime, expires stale Dev on resume, clears forced devAutoPaused, guards offline sync, and keys skipNextLocalPersistRef by state", () => {
      const providerSrc = readSrc("src/context/NookProvider.tsx");
      expect(providerSrc).toContain("mergeStudyCalendarLogs");
      expect(providerSrc).toContain("const skipLocalPersistStateRef = useRef<NookStoreState | null>(null);");
      expect(providerSrc).toContain("if (skippedState === state)");
      expect(providerSrc).toContain("if (typeof navigator !== \"undefined\" && !navigator.onLine) return;");
      expect(providerSrc).toContain(
        "if (rawElapsedSec <= DEV_AWAY_TIMEOUT_SECONDS && options?.force && devAutoPausedRef.current)"
      );
      const recordIdx = providerSrc.indexOf("const recordStudyTime = useCallback(");
      const reconcileIdx = providerSrc.indexOf("const reconcileDevTimerFromLocalStorage = useCallback(");
      expect(reconcileIdx).toBeGreaterThan(-1);
      expect(recordIdx).toBeGreaterThan(reconcileIdx);
      const recordSlice = providerSrc.slice(recordIdx, recordIdx + 4400);
      expect(recordSlice).toContain("reconcileDevTimerFromLocalStorage(");
      expect(recordSlice).toContain("shouldDeferDevToCloudSync(");
      expect(recordSlice).toContain(
        "persistDevTimerPatchToLocalStorage(nextState, true, shouldUpdateDevStartedAt, latestPrev)"
      );
      const resumeIdx = providerSrc.indexOf("const resumeDevTimerFromStudy = useCallback(");
      const resumeSlice = providerSrc.slice(resumeIdx, resumeIdx + 1200);
      expect(resumeSlice).toContain("if (rawElapsedSec > DEV_AWAY_TIMEOUT_SECONDS)");
    });
  });

  describe("Track 6: openrouter.ts transcript fallback, silent-pass override, and correction slice order", () => {
    it("falls back to normalizedTyped on empty userTranscript, overrides silent-pass feedback/tip, and slices after sanitizeEssayCorrections", () => {
      const src = readSrc("src/lib/ai/openrouter.ts");
      expect(src).toContain("asTrimmedString(parsed.userTranscript) || normalizedTyped.trim()");
      expect(src).toContain(
        "const overriddenSilentPass = Boolean(parsed.passed) && transcript.length === 0;"
      );
      expect(src).toContain(
        "!overriddenSilentPass && typeof parsed.feedback === \"string\" && parsed.feedback.trim()"
      );
      expect(src).toContain(
        "sanitizeEssayCorrections(filterSpokenChatCorrections(parsed.corrections))\n        .slice(0, 4)"
      );
    });
  });

  describe("Track 7: Diminutives, kana-run splits, pure-hiragana てい/たかった, and Chat FR detection/clitics", () => {
    it("handles non-と diminutives, みけちゃん, kana-run たよ/たね/たかった variants, pure-hiragana てい/でい, and hiragana たかったら/んです/らしい", () => {
      expect(words("昨日おかあちゃんに話した")).toEqual(["昨日", "おかあちゃん", "話した"]);
      expect(words("おにいちゃんが")).toEqual(["おにいちゃん"]);
      expect(words("昨日おにいちゃんに話した")).toEqual(["昨日", "おにいちゃん", "話した"]);
      expect(words("おとうちゃんが")).toEqual(["おとうちゃん"]);
      expect(words("あかちゃんが")).toEqual(["あかちゃん"]);
      expect(words("わんちゃんが")).toEqual(["わんちゃん"]);
      expect(words("タマちゃんが")).toEqual(["タマちゃん"]);
      expect(words("みけちゃんと")).toEqual(["みけちゃん"]);
      expect(words("みけちゃんが")).toEqual(["みけちゃん"]);

      expect(words("おぼえたよ")).toEqual(["おぼえた"]);
      expect(words("おぼえたね")).toEqual(["おぼえた"]);
      expect(words("おぼえたらしい")).toEqual(["おぼえた", "らしい"]);
      expect(words("おどろいたよ")).toEqual(["おどろいた"]);
      expect(words("おどろいたね")).toEqual(["おどろいた"]);
      expect(words("おぼえたかったよ")).toEqual(["おぼえたかった"]);
      expect(words("おぼえたかったね")).toEqual(["おぼえたかった"]);
      expect(words("おぼえたかったら")).toEqual(["おぼえたかったら"]);
      expect(words("あそびたかったよ")).toEqual(["あそびたかった"]);

      expect(words("雨がふっていた")).toEqual(["雨", "ふっていた"]);
      expect(words("雨がふっていたよ")).toEqual(["雨", "ふっていた"]);
      expect(words("雨がふっていたね")).toEqual(["雨", "ふっていた"]);
      expect(words("雨がふっている")).toEqual(["雨", "ふっている"]);
      expect(words("雨がふっていない")).toEqual(["雨", "ふっていない"]);
      expect(words("雨がふっていなかった")).toEqual(["雨", "ふっていなかった"]);
      expect(words("手紙をかいていたね")).toEqual(["手紙", "かいていた"]);

      expect(words("いきたかったら")).toEqual(["いきたかったら"]);
      expect(words("のみたかったり")).toEqual(["のみたかったり"]);
      expect(words("いきたかったんです")).toEqual(["いきたかったんです"]);
      expect(words("いきたかったんだ")).toEqual(["いきたかったんだ"]);
      expect(words("いきたかったらしい")).toEqual(["いきたかった", "らしい"]);
    });

    it("fixes Ce + Brazilian places, Mon weekday variants, PT une without que, infinitive de/à clitics, and si/et/ou clause splits", () => {
      expect(detectCustomChatLanguage("Ce voyage à Brasília", "JP")).toBe("FR");
      expect(detectCustomChatLanguage("Ce café à São Paulo", "JP")).toBe("FR");
      expect(detectCustomChatLanguage("Fortaleza, CE", "JP")).toBe("JP");
      expect(detectCustomChatLanguage("500 CE history", "JP")).toBe("JP");
      expect(detectCustomChatLanguage("Mon & Wed classes", "JP")).toBe("JP");
      expect(detectCustomChatLanguage("Classes on Mon", "JP")).toBe("JP");
      expect(detectCustomChatLanguage("Mon. morning routine", "JP")).toBe("JP");
      expect(detectCustomChatLanguage("O esporte une as pessoas", "JP")).toBe("JP");
      expect(detectCustomChatLanguage("Tu as une voiture", "JP")).toBe("FR");

      const chatSrc = readSrc("src/components/essays/ChatPracticePanel.tsx");
      expect(chatSrc).toContain("saurais");
      expect(chatSrc).toContain("(?:de|à)\\s+(?:le|les)\\s+");
      expect(chatSrc).toContain("si|dont|où|et|ou|ni");
    });
  });

  describe("Track 8: Garden modal account reset & langFilter Orchard gate, and MNN Kaiwa audio auth hydration", () => {
    it("keys GardenModals/ActiveBloomModal/StageGrowthModal by cloudUser, gates Orchard modals on langFilter === ALL, and wires cloudUser?.id in LessonRecapContent", () => {
      const gardenModalsSrc = readSrc("src/components/garden/GardenModals.tsx");
      const activeBloomSrc = readSrc("src/components/garden/ActiveBloomModal.tsx");
      const stageGrowthSrc = readSrc("src/components/garden/StageGrowthModal.tsx");
      const lessonPageSrc = readSrc("src/app/lessons/[unitId]/page.tsx");

      expect(gardenModalsSrc).toContain('<GardenModalsInner key={cloudUser?.id ?? "local"} />');
      expect(gardenModalsSrc).toContain('if (langFilter !== "ALL") return [];');
      expect(activeBloomSrc).toContain('<ActiveBloomModalInner key={cloudUser?.id ?? "local"} {...props} />');
      expect(activeBloomSrc).toContain('if (langFilter !== "ALL") return [];');
      expect(stageGrowthSrc).toContain(
        '<StageGrowthModalInner key={cloudUser?.id ?? "local"} suppressed={suppressed} />'
      );
      expect(stageGrowthSrc).toContain("[dismissedState, studyDate, todayPlantGrowths]");
      expect(lessonPageSrc).toContain("[unit, cloudUser?.id, getLessonKaiwaAudioUrl]");
      expect(lessonPageSrc).toContain("kaiwaAudio?.userId === cloudUser.id");
    });
  });
});
