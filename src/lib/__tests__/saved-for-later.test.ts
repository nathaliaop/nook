import { describe, expect, it } from "vitest";
import {
  addSavedForLaterId,
  parseSavedForLaterIds,
  removeSavedForLaterId,
} from "@/lib/saved-for-later";

describe("Saved for later queue helpers", () => {
  it("parses valid JSON arrays while deduplicating and ignoring invalid values", () => {
    expect(parseSavedForLaterIds(null)).toEqual([]);
    expect(parseSavedForLaterIds("not json")).toEqual([]);
    expect(parseSavedForLaterIds("{}")).toEqual([]);
    expect(parseSavedForLaterIds(JSON.stringify(["a", "", "b", "a", 42, "c"]))).toEqual([
      "a",
      "b",
      "c",
    ]);
  });

  it("adds and removes item IDs immutably without duplicates", () => {
    const step1 = addSavedForLaterId([], "jp-speak-1");
    expect(step1).toEqual(["jp-speak-1"]);

    // Duplicate add is a no-op
    expect(addSavedForLaterId(step1, "jp-speak-1")).toBe(step1);

    const step2 = addSavedForLaterId(step1, "fr-listen-2");
    expect(step2).toEqual(["jp-speak-1", "fr-listen-2"]);

    const step3 = removeSavedForLaterId(step2, "jp-speak-1");
    expect(step3).toEqual(["fr-listen-2"]);

    // Removing absent ID is a no-op
    expect(removeSavedForLaterId(step3, "missing")).toBe(step3);
  });
});
