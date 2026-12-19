import { describe, expect, it } from "vitest";
import { segmentJpPlainTappableWords } from "@/lib/reading-helpers";
import { listSlipPlacementVariants } from "@/lib/minor-slips";
import { isSameJapaneseAnswerIgnoringScript, isSameProductionAnswer } from "@/components/study/ProductionFeedbackCard";
import { getMnnKaiwaObjectPath } from "@/lib/audio/kaiwa-storage";

const words = (s: string) => segmentJpPlainTappableWords(s).map((t) => t.text);

describe("Round 64 audit regression fixes", () => {
  it("does not merge an i-adjective or 少し with a following noun + が", () => {
    expect(words("少し頭が痛い")).toEqual(["少し", "頭", "痛い"]);
    expect(words("白い猫がいます")).toEqual(["白い", "猫"]);
    expect(words("強い雨が降っています。")).toEqual(["強い", "雨", "降っています"]);
    expect(words("立ち上がって")).toEqual(["立ち上がって"]);
    expect(words("召し上がってください")).toEqual(["召し上がって"]);
  });

  it("recognizes a model answer that only fixes an ambiguous unplaced slip", () => {
    const fr = listSlipPlacementVariants("Il a donné le livre a Marie", [{ typed: "a", corrected: "à" }]);
    expect(fr.some((c) => isSameProductionAnswer(c, "Il a donné le livre à Marie", "FR"))).toBe(true);
    const jp = listSlipPlacementVariants("わたしわがくせいです", [{ typed: "わ", corrected: "は" }]);
    expect(
      jp.some((c) => isSameJapaneseAnswerIgnoringScript(c, "私[わたし]は学生[がくせい]です", "わたしはがくせいです"))
    ).toBe(true);
    expect(listSlipPlacementVariants("Il a donné le livre a Marie", []).length).toBe(1);
  });

  it("keeps Kaiwa padding (sanity check for unrelated Track 4 fix)", () => {
    expect(getMnnKaiwaObjectPath("mnn-9")).toBe("kaiwa/mnn-09.mp3");
  });
});
