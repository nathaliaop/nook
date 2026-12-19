import { afterEach, describe, expect, it, vi } from "vitest";
import { checkClozeAnswer } from "@/lib/formation-drill";
import { decodeHtmlEntities, extractArticleFromHtml } from "@/lib/article-extract";
import {
  extractDocItemsFromBlocks,
  gradeWeeklyComposition,
  parseAiJson,
} from "@/lib/ai/openrouter";
import { createAskInlineMdRe } from "@/components/AskDrawer";
import { parseGrammarConceptSegments } from "@/lib/grammar-concept-links";
import { resolveVocabExampleSpeechText } from "@/lib/audio/tts";

function makeHtml(headInner: string, bodyInner: string): string {
  return `<!doctype html><html><head>${headInner}</head><body><article>${bodyInner}</article></body></html>`;
}

describe("Round 66 wave A audit regression fixes", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it("matches JP Cloze readings with katakana long-vowel marks (ー) in romaji and hiragana", () => {
    expect(
      checkClozeAnswer({
        userInput: "kinouitadaitame-ruwokesahaikenshimashita",
        acceptedAnswers: ["拝見しました"],
        before: "昨日いただいたメールを今朝",
        after: "。",
        language: "JP",
      }).passed
    ).toBe(true);

    expect(
      checkClozeAnswer({
        userInput: "きのういただいためーるをけさはいけんしました",
        acceptedAnswers: ["拝見しました"],
        before: "昨日いただいたメールを今朝",
        after: "。",
        language: "JP",
      }).passed
    ).toBe(true);

    expect(
      checkClozeAnswer({
        userInput: "わたしははしでらーめんをたべます。",
        acceptedAnswers: ["で"],
        before: "わたしははし",
        after: "ラーメンを食べます。",
        language: "JP",
      }).passed
    ).toBe(true);

    expect(
      checkClozeAnswer({
        userInput: "ぶちょうがわたしのれぽーとをチェックしてくださいました",
        acceptedAnswers: ["チェックしてくださいました"],
        before: "部長がわたしのレポートを",
        after: "。",
        language: "JP",
      }).passed
    ).toBe(true);

    expect(
      checkClozeAnswer({
        userInput: "ko-hi-wonomimasu",
        acceptedAnswers: ["コーヒーを飲みます"],
        language: "JP",
      }).passed
    ).toBe(true);
  });

  it("annotates JP Cloze kanji before stripping punctuation and blocks inline ruby injection", () => {
    expect(
      checkClozeAnswer({
        userInput: "しゃちょうはいまかいぎしつにいらっしゃいます",
        acceptedAnswers: ["いらっしゃいます"],
        before: "社長は今、会議室に",
        after: "。",
        language: "JP",
      }).passed
    ).toBe(true);

    expect(
      checkClozeAnswer({
        userInput: "けさかさをもってくるのをわすれました",
        acceptedAnswers: ["持ってくるのを"],
        before: "今朝、傘を",
        after: "忘れました。",
        language: "JP",
      }).passed
    ).toBe(true);

    expect(
      checkClozeAnswer({
        userInput: "いちにちにさんかいくすりをのみます",
        acceptedAnswers: ["飲みます"],
        before: "一日に三回、薬を",
        after: "。",
        language: "JP",
      }).passed
    ).toBe(true);

    expect(
      checkClozeAnswer({
        userInput: "猫[ひま]な",
        acceptedAnswers: ["暇な"],
        language: "JP",
      }).passed
    ).toBe(false);
  });

  it("uses sentence frame context for blank-only JP Cloze readings", () => {
    expect(
      checkClozeAnswer({
        userInput: "おります",
        acceptedAnswers: ["降ります"],
        before: "電車を",
        after: "。",
        language: "JP",
      }).passed
    ).toBe(true);
    expect(
      checkClozeAnswer({
        userInput: "ふります",
        acceptedAnswers: ["降ります"],
        before: "電車を",
        after: "。",
        language: "JP",
      }).passed
    ).toBe(false);

    expect(
      checkClozeAnswer({
        userInput: "すいて",
        acceptedAnswers: ["空いて"],
        before: "おなかが",
        after: "います。",
        language: "JP",
      }).passed
    ).toBe(true);
    expect(
      checkClozeAnswer({
        userInput: "あいて",
        acceptedAnswers: ["空いて"],
        before: "おなかが",
        after: "います。",
        language: "JP",
      }).passed
    ).toBe(false);

    expect(
      checkClozeAnswer({
        userInput: "ひらいて",
        acceptedAnswers: ["開いて"],
        before: "パーティーを",
        after: "います。",
        language: "JP",
      }).passed
    ).toBe(true);
    expect(
      checkClozeAnswer({
        userInput: "かよっています",
        acceptedAnswers: ["通っています"],
        before: "学校へ",
        after: "。",
        language: "JP",
      }).passed
    ).toBe(true);
    expect(
      checkClozeAnswer({
        userInput: "じん",
        acceptedAnswers: ["人"],
        before: "アメリカ",
        after: "です。",
        language: "JP",
      }).passed
    ).toBe(true);
    expect(
      checkClozeAnswer({
        userInput: "ひと",
        acceptedAnswers: ["人"],
        before: "アメリカ",
        after: "です。",
        language: "JP",
      }).passed
    ).toBe(false);
  });

  it("accepts kanji input against kana-only JP Cloze answers and emits particle hints on kanji answers", () => {
    expect(
      checkClozeAnswer({
        userInput: "良くないです",
        acceptedAnswers: ["よくないです"],
        language: "JP",
      }).passed
    ).toBe(true);

    expect(
      checkClozeAnswer({
        userInput: "暇な",
        acceptedAnswers: ["ひまな"],
        before: "今日は",
        after: "んです。",
        language: "JP",
      }).passed
    ).toBe(true);

    expect(
      checkClozeAnswer({
        userInput: "まにあわないばあいわ",
        acceptedAnswers: ["間に合わない場合は"],
        language: "JP",
      })
    ).toEqual({
      passed: false,
      particleTypingHint: { expectedParticle: "は", romajiKey: "ha" },
    });

    expect(
      checkClozeAnswer({
        userInput: "がっこうえいきます",
        acceptedAnswers: ["へ"],
        before: "がっこう",
        after: "行きます。",
        language: "JP",
      })
    ).toEqual({
      passed: false,
      particleTypingHint: { expectedParticle: "へ", romajiKey: "he" },
    });
  });

  it("avoids ReDoS in decodeHtmlEntities and normalizes consecutive/trailing mdash cleanly", () => {
    const adversarial = `${" ".repeat(100_000)}a\u0026mdash\x3bb`;
    const start = Date.now();
    const decoded = decodeHtmlEntities(adversarial);
    expect(Date.now() - start).toBeLessThan(300);
    expect(decoded).toBe(`${" ".repeat(100_000)}a, b`);

    expect(decodeHtmlEntities("彼は言った\u0026mdash\x3b\u0026mdash\x3b「本当に？」")).toBe(
      "彼は言った, 「本当に？」"
    );
    expect(decodeHtmlEntities("Bonjour \u0026mdash\x3b \u0026mdash\x3b monde")).toBe(
      "Bonjour, monde"
    );
    expect(decodeHtmlEntities("Bonjour, \u0026mdash\x3b dit-il")).toBe("Bonjour, dit-il");
    expect(decodeHtmlEntities("Bonjour \u0026mdash\x3b")).toBe("Bonjour");
  });

  it("strips mdash site tails in titles and matches second-level ccTLD short domains", () => {
    const body =
      "<p>Cette analyse détaillée présente les évolutions récentes et les perspectives pour les mois à venir.</p>" +
      "<p>Les observateurs soulignent que plusieurs réformes importantes entreront bientôt en vigueur dans le pays.</p>";

    expect(
      extractArticleFromHtml(
        makeHtml("<title>La transition écologique en Europe \u0026mdash\x3b Le Monde</title>", body),
        "https://www.lemonde.fr/politique/1"
      ).title
    ).toBe("La transition écologique en Europe");

    expect(
      extractArticleFromHtml(
        makeHtml(
          '<meta property="og:title" content="La transition écologique en Europe \u0026mdash\x3b Le Monde">',
          body
        ),
        "https://www.lemonde.fr/politique/1"
      ).title
    ).toBe("La transition écologique en Europe");

    expect(
      extractArticleFromHtml(
        makeHtml("<title>Les résultats des élections - O2.co.uk</title>", body),
        "https://www.o2.co.uk/news/1"
      ).title
    ).toBe("Les résultats des élections");

    expect(
      extractArticleFromHtml(
        makeHtml("<title>Les résultats des élections - G1.com.br</title>", body),
        "https://g1.com.br/politica/1"
      ).title
    ).toBe("Les résultats des élections");
  });

  it("rejects truncated or malformed root JSON without descending into nested child objects", async () => {
    const truncatedEssay =
      '{"accuracyScore": 68, "aspectScores": {"grammar": 65, "naturalness": 70}, "corrections": [{"original": "a';
    expect(() => parseAiJson(truncatedEssay)).toThrow();

    const prosePlusTruncated =
      'Here is the grading:\n{"accuracyScore": 68, "aspectScores": {"grammar": 65}, "corrections": [{"original": "a';
    expect(() => parseAiJson(prosePlusTruncated)).toThrow();

    const trailingCommaRoot =
      '{"accuracyScore": 68, "aspectScores": {"grammar": 65},}';
    expect(() => parseAiJson(trailingCommaRoot)).toThrow();

    const truncatedDocs =
      '{"items": [{"blockHash": "b1", "word": "猫"}, {"blockHash": "b2", "word": "犬';
    expect(() => parseAiJson(truncatedDocs)).toThrow();

    // Defense-in-depth in gradeWeeklyComposition and extractDocItemsFromBlocks
    vi.stubEnv("OPENROUTER_API_KEY", "sk-or-test-key-1234567890");
    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>
        new Response(
          JSON.stringify({
            choices: [{ message: { content: JSON.stringify({ grammar: 65 }) } }],
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        )
      )
    );

    await expect(
      gradeWeeklyComposition({
        language: "JP",
        prompt: "Today",
        essayText: "今日は学校へ行きました。",
        uiLocale: "en",
      })
    ).rejects.toThrow();

    await expect(
      extractDocItemsFromBlocks({
        language: "JP",
        docKind: "jp_teacher",
        defaultUnitId: "notes-jp",
        blocks: [{ hash: "h1", sectionLabel: "Class", text: "猫 = cat" }],
        uiLocale: "en",
      })
    ).rejects.toThrow();
  });

  it("parses adjacent bold+italic spans and nested italics in AskDrawer inline markdown regex", () => {
    const tokenize = (input: string) => {
      const re = createAskInlineMdRe();
      const out: string[] = [];
      let m: RegExpExecArray | null;
      while ((m = re.exec(input)) !== null) {
        out.push(m[1] ? `bi:${m[1]}` : m[2] ? `b:${m[2]}` : m[3] ? `c:${m[3]}` : `i:${m[4]}`);
      }
      return out;
    };

    expect(tokenize("**parl***ais*")).toEqual(["b:parl", "i:ais"]);
    expect(tokenize("**食べ***られる*")).toEqual(["b:食べ", "i:られる"]);
    expect(tokenize("**parl***ais* and **donn**")).toEqual(["b:parl", "i:ais", "b:donn"]);
    expect(tokenize("**Use *bien que*** with the subjunctive.")).toEqual(["b:Use *bien que*"]);
    expect(tokenize("***bien que* is a conjunction**")).toEqual(["b:*bien que* is a conjunction"]);
    expect(tokenize("***a* and *b***")).toEqual(["b:*a* and *b*"]);
    expect(tokenize("**a *b*** and **c *d***")).toEqual(["b:a *b*", "b:c *d*"]);
    expect(tokenize("*a **b***")).toEqual(["b:b"]);
  });

  it("normalizes NFC accents, guards hyphenated negations, tightens passiva, and links ば-conditional", () => {
    const links = (text: string, lang: "FR" | "JP") =>
      parseGrammarConceptSegments(text, lang).filter((s) => s.type === "link");

    // NFD decomposed accents
    expect(links("Use the subjonctif passe\u0301", "FR")).toEqual([
      {
        type: "link",
        text: "subjonctif passé",
        href: "/lessons/defi-3-5?lesson=3",
        label: "Défi 3 U5 L83",
      },
    ]);
    expect(links("Use the conditionnel passe\u0301", "FR")).toEqual([
      {
        type: "link",
        text: "conditionnel passé",
        href: "/lessons/defi-3-9?lesson=0",
        label: "Défi 3 U9 L94",
      },
    ]);

    // Hyphen boundaries block non-volitional and passive-aggressive
    expect(
      links("Use dictionary form of non-volitional verb わかる + ように", "JP").map((l) => l.href)
    ).toEqual(["/lessons/mnn-18"]);
    expect(links("passive-aggressive tone", "JP")).toEqual([]);

    // Bare PT passiva no longer false-positives on non-grammar phrases
    expect(links("Renda passiva no Japão", "JP")).toEqual([]);
    expect(links("Ela tem uma atitude passiva no trabalho.", "JP")).toEqual([]);
    expect(
      links("Coloque o verbo na passiva educada no passado", "JP").some(
        (l) => l.href === "/lessons/mnn-37"
      )
    ).toBe(true);

    // ば-conditional and condicional ば
    expect(
      links("Conjugate into the ば-conditional (“if you read carefully”)", "JP")
    ).toEqual([
      {
        type: "link",
        text: "ば-conditional",
        href: "/lessons/mnn-35",
        label: "MNN L35",
      },
    ]);
    expect(
      links("Conjugue na condicional ば (“se você ler com atenção”)", "JP")
    ).toEqual([
      {
        type: "link",
        text: "condicional ば",
        href: "/lessons/mnn-35",
        label: "MNN L35",
      },
    ]);
  });

  it("consumes trailing inline furigana brackets in resolveVocabExampleSpeechText", () => {
    expect(
      resolveVocabExampleSpeechText(
        "時間[じかん]はまだ十分[じゅうぶん]ありますから。",
        "十分",
        "じゅうぶん",
        "JP"
      )
    ).toBe("時間[じかん]はまだじゅうぶんありますから。");
  });
});
