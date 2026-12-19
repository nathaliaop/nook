import { annotateJapaneseText } from "@/lib/furigana";

export interface MinorSlip {
  typed: string;
  corrected: string;
}

export interface DiffSegment {
  text: string;
  changed: boolean;
}

export interface SentenceSegment {
  text: string;
  slip?: MinorSlip;
}

const MAX_MINOR_SLIPS = 4;
const APOSTROPHE_CHARS = new Set(["'", "’", "‘", "`"]);

function normalizeApostrophes(value: string): string {
  return value.replace(/[’‘`]/g, "'");
}

function buildSlipRegex(needle: string): RegExp {
  return new RegExp(
    escapeRegex(needle)
      .replace(/['’‘`]/g, "['’‘`]")
      .replace(/\s+/g, "\\s+"),
    "giu"
  );
}

/**
 * Sanitize AI-reported minor spelling or accent slips so we only highlight
 * words that genuinely appear in the learner's answer and differ from the fix.
 */
export function sanitizeMinorSlips(raw: unknown, userAnswer: string): MinorSlip[] {
  if (!Array.isArray(raw) || !userAnswer.trim()) return [];
  const answerLower = normalizeApostrophes(userAnswer.normalize("NFC"))
    .replace(/\s+/g, " ")
    .toLowerCase();
  const seen = new Set<string>();
  const out: MinorSlip[] = [];

  for (const entry of raw) {
    if (!entry || typeof entry !== "object") continue;
    const obj = entry as { typed?: unknown; corrected?: unknown };
    if (typeof obj.typed !== "string" || typeof obj.corrected !== "string") continue;
    const originalTyped = obj.typed.normalize("NFC").trim();
    const originalCorrected = obj.corrected.normalize("NFC").trim();
    let typed = originalTyped;
    let corrected = originalCorrected;
    if (!typed || !corrected || normalizeApostrophes(typed) === normalizeApostrophes(corrected)) {
      continue;
    }
    if (typed.length > 80 || corrected.length > 80) continue;
    if (!answerLower.includes(normalizeApostrophes(typed).replace(/\s+/g, " ").toLowerCase())) {
      continue;
    }

    // Trim unchanged shared leading/trailing words so the inline diff never
    // crosses out a word the learner typed correctly (e.g. "Le mairie" -> "Le maire"
    // becomes "mairie" -> "maire").
    const typedWords = typed.split(/\s+/);
    const correctedWords = corrected.split(/\s+/);
    while (
      typedWords.length > 1 &&
      correctedWords.length > 1 &&
      normalizeApostrophes(typedWords[0]) === normalizeApostrophes(correctedWords[0])
    ) {
      typedWords.shift();
      correctedWords.shift();
    }
    while (
      typedWords.length > 1 &&
      correctedWords.length > 1 &&
      normalizeApostrophes(typedWords[typedWords.length - 1]) ===
        normalizeApostrophes(correctedWords[correctedWords.length - 1])
    ) {
      typedWords.pop();
      correctedWords.pop();
    }
    typed = typedWords.join(" ");
    corrected = correctedWords.join(" ");
    if (!typed || !corrected || normalizeApostrophes(typed) === normalizeApostrophes(corrected)) {
      continue;
    }
    // Keep the shared context when the trimmed word also appears elsewhere as a correct
    // word (e.g. "vais a la" -> "a" would also cross out the verb in "Il a dit").
    if (
      typed !== originalTyped &&
      countWholeWordMatches(userAnswer.normalize("NFC"), typed) > 1
    ) {
      typed = originalTyped;
      corrected = originalCorrected;
    }

    // Compare with collapsed whitespace and folded apostrophes (answerLower is normalized)
    // while keeping the raw typed text for display.
    const key = normalizeApostrophes(typed).replace(/\s+/g, " ").toLowerCase();
    if (seen.has(key)) continue;
    if (!answerLower.includes(key)) continue;

    seen.add(key);
    out.push({ typed, corrected });
    if (out.length >= MAX_MINOR_SLIPS) break;
  }

  return out;
}

function mergeSegments(chars: Array<{ ch: string; changed: boolean }>): DiffSegment[] {
  const out: DiffSegment[] = [];
  for (const { ch, changed } of chars) {
    const prev = out[out.length - 1];
    if (prev && prev.changed === changed) {
      prev.text += ch;
    } else {
      out.push({ text: ch, changed });
    }
  }
  return out;
}

function sameDiffChar(a: string, b: string): boolean {
  return a === b || (APOSTROPHE_CHARS.has(a) && APOSTROPHE_CHARS.has(b));
}

/**
 * Compute character-level diff segments between a slipped word and its fix
 * using LCS on Unicode code points. Handles missing accents, multiple accent
 * slips, missing letters, and character swaps cleanly.
 */
export function diffWordChars(
  typed: string,
  corrected: string
): { typedSegments: DiffSegment[]; correctedSegments: DiffSegment[] } {
  const a = Array.from(typed.normalize("NFC"));
  const b = Array.from(corrected.normalize("NFC"));
  const m = a.length;
  const n = b.length;

  if (m === 0 || n === 0 || m * n > 4000) {
    return {
      typedSegments: typed ? [{ text: typed, changed: true }] : [],
      correctedSegments: corrected ? [{ text: corrected, changed: true }] : [],
    };
  }

  // Build LCS table
  const dp: number[][] = Array.from({ length: m + 1 }, () => new Array<number>(n + 1).fill(0));
  for (let i = m - 1; i >= 0; i -= 1) {
    for (let j = n - 1; j >= 0; j -= 1) {
      if (sameDiffChar(a[i], b[j])) {
        dp[i][j] = dp[i + 1][j + 1] + 1;
      } else {
        dp[i][j] = Math.max(dp[i + 1][j], dp[i][j + 1]);
      }
    }
  }

  const typedFlags: Array<{ ch: string; changed: boolean }> = [];
  const correctedFlags: Array<{ ch: string; changed: boolean }> = [];

  let i = 0;
  let j = 0;
  while (i < m && j < n) {
    if (sameDiffChar(a[i], b[j])) {
      typedFlags.push({ ch: a[i], changed: false });
      correctedFlags.push({ ch: b[j], changed: false });
      i += 1;
      j += 1;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      typedFlags.push({ ch: a[i], changed: true });
      i += 1;
    } else {
      correctedFlags.push({ ch: b[j], changed: true });
      j += 1;
    }
  }
  while (i < m) {
    typedFlags.push({ ch: a[i], changed: true });
    i += 1;
  }
  while (j < n) {
    correctedFlags.push({ ch: b[j], changed: true });
    j += 1;
  }

  return {
    typedSegments: mergeSegments(typedFlags),
    correctedSegments: mergeSegments(correctedFlags),
  };
}

const WORD_CHAR_RE = /[\p{L}\p{N}]/u;
const CJK_CHAR_RE = /[\u3040-\u30ff\u3400-\u9fff]/;

function countWholeWordMatches(haystack: string, needle: string): number {
  if (!needle) return 0;
  const isCjk = CJK_CHAR_RE.test(needle);
  const re = buildSlipRegex(needle);
  let count = 0;
  let match: RegExpExecArray | null;
  while ((match = re.exec(haystack)) !== null) {
    const start = match.index;
    const end = start + match[0].length;
    if (!isCjk) {
      const before = start > 0 ? haystack[start - 1] : "";
      const after = end < haystack.length ? haystack[end] : "";
      if ((before && WORD_CHAR_RE.test(before)) || (after && WORD_CHAR_RE.test(after))) {
        continue;
      }
    }
    count += 1;
  }
  return count;
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, (ch) => `\\${ch}`);
}

function stripDiacriticsLower(value: string): string {
  return value
    .replace(/[’‘`]/g, "'")
    .replace(/œ/gi, "oe")
    .replace(/æ/gi, "ae")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

function normalizeAccentComparison(value: string): string {
  return value
    .replace(/[’‘`]/g, "'")
    .replace(/\s*'\s*/g, "'")
    .replace(/\s+/g, " ")
    .toLowerCase();
}

function normalizePlainSearch(value: string): string {
  return stripDiacriticsLower(value)
    .replace(/\s*'\s*/g, "'")
    .replace(/\s+/g, " ");
}

/**
 * When a learner types a full sentence into a French Cloze blank and misses an
 * accent on the target word, extract just the slipped word matching `accentHint`
 * so character-level diffing never highlights the entire sentence.
 */
export function resolveClozeAccentTypedWord(typed: string, accentHint: string): string {
  const cleanTyped = typed.normalize("NFC").trim();
  const cleanHint = accentHint.normalize("NFC").trim();
  if (!cleanTyped || !cleanHint) return cleanTyped;
  const plainTyped = normalizePlainSearch(cleanTyped);
  const plainHint = normalizePlainSearch(cleanHint);
  if (plainTyped === plainHint) return cleanTyped;
  if (plainTyped.indexOf(plainHint) >= 0) {
    const tokenRe = /['’‘`]?[\p{L}\p{N}-]+(?:(?:\s*['’‘`]\s*)[\p{L}\p{N}-]+)*['’‘`]?/gu;
    const hintTokens = (plainHint.match(tokenRe) ?? []).map((t) => normalizePlainSearch(t));
    const typedMatches = [...cleanTyped.matchAll(tokenRe)];
    if (hintTokens.length > 0 && typedMatches.length >= hintTokens.length) {
      const normalizedHint = normalizeAccentComparison(cleanHint);
      let firstMatch: string | null = null;
      for (let i = 0; i <= typedMatches.length - hintTokens.length; i++) {
        let allMatch = true;
        let firstTokenOffset = 0;
        let lastTokenEndOffset: number | null = null;
        for (let j = 0; j < hintTokens.length; j++) {
          const rawToken = typedMatches[i + j][0];
          const normToken = normalizePlainSearch(rawToken);
          if (normToken === hintTokens[j]) continue;

          const startOffsets: number[] = [0];
          if (j === 0) {
            for (let k = 0; k < rawToken.length; k++) {
              const ch = rawToken[k];
              if (!APOSTROPHE_CHARS.has(ch) && ch !== "-") continue;
              if (
                (ch === "-" && hintTokens[j].startsWith("-")) ||
                (APOSTROPHE_CHARS.has(ch) && hintTokens[j].startsWith("'"))
              ) {
                startOffsets.push(k);
              }
              let nextIdx = k + 1;
              while (nextIdx < rawToken.length && /\s/.test(rawToken[nextIdx])) {
                nextIdx += 1;
              }
              if (nextIdx < rawToken.length) startOffsets.push(nextIdx);
            }
          }
          const endOffsets: number[] = [rawToken.length];
          if (j === hintTokens.length - 1) {
            for (let k = 0; k < rawToken.length; k++) {
              const ch = rawToken[k];
              if (ch === "-") {
                if (k > 0) endOffsets.push(k);
                if (hintTokens[j].endsWith("-")) endOffsets.push(k + 1);
              } else if (APOSTROPHE_CHARS.has(ch)) {
                if (k > 0) endOffsets.push(k);
                if (hintTokens[j].endsWith("'")) endOffsets.push(k + 1);
              }
            }
          }

          let matchedElided = false;
          for (const sOff of startOffsets) {
            for (const eOff of endOffsets) {
              if (sOff >= eOff) continue;
              if (normalizePlainSearch(rawToken.slice(sOff, eOff)) === hintTokens[j]) {
                if (j === 0) firstTokenOffset = sOff;
                if (j === hintTokens.length - 1) lastTokenEndOffset = eOff;
                matchedElided = true;
                break;
              }
            }
            if (matchedElided) break;
          }
          if (matchedElided) continue;

          allMatch = false;
          break;
        }
        if (allMatch) {
          const first = typedMatches[i];
          const last = typedMatches[i + hintTokens.length - 1];
          const start = (first.index ?? 0) + firstTokenOffset;
          const end = (last.index ?? 0) + (lastTokenEndOffset ?? last[0].length);
          const slice = cleanTyped.slice(start, end);
          if (firstMatch === null) firstMatch = slice;
          if (normalizeAccentComparison(slice) !== normalizedHint) {
            return slice;
          }
        }
      }
      if (firstMatch !== null) return firstMatch;
    }
  }
  return cleanTyped;
}

/**
 * Segment a full sentence into plain text and matched slip spans (either matching
 * `slip.typed` in the learner's sentence, or `slip.corrected` in the fixed sentence).
 */
export function segmentSentenceWithSlips(
  sentence: string,
  slips: MinorSlip[],
  mode: "typed" | "corrected"
): SentenceSegment[] {
  const normalizedSentence = sentence.normalize("NFC");
  if (!normalizedSentence || slips.length === 0) {
    return normalizedSentence ? [{ text: normalizedSentence }] : [];
  }

  type MatchSpan = { start: number; end: number; slip: MinorSlip };
  const matches: MatchSpan[] = [];

  for (const slip of slips) {
    const needle = (mode === "typed" ? slip.typed : slip.corrected).normalize("NFC");
    if (!needle) continue;
    const isCjk = CJK_CHAR_RE.test(needle);
    const re = buildSlipRegex(needle);
    const slipMatches: MatchSpan[] = [];
    let match: RegExpExecArray | null;
    while ((match = re.exec(normalizedSentence)) !== null) {
      const start = match.index;
      const end = start + match[0].length;
      if (!isCjk) {
        const before = start > 0 ? normalizedSentence[start - 1] : "";
        const after = end < normalizedSentence.length ? normalizedSentence[end] : "";
        if ((before && WORD_CHAR_RE.test(before)) || (after && WORD_CHAR_RE.test(after))) {
          continue;
        }
      }
      slipMatches.push({ start, end, slip });
    }
    // An ambiguous slip (e.g. "a" -> "à" in "Il a donné le livre a Marie", or a single
    // kana like わ -> は in "わたしわがくせいです") cannot be placed safely when it occurs
    // more than once, so leave it unmarked and let the UI show it as a fallback chip.
    if (slipMatches.length > 1 && (!isCjk || Array.from(needle).length === 1)) continue;
    matches.push(...slipMatches);
  }

  if (matches.length === 0) {
    return [{ text: normalizedSentence }];
  }

  matches.sort((a, b) => a.start - b.start || b.end - a.end);

  const out: SentenceSegment[] = [];
  let cursor = 0;
  for (const span of matches) {
    if (span.start < cursor) continue;
    if (span.start > cursor) {
      out.push({ text: normalizedSentence.slice(cursor, span.start) });
    }
    out.push({
      text: normalizedSentence.slice(span.start, span.end),
      slip: span.slip,
    });
    cursor = span.end;
  }
  if (cursor < normalizedSentence.length) {
    out.push({ text: normalizedSentence.slice(cursor) });
  }

  return out;
}

/**
 * Return the learner's sentence with reported minor spelling or accent slips
 * replaced by their corrected forms, so the UI can tell whether `modelAnswer`
 * is genuinely another phrasing or merely the same sentence with the typo fixed.
 */
export function applyMinorSlipsToSentence(sentence: string, slips: MinorSlip[]): string {
  if (!sentence || slips.length === 0) return sentence;
  return segmentSentenceWithSlips(sentence, slips, "typed")
    .map((seg) => (seg.slip ? seg.slip.corrected : seg.text))
    .join("");
}

/**
 * Candidate corrections for slips that segmentSentenceWithSlips left unplaced because
 * the typed word occurs more than once (e.g. "a" -> "à" in "Il a dit a Marie d'aller a Paris").
 * Enumerates all non-empty subsets when occurrences <= 6 (or single/all otherwise) and places
 * applied candidates ahead of unapplied ones so capped searches keep multi-slip combinations.
 */
export function listSlipPlacementVariants(sentence: string, slips: MinorSlip[]): string[] {
  const MAX_VARIANTS = 64;
  let variants = [sentence.normalize("NFC")];
  for (const slip of slips) {
    const needle = slip.typed.normalize("NFC");
    if (!needle) continue;
    const isCjk = CJK_CHAR_RE.test(needle);
    const applied: string[] = [];
    const fallbackUnapplied: string[] = [];
    for (const base of variants) {
      const re = buildSlipRegex(needle);
      const spans: Array<{ start: number; end: number }> = [];
      let match: RegExpExecArray | null;
      while ((match = re.exec(base)) !== null) {
        const start = match.index;
        const end = start + match[0].length;
        if (!isCjk) {
          const before = start > 0 ? base[start - 1] : "";
          const after = end < base.length ? base[end] : "";
          if ((before && WORD_CHAR_RE.test(before)) || (after && WORD_CHAR_RE.test(after))) {
            continue;
          }
        }
        spans.push({ start, end });
      }
      fallbackUnapplied.push(base);
      if (spans.length === 0) continue;
      if (spans.length <= 6) {
        const totalMasks = 1 << spans.length;
        for (let mask = 1; mask < totalMasks; mask += 1) {
          let candidate = base;
          for (let i = spans.length - 1; i >= 0; i -= 1) {
            if (((mask >> i) % 2) === 1) {
              candidate =
                candidate.slice(0, spans[i].start) +
                slip.corrected +
                candidate.slice(spans[i].end);
            }
          }
          applied.push(candidate);
        }
      } else {
        for (const span of spans) {
          applied.push(base.slice(0, span.start) + slip.corrected + base.slice(span.end));
        }
        let all = base;
        for (let i = spans.length - 1; i >= 0; i -= 1) {
          all = all.slice(0, spans[i].start) + slip.corrected + all.slice(spans[i].end);
        }
        applied.push(all);
      }
    }
    variants = Array.from(new Set([...applied, ...fallbackUnapplied])).slice(0, MAX_VARIANTS);
  }
  return variants;
}

export interface InlineDiffOp {
  type: "equal" | "replace" | "insert" | "delete";
  typed?: string;
  corrected?: string;
}

/**
 * Compute localized inline diff ops between a learner's wrong Produce/Transform
 * answer and the AI's corrected model answer. Returns `null` when the answer is
 * empty, identical, or too far apart (< 20% exact backbone, < 35% combined
 * similarity including close single-word fixes, or > 6 separate edits) so the
 * UI cleanly falls back to showing the full corrected sentence.
 */
export function computeInlineSentenceDiff(
  userAnswer: string,
  modelAnswer: string,
  language: "JP" | "FR"
): InlineDiffOp[] | null {
  const normalizeQuotes = (s: string) =>
    s
      .normalize("NFC")
      .trim()
      .replace(/[‘’`´]/g, "'")
      .replace(/[“”]/g, '"');
  const cleanUser = normalizeQuotes(userAnswer);
  const cleanModel = normalizeQuotes(modelAnswer);
  if (!cleanUser || !cleanModel) return null;

  const tokenize = (text: string): string[] => {
    if (language === "JP") {
      return Array.from(text);
    }
    return text.match(/[\p{L}\p{N}]+(?:['’'][\p{L}\p{N}]+)*|\s+|[^\s\p{L}\p{N}]+/gu) ?? [text];
  };

  const a = tokenize(cleanUser);
  const b = tokenize(cleanModel);
  const m = a.length;
  const n = b.length;
  if (m === 0 || n === 0 || m * n > 12000) return null;

  const dp: number[][] = Array.from({ length: m + 1 }, () => new Array<number>(n + 1).fill(0));
  for (let i = m - 1; i >= 0; i -= 1) {
    for (let j = n - 1; j >= 0; j -= 1) {
      if (a[i] === b[j]) {
        dp[i][j] = dp[i + 1][j + 1] + 1;
      } else {
        dp[i][j] = Math.max(dp[i + 1][j], dp[i][j + 1]);
      }
    }
  }

  const rawOps: Array<{ type: "equal" | "delete" | "insert"; text: string }> = [];
  let i = 0;
  let j = 0;
  while (i < m && j < n) {
    if (a[i] === b[j]) {
      rawOps.push({ type: "equal", text: a[i] });
      i += 1;
      j += 1;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      rawOps.push({ type: "delete", text: a[i] });
      i += 1;
    } else {
      rawOps.push({ type: "insert", text: b[j] });
      j += 1;
    }
  }
  while (i < m) {
    rawOps.push({ type: "delete", text: a[i] });
    i += 1;
  }
  while (j < n) {
    rawOps.push({ type: "insert", text: b[j] });
    j += 1;
  }

  // Merge consecutive delete/insert runs into clean replace/insert/delete chunks
  const ops: InlineDiffOp[] = [];
  let idx = 0;
  while (idx < rawOps.length) {
    if (rawOps[idx].type === "equal") {
      let text = "";
      while (idx < rawOps.length && rawOps[idx].type === "equal") {
        text += rawOps[idx].text;
        idx += 1;
      }
      ops.push({ type: "equal", typed: text, corrected: text });
    } else {
      let del = "";
      let ins = "";
      while (idx < rawOps.length && rawOps[idx].type !== "equal") {
        if (rawOps[idx].type === "delete") del += rawOps[idx].text;
        else ins += rawOps[idx].text;
        idx += 1;
      }
      const delTrim = del.trim();
      const insTrim = ins.trim();
      if (!delTrim && !insTrim) {
        ops.push({ type: "equal", typed: ins || del, corrected: ins || del });
        continue;
      }
      // Preserve leading/trailing whitespace outside replace spans without emitting
      // whitespace-only replace ops when one side has only spaces.
      const delLead = del.match(/^\s+/)?.[0] ?? "";
      const insLead = ins.match(/^\s+/)?.[0] ?? "";
      const delTrail = del.match(/\s+$/)?.[0] ?? "";
      const insTrail = ins.match(/\s+$/)?.[0] ?? "";
      if (!delTrim && insTrim) {
        let sharedLeadLen = 0;
        while (
          sharedLeadLen < del.length &&
          sharedLeadLen < insLead.length &&
          del[sharedLeadLen] === insLead[sharedLeadLen]
        ) {
          sharedLeadLen += 1;
        }
        const sharedLead = del.slice(0, sharedLeadLen);
        const remDel = del.slice(sharedLeadLen);
        let sharedTrailLen = 0;
        while (
          sharedTrailLen < remDel.length &&
          sharedTrailLen < insTrail.length &&
          remDel[remDel.length - 1 - sharedTrailLen] ===
            insTrail[insTrail.length - 1 - sharedTrailLen]
        ) {
          sharedTrailLen += 1;
        }
        const sharedTrail =
          sharedTrailLen > 0 ? remDel.slice(remDel.length - sharedTrailLen) : "";
        const extraDel = remDel.slice(0, remDel.length - sharedTrailLen);
        const insCore = ins.slice(sharedLeadLen, ins.length - sharedTrailLen);
        if (sharedLead) {
          ops.push({ type: "equal", typed: sharedLead, corrected: sharedLead });
        }
        if (extraDel) {
          ops.push({ type: "delete", typed: extraDel });
        }
        if (insCore) {
          ops.push({ type: "insert", corrected: insCore });
        }
        if (sharedTrail) {
          ops.push({ type: "equal", typed: sharedTrail, corrected: sharedTrail });
        }
        continue;
      }
      if (delTrim && !insTrim) {
        let sharedLeadLen = 0;
        while (
          sharedLeadLen < delLead.length &&
          sharedLeadLen < ins.length &&
          delLead[sharedLeadLen] === ins[sharedLeadLen]
        ) {
          sharedLeadLen += 1;
        }
        const sharedLead = ins.slice(0, sharedLeadLen);
        const remIns = ins.slice(sharedLeadLen);
        let sharedTrailLen = 0;
        while (
          sharedTrailLen < delTrail.length &&
          sharedTrailLen < remIns.length &&
          delTrail[delTrail.length - 1 - sharedTrailLen] ===
            remIns[remIns.length - 1 - sharedTrailLen]
        ) {
          sharedTrailLen += 1;
        }
        const sharedTrail =
          sharedTrailLen > 0 ? remIns.slice(remIns.length - sharedTrailLen) : "";
        const extraIns = remIns.slice(0, remIns.length - sharedTrailLen);
        const delCore = del.slice(sharedLeadLen, del.length - sharedTrailLen);
        if (sharedLead) {
          ops.push({ type: "equal", typed: sharedLead, corrected: sharedLead });
        }
        if (delCore) {
          ops.push({ type: "delete", typed: delCore });
        }
        if (extraIns) {
          ops.push({ type: "insert", corrected: extraIns });
        }
        if (sharedTrail) {
          ops.push({ type: "equal", typed: sharedTrail, corrected: sharedTrail });
        }
        continue;
      }
      const leadSpace = delLead && insLead ? insLead : "";
      const trailSpace = delTrail && insTrail ? insTrail : "";
      const delCore = del.slice(
        leadSpace ? delLead.length : 0,
        trailSpace ? del.length - delTrail.length : del.length
      );
      const insCore = ins.slice(
        leadSpace ? insLead.length : 0,
        trailSpace ? ins.length - insTrail.length : ins.length
      );
      if (leadSpace) {
        ops.push({ type: "equal", typed: leadSpace, corrected: leadSpace });
      }
      if (delCore && insCore) {
        ops.push({ type: "replace", typed: delCore, corrected: insCore });
      } else if (delCore) {
        ops.push({ type: "delete", typed: delCore });
      } else if (insCore) {
        ops.push({ type: "insert", corrected: insCore });
      }
      if (trailSpace) {
        ops.push({ type: "equal", typed: trailSpace, corrected: trailSpace });
      }
    }
  }

  // For Japanese, never strike out a learner's valid kana just because the model
  // answer used kanji (e.g. すずき vs 鈴木) or vice versa when both have the exact same reading.
  const normalizedOps: InlineDiffOp[] =
    language === "JP"
      ? (() => {
          const JP_KANJI_RE = /[\u4e00-\u9fff\u3400-\u4dbf々]/;
          const EMPTY_SET = new Set<string>();
          const toReading = (text: string) =>
            annotateJapaneseText(text, EMPTY_SET, true)
              .map((seg) => seg.furigana ?? seg.text)
              .join("");
          return ops.map((op, idx) => {
            if (op.type === "replace" && op.typed && op.corrected) {
              const hasTypedKanji = JP_KANJI_RE.test(op.typed);
              const hasCorrectedKanji = JP_KANJI_RE.test(op.corrected);
              if (hasTypedKanji !== hasCorrectedKanji) {
                const prevOp = idx > 0 ? ops[idx - 1] : null;
                const nextOp = idx + 1 < ops.length ? ops[idx + 1] : null;
                const prevCtx =
                  prevOp?.type === "equal" ? (prevOp.corrected ?? "").slice(-4) : "";
                const nextCtx =
                  nextOp?.type === "equal" ? (nextOp.corrected ?? "").slice(0, 6) : "";
                const typedReading = toReading(prevCtx + op.typed + nextCtx);
                const correctedReading = toReading(prevCtx + op.corrected + nextCtx);
                if (typedReading && typedReading === correctedReading) {
                  return { type: "equal" as const, typed: op.typed, corrected: op.typed };
                }
              }
            }
            return op;
          });
        })()
      : ops;

  // Merge adjacent equal ops created by whitespace extraction or JP script normalization
  const merged: InlineDiffOp[] = [];
  for (const op of normalizedOps) {
    const prev = merged[merged.length - 1];
    if (op.type === "equal" && prev?.type === "equal") {
      prev.typed = (prev.typed ?? "") + (op.typed ?? "");
      prev.corrected = (prev.corrected ?? "") + (op.corrected ?? "");
    } else {
      merged.push(op);
    }
  }

  // Credit close single-word French replacements (e.g. renové -> rénovée, aimé -> aimée)
  // before coalescing whitespace-separated edit runs.
  const partialMatchedChars =
    language === "FR"
      ? merged.reduce((sum, op) => {
          if (op.type !== "replace" || !op.typed || !op.corrected) return sum;
          if (/\s/.test(op.typed) || /\s/.test(op.corrected)) return sum;
          const maxLen = Math.max(Array.from(op.typed).length, Array.from(op.corrected).length);
          if (maxLen === 0) return sum;
          const unchanged = diffWordChars(op.typed, op.corrected)
            .correctedSegments.filter((seg) => !seg.changed)
            .reduce((acc, seg) => acc + Array.from(seg.text).length, 0);
          return unchanged / maxLen >= 0.5 ? sum + unchanged : sum;
        }, 0)
      : 0;

  // Coalesce consecutive non-equal ops separated only by whitespace so multi-word
  // edits render as one clean struck/green span instead of choppy word-by-word diffs.
  const coalesced: InlineDiffOp[] = [];
  const pushEqual = (text: string) => {
    if (!text) return;
    const prev = coalesced[coalesced.length - 1];
    if (prev?.type === "equal") {
      prev.typed = (prev.typed ?? "") + text;
      prev.corrected = (prev.corrected ?? "") + text;
    } else {
      coalesced.push({ type: "equal", typed: text, corrected: text });
    }
  };
  let cIdx = 0;
  while (cIdx < merged.length) {
    const cur = merged[cIdx];
    if (cur.type === "equal") {
      pushEqual(cur.typed ?? "");
      cIdx += 1;
      continue;
    }
    let typed = cur.typed ?? "";
    let corrected = cur.corrected ?? "";
    while (cIdx + 1 < merged.length) {
      const next = merged[cIdx + 1];
      if (next.type !== "equal") {
        typed += next.typed ?? "";
        corrected += next.corrected ?? "";
        cIdx += 1;
        continue;
      }
      const afterNext = merged[cIdx + 2];
      if (afterNext && afterNext.type !== "equal" && (next.typed ?? "").trim() === "") {
        const hasTyped = typed.trim() !== "" || (afterNext.typed ?? "").trim() !== "";
        const hasCorrected = corrected.trim() !== "" || (afterNext.corrected ?? "").trim() !== "";
        if (hasTyped && hasCorrected) {
          const ws = next.typed ?? "";
          typed += ws + (afterNext.typed ?? "");
          corrected += ws + (afterNext.corrected ?? "");
          cIdx += 2;
          continue;
        }
      }
      break;
    }
    if (typed.trim() && corrected.trim()) {
      let sharedLead = 0;
      while (
        sharedLead < typed.length &&
        sharedLead < corrected.length &&
        /\s/.test(typed[sharedLead]) &&
        typed[sharedLead] === corrected[sharedLead]
      ) {
        sharedLead += 1;
      }
      let sharedTrail = 0;
      while (
        sharedTrail < typed.length - sharedLead &&
        sharedTrail < corrected.length - sharedLead &&
        /\s/.test(typed[typed.length - 1 - sharedTrail]) &&
        typed[typed.length - 1 - sharedTrail] === corrected[corrected.length - 1 - sharedTrail]
      ) {
        sharedTrail += 1;
      }
      if (sharedLead > 0) pushEqual(typed.slice(0, sharedLead));
      coalesced.push({
        type: "replace",
        typed: typed.slice(sharedLead, typed.length - sharedTrail),
        corrected: corrected.slice(sharedLead, corrected.length - sharedTrail),
      });
      if (sharedTrail > 0) pushEqual(typed.slice(typed.length - sharedTrail));
    } else if (typed && corrected) {
      coalesced.push({ type: "delete", typed });
      coalesced.push({ type: "insert", corrected });
    } else if (typed) {
      coalesced.push({ type: "delete", typed });
    } else if (corrected) {
      coalesced.push({ type: "insert", corrected });
    }
    cIdx += 1;
  }

  const editOps = coalesced.filter((op) => op.type !== "equal");
  if (editOps.length === 0 || editOps.length > 6) return null;

  const stripSpace = (s: string) => s.replace(/\s+/g, "");
  const exactMatchedChars = coalesced
    .filter((op) => op.type === "equal")
    .reduce((sum, op) => sum + Array.from(stripSpace(op.typed ?? "")).length, 0);
  const totalChars = Math.max(
    Array.from(stripSpace(cleanUser)).length,
    Array.from(stripSpace(cleanModel)).length
  );
  if (
    totalChars === 0 ||
    exactMatchedChars / totalChars < 0.2 ||
    (exactMatchedChars + partialMatchedChars) / totalChars < 0.35
  ) {
    return null;
  }

  return coalesced;
}
