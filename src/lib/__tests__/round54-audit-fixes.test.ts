import { describe, expect, it } from "vitest";
import { computeInlineSentenceDiff } from "@/lib/minor-slips";

describe("Round 54 audit regression fixes", () => {
  it("extracts shared trailing whitespace from coalesced replace ops in computeInlineSentenceDiff", () => {
    const ops = computeInlineSentenceDiff("Il semble content.", "Il est très content.", "FR");
    expect(ops).toEqual([
      { type: "equal", typed: "Il ", corrected: "Il " },
      { type: "replace", typed: "semble", corrected: "est très" },
      { type: "equal", typed: " content.", corrected: " content." },
    ]);

    const ops2 = computeInlineSentenceDiff(
      "Je vais partir demain soir",
      "Je vais manger ici demain soir",
      "FR"
    );
    expect(ops2).toEqual([
      { type: "equal", typed: "Je vais ", corrected: "Je vais " },
      { type: "replace", typed: "partir", corrected: "manger ici" },
      { type: "equal", typed: " demain soir", corrected: " demain soir" },
    ]);
  });
});
