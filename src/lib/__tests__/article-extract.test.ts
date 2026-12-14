import { describe, expect, it } from "vitest";
import {
  detectArticleLanguage,
  extractArticleFromHtml,
  isBlockedIpAddress,
  isSafePublicHttpUrl,
} from "@/lib/article-extract";

describe("article-extract", () => {
  it("accepts public http/https URLs and rejects local or non-http URLs", () => {
    expect(isSafePublicHttpUrl("https://example.com/article")?.hostname).toBe(
      "example.com"
    );
    expect(isSafePublicHttpUrl("http://localhost:3000/test")).toBeNull();
    expect(isSafePublicHttpUrl("http://localhost./test")).toBeNull();
    expect(isSafePublicHttpUrl("http://metadata.google.internal./latest")).toBeNull();
    expect(isSafePublicHttpUrl("http://0.1.2.3/secret")).toBeNull();
    expect(isSafePublicHttpUrl("http://100.64.0.1/cgnat")).toBeNull();
    expect(isSafePublicHttpUrl("http://127.0.0.1/secret")).toBeNull();
    expect(isSafePublicHttpUrl("http://192.168.1.5/admin")).toBeNull();
    expect(isSafePublicHttpUrl("file:///etc/passwd")).toBeNull();
    expect(isSafePublicHttpUrl("not a url")).toBeNull();

    // DNS-resolved IP address checks
    expect(isBlockedIpAddress("127.0.0.1")).toBe(true);
    expect(isBlockedIpAddress("169.254.169.254")).toBe(true);
    expect(isBlockedIpAddress("100.64.0.1")).toBe(true);
    expect(isBlockedIpAddress("0.1.2.3")).toBe(true);
    expect(isBlockedIpAddress("::1")).toBe(true);
    expect(isBlockedIpAddress("::ffff:127.0.0.1")).toBe(true);
    expect(isBlockedIpAddress("::ffff:7f00:1")).toBe(true);
    expect(isBlockedIpAddress("93.184.216.34")).toBe(false);
    expect(isBlockedIpAddress("2606:2800:220:1:248:1893:25c8:1946")).toBe(false);
  });

  it("extracts title and readable paragraphs from article HTML", () => {
    const html = `
      <html>
        <head>
          <title>Why a Short Walk Sharpens Memory | Daily Journal</title>
          <meta property="og:title" content="Why a Short Walk Sharpens Memory" />
        </head>
        <body>
          <nav><p>Home About Subscribe</p></nav>
          <article>
            <h1>Why a Short Walk Sharpens Memory</h1>
            <p>Taking a twenty-minute walk outside gives the brain quiet space to connect new ideas and retain what you studied earlier in the day.</p>
            <p>Researchers found that people who stepped away from screens recalled more details the next morning than those who kept scrolling.</p>
          </article>
          <footer><p>Copyright © 2026 Daily Journal</p></footer>
        </body>
      </html>
    `;
    const extracted = extractArticleFromHtml(
      html,
      "https://www.dailyjournal.example/walking"
    );
    expect(extracted.title).toBe("Why a Short Walk Sharpens Memory");
    expect(extracted.sourceHost).toBe("dailyjournal.example");
    expect(extracted.paragraphs).toHaveLength(2);
    expect(extracted.detectedLanguage).toBe("EN");
  });

  it("detects Japanese, French, Portuguese, and English accurately", () => {
    expect(
      detectArticleLanguage("今日は静かな公園を散歩して、新しい言葉を復習しました。")
    ).toBe("JP");
    expect(
      detectArticleLanguage(
        "Une courte marche dans le parc aide le cerveau à mieux retenir les nouvelles idées."
      )
    ).toBe("FR");
    expect(
      detectArticleLanguage(
        "Uma caminhada curta pelo parque ajuda o cérebro a consolidar novas ideias com calma."
      )
    ).toBe("PT");
    expect(
      detectArticleLanguage(
        "A short walk through the park gives the brain quiet space to connect new ideas."
      )
    ).toBe("EN");
  });

  it("safely ignores out-of-range numeric HTML entities without throwing RangeError", () => {
    const html = `
      <html>
        <body>
          <article>
            <h1>Test Article</h1>
            <p>Valid text &#x41; with invalid entities &#9999999; and &#x110000; stays readable without crashing the parser at all.</p>
          </article>
        </body>
      </html>
    `;
    const extracted = extractArticleFromHtml(html, "https://example.com/entities");
    expect(extracted.paragraphs).toHaveLength(1);
    expect(extracted.paragraphs[0]).toContain("Valid text A with invalid entities");
  });

  it("preserves apostrophes inside double-quoted og:title meta tags", () => {
    const html = `
      <html>
        <head>
          <meta property="og:title" content="L'histoire de la cuisine française" />
        </head>
        <body>
          <article>
            <p>La cuisine française est reconnue dans le monde entier pour sa diversité et sa richesse historique.</p>
            <p>Depuis des siècles, chaque région développe ses propres spécialités culinaires et ses traditions.</p>
          </article>
        </body>
      </html>
    `;
    const extracted = extractArticleFromHtml(html, "https://www.lemonde.fr/article");
    expect(extracted.title).toBe("L'histoire de la cuisine française");
  });
});
