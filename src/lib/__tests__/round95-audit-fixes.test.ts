import fs from "node:fs";
import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CURRICULUM_UNITS } from "@/data/curriculum-seed";
import { getActiveUnitIdForLanguage } from "@/lib/curriculum-context";
import { inferWatchVideoLanguage } from "@/lib/custom-videos";
import { checkClozeAnswer } from "@/lib/formation-drill";
import { annotateJapaneseParts, annotateJapaneseText } from "@/lib/furigana";
import {
  getFrenchHomographCacheScope,
  isFrenchEtePastParticiple,
  segmentJpPlainTappableWords,
} from "@/lib/reading-helpers";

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

describe("Round 95 audit fixes (Tracks 1, 2, 3, 6, and 7; Tracks 4, 5, 8 untouched)", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  describe("Track 1: ExtraCardsPage and WeakSpotsPage initial cloudSyncReady loading gates", () => {
    it("waits for cloudSyncReady and aiStatusLoaded on ExtraCardsPage and cloudSyncReady on WeakSpotsPage", () => {
      const extraSrc = readSrc("src/app/extra-cards/page.tsx");
      const extraIdx = extraSrc.indexOf("const awaitingExtraSources =");
      expect(extraIdx).toBeGreaterThan(-1);
      const extraSnippet = extraSrc.slice(extraIdx, extraIdx + 360);
      expect(extraSnippet).toContain("!cloudSyncReady");
      expect(extraSnippet).toContain("!aiStatusLoaded");
      expect(extraSrc).toContain(
        "if (!hydrated || (!hasLocalCache && !cloudSyncReady) || awaitingExtraSources)"
      );

      const weakSrc = readSrc("src/app/weak-spots/page.tsx");
      expect(weakSrc).toContain(
        "(!drillSession &&\n      filteredWeakSpots.length === 0 &&\n      (!cloudSyncReady || (!aiStatusLoaded && !aiAllowed)))"
      );
    });
  });

  describe("Track 2: formation-drill.ts and furigana.ts inline ruby, counters, and FR mistake diagnosis", () => {
    it("preserves explicit inline ruby overrides on 十分 and folds inline-ruby counters cleanly", () => {
      // Explicit 十分[じゅうぶん] / 十[じゅう]分[ぶん] must NEVER fold to 10分
      expect(
        checkClozeAnswer({
          language: "JP",
          acceptedAnswers: ["十分[じゅうぶん]"],
          after: "ほど",
          userInput: "10分",
        }).passed
      ).toBe(false);
      expect(
        checkClozeAnswer({
          language: "JP",
          acceptedAnswers: ["あと十分[じゅうぶん]"],
          userInput: "あと10分",
        }).passed
      ).toBe(false);
      expect(
        checkClozeAnswer({
          language: "JP",
          acceptedAnswers: ["十分[じゅうぶん]"],
          after: "間",
          userInput: "10分",
        }).passed
      ).toBe(false);
      expect(
        checkClozeAnswer({
          language: "JP",
          acceptedAnswers: ["十[じゅう]分[ぶん]"],
          after: "ほど",
          userInput: "10分",
        }).passed
      ).toBe(false);

      // Explicit 十分[じゅっぷん] / 十[じゅっ]分[ぷん] DOES fold to 10分 / 10ぷん
      expect(
        checkClozeAnswer({
          language: "JP",
          acceptedAnswers: ["十分[じゅっぷん]"],
          userInput: "10分",
        }).passed
      ).toBe(true);
      expect(
        checkClozeAnswer({
          language: "JP",
          acceptedAnswers: ["十[じゅっ]分[ぷん]"],
          userInput: "10分",
        }).passed
      ).toBe(true);
      expect(
        checkClozeAnswer({
          language: "JP",
          acceptedAnswers: ["十[じゅっ]分[ぷん]"],
          userInput: "10ぷん",
        }).passed
      ).toBe(true);

      // Whole-compound and per-kanji inline ruby counter folding
      expect(
        checkClozeAnswer({
          language: "JP",
          acceptedAnswers: ["三冊[さんさつ]買[か]いました"],
          userInput: "3冊かいました",
        }).passed
      ).toBe(true);
      expect(
        checkClozeAnswer({
          language: "JP",
          acceptedAnswers: ["三回[さんかい]行[い]った"],
          userInput: "3回いった",
        }).passed
      ).toBe(true);
      expect(
        checkClozeAnswer({
          language: "JP",
          acceptedAnswers: ["一日[いちにち]休[やす]んだ"],
          userInput: "1日やすんだ",
        }).passed
      ).toBe(true);
      expect(
        checkClozeAnswer({
          language: "JP",
          acceptedAnswers: ["二階[にかい]建[だ]て"],
          userInput: "2階だて",
        }).passed
      ).toBe(true);
      expect(
        checkClozeAnswer({
          language: "JP",
          acceptedAnswers: ["三階建[さんがいだ]て"],
          userInput: "3がいだて",
        }).passed
      ).toBe(true);
      expect(
        checkClozeAnswer({
          language: "JP",
          acceptedAnswers: ["三階建[さんがいだ]て"],
          userInput: "3階だて",
        }).passed
      ).toBe(true);
      expect(
        checkClozeAnswer({
          language: "JP",
          acceptedAnswers: ["三人掛[さんにんが]け"],
          userInput: "3にんがけ",
        }).passed
      ).toBe(true);
      expect(
        checkClozeAnswer({
          language: "JP",
          acceptedAnswers: ["三人掛[さんにんが]け"],
          userInput: "3人がけ",
        }).passed
      ).toBe(true);
      expect(
        checkClozeAnswer({
          language: "JP",
          acceptedAnswers: ["三[さん]冊[さつ]"],
          userInput: "3さつ",
        }).passed
      ).toBe(true);
      expect(
        checkClozeAnswer({
          language: "JP",
          acceptedAnswers: ["三[さん]冊[さつ]買[か]った"],
          userInput: "3冊かった",
        }).passed
      ).toBe(true);
      expect(
        checkClozeAnswer({
          language: "JP",
          acceptedAnswers: ["二[に]時間[じかん]前[まえ]"],
          userInput: "2じかんまえ",
        }).passed
      ).toBe(true);
      expect(
        checkClozeAnswer({
          language: "JP",
          acceptedAnswers: ["三[さん]か月[かげつ]前[まえ]"],
          userInput: "3かげつまえ",
        }).passed
      ).toBe(true);
    });

    it("extracts contextual readings for bound numeral/counter blanks without bogus leading っ/ん", () => {
      expect(
        checkClozeAnswer({ language: "JP", before: "三", acceptedAnswers: ["日"], userInput: "か" }).passed
      ).toBe(true);
      expect(
        checkClozeAnswer({ language: "JP", before: "三", acceptedAnswers: ["日"], userInput: "っか" }).passed
      ).toBe(false);
      expect(
        checkClozeAnswer({
          language: "JP",
          before: "何",
          acceptedAnswers: ["階"],
          after: "ですか",
          userInput: "がい",
        }).passed
      ).toBe(true);
      expect(
        checkClozeAnswer({
          language: "JP",
          before: "何",
          acceptedAnswers: ["階"],
          after: "ですか",
          userInput: "かい",
        }).passed
      ).toBe(false);
      expect(
        checkClozeAnswer({
          language: "JP",
          before: "何",
          acceptedAnswers: ["本"],
          after: "ありますか",
          userInput: "ぼん",
        }).passed
      ).toBe(true);
      expect(
        checkClozeAnswer({
          language: "JP",
          before: "何",
          acceptedAnswers: ["本"],
          after: "ありますか",
          userInput: "ほん",
        }).passed
      ).toBe(false);
      expect(
        checkClozeAnswer({ language: "JP", before: "四", acceptedAnswers: ["人"], userInput: "にん" }).passed
      ).toBe(true);
      expect(
        checkClozeAnswer({ language: "JP", before: "六", acceptedAnswers: ["分"], userInput: "ぷん" }).passed
      ).toBe(true);
      expect(
        checkClozeAnswer({
          language: "JP",
          before: "",
          acceptedAnswers: ["何"],
          after: "時ですか",
          userInput: "なん",
        }).passed
      ).toBe(true);
      expect(
        checkClozeAnswer({
          language: "JP",
          before: "",
          acceptedAnswers: ["何"],
          after: "時ですか",
          userInput: "なに",
        }).passed
      ).toBe(false);
      expect(
        checkClozeAnswer({
          language: "JP",
          before: "",
          acceptedAnswers: ["四"],
          after: "時です",
          userInput: "よ",
        }).passed
      ).toBe(true);
      expect(
        checkClozeAnswer({
          language: "JP",
          before: "",
          acceptedAnswers: ["四"],
          after: "時です",
          userInput: "し",
        }).passed
      ).toBe(false);
    });

    it("supports 〜分 (ぶん) compound counters, hiragana 十分間にあう, uncovered inline-ruby slices, and 半/六-十 furigana boundaries", () => {
      // 〜分 (ぶん) compound counters in formation-drill
      expect(
        checkClozeAnswer({ language: "JP", acceptedAnswers: ["2時間分"], userInput: "2じかんぶん" }).passed
      ).toBe(true);
      expect(
        checkClozeAnswer({ language: "JP", acceptedAnswers: ["二時間分"], userInput: "2じかんぶん" }).passed
      ).toBe(true);
      expect(
        checkClozeAnswer({ language: "JP", acceptedAnswers: ["2時間半分"], userInput: "2じかんはんぶん" }).passed
      ).toBe(true);
      expect(
        checkClozeAnswer({ language: "JP", acceptedAnswers: ["2週間分"], userInput: "2しゅうかんぶん" }).passed
      ).toBe(true);
      expect(
        checkClozeAnswer({ language: "JP", acceptedAnswers: ["2年間分"], userInput: "2ねんかんぶん" }).passed
      ).toBe(true);
      expect(
        checkClozeAnswer({ language: "JP", acceptedAnswers: ["5分間分"], userInput: "5ふんかんぶん" }).passed
      ).toBe(true);
      expect(
        checkClozeAnswer({ language: "JP", acceptedAnswers: ["3か月分"], userInput: "3かげつぶん" }).passed
      ).toBe(true);
      expect(
        checkClozeAnswer({ language: "JP", acceptedAnswers: ["3か月間分"], userInput: "3かげつかんぶん" }).passed
      ).toBe(true);

      // Hiragana 十分間にあう
      expect(fmt("十分間にあう")).toBe("十分[じゅうぶん]間[ま]にあう");
      expect(
        checkClozeAnswer({ language: "JP", acceptedAnswers: ["十分間にあう"], userInput: "10分間にあう" }).passed
      ).toBe(false);

      // Uncovered slices beside explicit inline ruby keep furigana
      expect(
        annotateJapaneseParts(["毎月", "一日[いちにち]"], EMPTY_KANJI, true)
          .map((part) => (part.furigana ? `${part.text}[${part.furigana}]` : part.text))
          .join("")
      ).toBe("毎月[まいつき]一日[いちにち]");
      expect(fmt("日本[にっぽん]語")).toBe("日本[にっぽん]語[ご]");
      expect(
        checkClozeAnswer({ language: "JP", acceptedAnswers: ["日本[にっぽん]語"], userInput: "にっぽんご" }).passed
      ).toBe(true);
      expect(
        checkClozeAnswer({
          language: "JP",
          before: "毎月",
          acceptedAnswers: ["一日[いちにち]"],
          userInput: "まいつきいちにち",
        }).passed
      ).toBe(true);

      // 半 duration boundaries & 六-十 階建て / 人掛け in furigana.ts
      expect(fmt("3か月半休む")).toContain("休[やす]む");
      expect(fmt("2週間半休む")).toContain("休[やす]む");
      expect(fmt("1年半前買う")).toContain("買[か]う");
      expect(fmt("1年半後戻る")).toContain("戻[もど]る");
      expect(fmt("2時間半前着く")).toContain("着[つ]く");
      expect(fmt("10時半前出る")).toContain("出[で]る");
      expect(fmt("2か月半前休む")).toContain("休[やす]む");
      expect(fmt("六階建て")).toBe("六階建[だ]て");
      expect(fmt("十階建て")).toBe("十階建[だ]て");
      expect(fmt("六人掛け")).toBe("六人掛[が]け");
      expect(fmt("十人掛け")).toBe("十人掛[が]け");
      expect(fmt("十階建て始める")).toBe("十階建[た]て始[はじ]める");
    });

    it("fixes FR d'elle/d'elles/d'eux, non-initial ça/cela, object-control/causative infinitives, and hyphenated frames", () => {
      // d'elle / d'elles and non-initial ça / cela
      expect(
        checkClozeAnswer({
          language: "FR",
          before: "Je parle d'elle sans",
          acceptedAnswers: ["écouter"],
          baseVerb: "écouter",
          userInput: "s'écouter",
        }).mistakeHint
      ).toBeUndefined();
      expect(
        checkClozeAnswer({
          language: "FR",
          before: "Tu n'as pas besoin d'elle pour",
          acceptedAnswers: ["partir"],
          baseVerb: "partir",
          userInput: "te partir",
        }).mistakeHint?.en
      ).toContain("does not take a reflexive pronoun");
      expect(
        checkClozeAnswer({
          language: "FR",
          before: "Je fais ça pour",
          acceptedAnswers: ["partir"],
          baseVerb: "partir",
          userInput: "se partir",
        }).mistakeHint
      ).toBeUndefined();
      expect(
        checkClozeAnswer({
          language: "FR",
          before: "Je fais ça pour",
          acceptedAnswers: ["partir"],
          baseVerb: "partir",
          userInput: "me partir",
        }).mistakeHint?.en
      ).toContain("does not take a reflexive pronoun");

      // Negated à NP de ne pas, direct-object control verbs, and causative/perception verbs
      expect(
        checkClozeAnswer({
          language: "FR",
          before: "Je demande à Marie de ne pas",
          acceptedAnswers: ["aider"],
          baseVerb: "aider",
          userInput: "m'aider",
        }).mistakeHint
      ).toBeUndefined();
      expect(
        checkClozeAnswer({
          language: "FR",
          before: "J'invite Pierre à",
          acceptedAnswers: ["accompagner"],
          baseVerb: "accompagner",
          userInput: "m'accompagner",
        }).mistakeHint
      ).toBeUndefined();
      expect(
        checkClozeAnswer({
          language: "FR",
          before: "Je prie Marie de",
          acceptedAnswers: ["aider"],
          baseVerb: "aider",
          userInput: "m'aider",
        }).mistakeHint
      ).toBeUndefined();
      expect(
        checkClozeAnswer({
          language: "FR",
          before: "Je te laisse",
          acceptedAnswers: ["aider"],
          baseVerb: "aider",
          userInput: "m'aider",
        }).mistakeHint
      ).toBeUndefined();

      // Hyphenated sentence frames strip cleanly
      expect(
        checkClozeAnswer({
          language: "FR",
          before: "",
          after: "-il ?",
          acceptedAnswers: ["mange"],
          baseVerb: "manger",
          userInput: "manger-il ?",
        }).mistakeHint?.en
      ).toContain("Conjugate the verb");
      expect(
        checkClozeAnswer({
          language: "FR",
          before: "",
          after: "-moi !",
          acceptedAnswers: ["écoutez"],
          baseVerb: "écouter",
          userInput: "écouter-moi !",
        }).mistakeHint?.en
      ).toContain("Conjugate the verb");
      expect(
        checkClozeAnswer({
          language: "FR",
          before: "Peut-",
          after: "",
          acceptedAnswers: ["il"],
          baseVerb: "aller",
          userInput: "Peut-aller",
        }).mistakeHint?.en
      ).toContain("Conjugate the verb");
    });
  });

  describe("Track 3: ActiveStudyTimeTracker hidden-tab tick anchor and NookProvider storage/ref safety", () => {
    it("guards visibilityState at the top of accrueElapsed before writing lastTickRef", () => {
      const src = readSrc("src/components/ActiveStudyTimeTracker.tsx");
      const fnIdx = src.indexOf("const accrueElapsed = (");
      expect(fnIdx).toBeGreaterThan(-1);
      const snippet = src.slice(fnIdx, fnIdx + 450);
      const visIdx = snippet.indexOf('if (requireVisible && document.visibilityState !== "visible") return;');
      const tickWriteIdx = snippet.indexOf("lastTickRef.current = t;");
      expect(visIdx).toBeGreaterThan(-1);
      expect(tickWriteIdx).toBeGreaterThan(visIdx);
    });

    it("clears devTimerStartedAt safely on null storage, skips blank reading/video writes on reset, and avoids passive ref rewinds", () => {
      const src = readSrc("src/context/NookProvider.tsx");
      // onStorage !event.newValue clears devTimerStartedAt with skipNextLocalPersistRef
      const onStorageIdx = src.indexOf("const onStorage = (event: StorageEvent) => {");
      const onStorageSnippet = src.slice(onStorageIdx, onStorageIdx + 950);
      expect(onStorageSnippet).toContain("devTimerStartedAt: null");
      expect(onStorageSnippet).toContain("skipLocalPersistStateRef.current = syncedState");

      // reconcileDevTimerFromLocalStorage treats !raw && tabLocalStorageStaleRef as stopped
      const recIdx = src.indexOf("const reconcileDevTimerFromLocalStorage = useCallback(");
      const recSnippet = src.slice(recIdx, recIdx + 1600);
      expect(recSnippet).toContain("if (tabLocalStorageStaleRef.current)");
      expect(recSnippet).toContain("return { stopped: true, runningSince, startMs };");

      // readingProgress/customReadings/customVideos skip refs + identity guards
      expect(src).toContain("skipReadingPersistStateRef");
      expect(src).toContain("skipCustomReadingsPersistStateRef");
      expect(src).toContain("skipCustomVideosPersistStateRef");
      expect(src).toContain("if (readingProgress !== readingProgressRef.current) return;");
      expect(src).toContain("if (customReadings !== customReadingsRef.current) return;");
      expect(src).toContain("if (customVideos !== customVideosRef.current) return;");

      // Passive ref-rewind effects removed
      expect(src).not.toContain("useEffect(() => {\n    cloudUserRef.current = cloudUser;");
      expect(src).not.toContain("useEffect(() => {\n    isAdminRef.current = isAdmin;");
    });
  });

  describe("Track 6: curriculum-context Défi vocabPrep active unit, AskDrawer limitWarning, and openrouter merge", () => {
    it("resolves Défi vocab-prep active unit consistently with isUnitUnlocked", () => {
      const defiOnlyVocabPrep = {
        defiUnlockedLessons: { "defi-3-1": [0] },
        defiVocabPrepLessons: { "defi-3-1": [0] },
      };
      expect(
        getActiveUnitIdForLanguage(CURRICULUM_UNITS, { "defi-3-1": "sprint" }, "FR", defiOnlyVocabPrep)
      ).toBe("defi-3-1");
      expect(
        getActiveUnitIdForLanguage(CURRICULUM_UNITS, { "defi-3-1": "maintenance" }, "FR", defiOnlyVocabPrep)
      ).toBe("defi-3-1");
      expect(
        getActiveUnitIdForLanguage(
          CURRICULUM_UNITS,
          { "defi-1-2": "vocab_prep", "defi-3-1": "vocab_prep" },
          "FR",
          { defiUnlockedLessons: { "defi-3-1": [] } }
        )
      ).toBe("defi-1-2");
    });

    it("clears and hides AskDrawer limitWarning during recording and history transitions", () => {
      const src = readSrc("src/components/AskDrawer.tsx");
      expect(src).toContain("{!recording && limitWarning.reason && (");
      const clearMatches = src.match(/clearLimitWarning\(\);/g) ?? [];
      expect(clearMatches.length).toBeGreaterThanOrEqual(6);
    });

    it("merges split duplicate IDs in generateKoreaderExamplesBatchWithAi instead of overwriting", async () => {
      process.env.OPENROUTER_API_KEY = "sk-or-test-key-round95-12345";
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
                        { id: "fr-1", example: "Un renard passe." },
                        { id: "fr-1", native_definition: "Mammifère carnivore." },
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
        {
          id: "fr-1",
          word: "renard",
          bcp47: "fr",
          definition: "fox",
          needsExample: true,
          needsNativeDefinition: true,
        },
      ]);
      expect(res.get("fr-1")).toEqual({
        example: "Un renard passe.",
        nativeDefinition: "Mammifère carnivore.",
      });
    });
  });

  describe("Track 7: ChatPracticePanel, custom-videos, and reading-helpers fixes", () => {
    it("narrows coordinated 3rd-person/ça subjects and excludes object-control infinitives in ChatPracticePanel", () => {
      const src = readSrc("src/components/essays/ChatPracticePanel.tsx");
      expect(src).toContain("coordTailHasThirdPersonCliticClause");
      expect(src).toContain("isFrObjControlInfinitive");
      expect(src).toContain("si|dont|où|et|ou|ni");
      expect(src).toContain("eux|elles|ça|cela");
      expect(src).toContain("effectiveFrSubjMatches");
    });

    it("handles French adverbial locutions before été in isFrenchEtePastParticiple and getFrenchHomographCacheScope", () => {
      expect(isFrenchEtePastParticiple("été", "Il n'a pas du tout été surpris.")).toBe(true);
      expect(getFrenchHomographCacheScope("été", "Il n'a pas du tout ")).toBe("aux");
      expect(isFrenchEtePastParticiple("été", "Elle n'a pas du tout été déçue.")).toBe(true);
      expect(isFrenchEtePastParticiple("été", "Il a au moins été honnête.")).toBe(true);
      expect(isFrenchEtePastParticiple("été", "Elle a au contraire été très gentille.")).toBe(true);
      expect(isFrenchEtePastParticiple("été", "Il a au début été timide.")).toBe(true);
      expect(isFrenchEtePastParticiple("été", "Il a le plus été aidé.")).toBe(true);
      expect(isFrenchEtePastParticiple("été", "Elle a le mieux été préparée.")).toBe(true);
      expect(isFrenchEtePastParticiple("été", "Il a un peu été déçu.")).toBe(true);
      // Summer noun determiners remain false
      expect(isFrenchEtePastParticiple("été", "Nous avons passé le plus bel été.")).toBe(false);
      expect(isFrenchEtePastParticiple("été", "Ils ont parlé du dernier été.")).toBe(false);
      expect(isFrenchEtePastParticiple("été", "Nous avons pensé au prochain été.")).toBe(false);
    });

    it("avoids false FR classification on English comment/pour and Portuguese mais in inferWatchVideoLanguage", () => {
      expect(inferWatchVideoLanguage({ title: "My comment on Tokyo street food" })).toBe("JP");
      expect(inferWatchVideoLanguage({ title: "Leave a comment about Japan" })).toBe("JP");
      expect(inferWatchVideoLanguage({ title: "How to write a great comment" })).toBeNull();
      expect(inferWatchVideoLanguage({ title: "Como estudar mais rápido" })).toBeNull();
      expect(inferWatchVideoLanguage({ title: "Os 5 hábitos mais simples para dormir" })).toBeNull();
      expect(inferWatchVideoLanguage({ title: "How to pour matcha tea" })).toBeNull();
      expect(inferWatchVideoLanguage({ title: "Comment apprendre le français" })).toBe("FR");
      expect(inferWatchVideoLanguage({ title: "Pour apprendre vite" })).toBe("FR");
    });

    it("fixes progressive past-neg filters, 〜てしまったり, detached つけ forms, kana-run neg-past/hearsay, and copula stops", () => {
      // Bug 4: progressive past-negative auxiliaries filtered out
      expect(words("あけていませんでした。")).toEqual(["あけ"]);
      expect(words("かけていませんでした。")).toEqual(["かけ"]);
      expect(words("もっていませんでした。")).toEqual([]);
      expect(words("よんでいませんでした。")).toEqual([]);
      expect(words("かえっていませんでした。")).toEqual(["かえって"]);

      // Bug 5: 〜てしまったり never leaks まったり
      expect(words("食べてしまったり。")).toEqual(["食べてしまったり"]);
      expect(words("飲んでしまったり。")).toEqual(["飲んでしまったり"]);
      expect(words("忘れてしまったり。")).toEqual(["忘れてしまったり"]);
      expect(words("おちてしまったり。")).toEqual(["おちて"]);
      expect(words("あそんでしまったり。")).toEqual(["あそんで"]);

      // Bug 6: detached つけ forms
      expect(words("気をつけさせられる。")).toEqual(["気", "つけさせられる"]);
      expect(words("気をつけさせよう。")).toEqual(["気", "つけさせよう"]);
      expect(words("気をつけよう。")).toEqual(["気", "つけよう"]);
      expect(words("気をつけさせれば。")).toEqual(["気", "つけさせれば"]);
      expect(words("気をつけられれば。")).toEqual(["気", "つけられれば"]);
      expect(words("気をつければ。")).toEqual(["気", "つければ"]);
      expect(words("気をつけず。")).toEqual(["気", "つけず"]);
      expect(words("気をつけずに。")).toEqual(["気", "つけず"]);
      expect(words("気をつけなくて。")).toEqual(["気", "つけなくて"]);

      // Bug 7: kana-run progressive/neg-past/hearsay/さずかった/noun-だ
      expect(words("およいでいなかった。")).toEqual(["およいでいなかった"]);
      expect(words("およいでいなかったんです。")).toEqual(["およいでいなかったんです"]);
      expect(words("おどろかなかったらしい。")).toEqual(["おどろかなかった", "らしい"]);
      expect(words("あつまらなかったらしい。")).toEqual(["あつまらなかった", "らしい"]);
      expect(words("あつまらなかったよ。")).toEqual(["あつまらなかった"]);
      expect(words("あつまらなかったね。")).toEqual(["あつまらなかった"]);
      expect(words("あそんでいなかったよ。")).toEqual(["あそんでいなかった"]);
      expect(words("あつまっていなかったよ。")).toEqual(["あつまっていなかった"]);
      expect(words("あそんでいなかったらしい。")).toEqual(["あそんでいなかった", "らしい"]);
      expect(words("あつまっていなかったらしい。")).toEqual(["あつまっていなかった", "らしい"]);
      expect(words("さずかった。")).toEqual(["さずかった"]);
      expect(words("おぼんだ。")).toEqual(["おぼん"]);
      expect(words("おぼんで。")).toEqual(["おぼん"]);
      expect(words("あつかいだ。")).toEqual(["あつかい"]);
      expect(words("あつかいで。")).toEqual(["あつかい"]);

      // Bug 8: kana-run copula stops (だ / だった / です)
      expect(words("おみせだ。")).toEqual(["おみせ"]);
      expect(words("あそびだ。")).toEqual(["あそび"]);
      expect(words("おゆだ。")).toEqual(["おゆ"]);
      expect(words("おさけだ。")).toEqual(["おさけ"]);
      expect(words("おみせだった。")).toEqual(["おみせ"]);
      expect(words("あそびだった。")).toEqual(["あそび"]);
      expect(words("おみせです。")).toEqual(["おみせ"]);
      expect(words("あそびです。")).toEqual(["あそび"]);
      expect(words("おゆです。")).toEqual(["おゆ"]);
      expect(words("おさけです。")).toEqual(["おさけ"]);
      // Preserves single-kana そだった
      expect(words("そだった。")).toEqual(["そだった"]);
    });
  });
});
