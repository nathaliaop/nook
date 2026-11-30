export const SAVED_FOR_LATER_KEY = "nook_saved_for_later_v1";

export function parseSavedForLaterIds(raw: string | null): string[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    const seen = new Set<string>();
    const out: string[] = [];
    for (const entry of parsed) {
      if (typeof entry === "string" && entry.trim() && !seen.has(entry)) {
        seen.add(entry);
        out.push(entry);
      }
    }
    return out;
  } catch {
    return [];
  }
}

export function addSavedForLaterId(current: string[], itemId: string): string[] {
  if (!itemId || current.includes(itemId)) return current;
  return [...current, itemId];
}

export function removeSavedForLaterId(current: string[], itemId: string): string[] {
  if (!current.includes(itemId)) return current;
  return current.filter((id) => id !== itemId);
}

export function readSavedForLaterIds(): string[] {
  if (typeof window === "undefined") return [];
  try {
    return parseSavedForLaterIds(window.localStorage.getItem(SAVED_FOR_LATER_KEY));
  } catch {
    return [];
  }
}

export function writeSavedForLaterIds(ids: string[]): void {
  if (typeof window === "undefined") return;
  try {
    if (ids.length === 0) {
      window.localStorage.removeItem(SAVED_FOR_LATER_KEY);
    } else {
      window.localStorage.setItem(SAVED_FOR_LATER_KEY, JSON.stringify(ids));
    }
  } catch {
    // Ignore quota or storage access errors
  }
}
