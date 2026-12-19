import { segmentJpPlainTappableWords } from "@/lib/reading-helpers";
import type { Language } from "@/types/nook";

const INLINE_RUBY_RE = /([\u4e00-\u9fff々]+)(\[[^\]\s]{1,24}\])/g;

export interface ChatWordSegment {
  text: string;
  isWord: boolean;
}

export function stripInlineFurigana(text: string): string {
  return text.replace(/\[[^\]\s]{1,24}\]/g, "");
}

/**
 * Expand inline furigana markers (`辛[つら]い`, `開[あ]く`, `十[じゅっ]分[ぷん]`, `人[ひと]気[け]`)
 * into a full kana reading hint when every kanji in the segment is annotated.
 */
export function extractInlineFuriganaReading(segText: string): string | undefined {
  const trimmed = segText.trim();
  if (!/[\u4e00-\u9fff々]+\[[^\]\s]{1,24}\]/.test(trimmed)) return undefined;
  const expanded = trimmed.replace(/([\u4e00-\u9fff々]+)\[([^\]\s]{1,24})\]/g, "$2");
  return expanded && !/[\u4e00-\u9fff々]/.test(expanded) ? expanded : undefined;
}

function segmentPlainText(
  plain: string,
  language: Language
): Array<{ start: number; end: number; isWord: boolean }> {
  if (typeof Intl !== "undefined" && "Segmenter" in Intl) {
    try {
      const seg = new Intl.Segmenter(language === "JP" ? "ja" : "fr", {
        granularity: "word",
      });
      const out: Array<{ start: number; end: number; isWord: boolean }> = [];
      for (const part of seg.segment(plain)) {
        const isPureNumber = /^[0-9０-９]+$/.test(part.segment);
        out.push({
          start: part.index,
          end: part.index + part.segment.length,
          isWord: Boolean(part.isWordLike) && !isPureNumber,
        });
      }
      return out;
    } catch {
      // Fallback below
    }
  }

  const regex =
    language === "JP"
      ? /([\u4e00-\u9fff々]+|[\u3040-\u309f]+|[\u30a0-\u30ffー]+)/g
      : /([A-Za-zÀ-ÿœŒæÆ'-]+)/g;
  const out: Array<{ start: number; end: number; isWord: boolean }> = [];
  let last = 0;
  for (const m of plain.matchAll(regex)) {
    const idx = m.index ?? 0;
    if (idx > last) {
      out.push({ start: last, end: idx, isWord: false });
    }
    out.push({ start: idx, end: idx + m[0].length, isWord: true });
    last = idx + m[0].length;
  }
  if (last < plain.length) {
    out.push({ start: last, end: plain.length, isWord: false });
  }
  return out;
}

/**
 * Intl.Segmenter("fr") breaks on hyphens, so rejoin touching word + "-" + word runs
 * (peut-être, grand-mère, penses-tu, a-t-il) into one tappable word like the reader does.
 */
function mergeFrHyphenatedWords(
  segs: Array<{ start: number; end: number; isWord: boolean }>,
  text: string
): Array<{ start: number; end: number; isWord: boolean }> {
  const out: Array<{ start: number; end: number; isWord: boolean }> = [];
  for (let i = 0; i < segs.length; i += 1) {
    const seg = segs[i];
    if (!seg.isWord) {
      out.push(seg);
      continue;
    }
    let end = seg.end;
    while (i + 2 < segs.length) {
      const hyphen = segs[i + 1];
      const next = segs[i + 2];
      const isHyphen = /^[-\u2010\u2011]$/.test(text.slice(hyphen.start, hyphen.end));
      if (!isHyphen || hyphen.start !== end || !next.isWord || next.start !== hyphen.end) break;
      end = next.end;
      i += 2;
    }
    out.push({ start: seg.start, end, isWord: true });
  }
  return out;
}

/**
 * Japanese chat segmentation that reuses the reader's tappable-word merging (so ICU
 * fragments like 食|べ|て or くだ|さい become 食べて / non-tappable boilerplate), while
 * keeping the raw segmenter boundaries for the non-word gaps between tappable words.
 */
function segmentJpPlainChatText(
  plain: string
): Array<{ start: number; end: number; isWord: boolean }> {
  const rawSegs = segmentPlainText(plain, "JP");
  const rawBounds = rawSegs.map((seg) => seg.end);
  const spans = segmentJpPlainTappableWords(plain);
  const out: Array<{ start: number; end: number; isWord: boolean }> = [];
  const pushGap = (from: number, to: number) => {
    let start = from;
    for (const bound of rawBounds) {
      if (bound <= start) continue;
      if (bound >= to) break;
      out.push({ start, end: bound, isWord: false });
      start = bound;
    }
    if (start < to) out.push({ start, end: to, isWord: false });
  };
  let pos = 0;
  for (const span of spans) {
    if (span.start < pos || span.end <= span.start || span.end > plain.length) continue;
    if (span.start > pos) pushGap(pos, span.start);
    out.push({
      start: span.start,
      end: span.end,
      isWord: !/^[0-9０-９]+$/.test(plain.slice(span.start, span.end)),
    });
    pos = span.end;
  }
  if (pos < plain.length) pushGap(pos, plain.length);
  return out;
}

/**
 * Segment assistant chat messages into individual tappable words while keeping
 * Japanese inline furigana tokens (`漢字[かんじ]`) intact and aligned to word
 * boundaries (never swallowing unrelated following hiragana/particles).
 */
export function segmentChatWords(text: string, language: Language): ChatWordSegment[] {
  if (!text) return [];
  if (language === "JP" && /[\u4e00-\u9fff々]+\[[^\]\s]{1,24}\]/.test(text)) {
    const units: Array<{ plainStart: number; plainEnd: number; raw: string }> = [];
    let plain = "";
    let last = 0;
    for (const m of text.matchAll(INLINE_RUBY_RE)) {
      const idx = m.index ?? 0;
      for (let i = last; i < idx; i += 1) {
        units.push({ plainStart: plain.length, plainEnd: plain.length + 1, raw: text[i] });
        plain += text[i];
      }
      const base = m[1];
      units.push({
        plainStart: plain.length,
        plainEnd: plain.length + base.length,
        raw: m[0],
      });
      plain += base;
      last = idx + m[0].length;
    }
    for (let i = last; i < text.length; i += 1) {
      units.push({ plainStart: plain.length, plainEnd: plain.length + 1, raw: text[i] });
      plain += text[i];
    }

    const rawSegs = segmentJpPlainChatText(plain);
    const out: ChatWordSegment[] = [];
    let uIdx = 0;
    let sIdx = 0;
    while (sIdx < rawSegs.length) {
      let segEnd = rawSegs[sIdx].end;
      let isWord = rawSegs[sIdx].isWord;
      let rawChunk = "";
      while (uIdx < units.length && units[uIdx].plainStart < segEnd) {
        rawChunk += units[uIdx].raw;
        if (units[uIdx].plainEnd > segEnd) {
          segEnd = units[uIdx].plainEnd;
          isWord = true;
          for (let k = sIdx + 1; k < rawSegs.length; k += 1) {
            const candidate = rawSegs[k];
            if (candidate.start >= segEnd) break;
            if (candidate.isWord && candidate.end > segEnd) {
              segEnd = candidate.end;
            }
          }
        }
        uIdx += 1;
      }
      while (sIdx < rawSegs.length && rawSegs[sIdx].end <= segEnd) {
        sIdx += 1;
      }
      if (rawChunk) {
        out.push({ text: rawChunk, isWord });
      }
    }
    return out;
  }

  const clean = language === "JP" ? stripInlineFurigana(text) : text;
  const plainSegs =
    language === "JP"
      ? segmentJpPlainChatText(clean)
      : mergeFrHyphenatedWords(segmentPlainText(clean, language), clean);
  return plainSegs.map((seg) => ({
    text: clean.slice(seg.start, seg.end),
    isWord: seg.isWord,
  }));
}
