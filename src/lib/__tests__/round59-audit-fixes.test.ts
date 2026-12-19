import { describe, expect, it } from "vitest";
import { segmentChatWords } from "@/lib/chat-word-segments";
import { TADOKU_BOOKS } from "@/data/tadoku-books";
import { FR_VOCAB_ENRICHED_VARIANTS } from "@/data/variants/fr-vocab-enriched";
import { JP_VOCAB_ENRICHED_VARIANTS } from "@/data/variants/jp-vocab-enriched";

function variantField(
  registry: typeof JP_VOCAB_ENRICHED_VARIANTS,
  id: string,
  field: "sampleAnswer" | "placeholder"
): string | undefined {
  const variant = registry[id]?.variants[0] as unknown as Record<string, unknown> | undefined;
  const value = variant?.[field];
  return typeof value === "string" ? value : undefined;
}

describe("Round 59 audit regression fixes", () => {
  it("keeps JP chat verbs whole and leaves ください fragments non-tappable", () => {
    const ruby = segmentChatWords("どうぞ食[た]べてください。", "JP");
    expect(ruby.filter((s) => s.isWord).map((s) => s.text)).toEqual(["どうぞ", "食[た]べて"]);
    expect(ruby.map((s) => s.text).join("")).toBe("どうぞ食[た]べてください。");

    const rubyTte = segmentChatWords("ちょっと待[ま]ってください。", "JP");
    expect(rubyTte.filter((s) => s.isWord).map((s) => s.text)).toEqual(["ちょっと", "待[ま]って"]);

    const plain = segmentChatWords("どうぞ食べてください。", "JP");
    expect(plain.filter((s) => s.isWord).map((s) => s.text)).toEqual(["どうぞ", "食べて"]);
    expect(plain.map((s) => s.text).join("")).toBe("どうぞ食べてください。");
  });

  it("labels Tadoku N4 books as Intermediário in pt-BR like the other N4 shelves", () => {
    const n4 = TADOKU_BOOKS.filter((b) => b.levelLabel === "Steady (N4)");
    expect(n4.length).toBeGreaterThan(0);
    for (const book of n4) expect(book.levelLabelPt).toBe("Intermediário (N4)");
  });

  it("aligns enriched produce samples and placeholders with their cues", () => {
    expect(variantField(FR_VOCAB_ENRICHED_VARIANTS, "defi33-produce-1", "sampleAnswer")).toContain(
      "je ne connaîtrais rien au rassemblement"
    );
    expect(variantField(FR_VOCAB_ENRICHED_VARIANTS, "defi36-produce-2", "sampleAnswer")).toMatch(
      /^Ce guide fiable a été soutenu /
    );
    expect(variantField(JP_VOCAB_ENRICHED_VARIANTS, "mnn44-produce-1", "sampleAnswer")).toBe(
      "このシャツは乾きやすいし、ぬれた階段は滑りやすいです。"
    );
    expect(variantField(JP_VOCAB_ENRICHED_VARIANTS, "mnn36-produce-1", "placeholder")).toBe(
      "来年旅行できるように、毎月…"
    );
    expect(variantField(JP_VOCAB_ENRICHED_VARIANTS, "mnn42-produce-1", "placeholder")).toBe(
      "このアプリは費用を計算したり、…"
    );
  });
});
