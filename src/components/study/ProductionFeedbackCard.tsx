"use client";

import { Fragment, useMemo } from "react";
import { RubyText } from "@/components/study/RubyText";
import { useMessages } from "@/i18n/useMessages";
import { toHiragana } from "wanakana";
import { annotateJapaneseText, segmentWordWithReading, type RubySegment } from "@/lib/furigana";
import { expandHiraganaLongVowels, finalizeJapaneseRomaji } from "@/lib/romaji";
import { matchesSampleAnswerExactly } from "@/lib/formation-drill";
import {
  applyMinorSlipsToSentence,
  listSlipPlacementVariants,
  computeInlineSentenceDiff,
  diffWordChars,
  resolveClozeAccentTypedWord,
  segmentSentenceWithSlips,
  type InlineDiffOp,
  type MinorSlip,
} from "@/lib/minor-slips";
import type { Language } from "@/types/nook";

interface ProductionFeedbackCardProps {
  passed: boolean;
  feedback: string;
  modelAnswer: string;
  /** Hiragana reading of modelAnswer from the grader (JP only). */
  modelAnswerKana?: string;
  userAnswer?: string;
  minorSlips?: MinorSlip[];
  inlineDiffShown?: boolean;
  language: Language;
}

function normalizeProductionForCompare(text: string, language: Language): string {
  let normalized = text
    .normalize("NFC")
    .trim()
    .replace(/[‘’`´]/g, "'")
    .replace(/[“”«»「」『』]/g, '"')
    .replace(/[\u3000\u00a0\s]+/g, language === "JP" ? "" : " ")
    .replace(/^["']+|["']+$/g, "")
    .replace(/[.!?。！？…]+$/g, "")
    .trim();

  if (language === "JP") {
    normalized = normalized.replace(/[、・〜～,]/g, "");
  } else {
    normalized = normalized
      .replace(/\s+([?!;:])/g, "$1")
      .replace(/\s*'\s*/g, "'")
      .replace(/[,;:]/g, "")
      .replace(/œ/gi, "oe")
      .replace(/æ/gi, "ae")
      .replace(/\s+/g, " ")
      .trim()
      .toLowerCase();
  }

  return normalized;
}

export function isSameProductionAnswer(
  userAnswer: string | undefined,
  modelAnswer: string,
  language: Language
): boolean {
  if (!userAnswer || !modelAnswer) return false;
  if (matchesSampleAnswerExactly({ userInput: userAnswer, sampleAnswer: modelAnswer, language })) {
    return true;
  }
  const a = normalizeProductionForCompare(userAnswer, language);
  const b = normalizeProductionForCompare(modelAnswer, language);
  return a.length > 0 && a === b;
}

const KANJI_RE = /[\u3400-\u9fff\uf900-\ufaff々〆]/;
const INLINE_RUBY_RE = /[\u3400-\u9fff\uf900-\ufaff々〆]+\[([^\]]+)\]/g;

/** Resolves a kana-only form of a JP model answer, or null when none is known. */
export function resolveJapaneseModelKana(
  modelAnswer: string,
  modelAnswerKana?: string
): string | null {
  const fromGrader = modelAnswerKana?.trim();
  if (fromGrader && !KANJI_RE.test(fromGrader)) return fromGrader;
  if (!modelAnswer) return null;
  const derived = modelAnswer.replace(INLINE_RUBY_RE, "$1");
  return KANJI_RE.test(derived) ? null : derived;
}

const EMPTY_MASTERED_KANJI = new Set<string>();

function foldJapaneseWidth(text: string): string {
  return text
    .normalize("NFC")
    .replace(/[０-９Ａ-Ｚａ-ｚ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xfee0))
    .replace(/\uFF0D/g, "-")
    .replace(/[＇’‘]/g, "'");
}

function toJapaneseReading(text: string, allowInlineRuby = true): string {
  const folded = foldJapaneseWidth(text);
  const prepared = allowInlineRuby ? folded : folded.replace(/[\[\]]/g, "");
  const reading = annotateJapaneseText(prepared, EMPTY_MASTERED_KANJI, true)
    .map((seg) => seg.furigana ?? seg.text)
    .join("");
  return allowInlineRuby ? reading.replace(INLINE_RUBY_RE, "$1") : reading;
}

function sameHiraganaIgnoringLongVowel(a: string, b: string): boolean {
  const hiraA = toHiragana(finalizeJapaneseRomaji(a), {
    passRomaji: true,
    convertLongVowelMark: false,
  });
  const hiraB = toHiragana(finalizeJapaneseRomaji(b), {
    passRomaji: true,
    convertLongVowelMark: false,
  });
  return (
    isSameProductionAnswer(hiraA, hiraB, "JP") ||
    isSameProductionAnswer(
      expandHiraganaLongVowels(hiraA, "u"),
      expandHiraganaLongVowels(hiraB, "u"),
      "JP"
    ) ||
    isSameProductionAnswer(
      expandHiraganaLongVowels(hiraA, "o"),
      expandHiraganaLongVowels(hiraB, "o"),
      "JP"
    )
  );
}

const INLINE_RUBY_PIECE_RE = /([\u3400-\u9fff\uf900-\ufaff々〆]+)(?:\[([^\]]+)\])?/g;
const INLINE_RUBY_STRIP_RE = /([\u3400-\u9fff\uf900-\ufaff々〆]+)\[[^\]]+\]/g;
const INLINE_RUBY_RUN_RE = /(?:[\u3400-\u9fff\uf900-\ufaff々〆]+(?:\[[^\]]+\])?)+/g;
const JP_CONTEXT_PUNCT_RE = /[\s、。！？!?,.\u3000「」『』（）()・…〜～“”"'‘’`´«»]/g;

function safeLeftContextSlice(raw: string, maxChars = 32): string {
  if (raw.length <= maxChars) return raw;
  let start = raw.length - maxChars;
  const closeIdx = raw.indexOf("]", start);
  const openIdx = raw.indexOf("[", start);
  if (closeIdx !== -1 && (openIdx === -1 || closeIdx < openIdx)) {
    start = closeIdx + 1;
  }
  return raw.slice(start);
}

function safeRightContextSlice(raw: string, maxChars = 32): string {
  if (raw.length <= maxChars) return raw;
  let end = maxChars;
  const openIdx = raw.lastIndexOf("[", end);
  const closeIdx = raw.lastIndexOf("]", end);
  if (openIdx !== -1 && openIdx > closeIdx) {
    const afterClose = raw.indexOf("]", end);
    end = afterClose !== -1 ? afterClose + 1 : openIdx;
  }
  return raw.slice(0, end);
}

function normalizeJpContext(text: string): string {
  return text
    .replace(INLINE_RUBY_STRIP_RE, "$1")
    .replace(JP_CONTEXT_PUNCT_RE, "")
    .replace(/[\u30a1-\u30f6]/g, (ch) => String.fromCharCode(ch.charCodeAt(0) - 0x60));
}

function extractJpKanaContext(rawSide: string, fromEnd: boolean, allowInlineRuby: boolean): string {
  const sliced = fromEnd ? safeLeftContextSlice(rawSide) : safeRightContextSlice(rawSide);
  const reading = toJapaneseReading(sliced, allowInlineRuby);
  const normalized = normalizeJpContext(reading);
  return fromEnd ? normalized.slice(-2) : normalized.slice(0, 2);
}

function scoreContextSide(a: string, b: string, fromEnd: boolean): number {
  if (!a && !b) return 2;
  if (!a || !b) return 0;
  const a1 = fromEnd ? a[a.length - 1] : a[0];
  const b1 = fromEnd ? b[b.length - 1] : b[0];
  if (a1 !== b1) return 0;
  const a2 = fromEnd ? a[a.length - 2] : a[1];
  const b2 = fromEnd ? b[b.length - 2] : b[1];
  return a2 !== undefined && a2 === b2 ? 3 : 2;
}

function isContextSideConflict(userSide: string, occSide: string, fromEnd: boolean): boolean {
  if (!userSide && !occSide) return false;
  if (!userSide || !occSide) return true;
  const u1 = fromEnd ? userSide[userSide.length - 1] : userSide[0];
  const o1 = fromEnd ? occSide[occSide.length - 1] : occSide[0];
  if (u1 === o1) return false;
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

interface InlineRubyOccurrence {
  annotated: string | null;
  left: string;
  right: string;
  isSubRun: boolean;
}

interface ModelInlineRubyIndex {
  runsByPlain: Map<string, InlineRubyOccurrence[]>;
  subRunsByPlain: Map<string, InlineRubyOccurrence[]>;
}

function collectModelInlineRubyIndex(modelAnswer: string): ModelInlineRubyIndex {
  const runsByPlain = new Map<string, InlineRubyOccurrence[]>();
  const subRunsByPlain = new Map<string, InlineRubyOccurrence[]>();
  if (!modelAnswer.includes("[")) return { runsByPlain, subRunsByPlain };
  const folded = foldJapaneseWidth(modelAnswer);

  INLINE_RUBY_RUN_RE.lastIndex = 0;
  let m: RegExpExecArray | null;
  while ((m = INLINE_RUBY_RUN_RE.exec(folded)) !== null) {
    const rawRun = m[0];
    const plainRun = rawRun.replace(INLINE_RUBY_STRIP_RE, "$1");
    const annotated = rawRun.includes("[") ? rawRun : null;
    const beforeRaw = folded.slice(0, m.index);
    const afterRaw = folded.slice(m.index + rawRun.length);
    const left = extractJpKanaContext(beforeRaw, true, true);
    const right = extractJpKanaContext(afterRaw, false, true);
    const list = runsByPlain.get(plainRun);
    if (list) {
      list.push({ annotated, left, right, isSubRun: false });
    } else {
      runsByPlain.set(plainRun, [{ annotated, left, right, isSubRun: false }]);
    }
    if (annotated) {
      const pieces: Array<{ plain: string; raw: string; isAnnotated: boolean }> = [];
      INLINE_RUBY_PIECE_RE.lastIndex = 0;
      let pm: RegExpExecArray | null;
      while ((pm = INLINE_RUBY_PIECE_RE.exec(rawRun)) !== null) {
        const plain = pm[1];
        const furi = pm[2];
        if (furi !== undefined) {
          pieces.push({ plain, raw: `${plain}[${furi}]`, isAnnotated: true });
        } else {
          pieces.push({ plain, raw: plain, isAnnotated: false });
        }
      }
      // Extract only intra-run contiguous annotated sub-runs so separate runs (e.g. 今[いま]、日[ひ])
      // are never stitched across clause boundaries into unrelated compounds like 今日.
      if (pieces.length >= 2 && pieces.length <= 16) {
        for (let i = 0; i < pieces.length; i += 1) {
          if (!pieces[i].isAnnotated) continue;
          let subPlain = "";
          let subAnnotated = "";
          const leftPrefixRaw = pieces
            .slice(0, i)
            .map((p) => p.raw)
            .join("");
          for (let j = i; j < pieces.length; j += 1) {
            if (!pieces[j].isAnnotated) break;
            subPlain += pieces[j].plain;
            subAnnotated += pieces[j].raw;
            if (i === 0 && j === pieces.length - 1) continue;
            const rightSuffixRaw = pieces
              .slice(j + 1)
              .map((p) => p.raw)
              .join("");
            const subLeft = extractJpKanaContext(beforeRaw + leftPrefixRaw, true, true);
            const subRight = extractJpKanaContext(rightSuffixRaw + afterRaw, false, true);
            const subList = subRunsByPlain.get(subPlain);
            const occ: InlineRubyOccurrence = {
              annotated: subAnnotated,
              left: subLeft,
              right: subRight,
              isSubRun: true,
            };
            if (subList) {
              subList.push(occ);
            } else {
              subRunsByPlain.set(subPlain, [occ]);
            }
          }
        }
      }
    }
  }

  return { runsByPlain, subRunsByPlain };
}

function resolveInlineRubyOccurrences(
  userEntries: Array<{ idx: number; left: string; right: string }>,
  srcOccs: InlineRubyOccurrence[]
): Map<number, string | null> {
  const result = new Map<number, string | null>();
  const userCount = userEntries.length;
  const srcCount = srcOccs.length;
  if (userCount === 0 || srcCount === 0) return result;

  if (userCount <= srcCount) {
    for (let uIdx = 0; uIdx < userCount; uIdx += 1) {
      const entry = userEntries[uIdx];
      const compatible: Array<{ sIdx: number; occ: InlineRubyOccurrence; score: number }> = [];
      for (let sIdx = 0; sIdx < srcCount; sIdx += 1) {
        const occ = srcOccs[sIdx];
        if (
          isContextSideConflict(entry.left, occ.left, true) ||
          isContextSideConflict(entry.right, occ.right, false)
        ) {
          continue;
        }
        const score =
          scoreContextSide(entry.left, occ.left, true) +
          scoreContextSide(entry.right, occ.right, false);
        compatible.push({ sIdx, occ, score });
      }
      if (compatible.length === 0) continue;
      let bestScore = -1;
      let bestWinners: typeof compatible = [];
      for (const c of compatible) {
        if (c.score > bestScore) {
          bestScore = c.score;
          bestWinners = [c];
        } else if (c.score === bestScore) {
          bestWinners.push(c);
        }
      }
      if (bestScore <= 0) continue;
      const fullRunWinners = bestWinners.filter((w) => !w.occ.isSubRun);
      const finalWinners = fullRunWinners.length > 0 ? fullRunWinners : bestWinners;
      if (finalWinners.every((w) => w.occ.annotated === finalWinners[0].occ.annotated)) {
        result.set(entry.idx, finalWinners[0].occ.annotated);
      } else if (userCount === srcCount && finalWinners.some((w) => w.sIdx === uIdx)) {
        result.set(entry.idx, srcOccs[uIdx].annotated);
      }
    }
    return result;
  }

  const triples: Array<{
    uIdx: number;
    sIdx: number;
    score: number;
    isSubRun: boolean;
    annotated: string | null;
  }> = [];
  for (let uIdx = 0; uIdx < userCount; uIdx += 1) {
    const entry = userEntries[uIdx];
    for (let sIdx = 0; sIdx < srcCount; sIdx += 1) {
      const occ = srcOccs[sIdx];
      if (
        isContextSideConflict(entry.left, occ.left, true) ||
        isContextSideConflict(entry.right, occ.right, false)
      ) {
        continue;
      }
      const score =
        scoreContextSide(entry.left, occ.left, true) +
        scoreContextSide(entry.right, occ.right, false);
      if (score > 0) {
        triples.push({
          uIdx,
          sIdx,
          score,
          isSubRun: occ.isSubRun,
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
      a.sIdx - b.sIdx
  );
  const usedU = new Set<number>();
  const usedS = new Set<number>();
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
      continue;
    }
    usedU.add(t.uIdx);
    usedS.add(t.sIdx);
    result.set(userEntries[t.uIdx].idx, t.annotated);
  }
  return result;
}

function projectModelInlineRubyOntoUser(
  userKana: string,
  rubyIndex: ModelInlineRubyIndex
): string | null {
  const { runsByPlain, subRunsByPlain } = rubyIndex;
  if (runsByPlain.size === 0 && subRunsByPlain.size === 0) return null;
  const sanitized = foldJapaneseWidth(userKana).replace(/[\[\]]/g, "");
  const userRunRe = /[\u3400-\u9fff\uf900-\ufaff々〆]+/g;
  const userMatches = [...sanitized.matchAll(userRunRe)];
  if (userMatches.length === 0) return null;

  const userByRun = new Map<string, Array<{ idx: number; left: string; right: string }>>();
  for (let idx = 0; idx < userMatches.length; idx += 1) {
    const um = userMatches[idx];
    const run = um[0];
    const start = um.index ?? 0;
    const end = start + run.length;
    const left = extractJpKanaContext(sanitized.slice(0, start), true, false);
    const right = extractJpKanaContext(sanitized.slice(end), false, false);
    const list = userByRun.get(run);
    if (list) {
      list.push({ idx, left, right });
    } else {
      userByRun.set(run, [{ idx, left, right }]);
    }
  }

  const resolved = new Map<number, string | null>();
  for (const [run, entries] of userByRun.entries()) {
    const fullOccs = runsByPlain.get(run);
    const subOccs = subRunsByPlain.get(run);
    const combinedOccs =
      fullOccs && subOccs
        ? [...fullOccs, ...subOccs]
        : fullOccs ?? subOccs;
    if (combinedOccs && combinedOccs.length > 0) {
      for (const [idx, ann] of resolveInlineRubyOccurrences(entries, combinedOccs).entries()) {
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
 * JP comparison that ignores script: romaji, katakana, and kanji vs kana
 * differences alone never count as a different answer.
 */
export function isSameJapaneseAnswerIgnoringScript(
  userAnswer: string | undefined,
  modelAnswer: string,
  modelAnswerKana?: string
): boolean {
  if (!userAnswer || !modelAnswer) return false;
  const plainModelAnswer = modelAnswer.includes("[")
    ? modelAnswer.replace(INLINE_RUBY_STRIP_RE, "$1")
    : modelAnswer;
  if (isSameProductionAnswer(userAnswer, plainModelAnswer, "JP")) return true;
  const userKana = finalizeJapaneseRomaji(foldJapaneseWidth(userAnswer));
  const modelKana = resolveJapaneseModelKana(modelAnswer, modelAnswerKana);

  if (!KANJI_RE.test(userKana)) {
    const normUserKana = toJapaneseReading(userKana, false);
    if (modelKana && sameHiraganaIgnoringLongVowel(normUserKana, toJapaneseReading(modelKana, true))) {
      return true;
    }
    const derivedModelReading = toJapaneseReading(modelAnswer, true);
    return (
      !KANJI_RE.test(derivedModelReading) &&
      sameHiraganaIgnoringLongVowel(normUserKana, derivedModelReading)
    );
  }

  // Expand kanji to readings so mixed kanji+kana answers that differ only in script
  // (e.g. 私はさくら大学の学生です vs わたしはさくら大学の学生です) still match.
  const userReading = toJapaneseReading(userKana, false);
  const modelKanaReading = modelKana ? toJapaneseReading(modelKana, true) : null;
  if (
    modelKanaReading &&
    !KANJI_RE.test(userReading) &&
    sameHiraganaIgnoringLongVowel(userReading, modelKanaReading)
  ) {
    return true;
  }
  const modelReading = toJapaneseReading(modelAnswer, true);
  if (sameHiraganaIgnoringLongVowel(userReading, modelReading)) {
    return true;
  }

  // Project context- and compound-aware inline ruby from modelAnswer onto matching kanji
  // runs in userKana so unlisted kanji (薔薇[ばら]), per-kanji compounds (一[いっ]冊[さつ]),
  // and contextual overrides (開[ひら]いた) match cleanly.
  const rubyIndex = collectModelInlineRubyIndex(modelAnswer);
  const projectedUser = projectModelInlineRubyOntoUser(userKana, rubyIndex);
  if (!projectedUser) return false;
  const projectedUserReading = toJapaneseReading(projectedUser, true);
  if (
    modelKanaReading &&
    !KANJI_RE.test(projectedUserReading) &&
    sameHiraganaIgnoringLongVowel(projectedUserReading, modelKanaReading)
  ) {
    return true;
  }
  return sameHiraganaIgnoringLongVowel(projectedUserReading, modelReading);
}

const SLIP_STRIKE_CLASS =
  "text-[var(--nook-ink-muted)] line-through decoration-[var(--nook-ink-muted)]/85";

/**
 * Displays the learner's typed Transform/Produce answer after checking when
 * there are minor spelling or accent slips, showing each slipped word struck
 * through in muted ink followed immediately by the sage green fix.
 */
export function SlippedAnswerPreview({
  answer,
  minorSlips,
  minHeightClass = "min-h-[120px]",
}: {
  answer: string;
  minorSlips: MinorSlip[];
  minHeightClass?: string;
}) {
  const segments = useMemo(
    () => segmentSentenceWithSlips(answer, minorSlips, "typed"),
    [answer, minorSlips]
  );

  return (
    <div
      className={`${minHeightClass} w-full whitespace-pre-wrap rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] p-4 text-base leading-relaxed text-[var(--nook-ink)]`}
    >
      {segments.map((seg, i) =>
        seg.slip ? (
          <Fragment key={i}>
            <span className={SLIP_STRIKE_CLASS}>{seg.text}</span>{" "}
            <span className="font-semibold text-[var(--nook-accent)]">
              {diffWordChars(seg.text, seg.slip.corrected).correctedSegments.map(
                (part, idx) => (
                  <span
                    key={idx}
                    className={
                      part.changed
                        ? "rounded bg-[var(--nook-accent)]/15 px-0.5 font-bold"
                        : undefined
                    }
                  >
                    {part.text}
                  </span>
                )
              )}
            </span>
          </Fragment>
        ) : (
          <span key={i}>{seg.text}</span>
        )
      )}
    </div>
  );
}

function renderJpRubySegments(
  segments: RubySegment[],
  keyPrefix: string,
  rtClass: string
): React.ReactNode[] {
  return segments.map((seg, idx) =>
    seg.furigana ? (
      <ruby key={`${keyPrefix}-${idx}`}>
        {seg.text}
        <rt className={rtClass}>{seg.furigana}</rt>
      </ruby>
    ) : (
      <Fragment key={`${keyPrefix}-${idx}`}>{seg.text}</Fragment>
    )
  );
}

function renderJpAnnotatedSlice(
  fullSegments: RubySegment[],
  sliceStart: number,
  sliceEnd: number,
  keyPrefix: string,
  rtClass: string
): React.ReactNode[] {
  const nodes: React.ReactNode[] = [];
  let offset = 0;
  let pieceIdx = 0;
  for (const seg of fullSegments) {
    const segStart = offset;
    const segEnd = segStart + seg.text.length;
    offset = segEnd;
    if (segEnd <= sliceStart || segStart >= sliceEnd) continue;
    if (segStart >= sliceStart && segEnd <= sliceEnd) {
      nodes.push(...renderJpRubySegments([seg], `${keyPrefix}-${pieceIdx}`, rtClass));
      pieceIdx += 1;
      continue;
    }
    const overlapStart = Math.max(segStart, sliceStart);
    const overlapEnd = Math.min(segEnd, sliceEnd);
    const clippedText = seg.text.slice(overlapStart - segStart, overlapEnd - segStart);
    if (!seg.furigana) {
      nodes.push(<Fragment key={`${keyPrefix}-${pieceIdx}`}>{clippedText}</Fragment>);
      pieceIdx += 1;
      continue;
    }
    const subSegs = segmentWordWithReading(
      seg.text,
      seg.furigana,
      EMPTY_MASTERED_KANJI,
      undefined,
      true
    );
    if (subSegs.length > 1 && subSegs.map((s) => s.text).join("") === seg.text) {
      let subOffset = segStart;
      let subCovered = true;
      const subNodes: React.ReactNode[] = [];
      for (const sub of subSegs) {
        const subStart = subOffset;
        const subEnd = subStart + sub.text.length;
        subOffset = subEnd;
        if (subEnd <= sliceStart || subStart >= sliceEnd) continue;
        if (subStart >= sliceStart && subEnd <= sliceEnd) {
          subNodes.push(...renderJpRubySegments([sub], `${keyPrefix}-${pieceIdx}`, rtClass));
          pieceIdx += 1;
        } else if (!sub.furigana) {
          const sClip = sub.text.slice(
            Math.max(subStart, sliceStart) - subStart,
            Math.min(subEnd, sliceEnd) - subStart
          );
          subNodes.push(<Fragment key={`${keyPrefix}-${pieceIdx}`}>{sClip}</Fragment>);
          pieceIdx += 1;
        } else {
          subCovered = false;
          break;
        }
      }
      if (subCovered) {
        nodes.push(...subNodes);
        continue;
      }
    }
    nodes.push(<Fragment key={`${keyPrefix}-${pieceIdx}`}>{clippedText}</Fragment>);
    pieceIdx += 1;
  }
  return nodes;
}

function computeOpCorrectedRanges(ops: InlineDiffOp[]): {
  correctedFull: string;
  ranges: Array<{ start: number; end: number }>;
} {
  let correctedFull = "";
  const ranges: Array<{ start: number; end: number }> = [];
  for (const op of ops) {
    const start = correctedFull.length;
    if (op.type === "equal") {
      correctedFull += op.corrected ?? op.typed ?? "";
    } else if (op.type === "insert" || op.type === "replace") {
      correctedFull += op.corrected ?? "";
    }
    ranges.push({ start, end: correctedFull.length });
  }
  return { correctedFull, ranges };
}

/**
 * Annotates the corrected JP sentence once and snaps any diff op boundary
 * (or interior delete) that splits an indivisible kanji ruby span so multi-kanji
 * compounds keep their full compound reading instead of splitting across ops.
 */
export function prepareJpInlineDiff(ops: InlineDiffOp[]): {
  ops: InlineDiffOp[];
  segments: RubySegment[];
  ranges: Array<{ start: number; end: number }>;
} {
  const { correctedFull, ranges: initialRanges } = computeOpCorrectedRanges(ops);
  const segments = correctedFull
    ? annotateJapaneseText(correctedFull, EMPTY_MASTERED_KANJI, true)
    : [];
  if (segments.length === 0 || ops.length === 0) {
    return { ops, segments, ranges: initialRanges };
  }

  const indivisibleSpans: Array<{ start: number; end: number }> = [];
  let segOffset = 0;
  for (const seg of segments) {
    const segStart = segOffset;
    const segEnd = segStart + seg.text.length;
    segOffset = segEnd;
    if (!seg.furigana) continue;
    const subSegs = segmentWordWithReading(
      seg.text,
      seg.furigana,
      EMPTY_MASTERED_KANJI,
      undefined,
      true
    );
    if (subSegs.length > 1 && subSegs.map((s) => s.text).join("") === seg.text) {
      let subOffset = segStart;
      for (const sub of subSegs) {
        const subStart = subOffset;
        const subEnd = subStart + sub.text.length;
        subOffset = subEnd;
        if (sub.furigana && subEnd > subStart) {
          indivisibleSpans.push({ start: subStart, end: subEnd });
        }
      }
    } else if (segEnd > segStart) {
      indivisibleSpans.push({ start: segStart, end: segEnd });
    }
  }

  let currentOps = ops;
  let snapped = false;

  for (const span of indivisibleSpans) {
    const { ranges } = computeOpCorrectedRanges(currentOps);
    const contained = ranges.some((r) => r.start <= span.start && span.end <= r.end);
    if (contained) continue;

    let firstIdx = -1;
    let lastIdx = -1;
    for (let i = 0; i < currentOps.length; i += 1) {
      const r = ranges[i];
      const overlapsText = r.end > r.start && r.start < span.end && r.end > span.start;
      const deleteInside = r.end === r.start && span.start < r.start && r.start < span.end;
      if (overlapsText || deleteInside) {
        if (firstIdx === -1) firstIdx = i;
        lastIdx = i;
      }
    }
    if (firstIdx === -1 || firstIdx === lastIdx) continue;

    const nextOps: InlineDiffOp[] = currentOps.slice(0, firstIdx);
    let mergedTyped = "";
    let mergedCorrected = "";
    let suffixOp: InlineDiffOp | null = null;

    for (let i = firstIdx; i <= lastIdx; i += 1) {
      const op = currentOps[i];
      const r = ranges[i];
      const opTyped = op.type === "equal" ? (op.typed ?? op.corrected ?? "") : (op.typed ?? "");
      const opCorrected =
        op.type === "equal" ? (op.corrected ?? op.typed ?? "") : (op.corrected ?? "");
      const canSplitEqual = op.type === "equal" && opTyped === opCorrected;

      if (i === firstIdx && canSplitEqual && r.start < span.start) {
        const cut = span.start - r.start;
        const prefix = opCorrected.slice(0, cut);
        if (prefix) nextOps.push({ type: "equal", typed: prefix, corrected: prefix });
        const inside = opCorrected.slice(cut);
        mergedTyped += inside;
        mergedCorrected += inside;
        continue;
      }
      if (i === lastIdx && canSplitEqual && r.end > span.end) {
        const cut = span.end - r.start;
        const inside = opCorrected.slice(0, cut);
        mergedTyped += inside;
        mergedCorrected += inside;
        const suffix = opCorrected.slice(cut);
        if (suffix) suffixOp = { type: "equal", typed: suffix, corrected: suffix };
        continue;
      }
      mergedTyped += opTyped;
      mergedCorrected += opCorrected;
    }

    if (mergedTyped === mergedCorrected) {
      nextOps.push({ type: "equal", typed: mergedTyped, corrected: mergedCorrected });
    } else if (!mergedTyped) {
      nextOps.push({ type: "insert", corrected: mergedCorrected });
    } else {
      nextOps.push({ type: "replace", typed: mergedTyped, corrected: mergedCorrected });
    }
    if (suffixOp) nextOps.push(suffixOp);

    for (let i = lastIdx + 1; i < currentOps.length; i += 1) {
      nextOps.push(currentOps[i]);
    }
    currentOps = nextOps;
    snapped = true;
  }

  if (snapped) {
    const merged: InlineDiffOp[] = [];
    for (const op of currentOps) {
      const prev = merged[merged.length - 1];
      if (!prev) {
        merged.push({ ...op });
        continue;
      }
      if (op.type === "equal" && prev.type === "equal") {
        prev.typed = (prev.typed ?? prev.corrected ?? "") + (op.typed ?? op.corrected ?? "");
        prev.corrected =
          (prev.corrected ?? prev.typed ?? "") + (op.corrected ?? op.typed ?? "");
        continue;
      }
      if (op.type !== "equal" && prev.type !== "equal") {
        const combinedTyped = (prev.typed ?? "") + (op.typed ?? "");
        const combinedCorrected = (prev.corrected ?? "") + (op.corrected ?? "");
        if (combinedTyped.trim() && combinedCorrected.trim()) {
          if (combinedTyped === combinedCorrected) {
            const beforePrev = merged[merged.length - 2];
            if (beforePrev?.type === "equal") {
              beforePrev.typed = (beforePrev.typed ?? beforePrev.corrected ?? "") + combinedTyped;
              beforePrev.corrected =
                (beforePrev.corrected ?? beforePrev.typed ?? "") + combinedCorrected;
              merged.pop();
            } else {
              merged[merged.length - 1] = {
                type: "equal",
                typed: combinedTyped,
                corrected: combinedCorrected,
              };
            }
          } else {
            merged[merged.length - 1] = {
              type: "replace",
              typed: combinedTyped,
              corrected: combinedCorrected,
            };
          }
          continue;
        }
        if (!combinedTyped && combinedCorrected) {
          merged[merged.length - 1] = { type: "insert", corrected: combinedCorrected };
          continue;
        }
        if (combinedTyped && !combinedCorrected) {
          merged[merged.length - 1] = { type: "delete", typed: combinedTyped };
          continue;
        }
      }
      merged.push({ ...op });
    }
    currentOps = merged;
  }

  const finalRanges = snapped ? computeOpCorrectedRanges(currentOps).ranges : initialRanges;
  return { ops: currentOps, segments, ranges: finalRanges };
}

/**
 * Displays localized inline corrections for a wrong Produce/Transform answer,
 * striking through the mistaken text in muted ink followed immediately by the
 * sage green correction (matching Essays and minor-slip inline styling).
 */
export function WrongAnswerInlineDiff({
  ops,
  language,
  minHeightClass = "min-h-[120px]",
}: {
  ops: InlineDiffOp[];
  language: Language;
  minHeightClass?: string;
}) {
  const isJp = language === "JP";
  const jpAnnotation = useMemo(() => (isJp ? prepareJpInlineDiff(ops) : null), [isJp, ops]);
  const displayOps = jpAnnotation ? jpAnnotation.ops : ops;

  const rtClass =
    "text-[0.62em] font-normal tracking-normal text-[var(--nook-ink-muted)] select-none";

  return (
    <div
      className={`${minHeightClass} w-full whitespace-pre-wrap rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] p-4 text-base ${
        isJp ? "leading-[2]" : "leading-relaxed"
      } text-[var(--nook-ink)]`}
    >
      {displayOps.map((op, i) => {
        const range = jpAnnotation?.ranges[i];
        if (op.type === "equal") {
          return (
            <span key={i}>
              {jpAnnotation && range
                ? renderJpAnnotatedSlice(
                    jpAnnotation.segments,
                    range.start,
                    range.end,
                    `eq-${i}`,
                    rtClass
                  )
                : op.typed}
            </span>
          );
        }
        if (op.type === "delete") {
          return (
            <span key={i} className={SLIP_STRIKE_CLASS}>
              {op.typed}
            </span>
          );
        }
        if (op.type === "insert") {
          const text = op.corrected ?? "";
          return (
            <span key={i} className="font-semibold text-[var(--nook-accent)]">
              {jpAnnotation && range
                ? renderJpAnnotatedSlice(
                    jpAnnotation.segments,
                    range.start,
                    range.end,
                    `ins-${i}`,
                    rtClass
                  )
                : text}
            </span>
          );
        }
        const typed = op.typed ?? "";
        const corrected = op.corrected ?? "";
        const isSingleWordPair = !isJp && !/\s/.test(typed) && !/\s/.test(corrected);
        return (
          <Fragment key={i}>
            <span className={SLIP_STRIKE_CLASS}>{typed}</span>
            {!isJp && " "}
            <span className="font-semibold text-[var(--nook-accent)]">
              {jpAnnotation && range
                ? renderJpAnnotatedSlice(
                    jpAnnotation.segments,
                    range.start,
                    range.end,
                    `rep-${i}`,
                    rtClass
                  )
                : isSingleWordPair
                  ? diffWordChars(typed, corrected).correctedSegments.map((part, idx) => (
                      <span
                        key={idx}
                        className={
                          part.changed
                            ? "rounded bg-[var(--nook-accent)]/15 px-0.5 font-bold"
                            : undefined
                        }
                      >
                        {part.text}
                      </span>
                    ))
                  : corrected}
            </span>
          </Fragment>
        );
      })}
    </div>
  );
}

/**
 * Displays an inline Cloze fix directly inside the checked blank:
 * struck-through typed word followed by the corrected answer in sage (minor
 * slip on a passing card) or amber (wrong answer).
 */
export function ClozeSlippedInline({
  typedAnswer,
  corrected,
  tone = "accent",
  extractAccentSpan,
}: {
  typedAnswer: string;
  corrected: string;
  tone?: "accent" | "warn";
  extractAccentSpan?: boolean;
}) {
  const shouldExtractAccentSpan = extractAccentSpan ?? tone !== "warn";
  const typedWord = shouldExtractAccentSpan
    ? resolveClozeAccentTypedWord(typedAnswer, corrected) || typedAnswer.trim()
    : typedAnswer.trim();
  const correctedTone =
    tone === "warn" ? "text-[var(--nook-warn)]" : "text-[var(--nook-accent)]";
  return (
    <span className="inline-flex flex-wrap items-baseline gap-1.5 text-base font-medium">
      {typedWord && <span className={SLIP_STRIKE_CLASS}>{typedWord}</span>}
      <span className={`font-semibold ${correctedTone}`}>{corrected}</span>
    </span>
  );
}

function SlipInlineFallback({ slips }: { slips: MinorSlip[] }) {
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-[var(--nook-accent-border)]/70 pt-2 text-xs">
      {slips.map((slip) => (
        <span key={slip.typed.toLowerCase()} className="inline-flex items-baseline gap-1.5">
          {slip.typed && <span className={SLIP_STRIKE_CLASS}>{slip.typed}</span>}
          <span className="font-semibold text-[var(--nook-accent)]">{slip.corrected}</span>
        </span>
      ))}
    </div>
  );
}

/**
 * Shared Cloze feedback card:
 * - Passed (clean or with inline slip): calm sage card with "Correct" / "Correto"
 *   (any slip is shown inline right inside the Cloze blank via ClozeSlippedInline,
 *   or falls back cleanly here when inlineSlipShown is false)
 * - Missed: amber card with "Wrong" / "Incorreto" when the correction is already
 *   shown inline in the blank, or Expected answer fallback otherwise.
 */
export function ClozeFeedbackCard({
  passed,
  feedback,
  expectedDisplay,
  typedAnswer,
  accentHint,
  exactLabel,
  inlineSlipShown = false,
  inlineWrongShown = false,
  language,
}: {
  passed: boolean;
  feedback: string;
  expectedDisplay: string;
  typedAnswer?: string;
  accentHint?: string;
  exactLabel?: string;
  inlineSlipShown?: boolean;
  inlineWrongShown?: boolean;
  language?: Language;
}) {
  const { t } = useMessages();
  const isJp = language === "JP";
  const hasSlip = Boolean(accentHint);
  const resolvedExact = exactLabel ?? t.study.correct;
  const slippedTypedWord =
    hasSlip && accentHint && typedAnswer
      ? resolveClozeAccentTypedWord(typedAnswer, accentHint)
      : "";
  const clozeSlip: MinorSlip[] =
    hasSlip && accentHint ? [{ typed: slippedTypedWord, corrected: accentHint }] : [];

  return (
    <div
      className={`space-y-2 rounded-xl border p-3.5 ${
        passed
          ? "border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)]"
          : "border-[var(--nook-warn)]/40 bg-[var(--nook-warn-soft)]"
      }`}
    >
      <div className="space-y-1">
        <div
          className={`text-xs font-semibold ${
            passed ? "text-[var(--nook-accent)]" : "text-[var(--nook-warn)]"
          }`}
        >
          {passed ? (
            resolvedExact
          ) : inlineWrongShown ? (
            t.study.wrong
          ) : isJp ? (
            <>
              {t.study.expected}: <RubyText text={expectedDisplay} showAll />
            </>
          ) : (
            `${t.study.expected}: ${expectedDisplay}`
          )}
        </div>
        {feedback && (
          <div
            className={`text-sm text-[var(--nook-ink)] ${
              isJp ? "leading-[2]" : "leading-relaxed"
            }`}
          >
            {isJp ? <RubyText text={feedback} showAll /> : feedback}
          </div>
        )}
      </div>

      {hasSlip && !inlineSlipShown && clozeSlip.length > 0 && (
        <SlipInlineFallback slips={clozeSlip} />
      )}
    </div>
  );
}

/**
 * Renders a passing answer's Alternative phrasing with the words shared with the
 * learner's answer in muted ink and only the differing words in bold full ink,
 * so the change is easy to spot at a glance.
 */
function AlternativeHighlightedText({
  ops,
  isJp = false,
}: {
  ops: InlineDiffOp[];
  isJp?: boolean;
}) {
  if (!isJp) {
    return (
      <span className="text-[var(--nook-ink-muted)]">
        {ops.map((op, i) => {
          if (op.type === "delete") return null;
          if (op.type === "equal") return <span key={i}>{op.corrected}</span>;
          return (
            <span key={i} className="font-bold text-[var(--nook-ink)]">
              {op.corrected}
            </span>
          );
        })}
      </span>
    );
  }

  let fullText = "";
  const highlighted: boolean[] = [];
  for (const op of ops) {
    if (op.type === "delete" || !op.corrected) continue;
    const isDiff = op.type !== "equal";
    fullText += op.corrected;
    for (let k = 0; k < op.corrected.length; k += 1) {
      highlighted.push(isDiff);
    }
  }

  const segments = annotateJapaneseText(fullText, EMPTY_MASTERED_KANJI, true);
  const rtClass =
    "text-[0.62em] font-normal tracking-normal text-[var(--nook-ink-muted)] select-none";
  const nodes: React.ReactNode[] = [];
  let offset = 0;

  segments.forEach((seg, idx) => {
    const segStart = offset;
    const segEnd = segStart + seg.text.length;
    offset = segEnd;

    if (seg.furigana) {
      let anyHighlighted = false;
      for (let i = segStart; i < segEnd; i += 1) {
        if (highlighted[i]) {
          anyHighlighted = true;
          break;
        }
      }
      nodes.push(
        <ruby
          key={`r-${idx}`}
          className={anyHighlighted ? "font-bold text-[var(--nook-ink)]" : undefined}
        >
          {seg.text}
          <rt className={rtClass}>{seg.furigana}</rt>
        </ruby>
      );
      return;
    }

    // Split plain kana/punctuation segment into contiguous equal vs highlighted runs
    let runStart = 0;
    while (runStart < seg.text.length) {
      const isHi = Boolean(highlighted[segStart + runStart]);
      let runEnd = runStart + 1;
      while (
        runEnd < seg.text.length &&
        Boolean(highlighted[segStart + runEnd]) === isHi
      ) {
        runEnd += 1;
      }
      const chunk = seg.text.slice(runStart, runEnd);
      nodes.push(
        isHi ? (
          <span key={`t-${idx}-${runStart}`} className="font-bold text-[var(--nook-ink)]">
            {chunk}
          </span>
        ) : (
          <span key={`t-${idx}-${runStart}`}>{chunk}</span>
        )
      );
      runStart = runEnd;
    }
  });

  return <span className="text-[var(--nook-ink-muted)]">{nodes}</span>;
}

/**
 * Shared Produce and Transform feedback card:
 * - Passed (clean or with inline slips): calm sage card with "Correct" and
 *   inline bold "Alternative:" when modelAnswer is a distinct phrasing.
 * - Missed: warm amber card with "Wrong", explanation, and inline bold
 *   "Correct version:".
 */
export function ProductionFeedbackCard({
  passed,
  feedback,
  modelAnswer: rawModelAnswer,
  modelAnswerKana,
  userAnswer,
  minorSlips,
  inlineDiffShown = false,
  language,
}: ProductionFeedbackCardProps) {
  const { t } = useMessages();
  const isJp = language === "JP";
  const slips = useMemo(
    () => (passed && minorSlips && minorSlips.length > 0 ? minorSlips : []),
    [passed, minorSlips]
  );
  const hasMinorSlips = slips.length > 0;

  const unmatchedSlips = useMemo(() => {
    if (!hasMinorSlips) return [];
    if (!userAnswer) return slips;
    const matched = new Set(
      segmentSentenceWithSlips(userAnswer, slips, "typed")
        .map((seg) => seg.slip?.typed.toLowerCase())
        .filter((v): v is string => Boolean(v))
    );
    return slips.filter((s) => !matched.has(s.typed.toLowerCase()));
  }, [hasMinorSlips, slips, userAnswer]);

  const comparableUserAnswer =
    hasMinorSlips && userAnswer ? applyMinorSlipsToSentence(userAnswer, slips) : userAnswer;
  // Kana-only JP answers are compared and shown against the kana reading of the
  // model answer, so kanji alone never shows up as an Alternative.
  const userWroteKanaOnly =
    isJp && Boolean(userAnswer) && !KANJI_RE.test(userAnswer ?? "");
  const modelKana =
    isJp && passed && userWroteKanaOnly
      ? resolveJapaneseModelKana(rawModelAnswer, modelAnswerKana)
      : null;
  const modelAnswer = modelKana ?? rawModelAnswer;
  const isSameAsModel = (candidate: string | undefined) =>
    isJp
      ? isSameJapaneseAnswerIgnoringScript(candidate, rawModelAnswer, modelAnswerKana)
      : isSameProductionAnswer(candidate, rawModelAnswer, language);
  // Ambiguous slips (the typed word occurs more than once) stay unplaced, so also try each
  // placement before deciding the model answer is genuinely another phrasing.
  const sameAnswer =
    isSameAsModel(comparableUserAnswer) ||
    (passed &&
      unmatchedSlips.length > 0 &&
      Boolean(comparableUserAnswer) &&
      listSlipPlacementVariants(comparableUserAnswer ?? "", unmatchedSlips).some(isSameAsModel));
  const showModelBox =
    Boolean(modelAnswer) && !(!passed && inlineDiffShown) && !(passed && sameAnswer);

  const diffUserAnswer =
    userWroteKanaOnly && modelKana && comparableUserAnswer && KANJI_RE.test(comparableUserAnswer)
      ? toJapaneseReading(comparableUserAnswer, false)
      : comparableUserAnswer;

  const alternativeOps = useMemo(() => {
    if (!passed || !showModelBox || !diffUserAnswer) return null;
    // Inline ruby brackets (漢[かん]) would be flagged as differences, so keep the plain view.
    if (isJp && /\[[^\]]*\]/.test(modelAnswer)) return null;
    const ops = computeInlineSentenceDiff(diffUserAnswer, modelAnswer, language);
    if (!ops) return null;
    const hasVisibleChange = ops.some(
      (op) => (op.type === "insert" || op.type === "replace") && op.corrected?.trim()
    );
    return hasVisibleChange ? ops : null;
  }, [passed, showModelBox, diffUserAnswer, isJp, modelAnswer, language]);

  const outerTone = passed
    ? "border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)]"
    : "border-[var(--nook-warn-border)] bg-[var(--nook-warn-soft)]";
  const labelTone = passed
    ? "text-[var(--nook-accent)]"
    : "text-[var(--nook-warn)]";

  return (
    <div className={`space-y-1.5 rounded-xl border p-3.5 ${outerTone}`}>
      <div className={`text-xs font-semibold ${labelTone}`}>
        {passed ? t.study.correct : t.study.wrong}
      </div>

      {showModelBox && (
        <div
          className={`text-[var(--nook-ink)] ${
            passed ? "text-sm" : "text-base font-medium"
          } ${isJp ? "leading-loose" : "leading-relaxed"}`}
        >
          {passed && (
            <>
              <span className="font-semibold text-[var(--nook-ink)]">
                {t.study.anotherWay}:
              </span>{" "}
            </>
          )}
          {passed && alternativeOps ? (
            <AlternativeHighlightedText ops={alternativeOps} isJp={isJp} />
          ) : isJp ? (
            <RubyText text={modelAnswer} showAll />
          ) : (
            modelAnswer
          )}
        </div>
      )}

      {(!passed || !showModelBox) && feedback && (
        <div
          className={`text-sm ${isJp ? "leading-[2]" : "leading-relaxed"} ${
            !passed && showModelBox
              ? "text-[var(--nook-ink-muted)]"
              : "text-[var(--nook-ink)]"
          }`}
        >
          {isJp ? <RubyText text={feedback} showAll /> : feedback}
        </div>
      )}

      {unmatchedSlips.length > 0 && <SlipInlineFallback slips={unmatchedSlips} />}
    </div>
  );
}
