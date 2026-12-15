import { describe, expect, it } from "vitest";
import { toKana } from "wanakana";
import { createEmptyCard, State } from "ts-fsrs";
import { convertJapaneseRomajiAtCaret, finalizeJapaneseRomaji } from "@/lib/romaji";
import { gradeBinaryReview, hydrateCard } from "@/lib/fsrs";
import { buildUnifiedSavedWords } from "@/lib/saved-words";
import { applyStudyStreamLock } from "@/lib/saved-for-later";
import { checkClozeAnswer } from "@/lib/formation-drill";
import { findDefiSubLessonIndexByLabel } from "@/lib/defi-lessons";
import { FR_ESSAY_PROMPTS } from "@/data/essay-prompts";
import { getLessonRecap } from "@/data/lesson-recaps";
import type { StudyStreamLockState } from "@/types/nook";

describe("Round 3 Batch B — Romaji chunking equivalence across IMEMode boundaries", () => {
  it("matches direct wanakana toKana across 512-char boundaries for IME and finalize modes without stack overflow", () => {
    const adversarial = [
      "_".repeat(511) + "ka",
      "b".repeat(510) + "sha",
      "b".repeat(509) + "ltsu",
      "b".repeat(508) + "ccha",
      "k".repeat(512) + "a",
      "k".repeat(513) + "a",
      "b".repeat(487) + "n".repeat(25) + "a",
      "b" + "n".repeat(512),
      "b" + "n".repeat(513),
      "a".repeat(511) + "n " + "kantan",
      "a".repeat(511) + "nn" + "kantan",
      "a".repeat(510) + "n日本語" + "ka",
    ];

    for (const s of adversarial) {
      expect(convertJapaneseRomajiAtCaret(s, s.length).value).toBe(
        toKana(s, { IMEMode: true })
      );
      expect(finalizeJapaneseRomaji(s)).toBe(toKana(s, { IMEMode: false }));
    }

    const huge = "konnichiha ".repeat(400) + "n".repeat(600) + "k".repeat(600) + "a";
    expect(() => convertJapaneseRomajiAtCaret(huge, huge.length)).not.toThrow();
    expect(() => finalizeJapaneseRomaji(huge)).not.toThrow();
  });
});

describe("Round 3 Batch B — Malformed FSRS card hydration safety", () => {
  it("repairs invalid state, non-positive stability, NaN difficulty, and bad counters so grading never throws", () => {
    const now = new Date("2026-12-15T12:00:00.000Z");
    const malformedCards = [
      { ...createEmptyCard(now), state: 99 as unknown as State },
      { ...createEmptyCard(now), state: State.Review, stability: 0, difficulty: 5, last_review: now },
      { ...createEmptyCard(now), state: State.Relearning, stability: -2, difficulty: 0, last_review: now },
      {
        ...createEmptyCard(now),
        state: State.Review,
        stability: Number.NaN,
        difficulty: Number.NaN,
        reps: -5,
        lapses: Number.POSITIVE_INFINITY,
        scheduled_days: -1,
        last_review: now,
      },
    ];

    for (const bad of malformedCards) {
      const hydrated = hydrateCard(bad);
      expect(Number.isFinite(hydrated.stability)).toBe(true);
      expect(Number.isFinite(hydrated.difficulty)).toBe(true);
      expect(hydrated.reps).toBeGreaterThanOrEqual(0);
      expect(hydrated.lapses).toBeGreaterThanOrEqual(0);

      const graded = gradeBinaryReview(
        {
          itemId: "test-malformed",
          fsrsCard: bad,
          sprintRightCount: 0,
          isBacklogTrickle: false,
          deferredUntil: null,
          lapseCount: 0,
          lastMissedAt: null,
        },
        "test-malformed",
        true,
        { now, unitStatus: "maintenance" }
      );
      expect(Number.isFinite(graded.fsrsCard.due.getTime())).toBe(true);
      expect(Number.isFinite(graded.fsrsCard.stability)).toBe(true);
      expect(Number.isFinite(graded.fsrsCard.difficulty)).toBe(true);
    }
  });
});

describe("Round 3 Batch B — Saved Words FR native_definition, stream lock sanitization, and JP choonpu particle trap", () => {
  it("prefers context.native_definition for French KOReader cards in Saved Words", () => {
    const rows = buildUnifiedSavedWords({
      allItems: [],
      koreaderCards: [
        {
          id: "ko-fr-1",
          external_id: "ko:fr:flaner",
          word: "flâner",
          language: "fr",
          definition: "to stroll",
          definitions: [{ part_of_speech: "v.", text: "to wander" }],
          phonetic: null,
          context: {
            before: null,
            highlight: "flâner",
            after: null,
            sentence: "Il aime flâner.",
            native_definition: "Se promener sans but précis.",
          },
          book: "Roman",
          looked_up_at: "2026-12-15T10:00:00Z",
          source: "koreader",
        },
      ],
      koreaderSyncSettings: { enabled: true, languages: ["fr"] },
      reviewStates: {},
      langFilter: "FR",
      isAdmin: true,
      isPt: false,
    });

    expect(rows).toHaveLength(1);
    expect(rows[0].meaning).toBe("Se promener sans but précis.");
    expect(rows[0].baseMeaning).toBe("Se promener sans but précis.");
  });

  it("sanitizes dirty StudyStreamLockState before returning unchanged branches in applyStudyStreamLock", () => {
    const dirty = {
      date: "2026-12-15",
      ALL: 1_700_000_000_000,
      JP: -50,
      FR: Number.NaN,
      extra: "junk",
    } as unknown as StudyStreamLockState;

    const resultAll = applyStudyStreamLock(dirty, "2026-12-15", "ALL", 1_700_000_100_000);
    expect(resultAll).toEqual({ date: "2026-12-15", ALL: 1_700_000_000_000 });

    const resultJp = applyStudyStreamLock(dirty, "2026-12-15", "JP", 1_700_000_100_000);
    expect(resultJp).toEqual({ date: "2026-12-15", ALL: 1_700_000_000_000 });
  });

  it("detects Japanese particle typing traps even when the answer contains katakana choonpu (ー)", () => {
    const res = checkClozeAnswer({
      userInput: "コーヒーおのむ",
      acceptedAnswers: ["コーヒーをのむ"],
      language: "JP",
      answerDisplay: "コーヒーをのむ",
    });
    expect(res.passed).toBe(false);
    expect(res.particleTypingHint).toEqual({
      expectedParticle: "を",
      romajiKey: "wo",
    });
  });
});

describe("Round 3 Batch B — French essay prompt Défi sub-lesson links", () => {
  it("resolves every FR essay prompt nudge to a valid Défi sub-lesson including en + gérondif and pronoms indéfinis", () => {
    expect(findDefiSubLessonIndexByLabel("defi-2-8", "en + gérondif")).toBe(3);
    expect(findDefiSubLessonIndexByLabel("defi-3-3", "pronoms indéfinis")).toBe(2);

    for (const prompt of FR_ESSAY_PROMPTS) {
      for (const nudge of prompt.nudges) {
        const idx = findDefiSubLessonIndexByLabel(nudge.unitId, nudge.label);
        expect(idx, `${nudge.unitId} "${nudge.label}"`).not.toBeNull();
        const gp = getLessonRecap(nudge.unitId)?.grammarPoints[idx!];
        expect(gp).toBeDefined();
      }
    }
  });
});
