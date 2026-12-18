import {
  hydrateCard,
  isCardDueNow,
  isLearnAheadCandidate,
  resolveCardEvaluationNowMs,
  studyDateForTimestamp,
} from "@/lib/fsrs";
import {
  canonicalizeBcp47Tag,
  sanitizeKoreaderSyncSettings,
} from "@/lib/language-settings";
import type {
  KoreaderSyncSettings,
  Language,
  LanguageFilter,
  ReviewState,
  StudyItem,
  UiLocale,
  VocabPayload,
} from "@/types/nook";

export const KOREADER_UNIT_ID = "koreader";
export const READER_VOCAB_UNIT_ID = "reader-vocab";
/** 1 Kindle / Reader card per 10 textbook cycles (30 textbook cards). */
export const KOREADER_WEAVE_EVERY_N_CARDS = 30;
/** Daily cap on newly introduced KOReader + Reader vocab cards (due reviews remain uncapped). */
export const DAILY_KOREADER_NEW_CARDS_CAP = 2;

export interface KoreaderClientCard {
  id: string;
  external_id: string;
  word: string;
  language: string;
  language_locked?: boolean;
  definition: string | null;
  definitions: Array<{ part_of_speech: string | null; text: string }>;
  phonetic: string | null;
  context: {
    before: string | null;
    highlight: string | null;
    after: string | null;
    sentence: string;
    example?: string | null;
    native_definition?: string | null;
    surface_word?: string | null;
  } | null;
  book: string | null;
  looked_up_at: string;
  source: string;
}

export function isKoreaderStudyItem(item: StudyItem | null | undefined): boolean {
  return Boolean(item && item.unitId === KOREADER_UNIT_ID && item.koreaderMeta);
}

export function isReaderVocabStudyItem(item: StudyItem | null | undefined): boolean {
  return Boolean(
    item &&
      (item.unitId === READER_VOCAB_UNIT_ID ||
        (typeof item.id === "string" && item.id.startsWith("read-vocab-")))
  );
}

/**
 * Check whether a KOReader card's BCP 47 language is one of nook's core
 * Garden-watered languages (JP or FR).
 */
export function koreaderCardMatchesCoreLanguage(bcp47: string): Language | null {
  const lower = bcp47.toLowerCase();
  if (lower === "ja" || lower.startsWith("ja-")) return "JP";
  if (lower === "fr" || lower.startsWith("fr-")) return "FR";
  return null;
}

export function mapKoreaderCardToStudyItem(
  card: KoreaderClientCard,
  uiLocale: UiLocale
): StudyItem {
  const canonicalLang = canonicalizeBcp47Tag(card.language) ?? card.language;
  const coreLang = koreaderCardMatchesCoreLanguage(canonicalLang);
  const defs = Array.isArray(card.definitions) ? card.definitions : [];
  const primaryMeaning =
    card.definition?.trim() ||
    defs[0]?.text?.trim() ||
    (uiLocale === "pt" ? "Sem definição encontrada" : "No definition found");
  const rawSentence = card.context?.sentence?.trim() ?? "";
  const displayExample = card.context?.example?.trim() || rawSentence;
  const nativeDefinition =
    coreLang === "FR" ? card.context?.native_definition?.trim() || null : null;

  const payload: VocabPayload = {
    word: card.word,
    reading: card.phonetic?.trim() ?? "",
    meaning: primaryMeaning,
    contextSentence: displayExample,
    exampleSentence: displayExample,
    exampleEnglish: card.book?.trim() ?? "",
  };

  return {
    id: card.external_id,
    unitId: KOREADER_UNIT_ID,
    language: coreLang ?? "FR",
    exerciseType: "vocab",
    isQuickEligible: true,
    payload,
    sourceRef: card.book?.trim() || "Kindle",
    koreaderMeta: {
      bcp47: canonicalLang,
      book: card.book ?? null,
      lookedUpAt: card.looked_up_at,
      definitions: defs,
      ...(nativeDefinition ? { nativeDefinition } : {}),
    },
  };
}

export function partitionKoreaderStudyItems(params: {
  cards: KoreaderClientCard[];
  koreaderSync: KoreaderSyncSettings | undefined;
  langFilter: LanguageFilter;
  reviewStates: Record<string, ReviewState>;
  now: Date;
  effectiveStudyDate?: string;
  uiLocale: UiLocale;
  maxNewCards?: number;
  getLockedAtMs?: (language: Language | null) => number | null;
}): { due: StudyItem[]; newItems: StudyItem[]; learnAhead: StudyItem[] } {
  const settings = sanitizeKoreaderSyncSettings(params.koreaderSync);
  if (!settings.enabled || settings.languages.length === 0) {
    return { due: [], newItems: [], learnAhead: [] };
  }

  const allowedSet = new Set(settings.languages);
  const today = params.effectiveStudyDate ?? studyDateForTimestamp(params.now);
  const nowMs = params.now.getTime();
  const dueCards: Array<{ card: KoreaderClientCard; sortMs: number }> = [];
  const unseenCards: Array<{ card: KoreaderClientCard; sortMs: number }> = [];
  const learnAheadCards: Array<{ card: KoreaderClientCard; sortMs: number }> = [];

  for (const card of params.cards) {
    const canonicalLang = canonicalizeBcp47Tag(card.language) ?? card.language;
    if (!allowedSet.has(canonicalLang)) continue;
    const coreLang = koreaderCardMatchesCoreLanguage(canonicalLang);

    if (params.langFilter === "JP" && coreLang !== "JP") {
      continue;
    }
    if (params.langFilter === "FR" && coreLang !== "FR") {
      continue;
    }

    const rev = Object.hasOwn(params.reviewStates, card.external_id)
      ? params.reviewStates[card.external_id]
      : undefined;
    if (rev?.deferredUntil && rev.deferredUntil > today) continue;
    const isNew =
      !rev ||
      ((rev.fsrsCard?.reps ?? 0) === 0 && rev.lapseCount === 0);
    let hydratedDueMs: number | null = null;
    if (rev?.fsrsCard) {
      const hydrated = hydrateCard(rev.fsrsCard);
      hydratedDueMs = hydrated.due.getTime();
      const evalNowMs =
        !isNew && params.getLockedAtMs
          ? resolveCardEvaluationNowMs(rev, hydrated, nowMs, params.getLockedAtMs(coreLang))
          : nowMs;
      if (!isCardDueNow(hydrated, evalNowMs, today)) {
        if (!isNew && isLearnAheadCandidate(rev, hydrated, evalNowMs)) {
          learnAheadCards.push({ card, sortMs: hydratedDueMs });
        }
        continue;
      }
    }

    if (isNew) {
      unseenCards.push({ card, sortMs: Date.parse(card.looked_up_at) || 0 });
    } else {
      const dueMs = hydratedDueMs ?? (Date.parse(card.looked_up_at) || 0);
      dueCards.push({ card, sortMs: dueMs });
    }
  }

  dueCards.sort((a, b) => a.sortMs - b.sortMs);
  unseenCards.sort((a, b) => a.sortMs - b.sortMs);
  learnAheadCards.sort((a, b) => a.sortMs - b.sortMs);

  const cappedUnseen =
    params.maxNewCards !== undefined
      ? unseenCards.slice(0, Math.max(0, Math.floor(params.maxNewCards)))
      : unseenCards;

  return {
    due: dueCards.map(({ card }) => mapKoreaderCardToStudyItem(card, params.uiLocale)),
    newItems: cappedUnseen.map(({ card }) => mapKoreaderCardToStudyItem(card, params.uiLocale)),
    learnAhead: learnAheadCards.map(({ card }) =>
      mapKoreaderCardToStudyItem(card, params.uiLocale)
    ),
  };
}

/**
 * Partition Reader-added vocab cards (`read-vocab-*`) into the same due / new / learn-ahead
 * buckets as KOReader cards so they share the gentle 2/day new-card reading quota instead of
 * attaching to textbook Sprint lessons.
 */
export function partitionReaderVocabStudyItems(params: {
  items: StudyItem[];
  langFilter: LanguageFilter;
  reviewStates: Record<string, ReviewState>;
  now: Date;
  effectiveStudyDate?: string;
  maxNewCards?: number;
  getLockedAtMs?: (language: Language | null) => number | null;
}): { due: StudyItem[]; newItems: StudyItem[]; learnAhead: StudyItem[] } {
  const today = params.effectiveStudyDate ?? studyDateForTimestamp(params.now);
  const nowMs = params.now.getTime();
  const dueItems: Array<{ item: StudyItem; sortMs: number }> = [];
  const unseenItems: Array<{ item: StudyItem; sortMs: number }> = [];
  const learnAheadItems: Array<{ item: StudyItem; sortMs: number }> = [];

  for (const item of params.items) {
    if (!isReaderVocabStudyItem(item)) continue;
    if (params.langFilter !== "ALL" && item.language !== params.langFilter) continue;

    const rev = Object.hasOwn(params.reviewStates, item.id)
      ? params.reviewStates[item.id]
      : undefined;
    if (rev?.deferredUntil && rev.deferredUntil > today) continue;
    const isNew =
      !rev ||
      ((rev.fsrsCard?.reps ?? 0) === 0 && rev.lapseCount === 0);
    let hydratedDueMs: number | null = null;
    if (rev?.fsrsCard) {
      const hydrated = hydrateCard(rev.fsrsCard);
      hydratedDueMs = hydrated.due.getTime();
      const evalNowMs =
        !isNew && params.getLockedAtMs
          ? resolveCardEvaluationNowMs(rev, hydrated, nowMs, params.getLockedAtMs(item.language))
          : nowMs;
      if (!isCardDueNow(hydrated, evalNowMs, today)) {
        if (!isNew && isLearnAheadCandidate(rev, hydrated, evalNowMs)) {
          learnAheadItems.push({ item, sortMs: hydratedDueMs });
        }
        continue;
      }
    }

    // Extract timestamp from `read-vocab-<lang>-<ms>-<rand>` so oldest-added words surface first
    const tsMatch = /^read-vocab-[a-z]+-(\d+)-/.exec(item.id);
    const createdMs = tsMatch ? Number(tsMatch[1]) : 0;
    if (isNew) {
      unseenItems.push({ item, sortMs: createdMs });
    } else {
      const dueMs = hydratedDueMs ?? createdMs;
      dueItems.push({ item, sortMs: dueMs });
    }
  }

  dueItems.sort((a, b) => a.sortMs - b.sortMs);
  unseenItems.sort((a, b) => a.sortMs - b.sortMs);
  learnAheadItems.sort((a, b) => a.sortMs - b.sortMs);

  const cappedUnseen =
    params.maxNewCards !== undefined
      ? unseenItems.slice(0, Math.max(0, Math.floor(params.maxNewCards)))
      : unseenItems;

  return {
    due: dueItems.map(({ item }) => item),
    newItems: cappedUnseen.map(({ item }) => item),
    learnAhead: learnAheadItems.map(({ item }) => item),
  };
}

/**
 * Weave due KOReader cards gently into the textbook study queue:
 * inserts 1 KOReader card after every `everyNCards` textbook cards (default 30 = every 10th cycle).
 * If no textbook cards are due, returns the due KOReader cards directly.
 */
export function sprinkleKoreaderItems(
  textbookQueue: StudyItem[],
  koreaderItems: StudyItem[],
  everyNCards: number = KOREADER_WEAVE_EVERY_N_CARDS
): StudyItem[] {
  if (koreaderItems.length === 0) return textbookQueue;
  if (textbookQueue.length === 0) return koreaderItems;

  const interval = Math.max(1, Math.floor(everyNCards));
  const out: StudyItem[] = [];
  let ki = 0;

  for (let i = 0; i < textbookQueue.length; i += 1) {
    out.push(textbookQueue[i]);
    if ((i + 1) % interval === 0 && ki < koreaderItems.length) {
      out.push(koreaderItems[ki++]);
    }
  }

  while (ki < koreaderItems.length) {
    out.push(koreaderItems[ki++]);
  }

  return out;
}
