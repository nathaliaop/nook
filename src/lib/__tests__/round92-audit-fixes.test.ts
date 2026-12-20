import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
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

describe("Round 92 audit fixes (Tracks 2, 3, 6, 7, and 8)", () => {
  describe("Track 2: formation-drill.ts and furigana.ts fixes", () => {
    it("blocks non-counter lexical homographs (十分 = じゅうぶん, 毎月一日 / 一月一日 = ついたち) from false digit+kana passes", () => {
      expect(
        checkClozeAnswer({
          userInput: "10ぷんです",
          acceptedAnswers: ["十分です"],
          language: "JP",
        }).passed
      ).toBe(false);
      expect(
        checkClozeAnswer({
          userInput: "10ぷん",
          acceptedAnswers: ["十分"],
          before: "時間はまだ",
          after: "あります。",
          language: "JP",
        }).passed
      ).toBe(false);
      expect(
        checkClozeAnswer({
          userInput: "毎月1にち",
          acceptedAnswers: ["毎月一日"],
          language: "JP",
        }).passed
      ).toBe(false);
      expect(
        checkClozeAnswer({
          userInput: "1がつ1にち",
          acceptedAnswers: ["一月一日"],
          language: "JP",
        }).passed
      ).toBe(false);
    });

    it("prevents cross-counter and mixed-script over-folding in multi-counter JP sentences", () => {
      expect(
        checkClozeAnswer({
          userInput: "いっかいで3かいたべました",
          acceptedAnswers: ["一階で三回食べました"],
          language: "JP",
        }).passed
      ).toBe(true);
      expect(
        checkClozeAnswer({
          userInput: "一階で三回食べました",
          acceptedAnswers: ["いっかいで3かいたべました"],
          language: "JP",
        }).passed
      ).toBe(true);
      expect(
        checkClozeAnswer({
          userInput: "いちにちに3にんきました",
          acceptedAnswers: ["一日に三人来ました"],
          language: "JP",
        }).passed
      ).toBe(true);
      expect(
        checkClozeAnswer({
          userInput: "一日に三人来ました",
          acceptedAnswers: ["いちにちに3にんきました"],
          language: "JP",
        }).passed
      ).toBe(true);
      expect(
        checkClozeAnswer({
          userInput: "いちばんいいのは2ばんです",
          acceptedAnswers: ["一番いいのは二番です"],
          language: "JP",
        }).passed
      ).toBe(true);
      expect(
        checkClozeAnswer({
          userInput: "じゅうぶんじかんがあります。30ぷんまちます。",
          acceptedAnswers: ["十分時間があります。三十分待ちます。"],
          language: "JP",
        }).passed
      ).toBe(true);
      expect(
        checkClozeAnswer({
          userInput: "十分時間があります。三十分待ちます。",
          acceptedAnswers: ["じゅうぶんじかんがあります。30ぷんまちます。"],
          language: "JP",
        }).passed
      ).toBe(true);
    });

    it("matches compound counters, 割, and Arabic-digit counter cards bidirectionally", () => {
      for (const [a, b] of [
        ["2かいだて", "二階建て"],
        ["3がいだて", "三階建て"],
        ["30ぷんかん", "三十分間"],
        ["10ぷんかん", "十分間"],
        ["15にちかん", "十五日間"],
        ["30ぷんご", "三十分後"],
        ["500えんだま", "五百円玉"],
        ["3わりびき", "三割引"],
        ["3ぼん", "3本"],
        ["10ぷん", "10分"],
      ] as const) {
        expect(
          checkClozeAnswer({ userInput: a, acceptedAnswers: [b], language: "JP" }).passed
        ).toBe(true);
        expect(
          checkClozeAnswer({ userInput: b, acceptedAnswers: [a], language: "JP" }).passed
        ).toBe(true);
      }
      expect(
        checkClozeAnswer({ userInput: "3ぼん", acceptedAnswers: ["さんぼん", "3本"], language: "JP" })
          .passed
      ).toBe(true);
      expect(
        checkClozeAnswer({
          userInput: "10ぷん",
          acceptedAnswers: ["じゅっぷん", "10分"],
          language: "JP",
        }).passed
      ).toBe(true);
    });

    it("prevents false JP dictionary-form hints for する, いる, 来る, godan 〜くる, and -る verbs", () => {
      const noHintCases: Array<[string, string[], string]> = [
        ["する", ["さしあげます"], "する"],
        ["する", ["でかけます"], "する"],
        ["いる", ["いただきます"], "いる"],
        ["いる", ["いきました"], "いる"],
        ["来る", ["くださいます"], "来る"],
        ["作る", ["つきます"], "作る"],
        ["見る", ["みつけます"], "見る"],
        ["知る", ["しらべます"], "知る"],
        ["着る", ["ききます"], "着る"],
      ];
      for (const [userInput, acceptedAnswers, baseVerb] of noHintCases) {
        expect(
          checkClozeAnswer({ userInput, acceptedAnswers, language: "JP", baseVerb }).mistakeHint
        ).toBeUndefined();
      }
      // Genuine dictionary-form slip still emits hint
      expect(
        checkClozeAnswer({
          userInput: "作る",
          acceptedAnswers: ["作ります"],
          language: "JP",
          baseVerb: "作る",
        }).mistakeHint?.en
      ).toMatch(/dictionary form/i);
    });

    it("broadens FR non-finite/auxiliary guards and embedded-clause subject splitting", () => {
      // Non-finite / participle / prepositional past infinitive
      expect(
        checkClozeAnswer({
          userInput: "s'excuser",
          acceptedAnswers: ["en s'excusant"],
          language: "FR",
          baseVerb: "s'excuser",
        }).mistakeHint
      ).toBeUndefined();
      expect(
        checkClozeAnswer({
          userInput: "voir",
          acceptedAnswers: ["l'ayant vu"],
          language: "FR",
          baseVerb: "voir",
        }).mistakeHint
      ).toBeUndefined();
      expect(
        checkClozeAnswer({
          userInput: "se lever",
          acceptedAnswers: ["m'étant levé"],
          language: "FR",
          baseVerb: "se lever",
        }).mistakeHint
      ).toBeUndefined();
      expect(
        checkClozeAnswer({
          userInput: "finir",
          acceptedAnswers: ["après avoir fini"],
          language: "FR",
          baseVerb: "finir",
        }).mistakeHint
      ).toBeUndefined();
      expect(
        checkClozeAnswer({
          userInput: "partir",
          acceptedAnswers: ["sans être parti"],
          language: "FR",
          baseVerb: "partir",
        }).mistakeHint
      ).toBeUndefined();
      expect(
        checkClozeAnswer({
          userInput: "finir",
          acceptedAnswers: ["fini"],
          before: "Ayant ",
          after: " son travail, il est sorti.",
          language: "FR",
          baseVerb: "finir",
        }).mistakeHint
      ).toBeUndefined();

      // Embedded clause splits (pourquoi, comment, lorsqu')
      expect(
        checkClozeAnswer({
          userInput: "m'appelle",
          acceptedAnswers: ["appelle"],
          before: "Je ne sais pas pourquoi Paul ",
          after: " souvent.",
          language: "FR",
          baseVerb: "appeler",
        }).mistakeHint
      ).toBeUndefined();
      expect(
        checkClozeAnswer({
          userInput: "me voit",
          acceptedAnswers: ["voit"],
          before: "Je me demande comment Marie ",
          after: ".",
          language: "FR",
          baseVerb: "voir",
        }).mistakeHint
      ).toBeUndefined();
      expect(
        checkClozeAnswer({
          userInput: "m'appelle",
          acceptedAnswers: ["appelle"],
          before: "Je pars lorsqu'un ami ",
          after: ".",
          language: "FR",
          baseVerb: "appeler",
        }).mistakeHint
      ).toBeUndefined();
    });

    it("restricts furigana rendaku overrides to counter suffixes, fixes 割引く/役割/今年度, and extends prevIsDigitCounter", () => {
      // Verb conjugations keep base reading; counter suffixes keep rendaku
      expect(fmt("二階建てます")).toBe("二階[にかい]建[た]てます");
      expect(fmt("2階建てる")).toBe("2階建[た]てる");
      expect(fmt("二階建てた")).toBe("二階[にかい]建[た]てた");
      expect(fmt("2階建て直す")).toBe("2階建[た]て直[なお]す");
      expect(fmt("3人掛かります")).toBe("3人掛[か]かります");
      expect(fmt("3人掛けます")).toBe("3人掛[か]けます");
      expect(fmt("友人掛ける")).toBe("友人[ゆうじん]掛[か]ける");
      expect(fmt("2階建て")).toBe("2階建[だ]て");
      expect(fmt("3人掛け")).toBe("3人掛[が]け");

      // 割引く godan forms and boundary guards
      expect(fmt("3割引く")).toBe("3割引[わりび]く");
      expect(fmt("3割引いた")).toBe("3割引[わりび]いた");
      expect(fmt("割引いて")).toBe("割引[わりび]いて");
      expect(fmt("3割引かない")).toBe("3割引[わりび]かない");
      expect(fmt("役割引き受ける")).not.toContain("わりび");
      expect(fmt("役割引き受ける")).not.toContain("引[び]");
      expect(fmt("3割引っ越した")).not.toContain("割引[わりび");

      // Extended prevIsDigitCounter for 3-kanji, か月, 度/生/室/玉
      expect(fmt("2週間前本を読む")).toBe("2週間前[しゅうかんまえ]本[ほん]を読[よ]む");
      expect(fmt("3か月前本を読む")).toBe("3か月前[げつまえ]本[ほん]を読[よ]む");
      expect(fmt("3か月本を読む")).toBe("3か月[げつ]本[ほん]を読[よ]む");
      expect(fmt("3年生本を読む")).toBe("3年生[ねんせい]本[ほん]を読[よ]む");
      expect(fmt("2026年度本を読む")).toBe("2026年度[ねんど]本[ほん]を読[よ]む");
      expect(fmt("500円玉拾う")).toContain("拾[ひろ]う");

      // 今年度 / 昨年度 / 前年度
      expect(fmt("今年度")).toBe("今年度[こんねんど]");
      expect(
        checkClozeAnswer({ userInput: "こんねんど", acceptedAnswers: ["今年度"], language: "JP" })
          .passed
      ).toBe(true);
      expect(
        checkClozeAnswer({ userInput: "ことしど", acceptedAnswers: ["今年度"], language: "JP" })
          .passed
      ).toBe(false);
    });
  });

  describe("Track 3: NookProvider and ActiveStudyTimeTracker passive-effect, restore-status, and idle-flush fixes", () => {
    it("removes stale stateRef rewind effect, skips superseded local persist, restores error status on reconnect, and flushes pending Study time in Dev microtask", () => {
      const providerSrc = readSrc("src/context/NookProvider.tsx");
      expect(providerSrc).not.toContain("useEffect(() => {\n    stateRef.current = state;\n  }, [state]);");
      expect(providerSrc).toContain("if (!hydrated) return;\n    if (state !== stateRef.current) return;");
      expect(providerSrc).toContain(
        "if (restoreFailedRef.current) {\n        if (cloudUserRef.current) setSyncStatus(\"error\");\n        return;\n      }"
      );
      expect(providerSrc).toContain(
        "const onOffline = () => {\n      if (restoringBackupRef.current) return;"
      );
      expect(providerSrc).toContain("if (options?.pullIfStale && !restoreFailedRef.current)");

      const trackerSrc = readSrc("src/components/ActiveStudyTimeTracker.tsx");
      const microtaskIdx = trackerSrc.indexOf("} else if (devAutoPausedRef.current) {");
      expect(microtaskIdx).toBeGreaterThan(-1);
      const microtaskSlice = trackerSrc.slice(microtaskIdx, microtaskIdx + 1150);
      expect(microtaskSlice).toContain("expireDevRef.current(uid, { force: true });\n          flushPendingRef.current();");
      expect(microtaskSlice).toContain("flushPendingRef.current();\n          resumeDevRef.current(uid);");
      expect(microtaskSlice).toContain("const wasStudyEngaged = studyEngagedRef.current;");
    });
  });

  describe("Track 6: useInputLimitWarning, openrouter validation, and AskDrawer clear fixes", () => {
    it("guards readOnly/disabled fields and preserves paste warnings across romaji shrinkage in useInputLimitWarning", () => {
      const src = readSrc("src/hooks/useInputLimitWarning.ts");
      expect(src).toContain("const pendingPasteChangeRef = useRef(false);");
      expect(src).toContain("if (el.readOnly || el.disabled) return;");
      expect(src).toContain("if (pendingPasteChangeRef.current) {");
    });

    it("hardens openrouter JSON root validation for essay aspectScores, chat reply, watch quiz, and word lookup, and clears AskDrawer limitWarning", () => {
      const openrouterSrc = readSrc("src/lib/ai/openrouter.ts");
      expect(openrouterSrc).toContain("const hasValidAspectScores =");
      expect(openrouterSrc).toContain("const assistantReply = asTrimmedString(parsed.assistantReply);\n  if (!assistantReply)");
      expect(openrouterSrc).toContain("if (!Array.isArray(parsed.comprehension) || comprehension.length === 0)");
      expect(openrouterSrc).toContain('surface: "dictionary"');
      expect(openrouterSrc).not.toContain('"No definition found."');

      const askSrc = readSrc("src/components/AskDrawer.tsx");
      expect(askSrc).toContain("const clearLimitWarning = limitWarning.clear;");
      const clearCalls = askSrc.match(/clearLimitWarning\(\)/g) ?? [];
      expect(clearCalls.length).toBeGreaterThanOrEqual(3);
    });
  });

  describe("Track 7: ChatPracticePanel FR clitic anchoring, reading-helpers JP segmentation, and Desk limitWarning clears", () => {
    it("anchors FR clitic/imperative checks against sentence prefix and clears stale Desk/Chat limit warnings", () => {
      const chatSrc = readSrc("src/components/essays/ChatPracticePanel.tsx");
      expect(chatSrc).toContain("const frCoordinatedLeadMatch =");
      expect(chatSrc).toContain("const frSentenceBeforeLead =");
      expect(chatSrc).toContain("frBeforeMeTeSentenceTrimmed\n        ));");
      expect(chatSrc).toContain("replyLimitWarning.clear();");

      expect(readSrc("src/components/desk/WatchVideoView.tsx")).toContain(
        "setLateTranscript(\"\");\n                            transcriptLimitWarning.clear();"
      );
      expect(readSrc("src/components/desk/WatchShelfPanel.tsx")).toContain(
        "const clearTranscriptLimitWarning = transcriptLimitWarning.clear;"
      );
      expect(readSrc("src/components/desk/ReadShelfPanel.tsx")).toContain(
        "setGenTopic(\"\");\n      topicLimitWarning.clear();"
      );
    });

    it("segments ったらしい kana runs, bare family diminutives, missing たん(です|だ) paths, and kana-run んでしょう cleanly", () => {
      // Bug 2: ったらしい kana runs & curated verbs
      expect(words("あったらしい。")).toEqual(["あった", "らしい"]);
      expect(words("おわったらしい。")).toEqual(["おわった", "らしい"]);
      expect(words("あつかったらしい。")).toEqual(["あつかった", "らしい"]);
      expect(words("さむかったらしい。")).toEqual(["さむかった", "らしい"]);
      expect(words("はじまったらしい。")).toEqual(["はじまった", "らしい"]);
      expect(words("こまったらしい。")).toEqual(["こまった", "らしい"]);

      // Bug 3: bare family diminutives
      expect(words("「かあちゃんは")).toEqual(["かあちゃん"]);
      expect(words("かあちゃんと行った。")).toEqual(["かあちゃん", "行った"]);
      expect(words("とうちゃんがいる。")).toEqual(["とうちゃん", "いる"]);
      expect(words("にいちゃんと遊ぶ。")).toEqual(["にいちゃん", "遊ぶ"]);

      // Bug 4: explanatory たん(です|だ) across kanji, がっ, curated verbs, and detached しまったんです
      expect(words("終わったんです。")).toEqual(["終わったんです"]);
      expect(words("始まったんです。")).toEqual(["始まったんです"]);
      expect(words("上がったんです。")).toEqual(["上がったんです"]);
      expect(words("立ち上がったんです。")).toEqual(["立ち上がったんです"]);
      expect(words("はじまったんです。")).toEqual(["はじまったんです"]);
      expect(words("おわったんです。")).toEqual(["おわったんです"]);
      expect(words("わすれたんです。")).toEqual(["わすれたんです"]);
      expect(words("わすれなかったんです。")).toEqual(["わすれなかったんです"]);
      expect(words("わすれなかったら。")).toEqual(["わすれなかったら"]);
      expect(words("てしまったんです。")).toEqual([]);
      expect(words("おぼえてしまったんです。")).toEqual(["おぼえて"]);

      // Bug 5: kana-run んでしょう / んでした
      expect(words("おぼえたんでしょう。")).toEqual(["おぼえた"]);
      expect(words("おぼえたんでした。")).toEqual(["おぼえた"]);
      expect(words("おどろいたんでしょう。")).toEqual(["おどろいた"]);
      expect(words("おちたんでしょう。")).toEqual(["おちた"]);
    });
  });

  describe("Track 8: StageGrowthModal live seen read, SettingsPage restore guards, and KoreaderSettingsCard isRestoreBlocked", () => {
    it("reads live localStorage in StageGrowthModal handleClose with Escape ref, aborts syncs on restore in SettingsPage, and blocks KOReader fetches/backfill during restore", () => {
      const modalSrc = readSrc("src/components/garden/StageGrowthModal.tsx");
      expect(modalSrc).toContain("const handleCloseRef = useRef(handleClose);");
      expect(modalSrc).toContain("handleCloseRef.current();");
      expect(modalSrc).toContain("const nextSeen = mergeSeenStageGrowths(liveSeenRecord, studyDate, grewPlants);");

      const settingsSrc = readSrc("src/app/settings/page.tsx");
      expect(settingsSrc).toContain("if (syncingDocs || restoringBackup || isRestoreBlocked) return;");
      expect(settingsSrc).toContain("if (emailingBackup || restoringBackup || isRestoreBlocked) return;");
      expect(settingsSrc).toContain("disabled={syncingDocs || restoringBackup || isRestoreBlocked}");
      expect(settingsSrc).toContain("disabled={emailingBackup || restoringBackup || isRestoreBlocked}");

      const koreaderSrc = readSrc("src/components/settings/KoreaderSettingsCard.tsx");
      expect(koreaderSrc).toContain("if (!settings.enabled || isRestoreBlocked) return;");
      expect(koreaderSrc).toContain("if (backfilling || isRestoreBlocked || missingExamples <= 0) return;");
      expect(koreaderSrc).toContain("disabled={backfilling || isRestoreBlocked}");
      expect(koreaderSrc).toContain("if (!controller.signal.aborted && done > 0)");
    });
  });
});
