import { describe, expect, it } from "vitest";
import { decodeHtmlEntities, extractArticleFromHtml } from "@/lib/article-extract";
import { applySkippedStudyCardsDelta, getActiveSkippedStudyCards } from "@/lib/saved-for-later";

const titleFor = (t: string, url: string) =>
  extractArticleFromHtml(
    `<html><head><meta property="og:title" content="${t}"></head><body><article><p>${"Texte de l’article assez long pour compter. ".repeat(4)}</p></article></body></html>`,
    url
  ).title;

describe("Round 64 wave B audit regression fixes", () => {
  it("strips only the last site-name segment and matches multi-part hosts", () => {
    expect(titleFor("Coupe du monde 2026 - la France qualifiée - France 24", "https://www.france24.com/fr/x")).toBe(
      "Coupe du monde 2026 - la France qualifiée"
    );
    expect(titleFor("Interview with the minister - BBC News", "https://www.bbc.co.uk/x")).toBe(
      "Interview with the minister"
    );
    expect(titleFor("Réforme des retraites – ce qui change au 1er septembre", "https://www.lemonde.fr/a")).toBe(
      "Réforme des retraites – ce qui change au 1er septembre"
    );
  });

  it("joins <wbr> without a space and absorbs spaces around the mdash entity", () => {
    const jp = extractArticleFromHtml(
      "<html><body><article><p>今日は<wbr>とても<wbr>良い天気ですね。散歩に行きましょう。公園で友達に会いました。</p></article></body></html>",
      "https://example.jp/a"
    );
    expect(jp.paragraphs[0]).toBe("今日はとても良い天気ですね。散歩に行きましょう。公園で友達に会いました。");
    expect(decodeHtmlEntities("Il est \u0026mdash; dit-on \u0026mdash; très malade")).toBe("Il est, dit-on, très malade");
  });

  it("keeps today's skips when the cloud skip map is at its cap", () => {
    const cloud: Record<string, { until: number; studyDate: string; lockedForDay?: boolean }> = {
      "card-A": { until: 0, studyDate: "2026-09-01", lockedForDay: true },
    };
    for (let i = 0; i < 119; i += 1) {
      cloud[`stale-${i}`] = { until: 0, studyDate: "2026-10-01", lockedForDay: true };
    }
    let next = applySkippedStudyCardsDelta(cloud, {
      upsert: { "card-A": { until: 0, studyDate: "2026-12-19", lockedForDay: true } },
    });
    next = applySkippedStudyCardsDelta(next, {
      upsert: { "card-B": { until: 0, studyDate: "2026-12-19", lockedForDay: true } },
    });
    expect(Object.keys(getActiveSkippedStudyCards(next, Date.now(), "2026-12-19")).sort()).toEqual([
      "card-A",
      "card-B",
    ]);
  });
});
