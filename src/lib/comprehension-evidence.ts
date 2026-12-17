import { stripInlineRuby } from "@/lib/reading-progress";
import type { Language } from "@/types/nook";

export type ExplanationSegment =
  | { type: "text"; text: string }
  | { type: "clue"; display: string; phrase: string };

export interface EvidenceMatch {
  paragraphIndex: number;
  /** Inclusive start offset in plain (ruby-stripped) paragraph text, or -1 for paragraph-level fallback */
  start: number;
  /** Exclusive end offset in plain (ruby-stripped) paragraph text, or -1 for paragraph-level fallback */
  end: number;
}

const CLUE_QUOTE_RE = /(「([^」]+)」|«([^»]+)»|“([^”]+)”)/g;

/**
 * Split a comprehension explanation into plain prose segments and clickable
 * quoted clue chips (`「...」` in JP, `« ... »` in FR, or `“...”` fallback).
 */
export function splitExplanationClues(explanation: string): ExplanationSegment[] {
  if (!explanation) return [];
  const parts: ExplanationSegment[] = [];
  CLUE_QUOTE_RE.lastIndex = 0;
  let lastIdx = 0;
  let match: RegExpExecArray | null;

  while ((match = CLUE_QUOTE_RE.exec(explanation)) !== null) {
    if (match.index > lastIdx) {
      parts.push({ type: "text", text: explanation.slice(lastIdx, match.index) });
    }
    const rawDisplay = match[1];
    const inner = (match[2] ?? match[3] ?? match[4] ?? "").trim();
    if (inner.length >= 2) {
      parts.push({ type: "clue", display: rawDisplay, phrase: inner });
    } else {
      parts.push({ type: "text", text: rawDisplay });
    }
    lastIdx = match.index + match[0].length;
  }

  if (lastIdx < explanation.length) {
    parts.push({ type: "text", text: explanation.slice(lastIdx) });
  }

  return parts;
}

function normalizeWithIndexMap(
  text: string,
  language: Language
): { norm: string; map: number[] } {
  let norm = "";
  const map: number[] = [];
  let prevSpace = false;

  for (let i = 0; i < text.length; i++) {
    let ch = text[i];
    if (ch === "’" || ch === "‘" || ch === "`") ch = "'";
    if (ch === "　" || ch === "\u00a0" || ch === "\u202f" || ch === "\t" || ch === "\n" || ch === "\r") ch = " ";

    if (language === "JP") {
      // Ignore spaces and sentence punctuation in normalized JP matching
      if (/[\s、。,.!?！？「」『』()（）…]/.test(ch)) continue;
      norm += ch;
      map.push(i);
    } else {
      if (ch === " ") {
        if (!prevSpace && norm.length > 0) {
          norm += " ";
          map.push(i);
          prevSpace = true;
        }
        continue;
      }
      if (/[.,!?:;«»"()…]/.test(ch)) continue;
      prevSpace = false;
      norm += ch.toLowerCase();
      map.push(i);
    }
  }

  if (norm.endsWith(" ")) {
    norm = norm.slice(0, -1);
    map.pop();
  }

  return { norm, map };
}

function extractPhraseChunks(phrase: string): string[] {
  const cleaned = stripInlineRuby(phrase)
    .replace(/^[.…\s]+|[.…\s]+$/g, "")
    .trim();
  if (!cleaned) return [];
  // Split around internal ellipses ("... / …") so partial quotes still match their main clause
  const chunks = cleaned
    .split(/\s*(?:\.{3}|…)\s*/)
    .map((c) => c.trim())
    .filter(Boolean);
  return chunks.length > 0 ? chunks : [cleaned];
}

function findNormalizedSpan(
  plain: string,
  needle: string,
  language: Language
): { start: number; end: number } | null {
  const target = normalizeWithIndexMap(plain, language);
  const query = normalizeWithIndexMap(needle, language);
  if (!query.norm) return null;
  const idx = target.norm.indexOf(query.norm);
  if (idx === -1) return null;
  const start = target.map[idx];
  const end = target.map[idx + query.norm.length - 1] + 1;
  return { start, end };
}

/**
 * Locate the exact character range (in plain, ruby-stripped text) of a quoted
 * comprehension clue inside a chapter's paragraphs. Falls back gracefully to
 * matching the longest contiguous clause or highest-overlap paragraph.
 */
export function findClueMatchInParagraphs(
  paragraphs: Array<{ text: string }>,
  phrase: string,
  language: Language
): EvidenceMatch | null {
  if (paragraphs.length === 0 || !phrase.trim()) return null;

  const plainParagraphs = paragraphs.map((p) => stripInlineRuby(p.text));
  const chunks = extractPhraseChunks(phrase);
  if (chunks.length === 0) return null;

  // 1. Direct exact / normalized match on full cleaned phrase
  const fullPhrase = chunks.join(language === "FR" ? " " : "");
  for (let pIdx = 0; pIdx < plainParagraphs.length; pIdx++) {
    const span = findNormalizedSpan(plainParagraphs[pIdx], fullPhrase, language);
    if (span) return { paragraphIndex: pIdx, ...span };
  }

  // 2. Multi-part ellipsis quote: span from first chunk to last chunk inside same paragraph
  if (chunks.length >= 2) {
    for (let pIdx = 0; pIdx < plainParagraphs.length; pIdx++) {
      const first = findNormalizedSpan(plainParagraphs[pIdx], chunks[0], language);
      if (!first) continue;
      const tail = findNormalizedSpan(
        plainParagraphs[pIdx].slice(first.end),
        chunks[chunks.length - 1],
        language
      );
      if (tail) {
        return {
          paragraphIndex: pIdx,
          start: first.start,
          end: first.end + tail.end,
        };
      }
    }
  }

  // 3. Longest individual chunk match (e.g. if quote trimmed a clause or joined two words)
  const byLength = [...chunks].sort((a, b) => b.length - a.length);
  const minLen = language === "JP" ? 3 : 5;
  for (const chunk of byLength) {
    if (chunk.length < minLen) continue;
    for (let pIdx = 0; pIdx < plainParagraphs.length; pIdx++) {
      const span = findNormalizedSpan(plainParagraphs[pIdx], chunk, language);
      if (span) return { paragraphIndex: pIdx, ...span };
    }
  }

  // 4. Token-overlap fallback so every clue at least scrolls to and highlights its best paragraph
  const tokens =
    language === "JP"
      ? Array.from(fullPhrase.matchAll(/[\u4E00-\u9FFF々\u30A0-\u30FF]{1,}|[\u3040-\u309F]{3,}/g)).map(
          (m) => m[0]
        )
      : normalizeWithIndexMap(fullPhrase, "FR")
          .norm.split(" ")
          .filter((w) => w.length >= 4);

  if (tokens.length > 0) {
    let bestIdx = -1;
    let bestScore = 0;
    for (let pIdx = 0; pIdx < plainParagraphs.length; pIdx++) {
      const haystack =
        language === "FR"
          ? normalizeWithIndexMap(plainParagraphs[pIdx], "FR").norm
          : plainParagraphs[pIdx];
      let score = 0;
      for (const tok of tokens) {
        if (haystack.includes(tok)) score += tok.length;
      }
      if (score > bestScore) {
        bestScore = score;
        bestIdx = pIdx;
      }
    }
    if (bestIdx >= 0) {
      return { paragraphIndex: bestIdx, start: -1, end: -1 };
    }
  }

  return null;
}
