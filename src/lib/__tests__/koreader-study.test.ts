import { createEmptyCard } from "ts-fsrs";
import { describe, expect, it } from "vitest";
import {
  filterDueKoreaderStudyItems,
  isKoreaderStudyItem,
  KOREADER_UNIT_ID,
  KOREADER_WEAVE_EVERY_N_CARDS,
  mapKoreaderCardToStudyItem,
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
    expect(
      filterDueKoreaderStudyItems({
        cards,
        koreaderSync: { enabled: false, languages: ["en", "pt-BR", "ja"] },
        langFilter: "ALL",
        reviewStates,
        now,
        uiLocale: "en",
      })
    ).toEqual([]);

    // Enabled with en + pt-BR + ja (excludes pt-PT and future-due card)
    const allDue = filterDueKoreaderStudyItems({
      cards,
      koreaderSync: { enabled: true, languages: ["en", "pt-BR", "ja"] },
      langFilter: "ALL",
      reviewStates,
      now,
      uiLocale: "en",
    });
    expect(allDue.map((i) => i.id)).toEqual(["koreader:en1", "koreader:ptbr", "koreader:ja1"]);

    // TopNav JP filter only includes ja KOReader cards
    const jpDue = filterDueKoreaderStudyItems({
      cards,
      koreaderSync: { enabled: true, languages: ["en", "pt-BR", "ja"] },
      langFilter: "JP",
      reviewStates,
      now,
      uiLocale: "en",
    });
    expect(jpDue.map((i) => i.id)).toEqual(["koreader:ja1"]);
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
});
