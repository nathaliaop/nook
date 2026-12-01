import { GRADED_READING_COMPREHENSION } from "./comprehension";
import { CLASSIC_GRADED_READINGS } from "./graded-reading-classics";
import { FR_GRADED_READINGS as FR_CORE_READINGS } from "./graded-reading-fr";
import { FR_GRADED_READINGS_WAVE3 } from "./graded-reading-fr-wave3";
import { JP_GRADED_READINGS as JP_CORE_READINGS } from "./graded-reading-jp";
import { JP_GRADED_READINGS_WAVE3 } from "./graded-reading-jp-wave3";
import { ORIGINAL_GRADED_READINGS_2 } from "./graded-reading-originals-2";
import type { GradedReadingItem } from "./graded-reading-types";

export * from "./graded-reading-types";
export {
  CLASSIC_GRADED_READINGS,
  FR_GRADED_READINGS_WAVE3,
  GRADED_READING_COMPREHENSION,
  JP_GRADED_READINGS_WAVE3,
  ORIGINAL_GRADED_READINGS_2,
};

function attachComprehension(items: GradedReadingItem[]): GradedReadingItem[] {
  return items.map((item) => {
    const byChapter = GRADED_READING_COMPREHENSION[item.id];
    if (!byChapter) return item;
    return {
      ...item,
      chapters: item.chapters.map((chapter, idx) => {
        const questions = byChapter[idx];
        if (!questions || questions.length === 0) return chapter;
        return { ...chapter, comprehension: questions };
      }),
    };
  });
}

const JP_EXPANSION_ORIGINALS = ORIGINAL_GRADED_READINGS_2.filter((r) => r.language === "JP");
const FR_EXPANSION_ORIGINALS = ORIGINAL_GRADED_READINGS_2.filter((r) => r.language === "FR");
const JP_CLASSICS = CLASSIC_GRADED_READINGS.filter((r) => r.language === "JP");
const FR_CLASSICS = CLASSIC_GRADED_READINGS.filter((r) => r.language === "FR");

export const JP_GRADED_READINGS: GradedReadingItem[] = attachComprehension([
  ...JP_CORE_READINGS,
  ...JP_EXPANSION_ORIGINALS,
  ...JP_CLASSICS,
  ...JP_GRADED_READINGS_WAVE3,
]);

export const FR_GRADED_READINGS: GradedReadingItem[] = attachComprehension([
  ...FR_CORE_READINGS,
  ...FR_EXPANSION_ORIGINALS,
  ...FR_CLASSICS,
  ...FR_GRADED_READINGS_WAVE3,
]);

/**
 * Interleave JP and FR graded readings (with Mini-Books and Short Reads mixed calmly)
 * so the "All" shelf feels balanced from the very first row.
 */
function weaveReadings(
  jp: GradedReadingItem[],
  fr: GradedReadingItem[]
): GradedReadingItem[] {
  const jpBooks = jp.filter((r) => r.format === "book");
  const jpShorts = jp.filter((r) => r.format === "short");
  const frBooks = fr.filter((r) => r.format === "book");
  const frShorts = fr.filter((r) => r.format === "short");

  // Alternate book + short within each language so both formats appear near the top
  const weaveFormats = (books: GradedReadingItem[], shorts: GradedReadingItem[]) => {
    const out: GradedReadingItem[] = [];
    const max = Math.max(books.length, shorts.length);
    for (let i = 0; i < max; i++) {
      if (i < books.length) out.push(books[i]);
      if (i < shorts.length) out.push(shorts[i]);
    }
    return out;
  };

  const jpOrdered = weaveFormats(jpBooks, jpShorts);
  const frOrdered = weaveFormats(frBooks, frShorts);
  const out: GradedReadingItem[] = [];
  const max = Math.max(jpOrdered.length, frOrdered.length);
  for (let i = 0; i < max; i++) {
    if (i < jpOrdered.length) out.push(jpOrdered[i]);
    if (i < frOrdered.length) out.push(frOrdered[i]);
  }
  return out;
}

export const GRADED_READINGS: GradedReadingItem[] = weaveReadings(
  JP_GRADED_READINGS,
  FR_GRADED_READINGS
);
