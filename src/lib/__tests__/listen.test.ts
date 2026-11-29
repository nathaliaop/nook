import { describe, expect, it } from "vitest";
import { CURRICULUM_UNITS, INITIAL_UNIT_STATES } from "@/data/curriculum-units";
import { SEED_LISTENING_ITEMS } from "@/data/seed-listening";
import { buildListenSession } from "@/components/study/ListenCard";
import { buildStudyQueue, getNextDueDate } from "@/lib/fsrs";
import { getExerciseEffortPoints } from "@/lib/garden";
import type { ListenPayload, UnitStatus } from "@/types/nook";

describe("Audio-first Listening exercises", () => {
  it("ships curated JP and FR listening items with multiple rotating clip variants and >= 3 distractors each", () => {
    const jp = SEED_LISTENING_ITEMS.filter((i) => i.language === "JP");
    const fr = SEED_LISTENING_ITEMS.filter((i) => i.language === "FR");
    expect(jp.length).toBeGreaterThanOrEqual(8);
    expect(fr.length).toBeGreaterThanOrEqual(8);

    const validUnitIds = new Set(CURRICULUM_UNITS.map((u) => u.id));
    for (const item of SEED_LISTENING_ITEMS) {
      expect(validUnitIds.has(item.unitId)).toBe(true);
      expect(item.exerciseType).toBe("listen");
      expect(item.isQuickEligible).toBe(true);
      const payload = item.payload as ListenPayload;
      expect(payload.variants.length).toBeGreaterThanOrEqual(2);
      for (const v of payload.variants) {
        expect(v.audioText.trim().length).toBeGreaterThan(5);
        expect(v.question.trim().length).toBeGreaterThan(5);
        expect(v.correctAnswer.trim().length).toBeGreaterThan(3);
        expect(v.distractors.length).toBeGreaterThanOrEqual(3);
      }
    }
  });

  it("rotates clip variants across reps and draws 1 correct + 2 shuffled distractors", () => {
    const payload = SEED_LISTENING_ITEMS[0].payload as ListenPayload;
    const rep0 = buildListenSession(payload, 0, () => 0.2)!;
    const rep1 = buildListenSession(payload, 1, () => 0.8)!;

    expect(rep0.variant.audioText).not.toBe(rep1.variant.audioText);
    expect(rep0.options).toHaveLength(3);
    expect(rep0.options.filter((o) => o.correct)).toHaveLength(1);
    expect(rep0.options.filter((o) => !o.correct)).toHaveLength(2);
  });

  it("filters listen cards cleanly when canListen is false while keeping them when canListen is true", () => {
    const unitStates: Record<string, UnitStatus> = {
      ...INITIAL_UNIT_STATES,
      "mnn-33": "sprint",
      "defi-3-5": "sprint",
    };

    const withListen = buildStudyQueue({
      units: CURRICULUM_UNITS,
      unitStates,
      items: SEED_LISTENING_ITEMS,
      reviewStates: {},
      langFilter: "ALL",
      quickOnly: true,
      canSpeak: true,
      canListen: true,
    });
    expect(withListen.length).toBe(2);

    const withoutListen = buildStudyQueue({
      units: CURRICULUM_UNITS,
      unitStates,
      items: SEED_LISTENING_ITEMS,
      reviewStates: {},
      langFilter: "ALL",
      quickOnly: true,
      canSpeak: true,
      canListen: false,
    });
    expect(withoutListen).toHaveLength(0);

    const nextDueMuted = getNextDueDate({
      unitStates,
      items: SEED_LISTENING_ITEMS,
      reviewStates: {},
      langFilter: "ALL",
      quickOnly: true,
      canListen: false,
    });
    expect(nextDueMuted).toBeNull();
  });

  it("awards 5 Garden effort points for Listen cards (matching Vocab, Nuance, and Reading)", () => {
    expect(getExerciseEffortPoints("listen")).toBe(5);
  });
});
