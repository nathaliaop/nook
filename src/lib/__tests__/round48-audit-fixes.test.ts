import { EventEmitter } from "node:events";
import { Readable } from "node:stream";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";
import { State } from "ts-fsrs";
import { buildListenSession, resolveListenSessionOptions } from "@/components/study/ListenCard";
import {
  getDefiSprintLessonIndices,
  getDefiVocabPrepLessonIndices,
  getUnlockedDefiLessonIndices,
} from "@/lib/defi-lessons";
import {
  createInitialReviewState,
  resolveCardEvaluationNowMs,
  sanitizeWeakSpotMemory,
} from "@/lib/fsrs";
import {
  addSavedForLaterId,
  getActiveSavedForLaterIds,
  PINNED_STUDY_CARDS_LOCAL_KEY,
  readLocalPinnedStudyCards,
  removeSavedForLaterId,
} from "@/lib/saved-for-later";
import { extractArticleFromHtml } from "@/lib/article-extract";
import { evaluateSpokenTranscript } from "@/lib/audio/speech";
import { lookupCurriculumSyllabus } from "@/lib/ai/curriculum-syllabus";
import { extractAskLessonPills } from "@/lib/ask-lesson-links";
import { buildReadingWordLookup, tokenizeTextWithGlossary } from "@/lib/reading-helpers";
import { sanitizeGardenWaitingQueue } from "@/lib/garden";
import {
  applyStudyCalendarDelta,
  recordStudyCalendarActivity,
  recordStudyCalendarDuration,
  recordStudyCalendarEffort,
} from "@/lib/study-calendar";
import { groupWeakSpots, summarizeWeakSpotLabels } from "@/lib/weak-spots-grouping";
import type { CurriculumUnit, ListenPayload, StudyItem } from "@/types/nook";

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

function makeGoogleDocResponse(blocks: string[]) {
  return new Response(
    JSON.stringify({
      body: {
        content: blocks.map((text, idx) => ({
          paragraph: {
            elements: [{ textRun: { content: idx < blocks.length - 1 ? `${text}\n\n` : `${text}\n` } }],
          },
        })),
      },
    }),
    { status: 200, headers: { "Content-Type": "application/json" } }
  );
}

function makeHttpsMock(statusCode: number, headers: Record<string, string>, bodyBytes: Buffer) {
  mockHttpsRequest.mockImplementation(
    (_opts: unknown, cb: (res: Readable & { statusCode?: number; headers: Record<string, string> }) => void) => {
      const req = new EventEmitter() as EventEmitter & {
        end: () => void;
        destroy: () => void;
      };
      req.destroy = vi.fn();
      req.end = () => {
        const res = Readable.from([bodyBytes]) as Readable & {
          statusCode?: number;
          headers: Record<string, string>;
        };
        res.statusCode = statusCode;
        res.headers = headers;
        cb(res);
      };
      return req;
    }
  );
}

describe("Round 48 audit fixes", () => {
  it("Track 1: ListenCard preserves original distractorIndex when preceding distractors are null/malformed", () => {
    const malformedPayload = {
      variants: [
        {
          audioText: "Bonjour",
          question: "What did they say?",
          correctAnswer: "Hello",
          distractors: [null, "Goodbye", "Thanks"],
          transcript: "Bonjour",
          english: "Hello",
        },
      ],
    } as unknown as ListenPayload;
    const session = buildListenSession(malformedPayload, 0, () => 0);
    expect(session).not.toBeNull();
    const livePayload: ListenPayload = {
      variants: [
        {
          audioText: "Bonjour",
          question: "O que disseram?",
          correctAnswer: "Olá",
          distractors: ["(unused slot 0)", "Tchau", "Obrigado"],
          transcript: "Bonjour",
          english: "Olá",
        },
      ],
    };
    const resolved = resolveListenSessionOptions(session!, livePayload);
    const texts = new Set(resolved.map((o) => o.text));
    expect(texts).toEqual(new Set(["Olá", "Tchau", "Obrigado"]));

    // Also safely falls back to session.options when live payload has invalid variants
    const brokenLive = {
      variants: [null],
    } as unknown as ListenPayload;
    const fallbackResolved = resolveListenSessionOptions(session!, brokenLive);
    expect(fallbackResolved).toEqual(session!.options);
  });

  it("Track 2: defi-lessons index getters guard malformed non-object/non-array maps", () => {
    const malformed = { "defi-3-1": "corrupted" } as unknown as Record<string, number[]>;
    expect(getUnlockedDefiLessonIndices("defi-3-1", "locked", malformed)).toEqual([]);
    // Legacy sprint without valid array falls back to all sub-lessons without throwing
    expect(
      getUnlockedDefiLessonIndices("defi-3-1", "sprint", malformed).length
    ).toBeGreaterThan(0);
    expect(getDefiVocabPrepLessonIndices("defi-3-1", "sprint", undefined, malformed)).toEqual([]);
    expect(getDefiSprintLessonIndices("defi-3-1", "maintenance", undefined, malformed)).toEqual([]);
    expect(
      getDefiSprintLessonIndices(
        "defi-3-1",
        "maintenance",
        undefined,
        null as unknown as Record<string, number[]>
      )
    ).toEqual([]);
  });

  it("Track 2: sanitizeWeakSpotMemory enforces strict booleans & non-blank enteredAt, and resolveCardEvaluationNowMs rejects non-positive lock timestamps", () => {
    const sanitized = sanitizeWeakSpotMemory({
      active: "false",
      recurring: 1,
      recentWrongMs: [1000],
      recentPassDays: ["2026-12-10"],
      enteredAt: "   ",
    });
    expect(sanitized).toBeDefined();
    expect(sanitized?.active).toBe(false);
    expect(sanitized?.recurring).toBe(false);
    expect(sanitized?.enteredAt).toBeNull();

    const rev = createInitialReviewState("test-card", { now: new Date("2026-12-18T12:00:00Z") });
    rev.fsrsCard.state = State.Review;
    rev.fsrsCard.reps = 2;
    const liveNowMs = Date.parse("2026-12-18T12:00:00Z");
    expect(resolveCardEvaluationNowMs(rev, rev.fsrsCard, liveNowMs, 0)).toBe(liveNowMs);
    expect(resolveCardEvaluationNowMs(rev, rev.fsrsCard, liveNowMs, -500)).toBe(liveNowMs);
  });

  it("Track 2: saved-for-later guards non-array ids, trims add/remove IDs, and validates localStorage pinned cards shape", () => {
    expect(
      getActiveSavedForLaterIds(
        { date: "2026-12-18", ids: "not-an-array" as unknown as string[] },
        "2026-12-18"
      )
    ).toEqual([]);
    expect(addSavedForLaterId(["a"], "  b  ")).toEqual(["a", "b"]);
    expect(addSavedForLaterId(["a"], "   ")).toEqual(["a"]);
    expect(removeSavedForLaterId(["a", "b"], "  b  ")).toEqual(["a"]);

    const store = new Map<string, string>();
    vi.stubGlobal("window", {
      localStorage: {
        getItem: (k: string) => store.get(k) ?? null,
        setItem: (k: string, v: string) => store.set(k, v),
        removeItem: (k: string) => store.delete(k),
      },
    });
    try {
      store.set(PINNED_STUDY_CARDS_LOCAL_KEY, JSON.stringify(["not-an-object"]));
      expect(readLocalPinnedStudyCards()).toBeNull();

      store.set(
        PINNED_STUDY_CARDS_LOCAL_KEY,
        JSON.stringify({ cards: { "ALL:all:stream": "card-1" }, updatedAt: "1700000000000" })
      );
      expect(readLocalPinnedStudyCards()).toBeNull();

      store.set(
        PINNED_STUDY_CARDS_LOCAL_KEY,
        JSON.stringify({ cards: { "ALL:all:stream": "card-1" }, updatedAt: 1700000000000 })
      );
      expect(readLocalPinnedStudyCards()).toEqual({
        cards: { "ALL:all:stream": "card-1" },
        updatedAt: 1700000000000,
      });
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it("Track 4: doc-sync-runner counts deferred docs as failed when no progress was made, and preserves hasMore when priorProgressInRequest is true", async () => {
    const { supabase } = makeDocSyncSupabaseMock();
    let nowMs = 1_000_000;
    vi.spyOn(Date, "now").mockImplementation(() => nowMs);

    globalThis.fetch = vi.fn(async () => {
      nowMs += 10_000; // exceed timeBudgetMs after doc 1
      return new Response("upstream error", { status: 500 });
    }) as typeof fetch;

    const noProgress = await runDocsSyncForUser({
      supabase,
      userId: "user-1",
      accessToken: "tok",
      docIds: { fr_teacher: "doc-fr", jp_teacher: "doc-jp" },
      timeBudgetMs: 5_000,
    });
    expect(noProgress.ok).toBe(true);
    if (noProgress.ok) {
      expect(noProgress.hasMore).toBeUndefined();
      expect(noProgress.docsChecked).toBe(0);
      expect(noProgress.failedExtractions).toBe(2);
      expect(noProgress.message).toContain("2 doc(s) will retry on next sync");
    }

    nowMs = 2_000_000;
    const withPriorProgress = await runDocsSyncForUser({
      supabase,
      userId: "user-1",
      accessToken: "tok",
      docIds: { fr_teacher: "doc-fr", jp_teacher: "doc-jp" },
      priorProgressInRequest: true,
      timeBudgetMs: 5_000,
    });
    expect(withPriorProgress.ok).toBe(true);
    if (withPriorProgress.ok) {
      expect(withPriorProgress.hasMore).toBe(true);
      expect(withPriorProgress.failedExtractions).toBe(1);
    }
  });

  it("Track 5: /api/sync/docs skips Service Account fetch when budget already elapsed after pass-1 progress and returns hasMore", async () => {
    const prevEnv = {
      ADMIN_EMAILS: process.env.ADMIN_EMAILS,
      ALLOWED_AI_EMAILS: process.env.ALLOWED_AI_EMAILS,
      GOOGLE_DOC_FR_TEACHER_ID: process.env.GOOGLE_DOC_FR_TEACHER_ID,
      GOOGLE_DOC_JP_TEACHER_ID: process.env.GOOGLE_DOC_JP_TEACHER_ID,
    };
    process.env.ADMIN_EMAILS = "admin@example.com";
    process.env.ALLOWED_AI_EMAILS = "admin@example.com";
    process.env.GOOGLE_DOC_FR_TEACHER_ID = "doc-fr";
    process.env.GOOGLE_DOC_JP_TEACHER_ID = "doc-jp";

    try {
      let nowMs = 5_000_000;
      vi.spyOn(Date, "now").mockImplementation(() => nowMs);
      const { supabase } = makeDocSyncSupabaseMock();
      mockCreateSupabaseServerClient.mockResolvedValue(supabase);
      mockRequireAllowedAiUser.mockResolvedValue({
        allowed: true,
        userId: "user-1",
        email: "admin@example.com",
        isAdmin: true,
      });
      mockIsGoogleServiceAccountConfigured.mockReturnValue(true);
      mockExtractDocItemsFromBlocks.mockResolvedValue([]);

      let fetchCalls = 0;
      globalThis.fetch = vi.fn(async (input: RequestInfo | URL) => {
        fetchCalls += 1;
        const url = String(input);
        if (url.includes("doc-fr")) {
          // Doc 1 succeeds slowly (pushes elapsed slightly over 32s route budget once doc 2 returns 401)
          nowMs += 20_000;
          return makeGoogleDocResponse(["12/12/2026\nBonjour tout le monde"]);
        }
        nowMs += 15_000;
        return new Response("unauthorized", { status: 401 });
      }) as typeof fetch;

      const req = new Request("http://localhost/api/sync/docs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ uiLocale: "en" }),
      });
      const res = await syncDocsPost(req);
      expect(res.status).toBe(200);
      const body = (await res.json()) as {
        mode: string;
        hasMore?: boolean;
        fullyPersistedDocIds?: string[];
      };
      expect(body.mode).toBe("live");
      expect(body.hasMore).toBe(true);
      expect(body.fullyPersistedDocIds).toEqual(["doc-fr"]);
      // Budget was exhausted (35s > 32s), so SA token was never fetched and no 3rd Docs API call occurred
      expect(mockFetchGoogleServiceAccountAccessToken).not.toHaveBeenCalled();
      expect(fetchCalls).toBe(2);
    } finally {
      for (const [k, v] of Object.entries(prevEnv)) {
        if (v === undefined) delete process.env[k];
        else process.env[k] = v;
      }
    }
  });

  it("Track 5: article-extract handles quote-adjacent meta attributes, decoy attributes, and nested tag attributes cleanly", () => {
    const html = `<!doctype html>
      <html>
        <head>
          <div data-x='<meta property="og:title" content="Decoy Title">'></div>
          <meta content='property="og:title"' property="og:description">
          <meta property="og:title"content="Real Article Headline Today">
        </head>
        <body>
          <div data-x="<article><p>Fake paragraph inside attribute that should never appear here.</p></article>"></div>
          <article>
            <p>Voici le premier paragraphe de l'article avec un <span title="</p>">attribut contenant une balise fermante</span> complète.</p>
            <p>Et voici le second paragraphe qui confirme que la fin de l'article <span data-end="</article>">ne coupe rien</span> du tout.</p>
          </article>
        </body>
      </html>`;
    const extracted = extractArticleFromHtml(html, "https://example.com/post");
    expect(extracted.title).toBe("Real Article Headline Today");
    expect(extracted.paragraphs).toHaveLength(2);
    expect(extracted.paragraphs[0]).toContain("attribut contenant une balise fermante");
    expect(extracted.paragraphs[1]).toContain("ne coupe rien");
  });

  it("Track 5: /api/read/extract charset sniffer ignores comments, script tags, attributes, and empty meta charset", async () => {
    mockRequireAllowedAiUser.mockResolvedValue({
      allowed: true,
      userId: "user-1",
      email: "user@example.com",
      isAdmin: false,
    });
    mockDnsLookup.mockResolvedValue([{ address: "93.184.216.34", family: 4 }]);

    // Shift_JIS bytes for 日本語のテスト記事タイトルと本文の段落がここにあります。
    const sjisTitle = Buffer.from([0x93, 0xfa, 0x96, 0x7b, 0x8c, 0xea]); // 日本語
    const sjisPara = Buffer.from([
      0x93, 0xfa, 0x96, 0x7b, 0x8c, 0xea, 0x82, 0xcc, 0x8b, 0x4c, 0x8e, 0x96, 0x82, 0xc5, 0x82,
      0xb7, 0x81, 0x42, 0x82, 0xb1, 0x82, 0xea, 0x82, 0xcd, 0x83, 0x65, 0x83, 0x58, 0x83, 0x67,
      0x82, 0xcc, 0x92, 0x69, 0x97, 0x8e, 0x82, 0xc5, 0x82, 0xb7, 0x81, 0x42,
    ]); // 日本語の記事です。これはテストの段落です。
    const prefix = Buffer.from(
      '<!doctype html><html><head><!-- <meta charset="utf-8"> --><script>var x = "<meta charset=utf-8>";</script><div data-meta="<meta charset=utf-8>"></div><meta charset=""><meta charset="shift_jis"><title>',
      "ascii"
    );
    const middle = Buffer.from("</title></head><body><article><p>", "ascii");
    const suffix = Buffer.from("</p></article></body></html>", "ascii");
    const bodyBytes = Buffer.concat([prefix, sjisTitle, middle, sjisPara, suffix]);

    makeHttpsMock(200, { "content-type": "text/html" }, bodyBytes);

    const req = new Request("http://localhost/api/read/extract", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url: "https://example.com/jp", uiLocale: "en" }),
    });
    const res = await readExtractPost(req);
    expect(res.status).toBe(200);
    const data = (await res.json()) as { title: string; paragraphs: string[] };
    expect(data.title).toBe("日本語");
    expect(data.paragraphs[0]).toContain("日本語の記事です");
  });

  it("Track 6: speech keyword threshold deduplicates kanji/kana pairs and syllabus/pills fold curly apostrophes", () => {
    const res = evaluateSpokenTranscript({
      transcript: "でんわをわすれてしまいました",
      targetText: "電話を忘れてしまいました",
      acceptedKeywords: ["電話", "でんわ", "忘れ", "わすれ"],
      language: "JP",
      locale: "en",
    });
    expect(res.passed).toBe(true);

    const syllabusMatches = lookupCurriculumSyllabus({
      language: "FR",
      query: "l’imparfait",
    });
    expect(syllabusMatches).toContain("Défi");

    const defiUnit: CurriculumUnit = {
      id: "defi-3-5",
      code: "Défi 3 U5",
      title: "Dossier 5",
      language: "FR",
      sortOrder: 1,
      track: "defi",
    };
    const pills = extractAskLessonPills(
      "Revoir Défi 3 U5 sur l’antériorité et le subjonctif passé (bien que, avant que).",
      [defiUnit]
    );
    expect(pills.some((p) => p.href.startsWith("/lessons/defi-3-5?lesson="))).toBe(true);
  });

  it("Track 7: reading-helpers fixes 'le fait', French irregular compounds, PT-locale glossary verbs, and JP ichidan compound auxiliaries", () => {
    const frLookup = buildReadingWordLookup({
      language: "FR",
      glossary: [
        { word: "faire", meaning: "to do / make" },
        { word: "décevoir", meaning: "to disappoint" },
        { word: "apercevoir", meaning: "to notice" },
        { word: "construire", meaning: "to build" },
        { word: "détruire", meaning: "to destroy" },
        { word: "pleuvoir", meaning: "to rain" },
      ],
      allItems: [],
      uiLocale: "en",
    });
    const leFaitSegs = tokenizeTextWithGlossary("C'est le fait principal.", "FR", frLookup);
    const faitSeg = leFaitSegs.find((s) => s.text.toLowerCase() === "fait");
    expect(faitSeg?.entry).toBeUndefined();

    const compSegs = tokenizeTextWithGlossary(
      "Il a déçu son ami, aperçoit la tour construite et détruite.",
      "FR",
      frLookup
    );
    expect(compSegs.find((s) => s.text === "déçu")?.entry?.word).toBe("décevoir");
    expect(compSegs.find((s) => s.text === "aperçoit")?.entry?.word).toBe("apercevoir");
    expect(compSegs.find((s) => s.text === "construite")?.entry?.word).toBe("construire");
    expect(compSegs.find((s) => s.text === "détruite")?.entry?.word).toBe("détruire");

    // pleuvoir must NOT conjugate like voir or regular -ir
    const pleuvSegs = tokenizeTextWithGlossary("pleuvois", "FR", frLookup);
    expect(pleuvSegs.find((s) => s.text === "pleuvois")?.entry).toBeUndefined();

    // PT-generated glossary verbs work without ptGlossaryMeanings, while non-verb -r nouns are ignored
    const ptFrLookup = buildReadingWordLookup({
      language: "FR",
      glossary: [
        { word: "courir", meaning: "correr rapidamente" },
        { word: "chaleur", meaning: "calor" },
      ],
      allItems: [],
      uiLocale: "pt",
    });
    const ptSegs = tokenizeTextWithGlossary("Elle court dans la rue.", "FR", ptFrLookup);
    expect(ptSegs.find((s) => s.text === "court")?.entry?.word).toBe("courir");

    // JP ichidan verb before compound auxiliary (e.g. くたびれはじめました, こぼれだしました)
    const jpLookup = buildReadingWordLookup({
      language: "JP",
      glossary: [
        { word: "くたびれる", meaning: "to grow tired" },
        { word: "こぼれる", meaning: "to spill over" },
      ],
      allItems: [],
      uiLocale: "en",
    });
    const jpSegs = tokenizeTextWithGlossary("くたびれはじめました。こぼれだしました。", "JP", jpLookup);
    expect(jpSegs.find((s) => s.text === "くたびれ")?.entry?.word).toBe("くたびれる");
    expect(jpSegs.find((s) => s.text === "こぼれ")?.entry?.word).toBe("こぼれる");
  });

  it("Track 8: garden plantedAt validation, study-calendar impossible dates, and weak-spots partial payloads", () => {
    const queue = sanitizeGardenWaitingQueue({
      JP: [
        {
          speciesId: "camellia",
          plantedAt: " 2026-12-18T10:00:00.000Z ",
        },
      ],
      FR: [
        {
          speciesId: "lavender",
          plantedAt: "not-a-valid-date",
        },
      ],
    });
    expect(queue?.JP).toEqual([
      { speciesId: "camellia", plantedAt: "2026-12-18T10:00:00.000Z" },
    ]);
    expect(queue?.FR).toEqual([{ speciesId: "lavender" }]);

    expect(recordStudyCalendarDuration({}, "2026-02-30", "study", 60)).toEqual({});
    expect(recordStudyCalendarEffort({}, "2026-02-30", { effortPoints: 10 })).toEqual({});
    expect(
      recordStudyCalendarActivity({}, "2026-02-30", {
        id: "act-1",
        kind: "read",
        language: "JP",
        title: "Story",
      })
    ).toEqual({});
    expect(applyStudyCalendarDelta({}, { date: "2026-02-30" })).toEqual({});

    const unit: CurriculumUnit = {
      id: "mnn-1",
      code: "MNN L1",
      title: "Lesson 1",
      language: "JP",
      sortOrder: 1,
      track: "mnn",
    };
    const partialItems = [
      {
        id: "broken-vocab",
        unitId: "mnn-1",
        language: "JP",
        exerciseType: "vocab",
        isQuickEligible: true,
        payload: { word: "   ", meaning: "blank" },
      },
      {
        id: "null-payload",
        unitId: "mnn-1",
        language: "JP",
        exerciseType: "cloze",
        isQuickEligible: true,
        payload: null,
      },
    ] as unknown as StudyItem[];
    const unitMap = new Map([[unit.id, unit]]);
    const entries = partialItems.map((item) => ({
      item,
      review: createInitialReviewState(item.id, { now: new Date("2026-12-18T12:00:00Z") }),
      wrongCount: 2,
      isRecent: true,
      isRecurring: false,
    }));
    const grouped = groupWeakSpots(entries, unitMap, partialItems);
    expect(grouped.wordItems).toHaveLength(1);
    expect(grouped.grammarGroups).toHaveLength(1);
    expect(summarizeWeakSpotLabels(entries, unitMap)).toEqual(["Lesson 1"]);
  });
});
