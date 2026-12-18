import { describe, expect, it } from "vitest";
import { State } from "ts-fsrs";
import {
  getActiveExerciseVariantSlot,
  getExerciseVariantIndex,
} from "@/lib/exercise-variants";
import {
  computeCardLifecycleStats,
  createInitialReviewState,
  getWeakSpots,
  gradeBinaryReview,
} from "@/lib/fsrs";
import { isReaderVocabStudyItem } from "@/lib/koreader-study";
import { computeNuanceOptionDiffs } from "@/lib/nuance-diff";
import {
  addSavedForLaterForDate,
  applySavedForLaterDelta,
  removeSavedForLaterForDate,
} from "@/lib/saved-for-later";
import { buildUnifiedSavedWords, localizeClassNotesSourceRef } from "@/lib/saved-words";
import { isValidDocSyncStudyItem } from "@/lib/vocab-filter";
import type { SavedForLaterState, StudyItem, WeakSpotMemory } from "@/types/nook";

describe("Round 51 Wave 1 audit fixes", () => {
  it("Track 2: saved-words, vocab-filter, and koreader-study guard non-string sourceRef and malformed/null items", () => {
    const nonStringSourceRef = {
      id: "doc-1",
      unitId: "mnn-1",
      language: "JP",
      exerciseType: "vocab",
      isQuickEligible: true,
      sourceRef: 123,
      payload: { word: "先生", reading: "せんせい", meaning: "teacher" },
    };
    expect(isValidDocSyncStudyItem(nonStringSourceRef)).toBe(false);

    expect(
      isReaderVocabStudyItem({ unitId: "mnn-1", id: undefined } as unknown as StudyItem)
    ).toBe(false);
    expect(localizeClassNotesSourceRef(123 as unknown as string, false)).toBe("Class notes");
    expect(localizeClassNotesSourceRef(123 as unknown as string, true)).toBe("Notas");

    const rows = buildUnifiedSavedWords({
      allItems: [
        null as unknown as StudyItem,
        nonStringSourceRef as unknown as StudyItem,
        {
          id: "read-vocab-1",
          unitId: "reader-vocab",
          language: "FR",
          exerciseType: "vocab",
          isQuickEligible: true,
          sourceRef: 999 as unknown as string,
          payload: {
            word: "soleil",
            reading: "",
            meaning: "sun",
            contextSentence: "",
            exampleSentence: "",
            exampleEnglish: "",
            askHint: "Saved from reading: Le Petit Prince",
          },
        },
      ],
      reviewStates: {},
      koreaderCards: [],
      koreaderSyncSettings: { enabled: false, languages: [] },
      langFilter: "ALL",
      isAdmin: true,
      isPt: false,
    });
    expect(rows).toHaveLength(1);
    expect(rows[0].subtitle).toBe("Le Petit Prince");
  });

  it("Track 2: saved-for-later sanitizes corrupted/empty future-dated state instead of blocking valid deltas", () => {
    const emptyFuture: SavedForLaterState = { date: "2026-12-20", ids: [] };
    expect(applySavedForLaterDelta(emptyFuture, { date: "2026-12-18", add: "card-1" })).toEqual({
      date: "2026-12-18",
      ids: ["card-1"],
    });

    const badFuture = { date: "2026-12-20", ids: "bad" } as unknown as SavedForLaterState;
    expect(applySavedForLaterDelta(badFuture, { date: "2026-12-18", add: "card-1" })).toEqual({
      date: "2026-12-18",
      ids: ["card-1"],
    });
    expect(addSavedForLaterForDate(badFuture, "card-1", "2026-12-18")).toEqual({
      date: "2026-12-18",
      ids: ["card-1"],
    });
    expect(removeSavedForLaterForDate(badFuture, "card-1", "2026-12-18")).toBeUndefined();

    const whitespaceFuture: SavedForLaterState = { date: "2026-12-20", ids: ["   "] };
    expect(
      applySavedForLaterDelta(whitespaceFuture, { date: "2026-12-18", add: "card-1" })
    ).toEqual({
      date: "2026-12-18",
      ids: ["card-1"],
    });

    // Invalid delta.date still sanitizes corrupted cloudSaved
    expect(applySavedForLaterDelta(badFuture, { date: "invalid", add: "card-1" })).toBeUndefined();
  });

  it("Track 2: exercise-variants guards non-finite and fractional reps/lapseCount", () => {
    const rev = createInitialReviewState("card-v", { now: new Date("2026-12-18T12:00:00Z") });
    rev.fsrsCard.reps = Number.NaN;
    expect(getExerciseVariantIndex(rev)).toBe(0);

    rev.fsrsCard.reps = 2.7;
    rev.lapseCount = 0.9;
    expect(getExerciseVariantIndex(rev)).toBe(2);

    const item = {
      id: "card-v",
      unitId: "mnn-1",
      language: "JP",
      exerciseType: "cloze",
      isQuickEligible: true,
      payload: {
        before: "A",
        after: "B",
        acceptedAnswers: ["x"],
        answerDisplay: "x",
        explanation: "e",
        variants: [
          { before: "A1", after: "B1", acceptedAnswers: ["y"], answerDisplay: "y", explanation: "e1" },
          { before: "A2", after: "B2", acceptedAnswers: ["z"], answerDisplay: "z", explanation: "e2" },
        ],
      },
    } as StudyItem;
    expect(getActiveExerciseVariantSlot(item, rev)).toBe(2);
  });

  it("Track 2: fsrs sanitizes blank masteredAt, blank weakSpot.enteredAt sort fallback, and fractional sprintRightCount", () => {
    const now = new Date("2026-12-18T12:00:00Z");
    const rev = createInitialReviewState("m-1", { now });
    rev.fsrsCard.state = State.Review;
    rev.fsrsCard.reps = 5;
    rev.fsrsCard.stability = 30;
    rev.fsrsCard.scheduled_days = 25;
    rev.masteredAt = "   ";

    const graded = gradeBinaryReview(rev, "m-1", true, {
      unitStatus: "maintenance",
      now,
      effectiveStudyDate: "2026-12-18",
    });
    expect(graded.masteredAt).toBe("2026-12-18");

    const itemA = {
      id: "ws-a",
      unitId: "mnn-1",
      language: "JP",
      exerciseType: "vocab",
      isQuickEligible: true,
      payload: { word: "山", reading: "やま", meaning: "mountain" },
    } as StudyItem;
    const itemB = {
      id: "ws-b",
      unitId: "mnn-1",
      language: "JP",
      exerciseType: "vocab",
      isQuickEligible: true,
      payload: { word: "川", reading: "かわ", meaning: "river" },
    } as StudyItem;
    const revA = createInitialReviewState("ws-a", { now });
    revA.lastMissedAt = "2026-12-18T12:00:00.000Z";
    revA.weakSpot = {
      active: true,
      recurring: false,
      missCount: 2,
      entryCount: 1,
      rightStreak: 0,
      enteredAt: "   ",
    } as WeakSpotMemory;
    const revB = createInitialReviewState("ws-b", { now });
    revB.lastMissedAt = "2026-12-17T12:00:00.000Z";
    revB.weakSpot = {
      active: true,
      recurring: false,
      missCount: 2,
      entryCount: 1,
      rightStreak: 0,
      enteredAt: "2026-12-17T12:00:00.000Z",
    };
    const weak = getWeakSpots(
      [itemA, itemB],
      { "ws-a": revA, "ws-b": revB },
      { "mnn-1": "maintenance" },
      "ALL"
    );
    expect(weak.map((w) => w.item.id)).toEqual(["ws-a", "ws-b"]);

    const sprintRev = createInitialReviewState("ws-a", { now });
    sprintRev.sprintRightCount = 1.5;
    const stats = computeCardLifecycleStats({
      items: [itemA],
      unitStates: { "mnn-1": "sprint" },
      reviewStates: { "ws-a": sprintRev },
      langFilter: "ALL",
    });
    expect(stats.sprint).toBe(1);
    expect(stats.sprintSteps).toEqual([0, 1, 0, 0]);
  });

  it("Track 2: computeNuanceOptionDiffs returns null for identical JP options ending in kanji", () => {
    expect(computeNuanceOptionDiffs(["これはとても日本語", "これはとても日本語"], "JP")).toBeNull();
  });
});
