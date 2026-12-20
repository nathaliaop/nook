import fs from "node:fs";
import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { detectCustomChatLanguage } from "@/components/essays/ChatPracticePanel";
import { wouldKeystrokeOverflow } from "@/lib/ai/input-limits";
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

describe("Round 93 audit fixes (Tracks 1, 2, 3, 6, 7, and 8)", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  describe("Track 1: StudyStream limit warnings and ExtraCardsPage loading gate", () => {
    it("clears answerLimitWarning on reveal, notifies on romaji finalization, and gates warning display on !revealed", () => {
      const src = readSrc("src/components/study/StudyStream.tsx");
      expect(src).toContain(
        "if (finalInput !== textInput) {\n      setTextInput(finalInput);\n      answerLimitWarning.notifyValueLength(finalInput.length);\n    }"
      );
      const clearBeforeRevealMatches =
        src.match(/clearAnswerLimitWarning\(\);\n\s+setRevealed\(true\);/g) ?? [];
      expect(clearBeforeRevealMatches.length).toBeGreaterThanOrEqual(4);
      expect(src).toContain("{!revealed && answerLimitWarning.reason && (");
    });

    it("waits for admin/KOReader sources before rendering empty state on ExtraCardsPage", () => {
      const src = readSrc("src/app/extra-cards/page.tsx");
      expect(src).toContain("import { sanitizeKoreaderSyncSettings } from \"@/lib/language-settings\";");
      expect(src).toContain("const awaitingExtraSources =");
      expect(src).toContain("if (!hydrated || (!hasLocalCache && !cloudSyncReady) || awaitingExtraSources)");
    });
  });

  describe("Track 2: furigana.ts and formation-drill.ts counter, homograph, kuru, and FR fixes", () => {
    it("handles 分 compound counter boundaries, 十分間に合います, 割引 compounds, N月一日, and multi-char 建て/掛け verb suffixes in furigana.ts", () => {
      expect(fmt("2時間分食べる")).toBe("2時間[じかん]分食[た]べる");
      expect(fmt("2週間分買う")).toBe("2週間[しゅうかん]分買[か]う");
      expect(fmt("3か月分払う")).toBe("3か月[げつ]分払[はら]う");
      expect(fmt("十分間に合います")).toBe("十分[じゅうぶん]間に合[まにあ]います");
      expect(fmt("学生割引")).toBe("学生[がくせい]割引[わりびき]");
      expect(fmt("今日割引があります")).toBe("今日[きょう]割引[わりびき]があります");
      expect(fmt("役割引き受ける")).not.toContain("わりび");
      expect(fmt("二月一日")).toBe("二月[にがつ]一日[ついたち]");
      expect(fmt("十二月一日")).toBe("十二月[じゅうにがつ]一日[ついたち]");
      expect(fmt("2階建て方")).toBe("2階建[た]て方[かた]");
      expect(fmt("2階建てやすい")).toBe("2階建[た]てやすい");
      expect(fmt("3人掛けすぎた")).toBe("3人掛[か]けすぎた");
      expect(fmt("3人掛け直した")).toBe("3人掛[か]け直[なお]した");
      expect(fmt("2階建て")).toBe("2階建[だ]て");
      expect(fmt("3人掛け")).toBe("3人掛[が]け");
    });

    it("fixes compound counter suffixes (階建て, 人掛け, 割引く, 十分間に合います) in checkClozeAnswer", () => {
      // Verb suffixes on 階建て / 人掛け must not match rendaku counter readings
      expect(
        checkClozeAnswer({ userInput: "2かいだてます", acceptedAnswers: ["2階建てます"], language: "JP" }).passed
      ).toBe(false);
      expect(
        checkClozeAnswer({ userInput: "2かいたてます", acceptedAnswers: ["2階建てます"], language: "JP" }).passed
      ).toBe(true);
      expect(
        checkClozeAnswer({ userInput: "3にんがけます", acceptedAnswers: ["3人掛けます"], language: "JP" }).passed
      ).toBe(false);
      expect(
        checkClozeAnswer({ userInput: "3にんかけます", acceptedAnswers: ["3人掛けます"], language: "JP" }).passed
      ).toBe(true);
      // True counter suffix 人掛け matches bidirectionally
      expect(
        checkClozeAnswer({ userInput: "3にんがけ", acceptedAnswers: ["三人掛け"], language: "JP" }).passed
      ).toBe(true);
      expect(
        checkClozeAnswer({ userInput: "三人掛け", acceptedAnswers: ["3にんがけ"], language: "JP" }).passed
      ).toBe(true);
      // 割引 verb conjugations vs noun 割引 / 割引き
      expect(
        checkClozeAnswer({ userInput: "2わりびく", acceptedAnswers: ["2割引く"], language: "JP" }).passed
      ).toBe(true);
      expect(
        checkClozeAnswer({ userInput: "2わりびきく", acceptedAnswers: ["2割引く"], language: "JP" }).passed
      ).toBe(false);
      expect(
        checkClozeAnswer({ userInput: "2わりびいた", acceptedAnswers: ["二割引いた"], language: "JP" }).passed
      ).toBe(true);
      // 十分間に合います must not fold to 10ぷんかん
      expect(
        checkClozeAnswer({
          userInput: "10ぷんかんにあいます",
          acceptedAnswers: ["十分間に合います"],
          language: "JP",
        }).passed
      ).toBe(false);
      expect(
        checkClozeAnswer({
          userInput: "10分間に合います",
          acceptedAnswers: ["十分間に合います"],
          language: "JP",
        }).passed
      ).toBe(false);
      expect(
        checkClozeAnswer({
          userInput: "じゅうぶんまにあいます",
          acceptedAnswers: ["十分間に合います"],
          language: "JP",
        }).passed
      ).toBe(true);
    });

    it("scopes 十分/一日 homograph guards to local spans, blocks non-counter folding, and slices kanji context in extractContextBlankReading", () => {
      // Blocks 十分 (enough) <-> 10分 and non-counter kanji compounds (一緒 <-> 1緒)
      expect(
        checkClozeAnswer({ userInput: "10分", acceptedAnswers: ["十分"], language: "JP" }).passed
      ).toBe(false);
      expect(
        checkClozeAnswer({ userInput: "十分", acceptedAnswers: ["10分"], language: "JP" }).passed
      ).toBe(false);
      expect(
        checkClozeAnswer({ userInput: "1緒", acceptedAnswers: ["一緒"], language: "JP" }).passed
      ).toBe(false);
      expect(
        checkClozeAnswer({ userInput: "一生", acceptedAnswers: ["1生"], language: "JP" }).passed
      ).toBe(false);
      // Sentence containing BOTH lexical 十分 and counter あと十分
      expect(
        checkClozeAnswer({
          userInput: "じゅうぶんやすんであと10ぷんまつ",
          acceptedAnswers: ["十分休んであと十分待つ"],
          language: "JP",
        }).passed
      ).toBe(true);
      // Sentence containing BOTH calendar 毎月一日 (ついたち) and duration もう一日 (1にち)
      expect(
        checkClozeAnswer({
          userInput: "まいつきついたちにもう1にちやすむ",
          acceptedAnswers: ["毎月一日にもう一日休む"],
          language: "JP",
        }).passed
      ).toBe(true);
      // Blank-only calendar context extracts ついたち and rejects 1にち
      expect(
        checkClozeAnswer({
          userInput: "ついたち",
          acceptedAnswers: ["一日"],
          before: "毎月",
          after: "に",
          language: "JP",
        }).passed
      ).toBe(true);
      expect(
        checkClozeAnswer({
          userInput: "ついたち",
          acceptedAnswers: ["一日"],
          before: "一月",
          after: "に",
          language: "JP",
        }).passed
      ).toBe(true);
      expect(
        checkClozeAnswer({
          userInput: "1にち",
          acceptedAnswers: ["一日"],
          before: "毎月",
          after: "に",
          language: "JP",
        }).passed
      ).toBe(false);
      expect(
        checkClozeAnswer({
          userInput: "1にち",
          acceptedAnswers: ["一日"],
          before: "二月",
          after: "に",
          language: "JP",
        }).passed
      ).toBe(false);
    });

    it("unifies isKuruBaseVerb and improves FR non-finite and quel/lequel clause handling", () => {
      // Inline-ruby 来[く]る and てくる trigger conjugate hint; godan つくる does not get bogus つき stem
      expect(
        checkClozeAnswer({
          userInput: "くる",
          acceptedAnswers: ["きます"],
          language: "JP",
          baseVerb: "来[く]る",
        }).mistakeHint?.en
      ).toContain("Conjugate the verb");
      expect(
        checkClozeAnswer({
          userInput: "もってくる",
          acceptedAnswers: ["もってきます"],
          language: "JP",
          baseVerb: "もってくる",
        }).mistakeHint?.en
      ).toContain("Conjugate the verb");
      expect(
        checkClozeAnswer({
          userInput: "つくるたい",
          acceptedAnswers: ["つきたい"],
          language: "JP",
          baseVerb: "つくる",
        }).mistakeHint
      ).toBeUndefined();

      // FR avant d'avoir fini & bare infinitive phrases do not trigger "Conjugate the verb"
      expect(
        checkClozeAnswer({
          userInput: "finir",
          acceptedAnswers: ["avant d'avoir fini"],
          language: "FR",
          baseVerb: "finir",
        }).mistakeHint
      ).toBeUndefined();
      expect(
        checkClozeAnswer({
          userInput: "partir",
          acceptedAnswers: ["avant de partir"],
          language: "FR",
          baseVerb: "partir",
        }).mistakeHint
      ).toBeUndefined();
      expect(
        checkClozeAnswer({
          userInput: "se lever",
          acceptedAnswers: ["sans te lever"],
          language: "FR",
          baseVerb: "se lever",
        }).mistakeHint
      ).toBeUndefined();
      // quel / lequel clause split prevents false extra-reflexive hint from earlier subject
      expect(
        checkClozeAnswer({
          userInput: "m'appelle",
          acceptedAnswers: ["appelle"],
          before: "Je me demande quel ami ",
          after: ".",
          language: "FR",
          baseVerb: "appeler",
        }).mistakeHint
      ).toBeUndefined();
      expect(
        checkClozeAnswer({
          userInput: "me plaît",
          acceptedAnswers: ["plaît"],
          before: "Je ne sais pas lequel ",
          after: ".",
          language: "FR",
          baseVerb: "plaire",
        }).mistakeHint
      ).toBeUndefined();
    });
  });

  describe("Track 3: ActiveStudyTimeTracker watch sleep/re-engage and NookProvider account reset/restore fixes", () => {
    it("clears stale watchPlayingRef on >60m away and re-engages visible watch playback on interval ticks", () => {
      const src = readSrc("src/components/ActiveStudyTimeTracker.tsx");
      expect(src).toContain(
        "const accrueElapsed = (t: number, requireVisible: boolean, reengageWatch = false) => {"
      );
      expect(src).toContain("accrueElapsed(Date.now(), true, true);");
      expect(src).toContain(
        "reengageWatch &&\n        isPlayingVideo &&\n        !studyEngagedRef.current &&\n        document.visibilityState === \"visible\""
      );
      const watchClearMatches = src.match(/watchPlayingRef\.current = false;/g) ?? [];
      expect(watchClearMatches.length).toBeGreaterThanOrEqual(4);
    });

    it("prevents blank localStorage overwrite on resetAccountScopedState, persists bootstrapped new accounts, and clears dev auto-pause on restore", () => {
      const src = readSrc("src/context/NookProvider.tsx");
      expect(src).toContain(
        "stateRef.current = freshState;\n      setState(freshState);\n      skipNextLocalPersistRef.current = true;\n      skipLocalPersistStateRef.current = freshState;\n      lastLocalSyncStateRef.current = freshState;\n      tabLocalStorageStaleRef.current = true;"
      );
      expect(src).toContain(
        "} else if (res.bootstrappedNewAccount) {\n              tabLocalStorageStaleRef.current = false;\n              persistStateToLocalStorage(stateRef.current);\n              lastLocalSyncStateRef.current = stateRef.current;\n            }"
      );
      expect(src).toContain(
        "clearRepUndo();\n      devAutoPausedRef.current = false;\n      devPendingSecRef.current = 0;\n      setDevAutoPausedRaw(false);"
      );
    });
  });

  describe("Track 6: openrouter voice/KOReader validation and textarea Enter limit warning", () => {
    it("counts Enter as overflow only for textareas and ignores defaultPrevented keydowns", () => {
      expect(
        wouldKeystrokeOverflow({
          currentValue: "abcde",
          selectionStart: 5,
          selectionEnd: 5,
          key: "Enter",
          ctrlKey: false,
          metaKey: false,
          altKey: false,
          isTextarea: true,
          maxChars: 5,
        })
      ).toBe(true);
      expect(
        wouldKeystrokeOverflow({
          currentValue: "abcde",
          selectionStart: 5,
          selectionEnd: 5,
          key: "Enter",
          ctrlKey: false,
          metaKey: false,
          altKey: false,
          isTextarea: false,
          maxChars: 5,
        })
      ).toBe(false);

      const hookSrc = readSrc("src/hooks/useInputLimitWarning.ts");
      expect(hookSrc).toContain("if (e.defaultPrevented || el.readOnly || el.disabled) return;");
      expect(hookSrc).toContain('isTextarea: el.tagName === "TEXTAREA"');
    });

    it("throws AiUpstreamError on empty askNookTutorWithAudio answer or empty/malformed KOReader backfill output", async () => {
      process.env.OPENROUTER_API_KEY = "sk-or-test-key-round93-12345";
      const {
        AiUpstreamError,
        askNookTutorWithAudio,
        generateKoreaderExamplesBatchWithAi,
      } = await import("@/lib/ai/openrouter");

      vi.stubGlobal(
        "fetch",
        vi.fn(async () =>
          new Response(
            JSON.stringify({
              choices: [{ message: { content: JSON.stringify({ transcript: "hello", answer: "   " }) } }],
            }),
            { status: 200, headers: { "Content-Type": "application/json" } }
          )
        )
      );
      await expect(
        askNookTutorWithAudio({
          language: "JP",
          cardContext: "Test card",
          audioBase64Wav: "UklGRg==",
          weakSpots: [],
          uiLocale: "en",
        })
      ).rejects.toBeInstanceOf(AiUpstreamError);

      vi.stubGlobal(
        "fetch",
        vi.fn(async () =>
          new Response(
            JSON.stringify({
              choices: [{ message: { content: JSON.stringify({ examples: [] }) } }],
            }),
            { status: 200, headers: { "Content-Type": "application/json" } }
          )
        )
      );
      await expect(
        generateKoreaderExamplesBatchWithAi([
          { id: "k1", word: "試す", bcp47: "ja", definition: "to try" },
        ])
      ).rejects.toBeInstanceOf(AiUpstreamError);
    });
  });

  describe("Track 7: ChatPracticePanel, EssaysPanel, and reading-helpers fixes", () => {
    it("avoids false FR detection on accented PT words like frágil/frágeis/frívolo", () => {
      expect(detectCustomChatLanguage("Um equilíbrio frágil na cidade", "JP")).toBe("JP");
      expect(detectCustomChatLanguage("Relacionamentos frágeis", "JP")).toBe("JP");
      expect(detectCustomChatLanguage("Gasto frívolo", "JP")).toBe("JP");
      expect(detectCustomChatLanguage("Falar em fr hoje", "JP")).toBe("FR");
      expect(detectCustomChatLanguage("Practice jp grammar", "FR")).toBe("JP");
    });

    it("hardens ChatPracticePanel FR clitic splitting and clears Desk Chat/Essays limit warnings", () => {
      const chatSrc = readSrc("src/components/essays/ChatPracticePanel.tsx");
      expect(chatSrc).toContain("pourquoi|comment|combien");
      expect(chatSrc).toContain("(?:qu|lorsqu|puisqu|quoiqu)['’]");
      expect(chatSrc).toContain('.replace(/(?:^|[^\\p{L}])(?:et|ou|ni|mais)$/iu, "")');
      expect(chatSrc).toContain("clearReplyLimitWarning();");

      const essaysSrc = readSrc("src/components/desk/EssaysPanel.tsx");
      expect(essaysSrc).toContain("const clearEssayLimitWarning = essayLimitWarning.clear;");
      expect(essaysSrc).toContain("const notifyEssayLimitLength = essayLimitWarning.notifyValueLength;");
      expect(essaysSrc).toContain("notifyEssayLimitLength(adoptedActive.length);");
    });

    it("segments kana-run past/te/shimatta/sokuon/ttarashii, bare ねえちゃん, つけ passive, and -しがる cleanly", () => {
      // Bug 5: single-kana past/te and completed past/te before particles/conjunctions
      expect(words("おどろいた。")).toEqual(["おどろいた"]);
      expect(words("おどろいて。")).toEqual(["おどろいて"]);
      expect(words("おちた。")).toEqual(["おちた"]);
      expect(words("おちて。")).toEqual(["おちて"]);
      expect(words("おどろいたが。")).toEqual(["おどろいた"]);
      expect(words("おどろいたけど。")).toEqual(["おどろいた", "けど"]);
      expect(words("おちたけど。")).toEqual(["おちた", "けど"]);

      // Bug 6: っ before たよ/たね/たらしい (よ/ね are filtered as non-tappable single-kana particles)
      expect(words("あったよ。")).toEqual(["あった"]);
      expect(words("あったね。")).toEqual(["あった"]);
      expect(words("おわったよ。")).toEqual(["おわった"]);

      // Bug 7: detached しまった(んです)/しまいました and post-sokuon あつまった...
      expect(words("おちてしまった。")).toEqual(["おちて"]);
      expect(words("おちてしまったんです。")).toEqual(["おちて"]);
      expect(words("おちてしまいました。")).toEqual(["おちて"]);
      expect(words("おどろいてしまった。")).toEqual(["おどろいて"]);
      expect(words("おどろいてしまったんです。")).toEqual(["おどろいて"]);
      expect(words("おどろいてしまいました。")).toEqual(["おどろいて"]);
      expect(words("あつまった。")).toEqual(["あつまった"]);
      expect(words("あつまったよ。")).toEqual(["あつまった"]);
      expect(words("あつまったね。")).toEqual(["あつまった"]);
      expect(words("あつまったらしい。")).toEqual(["あつまった", "らしい"]);
      expect(words("あつまったんです。")).toEqual(["あつまったんです"]);
      expect(words("あつまっていた。")).toEqual(["あつまっていた"]);
      expect(words("あつまっています。")).toEqual(["あつまっています"]);

      // Bug 8: bare ねえちゃん vs adverb ねえちゃんと
      expect(words("ねえちゃんがいる。")).toEqual(["ねえちゃん", "いる"]);
      expect(words("ねえちゃんと聞いて。")).toEqual(["ねえ", "ちゃんと", "聞いて"]);

      // Bug 9: [見気思受付傷]つけ passive and curated -しがる
      expect(words("見つけられる。")).toEqual(["見つけられる"]);
      expect(words("見つけられた。")).toEqual(["見つけられた"]);
      expect(words("見つけられない。")).toEqual(["見つけられない"]);
      expect(words("傷つけられた。")).toEqual(["傷つけられた"]);
      expect(words("嬉しがる。")).toEqual(["嬉しがる"]);
      expect(words("嬉しがった。")).toEqual(["嬉しがった"]);
      expect(words("嬉しがったんです。")).toEqual(["嬉しがったんです"]);
      expect(words("嬉しがっている。")).toEqual(["嬉しがっている"]);
      expect(words("嬉しがります。")).toEqual(["嬉しがります"]);
      expect(words("嬉しがれば。")).toEqual(["嬉しがれば"]);
      expect(words("欲しがる。")).toEqual(["欲しがる"]);
      expect(words("欲しがっている。")).toEqual(["欲しがっている"]);
      expect(words("寂しがる。")).toEqual(["寂しがる"]);
    });
  });

  describe("Track 8: SettingsPage backup restore guard and KoreaderSettingsCard blocked reset", () => {
    it("skips cloud fetches during manual backup export when isRestoreBlocked and resets KOReader missing count", () => {
      const settingsSrc = readSrc("src/app/settings/page.tsx");
      expect(settingsSrc).toContain("if (cloudUser?.id && !isRestoreBlocked) {");
      expect(settingsSrc).toContain("} else if (cloudUser?.id && isRestoreBlocked) {");

      const koreaderSrc = readSrc("src/components/settings/KoreaderSettingsCard.tsx");
      expect(koreaderSrc).toContain(
        "setBackfillErrorState(null);\n      setMissingExamples(0);\n      setLoading(false);"
      );
    });
  });
});
