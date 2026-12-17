import { describe, expect, it } from "vitest";
import { createEmptyCard } from "ts-fsrs";
import { CURRICULUM_UNITS } from "@/data/curriculum-units";
import type { WeakSpotEntry } from "@/lib/fsrs";
import { groupWeakSpots, summarizeWeakSpotLabels } from "@/lib/weak-spots-grouping";
import type { StudyItem } from "@/types/nook";

const unitById = new Map(CURRICULUM_UNITS.map((u) => [u.id, u]));

function makeEntry(
  item: Omit<StudyItem, "isQuickEligible">,
  isRecurring = false
): WeakSpotEntry {
  const fullItem: StudyItem = { ...item, isQuickEligible: true };
  return {
    item: fullItem,
    review: {
      itemId: fullItem.id,
      fsrsCard: createEmptyCard(new Date("2026-12-04T12:00:00.000Z")),
      sprintRightCount: 4,
      isBacklogTrickle: false,
      deferredUntil: null,
      lapseCount: 3,
      lastMissedAt: "2026-12-04T12:00:00.000Z",
    },
    isRecent: true,
    isRecurring,
  };
}

describe("groupWeakSpots", () => {
  it("groups grammar cards by concept and separates vocab/kanji into wordItems", () => {
    const entries: WeakSpotEntry[] = [
      makeEntry({
        id: "fr-cloze-1",
        unitId: "defi-3-5",
        language: "FR",
        exerciseType: "cloze",
        payload: {
          cue: "Conjugate voir in the subjonctif passé (tu, anteriority after emotion)",
          before: "Je suis content que tu ",
          baseVerb: "voir",
          after: " ce film.",
          answerDisplay: "aies vu",
          acceptedAnswers: ["aies vu"],
          explanation: "Subjonctif passé",
        },
      }),
      makeEntry({
        id: "fr-cloze-2",
        unitId: "defi-3-5",
        language: "FR",
        exerciseType: "cloze",
        payload: {
          cue: "Conjugate être in the subjonctif présent after bien que",
          before: "Bien que le réseau ",
          baseVerb: "être",
          after: " lent.",
          answerDisplay: "soit",
          acceptedAnswers: ["soit"],
          explanation: "Subjonctif présent",
        },
      }),
      makeEntry(
        {
          id: "fr-cloze-3",
          unitId: "defi-3-5",
          language: "FR",
          exerciseType: "cloze",
          payload: {
            cue: "Conjugate comprendre in the subjonctif présent after pour que",
            before: "Pour que ses élèves ",
            baseVerb: "comprendre",
            after: " la leçon.",
            answerDisplay: "comprennent",
            acceptedAnswers: ["comprennent"],
            explanation: "Subjonctif présent",
          },
        },
        true
      ),
      makeEntry({
        id: "jp-vocab-1",
        unitId: "mnn-20",
        language: "JP",
        exerciseType: "vocab",
        payload: {
          word: "伝える",
          reading: "つたえる",
          meaning: "to convey, to pass on",
          contextSentence: "大切なことを伝える。",
          exampleSentence: "大切なことを伝えます。",
          exampleEnglish: "I convey something important.",
        },
      }),
    ];

    const grouped = groupWeakSpots(entries, unitById);

    expect(grouped.grammarGroups).toHaveLength(2);
    expect(grouped.grammarGroups[0]).toMatchObject({
      title: "Subjonctif passé",
      lessonCode: "Défi 3 U5 L83",
      href: "/lessons/defi-3-5?lesson=3",
      hasRecurring: false,
    });
    expect(grouped.grammarGroups[0].entries).toHaveLength(1);

    expect(grouped.grammarGroups[1]).toMatchObject({
      title: "Subjonctif présent",
      lessonCode: "Défi 3 U2 L69",
      href: "/lessons/defi-3-2?lesson=0",
      hasRecurring: true,
    });
    expect(grouped.grammarGroups[1].entries).toHaveLength(2);

    expect(grouped.wordItems).toHaveLength(1);
    expect(grouped.wordItems[0]).toMatchObject({
      word: "伝える",
      meaning: "to convey, to pass on",
      lessonCode: "MNN L20",
      href: "/lessons/mnn-20",
    });

    expect(summarizeWeakSpotLabels(entries, unitById)).toEqual([
      "Subjonctif passé",
      "Subjonctif présent",
      "伝える",
    ]);
  });
});
