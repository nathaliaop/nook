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
  /** Original unlocalized label preserved when localized so Défi sub-lesson lookups stay exact. */
  sourceLabel?: string;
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
  const base = Object.hasOwn(LESSON_RECAPS, unitId) ? LESSON_RECAPS[unitId] : undefined;
  if (!base) return null;
  return {
    unitId: base.unitId,
    grammarPoints: base.grammarPoints.map((pt, idx) => {
      if (!pt.formation) return pt;
      const drillKey = `${unitId}:${idx}`;
      const drills =
        pt.formation.drills ?? (Object.hasOwn(FORMATION_DRILLS, drillKey) ? FORMATION_DRILLS[drillKey] : undefined);
      return drills
        ? { ...pt, formation: { ...pt.formation, drills } }
        : pt;
    }),
  };
}
