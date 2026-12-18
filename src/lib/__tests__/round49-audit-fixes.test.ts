import { EventEmitter } from "node:events";
import { Readable } from "node:stream";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";
import { buildListenSession, resolveListenSessionOptions } from "@/components/study/ListenCard";
import {
  computeDefiSubLessonModeChange,
  computeDefiSubLessonToggle,
} from "@/lib/defi-lessons";
import {
  createInitialReviewState,
  resolveWeakSpotFlags,
  updateWeakSpotMemory,
} from "@/lib/fsrs";
import { retireCompetingActiveUnits } from "@/lib/unit-limits";
import { extractArticleFromHtml } from "@/lib/article-extract";
import { lookupCurriculumSyllabus } from "@/lib/ai/curriculum-syllabus";
import { buildReadingWordLookup, tokenizeTextWithGlossary } from "@/lib/reading-helpers";
import type { CurriculumUnit, ListenPayload, WeakSpotMemory } from "@/types/nook";

const {
  mockDnsLookup,
  mockHttpsRequest,
  mockRequireAllowedAiUser,
  mockIsOpenRouterConfigured,
  mockExtractDocItemsFromBlocks,
} = vi.hoisted(() => ({
  mockDnsLookup: vi.fn(),
  mockHttpsRequest: vi.fn(),
  mockRequireAllowedAiUser: vi.fn(),
  mockIsOpenRouterConfigured: vi.fn(() => true),
  mockExtractDocItemsFromBlocks: vi.fn(),
}));

vi.mock("node:dns/promises", () => ({
  lookup: mockDnsLookup,
}));

vi.mock("node:https", () => ({
  default: { request: mockHttpsRequest },
  request: mockHttpsRequest,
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

import { POST as readExtractPost } from "@/app/api/read/extract/route";
import { runDocsSyncForUser } from "@/lib/doc-sync-runner";

const originalFetch = globalThis.fetch;

afterEach(() => {
  vi.restoreAllMocks();
  globalThis.fetch = originalFetch;
  mockDnsLookup.mockReset();
  mockHttpsRequest.mockReset();
  mockRequireAllowedAiUser.mockReset();
  mockIsOpenRouterConfigured.mockReset();
  mockIsOpenRouterConfigured.mockReturnValue(true);
  mockExtractDocItemsFromBlocks.mockReset();
});

function makeDocSyncSupabaseMock() {
  const supabase = {
    from: (table: string) => {
      if (table === "doc_sync_cursors") {
        return {
          select: () => ({
            eq: async () => ({ data: [], error: null }),
          }),
          upsert: async () => ({ error: null }),
        };
      }
      return {
        select: () => ({
          eq: async () => ({ data: [], error: null }),
        }),
      };
    },
  } as unknown as SupabaseClient;
  return supabase;
}

function makeGoogleDocResponse(blocks: string[]) {
  return new Response(
    JSON.stringify({
      body: {
        content: blocks.map((text, idx) => ({
          paragraph: {
            elements: [
              { textRun: { content: idx < blocks.length - 1 ? `${text}\n\n` : `${text}\n` } },
            ],
          },
        })),
      },
    }),
    { status: 200, headers: { "Content-Type": "application/json" } }
  );
}

function makeHttpsMock(statusCode: number, headers: Record<string, string>, bodyBytes: Buffer) {
  mockHttpsRequest.mockImplementation(
    (
      _opts: unknown,
      cb: (res: Readable & { statusCode?: number; headers: Record<string, string> }) => void
    ) => {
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

describe("Round 49 audit fixes", () => {
  it("Track 1: buildListenSession records resolved fallback variantIndex when preferred slot is null or non-object", () => {
    const payload = {
      variants: [
        {
          audioText: "Bonjour",
          question: "What did they say?",
          correctAnswer: "Hello",
          distractors: ["Goodbye", "Thanks"],
          transcript: "Bonjour",
          english: "Hello",
        },
        null,
      ],
    } as unknown as ListenPayload;

    const session = buildListenSession(payload, 1, () => 0);
    expect(session).not.toBeNull();
    expect(session!.variantIndex).toBe(0);

    const livePtPayload = {
      variants: [
        {
          audioText: "Bonjour",
          question: "O que disseram?",
          correctAnswer: "Olá",
          distractors: ["Tchau", "Obrigado"],
          transcript: "Bonjour",
          english: "Olá",
        },
        null,
      ],
    } as unknown as ListenPayload;
    const resolvedOptions = resolveListenSessionOptions(session!, livePtPayload);
    expect(new Set(resolvedOptions.map((o) => o.text))).toEqual(
      new Set(["Olá", "Tchau", "Obrigado"])
    );

    const leadingBadPayload = {
      variants: ["corrupted", null, payload.variants[0]],
    } as unknown as ListenPayload;
    const session2 = buildListenSession(leadingBadPayload, 0, () => 0);
    expect(session2).not.toBeNull();
    expect(session2!.variantIndex).toBe(2);
  });

  it("Track 2: retireCompetingActiveUnits and defi-lessons guards handle malformed maps, non-array values, and empty target arrays", () => {
    const units: CurriculumUnit[] = [
      {
        id: "defi-3-1",
        code: "Défi 3 U1",
        title: "Dossier 1",
        language: "FR",
        sortOrder: 1,
        track: "defi",
      },
      {
        id: "defi-3-2",
        code: "Défi 3 U2",
        title: "Dossier 2",
        language: "FR",
        sortOrder: 2,
        track: "defi",
      },
    ];

    const retired1 = retireCompetingActiveUnits({
      units,
      unitStates: { "defi-3-1": "sprint", "defi-3-2": "sprint" },
      targetUnitId: "defi-3-2",
      targetMode: "sprint",
      targetDefiLessonIndex: 1,
      defiSprintLessons: {
        "defi-3-1": "corrupted",
        "defi-3-2": [],
      } as unknown as Record<string, number[]>,
      defiVocabPrepLessons: "not-an-object" as unknown as Record<string, number[]>,
    });
    expect(retired1.nextUnitStates["defi-3-1"]).toBe("maintenance");
    expect(retired1.nextDefiSprintLessons).toEqual({ "defi-3-2": [1] });
    expect(retired1.defiSprintLessonsChanged).toBe(true);
    expect(retired1.nextDefiVocabPrepLessons).toBeUndefined();
    expect(retired1.defiVocabPrepLessonsChanged).toBe(true);

    const toggled = computeDefiSubLessonToggle({
      unitId: "defi-3-1",
      lessonIndex: 0,
      checked: true,
      currentStatus: "locked",
      currentDefiUnlockedLessons: "bad" as unknown as Record<string, number[]>,
      currentDefiSprintLessons: ["bad"] as unknown as Record<string, number[]>,
      currentDefiVocabPrepLessons: "bad" as unknown as Record<string, number[]>,
    });
    expect(toggled.nextStatus).toBe("sprint");
    expect(Object.keys(toggled.nextDefiUnlockedLessons)).toEqual(["defi-3-1"]);
    expect(toggled.nextDefiUnlockedLessons["defi-3-1"]).toEqual([0]);

    const modeChanged = computeDefiSubLessonModeChange({
      unitId: "defi-3-1",
      lessonIndex: 0,
      mode: "maintenance",
      currentStatus: "sprint",
      currentDefiUnlockedLessons: { "defi-3-1": [0] },
      currentDefiSprintLessons: "bad" as unknown as Record<string, number[]>,
      currentDefiVocabPrepLessons: ["bad"] as unknown as Record<string, number[]>,
    });
    expect(modeChanged.nextStatus).toBe("maintenance");
    expect(modeChanged.nextDefiSprintLessons).toEqual({});
    expect(modeChanged.nextDefiVocabPrepLessons).toEqual({});
  });

  it("Track 2: resolveWeakSpotFlags and updateWeakSpotMemory sanitize corrupted persisted weakSpot payloads", () => {
    const rev = createInitialReviewState("card-1", { now: new Date("2026-12-18T12:00:00Z") });
    rev.weakSpot = {
      active: "false",
      recurring: 1,
      missCount: "2",
      rightStreak: "1",
      recentWrongMs: [1000],
      recentPassDays: ["2026-12-10"],
      enteredAt: "   ",
    } as unknown as WeakSpotMemory;

    expect(resolveWeakSpotFlags(rev, "maintenance")).toEqual({
      isRecent: false,
      isRecurring: false,
    });

    const updated = updateWeakSpotMemory(
      rev.weakSpot,
      0,
      null,
      false,
      "2026-12-18T12:00:00.000Z"
    );
    expect(updated.missCount).toBe(1);
    expect(typeof updated.missCount).toBe("number");
    expect(updated.rightStreak).toBe(0);
    expect(updated.active).toBe(false);
    expect(updated.enteredAt).toBeNull();

    const updatedFromPrimitive = updateWeakSpotMemory(
      "corrupted" as unknown as WeakSpotMemory,
      0,
      null,
      true,
      "2026-12-18T12:00:00.000Z"
    );
    expect(updatedFromPrimitive.missCount).toBe(0);
    expect(updatedFromPrimitive.rightStreak).toBe(1);
    expect(updatedFromPrimitive.active).toBe(false);
  });

  it("Track 4: runDocsSyncForUser honors priorProgressInRequest before fetching and before Wave 0 LLM extraction when budget is elapsed", async () => {
    let nowMs = 10_000_000;
    vi.spyOn(Date, "now").mockImplementation(() => nowMs);

    // Case 1: time budget elapses during initial cursor fetch when priorProgressInRequest is true -> defers BEFORE Google Docs fetch
    const slowCursorSupabase = {
      from: () => ({
        select: () => ({
          eq: async () => {
            nowMs += 6_000;
            return { data: [], error: null };
          },
        }),
        upsert: async () => ({ error: null }),
      }),
    } as unknown as SupabaseClient;
    const fetchSpy = vi.fn(async () => makeGoogleDocResponse(["12/12/2026\nBonjour"]));
    globalThis.fetch = fetchSpy as typeof fetch;

    const preFetchDeferred = await runDocsSyncForUser({
      supabase: slowCursorSupabase,
      userId: "user-1",
      accessToken: "tok",
      docIds: { fr_teacher: "doc-fr" },
      priorProgressInRequest: true,
      timeBudgetMs: 5_000,
    });
    expect(preFetchDeferred.ok).toBe(true);
    if (preFetchDeferred.ok) {
      expect(preFetchDeferred.hasMore).toBe(true);
    }
    expect(fetchSpy).not.toHaveBeenCalled();
    expect(mockExtractDocItemsFromBlocks).not.toHaveBeenCalled();

    // Case 2: budget expires during Google Docs fetch while priorProgressInRequest is true -> defers BEFORE Wave 0 LLM call
    const supabase = makeDocSyncSupabaseMock();
    nowMs = 20_000_000;
    const slowFetch = vi.fn(async () => {
      nowMs += 6_000;
      return makeGoogleDocResponse(["12/12/2026\nBonjour tout le monde"]);
    });
    globalThis.fetch = slowFetch as typeof fetch;

    const postFetchDeferred = await runDocsSyncForUser({
      supabase,
      userId: "user-1",
      accessToken: "tok",
      docIds: { fr_teacher: "doc-fr" },
      priorProgressInRequest: true,
      timeBudgetMs: 5_000,
    });
    expect(postFetchDeferred.ok).toBe(true);
    if (postFetchDeferred.ok) {
      expect(postFetchDeferred.hasMore).toBe(true);
    }
    expect(slowFetch).toHaveBeenCalledTimes(1);
    expect(mockExtractDocItemsFromBlocks).not.toHaveBeenCalled();
  });

  it("Track 5: article-extract handles unclosed ruby linearly, whitespace closing tags, nested aside, title RCDATA, and optional </p>", () => {
    const startMs = Date.now();
    const rubyStressHtml = `<html><body><article><p>${"<ruby>漢<rt>かん</ruby>".repeat(5_000)}</p></article></body></html>`;
    const rubyExtracted = extractArticleFromHtml(rubyStressHtml, "https://example.com/ruby");
    expect(rubyExtracted.paragraphs[0]?.startsWith("漢".repeat(10))).toBe(true);

    const adversarialRtHtml = `<html><body><article><p>${"<rt>".repeat(20_000)}${"a".repeat(100_000)}</p></article></body></html>`;
    extractArticleFromHtml(adversarialRtHtml, "https://example.com/adv");
    expect(Date.now() - startMs).toBeLessThan(1_000);

    const html5Edge = `<!doctype html>
      <html>
        <head>
          <title>Learn <script> and <meta property="og:title" content="Fake Title"> in HTML</title>
          <meta property="og:title" content="True Article Headline"/>
        </head>
        <body>
          <script>const leaked = "never show this script body";</script >
          <aside>
            <aside>Inner promo banner</aside>
            Outer sidebar text that should also be stripped completely.
          </aside>
          <article>
            <p>Premier paragraphe complet sans balise de fermeture explicite dans cet article.
            <p>Deuxième paragraphe complet qui suit immédiatement le premier paragraphe.
          </article>
        </body>
      </html>`;
    const extracted = extractArticleFromHtml(html5Edge, "https://example.com/html5");
    expect(extracted.title).toBe("True Article Headline");
    expect(extracted.paragraphs).toHaveLength(2);
    expect(extracted.paragraphs[0]).toContain("Premier paragraphe complet");
    expect(extracted.paragraphs[1]).toContain("Deuxième paragraphe complet");
    expect(extracted.paragraphs.join(" ")).not.toContain("Outer sidebar text");
    expect(extracted.paragraphs.join(" ")).not.toContain("never show this script body");
  });

  it("Track 5: /api/read/extract handles unquoted meta content, </script > whitespace, <title> RCDATA, and empty quoted charset", async () => {
    mockRequireAllowedAiUser.mockResolvedValue({
      allowed: true,
      userId: "user-1",
      email: "user@example.com",
      isAdmin: false,
    });
    mockDnsLookup.mockResolvedValue([{ address: "93.184.216.34", family: 4 }]);

    const sjisTitle = Buffer.from([0x93, 0xfa, 0x96, 0x7b, 0x8c, 0xea]); // 日本語
    const sjisPara = Buffer.from([
      0x93, 0xfa, 0x96, 0x7b, 0x8c, 0xea, 0x82, 0xcc, 0x8b, 0x4c, 0x8e, 0x96, 0x82, 0xc5, 0x82,
      0xb7, 0x81, 0x42, 0x82, 0xb1, 0x82, 0xea, 0x82, 0xcd, 0x83, 0x65, 0x83, 0x58, 0x83, 0x67,
      0x82, 0xcc, 0x92, 0x69, 0x97, 0x8e, 0x82, 0xc5, 0x82, 0xb7, 0x81, 0x42,
    ]); // 日本語の記事です。これはテストの段落です。
    const prefix = Buffer.from(
      '<!doctype html><html><head><title><meta charset="utf-8">',
      "ascii"
    );
    const afterTitle = Buffer.from(
      '</title><script>var s = "<meta charset=utf-8>";</script ><meta http-equiv="Content-Type" content="text/html; charset=\'\'"><meta http-equiv=Content-Type content=text/html;charset=shift_jis/></head><body><article><p>',
      "ascii"
    );
    const suffix = Buffer.from("</p></article></body></html>", "ascii");
    const bodyBytes = Buffer.concat([prefix, sjisTitle, afterTitle, sjisPara, suffix]);

    // Header has empty quoted charset="" so sniffer must ignore it and use meta shift_jis
    makeHttpsMock(200, { "content-type": 'text/html; charset=""' }, bodyBytes);

    const req = new Request("http://localhost/api/read/extract", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url: "https://example.com/jp-meta", uiLocale: "en" }),
    });
    const res = await readExtractPost(req);
    expect(res.status).toBe(200);
    const data = (await res.json()) as { title: string; paragraphs: string[] };
    expect(data.paragraphs[0]).toContain("日本語の記事です");
  });

  it("Track 6: lookupCurriculumSyllabus ranks exact grammar phrase matches ahead of token-only matches", () => {
    const certitude = lookupCurriculumSyllabus({
      language: "FR",
      query: "exprimer la certitude et le doute",
    });
    expect(certitude.split("\n")[0]).toContain("Défi 3 U6");

    const discours = lookupCurriculumSyllabus({
      language: "FR",
      query: "discours rapporté au passé",
    });
    expect(discours.split("\n")[0]).toContain("Défi 3 U6");

    const etreAvoir = lookupCurriculumSyllabus({
      language: "FR",
      query: "les verbes être et avoir au présent",
    });
    expect(etreAvoir.split("\n")[0]).toContain("Défi 1 U1");
  });

  it("Track 7: reading-helpers excludes -oir/short verbs from adjective inflection and prevents avions/savons false verb highlights", () => {
    const frLookup = buildReadingWordLookup({
      language: "FR",
      glossary: [
        { word: "devoir", meaning: "to have to / must" },
        { word: "pouvoir", meaning: "to be able to / can" },
        { word: "savoir", meaning: "to know" },
        { word: "avoir", meaning: "to have" },
        { word: "voir", meaning: "to see" },
        { word: "être", meaning: "to be" },
        { word: "rire", meaning: "to laugh" },
        { word: "dire", meaning: "to say" },
      ],
      allItems: [],
      uiLocale: "en",
    });

    const falseNounSentence =
      "Nos devoirs, nos pouvoirs, nos savoirs, nos avoirs, voire nos êtres, nos rires et nos dires.";
    const nounSegs = tokenizeTextWithGlossary(falseNounSentence, "FR", frLookup);
    for (const token of [
      "devoirs",
      "pouvoirs",
      "savoirs",
      "avoirs",
      "voire",
      "êtres",
      "rires",
      "dires",
    ]) {
      expect(nounSegs.find((s) => s.text.toLowerCase() === token)?.entry).toBeUndefined();
    }

    const cliticNounSegs = tokenizeTextWithGlossary(
      "Les avions décollent et les savons sentent bon.",
      "FR",
      frLookup
    );
    expect(cliticNounSegs.find((s) => s.text === "avions")?.entry).toBeUndefined();
    expect(cliticNounSegs.find((s) => s.text === "savons")?.entry).toBeUndefined();

    // True imperfect / present verb uses after subject pronoun still match
    const trueVerbSegs = tokenizeTextWithGlossary(
      "Nous avions faim et nous savons la vérité.",
      "FR",
      frLookup
    );
    expect(trueVerbSegs.find((s) => s.text === "avions")?.entry?.word).toBe("avoir");
    expect(trueVerbSegs.find((s) => s.text === "savons")?.entry?.word).toBe("savoir");
  });
});
