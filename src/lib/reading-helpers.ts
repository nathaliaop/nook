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

const JP_PURE_HIRAGANA_RE = /^[\u3041-\u3096ー]+$/;

// Ordered longest-first so compound tails like ている / ました match completely
const JP_VERB_TAIL_RE =
  /^(?:ていました|ていません|てしまった|てください|ませんでした|ています|ていない|ておいた|ていった|てしまう|てきた|ていて|ておく|てくる|ていく|てみる|ている|ていた|でいました|でいません|でいます|でいる|でいた|でない|なければ|なかった|たかった|たくない|られない|させない|ました|ません|ましょう|ながら|なくて|られる|られた|させる|させた|ます|ない|たい|たら|たり|ても|れば|よう|て|で|た|だ|る)/;

const JP_I_ADJ_TAIL_RE =
  /^(?:くなかった|かったです|くなくて|ければ|くない|かった|くて|そう|く|い|さ)/;

interface JpConjugatedStem {
  stem: string;
  kind: "verb" | "i_adj";
  entry: WordDefinitionEntry;
}

function extractJpKanaConjugationStems(
  kanaWord: string
): Array<{ stem: string; kind: "verb" | "i_adj" }> {
  const clean = kanaWord
    .trim()
    .replace(/[〜～]/g, "")
    .replace(/[（(][^）)]*[）)]/g, "")
    .trim();
  if (!clean || !JP_PURE_HIRAGANA_RE.test(clean) || clean.length < 3) return [];

  const out: Array<{ stem: string; kind: "verb" | "i_adj" }> = [];
  const add = (stem: string, kind: "verb" | "i_adj") => {
    if (stem.length >= 2) out.push({ stem, kind });
  };

  if (clean.endsWith("します") && clean.length >= 4) {
    // Suru-verb stem (e.g. べんきょうします -> べんきょうし)
    add(clean.slice(0, -2), "verb");
    return out;
  }
  if (clean.endsWith("ます") && clean.length >= 4) {
    // Masu-form verb (e.g. ならべます -> ならべ, ふります -> ふり, あるきます -> あるき)
    const masuStem = clean.slice(0, -2);
    add(masuStem, "verb");
    const last = masuStem.slice(-1);
    const root = masuStem.slice(0, -1);
    if (root.length >= 1) {
      if (last === "り" || last === "ち" || last === "い") {
        add(`${root}っ`, "verb");
      } else if (last === "き") {
        add(`${root}い`, "verb");
      } else if (last === "ぎ") {
        add(`${root}い`, "verb");
      } else if (last === "び" || last === "み" || last === "に") {
        add(`${root}ん`, "verb");
      }
    }
    return out;
  }

  if (clean.endsWith("する") && clean.length >= 4) {
    add(`${clean.slice(0, -2)}し`, "verb");
    return out;
  }

  if (clean.endsWith("る") && clean.length >= 3) {
    const base = clean.slice(0, -1);
    add(base, "verb");
    // Godan -ru stems (e.g. ふる -> ふり / ふっ, なる -> なり / なっ, わかる -> わかり / わかっ)
    if (base.length >= 1) {
      add(`${base}り`, "verb");
      add(`${base}っ`, "verb");
    }
    return out;
  }

  const last = clean.slice(-1);
  const root = clean.slice(0, -1);
  if (root.length >= 2) {
    if (last === "く") {
      add(`${root}き`, "verb");
      add(`${root}い`, "verb");
      add(`${root}か`, "verb");
      return out;
    }
    if (last === "ぐ") {
      add(`${root}ぎ`, "verb");
      add(`${root}い`, "verb");
      add(`${root}が`, "verb");
      return out;
    }
    if (last === "す") {
      add(`${root}し`, "verb");
      add(`${root}さ`, "verb");
      return out;
    }
    if (last === "つ") {
      add(`${root}ち`, "verb");
      add(`${root}っ`, "verb");
      add(`${root}た`, "verb");
      return out;
    }
    if (last === "ぬ") {
      add(`${root}に`, "verb");
      add(`${root}ん`, "verb");
      return out;
    }
    if (last === "ぶ") {
      add(`${root}び`, "verb");
      add(`${root}ん`, "verb");
      add(`${root}ば`, "verb");
      return out;
    }
    if (last === "む") {
      add(`${root}み`, "verb");
      add(`${root}ん`, "verb");
      add(`${root}ま`, "verb");
      return out;
    }
    if (last === "う") {
      add(`${root}い`, "verb");
      add(`${root}っ`, "verb");
      add(`${root}わ`, "verb");
      return out;
    }
    if (last === "い") {
      add(root, "i_adj");
      return out;
    }
  }

  return out;
}

export interface ReadingWordLookup {
  exactMap: Map<string, WordDefinitionEntry>;
  /** Sorted longest-first entries for inline highlighting/matching */
  inlineMatchers: Array<{ pattern: string; entry: WordDefinitionEntry }>;
  /** French verb stem matchers (e.g. guetter -> guett*) for inflected glossary verbs */
  frVerbStems: Array<{ stem: string; entry: WordDefinitionEntry }>;
  /** Japanese kana verb/i-adjective stem matchers indexed by first char */
  jpConjugatedByFirstChar: Map<string, JpConjugatedStem[]>;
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
  const jpConjugatedByFirstChar = new Map<string, JpConjugatedStem[]>();
  const seenPatterns = new Set<string>();
  const seenJpStems = new Set<string>();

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

  const registerJpKanaStems = (kanaWord: string | undefined, entry: WordDefinitionEntry) => {
    if (!kanaWord) return;
    for (const s of extractJpKanaConjugationStems(kanaWord)) {
      const key = `${s.kind}:${s.stem}`;
      if (seenJpStems.has(key)) continue;
      seenJpStems.add(key);
      const first = s.stem[0];
      const bucket = jpConjugatedByFirstChar.get(first);
      if (bucket) {
        bucket.push({ ...s, entry });
      } else {
        jpConjugatedByFirstChar.set(first, [{ ...s, entry }]);
      }
    }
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
      registerJpKanaStems(clean, baseEntry);
      if (g.reading) {
        registerJpKanaStems(g.reading, baseEntry);
      }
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
      const cleanReading = payload.reading
        ?.trim()
        .replace(/[〜～]/g, "")
        .replace(/[（(][^）)]*[）)]/g, "")
        .trim();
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
      // Register conjugated kana stems for verbs and i-adjectives (e.g. ならべる -> ならべている)
      registerJpKanaStems(cleanWord, entry);
      if (cleanReading && cleanReading !== cleanWord) {
        registerJpKanaStems(cleanReading, entry);
      }
      // Register standalone 3+ char pure-hiragana curriculum words (e.g. わたし, ゆっくり, きょう)
      if (JP_PURE_HIRAGANA_RE.test(cleanWord) && cleanWord.length >= 3) {
        registerInline(cleanWord, entry);
      } else if (cleanReading && JP_PURE_HIRAGANA_RE.test(cleanReading) && cleanReading.length >= 3) {
        registerInline(cleanReading, entry);
      }
      // Also register dictionary-ish kanji prefix for common -ます vocab (e.g. 売ります -> 売, 飲みます -> 飲)
      const kanjiPrefix = cleanWord.match(/^[\u4e00-\u9faf\u3005]+/)?.[0];
      if (kanjiPrefix && kanjiPrefix.length >= 1 && !exactMap.has(kanjiPrefix)) {
        registerExact(kanjiPrefix, entry, false);
      }
    }
  }

  inlineMatchers.sort((a, b) => {
    if (b.pattern.length !== a.pattern.length) return b.pattern.length - a.pattern.length;
    return Number(b.entry.fromGlossary) - Number(a.entry.fromGlossary);
  });
  frVerbStems.sort((a, b) => b.stem.length - a.stem.length);
  for (const bucket of jpConjugatedByFirstChar.values()) {
    bucket.sort((a, b) => {
      if (b.stem.length !== a.stem.length) return b.stem.length - a.stem.length;
      return Number(b.entry.fromGlossary) - Number(a.entry.fromGlossary);
    });
  }

  return { exactMap, inlineMatchers, frVerbStems, jpConjugatedByFirstChar };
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
  if (
    lookup.inlineMatchers.length === 0 &&
    lookup.frVerbStems.length === 0 &&
    lookup.jpConjugatedByFirstChar.size === 0
  ) {
    return [{ text }];
  }

  if (language === "JP") {
    const jpMatchers = lookup.inlineMatchers;
    if (jpMatchers.length === 0 && lookup.jpConjugatedByFirstChar.size === 0) {
      return [{ text }];
    }

    const segments: TextWordSegment[] = [];
    let pos = 0;
    let plainBuf = "";

    while (pos < text.length) {
      let matched: { len: number; entry: WordDefinitionEntry } | null = null;

      // 1. Check conjugated hiragana verbs and i-adjectives (e.g. ならべている, ふりました, うれしかった)
      const stemBucket = lookup.jpConjugatedByFirstChar.get(text[pos]);
      if (stemBucket) {
        for (const cand of stemBucket) {
          if (!text.startsWith(cand.stem, pos)) continue;
          const tailSlice = text.slice(pos + cand.stem.length);
          const tailMatch =
            cand.kind === "verb"
              ? tailSlice.match(JP_VERB_TAIL_RE)
              : tailSlice.match(JP_I_ADJ_TAIL_RE);
          if (!tailMatch) continue;
          const tail = tailMatch[0];
          // Require a >=2-char inflection tail on short 2-char stems to avoid particle false positives
          if (cand.stem.length <= 2 && tail.length < 2) continue;
          const totalLen = cand.stem.length + tail.length;
          if (!matched || totalLen > matched.len) {
            matched = { len: totalLen, entry: cand.entry };
          }
        }
      }

      // 2. Check exact glossary / 3+ char kana curriculum matches (prefer glossary or longer match)
      for (const m of jpMatchers) {
        if (text.startsWith(m.pattern, pos)) {
          if (
            !matched ||
            (m.entry.fromGlossary && !matched.entry.fromGlossary) ||
            m.pattern.length > matched.len
          ) {
            matched = { len: m.pattern.length, entry: m.entry };
          }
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
