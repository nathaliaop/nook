"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useAsk } from "@/context/AskProvider";
import { useNook } from "@/context/NookProvider";
import type { GradedReadingItem } from "@/data/graded-reading-types";
import { parseRubySegments, stripInlineRuby } from "@/data/seed-helpers";
import {
  areGradedReadingPtOverlaysLoaded,
  areStudyItemPtOverlaysLoaded,
  getGradedReadingPtOverlay,
  loadGradedReadingPtOverlays,
  loadStudyItemPtOverlays,
} from "@/i18n/localize";
import { useMessages } from "@/i18n/useMessages";
import { getDeskStoryThreadKey } from "@/lib/ask-threads";
import { findClueMatchInParagraphs } from "@/lib/comprehension-evidence";
import { localizeReadingSubtitle, sanitizeReadingSourceUrl } from "@/lib/custom-readings";
import {
  estimateParagraphIndexForProgress,
  formatAudioTime,
  getCachedAudioPublicUrl,
  getReadingAudioKey,
  isCachedAudioKnownMissing,
  markCachedAudioMissing,
} from "@/lib/audio/cached-audio";
import { resolveVocabSpeechText, speakText, stopSpeaking } from "@/lib/audio/tts";
import {
  getMasteredJapaneseWords,
  getStudiedBkbKanjiSet,
  isRubyTokenMastered,
  type MasteredJapaneseWords,
} from "@/lib/furigana";
import {
  buildReadingWordLookup,
  extractJpLookupTarget,
  getBundledSentenceTranslation,
  getFrenchHomographCacheScope,
  jpReadingMatchesFurigana,
  lookupJpKanjiDefinition,
  segmentJpPlainTappableWords,
  splitChapterIntoAudioChunks,
  splitParagraphIntoSentences,
  tokenizeTextWithGlossary,
  type ReadingWordLookup,
  type WordDefinitionEntry,
} from "@/lib/reading-helpers";
import {
  buildReadChapterCacheKey,
  FR_TAPPABLE_WORD_RE,
  loadCachedReadChapterGlosses,
  matchPreprocessedReadGloss,
  type ReadWordGloss,
} from "@/lib/read-glosses";
import {
  getReadingSourceBadgeClass,
  getReadingSourceKind,
  getReadingSourceLabel,
} from "@/lib/reading-source";
import { normalizeCardDefinition } from "@/lib/typography";
import { SEED_STUDY_ITEMS } from "@/data/curriculum-seed";
import {
  buildCurriculumVocabIndex,
  isGrammarPatternVocabWord,
  isWordInCurriculumIndex,
} from "@/lib/vocab-filter";
import type { Language } from "@/types/nook";

const SEED_CURRICULUM_VOCAB_INDEX = buildCurriculumVocabIndex(SEED_STUDY_ITEMS);
import { ReadingComprehensionPanel } from "./ReadingComprehensionPanel";

interface GradedReaderViewProps {
  reading: GradedReadingItem;
  initialChapterIndex: number;
  isCompleted: boolean;
  onBack: () => void;
  onDeleteCustom?: () => void;
}

interface ActiveWordPopover {
  key: string;
  entry: WordDefinitionEntry;
  top: number;
  left: number;
  loading?: boolean;
  isSelection?: boolean;
  contextSentence?: string;
  addedVocabId?: string | null;
  failed?: boolean;
}

interface SelectionAction {
  sentenceKey?: string;
  text: string;
  reading?: string;
  contextSentence: string;
  bundledTranslation?: string;
  top: number;
  left: number;
}

const READING_LOOKUP_CACHE_KEY = "nook_reading_lookup_cache_v3";
const MAX_STORED_LOOKUPS = 250;

function readStoredWordLookup(cacheKey: string): WordDefinitionEntry | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(READING_LOOKUP_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return null;
    if (!Object.hasOwn(parsed, cacheKey)) return null;
    const hit = (parsed as Record<string, unknown>)[cacheKey];
    if (!hit || typeof hit !== "object" || Array.isArray(hit)) return null;
    const rec = hit as Record<string, unknown>;
    if (
      typeof rec.word !== "string" ||
      !rec.word.trim() ||
      typeof rec.meaning !== "string" ||
      !rec.meaning.trim()
    ) {
      return null;
    }
    const baseWord =
      typeof rec.baseWord === "string" && rec.baseWord.trim() ? rec.baseWord.trim() : undefined;
    const reading =
      typeof rec.reading === "string" && rec.reading.trim() ? rec.reading.trim() : undefined;
    const level =
      typeof rec.level === "string" && rec.level.trim() ? rec.level.trim() : undefined;
    return {
      word: rec.word.trim(),
      ...(baseWord ? { baseWord } : {}),
      ...(reading ? { reading } : {}),
      meaning: normalizeCardDefinition(rec.meaning),
      ...(level ? { level } : {}),
      key: cacheKey,
      fromGlossary: Boolean(rec.fromGlossary),
    };
  } catch {
    return null;
  }
}

function writeStoredWordLookup(cacheKey: string, entry: WordDefinitionEntry): void {
  if (typeof window === "undefined") return;
  try {
    const raw = window.localStorage.getItem(READING_LOOKUP_CACHE_KEY);
    const parsed = raw ? (JSON.parse(raw) as unknown) : {};
    const map: Record<string, WordDefinitionEntry> =
      parsed && typeof parsed === "object" && !Array.isArray(parsed)
        ? (parsed as Record<string, WordDefinitionEntry>)
        : {};
    delete map[cacheKey];
    map[cacheKey] = entry;
    const keys = Object.keys(map);
    if (keys.length > MAX_STORED_LOOKUPS) {
      for (const oldKey of keys.slice(0, keys.length - MAX_STORED_LOOKUPS)) {
        delete map[oldKey];
      }
    }
    window.localStorage.setItem(READING_LOOKUP_CACHE_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage quota or private-browsing errors
  }
}

function findStoredWordLevel(
  language: Language,
  word: string,
  baseWord?: string,
  reading?: string,
  memoryCache?: Map<string, WordDefinitionEntry>
): string | undefined {
  const targets = new Set<string>();
  const normWord = normalizeVocabKey(word);
  if (normWord) targets.add(normWord);
  if (baseWord) {
    const normBase = normalizeVocabKey(baseWord);
    if (normBase) targets.add(normBase);
  }
  if (targets.size === 0) return undefined;

  const langPrefix = `${language}:`;
  const matchesEntry = (
    cacheKey: string,
    rec: { word?: unknown; baseWord?: unknown; reading?: unknown; level?: unknown }
  ): string | undefined => {
    if (!cacheKey.startsWith(langPrefix)) return undefined;
    if (typeof rec.level !== "string" || !rec.level.trim()) return undefined;
    const recWord = typeof rec.word === "string" ? normalizeVocabKey(rec.word) : "";
    const recBase = typeof rec.baseWord === "string" ? normalizeVocabKey(rec.baseWord) : "";
    if (!targets.has(recWord) && !targets.has(recBase)) return undefined;
    if (
      language === "JP" &&
      reading &&
      typeof rec.reading === "string" &&
      rec.reading.trim() &&
      !jpReadingMatchesFurigana(rec.reading, reading)
    ) {
      return undefined;
    }
    return rec.level.trim();
  };

  if (memoryCache) {
    for (const [k, v] of memoryCache.entries()) {
      const hit = matchesEntry(k, v);
      if (hit) return hit;
    }
  }

  if (typeof window === "undefined") return undefined;
  try {
    const raw = window.localStorage.getItem(READING_LOOKUP_CACHE_KEY);
    if (!raw) return undefined;
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return undefined;
    const entries = Object.entries(parsed as Record<string, unknown>);
    for (let i = entries.length - 1; i >= 0; i -= 1) {
      const [k, val] = entries[i];
      if (!val || typeof val !== "object" || Array.isArray(val)) continue;
      const hit = matchesEntry(k, val as Record<string, unknown>);
      if (hit) return hit;
    }
  } catch {
    // Ignore storage read errors
  }
  return undefined;
}

function normalizeVocabKey(text: string): string {
  return text
    .trim()
    .toLowerCase()
    .replace(/^[「『"“'‘(]+|[」』"”'’).,。、!?！？]+$/g, "")
    .trim();
}

function isEligibleVocabHighlight(text: string): boolean {
  const clean = text.trim();
  if (clean.length < 1 || clean.length > 40) return false;
  // Skip full multi-sentence highlights
  const sentenceEnds = clean.match(/[。！？.!?]/g) ?? [];
  if (sentenceEnds.length > 1) return false;
  if (sentenceEnds.length === 1 && clean.length > 26) return false;
  return true;
}

interface HighlightSpan {
  start: number;
  end: number;
}

const PHRASE_GLOW_CLASS =
  "rounded-none bg-[var(--nook-accent)]/22 py-0.5 text-[var(--nook-ink)] transition-colors";

function overlapsHighlight(
  segStart: number,
  segEnd: number,
  range: HighlightSpan | null | undefined
): boolean {
  if (!range || range.start < 0 || range.end <= range.start) return false;
  return segStart < range.end && segEnd > range.start;
}

function renderPlainWithHighlight(
  text: string,
  baseOffset: number,
  range: HighlightSpan | null | undefined,
  keyPrefix: string
) {
  if (!range || range.start < 0 || range.end <= range.start) {
    return text;
  }
  const segEnd = baseOffset + text.length;
  const hiStart = Math.max(baseOffset, range.start);
  const hiEnd = Math.min(segEnd, range.end);
  if (hiStart >= hiEnd) {
    return text;
  }
  const before = text.slice(0, hiStart - baseOffset);
  const middle = text.slice(hiStart - baseOffset, hiEnd - baseOffset);
  const after = text.slice(hiEnd - baseOffset);
  return (
    <>
      {before ? <span key={`${keyPrefix}-b`}>{before}</span> : null}
      <mark key={`${keyPrefix}-m`} className={PHRASE_GLOW_CLASS}>
        {middle}
      </mark>
      {after ? <span key={`${keyPrefix}-a`}>{after}</span> : null}
    </>
  );
}

function renderTappablePlainText(params: {
  text: string;
  baseOffset: number;
  pattern?: RegExp;
  segments?: Array<{ start: number; end: number; text: string }>;
  highlightRange: HighlightSpan | null | undefined;
  keyPrefix: string;
  activePopoverKey: string | null;
  contextSentence: string;
  getCacheScope?: (word: string, startInText: number) => string | undefined;
  onLookupWord?: (
    key: string,
    word: string,
    readingHint: string | undefined,
    contextSentence: string,
    el: HTMLElement,
    cacheScope?: string
  ) => void;
}) {
  const {
    text,
    baseOffset,
    pattern,
    segments,
    highlightRange,
    keyPrefix,
    activePopoverKey,
    contextSentence,
    getCacheScope,
    onLookupWord,
  } = params;

  if (!onLookupWord || !text) {
    return renderPlainWithHighlight(text, baseOffset, highlightRange, keyPrefix);
  }

  const spans: Array<{ start: number; word: string }> = [];
  if (segments) {
    for (const seg of segments) {
      spans.push({ start: seg.start, word: seg.text });
    }
  } else if (pattern) {
    pattern.lastIndex = 0;
    let match: RegExpExecArray | null;
    while ((match = pattern.exec(text)) !== null) {
      spans.push({ start: match.index, word: match[1] });
    }
  }

  const nodes: React.ReactNode[] = [];
  let lastIdx = 0;
  let wordIdx = 0;

  for (const { start, word } of spans) {
    if (start > lastIdx) {
      const gap = text.slice(lastIdx, start);
      nodes.push(
        <span key={`${keyPrefix}-g-${wordIdx}`}>
          {renderPlainWithHighlight(
            gap,
            baseOffset + lastIdx,
            highlightRange,
            `${keyPrefix}-gh-${wordIdx}`
          )}
        </span>
      );
    }

    const wordKey = `${keyPrefix}-w-${wordIdx}`;
    const isOpen = activePopoverKey === wordKey;
    const isGlow = overlapsHighlight(
      baseOffset + start,
      baseOffset + start + word.length,
      highlightRange
    );
    const cacheScope = getCacheScope?.(word, start);

    nodes.push(
      <button
        key={wordKey}
        type="button"
        onClick={(e) =>
          onLookupWord(wordKey, word, undefined, contextSentence, e.currentTarget, cacheScope)
        }
        className={`cursor-pointer px-0.5 text-left transition-colors ${
          isGlow
            ? PHRASE_GLOW_CLASS
            : isOpen
              ? "rounded bg-[var(--nook-accent-soft)] text-[var(--nook-ink)]"
              : "rounded hover:bg-[var(--nook-accent-soft)]/50"
        }`}
      >
        {word}
      </button>
    );

    lastIdx = start + word.length;
    wordIdx += 1;
  }

  if (lastIdx < text.length) {
    const tail = text.slice(lastIdx);
    nodes.push(
      <span key={`${keyPrefix}-t`}>
        {renderPlainWithHighlight(
          tail,
          baseOffset + lastIdx,
          highlightRange,
          `${keyPrefix}-th`
        )}
      </span>
    );
  }

  return nodes.length > 0
    ? nodes
    : renderPlainWithHighlight(text, baseOffset, highlightRange, keyPrefix);
}

function InteractiveReadingParagraph({
  text,
  language,
  masteredWords,
  showAllFurigana,
  peekedKeyPrefix,
  peekedWords,
  onTogglePeek,
  lookup,
  activePopoverKey = null,
  onSelectWord,
  onLookupWord,
  shouldIgnoreTap,
  highlightRange,
}: {
  text: string;
  language: Language;
  masteredWords: MasteredJapaneseWords;
  showAllFurigana: boolean;
  peekedKeyPrefix: string;
  peekedWords: Record<string, boolean>;
  onTogglePeek: (key: string) => void;
  lookup?: ReadingWordLookup;
  activePopoverKey?: string | null;
  onSelectWord?: (
    key: string,
    entry: WordDefinitionEntry,
    contextSentence: string,
    el: HTMLElement
  ) => void;
  onLookupWord?: (
    key: string,
    word: string,
    readingHint: string | undefined,
    contextSentence: string,
    el: HTMLElement,
    cacheScope?: string
  ) => void;
  shouldIgnoreTap?: () => boolean;
  highlightRange?: HighlightSpan | null;
}) {
  const plainContext = useMemo(
    () => (language === "JP" ? stripInlineRuby(text) : text).slice(0, 420),
    [language, text]
  );

  const jpSegments = useMemo(
    () => (language === "JP" ? parseRubySegments(text) : []),
    [language, text]
  );

  const frTokens = useMemo(
    () =>
      language === "FR" && lookup
        ? tokenizeTextWithGlossary(text, "FR", lookup)
        : [],
    [language, lookup, text]
  );

  if (language === "FR") {
    if (!lookup || !onSelectWord) {
      return <>{renderPlainWithHighlight(text, 0, highlightRange, peekedKeyPrefix)}</>;
    }
    const frWithOffsets = frTokens.reduce<
      Array<{ tok: (typeof frTokens)[number]; start: number }>
    >((acc, tok) => {
      const prev = acc[acc.length - 1];
      const start = prev ? prev.start + prev.tok.text.length : 0;
      acc.push({ tok, start });
      return acc;
    }, []);
    return (
      <>
        {frWithOffsets.map(({ tok, start }, i) => {
          const end = start + tok.text.length;
          if (!tok.entry) {
            return (
              <span key={i}>
                {renderTappablePlainText({
                  text: tok.text,
                  baseOffset: start,
                  pattern: FR_TAPPABLE_WORD_RE,
                  highlightRange,
                  keyPrefix: `${peekedKeyPrefix}-frp-${i}`,
                  activePopoverKey,
                  contextSentence: plainContext,
                  getCacheScope: (w, startInTok) =>
                    getFrenchHomographCacheScope(w, text.slice(0, start + startInTok)),
                  onLookupWord,
                })}
              </span>
            );
          }
          const wordKey = `${peekedKeyPrefix}-fr-${i}`;
          const isOpen = activePopoverKey === wordKey;
          const isGlow = overlapsHighlight(start, end, highlightRange);
          return (
            <button
              key={i}
              type="button"
              onClick={(e) =>
                onSelectWord(wordKey, tok.entry!, plainContext, e.currentTarget)
              }
              className={`nook-glossary-word cursor-pointer px-0.5 text-left transition-colors ${
                isGlow
                  ? PHRASE_GLOW_CLASS
                  : isOpen
                    ? "rounded-sm bg-[var(--nook-accent-soft)] text-[var(--nook-ink)]"
                    : "rounded-sm hover:bg-[var(--nook-accent-soft)]"
              }`}
            >
              {tok.text}
            </button>
          );
        })}
      </>
    );
  }

  const jpWithOffsets = jpSegments.reduce<
    Array<{ seg: (typeof jpSegments)[number]; start: number; len: number }>
  >((acc, seg) => {
    const prev = acc[acc.length - 1];
    const start = prev ? prev.start + prev.len : 0;
    const len = (seg.kanji ?? seg.text ?? "").length;
    acc.push({ seg, start, len });
    return acc;
  }, []);

  return (
    <>
      {jpWithOffsets.map(({ seg, start, len }, i) => {
        if (!seg.kanji) {
          if (!lookup || !onSelectWord) {
            return (
              <span key={i}>
                {renderPlainWithHighlight(
                  seg.text ?? "",
                  start,
                  highlightRange,
                  `${peekedKeyPrefix}-jp-${i}`
                )}
              </span>
            );
          }
          const kanaTokens = tokenizeTextWithGlossary(seg.text ?? "", "JP", lookup, {
            startsAfterKanji: i > 0 && Boolean(jpSegments[i - 1]?.kanji),
          });
          const kanaWithOffsets = kanaTokens.reduce<
            Array<{ tok: (typeof kanaTokens)[number]; tokStart: number }>
          >((acc, tok) => {
            const prev = acc[acc.length - 1];
            const tokStart = prev ? prev.tokStart + prev.tok.text.length : start;
            acc.push({ tok, tokStart });
            return acc;
          }, []);
          return (
            <span key={i}>
              {kanaWithOffsets.map(({ tok, tokStart }, kIdx) => {
                const tokEnd = tokStart + tok.text.length;
                if (!tok.entry) {
                  const leadingKanji = kIdx === 0 && i > 0 ? jpSegments[i - 1]?.kanji : undefined;
                  const precededByTeDe =
                    kIdx > 0 && /[てで]$/.test(kanaTokens[kIdx - 1].text);
                  return (
                    <span key={kIdx}>
                      {renderTappablePlainText({
                        text: tok.text,
                        baseOffset: tokStart,
                        segments: segmentJpPlainTappableWords(tok.text, {
                          leadingKanji,
                          precededByTeDe,
                        }),
                        highlightRange,
                        keyPrefix: `${peekedKeyPrefix}-jpkp-${i}-${kIdx}`,
                        activePopoverKey,
                        contextSentence: plainContext,
                        onLookupWord,
                      })}
                    </span>
                  );
                }
                const wordKey = `${peekedKeyPrefix}-jpk-${i}-${kIdx}`;
                const isOpen = activePopoverKey === wordKey;
                const isGlow = overlapsHighlight(tokStart, tokEnd, highlightRange);
                return (
                  <button
                    key={kIdx}
                    type="button"
                    onClick={(e) =>
                      onSelectWord(wordKey, tok.entry!, plainContext, e.currentTarget)
                    }
                    className={`${tok.entry.fromGlossary ? "nook-glossary-word " : ""}cursor-pointer px-0.5 transition-colors ${
                      isGlow
                        ? PHRASE_GLOW_CLASS
                        : isOpen
                          ? "rounded-sm bg-[var(--nook-accent-soft)] text-[var(--nook-ink)]"
                          : "rounded-sm hover:bg-[var(--nook-accent-soft)]/50"
                    }`}
                  >
                    {tok.text}
                  </button>
                );
              })}
            </span>
          );
        }

        const key = `${peekedKeyPrefix}-${i}`;
        const nextSeg = jpSegments[i + 1];
        const followingPlain = nextSeg && !nextSeg.kanji ? (nextSeg.text ?? "") : "";
        const autoShow =
          showAllFurigana ||
          !isRubyTokenMastered(seg.kanji, seg.furigana, followingPlain, masteredWords);
        const shown = autoShow || Boolean(peekedWords[key]);
        const plainFull = language === "JP" ? stripInlineRuby(text) : text;
        const defEntry = lookup
          ? lookupJpKanjiDefinition(seg.kanji, followingPlain, lookup, {
              plainSentence: plainFull,
              start,
              end: start + len,
              furigana: seg.furigana,
            })
          : undefined;
        const isGlossary = Boolean(defEntry?.fromGlossary);
        const isOpen = activePopoverKey === key;
        const isGlow = overlapsHighlight(start, start + len, highlightRange);

        return (
          <ruby
            key={i}
            onClick={(e) => {
              if (shouldIgnoreTap?.()) return;
              onTogglePeek(key);
              if (defEntry && onSelectWord) {
                onSelectWord(key, defEntry, plainContext, e.currentTarget);
              } else if (onLookupWord && seg.kanji) {
                const target = extractJpLookupTarget(
                  seg.kanji,
                  plainFull,
                  start,
                  start + len,
                  lookup
                );
                const followingPlain = plainFull.slice(start + len);
                const okuriganaScope = !target.isCompound
                  ? (followingPlain.match(
                      /^(?!(?:[はをのへぞ]|[がにでともやばかよわね](?:$|[^\u3041-\u3096]|[はがをにへとでのもやばかよわねぞ])))[\u3041-\u3096](?:(?![はがをにへとでのもやばかよわねぞ])[\u3041-\u3096]){0,5}/
                    )?.[0] ?? "")
                  : "";
                onLookupWord(
                  key,
                  target.word,
                  target.isCompound ? undefined : seg.furigana,
                  plainContext,
                  e.currentTarget,
                  okuriganaScope || undefined
                );
              }
            }}
            className={`furi-word furi-clean ${shown ? "shown" : ""} ${
              isGlossary ? "nook-glossary-word" : ""
            } ${
              isGlow
                ? PHRASE_GLOW_CLASS
                : isOpen
                  ? "rounded bg-[var(--nook-accent-soft)]"
                  : "hover:bg-[var(--nook-accent-soft)]/50"
            }`}
          >
            {seg.kanji}
            <rt>{seg.furigana}</rt>
          </ruby>
        );
      })}
    </>
  );
}

/**
 * Estimate a 0..0.99 playback progress ratio from a sentence-chunk index using
 * cumulative character weights, matching estimateParagraphIndexForProgress.
 */
export function computeChunkSeekRatio(
  chunks: ReadonlyArray<{ text: string }>,
  targetIdx: number
): number {
  if (targetIdx <= 0 || chunks.length === 0) return 0;
  const clampedIdx = Math.min(targetIdx, chunks.length - 1);
  let before = 0;
  let total = 0;
  for (let i = 0; i < chunks.length; i += 1) {
    const weight = Math.max(1, chunks[i].text.length);
    if (i < clampedIdx) before += weight;
    total += weight;
  }
  return total > 0 ? Math.min(0.99, before / total) : 0;
}

export function GradedReaderView({
  reading,
  initialChapterIndex,
  isCompleted,
  onBack,
  onDeleteCustom,
}: GradedReaderViewProps) {
  const {
    state,
    allItems,
    readingProgress,
    saveReadingChapter,
    completeGradedReading,
    toggleReadingCompleted,
    toggleReadingChapterCompleted,
    addCustomVocabItem,
    removeCustomVocabItem,
    isAdmin,
  } = useNook();
  const { t, locale } = useMessages();
  const [ptReadingReady, setPtReadingReady] = useState(
    () => areGradedReadingPtOverlaysLoaded() && areStudyItemPtOverlaysLoaded()
  );
  useEffect(() => {
    if (locale !== "pt" || ptReadingReady) return;
    let cancelled = false;
    void Promise.all([loadGradedReadingPtOverlays(), loadStudyItemPtOverlays()])
      .then(() => {
        if (!cancelled) setPtReadingReady(true);
      })
      .catch(() => {
        if (!cancelled) setPtReadingReady(true);
      });
    return () => {
      cancelled = true;
    };
  }, [locale, ptReadingReady]);
  const ptOverlay = useMemo(() => {
    void ptReadingReady;
    return getGradedReadingPtOverlay(reading.id, locale);
  }, [reading.id, locale, ptReadingReady]);

  const isBook = reading.format === "book";
  const totalChapters = reading.chapters.length;
  const [chapterIdx, setChapterIdx] = useState(
    Math.min(Math.max(0, initialChapterIndex), totalChapters - 1)
  );
  const showAllFurigana = false;
  const [peekedWords, setPeekedWords] = useState<Record<string, boolean>>({});
  const [selectionAction, setSelectionAction] = useState<SelectionAction | null>(null);
  const [activeEvidence, setActiveEvidence] = useState<{
    paragraphIndex: number;
    start: number;
    end: number;
    questionIdx: number;
    showReturnPill: boolean;
    pulseId: number;
  } | null>(null);
  const paragraphRefs = useRef<Record<number, HTMLDivElement | null>>({});
  const questionCardRefs = useRef<Record<number, HTMLDivElement | null>>({});
  const [bookFinishedBanner, setBookFinishedBanner] = useState(false);

  // Dual-engine audiobook player: prefers cached neural .mp3 from Supabase Storage,
  // falling back automatically to sentence-chunked browser TTS when missing or offline.
  const [isPlaying, setIsPlaying] = useState(false);
  const [speedMode, setSpeedMode] = useState<"normal" | "slow">("normal");
  const [audioEngine, setAudioEngine] = useState<"mp3" | "tts">("tts");
  const [mp3Time, setMp3Time] = useState(0);
  const mp3TimeRef = useRef(0);
  const updateMp3Time = useCallback((next: number) => {
    mp3TimeRef.current = next;
    setMp3Time(next);
  }, []);
  const [mp3Duration, setMp3Duration] = useState(0);
  const [chunkIdx, setChunkIdx] = useState(0);
  const chunkIdxRef = useRef(0);
  const updateChunkIdx = useCallback((next: number) => {
    chunkIdxRef.current = next;
    setChunkIdx(next);
  }, []);
  const mp3AudioRef = useRef<HTMLAudioElement | null>(null);
  const mp3UrlRef = useRef<string | null>(null);
  const pendingMp3SeekRef = useRef<{ seconds?: number; ratio?: number } | null>(null);
  const ttsScrubTimerRef = useRef<number | null>(null);
  const clearTtsScrubTimer = useCallback(() => {
    if (ttsScrubTimerRef.current !== null && typeof window !== "undefined") {
      window.clearTimeout(ttsScrubTimerRef.current);
      ttsScrubTimerRef.current = null;
    }
  }, []);
  const playbackGenRef = useRef(0);
  const speedRef = useRef<"normal" | "slow">("normal");
  const onAudioEndedCompleteRef = useRef<() => void>(() => {});
  const safeSourceUrl = useMemo(
    () => sanitizeReadingSourceUrl(reading.sourceUrl),
    [reading.sourceUrl]
  );
  const sourceUrlHost = useMemo(() => {
    if (!safeSourceUrl) return "";
    try {
      return new URL(safeSourceUrl).hostname.replace(/^www\./i, "");
    } catch {
      return "";
    }
  }, [safeSourceUrl]);
  const [copiedSourceUrl, setCopiedSourceUrl] = useState(false);
  const copiedSourceUrlTimerRef = useRef<number | null>(null);
  useEffect(() => {
    return () => {
      if (copiedSourceUrlTimerRef.current !== null && typeof window !== "undefined") {
        window.clearTimeout(copiedSourceUrlTimerRef.current);
      }
    };
  }, []);
  const handleCopySourceUrl = useCallback(async () => {
    if (!safeSourceUrl) return;
    let copied = false;
    try {
      if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(safeSourceUrl);
        copied = true;
      }
    } catch {
      copied = false;
    }
    if (!copied && typeof document !== "undefined") {
      try {
        const el = document.createElement("textarea");
        el.value = safeSourceUrl;
        el.setAttribute("readonly", "");
        el.style.position = "fixed";
        el.style.opacity = "0";
        document.body.appendChild(el);
        el.select();
        copied = document.execCommand("copy");
        document.body.removeChild(el);
      } catch {
        copied = false;
      }
    }
    if (copied) {
      setCopiedSourceUrl(true);
      if (typeof window !== "undefined") {
        if (copiedSourceUrlTimerRef.current !== null) {
          window.clearTimeout(copiedSourceUrlTimerRef.current);
        }
        copiedSourceUrlTimerRef.current = window.setTimeout(() => {
          setCopiedSourceUrl(false);
          copiedSourceUrlTimerRef.current = null;
        }, 2000);
      }
    }
  }, [safeSourceUrl]);

  // Word definition popover state
  const storyContainerRef = useRef<HTMLDivElement | null>(null);
  const [activePopover, setActivePopover] = useState<ActiveWordPopover | null>(null);

  const studiedBkbKanji = useMemo(
    () => getStudiedBkbKanjiSet(state.unitStates, allItems),
    [state.unitStates, allItems]
  );
  const masteredWords = useMemo(
    () => getMasteredJapaneseWords(state.reviewStates, allItems, studiedBkbKanji),
    [state.reviewStates, allItems, studiedBkbKanji]
  );

  const chapter = reading.chapters[chapterIdx] ?? reading.chapters[0];
  const ptChapter = ptOverlay?.chapters[chapterIdx];
  const isLastChapter = chapterIdx >= totalChapters - 1;
  const { setPageContext, openAsk, canAsk } = useAsk();

  useEffect(() => {
    const isPt = locale === "pt";
    const plainExcerpt = chapter.paragraphs
      .map((p) => (reading.language === "JP" ? stripInlineRuby(p.text) : p.text))
      .join("\n")
      .slice(0, 1800);
    setPageContext({
      label: `${t.desk.read}: ${reading.title}`,
      threadKey: getDeskStoryThreadKey(reading.id),
      contextText: JSON.stringify({
        mode: "Desk graded reading story",
        title: reading.title,
        englishTitle: reading.englishTitle,
        level: reading.levelBadge,
        chapter:
          totalChapters > 1
            ? `${chapterIdx + 1}/${totalChapters}: ${chapter.title}`
            : chapter.title,
        excerpt: plainExcerpt,
      }),
      language: reading.language,
      quickPrompts: isPt
        ? ["Explique uma expressão do texto", "Qual a diferença entre essas duas palavras?", "Dê um exemplo parecido"]
        : ["Explain a phrase from this story", "Compare two expressions", "Give a similar example"],
    });
    return () => setPageContext(null);
  }, [
    chapter.paragraphs,
    chapter.title,
    chapterIdx,
    locale,
    reading.englishTitle,
    reading.id,
    reading.language,
    reading.levelBadge,
    reading.title,
    setPageContext,
    t.desk.read,
    totalChapters,
  ]);

  const completedChapterSet = useMemo(
    () =>
      new Set(
        (Object.hasOwn(readingProgress.completedChapters, reading.id)
          ? readingProgress.completedChapters[reading.id]
          : []
        ).filter(
          (idx) => Number.isInteger(idx) && idx >= 0 && idx < totalChapters
        )
      ),
    [reading.id, readingProgress.completedChapters, totalChapters]
  );
  const isCurrentChapterRead = isCompleted || completedChapterSet.has(chapterIdx);

  const audioChunks = useMemo(
    () => splitChapterIntoAudioChunks(chapter.paragraphs, reading.language),
    [chapter.paragraphs, reading.language]
  );

  const paragraphCharLengths = useMemo(
    () =>
      chapter.paragraphs.map((p) =>
        (reading.language === "JP" ? stripInlineRuby(p.text) : p.text).trim().length
      ),
    [chapter.paragraphs, reading.language]
  );

  const wordLookup = useMemo(() => {
    void ptReadingReady;
    return buildReadingWordLookup({
      language: reading.language,
      glossary: chapter.glossary,
      allItems,
      ptGlossaryMeanings: ptChapter?.glossaryMeanings,
      uiLocale: locale,
    });
  }, [allItems, chapter.glossary, locale, ptChapter?.glossaryMeanings, ptReadingReady, reading.language]);

  const currentChapterGlossKey = useMemo(
    () => buildReadChapterCacheKey(reading.id, chapterIdx, reading.language),
    [chapterIdx, reading.id, reading.language]
  );

  const [chapterGlossState, setChapterGlossState] = useState<{
    cacheKey: string;
    glosses: ReadWordGloss[];
  }>(() => ({
    cacheKey: currentChapterGlossKey,
    glosses: loadCachedReadChapterGlosses(currentChapterGlossKey) ?? [],
  }));

  const activeChapterGlosses = useMemo(() => {
    if (chapterGlossState.cacheKey === currentChapterGlossKey) {
      return chapterGlossState.glosses;
    }
    return loadCachedReadChapterGlosses(currentChapterGlossKey) ?? [];
  }, [chapterGlossState, currentChapterGlossKey]);

  const preprocessedGlossMap = useMemo(() => {
    const map = new Map<string, ReadWordGloss>();
    for (const g of activeChapterGlosses) {
      const k = g.word.trim().toLowerCase();
      if (k && !map.has(k)) {
        map.set(k, g);
      }
    }
    return map;
  }, [activeChapterGlosses]);

  // Reuse any previously cached local chapter glosses passively, without triggering
  // batch AI gloss prewarming; unknown words resolve on demand when tapped.
  useEffect(() => {
    let cancelled = false;
    const localHit = loadCachedReadChapterGlosses(currentChapterGlossKey);
    if (localHit && localHit.length > 0) {
      queueMicrotask(() => {
        if (!cancelled) {
          setChapterGlossState({ cacheKey: currentChapterGlossKey, glosses: localHit });
        }
      });
    }
    return () => {
      cancelled = true;
    };
  }, [currentChapterGlossKey]);

  const chapterMp3Url = useMemo(() => {
    if (reading.origin === "custom") return null;
    const key = getReadingAudioKey(reading.language, reading.id, chapterIdx);
    return getCachedAudioPublicUrl(key);
  }, [chapterIdx, reading.id, reading.language, reading.origin]);

  const teardownMp3 = useCallback(() => {
    clearTtsScrubTimer();
    const audio = mp3AudioRef.current;
    if (audio) {
      try {
        audio.ontimeupdate = null;
        audio.onloadedmetadata = null;
        audio.oncanplay = null;
        audio.onplaying = null;
        audio.onended = null;
        audio.onerror = null;
        audio.pause();
        audio.removeAttribute("src");
        audio.load();
      } catch {
        // Ignore teardown errors
      }
      mp3AudioRef.current = null;
      mp3UrlRef.current = null;
    }
    pendingMp3SeekRef.current = null;
  }, [clearTtsScrubTimer]);

  const stopAudio = useCallback(() => {
    clearTtsScrubTimer();
    playbackGenRef.current += 1;
    if (mp3AudioRef.current) {
      try {
        const current = mp3AudioRef.current.currentTime;
        if (Number.isFinite(current) && current >= 0 && mp3AudioRef.current.readyState >= 1) {
          updateMp3Time(current);
        }
        mp3AudioRef.current.pause();
      } catch {
        // Ignore pause errors
      }
    }
    stopSpeaking();
    setIsPlaying(false);
  }, [clearTtsScrubTimer, updateMp3Time]);

  const applyPendingMp3Seek = useCallback(
    (el: HTMLAudioElement): boolean => {
      const pending = pendingMp3SeekRef.current;
      if (!pending || el.readyState < 1 || !Number.isFinite(el.duration) || el.duration <= 0) {
        return false;
      }
      const target =
        typeof pending.seconds === "number"
          ? Math.min(Math.max(0, pending.seconds), el.duration)
          : typeof pending.ratio === "number"
            ? Math.min(Math.max(0, el.duration * pending.ratio), el.duration)
            : null;
      pendingMp3SeekRef.current = null;
      if (target === null) return false;
      try {
        el.currentTime = target;
        updateMp3Time(target);
        return true;
      } catch {
        pendingMp3SeekRef.current = { seconds: target };
        return false;
      }
    },
    [updateMp3Time]
  );

  // Eagerly preload MP3 metadata for curated chapters so the bar immediately shows real
  // mm:ss duration (instead of a sentence counter) and seeks accurately before first play.
  useEffect(() => {
    if (
      typeof window === "undefined" ||
      typeof Audio === "undefined" ||
      !chapterMp3Url ||
      isCachedAudioKnownMissing(chapterMp3Url) ||
      (typeof navigator !== "undefined" && !navigator.onLine)
    ) {
      return;
    }
    if (mp3AudioRef.current && mp3UrlRef.current === chapterMp3Url) {
      return;
    }

    let cancelled = false;
    const audio = new Audio();
    audio.crossOrigin = "anonymous";
    audio.preload = "metadata";
    const pitched = audio as HTMLAudioElement & {
      preservesPitch?: boolean;
      webkitPreservesPitch?: boolean;
    };
    if ("preservesPitch" in pitched) pitched.preservesPitch = true;
    if ("webkitPreservesPitch" in pitched) pitched.webkitPreservesPitch = true;

    mp3AudioRef.current = audio;
    mp3UrlRef.current = chapterMp3Url;

    const handleMeta = () => {
      if (cancelled || mp3AudioRef.current !== audio) return;
      if (Number.isFinite(audio.duration) && audio.duration > 0) {
        setMp3Duration(audio.duration);
        setAudioEngine("mp3");
        applyPendingMp3Seek(audio);
      }
    };

    const handleErr = () => {
      if (cancelled || mp3AudioRef.current !== audio) return;
      if ((typeof navigator === "undefined" || navigator.onLine) && audio.error?.code === 4) {
        markCachedAudioMissing(chapterMp3Url);
      }
      teardownMp3();
      setMp3Duration(0);
      setAudioEngine("tts");
    };

    audio.onloadedmetadata = handleMeta;
    audio.onerror = handleErr;
    audio.src = chapterMp3Url;
    try {
      audio.load();
    } catch {
      // Ignore load errors in restricted environments
    }

    return () => {
      cancelled = true;
      if (mp3AudioRef.current === audio && audio.paused) {
        audio.onloadedmetadata = null;
        audio.onerror = null;
      }
    };
  }, [applyPendingMp3Seek, chapterMp3Url, teardownMp3]);

  const speakFromChunk = useCallback(
    (startIdx: number, mode: "normal" | "slow") => {
      clearTtsScrubTimer();
      if (audioChunks.length === 0) return;
      if (mp3AudioRef.current) {
        try {
          mp3AudioRef.current.pause();
        } catch {
          // Ignore pause errors
        }
      }
      const clamped = Math.min(Math.max(0, startIdx), audioChunks.length - 1);
      const gen = ++playbackGenRef.current;
      speedRef.current = mode;
      setAudioEngine("tts");
      updateChunkIdx(clamped);
      setIsPlaying(true);

      const playStep = (idx: number) => {
        if (playbackGenRef.current !== gen) return;
        const chunk = audioChunks[idx];
        if (!chunk) {
          setIsPlaying(false);
          updateChunkIdx(0);
          return;
        }
        updateChunkIdx(idx);
        const rate =
          speedRef.current === "slow"
            ? 0.8
            : reading.language === "JP"
              ? 0.94
              : 0.96;
        const started = speakText(chunk.text, reading.language, {
          rate,
          onEnd: () => {
            if (playbackGenRef.current !== gen) return;
            if (idx + 1 < audioChunks.length) {
              playStep(idx + 1);
            } else {
              setIsPlaying(false);
              updateChunkIdx(0);
              onAudioEndedCompleteRef.current();
            }
          },
        });
        if (!started && playbackGenRef.current === gen) {
          setIsPlaying(false);
        }
      };

      playStep(clamped);
    },
    [audioChunks, clearTtsScrubTimer, reading.language, updateChunkIdx]
  );

  const playCachedMp3OrFallback = useCallback(
    (mode: "normal" | "slow", startSeconds?: number) => {
      clearTtsScrubTimer();
      speedRef.current = mode;
      const desiredRate = mode === "slow" ? 0.8 : 1.0;

      const canTryMp3 =
        typeof window !== "undefined" &&
        typeof Audio !== "undefined" &&
        Boolean(chapterMp3Url) &&
        !isCachedAudioKnownMissing(chapterMp3Url!) &&
        (typeof navigator === "undefined" || navigator.onLine);

      if (!canTryMp3 || !chapterMp3Url) {
        speakFromChunk(chunkIdxRef.current, mode);
        return;
      }

      stopSpeaking();
      const gen = ++playbackGenRef.current;
      let audio = mp3AudioRef.current;
      let isFreshAudio = false;

      if (!audio || mp3UrlRef.current !== chapterMp3Url) {
        isFreshAudio = true;
        teardownMp3();
        audio = new Audio();
        audio.crossOrigin = "anonymous";
        audio.preload = "auto";
        audio.src = chapterMp3Url;
        const pitched = audio as HTMLAudioElement & {
          preservesPitch?: boolean;
          webkitPreservesPitch?: boolean;
        };
        if ("preservesPitch" in pitched) pitched.preservesPitch = true;
        if ("webkitPreservesPitch" in pitched) pitched.webkitPreservesPitch = true;
        mp3AudioRef.current = audio;
        mp3UrlRef.current = chapterMp3Url;
      }

      audio.defaultPlaybackRate = desiredRate;
      audio.playbackRate = desiredRate;

      const hasReadyMetadata =
        audio.readyState >= 1 && Number.isFinite(audio.duration) && audio.duration > 0;
      const activeChunkIdx = chunkIdxRef.current;

      if (typeof startSeconds === "number" && Number.isFinite(startSeconds)) {
        const clampedStart = Math.max(0, startSeconds);
        if (hasReadyMetadata) {
          const target = Math.min(clampedStart, audio.duration);
          try {
            audio.currentTime = target;
            updateMp3Time(target);
            pendingMp3SeekRef.current = null;
          } catch {
            pendingMp3SeekRef.current = { seconds: target };
          }
        } else {
          updateMp3Time(clampedStart);
          pendingMp3SeekRef.current = { seconds: clampedStart };
        }
      } else if (pendingMp3SeekRef.current) {
        if (hasReadyMetadata) {
          applyPendingMp3Seek(audio);
        }
      } else if (isFreshAudio && activeChunkIdx > 0 && audioChunks.length > 0) {
        // Carry over a pre-play sentence-slider scrub into the freshly loaded MP3.
        const ratio = computeChunkSeekRatio(audioChunks, activeChunkIdx);
        if (ratio > 0) {
          pendingMp3SeekRef.current = { ratio };
          if (hasReadyMetadata) {
            applyPendingMp3Seek(audio);
          }
        }
      } else if (hasReadyMetadata && mp3TimeRef.current > 0) {
        // Ensure resuming from pause honors the exact displayed/scrubbed timestamp.
        const target = Math.min(mp3TimeRef.current, audio.duration);
        if (Math.abs(audio.currentTime - target) > 0.35) {
          try {
            audio.currentTime = target;
          } catch {
            pendingMp3SeekRef.current = { seconds: target };
          }
        }
      }

      if (hasReadyMetadata) {
        setMp3Duration(audio.duration);
        applyPendingMp3Seek(audio);
      }

      let startedPlaying = false;
      let fellBack = false;
      const fallbackToTts = (shouldBlacklist: boolean) => {
        if (fellBack || playbackGenRef.current !== gen) return;
        fellBack = true;
        if (shouldBlacklist) {
          markCachedAudioMissing(chapterMp3Url);
        }
        teardownMp3();
        updateMp3Time(0);
        setMp3Duration(0);
        speakFromChunk(chunkIdxRef.current, speedRef.current);
      };

      audio.onloadedmetadata = () => {
        if (mp3AudioRef.current !== audio) return;
        if (Number.isFinite(audio.duration) && audio.duration > 0) {
          setMp3Duration(audio.duration);
          setAudioEngine("mp3");
          applyPendingMp3Seek(audio);
        }
      };

      audio.oncanplay = () => {
        if (mp3AudioRef.current !== audio) return;
        if (pendingMp3SeekRef.current) {
          applyPendingMp3Seek(audio);
        }
      };

      audio.onplaying = () => {
        if (playbackGenRef.current !== gen) return;
        startedPlaying = true;
        if (pendingMp3SeekRef.current) {
          applyPendingMp3Seek(audio);
        }
      };

      audio.ontimeupdate = () => {
        if (playbackGenRef.current !== gen || mp3AudioRef.current !== audio) return;
        if (Number.isFinite(audio.duration) && audio.duration > 0) {
          setMp3Duration(audio.duration);
          if (pendingMp3SeekRef.current) {
            applyPendingMp3Seek(audio);
            return;
          }
        }
        updateMp3Time(audio.currentTime);
      };

      audio.onended = () => {
        if (playbackGenRef.current !== gen) return;
        setIsPlaying(false);
        updateMp3Time(0);
        updateChunkIdx(0);
        onAudioEndedCompleteRef.current();
      };

      const isMissingSource = (errName?: string) =>
        (typeof navigator === "undefined" || navigator.onLine) &&
        (audio.error?.code === 4 || errName === "NotSupportedError");

      audio.onerror = () => {
        if (playbackGenRef.current !== gen) return;
        if (!startedPlaying) {
          fallbackToTts(isMissingSource());
        } else {
          setIsPlaying(false);
        }
      };

      setAudioEngine("mp3");
      setIsPlaying(true);

      const playPromise = audio.play();
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch((err: unknown) => {
          if (playbackGenRef.current !== gen) return;
          const errName = err instanceof Error ? err.name : "";
          if (errName === "AbortError") {
            setIsPlaying(false);
            return;
          }
          if (!startedPlaying) {
            fallbackToTts(isMissingSource(errName));
          }
        });
      }
    },
    [
      applyPendingMp3Seek,
      audioChunks,
      chapterMp3Url,
      clearTtsScrubTimer,
      speakFromChunk,
      teardownMp3,
      updateChunkIdx,
      updateMp3Time,
    ]
  );

  const lookupReqIdRef = useRef(0);
  const lookupAbortRef = useRef<AbortController | null>(null);
  const cancelPendingLookup = useCallback(() => {
    lookupReqIdRef.current += 1;
    lookupAbortRef.current?.abort();
    lookupAbortRef.current = null;
  }, []);

  useEffect(() => {
    return () => {
      playbackGenRef.current += 1;
      clearTtsScrubTimer();
      cancelPendingLookup();
      teardownMp3();
      stopSpeaking();
    };
  }, [cancelPendingLookup, clearTtsScrubTimer, teardownMp3]);

  // Dismiss word popover or custom sentence selection on outside tap
  useEffect(() => {
    if (!activePopover && !selectionAction) return;
    const handleOutside = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      if (activePopover) {
        if (!target?.closest("[data-nook-word-popover]") && !target?.closest("ruby, button")) {
          cancelPendingLookup();
          setActivePopover(null);
        }
      }
      if (selectionAction) {
        if (!target?.closest("[data-nook-selection-bar]")) {
          setSelectionAction(null);
        }
      }
    };
    document.addEventListener("pointerdown", handleOutside);
    return () => document.removeEventListener("pointerdown", handleOutside);
  }, [activePopover, cancelPendingLookup, selectionAction]);

  const handleTogglePlayPause = () => {
    if (isPlaying) {
      // Pause: preserve exact mp3Time or chunkIdx so Play resumes cleanly
      stopAudio();
      return;
    }
    playCachedMp3OrFallback(speedMode);
  };

  const handleSpeedToggle = () => {
    const nextSpeed = speedMode === "normal" ? "slow" : "normal";
    setSpeedMode(nextSpeed);
    speedRef.current = nextSpeed;
    if (audioEngine === "mp3" && mp3AudioRef.current) {
      // Live smooth playbackRate change with zero audio glitch!
      const nextRate = nextSpeed === "slow" ? 0.8 : 1.0;
      mp3AudioRef.current.defaultPlaybackRate = nextRate;
      mp3AudioRef.current.playbackRate = nextRate;
      return;
    }
    if (isPlaying) {
      speakFromChunk(chunkIdxRef.current, nextSpeed);
    }
  };

  const commitTtsScrub = useCallback(() => {
    if (ttsScrubTimerRef.current === null) return;
    clearTtsScrubTimer();
    if (isPlaying && audioEngine !== "mp3") {
      speakFromChunk(chunkIdxRef.current, speedRef.current);
    }
  }, [audioEngine, clearTtsScrubTimer, isPlaying, speakFromChunk]);

  const handleScrub = (nextValue: number) => {
    if (audioEngine === "mp3") {
      if (mp3Duration <= 0) {
        // Before MP3 metadata arrives, the UI renders the sentence slider (0..audioChunks.length-1).
        const clampedChunk = Math.min(
          Math.max(0, nextValue),
          Math.max(0, audioChunks.length - 1)
        );
        updateChunkIdx(clampedChunk);
        const ratio = computeChunkSeekRatio(audioChunks, clampedChunk);
        pendingMp3SeekRef.current = ratio > 0 ? { ratio } : { seconds: 0 };
        return;
      }
      const clamped = Math.min(Math.max(0, nextValue), mp3Duration);
      updateMp3Time(clamped);
      const audio = mp3AudioRef.current;
      if (audio && audio.readyState >= 1 && Number.isFinite(audio.duration) && audio.duration > 0) {
        pendingMp3SeekRef.current = null;
        try {
          audio.currentTime = clamped;
        } catch {
          pendingMp3SeekRef.current = { seconds: clamped };
        }
      } else {
        pendingMp3SeekRef.current = { seconds: clamped };
      }
      return;
    }
    const clamped = Math.min(Math.max(0, nextValue), Math.max(0, audioChunks.length - 1));
    updateChunkIdx(clamped);
    if (isPlaying) {
      // Debounce TTS jumps while dragging on touchscreens so speechSynthesis isn't spammed per pixel.
      clearTtsScrubTimer();
      playbackGenRef.current += 1;
      stopSpeaking();
      if (typeof window !== "undefined") {
        ttsScrubTimerRef.current = window.setTimeout(() => {
          ttsScrubTimerRef.current = null;
          speakFromChunk(chunkIdxRef.current, speedRef.current);
        }, 180);
      } else {
        speakFromChunk(clamped, speedRef.current);
      }
    }
  };

  const handleRestartAudio = () => {
    clearTtsScrubTimer();
    if (audioEngine === "mp3" && mp3AudioRef.current) {
      pendingMp3SeekRef.current = null;
      updateChunkIdx(0);
      updateMp3Time(0);
      if (mp3AudioRef.current.readyState >= 1) {
        try {
          mp3AudioRef.current.currentTime = 0;
        } catch {
          pendingMp3SeekRef.current = { seconds: 0 };
        }
      } else {
        pendingMp3SeekRef.current = { seconds: 0 };
      }
      if (!isPlaying) return;
      playCachedMp3OrFallback(speedMode, 0);
      return;
    }
    if (isPlaying) {
      speakFromChunk(0, speedMode);
    } else {
      updateChunkIdx(0);
    }
  };

  const wordLookupCacheRef = useRef<Map<string, WordDefinitionEntry>>(new Map());

  const [copiedSelection, setCopiedSelection] = useState(false);
  const copiedTimerRef = useRef<number | null>(null);
  const longPressRef = useRef<{
    timer: number;
    startX: number;
    startY: number;
  } | null>(null);
  const longPressCleanupRef = useRef<(() => void) | null>(null);
  const mouseDragCleanupRef = useRef<(() => void) | null>(null);
  const suppressNextClickRef = useRef(false);

  const clearLongPressListeners = useCallback(() => {
    longPressCleanupRef.current?.();
    longPressCleanupRef.current = null;
  }, []);

  const clearMouseDragListener = useCallback(() => {
    mouseDragCleanupRef.current?.();
    mouseDragCleanupRef.current = null;
  }, []);

  const cancelLongPress = useCallback(() => {
    if (longPressRef.current) {
      window.clearTimeout(longPressRef.current.timer);
      longPressRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      cancelLongPress();
      clearLongPressListeners();
      clearMouseDragListener();
      suppressNextClickRef.current = false;
      if (copiedTimerRef.current !== null) {
        window.clearTimeout(copiedTimerRef.current);
        copiedTimerRef.current = null;
      }
    };
  }, [cancelLongPress, clearLongPressListeners, clearMouseDragListener]);

  const computePopoverPos = (el: HTMLElement) => {
    const container = storyContainerRef.current;
    const box = container?.getBoundingClientRect();
    const rect = el.getBoundingClientRect();
    const top = box ? rect.bottom - box.top + 6 : 44;
    const rawLeft = box ? rect.left - box.left : 12;
    const maxLeft = box ? Math.max(8, box.width - 252) : 12;
    const left = Math.max(8, Math.min(rawLeft, maxLeft));
    return { top, left };
  };

  const hasActiveTextSelection = () => {
    if (typeof window === "undefined") return false;
    const sel = window.getSelection();
    return Boolean(sel && !sel.isCollapsed && sel.toString().trim().length > 0);
  };

  const handleSelectWord = (
    key: string,
    entry: WordDefinitionEntry,
    contextSentence: string,
    el: HTMLElement
  ) => {
    if (suppressNextClickRef.current || hasActiveTextSelection()) return;
    cancelPendingLookup();
    if (activePopover?.key === key) {
      setActivePopover(null);
      return;
    }
    setSelectionAction(null);
    const { top, left } = computePopoverPos(el);
    const resolvedLevel =
      entry.level ??
      findStoredWordLevel(
        reading.language,
        entry.word,
        entry.baseWord,
        entry.reading,
        wordLookupCacheRef.current
      );
    const resolvedEntry =
      resolvedLevel && !entry.level ? { ...entry, level: resolvedLevel } : entry;
    setActivePopover({ key, entry: resolvedEntry, top, left, contextSentence });
  };

  const handleLookupWord = async (
    key: string,
    word: string,
    readingHint: string | undefined,
    contextSentence: string,
    el: HTMLElement,
    cacheScope?: string
  ) => {
    if (suppressNextClickRef.current || hasActiveTextSelection()) return;
    cancelPendingLookup();
    if (activePopover?.key === key) {
      setActivePopover(null);
      return;
    }
    setSelectionAction(null);
    const { top, left } = computePopoverPos(el);
    const normalizedHint = readingHint?.trim().toLowerCase() ?? "";
    const normalizedScope = cacheScope?.trim().toLowerCase() ?? "";
    const cacheKey = `${reading.language}:${locale}:${word.toLowerCase()}${normalizedHint ? `:${normalizedHint}` : ""}${normalizedScope ? `:${normalizedScope}` : ""}`;
    const cached =
      wordLookupCacheRef.current.get(cacheKey) ?? readStoredWordLookup(cacheKey);
    if (cached) {
      wordLookupCacheRef.current.set(cacheKey, cached);
      setActivePopover({ key, entry: cached, top, left, contextSentence });
      return;
    }

    const preHit = matchPreprocessedReadGloss({
      glossMap: preprocessedGlossMap,
      word,
      language: reading.language,
      locale,
      readingHint,
      cacheScope,
      cacheKey,
    });
    if (preHit) {
      wordLookupCacheRef.current.set(cacheKey, preHit);
      setActivePopover({ key, entry: preHit, top, left, contextSentence });
      return;
    }

    const reqId = ++lookupReqIdRef.current;
    const controller = new AbortController();
    lookupAbortRef.current = controller;
    setActivePopover({
      key,
      entry: {
        key: cacheKey,
        word,
        reading: readingHint,
        meaning: locale === "pt" ? "Traduzindo..." : "Translating...",
        fromGlossary: false,
      },
      top,
      left,
      loading: true,
      contextSentence,
    });

    try {
      const res = await fetch("/api/read/lookup-word", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          word,
          language: reading.language,
          contextSentence: contextSentence.slice(0, 420),
          uiLocale: locale,
        }),
      });
      const rawData = (await res.json().catch(() => null)) as unknown;
      const data =
        rawData && typeof rawData === "object" && !Array.isArray(rawData)
          ? (rawData as Record<string, unknown>)
          : null;
      if (controller.signal.aborted || lookupReqIdRef.current !== reqId) return;
      const rawMeaning = typeof data?.meaning === "string" ? data.meaning.trim() : "";
      const apiErr =
        typeof data?.error === "string" && data.error.trim() ? data.error.trim() : null;
      if (!res.ok || !rawMeaning) {
        setActivePopover({
          key,
          entry: {
            key: cacheKey,
            word,
            reading: readingHint,
            meaning:
              apiErr ??
              (locale === "pt"
                ? "Não foi possível traduzir esta palavra."
                : "Could not translate this word."),
            fromGlossary: false,
          },
          top,
          left,
          contextSentence,
          failed: true,
        });
        return;
      }
      const cleanBaseWord =
        typeof data?.baseWord === "string" && data.baseWord.trim()
          ? data.baseWord.trim()
          : undefined;
      const cleanLevel =
        typeof data?.level === "string" && data.level.trim() ? data.level.trim() : undefined;
      const cleanReading =
        typeof data?.reading === "string" && data.reading.trim()
          ? data.reading.trim()
          : undefined;
      const surfaceWord =
        typeof data?.word === "string" && data.word.trim() ? data.word.trim() : word;
      const entry: WordDefinitionEntry = {
        key: cacheKey,
        word: surfaceWord,
        ...(cleanBaseWord ? { baseWord: cleanBaseWord } : {}),
        reading:
          cleanReading ||
          (cleanBaseWord && cleanBaseWord !== surfaceWord ? undefined : readingHint),
        meaning: normalizeCardDefinition(rawMeaning),
        ...(cleanLevel ? { level: cleanLevel } : {}),
        fromGlossary: false,
      };
      wordLookupCacheRef.current.set(cacheKey, entry);
      writeStoredWordLookup(cacheKey, entry);
      setActivePopover({ key, entry, top, left, contextSentence });
    } catch {
      if (controller.signal.aborted || lookupReqIdRef.current !== reqId) return;
      setActivePopover({
        key,
        entry: {
          key: cacheKey,
          word,
          reading: readingHint,
          meaning:
            locale === "pt"
              ? "Sem conexão para traduzir agora."
              : "Unable to look up this word right now.",
          fromGlossary: false,
        },
        top,
        left,
        contextSentence,
        failed: true,
      });
    } finally {
      if (lookupAbortRef.current === controller) {
        lookupAbortRef.current = null;
      }
    }
  };

  // Nook-native long-press sentence highlight for touch devices (replaces OS selection popups on mobile).
  // Desktop mouse pointers use native click-and-drag selection handled in handleStoryPointerUp.
  const handleSentencePointerDown = (
    sentenceKey: string,
    sentencePlain: string,
    bundledTranslation: string | undefined,
    el: HTMLElement,
    e: React.PointerEvent<HTMLElement>
  ) => {
    if (e.pointerType === "mouse") return;
    cancelLongPress();
    clearLongPressListeners();
    suppressNextClickRef.current = false;
    const startX = e.clientX;
    const startY = e.clientY;
    const timer = window.setTimeout(() => {
      longPressRef.current = null;
      suppressNextClickRef.current = true;
      clearLongPressListeners();
      let suppressTimer: number | null = null;
      const cleanup = () => {
        window.removeEventListener("pointerup", clearSuppression);
        window.removeEventListener("pointercancel", clearSuppression);
        if (suppressTimer !== null) {
          window.clearTimeout(suppressTimer);
          suppressTimer = null;
        }
      };
      const clearSuppression = () => {
        window.removeEventListener("pointerup", clearSuppression);
        window.removeEventListener("pointercancel", clearSuppression);
        suppressTimer = window.setTimeout(() => {
          suppressTimer = null;
          if (longPressCleanupRef.current === cleanup) {
            longPressCleanupRef.current = null;
          }
          suppressNextClickRef.current = false;
        }, 120);
      };
      longPressCleanupRef.current = cleanup;
      window.addEventListener("pointerup", clearSuppression, { once: true });
      window.addEventListener("pointercancel", clearSuppression, { once: true });

      if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
        try {
          navigator.vibrate(12);
        } catch {
          // Ignore vibrate errors
        }
      }

      const container = storyContainerRef.current;
      const box = container?.getBoundingClientRect();
      const rect = el.getBoundingClientRect();
      const top = box ? Math.max(8, rect.bottom - box.top + 8) : 44;
      const rawLeft = box ? rect.left - box.left : 12;
      const maxLeft = box ? Math.max(8, box.width - 252) : 12;
      const left = Math.max(8, Math.min(rawLeft, maxLeft));

      cancelPendingLookup();
      setActivePopover(null);
      setCopiedSelection(false);
      setSelectionAction({
        sentenceKey,
        text: sentencePlain.slice(0, 420),
        contextSentence: sentencePlain.slice(0, 420),
        ...(bundledTranslation ? { bundledTranslation } : {}),
        top,
        left,
      });
    }, 360);

    longPressRef.current = { timer, startX, startY };
  };

  const handleSentencePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (!longPressRef.current) return;
    const dx = Math.abs(e.clientX - longPressRef.current.startX);
    const dy = Math.abs(e.clientY - longPressRef.current.startY);
    if (dx > 10 || dy > 10) {
      cancelLongPress();
    }
  };

  const extractSelectedStoryText = (range: Range, sel: Selection): string => {
    if (reading.language === "JP" && typeof document !== "undefined") {
      const frag = range.cloneContents();
      frag.querySelectorAll("rt").forEach((rt) => rt.remove());
      return (frag.textContent ?? "").replace(/\s+/g, " ").trim();
    }
    return sel.toString().replace(/\s+/g, " ").trim();
  };

  const evaluateDesktopStorySelection = (target: EventTarget | null) => {
    if (typeof window === "undefined") return;
    if (
      target instanceof Element &&
      target.closest("[data-nook-word-popover], [data-nook-selection-bar]")
    ) {
      return;
    }
    const container = storyContainerRef.current;
    if (!container) return;
    const sel = window.getSelection();
    if (!sel || sel.isCollapsed || sel.rangeCount === 0) return;

    const range = sel.getRangeAt(0);
    if (!container.contains(range.commonAncestorContainer)) return;

    const ancestorEl =
      range.commonAncestorContainer.nodeType === Node.ELEMENT_NODE
        ? (range.commonAncestorContainer as HTMLElement)
        : range.commonAncestorContainer.parentElement;
    if (ancestorEl?.closest("[data-nook-word-popover], [data-nook-selection-bar]")) {
      return;
    }

    const startNode = range.startContainer;
    const startEl =
      startNode.nodeType === Node.ELEMENT_NODE
        ? (startNode as HTMLElement)
        : startNode.parentElement;
    const endNode = range.endContainer;
    const endEl =
      endNode.nodeType === Node.ELEMENT_NODE
        ? (endNode as HTMLElement)
        : endNode.parentElement;
    const sentenceEl =
      startEl?.closest<HTMLElement>("[data-nook-sentence]") ??
      endEl?.closest<HTMLElement>("[data-nook-sentence]") ??
      null;
    if (!sentenceEl) return;

    const selectedText = extractSelectedStoryText(range, sel);
    const minChars = reading.language === "JP" ? 1 : 2;
    if (selectedText.length < minChars) return;

    const rect = range.getBoundingClientRect();
    if (rect.width === 0 && rect.height === 0) return;

    const box = container.getBoundingClientRect();
    const top = Math.max(8, rect.bottom - box.top + 8);
    const rawLeft = rect.left - box.left;
    const maxLeft = Math.max(8, box.width - 252);
    const left = Math.max(8, Math.min(rawLeft, maxLeft));

    const contextSentence =
      sentenceEl.dataset.nookSentenceText?.trim() || selectedText;

    clearLongPressListeners();
    suppressNextClickRef.current = true;
    const suppressTimer = window.setTimeout(() => {
      suppressNextClickRef.current = false;
    }, 120);
    longPressCleanupRef.current = () => {
      window.clearTimeout(suppressTimer);
    };

    cancelPendingLookup();
    setActivePopover(null);
    setCopiedSelection(false);
    setSelectionAction({
      text: selectedText.slice(0, 420),
      contextSentence: contextSentence.slice(0, 420),
      top,
      left,
    });
  };

  const handleStoryPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse" || typeof window === "undefined") return;
    if (
      e.target instanceof Element &&
      e.target.closest("[data-nook-word-popover], [data-nook-selection-bar]")
    ) {
      return;
    }
    clearMouseDragListener();
    const onWindowPointerUp = (upEvent: PointerEvent) => {
      clearMouseDragListener();
      if (upEvent.pointerType !== "mouse") return;
      evaluateDesktopStorySelection(upEvent.target);
    };
    const cleanup = () => {
      window.removeEventListener("pointerup", onWindowPointerUp);
      window.removeEventListener("pointercancel", cleanup);
    };
    mouseDragCleanupRef.current = cleanup;
    window.addEventListener("pointerup", onWindowPointerUp, { once: true });
    window.addEventListener("pointercancel", cleanup, { once: true });
  };

  const handleCopySelection = (sel: SelectionAction) => {
    if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
      void navigator.clipboard
        .writeText(sel.text)
        .then(() => {
          setCopiedSelection(true);
          if (copiedTimerRef.current !== null) {
            window.clearTimeout(copiedTimerRef.current);
          }
          copiedTimerRef.current = window.setTimeout(() => {
            copiedTimerRef.current = null;
            setCopiedSelection(false);
          }, 1200);
        })
        .catch(() => {
          // Clipboard write can fail on restricted or unfocused mobile contexts.
        });
    }
  };

  const handleAskSelection = (sel: SelectionAction) => {
    cancelPendingLookup();
    setSelectionAction(null);
    setActivePopover(null);
    window.getSelection()?.removeAllRanges();
    openAsk({ quote: sel.text });
  };

  const handleTranslateSelection = async (sel: SelectionAction) => {
    const container = storyContainerRef.current;
    const box = container?.getBoundingClientRect();
    const maxLeft = box ? Math.max(8, box.width - 296) : 12;
    const left = Math.max(8, Math.min(sel.left, maxLeft));
    const top = sel.top;
    const key = `sel-${sel.text.slice(0, 40)}`;
    const cacheKey = `${reading.language}:${locale}:sel:${sel.text.toLowerCase()}|${sel.contextSentence.slice(0, 80)}`;

    cancelPendingLookup();
    setSelectionAction(null);
    window.getSelection()?.removeAllRanges();

    // 1. Instant $0 bundled sentence translation for built-in stories when sentences align 1-to-1
    if (sel.bundledTranslation) {
      setActivePopover({
        key,
        entry: {
          key: cacheKey,
          word: sel.text,
          reading: sel.reading,
          meaning: sel.bundledTranslation,
          fromGlossary: false,
        },
        top,
        left,
        isSelection: true,
        contextSentence: sel.contextSentence,
      });
      return;
    }

    // 2. Instant $0 memory or persistent localStorage cache (for generated/pasted stories or non-1:1 paragraphs)
    const cached =
      wordLookupCacheRef.current.get(cacheKey) ?? readStoredWordLookup(cacheKey);
    if (cached) {
      wordLookupCacheRef.current.set(cacheKey, cached);
      setActivePopover({
        key,
        entry: cached,
        top,
        left,
        isSelection: true,
        contextSentence: sel.contextSentence,
      });
      return;
    }

    const reqId = ++lookupReqIdRef.current;
    const controller = new AbortController();
    lookupAbortRef.current = controller;
    setActivePopover({
      key,
      entry: {
        key: cacheKey,
        word: sel.text,
        reading: sel.reading,
        meaning: locale === "pt" ? "Traduzindo..." : "Translating...",
        fromGlossary: false,
      },
      top,
      left,
      loading: true,
      isSelection: true,
      contextSentence: sel.contextSentence,
    });

    try {
      const res = await fetch("/api/read/lookup-word", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          word: sel.text,
          language: reading.language,
          contextSentence: sel.contextSentence,
          isSelection: true,
          uiLocale: locale,
        }),
      });
      const rawData = (await res.json().catch(() => null)) as unknown;
      const data =
        rawData && typeof rawData === "object" && !Array.isArray(rawData)
          ? (rawData as Record<string, unknown>)
          : null;
      if (controller.signal.aborted || lookupReqIdRef.current !== reqId) return;
      const rawMeaning = typeof data?.meaning === "string" ? data.meaning.trim() : "";
      const apiErr =
        typeof data?.error === "string" && data.error.trim() ? data.error.trim() : null;
      if (!res.ok || !rawMeaning) {
        setActivePopover({
          key,
          entry: {
            key: cacheKey,
            word: sel.text,
            reading: sel.reading,
            meaning:
              apiErr ??
              (locale === "pt"
                ? "Não foi possível traduzir este trecho."
                : "Could not translate this selection."),
            fromGlossary: false,
          },
          top,
          left,
          isSelection: true,
          contextSentence: sel.contextSentence,
          failed: true,
        });
        return;
      }
      const cleanReading =
        typeof data?.reading === "string" && data.reading.trim()
          ? data.reading.trim()
          : undefined;
      const entry: WordDefinitionEntry = {
        key: cacheKey,
        word: sel.text,
        reading: cleanReading || sel.reading,
        meaning: normalizeCardDefinition(rawMeaning),
        fromGlossary: false,
      };
      wordLookupCacheRef.current.set(cacheKey, entry);
      writeStoredWordLookup(cacheKey, entry);
      setActivePopover({
        key,
        entry,
        top,
        left,
        isSelection: true,
        contextSentence: sel.contextSentence,
      });
    } catch {
      if (controller.signal.aborted || lookupReqIdRef.current !== reqId) return;
      setActivePopover({
        key,
        entry: {
          key: cacheKey,
          word: sel.text,
          reading: sel.reading,
          meaning:
            locale === "pt"
              ? "Sem conexão para traduzir agora."
              : "Unable to translate this selection right now.",
          fromGlossary: false,
        },
        top,
        left,
        isSelection: true,
        contextSentence: sel.contextSentence,
        failed: true,
      });
    } finally {
      if (lookupAbortRef.current === controller) {
        lookupAbortRef.current = null;
      }
    }
  };

  const goToChapter = (nextIdx: number) => {
    stopAudio();
    teardownMp3();
    updateMp3Time(0);
    setMp3Duration(0);
    setAudioEngine("tts");
    updateChunkIdx(0);
    cancelPendingLookup();
    setActivePopover(null);
    setSelectionAction(null);
    const clamped = Math.min(Math.max(0, nextIdx), totalChapters - 1);
    setChapterIdx(clamped);
    setPeekedWords({});
    setActiveEvidence(null);
    setBookFinishedBanner(false);
    if (isBook) {
      saveReadingChapter(reading.id, clamped);
    }
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleJumpToClue = useCallback(
    (phrase: string, questionIdx: number) => {
      const match = findClueMatchInParagraphs(chapter.paragraphs, phrase, reading.language);
      if (!match) return;
      setActiveEvidence({
        paragraphIndex: match.paragraphIndex,
        start: match.start,
        end: match.end,
        questionIdx,
        showReturnPill: true,
        pulseId: Date.now(),
      });
      requestAnimationFrame(() => {
        paragraphRefs.current[match.paragraphIndex]?.scrollIntoView({
          behavior: "smooth",
          block: "center",
        });
      });
    },
    [chapter.paragraphs, reading.language]
  );

  const handleReturnToQuestion = useCallback(() => {
    if (!activeEvidence) return;
    const targetQ = activeEvidence.questionIdx;
    setActiveEvidence(null);
    requestAnimationFrame(() => {
      questionCardRefs.current[targetQ]?.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
    });
  }, [activeEvidence]);

  const handleFinish = () => {
    stopAudio();
    teardownMp3();
    setAudioEngine("tts");
    updateMp3Time(0);
    setMp3Duration(0);
    updateChunkIdx(0);
    setActiveEvidence(null);
    completeGradedReading({
      id: reading.id,
      title: reading.title,
      language: reading.language,
      format: reading.format,
      ...(isBook ? { chapterIndex: chapterIdx } : {}),
    });

    if (isBook) {
      setBookFinishedBanner(true);
    }
  };

  const handleQuizComplete = useCallback(() => {
    if (isCurrentChapterRead || isCompleted) return;
    if (isBook) {
      const nextChapters = new Set(completedChapterSet);
      nextChapters.add(chapterIdx);
      const allChaptersDone = nextChapters.size >= reading.chapters.length;
      toggleReadingChapterCompleted(
        reading.id,
        chapterIdx,
        reading.language,
        { title: reading.title, bookFinished: allChaptersDone }
      );
      if (allChaptersDone) {
        completeGradedReading({
          id: reading.id,
          title: reading.title,
          language: reading.language,
          format: reading.format,
          chapterIndex: chapterIdx,
        });
        setBookFinishedBanner(true);
      }
      return;
    }
    completeGradedReading({
      id: reading.id,
      title: reading.title,
      language: reading.language,
      format: reading.format,
    });
  }, [
    chapterIdx,
    completeGradedReading,
    completedChapterSet,
    isBook,
    isCompleted,
    isCurrentChapterRead,
    reading.chapters.length,
    reading.format,
    reading.id,
    reading.language,
    reading.title,
    toggleReadingChapterCompleted,
  ]);

  useEffect(() => {
    onAudioEndedCompleteRef.current = handleQuizComplete;
  }, [handleQuizComplete]);

  const useMp3Timeline = audioEngine === "mp3" && mp3Duration > 0;
  const hasAudioProgress = useMp3Timeline ? mp3Time > 0.5 : chunkIdx > 0;

  const activeAudioParagraphIdx = useMp3Timeline
    ? isPlaying || mp3Time > 0
      ? estimateParagraphIndexForProgress(paragraphCharLengths, mp3Time, mp3Duration)
      : -1
    : isPlaying || chunkIdx > 0
      ? (audioChunks[chunkIdx]?.paragraphIndex ?? -1)
      : -1;

  return (
    <div className={`space-y-4${audioChunks.length > 0 ? " pb-24 sm:pb-20" : ""}`}>
      {/* Top reader bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <button
          type="button"
          onClick={() => {
            stopAudio();
            onBack();
          }}
          className="inline-flex items-center gap-1 text-[var(--nook-ink-muted)] transition-colors hover:text-[var(--nook-ink)]"
        >
          <span>←</span>
          <span>{t.desk.backToShelf}</span>
        </button>
      </div>

      {/* Main story sheet */}
      <article className="space-y-6 rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)] p-5 sm:p-8">
        {/* Story header */}
        <header className="space-y-3 border-b border-[var(--nook-border)] pb-5">
          {(() => {
            const sourceKind = getReadingSourceKind(reading);
            return (
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-medium text-[var(--nook-accent)]">
                  {reading.origin === "classic"
                    ? locale === "pt"
                      ? `Clássico, Cap. ${chapterIdx + 1} de ${totalChapters}`
                      : `Classic, Ch. ${chapterIdx + 1} of ${totalChapters}`
                    : isBook
                      ? locale === "pt"
                        ? `${t.desk.miniBook}, Cap. ${chapterIdx + 1} de ${totalChapters}`
                        : `${t.desk.miniBook}, Ch. ${chapterIdx + 1} of ${totalChapters}`
                      : `${t.desk.shortRead}, ${reading.readTimeLabel ?? "3 min"}`}
                </span>
                <div className="flex items-center gap-2">
                  <span
                    className={`rounded-md border px-1.5 py-0.5 text-[11px] font-medium leading-none ${getReadingSourceBadgeClass(sourceKind)}`}
                  >
                    {getReadingSourceLabel(sourceKind, locale)}
                  </span>
                  <span className="text-[var(--nook-ink-muted)]">
                    {reading.language} /{" "}
                    {locale === "pt"
                      ? reading.levelBadge
                          .replace("Easy", "Leve")
                          .replace("Steady", "Intermediário")
                          .replace("Stretch", "Desafio")
                      : reading.levelBadge}
                  </span>
                </div>
              </div>
            );
          })()}

          <div className="space-y-1">
            <h1 className="text-xl font-semibold leading-snug text-[var(--nook-ink)] sm:text-2xl">
              {reading.language === "JP" && reading.titleRuby ? (
                <InteractiveReadingParagraph
                  text={reading.titleRuby}
                  language="JP"
                  masteredWords={masteredWords}
                  showAllFurigana={showAllFurigana}
                  peekedKeyPrefix="title"
                  peekedWords={peekedWords}
                  onTogglePeek={(key) =>
                    setPeekedWords((prev) => ({ ...prev, [key]: !prev[key] }))
                  }
                />
              ) : (
                reading.title
              )}
            </h1>
            <p className="text-xs text-[var(--nook-ink-muted)]">
              {ptOverlay?.portugueseTitle ?? localizeReadingSubtitle(reading.englishTitle, locale)}
              {reading.author ? (
                <span className="text-[var(--nook-ink-subtle)]"> ({reading.author})</span>
              ) : null}
              {reading.sourceAttribution ? (
                <span className="text-[var(--nook-ink-subtle)]">, {reading.sourceAttribution}</span>
              ) : null}
            </p>
            {safeSourceUrl && (
              <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
                <a
                  href={safeSourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-w-0 max-w-full items-center gap-1 text-[var(--nook-accent)] underline decoration-[var(--nook-accent)]/40 underline-offset-2 transition-opacity hover:opacity-80"
                >
                  <svg
                    className="h-3.5 w-3.5 shrink-0"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                    <polyline points="15 3 21 3 21 9" />
                    <line x1="10" y1="14" x2="21" y2="3" />
                  </svg>
                  <span className="truncate">
                    {locale === "pt" ? "Artigo original" : "Original article"}
                    {sourceUrlHost ? ` (${sourceUrlHost})` : ""}
                  </span>
                </a>
                <button
                  type="button"
                  onClick={() => void handleCopySourceUrl()}
                  className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-[var(--nook-border)] bg-[var(--nook-bg)] px-2 py-0.5 text-[11px] font-medium text-[var(--nook-ink-muted)] transition-colors hover:border-[var(--nook-border-strong)] hover:text-[var(--nook-ink)]"
                >
                  {copiedSourceUrl
                    ? locale === "pt"
                      ? "Link copiado"
                      : "Link copied"
                    : locale === "pt"
                      ? "Copiar link"
                      : "Copy link"}
                </button>
              </div>
            )}
          </div>

          {isBook && (
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <div className="text-xs font-medium leading-loose text-[var(--nook-ink)]">
                {reading.language === "JP" && chapter.titleRuby ? (
                  <InteractiveReadingParagraph
                    text={chapter.titleRuby}
                    language="JP"
                    masteredWords={masteredWords}
                    showAllFurigana={showAllFurigana}
                    peekedKeyPrefix={`chtitle-${chapterIdx}`}
                    peekedWords={peekedWords}
                    onTogglePeek={(key) =>
                      setPeekedWords((prev) => ({ ...prev, [key]: !prev[key] }))
                    }
                  />
                ) : (
                  (ptChapter?.title ?? chapter.title)
                )}
                {(ptChapter?.subtitle ?? chapter.subtitle) ? (
                  <span className="ml-2 font-normal text-[var(--nook-ink-subtle)]">
                    ({ptChapter?.subtitle ?? chapter.subtitle})
                  </span>
                ) : null}
              </div>

              <div className="flex flex-wrap items-center gap-1">
                {reading.chapters.map((_ch, idx) => {
                  const chDone = isCompleted || completedChapterSet.has(idx);
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => goToChapter(idx)}
                      aria-label={`${locale === "pt" ? "Capítulo" : "Chapter"} ${idx + 1}${chDone ? (locale === "pt" ? " (lido)" : " (read)") : ""}`}
                      className={`inline-flex h-6 min-w-6 items-center justify-center gap-0.5 rounded-md px-2 text-xs font-medium transition-colors ${
                        idx === chapterIdx
                          ? "bg-[var(--nook-accent-soft)] font-semibold text-[var(--nook-accent)]"
                          : chDone
                            ? "text-[var(--nook-accent)]/80 hover:bg-[var(--nook-bg)]"
                            : "text-[var(--nook-ink-muted)] hover:bg-[var(--nook-bg)] hover:text-[var(--nook-ink)]"
                      }`}
                    >
                      <span>{idx + 1}</span>
                      {chDone && <span className="text-[10px]">✓</span>}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

        </header>

        {/* Story paragraphs + tap-for-definition + mobile long-press / desktop drag highlight */}
        <div
          ref={storyContainerRef}
          style={{ WebkitTouchCallout: "none" }}
          onContextMenu={(e) => {
            if (typeof window !== "undefined" && window.matchMedia("(pointer: coarse)").matches) {
              e.preventDefault();
            }
          }}
          onPointerDown={handleStoryPointerDown}
          className="relative select-none [@media(hover:hover)_and_(pointer:fine)]:select-text space-y-5"
        >
          {chapter.paragraphs.map((para, pIdx) => {
            const isActiveAudioPara = activeAudioParagraphIdx === pIdx;
            const isEvidencePara = activeEvidence?.paragraphIndex === pIdx;
            const evidenceRange =
              isEvidencePara && activeEvidence && activeEvidence.start >= 0
                ? { start: activeEvidence.start, end: activeEvidence.end }
                : null;
            const sentences = splitParagraphIntoSentences(para.text, reading.language);
            return (
              <div
                key={
                  isEvidencePara && activeEvidence
                    ? `${pIdx}-ev-${activeEvidence.pulseId}`
                    : pIdx
                }
                ref={(el) => {
                  paragraphRefs.current[pIdx] = el;
                }}
                className={`space-y-2 transition-all ${
                  isEvidencePara
                    ? "nook-evidence-pulse -mx-3 rounded-xl border-l-2 border-[var(--nook-accent)] bg-[var(--nook-accent-soft)]/55 px-3 py-2.5"
                    : isActiveAudioPara
                      ? "border-l-2 border-[var(--nook-accent-border)] pl-3"
                      : ""
                }`}
              >
                {isEvidencePara && activeEvidence?.showReturnPill && (
                  <div className="flex items-center justify-end">
                    <button
                      type="button"
                      onClick={handleReturnToQuestion}
                      className="inline-flex items-center gap-1 rounded-full border border-[var(--nook-accent-border)] bg-[var(--nook-surface)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--nook-accent)] transition-colors hover:bg-[var(--nook-accent-soft)]"
                    >
                      <span aria-hidden="true">↓</span>
                      <span>
                        {locale === "pt" ? "Voltar à pergunta" : "Back to question"}
                      </span>
                    </button>
                  </div>
                )}

                <p
                  className={
                    reading.language === "JP"
                      ? "text-base leading-[2.25] text-[var(--nook-ink)] sm:text-lg"
                      : "text-base leading-8 text-[var(--nook-ink)] sm:text-[17px]"
                  }
                >
                  {sentences.map((sent, sIdx) => {
                    const sentenceKey = `s-${chapterIdx}-${pIdx}-${sIdx}`;
                    const isSentenceSelected =
                      selectionAction?.sentenceKey === sentenceKey;
                    const localEvidenceRange =
                      evidenceRange &&
                      evidenceRange.start < sent.plainEnd &&
                      evidenceRange.end > sent.plainStart
                        ? {
                            start: Math.max(0, evidenceRange.start - sent.plainStart),
                            end: Math.min(
                              sent.plain.length,
                              evidenceRange.end - sent.plainStart
                            ),
                          }
                        : null;
                    const translatedPara =
                      locale === "pt"
                        ? ptChapter?.paragraphTranslations[pIdx]
                        : para.english;
                    const bundledTranslation =
                      getBundledSentenceTranslation(
                        translatedPara,
                        sIdx,
                        sentences.length
                      ) ?? undefined;
                    return (
                      <span key={sentenceKey}>
                        {sIdx > 0 && reading.language === "FR" ? " " : null}
                        <span
                          data-nook-sentence
                          data-nook-sentence-text={sent.plain}
                          onPointerDown={(e) =>
                            handleSentencePointerDown(
                              sentenceKey,
                              sent.plain,
                              bundledTranslation,
                              e.currentTarget,
                              e
                            )
                          }
                          onPointerMove={handleSentencePointerMove}
                          onPointerUp={cancelLongPress}
                          onPointerCancel={cancelLongPress}
                          onPointerLeave={cancelLongPress}
                          className={
                            isSentenceSelected
                              ? "rounded-md bg-[var(--nook-accent)]/22 px-0.5 py-0.5 ring-1 ring-[var(--nook-accent)]/40 transition-colors"
                              : "transition-colors"
                          }
                        >
                          <InteractiveReadingParagraph
                            text={sent.raw}
                            language={reading.language}
                            masteredWords={masteredWords}
                            showAllFurigana={showAllFurigana}
                            peekedKeyPrefix={`p${chapterIdx}-${pIdx}-s${sIdx}`}
                            peekedWords={peekedWords}
                            onTogglePeek={(key) =>
                              setPeekedWords((prev) => ({ ...prev, [key]: !prev[key] }))
                            }
                            lookup={wordLookup}
                            activePopoverKey={activePopover?.key ?? null}
                            onSelectWord={handleSelectWord}
                            onLookupWord={handleLookupWord}
                            shouldIgnoreTap={() => suppressNextClickRef.current}
                            highlightRange={localEvidenceRange}
                          />
                        </span>
                      </span>
                    );
                  })}
                </p>
              </div>
            );
          })}

          {selectionAction && (
            <div
              data-nook-selection-bar
              style={{ top: selectionAction.top, left: selectionAction.left }}
              className="absolute z-20 inline-flex max-w-[calc(100%-16px)] items-center overflow-hidden rounded-full border border-[var(--nook-accent-border)] bg-[var(--nook-surface-2)] shadow-lg"
            >
              <button
                type="button"
                onClick={() => void handleTranslateSelection(selectionAction)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[var(--nook-accent)] transition-colors hover:bg-[var(--nook-accent-soft)]"
              >
                <span>
                  {locale === "pt" ? "Traduzir" : "Translate"}
                </span>
              </button>
              {canAsk && (
                <>
                  <span
                    aria-hidden="true"
                    className="h-3.5 w-px bg-[var(--nook-border-strong)]"
                  />
                  <button
                    type="button"
                    onClick={() => handleAskSelection(selectionAction)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-[var(--nook-ink)] transition-colors hover:bg-[var(--nook-accent-soft)] hover:text-[var(--nook-accent)]"
                  >
                    <span>{locale === "pt" ? t.common.ask : t.study.askNookTitle}</span>
                  </button>
                </>
              )}
              <span
                aria-hidden="true"
                className="h-3.5 w-px bg-[var(--nook-border-strong)]"
              />
              <button
                type="button"
                onClick={() => handleCopySelection(selectionAction)}
                title={
                  copiedSelection
                    ? locale === "pt"
                      ? "Copiado"
                      : "Copied"
                    : locale === "pt"
                      ? "Copiar frase"
                      : "Copy sentence"
                }
                aria-label={locale === "pt" ? "Copiar frase" : "Copy sentence"}
                className="inline-flex items-center justify-center px-2.5 py-1.5 text-xs text-[var(--nook-ink-muted)] transition-colors hover:bg-[var(--nook-accent-soft)] hover:text-[var(--nook-accent)]"
              >
                {copiedSelection ? (
                  <span className="font-semibold text-[var(--nook-accent)]">✓</span>
                ) : (
                  <svg
                    className="h-3.5 w-3.5"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.9"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <rect width="14" height="14" x="8" y="8" rx="2" ry="2" />
                    <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
                  </svg>
                )}
              </button>
            </div>
          )}

          {activePopover && (
            <div
              data-nook-word-popover
              style={{ top: activePopover.top, left: activePopover.left }}
              className={`absolute z-20 max-w-[calc(100%-16px)] rounded-xl border border-[var(--nook-accent-border)] bg-[var(--nook-surface-2)] px-3.5 py-2.5 text-xs shadow-xl ${
                activePopover.isSelection ? "w-72" : "w-60"
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex flex-wrap items-baseline gap-1.5">
                  <span className="text-sm font-semibold text-[var(--nook-ink)]">
                    {activePopover.entry.word}
                  </span>
                  {activePopover.entry.baseWord &&
                    normalizeVocabKey(activePopover.entry.baseWord) !==
                      normalizeVocabKey(activePopover.entry.word) && (
                      <span className="text-xs font-medium text-[var(--nook-accent)]">
                        → {activePopover.entry.baseWord}
                      </span>
                    )}
                  {activePopover.entry.reading &&
                    activePopover.entry.reading !== activePopover.entry.word &&
                    activePopover.entry.reading !== activePopover.entry.baseWord && (
                      <span className="font-medium text-[var(--nook-accent)]">
                        {activePopover.entry.reading}
                      </span>
                    )}
                </div>
                <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      stopAudio();
                      speakText(
                        resolveVocabSpeechText(
                          activePopover.entry.baseWord || activePopover.entry.word,
                          activePopover.entry.reading,
                          reading.language
                        ),
                        reading.language
                      );
                    }}
                    title={t.common.listen}
                    aria-label={t.common.listen}
                    className="-m-1 rounded-md p-1.5 text-[var(--nook-ink-muted)] transition-colors hover:bg-[var(--nook-bg)] hover:text-[var(--nook-accent)]"
                  >
                    <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                      <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                      <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                    </svg>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      cancelPendingLookup();
                      setActivePopover(null);
                    }}
                    aria-label={t.common.close}
                    className="-m-1 rounded-md p-1.5 text-sm leading-none text-[var(--nook-ink-muted)] transition-colors hover:bg-[var(--nook-bg)] hover:text-[var(--nook-ink)]"
                  >
                    ×
                  </button>
                </div>
              </div>
              <div className="mt-1 leading-relaxed text-[var(--nook-ink-muted)]">
                {normalizeCardDefinition(activePopover.entry.meaning)}
              </div>
              {!activePopover.loading &&
                !activePopover.failed &&
                (() => {
                  const studyWord =
                    activePopover.entry.baseWord || activePopover.entry.word;
                  const inCurriculum = isWordInCurriculumIndex(
                    studyWord,
                    activePopover.entry.reading,
                    reading.language,
                    SEED_CURRICULUM_VOCAB_INDEX
                  );
                  const canAdd =
                    isEligibleVocabHighlight(activePopover.entry.word) &&
                    isEligibleVocabHighlight(studyWord) &&
                    !isGrammarPatternVocabWord(studyWord, reading.language) &&
                    !inCurriculum;
                  const levelTag = activePopover.entry.level;
                  if (!canAdd && !inCurriculum && !levelTag) return null;

                  const levelBadge = levelTag ? (
                    <span className="shrink-0 rounded-[5px] border border-[var(--nook-border)] bg-[var(--nook-bg)] px-1.5 py-0.5 font-mono text-[10.5px] font-semibold leading-tight text-[var(--nook-ink-muted)]">
                      {levelTag}
                    </span>
                  ) : null;

                  if (!canAdd) {
                    if (inCurriculum) {
                      return (
                        <div className="mt-2 flex items-center justify-between gap-2 border-t border-[var(--nook-border)] pt-2 text-[11px] text-[var(--nook-ink-subtle)]">
                          <span>
                            {locale === "pt" ? "Nas lições" : "In lessons"}
                          </span>
                          {levelBadge}
                        </div>
                      );
                    }
                    return (
                      <div className="mt-2 flex items-center justify-end border-t border-[var(--nook-border)] pt-2">
                        {levelBadge}
                      </div>
                    );
                  }

                  const hasDistinctLemma =
                    normalizeVocabKey(studyWord) !==
                    normalizeVocabKey(activePopover.entry.word);
                  const targetKeys = new Set([
                    normalizeVocabKey(studyWord),
                    normalizeVocabKey(activePopover.entry.word),
                  ]);
                  const alreadyInStudy =
                    !activePopover.addedVocabId &&
                    allItems.some(
                      (item) =>
                        item.language === reading.language &&
                        (item.exerciseType === "vocab" || item.exerciseType === "kanji_read") &&
                        "word" in item.payload &&
                        targetKeys.has(normalizeVocabKey(item.payload.word)) &&
                        (reading.language !== "JP" ||
                          !activePopover.entry.reading ||
                          jpReadingMatchesFurigana(item.payload.reading, activePopover.entry.reading))
                    );

                  if (activePopover.addedVocabId) {
                    const createdId = activePopover.addedVocabId;
                    return (
                      <div className="mt-2 flex items-center justify-between gap-2 border-t border-[var(--nook-border)] pt-2 text-[11px]">
                        <button
                          type="button"
                          aria-pressed={true}
                          onClick={() => {
                            removeCustomVocabItem(createdId);
                            setActivePopover((prev) =>
                              prev ? { ...prev, addedVocabId: null } : null
                            );
                          }}
                          aria-label={
                            locale === "pt"
                              ? "Remover do Estudar"
                              : "Remove from Study"
                          }
                          title={
                            locale === "pt"
                              ? "Remover do Estudar"
                              : "Remove from Study"
                          }
                          className="inline-flex items-center gap-1 rounded-lg border border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)] px-2 py-0.5 font-medium text-[var(--nook-accent)] transition-opacity hover:opacity-80"
                        >
                          {locale === "pt" ? "Salvo" : "Saved"}
                        </button>
                        {levelBadge}
                      </div>
                    );
                  }

                  if (alreadyInStudy) {
                    return (
                      <div className="mt-2 flex items-center justify-between gap-2 border-t border-[var(--nook-border)] pt-2 text-[11px] text-[var(--nook-ink-subtle)]">
                        <span>
                          {locale === "pt"
                            ? "Já está no Estudo"
                            : "Already in Study"}
                        </span>
                        {levelBadge}
                      </div>
                    );
                  }

                  if (!isAdmin) {
                    return levelBadge ? (
                      <div className="mt-2 flex items-center justify-end border-t border-[var(--nook-border)] pt-2">
                        {levelBadge}
                      </div>
                    ) : null;
                  }

                  return (
                    <div className="mt-2 flex items-center justify-between gap-2 border-t border-[var(--nook-border)] pt-2">
                      <button
                        type="button"
                        onClick={() => {
                          const created = addCustomVocabItem({
                            language: reading.language,
                            word: studyWord,
                            reading: activePopover.entry.reading,
                            meaning: normalizeCardDefinition(activePopover.entry.meaning),
                            contextSentence: activePopover.contextSentence,
                            sourceTitle: reading.title,
                          });
                          setActivePopover((prev) =>
                            prev ? { ...prev, addedVocabId: created.id } : null
                          );
                        }}
                        className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--nook-accent)] transition-opacity hover:opacity-80"
                      >
                        <span>
                          {hasDistinctLemma
                            ? locale === "pt"
                              ? `Adicionar "${studyWord}" ao Estudo`
                              : `Add "${studyWord}" to Study`
                            : locale === "pt"
                              ? "Adicionar ao Estudo"
                              : "Add to Study"}
                        </span>
                      </button>
                      {levelBadge}
                    </div>
                  );
                })()}
            </div>
          )}
        </div>

        {/* End-of-chapter / story reading comprehension check (JLPT / DELF style) */}
        {chapter.comprehension && chapter.comprehension.length > 0 && (
          <ReadingComprehensionPanel
            key={`${reading.id}-${chapterIdx}`}
            questions={chapter.comprehension}
            language={reading.language}
            studiedKanji={studiedBkbKanji}
            masteredWords={masteredWords}
            showAllFurigana={showAllFurigana}
            locale={locale}
            onJumpToClue={handleJumpToClue}
            onClearEvidence={() => setActiveEvidence(null)}
            onAllAnswered={handleQuizComplete}
            questionCardRefs={questionCardRefs}
          />
        )}

        {/* Completion celebration card (mini-books) */}
        {bookFinishedBanner && isBook && (
          <div className="space-y-3 rounded-2xl border border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)] px-5 py-5 text-center">
            <div className="flex justify-center">
              <span
                aria-hidden="true"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--nook-accent-border)] bg-[var(--nook-surface)] text-sm font-semibold text-[var(--nook-accent)]"
              >
                ✓
              </span>
            </div>
            <div className="space-y-1">
              <div className="text-sm font-semibold text-[var(--nook-ink)]">
                {locale === "pt"
                  ? "Você concluiu o minilivro"
                  : "You finished the mini-book"}
              </div>
              <div className="text-xs text-[var(--nook-ink-muted)]">
                {reading.chapters.length}/{reading.chapters.length}{" "}
                {locale === "pt" ? "capítulos lidos" : "chapters read"}
              </div>
            </div>
            <div className="pt-1">
              <button
                type="button"
                onClick={onBack}
                className="rounded-xl bg-[var(--nook-accent)] px-4 py-2 text-xs font-semibold text-[var(--nook-accent-ink)] transition-opacity hover:opacity-90"
              >
                {t.desk.backToShelf}
              </button>
            </div>
          </div>
        )}

        {/* Footer chapter navigation / single-chapter tracking / finish */}
        <footer className="flex flex-col gap-2.5 border-t border-[var(--nook-border)] pt-4 sm:flex-row sm:items-center sm:justify-between">
          {isBook && !isCompleted && (
            <button
              type="button"
              onClick={() => {
                setActiveEvidence(null);
                const nextChapters = new Set(completedChapterSet);
                nextChapters.add(chapterIdx);
                const allChaptersDone =
                  !isCurrentChapterRead && nextChapters.size >= reading.chapters.length;
                toggleReadingChapterCompleted(
                  reading.id,
                  chapterIdx,
                  reading.language,
                  { title: reading.title, bookFinished: allChaptersDone }
                );
                if (allChaptersDone) {
                  handleFinish();
                }
              }}
              className={`w-full rounded-xl border px-3 py-2 text-center text-xs font-medium transition-colors sm:order-2 sm:ml-auto sm:w-auto ${
                isCurrentChapterRead
                  ? "border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)] text-[var(--nook-accent)]"
                  : "border-[var(--nook-border)] bg-[var(--nook-bg)] text-[var(--nook-ink-muted)] hover:border-[var(--nook-border-strong)] hover:text-[var(--nook-ink)]"
              }`}
            >
              {isCurrentChapterRead
                ? locale === "pt"
                  ? "Capítulo concluído ✓"
                  : "Chapter completed ✓"
                : locale === "pt"
                  ? "Marcar capítulo como concluído"
                  : "Mark chapter completed"}
            </button>
          )}

          <div className="flex items-center justify-between gap-2 sm:contents">
            <div className="flex items-center gap-2.5 sm:order-1">
              {isBook && chapterIdx > 0 && (
                <button
                  type="button"
                  onClick={() => goToChapter(chapterIdx - 1)}
                  className="whitespace-nowrap rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] px-3.5 py-2 text-xs font-medium text-[var(--nook-ink-muted)] transition-colors hover:text-[var(--nook-ink)]"
                >
                  ← {t.desk.prevChapter}
                </button>
              )}

              {onDeleteCustom && (
                <button
                  type="button"
                  onClick={() => {
                    stopAudio();
                    onDeleteCustom();
                  }}
                  className="text-xs text-[var(--nook-ink-subtle)] underline decoration-dotted underline-offset-2 transition-colors hover:text-[var(--nook-danger)]"
                >
                  {locale === "pt" ? "Remover" : "Remove"}
                </button>
              )}
            </div>

            <div className="ml-auto flex items-center gap-2 sm:order-3 sm:ml-0">
              {isBook && !isLastChapter ? (
                <button
                  type="button"
                  onClick={() => goToChapter(chapterIdx + 1)}
                  className="whitespace-nowrap rounded-xl bg-[var(--nook-accent)] px-4 py-2 text-xs font-semibold text-[var(--nook-accent-ink)] transition-opacity hover:opacity-90"
                >
                  {t.desk.nextChapter} →
                </button>
              ) : isCompleted ? (
                <button
                  type="button"
                  onClick={() => {
                    toggleReadingCompleted(reading.id, false);
                    setBookFinishedBanner(false);
                  }}
                  title={t.desk.moveBackToUnread}
                  className="whitespace-nowrap rounded-xl bg-[var(--nook-accent)] px-4 py-2 text-xs font-semibold text-[var(--nook-accent-ink)] transition-opacity hover:opacity-90"
                >
                  {t.desk.readBadge}
                </button>
              ) : !isBook ? (
                <button
                  type="button"
                  onClick={handleFinish}
                  className="whitespace-nowrap rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] px-4 py-2 text-xs font-medium text-[var(--nook-ink)] transition-colors hover:border-[var(--nook-accent-border)] hover:bg-[var(--nook-accent-soft)] hover:text-[var(--nook-accent)]"
                >
                  {t.desk.markAsRead}
                </button>
              ) : null}
            </div>
          </div>
        </footer>
      </article>

      {/* Floating bottom audio player pill */}
      {audioChunks.length > 0 && (
        <div className="pointer-events-none fixed inset-x-0 bottom-[calc(4.5rem+env(safe-area-inset-bottom))] z-[15] px-3 sm:bottom-5 sm:px-6">
          <div
            role="region"
            aria-label={locale === "pt" ? "Player de áudio" : "Audio player"}
            className="pointer-events-auto mx-auto flex max-w-2xl items-center gap-3 rounded-2xl border border-[var(--nook-accent-border)] bg-[var(--nook-surface)]/95 px-3 py-2 shadow-lg backdrop-blur"
          >
            <button
              type="button"
              onClick={handleTogglePlayPause}
              aria-label={
                isPlaying
                  ? locale === "pt"
                    ? "Pausar áudio"
                    : "Pause audio"
                  : hasAudioProgress
                    ? locale === "pt"
                      ? "Retomar áudio"
                      : "Resume audio"
                    : locale === "pt"
                      ? "Tocar áudio"
                      : "Play audio"
              }
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--nook-accent)] text-[var(--nook-accent-ink)] shadow-sm transition-opacity hover:opacity-90"
            >
              {isPlaying ? (
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <rect x="6" y="4" width="4" height="16" rx="1" />
                  <rect x="14" y="4" width="4" height="16" rx="1" />
                </svg>
              ) : (
                <svg className="h-4 w-4 translate-x-px" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <polygon points="6 4 20 12 6 20 6 4" />
                </svg>
              )}
            </button>

            <div className="flex min-w-0 flex-1 flex-col gap-0.5">
              {audioEngine === "mp3" && mp3Duration > 0 ? (
                <>
                  <input
                    type="range"
                    min={0}
                    max={mp3Duration}
                    step={0.5}
                    value={Math.min(mp3Time, mp3Duration)}
                    onChange={(e) => handleScrub(Number(e.target.value))}
                    aria-label={
                      locale === "pt" ? "Posição do áudio" : "Audio playback position"
                    }
                    className="h-3.5 w-full cursor-pointer accent-[var(--nook-accent)]"
                  />
                  <div className="flex items-center justify-between font-mono text-[10px] leading-none tabular-nums text-[var(--nook-ink-subtle)]">
                    <span>{formatAudioTime(mp3Time)}</span>
                    <span>{formatAudioTime(mp3Duration)}</span>
                  </div>
                </>
              ) : (
                <>
                  <input
                    type="range"
                    min={0}
                    max={Math.max(0, audioChunks.length - 1)}
                    step={1}
                    value={Math.min(chunkIdx, Math.max(0, audioChunks.length - 1))}
                    onChange={(e) => handleScrub(Number(e.target.value))}
                    onPointerUp={commitTtsScrub}
                    onTouchEnd={commitTtsScrub}
                    onMouseUp={commitTtsScrub}
                    onKeyUp={commitTtsScrub}
                    aria-label={
                      locale === "pt" ? "Posição do áudio por frase" : "Audio sentence position"
                    }
                    className="h-3.5 w-full cursor-pointer accent-[var(--nook-accent)]"
                  />
                  <div className="flex items-center justify-between font-mono text-[10px] leading-none tabular-nums text-[var(--nook-ink-subtle)]">
                    <span>
                      {locale === "pt" ? `Frase ${chunkIdx + 1}` : `Sentence ${chunkIdx + 1}`}
                    </span>
                    <span>
                      {locale === "pt"
                        ? `${audioChunks.length} ${audioChunks.length === 1 ? "frase" : "frases"}`
                        : `${audioChunks.length} ${audioChunks.length === 1 ? "sentence" : "sentences"}`}
                    </span>
                  </div>
                </>
              )}
            </div>

            {hasAudioProgress && (
              <button
                type="button"
                onClick={handleRestartAudio}
                title={locale === "pt" ? "Voltar ao início" : "Restart chapter audio"}
                aria-label={locale === "pt" ? "Voltar ao início" : "Restart chapter audio"}
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-sm text-[var(--nook-ink-muted)] transition-colors hover:bg-[var(--nook-bg)] hover:text-[var(--nook-ink)]"
              >
                ↺
              </button>
            )}

            <button
              type="button"
              onClick={handleSpeedToggle}
              className={`shrink-0 rounded-lg border px-2 py-1 font-mono text-[11px] leading-none transition-colors ${
                speedMode === "slow"
                  ? "border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)] font-semibold text-[var(--nook-accent)]"
                  : "border-[var(--nook-border)] bg-[var(--nook-bg)] text-[var(--nook-ink-muted)] hover:text-[var(--nook-ink)]"
              }`}
              title={
                speedMode === "slow"
                  ? locale === "pt"
                    ? "Velocidade lenta (0,8×)"
                    : "Slow speed (0.8×)"
                  : locale === "pt"
                    ? "Velocidade normal (1×)"
                    : "Normal speed (1×)"
              }
            >
              {speedMode === "slow" ? (locale === "pt" ? "0,8×" : "0.8×") : "1×"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
