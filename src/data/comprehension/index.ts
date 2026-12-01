import type { ReadingComprehensionQuestion } from "../graded-reading-types";
import { FR_CORE_COMPREHENSION } from "./fr-core";
import { FR_WAVE3_COMPREHENSION } from "./fr-wave3";
import { JP_CORE_COMPREHENSION } from "./jp-core";
import { JP_WAVE3_COMPREHENSION } from "./jp-wave3";

/**
 * Curated JLPT 読解 & DELF Compréhension des écrits questions for all 56 built-in
 * Desk -> Read stories (120 chapters total: 3 questions per Short Read, 2 per
 * Mini-Book/Classic chapter), with full EN + PT-BR localization.
 */
export const GRADED_READING_COMPREHENSION: Record<
  string,
  ReadingComprehensionQuestion[][]
> = {
  ...JP_CORE_COMPREHENSION,
  ...JP_WAVE3_COMPREHENSION,
  ...FR_CORE_COMPREHENSION,
  ...FR_WAVE3_COMPREHENSION,
};
