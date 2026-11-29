import { toKana } from "wanakana";

/**
 * Live romaji -> hiragana conversion for Japanese writing boxes (e.g. Essays).
 * - Converts typed romaji strictly to hiragana (never guesses kanji).
 * - Preserves any kanji and katakana already in the text untouched.
 * - Keeps cursor position intact when editing in the middle of a paragraph.
 */
export function convertJapaneseRomajiAtCaret(
  rawValue: string,
  caretIndex: number
): { value: string; nextCaret: number } {
  const safeCaret = Math.max(0, Math.min(caretIndex, rawValue.length));
  const before = rawValue.slice(0, safeCaret);
  const after = rawValue.slice(safeCaret);
  const convertedBefore = toKana(before, { IMEMode: "toHiragana" });
  return {
    value: convertedBefore + after,
    nextCaret: convertedBefore.length,
  };
}

/**
 * Finalize any remaining romaji (including a trailing "n" -> "ん") into hiragana
 * while preserving kanji and katakana intact.
 */
export function finalizeJapaneseRomaji(text: string): string {
  return toKana(text, { IMEMode: false });
}
