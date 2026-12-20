import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { extractArticleFromHtml } from "@/lib/article-extract";
import { splitEssayCorrectionNote } from "@/lib/essay-annotations";
import { checkClozeAnswer } from "@/lib/formation-drill";
import { annotateJapaneseText, segmentWordWithReading } from "@/lib/furigana";
import { splitChapterIntoAudioChunks, splitParagraphIntoSentences } from "@/lib/reading-helpers";

const root = join(__dirname, "..", "..", "..");

const furiOf = (text: string, word: string) =>
  annotateJapaneseText(text, new Set(), true).find((s) => s.text === word)?.furigana;

describe("Round 80 audit fixes", () => {
  it("Track 1: Ask hint prefix is localized in PT mode", () => {
    const src = readFileSync(join(root, "src/components/study/StudyStream.tsx"), "utf8");
    expect(src).toContain("Salvo da leitura: ");
  });

  describe("Track 2: i-adjective stems with longer okurigana", () => {
    it("annotates conjugated 冷たい, 恥ずかしい, 軟らかい", () => {
      expect(furiOf("冬になると手足が冷たくなります。", "冷")).toBe("つめ");
      expect(furiOf("人前で間違えて少し恥ずかしかったです。", "恥")).toBe("は");
      expect(furiOf("この牛肉はとても軟らかくておいしいです。", "軟")).toBe("やわ");
    });

    it("accepts kana answers for conjugated forms", () => {
      expect(
        checkClozeAnswer({ userInput: "つめたくて", acceptedAnswers: ["冷たくて"], language: "JP" }).passed
      ).toBe(true);
      expect(
        checkClozeAnswer({ userInput: "はずかしかった", acceptedAnswers: ["恥ずかしかった"], language: "JP" })
          .passed
      ).toBe(true);
    });
  });

  describe("Track 2: reading alignment backtracks over ambiguous kana anchors", () => {
    it("prefers known kanji readings", () => {
      expect(segmentWordWithReading("国に帰る", "くににかえる", new Set(), undefined, true)).toEqual([
        { text: "国", furigana: "くに" },
        { text: "に" },
        { text: "帰", furigana: "かえ" },
        { text: "る" },
      ]);
    });

    it("keeps unambiguous alignments unchanged", () => {
      expect(segmentWordWithReading("食べ物", "たべもの", new Set(), undefined, true)).toEqual([
        { text: "食", furigana: "た" },
        { text: "べ" },
        { text: "物", furigana: "もの" },
      ]);
    });
  });

  it("Track 2: 今何 and 今何時 get readings", () => {
    const segs = annotateJapaneseText("ミラーさんは今何をしていますか。", new Set(), true);
    expect(segs.some((s) => s.text.includes("今") && Boolean(s.furigana))).toBe(true);
    const segs2 = annotateJapaneseText("すみません、今何時ですか。", new Set(), true);
    expect(segs2.find((s) => s.text.includes("今"))?.furigana).toBe("いまなんじ");
  });

  it("Track 5: keeps paragraphs inside a page-wide ASP.NET form", () => {
    const html =
      '<html><head><title>N</title></head><body><form method="post" action="./Default.aspx" id="form1">' +
      '<div class="aspNetHidden"><input type="hidden" name="__VIEWSTATE" value="x"/></div><article>' +
      "<h1>Le gouvernement annonce une réforme</h1>" +
      "<p>Le gouvernement a annoncé une réforme importante pour les retraites cette semaine.</p>" +
      "<p>Les syndicats sont contre cette réforme et préparent une grève générale.</p>" +
      "</article></form></body></html>";
    const out = extractArticleFromHtml(html, "https://www.example.fr/a");
    expect(out.paragraphs).toHaveLength(2);
    expect(out.detectedLanguage).toBe("FR");
  });

  describe("Track 7: abbreviations and merged sentence offsets", () => {
    it("does not split correction notes at p. ex.", () => {
      expect(
        splitEssayCorrectionNote("Le verbe « aller » est irrégulier, p. ex. je vais et tu vas.")
      ).toEqual(["Le verbe « aller » est irrégulier, p. ex. je vais et tu vas."]);
      expect(
        splitEssayCorrectionNote("O verbo concorda com o sujeito, p. ex. eles foram ao mercado.")
      ).toEqual(["O verbo concorda com o sujeito, p. ex. eles foram ao mercado."]);
    });

    it("keeps French abbreviation continuations in one sentence", () => {
      const chunks = (text: string) => splitChapterIntoAudioChunks([{ text }], "FR").map((c) => c.text);
      expect(chunks("Il y a des chats, des chiens, etc. dans la maison. Elle sourit.")).toEqual([
        "Il y a des chats, des chiens, etc. dans la maison.",
        "Elle sourit.",
      ]);
      expect(chunks("Il aime les fruits, p. ex. les pommes.")).toEqual([
        "Il aime les fruits, p. ex. les pommes.",
      ]);
      expect(chunks("En 52 av. J.-C., César bat Vercingétorix. Puis il rentre à Rome.")).toEqual([
        "En 52 av. J.-C., César bat Vercingétorix.",
        "Puis il rentre à Rome.",
      ]);
      expect(chunks("Il y a des chats, etc. Elle sourit.")).toEqual(["Il y a des chats, etc.", "Elle sourit."]);
    });

    it("keeps exact offsets for merged dialogue with a double space", () => {
      const text = "« Viens ! »  dit-elle. Il part.";
      const spans = splitParagraphIntoSentences(text, "FR");
      expect(spans[0].plain).toBe("« Viens ! »  dit-elle.");
      expect(text.slice(spans[0].plainStart, spans[0].plainEnd)).toBe(spans[0].plain);
      expect(text.slice(spans[1].plainStart, spans[1].plainEnd)).toBe("Il part.");
    });
  });
});
