import type { Language } from "@/types/nook";

export interface NuanceOptionDiffPart {
  prefix: string;
  diff: string;
  suffix: string;
}

export interface NuanceDiffSegment {
  text: string;
  diff: boolean;
}

const MIN_OVERLAP_RATIO = 0.4;
const MIN_SHARED_CHARS = 4;
const MIN_ANCHOR_CHARS_FR = 5;
const MIN_ANCHOR_CHARS_JP = 4;
const MAX_SPLIT_DEPTH = 4;
const KANJI_RE = /[\u4e00-\u9fff\u3400-\u4dbf々]/;
const LATIN_WORD_CHAR_RE = /[\p{L}\p{N}'’\-]/u;
const JP_CASE_PARTICLE_RE = /[でにをがはへともの]/;

function snapSharedBoundaries(
  texts: string[],
  rawPrefixLen: number,
  rawSuffixLen: number,
  language: Language
): { prefixLen: number; suffixLen: number } {
  let prefixLen = rawPrefixLen;
  let suffixLen = rawSuffixLen;

  if (language === "FR") {
    // If prefix cuts inside a Latin word, pull back to the start of that word
    while (
      prefixLen > 0 &&
      LATIN_WORD_CHAR_RE.test(texts[0][prefixLen - 1]) &&
      texts.some((t) => prefixLen < t.length && LATIN_WORD_CHAR_RE.test(t[prefixLen]))
    ) {
      prefixLen -= 1;
    }
    // If suffix cuts inside a Latin word, pull back to the end of that word
    while (
      suffixLen > 0 &&
      LATIN_WORD_CHAR_RE.test(texts[0][texts[0].length - suffixLen]) &&
      texts.some((t) => {
        const idx = t.length - suffixLen - 1;
        return idx >= prefixLen && LATIN_WORD_CHAR_RE.test(t[idx]);
      })
    ) {
      suffixLen -= 1;
    }
  } else {
    // For JP: avoid splitting inside a kanji compound (or leaving a verb's kanji stem dimmed
    // while its okurigana is highlighted, e.g. 見える vs 見られる -> highlight 見え vs 見られ).
    // When every option continues with a case particle (京都で vs 京都に) the shared kanji word
    // is complete, so only the particle is highlighted.
    const differsAtParticle = texts.every(
      (t) => prefixLen < t.length && JP_CASE_PARTICLE_RE.test(t[prefixLen])
    );
    while (!differsAtParticle && prefixLen > 0 && KANJI_RE.test(texts[0][prefixLen - 1])) {
      prefixLen -= 1;
    }
    while (
      suffixLen > 0 &&
      KANJI_RE.test(texts[0][texts[0].length - suffixLen]) &&
      texts.some((t) => {
        const idx = t.length - suffixLen - 1;
        return idx >= prefixLen && KANJI_RE.test(t[idx]);
      })
    ) {
      suffixLen -= 1;
    }
  }

  return { prefixLen, suffixLen };
}

function findLongestCommonPrefixAndSuffix(
  texts: string[],
  language: Language
): { prefixLen: number; suffixLen: number } {
  const minLen = Math.min(...texts.map((t) => t.length));
  if (minLen === 0) return { prefixLen: 0, suffixLen: 0 };

  let prefixLen = 0;
  while (
    prefixLen < minLen &&
    texts.every((t) => t[prefixLen] === texts[0][prefixLen])
  ) {
    prefixLen += 1;
  }

  let suffixLen = 0;
  while (
    suffixLen < minLen - prefixLen &&
    texts.every(
      (t) =>
        t[t.length - 1 - suffixLen] === texts[0][texts[0].length - 1 - suffixLen]
    )
  ) {
    suffixLen += 1;
  }

  return snapSharedBoundaries(texts, prefixLen, suffixLen, language);
}

/**
 * Find the longest contiguous shared anchor substring present in ALL `middles`
 * (respecting word boundaries for FR and kanji-compound boundaries for JP) so
 * options with 2+ distinct differing spots keep the shared clause between them dimmed.
 */
function findBestSharedAnchor(
  middles: string[],
  language: Language
): { anchor: string; positions: number[] } | null {
  const minAnchorLen = language === "FR" ? MIN_ANCHOR_CHARS_FR : MIN_ANCHOR_CHARS_JP;
  if (middles.some((m) => m.length < minAnchorLen)) return null;

  // Use the shortest middle string as the candidate source for speed.
  let shortestIdx = 0;
  for (let i = 1; i < middles.length; i += 1) {
    if (middles[i].length < middles[shortestIdx].length) {
      shortestIdx = i;
    }
  }
  const source = middles[shortestIdx];
  const otherMiddles = middles.filter((_, idx) => idx !== shortestIdx);

  if (language === "FR") {
    // Tokenize source into alternating word / separator tokens so anchors never cut mid-word.
    const tokens: Array<{ text: string; start: number; end: number; isWord: boolean }> = [];
    const tokenRe = /[\p{L}\p{N}'’\-]+|[^\p{L}\p{N}'’\-]+/gu;
    let m: RegExpExecArray | null;
    while ((m = tokenRe.exec(source)) !== null) {
      tokens.push({
        text: m[0],
        start: m.index,
        end: m.index + m[0].length,
        isWord: LATIN_WORD_CHAR_RE.test(m[0][0]),
      });
    }

    let best: { anchor: string; positions: number[]; score: number } | null = null;

    for (let i = 0; i < tokens.length; i += 1) {
      for (let j = tokens.length - 1; j >= i; j -= 1) {
        const candidate = source.slice(tokens[i].start, tokens[j].end);
        if (candidate.length < minAnchorLen) break;
        if (best && candidate.length <= best.score) break;
        // Require at least one actual word inside the anchor (not just punctuation/spaces).
        if (!LATIN_WORD_CHAR_RE.test(candidate)) continue;

        const positions: number[] = new Array(middles.length);
        let allMatched = true;
        for (let k = 0; k < middles.length; k += 1) {
          const target = middles[k];
          let searchFrom = 0;
          let foundAt = -1;
          while (searchFrom <= target.length - candidate.length) {
            const idx = target.indexOf(candidate, searchFrom);
            if (idx === -1) break;
            const beforeChar = idx > 0 ? target[idx - 1] : "";
            const afterChar =
              idx + candidate.length < target.length ? target[idx + candidate.length] : "";
            const startsInsideWord =
              LATIN_WORD_CHAR_RE.test(candidate[0]) &&
              Boolean(beforeChar) &&
              LATIN_WORD_CHAR_RE.test(beforeChar);
            const endsInsideWord =
              LATIN_WORD_CHAR_RE.test(candidate[candidate.length - 1]) &&
              Boolean(afterChar) &&
              LATIN_WORD_CHAR_RE.test(afterChar);
            if (!startsInsideWord && !endsInsideWord) {
              foundAt = idx;
              break;
            }
            searchFrom = idx + 1;
          }
          if (foundAt === -1) {
            allMatched = false;
            break;
          }
          positions[k] = foundAt;
        }

        if (allMatched) {
          best = { anchor: candidate, positions, score: candidate.length };
          break;
        }
      }
    }

    return best ? { anchor: best.anchor, positions: best.positions } : null;
  }

  // JP: longest common contiguous substring across all middles (len <= ~120 chars).
  let best: { anchor: string; positions: number[] } | null = null;
  for (let start = 0; start <= source.length - minAnchorLen; start += 1) {
    // Skip starting inside a kanji compound if the preceding char is kanji and would split a word
    for (
      let end = source.length;
      end - start >= Math.max(minAnchorLen, (best?.anchor.length ?? 0) + 1);
      end -= 1
    ) {
      const candidate = source.slice(start, end);
      if (!otherMiddles.every((other) => other.includes(candidate))) continue;

      // Trim any leading/trailing kanji that would split a kanji compound in any option
      let trimStart = 0;
      let trimEnd = candidate.length;
      const rawPositions = middles.map((t) => t.indexOf(candidate));
      while (
        trimStart < trimEnd &&
        KANJI_RE.test(candidate[trimStart]) &&
        middles.some((t, idx) => {
          const p = rawPositions[idx] + trimStart;
          return p > 0 && KANJI_RE.test(t[p - 1]);
        })
      ) {
        trimStart += 1;
      }
      while (
        trimEnd > trimStart &&
        KANJI_RE.test(candidate[trimEnd - 1]) &&
        middles.some((t, idx) => {
          const p = rawPositions[idx] + trimEnd;
          return p < t.length && KANJI_RE.test(t[p]);
        })
      ) {
        trimEnd -= 1;
      }

      const trimmed = candidate.slice(trimStart, trimEnd);
      if (trimmed.length < minAnchorLen) continue;
      if (best && trimmed.length <= best.anchor.length) continue;

      const positions = rawPositions.map((p) => p + trimStart);
      best = { anchor: trimmed, positions };
      break;
    }
  }

  return best;
}

function mergeSegments(segments: NuanceDiffSegment[]): NuanceDiffSegment[] {
  const out: NuanceDiffSegment[] = [];
  for (const seg of segments) {
    if (!seg.text) continue;
    const prev = out[out.length - 1];
    if (prev && prev.diff === seg.diff) {
      prev.text += seg.text;
    } else {
      out.push({ text: seg.text, diff: seg.diff });
    }
  }
  return out;
}

function splitNuanceRegion(
  texts: string[],
  language: Language,
  depth: number
): NuanceDiffSegment[][] {
  if (texts.every((t) => t === texts[0])) {
    return texts.map((t) => (t ? [{ text: t, diff: false }] : []));
  }

  const { prefixLen, suffixLen } = findLongestCommonPrefixAndSuffix(texts, language);
  const middles = texts.map((t) => t.slice(prefixLen, t.length - suffixLen));

  let middleSegments: NuanceDiffSegment[][];
  if (depth < MAX_SPLIT_DEPTH) {
    const anchorMatch = findBestSharedAnchor(middles, language);
    if (anchorMatch) {
      const leftTexts = middles.map((m, idx) => m.slice(0, anchorMatch.positions[idx]));
      const rightTexts = middles.map((m, idx) =>
        m.slice(anchorMatch.positions[idx] + anchorMatch.anchor.length)
      );
      const leftSegs = splitNuanceRegion(leftTexts, language, depth + 1);
      const rightSegs = splitNuanceRegion(rightTexts, language, depth + 1);
      middleSegments = middles.map((_, idx) =>
        mergeSegments([
          ...leftSegs[idx],
          { text: anchorMatch.anchor, diff: false },
          ...rightSegs[idx],
        ])
      );
    } else {
      middleSegments = middles.map((m) => (m ? [{ text: m, diff: true }] : []));
    }
  } else {
    middleSegments = middles.map((m) => (m ? [{ text: m, diff: true }] : []));
  }

  return texts.map((t, idx) => {
    const prefix = prefixLen > 0 ? t.slice(0, prefixLen) : "";
    const suffix = suffixLen > 0 ? t.slice(t.length - suffixLen) : "";
    return mergeSegments([
      ...(prefix ? [{ text: prefix, diff: false }] : []),
      ...middleSegments[idx],
      ...(suffix ? [{ text: suffix, diff: false }] : []),
    ]);
  });
}

/**
 * Compute multi-span shared vs differing segments across Nuance options so
 * sentences that differ in 2+ places (e.g. two verbs separated by a shared
 * clause) dim all shared text and highlight ONLY the differing parts.
 *
 * Returns `null` when options do not share enough text (>= 40% overlap and >= 4 shared chars),
 * so genuinely distinct sentences stay rendered at full brightness.
 */
export function computeNuanceOptionSegments(
  texts: string[],
  language: Language
): NuanceDiffSegment[][] | null {
  if (texts.length < 2) return null;
  if (texts.every((t) => t === texts[0])) return null;

  const minLen = Math.min(...texts.map((t) => t.length));
  const maxLen = Math.max(...texts.map((t) => t.length));
  if (minLen === 0 || maxLen === 0) return null;

  const allSegments = splitNuanceRegion(texts, language, 0);

  // Measure shared characters consistently across options (minimum shared chars in any option)
  const minSharedChars = Math.min(
    ...allSegments.map((segs) =>
      segs.reduce((sum, s) => sum + (s.diff ? 0 : s.text.length), 0)
    )
  );
  if (minSharedChars < MIN_SHARED_CHARS || minSharedChars / maxLen < MIN_OVERLAP_RATIO) {
    return null;
  }

  // Guard against identical options (nothing differs)
  if (allSegments.every((segs) => segs.every((s) => !s.diff))) {
    return null;
  }

  return allSegments;
}

/**
 * Convert multi-span NuanceDiffSegment[] into `[start, end)` character ranges
 * of the differing spans so `RubyText` can annotate a Japanese sentence once
 * while highlighting only the differing parts.
 */
export function getNuanceDiffRanges(
  segments: NuanceDiffSegment[]
): Array<{ start: number; end: number }> {
  const ranges: Array<{ start: number; end: number }> = [];
  let offset = 0;
  for (const seg of segments) {
    const end = offset + seg.text.length;
    if (seg.diff && end > offset) {
      ranges.push({ start: offset, end });
    }
    offset = end;
  }
  return ranges;
}

/**
 * Compute shared prefix/suffix vs differing middle span across Nuance options
 * so learners can spot the contrast at a glance without eye-strain.
 *
 * Returns `null` when options do not share enough text (>= 40% overlap and >= 4 shared chars),
 * so genuinely distinct sentences stay rendered at full brightness.
 */
export function computeNuanceOptionDiffs(
  texts: string[],
  language: Language
): NuanceOptionDiffPart[] | null {
  if (texts.length < 2) return null;
  if (texts.every((t) => t === texts[0])) return null;

  const minLen = Math.min(...texts.map((t) => t.length));
  const maxLen = Math.max(...texts.map((t) => t.length));
  if (minLen === 0 || maxLen === 0) return null;

  const { prefixLen, suffixLen } = findLongestCommonPrefixAndSuffix(texts, language);

  const sharedChars = prefixLen + suffixLen;
  if (sharedChars < MIN_SHARED_CHARS || sharedChars / maxLen < MIN_OVERLAP_RATIO) {
    return null;
  }

  const parts = texts.map((t) => ({
    prefix: t.slice(0, prefixLen),
    diff: t.slice(prefixLen, t.length - suffixLen),
    suffix: suffixLen > 0 ? t.slice(t.length - suffixLen) : "",
  }));

  // Guard against identical options (nothing differs)
  if (parts.every((p) => p.diff.length === 0)) {
    return null;
  }

  return parts;
}

const LEADING_PRAISE_RE =
  /^(?:correct|correto|exact|exactly|exato|exatamente|certo|right|isso(?:\s+mesmo)?|yes|sim|spot\s+on|perfeito|perfect|good|nice|ótimo|boa)\s*[!.:,\u2014-]\s*/i;

/**
 * Strip leading confirmation praise ("Correto!", "Correct!", "Exato!", etc.) from an option
 * explanation so it never contradicts an "Incorreto / Wrong" feedback header when appended
 * alongside the chosen option's explanation.
 */
export function stripLeadingCorrectPraise(text: string): string {
  const trimmed = text.trim();
  if (!trimmed) return "";
  const stripped = trimmed.replace(LEADING_PRAISE_RE, "").trim();
  if (!stripped) return "";
  return stripped.charAt(0).toUpperCase() + stripped.slice(1);
}

/**
 * Combine the wrong option's explanation with the correct option's explanation cleanly,
 * removing contradictory leading praise ("Correto!" / "Correct!") from the second part.
 */
export function combineNuanceWrongExplanation(
  pickedExplanation: string,
  correctExplanation?: string
): string {
  const picked = pickedExplanation.trim();
  const rawCorrect = (correctExplanation ?? "").trim();
  if (!rawCorrect || rawCorrect === picked) return picked;
  const cleanedCorrect = stripLeadingCorrectPraise(rawCorrect);
  if (!cleanedCorrect || cleanedCorrect === picked) return picked;
  return [picked, cleanedCorrect].filter(Boolean).join(" ");
}
