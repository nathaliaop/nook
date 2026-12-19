import { describe, expect, it } from "vitest";
import { segmentChatWords } from "@/lib/chat-word-segments";
import { inferWatchVideoLanguage } from "@/lib/custom-videos";
import { buildPastedReadingItem } from "@/lib/custom-readings";
import { SEED_STUDY_ITEMS } from "@/data/curriculum-seed";
import { FR_VARIANTS_1 } from "@/data/variants/fr-1";
import { JP_VARIANTS_4 } from "@/data/variants/jp-4";

function payloadOf(id: string): Record<string, unknown> {
  const item = SEED_STUDY_ITEMS.find((i) => i.id === id);
  expect(item, id).toBeDefined();
  return (item?.payload ?? {}) as unknown as Record<string, unknown>;
}

describe("Round 60 audit regression fixes", () => {
  it("infers JP for Portuguese-titled Japanese lesson videos", () => {
    for (const title of [
      "Japonês para iniciantes",
      "Aprenda japonês em 5 minutos",
      "Como dizer obrigado em japonês",
      "Lição de japonês: partículas",
    ]) {
      expect(inferWatchVideoLanguage({ title }), title).toBe("JP");
    }
    expect(inferWatchVideoLanguage({ title: "Aprenda francês com músicas" })).toBe("FR");
    expect(inferWatchVideoLanguage({ title: "Apprendre le français facilement" })).toBe("FR");
  });

  it("keeps French hyphenated words whole in chat", () => {
    const words = segmentChatWords("Peut-être qu’il viendra ? Qu’en penses-tu, grand-mère ?", "FR")
      .filter((s) => s.isWord)
      .map((s) => s.text);
    expect(words).toContain("Peut-être");
    expect(words).toContain("penses-tu");
    expect(words).toContain("grand-mère");
    expect(words).not.toContain("être");
  });

  it("drops Wikipedia citation markers from pasted Japanese while keeping kana furigana", () => {
    const item = buildPastedReadingItem({
      language: "JP",
      rawText: "東京は日本の首都[1]である[注 1]。漢字[かんじ]を読む。",
      nowMs: 0,
    });
    expect(item.chapters[0]?.paragraphs[0]?.text).toBe("東京は日本の首都である。漢字[かんじ]を読む。");
  });

  it("fixes curriculum cue, placeholder and sample mismatches", () => {
    expect(payloadOf("mnn45-produce-noni").placeholder).toBe("目覚まし時計を二つセットしたのに...");
    expect(payloadOf("mnn18-speak-hobby").cue).not.toMatch(/photos/);
    expect(payloadOf("defi24-cloze-plusqueparfait").after).toBe(".");
    expect(payloadOf("defi24-cloze-plusqueparfait").acceptedAnswers).toContain("étaient déjà partis");
    expect(payloadOf("defi34-conj-partir-pqp").acceptedAnswers).toContain("était déjà partie");
    expect(String(payloadOf("defi39-produce-necessite").sampleAnswer)).toMatch(/^Il est essentiel que les politiciens/);
    expect(String(payloadOf("defi38-produce-revendication").placeholder)).toMatch(/^Pour une société plus juste/);
    expect(String(payloadOf("defi36-transform-passive").cue)).toMatch(/information/);
    expect(String(payloadOf("defi36-speak-slownews").cue)).toMatch(/listen/);

    const frVariant = FR_VARIANTS_1["defi34-conj-partir-pqp"]?.variants[0] as unknown as
      | Record<string, unknown>
      | undefined;
    expect(frVariant?.after).toBe("du festival.");
    const jpVariant = JP_VARIANTS_4["mnn38-transform-1"]?.variants[0] as unknown as
      | Record<string, unknown>
      | undefined;
    expect(jpVariant?.sourceSentence).toBe("わたしは去年彼女に会いました。");
  });
});
