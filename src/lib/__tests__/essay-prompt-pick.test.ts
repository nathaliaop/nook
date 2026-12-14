import { describe, expect, it } from "vitest";
import { completedPromptSet, pickUncompletedPromptIdx } from "../essay-prompt-pick";

describe("essay-prompt-pick", () => {
  const prompts = ["Prompt A", "Prompt B", "Prompt C"];

  it("returns startIdx when it has not been completed", () => {
    expect(pickUncompletedPromptIdx(0, prompts, new Set(["Prompt B"]))).toBe(0);
  });

  it("skips completed prompts starting from startIdx", () => {
    expect(pickUncompletedPromptIdx(0, prompts, new Set(["Prompt A", "Prompt B"]))).toBe(2);
  });

  it("wraps around modulo prompt count while keeping index monotonic", () => {
    expect(pickUncompletedPromptIdx(2, prompts, new Set(["Prompt C", "Prompt A"]))).toBe(4);
  });

  it("falls back to startIdx when every prompt is completed", () => {
    expect(pickUncompletedPromptIdx(1, prompts, new Set(prompts))).toBe(1);
  });

  it("filters completedPromptSet by language and trims whitespace", () => {
    const set = completedPromptSet(
      [
        { prompt: "  Prompt A  ", language: "FR" },
        { prompt: "Prompt B", language: "JP" },
        { prompt: "   ", language: "FR" },
      ],
      "FR"
    );
    expect([...set]).toEqual(["Prompt A"]);
  });
});
