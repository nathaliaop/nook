import {
  hydrateCard,
  isAiOnlyExerciseType,
  isCardDueNow,
  isClassNotesStudyItem,
  isLearnAheadCandidate,
  isNewStudyItem,
  isStudyStreamExcludedType,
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

export { isClassNotesStudyItem };

export const KOREADER_UNIT_ID = "koreader";
export const READER_VOCAB_UNIT_ID = "reader-vocab";
/** 1 Kindle / Reader card per 10 textbook cycles (30 textbook cards). */
export const KOREADER_WEAVE_EVERY_N_CARDS = 30;
/** 1 Class Notes card gently woven per 8 textbook cards. */
export const CLASS_NOTES_WEAVE_EVERY_N_CARDS = 8;
/** Daily cap on newly introduced KOReader + Reader vocab cards (due reviews remain uncapped). */
export const DAILY_KOREADER_NEW_CARDS_CAP = 2;
/** Daily cap on newly introduced Class Notes (`doc-*`) cards (due reviews remain uncapped). */
export const DAILY_CLASS_NOTES_NEW_CARDS_CAP = 3;
/** Combined daily new-card ceiling (22 textbook + 3 Class Notes + 2 External/KOReader, auto-adjusting). */
export const DAILY_TOTAL_NEW_CARDS_CAP = 27;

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

export interface DailyNewCardUsage {
  regular: number;
  classNotes: number;
  koreader: number;
}

export interface DailyNewCardBudgets {
  regular: number;
  classNotes: number;
  koreader: number;
  totalRemaining: number;
}

/**
 * Compute remaining daily new-card budgets across the 3 buckets:
 * 22 textbook + 3 Class Notes + 2 External/KOReader = 27 total.
 * Whenever Class Notes or External/KOReader has fewer unseen cards than its slice,
 * those unused slots automatically roll into the textbook (Sprint / Vocab / Maintenance) pool.
 */
export function computeAutoAdjustedDailyNewBudgets(params: {
  used: DailyNewCardUsage;
  availableClassNotesNew: number;
  availableExternalNew: number;
  tripModeActive?: boolean;
  totalCap?: number;
  classNotesCap?: number;
  externalCap?: number;
}): DailyNewCardBudgets {
  if (params.tripModeActive) {
    return { regular: 0, classNotes: 0, koreader: 0, totalRemaining: 0 };
  }
  const totalCap = Math.max(0, Math.floor(params.totalCap ?? DAILY_TOTAL_NEW_CARDS_CAP));
  const classNotesCap = Math.max(
    0,
    Math.floor(params.classNotesCap ?? DAILY_CLASS_NOTES_NEW_CARDS_CAP)
  );
  const externalCap = Math.max(
    0,
    Math.floor(params.externalCap ?? DAILY_KOREADER_NEW_CARDS_CAP)
  );

  const usedReg = Math.max(0, Math.floor(params.used.regular));
  const usedNotes = Math.max(0, Math.floor(params.used.classNotes));
  const usedExt = Math.max(0, Math.floor(params.used.koreader));

  const totalRemaining = Math.max(0, totalCap - (usedReg + usedNotes + usedExt));
  const remainingNotesTarget = Math.max(0, classNotesCap - usedNotes);
  const remainingExtTarget = Math.max(0, externalCap - usedExt);

  const availNotes = Math.max(0, Math.floor(params.availableClassNotesNew));
  const availExt = Math.max(0, Math.floor(params.availableExternalNew));

  const classNotes = Math.min(remainingNotesTarget, totalRemaining, availNotes);
  const koreader = Math.min(
    remainingExtTarget,
    Math.max(0, totalRemaining - classNotes),
    availExt
  );
  const regular = Math.max(0, totalRemaining - classNotes - koreader);

  return { regular, classNotes, koreader, totalRemaining };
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
    exampleEnglish: "",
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
 * Partition Class Notes (`doc-*`) into due / unseen-new / learn-ahead buckets
 * so they follow normal FSRS on their own 3/day daily slice without Sprint/Vocab Prep gating.
 * Unseen cards interleave JP and FR so both languages surface steadily.
 */
export function partitionClassNotesStudyItems(params: {
  items: StudyItem[];
  langFilter: LanguageFilter;
  reviewStates: Record<string, ReviewState>;
  now: Date;
  effectiveStudyDate?: string;
  canSpeak?: boolean;
  canListen?: boolean;
  aiEnabled?: boolean;
  maxNewCards?: number;
  getLockedAtMs?: (language: Language | null) => number | null;
}): { due: StudyItem[]; newItems: StudyItem[]; learnAhead: StudyItem[] } {
  const today = params.effectiveStudyDate ?? studyDateForTimestamp(params.now);
  const nowMs = params.now.getTime();
  const canSpeak = params.canSpeak ?? true;
  const canListen = params.canListen ?? true;
  const aiEnabled = params.aiEnabled ?? true;

  const dueItems: Array<{ item: StudyItem; sortMs: number }> = [];
  const unseenJp: StudyItem[] = [];
  const unseenFr: StudyItem[] = [];
  const learnAheadItems: Array<{ item: StudyItem; sortMs: number }> = [];

  for (const item of params.items) {
    if (!isClassNotesStudyItem(item)) continue;
    if (isStudyStreamExcludedType(item.exerciseType)) continue;
    if (!aiEnabled && isAiOnlyExerciseType(item.exerciseType)) continue;
    if (!canSpeak && item.exerciseType === "speak") continue;
    if (!canListen && item.exerciseType === "listen") continue;
    if (params.langFilter !== "ALL" && item.language !== params.langFilter) continue;

    const rev = Object.hasOwn(params.reviewStates, item.id)
      ? params.reviewStates[item.id]
      : undefined;
    if (rev?.deferredUntil && rev.deferredUntil > today) continue;

    const isNew = isNewStudyItem(rev);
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

    if (isNew) {
      if (item.language === "JP") unseenJp.push(item);
      else unseenFr.push(item);
    } else {
      dueItems.push({ item, sortMs: hydratedDueMs ?? 0 });
    }
  }

  dueItems.sort((a, b) => a.sortMs - b.sortMs);
  learnAheadItems.sort((a, b) => a.sortMs - b.sortMs);

  // Interleave JP and FR unseen Class Notes so both languages surface cleanly in the daily slice
  const interleavedUnseen: StudyItem[] = [];
  const maxLen = Math.max(unseenJp.length, unseenFr.length);
  for (let i = 0; i < maxLen; i += 1) {
    if (i < unseenJp.length) interleavedUnseen.push(unseenJp[i]);
    if (i < unseenFr.length) interleavedUnseen.push(unseenFr[i]);
  }

  const cappedUnseen =
    params.maxNewCards !== undefined
      ? interleavedUnseen.slice(0, Math.max(0, Math.floor(params.maxNewCards)))
      : interleavedUnseen;

  return {
    due: dueItems.map(({ item }) => item),
    newItems: cappedUnseen,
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
