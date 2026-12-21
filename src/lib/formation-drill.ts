import { toHiragana } from "wanakana";
import { annotateJapaneseParts, annotateJapaneseText, segmentWordWithReading } from "@/lib/furigana";
import { expandHiraganaLongVowels, finalizeJapaneseRomaji } from "@/lib/romaji";
import type { Language } from "@/types/nook";

export interface JpParticleTypingHint {
  expectedParticle: "は" | "を" | "へ";
  romajiKey: "ha" | "wo" | "he";
}

export interface ClozeMistakeHint {
  en: string;
  pt: string;
}

export interface TypedAnswerMatchResult {
  passed: boolean;
  /** Present on French answers that matched only after ignoring diacritics (e.g. "parle" vs "parlé"). */
  accentHint?: string;
  /** Present on Japanese Cloze answers that missed only due to a phonetic particle typing slip (wa->ha, o->wo, e->he). */
  particleTypingHint?: JpParticleTypingHint;
  /** Present on wrong Cloze answers when a concrete, unambiguous conjugation/form slip is detected locally. */
  mistakeHint?: ClozeMistakeHint;
}

const JP_PARTICLE_TYPING_TRAPS: ReadonlyArray<{
  typed: "わ" | "お" | "え";
  expectedParticle: "は" | "を" | "へ";
  romajiKey: "ha" | "wo" | "he";
}> = [
  { typed: "わ", expectedParticle: "は", romajiKey: "ha" },
  { typed: "お", expectedParticle: "を", romajiKey: "wo" },
  { typed: "え", expectedParticle: "へ", romajiKey: "he" },
];

function normalizeFrench(text: string): string {
  return text
    .normalize("NFC")
    .trim()
    .toLowerCase()
    .replace(/œ/g, "oe")
    .replace(/æ/g, "ae")
    .replace(/[’‘`]/g, "'")
    .replace(/\s*'\s*/g, "'")
    .replace(/^[.,;:!?¡¿"'«»\s]+|[.,;:!?¡¿"'«»\s]+$/g, "")
    .replace(/[.,;:!?¡¿«»]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function stripDiacritics(text: string): string {
  return text
    .replace(/œ/gi, "oe")
    .replace(/æ/gi, "ae")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

function normalizeJapanese(text: string): string {
  const folded = text
    .normalize("NFC")
    // Japanese IMEs emit full-width digits, Latin letters, hyphens, and apostrophes
    .replace(/[０-９Ａ-Ｚａ-ｚ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xfee0))
    .replace(/\uFF0D/g, "-")
    .replace(/[＇’‘]/g, "'")
    // Counter spellings 3ヶ月 / 3ヵ月 / 3カ月 mean 3か月 (wanakana would turn them into small ゖ / ゕ)
    .replace(/[ヶヵ]/g, "か")
    .replace(/([0-9〇一二三四五六七八九十百千何])カ(?=月)/g, "$1か")
    .trim();
  return finalizeJapaneseRomaji(folded).replace(/[。、！？!?.,・「」『』（）()〜～…“”"\s]+/g, "");
}

const JP_KANJI_NUMERAL_RUN_RE = /[〇一二三四五六七八九十百千]/;
const JP_KANJI_NUMERAL_RUN_GLOBAL_RE = /[〇一二三四五六七八九十百千]+/g;
const JP_KANJI_DIGITS: Record<string, number> = {
  〇: 0,
  一: 1,
  二: 2,
  三: 3,
  四: 4,
  五: 5,
  六: 6,
  七: 7,
  八: 8,
  九: 9,
};
const JP_KANJI_MULTIPLIERS: Record<string, number> = { 十: 10, 百: 100, 千: 1000 };

/** Rewrites kanji numeral runs (三, 二十三, 三百五, 二〇) as Arabic digits. */
function foldJapaneseKanjiNumerals(text: string): string {
  return text.replace(JP_KANJI_NUMERAL_RUN_GLOBAL_RE, (run) => {
    if (!/[十百千]/.test(run)) {
      return Array.from(run, (ch) => String(JP_KANJI_DIGITS[ch])).join("");
    }
    let total = 0;
    let current = 0;
    for (const ch of Array.from(run)) {
      const mult = JP_KANJI_MULTIPLIERS[ch];
      if (mult !== undefined) {
        total += (current || 1) * mult;
        current = 0;
      } else {
        current = current * 10 + JP_KANJI_DIGITS[ch];
      }
    }
    return String(total + current);
  });
}

function joinFrenchCloze(before: string, blank: string, after: string): string {
  const left = before.trim();
  const mid = blank.trim();
  const right = after.trim();
  const leftMid = left
    ? /[’'`-]$/.test(left) || /^-/.test(mid)
      ? `${left}${mid}`
      : `${left} ${mid}`
    : mid;
  return right
    ? /^[-.,;:!?]/.test(right) || /-$/.test(mid)
      ? `${leftMid}${right}`
      : `${leftMid} ${right}`
    : leftMid;
}

const KATAKANA_LETTER_RE = /[\u30A1-\u30FA]/;
const HIRAGANA_CHUNK_SIZE = 512;

function safeKatakanaToHiragana(
  text: string,
  oLongVowel: "u" | "o" | false = "u"
): string {
  let hira = text;
  if (KATAKANA_LETTER_RE.test(text)) {
    if (text.length <= HIRAGANA_CHUNK_SIZE) {
      hira = toHiragana(text, { passRomaji: true, convertLongVowelMark: false });
    } else {
      let out = "";
      for (let start = 0; start < text.length; start += HIRAGANA_CHUNK_SIZE) {
        out += toHiragana(text.slice(start, start + HIRAGANA_CHUNK_SIZE), {
          passRomaji: true,
          convertLongVowelMark: false,
        });
      }
      hira = out;
    }
  }
  return oLongVowel === false ? hira : expandHiraganaLongVowels(hira, oLongVowel);
}

const JP_KANJI_EXT_RE = /[\u3400-\u9fff\uf900-\ufaff々〆]/;
const JP_INLINE_RUBY_STRIP_RE = /([\u3400-\u9fff\uf900-\ufaff々〆]+)\[[^\]]+\]/g;
const JP_INLINE_RUBY_TO_FURI_RE = /[\u3400-\u9fff\uf900-\ufaff々〆]+\[([^\]]+)\]/g;
const JP_INLINE_RUBY_PIECE_WITH_FURI_RE = /([\u3400-\u9fff\uf900-\ufaff々〆]+)\[([^\]]+)\]/g;
const JP_INLINE_RUBY_PIECE_RE = /([\u3400-\u9fff\uf900-\ufaff々〆]+)(?:\[([^\]]+)\])?/g;
const JP_INLINE_RUBY_RUN_RE = /(?:[\u3400-\u9fff\uf900-\ufaff々〆]+(?:\[[^\]]+\])?)+/g;
const JP_USER_KANJI_RUN_RE = /[\u3400-\u9fff\uf900-\ufaff々〆]+/g;
const JP_CONTEXT_PUNCT_RE = /[\s、。！？!?,.\u3000「」『』（）()・…〜～“”"'‘’`´«»]/g;
const EMPTY_STUDIED_KANJI = new Set<string>();

interface JpContextSide {
  surface: string;
  kana: string;
  kanaU: string;
  kanaO: string;
}

interface JpFullReadingMap {
  plainText: string;
  fullReading: string;
  readingEndAt: number[];
  readingStartAt: number[];
}

export interface JpInlineRubyOccurrence {
  annotated: string | null;
  left: JpContextSide;
  right: JpContextSide;
  isSubRun: boolean;
  plainStart: number;
}

export interface JpInlineRubyIndex {
  runsByPlain: Map<string, JpInlineRubyOccurrence[]>;
  subRunsByPlain: Map<string, JpInlineRubyOccurrence[]>;
}

function normalizeJpContext(text: string): string {
  return text
    .replace(JP_INLINE_RUBY_STRIP_RE, "$1")
    .replace(JP_CONTEXT_PUNCT_RE, "")
    .replace(/[\u30a1-\u30f6]/g, (ch) => String.fromCharCode(ch.charCodeAt(0) - 0x60));
}

function makeJpContextSide(
  plainSlice: string,
  readingSlice: string,
  fromEnd: boolean
): JpContextSide {
  const normSurface = normalizeJpContext(plainSlice);
  const surface = fromEnd ? normSurface.slice(-2) : normSurface.slice(0, 2);
  const normReading = normalizeJpContext(readingSlice);
  const readingWin = fromEnd ? normReading.slice(-4) : normReading.slice(0, 4);
  const kana = fromEnd ? readingWin.slice(-2) : readingWin.slice(0, 2);
  const kanaU = fromEnd
    ? expandHiraganaLongVowels(readingWin, "u").slice(-2)
    : expandHiraganaLongVowels(readingWin, "u").slice(0, 2);
  const kanaO = fromEnd
    ? expandHiraganaLongVowels(readingWin, "o").slice(-2)
    : expandHiraganaLongVowels(readingWin, "o").slice(0, 2);
  return { surface, kana, kanaU, kanaO };
}

function buildJpFullReadingMap(parts: string[], allowInlineRuby: boolean): JpFullReadingMap {
  const segs = annotateJapaneseParts(parts, EMPTY_STUDIED_KANJI, true);
  const chunks: Array<{ plain: string; reading: string; isRuby: boolean }> = [];
  for (const seg of segs) {
    if (seg.furigana !== undefined) {
      if (seg.text.length > 1 && /[^\u3400-\u9fff\uf900-\ufaff々〆]/.test(seg.text)) {
        const subSegs = segmentWordWithReading(
          seg.text,
          seg.furigana,
          EMPTY_STUDIED_KANJI,
          undefined,
          true
        );
        if (subSegs.length > 1 && subSegs.map((s) => s.text).join("") === seg.text) {
          for (const sub of subSegs) {
            chunks.push({
              plain: sub.text,
              reading: sub.furigana ?? sub.text,
              isRuby: sub.furigana !== undefined,
            });
          }
          continue;
        }
      }
      chunks.push({ plain: seg.text, reading: seg.furigana, isRuby: true });
    } else if (allowInlineRuby && seg.text.includes("[")) {
      JP_INLINE_RUBY_PIECE_WITH_FURI_RE.lastIndex = 0;
      let lastIdx = 0;
      let m: RegExpExecArray | null;
      while ((m = JP_INLINE_RUBY_PIECE_WITH_FURI_RE.exec(seg.text)) !== null) {
        if (m.index > lastIdx) {
          const gap = seg.text.slice(lastIdx, m.index);
          chunks.push({ plain: gap, reading: gap, isRuby: false });
        }
        chunks.push({ plain: m[1], reading: m[2], isRuby: true });
        lastIdx = m.index + m[0].length;
      }
      if (lastIdx < seg.text.length) {
        const tail = seg.text.slice(lastIdx);
        chunks.push({ plain: tail, reading: tail, isRuby: false });
      }
    } else {
      chunks.push({ plain: seg.text, reading: seg.text, isRuby: false });
    }
  }

  const plainParts: string[] = [];
  const readingParts: string[] = [];
  const readingEndAt: number[] = [0];
  const readingStartAt: number[] = [0];
  let rOffset = 0;

  for (const chunk of chunks) {
    const pLen = chunk.plain.length;
    if (pLen === 0) continue;
    const rLen = chunk.reading.length;
    plainParts.push(chunk.plain);
    readingParts.push(chunk.reading);
    if (!chunk.isRuby && pLen === rLen) {
      for (let k = 1; k <= pLen; k += 1) {
        readingEndAt.push(rOffset + k);
        readingStartAt.push(rOffset + k);
      }
    } else {
      for (let k = 1; k < pLen; k += 1) {
        readingEndAt.push(rOffset);
        readingStartAt.push(rOffset + rLen);
      }
      readingEndAt.push(rOffset + rLen);
      readingStartAt.push(rOffset + rLen);
    }
    rOffset += rLen;
  }

  return {
    plainText: plainParts.join(""),
    fullReading: readingParts.join(""),
    readingEndAt,
    readingStartAt,
  };
}

function scoreRawContextPair(a: string, b: string, fromEnd: boolean): number {
  if (!a && !b) return 2;
  if (!a || !b) return 0;
  const a1 = fromEnd ? a[a.length - 1] : a[0];
  const b1 = fromEnd ? b[b.length - 1] : b[0];
  if (a1 !== b1) return 0;
  const a2 = fromEnd ? a[a.length - 2] : a[1];
  const b2 = fromEnd ? b[b.length - 2] : b[1];
  return a2 !== undefined && a2 === b2 ? 3 : 2;
}

function scoreJpContextSide(
  userSide: JpContextSide,
  occSide: JpContextSide,
  fromEnd: boolean
): number {
  let best = scoreRawContextPair(userSide.surface, occSide.surface, fromEnd);
  if (best === 3) return 3;
  const uKana = [userSide.kana, userSide.kanaU, userSide.kanaO];
  const oKana = [occSide.kana, occSide.kanaU, occSide.kanaO];
  for (const uk of uKana) {
    for (const ok of oKana) {
      const s = scoreRawContextPair(uk, ok, fromEnd);
      if (s > best) best = s;
      if (best === 3) return 3;
    }
  }
  return best;
}

function isJpContextSideConflict(
  userSide: JpContextSide,
  occSide: JpContextSide,
  fromEnd: boolean
): boolean {
  const uEmpty = !userSide.surface && !userSide.kana;
  const oEmpty = !occSide.surface && !occSide.kana;
  if (uEmpty && oEmpty) return false;
  if (uEmpty || oEmpty) return true;

  if (userSide.surface && occSide.surface) {
    const uSurf1 = fromEnd
      ? userSide.surface[userSide.surface.length - 1]
      : userSide.surface[0];
    const oSurf1 = fromEnd
      ? occSide.surface[occSide.surface.length - 1]
      : occSide.surface[0];
    if (uSurf1 === oSurf1) return false;
  }

  const uKana = [userSide.kana, userSide.kanaU, userSide.kanaO];
  const oKana = [occSide.kana, occSide.kanaU, occSide.kanaO];
  for (const uk of uKana) {
    if (!uk) continue;
    const u1 = fromEnd ? uk[uk.length - 1] : uk[0];
    for (const ok of oKana) {
      if (!ok) continue;
      const o1 = fromEnd ? ok[ok.length - 1] : ok[0];
      if (u1 === o1) return false;
    }
  }

  const u1 = fromEnd ? userSide.kana[userSide.kana.length - 1] : userSide.kana[0];
  const o1 = fromEnd ? occSide.kana[occSide.kana.length - 1] : occSide.kana[0];
  const isKana = (ch: string) => /[\u3041-\u3096ー]/.test(ch);
  const isLogogram = (ch: string) => /[\u3400-\u9fff\uf900-\ufaff々〆0-9a-zA-Z]/.test(ch);
  if ((isKana(u1) && isLogogram(o1)) || (isLogogram(u1) && isKana(o1))) {
    return false;
  }
  if ((u1 === "ー" && isKana(o1)) || (o1 === "ー" && isKana(u1))) {
    return false;
  }
  if (
    (u1 === "は" && o1 === "わ") ||
    (u1 === "わ" && o1 === "は") ||
    (u1 === "を" && o1 === "お") ||
    (u1 === "お" && o1 === "を") ||
    (u1 === "へ" && o1 === "え") ||
    (u1 === "え" && o1 === "へ")
  ) {
    return false;
  }
  return true;
}

const JP_ENDS_UNANNOTATED_KANJI_RE = /([\u3400-\u9fff\uf900-\ufaff々〆]+)$/;
const JP_STARTS_INLINE_RUBY_KANJI_RE = /^[\u3400-\u9fff\uf900-\ufaff々〆]+\[/;

function joinInlineRubyPartsSafely(
  parts: string[],
  existingMap?: ReturnType<typeof buildJpFullReadingMap>
): string {
  const nonEmpty = parts.filter((s) => Boolean(s));
  if (nonEmpty.length <= 1) return nonEmpty[0] ?? "";
  let needsBoundaryFix = false;
  for (let i = 0; i < nonEmpty.length - 1; i += 1) {
    if (
      JP_ENDS_UNANNOTATED_KANJI_RE.test(nonEmpty[i]) &&
      JP_STARTS_INLINE_RUBY_KANJI_RE.test(nonEmpty[i + 1])
    ) {
      needsBoundaryFix = true;
      break;
    }
  }
  if (!needsBoundaryFix) return nonEmpty.join("");

  const readingMap = existingMap ?? buildJpFullReadingMap(nonEmpty, true);
  const plainParts = nonEmpty.map((p) => p.replace(JP_INLINE_RUBY_STRIP_RE, "$1"));
  const plainFull = plainParts.join("");
  const hasValidMap = readingMap.plainText === plainFull;

  const plainStarts: number[] = [];
  let plainCursorForJoin = 0;
  for (let i = 0; i < nonEmpty.length; i += 1) {
    plainStarts.push(plainCursorForJoin);
    plainCursorForJoin += plainParts[i].length;
  }

  const emitted = new Array<string>(nonEmpty.length);
  for (let i = nonEmpty.length - 1; i >= 0; i -= 1) {
    const part = nonEmpty[i];
    const partPlainEnd = plainStarts[i] + plainParts[i].length;
    let piece = part;
    if (
      i < nonEmpty.length - 1 &&
      JP_ENDS_UNANNOTATED_KANJI_RE.test(part) &&
      JP_STARTS_INLINE_RUBY_KANJI_RE.test(emitted[i + 1])
    ) {
      const m = JP_ENDS_UNANNOTATED_KANJI_RE.exec(part);
      const trailingKanji = m?.[1] ?? "";
      let resolved = "";
      if (hasValidMap && trailingKanji) {
        const runStart = partPlainEnd - trailingKanji.length;
        const rStart = readingMap.readingStartAt[runStart];
        const rEnd = readingMap.readingEndAt[partPlainEnd];
        if (rStart !== undefined && rEnd !== undefined && rEnd > rStart) {
          const candRead = readingMap.fullReading.slice(rStart, rEnd);
          if (candRead && !JP_KANJI_EXT_RE.test(candRead)) {
            resolved = candRead;
          }
        }
      }
      piece = resolved ? `${part}[${resolved}]` : `${part} `;
    }
    emitted[i] = piece;
  }
  return emitted.join("");
}

/**
 * Index inline `kanji[furigana]` runs (and intra-run annotated sub-runs) across one or more
 * prepared Japanese source fragments using a single full-sentence reading map so partial-ruby
 * compounds keep their true compound readings.
 */
export function collectJapaneseInlineRubyIndex(preparedParts: string[]): JpInlineRubyIndex {
  const runsByPlain = new Map<string, JpInlineRubyOccurrence[]>();
  const subRunsByPlain = new Map<string, JpInlineRubyOccurrence[]>();
  const nonEmptyParts = preparedParts.filter((s) => Boolean(s));
  if (!nonEmptyParts.some((p) => p.includes("["))) return { runsByPlain, subRunsByPlain };

  const readingMap = buildJpFullReadingMap(nonEmptyParts, true);
  const plainText = nonEmptyParts.map((p) => p.replace(JP_INLINE_RUBY_STRIP_RE, "$1")).join("");
  const hasValidMap = readingMap.plainText === plainText;

  const sideAt = (pStart: number, pEnd: number): { left: JpContextSide; right: JpContextSide } => {
    const leftPlain = plainText.slice(0, pStart);
    const rightPlain = plainText.slice(pEnd);
    const leftReading = hasValidMap
      ? readingMap.fullReading.slice(0, readingMap.readingEndAt[pStart])
      : leftPlain;
    const rightReading = hasValidMap
      ? readingMap.fullReading.slice(readingMap.readingStartAt[pEnd])
      : rightPlain;
    return {
      left: makeJpContextSide(leftPlain, leftReading, true),
      right: makeJpContextSide(rightPlain, rightReading, false),
    };
  };

  type RunPiece = { plain: string; raw: string; isAnnotated: boolean; start: number; end: number };
  const mergedRuns: Array<{ start: number; end: number; pieces: RunPiece[] }> = [];
  let plainCursor = 0;

  for (const part of nonEmptyParts) {
    JP_INLINE_RUBY_RUN_RE.lastIndex = 0;
    let rawCursor = 0;
    let m: RegExpExecArray | null;
    while ((m = JP_INLINE_RUBY_RUN_RE.exec(part)) !== null) {
      if (m.index > rawCursor) {
        plainCursor += part
          .slice(rawCursor, m.index)
          .replace(JP_INLINE_RUBY_STRIP_RE, "$1").length;
      }
      const rawRun = m[0];
      const runPlainStart = plainCursor;
      const runPieces: RunPiece[] = [];
      JP_INLINE_RUBY_PIECE_RE.lastIndex = 0;
      let piecePos = runPlainStart;
      let pm: RegExpExecArray | null;
      while ((pm = JP_INLINE_RUBY_PIECE_RE.exec(rawRun)) !== null) {
        const plain = pm[1];
        const furi = pm[2];
        const pEnd = piecePos + plain.length;
        if (furi !== undefined) {
          runPieces.push({
            plain,
            raw: `${plain}[${furi}]`,
            isAnnotated: true,
            start: piecePos,
            end: pEnd,
          });
        } else {
          runPieces.push({
            plain,
            raw: plain,
            isAnnotated: false,
            start: piecePos,
            end: pEnd,
          });
        }
        piecePos = pEnd;
      }
      const runPlainEnd = piecePos;
      rawCursor = m.index + rawRun.length;
      plainCursor = runPlainEnd;

      const prevRun = mergedRuns[mergedRuns.length - 1];
      if (prevRun && prevRun.end === runPlainStart) {
        prevRun.pieces.push(...runPieces);
        prevRun.end = runPlainEnd;
      } else {
        mergedRuns.push({ start: runPlainStart, end: runPlainEnd, pieces: runPieces });
      }
    }
    if (rawCursor < part.length) {
      plainCursor += part.slice(rawCursor).replace(JP_INLINE_RUBY_STRIP_RE, "$1").length;
    }
  }

  const serializePieces = (slicePieces: RunPiece[]): string => {
    const partsOut = new Array<string>(slicePieces.length);
    let nextStartsRuby = false;
    for (let k = slicePieces.length - 1; k >= 0; k -= 1) {
      const p = slicePieces[k];
      if (p.isAnnotated) {
        partsOut[k] = p.raw;
        nextStartsRuby = true;
      } else if (nextStartsRuby) {
        let resolved = "";
        if (hasValidMap) {
          const rStart = readingMap.readingStartAt[p.start];
          const rEnd = readingMap.readingEndAt[p.end];
          if (rStart !== undefined && rEnd !== undefined && rEnd > rStart) {
            const candRead = readingMap.fullReading.slice(rStart, rEnd);
            if (candRead && !JP_KANJI_EXT_RE.test(candRead)) {
              resolved = candRead;
            }
          }
        }
        if (resolved) {
          partsOut[k] = `${p.plain}[${resolved}]`;
          nextStartsRuby = true;
        } else {
          partsOut[k] = `${p.plain} `;
          nextStartsRuby = false;
        }
      } else {
        partsOut[k] = p.raw;
        nextStartsRuby = false;
      }
    }
    return partsOut.join("");
  };

  for (const run of mergedRuns) {
    const pieces = run.pieces;
    const plainRun = pieces.map((p) => p.plain).join("");
    const hasAnnotated = pieces.some((p) => p.isAnnotated);
    const annotated = hasAnnotated ? serializePieces(pieces) : null;
    const { left, right } = sideAt(run.start, run.end);
    const occ: JpInlineRubyOccurrence = {
      annotated,
      left,
      right,
      isSubRun: false,
      plainStart: run.start,
    };
    const list = runsByPlain.get(plainRun);
    if (list) {
      list.push(occ);
    } else {
      runsByPlain.set(plainRun, [occ]);
    }

    // Extract only intra-run contiguous sub-runs containing at least one annotated piece so
    // separate runs (e.g. 開[ひら]いた店[みせ]) are never stitched across clause boundaries.
    if (hasAnnotated && pieces.length >= 2 && pieces.length <= 16) {
      for (let i = 0; i < pieces.length; i += 1) {
        let subPlain = "";
        let sliceHasAnnotated = false;
        for (let j = i; j < pieces.length; j += 1) {
          subPlain += pieces[j].plain;
          if (pieces[j].isAnnotated) sliceHasAnnotated = true;
          if (!sliceHasAnnotated) continue;
          if (i === 0 && j === pieces.length - 1) continue;
          const subStart = pieces[i].start;
          const subEnd = pieces[j].end;
          const { left: subLeft, right: subRight } = sideAt(subStart, subEnd);
          const subOcc: JpInlineRubyOccurrence = {
            annotated: serializePieces(pieces.slice(i, j + 1)),
            left: subLeft,
            right: subRight,
            isSubRun: true,
            plainStart: subStart,
          };
          const subList = subRunsByPlain.get(subPlain);
          if (subList) {
            subList.push(subOcc);
          } else {
            subRunsByPlain.set(subPlain, [subOcc]);
          }
        }
      }
    }
  }

  return { runsByPlain, subRunsByPlain };
}

function resolveJpInlineRubyOccurrences(
  userEntries: Array<{ idx: number; left: JpContextSide; right: JpContextSide }>,
  srcOccs: JpInlineRubyOccurrence[],
  allowReuse: boolean
): Map<number, string | null> {
  const result = new Map<number, string | null>();
  const userCount = userEntries.length;
  const srcCount = srcOccs.length;
  if (userCount === 0 || srcCount === 0) return result;

  type WinnerItem = { sIdx: number; occ: JpInlineRubyOccurrence; score: number };
  const winnerSets: Array<WinnerItem[] | null> = userEntries.map((entry) => {
    const compatible: WinnerItem[] = [];
    for (let sIdx = 0; sIdx < srcCount; sIdx += 1) {
      const occ = srcOccs[sIdx];
      if (
        isJpContextSideConflict(entry.left, occ.left, true) ||
        isJpContextSideConflict(entry.right, occ.right, false)
      ) {
        continue;
      }
      const score =
        scoreJpContextSide(entry.left, occ.left, true) +
        scoreJpContextSide(entry.right, occ.right, false);
      compatible.push({ sIdx, occ, score });
    }
    if (compatible.length === 0) return null;
    let bestScore = -1;
    let bestWinners: WinnerItem[] = [];
    for (const c of compatible) {
      if (c.score > bestScore) {
        bestScore = c.score;
        bestWinners = [c];
      } else if (c.score === bestScore) {
        bestWinners.push(c);
      }
    }
    if (bestScore <= 0) return null;
    const fullRunWinners = bestWinners.filter((w) => !w.occ.isSubRun);
    const finalWinners = (fullRunWinners.length > 0 ? fullRunWinners : bestWinners).sort(
      (a, b) =>
        a.occ.plainStart - b.occ.plainStart ||
        Number(a.occ.isSubRun) - Number(b.occ.isSubRun) ||
        a.sIdx - b.sIdx
    );
    return finalWinners;
  });

  if (userCount <= srcCount) {
    const ambiguousGroups = new Map<
      string,
      { entries: Array<{ idx: number }>; winners: WinnerItem[] }
    >();
    for (let uIdx = 0; uIdx < userCount; uIdx += 1) {
      const finalWinners = winnerSets[uIdx];
      if (!finalWinners) continue;
      const entry = userEntries[uIdx];
      if (finalWinners.every((w) => w.occ.annotated === finalWinners[0].occ.annotated)) {
        result.set(entry.idx, finalWinners[0].occ.annotated);
      } else {
        const sig = finalWinners.map((w) => w.sIdx).join(",");
        const group = ambiguousGroups.get(sig);
        if (group) {
          group.entries.push(entry);
        } else {
          ambiguousGroups.set(sig, { entries: [entry], winners: finalWinners });
        }
      }
    }
    for (const { entries, winners } of ambiguousGroups.values()) {
      if (entries.length === winners.length) {
        for (let i = 0; i < entries.length; i += 1) {
          result.set(entries[i].idx, winners[i].occ.annotated);
        }
      }
    }
    return result;
  }

  const triples: Array<{
    uIdx: number;
    sIdx: number;
    score: number;
    isSubRun: boolean;
    plainStart: number;
    annotated: string | null;
  }> = [];
  for (let uIdx = 0; uIdx < userCount; uIdx += 1) {
    const entry = userEntries[uIdx];
    for (let sIdx = 0; sIdx < srcCount; sIdx += 1) {
      const occ = srcOccs[sIdx];
      if (
        isJpContextSideConflict(entry.left, occ.left, true) ||
        isJpContextSideConflict(entry.right, occ.right, false)
      ) {
        continue;
      }
      const score =
        scoreJpContextSide(entry.left, occ.left, true) +
        scoreJpContextSide(entry.right, occ.right, false);
      if (score > 0) {
        triples.push({
          uIdx,
          sIdx,
          score,
          isSubRun: occ.isSubRun,
          plainStart: occ.plainStart,
          annotated: occ.annotated,
        });
      }
    }
  }
  triples.sort(
    (a, b) =>
      b.score - a.score ||
      Number(a.isSubRun) - Number(b.isSubRun) ||
      a.uIdx - b.uIdx ||
      a.plainStart - b.plainStart ||
      a.sIdx - b.sIdx
  );
  const usedU = new Set<number>();
  const usedS = new Set<number>();
  const ambiguousU = new Set<number>();
  for (const t of triples) {
    if (usedU.has(t.uIdx) || usedS.has(t.sIdx)) continue;
    const ambiguous = triples.some(
      (o) =>
        o.uIdx === t.uIdx &&
        !usedS.has(o.sIdx) &&
        o.score === t.score &&
        o.isSubRun === t.isSubRun &&
        o.annotated !== t.annotated
    );
    if (ambiguous) {
      usedU.add(t.uIdx);
      ambiguousU.add(t.uIdx);
      continue;
    }
    usedU.add(t.uIdx);
    usedS.add(t.sIdx);
    result.set(userEntries[t.uIdx].idx, t.annotated);
  }

  // Pair equal-sized ambiguous winner groups (e.g. two tied user entries matching two unused winners)
  // in document order even when an unrelated third user occurrence made userCount > srcCount.
  if (ambiguousU.size >= 2) {
    const ambiguousGroups = new Map<
      string,
      { entries: Array<{ idx: number }>; winners: WinnerItem[] }
    >();
    for (const uIdx of ambiguousU) {
      const finalWinners = winnerSets[uIdx];
      if (!finalWinners || finalWinners.some((w) => usedS.has(w.sIdx))) continue;
      const sig = finalWinners.map((w) => w.sIdx).join(",");
      const group = ambiguousGroups.get(sig);
      if (group) {
        group.entries.push(userEntries[uIdx]);
      } else {
        ambiguousGroups.set(sig, { entries: [userEntries[uIdx]], winners: finalWinners });
      }
    }
    for (const { entries, winners } of ambiguousGroups.values()) {
      if (entries.length === winners.length) {
        for (let i = 0; i < entries.length; i += 1) {
          result.set(entries[i].idx, winners[i].occ.annotated);
        }
      }
    }
  }

  if (allowReuse) {
    for (let uIdx = 0; uIdx < userCount; uIdx += 1) {
      const entry = userEntries[uIdx];
      if (result.has(entry.idx) || ambiguousU.has(uIdx)) continue;
      const finalWinners = winnerSets[uIdx];
      if (!finalWinners) continue;
      const shared = finalWinners[0].occ.annotated;
      if (shared !== null && finalWinners.every((w) => w.occ.annotated === shared)) {
        result.set(entry.idx, shared);
      }
    }
  }
  return result;
}

/**
 * Project context-matched inline ruby annotations from `rubyIndex` onto kanji runs in `preparedInput`.
 * Returns `null` when no run receives an annotation.
 */
export function projectJapaneseInlineRuby(
  preparedInput: string,
  rubyIndex: JpInlineRubyIndex,
  options?: { allowReuse?: boolean }
): string | null {
  const { runsByPlain, subRunsByPlain } = rubyIndex;
  if (runsByPlain.size === 0 && subRunsByPlain.size === 0) return null;
  const sanitized = preparedInput.replace(/[\[\]]/g, "");
  const userMatches = [...sanitized.matchAll(JP_USER_KANJI_RUN_RE)];
  if (userMatches.length === 0) return null;

  const readingMap = buildJpFullReadingMap([sanitized], false);
  const hasValidMap = readingMap.plainText === sanitized;

  const userByRun = new Map<
    string,
    Array<{ idx: number; left: JpContextSide; right: JpContextSide }>
  >();
  for (let idx = 0; idx < userMatches.length; idx += 1) {
    const um = userMatches[idx];
    const run = um[0];
    const start = um.index ?? 0;
    const end = start + run.length;
    const leftPlain = sanitized.slice(0, start);
    const rightPlain = sanitized.slice(end);
    const leftReading = hasValidMap
      ? readingMap.fullReading.slice(0, readingMap.readingEndAt[start])
      : leftPlain;
    const rightReading = hasValidMap
      ? readingMap.fullReading.slice(readingMap.readingStartAt[end])
      : rightPlain;
    const left = makeJpContextSide(leftPlain, leftReading, true);
    const right = makeJpContextSide(rightPlain, rightReading, false);
    const list = userByRun.get(run);
    if (list) {
      list.push({ idx, left, right });
    } else {
      userByRun.set(run, [{ idx, left, right }]);
    }
  }

  const allowReuse = options?.allowReuse === true;
  const resolved = new Map<number, string | null>();
  for (const [run, entries] of userByRun.entries()) {
    const fullOccs = runsByPlain.get(run);
    const subOccs = subRunsByPlain.get(run);
    const combinedOccs =
      fullOccs && subOccs
        ? [...fullOccs, ...subOccs].sort(
            (a, b) => a.plainStart - b.plainStart || Number(a.isSubRun) - Number(b.isSubRun)
          )
        : (fullOccs ?? subOccs);
    if (combinedOccs && combinedOccs.length > 0) {
      for (const [idx, ann] of resolveJpInlineRubyOccurrences(
        entries,
        combinedOccs,
        allowReuse
      ).entries()) {
        resolved.set(idx, ann);
      }
    }
  }

  let changed = false;
  let lastIdx = 0;
  let out = "";
  for (let idx = 0; idx < userMatches.length; idx += 1) {
    const um = userMatches[idx];
    const run = um[0];
    const start = um.index ?? 0;
    out += sanitized.slice(lastIdx, start);
    lastIdx = start + run.length;

    const chosen = resolved.get(idx) ?? null;
    if (chosen) {
      changed = true;
      out += chosen;
    } else {
      out += run;
    }
  }
  out += sanitized.slice(lastIdx);
  return changed ? out : null;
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
  baseVerb?: string;
}): TypedAnswerMatchResult {
  const cleaned = params.userInput.trim();
  if (!cleaned) return { passed: false };

  const hasSentenceFrame = Boolean(params.before?.trim() || params.after?.trim());

  if (params.language === "JP") {
    const KANJI_RE = JP_KANJI_EXT_RE;
    const ASCII_LATIN_RE = /[A-Za-z]/;
    const INLINE_RUBY_RE = JP_INLINE_RUBY_STRIP_RE;
    const prepareForReading = (raw: string, stripBrackets: boolean): string => {
      const folded = raw
        .normalize("NFC")
        .replace(/[０-９Ａ-Ｚａ-ｚ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xfee0))
        .replace(/\uFF0D/g, "-")
        .replace(/[＇’‘]/g, "'")
        .replace(/[ヶヵ]/g, "か")
        .replace(/([0-9〇一二三四五六七八九十百千何])カ(?=月)/g, "$1か");
      const base = stripBrackets ? folded.replace(/[\[\]]/g, "") : folded;
      if (!ASCII_LATIN_RE.test(base)) return base;
      // Preserve inline kanji[furigana] brackets when stripBrackets is false so wanakana
      // never converts ASCII brackets into full-width ［］.
      if (!stripBrackets && base.includes("[")) {
        return base.replace(/[A-Za-z'-]+/g, (token) => finalizeJapaneseRomaji(token));
      }
      return finalizeJapaneseRomaji(base);
    };
    const toReadingKana = (raw: string, stripBrackets = false): string => {
      const prepared = prepareForReading(raw, stripBrackets);
      if (!KANJI_RE.test(prepared)) return prepared;
      const reading = annotateJapaneseText(prepared, new Set(), true)
        .map((seg) => seg.furigana || seg.text)
        .join("");
      return stripBrackets ? reading : reading.replace(JP_INLINE_RUBY_TO_FURI_RE, "$1");
    };
    const extractContextBlankReading = (
      before: string,
      ans: string,
      after: string,
      stripAnsBrackets = false
    ): string => {
      const prepBefore = prepareForReading(before, false);
      const prepAns = prepareForReading(ans, stripAnsBrackets);
      const prepAfter = prepareForReading(after, false);
      const plainBefore = prepBefore.includes("[")
        ? prepBefore.replace(INLINE_RUBY_RE, "$1")
        : prepBefore;
      const plainAns =
        !stripAnsBrackets && prepAns.includes("[")
          ? prepAns.replace(INLINE_RUBY_RE, "$1")
          : prepAns;
      const plainAfter = prepAfter.includes("[")
        ? prepAfter.replace(INLINE_RUBY_RE, "$1")
        : prepAfter;
      const plainFull = `${plainBefore}${plainAns}${plainAfter}`;
      if (!KANJI_RE.test(plainFull)) return plainAns;
      const segs = annotateJapaneseParts([prepBefore, prepAns, prepAfter], new Set(), true);
      if (segs.map((s) => s.text).join("") !== plainFull) {
        return toReadingKana(ans, stripAnsBrackets);
      }
      const ansStart = plainBefore.length;
      const ansEnd = ansStart + plainAns.length;

      const sliceSegment = (
        segText: string,
        segFurigana: string | undefined,
        segStart: number,
        segEnd: number
      ): string | null => {
        if (segEnd <= ansStart || segStart >= ansEnd) return "";
        if (segStart >= ansStart && segEnd <= ansEnd) {
          return segFurigana || segText;
        }
        if (!segFurigana) {
          return segText.slice(
            Math.max(0, ansStart - segStart),
            Math.min(segText.length, ansEnd - segStart)
          );
        }
        const BOUND_KANJI_OUTSIDE_READINGS: Record<string, readonly string[]> = {
          間: ["かん", "あいだ", "ま"],
          中: ["じゅう", "ちゅう", "なか"],
          前: ["まえ", "ぜん"],
          後: ["ご", "あと", "うしろ"],
          半: ["はん"],
          分: ["ぶん", "ふん", "ぷん"],
          日: ["にち", "か", "ひ", "び"],
          月: ["がつ", "げつ", "つき"],
          年: ["ねん", "とし"],
          一: ["いち", "いっ", "ひと"],
          二: ["に", "ふた", "ふつ"],
          三: ["さん", "みっ", "み"],
          四: ["よん", "よっ", "よ", "し"],
          五: ["ご", "いつ"],
          六: ["ろく", "ろっ", "むい"],
          七: ["なな", "しち", "なの"],
          八: ["はち", "はっ", "よう"],
          九: ["きゅう", "く", "ここの"],
          十: ["じゅう", "じゅっ", "じっ", "とお"],
          何: ["なん", "なに"],
          毎: ["まい"],
          的: ["てき"],
          方: ["かた", "ほう"],
          目: ["め"],
          人: ["にん", "じん", "ひと", "り"],
          時: ["じ", "とき"],
          階: ["かい", "がい"],
          本: ["ほん", "ぼん", "ぽん"],
          匹: ["ひき", "びき", "ぴき"],
          杯: ["はい", "ばい", "ぱい"],
          足: ["そく", "ぞく", "あし"],
          軒: ["けん", "げん"],
          台: ["だい"],
          冊: ["さつ"],
          着: ["ちゃく"],
        };
        const resolveOutsideTrim = (chunk: string, side: "left" | "right"): string | null => {
          if (!chunk) return "";
          const matchesSide = (cand: string) => {
            if (side === "left") {
              if (!segFurigana.startsWith(cand)) return false;
              const rem = segFurigana.slice(cand.length);
              return rem.length > 0 && !/^[っんゃゅょぁぃぅぇぉゎーッンャュョァィゥェォヮ]/.test(rem);
            }
            return segFurigana.endsWith(cand) && segFurigana.length > cand.length;
          };
          if (matchesSide(chunk)) return chunk;
          if (!KANJI_RE.test(chunk)) return null;
          const directKana = toReadingKana(chunk, false);
          if (directKana && matchesSide(directKana)) return directKana;
          const boundCandidates = BOUND_KANJI_OUTSIDE_READINGS[chunk];
          if (boundCandidates) {
            const matched = boundCandidates.filter((c) => matchesSide(c));
            if (matched.length === 1) return matched[0];
          }
          return null;
        };
        const outsideLeft = segStart < ansStart ? segText.slice(0, ansStart - segStart) : "";
        const outsideRight = segEnd > ansEnd ? segText.slice(ansEnd - segStart) : "";
        const leftTrim = resolveOutsideTrim(outsideLeft, "left");
        const rightTrim = resolveOutsideTrim(outsideRight, "right");
        if (
          leftTrim !== null &&
          rightTrim !== null &&
          segFurigana.length >= leftTrim.length + rightTrim.length
        ) {
          return segFurigana.slice(leftTrim.length, segFurigana.length - rightTrim.length);
        }
        return null;
      };

      let offset = 0;
      let out = "";
      for (const seg of segs) {
        const segStart = offset;
        const segEnd = offset + seg.text.length;
        offset = segEnd;
        if (segEnd <= ansStart || segStart >= ansEnd) continue;
        const direct = sliceSegment(seg.text, seg.furigana, segStart, segEnd);
        if (direct !== null) {
          out += direct;
          continue;
        }
        if (seg.furigana) {
          const subSegs = segmentWordWithReading(
            seg.text,
            seg.furigana,
            new Set(),
            undefined,
            true
          );
          if (
            subSegs.length > 1 &&
            subSegs.map((s) => s.text).join("") === seg.text
          ) {
            let subOffset = segStart;
            let subOut = "";
            let subOk = true;
            for (const sub of subSegs) {
              const subStart = subOffset;
              const subEnd = subOffset + sub.text.length;
              subOffset = subEnd;
              const piece = sliceSegment(sub.text, sub.furigana, subStart, subEnd);
              if (piece === null) {
                subOk = false;
                break;
              }
              subOut += piece;
            }
            if (subOk) {
              out += subOut;
              continue;
            }
          }
        }
        return toReadingKana(ans, stripAnsBrackets);
      }
      if (!out) return toReadingKana(ans, stripAnsBrackets);
      return KANJI_RE.test(out) ? toReadingKana(out, false) : out;
    };

    const normInput = normalizeJapanese(cleaned);
    if (!normInput) return { passed: false };
    const kanaInputU = safeKatakanaToHiragana(normInput, "u");
    const kanaInputO = safeKatakanaToHiragana(normInput, "o");
    const kanaInputKeepChoon = safeKatakanaToHiragana(normInput, false);
    const inputHasKanji = KANJI_RE.test(cleaned);
    const preparedInputForReading = inputHasKanji ? prepareForReading(cleaned, true) : "";
    const readingNormInput = inputHasKanji
      ? normalizeJapanese(toReadingKana(cleaned, true))
      : normInput;
    const readingInputU = safeKatakanaToHiragana(readingNormInput, "u");
    const readingInputO = safeKatakanaToHiragana(readingNormInput, "o");
    const readingInputKeepChoon = safeKatakanaToHiragana(readingNormInput, false);
    const contextReadingNormInput =
      inputHasKanji && hasSentenceFrame
        ? normalizeJapanese(
            extractContextBlankReading(params.before ?? "", cleaned, params.after ?? "", true)
          )
        : readingNormInput;
    const contextReadingInputU = safeKatakanaToHiragana(contextReadingNormInput, "u");
    const contextReadingInputO = safeKatakanaToHiragana(contextReadingNormInput, "o");
    const contextReadingInputKeepChoon = safeKatakanaToHiragana(
      contextReadingNormInput,
      false
    );

    const beforeStr = params.before ?? "";
    const afterStr = params.after ?? "";

    const candidates: Array<{
      rawCand: string;
      normCand: string;
      candKanaU: string;
      candKanaO: string;
      candKanaKeepChoon: string;
      candReadingU: string;
      candReadingO: string;
      candReadingKeepChoon: string;
      projectedInputs: Array<{ u: string; o: string; keepChoon: string }>;
      hasKanji: boolean;
      isFullSentence: boolean;
    }> = [];

    const pushCandidate = (
      raw: string,
      isFullSentence: boolean,
      contextReading?: string,
      inlineRubySources?: string[]
    ) => {
      const plainRaw = raw.includes("[") ? raw.replace(INLINE_RUBY_RE, "$1") : raw;
      const normCand = normalizeJapanese(plainRaw);
      if (!normCand) return;
      const candKanaU = safeKatakanaToHiragana(normCand, "u");
      const candKanaO = safeKatakanaToHiragana(normCand, "o");
      const candKanaKeepChoon = safeKatakanaToHiragana(normCand, false);
      const hasKanji = KANJI_RE.test(plainRaw);
      const readingSource =
        contextReading !== undefined
          ? contextReading
          : hasKanji
            ? toReadingKana(raw, false)
            : null;
      const candReadingNorm =
        readingSource !== null ? normalizeJapanese(readingSource) : normCand;

      const projectedInputs: Array<{ u: string; o: string; keepChoon: string }> = [];
      if (inputHasKanji && inlineRubySources && inlineRubySources.length > 0) {
        const preparedSources = inlineRubySources
          .filter((s) => Boolean(s))
          .map((s) => prepareForReading(s, false));
        const rubyIndex = collectJapaneseInlineRubyIndex(preparedSources);
        const primaryProjected = projectJapaneseInlineRuby(preparedInputForReading, rubyIndex, {
          allowReuse: false,
        });
        const reuseProjected = projectJapaneseInlineRuby(preparedInputForReading, rubyIndex, {
          allowReuse: true,
        });
        const uniqueProjected = [primaryProjected, reuseProjected].filter(
          (p, i, arr): p is string => Boolean(p) && arr.indexOf(p) === i
        );
        for (const projected of uniqueProjected) {
          const projectedRaw =
            !isFullSentence && hasSentenceFrame
              ? extractContextBlankReading(beforeStr, projected, afterStr, false)
              : annotateJapaneseText(projected, new Set(), true)
                  .map((seg) => seg.furigana || seg.text)
                  .join("")
                  .replace(JP_INLINE_RUBY_TO_FURI_RE, "$1");
          const projectedNorm = normalizeJapanese(projectedRaw);
          if (projectedNorm) {
            projectedInputs.push({
              u: safeKatakanaToHiragana(projectedNorm, "u"),
              o: safeKatakanaToHiragana(projectedNorm, "o"),
              keepChoon: safeKatakanaToHiragana(projectedNorm, false),
            });
          }
        }
      }

      candidates.push({
        rawCand: inlineRubySources
          ? joinInlineRubyPartsSafely(
              inlineRubySources.filter((s) => Boolean(s)).map((s) => prepareForReading(s, false))
            )
          : raw,
        normCand,
        candKanaU,
        candKanaO,
        candKanaKeepChoon,
        candReadingU: safeKatakanaToHiragana(candReadingNorm, "u"),
        candReadingO: safeKatakanaToHiragana(candReadingNorm, "o"),
        candReadingKeepChoon: safeKatakanaToHiragana(candReadingNorm, false),
        projectedInputs,
        hasKanji,
        isFullSentence,
      });
    };

    for (const ans of params.acceptedAnswers) {
      const blankReading =
        hasSentenceFrame && KANJI_RE.test(ans)
          ? extractContextBlankReading(beforeStr, ans, afterStr, false)
          : undefined;
      pushCandidate(ans, false, blankReading, ans.includes("[") ? [ans] : undefined);
      if (hasSentenceFrame) {
        const plainBefore = beforeStr.includes("[")
          ? beforeStr.replace(INLINE_RUBY_RE, "$1")
          : beforeStr;
        const plainAns = ans.includes("[") ? ans.replace(INLINE_RUBY_RE, "$1") : ans;
        const plainAfter = afterStr.includes("[")
          ? afterStr.replace(INLINE_RUBY_RE, "$1")
          : afterStr;
        const plainFull = `${plainBefore}${plainAns}${plainAfter}`;
        const fullReading = KANJI_RE.test(plainFull)
          ? annotateJapaneseParts(
              [
                prepareForReading(beforeStr, false),
                prepareForReading(ans, false),
                prepareForReading(afterStr, false),
              ],
              new Set(),
              true
            )
              .map((seg) => seg.furigana || seg.text)
              .join("")
              .replace(JP_INLINE_RUBY_TO_FURI_RE, "$1")
          : undefined;
        const fullSources =
          beforeStr.includes("[") || ans.includes("[") || afterStr.includes("[")
            ? [beforeStr, ans, afterStr]
            : undefined;
        pushCandidate(plainFull, true, fullReading, fullSources);
      }
    }

    // Compare kana-folded forms so katakana counters (六カ月) fold like hiragana (6か月)
    const inputHasKanjiNumerals = JP_KANJI_NUMERAL_RUN_RE.test(normInput);
    const inputHasDigits = /[0-9]/.test(normInput);
    const resolveDigitSingleCounterKana = (digits: string, counter: string): string | null => {
      switch (counter) {
        case "時":
          return "じ";
        case "分":
          return /[013468]$/.test(digits) ? "ぷん" : "ふん";
        case "週":
          return "しゅう";
        case "枚":
          return "まい";
        case "番":
          return "ばん";
        case "度":
          return "ど";
        case "号":
          return "ごう";
        case "軒":
          return /(?:000|3)$/.test(digits) ? "げん" : "けん";
        case "回":
          return "かい";
        case "階":
          return /3$/.test(digits) ? "がい" : "かい";
        case "年":
          return "ねん";
        case "日":
          return /^(?:[2-9]|10|14|20|24)$/.test(digits) ? null : "にち";
        case "人":
          return digits === "1" || digits === "2" ? null : "にん";
        case "円":
          return "えん";
        case "冊":
          return "さつ";
        case "個":
          return "こ";
        case "本":
          if (/(?:000|3)$/.test(digits)) return "ぼん";
          return /[0168]$/.test(digits) ? "ぽん" : "ほん";
        case "台":
          return "だい";
        case "匹":
          if (/(?:000|3)$/.test(digits)) return "びき";
          return /[0168]$/.test(digits) ? "ぴき" : "ひき";
        case "杯":
          if (/(?:000|3)$/.test(digits)) return "ばい";
          return /[0168]$/.test(digits) ? "ぱい" : "はい";
        case "足":
          return /(?:000|3)$/.test(digits) ? "ぞく" : "そく";
        case "着":
          return "ちゃく";
        case "歳":
          return "さい";
        case "月": {
          const monthNum = Number(digits);
          return monthNum >= 1 && monthNum <= 12 ? "がつ" : null;
        }
        case "割":
          return "わり";
        default:
          return null;
      }
    };
    const JP_COMPOUND_VERB_SUFFIX_RE =
      /^(?:[るまたてなられろよずぬ直替始終続過易難]|させ|やす|にく|すぎ|はじ|おわ|つづ|方)/;
    const stripInlineRuby = (s: string): string =>
      s.includes("[") ? s.replace(INLINE_RUBY_RE, "$1") : s;
    const readLeadingRuby = (
      s: string,
      pos: number
    ): { endPos: number; ruby: string | null } => {
      if (s[pos] === "[") {
        const closeIdx = s.indexOf("]", pos + 1);
        if (closeIdx !== -1) {
          return { endPos: closeIdx + 1, ruby: s.slice(pos + 1, closeIdx) };
        }
      }
      return { endPos: pos, ruby: null };
    };
    const advanceRawByPlainChars = (s: string, plainCount: number): number => {
      let rawIdx = 0;
      let seen = 0;
      while (rawIdx < s.length && seen < plainCount) {
        if (s[rawIdx] === "[") {
          const closeIdx = s.indexOf("]", rawIdx + 1);
          if (closeIdx !== -1) {
            rawIdx = closeIdx + 1;
            continue;
          }
        }
        rawIdx += 1;
        seen += 1;
      }
      if (s[rawIdx] === "[") {
        const closeIdx = s.indexOf("]", rawIdx + 1);
        if (closeIdx !== -1) {
          rawIdx = closeIdx + 1;
        }
      }
      return rawIdx;
    };
    const isBunCounterSuffix = (afterBun: string): boolean =>
      !/^(?:か[らりるれろっ]|け[るてたなまらよ])/.test(afterBun);
    const resolveDigitCompoundCounterKana = (
      digits: string,
      rest: string,
      suffixContext = ""
    ): { len: number; kana: string | null } | null => {
      const plainRest = stripInlineRuby(rest);
      const lookahead = `${plainRest}${stripInlineRuby(suffixContext)}`;
      if (plainRest.startsWith("時間半分") && isBunCounterSuffix(lookahead.slice(4))) {
        return { len: 4, kana: "じかんはんぶん" };
      }
      if (plainRest.startsWith("時間半前")) return { len: 4, kana: "じかんはんまえ" };
      if (plainRest.startsWith("時間半後")) return { len: 4, kana: "じかんはんご" };
      if (plainRest.startsWith("時間前")) return { len: 3, kana: "じかんまえ" };
      if (plainRest.startsWith("時間後")) return { len: 3, kana: "じかんご" };
      if (plainRest.startsWith("時間半")) return { len: 3, kana: "じかんはん" };
      if (plainRest.startsWith("時間分") && isBunCounterSuffix(lookahead.slice(3))) {
        return { len: 3, kana: "じかんぶん" };
      }
      if (plainRest.startsWith("時間")) return { len: 2, kana: "じかん" };
      if (plainRest.startsWith("時半前")) return { len: 3, kana: "じはんまえ" };
      if (plainRest.startsWith("時半後")) return { len: 3, kana: "じはんご" };
      if (plainRest.startsWith("時半")) return { len: 2, kana: "じはん" };
      if (plainRest.startsWith("週間半分") && isBunCounterSuffix(lookahead.slice(4))) {
        return { len: 4, kana: "しゅうかんはんぶん" };
      }
      if (plainRest.startsWith("週間半前")) return { len: 4, kana: "しゅうかんはんまえ" };
      if (plainRest.startsWith("週間半後")) return { len: 4, kana: "しゅうかんはんご" };
      if (plainRest.startsWith("週間前")) return { len: 3, kana: "しゅうかんまえ" };
      if (plainRest.startsWith("週間後")) return { len: 3, kana: "しゅうかんご" };
      if (plainRest.startsWith("週間半")) return { len: 3, kana: "しゅうかんはん" };
      if (plainRest.startsWith("週間分") && isBunCounterSuffix(lookahead.slice(3))) {
        return { len: 3, kana: "しゅうかんぶん" };
      }
      if (plainRest.startsWith("週間")) return { len: 2, kana: "しゅうかん" };
      if (plainRest.startsWith("階建て") && !JP_COMPOUND_VERB_SUFFIX_RE.test(lookahead.slice(3))) {
        const kai = resolveDigitSingleCounterKana(digits, "階");
        return { len: 3, kana: kai ? `${kai}だて` : null };
      }
      if (plainRest.startsWith("人掛け") && !JP_COMPOUND_VERB_SUFFIX_RE.test(lookahead.slice(3))) {
        const nin = resolveDigitSingleCounterKana(digits, "人");
        return { len: 3, kana: nin ? `${nin}がけ` : null };
      }
      if (plainRest.startsWith("人分") && isBunCounterSuffix(lookahead.slice(2))) {
        const nin = resolveDigitSingleCounterKana(digits, "人");
        return { len: 2, kana: nin ? `${nin}ぶん` : null };
      }
      if (plainRest.startsWith("回分") && isBunCounterSuffix(lookahead.slice(2))) {
        return { len: 2, kana: "かいぶん" };
      }
      if (
        plainRest.startsWith("分間分") &&
        isBunCounterSuffix(lookahead.slice(3)) &&
        !(digits === "10" && /^分間(?:に合|にあ[ういえわっお])/.test(lookahead))
      ) {
        const fun = resolveDigitSingleCounterKana(digits, "分");
        return { len: 3, kana: fun ? `${fun}かんぶん` : null };
      }
      if (
        plainRest.startsWith("分間") &&
        !(digits === "10" && /^分間(?:に合|にあ[ういえわっお])/.test(lookahead))
      ) {
        const fun = resolveDigitSingleCounterKana(digits, "分");
        return { len: 2, kana: fun ? `${fun}かん` : null };
      }
      if (plainRest.startsWith("分半分") && isBunCounterSuffix(lookahead.slice(3))) {
        const fun = resolveDigitSingleCounterKana(digits, "分");
        return { len: 3, kana: fun ? `${fun}はんぶん` : null };
      }
      if (plainRest.startsWith("分半前")) {
        const fun = resolveDigitSingleCounterKana(digits, "分");
        return { len: 3, kana: fun ? `${fun}はんまえ` : null };
      }
      if (plainRest.startsWith("分半後")) {
        const fun = resolveDigitSingleCounterKana(digits, "分");
        return { len: 3, kana: fun ? `${fun}はんご` : null };
      }
      if (plainRest.startsWith("分半")) {
        const fun = resolveDigitSingleCounterKana(digits, "分");
        return { len: 2, kana: fun ? `${fun}はん` : null };
      }
      if (plainRest.startsWith("分後")) {
        const fun = resolveDigitSingleCounterKana(digits, "分");
        return { len: 2, kana: fun ? `${fun}ご` : null };
      }
      if (plainRest.startsWith("分前")) {
        const fun = resolveDigitSingleCounterKana(digits, "分");
        return { len: 2, kana: fun ? `${fun}まえ` : null };
      }
      if (plainRest.startsWith("日間分") && isBunCounterSuffix(lookahead.slice(3))) {
        const nichi = resolveDigitSingleCounterKana(digits, "日");
        return { len: 3, kana: nichi ? `${nichi}かんぶん` : null };
      }
      if (plainRest.startsWith("日間前")) {
        const nichi = resolveDigitSingleCounterKana(digits, "日");
        return { len: 3, kana: nichi ? `${nichi}かんまえ` : null };
      }
      if (plainRest.startsWith("日間後")) {
        const nichi = resolveDigitSingleCounterKana(digits, "日");
        return { len: 3, kana: nichi ? `${nichi}かんご` : null };
      }
      if (plainRest.startsWith("日間")) {
        const nichi = resolveDigitSingleCounterKana(digits, "日");
        return { len: 2, kana: nichi ? `${nichi}かん` : null };
      }
      if (plainRest.startsWith("日前")) {
        const nichi = resolveDigitSingleCounterKana(digits, "日");
        return { len: 2, kana: nichi ? `${nichi}まえ` : null };
      }
      if (plainRest.startsWith("日後")) {
        const nichi = resolveDigitSingleCounterKana(digits, "日");
        return { len: 2, kana: nichi ? `${nichi}ご` : null };
      }
      if (plainRest.startsWith("日分") && isBunCounterSuffix(lookahead.slice(2))) {
        const nichi = resolveDigitSingleCounterKana(digits, "日");
        return { len: 2, kana: nichi ? `${nichi}ぶん` : null };
      }
      if (plainRest.startsWith("円玉")) return { len: 2, kana: "えんだま" };
      if (plainRest.startsWith("割引き")) return { len: 3, kana: "わりびき" };
      if (plainRest.startsWith("割引")) {
        const afterWaribiki = lookahead.slice(2);
        if (afterWaribiki.startsWith("っ")) return null;
        if (/^[くいかけこ]/.test(afterWaribiki)) return { len: 2, kana: "わりび" };
        return { len: 2, kana: "わりびき" };
      }
      if (plainRest.startsWith("号車")) return { len: 2, kana: "ごうしゃ" };
      if (plainRest.startsWith("号室")) return { len: 2, kana: "ごうしつ" };
      if (plainRest.startsWith("軒家")) return { len: 2, kana: "けんや" };
      if (plainRest.startsWith("番線")) return { len: 2, kana: "ばんせん" };
      if (plainRest.startsWith("番地")) return { len: 2, kana: "ばんち" };
      if (plainRest.startsWith("年度")) return { len: 2, kana: "ねんど" };
      if (plainRest.startsWith("年生")) return { len: 2, kana: "ねんせい" };
      if (plainRest.startsWith("年半分") && isBunCounterSuffix(lookahead.slice(3))) {
        return { len: 3, kana: "ねんはんぶん" };
      }
      if (plainRest.startsWith("年半前")) return { len: 3, kana: "ねんはんまえ" };
      if (plainRest.startsWith("年半後")) return { len: 3, kana: "ねんはんご" };
      if (plainRest.startsWith("年半")) return { len: 2, kana: "ねんはん" };
      if (plainRest.startsWith("年間分") && isBunCounterSuffix(lookahead.slice(3))) {
        return { len: 3, kana: "ねんかんぶん" };
      }
      if (plainRest.startsWith("年間前")) return { len: 3, kana: "ねんかんまえ" };
      if (plainRest.startsWith("年間後")) return { len: 3, kana: "ねんかんご" };
      if (plainRest.startsWith("年間")) return { len: 2, kana: "ねんかん" };
      if (plainRest.startsWith("年前")) return { len: 2, kana: "ねんまえ" };
      if (plainRest.startsWith("年後")) return { len: 2, kana: "ねんご" };
      if (plainRest.startsWith("年分") && isBunCounterSuffix(lookahead.slice(2))) {
        return { len: 2, kana: "ねんぶん" };
      }
      if (/^[かカヶヵ]月間分/.test(plainRest) && isBunCounterSuffix(lookahead.slice(4))) {
        return { len: 4, kana: "かげつかんぶん" };
      }
      if (/^[かカヶヵ]月半分/.test(plainRest) && isBunCounterSuffix(lookahead.slice(4))) {
        return { len: 4, kana: "かげつはんぶん" };
      }
      if (/^[かカヶヵ]月半前/.test(plainRest)) return { len: 4, kana: "かげつはんまえ" };
      if (/^[かカヶヵ]月半後/.test(plainRest)) return { len: 4, kana: "かげつはんご" };
      if (/^[かカヶヵ]月半/.test(plainRest)) return { len: 3, kana: "かげつはん" };
      if (/^[かカヶヵ]月前/.test(plainRest)) return { len: 3, kana: "かげつまえ" };
      if (/^[かカヶヵ]月後/.test(plainRest)) return { len: 3, kana: "かげつご" };
      if (/^[かカヶヵ]月間/.test(plainRest)) return { len: 3, kana: "かげつかん" };
      if (/^[かカヶヵ]月分/.test(plainRest) && isBunCounterSuffix(lookahead.slice(3))) {
        return { len: 3, kana: "かげつぶん" };
      }
      if (/^[かカヶヵ]月/.test(plainRest)) return { len: 2, kana: "かげつ" };
      return null;
    };
    const JP_EXTRA_FOLDABLE_COUNTER_KANJI_RE =
      /^[人日月名秒万億兆倍等位級段章課節条件品組頭羽尾隻艘両機通巻曲首句語字行勝敗点問代式種色拍泊食口束袋箱缶瓶皿椀膳粒滴歩周話弾戦局才目]$/;
    const isFoldableKanjiNumeralFollow = (
      digits: string,
      rest: string,
      suffixContext = ""
    ): boolean => {
      const nextChar = stripInlineRuby(rest)[0] ?? "";
      if (!nextChar || !KANJI_RE.test(nextChar)) return true;
      return (
        resolveDigitCompoundCounterKana(digits, rest, suffixContext) !== null ||
        resolveDigitSingleCounterKana(digits, nextChar) !== null ||
        JP_EXTRA_FOLDABLE_COUNTER_KANJI_RE.test(nextChar)
      );
    };
    const isGuardedJuubunSpan = (
      sourceText: string,
      start: number,
      run: string,
      rest: string,
      prefixContext = "",
      suffixContext = "",
      numRuby: string | null = null
    ): boolean => {
      if (run !== "十" || rest[0] !== "分") return false;
      const counterRuby = readLeadingRuby(rest, 1).ruby;
      if (numRuby !== null || counterRuby !== null) {
        const combined = safeKatakanaToHiragana(
          normalizeJapanese(`${numRuby ?? ""}${counterRuby ?? ""}`),
          false
        );
        if (numRuby !== null && counterRuby !== null) {
          return combined === "じゅうぶん";
        }
        if (counterRuby !== null) {
          return combined === "じゅうぶん" || combined === "ぶん";
        }
        return combined === "じゅう";
      }
      const afterFun = rest.slice(advanceRawByPlainChars(rest, 1));
      const spanReading = safeKatakanaToHiragana(
        normalizeJapanese(
          extractContextBlankReading(
            prefixContext + sourceText.slice(0, start),
            "十分",
            afterFun + suffixContext,
            false
          )
        ),
        false
      );
      return spanReading === "じゅうぶん";
    };
    const isGuardedTsuitachiSpan = (
      sourceText: string,
      start: number,
      digits: string,
      rest: string,
      prefixContext = "",
      suffixContext = "",
      numRuby: string | null = null
    ): boolean => {
      if (digits !== "1" || rest[0] !== "日") return false;
      const counterRuby = readLeadingRuby(rest, 1).ruby;
      if (numRuby !== null || counterRuby !== null) {
        const combined = safeKatakanaToHiragana(
          normalizeJapanese(`${numRuby ?? ""}${counterRuby ?? ""}`),
          false
        );
        return combined === "ついたち";
      }
      const rawLeftCtx = prefixContext + sourceText.slice(0, start);
      const plainLeftCtx = stripInlineRuby(rawLeftCtx);
      if (/(?:毎月|[0-9０-９一二三四五六七八九十]+月)$/.test(plainLeftCtx)) {
        return true;
      }
      const afterHi = rest.slice(advanceRawByPlainChars(rest, 1));
      const spanReading = safeKatakanaToHiragana(
        normalizeJapanese(
          extractContextBlankReading(
            rawLeftCtx,
            "一日",
            afterHi + suffixContext,
            false
          )
        ),
        false
      );
      return spanReading === "ついたち";
    };
    const foldSafeJapaneseKanjiNumerals = (
      sourceText: string,
      prefixContext = "",
      suffixContext = ""
    ): string => {
      if (!JP_KANJI_NUMERAL_RUN_RE.test(sourceText)) return sourceText;
      const re = new RegExp(JP_KANJI_NUMERAL_RUN_GLOBAL_RE.source, "g");
      let out = "";
      let cursor = 0;
      let m: RegExpExecArray | null;
      while ((m = re.exec(sourceText)) !== null) {
        const start = m.index;
        if (start < cursor) continue;
        const run = m[0];
        const afterRun = start + run.length;
        const digits = foldJapaneseKanjiNumerals(run);
        if (!/^[0-9]+$/.test(digits)) continue;
        const { endPos: afterNumRuby, ruby: numRuby } = readLeadingRuby(sourceText, afterRun);
        const rest = sourceText.slice(afterNumRuby);
        if (isGuardedJuubunSpan(sourceText, start, run, rest, prefixContext, suffixContext, numRuby)) {
          continue;
        }
        const isCompound = resolveDigitCompoundCounterKana(digits, rest, suffixContext) !== null;
        if (!isCompound && !isFoldableKanjiNumeralFollow(digits, rest, suffixContext)) {
          continue;
        }
        out += sourceText.slice(cursor, start) + digits;
        cursor = afterNumRuby;
      }
      return cursor === 0 ? sourceText : out + sourceText.slice(cursor);
    };
    const numeralFoldedInputBlank = inputHasKanjiNumerals
      ? foldSafeJapaneseKanjiNumerals(kanaInputKeepChoon, beforeStr, afterStr)
      : null;
    const numeralFoldedInputFull = inputHasKanjiNumerals
      ? foldSafeJapaneseKanjiNumerals(kanaInputKeepChoon)
      : null;
    const counterpartHasToken = (haystack: string, digits: string, suffix: string): boolean => {
      if (!haystack || !digits || !suffix) return false;
      const needle = `${digits}${suffix}`;
      let idx = haystack.indexOf(needle);
      while (idx !== -1) {
        if (idx === 0 || !/[0-9]/.test(haystack[idx - 1])) {
          return true;
        }
        idx = haystack.indexOf(needle, idx + 1);
      }
      return false;
    };
    const counterpartHasAnyToken = (
      haystacks: readonly string[],
      digits: string,
      suffix: string
    ): boolean => haystacks.some((h) => counterpartHasToken(h, digits, suffix));

    const foldCountersForCounterpart = (
      sourceText: string,
      counterparts: readonly string[],
      prefixContext = "",
      suffixContext = ""
    ): string => {
      const re = new RegExp(`(?:[0-9]+|${JP_KANJI_NUMERAL_RUN_GLOBAL_RE.source})`, "g");
      let out = "";
      let cursor = 0;
      let m: RegExpExecArray | null;
      while ((m = re.exec(sourceText)) !== null) {
        const start = m.index;
        if (start < cursor) continue;
        const run = m[0];
        const afterRun = start + run.length;
        const isAsciiDigits = /^[0-9]+$/.test(run);
        const digits = isAsciiDigits ? run : foldJapaneseKanjiNumerals(run);
        if (!/^[0-9]+$/.test(digits)) continue;
        const { endPos: afterNumRuby, ruby: numRuby } = isAsciiDigits
          ? { endPos: afterRun, ruby: null }
          : readLeadingRuby(sourceText, afterRun);
        const rest = sourceText.slice(afterNumRuby);
        const plainRest = stripInlineRuby(rest);
        const nextChar = plainRest[0] ?? "";
        if (!nextChar) continue;
        const nextFolded = safeKatakanaToHiragana(nextChar, false);
        // Guard lexical 十分 (じゅうぶん) before compound or single counter folding.
        if (
          !isAsciiDigits &&
          isGuardedJuubunSpan(sourceText, start, run, rest, prefixContext, suffixContext, numRuby)
        ) {
          continue;
        }
        const compound = resolveDigitCompoundCounterKana(digits, rest, suffixContext);
        if (compound) {
          const rawCompoundLen = advanceRawByPlainChars(rest, compound.len);
          if (compound.kana && counterpartHasAnyToken(counterparts, digits, compound.kana)) {
            out += sourceText.slice(cursor, start) + digits + compound.kana;
            cursor = afterNumRuby + rawCompoundLen;
            continue;
          }
          if (!isAsciiDigits && nextFolded && counterpartHasAnyToken(counterparts, digits, nextFolded)) {
            const rawEnd = afterNumRuby + rawCompoundLen;
            const sep = rawCompoundLen > compound.len && KANJI_RE.test(sourceText[rawEnd] ?? "") ? " " : "";
            out += sourceText.slice(cursor, start) + digits + plainRest.slice(0, compound.len) + sep;
            cursor = rawEnd;
          }
          continue;
        }
        // Guard non-counter kanji compounds (一緒, 一生) before folding numerals.
        if (!isAsciiDigits && !isFoldableKanjiNumeralFollow(digits, rest, suffixContext)) {
          continue;
        }
        if (!isAsciiDigits && nextFolded && counterpartHasAnyToken(counterparts, digits, nextFolded)) {
          const rawCounterLen = advanceRawByPlainChars(rest, 1);
          const rawEnd = afterNumRuby + rawCounterLen;
          const sep = rawCounterLen > 1 && KANJI_RE.test(sourceText[rawEnd] ?? "") ? " " : "";
          out += sourceText.slice(cursor, start) + digits + nextChar + sep;
          cursor = rawEnd;
          continue;
        }
        // Never expand calendar 毎月一日 / 毎月1日 / N月一日 / N月1日 (ついたち) to 1にち.
        if (
          isGuardedTsuitachiSpan(sourceText, start, digits, rest, prefixContext, suffixContext, numRuby)
        ) {
          continue;
        }
        const expanded = resolveDigitSingleCounterKana(digits, nextChar);
        if (expanded && counterpartHasAnyToken(counterparts, digits, expanded)) {
          out += sourceText.slice(cursor, start) + digits + expanded;
          cursor = afterNumRuby + advanceRawByPlainChars(rest, 1);
        }
      }
      return cursor === 0 ? sourceText : out + sourceText.slice(cursor);
    };
    const preparedInputForCounterFold = prepareForReading(cleaned, false);
    const foldCandidateKanjiNumerals = (
      rawCand: string,
      prefixContext: string,
      suffixContext: string
    ): string => {
      const prepared = prepareForReading(rawCand, false);
      const folded = foldSafeJapaneseKanjiNumerals(prepared, prefixContext, suffixContext);
      return safeKatakanaToHiragana(normalizeJapanese(stripInlineRuby(folded)), false);
    };
    const passed = candidates.some((cand) => {
      if (
        cand.normCand === normInput ||
        cand.candKanaU === kanaInputU ||
        cand.candKanaO === kanaInputO ||
        cand.candKanaKeepChoon === kanaInputKeepChoon
      ) {
        return true;
      }
      const candPrefixCtx = cand.isFullSentence ? "" : beforeStr;
      const candSuffixCtx = cand.isFullSentence ? "" : afterStr;
      const effNumeralFoldedInput = cand.isFullSentence
        ? numeralFoldedInputFull
        : numeralFoldedInputBlank;
      // Digit-written answers (3冊, 1日) and kanji-numeral answers (三冊, 一日) match bidirectionally
      if (
        effNumeralFoldedInput !== null &&
        /[0-9]/.test(cand.normCand) &&
        foldCandidateKanjiNumerals(cand.rawCand, candPrefixCtx, candSuffixCtx) ===
          effNumeralFoldedInput
      ) {
        return true;
      }
      if (
        inputHasDigits &&
        JP_KANJI_NUMERAL_RUN_RE.test(cand.normCand) &&
        foldCandidateKanjiNumerals(cand.rawCand, candPrefixCtx, candSuffixCtx) ===
          (effNumeralFoldedInput ?? kanaInputKeepChoon)
      ) {
        return true;
      }
      if (cand.hasKanji || inputHasKanji) {
        const effReadU = !cand.isFullSentence ? contextReadingInputU : readingInputU;
        const effReadO = !cand.isFullSentence ? contextReadingInputO : readingInputO;
        const effReadKeepChoon = !cand.isFullSentence
          ? contextReadingInputKeepChoon
          : readingInputKeepChoon;
        if (
          (cand.candReadingU &&
            (cand.candReadingU === kanaInputU ||
              cand.candReadingU === effReadU ||
              cand.projectedInputs.some((p) => cand.candReadingU === p.u))) ||
          (cand.candReadingO &&
            (cand.candReadingO === kanaInputO ||
              cand.candReadingO === effReadO ||
              cand.projectedInputs.some((p) => cand.candReadingO === p.o))) ||
          (cand.candReadingKeepChoon &&
            (cand.candReadingKeepChoon === kanaInputKeepChoon ||
              cand.candReadingKeepChoon === effReadKeepChoon ||
              cand.projectedInputs.some((p) => cand.candReadingKeepChoon === p.keepChoon)))
        ) {
          return true;
        }
        // Forward direction: candidate has Arabic digits (6個, 7か月, 30ぷん, 3ぼん, 2かいだて)
        // and user typed kanji numerals or digit+kanji counters (六個, 七か月, 三十分, 3本, 二階建て).
        let foldedInputReadU = "";
        let foldedInputReadO = "";
        let foldedInputReadKeepChoon = "";
        if ((effNumeralFoldedInput !== null || inputHasDigits) && /[0-9]/.test(cand.normCand)) {
          const foldedInputForReading = foldCountersForCounterpart(
            preparedInputForCounterFold,
            [cand.candKanaKeepChoon, cand.candReadingKeepChoon],
            candPrefixCtx,
            candSuffixCtx
          );
          if (foldedInputForReading !== preparedInputForCounterFold) {
            const foldedInputReadRaw = normalizeJapanese(
              candPrefixCtx || candSuffixCtx
                ? extractContextBlankReading(
                    candPrefixCtx,
                    foldedInputForReading,
                    candSuffixCtx,
                    true
                  )
                : toReadingKana(foldedInputForReading, true)
            );
            if (foldedInputReadRaw) {
              foldedInputReadU = safeKatakanaToHiragana(foldedInputReadRaw, "u");
              foldedInputReadO = safeKatakanaToHiragana(foldedInputReadRaw, "o");
              foldedInputReadKeepChoon = safeKatakanaToHiragana(foldedInputReadRaw, false);
            }
          }
          const numReadU = foldSafeJapaneseKanjiNumerals(effReadU, candPrefixCtx, candSuffixCtx);
          const numReadO = foldSafeJapaneseKanjiNumerals(effReadO, candPrefixCtx, candSuffixCtx);
          const numReadKeepChoon = foldSafeJapaneseKanjiNumerals(
            effReadKeepChoon,
            candPrefixCtx,
            candSuffixCtx
          );
          const numKanaU = foldSafeJapaneseKanjiNumerals(kanaInputU, candPrefixCtx, candSuffixCtx);
          const numKanaO = foldSafeJapaneseKanjiNumerals(kanaInputO, candPrefixCtx, candSuffixCtx);
          if (
            (cand.candReadingU &&
              ((effNumeralFoldedInput !== null &&
                (foldSafeJapaneseKanjiNumerals(cand.candReadingU, candPrefixCtx, candSuffixCtx) ===
                  numKanaU ||
                  foldSafeJapaneseKanjiNumerals(cand.candReadingU, candPrefixCtx, candSuffixCtx) ===
                    numReadU)) ||
                (foldedInputReadU && cand.candReadingU === foldedInputReadU))) ||
            (cand.candReadingO &&
              ((effNumeralFoldedInput !== null &&
                (foldSafeJapaneseKanjiNumerals(cand.candReadingO, candPrefixCtx, candSuffixCtx) ===
                  numKanaO ||
                  foldSafeJapaneseKanjiNumerals(cand.candReadingO, candPrefixCtx, candSuffixCtx) ===
                    numReadO)) ||
                (foldedInputReadO && cand.candReadingO === foldedInputReadO))) ||
            (cand.candReadingKeepChoon &&
              ((effNumeralFoldedInput !== null &&
                (foldSafeJapaneseKanjiNumerals(
                  cand.candReadingKeepChoon,
                  candPrefixCtx,
                  candSuffixCtx
                ) === effNumeralFoldedInput ||
                  foldSafeJapaneseKanjiNumerals(
                    cand.candReadingKeepChoon,
                    candPrefixCtx,
                    candSuffixCtx
                  ) === numReadKeepChoon)) ||
                (foldedInputReadKeepChoon &&
                  cand.candReadingKeepChoon === foldedInputReadKeepChoon)))
          ) {
            return true;
          }
        }
        // Reverse direction: user typed Arabic digits (1週間に2回, 30分, 30ぷん, 3ぼん, 2かいだて, 500めーとる)
        // against a kanji-numeral or digit+kanji-counter card (一週間に二回, 三十分, 3本, 二階建て, 五百メートル).
        if (
          inputHasDigits &&
          (JP_KANJI_NUMERAL_RUN_RE.test(cand.normCand) || /[0-9]/.test(cand.normCand))
        ) {
          const preparedCand = prepareForReading(cand.rawCand, false);
          const foldedCandForReading = foldCountersForCounterpart(
            preparedCand,
            [kanaInputKeepChoon, effReadKeepChoon],
            candPrefixCtx,
            candSuffixCtx
          );
          if (foldedCandForReading !== preparedCand) {
            const foldedCandReadRaw = normalizeJapanese(
              candPrefixCtx || candSuffixCtx
                ? extractContextBlankReading(
                    candPrefixCtx,
                    foldedCandForReading,
                    candSuffixCtx,
                    false
                  )
                : toReadingKana(foldedCandForReading, false)
            );
            if (foldedCandReadRaw) {
              const foldedCandReadU = safeKatakanaToHiragana(foldedCandReadRaw, "u");
              const foldedCandReadO = safeKatakanaToHiragana(foldedCandReadRaw, "o");
              const foldedCandReadKeepChoon = safeKatakanaToHiragana(foldedCandReadRaw, false);
              if (
                foldedCandReadU === kanaInputU ||
                foldedCandReadU === effReadU ||
                (foldedInputReadU && foldedCandReadU === foldedInputReadU) ||
                foldedCandReadO === kanaInputO ||
                foldedCandReadO === effReadO ||
                (foldedInputReadO && foldedCandReadO === foldedInputReadO) ||
                foldedCandReadKeepChoon === kanaInputKeepChoon ||
                foldedCandReadKeepChoon === effReadKeepChoon ||
                (foldedInputReadKeepChoon && foldedCandReadKeepChoon === foldedInputReadKeepChoon)
              ) {
                return true;
              }
            }
          }
        }
      }
      return false;
    });
    if (passed) return { passed: true };

    const matchesSingleParticleSwap = (
      inputStr: string,
      candStr: string,
      typed: string,
      expectedParticle: string
    ): boolean => {
      if (candStr.length !== inputStr.length) return false;
      let diffCount = 0;
      for (let k = 0; k < candStr.length; k++) {
        if (inputStr[k] === candStr[k]) continue;
        if (inputStr[k] === typed && candStr[k] === expectedParticle) {
          diffCount++;
        } else {
          return false;
        }
      }
      return diffCount > 0;
    };

    for (const trap of JP_PARTICLE_TYPING_TRAPS) {
      if (
        !kanaInputU.includes(trap.typed) &&
        !kanaInputO.includes(trap.typed) &&
        !kanaInputKeepChoon.includes(trap.typed) &&
        !readingInputU.includes(trap.typed) &&
        !readingInputO.includes(trap.typed) &&
        !readingInputKeepChoon.includes(trap.typed) &&
        !contextReadingInputU.includes(trap.typed) &&
        !contextReadingInputO.includes(trap.typed) &&
        !contextReadingInputKeepChoon.includes(trap.typed) &&
        !candidates.some((c) =>
          c.projectedInputs.some(
            (p) =>
              p.u.includes(trap.typed) ||
              p.o.includes(trap.typed) ||
              p.keepChoon.includes(trap.typed)
          )
        )
      ) {
        continue;
      }
      const matchesTrap = candidates.some((cand) => {
        if (
          matchesSingleParticleSwap(kanaInputU, cand.candKanaU, trap.typed, trap.expectedParticle) ||
          matchesSingleParticleSwap(kanaInputO, cand.candKanaO, trap.typed, trap.expectedParticle) ||
          matchesSingleParticleSwap(
            kanaInputKeepChoon,
            cand.candKanaKeepChoon,
            trap.typed,
            trap.expectedParticle
          )
        ) {
          return true;
        }
        if (cand.hasKanji || inputHasKanji) {
          const effReadU = !cand.isFullSentence ? contextReadingInputU : readingInputU;
          const effReadO = !cand.isFullSentence ? contextReadingInputO : readingInputO;
          const effReadKeepChoon = !cand.isFullSentence
            ? contextReadingInputKeepChoon
            : readingInputKeepChoon;
          return (
            matchesSingleParticleSwap(
              kanaInputU,
              cand.candReadingU,
              trap.typed,
              trap.expectedParticle
            ) ||
            matchesSingleParticleSwap(
              effReadU,
              cand.candReadingU,
              trap.typed,
              trap.expectedParticle
            ) ||
            cand.projectedInputs.some((p) =>
              matchesSingleParticleSwap(p.u, cand.candReadingU, trap.typed, trap.expectedParticle)
            ) ||
            matchesSingleParticleSwap(
              kanaInputO,
              cand.candReadingO,
              trap.typed,
              trap.expectedParticle
            ) ||
            matchesSingleParticleSwap(
              effReadO,
              cand.candReadingO,
              trap.typed,
              trap.expectedParticle
            ) ||
            cand.projectedInputs.some((p) =>
              matchesSingleParticleSwap(p.o, cand.candReadingO, trap.typed, trap.expectedParticle)
            ) ||
            matchesSingleParticleSwap(
              kanaInputKeepChoon,
              cand.candReadingKeepChoon,
              trap.typed,
              trap.expectedParticle
            ) ||
            matchesSingleParticleSwap(
              effReadKeepChoon,
              cand.candReadingKeepChoon,
              trap.typed,
              trap.expectedParticle
            ) ||
            cand.projectedInputs.some((p) =>
              matchesSingleParticleSwap(
                p.keepChoon,
                cand.candReadingKeepChoon,
                trap.typed,
                trap.expectedParticle
              )
            )
          );
        }
        return false;
      });
      if (matchesTrap) {
        return {
          passed: false,
          particleTypingHint: {
            expectedParticle: trap.expectedParticle,
            romajiKey: trap.romajiKey,
          },
        };
      }
    }

    const diagnoseJpMistake = (): ClozeMistakeHint | undefined => {
      const expectedKanas = Array.from(
        new Set(
          candidates
            .filter((c) => !c.isFullSentence)
            .map((c) => c.candReadingKeepChoon || c.candKanaKeepChoon)
            .filter(Boolean)
        )
      );
      if (expectedKanas.length === 0) return undefined;

      const expectsKataSuffix =
        params.acceptedAnswers.some((a) => a.trim().endsWith("方") || a.trim().endsWith("かた")) ||
        Boolean(params.answerDisplay?.trim().endsWith("方"));
      const normalizedInputForHint =
        expectsKataSuffix && cleaned.endsWith("方")
          ? `${cleaned.slice(0, -1)}かた`
          : cleaned;
      const rawUserKana =
        expectsKataSuffix && cleaned.endsWith("方")
          ? safeKatakanaToHiragana(
              normalizeJapanese(toReadingKana(normalizedInputForHint, true)),
              false
            )
          : readingInputKeepChoon || kanaInputKeepChoon;
      if (!rawUserKana) return undefined;

      let userBlankKana = rawUserKana;
      if (hasSentenceFrame) {
        const beforeKana = params.before?.trim()
          ? safeKatakanaToHiragana(normalizeJapanese(toReadingKana(params.before, false)), false)
          : "";
        const afterKana = params.after?.trim()
          ? safeKatakanaToHiragana(normalizeJapanese(toReadingKana(params.after, false)), false)
          : "";
        if (
          (beforeKana || afterKana) &&
          rawUserKana.startsWith(beforeKana) &&
          rawUserKana.endsWith(afterKana) &&
          rawUserKana.length > beforeKana.length + afterKana.length
        ) {
          userBlankKana = rawUserKana.slice(
            beforeKana.length,
            rawUserKana.length - afterKana.length
          );
        }
      }
      if (!userBlankKana) return undefined;

      const rawBaseFull = params.baseVerb?.trim() ?? "";
      const rawBase = rawBaseFull.split(/[/／（(+＋]/)[0]?.trim() ?? "";
      const baseVerbKana = rawBase
        ? safeKatakanaToHiragana(normalizeJapanese(toReadingKana(rawBase, false)), false)
        : "";
      const baseMentionsNonVerb =
        /な-?adj|い-?adj|noun|particle|negative|humble|respectful|\(\s*(?:n|な|い|adj)\s*\)/i.test(
          rawBaseFull
        );
      const isDictVerbBase =
        !baseMentionsNonVerb &&
        rawBase.length >= 2 &&
        /[\u3041-\u3096]$/.test(rawBase) &&
        baseVerbKana.length >= 2 &&
        /[うくぐすつぬぶむる]$/.test(baseVerbKana) &&
        !/(?:ます|です|ません|でした|ましょう|でしょう|だろう)$/.test(baseVerbKana);

      const masuStemSuffixes = [
        "ながら",
        "たかった",
        "たくない",
        "たがる",
        "たい",
        "やすい",
        "にくい",
        "すぎました",
        "すぎます",
        "すぎた",
        "すぎる",
        "かた",
        "はじめた",
        "はじめる",
        "おわった",
        "おわる",
        "つづける",
        "なさい",
        "そうです",
        "そうだ",
        "そう",
      ];

      // 1. Kept full ます before a ます-stem suffix (e.g. のみますながら, たべますたい)
      // Run before dictionary-form checks so polite baseVerb cards never show a dict-form hint.
      for (const suffix of masuStemSuffixes) {
        for (const exp of expectedKanas) {
          if (!exp.endsWith(suffix) || exp.length <= suffix.length) continue;
          const stem = exp.slice(0, -suffix.length);
          if (userBlankKana === `${stem}ます${suffix}`) {
            return {
              en: `Drop ます and keep only the ます-stem before ${suffix}.`,
              pt: `Tire ます e mantenha só a raiz de ます antes de ${suffix}.`,
            };
          }
        }
      }

      // 2. Typed the dictionary form unchanged when a conjugated (non-dictionary-preserving) form
      // of the same verb is required (skip suppletive keigo replacements like 会う -> お目にかかる).
      const isKuruBaseVerb =
        rawBase === "くる" ||
        rawBase.endsWith("来る") ||
        rawBase.endsWith("来[く]る") ||
        /(?:て|で)くる$/.test(rawBase);
      const sharesBaseVerbStem = (exp: string): boolean => {
        if (baseVerbKana.endsWith("する")) {
          const prefix = baseVerbKana.slice(0, -2);
          if (!exp.startsWith(prefix)) return false;
          const tail = exp.slice(prefix.length);
          if (prefix.length > 0) {
            return /^[しさすせで]/.test(tail);
          }
          return /^(?:し(?:な|ま|て|た|よ|ろ|ず|ぬ|ば|そう|たい|たが|ながら|やす|にく|すぎ|かた|はじ|おわ|つづ|$)|さ(?:れ|せ)|す(?:れ|る|べき)|せ(?:よ|ず|ぬ|ねば)|でき)/.test(
            tail
          );
        }
        if (isKuruBaseVerb) {
          const prefix = baseVerbKana.slice(0, -2);
          if (!exp.startsWith(prefix)) return false;
          const tail = exp.slice(prefix.length);
          if (prefix.length > 0) {
            return /^[きこく]/.test(tail);
          }
          return /^(?:き(?:ま|て|た|な|そう|たい|たが|やす|にく|すぎ|ながら|かた|はじ|おわ|つづ|$)|こ(?:な|よ|い|られ|させ|れ|ず|ぬ)|く(?:れ|る))/.test(
            tail
          );
        }
        if (baseVerbKana === "ある") {
          return /^(?:あ[らりるれろっ]|な(?:い|く|かっ|けれ))/.test(exp);
        }
        const stem = baseVerbKana.slice(0, -1);
        if (!stem || !exp.startsWith(stem)) return false;
        const tail = exp.slice(stem.length);
        if (baseVerbKana === "いく" || baseVerbKana.endsWith("いく")) {
          return /^[かきくけこっ]/.test(tail);
        }
        const last = baseVerbKana.slice(-1);
        const godanTailRe: Record<string, RegExp> = {
          う: /^[わいうえおっ]/,
          く: /^[かきくけこい]/,
          ぐ: /^[がぎぐげごい]/,
          す: /^[さしすせそ]/,
          つ: /^[たちつてとっ]/,
          ぬ: /^[なにぬねのん]/,
          ぶ: /^[ばびぶべぼん]/,
          む: /^[まみむめもん]/,
        };
        if (last in godanTailRe) {
          return godanTailRe[last].test(tail);
        }
        if (last === "る") {
          if (baseVerbKana === "いる" && tail.startsWith("らっしゃ")) {
            return false;
          }
          const isIchidanConj =
            /^(?:ま(?:す|せ|し|しょ)|て(?:$|い|お|あ|く|も|は|し|み|ほ|よ|ね|か|き)|た(?:$|ら|り|い|く|かっ|が|の|よ|ね|か|ん|そう|こと|ほう|あと|とき|ばか|まま)|な(?:い|く|かっ|けれ|さ|いで|けりゃ)|よ(?:う|$)|ろ$|られ|させ|れ(?:ば|る|た|て|な|ま)|そう|ず|ぬ|ながら|やす|にく|すぎ|かた|はじ|おわ|つづ|$)/.test(
              tail
            );
          const isGodanRuConj =
            /^(?:ら(?:な|れ|せ|ず|ぬ|ね)|り(?:ま|な|た|そう|ながら|やす|にく|すぎ|かた|はじ|おわ|つづ|$)|る(?:$|な|の|よ|ね|か|ん|こと|とき|まえ|はず|よう|つもり|べき|そう|らし|みた|だら|だろ|でしょ)|れ(?:ば|る|た|て|な|ま|よ|ろ|$)|ろ(?:う|$)|っ(?:て|た))/.test(
              tail
            );
          return isIchidanConj || isGodanRuConj;
        }
        return true;
      };
      if (
        isDictVerbBase &&
        userBlankKana === baseVerbKana &&
        !expectedKanas.includes(baseVerbKana) &&
        !expectedKanas.some((exp) => exp.startsWith(baseVerbKana)) &&
        expectedKanas.some(sharesBaseVerbStem)
      ) {
        return {
          en: "Conjugate the verb instead of leaving it in the dictionary form.",
          pt: "Conjugue o verbo em vez de deixá-lo na forma de dicionário.",
        };
      }

      // Compute exact candidate ます-stems for baseVerbKana so hearsay そう (e.g. 行ったそうです) never triggers Step 3.
      const candidateMasuStems = new Set<string>();
      if (isDictVerbBase) {
        const lastChar = baseVerbKana.slice(-1);
        const head = baseVerbKana.slice(0, -1);
        const godanIMap: Record<string, string> = {
          う: "い",
          く: "き",
          ぐ: "ぎ",
          す: "し",
          つ: "ち",
          ぬ: "に",
          ぶ: "び",
          む: "み",
          る: "り",
        };
        if (baseVerbKana.endsWith("する")) {
          candidateMasuStems.add(`${baseVerbKana.slice(0, -2)}し`);
        }
        if (isKuruBaseVerb) {
          candidateMasuStems.add(`${baseVerbKana.slice(0, -2)}き`);
        } else if (lastChar === "る") {
          candidateMasuStems.add(head);
          candidateMasuStems.add(`${head}り`);
        } else if (godanIMap[lastChar]) {
          candidateMasuStems.add(`${head}${godanIMap[lastChar]}`);
        }
      }

      // 3. Attached a ます-stem suffix directly to the dictionary form (e.g. のむながら, たべるたい, いく方)
      if (isDictVerbBase && candidateMasuStems.size > 0) {
        for (const suffix of masuStemSuffixes) {
          if (
            userBlankKana === `${baseVerbKana}${suffix}` &&
            expectedKanas.some(
              (exp) =>
                exp.endsWith(suffix) &&
                exp.length > suffix.length &&
                candidateMasuStems.has(exp.slice(0, -suffix.length))
            )
          ) {
            return {
              en: "Use the ます-stem instead of the dictionary form.",
              pt: "Use a raiz de ます em vez da forma de dicionário.",
            };
          }
        }
      }

      // 4. Ichidan vs godan -る conjugation mix-up
      if (isDictVerbBase && baseVerbKana.endsWith("る")) {
        const stem = baseVerbKana.slice(0, -1);
        const ruPairs: ReadonlyArray<[string, string]> = [
          ["らない", "ない"],
          ["らなかった", "なかった"],
          ["って", "て"],
          ["った", "た"],
          ["ります", "ます"],
          ["りました", "ました"],
          ["りません", "ません"],
          ["りながら", "ながら"],
          ["りたい", "たい"],
        ];
        for (const [godanEnd, ichidanEnd] of ruPairs) {
          if (
            userBlankKana === `${stem}${godanEnd}` &&
            expectedKanas.includes(`${stem}${ichidanEnd}`)
          ) {
            return {
              en: "This is a Group II (ichidan) verb, so drop る directly before the ending.",
              pt: "Este é um verbo do Grupo II (ichidan), então basta tirar る antes da terminação.",
            };
          }
          if (
            userBlankKana === `${stem}${ichidanEnd}` &&
            expectedKanas.includes(`${stem}${godanEnd}`)
          ) {
            return {
              en: "This is a Group I (godan) verb ending in る, so conjugate the る instead of dropping it.",
              pt: "Este é um verbo do Grupo I (godan) terminado em る, então conjugue o る em vez de apenas removê-lo.",
            };
          }
        }
      }

      // 5. Wrong て/で or た/だ voicing on a verb て/た conjugation stem (ん/い + て/で/た/だ)
      if (isDictVerbBase && userBlankKana.length >= 2) {
        const uPrefix = userBlankKana.slice(0, -1);
        const uEnd = userBlankKana.slice(-1);
        if (uPrefix.endsWith("ん") || uPrefix.endsWith("い")) {
          for (const exp of expectedKanas) {
            if (exp.length !== userBlankKana.length || exp.slice(0, -1) !== uPrefix) continue;
            const eEnd = exp.slice(-1);
            if ((uEnd === "て" && eEnd === "で") || (uEnd === "た" && eEnd === "だ")) {
              return {
                en: `Use the voiced form ${eEnd} instead of ${uEnd} here.`,
                pt: `Use a forma sonora ${eEnd} em vez de ${uEnd} aqui.`,
              };
            }
            if ((uEnd === "で" && eEnd === "て") || (uEnd === "だ" && eEnd === "た")) {
              return {
                en: `Use unvoiced ${eEnd} instead of ${uEnd} here.`,
                pt: `Use ${eEnd} (sem dakuten) em vez de ${uEnd} aqui.`,
              };
            }
          }
        }
      }

      // 6. Missing small っ before て/た (e.g. かて vs かって, また vs まった)
      for (const exp of expectedKanas) {
        const m = /^(.+)っ([てた])$/.exec(exp);
        if (m && userBlankKana === `${m[1]}${m[2]}`) {
          return {
            en: `Don’t forget the small っ before ${m[2]}.`,
            pt: `Não esqueça o っ pequeno antes de ${m[2]}.`,
          };
        }
      }

      return undefined;
    };

    const jpMistakeHint = diagnoseJpMistake();
    return jpMistakeHint ? { passed: false, mistakeHint: jpMistakeHint } : { passed: false };
  }

  const normFr = normalizeFrench(cleaned);
  if (!normFr) return { passed: false };
  const plainFr = stripDiacritics(normFr);

  const candidates: Array<{ text: string; acceptedAnswer: string; isFullSentence: boolean }> =
    params.acceptedAnswers.map((ans) => ({
      text: ans,
      acceptedAnswer: ans,
      isFullSentence: false,
    }));
  if (hasSentenceFrame) {
    for (const ans of params.acceptedAnswers) {
      candidates.push({
        text: joinFrenchCloze(params.before ?? "", ans, params.after ?? ""),
        acceptedAnswer: ans,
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

  // Missing or wrong French accent in the target blank counts as Wrong so FSRS drills exact spelling.
  // For full-sentence Cloze answers, tolerate missing diacritics in the static before/after frame
  // as long as the learner spelled the target blank itself with exact accents.
  const BLANK_SENTINEL = "nookclozeblanksentinel";
  const normDisplay = params.answerDisplay ? normalizeFrench(params.answerDisplay) : "";
  let firstAccentHint: string | undefined;
  for (const cand of candidates) {
    const normCand = normalizeFrench(cand.text);
    if (!normCand || stripDiacritics(normCand) !== plainFr) continue;
    const normAccepted = normalizeFrench(cand.acceptedAnswer);

    if (cand.isFullSentence && normAccepted) {
      const trimmedAccepted = cand.acceptedAnswer.trim();
      const startsApos = /^[’'`]/.test(trimmedAccepted);
      const endsApos = /[’'`]$/.test(trimmedAccepted);
      const startsHyphen = !startsApos && /^-/.test(trimmedAccepted);
      const endsHyphen = !endsApos && /-$/.test(trimmedAccepted);
      const leadingBoundary = startsApos ? "'" : startsHyphen ? "-" : "";
      const trailingBoundary = endsApos ? "'" : endsHyphen ? "-" : "";
      const sentinel = `${leadingBoundary}${BLANK_SENTINEL}${trailingBoundary}`;
      const normSentinel = normalizeFrench(
        joinFrenchCloze(params.before ?? "", sentinel, params.after ?? "")
      );
      const sentinelIdx = normSentinel.indexOf(BLANK_SENTINEL);
      if (sentinelIdx !== -1) {
        const spanStart =
          sentinelIdx -
          (leadingBoundary && normSentinel[sentinelIdx - 1] === leadingBoundary ? 1 : 0);
        const spanEnd =
          sentinelIdx +
          BLANK_SENTINEL.length +
          (trailingBoundary &&
          normSentinel[sentinelIdx + BLANK_SENTINEL.length] === trailingBoundary
            ? 1
            : 0);
        const prefixPlain = stripDiacritics(normSentinel.slice(0, spanStart));
        const suffixPlain = stripDiacritics(normSentinel.slice(spanEnd));
        if (
          plainFr.startsWith(prefixPlain) &&
          plainFr.endsWith(suffixPlain) &&
          plainFr.length >= prefixPlain.length + suffixPlain.length
        ) {
          const targetStart = prefixPlain.length;
          const targetEnd = plainFr.length - suffixPlain.length;
          let blankStart = targetStart === 0 ? 0 : -1;
          let blankEnd = targetEnd === 0 ? 0 : -1;
          let plainPos = 0;
          for (let i = 0; i < normFr.length; i++) {
            plainPos += stripDiacritics(normFr[i]).length;
            if (blankStart === -1 && plainPos === targetStart) blankStart = i + 1;
            if (blankEnd === -1 && plainPos === targetEnd) blankEnd = i + 1;
          }
          if (blankStart !== -1 && blankEnd !== -1 && blankStart <= blankEnd) {
            if (normalizeFrench(normFr.slice(blankStart, blankEnd)) === normAccepted) {
              return { passed: true };
            }
          }
        }
      }
    }

    if (firstAccentHint === undefined) {
      const displayMatchesAccepted =
        Boolean(normDisplay) &&
        Boolean(normAccepted) &&
        stripDiacritics(normDisplay) === stripDiacritics(normAccepted);
      firstAccentHint = displayMatchesAccepted
        ? params.answerDisplay!.trim()
        : cand.acceptedAnswer.trim() ||
          params.answerDisplay?.trim() ||
          params.acceptedAnswers[0]?.trim();
    }
  }

  if (firstAccentHint !== undefined) {
    return {
      passed: false,
      accentHint: firstAccentHint,
    };
  }

  const diagnoseFrMistake = (): ClozeMistakeHint | undefined => {
    const expectedBlanks = Array.from(
      new Set(params.acceptedAnswers.map((a) => normalizeFrench(a)).filter(Boolean))
    );
    if (expectedBlanks.length === 0) return undefined;

    const beforeTrimmed = params.before?.trim() ?? "";
    const beforeHasElision = /['’]$/.test(beforeTrimmed);
    const beforeHasHyphen = /-$/.test(beforeTrimmed);
    const beforeFr = beforeTrimmed ? normalizeFrench(beforeTrimmed) : "";
    const beforePrefix = beforeFr && beforeHasElision ? `${beforeFr}'` : beforeFr;
    const beforeLastWord = beforePrefix.split(" ").pop() ?? "";

    let userBlankFr = normFr;
    if (hasSentenceFrame) {
      const afterFr = params.after?.trim() ? normalizeFrench(params.after) : "";
      const plainBeforePrefix = stripDiacritics(beforePrefix);
      const plainAfter = stripDiacritics(afterFr);
      const beforeMatches =
        !plainBeforePrefix ||
        (plainFr.startsWith(plainBeforePrefix) &&
          (beforeHasElision || beforeHasHyphen || normFr[beforePrefix.length] === " "));
      const afterMatches =
        !plainAfter ||
        (plainFr.endsWith(plainAfter) &&
          (afterFr.startsWith("-") || normFr[normFr.length - afterFr.length - 1] === " "));
      if (
        (plainBeforePrefix || plainAfter) &&
        beforeMatches &&
        afterMatches &&
        plainFr.length > plainBeforePrefix.length + plainAfter.length
      ) {
        const stripped = normFr
          .slice(beforePrefix.length, normFr.length - afterFr.length)
          .trim();
        if (stripped) userBlankFr = stripped;
      }
    }

    const rawFrBaseFull = params.baseVerb?.trim() ?? "";
    const frBaseMentionsNonVerb =
      /\((?:féminin|masculin|pluriel|singulier|nom|adjectif|adverbe|pronom|préposition|conjonction)\)/i.test(
        rawFrBaseFull
      );
    const baseNorm = rawFrBaseFull
      ? normalizeFrench(rawFrBaseFull.split(/[/（(+＋]/)[0] ?? "")
      : "";
    const FR_NON_VERB_BASE_RE =
      /^(?:hier|boulanger|pâtissier|cuisinier|épicier|fermier|jardinier|policier|pompier|ouvrier|caissier|infirmier|banquier|étranger|passager|quartier|métier|papier|cahier|calendrier|escalier|panier|dossier|clavier|courrier|atelier|sentier|chantier|loyer|foyer|janvier|février|octobre|novembre|décembre|hiver|mer|fer|air|chair|plaisir|loisir|avenir|désir|cuir|soir|espoir|miroir|tiroir|couloir|trottoir|comptoir|autre|notre|votre|quatre|centre|ventre|fenêtre|lettre|maître|prêtre|théâtre|chapitre|titre|litre|mètre|kilomètre|ministre|orchestre|semestre|trimestre|libre|pauvre|chèvre|fièvre|lèvre|cuivre|arbre|marbre|membre|nombre|ombre|chambre|timbre|ordre|cadre|poudre|sucre|ancre|encre|tigre|vinaigre|maigre|aigre|genre|propre|coffre|chiffre|soufre|oeuvre|terre|verre|guerre|pierre|heure|beurre|cher|amer|léger|entier|premier|dernier|singulier|particulier|régulier|familier)$/i;
    const isVerbBase =
      !frBaseMentionsNonVerb &&
      !FR_NON_VERB_BASE_RE.test(baseNorm) &&
      !/ère$/u.test(baseNorm) &&
      /^(?:se |s')?\p{L}+(?:er|ir|re|oir)$/u.test(baseNorm);
    const isReflexiveBase = /^(?:se |s')/u.test(baseNorm);
    const bareInf = baseNorm.replace(/^(?:se |s')/u, "");
    const escapedBareInf = bareInf.replace(/[.*+?^${}()|[\]\\]/g, (m) => `\\${m}`);
    const bareInfHeadRe = escapedBareInf
      ? new RegExp(
          `^(?:(?:(?:après|avant\\s+de|sans|pour|de)\\s+|(?:avant\\s+)?d')?(?:ne\\s+(?:pas|plus|jamais|rien)\\s+)?(?:(?:me|te|se|nous|vous|le|la|les|lui|leur|y|en)\\s+|[dlmstn]')*)${escapedBareInf}(?=$|\\s)`,
          "iu"
        )
      : null;
    const expectedUsesNonFiniteForm = expectedBlanks.some(
      (exp) =>
        (Boolean(bareInf) &&
          (exp === bareInf ||
            exp.endsWith(` ${bareInf}`) ||
            exp.endsWith(`'${bareInf}`) ||
            Boolean(bareInfHeadRe?.test(exp)))) ||
        /^(?:(?:(?:après|avant\s+de|sans|pour|de)\s+|(?:avant\s+)?d')?(?:ne\s+(?:pas|plus|jamais|rien)\s+)?(?:(?:(?:me|te|se|nous|vous|le|la|les|lui|leur|y|en)\s+|[dlmstn]')*(?:avoir|être)))\s+/i.test(
          exp
        ) ||
        /(?:^|\s)(?:(?:[dlmstn]')?(?:ayant|étant)\s+|(?:[dlmstn]')?\p{L}+ant(?=$|\s+(?:pas|plus|jamais|rien|personne)(?:$|[^\p{L}])))/iu.test(
          exp
        ) ||
        /^(?:tout\s+)?en\s+(?:ne\s+)?(?:(?:me|te|se|nous|vous|le|la|les|lui|leur|y|en)\s+|[dlmstn]')*(?!avant\b|pendant\b|devant\b|maintenant\b|autant\b)\p{L}+ant(?=$|\s)/iu.test(
          exp
        )
    );
    const beforeEndsWithInfAux =
      /(?:^|\s)(?:(?:[dlmstn]')?(?:avoir|être|ayant|étant))(?:\s+(?:pas|plus|jamais|rien|déjà|toujours|vraiment|bien|mal|trop|peu|tout|encore))?$/i.test(
        beforePrefix
      );
    if (
      isVerbBase &&
      userBlankFr === baseNorm &&
      !expectedBlanks.includes(baseNorm) &&
      !expectedUsesNonFiniteForm &&
      !beforeEndsWithInfAux
    ) {
      return {
        en: "Conjugate the verb instead of leaving it in the infinitive.",
        pt: "Conjugue o verbo em vez de deixá-lo no infinitivo.",
      };
    }

    const reflRe = /^(me |te |se |nous |vous |m'|t'|s')(.+)$/u;
    const strictExtraReflRe = /^(se |s'|me |te |m'|t')(.+)$/u;
    const uReflMatch = reflRe.exec(userBlankFr);
    const uStrictExtraReflMatch = strictExtraReflRe.exec(userBlankFr);
    const beforeRawClause = (beforeTrimmed.split(/[.!?;:,]/).pop() ?? "")
      .toLowerCase()
      .replace(/[’‘`]/g, "'");
    const beforeClauseForSubj = (
      beforeRawClause
        .split(
          /(?:^|[^\p{L}])(?:que|quand|lorsque|puisque|quoique|comme|mais|car|donc|sinon|pourtant|cependant|si|dont|où|et|ou|ni|pourquoi|comment|combien|quel|quelle|quels|quelles|lequel|laquelle|lesquels|lesquelles|auquel|auxquels|auxquelles|duquel|desquels|desquelles)(?=$|[^\p{L}])|(?:^|[^\p{L}])(?:lors|puis|quoi)?qu'/iu
        )
        .pop() ?? ""
    ).replace(
      /(?:^|[^\p{L}])(?:(?:chez|avec|pour|sans|par|contre|vers|sur|sous|dans|devant|derrière|entre|parmi|envers|malgré|selon|de|à)\s+(?:moi|toi|lui|elle|nous|vous|eux|elles|ça|cela)|d'(?:elle|eux|elles))(?=$|[^\p{L}])/giu,
      " "
    );
    const beforeClauseTrimmed = beforeClauseForSubj.trim();
    const beforeHasCliticObj =
      /(?:^|[^\p{L}])(?:(?:je|tu|il|elle|on|nous|vous|ils|elles|qui)(?:\s+(?:ne|(?:n')?(?:allais|allait|allions|alliez|allaient|irai|iras|ira|irons|irez|iront|(?:ai|as|a|avons|avez|ont|avais|avait|avions|aviez|avaient|aurai|auras|aura|aurons|aurez|auront|aurais|aurait|aurions|auriez|auraient)(?:\s+(?:pas|plus|jamais))*\s+(?:pu|dû|voulu))|vais|vas|va|allons|allez|vont|peux|peut|pouvons|pouvez|peuvent|pouvais|pouvait|pouvions|pouviez|pouvaient|pourrai|pourras|pourra|pourrons|pourrez|pourront|pourrais|pourrait|pourrions|pourriez|pourraient|dois|doit|devons|devez|doivent|devais|devait|devions|deviez|devaient|devrai|devras|devra|devrons|devrez|devront|devrais|devrait|devrions|devriez|devraient|veux|veut|voulons|voulez|veulent|voulais|voulait|voulions|vouliez|voulaient|voudrai|voudras|voudra|voudrons|voudrez|voudront|voudrais|voudrait|voudrions|voudriez|voudraient|pas|plus|jamais))*\s+|j'(?:allais|irai|(?:ai|avais|aurai|aurais)(?:\s+(?:pas|plus|jamais))*\s+(?:pu|dû|voulu))(?:\s+(?:pas|plus|jamais))*\s+)(?:(?:me|te|lui|nous|vous|leur|le|la|les)\s+|(?:m|t|l)')/iu.test(
        beforeClauseTrimmed
      );
    const beforeEndsWithAnyInfPrep =
      /(?:^|[^\p{L}])(?:de|d'|à|pour|sans)(?:\s+ne\s+(?:pas|plus|jamais|rien))?$/iu.test(
        beforeClauseTrimmed
      );
    const beforeEndsWithObjControlPrep =
      /(?:^|[^\p{L}])(?:de|d'|à)(?:\s+ne\s+(?:pas|plus|jamais|rien))?$/iu.test(
        beforeClauseTrimmed
      ) &&
      !/(?:^|[^\p{L}])(?:avant|afin|au\s+lieu|loin|près|faute)\s+(?:de|d')(?:\s+ne\s+(?:pas|plus|jamais|rien))?$/iu.test(
        beforeClauseTrimmed
      );
    const beforeEndsWithSubjectControlPromettre =
      /(?:^|[^\p{L}])prom\p{L}*(?:\s+(?:pas|plus|jamais|rien))?\s+(?:de|d')(?:\s+ne\s+(?:pas|plus|jamais|rien))?$/iu.test(
        beforeClauseTrimmed
      );
    const beforeGovernsObjInf =
      (beforeEndsWithObjControlPrep &&
        ((beforeHasCliticObj && !beforeEndsWithSubjectControlPromettre) ||
          /(?:^|[^\p{L}])(?:demand\p{L}*|di[st]\p{L}*|conseill\p{L}*|ordonn\p{L}*|propos\p{L}*|permet\p{L}*|permis|interdi\p{L}*|sugg[éeè]r\p{L}*|command\p{L}*|recommand\p{L}*|impos\p{L}*|enseign\p{L}*)\s+(?:à|au|aux)\s+\p{L}+(?:[\s'-]\p{L}+){0,2}\s+(?:de|d'|à)(?:\s+ne\s+(?:pas|plus|jamais|rien))?$/iu.test(
            beforeClauseTrimmed
          ) ||
          /(?:^|[^\p{L}])(?:pri\p{L}*|convain\p{L}*|persuad\p{L}*|empêch\p{L}*|suppli\p{L}*|for[cç]\p{L}*|oblig\p{L}*|invit\p{L}*|encourag\p{L}*|aid\p{L}*|autoris\p{L}*|incit\p{L}*|pouss\p{L}*|am[eè]n\p{L}*)\s+\p{L}+(?:[\s'-]\p{L}+){0,2}\s+(?:de|d'|à)(?:\s+ne\s+(?:pas|plus|jamais|rien))?$/iu.test(
            beforeClauseTrimmed
          ))) ||
      (!beforeEndsWithAnyInfPrep &&
        ((beforeHasCliticObj &&
          /(?:^|[^\p{L}])(?:laiss\p{L}*|fais\p{L}*|fait\p{L}*|fer\p{L}*|fass\p{L}*|voi\p{L}*|voy\p{L}*|verr\p{L}*|vue?s?|entend\p{L}*|regard\p{L}*|écout\p{L}*|sen[st]\p{L}*|sent\p{L}*)(?:\s+(?:ne\s+)?(?:pas|plus|jamais|rien))?$/iu.test(
            beforeClauseTrimmed
          )) ||
          /(?:^|[^\p{L}])(?:laiss\p{L}*|fais\p{L}*|fait\p{L}*|fer\p{L}*|fass\p{L}*|voi\p{L}*|voy\p{L}*|verr\p{L}*|vue?s?|entend\p{L}*|regard\p{L}*|écout\p{L}*|sen[st]\p{L}*|sent\p{L}*)\s+\p{L}+(?:[\s'-]\p{L}+){0,2}(?:\s+(?:ne\s+)?(?:pas|plus|jamais|rien))?$/iu.test(
            beforeClauseTrimmed
          )));
    const beforeClauseForSubjMatch = beforeClauseForSubj.replace(
      /((?:^|[^\p{L}])(?:(?:je|tu)(?:\s+(?:ne|(?:n')?(?:allais|irai|iras|(?:ai|as|avais|aurai|auras|aurais)(?:\s+(?:pas|plus|jamais))*\s+(?:pu|dû|voulu))|vais|vas|peux|pouvais|pourrai|pourras|pourrais|dois|devais|devrai|devras|devrais|veux|voulais|voudrai|voudras|voudrais|pas|plus|jamais))*|j'(?:allais|irai|(?:ai|avais|aurai|aurais)(?:\s+(?:pas|plus|jamais))*\s+(?:pu|dû|voulu))(?:\s+(?:pas|plus|jamais))*))\s+(?:nous|vous)(?=\s+\p{L})/giu,
      "$1 "
    );
    const beforeSubjMatches = Array.from(
      beforeClauseForSubjMatch.matchAll(
        /(?:^|[^\p{L}])(je|tu|il|elle|on|nous|vous|ils|elles|ça|cela|qui)(?=$|[^\p{L}])|(?:^|[^\p{L}])(j)'/giu
      )
    ).filter((m) => {
      const tok = (m[1] ?? m[2] ?? "").toLowerCase();
      if (tok !== "ça" && tok !== "cela") return true;
      return !/\p{L}/u.test(beforeClauseForSubjMatch.slice(0, m.index ?? 0));
    });
    const lastBeforeSubj = (
      beforeSubjMatches[beforeSubjMatches.length - 1]?.[1] ??
      beforeSubjMatches[beforeSubjMatches.length - 1]?.[2] ??
      ""
    ).toLowerCase();
    const extraPronMatchesSubj = (pron: string): boolean => {
      if (pron === "me" || pron === "m'") {
        return (!beforePrefix && !lastBeforeSubj) || lastBeforeSubj === "je" || lastBeforeSubj === "j";
      }
      if (pron === "te" || pron === "t'") {
        return (!beforePrefix && !lastBeforeSubj) || lastBeforeSubj === "tu";
      }
      return (
        lastBeforeSubj !== "je" &&
        lastBeforeSubj !== "j" &&
        lastBeforeSubj !== "tu" &&
        lastBeforeSubj !== "nous" &&
        lastBeforeSubj !== "vous"
      );
    };
    for (const exp of expectedBlanks) {
      const eReflMatch = reflRe.exec(exp);
      if (
        isReflexiveBase &&
        eReflMatch &&
        !uReflMatch &&
        stripDiacritics(userBlankFr) === stripDiacritics(eReflMatch[2])
      ) {
        const refl = eReflMatch[1].trim();
        return {
          en: `Include the reflexive pronoun (${refl}) with this verb.`,
          pt: `Inclua o pronome reflexivo (${refl}) com este verbo.`,
        };
      }
      const extraPron = uStrictExtraReflMatch?.[1].trim() ?? "";
      const isObjPronBeforeInf =
        (extraPron === "me" || extraPron === "m'" || extraPron === "te" || extraPron === "t'") &&
        stripDiacritics(exp) === stripDiacritics(bareInf) &&
        beforeGovernsObjInf;
      if (
        isVerbBase &&
        !isReflexiveBase &&
        uStrictExtraReflMatch &&
        !eReflMatch &&
        extraPron !== beforeLastWord &&
        !isObjPronBeforeInf &&
        extraPronMatchesSubj(extraPron) &&
        stripDiacritics(uStrictExtraReflMatch[2]) === stripDiacritics(exp)
      ) {
        return {
          en: "This verb does not take a reflexive pronoun here.",
          pt: "Este verbo não leva pronome reflexivo aqui.",
        };
      }
    }

    const etreAuxRe =
      /^(?:suis|es|est|sommes|êtes|etes|sont|étais|etais|était|etait|étions|etions|étiez|etiez|étaient|etaient|serai|seras|sera|serons|serez|seront|serais|serait|serions|seriez|seraient|sois|soit|soyons|soyez|soient)$/;
    const avoirAuxRe =
      /^(?:ai|as|a|avons|avez|ont|avais|avait|avions|aviez|avaient|aurai|auras|aura|aurons|aurez|auront|aurais|aurait|aurions|auriez|auraient|aie|aies|ait|ayons|ayez|aient)$/;
    const nonParticipleWords = new Set([
      "froid",
      "chaud",
      "faim",
      "soif",
      "peur",
      "raison",
      "tort",
      "besoin",
      "envie",
      "mal",
      "content",
      "contente",
      "contents",
      "contentes",
      "prêt",
      "prête",
      "prêts",
      "prêtes",
      "triste",
      "tristes",
      "heureux",
      "heureuse",
      "heureuses",
      "fatigué",
      "fatiguée",
      "fatigués",
      "fatiguées",
    ]);
    const splitCompound = (phrase: string): { aux: string; pp: string } | null => {
      const body = phrase.replace(reflRe, "$2").trim();
      const parts = body.split(" ");
      if (parts.length !== 2) return null;
      return { aux: parts[0], pp: parts[1] };
    };
    const isStemSParticiple = (pp: string): boolean =>
      /^(?:(?:ad|com|compro|dé|de|é|e|entre|o|per|pro|re|réad|read|réé|ree|retrans|sou|trans)?mis|(?:ap|com|désap|desap|entre|é|e|mé|me|re|réap|reap|sur)?pris|r?assis|(?:ac|con|en|re|recon)?quis|(?:é|e|en|for)?clos|(?:in|oc|re|per)clus)$/.test(
        pp
      );
    const ppMatchesUpToAgreement = (userPp: string, expectedPp: string): boolean => {
      if (userPp.length < 2 || expectedPp.length < 2) return false;
      // Stem-s participles (mis/pris/compris/assis/acquis/clos/inclus): only +e/+es
      // are valid agreement variants; dropping the stem -s (mi/pri/mie/prie) is a spelling error.
      if (isStemSParticiple(expectedPp)) {
        return userPp === `${expectedPp}e` || userPp === `${expectedPp}es`;
      }
      if (isStemSParticiple(userPp)) {
        return expectedPp === `${userPp}e` || expectedPp === `${userPp}es`;
      }
      const aNorm = userPp.replace(/(?:es|e|s)$/, "");
      const bNorm = expectedPp.replace(/(?:es|e|s)$/, "");
      return (
        (aNorm.length >= 2 && aNorm === bNorm) ||
        `${userPp}e` === expectedPp ||
        `${userPp}s` === expectedPp ||
        `${userPp}es` === expectedPp ||
        `${expectedPp}e` === userPp ||
        `${expectedPp}s` === userPp ||
        `${expectedPp}es` === userPp
      );
    };
    const uComp = isVerbBase ? splitCompound(userBlankFr) : null;
    if (uComp && !nonParticipleWords.has(uComp.pp)) {
      for (const exp of expectedBlanks) {
        const eComp = splitCompound(exp);
        if (!eComp || nonParticipleWords.has(eComp.pp)) continue;
        // When the target verb itself is être or avoir, only treat it as a compound tense
        // if the expected answer actually uses its past participle (été / eu(e)(s)) with avoir.
        if (baseNorm === "être" && !(eComp.pp === "été" && avoirAuxRe.test(eComp.aux))) {
          continue;
        }
        if (
          baseNorm === "avoir" &&
          !(/^eue?s?$/.test(eComp.pp) && avoirAuxRe.test(eComp.aux))
        ) {
          continue;
        }
        if (
          uComp.pp === eComp.pp ||
          stripDiacritics(uComp.pp) === stripDiacritics(eComp.pp) ||
          ppMatchesUpToAgreement(uComp.pp, eComp.pp) ||
          ppMatchesUpToAgreement(stripDiacritics(uComp.pp), stripDiacritics(eComp.pp))
        ) {
          if (etreAuxRe.test(eComp.aux) && avoirAuxRe.test(uComp.aux)) {
            return {
              en: "Use être as the auxiliary verb here, not avoir.",
              pt: "Use être como auxiliar aqui, e não avoir.",
            };
          }
          if (avoirAuxRe.test(eComp.aux) && etreAuxRe.test(uComp.aux)) {
            return {
              en: "Use avoir as the auxiliary verb here, not être.",
              pt: "Use avoir como auxiliar aqui, e não être.",
            };
          }
        }
        if (
          uComp.aux === eComp.aux &&
          (etreAuxRe.test(eComp.aux) || avoirAuxRe.test(eComp.aux)) &&
          uComp.pp !== eComp.pp &&
          ppMatchesUpToAgreement(uComp.pp, eComp.pp)
        ) {
          return {
            en: `Check the past participle agreement (${eComp.pp} instead of ${uComp.pp}).`,
            pt: `Confira a concordância do particípio passado (${eComp.pp} em vez de ${uComp.pp}).`,
          };
        }
      }
    }

    return undefined;
  };

  const frMistakeHint = diagnoseFrMistake();
  return frMistakeHint ? { passed: false, mistakeHint: frMistakeHint } : { passed: false };
}

/**
 * Conservative local exact-match short-circuit for Transform and Produce cards.
 * - FR: case-insensitive, smart-apostrophe and punctuation tolerant, strict on accents.
 * - JP: strips punctuation and whitespace and checks exact character match.
 * Non-matches fall through to /api/ai/evaluate so valid alternative phrasings still pass.
 */
export function matchesSampleAnswerExactly(params: {
  userInput: string;
  sampleAnswer: string;
  language: Language;
}): boolean {
  const cleaned = params.userInput.trim();
  const sample = params.sampleAnswer.trim();
  if (!cleaned || !sample) return false;

  if (params.language === "FR") {
    return (
      normalizeFrench(cleaned).normalize("NFC") ===
      normalizeFrench(sample).normalize("NFC")
    );
  }

  const normInput = normalizeJapanese(cleaned);
  const normSample = normalizeJapanese(sample);
  if (!normInput || !normSample) return false;
  return normInput === normSample;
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

export const FORMATION_DRILL_ROUND_SIZE = 5;

function shuffleIndices(indices: number[], rng: () => number): number[] {
  const arr = [...indices];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

const JP_GROUP2_RE =
  /(食べる|食べま|見る|見ま|起きる|起きま|寝る|寝ま|止める|止めま|ほめる|ほめま|教える|教えま|開ける|開けま|閉める|閉めま|借りる|借りま|(?:^|[\s・])(?:いる|いま)|覚える|覚えま|忘れる|忘れま|考える|考えま|調べる|調べま|答える|答えま|捨てる|捨てま|変える|変えま|届ける|届けま|続ける|続けま|出かける|出かけま|晴れる|晴れま|遅れる|遅れま|育てる|育てま|掛ける|掛けま|決める|決めま|迎える|迎えま|集める|集めま|降りる|降りま|浴びる|浴びま|着る|着ま|過ぎる|過ぎま)/;

const JP_ADJ_RE =
  /^(高い|安い|いい|広い|暖かい|おいしい|細かい|忙しい|うれしい|長い|重い|大きい|静か|きれい|有名|複雑|雨|医者|休み(?![まみむめも])|火事|健康)/;

export type JpVerbDrillGroup = "kuru" | "suru" | "group2" | "group1";

export function classifyJpVerbDrillItem(item: {
  prompt?: string;
  hint?: string;
}): JpVerbDrillGroup | null {
  const prompt = item.prompt ?? "";
  const hint = item.hint ?? "";
  if (!prompt || prompt.includes("___") || JP_ADJ_RE.test(prompt)) return null;
  const head = prompt.split(/[→(]/)[0].trim();
  if (/(?:です|(?<!ません)でした|じゃない|ではない)$/.test(head)) return null;
  if (/^(?:来[るま]|くる|きま|.+来[るま])/.test(head)) return "kuru";
  if (/^(?:する|しま|.+[を\s](?:する|しま)|[\u4E00-\u9FFF\u30A1-\u30FF]{2,}(?:する|しま))/.test(head)) {
    return "suru";
  }
  if (/group\s*2|ichidan/i.test(hint) || JP_GROUP2_RE.test(head)) return "group2";
  if (/(?:ます|ません|ました|ませんでした|[うくぐすつぬぶむる])$/.test(head)) {
    return "group1";
  }
  return null;
}

const FR_IRREGULAR_VERBS = new Set([
  "être",
  "avoir",
  "aller",
  "faire",
  "venir",
  "pouvoir",
  "vouloir",
  "devoir",
  "savoir",
  "voir",
  "prendre",
  "comprendre",
  "boire",
  "lire",
  "écrire",
  "partir",
  "courir",
  "falloir",
  "naître",
  "tenir",
  "recevoir",
  "disparaître",
  "obtenir",
  "atteindre",
]);

const FR_REGULAR_IR_RE_VERBS = new Set([
  "finir",
  "choisir",
  "réussir",
  "agir",
  "grandir",
  "réfléchir",
  "remplir",
  "attendre",
  "vendre",
  "répondre",
  "entendre",
  "perdre",
  "descendre",
]);

export type FrVerbRegularity = "regular" | "irregular";

export function classifyFrVerbDrillItem(item: {
  prompt?: string;
  hint?: string;
}): FrVerbRegularity | null {
  const prompt = (item.prompt ?? "").trim();
  const hint = item.hint ?? "";
  if (!prompt) return null;
  const match = prompt.match(/^(?:(?:se\s+|s['’])?([a-zàâäéèêëîïôöùûüç]+))\s*\(/i);
  if (!match) return null;
  const verb = match[1].toLowerCase();
  if (FR_IRREGULAR_VERBS.has(verb) || /irregular/i.test(hint) || /irregular/i.test(prompt)) {
    return "irregular";
  }
  if (verb.endsWith("er") || FR_REGULAR_IR_RE_VERBS.has(verb)) {
    return "regular";
  }
  return null;
}

function pickFromBucket(
  bucket: number[],
  seenSet: Set<number>,
  chosenSet: Set<number>,
  rng: () => number
): number | null {
  const available = bucket.filter((i) => !chosenSet.has(i));
  if (available.length === 0) return null;
  const unseenAvailable = available.filter((i) => !seenSet.has(i));
  const source = unseenAvailable.length > 0 ? unseenAvailable : available;
  return shuffleIndices(source, rng)[0];
}

/**
 * Draw a shuffled round of `count` items from `pool`, prioritizing items not yet
 * seen in recent rounds so hitting "Try new ones" cycles through the full pool
 * without repeating items prematurely.
 *
 * When `options.language` is provided:
 * - JP verb conjugation pools guarantee 来る/くる, する, Group 2, and Group 1 in every round.
 * - FR verb conjugation pools guarantee a mix of regular and irregular verbs in every round.
 */
export function drawDrillRound<T>(
  pool: T[],
  count: number = FORMATION_DRILL_ROUND_SIZE,
  seenIndices: number[] = [],
  rng: () => number = Math.random,
  options?: { language?: Language }
): { round: T[]; nextSeenIndices: number[] } {
  if (pool.length === 0) return { round: [], nextSeenIndices: [] };
  const targetSize = Math.min(count, pool.length);
  const seenSet = new Set(seenIndices.filter((i) => i >= 0 && i < pool.length));
  const unseen = pool.map((_, i) => i).filter((i) => !seenSet.has(i));

  const language = options?.language;
  if (language && targetSize >= 4) {
    const chosen: number[] = [];
    const chosenSet = new Set<number>();

    const addPick = (idx: number | null) => {
      if (idx !== null && !chosenSet.has(idx) && chosen.length < targetSize) {
        chosen.push(idx);
        chosenSet.add(idx);
      }
    };

    if (language === "JP") {
      const buckets: Record<JpVerbDrillGroup, number[]> = {
        kuru: [],
        suru: [],
        group2: [],
        group1: [],
      };
      pool.forEach((raw, idx) => {
        const group = classifyJpVerbDrillItem(raw as { prompt?: string; hint?: string });
        if (group) buckets[group].push(idx);
      });
      const hasGroup3 = buckets.kuru.length > 0 || buckets.suru.length > 0;
      const hasRegularGroup = buckets.group1.length > 0 || buckets.group2.length > 0;

      if (hasGroup3 && hasRegularGroup) {
        addPick(pickFromBucket(buckets.kuru, seenSet, chosenSet, rng));
        addPick(pickFromBucket(buckets.suru, seenSet, chosenSet, rng));
        addPick(pickFromBucket(buckets.group2, seenSet, chosenSet, rng));
        addPick(pickFromBucket(buckets.group1, seenSet, chosenSet, rng));
      }
    } else if (language === "FR") {
      const regular: number[] = [];
      const irregular: number[] = [];
      pool.forEach((raw, idx) => {
        const cls = classifyFrVerbDrillItem(raw as { prompt?: string; hint?: string });
        if (cls === "regular") regular.push(idx);
        else if (cls === "irregular") irregular.push(idx);
      });

      if (regular.length > 0 && irregular.length > 0) {
        const regQuota = Math.min(2, regular.length);
        const irrQuota = Math.min(2, irregular.length);
        for (let k = 0; k < regQuota; k++) {
          addPick(pickFromBucket(regular, seenSet, chosenSet, rng));
        }
        for (let k = 0; k < irrQuota; k++) {
          addPick(pickFromBucket(irregular, seenSet, chosenSet, rng));
        }
      }
    }

    if (chosen.length > 0) {
      const remainingUnseen = shuffleIndices(
        unseen.filter((i) => !chosenSet.has(i)),
        rng
      );
      for (const idx of remainingUnseen) {
        if (chosen.length >= targetSize) break;
        addPick(idx);
      }
      if (chosen.length < targetSize) {
        const remainingAll = shuffleIndices(
          pool.map((_, i) => i).filter((i) => !chosenSet.has(i)),
          rng
        );
        for (const idx of remainingAll) {
          if (chosen.length >= targetSize) break;
          addPick(idx);
        }
      }

      const shuffledRound = shuffleIndices(chosen, rng);
      const merged = Array.from(new Set([...seenSet, ...shuffledRound]));
      const nextSeen = merged.length >= pool.length ? [] : merged;
      return {
        round: shuffledRound.map((i) => pool[i]),
        nextSeenIndices: nextSeen,
      };
    }
  }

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
