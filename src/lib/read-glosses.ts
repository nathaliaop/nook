import { parseRubySegments, stripInlineRuby } from "@/data/seed-helpers";
import { isPreprocessGlossStopword } from "@/lib/gloss-stopwords";
import {
  extractJpLookupTarget,
  getFrenchHomographCacheScope,
  lookupJpKanjiDefinition,
  segmentJpPlainTappableWords,
  splitParagraphIntoSentences,
  tokenizeTextWithGlossary,
  type ReadingWordLookup,
  type WordDefinitionEntry,
} from "@/lib/reading-helpers";
import type { Language } from "@/types/nook";

export const READ_GLOSSES_CACHE_PREFIX = "nook_read_glosses_v1_";
const MAX_CACHED_READ_CHAPTERS = 25;

export const FR_TAPPABLE_WORD_RE =
  /(?<![A-Za-zÀ-ÖØ-öø-ÿŒœÆæ])((?:aujourd|quelqu|presqu|entr)['’][A-Za-zÀ-ÖØ-öø-ÿŒœÆæ]+|jusqu['’](?:à|au|aux)(?![A-Za-zÀ-ÖØ-öø-ÿŒœÆæ])|(?:lorsqu|puisqu|quoiqu|jusqu)(?=['’][A-Za-zÀ-ÖØ-öø-ÿŒœÆæ])|[A-Za-zÀ-ÖØ-öø-ÿŒœÆæ]{2,}(?:-[A-Za-zÀ-ÖØ-öø-ÿŒœÆæ]+)*(?![A-Za-zÀ-ÖØ-öø-ÿŒœÆæ]|['’][A-Za-zÀ-ÖØ-öø-ÿŒœÆæ])|[A-Za-zÀ-ÖØ-öø-ÿŒœÆæ]+(?:-[A-Za-zÀ-ÖØ-öø-ÿŒœÆæ]+)+(?![A-Za-zÀ-ÖØ-öø-ÿŒœÆæ]|['’][A-Za-zÀ-ÖØ-öø-ÿŒœÆæ]))/gi;

const JP_OKURIGANA_SCOPE_RE =
  /^(?!(?:[はをのへぞ]|[がにでともやばかよわね](?:$|[^\u3041-\u3096]|[はがをにへとでのもやばかよわねぞ])))[\u3041-\u3096](?:(?![はがをにへとでのもやばかよわねぞ])[\u3041-\u3096]){0,5}/;

export interface ReadChapterWordInput {
  word: string;
  readingHint?: string;
  cacheScope?: string;
  sampleSentence: string;
}

export interface ReadWordGloss {
  word: string;
  baseWord: string;
  reading?: string;
  meaningEn: string;
  meaningPt: string;
  level?: string;
  readingHint?: string;
  cacheScope?: string;
}

export interface CachedClientReadChapterGlosses {
  glosses: ReadWordGloss[];
  cachedAt: string;
}

export function buildReadChapterCacheKey(
  readingId: string,
  chapterIndex: number,
  language: Language
): string {
  const safeId = readingId.replace(/[^A-Za-z0-9_-]/g, "_").slice(0, 120) || "story";
  const safeCh = Math.max(0, Math.min(999, Math.floor(chapterIndex)));
  return `read_glosses:${language}:${safeId}:ch${safeCh}`;
}

/**
 * Extract unique tappable words from a Desk Read chapter using the exact same
 * tokenization rules as GradedReaderView, skipping words already covered by
 * Study cards or chapter glossary entries.
 */
export function extractUniqueReadChapterWords(params: {
  paragraphs: ReadonlyArray<{ text: string }>;
  language: Language;
  existingLookup?: ReadingWordLookup;
  maxWords?: number;
}): ReadChapterWordInput[] {
  const { paragraphs, language, existingLookup, maxWords = 240 } = params;
  const seen = new Set<string>();
  const result: ReadChapterWordInput[] = [];

  const pushWord = (
    rawWord: string,
    sampleSentence: string,
    readingHint?: string,
    cacheScope?: string
  ) => {
    if (result.length >= maxWords) return;
    const clean = rawWord.trim();
    if (!clean || /^\d+$/.test(clean)) return;
    if (isPreprocessGlossStopword(clean, language)) return;
    const key = clean.toLowerCase();
    if (seen.has(key)) return;
    seen.add(key);
    result.push({
      word: clean,
      ...(readingHint ? { readingHint: readingHint.trim() } : {}),
      ...(cacheScope ? { cacheScope: cacheScope.trim().toLowerCase() } : {}),
      sampleSentence: sampleSentence.replace(/\s+/g, " ").trim().slice(0, 160),
    });
  };

  for (const para of paragraphs) {
    if (result.length >= maxWords) break;
    const sentences = splitParagraphIntoSentences(para.text, language);
    for (const sent of sentences) {
      if (result.length >= maxWords) break;
      const plainContext = sent.plain;

      if (language === "FR") {
        const tokens = existingLookup
          ? tokenizeTextWithGlossary(sent.raw, "FR", existingLookup)
          : [{ text: sent.raw }];
        let offset = 0;
        for (const tok of tokens) {
          if (!tok.entry) {
            FR_TAPPABLE_WORD_RE.lastIndex = 0;
            let match: RegExpExecArray | null;
            while ((match = FR_TAPPABLE_WORD_RE.exec(tok.text)) !== null) {
              const word = match[1];
              const scope = getFrenchHomographCacheScope(
                word,
                sent.raw.slice(0, offset + match.index)
              );
              pushWord(word, plainContext, undefined, scope);
              if (result.length >= maxWords) break;
            }
          }
          offset += tok.text.length;
          if (result.length >= maxWords) break;
        }
        continue;
      }

      // Japanese: walk ruby + kana segments matching GradedReaderView
      const jpSegments = parseRubySegments(sent.raw);
      const plainFull = stripInlineRuby(sent.raw);
      let start = 0;
      for (let i = 0; i < jpSegments.length; i++) {
        if (result.length >= maxWords) break;
        const seg = jpSegments[i];
        const len = (seg.kanji ?? seg.text ?? "").length;

        if (!seg.kanji) {
          const text = seg.text ?? "";
          const kanaTokens = existingLookup
            ? tokenizeTextWithGlossary(text, "JP", existingLookup, {
                startsAfterKanji: i > 0 && Boolean(jpSegments[i - 1]?.kanji),
              })
            : [{ text }];
          for (let kIdx = 0; kIdx < kanaTokens.length; kIdx++) {
            const tok = kanaTokens[kIdx];
            if (!tok.entry) {
              const leadingKanji = kIdx === 0 && i > 0 ? jpSegments[i - 1]?.kanji : undefined;
              const precededByTeDe =
                kIdx > 0 && /[てで]$/.test(kanaTokens[kIdx - 1].text);
              const plainSegs = segmentJpPlainTappableWords(tok.text, {
                leadingKanji,
                precededByTeDe,
              });
              for (const ps of plainSegs) {
                pushWord(ps.text, plainContext);
                if (result.length >= maxWords) break;
              }
            }
            if (result.length >= maxWords) break;
          }
        } else {
          const nextSeg = jpSegments[i + 1];
          const followingPlain = nextSeg && !nextSeg.kanji ? (nextSeg.text ?? "") : "";
          const defEntry = existingLookup
            ? lookupJpKanjiDefinition(seg.kanji, followingPlain, existingLookup, {
                plainSentence: plainFull,
                start,
                end: start + len,
                furigana: seg.furigana,
              })
            : undefined;
          if (!defEntry) {
            const target = extractJpLookupTarget(
              seg.kanji,
              plainFull,
              start,
              start + len,
              existingLookup
            );
            const afterKanji = plainFull.slice(start + len);
            const okuriganaScope = !target.isCompound
              ? (afterKanji.match(JP_OKURIGANA_SCOPE_RE)?.[0] ?? "")
              : "";
            pushWord(
              target.word,
              plainContext,
              target.isCompound ? undefined : seg.furigana,
              okuriganaScope || undefined
            );
          }
        }

        start += len;
      }
    }
  }

  return result;
}

/**
 * Resolve a preprocessed Read chapter gloss if compatible with the tapped
 * word's Japanese reading hint and French/Japanese homograph context scope.
 */
export function matchPreprocessedReadGloss(params: {
  glossMap: Map<string, ReadWordGloss>;
  word: string;
  language: Language;
  locale: "en" | "pt";
  readingHint?: string;
  cacheScope?: string;
  cacheKey: string;
}): WordDefinitionEntry | null {
  const { glossMap, word, language, locale, readingHint, cacheScope, cacheKey } = params;
  const hit = glossMap.get(word.trim().toLowerCase());
  if (!hit) return null;

  const normScope = cacheScope?.trim().toLowerCase() ?? "";
  const hitScope = hit.cacheScope?.trim().toLowerCase() ?? "";
  if (normScope && hitScope && normScope !== hitScope) {
    return null;
  }

  if (language === "JP") {
    const normHint = readingHint?.trim().toLowerCase() ?? "";
    const hitHint = hit.readingHint?.trim().toLowerCase() ?? "";
    if (normHint && hitHint && normHint !== hitHint) {
      return null;
    }
  }

  const meaning = locale === "pt" ? hit.meaningPt || hit.meaningEn : hit.meaningEn || hit.meaningPt;
  if (!meaning) return null;

  return {
    key: cacheKey,
    word: hit.word,
    baseWord: hit.baseWord || hit.word,
    ...(hit.reading ? { reading: hit.reading } : readingHint ? { reading: readingHint } : {}),
    meaning,
    ...(hit.level ? { level: hit.level } : {}),
    fromGlossary: false,
  };
}

export function sanitizeReadWordGlosses(raw: unknown): ReadWordGloss[] {
  if (!Array.isArray(raw)) return [];
  const out: ReadWordGloss[] = [];
  for (const item of raw) {
    if (!item || typeof item !== "object") continue;
    const obj = item as Record<string, unknown>;
    const word = typeof obj.word === "string" ? obj.word.trim().toLowerCase() : "";
    const baseWord = typeof obj.baseWord === "string" ? obj.baseWord.trim() : "";
    const reading =
      typeof obj.reading === "string" && obj.reading.trim() ? obj.reading.trim() : undefined;
    const meaningEn = typeof obj.meaningEn === "string" ? obj.meaningEn.trim() : "";
    const meaningPt = typeof obj.meaningPt === "string" ? obj.meaningPt.trim() : "";
    const level =
      typeof obj.level === "string" && obj.level.trim() ? obj.level.trim() : undefined;
    const readingHint =
      typeof obj.readingHint === "string" && obj.readingHint.trim()
        ? obj.readingHint.trim()
        : undefined;
    const cacheScope =
      typeof obj.cacheScope === "string" && obj.cacheScope.trim()
        ? obj.cacheScope.trim().toLowerCase()
        : undefined;
    if (!word || (!meaningEn && !meaningPt)) continue;
    out.push({
      word,
      baseWord: baseWord || word,
      ...(reading ? { reading } : {}),
      meaningEn: meaningEn || meaningPt,
      meaningPt: meaningPt || meaningEn,
      ...(level ? { level } : {}),
      ...(readingHint ? { readingHint } : {}),
      ...(cacheScope ? { cacheScope } : {}),
    });
  }
  return out;
}

export function loadCachedReadChapterGlosses(cacheKey: string): ReadWordGloss[] | null {
  if (typeof window === "undefined" || !cacheKey) return null;
  try {
    const raw = window.localStorage.getItem(`${READ_GLOSSES_CACHE_PREFIX}${cacheKey}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return null;
    const rec = parsed as Record<string, unknown>;
    const glosses = sanitizeReadWordGlosses(rec.glosses);
    return glosses.length > 0 ? glosses : null;
  } catch {
    return null;
  }
}

export function saveCachedReadChapterGlosses(
  cacheKey: string,
  glosses: ReadWordGloss[]
): void {
  if (typeof window === "undefined" || !cacheKey || glosses.length === 0) return;
  try {
    const payload: CachedClientReadChapterGlosses = {
      glosses,
      cachedAt: new Date().toISOString(),
    };
    window.localStorage.setItem(
      `${READ_GLOSSES_CACHE_PREFIX}${cacheKey}`,
      JSON.stringify(payload)
    );

    const keys: Array<{ key: string; cachedAt: string }> = [];
    for (let i = 0; i < window.localStorage.length; i++) {
      const k = window.localStorage.key(i);
      if (!k || !k.startsWith(READ_GLOSSES_CACHE_PREFIX)) continue;
      let cachedAt = "";
      try {
        const parsed = JSON.parse(window.localStorage.getItem(k) ?? "") as {
          cachedAt?: string;
        };
        if (typeof parsed?.cachedAt === "string") cachedAt = parsed.cachedAt;
      } catch {
        // Treat unreadable entry as oldest
      }
      keys.push({ key: k, cachedAt });
    }
    if (keys.length > MAX_CACHED_READ_CHAPTERS) {
      keys.sort((a, b) => a.cachedAt.localeCompare(b.cachedAt));
      for (const old of keys.slice(0, keys.length - MAX_CACHED_READ_CHAPTERS)) {
        window.localStorage.removeItem(old.key);
      }
    }
  } catch {
    // Ignore localStorage quota or private-browsing errors
  }
}

const inFlightClientReadGlosses = new Map<string, Promise<ReadWordGloss[] | null>>();
const attemptedEmptyReadGlossKeys = new Set<string>();

/**
 * Fetch (or read from local/Supabase cache) preprocessed bilingual glosses for a Desk Read chapter.
 * Deduplicates concurrent callers across ReadShelfPanel and GradedReaderView.
 */
export async function prewarmReadChapterGlosses(params: {
  readingId: string;
  chapterIndex: number;
  language: Language;
  paragraphs: ReadonlyArray<{ text: string }>;
  existingLookup?: ReadingWordLookup;
  locale: "en" | "pt";
}): Promise<ReadWordGloss[] | null> {
  const cacheKey = buildReadChapterCacheKey(
    params.readingId,
    params.chapterIndex,
    params.language
  );

  const localHit = loadCachedReadChapterGlosses(cacheKey);
  if (localHit && localHit.length > 0) return localHit;
  if (attemptedEmptyReadGlossKeys.has(cacheKey)) return [];

  const existing = inFlightClientReadGlosses.get(cacheKey);
  if (existing) return existing;

  const words = extractUniqueReadChapterWords({
    paragraphs: params.paragraphs,
    language: params.language,
    existingLookup: params.existingLookup,
  });
  if (words.length === 0) {
    attemptedEmptyReadGlossKeys.add(cacheKey);
    return [];
  }

  const promise = (async (): Promise<ReadWordGloss[] | null> => {
    try {
      const res = await fetch("/api/read/glosses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          cacheKey,
          language: params.language,
          words,
          uiLocale: params.locale,
        }),
      });
      if (!res.ok) return null;
      const data = (await res.json().catch(() => null)) as {
        status?: string;
        glosses?: unknown;
      } | null;
      if (data?.status !== "ready") return null;
      const sanitized = sanitizeReadWordGlosses(data.glosses);
      if (sanitized.length > 0) {
        saveCachedReadChapterGlosses(cacheKey, sanitized);
      } else {
        attemptedEmptyReadGlossKeys.add(cacheKey);
      }
      return sanitized;
    } catch {
      return null;
    } finally {
      inFlightClientReadGlosses.delete(cacheKey);
    }
  })();

  inFlightClientReadGlosses.set(cacheKey, promise);
  return promise;
}

