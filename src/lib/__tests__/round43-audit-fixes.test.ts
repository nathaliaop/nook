import { afterEach, describe, expect, it, vi } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";
import { SEED_STUDY_ITEMS } from "@/data/curriculum-seed";
import { CURRICULUM_UNITS } from "@/data/curriculum-units";
import { lookupCurriculumSyllabus } from "@/lib/ai/curriculum-syllabus";
import { gradeWeeklyComposition } from "@/lib/ai/openrouter";
import { extractAskLessonPills } from "@/lib/ask-lesson-links";
import {
  getCachedAudioPublicUrl,
  isCachedAudioKnownMissing,
  playCachedAudioOrTts,
  stopAllAudio,
} from "@/lib/audio/cached-audio";
import { parseBackupPayload } from "@/lib/backup";
import { runDocsSyncForUser } from "@/lib/doc-sync-runner";
import { segmentEssayWithCorrections } from "@/lib/essay-annotations";
import {
  buildReadingWordLookup,
  extractJpLookupTarget,
  segmentJpPlainTappableWords,
  tokenizeTextWithGlossary,
} from "@/lib/reading-helpers";
import { upsertUserSettings } from "@/lib/supabase/sync";
import {
  buildCurriculumVocabIndex,
  isValidDocSyncStudyItem,
  isWordInCurriculumIndex,
} from "@/lib/vocab-filter";
import type { NookStoreState, StudyItem, UserSettings } from "@/types/nook";

afterEach(() => {
  stopAllAudio();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("Round 43 — vocab-filter excludes kana drawing cards and unsafe StudyItem keys", () => {
  it("does not suppress unstudied 1-mora JP vocab due to kana drawing cards", () => {
    const idx = buildCurriculumVocabIndex(SEED_STUDY_ITEMS);
    expect(isWordInCurriculumIndex("蚊", "か", "JP", idx)).toBe(false);
    expect(isWordInCurriculumIndex("根", "ね", "JP", idx)).toBe(false);
    expect(isWordInCurriculumIndex("湯", "ゆ", "JP", idx)).toBe(false);
    expect(isWordInCurriculumIndex("輪", "わ", "JP", idx)).toBe(false);
  });

  it("rejects prototype-polluting keys in isValidDocSyncStudyItem", () => {
    const base = {
      id: "doc-1",
      unitId: "mnn-1",
      language: "JP",
      exerciseType: "vocab",
      isQuickEligible: true,
      payload: { word: "星雲", reading: "せいうん", meaning: "nebula" },
    };
    expect(isValidDocSyncStudyItem(base)).toBe(true);
    expect(isValidDocSyncStudyItem({ ...base, id: "__proto__" })).toBe(false);
    expect(isValidDocSyncStudyItem({ ...base, unitId: "constructor" })).toBe(false);
    expect(isValidDocSyncStudyItem({ ...base, id: " prototype " })).toBe(false);
  });
});

describe("Round 43 — doc-sync-runner, backup.ts, and sync.ts hardening", () => {
  it("keeps failed configured doc items in baselineExistingItems on reset: true", async () => {
    const existingTeacherItem: StudyItem = {
      id: "doc-jp_teacher-old",
      unitId: "mnn-1",
      language: "JP",
      exerciseType: "vocab",
      isQuickEligible: true,
      payload: {
        word: "せいしゅく",
        reading: "せいしゅく",
        meaning: "deep silence",
        contextSentence: "",
        exampleSentence: "",
        exampleEnglish: "",
      },
    };
    const upsertedPayloads: Array<{ doc_id: string; items: StudyItem[] }> = [];
    const supabase = {
      from: (table: string) => ({
        select: () => {
          if (table === "doc_sync_cursors") {
            return {
              eq: () =>
                Promise.resolve({
                  data: [
                    {
                      doc_id: "doc-jp-teacher",
                      synced_block_hashes: { hashes: ["h-old"], items: [existingTeacherItem] },
                      last_synced_at: null,
                    },
                    {
                      doc_id: "doc-jp-personal",
                      synced_block_hashes: { hashes: [], items: [] },
                      last_synced_at: null,
                    },
                  ],
                  error: null,
                }),
            };
          }
          if (table === "curriculum_units") return Promise.resolve({ data: [], error: null });
          return { eq: () => Promise.resolve({ data: [], error: null }) };
        },
        upsert: (row: { doc_id: string; synced_block_hashes: { items: StudyItem[] } }) => {
          upsertedPayloads.push({
            doc_id: row.doc_id,
            items: row.synced_block_hashes.items,
          });
          return Promise.resolve({ error: null });
        },
      }),
    } as unknown as SupabaseClient;

    vi.stubGlobal(
      "fetch",
      vi.fn(async (url: string) => {
        if (url.includes("doc-jp-teacher")) {
          return new Response("upstream error", { status: 500 });
        }
        return new Response(
          JSON.stringify({
            body: {
              content: [
                {
                  paragraph: {
                    elements: [{ textRun: { content: "seishuku - deep silence\n" } }],
                  },
                },
              ],
            },
          }),
          { status: 200 }
        );
      })
    );

    const outcome = await runDocsSyncForUser({
      supabase,
      userId: "u-1",
      accessToken: "tok",
      docIds: { jp_teacher: "doc-jp-teacher", jp_personal: "doc-jp-personal" },
      reset: true,
    });
    expect(outcome.ok).toBe(true);
    if (outcome.ok) {
      expect(outcome.newlyAddedCount).toBe(0);
      expect(upsertedPayloads).toHaveLength(1);
      expect(upsertedPayloads[0]?.doc_id).toBe("doc-jp-personal");
      expect(upsertedPayloads[0]?.items).toHaveLength(0);
    }
  });

  it("drops unsafe docSyncCursors keys and trims safe item IDs in parseBackupPayload", () => {
    const payload = {
      schemaVersion: 1,
      exportedAt: "2026-12-17T20:00:00.000Z",
      state: {
        reviewStates: {},
        unitStates: {},
        dailyEffort: { studyDate: "2026-12-17", effortPoints: 0, dailyStageAwarded: false },
        gardenActive: { speciesId: "camellia", language: "JP", stage: 1, effortInStage: 0 },
        gardenBlooms: [],
        compositions: [],
      },
      docSyncCursors: [
        {
          doc_id: "__proto__",
          doc_kind: "jp_teacher",
          synced_block_hashes: { hashes: ["h1"], items: [] },
          last_synced_at: "2026-12-17T20:00:00.000Z",
        },
        {
          doc_id: "gdoc-1",
          doc_kind: "jp_teacher",
          synced_block_hashes: {
            hashes: ["h1"],
            items: [
              {
                id: "__proto__",
                unitId: "mnn-1",
                language: "JP",
                exerciseType: "vocab",
                isQuickEligible: true,
                payload: { word: "星雲", reading: "せいうん", meaning: "nebula" },
              },
              {
                id: " doc-safe ",
                unitId: " mnn-1 ",
                language: "JP",
                exerciseType: "vocab",
                isQuickEligible: true,
                payload: { word: "彗星", reading: "すいせい", meaning: "comet" },
              },
            ],
          },
          last_synced_at: "2026-12-17T20:00:00.000Z",
        },
      ],
    };
    const fallbackDefaults = {
      unitStates: {},
      reviewStates: {},
      dailyEffort: { studyDate: "2026-12-17", effortPoints: 0, dailyStageAwarded: false },
      gardenActive: { speciesId: "camellia", language: "JP", stage: 1, effortInStage: 0 },
      gardenBlooms: [],
      compositions: [],
      extraItems: [],
      settings: {
        uiLocale: "en",
        theme: "dark",
        showAllLang: true,
        autoGuidedKanji: false,
        autoPlayAudio: false,
        tripModeStartedAt: null,
        essayCredits: 2,
      },
    } as unknown as NookStoreState;

    const parsed = parseBackupPayload(JSON.stringify(payload), fallbackDefaults);
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    expect(parsed.docSyncCursors).toHaveLength(1);
    const hashes = parsed.docSyncCursors?.[0]?.synced_block_hashes as { items: StudyItem[] };
    expect(hashes.items).toHaveLength(1);
    expect(hashes.items[0]?.id).toBe("doc-safe");
    expect(hashes.items[0]?.unitId).toBe("mnn-1");
  });

  it("ignores non-date replaceStudyCalendarDate keys in upsertUserSettings", async () => {
    let writtenRow: Record<string, unknown> | null = null;
    const supabase = {
      from: () => ({
        select: () => ({
          eq: () => ({
            maybeSingle: () =>
              Promise.resolve({
                data: {
                  study_calendar: {
                    "2026-12-17": { effortPoints: 10, cardsReviewed: 5 },
                  },
                },
                error: null,
              }),
          }),
        }),
        update: (row: Record<string, unknown>) => {
          writtenRow = row;
          return {
            eq: () => ({
              select: () => Promise.resolve({ data: [{ user_id: "u-1" }], error: null }),
            }),
          };
        },
      }),
    } as unknown as SupabaseClient;

    await upsertUserSettings(
      supabase,
      "u-1",
      { studyCalendar: {} } as unknown as UserSettings,
      ["study_calendar"],
      { replaceStudyCalendarDate: "constructor" }
    );
    expect(writtenRow).not.toBeNull();
    const cal = (writtenRow as unknown as { study_calendar: Record<string, unknown> }).study_calendar;
    expect(Object.hasOwn(cal, "constructor")).toBe(false);
    expect(cal["2026-12-17"]).toEqual({ effortPoints: 10, cardsReviewed: 5 });
  });
});

describe("Round 43 — Ask lesson links, syllabus Défi L#, FR fallback, and cached audio", () => {
  it("extracts standalone Défi L#, Hiragana L#, and Katakana L# pills", () => {
    const pills = extractAskLessonPills(
      "Compare Défi L80 and Défi L83, plus Hiragana L1 and Katakana L2.",
      CURRICULUM_UNITS
    );
    expect(pills.map((p) => p.href)).toEqual([
      "/lessons/defi-3-5?lesson=0",
      "/lessons/defi-3-5?lesson=3",
      "/lessons/kana-h1",
      "/lessons/kana-k2",
    ]);
    expect(pills.map((p) => p.code)).toEqual([
      "Défi L80",
      "Défi L83",
      "Hiragana L1",
      "Katakana L2",
    ]);
  });

  it("resolves standalone Défi L# in lookupCurriculumSyllabus while keeping invalid shorthands rejected", () => {
    const byCode = lookupCurriculumSyllabus({ language: "FR", lessonCode: "Défi L83" });
    expect(byCode).toContain("Défi 3 U5");
    expect(byCode).toContain("Défi L83");

    const byQuery = lookupCurriculumSyllabus({ language: "FR", query: "Défi L83" });
    expect(byQuery).toContain("Défi 3 U5");
    expect(byQuery).toContain("Défi L83");

    expect(lookupCurriculumSyllabus({ language: "ALL", lessonCode: "Défi 12" })).not.toContain(
      "Défi 1 U2 (Défi 1 / A1)"
    );
  });

  it("detects elided French subjunctive triggers and pronominal/clitic après + infinitif passé", async () => {
    const prevKey = process.env.OPENROUTER_API_KEY;
    delete process.env.OPENROUTER_API_KEY;
    try {
      const r1 = await gradeWeeklyComposition({
        language: "FR",
        prompt: "test",
        essayText: "Bien qu'il fasse froid, je sors. Quoiqu’elle dise, je reste.",
      });
      expect(r1.patternsUsed).toContain("bien que / quoique + subjonctif (Défi 3 U5)");

      const r2 = await gradeWeeklyComposition({
        language: "FR",
        prompt: "test",
        essayText: "Ça m'étonne qu'il soit là et c'est scandaleux qu'ils ne fassent rien.",
      });
      expect(r2.patternsUsed).toContain("surprise + subjonctif (Défi 3 U5)");

      const r3 = await gradeWeeklyComposition({
        language: "FR",
        prompt: "test",
        essayText: "Après s'être reposé et après l'avoir lu, il est parti.",
      });
      expect(r3.patternsUsed).toContain("après + infinitif passé (Défi 3 U4)");
    } finally {
      if (prevKey !== undefined) process.env.OPENROUTER_API_KEY = prevKey;
    }
  });

  it("marks cached audio as missing when play() rejects with MEDIA_ERR_SRC_NOT_SUPPORTED before onerror", async () => {
    const prevUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    process.env.NEXT_PUBLIC_SUPABASE_URL = "https://example.supabase.co";
    try {
      class FakeAudio {
        src: string;
        preload = "";
        error: { code: number } | null = null;
        onplaying: (() => void) | null = null;
        onended: (() => void) | null = null;
        onerror: (() => void) | null = null;
        constructor(src: string) {
          this.src = src;
        }
        pause() {}
        removeAttribute() {}
        load() {}
        play() {
          this.error = { code: 4 };
          return Promise.reject(new Error("NotSupportedError"));
        }
      }
      vi.stubGlobal("window", {
        speechSynthesis: { cancel: vi.fn(), speak: vi.fn(), getVoices: () => [] },
      });
      vi.stubGlobal(
        "SpeechSynthesisUtterance",
        class {
          text: string;
          constructor(t: string) {
            this.text = t;
          }
        }
      );
      vi.stubGlobal("Audio", FakeAudio);
      vi.stubGlobal("navigator", { onLine: true });

      const objectKey = "listening/fr/round43-missing-test.mp3";
      const url = getCachedAudioPublicUrl(objectKey)!;
      expect(isCachedAudioKnownMissing(url)).toBe(false);

      playCachedAudioOrTts({
        objectKey,
        fallbackText: "bonjour",
        language: "FR",
      });
      await Promise.resolve();
      await Promise.resolve();
      expect(isCachedAudioKnownMissing(url)).toBe(true);
    } finally {
      if (prevUrl !== undefined) process.env.NEXT_PUBLIC_SUPABASE_URL = prevUrl;
      else delete process.env.NEXT_PUBLIC_SUPABASE_URL;
    }
  });
});

describe("Round 43 — Desk compound lookup, JP plain segmentation, and essay multi-word boundaries", () => {
  it("extracts accurate JP compound lookup targets without counter glue or mid-inflection slicing", () => {
    const lookup = buildReadingWordLookup({
      language: "JP",
      glossary: [],
      allItems: SEED_STUDY_ITEMS,
    });
    const pick = (kanji: string, sent: string) => {
      const i = sent.indexOf(kanji);
      return extractJpLookupTarget(kanji, sent, i, i + kanji.length, lookup);
    };

    expect(pick("猫", "迷い猫だったみかん")).toEqual({ word: "迷い猫", isCompound: true });
    expect(pick("一枚", "絵を一枚描き上げてくれました")).toEqual({
      word: "一枚",
      isCompound: false,
    });
    expect(pick("描", "絵を一枚描き上げてくれました")).toEqual({
      word: "描き上げてくれました",
      isCompound: true,
    });
    expect(pick("五回", "音が五回鳴り響きます")).toEqual({ word: "五回", isCompound: false });
    expect(pick("鳴", "音が五回鳴り響きます")).toEqual({
      word: "鳴り響きます",
      isCompound: true,
    });
    expect(pick("乗", "終電を乗り過ごしたぼくは")).toEqual({
      word: "乗り過ごした",
      isCompound: true,
    });
    expect(pick("張", "声を張り上げてわめきました")).toEqual({
      word: "張り上げて",
      isCompound: true,
    });
    expect(pick("数", "数え切れないほどの")).toEqual({
      word: "数え切れない",
      isCompound: true,
    });
    expect(pick("注", "注ぎ方まで")).toEqual({ word: "注ぎ方", isCompound: true });
    expect(pick("燃", "燃え上がると")).toEqual({ word: "燃え上がる", isCompound: true });
    expect(pick("這", "這い上がり")).toEqual({ word: "這い上がり", isCompound: true });
    expect(pick("走", "走り帰ってきました")).toEqual({
      word: "走り帰ってきました",
      isCompound: true,
    });
    expect(pick("申", "申し訳なくなりました")).toEqual({
      word: "申し訳なくなりました",
      isCompound: true,
    });
    expect(pick("引", "引き据えられました")).toEqual({
      word: "引き据えられました",
      isCompound: true,
    });
    expect(pick("呑", "呑み込まれてしまった")).toEqual({
      word: "呑み込まれてしまった",
      isCompound: true,
    });
    expect(pick("摘", "摘み取っていきます")).toEqual({
      word: "摘み取っていきます",
      isCompound: true,
    });
    expect(pick("言", "言い伝えられているんです")).toEqual({
      word: "言い伝えられている",
      isCompound: true,
    });
    expect(pick("茶色", "茶色い紙袋")).toEqual({ word: "茶色", isCompound: false });
  });

  it("handles compound te/ta verbs, づ bridges, shipped-story kana merges, and non-glossary guards", () => {
    const seg = (s: string, leadingKanji?: string) =>
      segmentJpPlainTappableWords(s, leadingKanji ? { leadingKanji } : undefined).map((t) => t.text);

    expect(seg("受け取っている。")).toEqual(["受け取っている"]);
    expect(seg("差し込んでゆっくり回す")).toEqual(["差し込んで", "ゆっくり", "回す"]);
    expect(seg("滑り込んできた。")).toEqual(["滑り込んで", "きた"]);
    expect(seg("摘み取っていきます。")).toEqual(["摘み取って", "いきます"]);
    expect(seg("走り帰ってきました。")).toEqual(["走り帰って", "きました"]);
    expect(seg("微笑んで")).toEqual(["微笑んで"]);
    expect(seg("づきました。", "気")).toEqual([]);
    expect(seg("づいたらしいよ", "気")).toEqual(["らしい"]);
    expect(seg("ぎつね", "子")).toEqual([]);
    expect(seg("で、きもちよさそうに")).toEqual(["きもちよさそう"]);
    expect(seg("トントンとたたいて、")).toContain("たたいて");
    expect(seg("ぷつりと")).toEqual(["ぷつり"]);
    expect(seg("ぬすっとぎつねめ！")).toEqual(["ぬすっと", "ぎつね"]);
    expect(seg("しためいちゃん", "越")).toEqual(["めいちゃん"]);
    expect(seg("多いっていうのは、")).toEqual(["多い"]);
    expect(seg("「おばあちゃん、304")).toEqual(["おばあちゃん"]);
    expect(seg("青いけむりが")).toEqual(["青い", "けむり"]);
    expect(seg("鼻をちかづけました")).toEqual(["鼻", "ちかづけました"]);

    const lookup = buildReadingWordLookup({
      language: "JP",
      glossary: [],
      allItems: SEED_STUDY_ITEMS,
    });
    const tamara = tokenizeTextWithGlossary("たまらなくなった", "JP", lookup);
    expect(tamara.some((t) => t.entry?.word === "なくなる")).toBe(false);
    const shimatta = tokenizeTextWithGlossary("しまった、まちがえた！", "JP", lookup);
    expect(shimatta.some((t) => t.entry?.word === "しまう")).toBe(false);
  });

  it("enforces Latin word boundaries on multi-word essay corrections", () => {
    const segs1 = segmentEssayWithCorrections("Il va la voir demain, puis il a la maison.", [
      { original: "a la", suggestion: "à la", note: "accent", category: "accent" },
    ]);
    expect(segs1).toEqual([
      { text: "Il va la voir demain, puis il " },
      { text: "a la", correctionIndex: 0 },
      { text: " maison." },
    ]);

    const segs2 = segmentEssayWithCorrections("Cela fait longtemps qu'il a fait cette erreur.", [
      { original: "a fait", suggestion: "a faite", note: "agreement", category: "agreement" },
    ]);
    expect(segs2).toEqual([
      { text: "Cela fait longtemps qu'il " },
      { text: "a fait", correctionIndex: 0 },
      { text: " cette erreur." },
    ]);
  });
});
