import { toKana, toRomaji } from "wanakana";

/**
 * Live romaji -> hiragana / katakana conversion for Japanese writing boxes across Nook.
 * - Lowercase romaji converts to hiragana; UPPERCASE romaji converts to katakana (never guesses kanji).
 * - Preserves any kanji and katakana already in the text untouched.
 * - Keeps cursor position intact when editing in the middle of a sentence or paragraph.
 */
const WANAKANA_CHUNK_SIZE = 512;
const SMALL_KANA_OR_CHOON_RE = /[ゃゅょぁぃぅぇぉャュョァィゥェォー]/;
const KANA_CARRY_BEFORE_RE = /[っッんン]/;

function isHardRomajiResetChar(ch: string): boolean {
  const code = ch.charCodeAt(0);
  if (code > 0x7f) return true;
  const isUpper = code >= 65 && code <= 90;
  const isLower = code >= 97 && code <= 122;
  if (!isUpper && !isLower) return true;
  const lower = isUpper ? code + 32 : code;
  return lower === 97 || lower === 101 || lower === 105 || lower === 111 || lower === 117;
}

function safeToKana(text: string, imeMode: boolean): string {
  if (!text) return "";
  if (text.length <= WANAKANA_CHUNK_SIZE) {
    return toKana(text, { IMEMode: imeMode });
  }
  let out = "";
  let start = 0;
  while (start < text.length) {
    if (text.length - start <= WANAKANA_CHUNK_SIZE) {
      out += toKana(text.slice(start), { IMEMode: imeMode });
      break;
    }
    const maxCut = start + WANAKANA_CHUNK_SIZE;
    let cut = -1;
    for (let i = maxCut; i > start; i -= 1) {
      if (isHardRomajiResetChar(text[i - 1])) {
        cut = i;
        break;
      }
    }
    if (cut === -1) {
      // Entire window is pure ASCII consonants. Back off by 4 chars so any
      // up-to-4-char kana onset (e.g. ltsu, ccha, ssha) before a vowel at maxCut stays whole,
      // and keep 'n' or identical doubled-consonant runs on even offsets from run start.
      cut = Math.max(start + 1, maxCut - 4);
      while (cut > start + 1) {
        const prev = text[cut - 1].toLowerCase();
        const next = text[cut].toLowerCase();
        if (prev === "n" || prev === next) {
          let runStart = cut - 1;
          while (runStart > start && text[runStart - 1].toLowerCase() === prev) {
            runStart -= 1;
          }
          if ((cut - runStart) % 2 === 1) {
            cut -= 1;
            continue;
          }
        }
        break;
      }
    }
    out += toKana(text.slice(start, cut), { IMEMode: imeMode });
    start = cut;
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
