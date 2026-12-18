import { afterEach, describe, expect, it, vi } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";
import { CURRICULUM_UNITS } from "@/data/curriculum-units";
import { ACTIVE_UNIT_EXERCISE_VARIANTS } from "@/data/exercise-variants-active";
import { getLessonRecap } from "@/data/lesson-recaps";
import { loadLessonRecapPtOverlays, localizeLessonRecap } from "@/i18n/localize";
import { extractArticleFromHtml } from "@/lib/article-extract";
import { extractAskLessonPills } from "@/lib/ask-lesson-links";
import { parseBackupPayload } from "@/lib/backup";
import { buildBackupFailureAlertContent } from "@/lib/backup-email";
import { segmentEssayWithCorrections } from "@/lib/essay-annotations";
import { annotateJapaneseText } from "@/lib/furigana";
import { computeInlineSentenceDiff } from "@/lib/minor-slips";
import {
  extractJpLookupTarget,
  segmentJpPlainTappableWords,
  splitParagraphIntoSentences,
} from "@/lib/reading-helpers";
import { buildUnifiedSavedWords } from "@/lib/saved-words";
import { upsertUnitState } from "@/lib/supabase/sync";
import {
  buildCurriculumVocabIndex,
  isMalformedNuanceCard,
  isWordInCurriculumIndex,
} from "@/lib/vocab-filter";
import type { NookStoreState, StudyItem, UserSettings } from "@/types/nook";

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

describe("Round 44 - Study logic (vocab-filter, saved-words, minor-slips, furigana)", () => {
  it("validates FR nuance option structure while preserving JP script checks", () => {
    const frMissingOptions = {
      id: "fr-n-1",
      unitId: "defi-3-6",
      language: "FR",
      exerciseType: "nuance",
      isQuickEligible: true,
      payload: { prompt: "Choose" },
    } as unknown as StudyItem;
    const frBlankOption = {
      id: "fr-n-2",
      unitId: "defi-3-6",
      language: "FR",
      exerciseType: "nuance",
      isQuickEligible: true,
      payload: { prompt: "Choose", options: [{ text: "   ", correct: true, explanation: "" }] },
    } as unknown as StudyItem;
    const frValid = {
      id: "fr-n-3",
      unitId: "defi-3-6",
      language: "FR",
      exerciseType: "nuance",
      isQuickEligible: true,
      payload: {
        prompt: "Choose",
        options: [{ text: "Il a promis de venir.", correct: true, explanation: "ok" }],
      },
    } as StudyItem;

    expect(isMalformedNuanceCard(frMissingOptions)).toBe(true);
    expect(isMalformedNuanceCard(frBlankOption)).toBe(true);
    expect(isMalformedNuanceCard(frValid)).toBe(false);
  });

  it("handles very long romaji strings in vocab-filter without stack overflow", () => {
    const longRomaji = "konnichiwa".repeat(150);
    const items: StudyItem[] = [
      {
        id: "jp-long-1",
        unitId: "mnn-1",
        language: "JP",
        exerciseType: "vocab",
        isQuickEligible: true,
        payload: {
          word: "星雲",
          reading: longRomaji,
          meaning: "nebula",
          contextSentence: "",
          exampleSentence: "",
          exampleEnglish: "",
        },
      },
    ];
    const idx = buildCurriculumVocabIndex(items);
    expect(isWordInCurriculumIndex("星雲", longRomaji, "JP", idx)).toBe(true);
    expect(isWordInCurriculumIndex("彗星", "すいせい", "JP", idx)).toBe(false);
  });

  it("does not throw in buildUnifiedSavedWords when nuance/cloze/reading arrays are malformed", () => {
    const malformedItems: StudyItem[] = [
      {
        id: "doc-jp-nuance-bad",
        unitId: "doc-jp",
        language: "JP",
        exerciseType: "nuance",
        isQuickEligible: true,
        payload: { prompt: "p", options: null },
      } as unknown as StudyItem,
      {
        id: "doc-jp-cloze-bad",
        unitId: "doc-jp",
        language: "JP",
        exerciseType: "cloze",
        isQuickEligible: true,
        payload: { before: "a", after: "b", variants: "not-an-array" },
      } as unknown as StudyItem,
      {
        id: "doc-jp-read-bad",
        unitId: "doc-jp",
        language: "JP",
        exerciseType: "reading",
        isQuickEligible: true,
        payload: { instruction: "read", segments: {}, translation: "tr" },
      } as unknown as StudyItem,
    ];

    expect(() =>
      buildUnifiedSavedWords({
        allItems: malformedItems,
        koreaderCards: [],
        koreaderSyncSettings: undefined,
        reviewStates: {},
        langFilter: "ALL",
        isAdmin: false,
        isPt: false,
      })
    ).not.toThrow();
  });

  it("does not coalesce pure insertions/deletions across whitespace in computeInlineSentenceDiff", () => {
    const ops = computeInlineSentenceDiff("Je vais bien", "Je ne vais pas bien", "FR");
    expect(ops).not.toBeNull();
    for (const op of ops ?? []) {
      if (op.type === "replace") {
        expect((op.typed ?? "").trim().length).toBeGreaterThan(0);
        expect((op.corrected ?? "").trim().length).toBeGreaterThan(0);
      }
    }
  });

  it("annotates を通っ with furigana とお in annotateJapaneseText", () => {
    const segs = annotateJapaneseText("公園を通った。", new Set<string>(), true);
    const tooruSeg = segs.find((s) => s.text === "通");
    expect(tooruSeg?.furigana).toBe("とお");
  });
});

describe("Round 44 - Sync, backup, and PT backup email", () => {
  it("validates unitStates/reviewStates/extraItems keys, languages, and exerciseTypes in backup.ts", () => {
    const defaults = makeBaseState();
    const raw = JSON.stringify({
      version: 1,
      exportedAt: "2026-12-18T00:00:00.000Z",
      state: {
        ...defaults,
        unitStates: {
          " mnn-1 ": "maintenance",
          "   ": "sprint",
          "__proto__": "sprint",
          " constructor ": "sprint",
        },
        reviewStates: {
          "   ": { itemId: "   ", due: "2026-12-18T00:00:00.000Z" },
        },
        extraItems: [
          {
            id: "doc-bad-lang",
            unitId: "mnn-1",
            language: "ES",
            exerciseType: "vocab",
            payload: { word: "hola" },
          },
          {
            id: "doc-bad-type",
            unitId: "mnn-1",
            language: "FR",
            exerciseType: "bogus_type",
            payload: { word: "bonjour" },
          },
          {
            id: "doc-blank-unit",
            unitId: "   ",
            language: "FR",
            exerciseType: "vocab",
            payload: { word: "bonjour" },
          },
          {
            id: "doc-unsafe-unit",
            unitId: " __proto__ ",
            language: "FR",
            exerciseType: "vocab",
            payload: { word: "bonjour" },
          },
          {
            id: "read-vocab-trimmed",
            unitId: " reader-vocab ",
            language: "FR",
            exerciseType: "vocab",
            payload: {},
          },
        ],
      },
    });

    const parsed = parseBackupPayload(raw, defaults);
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;

    expect(parsed.state.unitStates["mnn-1"]).toBe("maintenance");
    expect(Object.hasOwn(parsed.state.unitStates, "   ")).toBe(false);
    expect(Object.hasOwn(parsed.state.unitStates, "constructor")).toBe(false);
    expect(Object.hasOwn(parsed.state.reviewStates, "   ")).toBe(false);
    expect(parsed.state.extraItems.map((i) => ({ id: i.id, unitId: i.unitId }))).toEqual([
      { id: "read-vocab-trimmed", unitId: "reader-vocab" },
    ]);
  });

  it("ignores blank/unsafe unitIds and trims valid unitIds in upsertUnitState", async () => {
    const upserted: Array<Record<string, unknown>> = [];
    const supabase = {
      from: () => ({
        upsert: (row: Record<string, unknown>) => {
          upserted.push(row);
          return Promise.resolve({ error: null });
        },
      }),
    } as unknown as SupabaseClient;

    await upsertUnitState(supabase, "u1", "   ", "sprint");
    await upsertUnitState(supabase, "u1", " __proto__ ", "sprint");
    await upsertUnitState(supabase, "u1", " mnn-2 ", "maintenance");

    expect(upserted).toHaveLength(1);
    expect(upserted[0].unit_id).toBe("mnn-2");
  });

  it("uses localized PT 'Perguntar ao nook' in too_large backup failure alert email", () => {
    const content = buildBackupFailureAlertContent({
      isPt: true,
      dateLabel: "2026-12-18",
      kind: "too_large",
      reason: "Attachment exceeds limit",
    });
    expect(content.html).toContain("Perguntar ao nook");
    expect(content.text).toContain("Perguntar ao nook");
    expect(content.html).not.toContain("Ask nook");
    expect(content.text).not.toContain("Ask nook");
  });
});

describe("Round 44 - API routes and article extraction", () => {
  it("strips ruby rt/rp furigana without injecting spaces into Japanese words", () => {
    const html = `<!doctype html><html><head><title>記事</title></head><body><article>
      <p><ruby>東京<rp>(</rp><rt>とうきょう</rt><rp>)</rp></ruby>で<ruby>漢字<rt>かんじ</ruby>を<ruby>勉強<rt>べんきょう</rt></ruby>しています。毎日の練習がとても楽しいです。</p>
      <p>日本語の新聞や小説を読むとき、ふりがなが消えても単語が分断されないことが大切です。</p>
    </article></body></html>`;
    const extracted = extractArticleFromHtml(html, "https://example.com/jp");
    expect(extracted.paragraphs[0]).toContain("東京で漢字を勉強しています。");
    expect(extracted.paragraphs[0]).not.toContain("とうきょう");
    expect(extracted.paragraphs[0]).not.toContain("かんじ");
  });

  it("discards malformed payloads and permanent Postgres poison pills in offline-replay without blocking later mutations", async () => {
    mockCreateSupabaseServerClient.mockResolvedValue({
      auth: {
        getUser: async () => ({ data: { user: { id: "user-1" } } }),
      },
    });
    mockReplayOfflineMutation.mockImplementation(
      async (_sb: unknown, _uid: string, m: { id: string }) => {
        if (m.id === "m-poison") {
          const err = new Error("invalid input syntax for type uuid") as Error & { code: string };
          err.code = "22P02";
          throw err;
        }
      }
    );

    const req = new Request("http://localhost/api/sync/offline-replay", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        mutations: [
          { id: "m-bad-reviews", kind: "upsert_reviews", reviews: [null] },
          { id: "m-bad-unit", kind: "upsert_unit", unitId: "mnn-1", status: "unknown_status" },
          {
            id: "m-bad-settings",
            kind: "upsert_settings",
            settings: { savedForLater: { ids: "bad" } },
          },
          { id: "m-poison", kind: "upsert_unit", unitId: "mnn-1", status: "sprint" },
          { id: "m-good", kind: "upsert_unit", unitId: "mnn-2", status: "maintenance" },
        ],
      }),
    });

    const res = await offlineReplayPost(req);
    expect(res.status).toBe(200);
    const body = (await res.json()) as { replayedIds: string[] };
    expect(body.replayedIds).toEqual([
      "m-bad-reviews",
      "m-bad-unit",
      "m-bad-settings",
      "m-poison",
      "m-good",
    ]);
    expect(mockReplayOfflineMutation).toHaveBeenCalledTimes(2);
  });
});

describe("Round 44 - Ask lesson links", () => {
  it("parses combined Défi unit + parenthesized/bracketed sub-lesson as one pill", () => {
    const p1 = extractAskLessonPills("See Défi 3 U6 (Défi L84) for details.", CURRICULUM_UNITS);
    expect(p1).toHaveLength(1);
    expect(p1[0].unitId).toBe("defi-3-6");
    expect(p1[0].code).toBe("Défi L84");

    const p2 = extractAskLessonPills("Check Défi 3 U6 (L84) and Défi 3 U6 [Défi L84].", CURRICULUM_UNITS);
    expect(p2).toHaveLength(1);
    expect(p2[0].code).toBe("Défi L84");
  });

  it("replaces a whole-unit Défi fallback pill in-place when a specific sub-lesson pill appears later", () => {
    const text =
      "Compare Défi 3 U6 with MNN L1, MNN L2, MNN L3, and specifically Défi L84.";
    const pills = extractAskLessonPills(text, CURRICULUM_UNITS);
    expect(pills).toHaveLength(4);
    expect(pills[0].unitId).toBe("defi-3-6");
    expect(pills[0].code).toBe("Défi L84");
    expect(pills.map((p) => p.unitId)).toEqual(["defi-3-6", "mnn-1", "mnn-2", "mnn-3"]);
  });
});

describe("Round 44 - Essay annotations and reading-helpers", () => {
  it("matches JP essay corrections containing 々 and digits/Latin adjacent to Japanese", () => {
    const cases: Array<[string, string]> = [
      ["色々な料理を食べました。", "色々な"],
      ["時々公園に行きます。", "時々"],
      ["昨日3人で映画を見ました。", "3人で"],
      ["朝10時に起きました。", "10時に"],
      ["昨日N4のテストがありました。", "N4のテスト"],
      ["私はTVを見ます。", "TV"],
    ];

    for (const [essay, original] of cases) {
      const segs = segmentEssayWithCorrections(essay, [
        { original, suggestion: original, note: "note", category: "grammar" },
      ]);
      expect(segs.some((s) => s.correctionIndex === 0 && s.text === original)).toBe(true);
    }

    const latinSegs = segmentEssayWithCorrections("Le restaurant ouvre tôt.", [
      { original: "est", suggestion: "était", note: "note", category: "grammar" },
    ]);
    expect(latinSegs.some((s) => s.correctionIndex === 0)).toBe(false);
  });

  it("preserves French guillemets, honorifics, dialogue attributions, and separate opening quotes", () => {
    const s1 = splitParagraphIntoSentences(
      "« Bonjour ! » dit-elle. Ensuite, il partit.",
      "FR"
    ).map((s) => s.plain);
    expect(s1).toEqual(["« Bonjour ! » dit-elle.", "Ensuite, il partit."]);

    const s2 = splitParagraphIntoSentences("M. Dupont arrive. Mme. Martin part.", "FR").map(
      (s) => s.plain
    );
    expect(s2).toEqual(["M. Dupont arrive.", "Mme. Martin part."]);

    const s3 = splitParagraphIntoSentences("« Oui ! » « Non ! »", "FR").map((s) => s.plain);
    expect(s3).toEqual(["« Oui ! »", "« Non ! »"]);
  });

  it("handles compound verb tails without swallowing に/へ/bare で particles", () => {
    const c1 = extractJpLookupTarget("困", "困り果てた顔。", 0, 1);
    expect(c1.word).toBe("困り果てた");

    const c2 = extractJpLookupTarget("流", "川が流れ出た。", 2, 3);
    expect(c2.word).toBe("流れ出た");

    const c3 = extractJpLookupTarget("帰", "帰り道に花が咲く。", 0, 1);
    expect(c3.word).toBe("帰り道");

    const c4 = extractJpLookupTarget("入", "入り口へ歩く。", 0, 1);
    expect(c4.word).toBe("入り口");

    const c5 = extractJpLookupTarget("真", "部屋は真っ暗で静かだ。", 3, 4);
    expect(c5.word).toBe("真っ暗");
  });

  it("merges split JP kana/katakana words and filters standalone だろう/ろう fragments", () => {
    expect(segmentJpPlainTappableWords("やさしく笑った").map((w) => w.text)).toContain("やさしく");
    expect(segmentJpPlainTappableWords("やさしかった").map((w) => w.text)).toContain("やさしかった");
    expect(segmentJpPlainTappableWords("頭をなでました").map((w) => w.text)).toContain("なでました");
    expect(segmentJpPlainTappableWords("くだものを買う").map((w) => w.text)).toContain("くだもの");
    expect(segmentJpPlainTappableWords("ガタンゴトンと走る").map((w) => w.text)).toContain(
      "ガタンゴトン"
    );
    expect(segmentJpPlainTappableWords("じゅわっと広がる").map((w) => w.text)).toContain(
      "じゅわっと"
    );
    expect(segmentJpPlainTappableWords("すうっと消えた").map((w) => w.text)).toContain("すうっと");
    expect(segmentJpPlainTappableWords("ゴーンと鳴る").map((w) => w.text)).toContain("ゴーン");
    expect(segmentJpPlainTappableWords("たぶんそうだろう").map((w) => w.text)).not.toContain("ろう");
    expect(segmentJpPlainTappableWords("あるだろうと思う").map((w) => w.text)).not.toContain(
      "ろうと"
    );
  });
});

describe("Round 44 - PT defi-3-6 localization and defi36-cloze-time strict accents", () => {
  it("localizes all defi-3-6 formation row labels and prose values in PT mode", async () => {
    await loadLessonRecapPtOverlays();
    const recap = localizeLessonRecap("defi-3-6", getLessonRecap("defi-3-6"), "pt");
    expect(recap).not.toBeNull();
    const allRows = (recap?.grammarPoints ?? []).flatMap((gp) => gp.formation?.rows ?? []);
    const labels = allRows.map((r) => r.label);
    const values = allRows.map((r) => r.value);

    expect(labels).toContain("Tempos inalterados");
    expect(labels).toContain("Perguntas e Impératif");
    expect(labels).toContain("Marcadores de tempo");
    expect(labels).not.toContain("Unchanged tenses");
    expect(labels).not.toContain("Questions and Impératif");
    expect(labels).not.toContain("Time markers");
    expect(values.some((v) => v.includes("permanecem inalterados"))).toBe(true);
    expect(values.some((v) => v.includes("stay unchanged"))).toBe(false);
    expect(values.some((v) => v.includes("(formal/written)"))).toBe(false);
  });

  it("does not include unaccented misspellings in defi36-cloze-time acceptedAnswers", () => {
    const entry = ACTIVE_UNIT_EXERCISE_VARIANTS["defi36-cloze-time"];
    expect(entry?.exerciseType).toBe("cloze");
    if (!entry || entry.exerciseType !== "cloze") return;
    const allAccepted = entry.variants.flatMap((v) => v.acceptedAnswers);
    expect(allAccepted).not.toContain("ce jour-la");
    expect(allAccepted).not.toContain("un an plus tot");
    expect(allAccepted).not.toContain("un an apres");
    expect(allAccepted).not.toContain("cette année-la");
  });
});
