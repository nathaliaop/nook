import { describe, expect, it } from "vitest";
import { CURRICULUM_UNITS } from "@/data/curriculum-units";
import {
  buildCustomTopicSteps,
  buildSpeakSessionSteps,
  getSpeakTierMeta,
  resolveSpeakTier,
  SPEAK_TOPICS,
  stripRubyBrackets,
} from "@/lib/speak-prompts";
import type { CurriculumUnit, UnitStatus } from "@/types/nook";

describe("speak-prompts", () => {
  it("resolves French speaking tiers from studied Défi books (including future Défi 4 and 5)", () => {
    expect(resolveSpeakTier("FR", CURRICULUM_UNITS, {})).toBe("early");
    expect(
      resolveSpeakTier("FR", CURRICULUM_UNITS, { "defi-2-4": "sprint" })
    ).toBe("early");
    expect(
      resolveSpeakTier("FR", CURRICULUM_UNITS, { "defi-3-1": "vocab_prep" })
    ).toBe("early");
    expect(
      resolveSpeakTier("FR", CURRICULUM_UNITS, { "defi-3-2": "sprint" })
    ).toBe("mid");

    const withFutureDefi4: CurriculumUnit[] = [
      ...CURRICULUM_UNITS,
      {
        id: "defi-4-1",
        track: "defi",
        language: "FR",
        sortOrder: 41,
        code: "D4-U1",
        title: "Défi 4 Unité 1",
      },
    ];
    expect(
      resolveSpeakTier("FR", withFutureDefi4, { "defi-4-1": "sprint" })
    ).toBe("upper");
  });

  it("resolves Japanese speaking tiers from MNN I, MNN II, and future N3+ units", () => {
    const baseStates: Record<string, UnitStatus> = { "mnn-18": "maintenance" };
    expect(resolveSpeakTier("JP", CURRICULUM_UNITS, baseStates)).toBe("early");
    expect(
      resolveSpeakTier("JP", CURRICULUM_UNITS, { ...baseStates, "mnn-26": "sprint" })
    ).toBe("mid");

    const withFutureN3: CurriculumUnit[] = [
      ...CURRICULUM_UNITS,
      {
        id: "tobira-1",
        track: "mnn",
        language: "JP",
        sortOrder: 51,
        code: "N3 L1",
        title: "Future N3 unit",
      },
    ];
    expect(
      resolveSpeakTier("JP", withFutureN3, { "tobira-1": "sprint" })
    ).toBe("upper");
  });

  it("builds 3 pre-cached steps with tier-appropriate time goals and clean speech text", () => {
    const jpSteps = buildSpeakSessionSteps(SPEAK_TOPICS.JP[0], "JP", "early");
    expect(jpSteps).toHaveLength(3);
    expect(jpSteps[0].goal).toMatchObject({ minSec: 20, maxSec: 40 });
    expect(jpSteps[0].speechText).not.toContain("[");
    expect(stripRubyBrackets("今週[こんしゅう]")).toBe("今週");

    const frMidSteps = buildSpeakSessionSteps(SPEAK_TOPICS.FR[0], "FR", "mid");
    expect(frMidSteps[0].goal).toMatchObject({ minSec: 45, maxSec: 90 });
    expect(frMidSteps[1].goal).toMatchObject({ minSec: 30, maxSec: 45 });
    expect(frMidSteps[2].goal).toMatchObject({ minSec: 30, maxSec: 45 });

    const frUpperSteps = buildSpeakSessionSteps(SPEAK_TOPICS.FR[0], "FR", "upper");
    expect(frUpperSteps[0].goal).toMatchObject({ minSec: 90, maxSec: 180 });
    expect(frUpperSteps[1].goal).toMatchObject({ minSec: 45, maxSec: 60 });
    expect(getSpeakTierMeta("upper", "FR").badge).toBe("B2 / C1");
  });

  it("builds 3 prompts for custom topics in both FR and JP", () => {
    const customFr = buildCustomTopicSteps("Le cinéma français", "FR", "mid");
    expect(customFr).toHaveLength(3);
    expect(customFr[0].prompt).toContain("Le cinéma français");

    const customJp = buildCustomTopicSteps("日本の映画", "JP", "early");
    expect(customJp).toHaveLength(3);
    expect(customJp[0].prompt).toContain("日本の映画");
    expect(customJp[0].speechText).not.toContain("[");
  });
});
