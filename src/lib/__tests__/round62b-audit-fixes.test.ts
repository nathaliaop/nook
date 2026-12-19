import { describe, expect, it } from "vitest";
import { parsePtWiktionaryExtract } from "@/lib/koreader-enrich";
import { sanitizeMinorSlips } from "@/lib/minor-slips";

describe("Round 62 wave B audit regression fixes", () => {
  it("parses the live pt.wiktionary Action API heading layout (= Português = / == Substantivo ==)", () => {
    const live = `
= Português =


== Substantivo ==

ca.sa, feminino

construção que serve de moradia

estabelecimento comercial ou empresa

= Espanhol =

== Substantivo ==

edificio para habitar
`;
    const defs = parsePtWiktionaryExtract(live);
    expect(defs.map((d) => d.text)).toEqual([
      "construção que serve de moradia",
      "estabelecimento comercial ou empresa",
    ]);
    expect(defs.every((d) => d.part_of_speech === "substantivo")).toBe(true);
  });

  it("keeps a reverted context slip when the learner typed a double space", () => {
    expect(
      sanitizeMinorSlips(
        [{ typed: "vais a  la", corrected: "vais à la" }],
        "Je vais a  la gare, il a dit."
      )
    ).toEqual([{ typed: "vais a  la", corrected: "vais à la" }]);
  });
});
