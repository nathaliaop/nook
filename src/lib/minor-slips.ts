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

/**
 * Sanitize AI-reported minor spelling or accent slips so we only highlight
 * words that genuinely appear in the learner's answer and differ from the fix.
 */
export function sanitizeMinorSlips(raw: unknown, userAnswer: string): MinorSlip[] {
  if (!Array.isArray(raw) || !userAnswer.trim()) return [];
  const answerLower = userAnswer.normalize("NFC").toLowerCase();
  const seen = new Set<string>();
  const out: MinorSlip[] = [];

  for (const entry of raw) {
    if (!entry || typeof entry !== "object") continue;
    const obj = entry as { typed?: unknown; corrected?: unknown };
    if (typeof obj.typed !== "string" || typeof obj.corrected !== "string") continue;
    const typed = obj.typed.normalize("NFC").trim();
    const corrected = obj.corrected.normalize("NFC").trim();
    if (!typed || !corrected || typed === corrected) continue;
    if (typed.length > 80 || corrected.length > 80) continue;

    const key = typed.toLowerCase();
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
      if (a[i].toLowerCase() === b[j].toLowerCase() && a[i] === b[j]) {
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
    if (a[i] === b[j]) {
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

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, (ch) => `\\${ch}`);
}

function stripDiacriticsLower(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

/**
 * When a learner types a full sentence into a French Cloze blank and misses an
 * accent on the target word, extract just the slipped word matching `accentHint`
 * so character-level diffing never highlights the entire sentence.
 */
export function resolveClozeAccentTypedWord(typed: string, accentHint: string): string {
  const cleanTyped = typed.trim();
  const cleanHint = accentHint.trim();
  if (!cleanTyped || !cleanHint) return cleanTyped;
  const plainTyped = stripDiacriticsLower(cleanTyped);
  const plainHint = stripDiacriticsLower(cleanHint);
  if (plainTyped === plainHint) return cleanTyped;
  const idx = plainTyped.indexOf(plainHint);
  if (idx >= 0) {
    // Map code-unit offset safely by scanning NFC words
    const tokens = cleanTyped.match(/[\p{L}\p{N}''-]+/gu) ?? [];
    for (const token of tokens) {
      if (stripDiacriticsLower(token) === plainHint) {
        return token;
      }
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
    const re = new RegExp(escapeRegex(needle), "giu");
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
      matches.push({ start, end, slip });
    }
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

export interface InlineDiffOp {
  type: "equal" | "replace" | "insert" | "delete";
  typed?: string;
  corrected?: string;
}

/**
 * Compute localized inline diff ops between a learner's wrong Produce/Transform
 * answer and the AI's corrected model answer. Returns `null` when the answer is
 * empty, identical, or too far apart (< 50% similarity or > 4 separate edits)
 * so the UI cleanly falls back to showing the full corrected sentence.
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
    return text.match(/[\p{L}\p{N}]+(?:['’'-][\p{L}\p{N}]+)*|\s+|[^\s\p{L}\p{N}]+/gu) ?? [text];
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
      // Preserve leading/trailing whitespace outside strike/insert spans
      const leadSpace = (del.match(/^\s+/)?.[0] ?? ins.match(/^\s+/)?.[0] ?? "");
      const trailSpace = (del.match(/\s+$/)?.[0] ?? ins.match(/\s+$/)?.[0] ?? "");
      if (leadSpace) {
        ops.push({ type: "equal", typed: leadSpace, corrected: leadSpace });
      }
      if (delTrim && insTrim) {
        ops.push({ type: "replace", typed: delTrim, corrected: insTrim });
      } else if (delTrim) {
        ops.push({ type: "delete", typed: delTrim });
      } else {
        ops.push({ type: "insert", corrected: insTrim });
      }
      if (trailSpace) {
        ops.push({ type: "equal", typed: trailSpace, corrected: trailSpace });
      }
    }
  }

  // Merge adjacent equal ops created by whitespace extraction
  const merged: InlineDiffOp[] = [];
  for (const op of ops) {
    const prev = merged[merged.length - 1];
    if (op.type === "equal" && prev?.type === "equal") {
      prev.typed = (prev.typed ?? "") + (op.typed ?? "");
      prev.corrected = (prev.corrected ?? "") + (op.corrected ?? "");
    } else {
      merged.push(op);
    }
  }

  const editOps = merged.filter((op) => op.type !== "equal");
  if (editOps.length === 0 || editOps.length > 4) return null;

  const stripSpace = (s: string) => s.replace(/\s+/g, "");
  const matchedChars = merged
    .filter((op) => op.type === "equal")
    .reduce((sum, op) => sum + Array.from(stripSpace(op.typed ?? "")).length, 0);
  const totalChars = Math.max(
    Array.from(stripSpace(cleanUser)).length,
    Array.from(stripSpace(cleanModel)).length
  );
  if (totalChars === 0 || matchedChars / totalChars < 0.5) return null;

  return merged;
}
