import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { detectCustomChatLanguage } from "@/components/essays/ChatPracticePanel";
import { isLocalStudyUndoValidForNow } from "@/components/study/StudyStream";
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

describe("Round 91 audit fixes (Tracks 1, 2, 3, 6, 7, and 8)", () => {
  describe("Track 1: StudyStream local undo day-rollover expiry", () => {
    it("invalidates stale local undo snapshots across day boundaries and preserves grace-yesterday delete/skip undo only when eligible", () => {
      // 05:00 BRT (08:00 UTC) on 2026-06-11: past 4am grace cutoff, so 2026-06-10 undo is stale
      const afterCutoff = new Date("2026-06-11T08:00:00.000Z");
      expect(
        isLocalStudyUndoValidForNow({
          undoStudyDate: "2026-06-10",
          dailyEffort: {
            studyDate: "2026-06-10",
            effortPoints: 5,
            dailyStageAwarded: true,
          },
          studyCalendar: {},
          now: afterCutoff,
          allowGraceYesterday: true,
        })
      ).toBe(false);

      // Same active study date remains valid
      expect(
        isLocalStudyUndoValidForNow({
          undoStudyDate: "2026-06-11",
          dailyEffort: {
            studyDate: "2026-06-11",
            effortPoints: 2,
            dailyStageAwarded: false,
          },
          studyCalendar: {},
          now: afterCutoff,
          allowGraceYesterday: false,
        })
      ).toBe(true);

      // At 01:30 BRT (04:30 UTC) on 2026-06-11 after yesterday completed and today started:
      // delete/skip undo from yesterday in grace window stays valid if allowGraceYesterday=true,
      // while save-for-later undo (allowGraceYesterday=false) is invalidated.
      const insideGrace = new Date("2026-06-11T04:30:00.000Z");
      const graceDailyEffort = {
        studyDate: "2026-06-10",
        effortPoints: 10,
        dailyStageAwarded: true,
      };
      expect(
        isLocalStudyUndoValidForNow({
          undoStudyDate: "2026-06-10",
          dailyEffort: graceDailyEffort,
          studyCalendar: {},
          now: insideGrace,
          allowGraceYesterday: true,
        })
      ).toBe(true);
      expect(
        isLocalStudyUndoValidForNow({
          undoStudyDate: "2026-06-10",
          dailyEffort: graceDailyEffort,
          studyCalendar: {},
          now: insideGrace,
          allowGraceYesterday: false,
        })
      ).toBe(false);

      const src = readSrc("src/components/study/StudyStream.tsx");
      expect(src).toContain("activeDeletedUndo");
      expect(src).toContain("activeSkippedUndo");
      expect(src).toContain("activeSavedActionUndo");
      expect(src).toContain("if (dayCompleteUndoTokenRef.current === lastDeletedUndo)");
      expect(src).toContain("if (dayCompleteUndoTokenRef.current === lastSkippedUndo)");
    });
  });

  describe("Track 2: formation-drill.ts and furigana.ts fixes", () => {
    it("preserves punctuation clause boundaries and avoids false extra-reflexive hints for bare-start/non-je-tu object pronouns", () => {
      // Comma splits subject clause so "Je suis fatigué, Paul ..." uses Paul (3rd person), not je
      expect(
        checkClozeAnswer({
          userInput: "m'appelle",
          acceptedAnswers: ["appelle"],
          language: "FR",
          before: "Je suis fatigué, Paul ",
          after: " son ami.",
          baseVerb: "appeler",
        }).mistakeHint
      ).toBeUndefined();

      // Noun subject before blank: me/te is an object pronoun, not extra reflexive
      expect(
        checkClozeAnswer({
          userInput: "me parle",
          acceptedAnswers: ["parle"],
          language: "FR",
          before: "Paul ",
          after: " doucement.",
          baseVerb: "parler",
        }).mistakeHint
      ).toBeUndefined();

      // True je + me extra reflexive still triggers hint
      expect(
        checkClozeAnswer({
          userInput: "me suis parti",
          acceptedAnswers: ["suis parti"],
          language: "FR",
          before: "Je ",
          after: " tôt.",
          baseVerb: "partir",
        }).mistakeHint?.en
      ).toMatch(/reflexive pronoun/i);
    });

    it("matches kanji numerals against digit+kana counters bidirectionally with rendaku", () => {
      // Kanji input vs digit+kana candidate
      expect(
        checkClozeAnswer({
          userInput: "三十分",
          acceptedAnswers: ["30ぷん"],
          language: "JP",
        }).passed
      ).toBe(true);
      expect(
        checkClozeAnswer({
          userInput: "三本",
          acceptedAnswers: ["3ぼん"],
          language: "JP",
        }).passed
      ).toBe(true);
      expect(
        checkClozeAnswer({
          userInput: "三階",
          acceptedAnswers: ["3がい"],
          language: "JP",
        }).passed
      ).toBe(true);
      expect(
        checkClozeAnswer({
          userInput: "一時間",
          acceptedAnswers: ["1じかん"],
          language: "JP",
        }).passed
      ).toBe(true);

      // Digit+kana input vs kanji candidate
      expect(
        checkClozeAnswer({
          userInput: "3ぼん",
          acceptedAnswers: ["三本"],
          language: "JP",
        }).passed
      ).toBe(true);
      expect(
        checkClozeAnswer({
          userInput: "3びき",
          acceptedAnswers: ["三匹"],
          language: "JP",
        }).passed
      ).toBe(true);
      expect(
        checkClozeAnswer({
          userInput: "2さつ",
          acceptedAnswers: ["二冊"],
          language: "JP",
        }).passed
      ).toBe(true);
      // Wrong rendaku or irregular 二日 must not falsely pass
      expect(
        checkClozeAnswer({
          userInput: "3ほん",
          acceptedAnswers: ["三本"],
          language: "JP",
        }).passed
      ).toBe(false);
      expect(
        checkClozeAnswer({
          userInput: "2にち",
          acceptedAnswers: ["二日"],
          language: "JP",
        }).passed
      ).toBe(false);
    });

    it("prevents false JP baseVerb stem collisions (いる vs いらっしゃる, いく, godan rows, ある)", () => {
      // いる must not treat いらっしゃいます as a form of いる
      expect(
        checkClozeAnswer({
          userInput: "いる",
          acceptedAnswers: ["いらっしゃいます"],
          language: "JP",
          baseVerb: "いる",
        }).mistakeHint
      ).toBeUndefined();

      // ある must not treat ならべます as a form of ある
      expect(
        checkClozeAnswer({
          userInput: "ある",
          acceptedAnswers: ["ならべます"],
          language: "JP",
          baseVerb: "ある",
        }).mistakeHint
      ).toBeUndefined();

      // いく must not treat いれました as a form of いく
      expect(
        checkClozeAnswer({
          userInput: "いく",
          acceptedAnswers: ["いれました"],
          language: "JP",
          baseVerb: "いく",
        }).mistakeHint
      ).toBeUndefined();
    });

    it("suppresses conjugate-infinitive hint for compound/negated participles, clitic avoir/être, and adverb-separated auxiliary infinitives", () => {
      // Compound participle (ayant fini)
      expect(
        checkClozeAnswer({
          userInput: "finir",
          acceptedAnswers: ["ayant fini"],
          language: "FR",
          baseVerb: "finir",
        }).mistakeHint
      ).toBeUndefined();

      // Negated present participle (ne sachant pas)
      expect(
        checkClozeAnswer({
          userInput: "savoir",
          acceptedAnswers: ["ne sachant pas"],
          language: "FR",
          baseVerb: "savoir",
        }).mistakeHint
      ).toBeUndefined();

      // Clitic + infinitive auxiliary (lui avoir parlé)
      expect(
        checkClozeAnswer({
          userInput: "parler",
          acceptedAnswers: ["lui avoir parlé"],
          language: "FR",
          baseVerb: "parler",
        }).mistakeHint
      ).toBeUndefined();

      // Before ends with infinitive auxiliary + adverb (après avoir déjà)
      expect(
        checkClozeAnswer({
          userInput: "manger",
          acceptedAnswers: ["mangé"],
          language: "FR",
          before: "Après avoir déjà ",
          after: ", il est sorti.",
          baseVerb: "manger",
        }).mistakeHint
      ).toBeUndefined();
    });

    it("treats réémis and réappris as stem-s participles in FR Cloze", () => {
      expect(
        checkClozeAnswer({
          userInput: "a réémi",
          acceptedAnswers: ["a réémis"],
          language: "FR",
          baseVerb: "réémettre",
        }).mistakeHint
      ).toBeUndefined();
      expect(
        checkClozeAnswer({
          userInput: "a réappri",
          acceptedAnswers: ["a réappris"],
          language: "FR",
          baseVerb: "réapprendre",
        }).mistakeHint
      ).toBeUndefined();
    });

    it("annotates new furigana compound counters, 2-kanji digit-counter boundaries, and rendaku overrides", () => {
      expect(fmt("2週間前")).toBe("2週間前[しゅうかんまえ]");
      expect(fmt("二週間前")).toBe("二週間前[にしゅうかんまえ]");
      expect(fmt("3か月後")).toBe("3か月後[げつご]");
      expect(fmt("三か月後")).toBe("三か月後[さんかげつご]");
      expect(fmt("2年間住む")).toBe("2年間[ねんかん]住[す]む");
      expect(fmt("2026年度")).toBe("2026年度[ねんど]");
      expect(fmt("301号室")).toBe("301号室[ごうしつ]");
      expect(fmt("3年生")).toBe("3年生[ねんせい]");
      expect(fmt("3割引き")).toBe("3割引[わりび]き");
      expect(fmt("2階建て")).toBe("2階建[だ]て");
      expect(fmt("二階建て")).toBe("二階[にかい]建[だ]て");
      expect(fmt("3人掛け")).toBe("3人掛[が]け");
      expect(fmt("二日")).toBe("二日[ふつか]");
    });
  });

  describe("Track 3: NookProvider and ActiveStudyTimeTracker persistence & Dev expiry fixes", () => {
    it("guards offline restore status, orders >60m away expiry before flush, expires stale paused Dev in recordStudyTime, and tracks lastLocalSyncStateRef", () => {
      const trackerSrc = readSrc("src/components/ActiveStudyTimeTracker.tsx");
      const awayBranchIdx = trackerSrc.indexOf("if (awayMs > DEV_AWAY_LIMIT_MS)");
      expect(awayBranchIdx).toBeGreaterThan(-1);
      const awayBranchSlice = trackerSrc.slice(awayBranchIdx, awayBranchIdx + 550);
      expect(awayBranchSlice.indexOf("expireDevRef.current(")).toBeGreaterThan(-1);
      expect(awayBranchSlice.indexOf("flushPendingRef.current()")).toBeGreaterThan(
        awayBranchSlice.indexOf("expireDevRef.current(")
      );

      const providerSrc = readSrc("src/context/NookProvider.tsx");
      expect(providerSrc).toContain(
        "cloudUserRef.current?.id === user.id &&\n          !restoringBackupRef.current &&\n          !restoreFailedRef.current"
      );
      expect(providerSrc).toContain(
        "const lastLocalSyncStateRef = useRef<NookStoreState | null>(null);"
      );
      expect(providerSrc).toContain("const isPausedDevStale = Boolean(");
      expect(providerSrc).toContain("let shouldExpirePausedDev = false;");
      expect(providerSrc).toContain(
        "const shouldUpdateDevStartedAt = shouldRefreshPausedDev || shouldExpirePausedDev;"
      );
      expect(providerSrc).toContain(
        "const hasUnpersistedLocalChanges =\n        baseState !== undefined && baseState !== lastLocalSyncStateRef.current;"
      );
      // Synchronous persist in syncDownForUser and restoreBackupState
      expect(providerSrc).toContain(
        "persistStateToLocalStorage(next);\n              lastLocalSyncStateRef.current = next;"
      );
      expect(providerSrc).toContain(
        "persistStateToLocalStorage(restored);\n      lastLocalSyncStateRef.current = restored;"
      );
    });
  });

  describe("Track 6: openrouter.ts validation & useInputLimitWarning.ts synchronous reasonRef", () => {
    it("gates pronunciationNote on audio presence and throws AiUpstreamError on missing pass/feedback payloads", () => {
      const src = readSrc("src/lib/ai/openrouter.ts");
      expect(src).toContain(
        "Because there is no audio on this turn, always leave pronunciationNote as"
      );
      expect(src).toContain(
        "pronunciationNote: params.userAudioBase64\n      ? asTrimmedString(parsed.pronunciationNote) || undefined\n      : undefined,"
      );
      expect(src).toContain("if (rawScore === null && !parsedSummary) {");
      // Both evaluateProductionAnswer and evaluateSpokenAudio require boolean parsed.passed
      const passedChecks = src.match(/if \(typeof parsed\.passed !== "boolean"\)/g) ?? [];
      expect(passedChecks.length).toBeGreaterThanOrEqual(2);
    });

    it("tracks reasonRef synchronously and normalizes newlines on paste in useInputLimitWarning", () => {
      const src = readSrc("src/hooks/useInputLimitWarning.ts");
      expect(src).toContain("const reasonRef = useRef<LimitWarningReason | null>(null);");
      expect(src).toContain("if (length < maxChars && reasonRef.current !== null)");
      expect(src).toContain('el.tagName === "INPUT"');
      expect(src).toContain('pastedText.replace(/[\\r\\n]+/g, "")');
      expect(src).toContain('pastedText.replace(/\\r\\n?/g, "\\n")');
    });
  });

  describe("Track 7: ChatPracticePanel language detection and reading-helpers Japanese segmentation", () => {
    it("detects accented PT words and handles French clitic/coordinated-subject edge cases without false positives", () => {
      // Accented Portuguese-only words must not fall through to FR because of ASCII \b
      expect(detectCustomChatLanguage("Viagem de férias no verão", "JP")).toBe("JP");
      expect(detectCustomChatLanguage("Conversa sobre música e café", "JP")).toBe("JP");
      // French phrases with au lieu de, infinitive + leur, and coordinated subjects
      expect(detectCustomChatLanguage("Au lieu de manger tard", "JP")).toBe("FR");
      expect(detectCustomChatLanguage("Tu me téléphones et me racontes ta journée", "JP")).toBe(
        "FR"
      );
      // Bare Portuguese "me" / "te" inside a sentence should not be mistaken for FR imperative/infinitive
      expect(detectCustomChatLanguage("Quero falar sobre o que me motiva", "JP")).toBe("JP");
    });

    it("segments ったらしい, 2-token diminutives, explanatory たん(です|だ), たいてい, and わからなか cleanly", () => {
      // Bug 4: ったらしい pre-pass split
      expect(words("帰ったらしい。")).toEqual(["帰った", "らしい"]);

      // Bug 5: 2-token katakana/hiragana diminutives + ちゃん(と)
      expect(words("ミケちゃんと遊ぶ。")).toEqual(["ミケちゃん", "遊ぶ"]);
      expect(words("ソラちゃんがいる。")).toEqual(["ソラちゃん", "いる"]);
      expect(words("リクちゃんと話す。")).toEqual(["リクちゃん", "話す"]);

      // Bug 6: explanatory たん(です|だ) and たいてい exclusion
      expect(words("おぼえたんです。")).toEqual(["おぼえたんです"]);
      expect(words("待っていたんです。")).toEqual(["待っていたんです"]);
      expect(words("おぼえていなかったんです。")).toEqual(["おぼえていなかったんです"]);
      expect(words("雨がふっていたんです。")).toEqual(["雨", "ふっていたんです"]);
      expect(words("雨がふっていなかったんです。")).toEqual(["雨", "ふっていなかったんです"]);
      // たいてい must stay intact, not merge with trailing verb/auxiliary
      expect(words("たいてい早く寝る。")).toEqual(["たいてい", "早く", "寝る"]);

      // Bug 7: わからなかった / わからなかったんです / わからなかったらしい
      expect(words("わからなかった。")).toEqual(["わからなかった"]);
      expect(words("わからなかったんです。")).toEqual(["わからなかったんです"]);
      expect(words("わからなかったらしい。")).toEqual(["わからなかった", "らしい"]);
    });
  });

  describe("Track 8: StageGrowthModal authoritative storage & lesson account keying", () => {
    it("treats localStorage as authoritative once persisted in StageGrowthModal and keys LessonPracticeDeck/GrammarPointCard by account", () => {
      const modalSrc = readSrc("src/components/garden/StageGrowthModal.tsx");
      expect(modalSrc).toContain(
        "const storageIsAuthoritative =\n      storageReadable && Boolean(dismissedState?.persistedToStorage);"
      );
      expect(modalSrc).toContain(
        "if (!dismissedRecord || dismissedRecord.date !== studyDate || storageIsAuthoritative)"
      );

      const lessonSrc = readSrc("src/app/lessons/[unitId]/page.tsx");
      expect(lessonSrc).toContain(
        'key={`${cloudUser?.id ?? "local"}-${unit.id}-${isDefi && activeDefiSub ? activeDefiSub.index : "all"}`}'
      );
      expect(lessonSrc).toContain(
        'key={`${cloudUser?.id ?? "local"}-${unit.id}-${isDefi && activeDefiSub ? activeDefiSub.index : idx}`}'
      );
    });
  });
});
