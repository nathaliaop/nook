import { describe, expect, it } from "vitest";
import { segmentJpPlainTappableWords } from "@/lib/reading-helpers";
import { segmentChatWords } from "@/lib/chat-word-segments";
import { applyMinorSlipsToSentence, segmentSentenceWithSlips } from "@/lib/minor-slips";
import { countWeeklyCalendarActivities } from "@/lib/garden";
import { PT_DEFI_ITEM_OVERLAYS } from "@/i18n/overlays/pt-items-defi";

const words = (s: string) => segmentJpPlainTappableWords(s).map((t) => t.text);

describe("Round 63 audit regression fixes", () => {
  it("does not merge noun + に + next word, splits が|い, and joins i-row ichidan volitional", () => {
    expect(words("机の上に本があります")).toEqual(["机", "上", "本", "あります"]);
    expect(
      segmentChatWords("次[つぎ]の角[かど]を右[みぎ]に曲[ま]がってください。", "JP")
        .filter((s) => s.isWord)
        .map((s) => s.text)
    ).not.toContain("右[みぎ]に曲[ま]がって");
    expect(words("猫がいます")).toEqual(["猫"]);
    expect(words("起きよう")).toEqual(["起きよう"]);
    expect(words("信じよう")).toEqual(["信じよう"]);
    expect(words("同じように")).toEqual(["同じ", "よう"]);
  });

  it("leaves ambiguous minor slips unmarked instead of crossing out correct words", () => {
    const answer = "Il a donné le livre a Marie.";
    const slips = [{ typed: "a", corrected: "à" }];
    expect(segmentSentenceWithSlips(answer, slips, "typed").some((s) => s.slip)).toBe(false);
    expect(applyMinorSlipsToSentence(answer, slips)).toBe(answer);
    const unique = segmentSentenceWithSlips("Je vais a la plage.", slips, "typed").filter((s) => s.slip);
    expect(unique.map((s) => s.text)).toEqual(["a"]);
  });

  it("counts a story re-marked on a later day of the same week once", () => {
    const entry = { id: "read:story-x", kind: "read" as const };
    const cal = {
      "2026-12-14": { activities: [entry] },
      "2026-12-16": { activities: [entry, { id: "watch:v1", kind: "watch" as const }] },
    };
    expect(countWeeklyCalendarActivities(cal, "2026-12-16")).toEqual({ reads: 1, watches: 1 });
  });

  it("removes PT cue spoilers that were already removed from EN", () => {
    const cue = (id: string) => {
      const overlay = PT_DEFI_ITEM_OVERLAYS[id] as unknown as Record<string, unknown> | undefined;
      expect(overlay, id).toBeDefined();
      return String(overlay?.cue ?? "");
    };
    expect(cue("defi38-cloze-mise-en-relief")).not.toMatch(/se plaindre/);
    expect(cue("defi36-cloze-passif")).not.toMatch(/fem/);
    expect(cue("notes-fr-transform-si-passe")).not.toMatch(/plus-que-parfait/);
    expect(cue("defi35-conj-voir-subjpasse")).toMatch(/negativo/);
  });
});
