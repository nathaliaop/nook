import { DEFI_LESSON_RECAPS } from "./lesson-recaps-defi";
import { MNN_LESSON_RECAPS } from "./lesson-recaps-mnn";

export interface GrammarFormation {
  rule: string;
  exampleVerb?: string;
  rows: Array<{ label: string; value: string }>;
  irregulars?: string;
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
  ...DEFI_LESSON_RECAPS,
};

export function getLessonRecap(unitId: string): LessonRecap | null {
  return LESSON_RECAPS[unitId] ?? null;
}
