import { describe, expect, it } from "vitest";
import { createInitialReviewState, gradeBinaryReview } from "@/lib/fsrs";
import { applyStudyEffort } from "@/lib/garden";
import {
  DEFAULT_STUDY_TOGGLE_PREFS,
  readStudyTogglePrefs,
  STUDY_PREFS_STORAGE_KEY,
  writeStudyTogglePrefs,
} from "@/lib/study-prefs";
import { applyRepUndo, type RepUndoSnapshot } from "@/lib/undo";
import type { NookStoreState } from "@/types/nook";

function createMinimalStore(): NookStoreState {
  return {
    unitStates: { "mnn-33": "sprint" },
    reviewStates: {},
    dailyEffort: {
      studyDate: "2026-11-29",
      effortPoints: 40,
      dailyStageAwarded: false,
    },
    gardenActive: {
      speciesId: "camellia",
      language: "JP",
      stage: 1,
      effortInStage: 40,
    },
    gardenBlooms: [],
    compositions: [],
    settings: {
      theme: "dark",
      showAllLang: true,
      autoGuidedKanji: true,
      tripModeStartedAt: null,
      essayCredits: 1,
      essayNextCreditAt: "2026-12-06T00:00:00Z",
      lastDocsSyncedAt: null,
    },
    extraItems: [],
  };
}

describe("Study UX: Rep Undo & Toggle Persistence", () => {
  it("rescues an accidental Wrong tap on a 3/4 Sprint card without losing sprintRightCount or adding a lapse", () => {
    const now = new Date("2026-11-29T12:00:00Z");
    const store = createMinimalStore();
    const priorReview = {
      ...createInitialReviewState("mnn33-vocab-tsutaeru", { now }),
      sprintRightCount: 3,
      lapseCount: 0,
    };
    store.reviewStates["mnn33-vocab-tsutaeru"] = priorReview;

    const accidentalWrong = gradeBinaryReview(priorReview, "mnn33-vocab-tsutaeru", false, { now });
    expect(accidentalWrong.sprintRightCount).toBe(0);
    expect(accidentalWrong.lapseCount).toBe(1);

    const effortRes = applyStudyEffort(store.dailyEffort, store.gardenActive, "vocab", now, {
      language: "JP",
    });

    const afterAccidentalTap: NookStoreState = {
      ...store,
      reviewStates: { ...store.reviewStates, "mnn33-vocab-tsutaeru": accidentalWrong },
      dailyEffort: effortRes.dailyEffort,
      gardenActive: effortRes.gardenActive,
    };

    const snapshot: RepUndoSnapshot = {
      itemId: "mnn33-vocab-tsutaeru",
      unitId: "mnn-33",
      isRight: false,
      createdAtMs: now.getTime(),
      prevReviewState: priorReview,
      prevUnitStatus: "sprint",
      prevDailyEffort: store.dailyEffort,
      prevGardenActive: store.gardenActive,
      prevGardenBlooms: store.gardenBlooms,
      createdGraduationBloomId: null,
      prevDayJustCompleted: false,
      prevActiveBloomedSpecies: null,
    };

    const undone = applyRepUndo(afterAccidentalTap, snapshot);
    expect(undone.reviewStates["mnn33-vocab-tsutaeru"]?.sprintRightCount).toBe(3);
    expect(undone.reviewStates["mnn33-vocab-tsutaeru"]?.lapseCount).toBe(0);
    expect(undone.dailyEffort.effortPoints).toBe(40);
    expect(undone.gardenActive.effortInStage).toBe(40);
  });

  it("removes review state cleanly when undoing a brand-new card and rolls back unit graduation", () => {
    const now = new Date("2026-11-29T12:00:00Z");
    const store = createMinimalStore();
    const firstRev = gradeBinaryReview(undefined, "mnn33-listen-1", true, { now });

    const afterGraduation: NookStoreState = {
      ...store,
      unitStates: { "mnn-33": "maintenance" },
      reviewStates: { "mnn33-listen-1": firstRev },
      gardenBlooms: [
        {
          id: "bloom-1",
          speciesId: "sakura",
          language: "JP",
          reason: "Graduated L33",
          bloomedAt: now.toISOString(),
        },
      ],
    };

    const snapshot: RepUndoSnapshot = {
      itemId: "mnn33-listen-1",
      unitId: "mnn-33",
      isRight: true,
      createdAtMs: now.getTime(),
      prevReviewState: undefined,
      prevUnitStatus: "sprint",
      prevDailyEffort: store.dailyEffort,
      prevGardenActive: store.gardenActive,
      prevGardenBlooms: [],
      createdGraduationBloomId: "bloom-1",
      prevDayJustCompleted: false,
      prevActiveBloomedSpecies: null,
    };

    const undone = applyRepUndo(afterGraduation, snapshot);
    expect(undone.reviewStates["mnn33-listen-1"]).toBeUndefined();
    expect(undone.unitStates["mnn-33"]).toBe("sprint");
    expect(undone.gardenBlooms).toHaveLength(0);
  });

  it("persists quickOnly, canSpeak, and canListen cleanly in storage and handles corrupt JSON", () => {
    const map = new Map<string, string>();
    const fakeStorage = {
      getItem: (k: string) => map.get(k) ?? null,
      setItem: (k: string, v: string) => {
        map.set(k, v);
      },
    };

    expect(DEFAULT_STUDY_TOGGLE_PREFS.canSpeak).toBe(false);
    expect(readStudyTogglePrefs(fakeStorage)).toEqual(DEFAULT_STUDY_TOGGLE_PREFS);

    writeStudyTogglePrefs({ quickOnly: true, canSpeak: true, canListen: false }, fakeStorage);
    expect(readStudyTogglePrefs(fakeStorage)).toEqual({
      quickOnly: true,
      canSpeak: true,
      canListen: false,
    });

    map.set(STUDY_PREFS_STORAGE_KEY, "{broken json");
    expect(readStudyTogglePrefs(fakeStorage)).toEqual(DEFAULT_STUDY_TOGGLE_PREFS);
  });
});
