import { describe, expect, it } from "vitest";
import { CURRICULUM_UNITS } from "@/data/curriculum-units";
import { SEED_STUDY_ITEMS } from "@/data/curriculum-seed";
import type {
  ClozePayload,
  ExerciseType,
  ListenPayload,
  NuancePayload,
  ProducePayload,
  ReadingPayload,
  SpeakPayload,
  TransformPayload,
} from "@/types/nook";

const COURSE_EXERCISE_TYPES: ExerciseType[] = [
  "listen",
  "reading",
  "speak",
  "nuance",
  "cloze",
  "transform",
  "produce",
];

const KANJI_RE = /[\u4e00-\u9faf]/;

describe("Full-lesson exercise coverage across all curriculum units", () => {
  it("gives every MNN lesson (L1–L50) all 7 core exercise formats plus vocab", () => {
    const mnnUnits = CURRICULUM_UNITS.filter((u) => u.track === "mnn");
    expect(mnnUnits).toHaveLength(50);

    const missing: string[] = [];
    for (const unit of mnnUnits) {
      const unitItems = SEED_STUDY_ITEMS.filter((i) => i.unitId === unit.id);
      const types = new Set(unitItems.map((i) => i.exerciseType));
      for (const req of [...COURSE_EXERCISE_TYPES, "vocab" as ExerciseType]) {
        if (!types.has(req)) {
          missing.push(`${unit.id}:${req}`);
        }
      }
      // Standing rule: never generate kanji writing cards for MNN
      expect(types.has("kanji")).toBe(false);
    }

    expect(missing).toEqual([]);
  });

  it("gives every Défi lesson (Défi 1 U1–Défi 3 U9) all 7 core exercise formats", () => {
    const defiUnits = CURRICULUM_UNITS.filter((u) => u.track === "defi");
    expect(defiUnits).toHaveLength(25);

    const missing: string[] = [];
    for (const unit of defiUnits) {
      const unitItems = SEED_STUDY_ITEMS.filter((i) => i.unitId === unit.id);
      const types = new Set(unitItems.map((i) => i.exerciseType));
      for (const req of COURSE_EXERCISE_TYPES) {
        if (!types.has(req)) {
          missing.push(`${unit.id}:${req}`);
        }
      }
    }

    expect(missing).toEqual([]);
  });

  it("gives every BKB lesson (L1–L22) both kanji write and kanji read and keeps kanji cards BKB-only", () => {
    const bkbUnits = CURRICULUM_UNITS.filter((u) => u.track === "bkb");
    expect(bkbUnits).toHaveLength(22);

    for (const unit of bkbUnits) {
      const unitItems = SEED_STUDY_ITEMS.filter((i) => i.unitId === unit.id);
      const types = new Set(unitItems.map((i) => i.exerciseType));
      expect(types.has("kanji")).toBe(true);
      expect(types.has("kanji_read")).toBe(true);
      expect(types.has("vocab")).toBe(false);
    }

    const nonBkbOrKanaWrite = SEED_STUDY_ITEMS.filter(
      (i) =>
        (i.exerciseType === "kanji" && !i.unitId.startsWith("bkb-") && !i.unitId.startsWith("kana-")) ||
        (i.exerciseType === "kanji_read" && !i.unitId.startsWith("bkb-"))
    );
    expect(nonBkbOrKanaWrite).toEqual([]);
  });

  it("validates every Listen, Reading, Nuance, Cloze, Speak, Transform, and Produce payload cleanly", () => {
    const seenIds = new Set<string>();
    const validUnitIds = new Set(CURRICULUM_UNITS.map((u) => u.id));

    for (const item of SEED_STUDY_ITEMS) {
      expect(seenIds.has(item.id)).toBe(false);
      seenIds.add(item.id);
      expect(validUnitIds.has(item.unitId)).toBe(true);

      if (item.exerciseType === "listen") {
        const p = item.payload as ListenPayload;
        expect(item.isQuickEligible).toBe(true);
        expect(p.variants.length).toBeGreaterThanOrEqual(2);
        for (const v of p.variants) {
          expect(v.audioText.trim().length).toBeGreaterThan(3);
          expect(v.question.trim().length).toBeGreaterThan(5);
          expect(v.correctAnswer.trim().length).toBeGreaterThan(2);
          expect(v.distractors.length).toBeGreaterThanOrEqual(3);
        }
      } else if (item.exerciseType === "reading") {
        const p = item.payload as ReadingPayload;
        expect(item.isQuickEligible).toBe(true);
        expect(p.segments.length).toBeGreaterThan(0);
        expect(p.translation.trim().length).toBeGreaterThan(5);
        if (item.language === "JP") {
          for (const seg of p.segments) {
            if (seg.text && !seg.kanji) {
              // Ensure newly authored JP reading cards annotate kanji segments cleanly
              expect(
                KANJI_RE.test(seg.text),
                `${item.id} has unannotated kanji in text segment: "${seg.text}"`
              ).toBe(false);
            }
          }
        }
      } else if (item.exerciseType === "nuance") {
        const p = item.payload as NuancePayload;
        expect(item.isQuickEligible).toBe(true);
        expect(p.options.length).toBeGreaterThanOrEqual(2);
        expect(p.options.filter((o) => o.correct)).toHaveLength(1);
      } else if (item.exerciseType === "cloze") {
        const p = item.payload as ClozePayload;
        expect(item.isQuickEligible).toBe(false);
        expect(p.acceptedAnswers.length).toBeGreaterThan(0);
        expect(p.answerDisplay.trim().length).toBeGreaterThan(0);
      } else if (item.exerciseType === "speak") {
        const p = item.payload as SpeakPayload;
        expect(item.isQuickEligible).toBe(true);
        expect(p.targetText.trim().length).toBeGreaterThan(2);
        expect(p.acceptedKeywords.length).toBeGreaterThan(0);
      } else if (item.exerciseType === "transform") {
        const p = item.payload as TransformPayload;
        expect(item.isQuickEligible).toBe(false);
        expect(p.sourceSentence.trim().length).toBeGreaterThan(2);
        expect(p.sampleAnswer.trim().length).toBeGreaterThan(2);
        expect(p.requiredKeywords.length).toBeGreaterThan(0);
      } else if (item.exerciseType === "kanji") {
        expect(item.isQuickEligible).toBe(false);
      } else if (item.exerciseType === "produce") {
        const p = item.payload as ProducePayload;
        expect(item.isQuickEligible).toBe(false);
        expect(p.sampleAnswer.trim().length).toBeGreaterThan(2);
        expect(p.requiredKeywords.length).toBeGreaterThan(0);
      }
    }
  });
});
