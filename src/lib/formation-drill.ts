import { toHiragana } from "wanakana";
import type { Language } from "@/types/nook";

function normalizeFrench(text: string): string {
  return text
    .trim()
    .toLowerCase()
    .replace(/[’‘`]/g, "'")
    .replace(/[.!?¡¿,;:]+$/g, "")
    .replace(/\s+/g, " ");
}

function stripDiacritics(text: string): string {
  return text.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

function normalizeJapanese(text: string): string {
  return text
    .trim()
    .replace(/[。、！？!?.]+$/g, "")
    .replace(/\s+/g, "");
}

/**
 * Instant local answer matcher for "How to form it" quick conjugation drills.
 * - JP: accepts exact kanji, hiragana, or romaji converted to hiragana.
 * - FR: case-insensitive, smart-apostrophe tolerant, and gentle on accents while showing exact accents in displayAnswer.
 */
export function checkFormationAnswer(
  userInput: string,
  accepted: string[],
  language: Language
): boolean {
  const cleaned = userInput.trim();
  if (!cleaned) return false;

  if (language === "JP") {
    const normInput = normalizeJapanese(cleaned);
    const kanaInput = toHiragana(normInput);
    return accepted.some((ans) => {
      const normAns = normalizeJapanese(ans);
      return normAns === normInput || toHiragana(normAns) === kanaInput;
    });
  }

  const normFr = normalizeFrench(cleaned);
  const plainFr = stripDiacritics(normFr);
  return accepted.some((ans) => {
    const normAns = normalizeFrench(ans);
    return normAns === normFr || stripDiacritics(normAns) === plainFr;
  });
}

export const FORMATION_DRILL_ROUND_SIZE = 5;

function shuffleIndices(indices: number[], rng: () => number): number[] {
  const arr = [...indices];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Draw a shuffled round of `count` items from `pool`, prioritizing items not yet
 * seen in recent rounds so hitting "Try new ones" cycles through the full pool
 * without repeating items prematurely.
 */
export function drawDrillRound<T>(
  pool: T[],
  count: number = FORMATION_DRILL_ROUND_SIZE,
  seenIndices: number[] = [],
  rng: () => number = Math.random
): { round: T[]; nextSeenIndices: number[] } {
  if (pool.length === 0) return { round: [], nextSeenIndices: [] };
  const targetSize = Math.min(count, pool.length);
  const seenSet = new Set(seenIndices.filter((i) => i >= 0 && i < pool.length));
  const unseen = pool.map((_, i) => i).filter((i) => !seenSet.has(i));

  let picked: number[];
  let nextSeen: number[];

  if (unseen.length >= targetSize) {
    picked = shuffleIndices(unseen, rng).slice(0, targetSize);
    const merged = [...seenSet, ...picked];
    nextSeen = merged.length >= pool.length ? [] : merged;
  } else {
    // Use all remaining unseen items first, then top up from a fresh reshuffled pool
    // excluding items already picked in this round.
    const firstPart = shuffleIndices(unseen, rng);
    const firstSet = new Set(firstPart);
    const restPool = pool.map((_, i) => i).filter((i) => !firstSet.has(i));
    const topUp = shuffleIndices(restPool, rng).slice(0, targetSize - firstPart.length);
    picked = [...firstPart, ...topUp];
    nextSeen = topUp.length >= pool.length ? [] : [...topUp];
  }

  return {
    round: picked.map((i) => pool[i]),
    nextSeenIndices: nextSeen,
  };
}

