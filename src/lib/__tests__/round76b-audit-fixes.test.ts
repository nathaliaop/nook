import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { isFrenchEtePastParticiple } from "@/components/essays/ChatPracticePanel";
import { isSameJapaneseAnswerIgnoringScript } from "@/components/study/ProductionFeedbackCard";
import { SEED_STUDY_ITEMS } from "@/data/curriculum-seed";
import { detectArticleLanguage } from "@/lib/article-extract";
import { splitEssayCorrectionNote } from "@/lib/essay-annotations";
import { checkClozeAnswer } from "@/lib/formation-drill";
import {
  buildReadingWordLookup,
  getFrenchHomographCacheScope,
  lookupJpKanjiDefinition,
  segmentJpPlainTappableWords,
  tokenizeTextWithGlossary,
} from "@/lib/reading-helpers";

describe("Round 76b audit fixes", () => {
  describe("Track 1 & mirrored Track 2: kana-expanded inline ruby projection and StudyStream deps", () => {
    it("prevents zero-score interior sub-run false positives and false negatives in ProductionFeedbackCard", () => {
      // False positives fixed
      expect(
        isSameJapaneseAnswerIgnoringScript("りょこうしゃの行き", "旅[りょ]行[こう]社[しゃ]のこうき")
      ).toBe(false);
      expect(
        isSameJapaneseAnswerIgnoringScript("しんぶんしゃで聞しょう", "新[しん]聞[ぶん]社[しゃ]でぶんしょう")
      ).toBe(false);

      // False negatives fixed
      expect(
        isSameJapaneseAnswerIgnoringScript("図しょかんで書きます", "図[と]書[しょ]館[かん]でかきます")
      ).toBe(true);
      expect(
        isSameJapaneseAnswerIgnoringScript(
          "としょかんで薔薇を書きます",
          "図[と]書[しょ]館[かん]で薔薇[ばら]をかきます"
        )
      ).toBe(true);
      expect(
        isSameJapaneseAnswerIgnoringScript(
          "あめ、そら、かぜで、みせが開いて、おなかが空きました。",
          "雨、空[そら]、風で、店が開[ひら]いて、おなかがすきました。"
        )
      ).toBe(true);
      expect(
        isSameJapaneseAnswerIgnoringScript("いま、私、ほん。私です", "今、私[わたくし]、本。わたしです")
      ).toBe(true);

      // Unrelated bare kanji compounds no longer suppress valid intra-run sub-runs
      expect(
        isSameJapaneseAnswerIgnoringScript("一さつの本とひとりです", "一[いっ]冊[さつ]の本と一人です")
      ).toBe(true);
      expect(
        isSameJapaneseAnswerIgnoringScript("一さつの本と一番です", "一[いっ]冊[さつ]の本と一番です")
      ).toBe(true);

      // Unified full-run + sub-run scoring picks stronger right-context sub-run over weaker full run
      expect(
        isSameJapaneseAnswerIgnoringScript(
          "これは私たちです。それはわたし、本です。",
          "これは私[わたくし]達[たち]です。それは私[わたし]、本です。"
        )
      ).toBe(true);

      // Ellipsis, wave dash, and quote punctuation at boundaries do not block projection
      expect(isSameJapaneseAnswerIgnoringScript("あかい薔薇", "赤い薔薇[ばら]…")).toBe(true);
      expect(isSameJapaneseAnswerIgnoringScript("あかい薔薇", "赤い薔薇[ばら]〜")).toBe(true);
      expect(isSameJapaneseAnswerIgnoringScript("あかい薔薇", "“赤い薔薇[ばら]”")).toBe(true);
    });

    it("mirrors the kana-expanded inline ruby fixes in checkClozeAnswer", () => {
      expect(
        checkClozeAnswer({
          userInput: "りょこうしゃの行き",
          acceptedAnswers: ["旅[りょ]行[こう]社[しゃ]のこうき"],
          language: "JP",
        }).passed
      ).toBe(false);
      expect(
        checkClozeAnswer({
          userInput: "図しょかんで書きます",
          acceptedAnswers: ["図[と]書[しょ]館[かん]でかきます"],
          language: "JP",
        }).passed
      ).toBe(true);
      expect(
        checkClozeAnswer({
          userInput: "一さつの本とひとりです",
          acceptedAnswers: ["一[いっ]冊[さつ]の本と一人です"],
          language: "JP",
        }).passed
      ).toBe(true);
      expect(
        checkClozeAnswer({
          userInput: "あかい薔薇",
          acceptedAnswers: ["赤い薔薇[ばら]…"],
          language: "JP",
        }).passed
      ).toBe(true);
    });

    it("extracts currentReviewState with Object.hasOwn for StudyStream handleGrade", () => {
      const src = fs.readFileSync(
        path.resolve(process.cwd(), "src/components/study/StudyStream.tsx"),
        "utf8"
      );
      expect(src).toContain("const currentReviewState =");
      expect(src).toContain("Object.hasOwn(state.reviewStates, currentItem.id)");
    });
  });

  describe("Track 3: TopNav overflow, ARIA semantics, and NookProvider guards", () => {
    it("switches TopNav and RootLayout desktop nav breakpoint to md and exposes ARIA semantics", () => {
      const topNavSrc = fs.readFileSync(
        path.resolve(process.cwd(), "src/components/TopNav.tsx"),
        "utf8"
      );
      const layoutSrc = fs.readFileSync(
        path.resolve(process.cwd(), "src/app/layout.tsx"),
        "utf8"
      );
      expect(topNavSrc).toContain("md:flex");
      expect(topNavSrc).toContain("md:hidden");
      expect(topNavSrc).toContain(
        '<span>{locale === "pt" ? t.common.ask : t.study.askNookTitle}</span>'
      );
      expect(topNavSrc).toContain("aria-pressed={devTimerActive}");
      expect(topNavSrc).toContain('aria-current={active ? "page" : undefined}');
      expect(layoutSrc).toContain("pb-24 md:py-7");
    });

    it("guards NookProvider lookups with Object.hasOwn and keeps clearRepUndo after locked check", () => {
      const src = fs.readFileSync(
        path.resolve(process.cwd(), "src/context/NookProvider.tsx"),
        "utf8"
      );
      expect(src).toContain("Object.hasOwn(next.settings.studyCalendar, prev.dailyEffort.studyDate)");
      expect(src).toContain("Object.hasOwn(prev.chapterProgress, readingId)");
      expect(src).toContain(
        "[enqueueCloudWork, hydrated, resetAccountScopedState, safeListOfflineMutations, syncDownForUser]"
      );
      const setDefiIdx = src.indexOf("const setDefiLessonMode =");
      const setDefiSnippet = src.slice(setDefiIdx, setDefiIdx + 360);
      expect(setDefiSnippet.indexOf('if (currentStatus === "locked") return;')).toBeLessThan(
        setDefiSnippet.indexOf("clearRepUndo();")
      );
    });
  });

  describe("Track 5: article-extract French elision vowels", () => {
    it("does not misclassify English apostrophe plurals/contractions or Portuguese d'água as FR", () => {
      expect(
        detectArticleLanguage(
          "The company and lab increased R&D's annual budget by ten percent."
        )
      ).toBe("EN");
      expect(
        detectArticleLanguage(
          "The students earned mostly A's, B's, and C's on spring exams."
        )
      ).toBe("EN");
      expect(
        detectArticleLanguage("C'mon, let us meet at the cafe and walk home together.")
      ).toBe("EN");
      expect(
        detectArticleLanguage(
          "O prédio com caixa d'água nova abastece casas modernas para moradores locais."
        )
      ).toBe("PT");
      expect(
        detectArticleLanguage("L'histoire d'un été heureux commence ici.")
      ).toBe("FR");
    });
  });

  describe("Track 7: reading-helpers, ChatPracticePanel, GradedReaderView, and essay-annotations", () => {
    const lk = buildReadingWordLookup({
      language: "JP",
      glossary: [],
      allItems: SEED_STUDY_ITEMS,
    });

    it("does not let godan potential_e_stem hijack distinct unseeded ichidan verbs", () => {
      expect(lookupJpKanjiDefinition("込", "めて叫んだのです。", lk)).toBeUndefined();
      expect(lookupJpKanjiDefinition("立", "てて切れてしまいました", lk)).toBeUndefined();
      expect(lookupJpKanjiDefinition("立", "てないように、", lk)).toBeUndefined();
      expect(lookupJpKanjiDefinition("着", "ける", lk)).toBeUndefined();
      expect(lookupJpKanjiDefinition("進", "めた", lk)).toBeUndefined();
      expect(lookupJpKanjiDefinition("休", "める", lk)).toBeUndefined();
      expect(lookupJpKanjiDefinition("痛", "めた", lk)).toBeUndefined();
      expect(lookupJpKanjiDefinition("脱", "げた", lk)).toBeUndefined();
      expect(lookupJpKanjiDefinition("知", "れた", lk)).toBeUndefined();
      // Conditional 〜ば and non-colliding potentials still resolve
      expect(lookupJpKanjiDefinition("立", "てば", lk)?.word).toBe("立つ");
      expect(lookupJpKanjiDefinition("行", "ける", lk)?.word).toBe("行く");
      expect(lookupJpKanjiDefinition("話", "せる", lk)?.word).toBe("話す");
    });

    it("enforces preceding word boundaries on 3+ char non-glossary kana stems", () => {
      const hits = (s: string) =>
        tokenizeTextWithGlossary(s, "JP", lk)
          .filter((seg) => seg.entry)
          .map((seg) => [seg.text, seg.entry!.word]);

      expect(hits("でんきをつけました。").some(([, w]) => w === "気をつける")).toBe(false);
      expect(hits("にっきをつけています。").some(([, w]) => w === "気をつける")).toBe(false);
      expect(hits("げんきをつける。").some(([, w]) => w === "気をつける")).toBe(false);
      expect(hits("いえでかけました。").some(([, w]) => w === "出かける")).toBe(false);
      expect(hits("うみでかけました。").some(([, w]) => w === "出かける")).toBe(false);
      expect(hits("ともだちとでかけました。").some(([, w]) => w === "出かける")).toBe(true);
      expect(hits("きょうはきをつけてください。").some(([, w]) => w === "気をつける")).toBe(true);
    });

    it("suppresses ambiguous pure-hiragana curriculum verbs in cross-headword collisions", () => {
      const matchedWords = (s: string) =>
        tokenizeTextWithGlossary(s, "JP", lk)
          .filter((seg) => seg.entry)
          .map((seg) => seg.entry!.word);

      expect(matchedWords("穏やかに声をかけてきた。")).not.toContain("かける");
      expect(matchedWords("めがねをかけています。")).not.toContain("かける");
      expect(matchedWords("日記をつけるようになった。")).not.toContain("つける");
      expect(matchedWords("火をつけたり")).not.toContain("つける");
      expect(matchedWords("かばんにいれました。")).not.toContain("いれる");
      expect(matchedWords("てをあげました。")).not.toContain("あげる");
    });

    it("preserves curriculum words after で/そして and multi-char particles, and guards に+いた", () => {
      const matchedTexts = (s: string) =>
        tokenizeTextWithGlossary(s, "JP", lk)
          .filter((seg) => seg.entry)
          .map((seg) => seg.text);

      // Bug 7: JP_TE_AUX_SPAN_RE must not swallow いくら, いくつ, 送る, 遅れる
      expect(matchedTexts("ぜんぶでいくらですか。")).toContain("いくら");
      expect(matchedTexts("ぜんぶでいくつありますか。")).toContain("いくつ");
      expect(matchedTexts("メールでおくりました。")).toContain("おくりました");
      expect(matchedTexts("でんしゃでおくれました。")).toContain("おくれました");
      expect(matchedTexts("そしていくらですか。")).toContain("いくら");

      // Bug 8: 3-char pure-hiragana words after multi-char particles and matched tokens
      expect(matchedTexts("をして、ガラスのむこうからわたしを")).toContain("わたし");
      expect(matchedTexts("追いかけられてひどい")).toContain("ひどい");
      expect(matchedTexts("それからいつも元気です。")).toContain("いつも");
      expect(matchedTexts("きのうからずっと雨です。")).toContain("ずっと");
      expect(matchedTexts("食べてとてもおいしかった。")).toContain("とても");
      expect(matchedTexts("きのうよりずっと暖かい。")).toContain("ずっと");
      expect(matchedTexts("忙しいけどいつも楽しい。")).toContain("いつも");

      // Bug 11: に + いたくなかった / いたそうだ must not match 痛い
      expect(
        tokenizeTextWithGlossary("ここにいたくなかった。", "JP", lk).some(
          (seg) => seg.entry?.word === "痛い"
        )
      ).toBe(false);
      expect(
        tokenizeTextWithGlossary("そこにいたそうだ。", "JP", lk).some(
          (seg) => seg.entry?.word === "痛い"
        )
      ).toBe(false);
    });

    it("fixes glossary stemmers for 来る/する/いる and compound 2-kanji godan -す します verbs", () => {
      const kuruLk = buildReadingWordLookup({
        language: "JP",
        glossary: [{ word: "来る", reading: "くる", meaning: "to come" }],
        allItems: [],
      });
      expect(
        tokenizeTextWithGlossary("くった", "JP", kuruLk).filter((s) => s.entry)
      ).toEqual([]);

      const iruLk = buildReadingWordLookup({
        language: "JP",
        glossary: [{ word: "いる", meaning: "to exist" }],
        allItems: [],
      });
      expect(
        tokenizeTextWithGlossary("いらない", "JP", iruLk).filter((s) => s.entry)
      ).toEqual([]);

      const suruLk = buildReadingWordLookup({
        language: "JP",
        glossary: [{ word: "する", meaning: "to do" }],
        allItems: [],
      });
      expect(
        tokenizeTextWithGlossary("すった", "JP", suruLk).filter((s) => s.entry)
      ).toEqual([]);

      const miwatasuLk = buildReadingWordLookup({
        language: "JP",
        glossary: [{ word: "見渡します", reading: "みわたします", meaning: "to look out over" }],
        allItems: [],
      });
      expect(lookupJpKanjiDefinition("見渡", "さない", miwatasuLk)?.word).toBe("見渡します");
      expect(lookupJpKanjiDefinition("見渡", "す", miwatasuLk)?.word).toBe("見渡します");
      expect(lookupJpKanjiDefinition("見渡", "する", miwatasuLk)).toBeUndefined();
    });

    it("fixes shipped-story JP segmentation splits for 聞きつけた, 苔むした, そうめん, and polite hiragana verbs", () => {
      expect(
        segmentJpPlainTappableWords("きつけたおばあさんは", { leadingKanji: "聞" }).map(
          (s) => s.text
        )
      ).toEqual(["おばあさん"]);
      expect(
        segmentJpPlainTappableWords("むした", { leadingKanji: "苔" }).map((s) => s.text)
      ).toEqual([]);
      expect(
        segmentJpPlainTappableWords("たいそうめんや", { leadingKanji: "冷" }).map((s) => s.text)
      ).toEqual(["そうめん"]);
      expect(segmentJpPlainTappableWords("はじまりました").map((s) => s.text)).toEqual([
        "はじまりました",
      ]);
      expect(segmentJpPlainTappableWords("おわりました").map((s) => s.text)).toEqual([
        "おわりました",
      ]);
      expect(segmentJpPlainTappableWords("こまります").map((s) => s.text)).toEqual(["こまります"]);
      expect(segmentJpPlainTappableWords("みつけました").map((s) => s.text)).toEqual([
        "みつけました",
      ]);
    });

    it("classifies French été accurately and scopes reader homograph lookups cleanly", () => {
      expect(
        isFrenchEtePastParticiple("été", "Il a en effet été surpris.", "Il a en effet ")
      ).toBe(true);
      expect(
        isFrenchEtePastParticiple("été", "Elle a en fait été acceptée.", "Elle a en fait ")
      ).toBe(true);
      expect(
        isFrenchEtePastParticiple(
          "été",
          "Il a en réalité été très gentil.",
          "Il a en réalité "
        )
      ).toBe(true);
      expect(
        isFrenchEtePastParticiple("été", "Il a voyagé en été.", "Il a voyagé en ")
      ).toBe(false);
      expect(
        isFrenchEtePastParticiple("été", "J'ai rêvé d'un été à Paris.", "J'ai rêvé d'un ")
      ).toBe(false);
      expect(
        isFrenchEtePastParticiple("été", "J'ai adoré l'autre été.", "J'ai adoré l'autre ")
      ).toBe(false);
      expect(isFrenchEtePastParticiple("été", "Cet été a été magnifique.")).toBe(true);

      // GradedReaderView cache scoping separates "been" from "summer" and other FR homographs
      expect(getFrenchHomographCacheScope("été", "elles n’ont jamais ")).toBe("aux");
      expect(getFrenchHomographCacheScope("été", "à la fin de l’")).toBe("noun");
      expect(getFrenchHomographCacheScope("été", "d’un petit orchestre d’")).toBe("noun");
      expect(getFrenchHomographCacheScope("est", "à l’")).toBe("nom");
      expect(getFrenchHomographCacheScope("est", "c’")).toBe("verb");
    });

    it("keeps quoted Japanese sentences intact in splitEssayCorrectionNote", () => {
      expect(
        splitEssayCorrectionNote(
          "Use 「明日学校へ行きます。」 instead of the casual form here."
        )
      ).toEqual(["Use 「明日学校へ行きます。」 instead of the casual form here."]);
      expect(
        splitEssayCorrectionNote(
          "Prefira 「明日学校へ行きます。」 para soar mais natural."
        )
      ).toEqual(["Prefira 「明日学校へ行きます。」 para soar mais natural."]);
      expect(
        splitEssayCorrectionNote("「明日は雨が降ります。」という表現を使いましょう。")
      ).toEqual(["「明日は雨が降ります。」という表現を使いましょう。"]);
      expect(
        splitEssayCorrectionNote("助詞が違います。ここでは「に」を使います。")
      ).toEqual(["助詞が違います。", "ここでは「に」を使います。"]);
    });
  });
});
