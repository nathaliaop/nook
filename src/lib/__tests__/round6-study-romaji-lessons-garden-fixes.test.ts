import { describe, expect, it } from "vitest";
import { toRomaji } from "wanakana";
import { createEmptyCard, State } from "ts-fsrs";
import { japaneseKanaToRomaji } from "@/lib/romaji";
import { annotateJapaneseText, getMasteredJapaneseWords } from "@/lib/furigana";
import { resolveClozeAccentTypedWord } from "@/lib/minor-slips";
import { computeKnownSoFar } from "@/lib/study-calendar";
import {
  resolveGardenModalVisibility,
  MAX_PLANT_STAGE,
  type ActiveGardenPlant,
} from "@/lib/garden";
import { localizeStudyItem } from "@/i18n/localize";
import { BUNDLED_READER_VOCAB_ITEMS } from "@/data/bundled-reader-vocab";
import { buildUnifiedSavedWords } from "@/lib/saved-words";
import type {
  CurriculumUnit,
  ReviewState,
  StudyItem,
  VocabPayload,
} from "@/types/nook";

function makeMasteredReview(itemId: string, masteredAt = "2026-12-10"): ReviewState {
  const card = createEmptyCard(new Date("2026-12-10T12:00:00.000Z"));
  card.state = State.Review;
  card.reps = 5;
  card.scheduled_days = 30;
  card.last_review = new Date("2026-12-10T12:00:00.000Z");
  return {
    itemId,
    fsrsCard: card,
    sprintRightCount: 4,
    isBacklogTrickle: false,
    deferredUntil: null,
    lapseCount: 0,
    lastMissedAt: null,
    masteredAt,
  };
}

describe("Round 6 Batch B — Romaji chunking, furigana particles, minor slips, kana stats, garden modals, and PT localization", () => {
  it("matches wanakana across 512-char chunk boundaries for sokuon followed by ん or ン", () => {
    const cases = [
      `${"っ".repeat(511)}んあ`,
      `${"ッ".repeat(511)}ンア`,
      `${"ッ".repeat(510)}ーンア`,
      `${"っ".repeat(510)}ーんあ`,
      `${"あ".repeat(511)}んあ`,
      `${"ア".repeat(511)}ンア`,
    ];
    for (const input of cases) {
      expect(japaneseKanaToRomaji(input)).toBe(toRomaji(input));
    }
  });

  it("hides furigana on mastered bare nouns matched via particle-anchored entries while preserving reading and verb-stem guards", () => {
    const vocabItems: StudyItem[] = [
      {
        id: "v-ame",
        unitId: "mnn-1",
        language: "JP",
        exerciseType: "vocab",
        isQuickEligible: true,
        payload: {
          word: "雨",
          reading: "あめ",
          meaning: "rain",
          contextSentence: "雨が降ります。",
          exampleSentence: "雨が降ります。",
          exampleEnglish: "It rains.",
        },
      },
      {
        id: "v-seki",
        unitId: "mnn-1",
        language: "JP",
        exerciseType: "vocab",
        isQuickEligible: true,
        payload: {
          word: "席",
          reading: "せき",
          meaning: "seat",
          contextSentence: "席に座ります。",
          exampleSentence: "席に座ります。",
          exampleEnglish: "Sit in a seat.",
        },
      },
      {
        id: "v-nan",
        unitId: "mnn-1",
        language: "JP",
        exerciseType: "vocab",
        isQuickEligible: true,
        payload: {
          word: "何",
          reading: "なん",
          meaning: "what",
          contextSentence: "何の本ですか。",
          exampleSentence: "何の本ですか。",
          exampleEnglish: "What book is it?",
        },
      },
      {
        id: "v-sora",
        unitId: "mnn-1",
        language: "JP",
        exerciseType: "vocab",
        isQuickEligible: true,
        payload: {
          word: "空",
          reading: "そら",
          meaning: "sky",
          contextSentence: "空が青いです。",
          exampleSentence: "空が青いです。",
          exampleEnglish: "The sky is blue.",
        },
      },
      {
        id: "v-shi-noun",
        unitId: "mnn-1",
        language: "JP",
        exerciseType: "vocab",
        isQuickEligible: true,
        payload: {
          word: "死",
          reading: "し",
          meaning: "death",
          contextSentence: "死について考えます。",
          exampleSentence: "死について考えます。",
          exampleEnglish: "Think about death.",
        },
      },
    ];
    const reviewStates: Record<string, ReviewState> = {
      "v-ame": makeMasteredReview("v-ame"),
      "v-seki": makeMasteredReview("v-seki"),
      "v-nan": makeMasteredReview("v-nan"),
      "v-sora": makeMasteredReview("v-sora"),
      "v-shi-noun": makeMasteredReview("v-shi-noun"),
    };
    const mastered = getMasteredJapaneseWords(reviewStates, vocabItems);

    const ameSegs = annotateJapaneseText("雨が降っています。", new Set(), false, mastered);
    expect(ameSegs.some((s) => s.text === "雨" && s.furigana)).toBe(false);

    const sekiSegs = annotateJapaneseText("席を譲ります。", new Set(), false, mastered);
    expect(sekiSegs.some((s) => s.text === "席" && s.furigana)).toBe(false);

    const nanSegs = annotateJapaneseText("それは何の本ですか。", new Set(), false, mastered);
    expect(nanSegs.some((s) => s.text === "何" && s.furigana)).toBe(false);

    // Different reading (空 = から vs mastered そら) must still show furigana
    const karaSegs = annotateJapaneseText("空の箱です。", new Set(), false, mastered);
    expect(karaSegs.some((s) => s.text === "空" && s.furigana === "から")).toBe(true);

    // Derived verb stem 死に must not hide furigana just because bare noun 死 was mastered
    const shiniSegs = annotateJapaneseText("死にます。", new Set(), false, mastered);
    expect(shiniSegs.some((s) => s.text === "死" && s.furigana === "し")).toBe(true);
  });

  it("extracts the slipped occurrence instead of an earlier accented match and handles elided words with internal apostrophes", () => {
    expect(
      resolveClozeAccentTypedWord("Il a déjà parlé, mais elle a parle aussi.", "parlé")
    ).toBe("parle");
    expect(resolveClozeAccentTypedWord("Il parle d'aujourd'hui.", "aujourd'hui")).toBe(
      "aujourd'hui"
    );
    expect(
      resolveClozeAccentTypedWord("Il a dit qu’aujourd’hui est special.", "aujourd'hui")
    ).toBe("aujourd’hui");
  });

  it("excludes mastered kana-track items from kanji totals in computeKnownSoFar", () => {
    const units: CurriculumUnit[] = [
      {
        id: "kana-hiragana",
        language: "JP",
        track: "kana",
        code: "Kana 1",
        title: "Hiragana",
        sortOrder: 1,
      },
      {
        id: "bkb-1",
        language: "JP",
        track: "bkb",
        code: "BKB L1",
        title: "Kanji 1",
        sortOrder: 2,
      },
    ];
    const items: StudyItem[] = [
      {
        id: "kana-hira-a",
        unitId: "kana-hiragana",
        language: "JP",
        exerciseType: "kanji",
        isQuickEligible: true,
        payload: {
          promptKana: "[あ]",
          promptMeaning: "a",
          targetKanji: "あ",
          fullWord: "あさ",
          strokeCount: 3,
        },
      },
      {
        id: "bkb-1-k-yama",
        unitId: "bkb-1",
        language: "JP",
        exerciseType: "kanji",
        isQuickEligible: true,
        payload: {
          promptKana: "[やま]",
          promptMeaning: "mountain",
          targetKanji: "山",
          fullWord: "山",
          strokeCount: 3,
        },
      },
    ];
    const summary = computeKnownSoFar({
      items,
      units,
      reviewStates: {
        "kana-hira-a": makeMasteredReview("kana-hira-a", "2026-12-10"),
        "bkb-1-k-yama": makeMasteredReview("bkb-1-k-yama", "2026-12-10"),
      },
      langFilter: "JP",
      periodDateKeys: ["2026-12-10"],
    });
    expect(summary.kanji).toEqual({ total: 1, gained: 1 });
  });

  it("coordinates Garden Full Bloom, Orchard Harvest, and Weekly Boost modals cleanly", () => {
    const jpFull: ActiveGardenPlant = {
      speciesId: "camellia",
      language: "JP",
      stage: MAX_PLANT_STAGE,
      effortInStage: 10,
      plantedAt: "2026-12-01T12:00:00.000Z",
    };
    const frGrowing: ActiveGardenPlant = {
      speciesId: "lavender",
      language: "FR",
      stage: 2,
      effortInStage: 3,
      plantedAt: "2026-12-10T12:00:00.000Z",
    };

    // Unrelated JP Full Bloom open -> FR Weekly Boost yields while visible
    const whileBloomOpen = resolveGardenModalVisibility({
      hydrated: true,
      dayCompleteVisible: false,
      hasPendingSpecialBlooms: false,
      bloomingPlantsCount: 1,
      bloomSignature: "JP:camellia",
      snoozedSignature: null,
      readyOrchardPlantsCount: 0,
      orchardSignature: "",
      snoozedOrchardSignature: null,
      pendingWeeklyBoostLanguage: "FR",
      activePlants: [jpFull, frGrowing],
    });
    expect(whileBloomOpen.isGardenVisible).toBe(true);
    expect(whileBloomOpen.isWeeklyBoostVisible).toBe(false);
    expect(whileBloomOpen.shouldDismissStaleWeeklyBoost).toBe(false);

    // Snoozing JP Full Bloom lets FR Weekly Boost show immediately
    const afterBloomSnoozed = resolveGardenModalVisibility({
      hydrated: true,
      dayCompleteVisible: false,
      hasPendingSpecialBlooms: false,
      bloomingPlantsCount: 1,
      bloomSignature: "JP:camellia",
      snoozedSignature: "JP:camellia",
      readyOrchardPlantsCount: 0,
      orchardSignature: "",
      snoozedOrchardSignature: null,
      pendingWeeklyBoostLanguage: "FR",
      activePlants: [jpFull, frGrowing],
    });
    expect(afterBloomSnoozed.isGardenVisible).toBe(false);
    expect(afterBloomSnoozed.isWeeklyBoostVisible).toBe(true);

    // Orchard harvest open -> Weekly Boost yields with zero overlap
    const whileOrchardOpen = resolveGardenModalVisibility({
      hydrated: true,
      dayCompleteVisible: false,
      hasPendingSpecialBlooms: false,
      bloomingPlantsCount: 0,
      bloomSignature: "",
      snoozedSignature: null,
      readyOrchardPlantsCount: 1,
      orchardSignature: "PT:mango",
      snoozedOrchardSignature: null,
      pendingWeeklyBoostLanguage: "FR",
      activePlants: [frGrowing],
    });
    expect(whileOrchardOpen.isOrchardVisible).toBe(true);
    expect(whileOrchardOpen.isWeeklyBoostVisible).toBe(false);

    // Weekly Boost for JP when JP already reached Full Bloom -> marked stale for auto-dismissal
    const staleJpBoost = resolveGardenModalVisibility({
      hydrated: true,
      dayCompleteVisible: false,
      hasPendingSpecialBlooms: false,
      bloomingPlantsCount: 1,
      bloomSignature: "JP:camellia",
      snoozedSignature: "JP:camellia",
      readyOrchardPlantsCount: 0,
      orchardSignature: "",
      snoozedOrchardSignature: null,
      pendingWeeklyBoostLanguage: "JP",
      activePlants: [jpFull, frGrowing],
    });
    expect(staleJpBoost.isWeeklyBoostVisible).toBe(false);
    expect(staleJpBoost.shouldDismissStaleWeeklyBoost).toBe(true);
  });

  it("localizes bundled reader vocab card and Stories subtitle in Portuguese mode", () => {
    const hanamizu = BUNDLED_READER_VOCAB_ITEMS.find(
      (i) => i.id === "read-vocab-jp-1796900001000-hanamizu"
    );
    expect(hanamizu).toBeDefined();
    const localized = localizeStudyItem(hanamizu!, "pt");
    const payload = localized.payload as VocabPayload;
    expect(payload.meaning).toBe("coriza");
    expect(payload.exampleEnglish).toBe(
      "Peguei um resfriado e estou com coriza desde de manhã."
    );

    const rows = buildUnifiedSavedWords({
      allItems: [localized],
      koreaderCards: [],
      koreaderSyncSettings: undefined,
      reviewStates: {},
      langFilter: "ALL",
      isAdmin: false,
      isPt: true,
    });
    expect(rows).toHaveLength(1);
    expect(rows[0].subtitle).toBe("Histórias");
  });
});
