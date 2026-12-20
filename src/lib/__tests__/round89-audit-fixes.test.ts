import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { detectCustomChatLanguage } from "@/components/essays/ChatPracticePanel";
import { checkClozeAnswer } from "@/lib/formation-drill";
import { annotateJapaneseText } from "@/lib/furigana";
import {
  getFrenchHomographCacheScope,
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

describe("Round 89 audit fixes (Tracks 1, 2, 3, and 7)", () => {
  describe("Track 1: StudyStream stops stale audio on resetLocalCard", () => {
    it("invokes stopAllAudio inside resetLocalCard so back/skip/undo/reset never leak card audio", () => {
      const src = readSrc("src/components/study/StudyStream.tsx");
      const resetIdx = src.indexOf("const resetLocalCard =");
      expect(resetIdx).toBeGreaterThan(-1);
      const resetSlice = src.slice(resetIdx, resetIdx + 500);
      expect(resetSlice).toContain("stopAllAudio();");
    });
  });

  describe("Track 3: Dev timer purity, cross-tab reconciliation, unconditional 60m guard, and cloud sync deference", () => {
    it("keeps isStudyCurrentlyEngaged pure, handles lapsed devAutoPaused in monitor microtask, and guards onDevActivity on cloudSyncReady", () => {
      const trackerSrc = readSrc("src/components/ActiveStudyTimeTracker.tsx");
      const isEngagedIdx = trackerSrc.indexOf("const isStudyCurrentlyEngaged =");
      expect(isEngagedIdx).toBeGreaterThan(-1);
      const isEngagedSlice = trackerSrc.slice(isEngagedIdx, isEngagedIdx + 450);
      expect(isEngagedSlice).not.toContain("studyEngagedRef.current = false");
      expect(trackerSrc).toContain("} else if (devAutoPausedRef.current) {");
      expect(trackerSrc).toContain("expireDevRef.current(uid, { force: true });");
      const onDevActivityIdx = trackerSrc.indexOf("const onDevActivity =");
      expect(onDevActivityIdx).toBeGreaterThan(-1);
      const onDevActivitySlice = trackerSrc.slice(onDevActivityIdx, onDevActivityIdx + 300);
      expect(onDevActivitySlice).toContain(
        "if (prevCloudUserIdRef.current && !cloudSyncReadyRef.current) return;"
      );
    });

    it("protects cross-tab localStorage, enforces unconditional 60m expiry, and defers all Dev mutators to cloud sync", () => {
      const providerSrc = readSrc("src/context/NookProvider.tsx");
      expect(providerSrc).toContain("const skipNextLocalPersistRef = useRef(false);");
      expect(providerSrc).toContain("const tabLocalStorageStaleRef = useRef(false);");
      expect(providerSrc).toContain('window.addEventListener("storage", onStorage);');
      expect(providerSrc).toContain(
        "tabLocalStorageStaleRef.current &&\n        stateRef.current === lastLocalSyncStateRef.current"
      );
      expect(providerSrc).toContain("const reconcileDevTimerFromLocalStorage = useCallback(");
      expect(providerSrc).toContain("const persistDevTimerPatchToLocalStorage = useCallback(");
      expect(providerSrc).toContain("const shouldDeferDevToCloudSync = useCallback(");
      expect(providerSrc).toContain("if (!localDevStartedAt) {");
      expect(providerSrc).toContain("if (rawElapsedSec <= DEV_AWAY_TIMEOUT_SECONDS) return;");
      expect(providerSrc).not.toContain("if (!options?.force && rawElapsedSec <= DEV_AWAY_TIMEOUT_SECONDS)");
      expect(providerSrc).not.toContain("if (!options?.force && activeUser)");
    });
  });

  describe("Track 2: FR/JP Cloze diagnostics, bidirectional JP numerals, and furigana coverage", () => {
    it("avoids false FR infinitive, reflexive, compound-auxiliary, and stem-s agreement hints", () => {
      // Non-verb baseVerb entries (hier, boulanger, noun/adj annotations, -ère words)
      expect(
        checkClozeAnswer({
          userInput: "hier",
          acceptedAnswers: ["la veille"],
          language: "FR",
          baseVerb: "hier",
        }).mistakeHint
      ).toBeUndefined();
      expect(
        checkClozeAnswer({
          userInput: "boulanger",
          acceptedAnswers: ["boulangère"],
          language: "FR",
          baseVerb: "boulanger (féminin)",
        }).mistakeHint
      ).toBeUndefined();
      expect(
        checkClozeAnswer({
          userInput: "mère",
          acceptedAnswers: ["sa mère"],
          language: "FR",
          baseVerb: "mère",
        }).mistakeHint
      ).toBeUndefined();

      // Infinitif passé must not say "Conjugate the verb instead of leaving it in the infinitive"
      expect(
        checkClozeAnswer({
          userInput: "finir",
          before: "Après ",
          after: " son travail, il est parti.",
          acceptedAnswers: ["avoir fini"],
          language: "FR",
          baseVerb: "finir",
        }).mistakeHint
      ).toBeUndefined();

      // Elided beforeLastWord ("m'") must not trigger false reflexive hint
      expect(
        checkClozeAnswer({
          userInput: "m'a parlé",
          before: "Elle m'",
          after: " de ce film.",
          acceptedAnswers: ["a parlé"],
          language: "FR",
          baseVerb: "parler",
        }).mistakeHint
      ).toBeUndefined();
      expect(
        checkClozeAnswer({
          userInput: "m'aides",
          before: "Tu m'",
          after: " beaucoup.",
          acceptedAnswers: ["aides"],
          language: "FR",
          baseVerb: "aider",
        }).mistakeHint
      ).toBeUndefined();

      // être / avoir predicates must not trigger false auxiliary hints
      expect(
        checkClozeAnswer({
          userInput: "a grand",
          acceptedAnswers: ["est grand"],
          language: "FR",
          baseVerb: "être",
        }).mistakeHint
      ).toBeUndefined();
      expect(
        checkClozeAnswer({
          userInput: "est sommeil",
          acceptedAnswers: ["a sommeil"],
          language: "FR",
          baseVerb: "avoir",
        }).mistakeHint
      ).toBeUndefined();
      expect(
        checkClozeAnswer({
          userInput: "est un",
          acceptedAnswers: ["a un"],
          language: "FR",
          baseVerb: "avoir",
        }).mistakeHint
      ).toBeUndefined();
      // True compound tenses of être / avoir still diagnose wrong auxiliary
      expect(
        checkClozeAnswer({
          userInput: "suis été",
          acceptedAnswers: ["ai été"],
          language: "FR",
          baseVerb: "être",
        }).mistakeHint?.en
      ).toMatch(/Use avoir as the auxiliary/);

      // Dropped stem-s participles (mie/prie vs mis/pris) must not trigger agreement hints
      expect(
        checkClozeAnswer({
          userInput: "a mie",
          acceptedAnswers: ["a mis"],
          language: "FR",
          baseVerb: "mettre",
        }).mistakeHint
      ).toBeUndefined();
      expect(
        checkClozeAnswer({
          userInput: "a prie",
          acceptedAnswers: ["a pris"],
          language: "FR",
          baseVerb: "prendre",
        }).mistakeHint
      ).toBeUndefined();
      // Valid stem-s agreement variants (prise/prises vs pris) still fire
      expect(
        checkClozeAnswer({
          userInput: "a prise",
          acceptedAnswers: ["a pris"],
          language: "FR",
          baseVerb: "prendre",
        }).mistakeHint?.en
      ).toMatch(/past participle agreement/i);
    });

    it("excludes ましょう/でしょう/だろう and (N)/(な) from JP dict-form baseVerb hints and folds Arabic digits against kanji-numeral cards", () => {
      expect(
        checkClozeAnswer({
          userInput: "行きましょう",
          acceptedAnswers: ["行こう", "いこう"],
          language: "JP",
          baseVerb: "行きましょう",
        }).mistakeHint
      ).toBeUndefined();
      expect(
        checkClozeAnswer({
          userInput: "一つ",
          acceptedAnswers: ["ひとつも", "一つも"],
          language: "JP",
          baseVerb: "一つ (N) + も",
        }).mistakeHint
      ).toBeUndefined();

      // Bidirectional JP numeral folding: Arabic digits against kanji-numeral accepted answers
      const arabicToKanjiCases: Array<[string, string]> = [
        ["5日間も休めます", "五日間も休めます"],
        ["5日間もやすめます", "五日間も休めます"],
        ["1週間に2回", "一週間に二回"],
        ["2時にいきます", "二時に行きます"],
        ["2度と", "二度と"],
        ["1回も", "一回も"],
        ["10回", "十回"],
        ["3人", "三人"],
        ["2枚", "二枚"],
        ["3冊", "三冊"],
        ["1時間半", "一時間半"],
      ];
      for (const [userInput, accepted] of arabicToKanjiCases) {
        expect(
          checkClozeAnswer({
            userInput,
            acceptedAnswers: [accepted],
            language: "JP",
          }).passed
        ).toBe(true);
      }
    });

    it("blocks 分から/後ほど after digit counters and annotates missing hour, Counter Cloze, and MNN words", () => {
      expect(fmt("3日分から")).not.toContain("分から[わから]");
      expect(fmt("3日後ほど")).not.toContain("後ほど[のちほど]");
      expect(fmt("一時間半")).toBe("一時間半[いちじかんはん]");
      expect(fmt("二時間前")).toBe("二時間前[にじかんまえ]");
      expect(fmt("数時間")).toBe("数時間[すうじかん]");
      expect(fmt("3時間前")).toBe("3時間前[じかんまえ]");
      expect(fmt("みそ汁")).toBe("みそ汁[しる]");
      expect(fmt("洗濯機")).toBe("洗濯機[せんたくき]");
      expect(fmt("子犬")).toBe("子犬[こいぬ]");
      expect(fmt("虫")).toBe("虫[むし]");
      expect(fmt("長靴")).toBe("長靴[ながぐつ]");
      expect(fmt("運動靴")).toBe("運動靴[うんどうぐつ]");
      expect(fmt("制服")).toBe("制服[せいふく]");
      expect(fmt("水着")).toBe("水着[みずぎ]");
      expect(fmt("浴衣")).toBe("浴衣[ゆかた]");
      expect(fmt("二枚")).toBe("二枚[にまい]");
      expect(fmt("三枚")).toBe("三枚[さんまい]");
      expect(fmt("十五分")).toBe("十五分[じゅうごふん]");
      expect(fmt("皿")).toBe("皿[さら]");
      expect(fmt("今日中")).toBe("今日中[きょうじゅう]");
      expect(fmt("営業部")).toBe("営業部[えいぎょうぶ]");
      expect(fmt("一年中")).toBe("一年中[いちねんじゅう]");
    });
  });

  describe("Track 7: JP reading segmentation, FR homograph scope, and Chat custom-topic & clitic detection", () => {
    it("splits たよ/たね verb endings without breaking たね noun phrases, handles family diminutives, counter 回す, and hiragana たかった", () => {
      expect(words("食べていたよ")).toEqual(["食べていた"]);
      expect(words("見ていたね")).toEqual(["見ていた"]);
      expect(words("駅に着いたよ")).toEqual(["駅", "着いた"]);
      expect(words("風がふいていたよ")).toEqual(["風", "ふいていた"]);
      expect(words("小さいたね")).toEqual(["小さい", "たね"]);

      expect(words("おとうちゃんと")).toEqual(["おとうちゃん"]);
      expect(words("あかちゃんと")).toEqual(["あかちゃん"]);
      expect(words("おにいちゃんと")).toEqual(["おにいちゃん"]);
      expect(words("おばあちゃんと")).toEqual(["おばあちゃん"]);
      expect(words("おじいちゃんと")).toEqual(["おじいちゃん"]);
      expect(words("昨日おかあちゃんと話した")).toEqual([
        "昨日",
        "おかあちゃん",
        "話した",
      ]);

      expect(words("3回すれば")).toEqual(["回"]);

      expect(words("いきたかった")).toEqual(["いきたかった"]);
      expect(words("のみたかった")).toEqual(["のみたかった"]);
      expect(words("よみたかった")).toEqual(["よみたかった"]);
      expect(words("はなしたかった")).toEqual(["はなしたかった"]);
      expect(words("かいたかった")).toEqual(["かいたかった"]);
      expect(words("つくりたかった")).toEqual(["つくりたかった"]);
      expect(words("あいたかった")).toEqual(["あいたかった"]);
      expect(words("おきたかった")).toEqual(["おきたかった"]);
      expect(words("やすみたかった")).toEqual(["やすみたかった"]);
    });

    it("scopes ça/cela as verb-introducing pronouns in getFrenchHomographCacheScope", () => {
      expect(getFrenchHomographCacheScope("marche", "Ça ")).toBe("verb:ça");
      expect(getFrenchHomographCacheScope("compte", "Cela ")).toBe("verb:cela");
    });

    it("avoids PT/EN false FR detection in detectCustomChatLanguage and tightens FR reflexive/object-clitic context", () => {
      // PT "une", Brazilian state "CE", and EN weekday "Mon, Tue" must fall back to JP
      expect(detectCustomChatLanguage("A música que une as pessoas", "JP")).toBe("JP");
      expect(detectCustomChatLanguage("A arte que une gerações", "JP")).toBe("JP");
      expect(detectCustomChatLanguage("Fortaleza, CE", "JP")).toBe("JP");
      expect(detectCustomChatLanguage("Mon, Tue schedule", "JP")).toBe("JP");
      expect(detectCustomChatLanguage("Mon to Fri routine", "JP")).toBe("JP");
      // Genuine FR still detects FR
      expect(detectCustomChatLanguage("Une journée à Paris", "JP")).toBe("FR");
      expect(detectCustomChatLanguage("Ce film au cinéma", "JP")).toBe("FR");
      expect(detectCustomChatLanguage("Mon voyage à Lyon", "JP")).toBe("FR");

      // ChatPracticePanel source checks for FR modal expansion, clause splitting, and infinitive vs imperative reflexive context
      const chatSrc = readSrc("src/components/essays/ChatPracticePanel.tsx");
      expect(chatSrc).toContain("devriez");
      expect(chatSrc).toContain("pourriez");
      expect(chatSrc).toContain("voudriez");
      expect(chatSrc).toContain("isFrPrepOrNegInfinitive");
      expect(chatSrc).toContain("isFrTeImperative");
      expect(chatSrc).toContain("quand|lorsque|puisque");
    });
  });
});
