import { EventEmitter } from "node:events";
import { Readable } from "node:stream";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";
import { localizeSyncError } from "@/i18n/localize";
import { isMalformedClozeCard } from "@/lib/vocab-filter";
import { annotateJapaneseText } from "@/lib/furigana";
import { parseBackupPayload } from "@/lib/backup";
import {
  deleteAskLogRow,
  deleteCustomReading,
  deleteReaderVocabItem,
  fetchCloudBackupPayload,
  upsertAskLogsBatch,
  upsertCustomReadingsBatch,
  upsertCustomVideosBatch,
  upsertReaderVocabBatch,
} from "@/lib/supabase/sync";
import { extractArticleFromHtml } from "@/lib/article-extract";
import { lookupCurriculumSyllabus } from "@/lib/ai/curriculum-syllabus";
import {
  buildReadingWordLookup,
  lookupJpKanjiDefinition,
  segmentJpPlainTappableWords,
  tokenizeTextWithGlossary,
} from "@/lib/reading-helpers";
import { getCounterClozeStep, getShuffledCounterOrder, JP_COUNTER_GUIDES } from "@/data/jp-counters";
import type { AskLogEntry, NookStoreState, StudyItem, UserSettings } from "@/types/nook";
import type { GradedReadingItem } from "@/data/graded-reading-types";
import type { WatchVideoItem } from "@/data/watch-videos";

const { mockDnsLookup, mockHttpsRequest, mockCreateSupabaseServerClient } = vi.hoisted(() => ({
  mockDnsLookup: vi.fn(),
  mockHttpsRequest: vi.fn(),
  mockCreateSupabaseServerClient: vi.fn(),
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

import { POST as readExtractPost } from "@/app/api/read/extract/route";

function makeBaseState(): NookStoreState {
  const settings: UserSettings = {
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
  return {
    unitStates: { "mnn-1": "sprint" },
    reviewStates: {},
    dailyEffort: {
      studyDate: "2026-12-18",
      effortPoints: 0,
      dailyStageAwarded: false,
    },
    gardenActive: {
      speciesId: "sakura",
      language: "JP",
      stage: 0,
      effortInStage: 0,
      plantedAt: "2026-12-18T00:00:00.000Z",
    },
    gardenBlooms: [],
    compositions: [],
    extraItems: [],
    settings,
  };
}

afterEach(() => {
  vi.restoreAllMocks();
  mockDnsLookup.mockReset();
  mockHttpsRequest.mockReset();
  mockCreateSupabaseServerClient.mockReset();
});

describe("Round 46 - Track 1 & 8 shared sync error localization", () => {
  it("localizes known sync errors and browser network errors in PT mode", () => {
    expect(localizeSyncError("Some changes remain queued offline for retry", true)).toBe(
      "Algumas alterações continuam na fila offline para nova tentativa"
    );
    expect(localizeSyncError("Failed to fetch", true)).toBe(
      "Erro de conexão. Verifique sua internet e tente novamente."
    );
    expect(localizeSyncError("Unexpected upstream error", true)).toBe(
      "Não foi possível sincronizar com a nuvem. Tente novamente."
    );
    expect(localizeSyncError("Some changes remain queued offline for retry", false)).toBe(
      "Some changes remain queued offline for retry"
    );
  });
});

describe("Round 46 - Track 2 Study Logic & FSRS", () => {
  it("accepts valid French doc-sync Cloze cards while rejecting true boundary duplicates and guarding missing item.id", () => {
    const validFrCases: Array<[string, string, string]> = [
      ["Elle ", "le", " lui a donné."],
      ["Elle ", "se", " sent mieux."],
      ["Il a décidé ", "de", " devenir médecin."],
      ["Il l’a lu ", "en", " entier."],
      ["Il part ", "pour", " poursuivre ses études."],
      ["Tu ", "as", " assez dormi."],
      ["J’", "ai", " aimé ce film."],
      ["Nous ", "nous", " sommes levés tôt."],
      ["Vous ", "vous", " êtes trompés."],
    ];

    for (const [before, ans, after] of validFrCases) {
      const item: StudyItem = {
        id: "doc-fr_teacher-valid",
        unitId: "defi-3-6",
        language: "FR",
        exerciseType: "cloze",
        isQuickEligible: true,
        payload: {
          cue: "Fill in the blank",
          baseVerb: "",
          before,
          after,
          answerDisplay: ans,
          acceptedAnswers: [ans],
          explanation: "Valid French sentence.",
        },
      };
      expect(isMalformedClozeCard(item)).toBe(false);
    }

    const dupFr: StudyItem = {
      id: "doc-fr_teacher-dup",
      unitId: "defi-3-6",
      language: "FR",
      exerciseType: "cloze",
      isQuickEligible: true,
      payload: {
        cue: "Duplicated word",
        baseVerb: "",
        before: "Elle a ",
        after: "fait cela.",
        answerDisplay: "fait",
        acceptedAnswers: ["fait"],
        explanation: "Duplicated.",
      },
    };
    expect(isMalformedClozeCard(dupFr)).toBe(true);

    const dupJp: StudyItem = {
      id: "doc-jp_teacher-dup",
      unitId: "mnn-18",
      language: "JP",
      exerciseType: "cloze",
      isQuickEligible: true,
      payload: {
        cue: "Can drive a car",
        baseVerb: "",
        before: "くるまをうんてんする",
        after: "ことができます。",
        answerDisplay: "こと",
        acceptedAnswers: ["こと"],
        explanation: "Duplicated.",
      },
    };
    expect(isMalformedClozeCard(dupJp)).toBe(true);

    const missingIdItem = {
      exerciseType: "cloze",
      language: "JP",
      payload: {
        before: "くるまをうんてんする",
        after: "ができます。",
        answerDisplay: "こと",
        acceptedAnswers: ["こと"],
      },
    } as unknown as StudyItem;
    expect(() => isMalformedClozeCard(missingIdItem)).not.toThrow();
    expect(isMalformedClozeCard(missingIdItem)).toBe(false);
  });

  it("annotates rendaku 〜会社 and かぜ薬 / 風邪薬 correctly in annotateJapaneseText", () => {
    const fmt = (s: string) =>
      annotateJapaneseText(s, new Set<string>(), true)
        .map((seg) => (seg.furigana ? `${seg.text}[${seg.furigana}]` : seg.text))
        .join("");

    expect(fmt("引っ越したら、すぐガス会社に連絡します。")).toContain("ガス会社[がいしゃ]");
    expect(fmt("旅行会社へ行って、京都のパンフレットをもらってきました。")).toContain(
      "旅行会社[りょこうがいしゃ]"
    );
    expect(fmt("友人は東京でデザイン会社を経営しています。")).toContain("デザイン会社[がいしゃ]");
    expect(fmt("駅前の薬屋でかぜ薬を買いました。")).toContain("かぜ薬[ぐすり]");
    expect(fmt("風邪薬を飲みました。")).toContain("風邪薬[かぜぐすり]");
  });
});

describe("Round 46 - Track 4 Sync & Backups", () => {
  it("rejects non-numeric gardenActive.stage and sanitizes/trims askLogs IDs in parseBackupPayload", () => {
    const raw = {
      version: 1,
      exportedAt: "2026-12-18T00:00:00.000Z",
      state: {
        ...makeBaseState(),
        gardenActive: {
          speciesId: "sakura",
          language: "JP",
          stage: true,
          effortInStage: 0,
          plantedAt: "2026-12-18T00:00:00.000Z",
        },
        settings: {
          ...makeBaseState().settings,
          askLogs: [
            {
              id: "__proto__",
              threadKey: "general",
              title: "Unsafe",
              messages: [{ id: "m1", role: "user", text: "hi" }],
              createdAt: "2026-12-18T00:00:00.000Z",
              updatedAt: "2026-12-18T00:00:00.000Z",
            },
            {
              id: " log-1 ",
              threadKey: "general",
              title: "Trimmed",
              messages: [{ id: "m2", role: "user", text: "hello" }],
              createdAt: "2026-12-18T00:00:00.000Z",
              updatedAt: "2026-12-18T00:00:00.000Z",
            },
          ],
        },
      },
    };

    const parsed = parseBackupPayload(JSON.stringify(raw), makeBaseState());
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    expect(parsed.state.gardenActive.stage).toBe(0);
    expect(parsed.state.settings.askLogs?.map((l) => l.id)).toEqual(["log-1"]);
  });

  it("validates reader vocab payloads, deduplicates batch upserts, and guards delete helpers in sync.ts", async () => {
    const upserts: Array<{ table: string; rows: Array<Record<string, unknown>> }> = [];
    const deletes: Array<{ table: string; id: string }> = [];

    const supabase = {
      from: (table: string) => ({
        upsert: async (rows: Array<Record<string, unknown>>) => {
          upserts.push({ table, rows });
          return { error: null };
        },
        delete: () => ({
          eq: () => ({
            eq: async (_col: string, id: string) => {
              deletes.push({ table, id });
              return { error: null };
            },
          }),
        }),
      }),
    } as unknown as SupabaseClient;

    const badReadingVocab = {
      id: "read-vocab-bad",
      unitId: "reader-vocab",
      language: "JP",
      exerciseType: "vocab",
      isQuickEligible: true,
      payload: { word: "猫", reading: 123, meaning: "cat" },
    } as unknown as StudyItem;
    const goodVocabA: StudyItem = {
      id: " read-vocab-1 ",
      unitId: " reader-vocab ",
      language: "JP",
      exerciseType: "vocab",
      isQuickEligible: true,
      payload: {
        word: "猫",
        reading: "ねこ",
        meaning: "cat",
        contextSentence: "",
        exampleSentence: "",
        exampleEnglish: "",
      },
    };
    const goodVocabB: StudyItem = {
      ...goodVocabA,
      id: "read-vocab-1",
    };

    const keptVocab = await upsertReaderVocabBatch(supabase, "u1", [
      badReadingVocab,
      goodVocabA,
      goodVocabB,
    ]);
    expect(keptVocab).toEqual(["read-vocab-1"]);

    const mkReading = (id: string): GradedReadingItem => ({
      id,
      language: "FR",
      format: "short",
      origin: "custom",
      sourceKind: "user",
      title: "Test",
      englishTitle: "Test",
      levelBadge: "Steady (B1)",
      blurb: "Sub",
      chapters: [
        {
          title: "Ch 1",
          paragraphs: [{ text: "Bonjour le monde.", english: "Hello world." }],
          glossary: [],
        },
      ],
    });
    const keptReadings = await upsertCustomReadingsBatch(supabase, "u1", [
      mkReading(" custom-r1 "),
      mkReading("custom-r1"),
    ]);
    expect(keptReadings).toEqual(["custom-r1"]);

    const mkVideo = (id: string): WatchVideoItem => ({
      id,
      youtubeId: "dQw4w9WgXcQ",
      language: "FR",
      origin: "custom",
      title: "Vid",
      englishTitle: "Vid",
      channel: "Ch",
      keyPhrases: [],
      transcript: "Bonjour",
    });
    const keptVideos = await upsertCustomVideosBatch(supabase, "u1", [
      mkVideo(" custom-v1 "),
      mkVideo("custom-v1"),
    ]);
    expect(keptVideos).toEqual(["custom-v1"]);

    const mkLog = (id: string, updatedAt: string): AskLogEntry => ({
      id,
      threadKey: "general",
      title: "Ask",
      language: "JP",
      contextLabel: "Study",
      starred: false,
      messages: [{ id: "m1", role: "user", text: "q" }],
      createdAt: "2026-12-18T00:00:00.000Z",
      updatedAt,
    });
    const keptLogs = await upsertAskLogsBatch(supabase, "u1", [
      mkLog("__proto__", "2026-12-18T01:00:00.000Z"),
      mkLog(" log-1 ", "2026-12-18T01:00:00.000Z"),
      mkLog("log-1", "2026-12-18T02:00:00.000Z"),
    ]);
    expect(keptLogs).toEqual(["log-1"]);

    await deleteReaderVocabItem(supabase, "u1", "   ");
    await deleteReaderVocabItem(supabase, "u1", " __proto__ ");
    await deleteReaderVocabItem(supabase, "u1", " read-vocab-1 ");
    await deleteCustomReading(supabase, "u1", " custom-r1 ");
    await deleteAskLogRow(supabase, "u1", " log-1 ");
    expect(deletes).toEqual([
      { table: "user_custom_readings", id: "read-vocab-1" },
      { table: "user_custom_readings", id: "custom-r1" },
      { table: "user_ask_logs", id: "log-1" },
    ]);
  });

  it("sorts doc_sync_cursors by doc_id and deduplicates doc items in fetchCloudBackupPayload", async () => {
    const docItemA: StudyItem = {
      id: "doc-a-1",
      unitId: "defi-3-6",
      language: "FR",
      exerciseType: "vocab",
      isQuickEligible: true,
      payload: {
        word: "luciole",
        reading: "",
        meaning: "firefly",
        contextSentence: "",
        exampleSentence: "",
        exampleEnglish: "",
      },
    };
    const docItemDup: StudyItem = {
      id: "doc-b-1",
      unitId: "defi-3-6",
      language: "FR",
      exerciseType: "vocab",
      isQuickEligible: true,
      payload: {
        word: "luciole",
        reading: "",
        meaning: "firefly dup",
        contextSentence: "",
        exampleSentence: "",
        exampleEnglish: "",
      },
    };

    const makeTableQuery = (rows: unknown[], singleRow: unknown = null) => {
      const chain = {
        select: () => chain,
        eq: () => chain,
        in: () => chain,
        is: () => chain,
        order: () => chain,
        range: async () => ({ data: rows, error: null }),
        maybeSingle: async () => ({ data: singleRow, error: null }),
        then: (resolve: (v: { data: unknown[]; error: null }) => void) =>
          Promise.resolve({ data: rows, error: null }).then(resolve),
      };
      return chain;
    };

    const supabase = {
      from: (table: string) => {
        if (table === "doc_sync_cursors") {
          // Deliberately unsorted heap order: z-doc before a-doc
          return makeTableQuery([
            {
              doc_id: "z-doc",
              doc_kind: "fr_teacher",
              synced_block_hashes: { items: [docItemDup] },
              last_synced_at: "2026-12-18T00:00:00.000Z",
            },
            {
              doc_id: "a-doc",
              doc_kind: "fr_teacher",
              synced_block_hashes: { items: [docItemA] },
              last_synced_at: "2026-12-18T00:00:00.000Z",
            },
          ]);
        }
        return makeTableQuery([], null);
      },
    } as unknown as SupabaseClient;

    const payload = await fetchCloudBackupPayload(
      supabase,
      "u1",
      new Date("2026-12-18T00:00:00.000Z")
    );
    expect(payload).not.toBeNull();
    if (!payload) return;
    expect(payload.docSyncCursors?.map((c) => c.doc_id)).toEqual(["a-doc", "z-doc"]);
    // Sorted by doc_id -> a-doc wins over z-doc duplicate for "luciole"
    expect(payload.state.extraItems.map((i) => i.id)).toEqual(["doc-a-1"]);
  });
});

describe("Round 46 - Track 5 API routes & article extraction", () => {
  it("handles <!-- inside <script>, HTML5 empty comments, hidden h1 tags, and > inside quoted attributes", () => {
    const htmlWithScriptComment = `<!doctype html><html><head>
      <meta property="og:title" content="From N4 -> N3: Study Notes" />
      <script>const open = "<!--"; const h = "<h1>Loading...</h1>";</script>
      <noscript><h1>Please enable JavaScript</h1></noscript>
    </head><body>
      <!--><!---><article>
      <h1 data-crumb="Home > News">実際の記事タイトル</h1>
      <p data-note="a > b">日本語の記事を楽しく読んでいます。毎日少しずつ続けています。</p>
      <p>二つ目の段落も問題なく抽出されるはずです。</p>
      </article></body></html>`;

    const extracted = extractArticleFromHtml(htmlWithScriptComment, "https://example.com/jp");
    expect(extracted.title).toBe("From N4 -> N3: Study Notes");
    expect(extracted.paragraphs).toEqual([
      "日本語の記事を楽しく読んでいます。毎日少しずつ続けています。",
      "二つ目の段落も問題なく抽出されるはずです。",
    ]);

    const htmlWithoutOg = `<!doctype html><html><head>
      <script>var fallback = "<h1>Loading...</h1>";</script>
      <noscript><h1>Please enable JavaScript</h1></noscript>
    </head><body><article>
      <h1 data-crumb="Home > News">Heading Title</h1>
      <p>This is a full readable English article paragraph that should be extracted cleanly.</p>
    </article></body></html>`;
    expect(extractArticleFromHtml(htmlWithoutOg, "https://example.com/en").title).toBe(
      "Heading Title"
    );
  });

  it("sniffs quoted <meta http-equiv='Content-Type' content='text/html; charset=ISO-8859-1'> in /api/read/extract", async () => {
    mockCreateSupabaseServerClient.mockResolvedValue({
      auth: { getUser: async () => ({ data: { user: { id: "user-extract-1" } } }) },
    });
    mockDnsLookup.mockResolvedValue([{ address: "93.184.216.34", family: 4 }]);

    const latin1Html = `<!doctype html><html><head><meta http-equiv="Content-Type" content="text/html; charset=ISO-8859-1"><title>Café d'été</title></head><body><article><p>Voici une longue phrase française avec des accents comme été, café, élève et forêt.</p></article></body></html>`;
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
      ) => {
        const req = Object.assign(new EventEmitter(), {
          end: () => {
            const res = Object.assign(Readable.from([latin1Buf]), {
              statusCode: 200,
              headers: { "content-type": "text/html" },
            });
            cb(res);
          },
          destroy: () => {},
        });
        return req;
      }
    );

    const req = new Request("http://localhost/api/read/extract", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url: "https://example.com/fr-latin1" }),
    });
    const res = await readExtractPost(req);
    expect(res.status).toBe(200);
    const body = (await res.json()) as { title: string; body: string };
    expect(body.title).toBe("Café d'été");
    expect(body.body).toContain("française");
    expect(body.body).toContain("forêt");
  });
});

describe("Round 46 - Track 6 AI Layer & Syllabus", () => {
  it("resolves hyphenated JP romaji queries and uses word boundaries on multi-token Latin queries", () => {
    const teImasu = lookupCurriculumSyllabus({ query: "te-imasu", language: "JP" });
    expect(teImasu).toContain("MNN L14");

    // Multi-token "te miru" must NOT falsely match 8 unrelated early lessons via substring "te" in "polite"/"counter";
    // instead it falls back to the full syllabus index containing MNN L40 (V-てみます).
    const teMiru = lookupCurriculumSyllabus({ query: "te miru", language: "JP" });
    expect(teMiru).toContain("Full syllabus index:");
    expect(teMiru).toContain("MNN L40");

    // Multi-token FR "si imparfait" should rank Défi 3 U3 (si + imparfait) first ahead of "simple"/"simultanéité"
    const siImparfait = lookupCurriculumSyllabus({ query: "si imparfait", language: "FR" });
    expect(siImparfait.startsWith("Défi 3 U3")).toBe(true);
  });
});

describe("Round 46 - Track 7 Reading Helpers", () => {
  it("guards FR article nouns from verb conjugation, validates FR verb suffixes up to 8 chars, and expands plural/feminine/(e)/-soudre glossary forms", () => {
    const lookup = buildReadingWordLookup({
      language: "FR",
      allItems: [],
      glossary: [
        { word: "un souvenir", meaning: "memory" },
        { word: "un être", meaning: "being" },
        { word: "un navire", meaning: "ship" },
        { word: "un panier d’osier", meaning: "wicker basket" },
        { word: "enchanté(e)", meaning: "delighted" },
        { word: "embué", meaning: "misty" },
        { word: "se dissoudre", meaning: "to dissolve" },
        { word: "subir", meaning: "to undergo" },
        { word: "guetter", meaning: "to watch for" },
        { word: "souhaiter", meaning: "to wish" },
        { word: "relayer", meaning: "to relay" },
        { word: "venir", meaning: "to come" },
        { word: "dévisager", meaning: "to stare at" },
      ],
    });

    const matchedWords = (s: string) =>
      tokenizeTextWithGlossary(s, "FR", lookup)
        .filter((seg) => seg.entry)
        .map((seg) => [seg.text, seg.entry!.word]);

    expect(matchedWords("Je me souviens de toi.")).toEqual([]);
    expect(matchedWords("Il est ici.")).toEqual([]);
    expect(matchedWords("Ils naviguent sur ses navires.")).toEqual([["navires", "un navire"]]);
    expect(matchedWords("Deux paniers d’osier.")).toEqual([
      ["paniers d’osier", "un panier d’osier"],
    ]);
    expect(matchedWords("Elle est enchantée et embuée.")).toEqual([
      ["enchantée", "enchanté(e)"],
      ["embuée", "embué"],
    ]);
    expect(matchedWords("Le brouillard se dissout.")).toEqual([["dissout", "se dissoudre"]]);
    expect(matchedWords("Ils subissaient le froid.")).toEqual([["subissaient", "subir"]]);
    expect(matchedWords("Ils guetteraient l’horizon.")).toEqual([["guetteraient", "guetter"]]);
    expect(matchedWords("J’ai fait le souhait.")).toEqual([]);
    expect(matchedWords("Il prend le relais.")).toEqual([]);
    expect(matchedWords("Le ciel s’assombrit et le vent souffle.")).toEqual([]);
    expect(matchedWords("Il s’arrête et la dévisage.")).toEqual([["dévisage", "dévisager"]]);
  });

  it("gates JP 2-char kana glossary verbs, supports 〜しない/kami-ichidan/compound-aux matches, and merges shipped-story kana words", () => {
    const jpLookup = buildReadingWordLookup({
      language: "JP",
      allItems: [],
      glossary: [
        { word: "びく", meaning: "wicker fish basket, creel" },
        { word: "とる", meaning: "to take" },
        { word: "ふる", meaning: "to fall (rain, snow)" },
        { word: "ともる", meaning: "to be lit" },
        { word: "微動だにしない", reading: "びどうだにしない", meaning: "not move an inch" },
        { word: "降りる", reading: "おりる", meaning: "to go down" },
        { word: "手繰り上がる", reading: "たぐりあがる", meaning: "to climb up hand over hand" },
      ],
    });

    const jpMatched = (s: string) =>
      tokenizeTextWithGlossary(s, "JP", jpLookup)
        .filter((seg) => seg.entry)
        .map((seg) => [seg.text, seg.entry!.word]);

    // 2-char kana noun びく must NOT match mid-word びいた inside ひびいた
    expect(jpMatched("音がひびいた。")).toEqual([]);
    // 2-char kana -る glossary verbs match conjugated forms
    expect(jpMatched("てにとってみた。")).toEqual([["とって", "とる"]]);
    expect(jpMatched("あめがふっている。")).toEqual([["ふっている", "ふる"]]);
    // Curated glossary masu stem before compound auxiliary はじめていました
    expect(jpMatched("明かりがぽつぽつとともりはじめていました。")).toEqual([
      ["ともり", "ともる"],
    ]);
    // Kanji 〜しない, kami-ichidan bare ren'youkei, and kanji compound auxiliary
    expect(lookupJpKanjiDefinition("微動", "だにしませんでした。", jpLookup)?.word).toBe(
      "微動だにしない"
    );
    expect(lookupJpKanjiDefinition("降", "り、外に出た。", jpLookup)?.word).toBe("降りる");
    expect(lookupJpKanjiDefinition("手繰り上", "がり始めました。", jpLookup)?.word).toBe(
      "手繰り上がる"
    );

    // Shipped-story kana segmentation merges
    const words = (s: string, opts?: Parameters<typeof segmentJpPlainTappableWords>[1]) =>
      segmentJpPlainTappableWords(s, opts).map((w) => w.text);
    expect(words("しねぼうしてしまい、", { leadingKanji: "少" })).toContain("ねぼう");
    expect(words("しねぼうしてしまい、", { leadingKanji: "少" })).not.toContain("ぼうし");
    expect(words("『つばきへ』")).toEqual(["つばき"]);
    expect(words("あわてて")).toEqual(["あわてて"]);
    expect(words("がひびいていたのに」")).toEqual(["ひびいていた"]);
    expect(words("をきざんでいます。")).toEqual(["きざんでいます"]);
    expect(words("がともっていた。")).toEqual(["ともっていた"]);
    expect(words("にすすっています。")).toEqual(["すすっています"]);
    expect(words("がくらんでしまいました。")).toEqual(["くらんで"]);
    expect(words("ページをめくっていると、")).toEqual(["ページ", "めくっている"]);
    expect(words("をむしり")).toEqual(["むしり"]);
    expect(words("をとかして")).toEqual(["とかして"]);
    expect(words("がすべり")).toEqual(["すべり"]);
    expect(words("をころげ")).toEqual(["ころげ"]);
    // Existing tested contract preserved
    expect(words("かっていく", { leadingKanji: "向" })).toEqual(["いく"]);
  });
});

describe("Round 46 - Track 8 JP Counter Cloze Hints", () => {
  it("formats grammatically natural EN and PT counter hints for ?, 1, feminine nouns, and ordinals/months", () => {
    const stepFor = (itemId: string, num: string) => {
      const guide = JP_COUNTER_GUIDES[itemId];
      const order = getShuffledCounterOrder(itemId, guide.testNums, 0);
      const idx = order.indexOf(num);
      return getCounterClozeStep(itemId, idx, 0)!;
    };

    expect(stepFor("mnn-4-v-o-clock-13", "?").hintEn).toBe("what time");
    expect(stepFor("mnn-4-v-o-clock-13", "?").hintPt).toBe("que horas");
    expect(stepFor("mnn-5-v-th-month-of-the-year-33", "?").hintEn).toBe("which month");
    expect(stepFor("mnn-5-v-th-month-of-the-year-33", "?").hintPt).toBe("qual mês");
    expect(stepFor("mnn-5-v-th-month-of-the-year-33", "4").hintEn).toBe("April (month 4)");
    expect(stepFor("mnn-5-v-th-month-of-the-year-33", "4").hintPt).toBe("abril (mês 4)");
    expect(stepFor("mnn-5-v-th-day-of-the-month--48", "14").hintEn).toBe("day 14");
    expect(stepFor("mnn-5-v-th-day-of-the-month--48", "14").hintPt).toBe("dia 14");
    expect(stepFor("mnn-3-v-th-floor-30", "2").hintEn).toBe("2nd floor");
    expect(stepFor("mnn-3-v-th-floor-30", "2").hintPt).toBe("2º andar");
    expect(stepFor("mnn-11-v-times-counter-20", "?").hintPt).toBe("quantas (vezes)");
    const cupsQuestion = stepFor("mnn-40-v-counter-for-cups-glass-30", "?");
    expect(cupsQuestion.hintPt).toMatch(/^quant[ao]s \(.+\)$/);
    const koOne = stepFor("mnn-34-v-counter-ko-2ed", "1");
    expect(koOne.hintEn).toMatch(/^1 .+[^s]$/);
    expect(koOne.hintPt).toMatch(/^1 .+[^s]$/);

    // Every step in a full 11-step cycle of all 13 pooled object/event/number counters uses a distinct prompt
    const pooledCounterIds = [
      "mnn-34-v-counter-ko-2ed",
      "mnn-40-v-counter-for-long-cylin-29",
      "mnn-40-v-counter-for-cups-glass-30",
      "mnn-38-v-counter-for-books-and-26",
      "mnn-11-v-counter-for-flat-obj-19",
      "mnn-11-v-counter-for-machines-18",
      "mnn-11-v-people-counter-17",
      "mnn-11-v-times-counter-20",
      "mnn-11-v-counter-hiki-appendix",
      "mnn-11-v-counter-ken-appendix",
      "mnn-11-v-counter-soku-appendix",
      "mnn-11-v-counter-chaku-appendix",
      "mnn-31-v-number-for-trains-ty-22",
    ];
    for (const counterId of pooledCounterIds) {
      const prompts = new Set(
        Array.from({ length: 11 }, (_, idx) => {
          const step = getCounterClozeStep(counterId, idx, 0)!;
          return `${step.before}__${step.after}`;
        })
      );
      expect(prompts.size).toBe(11);
    }

    const gou7 = stepFor("mnn-31-v-number-for-trains-ty-22", "7");
    expect(gou7.reading).toBe("ななごう");
    expect(gou7.acceptedAnswers).toContain("しちごう");
    expect(gou7.acceptedAnswers).toContain("7号");
    expect(gou7.hintEn).toMatch(/No\. 7$/);
    expect(gou7.hintPt).toMatch(/nº 7$/);
    const gouQ = stepFor("mnn-31-v-number-for-trains-ty-22", "?");
    expect(gouQ.reading).toBe("なんごう");
    expect(gouQ.hintEn).toMatch(/^which (?:train|typhoon) number$/);
    expect(gouQ.hintPt).toMatch(/^qual número \((?:trem|tufão)\)$/);
  });
});
