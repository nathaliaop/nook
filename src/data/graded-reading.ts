import { FR_GRADED_READINGS } from "./graded-reading-fr";
import { JP_GRADED_READINGS } from "./graded-reading-jp";
import type { GradedReadingItem } from "./graded-reading-types";

export * from "./graded-reading-types";
export { FR_GRADED_READINGS, JP_GRADED_READINGS };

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
