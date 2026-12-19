import { describe, expect, it } from "vitest";
import { segmentJpPlainTappableWords } from "@/lib/reading-helpers";
import { segmentChatWords } from "@/lib/chat-word-segments";
import { SEED_STUDY_ITEMS } from "@/data/curriculum-seed";
import { JP_VARIANTS_5 } from "@/data/variants/jp-5";

const words = (s: string) => segmentJpPlainTappableWords(s).map((t) => t.text);

function payloadOf(id: string): Record<string, unknown> {
  const item = SEED_STUDY_ITEMS.find((i) => i.id === id);
  expect(item, id).toBeDefined();
  return (item?.payload ?? {}) as unknown as Record<string, unknown>;
}

describe("Round 62 audit regression fixes", () => {
  it("keeps renyou stems whole before に / ながら and joins ichidan volitional よう", () => {
    expect(words("一緒にご飯を食べに行こう")).toEqual(["一緒", "ご飯", "食べ", "行こう"]);
    expect(words("食べながら話す")).toEqual(["食べ", "ながら", "話す"]);
    expect(words("歩きながら")).toEqual(["歩き", "ながら"]);
    expect(words("友達に会いに行きます")).toEqual(["友達", "会い", "行きます"]);
    expect(words("映画を見よう")).toEqual(["映画", "見よう"]);
    expect(words("食べよう")).toEqual(["食べよう"]);
    expect(words("同じように")).toEqual(["同じ", "よう"]);
    expect(
      segmentChatWords("一緒[いっしょ]にご飯[はん]を食[た]べに行[い]こう！", "JP")
        .filter((s) => s.isWord)
        .map((s) => s.text)
    ).toEqual(["一緒[いっしょ]", "ご飯[はん]", "食[た]べ", "行[い]こう"]);
  });

  it("fixes Track 8 curriculum display issues", () => {
    expect(payloadOf("defi28-cloze-y-en").before).toBe("Tu viens de la piscine ? Oui, j’");
    expect(payloadOf("mnn49-cloze-1").answerDisplay).toBe("おっしゃい");
    expect(payloadOf("mnn45-cloze-1").before).toBe("ここは駅前で便利だし、夜もとても");
    expect(payloadOf("mnn42-produce-purpose").placeholder).toBe("日本で働くために...");
    for (const id of ["mnn49-cloze-1", "mnn50-cloze-1"]) {
      for (const v of JP_VARIANTS_5[id]?.variants ?? []) {
        const variant = v as unknown as { answerDisplay?: string; after?: string };
        const reading = /\(([^)]+)\)/.exec(variant.answerDisplay ?? "")?.[1] ?? "";
        const ending = (variant.after ?? "").replace(/[。？！]$/, "");
        if (reading && ending) expect(reading.endsWith(ending), `${id} ${reading}`).toBe(false);
      }
    }
  });
});
