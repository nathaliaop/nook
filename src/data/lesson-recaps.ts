import { DEFI_LESSON_RECAPS } from "./lesson-recaps-defi";
import { DEFI_1_LESSON_RECAPS } from "./lesson-recaps-defi-1";
import { MNN_LESSON_RECAPS } from "./lesson-recaps-mnn";
import { FORMATION_DRILLS } from "./formation-drills";

export interface FormationDrillItem {
  prompt: string;
  /** Optional explicit ruby notation using Kanji[kana] tokens (e.g. "急[いそ]ぐ → Imperative") */
  promptRuby?: string;
  hint?: string;
  accepted: string[];
  displayAnswer: string;
}

export interface FormationIrregularVerb {
  verb: string;
  rows: Array<{ label: string; value: string }>;
}

export interface GrammarFormation {
  rule: string;
  exampleVerb?: string;
  rows: Array<{ label: string; value: string }>;
  irregulars?: string;
  irregularTables?: FormationIrregularVerb[];
  drills?: FormationDrillItem[];
}

export interface GrammarRelatedLink {
  label: string;
  unitId: string;
  unitCode: string;
}

export interface GrammarPoint {
  pattern: string;
  summary: string;
  examples: Array<{ text: string; translation: string }>;
  formation?: GrammarFormation;
  relatedLessons?: GrammarRelatedLink[];
}

export interface LessonRecap {
  unitId: string;
  grammarPoints: GrammarPoint[];
}

export const LESSON_RECAPS: Record<string, LessonRecap> = {
  ...MNN_LESSON_RECAPS,
  ...DEFI_1_LESSON_RECAPS,
  ...DEFI_LESSON_RECAPS,
};

export function getLessonRecap(unitId: string): LessonRecap | null {
  const base = LESSON_RECAPS[unitId];
  if (!base) return null;
  return {
    unitId: base.unitId,
    grammarPoints: base.grammarPoints.map((pt, idx) => {
      if (!pt.formation) return pt;
      const drills = pt.formation.drills ?? FORMATION_DRILLS[`${unitId}:${idx}`];
      return drills
        ? { ...pt, formation: { ...pt.formation, drills } }
        : pt;
    }),
  };
}
