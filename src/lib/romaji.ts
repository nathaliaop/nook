import { toKana, toRomaji } from "wanakana";

/**
 * Live romaji -> hiragana / katakana conversion for Japanese writing boxes across Nook.
 * - Lowercase romaji converts to hiragana; UPPERCASE romaji converts to katakana (never guesses kanji).
 * - Preserves any kanji and katakana already in the text untouched.
 * - Keeps cursor position intact when editing in the middle of a sentence or paragraph.
 */
export function convertJapaneseRomajiAtCaret(
  rawValue: string,
  caretIndex: number
): { value: string; nextCaret: number } {
  const safeCaret = Math.max(0, Math.min(caretIndex, rawValue.length));
  const before = rawValue.slice(0, safeCaret);
  const after = rawValue.slice(safeCaret);
  const convertedBefore = toKana(before, { IMEMode: true });
  return {
    value: convertedBefore + after,
    nextCaret: convertedBefore.length,
  };
}

/**
 * Finalize any remaining romaji (including a trailing "n" -> "ん" / "N" -> "ン") into kana
 * while preserving kanji and katakana intact.
 */
export function finalizeJapaneseRomaji(text: string): string {
  return toKana(text, { IMEMode: false });
}

/**
 * Convert Japanese hiragana/katakana readings to lowercase romaji for search matching,
 * allowing mid-syllable prefix queries (e.g. "hanam" matching "はなみず").
 */
export function japaneseKanaToRomaji(text: string): string {
  if (!text) return "";
  return toRomaji(text).toLowerCase();
}
