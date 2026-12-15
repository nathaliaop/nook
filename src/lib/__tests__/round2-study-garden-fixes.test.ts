import { afterEach, describe, expect, it, vi } from "vitest";
import { createEmptyCard } from "ts-fsrs";
import {
  advanceCounterClozeProgress,
  getCounterClozeStep,
  readCounterClozeProgress,
  resolveCounterClozeProgress,
  writeCounterClozeProgress,
} from "@/data/jp-counters";
import { getLocalizedSpeciesCountLabel } from "@/i18n/pt-garden";
import {
  buildLockedDefiItemIdSet,
  encodeDefiLessonsForDb,
  getUnlockedDefiLessonIndices,
  sanitizeDefiLessonIndexMap,
} from "@/lib/defi-lessons";
import { checkClozeAnswer } from "@/lib/formation-drill";
import {
  buildStudyQueue,
  computeCardLifecycleStats,
  getUnitMasteryStats,
  getWeakSpots,
} from "@/lib/fsrs";
import { validateKanjiFreestyle } from "@/lib/kanjivg";
import {
  partitionKoreaderStudyItems,
  partitionReaderVocabStudyItems,
  type KoreaderClientCard,
} from "@/lib/koreader-study";
import { harvestAndPlantOrchardFruit, mergeOrchardStates } from "@/lib/orchard";
import {
  applySkippedStudyCardsDelta,
  filterUnlockedSavedItems,
  sanitizePinnedStudyCards,
  sanitizeSkippedStudyCards,
} from "@/lib/saved-for-later";
import { buildUnifiedSavedWords } from "@/lib/saved-words";
import {
  recordStudyCalendarDuration,
  recordStudyCalendarEffort,
  sanitizeStudyCalendarLog,
} from "@/lib/study-calendar";
import { isStudyTimePaused, setStudyTimePaused } from "@/lib/study-time-pause";
import type { OrchardState, ReviewState, StudyItem, UnitStatus } from "@/types/nook";

function makeVocab(id: string, unitId = "mnn-1", language: "JP" | "FR" = "FR"): StudyItem {
  return {
    id,
    unitId,
    language,
    exerciseType: "vocab",
    payload: { word: "bonjour", meaning: "hello" },
  } as StudyItem;
}

describe("Round 2 Batch C study, garden, calendar, and data fixes", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it("keeps memoryPaused authoritative when localStorage.setItem throws QuotaExceededError", () => {
    const store = new Map<string, string>();
    const listeners = new Map<string, Set<(e: Event) => void>>();
    const fakeWindow = {
      localStorage: {
        getItem: (k: string) => store.get(k) ?? null,
        setItem: () => {
          throw new DOMException("QuotaExceededError", "QuotaExceededError");
        },
        removeItem: (k: string) => {
          store.delete(k);
        },
      },
      dispatchEvent: (ev: Event) => {
        for (const fn of listeners.get(ev.type) ?? []) fn(ev);
        return true;
      },
      addEventListener: (type: string, fn: (e: Event) => void) => {
        if (!listeners.has(type)) listeners.set(type, new Set());
        listeners.get(type)!.add(fn);
      },
      removeEventListener: (type: string, fn: (e: Event) => void) => {
        listeners.get(type)?.delete(fn);
      },
    };
    vi.stubGlobal("window", fakeWindow);

    setStudyTimePaused(false);
    expect(isStudyTimePaused()).toBe(false);
    setStudyTimePaused(true);
    expect(isStudyTimePaused()).toBe(true);
    setStudyTimePaused(false);
    expect(isStudyTimePaused()).toBe(false);
  });

  it("guards saved-for-later against prototype keys and stale studyDate overwrites", () => {
    const pinned = sanitizePinnedStudyCards(
      JSON.parse('{"__proto__":"a","constructor":"b","prototype":"c","slot1":"ok"}')
    );
    expect(pinned).toEqual({ slot1: "ok" });

    const skipped = sanitizeSkippedStudyCards(
      JSON.parse('{"constructor":{"until":1000,"studyDate":"2026-12-15"},"ok":{"until":1000,"studyDate":"2026-12-15"}}')
    );
    expect(skipped).toEqual({ ok: { until: 1000, studyDate: "2026-12-15" } });

    const merged = applySkippedStudyCardsDelta(
      { ok: { until: 9999, studyDate: "2026-12-16", lockedForDay: true } },
      {
        upsert: {
          ok: { until: 1000, studyDate: "2026-12-15" },
          prototype: { until: 1000, studyDate: "2026-12-16" },
        },
      }
    );
    expect(merged).toEqual({
      ok: { until: 9999, studyDate: "2026-12-16", lockedForDay: true },
    });

    const unlocked = filterUnlockedSavedItems({
      savedIds: ["i1"],
      allItems: [makeVocab("i1", "toString")],
      unitStates: {},
      langFilter: "ALL",
    });
    expect(unlocked).toEqual([]);
  });

  it("keeps unseen override-only Maintenance cards as trickle/unreviewed and ignores prototype keys in fsrs", () => {
    const now = new Date("2026-12-15T12:00:00Z");
    const editedItem = makeVocab("edited-unseen", "mnn-1", "JP");
    const protoItem = makeVocab("toString", "constructor", "JP");
    const reviewStates: Record<string, ReviewState> = {
      "edited-unseen": {
        itemId: "edited-unseen",
        fsrsCard: createEmptyCard(now),
        sprintRightCount: 0,
        isBacklogTrickle: false,
        deferredUntil: null,
        lapseCount: 0,
        lastMissedAt: null,
        customOverrides: { meaning: "edited meaning" },
      },
    };
    const unitStates: Record<string, UnitStatus> = { "mnn-1": "maintenance" };

    const stats = computeCardLifecycleStats({
      items: [editedItem, protoItem],
      unitStates,
      reviewStates,
      langFilter: "ALL",
    });
    expect(stats.unreviewed).toBe(1);
    expect(stats.maintenance).toBe(0);
    expect(stats.totalUnlocked).toBe(1);

    const queue = buildStudyQueue({
      units: [],
      items: [editedItem, protoItem],
      unitStates,
      reviewStates,
      langFilter: "ALL",
      now,
      maxNewCards: 0,
    });
    expect(queue).toEqual([]);

    expect(
      getUnitMasteryStats("mnn-1", [makeVocab("toString", "mnn-1", "JP")], {}).mastered
    ).toBe(0);
    expect(getWeakSpots([protoItem], reviewStates, unitStates, "ALL")).toEqual([]);
  });

  it("handles prototype keys and invalid due timestamps in koreader-study and saved-words", () => {
    const baseMs = Date.now();
    const now = new Date(baseMs + 60_000);
    const badCard: KoreaderClientCard = {
      id: "c1",
      external_id: "toString",
      word: "chat",
      language: "fr",
      definition: "cat",
      definitions: [],
      phonetic: null,
      context: null,
      book: null,
      looked_up_at: "2026-12-10T00:00:00Z",
      source: "koreader",
    };
    const olderCard: KoreaderClientCard = { ...badCard, id: "c0", external_id: "ko-older" };
    const invalidDueCard: KoreaderClientCard = { ...badCard, id: "c2", external_id: "ko-bad-due" };
    const newerCard: KoreaderClientCard = { ...badCard, id: "c3", external_id: "ko-newer" };
    const reviewStates: Record<string, ReviewState> = {
      "ko-older": {
        itemId: "ko-older",
        fsrsCard: { ...createEmptyCard(now), reps: 1, due: new Date(baseMs - 60_000) },
        sprintRightCount: 0,
        isBacklogTrickle: false,
        deferredUntil: null,
        lapseCount: 0,
        lastMissedAt: null,
      },
      "ko-bad-due": {
        itemId: "ko-bad-due",
        fsrsCard: { ...createEmptyCard(now), reps: 1, due: new Date("not-a-date") },
        sprintRightCount: 0,
        isBacklogTrickle: false,
        deferredUntil: null,
        lapseCount: 0,
        lastMissedAt: null,
      },
      "ko-newer": {
        itemId: "ko-newer",
        fsrsCard: { ...createEmptyCard(now), reps: 1, due: new Date(baseMs + 30_000) },
        sprintRightCount: 0,
        isBacklogTrickle: false,
        deferredUntil: null,
        lapseCount: 0,
        lastMissedAt: null,
      },
      "read-vocab-fr-1-abc": {
        itemId: "read-vocab-fr-1-abc",
        fsrsCard: { ...createEmptyCard(now), reps: 1, due: new Date("not-a-date") },
        sprintRightCount: 0,
        isBacklogTrickle: false,
        deferredUntil: null,
        lapseCount: 0,
        lastMissedAt: null,
      },
    };

    const ko = partitionKoreaderStudyItems({
      cards: [newerCard, invalidDueCard, olderCard, badCard],
      koreaderSync: { enabled: true, languages: ["fr"] },
      langFilter: "ALL",
      reviewStates,
      now,
      uiLocale: "en",
    });
    expect(ko.newItems.map((i) => i.id)).toEqual(["toString"]);
    expect(ko.due.map((i) => i.id)).toEqual(["ko-older", "ko-bad-due", "ko-newer"]);

    const rv = partitionReaderVocabStudyItems({
      items: [makeVocab("read-vocab-fr-1-abc", "reader-vocab", "FR")],
      langFilter: "ALL",
      reviewStates,
      now,
    });
    expect(rv.due.map((i) => i.id)).toEqual(["read-vocab-fr-1-abc"]);

    const words = buildUnifiedSavedWords({
      allItems: [],
      koreaderCards: [badCard],
      koreaderSyncSettings: { enabled: true, languages: ["fr"] },
      reviewStates: {},
      langFilter: "ALL",
      isAdmin: true,
      isPt: false,
    });
    expect(words).toHaveLength(1);
    expect(words[0].id).toBe("toString");
  });

  it("rejects prototype keys in defi-lessons encoders and lookups", () => {
    const encoded = encodeDefiLessonsForDb(
      JSON.parse('{"__proto__":[0],"constructor":[1],"defi-3-5":[0]}'),
      JSON.parse('{"prototype":[0],"defi-3-5":[0]}')
    );
    expect(Object.keys(encoded)).toEqual(["defi-3-5", "__sprint"]);
    expect(Object.keys(encoded.__sprint as Record<string, unknown>)).toEqual(["defi-3-5"]);

    const sanitized = sanitizeDefiLessonIndexMap(
      JSON.parse('{"constructor":[0],"prototype":[1],"defi-3-5":[2]}')
    );
    expect(sanitized).toEqual({ "defi-3-5": [2] });

    expect(getUnlockedDefiLessonIndices("toString", "sprint", {})).toEqual(
      getUnlockedDefiLessonIndices("toString", "sprint")
    );
    expect(buildLockedDefiItemIdSet([], {}, { "defi-3-5": [0] }).size).toBe(0);
  });

  it("matches Japanese cloze answers retaining long vowel marks", () => {
    expect(
      checkClozeAnswer({
        userInput: "こーひー",
        acceptedAnswers: ["コーヒー"],
        language: "JP",
      }).passed
    ).toBe(true);
    expect(
      checkClozeAnswer({
        userInput: "コーヒー",
        acceptedAnswers: ["こーひー"],
        language: "JP",
      }).passed
    ).toBe(true);
  });

  it("rejects non-positive canvasSize, non-finite points, and ignores prototype keys in validateKanjiFreestyle", () => {
    expect(validateKanjiFreestyle("一", [[{ x: 10, y: 10 }]], 0).passed).toBe(false);
    expect(validateKanjiFreestyle("一", [[{ x: Number.NaN, y: 10 }]], 240).passed).toBe(false);
    expect(validateKanjiFreestyle("toString", [[{ x: Number.NaN, y: 10 }]], 240).passed).toBe(false);
    expect(validateKanjiFreestyle("constructor", [[{ x: 10, y: 10 }]], 240).passed).toBe(true);
  });

  it("handles backward clock skew and same-timestamp harvests in orchard.ts", () => {
    const initial: OrchardState = {
      active: {
        PT: {
          speciesId: "jabuticaba",
          language: "PT",
          stage: 4,
          effortInStage: 0,
          plantedAt: "2026-12-15T12:00:00.000Z",
        },
      },
      harvests: [],
    };
    const { orchard: afterHarvest, harvestEvent } = harvestAndPlantOrchardFruit(
      initial,
      "PT",
      "caju",
      new Date("2026-12-15T11:00:00.000Z")
    );
    expect(Date.parse(harvestEvent.harvestedAt)).toBeGreaterThan(
      Date.parse("2026-12-15T12:00:00.000Z")
    );
    expect(afterHarvest.active.PT?.plantedAt).toBe(harvestEvent.harvestedAt);

    const sameMsHarvest: OrchardState = {
      active: {
        PT: {
          speciesId: "caju",
          language: "PT",
          stage: 0,
          effortInStage: 0,
          plantedAt: "2026-12-15T12:00:00.000Z",
        },
      },
      harvests: [
        {
          id: "h-1",
          speciesId: "jabuticaba",
          language: "PT",
          plantedAt: "2026-12-15T12:00:00.000Z",
          harvestedAt: "2026-12-15T12:00:00.000Z",
        },
      ],
    };
    const merged = mergeOrchardStates(initial, sameMsHarvest);
    expect(merged.active.PT?.speciesId).toBe("caju");
  });

  it("pluralizes English ginkgo as leaves in getLocalizedSpeciesCountLabel", () => {
    expect(getLocalizedSpeciesCountLabel("ginkgo", 1, "en")).toBe("1 leaf");
    expect(getLocalizedSpeciesCountLabel("ginkgo", 2, "en")).toBe("2 leaves");
  });

  it("rejects unsafe deviceIds and omits fractional newCards rounding to 0 in study-calendar", () => {
    const sanitized = sanitizeStudyCalendarLog(
      JSON.parse(
        '{"2026-12-15":{"effortPoints":10,"cardsReviewed":1,"timeByDevice":{"constructor":{"study":60},"__proto__":{"study":60},"d1":{"study":30}},"newCards":{"regular":0.2,"koreader":0.4}}}'
      )
    );
    expect(sanitized["2026-12-15"].timeByDevice).toEqual({ d1: { study: 30 } });
    expect(sanitized["2026-12-15"].newCards).toBeUndefined();

    const dur = recordStudyCalendarDuration({}, "2026-12-15", "study", 45, "constructor");
    expect(dur["2026-12-15"].timeByDevice).toEqual({ legacy: { study: 45 } });

    const eff = recordStudyCalendarEffort({}, "2026-12-15", {
      effortPoints: 10,
      newCards: { regular: 0.3, koreader: 0.1 },
    });
    expect(eff["2026-12-15"].newCards).toBeUndefined();
  });

  it("ignores prototype keys in jp-counters helpers", () => {
    expect(getCounterClozeStep("constructor", 0)).toBeNull();
    expect(resolveCounterClozeProgress("toString", { fsrsCard: { reps: 5 }, lapseCount: 0 })).toEqual(
      { stepIndex: 0, cycledOnce: false, cycleCount: 0 }
    );
    expect(advanceCounterClozeProgress("prototype")).toEqual({
      stepIndex: 0,
      cycledOnce: true,
      cycleCount: 0,
    });
    const store = new Map<string, string>();
    vi.stubGlobal("window", {
      localStorage: {
        getItem: (k: string) => store.get(k) ?? null,
        setItem: (k: string, v: string) => {
          store.set(k, v);
        },
      },
    });
    writeCounterClozeProgress("constructor", { stepIndex: 2, cycledOnce: true, cycleCount: 1 });
    expect(store.size).toBe(0);
    store.set("nook_counter_cloze_progress_v1", "{}");
    expect(readCounterClozeProgress("toString")).toEqual({
      stepIndex: 0,
      cycledOnce: false,
      cycleCount: 0,
    });
  });
});
