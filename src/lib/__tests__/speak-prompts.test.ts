import { describe, expect, it } from "vitest";
import { CURRICULUM_UNITS } from "@/data/curriculum-units";
import {
  buildSpeakSessionSteps,
  getSpeakTierMeta,
  pickNextUncompletedSpeakTopicIndex,
  resolveSpeakProfile,
  resolveSpeakTier,
  SPEAK_TOPICS,
  stripRubyBrackets,
} from "@/lib/speak-prompts";
import type { CurriculumUnit, UnitStatus } from "@/types/nook";

describe("speak-prompts", () => {
  it("resolves French speaking tiers and badges from studied Défi books (including future Défi 4 and 5)", () => {
    expect(resolveSpeakProfile("FR", CURRICULUM_UNITS, {})).toEqual({
      tier: "early",
      badge: "A1",
    });
    expect(
      resolveSpeakProfile("FR", CURRICULUM_UNITS, { "defi-2-4": "sprint" })
    ).toEqual({ tier: "early", badge: "A2" });
    expect(
      resolveSpeakProfile("FR", CURRICULUM_UNITS, { "defi-3-1": "vocab_prep" })
    ).toEqual({ tier: "early", badge: "A1" });
    expect(
      resolveSpeakProfile("FR", CURRICULUM_UNITS, { "defi-3-6": "sprint" })
    ).toEqual({ tier: "mid", badge: "B1" });

    const withFutureDefi: CurriculumUnit[] = [
      ...CURRICULUM_UNITS,
      {
        id: "defi-4-1",
        track: "defi",
        language: "FR",
        sortOrder: 41,
        code: "D4-U1",
        title: "Défi 4 Unité 1",
      },
      {
        id: "defi-5-1",
        track: "defi",
        language: "FR",
        sortOrder: 51,
        code: "D5-U1",
        title: "Défi 5 Unité 1",
      },
    ];
    expect(
      resolveSpeakProfile("FR", withFutureDefi, { "defi-4-1": "sprint" })
    ).toEqual({ tier: "upper", badge: "B2" });
    expect(
      resolveSpeakProfile("FR", withFutureDefi, { "defi-5-1": "sprint" })
    ).toEqual({ tier: "upper", badge: "C1" });
  });

  it("aligns Japanese speaking tiers strictly with CEFR (MNN I-II in Tier 1, N3 in Tier 2, N2+ in Tier 3)", () => {
    const baseStates: Record<string, UnitStatus> = { "mnn-18": "maintenance" };
    expect(resolveSpeakProfile("JP", CURRICULUM_UNITS, baseStates)).toEqual({
      tier: "early",
      badge: "N5",
    });
    expect(
      resolveSpeakProfile("JP", CURRICULUM_UNITS, { ...baseStates, "mnn-33": "sprint" })
    ).toEqual({ tier: "early", badge: "N4" });
    expect(
      resolveSpeakTier("JP", CURRICULUM_UNITS, { ...baseStates, "mnn-50": "maintenance" })
    ).toBe("early");

    const withFutureJp: CurriculumUnit[] = [
      ...CURRICULUM_UNITS,
      {
        id: "tobira-1",
        track: "mnn",
        language: "JP",
        sortOrder: 51,
        code: "N3 L1",
        title: "Future N3 unit",
      },
      {
        id: "quartet-2-1",
        track: "mnn",
        language: "JP",
        sortOrder: 81,
        code: "N2 L1",
        title: "Future N2 unit",
      },
    ];
    expect(
      resolveSpeakProfile("JP", withFutureJp, { "tobira-1": "sprint" })
    ).toEqual({ tier: "mid", badge: "N3" });
    expect(
      resolveSpeakProfile("JP", withFutureJp, { "quartet-2-1": "sprint" })
    ).toEqual({ tier: "upper", badge: "N2" });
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

  it("picks the next uncompleted topic across EN and PT titles and wraps when all are done", () => {
    const frTopics = SPEAK_TOPICS.FR;
    expect(pickNextUncompletedSpeakTopicIndex(frTopics, "FR", [])).toBe(0);
    expect(
      pickNextUncompletedSpeakTopicIndex(frTopics, "FR", [
        { language: "FR", prompt: `[Speak] ${frTopics[0].title}` },
      ])
    ).toBe(1);
    expect(
      pickNextUncompletedSpeakTopicIndex(frTopics, "FR", [
        { language: "FR", prompt: `[Speak] ${frTopics[0].title}` },
        { language: "FR", prompt: `[Speak] ${frTopics[1].titlePt}` },
      ])
    ).toBe(2);
    // Completing every topic wraps around cleanly
    const allCompleted = frTopics.map((t) => ({
      language: "FR" as const,
      prompt: `[Speak] ${t.title}`,
    }));
    expect(pickNextUncompletedSpeakTopicIndex(frTopics, "FR", allCompleted)).toBe(0);
    expect(
      pickNextUncompletedSpeakTopicIndex(frTopics, "FR", [
        ...allCompleted,
        { language: "FR", prompt: `[Speak] ${frTopics[0].title}` },
      ])
    ).toBe(1);
  });
});
