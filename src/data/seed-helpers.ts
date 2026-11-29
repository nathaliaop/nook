import type { ReadingSegment } from "@/types/nook";

const RUBY_TOKEN_RE = /([\u4e00-\u9faf\u3005]+)\[([^\]]+)\]/g;
const KANJI_CHAR_RE = /[\u4e00-\u9faf]/g;

/**
 * Parse inline ruby markup like `"昨日[きのう]の夕方[ゆうがた]、雨[あめ]が降[ふ]りました。"`
 * into `ReadingSegment[]` for `ReadingPayload`.
 */
export function parseRubySegments(annotated: string): ReadingSegment[] {
  const segments: ReadingSegment[] = [];
  let lastIndex = 0;

  for (const match of annotated.matchAll(RUBY_TOKEN_RE)) {
    const idx = match.index ?? 0;
    if (idx > lastIndex) {
      segments.push({ text: annotated.slice(lastIndex, idx) });
    }
    segments.push({ kanji: match[1], furigana: match[2] });
    lastIndex = idx + match[0].length;
  }

  if (lastIndex < annotated.length) {
    segments.push({ text: annotated.slice(lastIndex) });
  }

  return segments;
}

/**
 * Extract unique CJK kanji characters from a Japanese string (or inline ruby string).
 */
export function extractKanjiList(text: string): string[] {
  const plain = text.replace(RUBY_TOKEN_RE, "$1");
  const matches = plain.match(KANJI_CHAR_RE);
  return matches ? Array.from(new Set(matches)) : [];
}
