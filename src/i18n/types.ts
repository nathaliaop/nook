import type { UiLocale } from "@/types/nook";

export type { UiLocale };

/**
 * Direct JP->PT-BR / FR->PT-BR overlay for any StudyItem, keyed by StudyItem.id.
 * Only learner-facing explanatory/gloss fields live here; target-language Japanese/French
 * source text, accepted answers, required keywords, and audio stay untouched in the base item.
 */
export interface StudyItemPtOverlay {
  // vocab
  meaning?: string;
  exampleTranslation?: string;
  // kanji
  promptMeaning?: string;
  // nuance
  prompt?: string;
  optionExplanations?: string[];
  // reading
  instruction?: string;
  translation?: string;
  // cloze / transform / produce / speak
  cue?: string;
  baseVerb?: string;
  placeholder?: string;
  explanation?: string;
  englishGloss?: string;
  // listen (aligned 1:1 with payload.variants)
  variants?: Array<{
    question: string;
    correctAnswer: string;
    distractors: string[];
    translation: string;
    note?: string;
  }>;
  // cloze rotating variants (aligned 1:1 with payload.variants when translated into PT-BR)
  clozeVariants?: Array<{
    cue?: string;
    baseVerb?: string;
    explanation?: string;
    askHint?: string;
  }>;
  // nuance rotating variants (aligned 1:1 with payload.variants when translated into PT-BR)
  nuanceVariants?: Array<{
    prompt?: string;
    optionExplanations?: string[];
    askHint?: string;
  }>;
  // shared optional Ask tutor hint
  askHint?: string;
}

/**
 * Compact tuple for JP->PT-BR vocab overlays stored in JSON:
 * [meaningPt, exampleTranslationPt, optionalAskHintPt]
 */
export type VocabPtTuple = [
  meaningPt: string,
  exampleTranslationPt: string,
  askHintPt?: string,
];

export interface LessonRecapPtOverlay {
  overview: string;
  grammarPoints: Array<{
    summary: string;
    formation?: string;
    exampleTranslations: string[];
    tip?: string;
  }>;
}

export interface GradedReadingPtOverlay {
  portugueseTitle: string;
  blurb: string;
  chapters: Array<{
    title?: string;
    subtitle?: string;
    paragraphTranslations: string[];
    glossaryMeanings: string[];
  }>;
}
