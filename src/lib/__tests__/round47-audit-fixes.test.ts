import { EventEmitter } from "node:events";
import { Readable } from "node:stream";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Card } from "ts-fsrs";
import { State } from "ts-fsrs";
import { buildListenSession, resolveListenSessionOptions } from "@/components/study/ListenCard";
import {
  applySavedForLaterDelta,
  applySkippedStudyCardsDelta,
  encodeSavedForLaterForDb,
  sanitizeStudyStreamLock,
} from "@/lib/saved-for-later";
import { hydrateCard, sanitizeWeakSpotMemory } from "@/lib/fsrs";
import { encodeDefiLessonsForDb, sanitizeDefiLessonIndexMap } from "@/lib/defi-lessons";
import { extractArticleFromHtml } from "@/lib/article-extract";
import { lookupCurriculumSyllabus } from "@/lib/ai/curriculum-syllabus";
import { resolveVocabSpeechText } from "@/lib/audio/tts";
import { buildReadingWordLookup, tokenizeTextWithGlossary } from "@/lib/reading-helpers";
import { sanitizeOrchardState } from "@/lib/orchard";
import { sanitizeBirthdayMonthDay } from "@/lib/birthday";
import type { ListenPayload, StudyItem } from "@/types/nook";

const {
  mockDnsLookup,
  mockHttpsRequest,
  mockCreateSupabaseServerClient,
  mockRequireAllowedAiUser,
  mockIsOpenRouterConfigured,
  mockExtractDocItemsFromBlocks,
  mockIsGoogleServiceAccountConfigured,
  mockFetchGoogleServiceAccountAccessToken,
} = vi.hoisted(() => ({
  mockDnsLookup: vi.fn(),
  mockHttpsRequest: vi.fn(),
  mockCreateSupabaseServerClient: vi.fn(),
  mockRequireAllowedAiUser: vi.fn(),
  mockIsOpenRouterConfigured: vi.fn(() => true),
  mockExtractDocItemsFromBlocks: vi.fn(),
  mockIsGoogleServiceAccountConfigured: vi.fn(() => false),
  mockFetchGoogleServiceAccountAccessToken: vi.fn(),
}));

vi.mock("node:dns/promises", () => ({
  lookup: mockDnsLookup,
}));

vi.mock("node:https", () => ({
  default: { request: mockHttpsRequest },
  request: mockHttpsRequest,
}));

vi.mock("@/lib/supabase/server", () => ({
  createSupabaseServerClient: mockCreateSupabaseServerClient,
}));

vi.mock("@/lib/supabase/ai-auth", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/supabase/ai-auth")>();
  return {
    ...actual,
    requireAllowedAiUser: mockRequireAllowedAiUser,
  };
});

vi.mock("@/lib/ai/openrouter", () => ({
  isOpenRouterConfigured: mockIsOpenRouterConfigured,
  extractDocItemsFromBlocks: mockExtractDocItemsFromBlocks,
}));

vi.mock("@/lib/google-service-account", () => ({
  GOOGLE_DOCS_READONLY_SCOPE: "https://www.googleapis.com/auth/documents.readonly",
  isGoogleServiceAccountConfigured: mockIsGoogleServiceAccountConfigured,
  fetchGoogleServiceAccountAccessToken: mockFetchGoogleServiceAccountAccessToken,
}));

import { POST as readExtractPost } from "@/app/api/read/extract/route";
import { POST as syncDocsPost } from "@/app/api/sync/docs/route";
import { runDocsSyncForUser } from "@/lib/doc-sync-runner";

const originalFetch = globalThis.fetch;

afterEach(() => {
  vi.restoreAllMocks();
  globalThis.fetch = originalFetch;
  mockDnsLookup.mockReset();
  mockHttpsRequest.mockReset();
  mockCreateSupabaseServerClient.mockReset();
  mockRequireAllowedAiUser.mockReset();
  mockIsOpenRouterConfigured.mockReset();
  mockIsOpenRouterConfigured.mockReturnValue(true);
  mockExtractDocItemsFromBlocks.mockReset();
  mockIsGoogleServiceAccountConfigured.mockReset();
  mockIsGoogleServiceAccountConfigured.mockReturnValue(false);
  mockFetchGoogleServiceAccountAccessToken.mockReset();
});

function makeDocSyncSupabaseMock(initialCursors: Array<Record<string, unknown>> = []) {
  const upsertedCursors: Array<Record<string, unknown>> = [];
  const supabase = {
    auth: {
      getSession: async () => ({ data: { session: { provider_token: "oauth-token" } } }),
    },
    from: (table: string) => {
      if (table === "doc_sync_cursors") {
        return {
          select: () => ({
            eq: async () => ({ data: initialCursors, error: null }),
          }),
          upsert: async (row: Record<string, unknown>) => {
            upsertedCursors.push(row);
            return { error: null };
          },
        };
      }
      return {
        select: () => ({
          eq: async () => ({ data: [], error: null }),
        }),
      };
    },
  } as unknown as SupabaseClient;
  return { supabase, upsertedCursors };
}

function makeGoogleDocResponse(paragraphs: string[]) {
  return new Response(
    JSON.stringify({
      body: {
        content: paragraphs.map((text) => ({
          paragraph: { elements: [{ textRun: { content: `${text}\n\n` } }] },
        })),
      },
    }),
    { status: 200, headers: { "Content-Type": "application/json" } }
  );
}

describe("Round 47 - Track 1 ListenCard payload hardening", () => {
  it("safely handles non-array variants and partial variant entries without throwing", () => {
    expect(buildListenSession({} as ListenPayload)).toBeNull();
    expect(buildListenSession({ variants: "bad" } as unknown as ListenPayload)).toBeNull();
    expect(buildListenSession({ variants: [null] } as unknown as ListenPayload)).toBeNull();

    const partialPayload = {
      variants: [
        {
          question: "Q",
          correctAnswer: "Yes",
          distractors: "not-an-array",
          audioText: 123,
        },
      ],
    } as unknown as ListenPayload;
    const session = buildListenSession(partialPayload, 0, () => 0);
    expect(session).not.toBeNull();
    expect(session?.variant.audioText).toBe("");
    expect(session?.options).toEqual([{ text: "Yes", correct: true }]);
    expect(resolveListenSessionOptions(session!, {} as ListenPayload)).toEqual([
      { text: "Yes", correct: true },
    ]);
  });
});

describe("Round 47 - Track 2 Study Logic & FSRS sanitization", () => {
  it("rejects invalid dates/IDs in applySavedForLaterDelta and sanitizes encodeSavedForLaterForDb", () => {
    const cloud = { date: "2026-12-18", ids: ["card-1", "card-2"] };
    expect(applySavedForLaterDelta(cloud, { date: "not-a-date", remove: "card-1" })).toEqual(cloud);
    expect(applySavedForLaterDelta(cloud, { date: "2026-12-18", add: "   " })).toEqual(cloud);

    const encoded = encodeSavedForLaterForDb({ date: "not-a-date", ids: ["   "] });
    expect(encoded.date).toBeUndefined();
    expect(encoded.ids).toBeUndefined();
  });

  it("prevents invalid skip upserts from coercing booleans or wiping valid cloud entries", () => {
    const cloud = { "card-1": { until: 5000, studyDate: "2026-12-18" } };
    const result = applySkippedStudyCardsDelta(cloud, {
      upsert: {
        "card-1": {
          until: "bad" as unknown as number,
          studyDate: ["2026-12-18"] as unknown as string,
        },
        "card-2": {
          until: true as unknown as number,
          studyDate: "2026-12-18",
          lockedForDay: "false" as unknown as boolean,
        },
      },
    });
    expect(result).toEqual(cloud);
  });

  it("rejects null/boolean dates, boolean counters, arrays, and untrusted raw keys in hydrateCard and sanitizeWeakSpotMemory", () => {
    const before = Date.now();
    const hydrated = hydrateCard({
      due: null,
      last_review: true,
      state: true,
      reps: true,
      lapses: true,
      scheduled_days: true,
      learning_steps: true,
      stability: true,
      difficulty: true,
      extraInjected: "evil",
    } as unknown as Card);
    expect(hydrated.due.getTime()).toBeGreaterThanOrEqual(before - 1000);
    expect(hydrated.last_review).toBeUndefined();
    expect(hydrated.state).toBe(State.New);
    expect(hydrated.reps).toBe(0);
    expect(hydrated.lapses).toBe(0);
    expect(hydrated.stability).toBe(0);
    expect(hydrated.difficulty).toBe(0);
    expect("extraInjected" in hydrated).toBe(false);

    const arrHydrated = hydrateCard([] as unknown as Card);
    expect(arrHydrated.state).toBe(State.New);

    const ws = sanitizeWeakSpotMemory({
      active: true,
      recurring: false,
      missCount: Infinity,
      entryCount: true,
      rightStreak: "3",
    });
    expect(ws).toEqual({
      active: true,
      recurring: false,
      missCount: 0,
      entryCount: 0,
      rightStreak: 0,
      enteredAt: null,
    });
  });

  it("floors fractional stream lock timestamps before checking positivity and trims Defi lesson keys", () => {
    expect(sanitizeStudyStreamLock({ date: "2026-12-18", ALL: 0.5 })).toBeUndefined();
    expect(sanitizeStudyStreamLock({ date: "2026-12-18", ALL: 1.9 })).toEqual({
      date: "2026-12-18",
      ALL: 1,
    });

    expect(
      sanitizeDefiLessonIndexMap({
        " defi-3-5 ": [0],
        "": [1],
        "   ": [2],
        " __proto__ ": [0],
      })
    ).toEqual({ "defi-3-5": [0] });

    expect(
      encodeDefiLessonsForDb(
        { " defi-3-5 ": [1, 0, -2, 1], "   ": [0] },
        { " __proto__ ": [0], " defi-3-6 ": [2] }
      )
    ).toEqual({
      "defi-3-5": [0, 1],
      __sprint: { "defi-3-6": [2] },
    });
  });
});

describe("Round 47 - Tracks 4 & 5 Google Docs batched sync runner and API route", () => {
  it("does not emit hasMore: true when wave 0 fails with zero persisted progress", async () => {
    const { supabase } = makeDocSyncSupabaseMock();
    // 70 unique JP blocks -> 6 chunks -> 2 waves (5 + 1)
    const blocks = Array.from({ length: 70 }, (_, i) => `ブロック${i}の内容です。`);
    let now = 1_000_000;
    vi.spyOn(Date, "now").mockImplementation(() => now);
    globalThis.fetch = vi.fn(async () => makeGoogleDocResponse(blocks)) as unknown as typeof fetch;
    mockExtractDocItemsFromBlocks.mockImplementation(async () => {
      now += 10_000;
      throw new Error("OpenRouter 30s timeout");
    });

    const outcome = await runDocsSyncForUser({
      supabase,
      userId: "u1",
      accessToken: "tok",
      docIds: { jp_teacher: "doc-jp-1" },
      timeBudgetMs: 32_000,
    });
    expect(outcome.ok).toBe(true);
    if (!outcome.ok) return;
    expect(outcome.hasMore).toBeUndefined();
    expect(outcome.remainingUnprocessedBlocks).toBe(0);
    expect(outcome.failedExtractions).toBe(1);
  });

  it("defers doc 2 before wave 0 when timeBudgetMs elapses during doc 2 fetch after persisting doc 1", async () => {
    const { supabase } = makeDocSyncSupabaseMock();
    let now = 1_000_000;
    vi.spyOn(Date, "now").mockImplementation(() => now);
    let fetchCount = 0;
    globalThis.fetch = vi.fn(async () => {
      fetchCount += 1;
      if (fetchCount === 1) {
        now += 31_000;
        return makeGoogleDocResponse(["りんご — apple"]);
      }
      now += 5_000;
      return makeGoogleDocResponse(["みかん — mandarin"]);
    }) as unknown as typeof fetch;
    mockExtractDocItemsFromBlocks.mockResolvedValue([]);

    const outcome = await runDocsSyncForUser({
      supabase,
      userId: "u1",
      accessToken: "tok",
      docIds: { jp_teacher: "doc-1", jp_personal: "doc-2" },
      timeBudgetMs: 32_000,
    });
    expect(outcome.ok).toBe(true);
    if (!outcome.ok) return;
    expect(outcome.fullyPersistedDocIds).toEqual(["doc-1"]);
    expect(outcome.hasMore).toBe(true);
    expect(outcome.docsChecked).toBe(1);
    expect(mockExtractDocItemsFromBlocks).toHaveBeenCalledTimes(1);
  });

  it("uses next-sync retry guidance instead of Re-sync from scratch after batched reset continuation failure", async () => {
    const { supabase } = makeDocSyncSupabaseMock([
      {
        doc_id: "doc-reset-1",
        doc_kind: "jp_teacher",
        synced_block_hashes: { hashes: [], items: [] },
        last_synced_at: null,
      },
    ]);
    const blocks = Array.from({ length: 24 }, (_, i) => `単語${i} — word ${i}`);
    globalThis.fetch = vi.fn(async () => makeGoogleDocResponse(blocks)) as unknown as typeof fetch;
    let call = 0;
    mockExtractDocItemsFromBlocks.mockImplementation(async () => {
      call += 1;
      if (call === 1) return [] as StudyItem[];
      throw new Error("transient chunk failure");
    });

    const outcome = await runDocsSyncForUser({
      supabase,
      userId: "u1",
      accessToken: "tok",
      docIds: { jp_teacher: "doc-reset-1" },
      reset: true,
      skipResetDocIds: ["doc-reset-1"],
      uiLocale: "en",
    });
    expect(outcome.ok).toBe(true);
    if (!outcome.ok) return;
    expect(outcome.message).toContain("will retry on next sync");
    expect(outcome.message).not.toContain("kept existing cards");
  });

  it("preserves firstOutcome.fullyPersistedDocIds across Service Account fallback in /api/sync/docs and returns 502 on zero-progress failure", async () => {
    const prevAdmin = process.env.ADMIN_EMAILS;
    const prevAllowed = process.env.ALLOWED_AI_EMAILS;
    process.env.ADMIN_EMAILS = "admin@example.com";
    process.env.ALLOWED_AI_EMAILS = "admin@example.com";
    process.env.GOOGLE_DOC_FR_TEACHER_ID = "doc-sa-1";
    process.env.GOOGLE_DOC_JP_TEACHER_ID = "doc-sa-2";
    try {
      const { supabase } = makeDocSyncSupabaseMock();
      mockCreateSupabaseServerClient.mockResolvedValue(supabase);
      mockRequireAllowedAiUser.mockResolvedValue({
        allowed: true,
        isAdmin: true,
        userId: "admin-1",
        email: "admin@example.com",
      });
      mockIsGoogleServiceAccountConfigured.mockReturnValue(true);
      mockFetchGoogleServiceAccountAccessToken.mockResolvedValue("sa-token");

      let now = 2_000_000;
      vi.spyOn(Date, "now").mockImplementation(() => now);

      // OAuth succeeds on doc-sa-1 (fr_teacher), gets 401 on doc-sa-2 (jp_teacher); SA fallback checkpoints doc-sa-2 on wave 1
      const jpBlocks = Array.from({ length: 70 }, (_, i) => `ブロック${i}のノート`);
      globalThis.fetch = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
        const url = String(input);
        const authHeader = (init?.headers as Record<string, string> | undefined)?.Authorization;
        if (url.includes("doc-sa-1")) {
          return makeGoogleDocResponse(["12/11\nNote de cours"]);
        }
        if (authHeader === "Bearer oauth-token") {
          return new Response("Unauthorized", { status: 401 });
        }
        return makeGoogleDocResponse(jpBlocks);
      }) as unknown as typeof fetch;

      let extractCalls = 0;
      mockExtractDocItemsFromBlocks.mockImplementation(async () => {
        extractCalls += 1;
        if (extractCalls > 1) {
          now += 8_000;
        }
        return [];
      });

      const res = await syncDocsPost(
        new Request("http://localhost/api/sync/docs", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ reset: true, uiLocale: "en" }),
        })
      );
      expect(res.status).toBe(200);
      const data = (await res.json()) as {
        hasMore?: boolean;
        fullyPersistedDocIds?: string[];
        partiallyPersistedDocIds?: string[];
      };
      expect(data.hasMore).toBe(true);
      expect(data.fullyPersistedDocIds).toEqual(["doc-sa-1"]);
      expect(data.partiallyPersistedDocIds).toEqual(["doc-sa-2"]);

      // Zero-progress failed batch should return HTTP 502 instead of HTTP 200 hasMore loop
      mockIsGoogleServiceAccountConfigured.mockReturnValue(false);
      globalThis.fetch = vi.fn(async () => {
        now += 20_000;
        throw new Error("timeout");
      }) as unknown as typeof fetch;

      const failRes = await syncDocsPost(
        new Request("http://localhost/api/sync/docs", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ uiLocale: "en" }),
        })
      );
      expect(failRes.status).toBe(502);
    } finally {
      if (prevAdmin === undefined) delete process.env.ADMIN_EMAILS;
      else process.env.ADMIN_EMAILS = prevAdmin;
      if (prevAllowed === undefined) delete process.env.ALLOWED_AI_EMAILS;
      else process.env.ALLOWED_AI_EMAILS = prevAllowed;
      delete process.env.GOOGLE_DOC_JP_TEACHER_ID;
      delete process.env.GOOGLE_DOC_FR_TEACHER_ID;
    }
  });
});

describe("Round 47 - Track 5 Article extraction & charset sniffing", () => {
  it("ignores <!-- and <script> inside attributes, handles > inside inline tag attributes, and skips blank og:title", () => {
    const html = `<!doctype html><html><head>
      <meta name="note" content="<!--">
      <meta property="og:title" content="   ">
      <meta name="twitter:title" content="Actual Twitter Title">
    </head><body>
      <div data-hint="Use <script> carefully">
        <article>
          <h1><span data-crumb="Home > News">実際の記事タイトル</span></h1>
          <p>詳しくは<a href="/guide" title="From N4 -> N3">こちらのガイド</a>を読んでみてください。日本語の勉強が楽しくなります。</p>
        </article>
      </div>
      <script>footer();</script>
    </body></html>`;

    const extracted = extractArticleFromHtml(html, "https://example.com/jp");
    expect(extracted.title).toBe("Actual Twitter Title");
    expect(extracted.paragraphs).toEqual([
      "詳しくは こちらのガイド を読んでみてください。日本語の勉強が楽しくなります。",
    ]);
  });

  it("ignores commented-out <meta charset='utf-8'> before active ISO-8859-1 declaration in /api/read/extract", async () => {
    mockCreateSupabaseServerClient.mockResolvedValue({
      auth: { getUser: async () => ({ data: { user: { id: "user-extract-r47" } } }) },
    });
    mockDnsLookup.mockResolvedValue([{ address: "93.184.216.34", family: 4 }]);

    const latin1Html = `<!doctype html><html><head><!-- <meta charset="utf-8"> --><meta name="x"charset="ISO-8859-1"><title>Café d'été</title></head><body><article><p>Voici une longue phrase française avec des accents comme été, café, élève et forêt.</p></article></body></html>`;
    const latin1Buf = Buffer.from(latin1Html, "latin1");

    mockHttpsRequest.mockImplementation(
      (
        _opts: unknown,
        cb: (
          res: Readable & {
            statusCode: number;
            headers: Record<string, string>;
          }
        ) => void
      ) =>
        Object.assign(new EventEmitter(), {
          end: () => {
            cb(
              Object.assign(Readable.from([latin1Buf]), {
                statusCode: 200,
                headers: { "content-type": "text/html" },
              })
            );
          },
          destroy: () => {},
        })
    );

    const res = await readExtractPost(
      new Request("http://localhost/api/read/extract", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: "https://example.com/commented-charset" }),
      })
    );
    expect(res.status).toBe(200);
    const body = (await res.json()) as { title?: string; paragraphs?: string[] };
    expect(body.title).toBe("Café d'été");
    expect(body.paragraphs?.[0]).toContain("été, café, élève et forêt");
  });
});

describe("Round 47 - Track 6 Curriculum syllabus & TTS", () => {
  it("uses word boundaries for short alphanumeric queries in lookupCurriculumSyllabus", () => {
    const siResult = lookupCurriculumSyllabus({ language: "FR", query: "si" });
    expect(siResult).toContain("Défi 2 U5");
    expect(siResult).toContain("Défi 3 U3");

    const enResult = lookupCurriculumSyllabus({ language: "FR", query: "en" });
    expect(enResult).toContain("Défi 2 U8");

    const deResult = lookupCurriculumSyllabus({ language: "JP", query: "de" });
    expect(deResult).toContain("MNN L6");

    const baResult = lookupCurriculumSyllabus({ language: "JP", query: "ba" });
    expect(baResult.indexOf("MNN L35")).toBeGreaterThanOrEqual(0);
  });

  it("preserves optional bracketed JP phrase components in resolveVocabSpeechText while stripping inline kanji furigana", () => {
    expect(resolveVocabSpeechText("[お]国", "[お]くに", "JP")).toBe("おくに");
    expect(resolveVocabSpeechText("じゃ、また [あした]。", "じゃ、また [あした]。", "JP")).toBe(
      "じゃ、また あした。"
    );
    expect(
      resolveVocabSpeechText("[どうぞ] よろしく [お願いします]。", "[どうぞ] よろしく [おねがいします]。", "JP")
    ).toBe("どうぞ よろしく おねがいします。");
    expect(resolveVocabSpeechText("話[はな]している", undefined, "JP")).toBe("話[はな]している");
  });
});

describe("Round 47 - Track 7 Reading helpers FR verbs/adjectives & JP compound aux", () => {
  it("matches luire -> luisaient, singulier -> singuliers/singulière, blocks irregular verb noun homographs, and matches ともりだしました", () => {
    const frLookup = buildReadingWordLookup({
      language: "FR",
      glossary: [
        { word: "luire", meaning: "to gleam, glow" },
        { word: "nuire", meaning: "to harm" },
        { word: "singulier", meaning: "unusual, singular, eccentric" },
        { word: "sortir", meaning: "to go out" },
        { word: "voir", meaning: "to see" },
        { word: "faire", meaning: "to do, make" },
        { word: "courir", meaning: "to run" },
        { word: "prendre", meaning: "to take" },
        { word: "partir", meaning: "to leave" },
      ],
      allItems: [],
    });

    const luisaientHits = tokenizeTextWithGlossary(
      "avec deux yeux qui luisaient : c’était le loup.",
      "FR",
      frLookup
    )
      .filter((s) => s.entry)
      .map((s) => [s.text, s.entry?.word]);
    expect(luisaientHits).toContainEqual(["luisaient", "luire"]);

    const nuitHits = tokenizeTextWithGlossary("Pendant la nuit calme.", "FR", frLookup)
      .filter((s) => s.entry)
      .map((s) => [s.text, s.entry?.word]);
    expect(nuitHits).toEqual([]);

    const singulierHits = tokenizeTextWithGlossary(
      "des membres les plus singuliers et une idée singulière",
      "FR",
      frLookup
    )
      .filter((s) => s.entry)
      .map((s) => [s.text, s.entry?.word]);
    expect(singulierHits).toEqual([
      ["singuliers", "singulier"],
      ["singulière", "singulier"],
    ]);

    const nounHomographHits = tokenizeTextWithGlossary(
      "Elle cherche la sortie et la vue sur la mer. C’est un fait connu pendant le cours. Une prise dans la partie nord.",
      "FR",
      frLookup
    )
      .filter((s) => s.entry)
      .map((s) => [s.text, s.entry?.word]);
    expect(nounHomographHits).toEqual([]);

    const jpLookup = buildReadingWordLookup({
      language: "JP",
      glossary: [{ word: "ともる", meaning: "to be lit" }],
      allItems: [],
    });
    const dashiHits = tokenizeTextWithGlossary("明かりがともりだしました。", "JP", jpLookup)
      .filter((s) => s.entry)
      .map((s) => [s.text, s.entry?.word]);
    expect(dashiHits).toContainEqual(["ともり", "ともる"]);
  });
});

describe("Round 47 - Track 8 Orchard & Birthday sanitization", () => {
  it("rejects boolean/array coercion in sanitizeOrchardState and sanitizeBirthdayMonthDay", () => {
    const orchard = sanitizeOrchardState({
      active: {
        PT: { speciesId: "jabuticaba", language: "PT", stage: true, effortInStage: [2] },
      },
      harvests: [],
    });
    expect(orchard.active.PT?.stage).toBe(0);
    expect(orchard.active.PT?.effortInStage).toBe(0);

    expect(sanitizeBirthdayMonthDay(true, true)).toBeNull();
    expect(sanitizeBirthdayMonthDay([1], [1])).toBeNull();
    expect(sanitizeBirthdayMonthDay("2", "29")).toEqual({ month: 2, day: 29 });
    expect(sanitizeBirthdayMonthDay(12, 18)).toEqual({ month: 12, day: 18 });
  });
});
