import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { inferWatchVideoLanguage } from "@/lib/custom-videos";
import { checkClozeAnswer } from "@/lib/formation-drill";
import { annotateJapaneseParts, annotateJapaneseText } from "@/lib/furigana";
import {
  buildReadingWordLookup,
  getFrenchHomographCacheScope,
  isFrenchEtePastParticiple,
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

describe("Round 96 audit fixes (Tracks 2, 3, and 7; Tracks 1, 4, 5, 6, 8 untouched)", () => {
  describe("Track 2: furigana.ts and formation-drill.ts fixes", () => {
    it("reads hiragana 間にあった/間にあって/間にあおう as 間[ま] and keeps 十分 counter guards", () => {
      expect(fmt("間にあった")).toBe("間[ま]にあった");
      expect(fmt("間にあって")).toBe("間[ま]にあって");
      expect(fmt("間にあおう")).toBe("間[ま]にあおう");
      expect(fmt("十分間にあった")).toBe("十分[じゅうぶん]間[ま]にあった");
      expect(fmt("十分間にあって")).toBe("十分[じゅうぶん]間[ま]にあって");
      expect(fmt("十分間にあおう")).toBe("十分[じゅうぶん]間[ま]にあおう");

      expect(
        checkClozeAnswer({
          language: "JP",
          acceptedAnswers: ["十分間にあった"],
          userInput: "10分間にあった",
        }).passed
      ).toBe(false);
      expect(
        checkClozeAnswer({
          language: "JP",
          acceptedAnswers: ["十分"],
          after: "間にあった",
          userInput: "10分",
        }).passed
      ).toBe(false);
      expect(
        checkClozeAnswer({
          language: "JP",
          acceptedAnswers: ["十分"],
          after: "間にあった",
          userInput: "10ぷん",
        }).passed
      ).toBe(false);
      expect(
        checkClozeAnswer({
          language: "JP",
          acceptedAnswers: ["10分"],
          after: "間にあった",
          userInput: "十分",
        }).passed
      ).toBe(false);
    });

    it("preserves uncovered compound remainders beside explicit inline-ruby overrides and respects masteredWords", () => {
      expect(fmt("日本[にっぽん]人")).toBe("日本[にっぽん]人[じん]");
      expect(
        checkClozeAnswer({
          language: "JP",
          acceptedAnswers: ["日本[にっぽん]人"],
          userInput: "にっぽんじん",
        }).passed
      ).toBe(true);

      expect(fmt("日本[にっぽん]語[ご]能力試験")).toBe("日本[にっぽん]語[ご]能力試験[のうりょくしけん]");
      expect(
        checkClozeAnswer({
          language: "JP",
          acceptedAnswers: ["日本[にっぽん]語[ご]能力試験"],
          userInput: "にっぽんごのうりょくしけん",
        }).passed
      ).toBe(true);

      expect(fmt("七[なな]時")).toBe("七[なな]時[じ]");
      expect(fmt("九[きゅう]時")).toBe("九[きゅう]時[じ]");
      expect(fmt("四[よん]人")).toBe("四[よん]人[にん]");
      expect(fmt("私[わたくし]達")).toBe("私[わたくし]達[たち]");

      // Mastered compounds do not leak furigana on uncovered slices
      const masteredNippongo = {
        exactWords: new Set(["日本語"]),
        exactWordReadings: new Map([["日本語", new Set(["にっぽんご"])]]),
        stemReadings: new Set<string>(),
      };
      expect(annotateJapaneseText("日本[にっぽん]語", EMPTY_KANJI, false, masteredNippongo)).toEqual([
        { text: "日本" },
        { text: "語" },
      ]);

      const masteredMaitsuki = {
        exactWords: new Set(["毎月一日"]),
        exactWordReadings: new Map([["毎月一日", new Set(["まいつきいちにち"])]]),
        stemReadings: new Set<string>(),
      };
      expect(
        annotateJapaneseParts(["毎月", "一日[いちにち]"], EMPTY_KANJI, false, masteredMaitsuki)
      ).toEqual([{ text: "毎月" }, { text: "一日" }]);
    });

    it("avoids cross-part kanji fusion into inline ruby brackets in multi-part Cloze frames", () => {
      expect(
        checkClozeAnswer({
          language: "JP",
          before: "毎日",
          acceptedAnswers: ["家[うち]で食べます"],
          userInput: "毎日家でたべます",
        }).passed
      ).toBe(true);
      expect(
        checkClozeAnswer({
          language: "JP",
          before: "明日",
          acceptedAnswers: ["行[ゆ]く予定"],
          userInput: "明日行くよてい",
        }).passed
      ).toBe(true);
      expect(
        checkClozeAnswer({
          language: "JP",
          before: "",
          acceptedAnswers: ["毎日"],
          after: "家[うち]で食べます",
          userInput: "毎日家でたべます",
        }).passed
      ).toBe(true);
      expect(
        checkClozeAnswer({
          language: "JP",
          before: "昨日",
          acceptedAnswers: ["本[ほん]を三冊買った"],
          userInput: "きのうほんを3冊かった",
        }).passed
      ).toBe(true);
      expect(
        checkClozeAnswer({
          language: "JP",
          before: "昨日",
          acceptedAnswers: ["本[ほん]を三冊[さんさつ]買[か]った"],
          userInput: "きのうほんを3冊かった",
        }).passed
      ).toBe(true);
    });

    it("folds compound duration/分/半前/半後 counters bidirectionally and keeps furigana boundaries", () => {
      const pairs: Array<[string, string]> = [
        ["2年後", "2ねんご"],
        ["二年後", "2ねんご"],
        ["1日後", "1にちご"],
        ["15日後", "15にちご"],
        ["1日分", "1にちぶん"],
        ["15日分", "15にちぶん"],
        ["3人分", "3にんぶん"],
        ["2年分", "2ねんぶん"],
        ["2回分", "2かいぶん"],
        ["2時間半後", "2じかんはんご"],
        ["2週間半前", "2しゅうかんはんまえ"],
        ["2週間半後", "2しゅうかんはんご"],
        ["1か月半前", "1かげつはんまえ"],
        ["1か月半後", "1かげつはんご"],
        ["1年半前", "1ねんはんまえ"],
        ["1年半後", "1ねんはんご"],
        ["6時半前", "6じはんまえ"],
        ["6時半後", "6じはんご"],
        ["3分半前", "3ぷんはんまえ"],
        ["3分半後", "3ぷんはんご"],
      ];
      for (const [kanjiForm, kanaForm] of pairs) {
        expect(
          checkClozeAnswer({ language: "JP", acceptedAnswers: [kanjiForm], userInput: kanaForm })
            .passed,
          `${kanjiForm} <- ${kanaForm}`
        ).toBe(true);
        expect(
          checkClozeAnswer({ language: "JP", acceptedAnswers: [kanaForm], userInput: kanjiForm })
            .passed,
          `${kanaForm} <- ${kanjiForm}`
        ).toBe(true);
      }

      expect(fmt("3分半前出る")).toContain("出[で]る");
      expect(fmt("3分半後戻る")).toContain("戻[もど]る");
      expect(fmt("2日間前出る")).toContain("出[で]る");
      expect(fmt("2年間後戻る")).toContain("戻[もど]る");
    });

    it("fixes FR gérondif infinitive checks and object-control/causative/perception guards", () => {
      // Multi-word gérondif should not claim "Conjugate the verb instead of leaving it in the infinitive"
      expect(
        checkClozeAnswer({
          language: "FR",
          acceptedAnswers: ["en faisant attention"],
          baseVerb: "faire",
          userInput: "faire",
        }).mistakeHint
      ).toBeUndefined();
      expect(
        checkClozeAnswer({
          language: "FR",
          acceptedAnswers: ["en prenant le bus"],
          baseVerb: "prendre",
          userInput: "prendre",
        }).mistakeHint
      ).toBeUndefined();
      expect(
        checkClozeAnswer({
          language: "FR",
          acceptedAnswers: ["en me levant tôt"],
          baseVerb: "se lever",
          userInput: "se lever",
        }).mistakeHint
      ).toBeUndefined();

      // au/aux, vue/vus/vues, NP objects, and negated infinitives after causative/perception verbs
      expect(
        checkClozeAnswer({
          language: "FR",
          before: "Je demande au professeur de",
          acceptedAnswers: ["aider"],
          baseVerb: "aider",
          userInput: "m'aider",
        }).mistakeHint
      ).toBeUndefined();
      expect(
        checkClozeAnswer({
          language: "FR",
          before: "J'ai dit aux voisins de",
          acceptedAnswers: ["appeler"],
          baseVerb: "appeler",
          userInput: "m'appeler",
        }).mistakeHint
      ).toBeUndefined();
      expect(
        checkClozeAnswer({
          language: "FR",
          before: "Je l'ai vue",
          acceptedAnswers: ["regarder"],
          baseVerb: "regarder",
          userInput: "me regarder",
        }).mistakeHint
      ).toBeUndefined();
      expect(
        checkClozeAnswer({
          language: "FR",
          before: "Je les ai vus",
          acceptedAnswers: ["appeler"],
          baseVerb: "appeler",
          userInput: "m'appeler",
        }).mistakeHint
      ).toBeUndefined();
      expect(
        checkClozeAnswer({
          language: "FR",
          before: "Je laisse Marie",
          acceptedAnswers: ["aider"],
          baseVerb: "aider",
          userInput: "m'aider",
        }).mistakeHint
      ).toBeUndefined();
      expect(
        checkClozeAnswer({
          language: "FR",
          before: "J'ai vu Marie",
          acceptedAnswers: ["regarder"],
          baseVerb: "regarder",
          userInput: "me regarder",
        }).mistakeHint
      ).toBeUndefined();
      expect(
        checkClozeAnswer({
          language: "FR",
          before: "Je te laisse ne pas",
          acceptedAnswers: ["aider"],
          baseVerb: "aider",
          userInput: "m'aider",
        }).mistakeHint
      ).toBeUndefined();
      // Preserve positive reflexive slip detection when followed by pour
      expect(
        checkClozeAnswer({
          language: "FR",
          before: "Je fais ça pour",
          acceptedAnswers: ["partir"],
          baseVerb: "partir",
          userInput: "me partir",
        }).mistakeHint?.en
      ).toContain("does not take a reflexive pronoun");
    });
  });

  describe("Track 3: NookProvider storageClearedExternallyRef and ActiveStudyTimeTracker Watch pause", () => {
    it("guards wiped localStorage resurrection across tabs and clears expired lastInteractionRef on Watch pause", () => {
      const providerSrc = readSrc("src/context/NookProvider.tsx");
      expect(providerSrc).toContain("const storageClearedExternallyRef = useRef(false);");
      expect(providerSrc).toContain(
        "if (storageClearedExternallyRef.current || cloudUserRef.current !== null)"
      );
      const recordIdx = providerSrc.indexOf("const recordStudyTime = useCallback(");
      expect(recordIdx).toBeGreaterThan(-1);
      const recordSnippet = providerSrc.slice(recordIdx, recordIdx + 650);
      expect(recordSnippet).toContain("storageClearedExternallyRef.current");
      expect(recordSnippet).toContain("readCachedCloudUser()?.id !== cloudUserRef.current.id");

      const trackerSrc = readSrc("src/components/ActiveStudyTimeTracker.tsx");
      expect(trackerSrc).toContain(
        "if (!stillInteracting && studyEngagedRef.current) {\n          lastInteractionRef.current = 0;\n          studyEngagedRef.current = false;\n          resumeDevRef.current(prevCloudUserIdRef.current);\n        }"
      );
    });
  });

  describe("Track 7: ChatPracticePanel, custom-videos, and reading-helpers fixes", () => {
    it("keeps French Comment on ... titles as FR while suppressing English comment frames", () => {
      expect(inferWatchVideoLanguage({ title: "Comment on fait un croissant" })).toBe("FR");
      expect(inferWatchVideoLanguage({ title: "Comment on parle vite" })).toBe("FR");
      expect(inferWatchVideoLanguage({ title: "Comment on dit Tokyo" })).toBe("FR");
      expect(inferWatchVideoLanguage({ title: "Comment on prononce Osaka" })).toBe("FR");
      expect(inferWatchVideoLanguage({ title: "Like and comment!" })).toBeNull();
      expect(inferWatchVideoLanguage({ title: "Please comment!" })).toBeNull();
      expect(inferWatchVideoLanguage({ title: "Tokyo street food comment" })).toBe("JP");
      expect(inferWatchVideoLanguage({ title: "Pin a Japanese comment" })).toBe("JP");
      expect(inferWatchVideoLanguage({ title: "My comment on Tokyo street food" })).toBe("JP");
    });

    it("preserves ChatPracticePanel FR subject/object-control contracts and guards", () => {
      const src = readSrc("src/components/essays/ChatPracticePanel.tsx");
      expect(src).toContain("const frBeforeMeTeForSubj = frBeforeMeTeCleaned.replace(");
      expect(src).toContain("const isFrCoordinatedInfinitive = rawCoordSource !== frBeforeMeTeRaw;");
      expect(src).toContain("const hasFrObjControlInfPrep =");
      // Must not treat pour/sans as object-control infinitive prepositions
      const prepIdx = src.indexOf("const hasFrObjControlInfPrep =");
      expect(src.slice(prepIdx, prepIdx + 200)).not.toContain("pour|sans");
    });

    it("fixes isFrenchEtePastParticiple du tout / premier / le plus souvent", () => {
      expect(isFrenchEtePastParticiple("été", "On a parlé du tout premier été.")).toBe(false);
      expect(getFrenchHomographCacheScope("été", "On a parlé du tout premier ")).toBe("noun");
      expect(isFrenchEtePastParticiple("été", "Nous avons rêvé du tout premier été.")).toBe(false);
      expect(isFrenchEtePastParticiple("été", "Il a le plus souvent été absent.")).toBe(true);
      expect(getFrenchHomographCacheScope("été", "Il a le plus souvent ")).toBe("aux");
      expect(isFrenchEtePastParticiple("été", "Il n'a pas du tout été surpris.")).toBe(true);
    });

    it("fixes JP kanji+つけ, progressive なくて/なければ, godan -う います/counters, 訪ねる/尋ねる/死ねない, and ますます", () => {
      // Bug 7: kanji-headed [見気思受付傷]つけ + よう/ず/れば
      expect(words("見つけよう。")).toEqual(["見つけよう"]);
      expect(words("見つけず。")).toEqual(["見つけず"]);
      expect(words("見つけずに。")).toEqual(["見つけず"]);
      expect(words("傷つけよう。")).toEqual(["傷つけよう"]);
      expect(words("傷つけずに。")).toEqual(["傷つけず"]);

      // Bug 8: progressive 〜ていなくて / 〜でいなくて & kana-run 〜なくて / 〜なければ
      expect(words("もっていなくて。")).toEqual([]);
      expect(words("よんでいなくて。")).toEqual([]);
      expect(words("気をつけていなくて。")).toEqual(["気", "つけていなくて"]);
      expect(words("おちていなくて。")).toEqual(["おちていなくて"]);
      expect(words("おどろいていなくて。")).toEqual(["おどろいていなくて"]);
      expect(words("あつまっていなくて。")).toEqual(["あつまっていなくて"]);
      expect(words("およいでいなくて。")).toEqual(["およいでいなくて"]);
      expect(words("あそんでいなくて。")).toEqual(["あそんでいなくて"]);

      expect(words("おちなければ。")).toEqual(["おちなければ"]);
      expect(words("あそばなくて。")).toEqual(["あそばなくて"]);
      expect(words("おどろかなくて。")).toEqual(["おどろかなくて"]);
      expect(words("あつまらなくて。")).toEqual(["あつまらなくて"]);
      expect(words("おわらなくて。")).toEqual(["おわらなくて"]);
      expect(words("おちなくて。")).toEqual(["おちなくて"]);
      expect(words("あそばなければ。")).toEqual(["あそばなければ"]);
      expect(words("あつまらなければ。")).toEqual(["あつまらなければ"]);
      expect(words("おどろかなければ。")).toEqual(["おどろかなければ"]);
      expect(words("気をつけていなければ。")).toEqual(["気", "つけていなければ"]);
      expect(words("おちていなければ。")).toEqual(["おちていなければ"]);
      expect(words("およいでいなければ。")).toEqual(["およいでいなければ"]);

      // Bug 9: single-kanji godan -う います/やすい/にくい/すぎる and counter/pronoun + いました guard
      expect(words("言います。")).toEqual(["言います"]);
      expect(words("言いますよ。")).toEqual(["言いますよ"]);
      expect(words("言いますか。")).toEqual(["言います"]);
      expect(words("会います。")).toEqual(["会います"]);
      expect(words("歌います。")).toEqual(["歌います"]);
      expect(words("拾います。")).toEqual(["拾います"]);
      expect(words("追います。")).toEqual(["追います"]);
      expect(words("吸います。")).toEqual(["吸います"]);
      expect(words("襲います。")).toEqual(["襲います"]);
      expect(words("雇います。")).toEqual(["雇います"]);
      expect(words("言いやすい。")).toEqual(["言いやすい"]);
      expect(words("言いにくい。")).toEqual(["言いにくい"]);
      expect(words("言いすぎる。")).toEqual(["言いすぎる"]);
      expect(words("3人いました。")).toEqual(["人"]);
      expect(words("誰いましたか。")).toEqual(["誰"]);

      // Bug 10: ね okurigana bridge (訪ねる / 尋ねる / 死ねない)
      expect(words("訪ねました。")).toEqual(["訪ねました"]);
      expect(words("訪ねた。")).toEqual(["訪ねた"]);
      expect(words("訪ねて。")).toEqual(["訪ねて"]);
      expect(words("訪ねない。")).toEqual(["訪ねない"]);
      expect(words("訪ねなかった。")).toEqual(["訪ねなかった"]);
      expect(words("訪ねれば。")).toEqual(["訪ねれば"]);
      expect(words("訪ねられる。")).toEqual(["訪ねられる"]);
      expect(words("訪ねたい。")).toEqual(["訪ねたい"]);
      expect(words("尋ねました。")).toEqual(["尋ねました"]);
      expect(words("尋ねた。")).toEqual(["尋ねた"]);
      expect(words("尋ねれば。")).toEqual(["尋ねれば"]);
      expect(words("死ねない。")).toEqual(["死ねない"]);
      expect(words("死ねなかった。")).toEqual(["死ねなかった"]);

      // Bug 11: ますます adverb
      expect(words("ますます増えた。")).toEqual(["ますます", "増えた"]);
      expect(words("ますます面白い。")).toEqual(["ますます", "面白い"]);
    });

    it("prevents FR article-stripped noun matchers and clitic+noun matchers from hijacking verbs in tokenizeTextWithGlossary", () => {
      const lookup = buildReadingWordLookup({
        language: "FR",
        glossary: [
          { word: "porter", meaning: "to carry, wear" },
          { word: "la porte", meaning: "door" },
        ],
        allItems: [],
      });

      const s1 = tokenizeTextWithGlossary("Il porte la porte.", "FR", lookup);
      const s1Matches = s1.filter((s) => s.entry).map((s) => ({ text: s.text, word: s.entry?.word }));
      expect(s1Matches).toEqual([
        { text: "porte", word: "porter" },
        { text: "la porte", word: "la porte" },
      ]);

      const s2 = tokenizeTextWithGlossary("Il la porte.", "FR", lookup);
      const s2Matches = s2.filter((s) => s.entry).map((s) => ({ text: s.text, word: s.entry?.word }));
      expect(s2Matches).toEqual([{ text: "porte", word: "porter" }]);

      const s3 = tokenizeTextWithGlossary("Il porte une porte.", "FR", lookup);
      const s3Matches = s3.filter((s) => s.entry).map((s) => ({ text: s.text, word: s.entry?.word }));
      expect(s3Matches).toEqual([
        { text: "porte", word: "porter" },
        { text: "porte", word: "la porte" },
      ]);

      const s4 = tokenizeTextWithGlossary("Donnez-nous la porte.", "FR", lookup);
      const s4Matches = s4.filter((s) => s.entry).map((s) => ({ text: s.text, word: s.entry?.word }));
      expect(s4Matches).toEqual([{ text: "la porte", word: "la porte" }]);
    });
  });
});
