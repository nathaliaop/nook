import type { ReadingGlossaryEntry } from "@/data/graded-reading-types";
import { stripInlineRuby } from "@/lib/reading-progress";
import type { Language, StudyItem, VocabPayload } from "@/types/nook";

export interface ReadingAudioChunk {
  index: number;
  paragraphIndex: number;
  text: string;
}

export interface WordDefinitionEntry {
  word: string;
  reading?: string;
  meaning: string;
  /** Lowercased / normalized lookup key */
  key: string;
  /** True when the entry comes from the chapter's curated glossary */
  fromGlossary: boolean;
}

export interface TextWordSegment {
  text: string;
  entry?: WordDefinitionEntry;
}

/**
 * Split a reading chapter into natural sentence-level chunks for reliable
 * Play / Pause resume and scrubbing across all browsers (including iOS Safari).
 */
export function splitChapterIntoAudioChunks(
  paragraphs: ReadonlyArray<{ text: string }>,
  language: Language
): ReadingAudioChunk[] {
  const chunks: ReadingAudioChunk[] = [];

  paragraphs.forEach((para, paragraphIndex) => {
    const plain = stripInlineRuby(para.text).trim();
    if (!plain) return;

    const rawSentences =
      language === "JP"
        ? splitJapaneseSentences(plain)
        : splitFrenchSentences(plain);

    for (const sentence of rawSentences) {
      const cleaned = sentence.trim();
      if (!cleaned) continue;
      chunks.push({
        index: chunks.length,
        paragraphIndex,
        text: cleaned,
      });
    }
  });

  return chunks;
}

function splitJapaneseSentences(text: string): string[] {
  const out: string[] = [];
  let buf = "";
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    buf += ch;
    if (ch === "。" || ch === "！" || ch === "？") {
      // Keep immediately trailing closing quotes/brackets attached to this sentence
      while (
        i + 1 < text.length &&
        (text[i + 1] === "」" || text[i + 1] === "』" || text[i + 1] === "）")
      ) {
        i++;
        buf += text[i];
      }
      if (buf.trim()) out.push(buf.trim());
      buf = "";
    }
  }
  if (buf.trim()) out.push(buf.trim());
  return out;
}

function splitFrenchSentences(text: string): string[] {
  // Split after sentence-ending punctuation (including closing guillemets/quotes) followed by whitespace
  const parts = text.split(/(?<=[.!?…][»”"’)]*)(?=\s+)/u);
  const merged: string[] = [];
  for (const part of parts) {
    const trimmed = part.trim();
    if (!trimmed) continue;
    // Merge short standalone punctuation or attribution fragments like "— J. »"
    if (merged.length > 0 && trimmed.length <= 6 && /^[—–\-«»"'.,!?\s\w]{1,6}$/u.test(trimmed)) {
      merged[merged.length - 1] = `${merged[merged.length - 1]} ${trimmed}`;
    } else {
      merged.push(trimmed);
    }
  }
  return merged;
}

export interface ReadingSentenceSpan {
  /** Original sentence text (preserves inline Japanese ruby annotations) */
  raw: string;
  /** Plain sentence text without inline ruby annotations */
  plain: string;
  /** Start offset in the paragraph's plain text (for clue highlight alignment) */
  plainStart: number;
  /** End offset in the paragraph's plain text */
  plainEnd: number;
}

/**
 * Split a story paragraph into sentence spans while preserving inline ruby
 * annotations and computing exact plain-text offsets for clue highlighting.
 */
export function splitParagraphIntoSentences(
  text: string,
  language: Language
): ReadingSentenceSpan[] {
  const rawSentences =
    language === "JP"
      ? splitJapaneseSentences(text)
      : splitFrenchSentences(text);

  const fullPlain = language === "JP" ? stripInlineRuby(text) : text;
  const spans: ReadingSentenceSpan[] = [];
  let cursor = 0;

  for (const raw of rawSentences) {
    const plain = language === "JP" ? stripInlineRuby(raw) : raw;
    const foundIdx = fullPlain.indexOf(plain, cursor);
    const plainStart = foundIdx >= 0 ? foundIdx : cursor;
    const plainEnd = plainStart + plain.length;
    spans.push({ raw, plain, plainStart, plainEnd });
    cursor = plainEnd;
  }

  return spans;
}

/**
 * Resolve a pre-bundled English or Portuguese sentence translation for a built-in
 * story paragraph when the bundled translation has the exact same sentence count
 * as the source paragraph (0ms, $0). Returns null if sentence counts differ.
 */
export function getBundledSentenceTranslation(
  translatedParagraph: string | undefined,
  sentenceIndex: number,
  expectedSentenceCount: number
): string | null {
  if (!translatedParagraph || expectedSentenceCount <= 0 || sentenceIndex < 0) {
    return null;
  }
  const trimmed = translatedParagraph.trim();
  if (!trimmed) return null;
  if (expectedSentenceCount === 1) return trimmed;
  const parts = splitFrenchSentences(trimmed);
  if (parts.length !== expectedSentenceCount) return null;
  return parts[sentenceIndex]?.trim() || null;
}

const FR_ARTICLE_PREFIX = /^(?:l['’]|le\s+|la\s+|les\s+|un\s+|une\s+|des\s+|du\s+|de\s+l['’]|de\s+la\s+|au\s+|aux\s+)/i;

function normalizeFrMatchKey(s: string): string {
  return s
    .trim()
    .toLowerCase()
    .replace(/[’']/g, "'")
    .replace(/\s+/g, " ");
}

function stripFrArticle(s: string): string {
  return s.replace(FR_ARTICLE_PREFIX, "").trim();
}

export interface ReadingWordLookup {
  exactMap: Map<string, WordDefinitionEntry>;
  /** Sorted longest-first entries for inline highlighting/matching */
  inlineMatchers: Array<{ pattern: string; entry: WordDefinitionEntry }>;
  /** French verb stem matchers (e.g. guetter -> guett*) for inflected glossary verbs */
  frVerbStems: Array<{ stem: string; entry: WordDefinitionEntry }>;
}

/**
 * Build a fast chapter word lookup from the chapter's curated glossary (highest priority)
 * plus matching language vocabulary from the bundled curriculum.
 */
export function buildReadingWordLookup(opts: {
  language: Language;
  glossary: ReadonlyArray<ReadingGlossaryEntry>;
  allItems: ReadonlyArray<StudyItem>;
  ptGlossaryMeanings?: ReadonlyArray<string>;
}): ReadingWordLookup {
  const { language, glossary, allItems, ptGlossaryMeanings } = opts;
  const exactMap = new Map<string, WordDefinitionEntry>();
  const inlineMatchers: Array<{ pattern: string; entry: WordDefinitionEntry }> = [];
  const frVerbStems: Array<{ stem: string; entry: WordDefinitionEntry }> = [];
  const seenPatterns = new Set<string>();

  const registerExact = (key: string, entry: WordDefinitionEntry, overwrite = false) => {
    if (!key) return;
    if (overwrite || !exactMap.has(key)) {
      exactMap.set(key, entry);
    }
  };

  const registerInline = (pattern: string, entry: WordDefinitionEntry) => {
    const clean = pattern.trim();
    if (!clean) return;
    const dedupeKey = language === "FR" ? normalizeFrMatchKey(clean) : clean;
    if (seenPatterns.has(dedupeKey)) return;
    seenPatterns.add(dedupeKey);
    inlineMatchers.push({ pattern: clean, entry });
  };

  // 1. Curated chapter glossary (highest priority)
  glossary.forEach((g, idx) => {
    const meaning = ptGlossaryMeanings?.[idx] ?? g.meaning;
    const baseEntry: WordDefinitionEntry = {
      word: g.word,
      reading: g.reading,
      meaning,
      key: language === "FR" ? normalizeFrMatchKey(g.word) : g.word.trim(),
      fromGlossary: true,
    };

    if (language === "JP") {
      const clean = g.word.trim();
      registerExact(clean, baseEntry, true);
      registerInline(clean, baseEntry);
      if (clean.endsWith("する") && clean.length > 2) {
        const stem = clean.slice(0, -2);
        registerExact(stem, baseEntry, true);
        registerInline(stem, baseEntry);
      }
      if (clean.startsWith("お") && clean.length > 1) {
        registerExact(clean.slice(1), baseEntry, false);
      }
    } else {
      const clean = g.word.trim();
      const norm = normalizeFrMatchKey(clean);
      registerExact(norm, baseEntry, true);
      registerInline(clean, baseEntry);

      const stripped = stripFrArticle(clean);
      if (stripped && stripped.toLowerCase() !== clean.toLowerCase()) {
        registerExact(normalizeFrMatchKey(stripped), baseEntry, true);
        registerInline(stripped, baseEntry);
      }

      // Support basic conjugated forms of single-word glossary verbs (e.g., guetter -> guette)
      const singleWord = stripped || clean;
      if (!singleWord.includes(" ") && singleWord.length >= 5) {
        const lower = normalizeFrMatchKey(singleWord);
        if (lower.endsWith("er") || lower.endsWith("ir") || lower.endsWith("re")) {
          const stem = lower.slice(0, -2);
          if (stem.length >= 3) {
            frVerbStems.push({ stem, entry: baseEntry });
          }
        }
      }
    }
  });

  // 2. Bundled JP curriculum vocabulary (fills in almost all remaining kanji/vocab words)
  if (language === "JP") {
    for (const item of allItems) {
      if (item.language !== "JP" || item.exerciseType !== "vocab") continue;
      const payload = item.payload as VocabPayload;
      const rawWord = payload.word.trim();
      if (!rawWord) continue;
      // Strip parenthetical annotations like "〜" or "(を)"
      const cleanWord = rawWord.replace(/[〜～]/g, "").replace(/[（(][^）)]*[）)]/g, "").trim();
      if (!cleanWord) continue;
      const entry: WordDefinitionEntry = {
        word: rawWord,
        reading: payload.reading,
        meaning: payload.meaning,
        key: cleanWord,
        fromGlossary: false,
      };
      registerExact(cleanWord, entry, false);
      if (cleanWord.endsWith("します") && cleanWord.length > 3) {
        registerExact(cleanWord.slice(0, -3), entry, false);
      }
      if (cleanWord.endsWith("する") && cleanWord.length > 2) {
        registerExact(cleanWord.slice(0, -2), entry, false);
      }
      // Also register dictionary-ish kanji prefix for common -ます vocab (e.g. 売ります -> 売, 飲みます -> 飲)
      const kanjiPrefix = cleanWord.match(/^[\u4e00-\u9faf\u3005]+/)?.[0];
      if (kanjiPrefix && kanjiPrefix.length >= 1 && !exactMap.has(kanjiPrefix)) {
        registerExact(kanjiPrefix, entry, false);
      }
    }
  }

  inlineMatchers.sort((a, b) => b.pattern.length - a.pattern.length);
  frVerbStems.sort((a, b) => b.stem.length - a.stem.length);

  return { exactMap, inlineMatchers, frVerbStems };
}

/**
 * Look up a definition for a Japanese kanji segment, peeking at immediately following
 * hiragana okurigana (e.g., 古 + い -> 古い, 静 + か -> 静か, 落 + ち着 -> 落ち着く).
 */
export function lookupJpKanjiDefinition(
  kanji: string,
  followingText: string,
  lookup: ReadingWordLookup
): WordDefinitionEntry | undefined {
  const cleanKanji = kanji.trim();
  if (!cleanKanji) return undefined;

  // 1. Check kanji + up to 4 following hiragana characters (longest first)
  const kanaTail = followingText.match(/^[\u3041-\u3096]{1,4}/)?.[0] ?? "";
  for (let len = kanaTail.length; len >= 1; len--) {
    const candidate = cleanKanji + kanaTail.slice(0, len);
    const hit = lookup.exactMap.get(candidate);
    if (hit) return hit;
  }

  // 2. Exact kanji match
  const direct = lookup.exactMap.get(cleanKanji);
  if (direct) return direct;

  // 3. Glossary entry that starts with this kanji compound (e.g., 落ち着く when segment is 落)
  for (const matcher of lookup.inlineMatchers) {
    if (matcher.entry.fromGlossary && matcher.pattern.startsWith(cleanKanji)) {
      return matcher.entry;
    }
  }

  return undefined;
}

const FR_WORD_CHAR = /[\p{L}\p{M}]/u;

/**
 * Split a plain Japanese kana run or French paragraph into plain text and
 * tappable glossary-matched word segments.
 */
export function tokenizeTextWithGlossary(
  text: string,
  language: Language,
  lookup: ReadingWordLookup
): TextWordSegment[] {
  if (!text) return [];
  if (lookup.inlineMatchers.length === 0 && lookup.frVerbStems.length === 0) {
    return [{ text }];
  }

  if (language === "JP") {
    const jpMatchers = lookup.inlineMatchers.filter((m) => m.entry.fromGlossary);
    if (jpMatchers.length === 0) return [{ text }];

    const segments: TextWordSegment[] = [];
    let pos = 0;
    let plainBuf = "";

    while (pos < text.length) {
      let matched: { len: number; entry: WordDefinitionEntry } | null = null;
      for (const m of jpMatchers) {
        if (text.startsWith(m.pattern, pos)) {
          matched = { len: m.pattern.length, entry: m.entry };
          break;
        }
      }
      if (matched) {
        if (plainBuf) {
          segments.push({ text: plainBuf });
          plainBuf = "";
        }
        segments.push({
          text: text.slice(pos, pos + matched.len),
          entry: matched.entry,
        });
        pos += matched.len;
      } else {
        plainBuf += text[pos];
        pos++;
      }
    }
    if (plainBuf) segments.push({ text: plainBuf });
    return segments;
  }

  // French: match multi-word glossary phrases and single words on word boundaries
  const normalizedText = text.toLowerCase().replace(/[’']/g, "'");
  const segments: TextWordSegment[] = [];
  let pos = 0;
  let plainBuf = "";

  const isBoundaryBefore = (idx: number) => idx === 0 || !FR_WORD_CHAR.test(text[idx - 1]);
  const isBoundaryAfter = (idx: number) => idx >= text.length || !FR_WORD_CHAR.test(text[idx]);

  while (pos < text.length) {
    let matched: { len: number; entry: WordDefinitionEntry } | null = null;

    if (isBoundaryBefore(pos)) {
      for (const m of lookup.inlineMatchers) {
        const patNorm = normalizeFrMatchKey(m.pattern);
        if (
          normalizedText.startsWith(patNorm, pos) &&
          isBoundaryAfter(pos + patNorm.length)
        ) {
          matched = { len: patNorm.length, entry: m.entry };
          break;
        }
      }

      // Check inflected French glossary verbs (e.g. guette -> guetter)
      if (!matched && FR_WORD_CHAR.test(text[pos])) {
        let wordEnd = pos;
        while (wordEnd < text.length && FR_WORD_CHAR.test(text[wordEnd])) {
          wordEnd++;
        }
        const wordLower = normalizedText.slice(pos, wordEnd);
        for (const vs of lookup.frVerbStems) {
          if (wordLower.startsWith(vs.stem) && wordLower.length <= vs.stem.length + 6) {
            matched = { len: wordEnd - pos, entry: vs.entry };
            break;
          }
        }
      }
    }

    if (matched) {
      if (plainBuf) {
        segments.push({ text: plainBuf });
        plainBuf = "";
      }
      segments.push({
        text: text.slice(pos, pos + matched.len),
        entry: matched.entry,
      });
      pos += matched.len;
    } else {
      plainBuf += text[pos];
      pos++;
    }
  }

  if (plainBuf) segments.push({ text: plainBuf });
  return segments;
}
