import { toKana, toRomaji } from "wanakana";

/**
 * Live romaji -> hiragana / katakana conversion for Japanese writing boxes across Nook.
 * - Lowercase romaji converts to hiragana; UPPERCASE romaji converts to katakana (never guesses kanji).
 * - Preserves any kanji and katakana already in the text untouched.
 * - Keeps cursor position intact when editing in the middle of a sentence or paragraph.
 */
const WANAKANA_CHUNK_SIZE = 512;
const SAFE_ROMAJI_BREAK_AFTER_RE = /[aeiouAEIOU0-9.,!?;:\s'-]/;
const SMALL_KANA_OR_CHOON_RE = /[ゃゅょぁぃぅぇぉャュョァィゥェォー]/;
const KANA_CARRY_BEFORE_RE = /[っッんン]/;

function convertAsciiRunToKana(run: string, imeMode: boolean): string {
  if (run.length <= WANAKANA_CHUNK_SIZE) {
    return toKana(run, { IMEMode: imeMode });
  }
  let out = "";
  let start = 0;
  while (start < run.length) {
    const remaining = run.length - start;
    if (remaining <= WANAKANA_CHUNK_SIZE) {
      out += toKana(run.slice(start), { IMEMode: imeMode });
      break;
    }
    let cut = start + WANAKANA_CHUNK_SIZE;
    const minCut = Math.max(start + 1, cut - 24);
    let foundBreak = false;
    for (let i = cut; i >= minCut; i -= 1) {
      if (SAFE_ROMAJI_BREAK_AFTER_RE.test(run[i - 1])) {
        cut = i;
        foundBreak = true;
        break;
      }
    }
    if (!foundBreak) {
      // Avoid splitting a doubled consonant pair or trailing 'n'/'N' when no vowel/delimiter appears
      while (
        cut > minCut &&
        (run[cut - 1].toLowerCase() === run[cut].toLowerCase() ||
          run[cut - 1] === "n" ||
          run[cut - 1] === "N")
      ) {
        cut -= 1;
      }
      // If the window is an unbroken run of 'n'/'N', prefer an even boundary so "nn" pairs stay whole
      if (
        cut === minCut &&
        (run[cut - 1] === "n" || run[cut - 1] === "N") &&
        (cut - start) % 2 === 1 &&
        cut + 1 < run.length
      ) {
        cut += 1;
      }
    }
    out += toKana(run.slice(start, cut), { IMEMode: false });
    start = cut;
  }
  return out;
}

function safeToKana(text: string, imeMode: boolean): string {
  if (!text) return "";
  if (text.length <= WANAKANA_CHUNK_SIZE) {
    return toKana(text, { IMEMode: imeMode });
  }
  let out = "";
  let i = 0;
  while (i < text.length) {
    const isAscii = text.charCodeAt(i) <= 0x7f;
    let j = i + 1;
    while (j < text.length && (text.charCodeAt(j) <= 0x7f) === isAscii) {
      j += 1;
    }
    const run = text.slice(i, j);
    if (!isAscii) {
      out += run;
    } else {
      const isLast = j === text.length;
      out += convertAsciiRunToKana(run, isLast ? imeMode : false);
    }
    i = j;
  }
  return out;
}

function safeToRomaji(text: string): string {
  if (text.length <= WANAKANA_CHUNK_SIZE) {
    return toRomaji(text);
  }
  let out = "";
  let start = 0;
  while (start < text.length) {
    if (text.length - start <= WANAKANA_CHUNK_SIZE) {
      out += toRomaji(text.slice(start));
      break;
    }
    let cut = start + WANAKANA_CHUNK_SIZE;
    const minCut = Math.max(start + 1, cut - 16);
    while (
      cut > minCut &&
      (SMALL_KANA_OR_CHOON_RE.test(text[cut]) || KANA_CARRY_BEFORE_RE.test(text[cut - 1]))
    ) {
      cut -= 1;
    }
    out += toRomaji(text.slice(start, cut));
    start = cut;
  }
  return out;
}

export function convertJapaneseRomajiAtCaret(
  rawValue: string,
  caretIndex: number
): { value: string; nextCaret: number } {
  const safeCaret = Math.max(0, Math.min(caretIndex, rawValue.length));
  const before = rawValue.slice(0, safeCaret);
  const after = rawValue.slice(safeCaret);
  const convertedBefore = safeToKana(before, true);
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
  return safeToKana(text, false);
}

/**
 * Convert Japanese hiragana/katakana readings to lowercase romaji for search matching,
 * allowing mid-syllable prefix queries (e.g. "hanam" matching "はなみず").
 */
export function japaneseKanaToRomaji(text: string): string {
  if (!text) return "";
  return safeToRomaji(text).toLowerCase();
}
