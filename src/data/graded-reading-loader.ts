import type { GradedReadingItem } from "./graded-reading-types";

let cachedReadings: GradedReadingItem[] | null = null;
let loadPromise: Promise<GradedReadingItem[]> | null = null;

export function getCachedGradedReadings(): GradedReadingItem[] | null {
  return cachedReadings;
}

/**
 * Dynamically load built-in Graded Readings (originals + classics) on demand
 * so routes outside /desk never download or parse ~300 KB of story chapters.
 */
export function loadGradedReadings(): Promise<GradedReadingItem[]> {
  if (cachedReadings) return Promise.resolve(cachedReadings);
  if (!loadPromise) {
    loadPromise = import("./graded-reading")
      .then((mod) => {
        cachedReadings = mod.GRADED_READINGS;
        return cachedReadings;
      })
      .catch((err) => {
        loadPromise = null;
        throw err;
      });
  }
  return loadPromise;
}
