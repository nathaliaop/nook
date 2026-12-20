import { toKana, toRomaji } from "wanakana";

/**
 * Live romaji -> hiragana / katakana conversion for Japanese writing boxes across Nook.
 * - Lowercase romaji converts to hiragana; UPPERCASE romaji converts to katakana (never guesses kanji).
 * - Preserves any kanji and katakana already in the text untouched.
 * - Keeps cursor position intact when editing in the middle of a sentence or paragraph.
 */
const WANAKANA_CHUNK_SIZE = 512;
const SMALL_KANA_RE = /[ゃゅょぁぃぅぇぉャュョァィゥェォ]/;
const SMALL_KANA_OR_CHOON_RE = /[ゃゅょぁぃぅぇぉャュョァィゥェォー・ヵヶ]/;
const KANA_CARRY_BEFORE_RE = /[っッんンー]/;
const KATAKANA_LETTER_RE = /[\u30A1-\u30FA]/;
const KATAKANA_CARRY_RE = /[ー・ヵヶ]/;

const ROMAJI_CONS_PREFIX_2 = new Set([
  "kk", "ss", "tt", "hh", "mm", "rr", "gg", "zz", "dd", "bb", "pp", "vv", "qq", "ff", "cc", "yy",
  "ww", "jj",
  "ky", "sy", "ty", "ny", "hy", "my", "ry", "gy", "zy", "dy", "by", "py", "vy", "qy", "fy", "cy",
  "jy", "ly", "xy",
  "sh", "ch", "wh", "th", "dh",
  "kw", "qw", "gw", "sw", "tw", "dw", "fw", "lw", "xw", "cw",
  "ts", "lt", "xt", "lk", "xk", "lc", "xc", "xn",
]);

const ROMAJI_CONS_PREFIX_3 = new Set([
  "shy", "chy", "lts", "xts", "tts",
  "kky", "ssy", "tty", "hhy", "mmy", "rry", "ggy", "zzy", "ddy", "bby", "ppy", "vvy", "qqy", "ffy",
  "ccy", "jjy",
  "ssh", "cch", "wwh", "tth", "ddh",
  "kkw", "qqw", "ggw", "ssw", "ttw", "ddw", "ffw", "ccw",
]);

const ROMAJI_CONS_PREFIX_4 = new Set(["sshy", "cchy"]);

function isHardRomajiResetChar(ch: string): boolean {
  const code = ch.charCodeAt(0);
  if (code > 0x7f) return true;
  const isUpper = code >= 65 && code <= 90;
  const isLower = code >= 97 && code <= 122;
  if (!isUpper && !isLower) return true;
  const lower = isUpper ? code + 32 : code;
  return lower === 97 || lower === 101 || lower === 105 || lower === 111 || lower === 117;
}

function advanceConsonantToken(lower: string, pos: number, limit: number, imeMode: boolean): number {
  const rem = limit - pos;
  if (rem >= 4 && ROMAJI_CONS_PREFIX_4.has(lower.slice(pos, pos + 4))) return 4;
  if (rem >= 3 && ROMAJI_CONS_PREFIX_3.has(lower.slice(pos, pos + 3))) return 3;
  if (rem >= 2) {
    const two = lower.slice(pos, pos + 2);
    if (ROMAJI_CONS_PREFIX_2.has(two) || (imeMode && two === "nn")) return 2;
  }
  return 1;
}

// Hepburn spells a geminated ち as "tch" (matcha, itchaku). wanakana only understands "cch",
// so rewrite the t in place (same length, so caret math is unaffected).
const HEPBURN_TCH_RE = /[tT](?=[cC][hH])/g;

function safeToKana(rawText: string, imeMode: boolean): string {
  if (!rawText) return "";
  const text = rawText.replace(HEPBURN_TCH_RE, (t) => (t === "T" ? "C" : "c"));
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
    if (cut !== -1) {
      out += toKana(text.slice(start, cut), { IMEMode: imeMode });
      start = cut;
      continue;
    }
    // Pure ASCII consonant window: advance token-by-token using wanakana's consonant trie up to
    // maxCut - 4 so up-to-5-char onsets (cchya, sshya) before a vowel at maxCut stay whole,
    // and flush the non-final chunk with a sentinel so IMEMode lowercases non-terminal consonants.
    const stopRel = Math.max(1, WANAKANA_CHUNK_SIZE - 4);
    const lowerWin = text.slice(start, maxCut).toLowerCase();
    let rel = 0;
    while (rel < stopRel) {
      const step = advanceConsonantToken(lowerWin, rel, lowerWin.length, imeMode);
      if (rel + step > stopRel && rel > 0) break;
      rel += step;
    }
    cut = start + Math.max(1, rel);
    out += toKana(`${text.slice(start, cut)}\uFFFF`, { IMEMode: imeMode }).slice(0, -1);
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
  let lastKatakana = "";
  let trailingCarry = "";
  while (start < text.length) {
    let end: number;
    if (text.length - start <= WANAKANA_CHUNK_SIZE) {
      end = text.length;
    } else {
      let cut = start + WANAKANA_CHUNK_SIZE;
      while (
        cut > start + 1 &&
        (SMALL_KANA_OR_CHOON_RE.test(text[cut]) || KANA_CARRY_BEFORE_RE.test(text[cut - 1]))
      ) {
        cut -= 1;
      }
      if (
        cut === start + 1 &&
        (SMALL_KANA_OR_CHOON_RE.test(text[cut]) || KANA_CARRY_BEFORE_RE.test(text[cut - 1]))
      ) {
        end = start + WANAKANA_CHUNK_SIZE;
        if (
          SMALL_KANA_RE.test(text[end]) &&
          end - 1 > start &&
          !SMALL_KANA_RE.test(text[end - 1])
        ) {
          end -= 1;
        }
      } else {
        end = cut;
      }
    }
    const chunk = text.slice(start, end);
    const prefix =
      lastKatakana && KATAKANA_CARRY_RE.test(chunk[0])
        ? !trailingCarry && (lastKatakana === "ッ" || lastKatakana === "ン")
          ? `${lastKatakana}・`
          : lastKatakana
        : trailingCarry;
    if (prefix) {
      const prefixRomaji = toRomaji(prefix);
      out += toRomaji(prefix + chunk).slice(prefixRomaji.length);
    } else {
      out += toRomaji(chunk);
    }
    for (let i = start; i < end; i += 1) {
      const ch = text[i];
      if (KATAKANA_CARRY_RE.test(ch)) {
        if (ch !== "ー" || (lastKatakana !== "ッ" && lastKatakana !== "ン")) {
          trailingCarry = "";
        }
        continue;
      }
      const prevWasSokuon = trailingCarry === "っ" || trailingCarry === "ッ";
      if (KATAKANA_LETTER_RE.test(ch)) {
        lastKatakana = ch;
        trailingCarry = ch === "ッ" ? "ッ" : ch === "ン" && !prevWasSokuon ? "ン" : "";
      } else {
        lastKatakana = "";
        trailingCarry = ch === "っ" ? "っ" : ch === "ん" && !prevWasSokuon ? "ん" : "";
      }
    }
    start = end;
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

const HIRAGANA_LONG_VOWEL_BASE_MAP: Record<string, "a" | "i" | "u" | "e" | "o"> = {
  あ: "a", か: "a", が: "a", さ: "a", ざ: "a", た: "a", だ: "a", な: "a",
  は: "a", ば: "a", ぱ: "a", ま: "a", や: "a", ら: "a", わ: "a", ぁ: "a", ゃ: "a", ゎ: "a",
  い: "i", き: "i", ぎ: "i", し: "i", じ: "i", ち: "i", ぢ: "i", に: "i",
  ひ: "i", び: "i", ぴ: "i", み: "i", り: "i", ぃ: "i", ゐ: "i",
  う: "u", く: "u", ぐ: "u", す: "u", ず: "u", つ: "u", づ: "u", ぬ: "u",
  ふ: "u", ぶ: "u", ぷ: "u", む: "u", ゆ: "u", る: "u", ぅ: "u", ゅ: "u", ゔ: "u",
  え: "e", け: "e", げ: "e", せ: "e", ぜ: "e", て: "e", で: "e", ね: "e",
  へ: "e", べ: "e", ぺ: "e", め: "e", れ: "e", ぇ: "e", ゑ: "e",
  お: "o", こ: "o", ご: "o", そ: "o", ぞ: "o", と: "o", ど: "o", の: "o",
  ほ: "o", ぼ: "o", ぽ: "o", も: "o", よ: "o", ろ: "o", を: "o", ぉ: "o", ょ: "o",
};

const HIRAGANA_VOWEL_BY_ROW: Record<"a" | "i" | "u" | "e", string> = {
  a: "あ",
  i: "い",
  u: "う",
  e: "え",
};

/**
 * Expand choonpu (`ー`) following hiragana characters into their corresponding vowel kana.
 * `oLongVowel` controls whether o-row + `ー` expands to `う` (standard wanakana) or `お`
 * (phonetic spelling such as `こおひい` / `れぽおと`).
 */
export function expandHiraganaLongVowels(
  text: string,
  oLongVowel: "u" | "o" = "u"
): string {
  if (!text || !text.includes("ー")) return text;
  const normalized = text.normalize("NFC");
  const oKana = oLongVowel === "o" ? "お" : "う";
  let out = "";
  let prev = "";
  for (const ch of normalized) {
    if (ch === "ー" && prev && Object.hasOwn(HIRAGANA_LONG_VOWEL_BASE_MAP, prev)) {
      const row = HIRAGANA_LONG_VOWEL_BASE_MAP[prev];
      const vowel = row === "o" ? oKana : HIRAGANA_VOWEL_BY_ROW[row];
      out += vowel;
      prev = vowel;
    } else {
      out += ch;
      prev = ch;
    }
  }
  return out;
}

