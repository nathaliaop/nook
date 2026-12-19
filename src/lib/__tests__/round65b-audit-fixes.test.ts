import { afterEach, describe, expect, it, vi } from "vitest";
import {
  applyMinorSlipsToSentence,
  diffWordChars,
  listSlipPlacementVariants,
  sanitizeMinorSlips,
  segmentSentenceWithSlips,
} from "@/lib/minor-slips";
import { decodeHtmlEntities, extractArticleFromHtml } from "@/lib/article-extract";
import { resolveYoutubeCaptionAvailability } from "@/lib/youtube-captions";
import { gradeWeeklyComposition, parseAiJson } from "@/lib/ai/openrouter";
import { parseGrammarConceptSegments } from "@/lib/grammar-concept-links";
import { createAskInlineMdRe } from "@/components/AskDrawer";

function makeArticleHtml(title: string, bodyParagraphs: string[]): string {
  const body = bodyParagraphs.map((p) => `<p>${p}</p>`).join("\n");
  return `<!doctype html><html><head><title>${title}</title></head><body><article>${body}</article></body></html>`;
}

describe("Round 65 wave B audit regression fixes", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it("normalizes curly and ASCII apostrophes across minor-slip matching, diffing, and application", () => {
    const userAnswer = "J’ai parlé d’ecole hier.";
    const slips = sanitizeMinorSlips(
      [
        { typed: "d'ecole", corrected: "d'école" },
        { typed: "J'ai", corrected: "J’ai" },
      ],
      userAnswer
    );
    expect(slips).toEqual([{ typed: "d'ecole", corrected: "d'école" }]);

    const segs = segmentSentenceWithSlips(userAnswer, slips, "typed");
    expect(segs.some((s) => Boolean(s.slip) && s.text === "d’ecole")).toBe(true);
    expect(applyMinorSlipsToSentence(userAnswer, slips)).toBe("J’ai parlé d'école hier.");

    const diff = diffWordChars("d’ecole", "d'école");
    expect(diff.typedSegments).toEqual([
      { text: "d’", changed: false },
      { text: "e", changed: true },
      { text: "cole", changed: false },
    ]);
    expect(diff.correctedSegments).toEqual([
      { text: "d'", changed: false },
      { text: "é", changed: true },
      { text: "cole", changed: false },
    ]);
  });

  it("enumerates 2-of-3 multi-occurrence slip subsets and prioritizes applied variants", () => {
    const frVariants = listSlipPlacementVariants("Il a dit a Marie d'aller a Paris.", [
      { typed: "a", corrected: "à" },
    ]);
    expect(frVariants).toContain("Il a dit à Marie d'aller à Paris.");
    expect(frVariants[0]).not.toBe("Il a dit a Marie d'aller a Paris.");

    const jpThree = listSlipPlacementVariants("わたしわここわにほんわしずかです", [
      { typed: "わ", corrected: "は" },
    ]);
    expect(jpThree).toContain("わたしはここわにほんはしずかです");

    const jpTwo = listSlipPlacementVariants("わたしわここわしずかです", [
      { typed: "わ", corrected: "は" },
    ]);
    expect(jpTwo).toContain("わたしはここはしずかです");
    expect(jpTwo).toContain("わたしはここわしずかです");
  });

  it("decodes HTML entities in linear time, absorbs space entities around mdash, and avoids leading commas", () => {
    const spacesOnly = " ".repeat(100_000);
    const spacesThenMdash = `${" ".repeat(100_000)}\u0026mdash\x3b`;
    const start = Date.now();
    expect(decodeHtmlEntities(spacesOnly)).toBe(spacesOnly);
    expect(decodeHtmlEntities(spacesThenMdash)).toBe("");
    const elapsedMs = Date.now() - start;
    expect(elapsedMs).toBeLessThan(500);

    expect(
      decodeHtmlEntities("Il est\u0026nbsp\x3b\u0026mdash\x3b\u0026thinsp\x3bdit-on")
    ).toBe("Il est, dit-on");
    expect(decodeHtmlEntities("\u0026mdash\x3b Bonjour")).toBe("Bonjour");
    expect(decodeHtmlEntities("  \u0026nbsp\x3b\u0026mdash\x3b  Bonjour")).toBe("Bonjour");
  });

  it("preserves real subtitles while stripping genuine site-name tails in extracted article titles", () => {
    const jpBody = [
      "今日のニュースでは新しい制度について詳しく解説します。多くの市民が注目しています。",
      "専門家は今後の影響について慎重に分析を進めており、来月にも報告書を公表する予定です。",
    ];
    const frBody = [
      "Cette analyse détaillée présente les évolutions récentes et les perspectives pour les mois à venir.",
      "Les observateurs soulignent que plusieurs réformes importantes entreront bientôt en vigueur dans le pays.",
    ];

    expect(
      extractArticleFromHtml(
        makeArticleHtml("新しい政策まとめ - 3つのポイント", jpBody),
        "https://www3.nhk.or.jp/news/html/123"
      ).title
    ).toBe("新しい政策まとめ - 3つのポイント");

    expect(
      extractArticleFromHtml(
        makeArticleHtml("日本の働き方改革 - AIが変える職場", jpBody),
        "https://mainichi.jp/articles/123"
      ).title
    ).toBe("日本の働き方改革 - AIが変える職場");

    expect(
      extractArticleFromHtml(
        makeArticleHtml("全国大会の結果速報 - Aブロック", jpBody),
        "https://www.asahi.com/articles/123"
      ).title
    ).toBe("全国大会の結果速報 - Aブロック");

    expect(
      extractArticleFromHtml(
        makeArticleHtml("Les jardins urbains fleurissent au printemps - Good news", frBody),
        "https://news.bbc.co.uk/story/123"
      ).title
    ).toBe("Les jardins urbains fleurissent au printemps - Good news");

    expect(
      extractArticleFromHtml(
        makeArticleHtml("Guide complet de la grammaire française - More info", frBody),
        "https://example.info/story/123"
      ).title
    ).toBe("Guide complet de la grammaire française - More info");

    expect(
      extractArticleFromHtml(
        makeArticleHtml("La transition énergétique en Europe - DW", frBody),
        "https://www.dw.com/fr/article/123"
      ).title
    ).toBe("La transition énergétique en Europe");

    expect(
      extractArticleFromHtml(
        makeArticleHtml("Les marchés financiers évoluent rapidement - FT.com", frBody),
        "https://www.ft.com/content/123"
      ).title
    ).toBe("Les marchés financiers évoluent rapidement");

    expect(
      extractArticleFromHtml(
        makeArticleHtml("Une annonce importante depuis Tokyo - X", frBody),
        "https://x.com/user/status/123"
      ).title
    ).toBe("Une annonce importante depuis Tokyo");

    expect(
      extractArticleFromHtml(
        makeArticleHtml("Les jardins urbains fleurissent au printemps - BBC News", frBody),
        "https://news.bbc.co.uk/story/123"
      ).title
    ).toBe("Les jardins urbains fleurissent au printemps");

    expect(
      extractArticleFromHtml(
        makeArticleHtml("Les élections municipales approchent - France 24", frBody),
        "https://www.france24.com/fr/story/123"
      ).title
    ).toBe("Les élections municipales approchent");
  });

  it("keeps caption languageCode null when both ja and fr tracks exist and language is unspecified", () => {
    const bilingualTracks = [
      { languageCode: "fr", baseUrl: "https://example.com/fr" },
      { languageCode: "ja", baseUrl: "https://example.com/ja", kind: "asr" },
    ];
    expect(resolveYoutubeCaptionAvailability(bilingualTracks)).toEqual({
      available: true,
      languageCode: null,
    });
    expect(resolveYoutubeCaptionAvailability(bilingualTracks, "JP")).toEqual({
      available: true,
      languageCode: "ja",
    });
    expect(resolveYoutubeCaptionAvailability(bilingualTracks, "FR")).toEqual({
      available: true,
      languageCode: "fr",
    });
    expect(
      resolveYoutubeCaptionAvailability([
        { languageCode: "ja", baseUrl: "https://example.com/ja" },
      ])
    ).toEqual({
      available: true,
      languageCode: "ja",
    });
  });

  it("parses embedded fenced or raw balanced JSON surrounded by prose containing braces", () => {
    const fencedWithProse =
      'Here is the grading output for {minorSlips}:\n```json\n{"passed": true, "score": 95}\n```\nNote: {done}.';
    expect(parseAiJson<{ passed: boolean; score: number }>(fencedWithProse)).toEqual({
      passed: true,
      score: 95,
    });

    const rawWithBraces =
      'See schema {passed, feedback} below: {"passed": false, "feedback": "Check {verb} tense"} — thanks {user}!';
    expect(parseAiJson<{ passed: boolean; feedback: string }>(rawWithBraces)).toEqual({
      passed: false,
      feedback: "Check {verb} tense",
    });
  });

  it("returns only deterministic kanjiUsed for JP essays in gradeWeeklyComposition", async () => {
    vi.stubEnv("OPENROUTER_API_KEY", "sk-or-test-key-1234567890");
    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>
        new Response(
          JSON.stringify({
            choices: [
              {
                message: {
                  content: JSON.stringify({
                    accuracyScore: 90,
                    naturalnessSummary: "Good work.",
                    corrections: [],
                    patternsUsed: [],
                    kanjiUsed: ["龍", "not-a-kanji", "日"],
                    kanaForLearnedKanji: [],
                  }),
                },
              },
            ],
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        )
      )
    );

    const result = await gradeWeeklyComposition({
      language: "JP",
      prompt: "Write about today",
      essayText: "今日は学校へ行きました。",
      uiLocale: "en",
    });
    expect(result.kanjiUsed).toEqual(["今", "日", "学", "校", "行"]);
    expect(result.kanjiUsed).not.toContain("龍");
    expect(result.kanjiUsed).not.toContain("not-a-kanji");
  });

  it("links Portuguese grammar aliases and infinitif passé in parseGrammarConceptSegments", () => {
    const linkMatches = (text: string, lang: "FR" | "JP") =>
      parseGrammarConceptSegments(text, lang).filter((s) => s.type === "link");

    const frCompound = linkMatches("Use o pronome relativo composto nesta frase.", "FR");
    expect(frCompound.some((l) => l.href === "/lessons/defi-3-3?lesson=0")).toBe(true);

    const frPastInf = linkMatches(
      "O infinitif passé (infinitivo passado) expressa anterioridade.",
      "FR"
    );
    expect(
      frPastInf.some(
        (l) => l.href === "/lessons/defi-3-4?lesson=3" && l.label === "Défi 3 U4 L79"
      )
    ).toBe(true);

    const jpPassive1 = linkMatches("A frase usa a voz passiva.", "JP");
    expect(jpPassive1.some((l) => l.href === "/lessons/mnn-37")).toBe(true);

    const jpPassive2 = linkMatches("Aqui temos a passiva educada.", "JP");
    expect(jpPassive2.some((l) => l.href === "/lessons/mnn-37")).toBe(true);

    const jpCausative = linkMatches("O verbo está no causativo.", "JP");
    expect(jpCausative.some((l) => l.href === "/lessons/mnn-48")).toBe(true);

    const jpConditional = linkMatches("Forma condicional em ば.", "JP");
    expect(jpConditional.some((l) => l.href === "/lessons/mnn-35")).toBe(true);
  });

  it("keeps trailing italic asterisk inside bold spans in AskDrawer inline markdown regex", () => {
    const re = createAskInlineMdRe();
    const match = re.exec("**Use *bien que*** with the subjunctive.");
    expect(match).not.toBeNull();
    expect(match?.[2]).toBe("Use *bien que*");

    const reNested = createAskInlineMdRe();
    const innerMatch = reNested.exec(match?.[2] ?? "");
    expect(innerMatch?.[4]).toBe("bien que");
  });
});
