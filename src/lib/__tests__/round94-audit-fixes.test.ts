import fs from "node:fs";
import path from "node:path";
import { createEmptyCard } from "ts-fsrs";
import { afterEach, describe, expect, it, vi } from "vitest";
import { isUnitUnlocked } from "@/lib/curriculum-context";
import { inferWatchVideoLanguage } from "@/lib/custom-videos";
import { checkClozeAnswer } from "@/lib/formation-drill";
import { annotateJapaneseText } from "@/lib/furigana";
import {
  isFrenchEtePastParticiple,
  segmentJpPlainTappableWords,
} from "@/lib/reading-helpers";
import { buildUnifiedSavedWords } from "@/lib/saved-words";
import type { ReviewState, StudyItem } from "@/types/nook";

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

describe("Round 94 audit fixes (Tracks 1, 2, 3, 6, 7, and 8)", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  describe("Track 1: StudyStream awaits KOReader cards before pin sync, finish, or empty state", () => {
    it("gates pin sync, stream completion, empty state, and loading skeleton on awaitingKoreaderCards", () => {
      const src = readSrc("src/components/study/StudyStream.tsx");
      expect(src).toContain("koreaderCardsLoaded");
      expect(src).toContain("const awaitingKoreaderCards =");
      expect(src).toContain(
        "if ((!cloudSyncReady || !aiStatusLoaded || awaitingKoreaderCards) && !hasNavigated) return;"
      );
      const qIdx = src.indexOf("const queueGenuinelyEmpty =");
      expect(qIdx).toBeGreaterThan(-1);
      expect(src.slice(qIdx, qIdx + 260)).toContain("!awaitingKoreaderCards");
      expect(src).toContain(
        "!currentItem && (!cloudSyncReady || !aiStatusLoaded || awaitingKoreaderCards)"
      );
      const awaitingChecks = src.match(/!awaitingKoreaderCards/g) ?? [];
      expect(awaitingChecks.length).toBeGreaterThanOrEqual(5);
    });
  });

  describe("Track 2: formation-drill.ts, furigana.ts, and saved-words.ts fixes", () => {
    it("reads bound-kanji blanks in context (十分+間 -> じゅっぷん, 一+日+中 -> にち) and guards 十分/10ぷん and 1日/ついたち", () => {
      // Bound kanji reading outside blank: 十分 before 間 is counter じゅっぷん, not じゅうぶん
      expect(
        checkClozeAnswer({
          userInput: "じゅっぷん",
          acceptedAnswers: ["十分"],
          before: "",
          after: "間待つ",
          language: "JP",
        }).passed
      ).toBe(true);
      expect(
        checkClozeAnswer({
          userInput: "じゅうぶん",
          acceptedAnswers: ["十分"],
          before: "",
          after: "間待つ",
          language: "JP",
        }).passed
      ).toBe(false);

      // 一 + 日 + 中 -> にち (not ひ)
      expect(
        checkClozeAnswer({
          userInput: "にち",
          acceptedAnswers: ["日"],
          before: "一",
          after: "中雨だった",
          language: "JP",
        }).passed
      ).toBe(true);

      // Lexical 十分 must reject BOTH 10分 and 10ぷん
      expect(
        checkClozeAnswer({
          userInput: "10ぷん",
          acceptedAnswers: ["十分"],
          language: "JP",
        }).passed
      ).toBe(false);
      expect(
        checkClozeAnswer({
          userInput: "十分",
          acceptedAnswers: ["10ぷん"],
          language: "JP",
        }).passed
      ).toBe(false);
      expect(
        checkClozeAnswer({
          userInput: "あと10ぷん",
          acceptedAnswers: ["あと十分"],
          language: "JP",
        }).passed
      ).toBe(true);

      // Calendar 1日 / 一日 rejects 1にち / いちにち while preserving 1月1日 <-> 一月一日 and 毎月1日 <-> 毎月一日
      expect(
        checkClozeAnswer({
          userInput: "1にち",
          acceptedAnswers: ["1日"],
          before: "毎月",
          after: "に",
          language: "JP",
        }).passed
      ).toBe(false);
      expect(
        checkClozeAnswer({
          userInput: "1にち",
          acceptedAnswers: ["1日"],
          before: "1月",
          after: "に",
          language: "JP",
        }).passed
      ).toBe(false);
      expect(
        checkClozeAnswer({
          userInput: "いちにち",
          acceptedAnswers: ["1日"],
          before: "1月",
          after: "に",
          language: "JP",
        }).passed
      ).toBe(false);
      expect(
        checkClozeAnswer({
          userInput: "ついたち",
          acceptedAnswers: ["一日"],
          before: "1月",
          after: "に",
          language: "JP",
        }).passed
      ).toBe(true);
      expect(
        checkClozeAnswer({
          userInput: "一月一日",
          acceptedAnswers: ["1月1日"],
          language: "JP",
        }).passed
      ).toBe(true);
      expect(
        checkClozeAnswer({
          userInput: "毎月1日",
          acceptedAnswers: ["毎月一日"],
          language: "JP",
        }).passed
      ).toBe(true);
    });

    it("handles kanji verb suffixes on 階建て/人掛け (incl. frame after-context and inline ruby) in formation-drill and furigana", () => {
      // formation-drill JP_COMPOUND_VERB_SUFFIX_RE includes 始終続過易難
      expect(
        checkClozeAnswer({
          userInput: "2かいたてはじめる",
          acceptedAnswers: ["2階建て始める"],
          language: "JP",
        }).passed
      ).toBe(true);
      expect(
        checkClozeAnswer({
          userInput: "2かいだてはじめる",
          acceptedAnswers: ["2階建て始める"],
          language: "JP",
        }).passed
      ).toBe(false);
      expect(
        checkClozeAnswer({
          userInput: "3にんかけすぎる",
          acceptedAnswers: ["3人掛け過ぎる"],
          language: "JP",
        }).passed
      ).toBe(true);
      expect(
        checkClozeAnswer({
          userInput: "3にんがけすぎる",
          acceptedAnswers: ["3人掛け過ぎる"],
          language: "JP",
        }).passed
      ).toBe(false);

      // Frame after-context propagates into resolveDigitCompoundCounterKana
      expect(
        checkClozeAnswer({
          userInput: "2かいたて",
          acceptedAnswers: ["2階建て"],
          after: "始める",
          language: "JP",
        }).passed
      ).toBe(true);
      expect(
        checkClozeAnswer({
          userInput: "2かいだて",
          acceptedAnswers: ["2階建て"],
          after: "始める",
          language: "JP",
        }).passed
      ).toBe(false);

      // Inline ruby on counter-folded answers does not corrupt reading
      expect(
        checkClozeAnswer({
          userInput: "3にんがけ",
          acceptedAnswers: ["三人掛[が]け"],
          language: "JP",
        }).passed
      ).toBe(true);

      // furigana.ts compound digit-counter boundaries and kanji suffixes on 建て/掛け
      expect(fmt("2時間半分食べる")).toBe("2時間半[じかんはん]分食[た]べる");
      expect(fmt("3日間分買う")).toBe("3日間分買[か]う");
      expect(fmt("2年間分払う")).toBe("2年間[ねんかん]分払[はら]う");
      expect(fmt("5分間分待つ")).toBe("5分間分待[ま]つ");
      expect(fmt("3か月間分払う")).toBe("3か月間[げつかん]分払[はら]う");
      expect(fmt("2階建て始める")).toBe("2階建[た]て始[はじ]める");
      expect(fmt("3人掛け過ぎた")).toBe("3人掛[か]け過[す]ぎた");
    });

    it("handles FR stacked clitics before inf aux, lequel contractions, and object-pronoun infinitives in diagnoseFrMistake", () => {
      // Stacked clitics before infinitive auxiliary must not trigger "Conjugate the verb"
      expect(
        checkClozeAnswer({
          userInput: "se souvenir",
          acceptedAnswers: ["après s'en être souvenu"],
          language: "FR",
          baseVerb: "se souvenir",
        }).mistakeHint
      ).toBeUndefined();
      expect(
        checkClozeAnswer({
          userInput: "dire",
          acceptedAnswers: ["après me l'avoir dit"],
          language: "FR",
          baseVerb: "dire",
        }).mistakeHint
      ).toBeUndefined();

      // auquel / duquel clause split prevents subject leak from earlier clause
      expect(
        checkClozeAnswer({
          userInput: "m'appelle",
          acceptedAnswers: ["appelle"],
          before: "Je connais le collègue auquel Paul",
          language: "FR",
          baseVerb: "appeler",
        }).mistakeHint
      ).toBeUndefined();

      // Object-pronoun infinitive (Je te demande de m'aider) must not trigger false reflexive hint
      expect(
        checkClozeAnswer({
          userInput: "m'aider",
          acceptedAnswers: ["aider"],
          before: "Je te demande de",
          language: "FR",
          baseVerb: "aider",
        }).mistakeHint
      ).toBeUndefined();
      expect(
        checkClozeAnswer({
          userInput: "t'aider",
          acceptedAnswers: ["aider"],
          before: "Tu m'as demandé de",
          language: "FR",
          baseVerb: "aider",
        }).mistakeHint
      ).toBeUndefined();
      expect(
        checkClozeAnswer({
          userInput: "m'écouter",
          acceptedAnswers: ["écouter"],
          before: "Je lui ai dit de",
          language: "FR",
          baseVerb: "écouter",
        }).mistakeHint
      ).toBeUndefined();
      expect(
        checkClozeAnswer({
          userInput: "m'aider",
          acceptedAnswers: ["aider"],
          before: "Je demande à Marie de",
          language: "FR",
          baseVerb: "aider",
        }).mistakeHint
      ).toBeUndefined();

      // True extra reflexive pronoun still fires
      expect(
        checkClozeAnswer({
          userInput: "me manger",
          acceptedAnswers: ["manger"],
          before: "Je vais",
          language: "FR",
          baseVerb: "manger",
        }).mistakeHint?.en
      ).toContain("does not take a reflexive pronoun");
    });

    it("gates Class Notes customOverrides on extracted.canEdit in buildUnifiedSavedWords", () => {
      const noteItem: StudyItem = {
        id: "notes-fr-1",
        unitId: "class-notes",
        language: "FR",
        exerciseType: "cloze",
        isQuickEligible: true,
        sourceRef: "Google Docs",
        payload: {
          cue: "venir (futur)",
          before: "Je",
          baseVerb: "venir",
          after: "demain.",
          acceptedAnswers: ["viendrai"],
          answerDisplay: "viendrai",
          explanation: "Future stem of venir.",
        },
      };
      const reviewStates: Record<string, ReviewState> = {
        "notes-fr-1": {
          itemId: "notes-fr-1",
          fsrsCard: createEmptyCard(),
          sprintRightCount: 1,
          isBacklogTrickle: false,
          deferredUntil: null,
          lapseCount: 0,
          lastMissedAt: null,
          customOverrides: {
            front: "STALE_FRONT",
            meaning: "STALE_MEANING",
          },
        },
      };

      const rows = buildUnifiedSavedWords({
        allItems: [noteItem],
        koreaderCards: [],
        koreaderSyncSettings: { enabled: false, languages: [] },
        reviewStates,
        langFilter: "ALL",
        isAdmin: true,
        isPt: false,
      });
      expect(rows).toHaveLength(1);
      expect(rows[0].canEdit).toBe(false);
      expect(rows[0].front).not.toBe("STALE_FRONT");
      expect(rows[0].meaning).not.toBe("STALE_MEANING");
      expect(rows[0].reading).toBeUndefined();
    });
  });

  describe("Track 3: ActiveStudyTimeTracker sleep watch-state and NookProvider storage clear handling", () => {
    it("clears watchPlayingRef and resets idle on sleep gap in ActiveStudyTimeTracker", () => {
      const src = readSrc("src/components/ActiveStudyTimeTracker.tsx");
      expect(src).toContain("if (tickSleepExceeded) {\n        watchPlayingRef.current = false;\n      }");
      expect(src).toContain("const wasIdle =\n        tickSleepExceeded ||");
      expect(src).toContain(
        "if (prevTick > 0 && now - prevTick > DEV_AWAY_LIMIT_MS) {\n          watchPlayingRef.current = false;\n        }"
      );
    });

    it("handles localStorage.clear() (key === null) and null newValue in NookProvider onStorage", () => {
      const src = readSrc("src/context/NookProvider.tsx");
      expect(src).toContain("if (event.key !== null && event.key !== STORAGE_KEY) return;");
      const onStorageStart = src.indexOf("const onStorage = (event: StorageEvent) => {");
      expect(onStorageStart).toBeGreaterThan(-1);
      const snippet = src.slice(onStorageStart, onStorageStart + 900);
      expect(snippet.indexOf("tabLocalStorageStaleRef.current = true;")).toBeGreaterThan(-1);
      expect(snippet.indexOf("tabLocalStorageStaleRef.current = true;")).toBeLessThan(
        snippet.indexOf("if (!event.newValue)")
      );
    });
  });

  describe("Track 6: openrouter KOReader backfill validation, Défi unit unlock check, and IME limit guard", () => {
    it("filters unknown IDs and enforces needsExample / needsNativeDefinition in generateKoreaderExamplesBatchWithAi", async () => {
      process.env.OPENROUTER_API_KEY = "sk-or-test-key-round94-12345";
      const { generateKoreaderExamplesBatchWithAi } = await import("@/lib/ai/openrouter");

      vi.stubGlobal(
        "fetch",
        vi.fn(async () =>
          new Response(
            JSON.stringify({
              choices: [
                {
                  message: {
                    content: JSON.stringify({
                      examples: [
                        { id: "  k1  ", example: "試してみた。", native_definition: "SHOULD_IGNORE" },
                        { id: "k2", example: "SHOULD_IGNORE_EXAMPLE", native_definition: "testar" },
                        { id: "hallucinated-id", example: "Ghost", native_definition: "Ghost" },
                      ],
                    }),
                  },
                },
              ],
            }),
            { status: 200, headers: { "Content-Type": "application/json" } }
          )
        )
      );

      const res = await generateKoreaderExamplesBatchWithAi([
        { id: "k1", word: "試す", bcp47: "ja", definition: "to try", needsExample: true, needsNativeDefinition: false },
        { id: "k2", word: "試す", bcp47: "ja", definition: "to try", needsExample: false, needsNativeDefinition: true },
      ]);

      expect(Array.from(res.keys())).toEqual(["k1", "k2"]);
      expect(res.get("k1")).toEqual({ example: "試してみた。" });
      expect(res.get("k2")).toEqual({ nativeDefinition: "testar" });
      expect(res.has("hallucinated-id")).toBe(false);
    });

    it("enforces Défi lesson vocabPrep exclusion in isUnitUnlocked for sprint and maintenance states", () => {
      const defiAllVocabPrep = {
        defiUnlockedLessons: { "defi-3-1": [0] },
        defiVocabPrepLessons: { "defi-3-1": [0] },
      };
      expect(isUnitUnlocked({ "defi-3-1": "sprint" }, "defi-3-1", defiAllVocabPrep)).toBe(false);
      expect(isUnitUnlocked({ "defi-3-1": "maintenance" }, "defi-3-1", defiAllVocabPrep)).toBe(false);
      expect(
        isUnitUnlocked(
          { "defi-3-1": "sprint" },
          "defi-3-1",
          {
            defiUnlockedLessons: { "defi-3-1": [0, 1] },
            defiVocabPrepLessons: { "defi-3-1": [0] },
          }
        )
      ).toBe(true);
      expect(isUnitUnlocked({ "defi-3-1": "locked" }, "defi-3-1", defiAllVocabPrep)).toBe(false);
    });

    it("passes IME isComposing || keyCode === 229 to wouldKeystrokeOverflow in useInputLimitWarning", () => {
      const hookSrc = readSrc("src/hooks/useInputLimitWarning.ts");
      expect(hookSrc).toContain("isComposing: e.nativeEvent.isComposing || e.keyCode === 229");
    });
  });

  describe("Track 7: ChatPracticePanel FR clitic heuristics, custom-videos language detection, and reading-helpers", () => {
    it("preserves coordinated clauses and excludes prepositional/non-initial ça/cela in ChatPracticePanel", () => {
      const chatSrc = readSrc("src/components/essays/ChatPracticePanel.tsx");
      expect(chatSrc).toContain("si|dont|où|et|ou|ni");
      expect(chatSrc).toContain("eux|elles|ça|cela");
      expect(chatSrc).toContain("effectiveFrSubjMatches");
      expect(chatSrc).not.toContain("(?:qu|lorsqu|puisqu|quoiqu)['’]|\\b(?:que|quand|lorsque|puisque|quoique|comme|mais|et|ou)");
    });

    it("handles Portuguese titles with á/í/ó/ú or PT words and Unicode boundaries in inferWatchVideoLanguage", () => {
      expect(inferWatchVideoLanguage({ title: "Café em Tóquio" })).toBe("JP");
      expect(inferWatchVideoLanguage({ title: "Médico português em Tóquio" })).toBe("JP");
      expect(inferWatchVideoLanguage({ title: "Como aprender japonês" })).toBe("JP");
      expect(inferWatchVideoLanguage({ title: "Viagem de ônibus pelo Japão" })).toBe("JP");
      expect(inferWatchVideoLanguage({ title: "Francês básico para iniciantes" })).toBe("FR");
      expect(inferWatchVideoLanguage({ title: "L'élève très curieux à Paris" })).toBe("FR");
      expect(inferWatchVideoLanguage({ title: "Bonjour tout le monde" })).toBe("FR");
    });

    it("recognizes le/du/au/les/des summer determiners in isFrenchEtePastParticiple", () => {
      expect(isFrenchEtePastParticiple("été", "Nous avons passé le bel été à Nice.")).toBe(false);
      expect(isFrenchEtePastParticiple("été", "Ils ont parlé du dernier été.")).toBe(false);
      expect(isFrenchEtePastParticiple("été", "Nous avons pensé au prochain été.")).toBe(false);
      expect(isFrenchEtePastParticiple("été", "Elle a aimé les étés chauds.", "Elle a aimé les ")).toBe(false);
      expect(isFrenchEtePastParticiple("été", "Ils ont passé des étés doux.", "Ils ont passé des ")).toBe(false);
      expect(isFrenchEtePastParticiple("été", "J'ai déjà été à Paris.")).toBe(true);
    });

    it("segments kana runs, -がる compound verbs, 〜てしまう conditional/volitional, and kanji/detached つけ inflections", () => {
      // Kana-run merges (progressive って+いる/いた, negative past なか+っ+た, ら+ない/ず, honorifics protected)
      expect(words("おどろかなかった。")).toEqual(["おどろかなかった"]);
      expect(words("おどろかない。")).toEqual(["おどろかない"]);
      expect(words("あつまっている。")).toEqual(["あつまっている"]);
      expect(words("あつまっていた。")).toEqual(["あつまっていた"]);
      expect(words("あつまっていなかった。")).toEqual(["あつまっていなかった"]);
      expect(words("あそんでいた。")).toEqual(["あそんでいた"]);
      expect(words("あそんでいる。")).toEqual(["あそんでいる"]);
      expect(words("あそんでいなかった。")).toEqual(["あそんでいなかった"]);
      expect(words("あそんでいます。")).toEqual(["あそんでいます"]);
      expect(words("おちていた。")).toEqual(["おちていた"]);
      expect(words("おちていなかった。")).toEqual(["おちていなかった"]);
      expect(words("わからない。")).toEqual(["わからない"]);
      expect(words("わからなかった。")).toEqual(["わからなかった"]);
      expect(words("たなかさんだ。")).not.toContain("たなかさんだ");

      // -がる / -がり compound stems via JP_GA_TTE_STEM_RE
      expect(words("立ち上がる。")).toEqual(["立ち上がる"]);
      expect(words("立ち上がります。")).toEqual(["立ち上がります"]);
      expect(words("立ち上がらせた。")).toEqual(["立ち上がらせた"]);

      // 〜てしまう conditional / volitional / polite negative / hortative (kanji + detached hiragana)
      expect(words("食べてしまえば。")).toEqual(["食べてしまえば"]);
      expect(words("忘れてしまえば。")).toEqual(["忘れてしまえば"]);
      expect(words("食べてしまおう。")).toEqual(["食べてしまおう"]);
      expect(words("おちてしまえば。")).toEqual(["おちて"]);
      expect(words("おちてしまおう。")).toEqual(["おちて"]);
      expect(words("おちてしまいましょう。")).toEqual(["おちて"]);
      expect(words("おちてしまいませんでした。")).toEqual(["おちて"]);

      // Kanji [見気思受付傷] + つけ causative
      expect(words("見つけさせる。")).toEqual(["見つけさせる"]);
      expect(words("見つけさせた。")).toEqual(["見つけさせた"]);
      expect(words("見つけさせない。")).toEqual(["見つけさせない"]);
      expect(words("見つけさせられた。")).toEqual(["見つけさせられた"]);
      expect(words("傷つけさせる。")).toEqual(["傷つけさせる"]);
      expect(words("傷つけさせられた。")).toEqual(["傷つけさせられた"]);

      // Detached つけ negative past, progressive, passive, causative, conditional, polite past neg
      expect(words("気をつけなかった。")).toEqual(["気", "つけなかった"]);
      expect(words("気をつけなかったんです。")).toEqual(["気", "つけなかったんです"]);
      expect(words("気をつけられた。")).toEqual(["気", "つけられた"]);
      expect(words("気をつけられない。")).toEqual(["気", "つけられない"]);
      expect(words("気をつけられなかった。")).toEqual(["気", "つけられなかった"]);
      expect(words("気をつけられます。")).toEqual(["気", "つけられます"]);
      expect(words("気をつけている。")).toEqual(["気", "つけている"]);
      expect(words("気をつけていた。")).toEqual(["気", "つけていた"]);
      expect(words("気をつけていなかった。")).toEqual(["気", "つけていなかった"]);
      expect(words("気をつけさせる。")).toEqual(["気", "つけさせる"]);
      expect(words("気をつけさせた。")).toEqual(["気", "つけさせた"]);
      expect(words("気をつけさせられた。")).toEqual(["気", "つけさせられた"]);
      expect(words("気をつけなければ。")).toEqual(["気", "つけなければ"]);
      expect(words("気をつけませんでした。")).toEqual(["気", "つけませんでした"]);
    });
  });

  describe("Track 8: LessonPracticeDeck input limit warning lifecycle", () => {
    it("notifies romaji finalization before blank early return, clears on all reveal paths, and hides warning while revealed", () => {
      const src = readSrc("src/components/lessons/LessonPracticeDeck.tsx");
      const updateIdx = src.indexOf(
        "if (finalInput !== textInput) {\n      setTextInput(finalInput);\n      answerLimitWarning.notifyValueLength(finalInput.length);\n    }"
      );
      const blankCheckIdx = src.indexOf("const isBlank = !finalInput.trim();");
      expect(updateIdx).toBeGreaterThan(-1);
      expect(blankCheckIdx).toBeGreaterThan(updateIdx);
      const clearBeforeReveal = src.match(/answerLimitWarning\.clear\(\);\n\s+setRevealed\(true\);/g) ?? [];
      expect(clearBeforeReveal.length).toBeGreaterThanOrEqual(3);
      expect(src).toContain("{!revealed && answerLimitWarning.reason && (");
    });
  });
});
