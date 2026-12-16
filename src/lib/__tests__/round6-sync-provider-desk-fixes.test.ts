import { describe, expect, it } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";
import { sanitizeChatDraftSlot } from "@/lib/desk-drafts";
import { fetchCloudBackupPayload, loadOrBootstrapCloudState } from "@/lib/supabase/sync";
import type { GradedReadingItem } from "@/data/graded-reading-types";
import type { WatchVideoItem } from "@/data/watch-videos";
import type { NookStoreState, StudyItem, UserSettings } from "@/types/nook";

function makeBaseSettings(): UserSettings {
  return {
    theme: "dark",
    uiLocale: "en",
    showAllLang: true,
    autoGuidedKanji: false,
    autoPlayAudio: false,
    tripModeStartedAt: null,
    essayCredits: 2,
    essayNextCreditAt: "2026-12-22T00:00:00.000Z",
    lastDocsSyncedAt: null,
  };
}

function makeBaseState(): NookStoreState {
  return {
    unitStates: {},
    reviewStates: {},
    dailyEffort: {
      studyDate: "2026-12-15",
      effortPoints: 8,
      dailyStageAwarded: false,
    },
    gardenActive: {
      speciesId: "camellia",
      language: "JP",
      stage: 1,
      effortInStage: 4,
      plantedAt: "2026-12-10T12:00:00.000Z",
    },
    gardenBlooms: [],
    compositions: [],
    extraItems: [],
    settings: makeBaseSettings(),
  };
}

function makeQueryMock(tableData: Record<string, { data: unknown; error: unknown }>) {
  return {
    from: (table: string) => {
      const result = tableData[table] ?? { data: [], error: null };
      const chain = {
        select: () => chain,
        eq: () => chain,
        in: () => chain,
        is: () => chain,
        order: () => chain,
        range: () => Promise.resolve(result),
        maybeSingle: () => Promise.resolve(result),
        upsert: () => Promise.resolve({ error: null }),
        insert: () => Promise.resolve({ error: null }),
        delete: () => chain,
        then: (resolve: (v: unknown) => unknown, reject?: (e: unknown) => unknown) =>
          Promise.resolve(result).then(resolve, reject),
      };
      return chain;
    },
  } as unknown as SupabaseClient;
}

describe("Round 6 Batch A — Cloud sync partial bootstrap, pre-0012 vocab, and koreader backup detection", () => {
  it("merges local reading progress, custom stories/videos, and reader vocab during partial bootstrap even when user_reading_progress exists", async () => {
    const localStory: GradedReadingItem = {
      id: "custom-jp-local-1",
      language: "JP",
      format: "short",
      origin: "custom",
      sourceKind: "original",
      title: "ローカル物語",
      englishTitle: "Local Story",
      levelBadge: "Steady (N4)",
      readTimeLabel: "2 min",
      blurb: "Saved locally before bootstrap finished",
      chapters: [
        {
          title: "ローカル物語",
          paragraphs: [{ text: "今日はいい天気です。", english: "Today is nice weather." }],
          glossary: [],
        },
      ],
    };
    const localVideo: WatchVideoItem = {
      id: "custom-watch-jp-1",
      language: "JP",
      youtubeId: "dQw4w9WgXcQ",
      title: "Local Clip",
      englishTitle: "Local Clip",
      channel: "Test Channel",
      levelBadge: "Steady (N4)",
      durationLabel: "3 min",
      keyPhrases: [],
      origin: "custom",
    };
    const localVocab: StudyItem = {
      id: "read-vocab-local-1",
      unitId: "reader-vocab",
      language: "JP",
      exerciseType: "vocab",
      isQuickEligible: true,
      payload: {
        word: "天気",
        reading: "てんき",
        meaning: "weather",
        contextSentence: "今日はいい天気です。",
        exampleSentence: "天気がいいですね。",
        exampleEnglish: "Nice weather, isn't it?",
      },
    };

    const client = makeQueryMock({
      user_settings: { data: null, error: null },
      garden_active: { data: null, error: null },
      user_reading_progress: {
        data: {
          completed_ids: ["cloud-story-1"],
          chapter_progress: { "book-1": 1 },
          completed_chapters: { "book-1": [0] },
        },
        error: null,
      },
      user_custom_readings: { data: [], error: null },
    });

    const localState: NookStoreState = { ...makeBaseState(), extraItems: [localVocab] };
    const res = await loadOrBootstrapCloudState(client, "user-partial", localState, {
      readingProgress: {
        completedIds: ["local-story-1"],
        chapterProgress: { "book-1": 3, "book-2": 2 },
        completedChapters: { "book-1": [1, 2] },
      },
      customReadings: [localStory],
      customVideos: [localVideo],
    });

    expect(res.bootstrappedNewAccount).toBe(false);
    expect(res.readingProgress?.completedIds).toEqual(
      expect.arrayContaining(["cloud-story-1", "local-story-1"])
    );
    expect(res.readingProgress?.chapterProgress).toEqual({ "book-1": 3, "book-2": 2 });
    expect(res.readingProgress?.completedChapters).toEqual({ "book-1": [0, 1, 2] });
    expect(res.customReadings?.map((r) => r.id)).toEqual(["custom-jp-local-1"]);
    expect(res.customVideos?.map((v) => v.id)).toEqual(["custom-watch-jp-1"]);
    expect(res.statePatch.extraItems?.map((i) => i.id)).toEqual(["read-vocab-local-1"]);
  });

  it("preserves local read-vocab items when user_custom_readings table is missing on pre-0012 DB", async () => {
    const localVocab: StudyItem = {
      id: "read-vocab-pre0012-1",
      unitId: "reader-vocab",
      language: "FR",
      exerciseType: "vocab",
      isQuickEligible: true,
      payload: {
        word: "parapluie",
        reading: "",
        meaning: "umbrella",
        contextSentence: "Prends ton parapluie.",
        exampleSentence: "Il pleut, prends ton parapluie.",
        exampleEnglish: "It's raining, take your umbrella.",
      },
    };
    const missingTableError = { code: "42P01", message: 'relation "user_custom_readings" does not exist' };
    const client = makeQueryMock({
      user_settings: { data: { user_id: "user-old-db", theme: "dark" }, error: null },
      garden_active: { data: null, error: null },
      user_reading_progress: { data: null, error: missingTableError },
      user_custom_readings: { data: null, error: missingTableError },
    });

    const res = await loadOrBootstrapCloudState(client, "user-old-db", {
      ...makeBaseState(),
      extraItems: [localVocab],
    });

    expect(res.statePatch.extraItems?.map((i) => i.id)).toEqual(["read-vocab-pre0012-1"]);
  });

  it("detects active koreader_cards as existing cloud data in fetchCloudBackupPayload", async () => {
    const client = makeQueryMock({
      user_settings: { data: null, error: null },
      garden_active: { data: null, error: null },
      user_reading_progress: { data: null, error: null },
      user_custom_readings: { data: [], error: null },
      user_ask_logs: { data: [], error: null },
      koreader_cards: {
        data: [
          {
            id: "ko-row-1",
            external_id: "ko-ext-1",
            word: "森林",
            language: "ja",
            language_locked: true,
            definition: "forest",
            definitions: [],
            phonetic: "しんりん",
            context: null,
            book: "Sample Book",
            looked_up_at: "2026-12-15T10:00:00.000Z",
            source: "koreader",
          },
        ],
        error: null,
      },
    });

    const backup = await fetchCloudBackupPayload(client, "user-koreader-only");
    expect(backup).not.toBeNull();
    expect(backup?.koreaderCards?.map((c) => c.external_id)).toEqual(["ko-ext-1"]);
  });
});

describe("Round 6 Batch A — sanitizeChatDraftSlot turn consistency", () => {
  it("clamps inflated userTurnCount to actual user messages when untruncated or under 4 turns", () => {
    const zeroUserTurns = sanitizeChatDraftSlot({
      activeTopic: "Weekend plans",
      activeCategory: "favorites",
      messages: [{ role: "assistant", text: "Bonjour !" }],
      pronunciationNotes: [],
      userTurnCount: 4,
      turnLimit: 5,
      shouldWrapUp: true,
      savedAt: "2026-12-15T10:00:00.000Z",
    });
    expect(zeroUserTurns && "userTurnCount" in zeroUserTurns ? zeroUserTurns.userTurnCount : -1).toBe(0);
    expect(zeroUserTurns && "shouldWrapUp" in zeroUserTurns ? zeroUserTurns.shouldWrapUp : null).toBe(false);

    const twoUserTurns = sanitizeChatDraftSlot({
      activeTopic: "Weekend plans",
      activeCategory: "favorites",
      messages: [
        { role: "assistant", text: "Bonjour !" },
        { role: "user", text: "Salut !" },
        { role: "assistant", text: "Ça va ?" },
        { role: "user", text: "Oui, très bien." },
      ],
      pronunciationNotes: [],
      userTurnCount: 6,
      turnLimit: 5,
      shouldWrapUp: true,
      savedAt: "2026-12-15T10:00:00.000Z",
    });
    expect(twoUserTurns && "userTurnCount" in twoUserTurns ? twoUserTurns.userTurnCount : -1).toBe(2);
    expect(twoUserTurns && "shouldWrapUp" in twoUserTurns ? twoUserTurns.shouldWrapUp : null).toBe(false);

    // Truncated 40-message chat with >= 4 real user messages may preserve higher userTurnCount
    const longMessages = Array.from({ length: 40 }, (_, i) => ({
      role: i % 2 === 0 ? "assistant" : "user",
      text: `msg-${i}`,
    }));
    const longChat = sanitizeChatDraftSlot({
      activeTopic: "Long chat",
      activeCategory: "favorites",
      messages: longMessages,
      pronunciationNotes: [],
      userTurnCount: 25,
      turnLimit: 25,
      shouldWrapUp: true,
      savedAt: "2026-12-15T10:00:00.000Z",
    });
    expect(longChat && "userTurnCount" in longChat ? longChat.userTurnCount : -1).toBe(25);
    expect(longChat && "shouldWrapUp" in longChat ? longChat.shouldWrapUp : null).toBe(true);
  });
});
