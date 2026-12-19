import { toHiragana } from "wanakana";
import { annotateJapaneseParts, annotateJapaneseText, segmentWordWithReading } from "@/lib/furigana";
import { expandHiraganaLongVowels, finalizeJapaneseRomaji } from "@/lib/romaji";
import type { Language } from "@/types/nook";

export interface JpParticleTypingHint {
  expectedParticle: "は" | "を" | "へ";
  romajiKey: "ha" | "wo" | "he";
}

export interface TypedAnswerMatchResult {
  passed: boolean;
  /** Present on French answers that matched only after ignoring diacritics (e.g. "parle" vs "parlé"). */
  accentHint?: string;
  /** Present on Japanese Cloze answers that missed only due to a phonetic particle typing slip (wa->ha, o->wo, e->he). */
  particleTypingHint?: JpParticleTypingHint;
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
    .trim();
  return finalizeJapaneseRomaji(folded).replace(/[。、！？!?.,・「」『』〜～\s]+/g, "");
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
}): TypedAnswerMatchResult {
  const cleaned = params.userInput.trim();
  if (!cleaned) return { passed: false };

  const hasSentenceFrame = Boolean(params.before?.trim() || params.after?.trim());

  if (params.language === "JP") {
    const KANJI_RE = /[\u4E00-\u9FFF々]/;
    const ASCII_LATIN_RE = /[A-Za-z]/;
    const INLINE_RUBY_RE = /([\u4E00-\u9FFF々]+)\[[^\]]+\]/g;
    const prepareForReading = (raw: string, stripBrackets: boolean): string => {
      const folded = raw
        .normalize("NFC")
        .replace(/[０-９Ａ-Ｚａ-ｚ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xfee0))
        .replace(/\uFF0D/g, "-")
        .replace(/[＇’‘]/g, "'");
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
      return annotateJapaneseText(prepared, new Set(), true)
        .map((seg) => seg.furigana || seg.text)
        .join("");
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
        const outsideLeft = segStart < ansStart ? segText.slice(0, ansStart - segStart) : "";
        const outsideRight = segEnd > ansEnd ? segText.slice(ansEnd - segStart) : "";
        if (
          (!outsideLeft || segFurigana.startsWith(outsideLeft)) &&
          (!outsideRight || segFurigana.endsWith(outsideRight)) &&
          segFurigana.length >= outsideLeft.length + outsideRight.length
        ) {
          return segFurigana.slice(
            outsideLeft.length,
            segFurigana.length - outsideRight.length
          );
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

    const INLINE_RUBY_PAIR_RE = /([\u4E00-\u9FFF々]+)\[([^\]]+)\]/g;
    const INLINE_RUBY_RUN_RE = /(?:[\u4E00-\u9FFF々]+(?:\[[^\]]+\])?)+/g;
    const JP_CONTEXT_PUNCT_RE = /[\s、。！？!?,.\u3000「」『』（）()・]/g;
    const normalizeJpContext = (text: string): string =>
      text
        .replace(INLINE_RUBY_RE, "$1")
        .replace(JP_CONTEXT_PUNCT_RE, "")
        .replace(/[\u30A1-\u30F6]/g, (ch) => String.fromCharCode(ch.charCodeAt(0) - 0x60));
    const scoreContextSide = (a: string, b: string, fromEnd: boolean): number => {
      if (!a && !b) return 2;
      if (!a || !b) return 0;
      const a1 = fromEnd ? a[a.length - 1] : a[0];
      const b1 = fromEnd ? b[b.length - 1] : b[0];
      if (a1 !== b1) return 0;
      const a2 = fromEnd ? a[a.length - 2] : a[1];
      const b2 = fromEnd ? b[b.length - 2] : b[1];
      return a2 !== undefined && a2 === b2 ? 3 : 2;
    };
    type InlineRubyOccurrence = {
      annotated: string | null;
      left: string;
      right: string;
    };
    const collectInlineRubyIndex = (
      sources: string[]
    ): {
      runsByPlain: Map<string, InlineRubyOccurrence[]>;
      unambiguousTokens: Map<string, string>;
    } => {
      const runsByPlain = new Map<string, InlineRubyOccurrence[]>();
      const unambiguousTokens = new Map<string, string>();
      const prepared = sources
        .filter((s) => Boolean(s))
        .map((s) => prepareForReading(s, false))
        .join("");
      if (!prepared.includes("[")) return { runsByPlain, unambiguousTokens };
      const rawTokenMap = new Map<string, string | null>();
      const bareRuns = new Set<string>();

      INLINE_RUBY_RUN_RE.lastIndex = 0;
      let m: RegExpExecArray | null;
      while ((m = INLINE_RUBY_RUN_RE.exec(prepared)) !== null) {
        const rawRun = m[0];
        const plainRun = rawRun.replace(INLINE_RUBY_RE, "$1");
        const annotated = rawRun.includes("[") ? rawRun : null;
        const left = normalizeJpContext(prepared.slice(0, m.index)).slice(-2);
        const right = normalizeJpContext(prepared.slice(m.index + rawRun.length)).slice(0, 2);
        const list = runsByPlain.get(plainRun);
        if (list) {
          list.push({ annotated, left, right });
        } else {
          runsByPlain.set(plainRun, [{ annotated, left, right }]);
        }
        if (!annotated) {
          bareRuns.add(plainRun);
        } else {
          INLINE_RUBY_PAIR_RE.lastIndex = 0;
          let pm: RegExpExecArray | null;
          while ((pm = INLINE_RUBY_PAIR_RE.exec(rawRun)) !== null) {
            const kanji = pm[1];
            const token = `${kanji}[${pm[2]}]`;
            if (!rawTokenMap.has(kanji)) {
              rawTokenMap.set(kanji, token);
            } else if (rawTokenMap.get(kanji) !== token) {
              rawTokenMap.set(kanji, null);
            }
          }
          const leftoverBare = rawRun.replace(INLINE_RUBY_PAIR_RE, "");
          if (leftoverBare) {
            for (const bareMatch of leftoverBare.matchAll(/[\u4E00-\u9FFF々]+/g)) {
              bareRuns.add(bareMatch[0]);
            }
          }
        }
      }
      for (const [k, v] of rawTokenMap.entries()) {
        if (v !== null && !bareRuns.has(k)) {
          unambiguousTokens.set(k, v);
        }
      }
      return { runsByPlain, unambiguousTokens };
    };
    const projectInlineRubyOntoInput = (
      preparedInput: string,
      rubyIndex: {
        runsByPlain: Map<string, InlineRubyOccurrence[]>;
        unambiguousTokens: Map<string, string>;
      }
    ): string | null => {
      const { runsByPlain, unambiguousTokens } = rubyIndex;
      if (runsByPlain.size === 0 && unambiguousTokens.size === 0) return null;
      const userMatches = [...preparedInput.matchAll(/[\u4E00-\u9FFF々]+/g)];
      if (userMatches.length === 0) return null;

      const userRunTotals = new Map<string, number>();
      for (const um of userMatches) {
        userRunTotals.set(um[0], (userRunTotals.get(um[0]) ?? 0) + 1);
      }
      const userRunSeen = new Map<string, number>();
      const tokenKeysByLen = [...unambiguousTokens.keys()].sort((a, b) => b.length - a.length);

      let changed = false;
      let lastIdx = 0;
      let out = "";
      for (const um of userMatches) {
        const run = um[0];
        const start = um.index ?? 0;
        out += preparedInput.slice(lastIdx, start);
        lastIdx = start + run.length;

        const occIdx = userRunSeen.get(run) ?? 0;
        userRunSeen.set(run, occIdx + 1);

        const srcOccs = runsByPlain.get(run);
        if (srcOccs && srcOccs.length > 0) {
          const firstAnn = srcOccs[0].annotated;
          const allSame = srcOccs.every((o) => o.annotated === firstAnn);
          let chosen: string | null = null;
          if (allSame) {
            chosen = firstAnn;
          } else {
            const userLeft = normalizeJpContext(preparedInput.slice(0, start)).slice(-2);
            const userRight = normalizeJpContext(preparedInput.slice(lastIdx)).slice(0, 2);
            let bestScore = -1;
            let bestWinners: InlineRubyOccurrence[] = [];
            for (const occ of srcOccs) {
              const score =
                scoreContextSide(userLeft, occ.left, true) +
                scoreContextSide(userRight, occ.right, false);
              if (score > bestScore) {
                bestScore = score;
                bestWinners = [occ];
              } else if (score === bestScore) {
                bestWinners.push(occ);
              }
            }
            if (
              bestScore > 0 &&
              bestWinners.every((w) => w.annotated === bestWinners[0].annotated)
            ) {
              chosen = bestWinners[0].annotated;
            } else if (userRunTotals.get(run) === srcOccs.length) {
              chosen = srcOccs[occIdx].annotated;
            }
          }
          if (chosen) {
            changed = true;
            out += chosen;
          } else {
            out += run;
          }
          continue;
        }

        // Only split a multi-kanji run when it is completely covered by unambiguous inline ruby
        // entries, never corrupting an unrelated compound like 開始.
        if (tokenKeysByLen.length > 0) {
          let pos = 0;
          let built = "";
          let covered = true;
          while (pos < run.length) {
            let matchedKey: string | null = null;
            for (const key of tokenKeysByLen) {
              if (run.startsWith(key, pos)) {
                matchedKey = key;
                break;
              }
            }
            if (!matchedKey) {
              covered = false;
              break;
            }
            built += unambiguousTokens.get(matchedKey);
            pos += matchedKey.length;
          }
          if (covered) {
            changed = true;
            out += built;
            continue;
          }
        }

        out += run;
      }
      out += preparedInput.slice(lastIdx);
      return changed ? out : null;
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
      normCand: string;
      candKanaU: string;
      candKanaO: string;
      candKanaKeepChoon: string;
      candReadingU: string;
      candReadingO: string;
      candReadingKeepChoon: string;
      projectedInputU?: string;
      projectedInputO?: string;
      projectedInputKeepChoon?: string;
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

      let projectedInputU: string | undefined;
      let projectedInputO: string | undefined;
      let projectedInputKeepChoon: string | undefined;
      if (inputHasKanji && inlineRubySources && inlineRubySources.length > 0) {
        const rubyIndex = collectInlineRubyIndex(inlineRubySources);
        const projected = projectInlineRubyOntoInput(preparedInputForReading, rubyIndex);
        if (projected) {
          const projectedRaw =
            !isFullSentence && hasSentenceFrame
              ? extractContextBlankReading(beforeStr, projected, afterStr, false)
              : annotateJapaneseText(projected, new Set(), true)
                  .map((seg) => seg.furigana || seg.text)
                  .join("");
          const projectedNorm = normalizeJapanese(projectedRaw);
          if (projectedNorm) {
            projectedInputU = safeKatakanaToHiragana(projectedNorm, "u");
            projectedInputO = safeKatakanaToHiragana(projectedNorm, "o");
            projectedInputKeepChoon = safeKatakanaToHiragana(projectedNorm, false);
          }
        }
      }

      candidates.push({
        normCand,
        candKanaU,
        candKanaO,
        candKanaKeepChoon,
        candReadingU: safeKatakanaToHiragana(candReadingNorm, "u"),
        candReadingO: safeKatakanaToHiragana(candReadingNorm, "o"),
        candReadingKeepChoon: safeKatakanaToHiragana(candReadingNorm, false),
        projectedInputU,
        projectedInputO,
        projectedInputKeepChoon,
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
          : undefined;
        const fullSources =
          beforeStr.includes("[") || ans.includes("[") || afterStr.includes("[")
            ? [beforeStr, ans, afterStr]
            : undefined;
        pushCandidate(plainFull, true, fullReading, fullSources);
      }
    }

    const passed = candidates.some((cand) => {
      if (
        cand.normCand === normInput ||
        cand.candKanaU === kanaInputU ||
        cand.candKanaO === kanaInputO ||
        cand.candKanaKeepChoon === kanaInputKeepChoon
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
              cand.candReadingU === cand.projectedInputU)) ||
          (cand.candReadingO &&
            (cand.candReadingO === kanaInputO ||
              cand.candReadingO === effReadO ||
              cand.candReadingO === cand.projectedInputO)) ||
          (cand.candReadingKeepChoon &&
            (cand.candReadingKeepChoon === kanaInputKeepChoon ||
              cand.candReadingKeepChoon === effReadKeepChoon ||
              cand.candReadingKeepChoon === cand.projectedInputKeepChoon))
        ) {
          return true;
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
        !candidates.some(
          (c) =>
            c.projectedInputU?.includes(trap.typed) ||
            c.projectedInputO?.includes(trap.typed) ||
            c.projectedInputKeepChoon?.includes(trap.typed)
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
            (cand.projectedInputU !== undefined &&
              matchesSingleParticleSwap(
                cand.projectedInputU,
                cand.candReadingU,
                trap.typed,
                trap.expectedParticle
              )) ||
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
            (cand.projectedInputO !== undefined &&
              matchesSingleParticleSwap(
                cand.projectedInputO,
                cand.candReadingO,
                trap.typed,
                trap.expectedParticle
              )) ||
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
            (cand.projectedInputKeepChoon !== undefined &&
              matchesSingleParticleSwap(
                cand.projectedInputKeepChoon,
                cand.candReadingKeepChoon,
                trap.typed,
                trap.expectedParticle
              ))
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

    return { passed: false };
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

  return { passed: false };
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
