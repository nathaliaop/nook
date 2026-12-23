import { createEmptyCard, State } from "ts-fsrs";
import { describe, expect, it } from "vitest";
import {
  DAILY_KOREADER_NEW_CARDS_CAP,
  isKoreaderStudyItem,
  isReaderVocabStudyItem,
  KOREADER_UNIT_ID,
  KOREADER_WEAVE_EVERY_N_CARDS,
  mapKoreaderCardToStudyItem,
  partitionKoreaderStudyItems,
  partitionReaderVocabStudyItems,
  READER_VOCAB_UNIT_ID,
  sprinkleKoreaderItems,
  type KoreaderClientCard,
} from "@/lib/koreader-study";
import type { ReviewState, StudyItem, VocabPayload } from "@/types/nook";

function mkKoreaderCard(overrides: Partial<KoreaderClientCard> = {}): KoreaderClientCard {
  return {
    id: "uuid-1",
    external_id: "koreader:abc123",
    word: "ephemeral",
    language: "en",
    definition: "lasting for a very short time",
    definitions: [
      { part_of_speech: "adjective", text: "lasting for a very short time" },
    ],
    phonetic: "/ɪˈfɛmərəl/",
    context: {
      before: "The joy was",
      highlight: "ephemeral",
      after: ".",
      sentence: "The joy was ephemeral.",
    },
    book: "The Remains of the Day",
    looked_up_at: "2026-12-01T12:00:00Z",
    source: "koreader",
    ...overrides,
  };
}

function mkTextbookItem(idx: number): StudyItem {
  return {
    id: `mnn-1-v-${idx}`,
    unitId: "mnn-1",
    language: "JP",
    exerciseType: "vocab",
    isQuickEligible: true,
    payload: {
      word: `word-${idx}`,
      reading: `reading-${idx}`,
      meaning: `meaning-${idx}`,
      contextSentence: "",
      exampleSentence: "",
      exampleEnglish: "",
    },
  };
}

describe("koreader-study queue integration", () => {
  it("maps a KOReader card to a StudyItem with graceful fallbacks for null fields", () => {
    const item = mapKoreaderCardToStudyItem(
      mkKoreaderCard({
        external_id: "koreader:nullcase",
        word: "saudade",
        language: "pt-BR",
        definition: null,
        definitions: [],
        phonetic: null,
        context: null,
        book: null,
      }),
      "en"
    );

    expect(isKoreaderStudyItem(item)).toBe(true);
    expect(item.id).toBe("koreader:nullcase");
    expect(item.unitId).toBe(KOREADER_UNIT_ID);
    expect(item.koreaderMeta?.bcp47).toBe("pt-BR");
    const payload = item.payload as VocabPayload;
    expect(payload.meaning).toBe("No definition found");
    expect(payload.reading).toBe("");
    expect(payload.contextSentence).toBe("");

    const withCraftedExample = mapKoreaderCardToStudyItem(
      mkKoreaderCard({
        context: {
          before: "du",
          highlight: "cimetière",
          after: ", de la rue",
          sentence: "du cimetière, de la rue Claude-Monet, et",
          example: "Nous avons déposé des fleurs au cimetière dimanche matin.",
        },
      }),
      "en"
    );
    const craftedPayload = withCraftedExample.payload as VocabPayload;
    expect(craftedPayload.exampleSentence).toBe(
      "Nous avons déposé des fleurs au cimetière dimanche matin."
    );
    expect(craftedPayload.contextSentence).toBe(
      "Nous avons déposé des fleurs au cimetière dimanche matin."
    );
  });

  it("filters by koreaderSync toggle, selected BCP 47 languages, langFilter, and FSRS due date", () => {
    const now = new Date("2026-12-06T12:00:00Z");
    const future = new Date("2026-12-20T12:00:00Z");

    const cards = [
      mkKoreaderCard({ external_id: "koreader:en1", language: "en" }),
      mkKoreaderCard({ external_id: "koreader:ptbr", language: "pt-BR" }),
      mkKoreaderCard({ external_id: "koreader:ptpt", language: "pt-PT" }),
      mkKoreaderCard({ external_id: "koreader:ja1", language: "ja" }),
      mkKoreaderCard({ external_id: "koreader:future", language: "en" }),
    ];

    const reviewStates: Record<string, ReviewState> = {
      "koreader:future": {
        itemId: "koreader:future",
        fsrsCard: { ...createEmptyCard(now), due: future },
        sprintRightCount: 0,
        isBacklogTrickle: true,
        deferredUntil: null,
        lapseCount: 0,
        lastMissedAt: null,
      },
    };

    // Disabled -> empty
    const disabled = partitionKoreaderStudyItems({
      cards,
      koreaderSync: { enabled: false, languages: ["en", "pt-BR", "ja"] },
      langFilter: "ALL",
      reviewStates,
      now,
      uiLocale: "en",
    });
    expect([...disabled.due, ...disabled.newItems]).toEqual([]);

    // Enabled with en + pt-BR + ja (excludes pt-PT and future-due card)
    const allDue = partitionKoreaderStudyItems({
      cards,
      koreaderSync: { enabled: true, languages: ["en", "pt-BR", "ja"] },
      langFilter: "ALL",
      reviewStates,
      now,
      uiLocale: "en",
    });
    expect([...allDue.due, ...allDue.newItems].map((i) => i.id)).toEqual([
      "koreader:en1",
      "koreader:ptbr",
      "koreader:ja1",
    ]);

    // TopNav JP filter only includes ja KOReader cards
    const jpDue = partitionKoreaderStudyItems({
      cards,
      koreaderSync: { enabled: true, languages: ["en", "pt-BR", "ja"] },
      langFilter: "JP",
      reviewStates,
      now,
      uiLocale: "en",
    });
    expect([...jpDue.due, ...jpDue.newItems].map((i) => i.id)).toEqual(["koreader:ja1"]);
  });

  it("sprinkles 1 KOReader card after every 30 textbook cards (every 10th cycle)", () => {
    expect(KOREADER_WEAVE_EVERY_N_CARDS).toBe(30);
    const textbook = Array.from({ length: 65 }, (_, i) => mkTextbookItem(i + 1));
    const koreader = [
      mapKoreaderCardToStudyItem(mkKoreaderCard({ external_id: "koreader:1" }), "en"),
      mapKoreaderCardToStudyItem(mkKoreaderCard({ external_id: "koreader:2" }), "en"),
      mapKoreaderCardToStudyItem(mkKoreaderCard({ external_id: "koreader:3" }), "en"),
    ];

    const woven = sprinkleKoreaderItems(textbook, koreader);
    expect(woven.length).toBe(68);
    expect(woven[30].id).toBe("koreader:1");
    expect(woven[61].id).toBe("koreader:2");
    expect(woven[67].id).toBe("koreader:3");
  });

  it("partitions uncapped due KOReader reviews from daily-capped new KOReader cards", () => {
    expect(DAILY_KOREADER_NEW_CARDS_CAP).toBe(2);
    const now = new Date("2026-12-06T12:00:00Z");
    const past = new Date("2026-12-05T12:00:00Z");

    const cards = [
      mkKoreaderCard({ external_id: "koreader:due1", looked_up_at: "2026-12-01T10:00:00Z" }),
      mkKoreaderCard({ external_id: "koreader:due2", looked_up_at: "2026-12-01T11:00:00Z" }),
      mkKoreaderCard({ external_id: "koreader:due3", looked_up_at: "2026-12-01T12:00:00Z" }),
      mkKoreaderCard({ external_id: "koreader:new1", looked_up_at: "2026-12-02T10:00:00Z" }),
      mkKoreaderCard({ external_id: "koreader:new2", looked_up_at: "2026-12-03T10:00:00Z" }),
      mkKoreaderCard({ external_id: "koreader:new3", looked_up_at: "2026-12-04T10:00:00Z" }),
    ];

    const mkDueReview = (itemId: string): ReviewState => ({
      itemId,
      fsrsCard: { ...createEmptyCard(past), due: past, reps: 1 },
      sprintRightCount: 1,
      isBacklogTrickle: false,
      deferredUntil: null,
      lapseCount: 0,
      lastMissedAt: null,
    });

    const result = partitionKoreaderStudyItems({
      cards,
      koreaderSync: { enabled: true, languages: ["en"] },
      langFilter: "ALL",
      reviewStates: {
        "koreader:due1": mkDueReview("koreader:due1"),
        "koreader:due2": mkDueReview("koreader:due2"),
        "koreader:due3": mkDueReview("koreader:due3"),
      },
      now,
      uiLocale: "en",
      maxNewCards: DAILY_KOREADER_NEW_CARDS_CAP,
    });

    // All 3 due reviews remain uncapped; new cards are capped at 2 (oldest first)
    expect(result.due.map((i) => i.id)).toEqual([
      "koreader:due1",
      "koreader:due2",
      "koreader:due3",
    ]);
    expect(result.newItems.map((i) => i.id)).toEqual([
      "koreader:new1",
      "koreader:new2",
    ]);
    expect(result.learnAhead).toEqual([]);
  });

  it("pulls missed Learning/Relearning KOReader cards due within 20 minutes into learnAhead when main queue is empty", () => {
    const now = new Date("2026-12-08T12:00:00Z");
    const in1Min = new Date(now.getTime() + 60 * 1000);
    const in10Min = new Date(now.getTime() + 10 * 60 * 1000);
    const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000);
    const in25Min = new Date(now.getTime() + 25 * 60 * 1000);

    const cards = [
      mkKoreaderCard({ external_id: "koreader:missed-10m" }),
      mkKoreaderCard({ external_id: "koreader:missed-1m" }),
      mkKoreaderCard({ external_id: "koreader:review-tomorrow" }),
      mkKoreaderCard({ external_id: "koreader:missed-25m" }),
    ];

    const reviewStates: Record<string, ReviewState> = {
      "koreader:missed-10m": {
        itemId: "koreader:missed-10m",
        fsrsCard: { ...createEmptyCard(now), state: State.Relearning, due: in10Min, reps: 2 },
        sprintRightCount: 0,
        isBacklogTrickle: false,
        deferredUntil: null,
        lapseCount: 1,
        lastMissedAt: now.toISOString(),
      },
      "koreader:missed-1m": {
        itemId: "koreader:missed-1m",
        fsrsCard: { ...createEmptyCard(now), state: State.Learning, due: in1Min, reps: 1 },
        sprintRightCount: 0,
        isBacklogTrickle: false,
        deferredUntil: null,
        lapseCount: 1,
        lastMissedAt: now.toISOString(),
      },
      "koreader:review-tomorrow": {
        itemId: "koreader:review-tomorrow",
        fsrsCard: { ...createEmptyCard(now), state: State.Review, due: tomorrow, reps: 2 },
        sprintRightCount: 2,
        isBacklogTrickle: false,
        deferredUntil: null,
        lapseCount: 0,
        lastMissedAt: null,
      },
      "koreader:missed-25m": {
        itemId: "koreader:missed-25m",
        fsrsCard: { ...createEmptyCard(now), state: State.Relearning, due: in25Min, reps: 2 },
        sprintRightCount: 0,
        isBacklogTrickle: false,
        deferredUntil: null,
        lapseCount: 1,
        lastMissedAt: now.toISOString(),
      },
    };

    const partitioned = partitionKoreaderStudyItems({
      cards,
      koreaderSync: { enabled: true, languages: ["en"] },
      langFilter: "ALL",
      reviewStates,
      now,
      uiLocale: "en",
      maxNewCards: 0,
    });

    expect(partitioned.due).toEqual([]);
    expect(partitioned.newItems).toEqual([]);
    expect(partitioned.learnAhead.map((i) => i.id)).toEqual([
      "koreader:missed-1m",
      "koreader:missed-10m",
    ]);
  });

  it("partitions Reader-added vocab (both new and legacy unitIds) under the shared reading quota", () => {
    const now = new Date("2026-12-09T12:00:00Z");
    const pastDue = new Date(now.getTime() - 60_000);
    const makeReaderItem = (
      id: string,
      language: "JP" | "FR",
      unitId: string = READER_VOCAB_UNIT_ID
    ): StudyItem => ({
      id,
      unitId,
      language,
      exerciseType: "vocab",
      isQuickEligible: true,
      sourceRef: "Le chat du rebord",
      payload: {
        word: id,
        reading: "",
        meaning: "test",
      } as VocabPayload,
    });

    const items: StudyItem[] = [
      makeReaderItem("read-vocab-fr-1000-a", "FR", "defi-1-1"), // legacy unitId still recognized
      makeReaderItem("read-vocab-fr-2000-b", "FR"),
      makeReaderItem("read-vocab-fr-3000-c", "FR"),
      makeReaderItem("read-vocab-jp-1500-d", "JP"),
      {
        id: "regular-unit-item",
        unitId: "defi-1-1",
        language: "FR",
        exerciseType: "vocab",
        isQuickEligible: true,
        payload: { word: "bonjour", reading: "", meaning: "hello" } as VocabPayload,
      },
    ];

    expect(isReaderVocabStudyItem(items[0])).toBe(true);
    expect(isReaderVocabStudyItem(items[4])).toBe(false);

    const reviewStates: Record<string, ReviewState> = {
      "read-vocab-fr-1000-a": {
        itemId: "read-vocab-fr-1000-a",
        fsrsCard: { ...createEmptyCard(now), state: State.Review, due: pastDue, reps: 2 },
        sprintRightCount: 2,
        isBacklogTrickle: false,
        deferredUntil: null,
        lapseCount: 0,
        lastMissedAt: null,
      },
    };

    const frBuckets = partitionReaderVocabStudyItems({
      items,
      langFilter: "FR",
      reviewStates,
      now,
      maxNewCards: 1,
    });

    expect(frBuckets.due.map((i) => i.id)).toEqual(["read-vocab-fr-1000-a"]);
    expect(frBuckets.newItems.map((i) => i.id)).toEqual(["read-vocab-fr-2000-b"]);
    expect(frBuckets.learnAhead).toEqual([]);
  });

  it("freezes intraday due checks on KOReader and Reader vocab cards at the stream lock cutoff while keeping post-lock reviews active", () => {
    const lockedAt = new Date("2026-12-15T15:00:00Z");
    const later = new Date("2026-12-15T15:05:00Z");

    const koCards = [
      mkKoreaderCard({ external_id: "koreader:en-later", language: "en" }),
      mkKoreaderCard({ external_id: "koreader:fr-later", language: "fr" }),
    ];
    const readerItem: StudyItem = {
      id: "read-vocab-jp-1000-x",
      unitId: READER_VOCAB_UNIT_ID,
      language: "JP",
      exerciseType: "vocab",
      isQuickEligible: true,
      payload: {
        word: "歩く",
        reading: "あるく",
        meaning: "to walk",
        contextSentence: "",
        exampleSentence: "",
        exampleEnglish: "",
      },
    };
    const readerPostLock: StudyItem = {
      id: "read-vocab-jp-2000-y",
      unitId: READER_VOCAB_UNIT_ID,
      language: "JP",
      exerciseType: "vocab",
      isQuickEligible: true,
      payload: {
        word: "走る",
        reading: "はしる",
        meaning: "to run",
        contextSentence: "",
        exampleSentence: "",
        exampleEnglish: "",
      },
    };

    const reviewStates: Record<string, ReviewState> = {
      "koreader:en-later": {
        itemId: "koreader:en-later",
        fsrsCard: {
          ...createEmptyCard(lockedAt),
          state: State.Relearning,
          due: new Date(lockedAt.getTime() + 22 * 60_000),
          last_review: new Date(lockedAt.getTime() - 60_000),
          reps: 2,
        },
        sprintRightCount: 0,
        isBacklogTrickle: false,
        deferredUntil: null,
        lapseCount: 1,
        lastMissedAt: new Date(lockedAt.getTime() - 60_000).toISOString(),
      },
      "koreader:fr-later": {
        itemId: "koreader:fr-later",
        fsrsCard: {
          ...createEmptyCard(lockedAt),
          state: State.Learning,
          due: new Date(lockedAt.getTime() + 2 * 60_000),
          last_review: new Date(lockedAt.getTime() - 60_000),
          reps: 1,
        },
        sprintRightCount: 1,
        isBacklogTrickle: false,
        deferredUntil: null,
        lapseCount: 0,
        lastMissedAt: null,
      },
      "read-vocab-jp-1000-x": {
        itemId: "read-vocab-jp-1000-x",
        fsrsCard: {
          ...createEmptyCard(lockedAt),
          state: State.Learning,
          due: new Date(lockedAt.getTime() + 2 * 60_000),
          last_review: new Date(lockedAt.getTime() - 60_000),
          reps: 1,
        },
        sprintRightCount: 1,
        isBacklogTrickle: false,
        deferredUntil: null,
        lapseCount: 0,
        lastMissedAt: null,
      },
      "read-vocab-jp-2000-y": {
        itemId: "read-vocab-jp-2000-y",
        fsrsCard: {
          ...createEmptyCard(later),
          state: State.Relearning,
          due: new Date(later.getTime() + 10 * 60_000),
          last_review: later,
          reps: 2,
        },
        sprintRightCount: 0,
        isBacklogTrickle: false,
        deferredUntil: null,
        lapseCount: 1,
        lastMissedAt: later.toISOString(),
      },
    };

    const lockedKo = partitionKoreaderStudyItems({
      cards: koCards,
      koreaderSync: { enabled: true, languages: ["en", "fr"] },
      langFilter: "ALL",
      reviewStates,
      now: later,
      uiLocale: "en",
      maxNewCards: 0,
      getLockedAtMs: () => lockedAt.getTime(),
    });
    expect(lockedKo).toEqual({ due: [], newItems: [], learnAhead: [] });

    // Locking only JP leaves FR and non-core English unlocked
    const jpOnlyKo = partitionKoreaderStudyItems({
      cards: koCards,
      koreaderSync: { enabled: true, languages: ["en", "fr"] },
      langFilter: "ALL",
      reviewStates,
      now: later,
      uiLocale: "en",
      maxNewCards: 0,
      getLockedAtMs: (lang) => (lang === "JP" ? lockedAt.getTime() : null),
    });
    expect(jpOnlyKo.due.map((i) => i.id)).toEqual(["koreader:fr-later"]);
    expect(jpOnlyKo.learnAhead.map((i) => i.id)).toEqual(["koreader:en-later"]);

    const lockedReader = partitionReaderVocabStudyItems({
      items: [readerItem, readerPostLock],
      langFilter: "JP",
      reviewStates,
      now: later,
      maxNewCards: 0,
      getLockedAtMs: () => lockedAt.getTime(),
    });
    expect(lockedReader.due).toEqual([]);
    expect(lockedReader.learnAhead.map((i) => i.id)).toEqual(["read-vocab-jp-2000-y"]);
  });
});
