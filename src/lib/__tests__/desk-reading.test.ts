import { describe, expect, it } from "vitest";
import { CURRICULUM_UNITS } from "@/data/curriculum-units";
import { FR_ESSAY_PROMPTS, JP_ESSAY_PROMPTS } from "@/data/essay-prompts";
import {
  FR_GRADED_READINGS,
  GRADED_READINGS,
  JP_GRADED_READINGS,
} from "@/data/graded-reading";
import {
  applyStudyEffort,
  DAILY_EFFORT_TARGET,
  getExerciseEffortPoints,
  getMilestoneSpecies,
  SHORT_READ_EFFORT_POINTS,
} from "@/lib/garden";
import {
  DEFAULT_READING_PROGRESS,
  READING_PROGRESS_STORAGE_KEY,
  readReadingProgress,
  stripInlineRuby,
  writeReadingProgress,
} from "@/lib/reading-progress";
import {
  buildReadingWordLookup,
  extractJpLookupTarget,
  lookupJpKanjiDefinition,
  splitChapterIntoAudioChunks,
  tokenizeTextWithGlossary,
} from "@/lib/reading-helpers";
import type { DailyEffortState, GardenActiveState } from "@/types/nook";

const RUBY_TOKEN_RE = /[\u4e00-\u9faf\u3005]+\[[^\]]+\]/g;
const KANJI_RE = /[\u4e00-\u9faf]/;

describe("Desk Graded Reading library & Garden rewards", () => {
  it("ships 56 unique JP & FR graded readings (26 Mini-Books + 30 Short Reads, incl. 12 classics) with zero unannotated JP kanji", () => {
    expect(JP_GRADED_READINGS).toHaveLength(28);
    expect(FR_GRADED_READINGS).toHaveLength(28);
    expect(GRADED_READINGS).toHaveLength(56);

    const seenIds = new Set<string>();
    const books = GRADED_READINGS.filter((r) => r.format === "book");
    const shorts = GRADED_READINGS.filter((r) => r.format === "short");
    const classics = GRADED_READINGS.filter((r) => r.origin === "classic");
    expect(books).toHaveLength(26);
    expect(shorts).toHaveLength(30);
    expect(classics).toHaveLength(12);

    const totalChapters = GRADED_READINGS.reduce((sum, r) => sum + r.chapters.length, 0);
    expect(totalChapters).toBe(120);

    for (const classic of classics) {
      expect(classic.author && classic.author.trim().length > 2).toBe(true);
    }

    for (const item of GRADED_READINGS) {
      expect(seenIds.has(item.id)).toBe(false);
      seenIds.add(item.id);
      expect(item.title.trim().length).toBeGreaterThan(2);
      expect(item.englishTitle.trim().length).toBeGreaterThan(2);

      if (item.format === "book") {
        expect(item.chapters.length).toBeGreaterThanOrEqual(3);
      } else {
        expect(item.chapters).toHaveLength(1);
      }

      if (item.language === "JP" && item.titleRuby) {
        expect(stripInlineRuby(item.titleRuby)).toBe(item.title);
      }

      for (const ch of item.chapters) {
        if (item.language === "JP" && item.format === "book") {
          expect(ch.titleRuby, `${item.id} (${ch.title}) missing titleRuby`).toBeTruthy();
          expect(stripInlineRuby(ch.titleRuby!)).toBe(ch.title);
          expect(KANJI_RE.test(ch.titleRuby!.replace(RUBY_TOKEN_RE, ""))).toBe(false);
        }
        expect(ch.paragraphs.length).toBeGreaterThanOrEqual(3);
        expect(ch.glossary.length).toBeGreaterThanOrEqual(4);
        for (const p of ch.paragraphs) {
          expect(p.english.trim().length).toBeGreaterThan(10);
          if (item.language === "JP") {
            const stripped = p.text.replace(RUBY_TOKEN_RE, "");
            expect(
              KANJI_RE.test(stripped),
              `${item.id} (${ch.title}) has unannotated kanji in: "${stripped}"`
            ).toBe(false);
          }
        }
      }
    }
  });

  it("equips every built-in story chapter (120 chapters across 56 stories) with target-language comprehension questions and EN/PT explanations", () => {
    const JP_CHAR_RE = /[\u3040-\u30ff\u4e00-\u9faf]/;
    let totalQuestions = 0;

    for (const item of GRADED_READINGS) {
      const expectedPerChapter = item.format === "short" ? 3 : 2;
      for (let chIdx = 0; chIdx < item.chapters.length; chIdx++) {
        const ch = item.chapters[chIdx];
        const qs = ch.comprehension ?? [];
        expect(
          qs.length,
          `${item.id} ch ${chIdx} expected ${expectedPerChapter} comprehension questions`
        ).toBe(expectedPerChapter);

        for (const q of qs) {
          totalQuestions++;
          expect(q.question.trim().length).toBeGreaterThan(4);
          expect(q.options).toHaveLength(4);
          expect(q.correctIndex).toBeGreaterThanOrEqual(0);
          expect(q.correctIndex).toBeLessThan(4);
          expect(q.explanation.trim().length).toBeGreaterThan(10);
          expect(q.explanationPt?.trim().length ?? 0).toBeGreaterThan(10);

          if (item.language === "JP") {
            expect(
              JP_CHAR_RE.test(q.question),
              `${item.id} ch ${chIdx} JP question not in Japanese: "${q.question}"`
            ).toBe(true);
            const strippedQ = q.question.replace(RUBY_TOKEN_RE, "");
            expect(
              KANJI_RE.test(strippedQ),
              `${item.id} ch ${chIdx} unannotated kanji in JP question: "${strippedQ}"`
            ).toBe(false);
            for (const opt of q.options) {
              expect(
                JP_CHAR_RE.test(opt),
                `${item.id} ch ${chIdx} JP option not in Japanese: "${opt}"`
              ).toBe(true);
              const strippedOpt = opt.replace(RUBY_TOKEN_RE, "");
              expect(
                KANJI_RE.test(strippedOpt),
                `${item.id} ch ${chIdx} unannotated kanji in JP option: "${strippedOpt}"`
              ).toBe(false);
            }
            expect(q.explanation, `${item.id} ch ${chIdx} ruby brackets in explanation`).not.toMatch(/\[[^\]]+\]/);
            expect(q.explanationPt ?? "", `${item.id} ch ${chIdx} ruby brackets in explanationPt`).not.toMatch(/\[[^\]]+\]/);
          } else {
            expect(q.question).not.toMatch(/^(Why|What|How|Where|When|Who|Which) /);
          }
        }
      }
    }

    expect(totalQuestions).toBe(270);
  });

  it("awards 150 pts (language-matched) for Short Reads and Wisteria/Rose blooms for Mini-Books", () => {
    expect(SHORT_READ_EFFORT_POINTS).toBe(150);
    expect(getExerciseEffortPoints("short_read")).toBe(150);
    expect(getMilestoneSpecies("JP", "book")).toBe("wisteria");
    expect(getMilestoneSpecies("FR", "book")).toBe("rose");

    const now = new Date("2026-11-29T14:00:00Z");
    const daily: DailyEffortState = {
      studyDate: "2026-11-29",
      effortPoints: 0,
      dailyStageAwarded: false,
    };
    const active: GardenActiveState = {
      speciesId: "camellia",
      language: "JP",
      stage: 1,
      effortInStage: 10,
      secondarySpeciesId: "lavender",
      secondaryStage: 2,
      secondaryEffortInStage: 20,
    };

    const jpShort = applyStudyEffort(daily, active, "short_read", now, { language: "JP" });
    expect(jpShort.dailyEffort.effortPoints).toBe(0);
    expect(jpShort.gardenActive.effortInStage).toBe(160);
    expect(jpShort.gardenActive.secondaryEffortInStage).toBe(20);

    const frShort = applyStudyEffort(
      { ...daily, effortPoints: DAILY_EFFORT_TARGET, dailyStageAwarded: true },
      active,
      "short_read",
      now,
      { language: "FR" }
    );
    expect(frShort.dailyEffort.effortPoints).toBe(DAILY_EFFORT_TARGET);
    expect(frShort.justCompletedDay).toBe(false);
    // Counts separately outside the 300 pts/day study card cap
    expect(frShort.gardenActive.secondaryEffortInStage).toBe(170);
  });

  it("persists reading shelf progress, chapter bookmarks, and completed chapters cleanly", () => {
    const map = new Map<string, string>();
    const fakeStorage = {
      getItem: (k: string) => map.get(k) ?? null,
      setItem: (k: string, v: string) => {
        map.set(k, v);
      },
    };

    expect(readReadingProgress(fakeStorage)).toEqual(DEFAULT_READING_PROGRESS);

    writeReadingProgress(
      {
        completedIds: ["jp-short-cafe"],
        chapterProgress: { "jp-book-rainy-cat": 2 },
        completedChapters: { "jp-book-rainy-cat": [0, 1] },
        lastShortReadRewardDate: "2026-11-29",
        rewardedBookIds: ["fr-book-lettres"],
      },
      fakeStorage
    );

    expect(readReadingProgress(fakeStorage)).toEqual({
      completedIds: ["jp-short-cafe"],
      chapterProgress: { "jp-book-rainy-cat": 2 },
      completedChapters: { "jp-book-rainy-cat": [0, 1] },
      lastShortReadRewardDate: "2026-11-29",
      rewardedBookIds: ["fr-book-lettres"],
    });

    map.set(READING_PROGRESS_STORAGE_KEY, "not-valid-json");
    expect(readReadingProgress(fakeStorage)).toEqual(DEFAULT_READING_PROGRESS);
  });

  it("splits JP and FR chapters into sentence chunks for resume and scrubbing", () => {
    const jpBook = JP_GRADED_READINGS[0];
    const jpChunks = splitChapterIntoAudioChunks(jpBook.chapters[0].paragraphs, "JP");
    expect(jpChunks.length).toBeGreaterThanOrEqual(8);
    expect(jpChunks[0].paragraphIndex).toBe(0);
    expect(jpChunks[0].text).not.toContain("[");

    const frBook = FR_GRADED_READINGS[0];
    const frChunks = splitChapterIntoAudioChunks(frBook.chapters[0].paragraphs, "FR");
    expect(frChunks.length).toBeGreaterThanOrEqual(8);
    expect(frChunks[0].paragraphIndex).toBe(0);
  });

  it("matches glossary words and conjugated French verbs for tap-to-define popovers", () => {
    const frChapter = FR_GRADED_READINGS[0].chapters[1];
    const frLookup = buildReadingWordLookup({
      language: "FR",
      glossary: frChapter.glossary,
      allItems: [],
    });
    const frTokens = tokenizeTextWithGlossary(
      "Camille guette l’horizon et ferme les volets.",
      "FR",
      frLookup
    );
    expect(frTokens.some((tok) => tok.text === "guette" && tok.entry?.word === "guetter")).toBe(true);
    expect(frTokens.some((tok) => tok.entry?.word === "les volets")).toBe(true);

    const jpChapter = JP_GRADED_READINGS[0].chapters[0];
    const jpLookup = buildReadingWordLookup({
      language: "JP",
      glossary: jpChapter.glossary,
      allItems: [],
    });
    expect(lookupJpKanjiDefinition("文房具屋", "があります", jpLookup)?.meaning).toBe(
      "stationery shop"
    );
    const jpKanaTokens = tokenizeTextWithGlossary("お店のひさしの下でそっと見ました。", "JP", jpLookup);
    expect(jpKanaTokens.some((tok) => tok.text === "ひさし" && tok.entry?.meaning.includes("awning"))).toBe(true);
    expect(jpKanaTokens.some((tok) => tok.text === "そっと" && tok.entry?.meaning.includes("gently"))).toBe(true);
  });

  it("matches conjugated Japanese hiragana verbs and i-adjectives for tap-to-define", () => {
    const jpLookup = buildReadingWordLookup({
      language: "JP",
      glossary: [],
      allItems: [
        {
          id: "v-naraberu",
          unitId: "mnn-1",
          language: "JP",
          exerciseType: "vocab",
          isQuickEligible: true,
          payload: {
            word: "並べる",
            reading: "ならべる",
            meaning: "to line up, arrange",
            contextSentence: "",
            exampleSentence: "",
            exampleEnglish: "",
          },
        },
        {
          id: "v-furu",
          unitId: "mnn-1",
          language: "JP",
          exerciseType: "vocab",
          isQuickEligible: true,
          payload: {
            word: "降ります",
            reading: "ふります",
            meaning: "to fall (rain)",
            contextSentence: "",
            exampleSentence: "",
            exampleEnglish: "",
          },
        },
        {
          id: "v-akeru",
          unitId: "mnn-1",
          language: "JP",
          exerciseType: "vocab",
          isQuickEligible: true,
          payload: {
            word: "開ける",
            reading: "あける",
            meaning: "to open",
            contextSentence: "",
            exampleSentence: "",
            exampleEnglish: "",
          },
        },
        {
          id: "v-ureshii",
          unitId: "mnn-1",
          language: "JP",
          exerciseType: "vocab",
          isQuickEligible: true,
          payload: {
            word: "嬉しい",
            reading: "うれしい",
            meaning: "happy, glad",
            contextSentence: "",
            exampleSentence: "",
            exampleEnglish: "",
          },
        },
      ],
    });

    const tokens = tokenizeTextWithGlossary(
      "のノートをならべていると、あめがふりました。あけながらうれしかったです。",
      "JP",
      jpLookup
    );
    expect(
      tokens.some(
        (tok) =>
          tok.text === "ならべている" &&
          tok.entry?.word === "並べる" &&
          tok.entry?.fromGlossary === false
      )
    ).toBe(true);
    expect(
      tokens.some((tok) => tok.text === "ふりました" && tok.entry?.word === "降ります")
    ).toBe(true);
    expect(
      tokens.some((tok) => tok.text === "あけながら" && tok.entry?.word === "開ける")
    ).toBe(true);
    expect(
      tokens.some((tok) => tok.text === "うれしかったです" && tok.entry?.word === "嬉しい")
    ).toBe(true);
    // Particles stay unmatched
    expect(tokens.some((tok) => tok.text === "の" && Boolean(tok.entry))).toBe(false);
    expect(tokens.some((tok) => tok.text === "を" && Boolean(tok.entry))).toBe(false);
  });

  it("resolves JP compound kanji verbs like 落ち着いた without false 落とす/着く guesses and matches FR irregular verbs", () => {
    const plain = "きょうは前よりすこし落ち着いた顔をして、";
    const ochiStart = plain.indexOf("落");
    const tsukuStart = plain.indexOf("着");

    const baseItems = [
      {
        id: "v-otosu",
        unitId: "mnn-1",
        language: "JP" as const,
        exerciseType: "vocab" as const,
        isQuickEligible: true,
        payload: {
          word: "落とす",
          reading: "おとす",
          meaning: "drop, lose",
          contextSentence: "",
          exampleSentence: "",
          exampleEnglish: "",
        },
      },
      {
        id: "v-tsuku",
        unitId: "mnn-1",
        language: "JP" as const,
        exerciseType: "vocab" as const,
        isQuickEligible: true,
        payload: {
          word: "着く",
          reading: "つく",
          meaning: "to arrive",
          contextSentence: "",
          exampleSentence: "",
          exampleEnglish: "",
        },
      },
    ];

    // Without 落ち着く in local dict, neither 落 nor 着 should wrongly match 落とす or 着く
    const withoutCompound = buildReadingWordLookup({
      language: "JP",
      glossary: [],
      allItems: baseItems,
    });
    expect(
      lookupJpKanjiDefinition("落", "ち", withoutCompound, {
        plainSentence: plain,
        start: ochiStart,
        end: ochiStart + 1,
      })
    ).toBeUndefined();
    expect(
      lookupJpKanjiDefinition("着", "いた", withoutCompound, {
        plainSentence: plain,
        start: tsukuStart,
        end: tsukuStart + 1,
      })
    ).toBeUndefined();
    expect(extractJpLookupTarget("落", plain, ochiStart, ochiStart + 1)).toEqual({
      word: "落ち着いた",
      isCompound: true,
    });
    expect(extractJpLookupTarget("着", plain, tsukuStart, tsukuStart + 1)).toEqual({
      word: "落ち着いた",
      isCompound: true,
    });

    // With 落ち着く in glossary, tapping either 落 or 着 resolves to 落ち着く
    const withCompound = buildReadingWordLookup({
      language: "JP",
      glossary: [{ word: "落ち着く", reading: "おちつく", meaning: "to calm down, settle" }],
      allItems: baseItems,
    });
    expect(
      lookupJpKanjiDefinition("落", "ち", withCompound, {
        plainSentence: plain,
        start: ochiStart,
        end: ochiStart + 1,
      })?.word
    ).toBe("落ち着く");
    expect(
      lookupJpKanjiDefinition("着", "いた", withCompound, {
        plainSentence: plain,
        start: tsukuStart,
        end: tsukuStart + 1,
      })?.word
    ).toBe("落ち着く");

    // French irregular glossary verbs (and prefixed compounds) match conjugated forms
    const frLookup = buildReadingWordLookup({
      language: "FR",
      glossary: [
        { word: "comprendre", meaning: "to understand" },
        { word: "revenir", meaning: "to come back" },
      ],
      allItems: [],
    });
    const frTokens = tokenizeTextWithGlossary(
      "Elle a compris pourquoi il revient demain.",
      "FR",
      frLookup
    );
    expect(frTokens.some((tok) => tok.text === "compris" && tok.entry?.word === "comprendre")).toBe(
      true
    );
    expect(frTokens.some((tok) => tok.text === "revient" && tok.entry?.word === "revenir")).toBe(
      true
    );
  });

  it("ships 52 weekly essay prompts (26 JP + 26 FR) with valid curriculum nudges and EN/PT glosses", () => {
    expect(JP_ESSAY_PROMPTS).toHaveLength(26);
    expect(FR_ESSAY_PROMPTS).toHaveLength(26);

    const validUnitIds = new Set(CURRICULUM_UNITS.map((u) => u.id));

    for (const prompt of JP_ESSAY_PROMPTS) {
      expect(prompt.tokens.length).toBeGreaterThan(2);
      expect(prompt.nudges.length).toBeGreaterThanOrEqual(2);
      for (const tok of prompt.tokens) {
        if ("word" in tok) {
          expect(tok.word.trim().length).toBeGreaterThan(0);
          expect(tok.reading.trim().length).toBeGreaterThan(0);
          expect(tok.meaning.trim().length).toBeGreaterThan(0);
          expect(tok.meaningPt.trim().length).toBeGreaterThan(0);
        } else {
          expect(KANJI_RE.test(tok.text)).toBe(false);
        }
      }
      for (const nudge of prompt.nudges) {
        expect(validUnitIds.has(nudge.unitId), `Unknown JP nudge unitId: ${nudge.unitId}`).toBe(true);
      }
    }

    for (const prompt of FR_ESSAY_PROMPTS) {
      expect(prompt.text.trim().length).toBeGreaterThan(20);
      expect(prompt.nudges.length).toBeGreaterThanOrEqual(2);
      for (const nudge of prompt.nudges) {
        expect(validUnitIds.has(nudge.unitId), `Unknown FR nudge unitId: ${nudge.unitId}`).toBe(true);
      }
    }
  });
});
