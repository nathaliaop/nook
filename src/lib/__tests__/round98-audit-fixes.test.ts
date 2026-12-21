import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { checkClozeAnswer } from "@/lib/formation-drill";
import { annotateJapaneseText } from "@/lib/furigana";
import {
  buildReadingWordLookup,
  getFrenchHomographCacheScope,
  segmentJpPlainTappableWords,
  tokenizeTextWithGlossary,
} from "@/lib/reading-helpers";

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

describe("Round 98 audit fixes (Tracks 1, 2, 3, and 7; Tracks 4, 5, 6, 8 untouched)", () => {
  describe("Track 1: StudyStream.tsx prompt-keyed drafts and cardStep restoration", () => {
    it("keys typed input drafts by currentPromptKey and includes cardStep in draft-restoration effect", () => {
      const src = readSrc("src/components/study/StudyStream.tsx");
      expect(src).toContain("function isStudyDraftKeyForItem(key: string, itemId: string): boolean");
      expect(src).toContain("function readStudyInputDraft(promptKey: string | null | undefined): string");
      expect(src).toContain("function writeStudyInputDraft(");
      expect(src).toContain("writeStudyInputDraft(currentItem?.id, raw, currentPromptKey);");
      expect(src).toContain("writeStudyInputDraft(currentItem?.id, clamped, currentPromptKey);");
      expect(src).toContain("readStudyInputDraft(currentPromptKey)");
      // cardStep must be in the prevPromptRef draft-restoration useEffect dependency array
      const effectIdx = src.indexOf("readStudyInputDraft(currentPromptKey)");
      expect(effectIdx).toBeGreaterThan(-1);
      const effectTail = src.slice(effectIdx, effectIdx + 900);
      expect(effectTail).toContain("cardStep,");
    });
  });

  describe("Track 2: furigana.ts and formation-drill.ts fixes", () => {
    it("Bug 1: rejects invalid derived kana starts (small kana, sokuon, moraic nasal, prolonged mark) at interior boundaries", () => {
      for (const sample of ["病[び]院", "教[き]室", "旅[り]行", "写[し]真", "一[い]緒", "会[か]社"]) {
        const rendered = fmt(sample);
        expect(rendered).not.toMatch(/\[[っんゃゅょぁぃぅぇぉゎーッンャュョァィゥェォヮ]/);
      }
      // Parity in formation-drill.ts resolveOutsideTrim
      const drillSrc = readSrc("src/lib/formation-drill.ts");
      expect(drillSrc).toContain("!/^[っんゃゅょぁぃぅぇぉゎーッンャュョァィゥェォヮ]/.test(rem)");
    });

    it("Bug 2: blocks rendaku/voiced mismatch across any leftPlain length while keeping inherently voiced readings", () => {
      expect(fmt("何[なに]杯")).not.toBe("何[なに]杯[ばい]");
      expect(fmt("何[なに]匹")).not.toBe("何[なに]匹[びき]");
      expect(fmt("何[なに]足")).not.toBe("何[なに]足[ぞく]");
      expect(fmt("何[なに]軒")).not.toBe("何[なに]軒[げん]");
      expect(fmt("風邪[ふうじゃ]薬")).not.toBe("風邪[ふうじゃ]薬[ぐすり]");
      expect(fmt("手[しゅ]作り")).not.toBe("手[しゅ]作り[づくり]");
      expect(fmt("水[すい]着")).not.toBe("水[すい]着[ぎ]");
      expect(fmt("窓[そう]側")).not.toBe("窓[そう]側[がわ]");

      // Inherently voiced readings still work
      expect(fmt("日本[にっぽん]人")).toBe("日本[にっぽん]人[じん]");
      expect(fmt("七[なな]時")).toBe("七[なな]時[じ]");
      expect(fmt("二[に]台")).toBe("二[に]台[だい]");
      expect(fmt("一[いち]度")).toBe("一[いち]度[ど]");
      expect(fmt("三[さん]番")).toBe("三[さん]番[ばん]");
    });

    it("Bug 3: prevents false single-numeral / clock-hour furigana inside compound kanji numerals and duration nouns", () => {
      expect(fmt("十一人")).not.toContain("一人[ひとり]");
      expect(fmt("十二人")).not.toContain("二人[ふたり]");
      expect(fmt("二十一人")).not.toContain("一人[ひとり]");
      expect(fmt("四十日")).not.toContain("十日[とおか]");
      expect(fmt("三十四日")).not.toContain("四日[よっか]");
      expect(fmt("百二十歳")).not.toContain("二十歳[はたち]");
      expect(fmt("十一時間")).not.toContain("一時[いちじ]");
      expect(fmt("二十四時間")).not.toContain("四時[よじ]");

      // Standalone numerals and clock hours keep their standard readings
      expect(fmt("一人")).toBe("一人[ひとり]");
      expect(fmt("二人")).toBe("二人[ふたり]");
      expect(fmt("十日")).toBe("十日[とおか]");
      expect(fmt("一時")).toBe("一時[いちじ]");
      expect(fmt("二十歳")).toBe("二十歳[はたち]");
    });

    it("Bug 4: joins consecutive unannotated kanji pieces before inline ruby right-to-left without cascading", () => {
      expect(
        checkClozeAnswer({
          language: "JP",
          before: "斎藤先生",
          acceptedAnswers: ["家[うち]へ行きます"],
          userInput: "斎藤先生家へ行きます",
        }).passed
      ).toBe(true);
      expect(
        checkClozeAnswer({
          language: "JP",
          before: "斎藤先生",
          acceptedAnswers: ["家[うち]へ行きます"],
          userInput: "家へ行きます",
        }).passed
      ).toBe(true);
      const drillSrc = readSrc("src/lib/formation-drill.ts");
      expect(drillSrc).toContain("for (let k = slicePieces.length - 1; k >= 0; k -= 1)");
    });

    it("Bug 5 & Bug 6: handles FR negative passé composé / future-conditional modals and multi-word infinitive complements", () => {
      // Negative passé composé and future/imperfect/conditional modals keep subject matching
      expect(
        checkClozeAnswer({
          language: "FR",
          before: "Je n'ai pas pu",
          acceptedAnswers: ["partir"],
          baseVerb: "partir",
          userInput: "me partir",
        }).mistakeHint?.en
      ).toBe("This verb does not take a reflexive pronoun here.");
      expect(
        checkClozeAnswer({
          language: "FR",
          before: "Tu n'as pas voulu",
          acceptedAnswers: ["partir"],
          baseVerb: "partir",
          userInput: "te partir",
        }).mistakeHint?.en
      ).toBe("This verb does not take a reflexive pronoun here.");
      expect(
        checkClozeAnswer({
          language: "FR",
          before: "Je ne pourrais pas",
          acceptedAnswers: ["partir"],
          baseVerb: "partir",
          userInput: "me partir",
        }).mistakeHint?.en
      ).toBe("This verb does not take a reflexive pronoun here.");
      expect(
        checkClozeAnswer({
          language: "FR",
          before: "Je n'ai pas pu",
          acceptedAnswers: ["me lever"],
          baseVerb: "se lever",
          userInput: "lever",
        }).mistakeHint?.en
      ).toBe("Include the reflexive pronoun (me) with this verb.");

      // Multi-word infinitive complement does not trigger a false "conjugate instead of infinitive" hint
      expect(
        checkClozeAnswer({
          language: "FR",
          acceptedAnswers: ["faire attention"],
          baseVerb: "faire",
          userInput: "faire",
        }).mistakeHint
      ).toBeUndefined();
      expect(
        checkClozeAnswer({
          language: "FR",
          acceptedAnswers: ["me lever tôt"],
          baseVerb: "se lever",
          userInput: "se lever",
        }).mistakeHint
      ).toBeUndefined();
    });
  });

  describe("Track 3: NookProvider.tsx cross-tab account isolation", () => {
    it("Bug 1, Bug 2 & Bug 3: guards offline queue, cloud writes, localStorage helpers, and auth cleanup against external account switches", () => {
      const src = readSrc("src/context/NookProvider.tsx");
      expect(src).toContain("const isExternalAccountMismatch = useCallback(");
      // Bug 1: flushOfflineQueue and persistCloudMutations
      expect(src).toContain("cloudUserRef.current?.id !== userId ||\n        isExternalAccountMismatch(userId)");
      expect(src).toContain("if (isExternalAccountMismatch(user.id)) return;");
      // Bug 2: direct localStorage helpers and actions
      expect(src).toContain("if (!isExternalAccountMismatch(cloudUserRef.current?.id ?? null)) {\n        try {\n          window.localStorage.setItem(DAILY_PLANT_GROWTH_KEY");
      expect(src).toContain("if (!isExternalAccountMismatch(userId)) {\n        writeWeeklyAwardedSet(weekStart, ids, userId);");
      expect(src).toContain("!options?.skipLocalStorageClear &&\n        !isExternalAccountMismatch(cloudUserRef.current?.id ?? null)");
      // Bug 3: cross-tab-safe auth transitions and IndexedDB cleanup
      expect(src).toContain("skipLocalStorageClear?: boolean;");
      expect(src).toContain("preserveExternalStorageFlag?: boolean;");
      expect(src).toContain("const sharedStorageAlreadyOwnedByIncoming =");
      expect(src).toContain("const sharedCachedUserId = readCachedCloudUser()?.id ?? null;");
      expect(src).toContain("const finalSharedId = readCachedCloudUser()?.id ?? null;");
      expect(src).toContain("finalSharedId === finalId &&");
    });
  });

  describe("Track 7: ChatPracticePanel.tsx and reading-helpers.ts fixes", () => {
    it("Bug 1 & Bug 2: handles FR negative passé composé / modals and d'/par prepositional tonic pronouns", () => {
      const chatSrc = readSrc("src/components/essays/ChatPracticePanel.tsx");
      expect(chatSrc).toContain("(?:n['’])?(?:allais|irai|iras|(?:ai|as|avais|aurai|auras|aurais)");
      expect(chatSrc).toContain("voudrais");
      expect(chatSrc).toContain("par|devant|derrière");
      expect(chatSrc).toContain("(?:^|[^\\p{L}])d['’])(?:elle|elles|nous|vous|lui|ça|cela)");

      // reading-helpers.ts tonic pronoun after "par"
      const helpersSrc = readSrc("src/lib/reading-helpers.ts");
      expect(helpersSrc).toContain('"par"');
      expect(getFrenchHomographCacheScope("porte", "Par nous la ")).toBe("nom:la");
      expect(getFrenchHomographCacheScope("porte", "Par vous la ")).toBe("nom:la");
      expect(getFrenchHomographCacheScope("est", "Par elle l'")).toBe("nom");
    });

    it("Bug 3 & Bug 4: distinguishes FR infinitive clitics and prenominal adjectives after prepositions from nominal determiners", () => {
      const lookup = buildReadingWordLookup({
        language: "FR",
        glossary: [
          { word: "savoir", meaning: "to know (verb)" },
          { word: "le savoir", meaning: "knowledge (noun)" },
          { word: "devoir", meaning: "to have to (verb)" },
          { word: "le devoir", meaning: "duty / homework (noun)" },
          { word: "ferme", meaning: "farm (noun)" },
          { word: "fermer", meaning: "to close (verb)" },
        ],
        allItems: [],
      });

      const matched = (sentence: string) =>
        tokenizeTextWithGlossary(sentence, "FR", lookup)
          .filter((s) => s.entry)
          .map((s) => ({ text: s.text, word: s.entry!.word }));

      // Infinitive after clitic host ("pour le savoir", "je veux le devoir") resolves as verb, not "le savoir" noun
      expect(matched("pour le savoir")).toEqual([{ text: "savoir", word: "savoir" }]);
      expect(matched("je veux le devoir")).toEqual([{ text: "devoir", word: "devoir" }]);

      // Standalone nominal determiner ("Le savoir") still resolves as the noun
      expect(matched("Le savoir est utile.")).toEqual([{ text: "Le savoir", word: "le savoir" }]);

      // Prenominal adjectives after "en" / "de" / nominal prepositions still count as nominal context
      expect(getFrenchHomographCacheScope("ferme", "en petite ")).toBe("nom:petite");
      expect(getFrenchHomographCacheScope("ferme", "de grande ")).toBe("nom:grande");
      // "que" is no longer treated as a verb-clitic host forcing verb scope on "la ferme"
      expect(getFrenchHomographCacheScope("ferme", "que la ")).toBe("nom:la");
    });

    it("Bug 5: prevents single-kanji nouns from merging with いなかった/いたかった/いたくない/いました while keeping godan-u and ichidan-iru verbs", () => {
      expect(words("猫いなかった。")).toContain("猫");
      expect(words("猫いなかった。")).not.toContain("猫いなかった");
      expect(words("人いなかった。")).toContain("人");
      expect(words("人いなかった。")).not.toContain("人いなかった");
      expect(words("猫いました。")).toContain("猫");
      expect(words("猫いました。")).not.toContain("猫いました");
      expect(words("犬いました。")).toContain("犬");
      expect(words("犬いました。")).not.toContain("犬いました");
      expect(words("頭いたくない。")).toContain("頭");
      expect(words("頭いたくない。")).not.toContain("頭いたくない");
      expect(words("足いたかった。")).toContain("足");
      expect(words("足いたかった。")).not.toContain("足いたかった");

      // Genuine single-kanji godan -u and ichidan -いる verbs stay merged
      expect(words("会いました。")).toEqual(["会いました"]);
      expect(words("会いたかった。")).toEqual(["会いたかった"]);
      expect(words("会いたくない。")).toEqual(["会いたくない"]);
      expect(words("通いました。")).toEqual(["通いました"]);
      expect(words("合いました。")).toEqual(["合いました"]);
      expect(words("行いました。")).toEqual(["行いました"]);
      expect(words("疑いました。")).toEqual(["疑いました"]);
      expect(words("失いました。")).toEqual(["失いました"]);
      expect(words("用いました。")).toEqual(["用いました"]);
      expect(words("老いなかった。")).toEqual(["老いなかった"]);
      expect(words("用いなかった。")).toEqual(["用いなかった"]);
    });

    it("Bug 6: merges やすければ/にくければ, やすくなくて/にくくなくて, standalone やすかった/にくかった/すぎた, and 気にし splits", () => {
      expect(words("食べやすければ、")).toEqual(["食べやすければ"]);
      expect(words("食べにくければ、")).toEqual(["食べにくければ"]);
      expect(words("分かりやすければ、")).toEqual(["分かりやすければ"]);
      expect(words("分かりにくければ、")).toEqual(["分かりにくければ"]);
      expect(words("見やすければ、")).toEqual(["見やすければ"]);
      expect(words("言いやすければ、")).toEqual(["言いやすければ"]);
      expect(words("読みやすければ、")).toEqual(["読みやすければ"]);
      expect(words("気をつけやすければ、")).toEqual(["気", "つけやすければ"]);
      expect(words("食べやすくなくて、")).toEqual(["食べやすくなくて"]);
      expect(words("食べにくくなくて、")).toEqual(["食べにくくなくて"]);
      expect(words("分かりやすくなくて、")).toEqual(["分かりやすくなくて"]);
      expect(words("気をつけやすくなくて、")).toEqual(["気", "つけやすくなくて"]);
      expect(words("勉強しやすかった。")).toEqual(["勉強", "やすかった"]);
      expect(words("勉強しにくかった。")).toEqual(["勉強", "にくかった"]);
      expect(words("気にしすぎる。")).toEqual(["気", "すぎる"]);
      expect(words("気にしすぎた。")).toEqual(["気", "すぎた"]);
      expect(words("気にしすぎていた。")).toEqual(["気", "すぎていた"]);
      expect(words("気にしすぎなくて、")).toEqual(["気", "すぎなくて"]);
      expect(words("気にしやすくない。")).toEqual(["気", "やすくない"]);
      expect(words("気にしやすかった。")).toEqual(["気", "やすかった"]);
      expect(words("気にしにくかった。")).toEqual(["気", "にくかった"]);
      expect(words("気にしやすければ、")).toEqual(["気", "やすければ"]);
      expect(words("気にしにくければ、")).toEqual(["気", "にくければ"]);
    });

    it("Bug 7: merges pure-hiragana わかる continuations cleanly", () => {
      expect(words("わかっていたんです。")).toEqual(["わかっていたんです"]);
      expect(words("わかれば、")).toEqual(["わかれば"]);
      expect(words("わかりやすかった。")).toEqual(["わかりやすかった"]);
      expect(words("わかりにくかった。")).toEqual(["わかりにくかった"]);
      expect(words("わかりやすければ、")).toEqual(["わかりやすければ"]);
      expect(words("わかりにくければ、")).toEqual(["わかりにくければ"]);
      expect(words("わかりやすくなくて、")).toEqual(["わかりやすくなくて"]);
      expect(words("わかりすぎた。")).toEqual(["わかりすぎた"]);
      expect(words("わかりすぎなくて、")).toEqual(["わかりすぎなくて"]);
      expect(words("わかりすぎていた。")).toEqual(["わかりすぎていた"]);
    });
  });
});
