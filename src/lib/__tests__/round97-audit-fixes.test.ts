import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { inferWatchVideoLanguage } from "@/lib/custom-videos";
import { checkClozeAnswer } from "@/lib/formation-drill";
import { annotateJapaneseText } from "@/lib/furigana";
import {
  buildReadingWordLookup,
  getFrenchHomographCacheScope,
  segmentJpPlainTappableWords,
  tokenizeTextWithGlossary,
} from "@/lib/reading-helpers";
import { buildCurriculumVocabIndex, isWordInCurriculumIndex } from "@/lib/vocab-filter";
import type { StudyItem } from "@/types/nook";

const REPO_ROOT = process.cwd();
const EMPTY_KANJI = new Set<string>();

function readSrc(relPath: string): string {
  return fs.readFileSync(path.join(REPO_ROOT, relPath), "utf8");
}

function fmt(text: string): string {
  return annotateJapaneseText(text, EMPTY_KANJI, true)
    .map((part) => (part.furigana ? `${part.text}[${part.furigana}]` : part.text))
    .join("");
}

function words(text: string): string[] {
  return segmentJpPlainTappableWords(text).map((w) => w.text);
}

describe("Round 97 audit fixes (Tracks 1, 2, 3, and 7; Tracks 4, 5, 6, 8 untouched)", () => {
  describe("Track 1: StudyStream.tsx same-item variant transition resets", () => {
    it("freezes variant slot during pendingAdvance and keys prompt reset/draft clearing by item+variant+step", () => {
      const src = readSrc("src/components/study/StudyStream.tsx");
      expect(src).toContain("frozenVariantSlot?: number;");
      expect(src).toContain("frozenVariantSlot: liveVariantSlot,");
      expect(src).toContain("pendingAdvance.frozenVariantSlot ?? liveVariantSlot");
      expect(src).toContain("const currentPromptKey = currentItem");
      expect(src).toContain("const [trackedPromptKey, setTrackedPromptKey] = useState<string | null>");
      expect(src).toContain("if (trackedPromptKey !== currentPromptKey)");
      expect(src).toContain("const sameItemVariantChanged =");
      expect(src).toContain("clearStudyInputDraft(currentItem.id);");
    });
  });

  describe("Track 2: furigana.ts, formation-drill.ts, and vocab-filter.ts fixes", () => {
    it("Bug 1: rejects phonologically incompatible counter/rendaku uncovered slices beside explicit inline-ruby overrides", () => {
      expect(fmt("十[じゅっ]分")).not.toBe("十[じゅっ]分[ぶん]");
      expect(fmt("十[じゅう]分間")).not.toBe("十[じゅう]分間[ぷんかん]");
      expect(fmt("一[いち]人")).not.toBe("一[いち]人[り]");
      expect(fmt("三[さん]日")).not.toBe("三[さん]日[か]");
      expect(fmt("一[いち]杯")).not.toBe("一[いち]杯[ぱい]");
      expect(fmt("六[ろく]百円")).not.toBe("六[ろく]百円[ぴゃくえん]");
      expect(fmt("手[しゅ]紙")).not.toBe("手[しゅ]紙[がみ]");

      // Legitimate compound remainders remain intact
      expect(fmt("日本[にっぽん]人")).toBe("日本[にっぽん]人[じん]");
      expect(fmt("日本[にっぽん]語[ご]能力試験")).toBe("日本[にっぽん]語[ご]能力試験[のうりょくしけん]");
      expect(fmt("七[なな]時")).toBe("七[なな]時[じ]");
      expect(fmt("九[きゅう]時")).toBe("九[きゅう]時[じ]");
      expect(fmt("四[よん]人")).toBe("四[よん]人[にん]");
      expect(fmt("私[わたくし]達")).toBe("私[わたくし]達[たち]");
      expect(fmt("十[じっ]分間")).toBe("十[じっ]分間[ぷんかん]");
    });

    it("Bug 2: forbids leading っ/ん at interior kanji boundaries in resolveAnchoredGapFurigana", () => {
      expect(fmt("学[が]校")).not.toContain("校[っこう]");
      expect(fmt("切[き]符")).not.toContain("符[っぷ]");
      expect(fmt("結[け]婚")).not.toContain("婚[っこん]");
      expect(fmt("電[で]話")).not.toContain("話[んわ]");
      expect(fmt("新[し]聞")).not.toContain("聞[んぶん]");
      expect(fmt("漢[か]字")).not.toContain("字[んじ]");
      expect(fmt("満[ま]員")).not.toContain("員[んいん]");
      expect(fmt("新[し]入社員")).not.toContain("入社員[んにゅうしゃいん]");
    });

    it("Bug 3: keeps cross-part kanji runs intact without throwing or injecting spaces when adjacent to inline ruby", () => {
      expect(
        checkClozeAnswer({
          language: "JP",
          before: "斎藤",
          acceptedAnswers: ["家[うち]に行きます"],
          userInput: "斎藤家に行きます",
        }).passed
      ).toBe(true);
      expect(
        checkClozeAnswer({
          language: "JP",
          before: "横浜",
          acceptedAnswers: ["行[ゆ]きの電車"],
          userInput: "横浜行きの電車",
        }).passed
      ).toBe(true);
      expect(
        checkClozeAnswer({
          language: "JP",
          before: "斎藤先生",
          acceptedAnswers: ["行[ゆ]く予定です"],
          userInput: "斎藤先生行く予定です",
        }).passed
      ).toBe(true);
      expect(
        checkClozeAnswer({
          language: "JP",
          before: "斎藤",
          acceptedAnswers: ["三冊[さんさつ]買[か]った"],
          userInput: "斎藤3冊買った",
        }).passed
      ).toBe(true);
    });

    it("Bug 4 & Bug 5: sharpens FR reflexive/object-control mistake diagnostics and supports tout en gérondifs", () => {
      // Multi-word "tout en ..." gérondif should not trigger infinitive-conjugation mistakeHint
      expect(
        checkClozeAnswer({
          language: "FR",
          acceptedAnswers: ["tout en faisant attention"],
          baseVerb: "faire",
          userInput: "faire",
        }).mistakeHint
      ).toBeUndefined();

      // Subject-control "promettre à X de..." should still diagnose spurious reflexive on non-reflexive verb
      expect(
        checkClozeAnswer({
          language: "FR",
          before: "Je promets à Marie de",
          acceptedAnswers: ["partir"],
          baseVerb: "partir",
          userInput: "me partir",
        }).mistakeHint?.en
      ).toBe("This verb does not take a reflexive pronoun here.");

      // Purpose/prepositional infinitives ("pour", "sans", "avant de") keep subject control even after clitic objects
      expect(
        checkClozeAnswer({
          language: "FR",
          before: "Je t'appelle pour",
          acceptedAnswers: ["partir"],
          baseVerb: "partir",
          userInput: "me partir",
        }).mistakeHint?.en
      ).toBe("This verb does not take a reflexive pronoun here.");
      expect(
        checkClozeAnswer({
          language: "FR",
          before: "Je t'appelle avant de",
          acceptedAnswers: ["partir"],
          baseVerb: "partir",
          userInput: "me partir",
        }).mistakeHint?.en
      ).toBe("This verb does not take a reflexive pronoun here.");

      // True indirect-object / direct-object control verbs ("forcer à", "demander à ... d'") suppress false reflexive hints
      expect(
        checkClozeAnswer({
          language: "FR",
          before: "Je force Paul à",
          acceptedAnswers: ["aider"],
          baseVerb: "aider",
          userInput: "m'aider",
        }).mistakeHint
      ).toBeUndefined();
      expect(
        checkClozeAnswer({
          language: "FR",
          before: "J'ai demandé à Marie d'",
          acceptedAnswers: ["aider"],
          baseVerb: "aider",
          userInput: "m'aider",
        }).mistakeHint
      ).toBeUndefined();

      // Pre-verbal object clitic "vous"/"nous" after "je"/"j'"/"tu" must not hijack subject matching
      expect(
        checkClozeAnswer({
          language: "FR",
          before: "Je vous promets de",
          acceptedAnswers: ["partir"],
          baseVerb: "partir",
          userInput: "me partir",
        }).mistakeHint?.en
      ).toBe("This verb does not take a reflexive pronoun here.");
    });

    it("Bug 6: indexes and matches slash-separated JP readings in curriculum vocab filter", () => {
      const makeJpVocab = (id: string, word: string, reading: string): StudyItem => ({
        id,
        unitId: "mnn-1",
        language: "JP",
        exerciseType: "vocab",
        isQuickEligible: true,
        payload: {
          word,
          reading,
          meaning: "test",
          contextSentence: "",
          exampleSentence: "",
          exampleEnglish: "",
        },
      });
      const index = buildCurriculumVocabIndex([
        makeJpVocab("v1", "毎月", "まいつき / まいげつ"),
        makeJpVocab("v2", "毎年", "まいとし／まいねん"),
        makeJpVocab("v3", "市場", "いちば / しじょう"),
      ]);
      expect(isWordInCurriculumIndex("まいつき", undefined, "JP", index)).toBe(true);
      expect(isWordInCurriculumIndex("まいげつ", undefined, "JP", index)).toBe(true);
      expect(isWordInCurriculumIndex("まいとし", undefined, "JP", index)).toBe(true);
      expect(isWordInCurriculumIndex("まいねん", undefined, "JP", index)).toBe(true);
      expect(isWordInCurriculumIndex("いちば", undefined, "JP", index)).toBe(true);
      expect(isWordInCurriculumIndex("しじょう", undefined, "JP", index)).toBe(true);
      expect(isWordInCurriculumIndex("市場", "いちば / しじょう", "JP", index)).toBe(true);
    });
  });

  describe("Track 3: NookProvider.tsx cross-tab sign-out / account-switch isolation", () => {
    it("guards onStorage, onCloudUserStorage, syncDownForUser, dev-timer actions, and IndexedDB rolling snapshots", () => {
      const src = readSrc("src/context/NookProvider.tsx");
      expect(src).toContain("onCloudUserStorage");
      expect(src).toContain(
        "if ((readCachedCloudUser()?.id ?? null) !== (cloudUserRef.current?.id ?? null)) {"
      );
      expect(src).toContain("const isExternalSignOut = () =>");
      expect(src).toContain("cloudUserRef.current?.id !== user.id || isExternalSignOut()");
      expect(src).toContain("if (!isExternalSignOut()) {");
      // IndexedDB rolling backup snapshot guarded against external sign-out / account switch
      const backupIdx = src.lastIndexOf("saveDailyBackupSnapshot(");
      expect(backupIdx).toBeGreaterThan(-1);
      const backupSection = src.slice(Math.max(0, backupIdx - 1200), backupIdx + 200);
      expect(backupSection).toContain("storageClearedExternallyRef.current");
      expect(backupSection).toContain("readCachedCloudUser()?.id ?? null");
    });
  });

  describe("Track 7: custom-videos.ts, ChatPracticePanel.tsx, and reading-helpers.ts fixes", () => {
    it("Bug 1: scores watch title and authorName independently without cross-field leaks", () => {
      expect(
        inferWatchVideoLanguage({
          title: "Like & Comment",
          authorName: "English Channel",
        })
      ).toBeNull();
      expect(
        inferWatchVideoLanguage({
          title: "Comment & Subscribe for More",
          authorName: "English Channel",
        })
      ).toBeNull();
      expect(
        inferWatchVideoLanguage({
          title: "Comment your favorite recipe",
          authorName: "Food Show",
        })
      ).toBeNull();
      expect(
        inferWatchVideoLanguage({
          title: "Season Final | Full Highlights",
          authorName: "Sports",
        })
      ).toBeNull();
      expect(
        inferWatchVideoLanguage({
          title: "Vlog in Tokyo",
          authorName: "日本語チャンネル",
        })
      ).toBe("JP");
      expect(
        inferWatchVideoLanguage({
          title: "Comment apprendre le français rapidement",
          authorName: "Français Authentique",
        })
      ).toBe("FR");
    });

    it("Bugs 2 & 3: ChatPracticePanel rejects hyphen/prepositional clitic hosts and sharpens object-control checks", () => {
      const src = readSrc("src/components/essays/ChatPracticePanel.tsx");
      expect(src).toContain("[^\\p{L}-]");
      expect(src).toContain("devant|derrière");
      expect(src).toContain("hasFrObjControlInfPrep");
      expect(src).toContain("isFrObjControlInfinitive");
      expect(src).toContain("for[cç]");
      expect(src).toContain("am[eè]n");
    });

    it("Bug 4: treats hyphen-attached and prepositional tonic pronouns as non-clitic hosts in FR lookup and homograph cache scope", () => {
      const lookup = buildReadingWordLookup({
        language: "FR",
        glossary: [
          { word: "la montre", meaning: "watch" },
          { word: "montrer", meaning: "to show" },
          { word: "la porte", meaning: "door" },
          { word: "porter", meaning: "to wear / carry" },
        ],
        allItems: [],
      });
      const matched = (sentence: string) =>
        tokenizeTextWithGlossary(sentence, "FR", lookup)
          .filter((s) => s.entry)
          .map((s) => ({ text: s.text, word: s.entry!.word }));

      expect(matched("Donnez-nous la montre.")).toEqual([
        { text: "la montre", word: "la montre" },
      ]);
      expect(matched("Vois-tu la montre ?")).toEqual([
        { text: "la montre", word: "la montre" },
      ]);
      expect(matched("Devant elle la porte s'ouvre.")).toEqual([
        { text: "la porte", word: "la porte" },
      ]);
      expect(matched("Chez nous la porte reste ouverte.")).toEqual([
        { text: "la porte", word: "la porte" },
      ]);
      expect(matched("Après cela la porte se ferme.")).toEqual([
        { text: "la porte", word: "la porte" },
      ]);
      // Real object clitic still resolves to verb
      expect(matched("Il nous la montre.")).toEqual([
        { text: "montre", word: "montrer" },
      ]);

      expect(getFrenchHomographCacheScope("porte", "Donnez-nous la ")).toBe("nom:la");
      expect(getFrenchHomographCacheScope("porte", "Devant elle la ")).toBe("nom:la");
      expect(getFrenchHomographCacheScope("marche", "Avec nous la ")).toBe("nom:la");
      expect(getFrenchHomographCacheScope("est", "Devant elle l'")).toBe("nom");
      expect(getFrenchHomographCacheScope("est", "elle l'")).toBe("verb");
      expect(getFrenchHomographCacheScope("montre", "Il nous la ")).toBe("verb:la");
    });

    it("Bug 5: keeps FR noun/verb homographs order-independent and disambiguates prenominal adjectives and prepositions", () => {
      const nounFirst = buildReadingWordLookup({
        language: "FR",
        glossary: [
          { word: "le lit", meaning: "bed" },
          { word: "lire", meaning: "to read" },
          { word: "le dîner", meaning: "dinner" },
          { word: "dîner", meaning: "to dine" },
          { word: "la porte", meaning: "door" },
          { word: "porter", meaning: "to carry" },
          { word: "entrer", meaning: "to enter" },
        ],
        allItems: [],
      });
      const verbFirst = buildReadingWordLookup({
        language: "FR",
        glossary: [
          { word: "lire", meaning: "to read" },
          { word: "le lit", meaning: "bed" },
          { word: "dîner", meaning: "to dine" },
          { word: "le dîner", meaning: "dinner" },
          { word: "porter", meaning: "to carry" },
          { word: "la porte", meaning: "door" },
          { word: "entrer", meaning: "to enter" },
        ],
        allItems: [],
      });

      for (const lookup of [nounFirst, verbFirst]) {
        const matchWords = (sentence: string) =>
          tokenizeTextWithGlossary(sentence, "FR", lookup)
            .filter((s) => s.entry)
            .map((s) => s.entry!.word);

        expect(matchWords("Il lit un livre.")).toEqual(["lire"]);
        expect(matchWords("Un grand lit.")).toEqual(["le lit"]);
        expect(matchWords("Une chambre sans lit.")).toEqual(["le lit"]);
        expect(matchWords("Je vais dîner.")).toEqual(["dîner"]);
        expect(matchWords("Nous sortons pour dîner.")).toEqual(["dîner"]);
        expect(matchWords("Un bon dîner.")).toEqual(["le dîner"]);
        expect(matchWords("Le dîner est prêt.")).toEqual(["le dîner"]);
        expect(matchWords("Une maison sans porte.")).toEqual(["la porte"]);
        expect(matchWords("Elle part sans porter le sac.")).toEqual(["porter"]);
        expect(matchWords("Frappez avant d'entrer.")).toEqual(["entrer"]);
        expect(matchWords("Je le prends pour le lire.")).toEqual(["lire"]);
      }
    });

    it("Bug 6: prevents single-kanji counters/pronouns from swallowing いた/いて/いたら/いたんです/いたかった/いたくない", () => {
      expect(words("3人いた。")).not.toContain("人いた");
      expect(words("3人いて、")).not.toContain("人いて");
      expect(words("3人いたら、")).not.toContain("人いたら");
      expect(words("3人いたんです。")).not.toContain("人いたんです");
      expect(words("誰いた？")).not.toContain("誰いた");
      expect(words("猫が2匹いた。")).not.toContain("匹いた");
      expect(words("5名いた。")).not.toContain("名いた");
      expect(words("1日いた。")).not.toContain("日いた");
      expect(words("3人いたかった。")).not.toContain("人いたかった");
      expect(words("3人いたくない。")).not.toContain("人いたくない");
    });

    it("Bug 7: keeps 分かり/見つけ/傷つけ/気をつけ + やすい/にくい/すぎる/すぎた intact", () => {
      expect(words("分かりやすい。")).toEqual(["分かりやすい"]);
      expect(words("分かりにくい。")).toEqual(["分かりにくい"]);
      expect(words("分かりすぎる。")).toEqual(["分かりすぎる"]);
      expect(words("分かりすぎた。")).toEqual(["分かりすぎた"]);
      expect(words("見つけやすい。")).toEqual(["見つけやすい"]);
      expect(words("見つけにくい。")).toEqual(["見つけにくい"]);
      expect(words("見つけすぎる。")).toEqual(["見つけすぎる"]);
      expect(words("見つけすぎた。")).toEqual(["見つけすぎた"]);
      expect(words("傷つけやすい。")).toEqual(["傷つけやすい"]);
      expect(words("気をつけやすい。")).toEqual(["気", "つけやすい"]);
      expect(words("気をつけにくい。")).toEqual(["気", "つけにくい"]);
      expect(words("気をつけすぎる。")).toEqual(["気", "つけすぎる"]);
      expect(words("気をつけすぎた。")).toEqual(["気", "つけすぎた"]);
    });

    it("Bug 8: keeps progressive conditional 〜ていれば/〜でいれば and きていなければ intact", () => {
      expect(words("読んでいれば、")).toEqual(["読んでいれば"]);
      expect(words("およいでいれば、")).toEqual(["およいでいれば"]);
      expect(words("あそんでいれば、")).toEqual(["あそんでいれば"]);
      expect(words("気をつけていれば、")).toEqual(["気", "つけていれば"]);
      expect(words("おちていれば、")).toEqual(["おちていれば"]);
      expect(words("あつまっていれば、")).toEqual(["あつまっていれば"]);
      expect(words("おどろいていれば、")).toEqual(["おどろいていれば"]);
      expect(words("きていれば、")).toEqual(["きていれば"]);
      expect(words("きていなければ、")).toEqual(["きていなければ"]);
    });

    it("Bug 9: fixes 気にし〜, しなくて, くださらなければ, わからなければ/なくて, and kana わかって〜 segmentation", () => {
      expect(words("気にしなかった。")).toEqual(["気"]);
      expect(words("気にしなくて。")).toEqual(["気"]);
      expect(words("気にしなければ。")).toEqual(["気"]);
      expect(words("勉強しなくて。")).toEqual(["勉強"]);
      expect(words("来てくださらなければ、")).toEqual(["来て"]);
      expect(words("くださらなければ、")).toEqual([]);
      expect(words("わからなければ、")).toEqual(["わからなければ"]);
      expect(words("わからなくて、")).toEqual(["わからなくて"]);
      expect(words("わかっている。")).toEqual(["わかっている"]);
      expect(words("わかった。")).toEqual(["わかった"]);
      expect(words("わかって。")).toEqual(["わかって"]);
      expect(words("わかっていなくて、")).toEqual(["わかっていなくて"]);
      expect(words("わかっていなければ、")).toEqual(["わかっていなければ"]);
      expect(words("わかっていませんでした。")).toEqual(["わかっていませんでした"]);
      expect(words("わかっていれば、")).toEqual(["わかっていれば"]);
    });

    it("Bug 10: handles all godan-u Vたい kanji and inflected 〜やすかった/やすくない/やすくて/にくかった/にくくない/にくくて", () => {
      expect(words("飼いたい。")).toEqual(["飼いたい"]);
      expect(words("雇いたい。")).toEqual(["雇いたい"]);
      expect(words("襲いたい。")).toEqual(["襲いたい"]);
      expect(words("救いたい。")).toEqual(["救いたい"]);
      expect(words("舞いたい。")).toEqual(["舞いたい"]);
      expect(words("奪いたい。")).toEqual(["奪いたい"]);
      expect(words("請いたい。")).toEqual(["請いたい"]);

      expect(words("食べやすかった。")).toEqual(["食べやすかった"]);
      expect(words("食べやすくない。")).toEqual(["食べやすくない"]);
      expect(words("食べやすくて、")).toEqual(["食べやすくて"]);
      expect(words("食べやすくなかった。")).toEqual(["食べやすくなかった"]);
      expect(words("食べやすくなければ、")).toEqual(["食べやすくなければ"]);
      expect(words("食べにくかった。")).toEqual(["食べにくかった"]);
      expect(words("食べにくくない。")).toEqual(["食べにくくない"]);
      expect(words("食べにくくて、")).toEqual(["食べにくくて"]);
      expect(words("食べにくくなかった。")).toEqual(["食べにくくなかった"]);
      expect(words("食べにくくなければ、")).toEqual(["食べにくくなければ"]);
      expect(words("読みやすかった。")).toEqual(["読みやすかった"]);
      expect(words("読みにくかった。")).toEqual(["読みにくかった"]);
      expect(words("言いやすかった。")).toEqual(["言いやすかった"]);
      expect(words("言いやすくない。")).toEqual(["言いやすくない"]);
      expect(words("言いやすくて、")).toEqual(["言いやすくて"]);
      expect(words("言いにくかった。")).toEqual(["言いにくかった"]);
      expect(words("見つけやすかった。")).toEqual(["見つけやすかった"]);
      expect(words("見つけにくかった。")).toEqual(["見つけにくかった"]);
      expect(words("分かりやすかった。")).toEqual(["分かりやすかった"]);
      expect(words("分かりにくかった。")).toEqual(["分かりにくかった"]);
      expect(words("飲みやすかった。")).toEqual(["飲みやすかった"]);
      expect(words("気をつけやすかった。")).toEqual(["気", "つけやすかった"]);
      expect(words("気をつけにくかった。")).toEqual(["気", "つけにくかった"]);
      expect(words("気をつけやすくない。")).toEqual(["気", "つけやすくない"]);
      expect(words("気をつけにくくない。")).toEqual(["気", "つけにくくない"]);
    });
  });
});
