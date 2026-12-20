import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { detectCustomChatLanguage } from "@/components/essays/ChatPracticePanel";
import { checkClozeAnswer, checkFormationAnswerWithDetail } from "@/lib/formation-drill";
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

function words(text: string, options?: { leadingKanji?: string }): string[] {
  return segmentJpPlainTappableWords(text, options).map((w) => w.text);
}

function fmt(text: string): string {
  return annotateJapaneseText(text, EMPTY_KANJI, true)
    .map((part) => (part.furigana ? `${part.text}[${part.furigana}]` : part.text))
    .join("");
}

describe("Round 88 audit fixes (Tracks 2, 3, and 7)", () => {
  describe("Track 3: Dev timer OS sleep, pre-Dev wake guard, and multi-tab/multi-device expiry", () => {
    it("guards Watch/Ask sleep gaps without logging fake seconds and passes awayStartedAtMs", () => {
      const trackerSrc = readSrc("src/components/ActiveStudyTimeTracker.tsx");
      const providerSrc = readSrc("src/context/NookProvider.tsx");
      expect(trackerSrc).toContain("if (rawGapMs > DEV_AWAY_LIMIT_MS)");
      expect(trackerSrc).toContain("awayStartedAtMs: prevTick");
      expect(trackerSrc).toContain("const isPlayingWatch = categoryRef.current === \"watch\" && watchPlayingRef.current;");
      expect(trackerSrc).toContain("if (document.visibilityState !== \"visible\") return;");
      expect(trackerSrc).toContain("if (prevCloudUserIdRef.current && !cloudSyncReadyRef.current) return;");
      expect(providerSrc).toContain("if (rawElapsedSec <= DEV_AWAY_TIMEOUT_SECONDS) return;");
      expect(providerSrc).toContain("window.localStorage.getItem(STORAGE_KEY)");
      expect(providerSrc).toContain("!cloudSyncReadyRef.current");
    });
  });

  describe("Track 2: Even-digit counter folding, JP/FR Cloze mistake hints, and furigana boundaries", () => {
    it("matches kanji numerals against even-digit counters in checkClozeAnswer", () => {
      const cases: Array<[string, string]> = [
        ["にほんごを十か月べんきょうしました。", "日本語を10か月勉強しました。"],
        ["でんしゃで三十分かかります。", "電車で30分かかります。"],
        ["わたしは十時間ねました。", "私は10時間寝ました。"],
        ["私は十個たべました。", "私は10個食べました。"],
        ["私は二千円はらいました。", "私は2000円払いました。"],
        ["今日は十二時におきます。", "今日は12時に起きます。"],
      ];
      for (const [userInput, accepted] of cases) {
        expect(
          checkClozeAnswer({
            userInput,
            acceptedAnswers: [accepted],
            language: "JP",
          }).passed
        ).toBe(true);
      }
    });

    it("avoids false JP Cloze dictionary-form, hearsay そうです, and adverb voicing hints while supporting inline ruby and + baseVerb", () => {
      // Polite ます-form, nouns, na-adjectives, and dict-preserving cards must not show dict-form hint
      expect(
        checkClozeAnswer({
          userInput: "泳ぎます",
          acceptedAnswers: ["泳ぐ", "およぐ"],
          language: "JP",
          baseVerb: "泳ぎます",
        }).mistakeHint
      ).toBeUndefined();
      expect(
        checkClozeAnswer({
          userInput: "北海道",
          acceptedAnswers: ["北海道だ", "ほっかいどうだ"],
          language: "JP",
          baseVerb: "北海道",
        }).mistakeHint
      ).toBeUndefined();
      expect(
        checkClozeAnswer({
          userInput: "複雑",
          acceptedAnswers: ["複雑なので", "ふくざつなので"],
          language: "JP",
          baseVerb: "複雑 (な-adj) + ので",
        }).mistakeHint
      ).toBeUndefined();
      expect(
        checkClozeAnswer({
          userInput: "捨てる",
          acceptedAnswers: ["すてるな", "捨てるな"],
          language: "JP",
          baseVerb: "捨てる",
        }).mistakeHint
      ).toBeUndefined();

      // Polite baseVerb + ます + suffix should show "Drop ます", not dict-form hint
      const masuBeforeNagara = checkClozeAnswer({
        userInput: "飲みますながら",
        acceptedAnswers: ["飲みながら", "のみながら"],
        language: "JP",
        baseVerb: "飲みます",
      });
      expect(masuBeforeNagara.mistakeHint?.en).toMatch(/Drop ます/);

      // Hearsay そうです (takes plain form) must NOT ask for ます-stem; appearance そうです still does
      expect(
        checkClozeAnswer({
          userInput: "行くそうです",
          acceptedAnswers: ["行ったそうです", "いったそうです"],
          language: "JP",
          baseVerb: "行く",
        }).mistakeHint
      ).toBeUndefined();
      expect(
        checkClozeAnswer({
          userInput: "降るそうです",
          acceptedAnswers: ["降りそうです", "ふりそうです"],
          language: "JP",
          baseVerb: "降る",
        }).mistakeHint?.en
      ).toMatch(/ます-stem/);

      // Non-verb adverbs また/まだ and なんて/なんで must NOT trigger voicing hints
      expect(
        checkClozeAnswer({
          userInput: "また",
          acceptedAnswers: ["まだ"],
          language: "JP",
        }).mistakeHint
      ).toBeUndefined();
      expect(
        checkClozeAnswer({
          userInput: "なんて",
          acceptedAnswers: ["なんで"],
          language: "JP",
        }).mistakeHint
      ).toBeUndefined();

      // Inline ruby in before/baseVerb and "+ gloss" in baseVerb still produce targeted hints
      expect(
        checkClozeAnswer({
          userInput: "毎日のむながら",
          before: "毎日[まいにち]",
          acceptedAnswers: ["飲みながら", "のみながら"],
          language: "JP",
          baseVerb: "飲[の]む",
        }).mistakeHint?.en
      ).toMatch(/ます-stem/);
      expect(
        checkClozeAnswer({
          userInput: "書くやすい",
          before: "このペンはとても",
          after: "です。",
          acceptedAnswers: ["書きやすい", "かきやすい"],
          language: "JP",
          baseVerb: "書く + easy to",
        }).mistakeHint?.en
      ).toMatch(/ます-stem/);
    });

    it("handles FR elided frames, word boundaries, non-reflexive pronouns, and irregular -s participles cleanly", () => {
      // Non-reflexive subject/object pronouns must NOT trigger reflexive hints
      expect(
        checkClozeAnswer({
          userInput: "vous devriez",
          before: "Pour mieux dormir, vous",
          after: "éteindre les écrans plus tôt.",
          acceptedAnswers: ["devriez"],
          language: "FR",
          baseVerb: "devoir",
        }).mistakeHint
      ).toBeUndefined();
      expect(
        checkFormationAnswerWithDetail("la visitons", ["la", "nous la visitons"], "FR", "la")
          .mistakeHint
      ).toBeUndefined();
      expect(
        checkClozeAnswer({
          userInput: "as dit",
          before: "Tu",
          after: "la vérité.",
          acceptedAnswers: ["m'as dit"],
          language: "FR",
          baseVerb: "dire",
        }).mistakeHint
      ).toBeUndefined();

      // Elided before frame (j’) & word-boundary safety when after is punctuation-only
      expect(
        checkClozeAnswer({
          userInput: "Si j’avais lu sa biographie plus tôt, j’serais su répondre à cette question.",
          before: "Si j’avais lu sa biographie plus tôt, j’",
          after: "répondre à cette question.",
          acceptedAnswers: ["aurais su"],
          language: "FR",
          baseVerb: "savoir",
        }).mistakeHint?.en
      ).toMatch(/avoir.*être/);
      expect(
        checkClozeAnswer({
          userInput: "Si j’avais lu sa biographie plus tôt, j’aurais sue répondre à cette question.",
          before: "Si j’avais lu sa biographie plus tôt, j’",
          after: "répondre à cette question.",
          acceptedAnswers: ["aurais su"],
          language: "FR",
          baseVerb: "savoir",
        }).mistakeHint?.en
      ).toMatch(/past participle agreement/i);
      expect(
        checkClozeAnswer({
          userInput: "jeter",
          before: "Je ",
          after: ".",
          acceptedAnswers: ["jette"],
          language: "FR",
          baseVerb: "jeter",
        }).mistakeHint?.en
      ).toMatch(/infinitive/i);
      expect(
        checkClozeAnswer({
          userInput: "jouer",
          before: "J'",
          after: ".",
          acceptedAnswers: ["ai joué"],
          language: "FR",
          baseVerb: "jouer",
        }).mistakeHint?.en
      ).toMatch(/infinitive/i);

      // Irregular -s participles, adjectives, and avoir idioms must NOT trigger agreement/auxiliary hints
      expect(
        checkClozeAnswer({
          userInput: "a mi",
          acceptedAnswers: ["a mis"],
          language: "FR",
          baseVerb: "mettre",
        }).mistakeHint
      ).toBeUndefined();
      expect(
        checkClozeAnswer({
          userInput: "ai compri",
          acceptedAnswers: ["ai compris"],
          language: "FR",
          baseVerb: "comprendre",
        }).mistakeHint
      ).toBeUndefined();
      expect(
        checkClozeAnswer({
          userInput: "est content",
          acceptedAnswers: ["est contente"],
          language: "FR",
        }).mistakeHint
      ).toBeUndefined();
      expect(
        checkClozeAnswer({
          userInput: "suis froid",
          acceptedAnswers: ["ai froid"],
          language: "FR",
          baseVerb: "avoir",
        }).mistakeHint
      ).toBeUndefined();
    });

    it("keeps verb/adjective furigana after digit counters and annotates month/hour 前/半 and 数ヶ月", () => {
      expect(fmt("500円高いです。")).toContain("高[たか]い");
      expect(fmt("100円安いです。")).toContain("安[やす]い");
      expect(fmt("1000円借りました。")).toContain("借[か]りました");
      expect(fmt("3軒回りました。")).toContain("回[まわ]りました");
      expect(fmt("3回分けました。")).toContain("分[わ]けました");
      expect(fmt("3年次の授業")).not.toContain("次[つぎ]");

      expect(fmt("一ヶ月前に引っ越しました。")).toContain("一ヶ月前[いっかげつまえ]");
      expect(fmt("七か月前")).toContain("七か月前[ななかげつまえ]");
      expect(fmt("何ヶ月前ですか。")).toContain("何ヶ月前[なんかげつまえ]");
      expect(fmt("三時間前に着きました。")).toContain("三時間前[さんじかんまえ]");
      expect(fmt("四時間半かかりました。")).toContain("四時間半[よじかんはん]");
      expect(fmt("数ヶ月かかります。")).toContain("数ヶ月[すうかげつ]");

      expect(
        checkClozeAnswer({
          userInput: "500円たかいです。",
          acceptedAnswers: ["500円高いです。"],
          language: "JP",
        }).passed
      ).toBe(true);
      expect(
        checkClozeAnswer({
          userInput: "いっかげつまえにひっこしました。",
          acceptedAnswers: ["一ヶ月前に引っ越しました。"],
          language: "JP",
        }).passed
      ).toBe(true);
      expect(
        checkClozeAnswer({
          userInput: "すうかげつかかります。",
          acceptedAnswers: ["数ヶ月かかります。"],
          language: "JP",
        }).passed
      ).toBe(true);
    });
  });

  describe("Track 7: JP segmentation and FR chat lookup / topic language detection", () => {
    it("preserves たね after particles and i-adjectives while still merging 消したね and 書いたよ", () => {
      expect(words("小さいたねをまいた")).toEqual(["小さい", "たね", "まい"]);
      expect(words("大きいたねを見つけた")).toEqual(["大きい", "たね", "見つけた"]);
      expect(words("土にたねをまく")).toContain("たね");
      expect(words("畑でたねをまく")).toContain("たね");
      expect(words("ちいさいたね")).toEqual(["ちいさい", "たね"]);
      expect(words("消したね")).toEqual(["消した"]);
      expect(words("書いたよ")).toEqual(["書いた"]);
    });

    it("does not turn counter 回 into verb 回す while keeping verb 回した intact", () => {
      expect(words("練習を3回しました")).not.toContain("回しました");
      expect(words("深呼吸を2回して")).not.toContain("回して");
      expect(words("1回した")).not.toContain("回した");
      expect(words("何回しましたか")).not.toContain("回しました");
      expect(words("ハンドルを回した")).toContain("回した");
    });

    it("merges ぬれた/ぬれていた/ふいた/ふいています, おわらい, おぼえたかった, あそびたかった, and おかあちゃんと", () => {
      expect(words("はもうやんでいて、ぬれた", { leadingKanji: "雨" })).toContain("ぬれた");
      expect(words("ぬれていた")).toEqual(["ぬれていた"]);
      expect(words("ぬれていました")).toEqual(["ぬれていました"]);
      expect(words("ふいています")).toEqual(["ふいています"]);
      expect(words("ふいていた")).toEqual(["ふいていた"]);
      expect(words("ふいた")).toEqual(["ふいた"]);
      expect(words("おわらいを見る")).toEqual(["おわらい", "見る"]);
      expect(words("おぼえたかった")).toEqual(["おぼえたかった"]);
      expect(words("あそびたかった")).toEqual(["あそびたかった"]);
      expect(words("おかあちゃんと出かけた")).toEqual(["おかあちゃん", "出かけた"]);
    });

    it("detects inflected FR/JP hints, FR topics with Brazilian places, and avoids EN pour/Mon-Fri false positives", () => {
      expect(detectCustomChatLanguage("La cuisine française", "JP")).toBe("FR");
      expect(detectCustomChatLanguage("Cultura francesa", "JP")).toBe("FR");
      expect(detectCustomChatLanguage("Música francesa", "JP")).toBe("FR");
      expect(detectCustomChatLanguage("Comida japonesa", "FR")).toBe("JP");
      expect(detectCustomChatLanguage("Parler de São Paulo", "JP")).toBe("FR");
      expect(detectCustomChatLanguage("Mon voyage à São Paulo", "JP")).toBe("FR");
      expect(detectCustomChatLanguage("J'habite à Brasília", "JP")).toBe("FR");
      expect(detectCustomChatLanguage("Pour over coffee ritual", "JP")).toBe("JP");
      expect(detectCustomChatLanguage("My Mon-Fri morning routine", "JP")).toBe("JP");
      expect(detectCustomChatLanguage("Copo d’água e hábitos saudáveis", "JP")).toBe("JP");
    });

    it("handles FR clitics leur en, ça/cela, negated modals, and le/la/les leur in glossary highlighting", () => {
      expect(getFrenchHomographCacheScope("fait", "Elle leur en ")).toBe("verb:en");
      expect(getFrenchHomographCacheScope("montre", "Je leur en ")).toBe("verb:en");
      expect(getFrenchHomographCacheScope("est", "Ça l'")).toBe("verb");
      expect(getFrenchHomographCacheScope("est", "Cela l'")).toBe("verb");
      expect(getFrenchHomographCacheScope("fait", "Ça en ")).toBe("verb:en");
      expect(getFrenchHomographCacheScope("montre", "Ça leur ")).toBe("verb:leur");
      expect(getFrenchHomographCacheScope("montre", "Cela la ")).toBe("verb:la");

      const lookup = buildReadingWordLookup({
        language: "FR",
        glossary: [
          { word: "montrer", meaning: "to show" },
          { word: "donner", meaning: "to give" },
          { word: "porter", meaning: "to carry" },
        ],
        allItems: [],
      });
      expect(tokenizeTextWithGlossary("Je le leur montre.", "FR", lookup).some((t) => t.entry?.word === "montrer")).toBe(true);
      expect(tokenizeTextWithGlossary("Il la leur donne.", "FR", lookup).some((t) => t.entry?.word === "donner")).toBe(true);
      expect(tokenizeTextWithGlossary("Ça leur montre.", "FR", lookup).some((t) => t.entry?.word === "montrer")).toBe(true);
      expect(tokenizeTextWithGlossary("Cela la porte.", "FR", lookup).some((t) => t.entry?.word === "porter")).toBe(true);

      const chatSrc = readSrc("src/components/essays/ChatPracticePanel.tsx");
      expect(chatSrc).toContain("(?:\\s+(?:pas|plus|jamais))?");
      expect(chatSrc).toContain("isFrPrepOrNegInfinitive");
      expect(chatSrc).toContain("isFrTeImperative");
    });
  });
});
