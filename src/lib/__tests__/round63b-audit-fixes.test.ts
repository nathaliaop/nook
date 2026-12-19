import { describe, expect, it } from "vitest";
import { decodeHtmlEntities, extractArticleFromHtml } from "@/lib/article-extract";
import { getMnnKaiwaObjectPath } from "@/lib/audio/kaiwa-storage";
import { parsePtWiktionaryExtract } from "@/lib/koreader-enrich";
import { applyMinorSlipsToSentence, sanitizeMinorSlips, segmentSentenceWithSlips } from "@/lib/minor-slips";

const para = (inner: string) =>
  `<html><head><title>t</title></head><body><article><p>${inner}</p>` +
  "<p>Un deuxième paragraphe suffisamment long pour être gardé comme contenu de l’article.</p>" +
  "</article></body></html>";

describe("Round 63 wave B audit regression fixes", () => {
  it("joins inline tags without spaces in extracted articles", () => {
    const jp = extractArticleFromHtml(
      para("政府は<a href=\"/x\">新型コロナウイルス</a>の対策を<strong>強化</strong>すると発表しました。"),
      "https://example.jp/a"
    );
    expect(jp.paragraphs[0]).toBe("政府は新型コロナウイルスの対策を強化すると発表しました。");
    const fr = extractArticleFromHtml(
      para("Il a déclaré <em>« nous allons gagner »</em>, selon <a href=\"/afp\">l’AFP</a>. Voilà."),
      "https://example.fr/a"
    );
    expect(fr.paragraphs[0]).toBe("Il a déclaré « nous allons gagner », selon l’AFP. Voilà.");
  });

  it("decodes common Latin-1 and typographic entities", () => {
    expect(decodeHtmlEntities("No&euml;l co&ucirc;te 10&nbsp;&euro;, 20&deg;C, co&shy;de &copy; &frac12;")).toBe(
      "Noël coûte 10 €, 20°C, code © ½"
    );
  });

  it("keeps headline text after a dash and strips only site-name tails", () => {
    const withTitle = (t: string, url: string) =>
      extractArticleFromHtml(
        `<html><head><meta property="og:title" content="${t}"></head><body><article><p>${"Texte de l’article assez long pour compter. ".repeat(4)}</p></article></body></html>`,
        url
      ).title;
    expect(withTitle("Réforme des retraites – ce qui change au 1er septembre", "https://www.lemonde.fr/a")).toBe(
      "Réforme des retraites – ce qui change au 1er septembre"
    );
    expect(withTitle("Inondations dans le Sud - le point sur la situation | Le Monde", "https://www.lemonde.fr/a")).toBe(
      "Inondations dans le Sud - le point sur la situation"
    );
    expect(withTitle("Les nouvelles mesures pour le climat - Le Monde", "https://www.lemonde.fr/a")).toBe(
      "Les nouvelles mesures pour le climat"
    );
  });

  it("pads MNN Kaiwa storage keys like the upload script", () => {
    expect(getMnnKaiwaObjectPath("mnn-1")).toBe("kaiwa/mnn-01.mp3");
    expect(getMnnKaiwaObjectPath("mnn-33")).toBe("kaiwa/mnn-33.mp3");
    expect(getMnnKaiwaObjectPath("bkb-1")).toBeNull();
  });

  it("drops syllabified headwords and example sentences from pt.wiktionary extracts", () => {
    const live = `
= Português =

== Substantivo ==

ca.sa, feminino

construção que serve de moradia

Sua casa é muito bonita!

domicílio, residência

== Adjetivo ==

bo.ni.to

possuidor de beleza, agradável aos olhos
`;
    expect(parsePtWiktionaryExtract(live).map((d) => d.text)).toEqual([
      "construção que serve de moradia",
      "domicílio, residência",
      "possuidor de beleza, agradável aos olhos",
    ]);
  });

  it("leaves repeated single-kana JP slips unmarked and matches slips across double spaces", () => {
    const jpAnswer = "わたしわがくせいです";
    const jpSlips = [{ typed: "わ", corrected: "は" }];
    expect(segmentSentenceWithSlips(jpAnswer, jpSlips, "typed").some((s) => s.slip)).toBe(false);
    expect(applyMinorSlipsToSentence(jpAnswer, jpSlips)).toBe(jpAnswer);

    const frAnswer = "C'est tres  interessant.";
    const frSlips = sanitizeMinorSlips(
      [{ typed: "tres  interessant", corrected: "très intéressant" }],
      frAnswer
    );
    expect(frSlips.length).toBe(1);
    expect(applyMinorSlipsToSentence(frAnswer, frSlips)).toBe("C'est très intéressant.");
  });
});
