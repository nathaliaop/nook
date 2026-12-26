import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  buildStudyQueueDetailed,
  createInitialReviewState,
  gradeBinaryReview,
  selectCappedNewQueue,
} from "@/lib/fsrs";
import { applyStudyEffort } from "@/lib/garden";
import { partitionOfflineHeldDrafts } from "@/lib/offline-drafts";
import {
  countStreamStudyModeRemaining,
  DEFAULT_STUDY_TOGGLE_PREFS,
  getPriorityStudyModeAvailability,
  isOnlineFirstCardType,
  isWriteFirstCardType,
  prioritizeOnlineAiItems,
  prioritizeQuickItems,
  prioritizeStreamQueueWithLearnAhead,
  prioritizeWriteItems,
  readStudyTogglePrefs,
  resolveActiveQueueIndex,
  resolveNextStudyCardId,
  resolveOnlineFirstActive,
  resolveRestoredPriorityStudyMode,
  resolveWriteFirstActive,
  shouldAutoExitPriorityStudyMode,
  STUDY_PREFS_STORAGE_KEY,
  writeStudyTogglePrefs,
} from "@/lib/study-prefs";
import { applyRepUndo, type RepUndoSnapshot } from "@/lib/undo";
import type { ExerciseType, NookStoreState, StudyItem } from "@/types/nook";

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

  it("persists onlineFirstDate cleanly and resets automatically on the next study day", () => {
    const map = new Map<string, string>();
    const fakeStorage = {
      getItem: (k: string) => map.get(k) ?? null,
      setItem: (k: string, v: string) => {
        map.set(k, v);
      },
    };

    writeStudyTogglePrefs(
      {
        ...DEFAULT_STUDY_TOGGLE_PREFS,
        onlineFirstDate: "2026-12-21",
      },
      fakeStorage
    );
    const read = readStudyTogglePrefs(fakeStorage, 1_765_000_000_000);
    expect(read.onlineFirstDate).toBe("2026-12-21");
    expect(resolveOnlineFirstActive(read.onlineFirstDate, "2026-12-21")).toBe(true);
    expect(resolveOnlineFirstActive(read.onlineFirstDate, "2026-12-22")).toBe(false);
    expect(resolveOnlineFirstActive(null, "2026-12-21")).toBe(false);

    // Invalid date formats are ignored on read
    map.set(
      STUDY_PREFS_STORAGE_KEY,
      JSON.stringify({ ...DEFAULT_STUDY_TOGGLE_PREFS, onlineFirstDate: "not-a-date" })
    );
    expect(readStudyTogglePrefs(fakeStorage, 1_765_000_000_000).onlineFirstDate).toBeUndefined();
  });

  it("front-loads only Produce and Transform cards while leaving Speak, Listen, and offline cards in order", () => {
    expect(isOnlineFirstCardType("produce")).toBe(true);
    expect(isOnlineFirstCardType("transform")).toBe(true);
    expect(isOnlineFirstCardType("speak")).toBe(false);
    expect(isOnlineFirstCardType("listen")).toBe(false);
    expect(isOnlineFirstCardType("vocab")).toBe(false);
    expect(isOnlineFirstCardType("kanji")).toBe(false);

    const queue: Array<{ id: string; exerciseType: ExerciseType }> = [
      { id: "v1", exerciseType: "vocab" },
      { id: "s1", exerciseType: "speak" },
      { id: "p1", exerciseType: "produce" },
      { id: "l1", exerciseType: "listen" },
      { id: "k1", exerciseType: "kanji" },
      { id: "t1", exerciseType: "transform" },
      { id: "c1", exerciseType: "cloze" },
      { id: "p2", exerciseType: "produce" },
      { id: "n1", exerciseType: "nuance" },
    ];

    const prioritized = prioritizeOnlineAiItems(queue);
    expect(prioritized.map((item) => item.id)).toEqual([
      "p1",
      "t1",
      "p2",
      "v1",
      "s1",
      "l1",
      "k1",
      "c1",
      "n1",
    ]);

    // Returns the original array reference when there is nothing to move
    const offlineOnly: Array<{ id: string; exerciseType: ExerciseType }> = [
      { id: "v1", exerciseType: "vocab" },
      { id: "s1", exerciseType: "speak" },
    ];
    expect(prioritizeOnlineAiItems(offlineOnly)).toBe(offlineOnly);
  });

  it("keeps Dev mode in perennial lavender, moves Quick mode out of TopNav, and admin-gates Orchard on Garden", () => {
    const repoRoot = process.cwd();
    const topNavSrc = fs.readFileSync(path.join(repoRoot, "src/components/TopNav.tsx"), "utf8");
    expect(topNavSrc).toContain("--nook-perennial");
    expect(topNavSrc).not.toContain("data-quick-mode-toggle");

    const gardenSrc = fs.readFileSync(path.join(repoRoot, "src/app/garden/page.tsx"), "utf8");
    expect(gardenSrc).toMatch(/isAdmin\s*&&\s*langFilter\s*===\s*"ALL"/);
  });

  it("persists writeFirstDate cleanly, front-loads kanji Write cards, and resets next study day", () => {
    const map = new Map<string, string>();
    const fakeStorage = {
      getItem: (k: string) => map.get(k) ?? null,
      setItem: (k: string, v: string) => {
        map.set(k, v);
      },
    };

    writeStudyTogglePrefs(
      {
        ...DEFAULT_STUDY_TOGGLE_PREFS,
        writeFirstDate: "2026-12-24",
      },
      fakeStorage
    );
    const read = readStudyTogglePrefs(fakeStorage, 1_765_000_000_000);
    expect(read.writeFirstDate).toBe("2026-12-24");
    expect(resolveWriteFirstActive(read.writeFirstDate, "2026-12-24")).toBe(true);
    expect(resolveWriteFirstActive(read.writeFirstDate, "2026-12-25")).toBe(false);
    expect(resolveWriteFirstActive(null, "2026-12-24")).toBe(false);

    map.set(
      STUDY_PREFS_STORAGE_KEY,
      JSON.stringify({ ...DEFAULT_STUDY_TOGGLE_PREFS, writeFirstDate: "invalid" })
    );
    expect(readStudyTogglePrefs(fakeStorage, 1_765_000_000_000).writeFirstDate).toBeUndefined();

    expect(isWriteFirstCardType("kanji")).toBe(true);
    expect(isWriteFirstCardType("kanji_read")).toBe(false);
    expect(isWriteFirstCardType("vocab")).toBe(false);
    expect(isWriteFirstCardType("produce")).toBe(false);
    expect(isWriteFirstCardType("transform")).toBe(false);

    const queue: Array<{ id: string; exerciseType: ExerciseType }> = [
      { id: "v1", exerciseType: "vocab" },
      { id: "p1", exerciseType: "produce" },
      { id: "k1", exerciseType: "kanji" },
      { id: "kr1", exerciseType: "kanji_read" },
      { id: "k2", exerciseType: "kanji" },
      { id: "t1", exerciseType: "transform" },
    ];
    expect(prioritizeWriteItems(queue).map((item) => item.id)).toEqual([
      "k1",
      "k2",
      "v1",
      "p1",
      "kr1",
      "t1",
    ]);

    const noWrite: Array<{ id: string; exerciseType: ExerciseType }> = [
      { id: "v1", exerciseType: "vocab" },
      { id: "kr1", exerciseType: "kanji_read" },
    ];
    expect(prioritizeWriteItems(noWrite)).toBe(noWrite);
  });

  it("counts remaining Stream due+new cards per priority mode and gates Write first to ALL/JP only", () => {
    const regular: Array<{ id: string; exerciseType: ExerciseType }> = [
      { id: "v1", exerciseType: "vocab" },
      { id: "p1", exerciseType: "produce" },
      { id: "k1", exerciseType: "kanji" },
      { id: "t1", exerciseType: "transform" },
      { id: "k2", exerciseType: "kanji" },
    ];
    const learnAhead: Array<{ id: string; exerciseType: ExerciseType }> = [
      { id: "k2", exerciseType: "kanji" }, // duplicate in regularQueue -> not double-counted
      { id: "k3", exerciseType: "kanji" },
      { id: "p2", exerciseType: "produce" },
      { id: "v2", exerciseType: "vocab" },
    ];

    expect(countStreamStudyModeRemaining(regular, learnAhead, "online")).toBe(3);
    expect(countStreamStudyModeRemaining(regular, learnAhead, "write")).toBe(3);
    expect(countStreamStudyModeRemaining([], learnAhead, "write")).toBe(0);

    const repoRoot = process.cwd();
    const streamSrc = fs.readFileSync(
      path.join(repoRoot, "src/components/study/StudyStream.tsx"),
      "utf8"
    );
    expect(streamSrc).toContain(
      '(state.settings.studyLanguages ?? "BOTH") !== "FR" && langFilter !== "FR"'
    );
    expect(streamSrc).toContain('label: isPt ? "Escrita primeiro" : "Write first"');
    expect(streamSrc).toContain("if (effectiveSavedMode) return null;");
    expect(streamSrc).toContain('<path d="M12 2L6 13l3 4h6l3-4L12 2z" />');
  });

  it("keeps cursor wrap-around and #2 lookahead inside priority cards while Online-first or Write-first cards remain", () => {
    // Reproduces: 4th online card at index 3 answered Right -> 3 online cards remain (0..2),
    // vocab card shifts into index 3, advance(false) sets cursor = 3, stale #2 pin was vocab.
    const queueAfterCompletingIndex3: Array<{ id: string; exerciseType: ExerciseType }> = [
      { id: "mnn27-produce-1", exerciseType: "produce" },
      { id: "mnn26-produce-1", exerciseType: "produce" },
      { id: "defi36-transform-1", exerciseType: "transform" },
      { id: "bkb-17-v-1", exerciseType: "vocab" },
      { id: "bkb-17-v-2", exerciseType: "vocab" },
    ];

    expect(
      resolveActiveQueueIndex({
        activeQueue: queueAfterCompletingIndex3,
        cursor: 3,
        effectivePinnedId: null,
        effectiveNextPinnedId: "bkb-17-v-1",
        priorityMode: "online",
      })
    ).toBe(0);

    // Lookahead #2 on the last online card (index 2) wraps to the first online card (index 0), not vocab (index 3)
    expect(
      resolveNextStudyCardId({
        activeQueue: queueAfterCompletingIndex3,
        activeIndex: 2,
        effectiveNextPinnedId: "bkb-17-v-1",
        priorityMode: "online",
      })
    ).toBe("mnn27-produce-1");

    // Once only 1 online card remains, #2 naturally peeks at the next regular card
    const oneOnlineLeft: Array<{ id: string; exerciseType: ExerciseType }> = [
      { id: "mnn27-produce-1", exerciseType: "produce" },
      { id: "bkb-17-v-1", exerciseType: "vocab" },
    ];
    expect(
      resolveNextStudyCardId({
        activeQueue: oneOnlineLeft,
        activeIndex: 0,
        priorityMode: "online",
      })
    ).toBe("bkb-17-v-1");

    // Once 0 online cards remain, cursor transitions cleanly into regular vocab cards
    const noOnlineLeft: Array<{ id: string; exerciseType: ExerciseType }> = [
      { id: "bkb-17-v-1", exerciseType: "vocab" },
      { id: "bkb-17-v-2", exerciseType: "vocab" },
    ];
    expect(
      resolveActiveQueueIndex({
        activeQueue: noOnlineLeft,
        cursor: 0,
        priorityMode: "online",
      })
    ).toBe(0);

    // Same guarantee for Write-first mode (kanji cards stay prioritized over vocab)
    const writeQueue: Array<{ id: string; exerciseType: ExerciseType }> = [
      { id: "k1", exerciseType: "kanji" },
      { id: "k2", exerciseType: "kanji" },
      { id: "v1", exerciseType: "vocab" },
    ];
    expect(
      resolveActiveQueueIndex({
        activeQueue: writeQueue,
        cursor: 2,
        effectiveNextPinnedId: "v1",
        priorityMode: "write",
      })
    ).toBe(0);
    expect(
      resolveNextStudyCardId({
        activeQueue: writeQueue,
        activeIndex: 1,
        priorityMode: "write",
      })
    ).toBe("k1");
  });

  it("promotes missed Online-first and Write-first learn-ahead cards immediately once no other priority cards are ready", () => {
    // When another online card is still ready, keep the missed online card behind it for spacing
    const regularWithReadyOnline: Array<{ id: string; exerciseType: ExerciseType }> = [
      { id: "v1", exerciseType: "vocab" },
      { id: "p-ready", exerciseType: "produce" },
    ];
    const learnAhead: Array<{ id: string; exerciseType: ExerciseType }> = [
      { id: "v-missed", exerciseType: "vocab" },
      { id: "p-missed-1", exerciseType: "produce" },
      { id: "t-missed-2", exerciseType: "transform" },
      { id: "k-missed-1", exerciseType: "kanji" },
    ];
    expect(
      prioritizeStreamQueueWithLearnAhead(regularWithReadyOnline, learnAhead, "online").map(
        (i) => i.id
      )
    ).toEqual(["p-ready", "v1"]);

    // Once zero ready online cards remain, promote ONLY matching online learn-ahead cards ahead of vocab
    const regularVocabOnly: Array<{ id: string; exerciseType: ExerciseType }> = [
      { id: "v1", exerciseType: "vocab" },
      { id: "v2", exerciseType: "vocab" },
    ];
    const promotedOnline = prioritizeStreamQueueWithLearnAhead(
      regularVocabOnly,
      learnAhead,
      "online"
    );
    expect(promotedOnline.map((i) => i.id)).toEqual([
      "p-missed-1",
      "t-missed-2",
      "v1",
      "v2",
    ]);
    // Remaining-count helper deduplicates promoted learn-ahead cards cleanly (no double-count)
    expect(countStreamStudyModeRemaining(promotedOnline, learnAhead, "online")).toBe(2);

    // Same behavior for Write-first mode: promotes only missed kanji Write cards
    const promotedWrite = prioritizeStreamQueueWithLearnAhead(
      regularVocabOnly,
      learnAhead,
      "write"
    );
    expect(promotedWrite.map((i) => i.id)).toEqual(["k-missed-1", "v1", "v2"]);
    expect(countStreamStudyModeRemaining(promotedWrite, learnAhead, "write")).toBe(1);

    // Empty regularQueue stays empty
    expect(prioritizeStreamQueueWithLearnAhead([], learnAhead, "online")).toEqual([]);
  });

  it("drains today's Online-first and Write-first new cards monotonically without backfilling replacement cards of the same type", () => {
    const now = new Date("2026-12-24T14:00:00Z");
    const units = [
      { id: "mnn-26", language: "JP" as const, track: "mnn" as const, code: "MNN L26", title: "L26", sortOrder: 26 },
      { id: "mnn-25", language: "JP" as const, track: "mnn" as const, code: "MNN L25", title: "L25", sortOrder: 25 },
      { id: "mnn-24", language: "JP" as const, track: "mnn" as const, code: "MNN L24", title: "L24", sortOrder: 24 },
      { id: "mnn-23", language: "JP" as const, track: "mnn" as const, code: "MNN L23", title: "L23", sortOrder: 23 },
      { id: "mnn-22", language: "JP" as const, track: "mnn" as const, code: "MNN L22", title: "L22", sortOrder: 22 },
    ];
    const unitStates = Object.fromEntries(units.map((u) => [u.id, "maintenance" as const]));

    // Build a realistic Maintenance backlog with many vocab, kanji, and produce cards
    const items = units.flatMap((u) => [
      { id: `${u.id}-v-1`, unitId: u.id, language: "JP" as const, exerciseType: "vocab" as const, isQuickEligible: true, payload: { word: "a", reading: "a", meaning: "a", contextSentence: "a", exampleSentence: "a", exampleEnglish: "a" } },
      { id: `${u.id}-v-2`, unitId: u.id, language: "JP" as const, exerciseType: "vocab" as const, isQuickEligible: true, payload: { word: "b", reading: "b", meaning: "b", contextSentence: "b", exampleSentence: "b", exampleEnglish: "b" } },
      { id: `${u.id}-k-1`, unitId: u.id, language: "JP" as const, exerciseType: "kanji" as const, isQuickEligible: false, payload: { promptKana: "[ひ]", promptMeaning: "day", targetKanji: "日", fullWord: "日", strokeCount: 4 } },
      { id: `${u.id}-k-2`, unitId: u.id, language: "JP" as const, exerciseType: "kanji" as const, isQuickEligible: false, payload: { promptKana: "[つき]", promptMeaning: "month", targetKanji: "月", fullWord: "月", strokeCount: 4 } },
      { id: `${u.id}-p-1`, unitId: u.id, language: "JP" as const, exerciseType: "produce" as const, isQuickEligible: false, payload: { cue: "say", patternHint: "", placeholder: "", sampleAnswer: "x", requiredKeywords: [], explanation: "" } },
    ]);

    let reviewStates: NookStoreState["reviewStates"] = {};
    let remainingNew = 10;

    // Initial daily draw chooses today's balanced 10-card pool (4 vocab, 4 kanji, 2 produce)
    const initial = buildStudyQueueDetailed({
      units,
      unitStates,
      items,
      reviewStates,
      langFilter: "JP",
      maxNewCards: remainingNew,
      now,
      effectiveStudyDate: "2026-12-24",
    });
    const pinnedNewIds = initial.selectedNewIds ?? [];
    expect(pinnedNewIds).toHaveLength(10);
    const initialOnlineIds = initial.queue
      .filter((i) => isOnlineFirstCardType(i.exerciseType))
      .map((i) => i.id);
    expect(initialOnlineIds.length).toBeGreaterThanOrEqual(2);

    // 1. Missing the first new online card moves it to waitingLearnAhead without pulling a replacement online card
    const firstOnlineId = initialOnlineIds[0];
    reviewStates = {
      ...reviewStates,
      [firstOnlineId]: gradeBinaryReview(undefined, firstOnlineId, false, {
        unitStatus: "maintenance",
        isBacklogTrickle: true,
        now,
      }),
    };
    remainingNew -= 1;
    const afterMiss = buildStudyQueueDetailed({
      units,
      unitStates,
      items,
      reviewStates,
      langFilter: "JP",
      maxNewCards: remainingNew,
      now,
      effectiveStudyDate: "2026-12-24",
      preferredNewCardIds: pinnedNewIds,
      promoteLearnAhead: false,
    });
    expect(
      countStreamStudyModeRemaining(afterMiss.queue, afterMiss.waitingLearnAhead, "online")
    ).toBe(initialOnlineIds.length);

    // 2. Passing the missed card and then every remaining initial online card drains count strictly to 0
    reviewStates = {
      ...reviewStates,
      [firstOnlineId]: gradeBinaryReview(reviewStates[firstOnlineId], firstOnlineId, true, {
        unitStatus: "maintenance",
        now: new Date(now.getTime() + 65_000),
      }),
    };
    let expectedLeft = initialOnlineIds.length - 1;
    for (const id of initialOnlineIds.slice(1)) {
      const mid = buildStudyQueueDetailed({
        units,
        unitStates,
        items,
        reviewStates,
        langFilter: "JP",
        maxNewCards: remainingNew,
        now: new Date(now.getTime() + 70_000),
        effectiveStudyDate: "2026-12-24",
        preferredNewCardIds: pinnedNewIds,
        promoteLearnAhead: false,
      });
      expect(countStreamStudyModeRemaining(mid.queue, mid.waitingLearnAhead, "online")).toBe(
        expectedLeft
      );
      reviewStates = {
        ...reviewStates,
        [id]: gradeBinaryReview(undefined, id, true, {
          unitStatus: "maintenance",
          isBacklogTrickle: true,
          now: new Date(now.getTime() + 75_000),
        }),
      };
      remainingNew -= 1;
      expectedLeft -= 1;
    }

    const afterAllOnlineCleared = buildStudyQueueDetailed({
      units,
      unitStates,
      items,
      reviewStates,
      langFilter: "JP",
      maxNewCards: remainingNew,
      now: new Date(now.getTime() + 80_000),
      effectiveStudyDate: "2026-12-24",
      preferredNewCardIds: pinnedNewIds,
      promoteLearnAhead: false,
    });
    expect(
      countStreamStudyModeRemaining(
        afterAllOnlineCleared.queue,
        afterAllOnlineCleared.waitingLearnAhead,
        "online"
      )
    ).toBe(0);
    // Remaining new cards stay intact (vocab + kanji from today's original balanced slice)
    expect(afterAllOnlineCleared.queue).toHaveLength(remainingNew);

    // selectCappedNewQueue backfills cleanly if a preferred card was deleted
    const backfilled = selectCappedNewQueue(
      [{ id: "a" }, { id: "b" }, { id: "c" }, { id: "d" }],
      3,
      ["a", "deleted-id", "c"]
    );
    expect(backfilled.map((x) => x.id)).toEqual(["a", "c", "b"]);

    // Stabilizing interleaved Class Notes prevents completing an FR online card from
    // evicting an unselected-yet JP vocab card and backfilling another FR online card
    const initialClassNotes = [
      { id: "doc-jp-1", exerciseType: "vocab" as ExerciseType },
      { id: "doc-fr-1", exerciseType: "transform" as ExerciseType },
      { id: "doc-jp-2", exerciseType: "vocab" as ExerciseType },
      { id: "doc-fr-2", exerciseType: "transform" as ExerciseType },
    ];
    const initialSlice = selectCappedNewQueue(initialClassNotes, 3);
    expect(initialSlice.map((x) => x.id)).toEqual(["doc-jp-1", "doc-fr-1", "doc-jp-2"]);
    expect(countStreamStudyModeRemaining(initialSlice, [], "online")).toBe(1);

    // After doc-fr-1 is completed, remaining Class Notes re-interleave as [jp-1, fr-2, jp-2]
    const reinterleaved = [
      { id: "doc-jp-1", exerciseType: "vocab" as ExerciseType },
      { id: "doc-fr-2", exerciseType: "transform" as ExerciseType },
      { id: "doc-jp-2", exerciseType: "vocab" as ExerciseType },
    ];
    const stabilizedAfterOnline = selectCappedNewQueue(
      reinterleaved,
      2,
      initialSlice.map((x) => x.id)
    );
    expect(stabilizedAfterOnline.map((x) => x.id)).toEqual(["doc-jp-1", "doc-jp-2"]);
    expect(countStreamStudyModeRemaining(stabilizedAfterOnline, [], "online")).toBe(0);
  });

  it("silently auto-exits Quick-first, Online-first, and Write-first when 0 matching cards remain and restores on Undo", () => {
    // Quick-first partitions lightweight cards ahead of Write/Produce/Transform without hiding heavy cards
    const mixed = [
      { id: "p-1", exerciseType: "produce" as const },
      { id: "v-1", exerciseType: "vocab" as const },
      { id: "k-1", exerciseType: "kanji" as const },
      { id: "c-1", exerciseType: "cloze" as const },
    ];
    expect(prioritizeQuickItems(mixed).map((x) => x.id)).toEqual([
      "v-1",
      "c-1",
      "p-1",
      "k-1",
    ]);
    // Learn-ahead promotion pulls missed quick cards ahead of heavy cards once no ready quick cards remain
    const promotedQuick = prioritizeStreamQueueWithLearnAhead(
      [
        { id: "p-1", exerciseType: "produce" as ExerciseType },
        { id: "k-1", exerciseType: "kanji" as ExerciseType },
      ],
      [{ id: "v-missed", exerciseType: "vocab" as ExerciseType }],
      "quick"
    );
    expect(promotedQuick.map((x) => x.id)).toEqual(["v-missed", "p-1", "k-1"]);
    expect(
      countStreamStudyModeRemaining(
        [{ id: "p-1", exerciseType: "produce" as ExerciseType }],
        [{ id: "v-missed", exerciseType: "vocab" as ExerciseType }],
        "quick"
      )
    ).toBe(1);
    expect(
      resolveActiveQueueIndex({
        activeQueue: mixed,
        cursor: 2,
        priorityMode: "quick",
      })
    ).toBe(1);

    // Quick-first, Online-first, and Write-first auto-exit once hydrated, not in Saved mode, not mid-advance, and count hits 0
    expect(
      shouldAutoExitPriorityStudyMode({
        hydrated: true,
        effectiveSavedMode: false,
        pendingAdvance: false,
        activeStudyMode: "quick",
        activeModeRemainingCount: 0,
      })
    ).toBe(true);
    expect(
      shouldAutoExitPriorityStudyMode({
        hydrated: true,
        effectiveSavedMode: false,
        pendingAdvance: false,
        activeStudyMode: "online",
        activeModeRemainingCount: 0,
      })
    ).toBe(true);
    expect(
      shouldAutoExitPriorityStudyMode({
        hydrated: true,
        effectiveSavedMode: false,
        pendingAdvance: false,
        activeStudyMode: "write",
        activeModeRemainingCount: 0,
      })
    ).toBe(true);

    // Guards: never auto-exit before hydration, while cards remain, during pendingAdvance, in Saved mode, or for Normal
    expect(
      shouldAutoExitPriorityStudyMode({
        hydrated: false,
        effectiveSavedMode: false,
        pendingAdvance: false,
        activeStudyMode: "online",
        activeModeRemainingCount: 0,
      })
    ).toBe(false);
    expect(
      shouldAutoExitPriorityStudyMode({
        hydrated: true,
        effectiveSavedMode: false,
        pendingAdvance: false,
        activeStudyMode: "online",
        activeModeRemainingCount: 1,
      })
    ).toBe(false);
    expect(
      shouldAutoExitPriorityStudyMode({
        hydrated: true,
        effectiveSavedMode: false,
        pendingAdvance: true,
        activeStudyMode: "write",
        activeModeRemainingCount: 0,
      })
    ).toBe(false);
    expect(
      shouldAutoExitPriorityStudyMode({
        hydrated: true,
        effectiveSavedMode: true,
        pendingAdvance: false,
        activeStudyMode: "online",
        activeModeRemainingCount: 0,
      })
    ).toBe(false);
    expect(
      shouldAutoExitPriorityStudyMode({
        hydrated: true,
        effectiveSavedMode: false,
        pendingAdvance: false,
        activeStudyMode: "normal",
        activeModeRemainingCount: 0,
      })
    ).toBe(false);
    expect(
      shouldAutoExitPriorityStudyMode({
        hydrated: true,
        effectiveSavedMode: false,
        pendingAdvance: false,
        activeStudyMode: "online",
        activeModeRemainingCount: null,
      })
    ).toBe(false);

    // Undo restores the matching priority mode only for the exact card that triggered auto-exit
    expect(
      resolveRestoredPriorityStudyMode(
        { mode: "quick", itemId: "v-1" },
        "v-1",
        "vocab",
        false
      )
    ).toBe("quick");
    expect(
      resolveRestoredPriorityStudyMode(
        { mode: "online", itemId: "p-1" },
        "p-1",
        "produce",
        false
      )
    ).toBe("online");
    expect(
      resolveRestoredPriorityStudyMode(
        { mode: "online", itemId: "t-1" },
        "t-1",
        "transform",
        false
      )
    ).toBe("online");
    expect(
      resolveRestoredPriorityStudyMode(
        { mode: "write", itemId: "k-1" },
        "k-1",
        "kanji",
        false
      )
    ).toBe("write");
    // Mismatched ID, non-matching exercise type, or Saved mode restore -> null
    expect(
      resolveRestoredPriorityStudyMode(
        { mode: "quick", itemId: "p-1" },
        "p-1",
        "produce",
        false
      )
    ).toBeNull();
    expect(
      resolveRestoredPriorityStudyMode(
        { mode: "online", itemId: "p-1" },
        "p-2",
        "produce",
        false
      )
    ).toBeNull();
    expect(
      resolveRestoredPriorityStudyMode(
        { mode: "online", itemId: "v-1" },
        "v-1",
        "vocab",
        false
      )
    ).toBeNull();
    expect(
      resolveRestoredPriorityStudyMode(
        { mode: "write", itemId: "k-1" },
        "k-1",
        "kanji",
        true
      )
    ).toBeNull();

    // Priority mode availability: "none", "all_already", and "available"
    expect(getPriorityStudyModeAvailability(0, 0)).toBe("none");
    expect(getPriorityStudyModeAvailability(0, 12)).toBe("none");
    expect(getPriorityStudyModeAvailability(12, 12)).toBe("all_already");
    expect(getPriorityStudyModeAvailability(4, 12)).toBe("available");

    // Auto-exits cleanly when every remaining card already matches the active priority mode
    expect(
      shouldAutoExitPriorityStudyMode({
        hydrated: true,
        effectiveSavedMode: false,
        pendingAdvance: false,
        activeStudyMode: "quick",
        activeModeRemainingCount: 10,
        totalRemainingCount: 10,
      })
    ).toBe(true);
    expect(
      shouldAutoExitPriorityStudyMode({
        hydrated: true,
        effectiveSavedMode: false,
        pendingAdvance: false,
        activeStudyMode: "online",
        activeModeRemainingCount: 3,
        totalRemainingCount: 3,
      })
    ).toBe(true);
    expect(
      shouldAutoExitPriorityStudyMode({
        hydrated: true,
        effectiveSavedMode: false,
        pendingAdvance: false,
        activeStudyMode: "write",
        activeModeRemainingCount: 2,
        totalRemainingCount: 5,
      })
    ).toBe(false);

    // Offline-held drafts must be partitioned before priority promotion and counts
    const p1: StudyItem = {
      id: "p-1",
      unitId: "defi-3-1",
      language: "FR",
      exerciseType: "produce",
      isQuickEligible: false,
      payload: {
        cue: "test 1",
        patternHint: "",
        placeholder: "",
        sampleAnswer: "test 1",
        requiredKeywords: [],
        explanation: "",
      },
    };
    const p2: StudyItem = {
      id: "p-2",
      unitId: "defi-3-1",
      language: "FR",
      exerciseType: "produce",
      isQuickEligible: false,
      payload: {
        cue: "test 2",
        patternHint: "",
        placeholder: "",
        sampleAnswer: "test 2",
        requiredKeywords: [],
        explanation: "",
      },
    };
    const v1: StudyItem = {
      id: "v-1",
      unitId: "defi-3-1",
      language: "FR",
      exerciseType: "vocab",
      isQuickEligible: true,
      payload: {
        word: "bonjour",
        reading: "",
        meaning: "hello",
        contextSentence: "",
        exampleSentence: "",
        exampleEnglish: "",
      },
    };
    const parkedDrafts = {
      "p-1": {
        itemId: "p-1",
        text: "saved draft",
        savedAt: "2026-12-25T00:00:00Z",
        studyDate: "2026-12-25",
      },
    };
    const { visibleItems: visRegular } = partitionOfflineHeldDrafts({
      items: [p1, v1],
      drafts: parkedDrafts,
      isOnline: false,
      parkedDraftIds: new Set(["p-1"]),
    });
    const { visibleItems: visLearnAhead } = partitionOfflineHeldDrafts({
      items: [p2],
      drafts: parkedDrafts,
      isOnline: false,
      parkedDraftIds: new Set(["p-1"]),
    });
    const promoted = prioritizeStreamQueueWithLearnAhead(visRegular, visLearnAhead, "online");
    expect(promoted.map((i) => i.id)).toEqual(["p-2", "v-1"]);
    expect(countStreamStudyModeRemaining(promoted, visLearnAhead, "online")).toBe(1);

    // When the learn-ahead card itself is parked offline, Online-first remaining count drops to 0
    const parkedLearnAhead = {
      "p-2": {
        itemId: "p-2",
        text: "saved draft 2",
        savedAt: "2026-12-25T00:00:00Z",
        studyDate: "2026-12-25",
      },
    };
    const { visibleItems: visLearnAheadEmpty } = partitionOfflineHeldDrafts({
      items: [p2],
      drafts: parkedLearnAhead,
      isOnline: false,
      parkedDraftIds: new Set(["p-2"]),
    });
    const afterPark = prioritizeStreamQueueWithLearnAhead([v1], visLearnAheadEmpty, "online");
    expect(afterPark.map((i) => i.id)).toEqual(["v-1"]);
    expect(countStreamStudyModeRemaining(afterPark, visLearnAheadEmpty, "online")).toBe(0);
  });
});



