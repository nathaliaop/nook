import fs from "node:fs";
import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";
import { createEmptyCard } from "ts-fsrs";
import { SEED_STUDY_ITEMS } from "@/data/curriculum-seed";
import { LEARNED_KANJI_KANA_MAP } from "@/data/learned-kanji-dict";
import { loadStudyItemPtOverlays, localizeStudyItem } from "@/i18n/localize";
import { lookupCurriculumSyllabus } from "@/lib/ai/curriculum-syllabus";
import { extractArticleFromHtml } from "@/lib/article-extract";
import { deriveAskLogTitle } from "@/lib/ask-logs";
import { parseBackupPayload } from "@/lib/backup";
import {
  attachExerciseVariants,
  getActiveExerciseVariantSlot,
  inferExerciseVariantForMessages,
  resolveExerciseVariant,
} from "@/lib/exercise-variants";
import { shiftReviewsForTripResume } from "@/lib/fsrs";
import { annotateJapaneseText } from "@/lib/furigana";
import { computeInlineSentenceDiff } from "@/lib/minor-slips";
import {
  buildReadingWordLookup,
  extractJpLookupTarget,
  lookupJpKanjiDefinition,
  segmentJpPlainTappableWords,
  splitParagraphIntoSentences,
  tokenizeTextWithGlossary,
} from "@/lib/reading-helpers";
import { getActiveSkippedStudyCards } from "@/lib/saved-for-later";
import { buildUnifiedSavedWords } from "@/lib/saved-words";
import { deleteReviewState, upsertReviewStates } from "@/lib/supabase/sync";
import {
  deduplicateExtractedDocItems,
  isValidDocSyncStudyItem,
} from "@/lib/vocab-filter";
import type { NookStoreState, ReviewState, StudyItem, UserSettings } from "@/types/nook";

const mockCreateSupabaseServerClient = vi.fn();
const mockReplayOfflineMutation = vi.fn();

vi.mock("@/lib/supabase/server", () => ({
  createSupabaseServerClient: (...args: unknown[]) => mockCreateSupabaseServerClient(...args),
}));

vi.mock("@/lib/supabase/sync", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/supabase/sync")>();
  return {
    ...actual,
    replayOfflineMutation: (...args: unknown[]) => mockReplayOfflineMutation(...args),
  };
});

import { POST as offlineReplayPost } from "@/app/api/sync/offline-replay/route";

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
      language: "JP",
      speciesId: "sakura",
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
  mockCreateSupabaseServerClient.mockReset();
  mockReplayOfflineMutation.mockReset();
});

describe("Round 45 - Track 2 Study Logic & FSRS", () => {
  it("guards non-string payload fields in vocab-filter without crashing", () => {
    const badJp = {
      id: "doc-bad-1",
      unitId: "mnn-1",
      language: "JP",
      exerciseType: "vocab",
      isQuickEligible: true,
      payload: { word: 123, reading: 456 },
    } as unknown as StudyItem;
    const badFr = {
      id: "doc-bad-2",
      unitId: "defi-1-1",
      language: "FR",
      exerciseType: "vocab",
      isQuickEligible: true,
      payload: { word: ["bonjour"] },
    } as unknown as StudyItem;

    expect(isValidDocSyncStudyItem(badJp)).toBe(false);
    expect(isValidDocSyncStudyItem(badFr)).toBe(false);
    expect(() => deduplicateExtractedDocItems([badJp, badFr], [])).not.toThrow();
  });

  it("never throws or emits undefined strings in buildUnifiedSavedWords for partial/null/unknown items", () => {
    const weirdItems: StudyItem[] = [
      {
        id: "read-vocab-fr-empty",
        unitId: "reader-vocab",
        language: "FR",
        exerciseType: "vocab",
        isQuickEligible: true,
        payload: {},
      } as unknown as StudyItem,
      {
        id: "doc-jp-cloze-empty",
        unitId: "mnn-1",
        language: "JP",
        exerciseType: "cloze",
        isQuickEligible: true,
        sourceRef: "Google Docs (jp)",
        payload: {},
      } as unknown as StudyItem,
      {
        id: "doc-jp-null-payload",
        unitId: "mnn-1",
        language: "JP",
        exerciseType: "vocab",
        isQuickEligible: true,
        sourceRef: "Google Docs (jp)",
        payload: null,
      } as unknown as StudyItem,
      {
        id: "doc-jp-unknown-type",
        unitId: "mnn-1",
        language: "JP",
        exerciseType: "bogus",
        isQuickEligible: true,
        sourceRef: "Google Docs (jp)",
        payload: {},
      } as unknown as StudyItem,
    ];

    const rows = buildUnifiedSavedWords({
      allItems: weirdItems,
      koreaderCards: [],
      koreaderSyncSettings: undefined,
      reviewStates: {},
      langFilter: "ALL",
      isAdmin: true,
      isPt: false,
    });

    expect(rows).toHaveLength(4);
    for (const row of rows) {
      expect(typeof row.front).toBe("string");
      expect(typeof row.meaning).toBe("string");
      expect(typeof row.baseFront).toBe("string");
      expect(typeof row.baseMeaning).toBe("string");
    }
    expect(rows[1].front).toBe("[___]");
  });

  it("never emits whitespace-only replace ops in computeInlineSentenceDiff", () => {
    const cases: Array<[string, string, "FR" | "JP"]> = [
      ["Je suis  allé à Paris.", "Je suis vraiment allé à Paris.", "FR"],
      ["Je suis vraiment allé à Paris.", "Je suis  allé à Paris.", "FR"],
      ["私は 行きます。", "私は明日行きます。", "JP"],
    ];
    for (const [typed, model, lang] of cases) {
      const ops = computeInlineSentenceDiff(typed, model, lang);
      expect(ops).not.toBeNull();
      for (const op of ops ?? []) {
        if (op.type === "replace") {
          expect((op.typed ?? "").trim().length).toBeGreaterThan(0);
          expect((op.corrected ?? "").trim().length).toBeGreaterThan(0);
        }
      }
    }
  });

  it("annotates polyphonic 空く and 〜で降りる correctly in annotateJapaneseText", () => {
    const fmt = (s: string) =>
      annotateJapaneseText(s, new Set<string>(), true)
        .map((seg) => (seg.furigana ? `${seg.text}[${seg.furigana}]` : seg.text))
        .join("");

    expect(fmt("お腹が空いた。")).toContain("お腹が空[おなかがす]いた。");
    expect(fmt("おなかが空きました。")).toContain("おなかが空[す]きました。");
    expect(fmt("この道は空いています。")).toContain("道は空[みちはす]いています。");
    expect(fmt("席は空いていますか。")).toContain("空[あ]いていますか。");
    expect(fmt("次の駅で降ります。")).toContain("で降[お]ります。");
  });

  it("safely ignores non-array variants and options in exercise-variants.ts", () => {
    const badCloze = {
      id: "c1",
      unitId: "mnn-1",
      language: "JP",
      exerciseType: "cloze",
      isQuickEligible: true,
      payload: { before: "a", after: "b", variants: "not-an-array" },
    } as unknown as StudyItem;
    const badObjVariants = {
      id: "c2",
      unitId: "mnn-1",
      language: "JP",
      exerciseType: "cloze",
      isQuickEligible: true,
      payload: { before: "a", after: "b", variants: {} },
    } as unknown as StudyItem;
    const badNuance = {
      id: "n1",
      unitId: "defi-3-6",
      language: "FR",
      exerciseType: "nuance",
      isQuickEligible: true,
      payload: { prompt: "p", options: null, variants: [{ prompt: "p2", options: null }] },
    } as unknown as StudyItem;

    expect(resolveExerciseVariant(badCloze, undefined, 1)).toBe(badCloze);
    expect(getActiveExerciseVariantSlot(badCloze, undefined, 1)).toBe(0);
    expect(() =>
      attachExerciseVariants([badObjVariants], {
        c2: {
          exerciseType: "cloze",
          variants: [
            {
              cue: "c",
              before: "a",
              baseVerb: "v",
              after: "b",
              acceptedAnswers: ["x"],
              answerDisplay: "x",
              explanation: "e",
            },
          ],
        },
      })
    ).not.toThrow();
    expect(() => inferExerciseVariantForMessages(badNuance, [{ text: "p2" }])).not.toThrow();
  });

  it("skips unsafe prototype keys in shiftReviewsForTripResume and getActiveSkippedStudyCards", () => {
    const maliciousReviews = JSON.parse(
      JSON.stringify({
        __proto__: {
          itemId: "__proto__",
          fsrsCard: createEmptyCard(new Date("2026-12-10T00:00:00.000Z")),
          sprintRightCount: 0,
          isBacklogTrickle: false,
          deferredUntil: null,
          lapseCount: 0,
          lastMissedAt: null,
        },
      })
    ) as Record<string, ReviewState>;

    const shifted = shiftReviewsForTripResume(
      maliciousReviews,
      "2026-12-10T00:00:00.000Z",
      new Date("2026-12-18T00:00:00.000Z")
    );
    expect(Object.getPrototypeOf(shifted)).toBe(Object.prototype);

    const maliciousSkipped = JSON.parse(
      '{"__proto__": {"until": 999999, "studyDate": "2026-12-18"}}'
    );
    const active = getActiveSkippedStudyCards(maliciousSkipped, 1000, "2026-12-18");
    expect(Object.getPrototypeOf(active)).toBe(Object.prototype);
    expect((active as Record<string, unknown>).until).toBeUndefined();
  });
});

describe("Round 45 - Track 4 Sync & Backup hardening", () => {
  it("rejects non-string term fields, non-numeric Défi coercions, and untrimmed Défi keys in backup.ts", () => {
    const defaults = makeBaseState();
    const raw = JSON.stringify({
      version: 1,
      exportedAt: "2026-12-18T00:00:00.000Z",
      state: {
        ...defaults,
        settings: {
          ...defaults.settings,
          essayCredits: "",
          defiUnlockedLessons: { "defi-3-6": [null, false, "", true], " defi-3-5 ": [0, 1] },
          defiSprintLessons: { "defi-3-6": [null, true], " defi-3-5 ": [1] },
          defiVocabPrepLessons: { "defi-3-6": ["", false] },
        },
        extraItems: [
          {
            id: "doc-bad-num-word",
            unitId: "mnn-1",
            language: "JP",
            exerciseType: "vocab",
            payload: { word: 123 },
          },
          {
            id: "read-vocab-bad-reading",
            unitId: "reader-vocab",
            language: "JP",
            exerciseType: "vocab",
            payload: { word: "猫", reading: 456 },
          },
          {
            id: "read-vocab-ok-empty",
            unitId: "reader-vocab",
            language: "FR",
            exerciseType: "vocab",
            payload: {},
          },
        ],
      },
      docSyncCursors: [
        {
          doc_id: "d1",
          doc_kind: "jp_teacher",
          synced_block_hashes: {
            hashes: ["h1"],
            items: [
              {
                id: "doc-cursor-bad",
                unitId: "mnn-1",
                language: "JP",
                exerciseType: "kanji",
                payload: { targetKanji: "漢", fullWord: 999 },
              },
            ],
          },
          last_synced_at: null,
        },
      ],
    });

    const parsed = parseBackupPayload(raw, defaults);
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;

    expect(parsed.state.settings.essayCredits).toBe(defaults.settings.essayCredits);
    expect(parsed.state.settings.defiUnlockedLessons).toEqual({ "defi-3-5": [0, 1] });
    expect(parsed.state.settings.defiSprintLessons).toEqual({ "defi-3-5": [1] });
    expect(parsed.state.settings.defiVocabPrepLessons).toBeUndefined();
    expect(parsed.state.extraItems.map((i) => i.id)).toEqual(["read-vocab-ok-empty"]);
    const cursorHashes = parsed.docSyncCursors?.[0].synced_block_hashes as { items: StudyItem[] };
    expect(cursorHashes.items).toHaveLength(0);
  });

  it("trims, validates, and deduplicates review item_ids in upsertReviewStates and deleteReviewState", async () => {
    const upsertedBatches: Array<Array<Record<string, unknown>>> = [];
    const deletedIds: string[] = [];
    const supabase = {
      from: () => ({
        upsert: (rows: Array<Record<string, unknown>>) => {
          upsertedBatches.push(rows);
          return Promise.resolve({ error: null });
        },
        delete: () => ({
          eq: () => ({
            eq: (_col: string, id: string) => {
              deletedIds.push(id);
              return Promise.resolve({ error: null });
            },
          }),
        }),
      }),
    } as unknown as SupabaseClient;

    const baseCard = createEmptyCard(new Date("2026-12-18T00:00:00.000Z"));
    const mk = (itemId: string, sprintRightCount = 0): ReviewState => ({
      itemId,
      fsrsCard: baseCard,
      sprintRightCount,
      isBacklogTrickle: false,
      deferredUntil: null,
      lapseCount: 0,
      lastMissedAt: null,
    });

    const kept = await upsertReviewStates(supabase, "u1", [
      mk("   "),
      mk(" __proto__ "),
      mk("mnn-1-v1", 1),
      mk(" mnn-1-v1 ", 2),
    ]);

    expect(kept).toEqual(["mnn-1-v1"]);
    expect(upsertedBatches).toHaveLength(1);
    expect(upsertedBatches[0]).toHaveLength(1);
    expect(upsertedBatches[0][0].item_id).toBe("mnn-1-v1");
    expect(upsertedBatches[0][0].sprint_right_count).toBe(2);

    await deleteReviewState(supabase, "u1", "   ");
    await deleteReviewState(supabase, "u1", " constructor ");
    await deleteReviewState(supabase, "u1", " mnn-1-v1 ");
    expect(deletedIds).toEqual(["mnn-1-v1"]);
  });
});

describe("Round 45 - Track 5 API routes & article extraction", () => {
  it("accepts valid scalar-string savedForLaterDelta and deletedItemDelta in offline-replay and rejects arrays", async () => {
    mockCreateSupabaseServerClient.mockResolvedValue({
      auth: { getUser: async () => ({ data: { user: { id: "user-1" } } }) },
    });
    mockReplayOfflineMutation.mockResolvedValue(undefined);

    const req = new Request("http://localhost/api/sync/offline-replay", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        mutations: [
          {
            id: "m-valid-sfl",
            kind: "upsert_settings",
            settings: {},
            savedForLaterDelta: { date: "2026-12-18", add: "mnn1-v1" },
          },
          {
            id: "m-valid-del",
            kind: "upsert_settings",
            settings: {},
            deletedItemDelta: { add: "mnn1-v2" },
          },
          {
            id: "m-invalid-sfl-array",
            kind: "upsert_settings",
            settings: {},
            savedForLaterDelta: { date: "2026-12-18", add: ["mnn1-v1"] },
          },
        ],
      }),
    });

    const res = await offlineReplayPost(req);
    expect(res.status).toBe(200);
    const body = (await res.json()) as { replayedIds: string[] };
    expect(body.replayedIds).toEqual(["m-valid-sfl", "m-valid-del", "m-invalid-sfl-array"]);
    expect(mockReplayOfflineMutation).toHaveBeenCalledTimes(2);
  });

  it("strips ruby furigana and HTML comments from h1 titles in extractArticleFromHtml", () => {
    const jpHtml = `<!doctype html><html><head><title>Site</title></head><body><article>
      <h1><ruby>東京<rp>(</rp><rt>とうきょう</rt><rp>)</rp></ruby>で<ruby>漢字<rt>かんじ</ruby></h1>
      <p>日本語の記事を楽しく読んでいます。毎日少しずつ続けています。</p>
    </article></body></html>`;
    expect(extractArticleFromHtml(jpHtml, "https://example.com/jp").title).toBe("東京で漢字");

    const commentHtml = `<!doctype html><html><body><!-- <h1>Old Title</h1> --><article>
      <h1>Real Article Title</h1>
      <p>This is a full paragraph of readable English article content for extraction.</p>
    </article></body></html>`;
    expect(extractArticleFromHtml(commentHtml, "https://example.com/en").title).toBe(
      "Real Article Title"
    );
  });
});

describe("Round 45 - Track 6 AI & Ask Nook", () => {
  it("resolves bare FR L# / Leçon # lessonCode inputs in lookupCurriculumSyllabus", () => {
    const res1 = lookupCurriculumSyllabus({ language: "FR", lessonCode: "L83" });
    expect(res1).toContain("Défi 3 U5");
    expect(res1).toContain("[Défi L83]");

    const res2 = lookupCurriculumSyllabus({ language: "FR", lessonCode: "Leçon 83" });
    expect(res2).toContain("Défi 3 U5");
  });

  it("unwraps markdown quote syntax in deriveAskLogTitle", () => {
    expect(
      deriveAskLogTitle("> Il faut que tu viennes.\n\nCan you explain why subjonctif?")
    ).toBe("Why subjonctif");
    expect(deriveAskLogTitle("> 雨が降っています。")).toBe("雨が降っています。");
  });
});

describe("Round 45 - Track 7 Reading helpers", () => {
  it("parses godan -ます dictionary verbs as godan -す instead of polite -ます", () => {
    const lookup = buildReadingWordLookup({
      language: "JP",
      glossary: [
        { word: "耳を澄ます", reading: "みみをすます", meaning: "to listen closely" },
        { word: "目を覚ます", reading: "めをさます", meaning: "to wake up" },
      ],
      allItems: [],
    });

    const s1 = "耳を澄ましていると音がした。";
    const hit1 = lookupJpKanjiDefinition("耳", s1.slice(1), lookup, {
      plainSentence: s1,
      start: 0,
      end: 1,
    });
    expect(hit1?.word).toBe("耳を澄ます");

    const s2 = "朝早く目を覚ましている。";
    const hit2 = lookupJpKanjiDefinition("目", s2.slice(4), lookup, {
      plainSentence: s2,
      start: 3,
      end: 4,
    });
    expect(hit2?.word).toBe("目を覚ます");
  });

  it("matches French reflexive glossary verbs and clitic verbs after conjunctions/finite endings", () => {
    const lookup = buildReadingWordLookup({
      language: "FR",
      glossary: [
        { word: "s’engouffrer", meaning: "to rush in" },
        { word: "se blottir", meaning: "to curl up" },
        { word: "s’abriter", meaning: "to take shelter" },
        { word: "se déployer", meaning: "to unfold" },
        { word: "dévisager", meaning: "to stare at" },
        { word: "soupçonner", meaning: "to suspect" },
        { word: "nuire", meaning: "to harm" },
      ],
      allItems: [],
    });

    const matchedWords = (sentence: string) =>
      tokenizeTextWithGlossary(sentence, "FR", lookup)
        .filter((t) => t.entry)
        .map((t) => t.entry!.word);

    expect(matchedWords("L’air glacé s’engouffre dans la rue.")).toContain("s’engouffrer");
    expect(matchedWords("Je me blottis sous la couverture.")).toContain("se blottir");
    expect(matchedWords("Nous courons nous abriter.")).toContain("s’abriter");
    expect(matchedWords("Les ailes se déploient doucement.")).toContain("se déployer");
    expect(matchedWords("Elle approche et la dévisage.")).toContain("dévisager");
    expect(matchedWords("Scotland Yard le soupçonnait depuis longtemps.")).toContain("soupçonner");
    expect(matchedWords("Et la nuit tombe doucement.")).not.toContain("nuire");
  });

  it("keeps FR initials/continuations/exclamations and JP quoted と clauses intact when splitting sentences", () => {
    expect(
      splitParagraphIntoSentences(
        "Il voulait demeurer chez lui. Ah ! qu’elle était jolie, la petite Blanquette.",
        "FR"
      ).map((s) => s.plain)
    ).toEqual([
      "Il voulait demeurer chez lui.",
      "Ah ! qu’elle était jolie, la petite Blanquette.",
    ]);

    expect(
      splitParagraphIntoSentences(
        "On voit la signature « L. V., octobre 1924 », et la lettre s’arrête.",
        "FR"
      ).map((s) => s.plain)
    ).toEqual(["On voit la signature « L. V., octobre 1924 », et la lettre s’arrête."]);

    expect(
      splitParagraphIntoSentences(
        "« Le mécanisme s’est bloqué ! s’écrie Yannick, impuissant.",
        "FR"
      ).map((s) => s.plain)
    ).toEqual(["« Le mécanisme s’est bloqué ! s’écrie Yannick, impuissant."]);

    expect(
      splitParagraphIntoSentences(
        "私は思わず「あ！」と声を上げてしまいました。",
        "JP"
      ).map((s) => s.plain)
    ).toEqual(["私は思わず「あ！」と声を上げてしまいました。"]);
  });

  it("does not swallow particle で + following kana in extractJpLookupTarget", () => {
    expect(extractJpLookupTarget("帰", "帰り道でたくさん話した", 0, 1).word).toBe("帰り道");
    expect(extractJpLookupTarget("真", "真っ暗でたいへんだった", 0, 1).word).toBe("真っ暗");
    expect(extractJpLookupTarget("入", "入り口でなくした", 0, 1).word).toBe("入り口");
  });

  it("matches potential -る/-う, bare ren'youkei, and 2-char kana glossary verbs", () => {
    const lookup = buildReadingWordLookup({
      language: "JP",
      glossary: [
        { word: "立ち寄る", reading: "たちよる", meaning: "to drop by" },
        { word: "補い合う", reading: "おぎないあう", meaning: "to complement each other" },
        { word: "途絶える", reading: "とだえる", meaning: "to cease" },
        { word: "底をつく", reading: "そこをつく", meaning: "to run out" },
        { word: "やむ", reading: "やむ", meaning: "to stop (rain)" },
      ],
      allItems: [],
    });

    const t1 = "帰りに立ち寄れる店。";
    expect(
      lookupJpKanjiDefinition("立", t1.slice(4), lookup, { plainSentence: t1, start: 3, end: 4 })
        ?.word
    ).toBe("立ち寄る");
    const t2 = "二人で補い合える。";
    expect(
      lookupJpKanjiDefinition("補", t2.slice(4), lookup, { plainSentence: t2, start: 3, end: 4 })
        ?.word
    ).toBe("補い合う");
    const t3 = "音が途絶え、静かになった。";
    expect(
      lookupJpKanjiDefinition("途", t3.slice(3), lookup, { plainSentence: t3, start: 2, end: 3 })
        ?.word
    ).toBe("途絶える");
    const t4 = "お金が底をつき、困った。";
    expect(
      lookupJpKanjiDefinition("底", t4.slice(4), lookup, { plainSentence: t4, start: 3, end: 4 })
        ?.word
    ).toBe("底をつく");
    expect(
      tokenizeTextWithGlossary("はやんで、晴れた。", "JP", lookup)
        .filter((t) => t.entry)
        .map((t) => t.entry!.word)
    ).toContain("やむ");
  });

  it("merges split shipped JP kana words おっかあ, にゃあ, じんわり, あっと, あっという", () => {
    expect(segmentJpPlainTappableWords("「おっかあは").map((w) => w.text)).toContain("おっかあ");
    expect(segmentJpPlainTappableWords("「にゃあ」と").map((w) => w.text)).toContain("にゃあ");
    expect(segmentJpPlainTappableWords("むと、じんわりと").map((w) => w.text)).toContain("じんわり");
    expect(segmentJpPlainTappableWords("あっと驚いた").map((w) => w.text)).toContain("あっと");
    expect(segmentJpPlainTappableWords("は、あっという").map((w) => w.text)).toContain(
      "あっという"
    );
  });
});

describe("Round 45 - Track 8 PT Cloze baseVerb overlays & learned-kanji-dict unitCodes", () => {
  it("localizes every JP Cloze baseVerb cue into Portuguese without English leaks", async () => {
    await loadStudyItemPtOverlays();
    const leaks: string[] = [];
    const EN_CLUE_RE =
      /\b(particle|negative|past|plain|means|transport|invitation|because|people|purpose|form|after|doing|whether|kindly|sake|looks|easy|even|though|according|respectful|humble|before|arriving|want|chain|near|listener|where|country|non-exhaustive|language|tool|frequency|conjunction)\b/i;

    for (const item of SEED_STUDY_ITEMS) {
      if (item.language !== "JP" || item.exerciseType !== "cloze") continue;
      const ptItem = localizeStudyItem(item, "pt");
      const baseVerb = (ptItem.payload as { baseVerb?: string }).baseVerb ?? "";
      if (EN_CLUE_RE.test(baseVerb)) {
        leaks.push(`${item.id}: ${baseVerb}`);
      }
    }
    expect(leaks).toEqual([]);
  });

  it("aligns every BKB entry in LEARNED_KANJI_KANA_MAP with canonical seed-bkb-kanji.json lessons", () => {
    const bkbRaw = JSON.parse(
      fs.readFileSync(path.join(process.cwd(), "src/data/seed-bkb-kanji.json"), "utf8")
    ) as Array<[string, string, ...unknown[]]>;
    const bkbMap = new Map<string, number>();
    for (const [unitId, kanji] of bkbRaw) {
      const num = Number(unitId.replace(/^bkb-/, ""));
      const prev = bkbMap.get(kanji);
      if (prev === undefined || num < prev) bkbMap.set(kanji, num);
    }

    const mismatches: string[] = [];
    for (const entry of LEARNED_KANJI_KANA_MAP) {
      const kanjis = entry.kanji.match(/[\u4e00-\u9fff]/g) ?? [];
      const lessons = kanjis.map((k) => bkbMap.get(k));
      const allInBkb = kanjis.length > 0 && lessons.every((l) => l !== undefined);
      if (allInBkb) {
        const expected = `BKB L${Math.max(...(lessons as number[]))}`;
        if (entry.unitCode !== expected) {
          mismatches.push(`${entry.kanji}: got ${entry.unitCode}, expected ${expected}`);
        }
      } else if (entry.unitCode.startsWith("BKB ")) {
        mismatches.push(`${entry.kanji}: tagged ${entry.unitCode} but missing from BKB Vol. 1`);
      }
    }
    expect(mismatches).toEqual([]);
  });
});
