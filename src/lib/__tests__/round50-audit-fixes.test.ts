import { EventEmitter } from "node:events";
import { Readable } from "node:stream";
import { afterEach, describe, expect, it, vi } from "vitest";
import { computeDefiSubLessonToggle } from "@/lib/defi-lessons";
import { createInitialReviewState } from "@/lib/fsrs";
import { annotateJapaneseText, getMasteredJapaneseWords } from "@/lib/furigana";
import {
  addSavedForLaterForDate,
  applySavedForLaterDelta,
  removeSavedForLaterForDate,
} from "@/lib/saved-for-later";
import { retireCompetingActiveUnits } from "@/lib/unit-limits";
import { createBackupPayload, parseBackupPayload, sanitizeEssayGradingResult } from "@/lib/backup";
import { segmentEssayWithCorrections } from "@/lib/essay-annotations";
import { extractArticleFromHtml } from "@/lib/article-extract";
import { playCachedAudioOrTts } from "@/lib/audio/cached-audio";
import { buildReadingWordLookup, tokenizeTextWithGlossary } from "@/lib/reading-helpers";
import { buildStudyCalendarMap } from "@/lib/study-calendar";
import {
  condenseOrchardHarvests,
  getEnabledOrchardLanguages,
  getOrchardPlant,
} from "@/lib/orchard";
import { maxDuration as syncDocsCronMaxDuration } from "@/app/api/cron/sync-docs/route";
import { maxDuration as dailyBackupCronMaxDuration } from "@/app/api/cron/daily-backup/route";
import type {
  CurriculumUnit,
  NookStoreState,
  OrchardHarvestEvent,
  OrchardState,
  ReviewState,
  SavedForLaterState,
  StudyItem,
  WeakSpotMemory,
} from "@/types/nook";

const { mockDnsLookup, mockHttpsRequest, mockRequireAllowedAiUser } = vi.hoisted(() => ({
  mockDnsLookup: vi.fn(),
  mockHttpsRequest: vi.fn(),
  mockRequireAllowedAiUser: vi.fn(),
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

import { POST as readExtractPost } from "@/app/api/read/extract/route";

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  mockDnsLookup.mockReset();
  mockHttpsRequest.mockReset();
  mockRequireAllowedAiUser.mockReset();
});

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

function makeBaseState(studyDate = "2026-12-18"): NookStoreState {
  return {
    unitStates: {},
    reviewStates: {},
    dailyEffort: {
      studyDate,
      effortPoints: 25,
      dailyStageAwarded: false,
    },
    gardenActive: {
      speciesId: "camellia",
      language: "JP",
      stage: 0,
    },
    gardenBlooms: [],
    compositions: [],
    extraItems: [],
    settings: {
      showAllLang: true,
      autoGuidedKanji: true,
      autoPlayAudio: false,
      theme: "dark",
      uiLocale: "en",
      tripModeStartedAt: null,
      essayCredits: 2,
      essayNextCreditAt: "2026-12-25T00:00:00.000Z",
      lastDocsSyncedAt: null,
    },
  };
}

describe("Round 50 audit fixes", () => {
  it("Track 2: retireCompetingActiveUnits rejects prototype keys and non-integer targetDefiLessonIndex", () => {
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
      {
        id: "mnn-1",
        code: "MNN L1",
        title: "Lesson 1",
        language: "JP",
        sortOrder: 3,
        track: "mnn",
      },
    ];

    const maliciousMap = JSON.parse(
      '{"__proto__": [0], "constructor": [1], "defi-3-1": [2], "defi-3-2": [1]}'
    ) as Record<string, number[]>;
    const res = retireCompetingActiveUnits({
      units,
      unitStates: { "defi-3-1": "sprint", "defi-3-2": "sprint" },
      targetUnitId: "defi-3-2",
      targetMode: "sprint",
      targetDefiLessonIndex: 1,
      defiSprintLessons: maliciousMap,
    });
    expect(Array.isArray(Object.getPrototypeOf(res.nextDefiSprintLessons))).toBe(false);
    expect(Object.hasOwn(res.nextDefiSprintLessons ?? {}, "__proto__")).toBe(false);
    expect(Object.hasOwn(res.nextDefiSprintLessons ?? {}, "constructor")).toBe(false);
    expect(res.nextDefiSprintLessons).toEqual({ "defi-3-2": [1] });

    // Non-Défi target with only __proto__ in defiSprintLessons must mark sanitizedChange = true and clear it
    const protoOnly = JSON.parse('{"__proto__": [0]}') as Record<string, number[]>;
    const mnnRes = retireCompetingActiveUnits({
      units,
      unitStates: { "mnn-1": "locked" },
      targetUnitId: "mnn-1",
      targetMode: "sprint",
      defiSprintLessons: protoOnly,
    });
    expect(mnnRes.defiSprintLessonsChanged).toBe(true);
    expect(mnnRes.nextDefiSprintLessons).toBeUndefined();

    // Non-integer / negative targetDefiLessonIndex must not be written
    const badIndexRes = retireCompetingActiveUnits({
      units,
      unitStates: { "defi-3-2": "sprint" },
      targetUnitId: "defi-3-2",
      targetMode: "sprint",
      targetDefiLessonIndex: 1.5,
      defiSprintLessons: undefined,
    });
    expect(badIndexRes.nextDefiSprintLessons).toBeUndefined();
  });

  it("Track 2: saved-for-later ignores corrupted non-ISO dates and defi-lessons filters non-integer indices", () => {
    const corrupted: SavedForLaterState = { date: "not-a-date", ids: ["old"] };
    expect(applySavedForLaterDelta(corrupted, { date: "2026-12-18", add: "card-1" })).toEqual({
      date: "2026-12-18",
      ids: ["card-1"],
    });
    expect(addSavedForLaterForDate(corrupted, "card-1", "2026-12-18")).toEqual({
      date: "2026-12-18",
      ids: ["card-1"],
    });
    expect(removeSavedForLaterForDate(corrupted, "old", "2026-12-18")).toBeUndefined();

    const toggled = computeDefiSubLessonToggle({
      unitId: "defi-3-6",
      lessonIndex: 1.5,
      checked: true,
      currentStatus: "locked",
    });
    expect(toggled.nextStatus).toBe("locked");
    expect(toggled.nextDefiUnlockedLessons).toEqual({});
  });

  it("Track 2: furigana handles corrupted weakSpot/masteredAt strictly and keeps 々[...] ruby in studiedKanji mode", () => {
    const rev = createInitialReviewState("jp-vocab-1", { now: new Date("2026-12-18T12:00:00Z") });
    rev.fsrsCard.scheduled_days = 30;
    rev.masteredAt = "2026-12-01T00:00:00.000Z";
    rev.weakSpot = { active: "false" } as unknown as WeakSpotMemory;

    const blankMasteredRev = createInitialReviewState("jp-vocab-2", {
      now: new Date("2026-12-18T12:00:00Z"),
    });
    blankMasteredRev.fsrsCard.scheduled_days = 0;
    blankMasteredRev.masteredAt = "   ";

    const items = [
      {
        id: "jp-vocab-1",
        unitId: "mnn-1",
        language: "JP",
        exerciseType: "vocab",
        isQuickEligible: true,
        payload: { word: "先生", reading: "せんせい", meaning: "teacher" },
      },
      {
        id: "jp-vocab-2",
        unitId: "mnn-1",
        language: "JP",
        exerciseType: "vocab",
        isQuickEligible: true,
        payload: { word: "学生", reading: "がくせい", meaning: "student" },
      },
    ] as StudyItem[];

    const reviewStates: Record<string, ReviewState> = {
      "jp-vocab-1": rev,
      "jp-vocab-2": blankMasteredRev,
    };
    const mastered = getMasteredJapaneseWords(reviewStates, items);
    expect(mastered.exactWords.has("先生")).toBe(true);
    expect(mastered.exactWords.has("学生")).toBe(false);

    const unstudied = annotateJapaneseText("様[さま]々[ざま]な", new Set(), false);
    expect(unstudied).toEqual([
      { text: "様", furigana: "さま" },
      { text: "々", furigana: "ざま" },
      { text: "な" },
    ]);

    const studied = annotateJapaneseText("様[さま]々[ざま]な", new Set(["様"]), false);
    expect(studied).toEqual([{ text: "様" }, { text: "々" }, { text: "な" }]);
  });

  it("Track 4: backup parse and sanitizeEssayGradingResult harden partial/malformed compositions[].grading", () => {
    const clean = sanitizeEssayGradingResult(
      {
        score: 8,
        corrections: "not-an-array",
        patternsUsed: [123, "〜ている"],
        kanjiUsed: null,
        kanaForLearnedKanji: [null, { kana: "がっこう", kanji: "学校" }],
      },
      "JP"
    );
    expect(clean.accuracyScore).toBe(0);
    expect(clean.aspectScores).toBeUndefined();
    expect(clean.corrections).toEqual([]);
    expect(clean.patternsUsed).toEqual(["〜ている"]);
    expect(clean.kanjiUsed).toEqual([]);
    expect(clean.kanaForLearnedKanji).toEqual([{ kana: "がっこう", kanji: "学校", unitCode: "" }]);
    expect(() => segmentEssayWithCorrections("今日は晴れ。", clean.corrections)).not.toThrow();

    const defaults = makeBaseState();
    const payload = createBackupPayload(defaults, new Date("2026-12-18T12:00:00Z"));
    (payload.state as unknown as { compositions: unknown[] }).compositions = [
      {
        id: "comp-1",
        language: "FR",
        prompt: "Parlez de votre journée",
        essayText: "Aujourd'hui il pleut.",
        grading: { accuracyScore: 84, naturalnessSummary: 999 },
        createdAt: "2026-12-18T10:00:00Z",
        extraKey: "should-be-stripped",
      },
    ];
    const parsed = parseBackupPayload(JSON.stringify(payload), defaults, "en");
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    expect(parsed.state.compositions).toHaveLength(1);
    const comp = parsed.state.compositions[0];
    expect(comp.grading.accuracyScore).toBe(84);
    expect(comp.grading.naturalnessSummary).toBe("");
    expect(Array.isArray(comp.grading.corrections)).toBe(true);
    expect(Array.isArray(comp.grading.patternsUsed)).toBe(true);
    expect("extraKey" in comp).toBe(false);
  });

  it("Track 5: article-extract skips <title> RCDATA, strips <iframe>/<textarea>, and preserves literal angle-bracket titles", () => {
    const htmlWithDecoyTitle = `<!doctype html>
      <html>
        <head>
          <title>Guide to <article></article>, <main></main>, <h1>, and <p> tags in HTML5</title>
        </head>
        <body>
          <iframe src="https://ads.example.com"><h1>Ad Banner Fallback</h1></iframe>
          <p>Cookie banner text outside the article element.</p>
          <article>
            <p>First real article paragraph with enough prose to be extracted cleanly.</p>
            <textarea></article><p>Fake code inside textarea should never leak.</p></textarea>
            <p>Second real article paragraph after the textarea form control.</p>
          </article>
        </body>
      </html>`;
    const extracted = extractArticleFromHtml(htmlWithDecoyTitle, "https://example.com/guide");
    expect(extracted.title).toBe("Guide to <article></article>, <main></main>, <h1>, and <p> tags in HTML5");
    expect(extracted.paragraphs).toHaveLength(2);
    expect(extracted.paragraphs[0]).toContain("First real article paragraph");
    expect(extracted.paragraphs[1]).toContain("Second real article paragraph");
    expect(extracted.paragraphs.join(" ")).not.toContain("Cookie banner");
    expect(extracted.paragraphs.join(" ")).not.toContain("Fake code inside textarea");
  });

  it("Track 5: /api/read/extract maps <meta charset=utf-16> to UTF-8, falls back past invalid charsets, handles nested <template>, and cron routes export maxDuration = 60", async () => {
    expect(syncDocsCronMaxDuration).toBe(60);
    expect(dailyBackupCronMaxDuration).toBe(60);

    mockRequireAllowedAiUser.mockResolvedValue({
      allowed: true,
      userId: "user-1",
      email: "user@example.com",
      isAdmin: false,
    });
    mockDnsLookup.mockResolvedValue([{ address: "93.184.216.34", family: 4 }]);

    // Case 1: UTF-8 page declaring <meta charset="utf-16"> must decode as UTF-8 per WHATWG §13.2.2.2
    const utf16MetaHtml = Buffer.from(
      '<!doctype html><html><head><meta charset="utf-16"><title>Café de Paris</title></head><body><article><p>Bonjour, voici un paragraphe en français avec des accents éàç.</p><p>Et un deuxième paragraphe complet pour valider l’extraction UTF-8.</p></article></body></html>',
      "utf8"
    );
    makeHttpsMock(200, { "content-type": "text/html" }, utf16MetaHtml);
    const res1 = await readExtractPost(
      new Request("http://localhost/api/read/extract", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: "https://example.com/utf16-meta", uiLocale: "en" }),
      })
    );
    expect(res1.status).toBe(200);
    const data1 = (await res1.json()) as { title: string; paragraphs: string[] };
    expect(data1.title).toBe("Café de Paris");
    expect(data1.paragraphs[0]).toContain("accents éàç");

    // Case 2: invalid HTTP charset=none + invalid <meta charset="invalid"> + nested <template> decoy utf-8 -> falls back to real Shift_JIS meta
    const sjisPara = Buffer.from([
      0x93, 0xfa, 0x96, 0x7b, 0x8c, 0xea, 0x82, 0xcc, 0x8b, 0x4c, 0x8e, 0x96, 0x82, 0xc5, 0x82,
      0xb7, 0x81, 0x42, 0x82, 0xb1, 0x82, 0xea, 0x82, 0xcd, 0x83, 0x65, 0x83, 0x58, 0x83, 0x67,
      0x82, 0xcc, 0x92, 0x69, 0x97, 0x8e, 0x82, 0xc5, 0x82, 0xb7, 0x81, 0x42,
    ]);
    const prefix = Buffer.from(
      '<!doctype html><html><head><meta charset="invalid"><template><template>inner</template><meta charset="utf-8"></template><meta charset="shift_jis"><title>JP</title></head><body><article><p>',
      "ascii"
    );
    const suffix = Buffer.from("</p></article></body></html>", "ascii");
    makeHttpsMock(
      200,
      { "content-type": "text/html; charset=none" },
      Buffer.concat([prefix, sjisPara, suffix])
    );
    const res2 = await readExtractPost(
      new Request("http://localhost/api/read/extract", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: "https://example.com/sjis-fallback", uiLocale: "en" }),
      })
    );
    expect(res2.status).toBe(200);
    const data2 = (await res2.json()) as { paragraphs: string[] };
    expect(data2.paragraphs[0]).toContain("日本語の記事です");
  });

  it("Track 6: playCachedAudioOrTts sets defaultPlaybackRate alongside playbackRate", () => {
    const prevUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    process.env.NEXT_PUBLIC_SUPABASE_URL = "https://example.supabase.co";
    const created: Array<{ defaultPlaybackRate: number; playbackRate: number; src: string }> = [];
    class MockAudio {
      crossOrigin = "";
      preload = "";
      src = "";
      defaultPlaybackRate = 1.0;
      playbackRate = 1.0;
      preservesPitch = false;
      webkitPreservesPitch = false;
      onplaying: (() => void) | null = null;
      onended: (() => void) | null = null;
      onerror: (() => void) | null = null;
      constructor() {
        created.push(this);
      }
      play() {
        return Promise.resolve();
      }
      pause() {}
      removeAttribute() {}
      load() {}
    }
    vi.stubGlobal("window", {});
    vi.stubGlobal("navigator", { onLine: true });
    vi.stubGlobal("Audio", MockAudio);
    try {
      playCachedAudioOrTts({
        objectKey: "listening/fr/test-clip-v0.mp3",
        fallbackText: "Bonjour",
        language: "FR",
        rate: 0.8,
      });
      expect(created).toHaveLength(1);
      expect(created[0].defaultPlaybackRate).toBe(0.8);
      expect(created[0].playbackRate).toBe(0.8);
    } finally {
      if (prevUrl === undefined) delete process.env.NEXT_PUBLIC_SUPABASE_URL;
      else process.env.NEXT_PUBLIC_SUPABASE_URL = prevUrl;
    }
  });

  it("Track 7: reading-helpers fixes PT -dor/-tor adjectives, leur/double-object clitics, and plural clitic noun homographs", () => {
    const ptLookup = buildReadingWordLookup({
      language: "FR",
      glossary: [
        { word: "effrayant", meaning: "assustador" },
        { word: "charmant", meaning: "encantador" },
        { word: "accueillant", meaning: "acolhedor" },
        { word: "protecteur", meaning: "protetor" },
      ],
      allItems: [],
      uiLocale: "pt",
    });
    const ptSegs = tokenizeTextWithGlossary(
      "Une voix effrayante, une ville charmante, une maison accueillante, des gestes protecteurs.",
      "FR",
      ptLookup
    );
    expect(ptSegs.find((s) => s.text === "effrayante")?.entry?.word).toBe("effrayant");
    expect(ptSegs.find((s) => s.text === "charmante")?.entry?.word).toBe("charmant");
    expect(ptSegs.find((s) => s.text === "accueillante")?.entry?.word).toBe("accueillant");
    expect(ptSegs.find((s) => s.text === "protecteurs")?.entry?.word).toBe("protecteur");

    const cliticLookup = buildReadingWordLookup({
      language: "FR",
      glossary: [
        { word: "parler", meaning: "to speak" },
        { word: "expliquer", meaning: "to explain" },
        { word: "raconter", meaning: "to tell" },
        { word: "promettre", meaning: "to promise" },
        { word: "porter", meaning: "to carry" },
        { word: "sortir", meaning: "to go out" },
        { word: "faire", meaning: "to do" },
        { word: "voir", meaning: "to see" },
        { word: "aller", meaning: "to go" },
      ],
      allItems: [],
      uiLocale: "en",
    });
    const cliticSegs = tokenizeTextWithGlossary(
      "Il leur parle, Marie leur expliquait la règle, il me le raconte et je te le promets.",
      "FR",
      cliticLookup
    );
    expect(cliticSegs.find((s) => s.text === "parle")?.entry?.word).toBe("parler");
    expect(cliticSegs.find((s) => s.text === "expliquait")?.entry?.word).toBe("expliquer");
    expect(cliticSegs.find((s) => s.text === "raconte")?.entry?.word).toBe("raconter");
    expect(cliticSegs.find((s) => s.text === "promets")?.entry?.word).toBe("promettre");

    const pluralNounSegs = tokenizeTextWithGlossary(
      "Les fenêtres et les portes, les entrées et les sorties, les chiffres et les faits, les photos et les vues, les jardins et les allées.",
      "FR",
      cliticLookup
    );
    for (const token of ["portes", "sorties", "faits", "vues", "allées"]) {
      expect(pluralNounSegs.find((s) => s.text === token)?.entry).toBeUndefined();
    }
  });

  it("Track 8: buildStudyCalendarMap uses sanitized storedLog and orchard getters/condenser guard malformed data", () => {
    const state = makeBaseState("2026-12-18");
    state.settings.studyCalendar = {
      "2026-12-18": {
        effortPoints: 10,
        cardsReviewed: 2,
        languages: {} as unknown as Array<"JP" | "FR">,
      },
    };
    const calendarMap = buildStudyCalendarMap({
      state,
      langFilter: "JP",
      locale: "en",
      now: new Date("2026-12-18T15:00:00Z"),
    });
    expect(calendarMap.get("2026-12-18")?.effortPoints).toBe(25);

    const brokenOrchard = { harvests: "not-an-array" } as unknown as OrchardState;
    expect(
      getEnabledOrchardLanguages({
        koreaderSync: undefined,
        orchard: brokenOrchard,
        isAdmin: false,
      })
    ).toEqual([]);
    const sanitizedPlant = getOrchardPlant(
      { active: { PT: { speciesId: "unknown-fruit", stage: 99 } } } as unknown as OrchardState,
      "PT"
    );
    expect(sanitizedPlant.language).toBe("PT");
    expect(sanitizedPlant.speciesId).not.toBe("unknown-fruit");
    expect(sanitizedPlant.stage).toBe(4);

    const defaultPlant = getOrchardPlant(
      { active: { PT: "corrupted" } } as unknown as OrchardState,
      "PT"
    );
    expect(defaultPlant.language).toBe("PT");
    expect(defaultPlant.stage).toBe(0);

    expect(condenseOrchardHarvests("bad" as unknown as OrchardHarvestEvent[])).toEqual([]);
    expect(
      condenseOrchardHarvests([
        null as unknown as OrchardHarvestEvent,
        {
          id: "h-bad",
          speciesId: "nonexistent" as OrchardHarvestEvent["speciesId"],
          language: "PT",
          harvestedAt: "2026-12-18T12:00:00.000Z",
        },
      ])
    ).toEqual([]);
  });
});
