import { describe, expect, it } from "vitest";
import {
  buildStudyCalendarMap,
  getCalendarDayLevel,
  getCalendarNavigationBounds,
  getCalendarYearBounds,
  getLastNDaysKeys,
  getOrderedDayIcons,
  getTripModeDateKeys,
  isBeforeCalendarStartMonth,
  isCalendarDayActive,
  mergeStudyCalendarLogs,
  recordStudyCalendarActivity,
  recordStudyCalendarDevDuration,
  recordStudyCalendarDuration,
  recordStudyCalendarEffort,
  recordStudyCalendarTripDays,
  removeStudyCalendarActivity,
  resolveCalendarItemHref,
  sanitizeStudyCalendarLog,
  splitBottomAnchoredIcons,
  summarizeCalendarRange,
} from "@/lib/study-calendar";
import type { NookStoreState } from "@/types/nook";

function makeBaseState(overrides?: Partial<NookStoreState>): NookStoreState {
  return {
    unitStates: {},
    reviewStates: {},
    dailyEffort: {
      studyDate: "2026-12-02",
      effortPoints: 0,
      dailyStageAwarded: false,
    },
    gardenActive: {
      speciesId: "camellia",
      language: "JP",
      stage: 0,
    },
    gardenBlooms: [],
    compositions: [],
    settings: {
      theme: "dark",
      showAllLang: true,
      autoGuidedKanji: true,
      tripModeStartedAt: null,
      essayCredits: 1,
      essayNextCreditAt: "2026-12-09T00:00:00.000Z",
      lastDocsSyncedAt: null,
    },
    extraItems: [],
    ...overrides,
  };
}

describe("Study Calendar log, aggregation, and layout helpers", () => {
  it("records effort and activities, upgrades Mini-Book final chapter without double-counting, and removes toggled entries", () => {
    let log = recordStudyCalendarEffort(undefined, "2026-12-02", {
      effortPoints: 150,
      cardsDelta: 12,
      language: "JP",
    });
    log = recordStudyCalendarActivity(log, "2026-12-02", {
      id: "read:jp-book-1:ch:3",
      kind: "read",
      language: "JP",
      title: "Midnight Train",
      chapterNumber: 4,
    });
    // Completing the full book on chapter 4 upgrades the same entry in place (never double-counts)
    log = recordStudyCalendarActivity(log, "2026-12-02", {
      id: "read:jp-book-1:ch:3",
      kind: "read",
      language: "JP",
      title: "Midnight Train",
      chapterNumber: 4,
      bookFinished: true,
    });
    log = recordStudyCalendarActivity(log, "2026-12-02", {
      id: "watch:fr-video-1",
      kind: "watch",
      language: "FR",
      title: "Pourquoi dort-on ?",
    });

    expect(log["2026-12-02"]?.activities).toHaveLength(2);
    expect(log["2026-12-02"]?.activities?.[0]).toEqual({
      id: "read:jp-book-1:ch:3",
      kind: "read",
      language: "JP",
      title: "Midnight Train",
      chapterNumber: 4,
      bookFinished: true,
    });

    log = removeStudyCalendarActivity(log, "2026-12-02", "watch:fr-video-1");
    expect(log["2026-12-02"]?.activities).toHaveLength(1);

    const sanitized = sanitizeStudyCalendarLog({
      "bad-date": { effortPoints: 50, cardsReviewed: 5 },
      "2026-12-02": log["2026-12-02"],
    });
    expect(Object.keys(sanitized)).toEqual(["2026-12-02"]);
  });

  it("merges multi-device StudyCalendarLog entries safely without losing activities or effort", () => {
    const local = recordStudyCalendarActivity(
      recordStudyCalendarEffort(undefined, "2026-12-02", {
        effortPoints: 180,
        cardsDelta: 15,
        language: "JP",
      }),
      "2026-12-02",
      {
        id: "read:story-a",
        kind: "read",
        language: "JP",
        title: "Story A",
      }
    );
    const cloud = recordStudyCalendarActivity(
      recordStudyCalendarEffort(undefined, "2026-12-02", {
        effortPoints: 300,
        cardsDelta: 24,
        language: "FR",
        dailyGoalReached: true,
      }),
      "2026-12-02",
      {
        id: "watch:video-b",
        kind: "watch",
        language: "FR",
        title: "Video B",
      }
    );

    const merged = mergeStudyCalendarLogs(local, cloud);
    expect(merged["2026-12-02"]?.effortPoints).toBe(300);
    expect(merged["2026-12-02"]?.cardsReviewed).toBe(24);
    expect(merged["2026-12-02"]?.dailyGoalReached).toBe(true);
    expect(merged["2026-12-02"]?.languages?.sort()).toEqual(["FR", "JP"]);
    expect(merged["2026-12-02"]?.activities?.map((a) => a.id).sort()).toEqual([
      "read:story-a",
      "watch:video-b",
    ]);
  });

  it("splits 1 to 5 day icons with 3 on the bottom row and 1 to 2 overflow icons above", () => {
    expect(splitBottomAnchoredIcons(["bloom", "read"])).toEqual({
      topRow: [],
      bottomRow: ["bloom", "read"],
    });
    expect(splitBottomAnchoredIcons(["bloom", "essay", "read"])).toEqual({
      topRow: [],
      bottomRow: ["bloom", "essay", "read"],
    });
    expect(splitBottomAnchoredIcons(["bloom", "chat", "read", "watch"])).toEqual({
      topRow: ["bloom"],
      bottomRow: ["chat", "read", "watch"],
    });
    expect(
      splitBottomAnchoredIcons(["bloom", "essay", "chat", "read", "watch"])
    ).toEqual({
      topRow: ["bloom", "essay"],
      bottomRow: ["chat", "read", "watch"],
    });
  });

  it("aggregates blooms, essays, chats, reads, and watched videos with language filtering and zero quiz scores", () => {
    const log = recordStudyCalendarActivity(
      recordStudyCalendarActivity(
        recordStudyCalendarEffort(undefined, "2026-12-01", {
          effortPoints: 300,
          cardsDelta: 30,
          language: "JP",
          dailyGoalReached: true,
        }),
        "2026-12-01",
        {
          id: "read:jp-book:ch:2",
          kind: "read",
          language: "JP",
          title: "Kissa Story",
          chapterNumber: 3,
          bookFinished: true,
        }
      ),
      "2026-12-01",
      {
        id: "watch:fr-1j1q",
        kind: "watch",
        language: "FR",
        title: "C'est quoi la neige ?",
      }
    );

    const state = makeBaseState({
      gardenBlooms: [
        {
          id: "b1",
          speciesId: "camellia",
          language: "JP",
          reason: "Bloomed from daily study",
          bloomedAt: "2026-12-01T15:00:00.000Z",
        },
      ],
      compositions: [
        {
          id: "c1",
          language: "FR",
          prompt: "Racontez un voyage",
          essayText: "J'ai visité Lyon...",
          grading: {
            accuracyScore: 92,
            naturalnessSummary: "Very natural",
            corrections: [],
            patternsUsed: [],
            kanjiUsed: [],
            kanaForLearnedKanji: [],
          },
          createdAt: "2026-12-01T16:00:00.000Z",
        },
        {
          id: "c2",
          language: "JP",
          prompt: "[Chat] Weekend plans",
          essayText: [
            "nook: こんにちは！",
            "You: こんにちは。",
            "nook: 週末は何をしますか。",
            "You: 公園に行きます。",
            "nook: いいですね。",
            "You: 友達と行きます。",
            "nook: 楽しそうですね！",
            "You: はい、楽しみです。",
          ].join("\n"),
          grading: {
            accuracyScore: 88,
            naturalnessSummary: "Great flow",
            corrections: [],
            patternsUsed: [],
            kanjiUsed: [],
            kanaForLearnedKanji: [],
          },
          createdAt: "2026-12-01T17:00:00.000Z",
        },
        {
          id: "c3-incomplete",
          language: "JP",
          prompt: "[Chat] Single turn test",
          essayText: "nook: こんにちは！\nYou: テストです。",
          grading: {
            accuracyScore: 70,
            naturalnessSummary: "Short test",
            corrections: [],
            patternsUsed: [],
            kanjiUsed: [],
            kanaForLearnedKanji: [],
          },
          createdAt: "2026-12-01T18:00:00.000Z",
        },
      ],
      settings: {
        ...makeBaseState().settings,
        studyCalendar: log,
      },
    });

    const allMap = buildStudyCalendarMap({
      state,
      langFilter: "ALL",
      locale: "en",
      now: new Date("2026-12-02T15:00:00.000Z"),
    });
    const dec1 = allMap.get("2026-12-01");
    expect(getCalendarDayLevel(dec1)).toBe(3);
    expect(getOrderedDayIcons(dec1)).toEqual([
      "bloom",
      "read",
      "watch",
      "chat",
      "essay",
    ]);
    expect(dec1?.items.find((i) => i.type === "read")?.text).toBe(
      "Kissa Story (Ch. 3, book finished)"
    );

    const summaryAll = summarizeCalendarRange(allMap, ["2026-12-01", "2026-12-02"]);
    expect(summaryAll).toEqual({
      activeDays: 1,
      counts: { bloom: 1, read: 1, watch: 1, chat: 1, essay: 1 },
      activitiesTotal: 4,
    });

    const frMap = buildStudyCalendarMap({
      state,
      langFilter: "FR",
      locale: "en",
      now: new Date("2026-12-02T15:00:00.000Z"),
    });
    expect(getOrderedDayIcons(frMap.get("2026-12-01"))).toEqual(["watch", "essay"]);

    expect(getLastNDaysKeys("2026-12-02", 7)).toEqual([
      "2026-11-26",
      "2026-11-27",
      "2026-11-28",
      "2026-11-29",
      "2026-11-30",
      "2026-12-01",
      "2026-12-02",
    ]);
  });

  it("computes Mastered-only Known so far (21+ days for Words, Kanji, and 100% mastered lesson Grammar points) with additive period gains", async () => {
    const { computeKnownSoFar } = await import("@/lib/study-calendar");
    const { createInitialReviewState } = await import("@/lib/fsrs");
    const { LESSON_RECAPS } = await import("@/data/lesson-recaps");

    const now = new Date("2026-12-02T15:00:00Z");
    const makeReview = (id: string, days: number, masteredAt?: string) => {
      const r = createInitialReviewState(id, { now });
      r.fsrsCard.scheduled_days = days;
      r.fsrsCard.last_review = now;
      if (masteredAt) r.masteredAt = masteredAt;
      return r;
    };

    const mnn1GrammarPts = LESSON_RECAPS["mnn-1"]?.grammarPoints.length ?? 0;
    const defi21GrammarPts = LESSON_RECAPS["defi-2-1"]?.grammarPoints.length ?? 0;
    expect(mnn1GrammarPts).toBeGreaterThanOrEqual(2);
    expect(defi21GrammarPts).toBeGreaterThanOrEqual(4);

    const items = [
      {
        id: "w-jp-mastered-dec",
        unitId: "mnn-1",
        language: "JP" as const,
        exerciseType: "vocab" as const,
        isQuickEligible: true,
        payload: { word: "本", reading: "ほん", meaning: "book", contextSentence: "", exampleSentence: "", exampleEnglish: "" },
      },
      {
        id: "w-jp-mastered-nov",
        unitId: "mnn-1",
        language: "JP" as const,
        exerciseType: "vocab" as const,
        isQuickEligible: true,
        payload: { word: "水", reading: "みず", meaning: "water", contextSentence: "", exampleSentence: "", exampleEnglish: "" },
      },
      {
        id: "w-jp-learning",
        unitId: "mnn-1",
        language: "JP" as const,
        exerciseType: "vocab" as const,
        isQuickEligible: true,
        payload: { word: "猫", reading: "ねこ", meaning: "cat", contextSentence: "", exampleSentence: "", exampleEnglish: "" },
      },
      {
        id: "k-jp-mastered-dec",
        unitId: "bkb-1",
        language: "JP" as const,
        exerciseType: "kanji" as const,
        isQuickEligible: false,
        payload: { promptKana: "ひ", promptMeaning: "sun", targetKanji: "日", fullWord: "日", strokeCount: 4 },
      },
      {
        id: "w-fr-mastered-dec",
        unitId: "defi-2-1",
        language: "FR" as const,
        exerciseType: "vocab" as const,
        isQuickEligible: true,
        payload: { word: "prêter", reading: "", meaning: "to lend", contextSentence: "", exampleSentence: "", exampleEnglish: "" },
      },
      // mnn-1: 2 grammar cards (1 mastered in Nov, 1 mastered in Dec -> full credit)
      {
        id: "g-mnn1-nuance",
        unitId: "mnn-1",
        language: "JP" as const,
        exerciseType: "nuance" as const,
        isQuickEligible: true,
        payload: { prompt: "", options: [] },
      },
      {
        id: "g-mnn1-cloze",
        unitId: "mnn-1",
        language: "JP" as const,
        exerciseType: "cloze" as const,
        isQuickEligible: true,
        payload: { cue: "", before: "", baseVerb: "", after: "", acceptedAnswers: [], answerDisplay: "", explanation: "" },
      },
      // mnn-2: 2 grammar cards, neither mastered -> MUST count 0 even if lesson is in maintenance
      {
        id: "g-mnn2-transform",
        unitId: "mnn-2",
        language: "JP" as const,
        exerciseType: "transform" as const,
        isQuickEligible: false,
        payload: { cue: "", sourceSentence: "", placeholder: "", sampleAnswer: "", requiredKeywords: [], explanation: "" },
      },
      {
        id: "g-mnn2-produce",
        unitId: "mnn-2",
        language: "JP" as const,
        exerciseType: "produce" as const,
        isQuickEligible: false,
        payload: { cue: "", patternHint: "", placeholder: "", sampleAnswer: "", requiredKeywords: [], explanation: "" },
      },
      // defi-2-1: 4 grammar cards (2 mastered in Nov, 1 mastered in Dec, 1 still learning)
      {
        id: "g-defi21-1",
        unitId: "defi-2-1",
        language: "FR" as const,
        exerciseType: "nuance" as const,
        isQuickEligible: true,
        payload: { prompt: "", options: [] },
      },
      {
        id: "g-defi21-2",
        unitId: "defi-2-1",
        language: "FR" as const,
        exerciseType: "cloze" as const,
        isQuickEligible: true,
        payload: { cue: "", before: "", baseVerb: "", after: "", acceptedAnswers: [], answerDisplay: "", explanation: "" },
      },
      {
        id: "g-defi21-3",
        unitId: "defi-2-1",
        language: "FR" as const,
        exerciseType: "transform" as const,
        isQuickEligible: false,
        payload: { cue: "", sourceSentence: "", placeholder: "", sampleAnswer: "", requiredKeywords: [], explanation: "" },
      },
      {
        id: "g-defi21-4",
        unitId: "defi-2-1",
        language: "FR" as const,
        exerciseType: "produce" as const,
        isQuickEligible: false,
        payload: { cue: "", patternHint: "", placeholder: "", sampleAnswer: "", requiredKeywords: [], explanation: "" },
      },
    ];

    const units = [
      { id: "mnn-1", track: "mnn" as const, language: "JP" as const, sortOrder: 1, code: "MNN L1", title: "Intro" },
      { id: "mnn-2", track: "mnn" as const, language: "JP" as const, sortOrder: 2, code: "MNN L2", title: "Kore" },
      { id: "bkb-1", track: "bkb" as const, language: "JP" as const, sortOrder: 101, code: "BKB L1", title: "Basics" },
      { id: "defi-2-1", track: "defi" as const, language: "FR" as const, sortOrder: 201, code: "Défi 2 U1", title: "Objets" },
    ];

    const reviewStates = {
      "w-jp-mastered-dec": makeReview("w-jp-mastered-dec", 32, "2026-12-01"),
      "w-jp-mastered-nov": makeReview("w-jp-mastered-nov", 45, "2026-11-15"),
      "w-jp-learning": makeReview("w-jp-learning", 10),
      "k-jp-mastered-dec": makeReview("k-jp-mastered-dec", 21, "2026-12-02"),
      "w-fr-mastered-dec": makeReview("w-fr-mastered-dec", 25, "2026-12-02"),
      "g-mnn1-nuance": makeReview("g-mnn1-nuance", 28, "2026-11-10"),
      "g-mnn1-cloze": makeReview("g-mnn1-cloze", 21, "2026-12-01"),
      "g-mnn2-transform": makeReview("g-mnn2-transform", 12),
      "g-defi21-1": makeReview("g-defi21-1", 30, "2026-11-05"),
      "g-defi21-2": makeReview("g-defi21-2", 24, "2026-11-20"),
      "g-defi21-3": makeReview("g-defi21-3", 21, "2026-12-02"),
      "g-defi21-4": makeReview("g-defi21-4", 7),
    };

    const novPeriod = ["2026-11-05", "2026-11-10", "2026-11-15", "2026-11-20"];
    const decPeriod = ["2026-12-01", "2026-12-02"];

    const decSummary = computeKnownSoFar({
      items,
      units,
      reviewStates,
      langFilter: "ALL",
      periodDateKeys: decPeriod,
    });
    const novSummary = computeKnownSoFar({
      items,
      units,
      reviewStates,
      langFilter: "ALL",
      periodDateKeys: novPeriod,
    });

    // Only 100% mastered lessons count (mnn-1 completed in Dec; mnn-2 at 0/2 and defi-2-1 at 3/4 count 0)
    expect(decSummary.words).toEqual({ total: 3, gained: 2 });
    expect(decSummary.kanji).toEqual({ total: 1, gained: 1 });
    expect(decSummary.grammarPoints).toEqual({
      total: mnn1GrammarPts,
      gained: mnn1GrammarPts,
    });
    // mnn-1 only had 1/2 cards mastered in Nov, so Nov gained is 0 and Dec gained gets full credit
    expect(novSummary.grammarPoints.gained).toBe(0);
    expect(novSummary.grammarPoints.gained + decSummary.grammarPoints.gained).toBe(
      decSummary.grammarPoints.total
    );

    // FR filter: defi-2-1 is only 3/4 mastered so FR grammar points stays 0 until 4/4
    const frSummary = computeKnownSoFar({
      items,
      units,
      reviewStates,
      langFilter: "FR",
      periodDateKeys: decPeriod,
    });
    expect(frSummary.words).toEqual({ total: 1, gained: 1 });
    expect(frSummary.kanji).toEqual({ total: 0, gained: 0 });
    expect(frSummary.grammarPoints).toEqual({ total: 0, gained: 0 });

    // Once the 4th grammar card of defi-2-1 reaches 21+ days in Dec, all defi-2-1 grammar points count
    const frCompleteSummary = computeKnownSoFar({
      items,
      units,
      reviewStates: {
        ...reviewStates,
        "g-defi21-4": makeReview("g-defi21-4", 21, "2026-12-02"),
      },
      langFilter: "FR",
      periodDateKeys: decPeriod,
    });
    expect(frCompleteSummary.grammarPoints).toEqual({
      total: defi21GrammarPts,
      gained: defi21GrammarPts,
    });

    // graduatedUnitIds survive sanitization and merging
    const studyCalendar = recordStudyCalendarEffort(undefined, "2026-12-01", {
      effortPoints: 300,
      language: "JP",
      graduatedUnitId: "mnn-1",
    });
    const merged = mergeStudyCalendarLogs(studyCalendar, undefined);
    expect(merged["2026-12-01"]?.graduatedUnitIds).toEqual(["mnn-1"]);
  });

  it("preserves tracked study timeSeconds across effort updates and activity logging", () => {
    let log = recordStudyCalendarDuration(undefined, "2026-12-04", "study", 900);
    log = recordStudyCalendarEffort(log, "2026-12-04", {
      effortPoints: 120,
      cardsDelta: 1,
      language: "FR",
    });
    expect(log["2026-12-04"]?.timeSeconds).toEqual({ study: 900 });

    log = recordStudyCalendarActivity(log, "2026-12-04", {
      id: "read:story-1",
      kind: "read",
      language: "FR",
      title: "Story 1",
    });
    expect(log["2026-12-04"]?.timeSeconds).toEqual({ study: 900 });

    // Removing the only activity on a day with tracked time keeps the day and its timeSeconds
    let timeOnly = recordStudyCalendarDuration(undefined, "2026-12-05", "read", 300);
    timeOnly = recordStudyCalendarActivity(timeOnly, "2026-12-05", {
      id: "read:story-2",
      kind: "read",
      language: "JP",
      title: "Story 2",
    });
    timeOnly = removeStudyCalendarActivity(timeOnly, "2026-12-05", "read:story-2");
    expect(timeOnly["2026-12-05"]?.timeSeconds).toEqual({ read: 300 });
  });

  it("merges offline multi-device study time additively without double-counting", () => {
    // Two devices study offline on the same day in the same category
    const phoneLog = recordStudyCalendarDuration(undefined, "2026-12-05", "study", 1200, "d_phone");
    const laptopLog = recordStudyCalendarDuration(undefined, "2026-12-05", "study", 900, "d_laptop");

    const merged = mergeStudyCalendarLogs(phoneLog, laptopLog);
    expect(merged["2026-12-05"]?.timeSeconds).toEqual({ study: 2100 });
    expect(merged["2026-12-05"]?.timeByDevice).toEqual({
      d_phone: { study: 1200 },
      d_laptop: { study: 900 },
    });

    // Repeated syncs are idempotent (zero double-counting)
    const remerged = mergeStudyCalendarLogs(merged, merged);
    expect(remerged["2026-12-05"]?.timeSeconds).toEqual({ study: 2100 });

    // Adding more time on one device after sync increments only that device
    const afterMorePhone = recordStudyCalendarDuration(merged, "2026-12-05", "study", 300, "d_phone");
    const mergedAgain = mergeStudyCalendarLogs(afterMorePhone, merged);
    expect(mergedAgain["2026-12-05"]?.timeSeconds).toEqual({ study: 2400 });

    // Legacy pre-upgrade timeSeconds migrates once without losing or doubling base time
    const legacyBase = {
      "2026-12-05": {
        effortPoints: 100,
        cardsReviewed: 5,
        timeSeconds: { study: 600 },
      },
    };
    const legacyPhone = recordStudyCalendarDuration(legacyBase, "2026-12-05", "study", 1200, "d_phone");
    const legacyLaptop = recordStudyCalendarDuration(legacyBase, "2026-12-05", "study", 900, "d_laptop");
    const legacyMerged = mergeStudyCalendarLogs(legacyPhone, legacyLaptop);
    expect(legacyMerged["2026-12-05"]?.timeSeconds).toEqual({ study: 2700 });
    expect(legacyMerged["2026-12-05"]?.timeByDevice).toEqual({
      legacy: { study: 600 },
      d_phone: { study: 1200 },
      d_laptop: { study: 900 },
    });
  });

  it("keeps heatmap level at 2 when effortPoints exceed 300 but dailyGoalReached is false", () => {
    const inProgress = {
      dateKey: "2026-12-12",
      effortPoints: 350,
      cardsReviewed: 50,
      dailyGoalReached: false,
      items: [],
      timeSeconds: {},
      totalStudySeconds: 0,
    };
    expect(getCalendarDayLevel(inProgress)).toBe(2);
    expect(getCalendarDayLevel({ ...inProgress, dailyGoalReached: true })).toBe(3);
  });

  it("tracks Ask nook study time separately from Study cards and merges across devices", () => {
    const phone = recordStudyCalendarDuration(
      recordStudyCalendarDuration(undefined, "2026-12-14", "study", 900, "d_phone"),
      "2026-12-14",
      "ask",
      240,
      "d_phone"
    );
    const laptop = recordStudyCalendarDuration(undefined, "2026-12-14", "ask", 180, "d_laptop");
    const merged = mergeStudyCalendarLogs(phone, laptop);
    expect(merged["2026-12-14"]?.timeSeconds).toEqual({ study: 900, ask: 420 });
  });

  it("marks Trip mode days only when active for at least 1 hour on a study day", () => {
    const tz = "America/Sao_Paulo";
    // Quick 15-minute test toggle -> ignored
    expect(
      getTripModeDateKeys(
        "2026-12-18T12:00:00-03:00",
        new Date("2026-12-18T12:15:00-03:00"),
        undefined,
        tz
      )
    ).toEqual([]);

    // Exactly 1 hour on same study day -> marked
    expect(
      getTripModeDateKeys(
        "2026-12-18T12:00:00-03:00",
        new Date("2026-12-18T13:00:00-03:00"),
        undefined,
        tz
      )
    ).toEqual(["2026-12-18"]);

    // Multi-day trip: starts 3:30 AM (only 30 min left in Dec 17 study day -> excluded),
    // spans all of Dec 18 & Dec 19, ends 4:25 AM on Dec 20 (only 25 min into Dec 20 -> excluded)
    expect(
      getTripModeDateKeys(
        "2026-12-18T03:30:00-03:00",
        new Date("2026-12-20T04:25:00-03:00"),
        undefined,
        tz
      )
    ).toEqual(["2026-12-18", "2026-12-19"]);

    // Starts 9 PM Dec 18 (7h left before 4 AM cutoff) and ends 10 AM Dec 20 (6h into Dec 20) -> all 3 days
    expect(
      getTripModeDateKeys(
        "2026-12-18T21:00:00-03:00",
        new Date("2026-12-20T10:00:00-03:00"),
        undefined,
        tz
      )
    ).toEqual(["2026-12-18", "2026-12-19", "2026-12-20"]);
  });

  it("persists, merges, and surfaces tripDay without inflating activeDays or green level", () => {
    const tz = "America/Sao_Paulo";
    const recorded = recordStudyCalendarTripDays(
      undefined,
      "2026-12-18T10:00:00-03:00",
      new Date("2026-12-19T14:00:00-03:00"),
      undefined,
      tz
    );
    expect(recorded["2026-12-18"]?.tripDay).toBe(true);
    expect(recorded["2026-12-19"]?.tripDay).toBe(true);

    // Sanitizer and merger preserve tripDay even when effortPoints and cardsReviewed are 0
    const sanitized = sanitizeStudyCalendarLog(recorded);
    expect(sanitized["2026-12-18"]?.tripDay).toBe(true);
    const merged = mergeStudyCalendarLogs(sanitized, {
      "2026-12-19": { effortPoints: 40, cardsReviewed: 8, languages: ["JP"] },
    });
    expect(merged["2026-12-18"]?.tripDay).toBe(true);
    expect(merged["2026-12-19"]?.tripDay).toBe(true);
    expect(merged["2026-12-19"]?.effortPoints).toBe(40);

    // Live active Trip mode (>= 1h) + persisted Trip days both appear in buildStudyCalendarMap
    const state = makeBaseState({
      settings: {
        ...makeBaseState().settings,
        studyCalendar: merged,
        tripModeStartedAt: "2026-12-21T10:00:00-03:00",
      },
    });
    const map = buildStudyCalendarMap({
      state,
      langFilter: "FR",
      locale: "en",
      now: new Date("2026-12-21T12:00:00-03:00"),
    });

    // Empty trip day stays inactive (level 0) and still shows tripDay even under FR filter
    const dec18 = map.get("2026-12-18");
    expect(dec18?.tripDay).toBe(true);
    expect(isCalendarDayActive(dec18)).toBe(false);
    expect(getCalendarDayLevel(dec18)).toBe(0);

    // Persisted trip day with JP-only study still shows tripDay under FR filter
    expect(map.get("2026-12-19")?.tripDay).toBe(true);

    // Live active Trip mode (>= 2h) marks Dec 21
    expect(map.get("2026-12-21")?.tripDay).toBe(true);
  });

  it("tracks manual devSeconds separately from study time, ignores <10s test toggles, caps single sessions at 12h, and includes live running time", () => {
    // Quick <10s test toggle -> ignored
    expect(recordStudyCalendarDevDuration(undefined, "2026-12-18", 9)).toEqual({});
    expect(recordStudyCalendarDevDuration(undefined, "2026-12-18", 10)["2026-12-18"]?.devSeconds).toBe(10);

    const logged = recordStudyCalendarDevDuration(undefined, "2026-12-18", 2700); // 45m
    expect(logged["2026-12-18"]?.devSeconds).toBe(2700);

    // Single session cap at 12h (43200s)
    const capped = recordStudyCalendarDevDuration(undefined, "2026-12-19", 20 * 3600);
    expect(capped["2026-12-19"]?.devSeconds).toBe(12 * 3600);

    // Sanitizer and merger preserve devSeconds even when study effort is 0
    const merged = mergeStudyCalendarLogs(sanitizeStudyCalendarLog(logged), {
      "2026-12-18": { effortPoints: 0, cardsReviewed: 0, devSeconds: 3600 },
    });
    expect(merged["2026-12-18"]?.devSeconds).toBe(3600);

    // Build calendar map with live running devTimerStartedAt (30m ago)
    const base = makeBaseState();
    const state = makeBaseState({
      dailyEffort: {
        ...base.dailyEffort,
        studyDate: "2026-12-18",
      },
      settings: {
        ...base.settings,
        studyCalendar: merged,
        devTimerStartedAt: "2026-12-18T11:30:00-03:00",
      },
    });
    const map = buildStudyCalendarMap({
      state,
      langFilter: "JP",
      locale: "en",
      now: new Date("2026-12-18T12:00:00-03:00"),
    });

    const dec18 = map.get("2026-12-18");
    // 3600s persisted + 1800s live = 5400s (1h 30m)
    expect(dec18?.devSeconds).toBe(5400);
    // Does not inflate study time or active-day green shading
    expect(dec18?.totalStudySeconds).toBe(0);
    expect(isCalendarDayActive(dec18)).toBe(false);
    expect(getCalendarDayLevel(dec18)).toBe(0);
  });

  it("clamps calendar year bounds to [firstLoggedYear, currentYear]", () => {
    const emptyBounds = getCalendarYearBounds(new Map(), 2028);
    expect(emptyBounds).toEqual({ minYear: 2028, maxYear: 2028 });

    const base = makeBaseState();
    const state = makeBaseState({
      settings: {
        ...base.settings,
        studyCalendar: {
          "2026-03-10": { effortPoints: 5, cardsReviewed: 2 },
        },
      },
    });
    const map = buildStudyCalendarMap({
      state,
      langFilter: "ALL",
      locale: "en",
      now: new Date("2028-06-15T12:00:00-03:00"),
    });
    expect(getCalendarYearBounds(map, 2028)).toEqual({
      minYear: 2026,
      maxYear: 2028,
    });
  });

  it("clamps month navigation to the user's first logged month while keeping full first year bounds", () => {
    // Brand-new user with no logged history starts on the current month
    expect(getCalendarNavigationBounds(new Map(), 2026, 11)).toEqual({
      minYear: 2026,
      minMonthIndex: 11,
      maxYear: 2026,
    });

    // User with entries in multiple months/years starts on the earliest month with any logged entry
    const base = makeBaseState();
    const state = makeBaseState({
      settings: {
        ...base.settings,
        studyCalendar: {
          "2027-01-05": { effortPoints: 20, cardsReviewed: 5 },
          "2026-09-14": { effortPoints: 10, cardsReviewed: 3 },
          "2026-06-22": { effortPoints: 0, cardsReviewed: 0, timeSeconds: { study: 180 } },
        },
      },
    });
    const map = buildStudyCalendarMap({
      state,
      langFilter: "ALL",
      locale: "en",
      now: new Date("2027-02-10T12:00:00-03:00"),
    });
    const bounds = getCalendarNavigationBounds(map, 2027, 1);
    expect(bounds).toEqual({
      minYear: 2026,
      minMonthIndex: 5, // June 2026
      maxYear: 2027,
    });

    // Months before June 2026 are pre-start; June 2026 onward and all of 2027 are allowed
    expect(isBeforeCalendarStartMonth(2025, 11, bounds)).toBe(true);
    expect(isBeforeCalendarStartMonth(2026, 0, bounds)).toBe(true);
    expect(isBeforeCalendarStartMonth(2026, 4, bounds)).toBe(true);
    expect(isBeforeCalendarStartMonth(2026, 5, bounds)).toBe(false);
    expect(isBeforeCalendarStartMonth(2026, 11, bounds)).toBe(false);
    expect(isBeforeCalendarStartMonth(2027, 0, bounds)).toBe(false);

    // Same-year user who started earlier in the same year
    const sameYearState = makeBaseState({
      settings: {
        ...base.settings,
        studyCalendar: {
          "2026-10-03": { effortPoints: 15, cardsReviewed: 4 },
        },
      },
    });
    const sameYearMap = buildStudyCalendarMap({
      state: sameYearState,
      langFilter: "ALL",
      locale: "pt",
      now: new Date("2026-12-30T12:00:00-03:00"),
    });
    expect(getCalendarNavigationBounds(sameYearMap, 2026, 11)).toEqual({
      minYear: 2026,
      minMonthIndex: 9, // October 2026
      maxYear: 2026,
    });
  });

  it("summarizes study time averages over timed days only and tracks dev time separately", async () => {
    const { summarizeCalendarTimeRange } = await import("@/lib/study-calendar");
    const base = makeBaseState();
    const state = makeBaseState({
      settings: {
        ...base.settings,
        studyCalendar: {
          // Legacy active day with no timer recorded -> excluded from study average denominator
          "2026-12-01": { effortPoints: 40, cardsReviewed: 20 },
          // Day 2: 30m study + 10m read = 40m (2400s), plus 60m dev (3600s)
          "2026-12-02": {
            effortPoints: 50,
            cardsReviewed: 25,
            timeSeconds: { study: 1800, read: 600 },
            devSeconds: 3600,
          },
          // Day 3: 40m study + 10m watch = 50m (3000s), no dev
          "2026-12-03": {
            effortPoints: 60,
            cardsReviewed: 30,
            timeSeconds: { study: 2400, watch: 600 },
          },
          // Day 4: dev-only day (30m dev = 1800s), no study
          "2026-12-04": {
            effortPoints: 0,
            cardsReviewed: 0,
            devSeconds: 1800,
          },
        },
      },
    });

    const map = buildStudyCalendarMap({
      state,
      langFilter: "ALL",
      locale: "pt",
      now: new Date("2026-12-05T12:00:00-03:00"),
    });

    const summary = summarizeCalendarTimeRange(map, [
      "2026-12-01",
      "2026-12-02",
      "2026-12-03",
      "2026-12-04",
      "2026-12-05",
    ]);

    expect(summary).toEqual({
      totalStudySeconds: 5400, // 2400 + 3000
      studyDaysWithTime: 2, // Dec 2 & Dec 3 only (Dec 1 legacy untimed excluded)
      avgStudySecondsPerDay: 2700, // 45m/day
      categorySeconds: {
        study: 4200,
        read: 600,
        watch: 600,
      },
      totalDevSeconds: 5400, // 3600 + 1800
      devDaysWithTime: 2, // Dec 2 & Dec 4
      avgDevSecondsPerDay: 2700, // 45m/dev day
    });

    // Empty / pre-timer period degrades cleanly to zeros
    expect(summarizeCalendarTimeRange(map, ["2026-12-01", "2026-12-05"])).toEqual({
      totalStudySeconds: 0,
      studyDaysWithTime: 0,
      avgStudySecondsPerDay: 0,
      categorySeconds: {},
      totalDevSeconds: 0,
      devDaysWithTime: 0,
      avgDevSecondsPerDay: 0,
    });
  });

  it("folds historical extra_study seconds directly into study across sanitize and multi-device merge", () => {
    const legacyRaw = {
      "2026-12-23": {
        effortPoints: 120,
        cardsReviewed: 40,
        timeSeconds: { study: 1000, extra_study: 240, watch: 300 },
        timeByDevice: {
          d_phone: { study: 1000, watch: 300 },
          d_laptop: { extra_study: 240 },
        },
      },
    };
    const sanitized = sanitizeStudyCalendarLog(legacyRaw);
    expect(sanitized["2026-12-23"]?.timeSeconds).toEqual({ study: 1240, watch: 300 });
    expect(sanitized["2026-12-23"]?.timeByDevice).toEqual({
      d_phone: { study: 1000, watch: 300 },
      d_laptop: { study: 240 },
    });

    // Merging a legacy client payload with an already-folded payload does not double-count
    const merged = mergeStudyCalendarLogs(sanitized, legacyRaw as unknown as typeof sanitized);
    expect(merged["2026-12-23"]?.timeSeconds).toEqual({ study: 1240, watch: 300 });
  });

  it("extracts deep-link targets on calendar journal items and safely returns null for deleted or unavailable targets", () => {
    const state = makeBaseState({
      gardenBlooms: [
        {
          id: "b-1",
          speciesId: "hydrangea",
          language: "JP",
          bloomedAt: "2026-12-29T15:00:00Z",
          reason: "daily_study",
        },
      ],
      compositions: [
        {
          id: "comp-essay-1",
          language: "JP",
          prompt: "毎日続けている小さな習慣について",
          essayText: "毎朝コーヒーを飲みます。",
          createdAt: "2026-12-29T16:00:00Z",
          grading: {
            accuracyScore: 90,
            naturalnessSummary: "Natural.",
            corrections: [],
            patternsUsed: [],
            kanjiUsed: [],
            kanaForLearnedKanji: [],
          },
        },
        {
          id: "comp-speak-1",
          language: "JP",
          prompt: "[Speak] O que aconteceu esta semana",
          essayText: "今週は忙しかったです。",
          createdAt: "2026-12-29T17:00:00Z",
          grading: {
            accuracyScore: 88,
            naturalnessSummary: "Clear.",
            corrections: [],
            patternsUsed: [],
            kanjiUsed: [],
            kanaForLearnedKanji: [],
          },
        },
      ],
      settings: {
        ...makeBaseState().settings,
        studyCalendar: {
          "2026-12-29": {
            effortPoints: 120,
            cardsReviewed: 20,
            activities: [
              { id: "read:story-fr-1", kind: "read", language: "FR", title: "L'adaptation" },
              {
                id: "read:book-jp-1:ch:2",
                kind: "read",
                language: "JP",
                title: "Book",
                chapterNumber: 3,
              },
              { id: "read:deleted-article", kind: "read", language: "FR", title: "Deleted" },
              { id: "watch:vid-fr-1", kind: "watch", language: "FR", title: "Oiseaux" },
              { id: "watch:deleted-vid", kind: "watch", language: "FR", title: "Gone" },
            ],
          },
        },
      },
    });

    const map = buildStudyCalendarMap({
      state,
      langFilter: "ALL",
      locale: "pt",
      now: new Date("2026-12-29T18:00:00Z"),
    });
    const day = map.get("2026-12-29");
    expect(day).toBeDefined();

    const targets = {
      validReadingIds: new Set(["story-fr-1", "book-jp-1"]),
      validVideoIds: new Set(["vid-fr-1"]),
      validCompositionIds: new Set(["comp-essay-1", "comp-speak-1"]),
      validSpeciesIds: new Set(["hydrangea"]),
    };

    const hrefById = Object.fromEntries(
      (day?.items ?? []).map((item) => [item.id, resolveCalendarItemHref(item, targets)])
    );

    expect(hrefById["bloom:b-1"]).toBe("/garden?specimen=hydrangea");
    expect(hrefById["read:story-fr-1"]).toBe("/desk?tab=read&story=story-fr-1");
    expect(hrefById["read:book-jp-1:ch:2"]).toBe("/desk?tab=read&story=book-jp-1&chapter=3");
    expect(hrefById["read:deleted-article"]).toBeNull();
    expect(hrefById["watch:vid-fr-1"]).toBe("/desk?tab=watch&video=vid-fr-1");
    expect(hrefById["watch:deleted-vid"]).toBeNull();
    expect(hrefById["chat:comp-speak-1"]).toBe("/desk?tab=chat&view=archive&entry=comp-speak-1");
    expect(hrefById["essay:comp-essay-1"]).toBe("/desk?tab=essays&view=archive&entry=comp-essay-1");
  });
});
