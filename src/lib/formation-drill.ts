import { toHiragana } from "wanakana";
import { finalizeJapaneseRomaji } from "@/lib/romaji";
import type { Language } from "@/types/nook";

export interface TypedAnswerMatchResult {
  passed: boolean;
  /** Present on French answers that matched only after ignoring diacritics (e.g. "parle" vs "parlé"). */
  accentHint?: string;
}

function normalizeFrench(text: string): string {
  return text
    .trim()
    .toLowerCase()
    .replace(/[’‘`]/g, "'")
    .replace(/\s*'\s*/g, "'")
    .replace(/^[.,;:!?¡¿"'«»\s]+|[.,;:!?¡¿"'«»\s]+$/g, "")
    .replace(/[.,;:!?¡¿«»]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function stripDiacritics(text: string): string {
  return text.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

function normalizeJapanese(text: string): string {
  const stripped = text
    .trim()
    .replace(/[。、！？!?.,・「」『』〜～\s]+/g, "");
  return finalizeJapaneseRomaji(stripped);
}

function joinFrenchCloze(before: string, blank: string, after: string): string {
  const left = before.trim();
  const mid = blank.trim();
  const right = after.trim();
  const leftMid = left
    ? /[’'`-]$/.test(left)
      ? `${left}${mid}`
      : `${left} ${mid}`
    : mid;
  return right
    ? /^[.,;:!?]/.test(right)
      ? `${leftMid}${right}`
      : `${leftMid} ${right}`
    : leftMid;
}

/**
 * Shared local answer matcher for Cloze cards and "How to form it" Quick Drills.
 * - JP: strips punctuation/spaces, finalizes trailing romaji `n` -> `ん`, matches kanji/kana/romaji,
 *       and (for Cloze) also accepts typing the full sentence around the blank.
 * - FR: case-insensitive, smart-apostrophe & punctuation tolerant, accepts full-sentence Cloze input,
 *       and passes missing accents with a gentle `accentHint` reminder.
 */
export function checkClozeAnswer(params: {
  userInput: string;
  acceptedAnswers: string[];
  language: Language;
  answerDisplay?: string;
  before?: string;
  after?: string;
}): TypedAnswerMatchResult {
  const cleaned = params.userInput.trim();
  if (!cleaned) return { passed: false };

  const hasSentenceFrame = Boolean(params.before?.trim() || params.after?.trim());

  if (params.language === "JP") {
    const normInput = normalizeJapanese(cleaned);
    if (!normInput) return { passed: false };
    const kanaInput = toHiragana(normInput);

    const candidates: string[] = [...params.acceptedAnswers];
    if (hasSentenceFrame) {
      for (const ans of params.acceptedAnswers) {
        candidates.push(`${params.before ?? ""}${ans}${params.after ?? ""}`);
      }
    }

    const passed = candidates.some((cand) => {
      const normCand = normalizeJapanese(cand);
      if (!normCand) return false;
      return normCand === normInput || toHiragana(normCand) === kanaInput;
    });
    return { passed };
  }

  const normFr = normalizeFrench(cleaned);
  if (!normFr) return { passed: false };
  const plainFr = stripDiacritics(normFr);

  const candidates: Array<{ text: string; isFullSentence: boolean }> =
    params.acceptedAnswers.map((ans) => ({ text: ans, isFullSentence: false }));
  if (hasSentenceFrame) {
    for (const ans of params.acceptedAnswers) {
      candidates.push({
        text: joinFrenchCloze(params.before ?? "", ans, params.after ?? ""),
        isFullSentence: true,
      });
    }
  }

  // Exact match (with accents) first
  for (const cand of candidates) {
    const normCand = normalizeFrench(cand.text);
    if (normCand && normCand === normFr) {
      return { passed: true };
    }
  }

  // Accent-tolerant fallback (returns a gentle accent reminder)
  for (const cand of candidates) {
    const normCand = normalizeFrench(cand.text);
    if (normCand && stripDiacritics(normCand) === plainFr) {
      const hint = params.answerDisplay?.trim() || params.acceptedAnswers[0]?.trim();
      return {
        passed: true,
        accentHint: hint,
      };
    }
  }

  return { passed: false };
}

/**
 * Detailed matcher for "How to form it" quick conjugation drills (returns optional French accentHint).
 */
export function checkFormationAnswerWithDetail(
  userInput: string,
  accepted: string[],
  language: Language,
  displayAnswer?: string
): TypedAnswerMatchResult {
  return checkClozeAnswer({
    userInput,
    acceptedAnswers: accepted,
    language,
    answerDisplay: displayAnswer,
  });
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
  return checkFormationAnswerWithDetail(userInput, accepted, language).passed;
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
