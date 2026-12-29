import type { Language } from "@/types/nook";

export type ReadingFormat = "short" | "book";
export type ReadingOrigin = "original" | "classic" | "custom";
export type ReadingSourceKind = "original" | "adapted" | "translated" | "ai" | "user";

export type ReadingLevelBadge =
  | "Easy (N5)"
  | "Steady (N4)"
  | "Stretch (N3)"
  | "Stretch (N2)"
  | "Easy (A2)"
  | "Steady (B1)"
  | "Stretch (B1+)"
  | "Stretch (B2)";

export interface ReadingGlossaryEntry {
  word: string;
  reading?: string;
  meaning: string;
}

export interface ReadingParagraph {
  /**
   * For JP: inline ruby markup (`雨[あめ]の日[ひ]に...`) so smart BKB furigana hides
   * studied kanji and shows furigana only on unstudied kanji (or tap-to-peek).
   * For FR: plain idiomatic French prose.
   */
  text: string;
  english: string;
}

export interface ReadingComprehensionQuestion {
  /** Comprehension question stem (EN) */
  question: string;
  /** Comprehension question stem (PT-BR) */
  questionPt?: string;
  /** 3–4 multiple-choice options (EN) */
  options: string[];
  /** Matching multiple-choice options (PT-BR) */
  optionsPt?: string[];
  /** 0-based index of the single correct option */
  correctIndex: number;
  /** Short explanation quoting the passage clue (EN) */
  explanation: string;
  /** Short explanation quoting the passage clue (PT-BR) */
  explanationPt?: string;
}

export interface ReadingChapter {
  title: string;
  /** Optional ruby-annotated chapter title for JP display */
  titleRuby?: string;
  subtitle?: string;
  paragraphs: ReadingParagraph[];
  glossary: ReadingGlossaryEntry[];
  /** 2–3 JLPT / DELF style reading comprehension questions for this chapter/story */
  comprehension?: ReadingComprehensionQuestion[];
}

export interface GradedReadingItem {
  id: string;
  language: Language;
  format: ReadingFormat;
  /** Defaults to "original" when omitted */
  origin?: ReadingOrigin;
  /** Honest provenance tag: untouched human Original, Adapted classic, AI story, or user-pasted text */
  sourceKind?: ReadingSourceKind;
  /** Optional attribution line for untouched Original texts (e.g. "Vikidia FR, CC BY-SA 3.0") */
  sourceAttribution?: string;
  /** Optional original article URL when imported from a web link */
  sourceUrl?: string;
  /** Optional attribution for public-domain classics (e.g. "新美南吉, Niimi Nankichi") */
  author?: string;
  title: string;
  /** Optional ruby-annotated title for JP display */
  titleRuby?: string;
  englishTitle: string;
  levelBadge: ReadingLevelBadge;
  /** e.g. "3 min" for short reads */
  readTimeLabel?: string;
  /** Short 1-line blurb shown in reader header */
  blurb: string;
  chapters: ReadingChapter[];
}
