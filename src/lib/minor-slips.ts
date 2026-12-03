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

/**
 * Classify minor slips as "accent" when every slip differs only by diacritics
 * (e.g. verifiées -> vérifiées, tres -> très), or "spelling" otherwise.
 */
export function classifyMinorSlips(slips: MinorSlip[]): "accent" | "spelling" {
  if (slips.length === 0) return "spelling";
  const allAccentOnly = slips.every(
    (slip) => stripDiacriticsLower(slip.typed) === stripDiacriticsLower(slip.corrected)
  );
  return allAccentOnly ? "accent" : "spelling";
}
