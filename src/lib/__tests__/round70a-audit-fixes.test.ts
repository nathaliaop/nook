import { describe, expect, it } from "vitest";
import { SEED_STUDY_ITEMS } from "@/data/curriculum-seed";
import { decodeHtmlEntities, extractArticleFromHtml } from "@/lib/article-extract";
import { checkClozeAnswer, matchesSampleAnswerExactly } from "@/lib/formation-drill";
import { annotateJapaneseText } from "@/lib/furigana";
import { resolveClozeAccentTypedWord } from "@/lib/minor-slips";
import { normalizeCardDefinition } from "@/lib/typography";
import { buildCurriculumVocabIndex, isWordInCurriculumIndex } from "@/lib/vocab-filter";
import { cleanPastedTranscript } from "@/lib/youtube-captions";

const toInlineRuby = (text: string, studied = new Set<string>(), showAll = true) =>
  annotateJapaneseText(text, studied, showAll)
    .map((seg) => (seg.furigana ? `${seg.text}[${seg.furigana}]` : seg.text))
    .join("");

describe("Round 70a audit fixes", () => {
  describe("Track 5: article-extract.ts & youtube-captions.ts", () => {
    it("handles straight double quotes after apostrophes/elisions/hyphens around em dashes", () => {
      expect(decodeHtmlEntities('l\'"&mdash; exception"')).toBe('l\'"exception"');
      expect(decodeHtmlEntities('l’"&mdash; exception"')).toBe('l’"exception"');
      expect(decodeHtmlEntities('anti-"&mdash; réforme"')).toBe('anti-"réforme"');
      expect(decodeHtmlEntities('l\'"exception &mdash; " et "&mdash; fin"')).toBe(
        'l\'"exception" et "fin"'
      );
      expect(decodeHtmlEntities('\'"Wait &mdash; "\'')).toBe('\'"Wait"\'');
      // Measurement quotes still do not open quote parity
      expect(decodeHtmlEntities('The 12" &mdash; steel pipe')).toBe('The 12", steel pipe');
    });

    it("preserves spacing after ASCII comma during double-comma em-dash deduplication", () => {
      expect(decodeHtmlEntities("Bonjour, &mdash; ,dit-il")).toBe("Bonjour, dit-il");
      expect(decodeHtmlEntities("Bonjour, &mdash; ,&eacute;tait")).toBe("Bonjour, était");
      expect(decodeHtmlEntities("Bonjour, &mdash; , dit-il")).toBe("Bonjour, dit-il");
      expect(decodeHtmlEntities("彼は言った、&mdash; 、そうだ")).toBe("彼は言った、そうだ");
    });

    it("does not inject spaces for React/Next/Vue SSR HTML comments", () => {
      const jpHtml = `
        <html><head><title>第<!-- -->3<!-- -->回：日本の働き方</title></head>
        <body><article>
          <h1>第<!-- -->3<!-- -->回：日本の働き方</h1>
          <p>今日は<!-- -->3<!-- -->時間ほど静かな公園を散歩しました。とても気持ちよかったです。</p>
          <p>夕方には<ruby>漢字<rt><!-- </rt> -->かんじ</rt></ruby>の練習を少し続けてから家に帰りました。</p>
        </article></body></html>
      `;
      const jp = extractArticleFromHtml(jpHtml, "https://example.com/jp");
      expect(jp.title).toBe("第3回：日本の働き方");
      expect(jp.paragraphs[0]).toContain("今日は3時間ほど");
      expect(jp.paragraphs[1]).toContain("漢字の練習");
      expect(jp.paragraphs[1]).not.toContain("かんじ");

      const frHtml = `
        <html><body><article>
          <p>Les réformes de l'<!-- -->année précédente ont transformé le secteur agricole en France.</p>
          <p>Les agriculteurs ont adapté leurs méthodes pour protéger les sols durablement.</p>
        </article></body></html>
      `;
      const fr = extractArticleFromHtml(frHtml, "https://example.com/fr");
      expect(fr.paragraphs[0]).toContain("l'année précédente");
    });

    it("does not strip non-timestamp NN:NN prefixes with invalid minutes/seconds", () => {
      expect(cleanPastedTranscript("75:90 est le score final du match.")).toBe(
        "75:90 est le score final du match."
      );
      expect(cleanPastedTranscript("01:15 Bonjour à tous.")).toBe("Bonjour à tous.");
    });
  });

  describe("Track 2: furigana.ts, formation-drill.ts, vocab-filter.ts, minor-slips.ts, typography.ts", () => {
    it("preserves cross-boundary context and compound-kanji guards across inline ruby tokens", () => {
      expect(toInlineRuby("道[みち]が空いています。")).toBe("道[みち]が空[す]いています。");
      expect(toInlineRuby("お腹[おなか]が空いています。")).toBe("お腹[おなか]が空[す]いています。");
      expect(toInlineRuby("気[き]に入っています。")).toBe("気[き]に入[い]っています。");
      expect(toInlineRuby("洗[せん]車します。")).toBe("洗[せん]車します。");
      expect(toInlineRuby("電[でん]車に乗ります。")).toBe("電[でん]車[しゃ]に乗[の]ります。");
    });

    it("preserves cross-boundary context for ruby-bearing JP Cloze frames and answers", () => {
      expect(
        checkClozeAnswer({
          userInput: "でんしゃをおります",
          acceptedAnswers: ["を"],
          before: "電車[でんしゃ]",
          after: "降ります。",
          language: "JP",
        }).passed
      ).toBe(true);
      expect(
        checkClozeAnswer({
          userInput: "でんしゃをふります",
          acceptedAnswers: ["を"],
          before: "電車[でんしゃ]",
          after: "降ります。",
          language: "JP",
        }).passed
      ).toBe(false);

      expect(
        checkClozeAnswer({
          userInput: "みちがすいています",
          acceptedAnswers: ["が"],
          before: "道[みち]",
          after: "空いています。",
          language: "JP",
        }).passed
      ).toBe(true);
      expect(
        checkClozeAnswer({
          userInput: "みちがあいています",
          acceptedAnswers: ["が"],
          before: "道[みち]",
          after: "空いています。",
          language: "JP",
        }).passed
      ).toBe(false);

      expect(
        checkClozeAnswer({
          userInput: "きにいっています",
          acceptedAnswers: ["に"],
          before: "気[き]",
          after: "入っています。",
          language: "JP",
        }).passed
      ).toBe(true);
      expect(
        checkClozeAnswer({
          userInput: "きにはいっています",
          acceptedAnswers: ["に"],
          before: "気[き]",
          after: "入っています。",
          language: "JP",
        }).passed
      ).toBe(false);

      expect(
        checkClozeAnswer({
          userInput: "おりますいえにかえります",
          acceptedAnswers: ["降ります。家[いえ]に帰ります"],
          before: "電車を",
          after: "。",
          language: "JP",
        }).passed
      ).toBe(true);
      expect(
        checkClozeAnswer({
          userInput: "ふりますいえにかえります",
          acceptedAnswers: ["降ります。家[いえ]に帰ります"],
          before: "電車を",
          after: "。",
          language: "JP",
        }).passed
      ).toBe(false);
    });

    it("folds fullwidth hyphen and apostrophes in JP Cloze and exact match", () => {
      expect(
        checkClozeAnswer({
          userInput: "ｋｏ－ｈｉ－",
          acceptedAnswers: ["コーヒー"],
          language: "JP",
        }).passed
      ).toBe(true);
      expect(
        checkClozeAnswer({
          userInput: "ｈｏｎ＇ｙａ",
          acceptedAnswers: ["本屋"],
          language: "JP",
        }).passed
      ).toBe(true);
      expect(
        matchesSampleAnswerExactly({
          userInput: "ｋｏ－ｈｉ－",
          sampleAnswer: "こーひー",
          language: "JP",
        })
      ).toBe(true);
    });

    it("matches o-row choonpu Hepburn/hiragana, fullwidth digits/ASCII, and curly apostrophes in vocab-filter", () => {
      const idx = buildCurriculumVocabIndex(SEED_STUDY_ITEMS);
      expect(isWordInCurriculumIndex("koohii", "", "JP", idx)).toBe(true);
      expect(isWordInCurriculumIndex("nooto", "", "JP", idx)).toBe(true);
      expect(isWordInCurriculumIndex("repooto", "", "JP", idx)).toBe(true);
      expect(isWordInCurriculumIndex("supootsu", "", "JP", idx)).toBe(true);
      expect(isWordInCurriculumIndex("こおひい", "", "JP", idx)).toBe(true);
      expect(isWordInCurriculumIndex("珈琲", "こおひい", "JP", idx)).toBe(true);
      expect(isWordInCurriculumIndex("１日", "ついたち", "JP", idx)).toBe(true);
      expect(isWordInCurriculumIndex("ｉＰＳ細胞", "アイピーエスさいぼう", "JP", idx)).toBe(true);
      expect(isWordInCurriculumIndex("hon’ya", "", "JP", idx)).toBe(true);
      expect(isWordInCurriculumIndex("ｋｏ－ｈｉ－", "", "JP", idx)).toBe(true);
    });

    it("handles hyphenated French Cloze boundaries and accent isolation", () => {
      expect(
        checkClozeAnswer({
          userInput: "Où était-il ?",
          acceptedAnswers: ["était"],
          before: "Où",
          after: "-il ?",
          language: "FR",
        }).passed
      ).toBe(true);
      expect(resolveClozeAccentTypedWord("Peut-etre qu'il vient.", "être")).toBe("etre");
      expect(resolveClozeAccentTypedWord("Ecoutez-moi bien.", "écoutez")).toBe("Ecoutez");
    });

    it("does not leave dangling or doubled commas in normalizeCardDefinition", () => {
      expect(normalizeCardDefinition("prohibition;")).toBe("prohibition");
      expect(normalizeCardDefinition("; ban")).toBe("ban");
      expect(normalizeCardDefinition("a;; b")).toBe("a, b");
      expect(normalizeCardDefinition("prohibition; ban")).toBe("prohibition, ban");
    });
  });
});
