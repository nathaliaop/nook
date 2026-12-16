import { afterEach, describe, expect, it, vi } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";
import { createBackupPayload, parseBackupPayload } from "@/lib/backup";
import { saveDailyBackupSnapshot } from "@/lib/storage/daily-backups";
import { decodeHtmlEntities } from "@/lib/article-extract";
import { lookupEnglishWiktionary } from "@/lib/koreader-enrich";
import { resolveVocabSpeechText } from "@/lib/audio/tts";
import { syncRestoredBackupToCloud } from "@/lib/supabase/sync";
import { GET as creditsGet } from "@/app/api/ai/credits/route";
import { POST as syncDocsPost } from "@/app/api/sync/docs/route";
import type { NookStoreState } from "@/types/nook";

vi.mock("next/server", async (importOriginal) => {
  const actual = await importOriginal<typeof import("next/server")>();
  return {
    ...actual,
    connection: vi.fn().mockResolvedValue(undefined),
  };
});

const requireAllowedAiUserMock = vi.fn();
vi.mock("@/lib/supabase/ai-auth", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/supabase/ai-auth")>();
  return {
    ...actual,
    requireAllowedAiUser: (...args: unknown[]) => requireAllowedAiUserMock(...args),
  };
});

const loadCreditsMock = vi.fn();
vi.mock("@/lib/ai/credits", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/ai/credits")>();
  return {
    ...actual,
    loadAdminAiCreditsSnapshot: (...args: unknown[]) => loadCreditsMock(...args),
  };
});

const createServerSupabaseMock = vi.fn();
vi.mock("@/lib/supabase/server", () => ({
  createSupabaseServerClient: (...args: unknown[]) => createServerSupabaseMock(...args),
}));

const runDocsSyncForUserMock = vi.fn();
vi.mock("@/lib/doc-sync-runner", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/doc-sync-runner")>();
  return {
    ...actual,
    getConfiguredDocIdsForUser: () => ({ jp_teacher: "doc-jp-1" }),
    runDocsSyncForUser: (...args: unknown[]) => runDocsSyncForUserMock(...args),
  };
});

vi.mock("@/lib/google-service-account", () => ({
  GOOGLE_DOCS_READONLY_SCOPE: "https://www.googleapis.com/auth/documents.readonly",
  isGoogleServiceAccountConfigured: () => false,
  fetchGoogleServiceAccountAccessToken: vi.fn(),
}));

function makeBaseState(): NookStoreState {
  return {
    unitStates: { "mnn-33": "sprint", "kana-h1": "locked" },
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
    compositions: [
      {
        id: "essay-1",
        language: "FR",
        prompt: "Un voyage mémorable",
        essayText: "Je suis parti tôt.",
        grading: { score: 90, summary: "", corrections: [], praise: "" } as never,
        createdAt: "2026-12-16T10:00:00.000Z",
      },
      {
        id: "chat-1",
        language: "JP",
        prompt: "[Chat] Café ordering",
        essayText: "You: こんにちは",
        grading: { score: 80, summary: "", corrections: [], praise: "" } as never,
        createdAt: "2026-12-16T11:00:00.000Z",
      },
    ],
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

describe("Round 13 Batch A: essayCount chat exclusion, HTML entities, Wiktionary case fallback, FK 23503 unit upsert, sync-docs 502, PT credits allowlist, and JP TTS", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllEnvs();
    requireAllowedAiUserMock.mockReset();
    loadCreditsMock.mockReset();
    createServerSupabaseMock.mockReset();
    runDocsSyncForUserMock.mockReset();
  });

  it("excludes [Chat] entries from essayCount in parseBackupPayload and saveDailyBackupSnapshot", async () => {
    const state = makeBaseState();
    const payload = createBackupPayload(state, new Date("2026-12-16T12:00:00.000Z"));
    const parsed = parseBackupPayload(JSON.stringify(payload), makeBaseState());
    expect(parsed.ok).toBe(true);
    if (parsed.ok) {
      expect(parsed.summary.essayCount).toBe(1);
    }

    const saved = await saveDailyBackupSnapshot(state, undefined, new Date("2026-12-16T12:00:00.000Z"), "user-1");
    expect(saved?.summary.essayCount).toBe(1);
  });

  it("preserves case for uppercase French/Portuguese HTML entities in decodeHtmlEntities", () => {
    expect(
      decodeHtmlEntities("\u0026Eacute;tats-Unis : \u0026Agrave; Paris, l'\u0026OElig;uvre et \u0026Ccedil;a (\u0026Atilde;)")
    ).toBe("États-Unis : À Paris, l'Œuvre et Ça (Ã)");
    expect(decodeHtmlEntities("A \u0026AMP; B\u0026NBSP;C")).toBe("A \u0026 B C");
  });

  it("retries lowercase titles and decodes HTML entities in lookupEnglishWiktionary", async () => {
    const seenUrls: string[] = [];
    const fetchMock = vi.fn(async (input: string | URL | Request) => {
      const url = String(input);
      seenUrls.push(url);
      if (url.endsWith("/Cependant")) {
        return new Response("Not Found", { status: 404 });
      }
      return new Response(
        JSON.stringify({
          fr: [
            {
              partOfSpeech: "Adverb",
              definitions: [
                {
                  definition:
                    "<i>however</i>, nevertheless; someone\u0026#39;s \u0026Eacute;tat \u0026amp; view",
                },
              ],
            },
          ],
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      );
    }) as unknown as typeof fetch;

    const result = await lookupEnglishWiktionary("Cependant", "fr", fetchMock);
    expect(seenUrls).toHaveLength(2);
    expect(seenUrls[0]).toContain("/Cependant");
    expect(seenUrls[1]).toContain("/cependant");
    expect(result?.definition).toBe("however , nevertheless; someone's État \u0026 view");
  });

  it("falls back to row-by-row user_unit_states upsert on Postgres FK 23503 during backup restore", async () => {
    const persistedUnits: string[] = [];
    const supabase = {
      from: (table: string) => {
        const chain = {
          select: () => chain,
          eq: () => chain,
          in: () => Promise.resolve({ error: null }),
          order: () => chain,
          range: () => Promise.resolve({ data: [], error: null }),
          delete: () => chain,
          upsert: (payload: unknown) => {
            if (table === "user_unit_states") {
              if (Array.isArray(payload)) {
                return Promise.resolve({ error: { code: "23503", message: "FK violation" } });
              }
              const row = payload as { unit_id: string };
              if (row.unit_id.startsWith("kana-")) {
                return Promise.resolve({ error: { code: "23503", message: "FK violation" } });
              }
              persistedUnits.push(row.unit_id);
              return Promise.resolve({ error: null });
            }
            return Promise.resolve({ error: null });
          },
        };
        return chain;
      },
    } as unknown as SupabaseClient;

    await expect(
      syncRestoredBackupToCloud(supabase, "user-1", {
        ...makeBaseState(),
        compositions: [],
      })
    ).resolves.toEqual({ remappedBloomIds: {}, remappedCompositionIds: {} });
    expect(persistedUnits).toEqual(["mnn-33"]);
  });

  it("returns HTTP 502 from /api/sync/docs when every configured doc fails extraction with 0 new items", async () => {
    vi.stubEnv("GOOGLE_DOC_ID_JP_TEACHER", "doc-jp-1");
    requireAllowedAiUserMock.mockResolvedValue({
      allowed: true,
      userId: "user-1",
      email: "admin@example.com",
      isAdmin: true,
    });
    createServerSupabaseMock.mockResolvedValue({
      auth: {
        getSession: vi.fn().mockResolvedValue({
          data: { session: { provider_token: "oauth-token" } },
        }),
      },
    });
    runDocsSyncForUserMock.mockResolvedValue({
      ok: true,
      syncedAt: "2026-12-16T12:00:00.000Z",
      docsChecked: 0,
      allSavedDocItems: [],
      newlyAddedCount: 0,
      remainingUnprocessedBlocks: 0,
      failedExtractions: 1,
      message: "Checked 0 Google Docs",
    });

    const req = new Request("https://nook.example/api/sync/docs", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ uiLocale: "pt" }),
    });
    const res = await syncDocsPost(req);
    const json = (await res.json()) as { error: string };
    expect(res.status).toBe(502);
    expect(json.error).toContain("Não foi possível sincronizar");
  });

  it("suppresses raw English errors mentioning openrouter.ai or JSON in PT mode on /api/ai/credits", async () => {
    requireAllowedAiUserMock.mockResolvedValue({
      allowed: true,
      userId: "user-1",
      email: "admin@example.com",
      isAdmin: true,
    });
    loadCreditsMock.mockRejectedValue(
      new Error("getaddrinfo ENOTFOUND openrouter.ai while parsing JSON")
    );

    const res = await creditsGet(
      new Request("https://nook.example/api/ai/credits?uiLocale=pt")
    );
    const json = (await res.json()) as { error: string };
    expect(res.status).toBe(502);
    expect(json.error).toBe("Não foi possível carregar os créditos do OpenRouter agora.");

    loadCreditsMock.mockRejectedValue(
      new Error("Falha ao consultar a chave do OpenRouter (HTTP 503).")
    );
    const resPt = await creditsGet(
      new Request("https://nook.example/api/ai/credits?uiLocale=pt")
    );
    const jsonPt = (await resPt.json()) as { error: string };
    expect(resPt.status).toBe(502);
    expect(jsonPt.error).toBe("Falha ao consultar a chave do OpenRouter (HTTP 503).");
  });

  it("preserves both readings for non-slash multi-term JP cards and corner-bracket readings in resolveVocabSpeechText", () => {
    expect(resolveVocabSpeechText("涼しい・暖かい", "すずしい / あたたかい", "JP")).toBe(
      "すずしい、あたたかい"
    );
    expect(resolveVocabSpeechText("隅 と 角", "すみ / かど", "JP")).toBe("すみ、かど");
    expect(resolveVocabSpeechText("「七人の侍」", "「しちにんのさむらい」", "JP")).toBe(
      "「しちにんのさむらい」"
    );
    expect(resolveVocabSpeechText("毎月", "まいつき／まいげつ", "JP")).toBe("まいつき");
  });
});
