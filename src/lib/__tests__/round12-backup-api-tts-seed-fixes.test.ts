import { afterEach, describe, expect, it, vi } from "vitest";
import { createBackupPayload } from "@/lib/backup";
import { computeBackupEmailSummary } from "@/lib/backup-email";
import { resolveVocabSpeechText } from "@/lib/audio/tts";
import { SEED_STUDY_ITEMS } from "@/data/curriculum-seed";
import { VOCAB_CONTEXT_CUES } from "@/data/vocab-context-cues";
import { GET as syncDocsCronGet } from "@/app/api/cron/sync-docs/route";
import { PUT as cardPut } from "@/app/api/cards/[external_id]/route";
import type { NookStoreState, VocabPayload } from "@/types/nook";

const createClientMock = vi.fn();
vi.mock("@supabase/supabase-js", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@supabase/supabase-js")>();
  return {
    ...actual,
    createClient: (...args: unknown[]) => createClientMock(...args),
  };
});

const runDocsSyncForUserMock = vi.fn();
const resolveWeeklyDocSyncTargetsMock = vi.fn();
vi.mock("@/lib/doc-sync-runner", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/doc-sync-runner")>();
  return {
    ...actual,
    runDocsSyncForUser: (...args: unknown[]) => runDocsSyncForUserMock(...args),
    resolveWeeklyDocSyncTargets: (...args: unknown[]) =>
      resolveWeeklyDocSyncTargetsMock(...args),
  };
});

vi.mock("@/lib/google-service-account", () => ({
  GOOGLE_DOCS_READONLY_SCOPE: "https://www.googleapis.com/auth/documents.readonly",
  isGoogleServiceAccountConfigured: () => true,
  fetchGoogleServiceAccountAccessToken: vi.fn().mockResolvedValue("sa-token"),
}));

const enrichMock = vi.fn();
vi.mock("@/lib/koreader-enrich", () => ({
  enrichKoreaderCardDefinition: (...args: unknown[]) => enrichMock(...args),
}));

const createAdminMock = vi.fn();
const resolveAdminMock = vi.fn();
vi.mock("@/lib/vocab-sync", async (importOriginal) => {
  const real = await importOriginal<typeof import("@/lib/vocab-sync")>();
  return {
    ...real,
    createSupabaseAdminClient: (...args: unknown[]) => createAdminMock(...args),
    resolveAdminUserId: (...args: unknown[]) => resolveAdminMock(...args),
  };
});

function makeEmptyState(): NookStoreState {
  return {
    unitStates: {},
    reviewStates: {},
    dailyEffort: {
      studyDate: "2026-12-16",
      effortPoints: 0,
      dailyStageAwarded: false,
    },
    gardenActive: {
      speciesId: "camellia",
      language: "JP",
      stage: 0,
      effortInStage: 0,
      plantedAt: "2026-12-10T12:00:00.000Z",
    },
    gardenBlooms: [],
    compositions: [],
    extraItems: [],
    settings: {
      theme: "dark",
      uiLocale: "en",
      showAllLang: true,
      autoGuidedKanji: false,
      autoPlayAudio: false,
      tripModeStartedAt: null,
      essayCredits: 2,
      essayNextCreditAt: "2026-12-22T00:00:00.000Z",
      lastDocsSyncedAt: null,
      studyCalendar: {},
    },
  };
}

describe("Round 12 Batch A: backup summary, sync-docs cron failures, card case-only lemma, JP slash TTS, and frontier contextCues", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllEnvs();
    createClientMock.mockReset();
    runDocsSyncForUserMock.mockReset();
    resolveWeeklyDocSyncTargetsMock.mockReset();
    enrichMock.mockReset();
    createAdminMock.mockReset();
    resolveAdminMock.mockReset();
  });

  it("counts completed chat compositions and watch IDs in computeBackupEmailSummary even without calendar entries", () => {
    const base = makeEmptyState();
    const fourTurnTranscript = [
      "You: こんにちは",
      "Partner: いらっしゃいませ",
      "You: ラーメンをください",
      "Partner: わかりました",
      "You: お水もお願いします",
      "Partner: はい、どうぞ",
      "You: ありがとう",
    ].join("\n");
    const state: NookStoreState = {
      ...base,
      compositions: [
        {
          id: "chat-1",
          language: "JP",
          prompt: "[Chat] Ordering ramen",
          essayText: fourTurnTranscript,
          grading: { score: 8, summary: "", corrections: [], praise: "" } as never,
          createdAt: "2026-12-15T12:00:00Z",
        },
        {
          id: "chat-2",
          language: "FR",
          prompt: "[Chat] Café talk",
          essayText: fourTurnTranscript,
          grading: { score: 9, summary: "", corrections: [], praise: "" } as never,
          createdAt: "2026-12-16T12:00:00Z",
        },
        {
          id: "chat-short",
          language: "JP",
          prompt: "[Chat] Abandoned chat",
          essayText: "You: もしもし",
          grading: { score: 0, summary: "", corrections: [], praise: "" } as never,
          createdAt: "2026-12-16T13:00:00Z",
        },
        {
          id: "essay-1",
          language: "FR",
          prompt: "Mon voyage",
          essayText: "...",
          grading: { score: 9, summary: "", corrections: [], praise: "" } as never,
          createdAt: "2026-12-16T14:00:00Z",
        },
      ],
    };
    const payload = createBackupPayload(state, new Date("2026-12-16T06:00:00Z"), {
      readingProgress: {
        completedIds: ["r1", "watch:vid1", "watch:vid2"],
        chapterProgress: {},
        completedChapters: {},
      },
    });

    const summary = computeBackupEmailSummary(payload);
    expect(summary.essays).toBe(1);
    expect(summary.voiceChats).toBe(2);
    expect(summary.reads).toBe(1);
    expect(summary.watches).toBe(2);
  });

  it("returns HTTP 500 and error status from /api/cron/sync-docs when failedExtractions > 0", async () => {
    vi.stubEnv("CRON_SECRET", "test-cron-secret");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://example.supabase.co");
    vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "service-role-key");

    resolveWeeklyDocSyncTargetsMock.mockReturnValue([
      { email: "learner@example.com", docIds: { jp_teacher: "doc-1" } },
    ]);
    createClientMock.mockReturnValue({
      auth: {
        admin: {
          listUsers: vi.fn().mockResolvedValue({
            data: { users: [{ id: "user-1", email: "learner@example.com" }] },
            error: null,
          }),
        },
      },
    });
    runDocsSyncForUserMock.mockResolvedValue({
      ok: true,
      syncedAt: "2026-12-16T12:00:00.000Z",
      docsChecked: 1,
      allSavedDocItems: [],
      newlyAddedCount: 0,
      remainingUnprocessedBlocks: 2,
      failedExtractions: 2,
      message: "2 block(s) could not be extracted due to an AI upstream error.",
    });

    const req = new Request("https://nook.example/api/cron/sync-docs?force=1", {
      headers: { authorization: "Bearer test-cron-secret" },
    });
    const res = await syncDocsCronGet(req);
    const json = (await res.json()) as {
      ok: boolean;
      results: Array<{ status: string; error?: string; docsChecked?: number }>;
    };

    expect(res.status).toBe(500);
    expect(json.ok).toBe(false);
    expect(json.results[0]?.status).toBe("error");
    expect(json.results[0]?.error).toContain("upstream error");
  });

  it("keeps card.word matching the DB row on /api/cards/[external_id] PUT when baseWord only differs by case", async () => {
    vi.stubEnv("VOCAB_SYNC_API_TOKEN", "vocab-secret");

    const dbRow = {
      id: "row-1",
      user_id: "user-1",
      external_id: "koreader:case-test",
      word: "Bonjour",
      language: "fr",
      definition: null,
      definitions: [],
      book: "Book",
      context: { sentence: "Bonjour tout le monde." },
      created_at: "2026-12-16T10:00:00.000Z",
      updated_at: "2026-12-16T10:00:00.000Z",
      deleted_at: null,
      was_created: true,
    };

    const updateSpy = vi.fn();
    createAdminMock.mockReturnValue({
      rpc: vi.fn().mockResolvedValue({ data: [dbRow], error: null }),
      from: (table: string) => {
        if (table === "koreader_cards") {
          return {
            update: (patch: Record<string, unknown>) => {
              updateSpy(patch);
              return {
                eq: () => ({
                  eq: () => Promise.resolve({ error: null }),
                }),
              };
            },
          };
        }
        return {
          upsert: () => Promise.resolve({ error: null }),
        };
      },
    });
    resolveAdminMock.mockResolvedValue({ ok: true, userId: "user-1" });
    enrichMock.mockResolvedValue({
      baseWord: "bonjour",
      definition: "hello",
      definitions: [{ part_of_speech: "interjection", text: "hello" }],
      nativeDefinition: "salutation",
      example: "Bonjour Marie.",
    });

    const req = new Request("https://nook.example/api/cards/koreader%3Acase-test", {
      method: "PUT",
      headers: {
        authorization: "Bearer vocab-secret",
        "content-type": "application/json",
      },
      body: JSON.stringify({
        external_id: "koreader:case-test",
        word: "Bonjour",
        language: "fr",
        book: "Book",
        looked_up_at: "2026-12-16T10:00:00.000Z",
        source: "koreader",
        context: {
          before: null,
          highlight: "Bonjour",
          after: null,
          sentence: "Bonjour tout le monde.",
        },
      }),
    });
    const res = await cardPut(req, {
      params: Promise.resolve({ external_id: "koreader%3Acase-test" }),
    });
    const json = (await res.json()) as { card: { word: string } };

    expect(res.status).toBe(201);
    expect(updateSpy).toHaveBeenCalledTimes(1);
    expect(updateSpy.mock.calls[0]?.[0]).not.toHaveProperty("word");
    expect(json.card.word).toBe("Bonjour");
  });

  it("joins slash-separated JP readings with a Japanese comma when word has a slash instead of falling back to raw kanji", () => {
    expect(resolveVocabSpeechText("夫／主人", "おっと／しゅじん", "JP")).toBe(
      "おっと、しゅじん"
    );
    expect(resolveVocabSpeechText("夫/主人", "おっと / しゅじん", "JP")).toBe(
      "おっと、しゅじん"
    );
    expect(resolveVocabSpeechText("毎月", "まいつき／まいげつ", "JP")).toBe("まいつき");
  });

  it("attaches VOCAB_CONTEXT_CUES to deduplicated frontier vocab items like mnn33-vocab-chuui", () => {
    const byId = new Map(SEED_STUDY_ITEMS.map((item) => [item.id, item]));
    const chuui = byId.get("mnn33-vocab-chuui");
    expect(chuui).toBeDefined();
    expect((chuui?.payload as VocabPayload | undefined)?.contextCue).toBe("車に注意する");

    for (const [id, cue] of Object.entries(VOCAB_CONTEXT_CUES)) {
      const item = byId.get(id);
      if (!item) continue;
      if (item.exerciseType === "vocab" || item.exerciseType === "kanji_read") {
        expect((item.payload as VocabPayload).contextCue).toBe(cue);
      }
    }
  });
});
