import { describe, expect, it } from "vitest";
import { CURRICULUM_UNITS } from "@/data/curriculum-units";
import {
  buildUnlockedChatGrammarTopics,
  formatUnitDisplayCode,
  getActiveUnitIdForLanguage,
  selectUnlockedGrammarNudges,
} from "@/lib/curriculum-context";
import type { UnitStatus } from "@/types/nook";

describe("Curriculum context & unlocked grammar nudges", () => {
  it("resolves active unit priority: Sprint primary -> Maintenance primary -> secondary track -> safe fallback", () => {
    const sprintStates: Record<string, UnitStatus> = {
      "mnn-1": "maintenance",
      "mnn-5": "sprint",
      "mnn-8": "sprint",
      "bkb-16": "sprint",
    };
    expect(getActiveUnitIdForLanguage(CURRICULUM_UNITS, sprintStates, "JP")).toBe("mnn-8");

    const maintOnlyStates: Record<string, UnitStatus> = {
      "mnn-1": "maintenance",
      "mnn-12": "maintenance",
      "bkb-16": "sprint",
    };
    expect(getActiveUnitIdForLanguage(CURRICULUM_UNITS, maintOnlyStates, "JP")).toBe("mnn-12");

    const bkbOnlyStates: Record<string, UnitStatus> = {
      "bkb-4": "sprint",
    };
    expect(getActiveUnitIdForLanguage(CURRICULUM_UNITS, bkbOnlyStates, "JP")).toBe("bkb-4");

    expect(getActiveUnitIdForLanguage(CURRICULUM_UNITS, {}, "FR")).toBe("defi-1-1");
  });

  it("never nudges locked future lessons and backfills from unlocked Sprint/Maintenance recaps", () => {
    const unitStates: Record<string, UnitStatus> = {
      "mnn-1": "maintenance",
      "mnn-5": "sprint",
      "mnn-29": "locked",
      "mnn-32": "locked",
    };

    const nudges = selectUnlockedGrammarNudges({
      preferredNudges: [
        { label: "〜てしまいました", unitId: "mnn-29", unitCode: "MNN L29" },
        { label: "〜たほうがいいです", unitId: "mnn-32", unitCode: "MNN L32" },
      ],
      units: CURRICULUM_UNITS,
      unitStates,
      language: "JP",
      maxCount: 2,
    });

    expect(nudges).toHaveLength(2);
    expect(nudges.every((n) => n.unitId !== "mnn-29" && n.unitId !== "mnn-32")).toBe(true);
    // Sprint lesson (mnn-5) should be prioritized ahead of older maintenance lesson (mnn-1)
    expect(nudges[0].unitId).toBe("mnn-5");
    expect(nudges[1].unitId).toBe("mnn-1");
  });

  it("formats display codes without duplicating track prefixes and synthesizes unlocked chat topics", () => {
    expect(formatUnitDisplayCode({ track: "mnn", code: "MNN L33" })).toBe("MNN L33");
    expect(formatUnitDisplayCode({ track: "mnn", code: "L33" })).toBe("MNN L33");
    expect(formatUnitDisplayCode({ track: "defi", code: "Défi 3 U6" })).toBe("Défi 3 U6");

    const topics = buildUnlockedChatGrammarTopics({
      units: CURRICULUM_UNITS,
      unitStates: { "defi-3-5": "sprint", "defi-3-6": "maintenance" },
      language: "FR",
      maxCount: 2,
    });
    expect(topics).toHaveLength(2);
    expect(topics[0].unitIds).toEqual(["defi-3-5"]);
    expect(topics[1].unitIds).toEqual(["defi-3-6"]);
  });
});
