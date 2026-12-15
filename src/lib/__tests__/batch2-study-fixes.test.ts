import { describe, expect, it } from "vitest";
import { State } from "ts-fsrs";
import { SEED_STUDY_ITEMS } from "@/data/curriculum-seed";
import { getDefiSubLessons } from "@/lib/defi-lessons";
import {
  buildStudyQueueDetailed,
  createInitialReviewState,
  isoDateStartMs,
  shiftReviewsForTripResume,
  todayIsoDate,
} from "@/lib/fsrs";
import { getMasteredJapaneseWords, isRubyTokenMastered } from "@/lib/furigana";
import {
  partitionKoreaderStudyItems,
  partitionReaderVocabStudyItems,
  READER_VOCAB_UNIT_ID,
  type KoreaderClientCard,
} from "@/lib/koreader-study";
import { buildUnifiedSavedWords } from "@/lib/saved-words";
import { isStudyTimePaused, setStudyTimePaused } from "@/lib/study-time-pause";
import { applyRepUndo, type RepUndoSnapshot } from "@/lib/undo";
import type {
  CurriculumUnit,
  NookStoreState,
  ReviewState,
  StudyItem,
  VocabPayload,
} from "@/types/nook";

function makeVocabPayload(word: string, reading: string, meaning: string): VocabPayload {
  return { word, reading, meaning, contextSentence: "", exampleSentence: "", exampleEnglish: "" };
}

function makeKoreaderCard(overrides: Partial<KoreaderClientCard>): KoreaderClientCard {
  return {
    id: "k1",
    external_id: "koreader:en:word",
    word: "word",
    language: "en",
    definition: "def",
    definitions: [],
    phonetic: null,
    context: null,
    book: null,
    looked_up_at: "2026-12-14T10:00:00.000Z",
    source: "koreader",
    ...overrides,
  };
}

describe("Batch 2 scheduling, undo, and study-logic fixes", () => {
  it("keeps isoDateStartMs on the requested date during negative-UTC midnight DST spring-forward", () => {
    const startMs = isoDateStartMs("2024-09-08", "America/Santiago");
    expect(todayIsoDate(new Date(startMs), "America/Santiago")).toBe("2024-09-08");
  });

  it("anchors shiftReviewsForTripResume at the later of trip start and last_review", () => {
    const tripStart = "2026-12-01T12:00:00.000Z";
    const midTripReview = new Date("2026-12-04T12:00:00.000Z");
    const postResumeReview = new Date("2026-12-12T12:00:00.000Z");
    const resumeAt = new Date("2026-12-10T12:00:00.000Z");
    const dayMs = 24 * 60 * 60 * 1000;

    const midBase = createInitialReviewState("mid", { now: midTripReview });
    const midDueBefore = new Date("2026-12-09T12:00:00.000Z");
    const postBase = createInitialReviewState("post", { now: postResumeReview });
    const postDueBefore = new Date("2026-12-15T12:00:00.000Z");

    const shifted = shiftReviewsForTripResume(
      {
        mid: {
          ...midBase,
          fsrsCard: {
            ...midBase.fsrsCard,
            state: State.Review,
            reps: 2,
            last_review: midTripReview,
            due: midDueBefore,
          },
        },
        post: {
          ...postBase,
          fsrsCard: {
            ...postBase.fsrsCard,
            state: State.Review,
            reps: 2,
            last_review: postResumeReview,
            due: postDueBefore,
          },
        },
      },
      tripStart,
      resumeAt
    );

    expect(new Date(shifted.mid.fsrsCard.due).getTime() - midDueBefore.getTime()).toBe(6 * dayMs);
    expect(new Date(shifted.post.fsrsCard.due).getTime()).toBe(postDueBefore.getTime());
  });

  it("respects promoteLearnAhead: false when queue has only a learn-ahead card", () => {
    const now = new Date("2026-12-15T15:00:00.000Z");
    const unit: CurriculumUnit = {
      id: "mnn-1",
      language: "JP",
      track: "mnn",
      code: "MNN L1",
      title: "Unit 1",
      sortOrder: 1,
    };
    const item: StudyItem = {
      id: "jp-1",
      unitId: "mnn-1",
      language: "JP",
      exerciseType: "vocab",
      isQuickEligible: true,
      payload: makeVocabPayload("猫", "ねこ", "cat"),
    };
    const base = createInitialReviewState("jp-1", { now: new Date(now.getTime() - 60_000) });
    const reviewStates: Record<string, ReviewState> = {
      "jp-1": {
        ...base,
        sprintRightCount: 0,
        lapseCount: 1,
        fsrsCard: {
          ...base.fsrsCard,
          state: State.Learning,
          reps: 1,
          last_review: new Date(now.getTime() - 60_000),
          due: new Date(now.getTime() + 3 * 60_000),
        },
      },
    };

    const unpromoted = buildStudyQueueDetailed({
      units: [unit],
      unitStates: { "mnn-1": "sprint" },
      items: [item],
      reviewStates,
      langFilter: "JP",
      effectiveStudyDate: "2026-12-15",
      now,
      promoteLearnAhead: false,
    });
    expect(unpromoted.queue).toEqual([]);
    expect(unpromoted.waitingLearnAhead.map((i) => i.id)).toEqual(["jp-1"]);

    const promoted = buildStudyQueueDetailed({
      units: [unit],
      unitStates: { "mnn-1": "sprint" },
      items: [item],
      reviewStates,
      langFilter: "JP",
      effectiveStudyDate: "2026-12-15",
      now,
    });
    expect(promoted.queue.map((i) => i.id)).toEqual(["jp-1"]);
  });

  it("classifies unreviewed edited KOReader and Reader cards as newItems even under a stream lock", () => {
    const lockedAt = new Date("2026-12-15T14:00:00.000Z");
    const editedAt = new Date("2026-12-15T14:05:00.000Z");
    const now = new Date("2026-12-15T14:10:00.000Z");

    const koCard = makeKoreaderCard({
      external_id: "koreader:en:ephemeral",
      word: "ephemeral",
      definition: "short-lived",
      book: "Essays",
    });

    const readerItem: StudyItem = {
      id: "read-vocab-jp-1000-a",
      unitId: READER_VOCAB_UNIT_ID,
      language: "JP",
      exerciseType: "vocab",
      isQuickEligible: true,
      payload: makeVocabPayload("霧", "きり", "fog"),
    };

    const reviewStates: Record<string, ReviewState> = {
      [koCard.external_id]: {
        ...createInitialReviewState(koCard.external_id, { now: editedAt }),
        customOverrides: { meaning: "fleeting" },
      },
      [readerItem.id]: {
        ...createInitialReviewState(readerItem.id, { now: editedAt }),
        customOverrides: { meaning: "mist" },
      },
    };

    const koBuckets = partitionKoreaderStudyItems({
      cards: [koCard],
      koreaderSync: { enabled: true, languages: ["en"] },
      langFilter: "ALL",
      reviewStates,
      now,
      uiLocale: "en",
      maxNewCards: 2,
      getLockedAtMs: () => lockedAt.getTime(),
    });
    expect(koBuckets.newItems.map((i) => i.id)).toEqual([koCard.external_id]);

    const readerBuckets = partitionReaderVocabStudyItems({
      items: [readerItem],
      langFilter: "JP",
      reviewStates,
      now,
      maxNewCards: 2,
      getLockedAtMs: () => lockedAt.getTime(),
    });
    expect(readerBuckets.newItems.map((i) => i.id)).toEqual([readerItem.id]);
  });

  it("keeps Défi sub-lesson assignments stable under localization and item deletion", () => {
    const unitItems = SEED_STUDY_ITEMS.filter((i) => i.unitId === "defi-3-5");
    expect(unitItems.length).toBeGreaterThan(5);

    const indexById = (items: StudyItem[]) => {
      const map = new Map<string, number>();
      for (const sub of getDefiSubLessons("defi-3-5", items)) {
        for (const id of sub.itemIds) {
          map.set(id, sub.index);
        }
      }
      return map;
    };

    const baseline = indexById(unitItems);
    const localized = unitItems.map((item) => {
      if (item.exerciseType !== "vocab") return item;
      const p = item.payload as VocabPayload;
      return { ...item, payload: { ...p, meaning: `PT: ${p.meaning}` } };
    });
    expect(indexById(localized)).toEqual(baseline);

    const removedId = unitItems[0].id;
    const afterDelete = indexById(unitItems.filter((i) => i.id !== removedId));
    for (const [id, idx] of afterDelete.entries()) {
      expect(idx).toBe(baseline.get(id));
    }
  });

  it("restores orchard, savedForLater, unlocked skipped cards, and stream lock in applyRepUndo", () => {
    const createdAtMs = Date.parse("2026-12-15T16:00:00.000Z");
    const baseState = {
      reviewStates: { "item-1": createInitialReviewState("item-1", { now: new Date(createdAtMs) }) },
      unitStates: { "mnn-1": "sprint" },
      dailyEffort: { studyDate: "2026-12-15", effortPoints: 10, dailyStageAwarded: false },
      gardenActive: { speciesId: "camellia", language: "JP", stage: 0, effortInStage: 10 },
      gardenBlooms: [],
      extraItems: [],
      compositions: [],
      settings: {
        theme: "dark",
        showAllLang: true,
        autoGuidedKanji: true,
        autoPlayAudio: false,
        essayCredits: 1,
        essayNextCreditAt: "2026-12-22T00:00:00.000Z",
        orchard: {
          active: { en: { speciesId: "apple", progress: 1, plantedAt: "2026-12-15T16:00:00.000Z" } },
          harvests: [],
        },
        skippedStudyCards: {
          "skip-1": { until: createdAtMs + 60_000, studyDate: "2026-12-15", lockedForDay: true },
        },
        studyStreamLock: { date: "2026-12-15", allLockedAtMs: createdAtMs },
      },
    } as unknown as NookStoreState;

    const snap: RepUndoSnapshot = {
      itemId: "item-1",
      unitId: "mnn-1",
      isRight: true,
      createdAtMs,
      prevReviewState: undefined,
      prevUnitStatus: "sprint",
      prevDailyEffort: { studyDate: "2026-12-15", effortPoints: 0, dailyStageAwarded: false },
      prevGardenActive: { speciesId: "camellia", language: "JP", stage: 0, effortInStage: 0 },
      prevGardenBlooms: [],
      createdGraduationBloomId: null,
      prevOrchard: null,
      wasSavedForLater: true,
      lockedSkippedIds: ["skip-1"],
      prevStreamLock: { prev: undefined },
    };

    const reverted = applyRepUndo(baseState, snap);
    expect(reverted.reviewStates["item-1"]).toBeUndefined();
    expect(reverted.settings.orchard).toBeUndefined();
    expect(reverted.settings.savedForLater).toEqual({ date: "2026-12-15", ids: ["item-1"] });
    expect(reverted.settings.skippedStudyCards?.["skip-1"]).toEqual({
      until: createdAtMs + 60_000,
      studyDate: "2026-12-15",
    });
    expect(reverted.settings.studyStreamLock).toBeUndefined();
  });

  it("registers slash-separated JP vocab forms in getMasteredJapaneseWords", () => {
    const items: StudyItem[] = [
      {
        id: "v1",
        unitId: "mnn-1",
        language: "JP",
        exerciseType: "vocab",
        isQuickEligible: true,
        payload: makeVocabPayload("見る/観る", "みる", "to see"),
      },
      {
        id: "v2",
        unitId: "mnn-1",
        language: "JP",
        exerciseType: "vocab",
        isQuickEligible: true,
        payload: makeVocabPayload("今日／本日", "きょう／ほんじつ", "today"),
      },
    ];
    const now = new Date("2026-12-15T12:00:00.000Z");
    const makeMastered = (id: string): ReviewState => {
      const base = createInitialReviewState(id, { now });
      return {
        ...base,
        fsrsCard: { ...base.fsrsCard, state: State.Review, reps: 5, scheduled_days: 30 },
      };
    };
    const mastered = getMasteredJapaneseWords({ v1: makeMastered("v1"), v2: makeMastered("v2") }, items);
    expect(isRubyTokenMastered("観", "み", "る", mastered)).toBe(true);
    expect(isRubyTokenMastered("本日", "ほんじつ", "", mastered)).toBe(true);
  });

  it("hides external KOReader cards when languages is empty and exposes baseFront/baseMeaning", () => {
    const readerItem: StudyItem = {
      id: "read-vocab-fr-1-a",
      unitId: READER_VOCAB_UNIT_ID,
      language: "FR",
      exerciseType: "vocab",
      isQuickEligible: true,
      payload: makeVocabPayload("lueur", "", "glimmer"),
    };
    const koCard = makeKoreaderCard({
      external_id: "koreader:en:lucid",
      word: "lucid",
      definition: "clear",
    });

    const rows = buildUnifiedSavedWords({
      allItems: [readerItem],
      koreaderCards: [koCard],
      koreaderSyncSettings: { enabled: true, languages: [] },
      reviewStates: {
        [readerItem.id]: {
          ...createInitialReviewState(readerItem.id, { now: new Date("2026-12-15T10:00:00.000Z") }),
          customOverrides: { meaning: "soft glow" },
        },
      },
      langFilter: "ALL",
      isAdmin: true,
      isPt: false,
    });
    expect(rows.map((r) => r.id)).toEqual([readerItem.id]);
    expect(rows[0].baseFront).toBe("lueur");
    expect(rows[0].baseMeaning).toBe("glimmer");
    expect(rows[0].meaning).toBe("soft glow");
  });

  it("falls back to in-memory pause state when localStorage throws", () => {
    const origWindow = globalThis.window;
    Object.defineProperty(globalThis, "window", {
      configurable: true,
      writable: true,
      value: {
        localStorage: {
          getItem() {
            throw new Error("SecurityError");
          },
          setItem() {
            throw new Error("QuotaExceededError");
          },
          removeItem() {
            throw new Error("SecurityError");
          },
        },
        dispatchEvent() {
          return true;
        },
      },
    });
    try {
      setStudyTimePaused(true);
      expect(isStudyTimePaused()).toBe(true);
      setStudyTimePaused(false);
      expect(isStudyTimePaused()).toBe(false);
    } finally {
      Object.defineProperty(globalThis, "window", {
        configurable: true,
        writable: true,
        value: origWindow,
      });
    }
  });
});
