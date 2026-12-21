import { afterEach, describe, expect, it, vi } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";
import { POST as lookupWordPost } from "@/app/api/read/lookup-word/route";
import { GET as dailyBackupGet } from "@/app/api/cron/daily-backup/route";
import {
  loadOrBootstrapCloudState,
  upsertReaderVocabItem,
} from "@/lib/supabase/sync";
import {
  encodeSavedForLaterForDb,
  readLocalPinnedStudyCards,
  writeLocalPinnedStudyCards,
} from "@/lib/saved-for-later";
import type { NookStoreState, StudyItem, UserSettings } from "@/types/nook";

const createClientMock = vi.fn();
vi.mock("@supabase/supabase-js", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@supabase/supabase-js")>();
  return {
    ...actual,
    createClient: (...args: unknown[]) => createClientMock(...args),
  };
});

vi.mock("@/lib/supabase/ai-auth", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/supabase/ai-auth")>();
  return {
    ...actual,
    requireAllowedAiUser: vi.fn().mockResolvedValue({
      allowed: true,
      email: "test@example.com",
      userId: "user-1",
      isAdmin: false,
    }),
  };
});

vi.mock("@/lib/ai/openrouter", () => ({
  defineWordInContext: vi.fn().mockResolvedValue({ meaning: "" }),
  translateHighlightSelection: vi.fn().mockResolvedValue(null),
}));

const sendFailureAlertMock = vi.fn().mockResolvedValue({ ok: true });
vi.mock("@/lib/backup-email", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/backup-email")>();
  return {
    ...actual,
    sendBackupFailureAlertEmail: (...args: unknown[]) => sendFailureAlertMock(...args),
  };
});

function makeBaseSettings(overrides?: Partial<UserSettings>): UserSettings {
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
    ...overrides,
  };
}

function makeBaseState(settingsOverrides?: Partial<UserSettings>): NookStoreState {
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
    settings: makeBaseSettings(settingsOverrides),
  };
}

function makeQueryMock(
  tableData: Record<string, { data: unknown; error: unknown }>,
  onUpsert?: (table: string, row: unknown) => { error: unknown }
) {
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
        upsert: (row: unknown) =>
          Promise.resolve(onUpsert ? onUpsert(table, row) : { error: null }),
        insert: () => Promise.resolve({ error: null }),
        delete: () => chain,
        lt: () => chain,
        then: (resolve: (v: unknown) => unknown, reject?: (e: unknown) => unknown) =>
          Promise.resolve(result).then(resolve, reject),
      };
      return chain;
    },
  } as unknown as SupabaseClient;
}

describe("Round 10 Batch A: reader vocab upsert sanitization, doc sync timestamp rollback, MyMemory echo filter, and daily-backup PostgREST error extraction", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllEnvs();
    createClientMock.mockReset();
    sendFailureAlertMock.mockClear();
  });

  it("sanitizes items in upsertReaderVocabItem: ignores malformed ids and grammar-pattern items without throwing", async () => {
    const upserted: Array<{ table: string; row: unknown }> = [];
    const client = makeQueryMock({}, (table, row) => {
      upserted.push({ table, row });
      return { error: null };
    });

    // Malformed offline-replay item missing string id must not throw TypeError
    await expect(
      upsertReaderVocabItem(client, "user-1", { language: "JP" } as unknown as StudyItem)
    ).resolves.toBeUndefined();
    expect(upserted).toHaveLength(0);

    // Grammar-pattern reader vocab must be filtered out instead of written
    const grammarItem: StudyItem = {
      id: "read-vocab-jp-1",
      unitId: "reader-jp",
      language: "JP",
      exerciseType: "vocab",
      isQuickEligible: true,
      payload: {
        word: "〜ている",
        reading: "ている",
        meaning: "progressive state",
        contextSentence: "",
        exampleSentence: "",
        exampleEnglish: "",
      },
    };
    await upsertReaderVocabItem(client, "user-1", grammarItem);
    expect(upserted).toHaveLength(0);

    // Valid reader vocab with padded id is trimmed and upserted cleanly
    const validItem: StudyItem = {
      id: " read-vocab-jp-2 ",
      unitId: "reader-jp",
      language: "JP",
      exerciseType: "vocab",
      isQuickEligible: true,
      payload: {
        word: "図書館",
        reading: "としょかん",
        meaning: "library",
        contextSentence: "",
        exampleSentence: "",
        exampleEnglish: "",
      },
    };
    await upsertReaderVocabItem(client, "user-1", validItem);
    expect(upserted).toHaveLength(1);
    expect((upserted[0].row as { id: string }).id).toBe("read-vocab-jp-2");
  });

  it("does not leak stale local lastDocsSyncedAt when cloud doc_sync_cursors is empty or rolled back", async () => {
    const baseSettingsRow = {
      theme: "dark",
      ui_locale: "en",
      show_all_lang: true,
      auto_guided_kanji: false,
      auto_play_audio: false,
      trip_mode_started_at: null,
      essay_credits: 2,
      essay_next_credit_at: "2026-12-22T00:00:00.000Z",
    };

    const emptyCloud = makeQueryMock({
      user_settings: { data: baseSettingsRow, error: null },
      doc_sync_cursors: { data: [], error: null },
      daily_effort: { data: null, error: null },
      garden_active: { data: null, error: null },
      user_reading_progress: { data: null, error: null },
    });

    const clearedRes = await loadOrBootstrapCloudState(
      emptyCloud,
      "user-1",
      makeBaseState({ lastDocsSyncedAt: "2026-12-16T12:00:00.000Z" })
    );
    expect(clearedRes.statePatch.settings?.lastDocsSyncedAt).toBeNull();

    const rolledBackCloud = makeQueryMock({
      user_settings: { data: baseSettingsRow, error: null },
      doc_sync_cursors: {
        data: [
          {
            doc_kind: "jp_teacher",
            last_synced_at: "2026-12-10T08:00:00.000Z",
            synced_block_hashes: { items: [] },
          },
        ],
        error: null,
      },
      daily_effort: { data: null, error: null },
      garden_active: { data: null, error: null },
      user_reading_progress: { data: null, error: null },
    });

    const rolledBackRes = await loadOrBootstrapCloudState(
      rolledBackCloud,
      "user-1",
      makeBaseState({ lastDocsSyncedAt: "2026-12-16T12:00:00.000Z" })
    );
    expect(rolledBackRes.statePatch.settings?.lastDocsSyncedAt).toBe(
      "2026-12-10T08:00:00.000Z"
    );
  });

  it("sorts doc_sync_cursors deterministically by doc_id regardless of row order", async () => {
    const baseSettingsRow = {
      theme: "dark",
      ui_locale: "en",
      show_all_lang: true,
      auto_guided_kanji: false,
      auto_play_audio: false,
      trip_mode_started_at: null,
      essay_credits: 2,
      essay_next_credit_at: "2026-12-22T00:00:00.000Z",
    };

    const itemA: StudyItem = {
      id: "doc-fr-a",
      unitId: "defi-3-u6",
      language: "FR",
      exerciseType: "vocab",
      isQuickEligible: true,
      payload: {
        word: "avoir la dalle",
        reading: "",
        meaning: "to be starving",
        contextSentence: "J'ai la dalle.",
        exampleSentence: "J'ai la dalle.",
        exampleEnglish: "I'm starving.",
      },
    };
    const itemB: StudyItem = {
      id: "doc-fr-b",
      unitId: "defi-3-u6",
      language: "FR",
      exerciseType: "vocab",
      isQuickEligible: true,
      payload: {
        word: "poser un lapin",
        reading: "",
        meaning: "to stand someone up",
        contextSentence: "Il m'a posé un lapin.",
        exampleSentence: "Il m'a posé un lapin.",
        exampleEnglish: "He stood me up.",
      },
    };

    const reversedCloud = makeQueryMock({
      user_settings: { data: baseSettingsRow, error: null },
      doc_sync_cursors: {
        data: [
          {
            doc_id: "doc-z",
            last_synced_at: "2026-12-16T12:00:00.000Z",
            synced_block_hashes: { items: [itemB] },
          },
          {
            doc_id: "doc-a",
            last_synced_at: "2026-12-16T12:00:00.000Z",
            synced_block_hashes: { items: [itemA] },
          },
        ],
        error: null,
      },
      daily_effort: { data: null, error: null },
      garden_active: { data: null, error: null },
      user_reading_progress: { data: null, error: null },
    });

    const res = await loadOrBootstrapCloudState(reversedCloud, "user-1", makeBaseState());
    expect(res.statePatch.extraItems?.map((i) => i.id)).toEqual(["doc-fr-a", "doc-fr-b"]);
  });

  it("trusts cloud pinnedStudyCards over a local pin with a newer clock timestamp", async () => {
    const store = new Map<string, string>();
    vi.stubGlobal("window", {
      localStorage: {
        getItem: (k: string) => store.get(k) ?? null,
        setItem: (k: string, v: string) => {
          store.set(k, v);
        },
        removeItem: (k: string) => {
          store.delete(k);
        },
      },
    });
    try {
      // Simulate a device whose local clock is ahead of Supabase's updated_at
      writeLocalPinnedStudyCards({ "ALL:all:stream": "stale-local-card" }, Date.parse("2026-12-17T20:00:00.000Z"));

      const cloud = makeQueryMock({
        user_settings: {
          data: {
            theme: "dark",
            ui_locale: "en",
            show_all_lang: true,
            auto_guided_kanji: false,
            auto_play_audio: false,
            trip_mode_started_at: null,
            essay_credits: 2,
            essay_next_credit_at: "2026-12-22T00:00:00.000Z",
            updated_at: "2026-12-17T19:00:00.000Z",
            saved_for_later: encodeSavedForLaterForDb(undefined, {
              "ALL:all:stream": "cloud-authoritative-card",
            }),
          },
          error: null,
        },
        doc_sync_cursors: { data: [], error: null },
        daily_effort: { data: null, error: null },
        garden_active: { data: null, error: null },
        user_reading_progress: { data: null, error: null },
      });

      const res = await loadOrBootstrapCloudState(cloud, "user-1", makeBaseState());
      expect(res.statePatch.settings?.pinnedStudyCards).toEqual({
        "ALL:all:stream": "cloud-authoritative-card",
      });
      expect(readLocalPinnedStudyCards()?.cards).toEqual({
        "ALL:all:stream": "cloud-authoritative-card",
      });
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it("rejects MyMemory untranslated echoes after UTF-8 byte truncation and semicolon normalization", async () => {
    vi.spyOn(globalThis, "fetch").mockImplementation(async (input) => {
      const url = new URL(typeof input === "string" ? input : input.toString());
      if (url.hostname === "api.mymemory.translated.net") {
        // Echo back exact q parameter as MyMemory does when unable to translate
        const q = url.searchParams.get("q") ?? "";
        return new Response(
          JSON.stringify({
            responseStatus: 200,
            quotaFinished: false,
            responseData: { translatedText: q },
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        );
      }
      return new Response("{}", { status: 404 });
    });

    // 1. >480 UTF-8 bytes Japanese highlight (200 chars = 600 bytes -> truncated to 160 chars)
    const longJp = "あ".repeat(200);
    const jpReq = new Request("http://localhost/api/read/lookup-word", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ word: longJp, language: "JP", uiLocale: "en" }),
    });
    const jpRes = await lookupWordPost(jpReq);
    expect(jpRes.status).toBe(404);

    // 2. French highlight containing a semicolon (normalized to comma in translatedText)
    const semiFr = "il pleut ; rentrons vite";
    const frReq = new Request("http://localhost/api/read/lookup-word", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ word: semiFr, language: "FR", uiLocale: "pt" }),
    });
    const frRes = await lookupWordPost(frReq);
    expect(frRes.status).toBe(404);
  });

  it("extracts plain PostgREST error messages in daily-backup cron and localizes empty PT alert fallback", async () => {
    vi.stubEnv("CRON_SECRET", "test-secret");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://example.supabase.co");
    vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "service-role");
    vi.stubEnv("ADMIN_EMAILS", "admin@example.com");

    const basePtTables = {
      user_settings: {
        data: {
          theme: "dark",
          ui_locale: "pt",
          show_all_lang: true,
          auto_guided_kanji: false,
          auto_play_audio: false,
          trip_mode_started_at: null,
          essay_credits: 2,
          essay_next_credit_at: "2026-12-22T00:00:00.000Z",
        },
        error: null,
      },
      daily_effort: { data: null, error: null },
      garden_active: { data: null, error: null },
      user_reading_progress: { data: null, error: null },
    };

    const fakeAdminQuery = makeQueryMock(basePtTables, (table) => {
      if (table === "daily_backups") {
        // Plain PostgREST error object (not instanceof Error)
        return { error: { message: "disk quota exceeded", code: "53100" } };
      }
      return { error: null };
    });
    const fakeAdmin = {
      from: fakeAdminQuery.from,
      auth: {
        admin: {
          listUsers: vi.fn().mockResolvedValue({
            data: { users: [{ id: "user-pt", email: "admin@example.com" }] },
            error: null,
          }),
        },
      },
    };
    createClientMock.mockReturnValue(fakeAdmin);

    const req = new Request("http://localhost/api/cron/daily-backup?email=1", {
      headers: { Authorization: "Bearer test-secret" },
    });
    const res = await dailyBackupGet(req);
    expect(res.status).toBe(500);
    const body = (await res.json()) as { errors?: Array<{ error: string }> };
    expect(body.errors?.[0]?.error).toBe("disk quota exceeded");
    expect(sendFailureAlertMock).toHaveBeenCalledWith(
      expect.objectContaining({
        isPt: true,
        reason: "disk quota exceeded",
      })
    );

    // Also verify empty non-Error fallback localizes to PT instead of "Unknown backup error"
    sendFailureAlertMock.mockClear();
    const fakeAdminEmptyQuery = makeQueryMock(basePtTables, (table) => {
      if (table === "daily_backups") {
        return { error: { code: "XX000" } };
      }
      return { error: null };
    });
    const fakeAdminEmptyErr = {
      from: fakeAdminEmptyQuery.from,
      auth: {
        admin: {
          listUsers: vi.fn().mockResolvedValue({
            data: { users: [{ id: "user-pt", email: "admin@example.com" }] },
            error: null,
          }),
        },
      },
    };
    createClientMock.mockReturnValue(fakeAdminEmptyErr);

    const res2 = await dailyBackupGet(req);
    expect(res2.status).toBe(500);
    expect(sendFailureAlertMock).toHaveBeenCalledWith(
      expect.objectContaining({
        isPt: true,
        reason: "Erro desconhecido no backup",
      })
    );
  });
});
