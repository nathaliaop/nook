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
    };

    const undone = applyRepUndo(afterGraduation, snapshot);
    expect(undone.reviewStates["mnn33-listen-1"]).toBeUndefined();
    expect(undone.unitStates["mnn-33"]).toBe("sprint");
    expect(undone.gardenBlooms).toHaveLength(0);
  });

  it("does not inject virtual reading-pool unit IDs into unitStates on undo", () => {
    const store = createMinimalStore();
    const now = new Date("2026-04-16T15:00:00.000Z");
    const afterRep = {
      ...store,
      reviewStates: {
        ...store.reviewStates,
        "read-vocab-1": gradeBinaryReview(
          createInitialReviewState("read-vocab-1", { now }),
          "read-vocab-1",
          true,
          { now }
        ),
      },
    };
    const snapshot: RepUndoSnapshot = {
      itemId: "read-vocab-1",
      unitId: "reader-vocab",
      isRight: true,
      createdAtMs: now.getTime(),
      prevReviewState: undefined,
      prevUnitStatus: undefined,
      prevDailyEffort: store.dailyEffort,
      prevGardenActive: store.gardenActive,
      prevGardenBlooms: [],
      createdGraduationBloomId: null,
    };

    const undone = applyRepUndo(afterRep, snapshot);
    expect(undone.reviewStates["read-vocab-1"]).toBeUndefined();
    expect("reader-vocab" in undone.unitStates).toBe(false);
  });

  it("persists canSpeak (default true), canListen, and 1-hour speak snooze with auto-expiry", () => {
    const map = new Map<string, string>();
    const fakeStorage = {
      getItem: (k: string) => map.get(k) ?? null,
      setItem: (k: string, v: string) => {
        map.set(k, v);
      },
    };

    const t0 = 1_765_000_000_000;
    expect(DEFAULT_STUDY_TOGGLE_PREFS.canSpeak).toBe(true);
    expect(DEFAULT_STUDY_TOGGLE_PREFS.speakSnoozedUntil).toBeNull();
    expect(DEFAULT_STUDY_TOGGLE_PREFS.listenSnoozedUntil).toBeNull();
    expect(readStudyTogglePrefs(fakeStorage, t0)).toEqual(DEFAULT_STUDY_TOGGLE_PREFS);

    // Legacy v2 storage preserves canListen while upgrading canSpeak default to true
    map.set(
      "nook_study_prefs_v2",
      JSON.stringify({ canSpeak: false, canListen: false })
    );
    expect(readStudyTogglePrefs(fakeStorage, t0)).toEqual({
      canSpeak: true,
      canListen: false,
      speakSnoozedUntil: null,
      listenSnoozedUntil: null,
    });

    // Active 1-hour snooze pauses Speak and Listen cards and automatically resumes after 1 hour
    const snoozeUntil = t0 + 60 * 60 * 1000;
    writeStudyTogglePrefs(
      {
        canSpeak: false,
        canListen: false,
        speakSnoozedUntil: snoozeUntil,
        listenSnoozedUntil: snoozeUntil,
      },
      fakeStorage
    );
    expect(readStudyTogglePrefs(fakeStorage, t0 + 15 * 60 * 1000)).toEqual({
      canSpeak: false,
      canListen: false,
      speakSnoozedUntil: snoozeUntil,
      listenSnoozedUntil: snoozeUntil,
    });
    expect(readStudyTogglePrefs(fakeStorage, snoozeUntil + 1000)).toEqual({
      canSpeak: true,
      canListen: true,
      speakSnoozedUntil: null,
      listenSnoozedUntil: null,
    });

    map.set(STUDY_PREFS_STORAGE_KEY, "{broken json");
    expect(readStudyTogglePrefs(fakeStorage, t0)).toEqual(DEFAULT_STUDY_TOGGLE_PREFS);
  });
});
