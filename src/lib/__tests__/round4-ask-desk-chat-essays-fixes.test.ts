import { describe, expect, it } from "vitest";
import { segmentChatWords, stripInlineFurigana } from "@/lib/chat-word-segments";
import { splitEssayCorrectionNote } from "@/lib/essay-annotations";

describe("Round 4 Batch C — Ruby-preserving Japanese chat word segmentation", () => {
  it("keeps inline furigana tokens intact without swallowing unrelated following hiragana and particles", () => {
    const segs = segmentChatWords("週末[しゅうまつ]はどんなことをしていますか？", "JP");
    const texts = segs.map((s) => s.text);
    expect(texts[0]).toBe("週末[しゅうまつ]");
    expect(segs[0]?.isWord).toBe(true);
    expect(texts).toContain("は");
    expect(texts).toContain("どんな");
    expect(texts).toContain("こと");
    expect(segs[segs.length - 1]).toEqual({ text: "？", isWord: false });
    expect(stripInlineFurigana(texts.join(""))).toBe("週末はどんなことをしていますか？");
  });

  it("keeps kanji+okurigana verb/adjective words together while separating nouns and particles", () => {
    const segs = segmentChatWords(
      "日本語[にほんご]の勉強[べんきょう]は楽[たの]しいです！",
      "JP"
    );
    const words = segs.filter((s) => s.isWord).map((s) => s.text);
    expect(words).toContain("日本語[にほんご]");
    expect(words).toContain("勉強[べんきょう]");
    expect(words).toContain("楽[たの]しい");
    expect(segs.map((s) => s.text).join("")).toBe(
      "日本語[にほんご]の勉強[べんきょう]は楽[たの]しいです！"
    );
  });

  it("marks pure digits as non-word and segments French words cleanly", () => {
    const jp = segmentChatWords("123回[かい]見[み]ました。", "JP");
    expect(jp[0]).toEqual({ text: "123", isWord: false });
    expect(jp[1]).toEqual({ text: "回[かい]", isWord: true });

    const fr = segmentChatWords("Bonjour, comment allez-vous ?", "FR");
    expect(fr.some((s) => s.text === "Bonjour" && s.isWord)).toBe(true);
    expect(fr.some((s) => s.text === "?" && !s.isWord)).toBe(true);
  });
});

describe("Round 4 Batch C — Essay correction note abbreviation handling", () => {
  it("does not split single-sentence notes after common abbreviations like e.g., i.e., ex., etc., vs., Dr.", () => {
    expect(splitEssayCorrectionNote("Use a particle, e.g. は instead of が.")).toEqual([
      "Use a particle, e.g. は instead of が.",
    ]);
    expect(
      splitEssayCorrectionNote("Applies to nouns, verbs, etc. in casual speech.")
    ).toEqual(["Applies to nouns, verbs, etc. in casual speech."]);
    expect(
      splitEssayCorrectionNote("Use the formal form, i.e. です instead of だ.")
    ).toEqual(["Use the formal form, i.e. です instead of だ."]);
    expect(
      splitEssayCorrectionNote("Compare savoir vs. connaître when talking about skills.")
    ).toEqual(["Compare savoir vs. connaître when talking about skills."]);
    expect(
      splitEssayCorrectionNote("Remember Dr. Martin and Mr. Dupont take titles.")
    ).toEqual(["Remember Dr. Martin and Mr. Dupont take titles."]);
    expect(
      splitEssayCorrectionNote("Use the polite form, E.g. 食べます in essays.")
    ).toEqual(["Use the polite form, E.g. 食べます in essays."]);
  });

  it("still splits genuine multi-sentence correction notes", () => {
    expect(
      splitEssayCorrectionNote(
        "Use passé composé for completed events. Imparfait describes background states."
      )
    ).toEqual([
      "Use passé composé for completed events.",
      "Imparfait describes background states.",
    ]);
  });
});
