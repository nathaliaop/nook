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
