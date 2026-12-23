import type { Language } from "@/types/nook";

export interface NuanceOptionDiffPart {
  prefix: string;
  diff: string;
  suffix: string;
}

const MIN_OVERLAP_RATIO = 0.4;
const MIN_SHARED_CHARS = 4;
const KANJI_RE = /[\u4e00-\u9fff\u3400-\u4dbf々]/;
const LATIN_WORD_CHAR_RE = /[\p{L}\p{N}'’\-]/u;
const JP_CASE_PARTICLE_RE = /[でにをがはへともの]/;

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

  // 1. Longest common prefix (character-level)
  let prefixLen = 0;
  while (
    prefixLen < minLen &&
    texts.every((t) => t[prefixLen] === texts[0][prefixLen])
  ) {
    prefixLen += 1;
  }

  // 2. Longest common suffix (character-level, without overlapping prefix)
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

  // 3. Snap boundaries cleanly by language so we never split mid-word (FR) or mid-kanji-compound (JP)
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
