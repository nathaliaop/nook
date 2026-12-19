import { describe, expect, it } from "vitest";
import { extractArticleFromHtml } from "@/lib/article-extract";
import { flattenGoogleDocText } from "@/lib/doc-sync-runner";
import { checkClozeAnswer } from "@/lib/formation-drill";
import { sanitizeMinorSlips, segmentSentenceWithSlips } from "@/lib/minor-slips";

describe("Round 61 audit regression fixes", () => {
  it("keeps article extraction linear on unclosed <title> and nested raw-text tags", () => {
    const article =
      "<article><h1>Titre</h1>" +
      "<p>Un paragraphe assez long pour compter comme du contenu réel dans l’article.</p>".repeat(5) +
      "</article>";
    for (const hostile of [
      article + "<title>".repeat(30000),
      article + "<nav>" + "<style>".repeat(30000),
    ]) {
      const started = performance.now();
      extractArticleFromHtml(hostile, "https://example.com/a");
      expect(performance.now() - started).toBeLessThan(1500);
    }
  });

  it("flattens Google Docs tables and soft line breaks", () => {
    const text = flattenGoogleDocText({
      body: {
        content: [
          { paragraph: { elements: [{ textRun: { content: "12/03\u000bnotes du jour\n" } }] } },
          {
            table: {
              tableRows: [
                {
                  tableCells: [
                    { content: [{ paragraph: { elements: [{ textRun: { content: "kaeru\n" } }] } }] },
                    { content: [{ paragraph: { elements: [{ textRun: { content: "voltar\n" } }] } }] },
                  ],
                },
              ],
            },
          },
        ],
      },
    });
    expect(text).toBe("12/03\nnotes du jour\nkaeru - voltar\n");
  });

  it("accepts full-width digits in Japanese cloze answers", () => {
    expect(
      checkClozeAnswer({ userInput: "３本", acceptedAnswers: ["さんぼん", "3本"], language: "JP" }).passed
    ).toBe(true);
  });

  it("does not trim a minor slip down to a word that also appears correctly elsewhere", () => {
    const answer = "Il a dit: je vais a la plage";
    const slips = sanitizeMinorSlips([{ typed: "vais a la", corrected: "vais à la" }], answer);
    expect(slips).toEqual([{ typed: "vais a la", corrected: "vais à la" }]);
    const marked = segmentSentenceWithSlips(answer, slips, "typed").filter((s) => s.slip);
    expect(marked.map((s) => s.text)).toEqual(["vais a la"]);

    expect(
      sanitizeMinorSlips([{ typed: "Le mairie", corrected: "Le maire" }], "Le mairie est ouverte")
    ).toEqual([{ typed: "mairie", corrected: "maire" }]);
  });
});
