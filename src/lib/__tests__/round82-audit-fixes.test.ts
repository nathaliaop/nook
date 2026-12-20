import { describe, expect, it } from "vitest";
import { detectArticleLanguage, extractArticleFromHtml } from "@/lib/article-extract";
import { segmentJpPlainTappableWords } from "@/lib/reading-helpers";

const words = (text: string) => segmentJpPlainTappableWords(text).map((s) => s.text);

describe("Round 82 audit fixes", () => {
  describe("Track 5: article language and entities", () => {
    it("detects short dialogue-heavy French as FR", () => {
      expect(
        detectArticleLanguage("Elle a dit que non. Mais pourquoi ? Parce que le temps presse et que rien ne change.")
      ).toBe("FR");
      expect(
        detectArticleLanguage(
          "Il faut que tu viennes. Je pense que c'est important. Ce que je veux dire, c'est que personne ne sait."
        )
      ).toBe("FR");
      expect(
        detectArticleLanguage("Ela disse que não. Mas por quê? Porque o tempo está passando e nada muda para nós.")
      ).toBe("PT");
    });

    it("decodes common named entities", () => {
      const out = extractArticleFromHtml(
        "<title>Les impôts augmentent en 2025</title><article>" +
          "<p>Le prix du billet passe à 12&nbsp;&pound; &bull; une hausse de 5&nbsp;&percnt; selon la mairie de Londres.</p>" +
          "<p>Lire la suite &rarr; la réforme expliquée en détail par nos journalistes.</p></article>",
        "https://www.example.fr/a"
      );
      expect(out.paragraphs[0]).toContain("12 £ \u2022 une hausse de 5 %");
      expect(out.paragraphs[1]).toContain("Lire la suite → la réforme");
    });
  });

  describe("Track 7: JP plain segmentation of common chat phrases", () => {
    it("drops the にし fragment in 〜にしています / 〜ようにします", () => {
      expect(words("毎朝ジョギングするようにしています。")).not.toContain("にし");
      expect(words("楽しみにしています。")).not.toContain("にし");
      expect(words("毎日運動するようにします。")).not.toContain("にします");
    });

    it("keeps conditional あれば whole", () => {
      expect(words("時間があれば、旅行したいです。")).toContain("あれば");
      expect(words("あれは何ですか。")).toContain("あれ");
    });

    it("keeps 頑張って whole", () => {
      expect(words("これからも頑張ってください。")).toContain("頑張って");
      expect(words("頑張ってね！")[0]).toBe("頑張って");
    });

    it("keeps kanji + しそう together", () => {
      expect(words("楽しそうですね。")[0]).toBe("楽しそう");
      expect(words("美味しそうですね。")[0]).toBe("美味しそう");
      expect(words("忙しそうですね。")[0]).toBe("忙しそう");
    });
  });
});
