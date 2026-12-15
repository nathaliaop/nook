import { isNewStudyItem, MASTERED_INTERVAL_DAYS } from "@/lib/fsrs";
import {
  isReaderVocabStudyItem,
  koreaderCardMatchesCoreLanguage,
  type KoreaderClientCard,
} from "@/lib/koreader-study";
import {
  canonicalizeBcp47Tag,
  sanitizeKoreaderSyncSettings,
} from "@/lib/language-settings";
import type {
  KoreaderSyncSettings,
  LanguageFilter,
  ReviewState,
  StudyItem,
  VocabPayload,
} from "@/types/nook";

export type WordSource = "stories" | "external" | "notes";
export type WordMemoryStatus = "unreviewed" | "active" | "perennial";

export interface UnifiedWordRow {
  id: string;
  source: WordSource;
  languageTag: string;
  front: string;
  reading?: string;
  meaning: string;
  subtitle: string;
  status: WordMemoryStatus;
  canEdit: boolean;
}

function isClassNotesStudyItem(item: StudyItem): boolean {
  if (isReaderVocabStudyItem(item)) return false;
  const ref = item.sourceRef?.trim() ?? "";
  return ref.startsWith("Google Docs") || /\bNotes\b/i.test(ref);
}

function extractItemFrontAndMeaning(item: StudyItem): {
  front: string;
  reading?: string;
  meaning: string;
  canEdit: boolean;
} {
  if (item.exerciseType === "vocab" || item.exerciseType === "kanji_read") {
    const p = item.payload as VocabPayload;
    return {
      front: p.word,
      reading: p.reading,
      meaning: p.meaning,
      canEdit: true,
    };
  }
  const p = item.payload as unknown as Record<string, unknown>;
  const front =
    (typeof p.sentence === "string" && p.sentence) ||
    (typeof p.prompt === "string" && p.prompt) ||
    (typeof p.sourceSentence === "string" && p.sourceSentence) ||
    (typeof p.word === "string" && p.word) ||
    item.id;
  const meaning =
    (typeof p.translation === "string" && p.translation) ||
    (typeof p.meaning === "string" && p.meaning) ||
    (typeof p.explanation === "string" && p.explanation) ||
    (typeof p.answer === "string" && p.answer) ||
    "";
  return { front, meaning, canEdit: false };
}

export function buildUnifiedSavedWords(params: {
  allItems: StudyItem[];
  koreaderCards: KoreaderClientCard[];
  koreaderSyncSettings: KoreaderSyncSettings | undefined;
  reviewStates: Record<string, ReviewState>;
  langFilter: LanguageFilter;
  isAdmin: boolean;
  isPt: boolean;
}): UnifiedWordRow[] {
  const {
    allItems,
    koreaderCards,
    koreaderSyncSettings,
    reviewStates,
    langFilter,
    isAdmin,
    isPt,
  } = params;
  const koreaderSync = sanitizeKoreaderSyncSettings(koreaderSyncSettings);
  const rows: UnifiedWordRow[] = [];

  const resolveStatus = (rev: ReviewState | undefined): WordMemoryStatus => {
    if (isNewStudyItem(rev)) return "unreviewed";
    if ((rev?.fsrsCard?.scheduled_days ?? 0) >= MASTERED_INTERVAL_DAYS) {
      return "perennial";
    }
    return "active";
  };

  // 1. Story-mined words (Desk -> Read)
  for (const item of allItems) {
    if (!isReaderVocabStudyItem(item)) continue;
    if (langFilter !== "ALL" && item.language !== langFilter) continue;
    const payload = item.payload as VocabPayload;
    const rev = reviewStates[item.id];
    const overrides = rev?.customOverrides;
    const subtitle =
      item.sourceRef && item.sourceRef !== "Reader"
        ? item.sourceRef
        : payload.askHint?.replace(/^Saved from reading:\s*/i, "").trim() || "";
    rows.push({
      id: item.id,
      source: "stories",
      languageTag: item.language,
      front: overrides?.front?.trim() || payload.word,
      reading: payload.reading,
      meaning: overrides?.meaning?.trim() || payload.meaning,
      subtitle,
      status: resolveStatus(rev),
      canEdit: true,
    });
  }

  // 2. External (KOReader / Kindle) cards (admin-only when enabled)
  if (isAdmin && koreaderSync.enabled) {
    const enabledLangs = new Set(koreaderSync.languages);
    for (const card of koreaderCards) {
      const canonical = canonicalizeBcp47Tag(card.language) ?? card.language;
      if (enabledLangs.size > 0 && !enabledLangs.has(canonical)) continue;
      const coreLang = koreaderCardMatchesCoreLanguage(canonical);
      if (langFilter === "JP" && coreLang !== "JP") continue;
      if (langFilter === "FR" && coreLang !== "FR") continue;
      const rev = reviewStates[card.external_id];
      const overrides = rev?.customOverrides;
      const defs = Array.isArray(card.definitions) ? card.definitions : [];
      const meaningBase =
        card.definition?.trim() || defs[0]?.text?.trim() || "";
      rows.push({
        id: card.external_id,
        source: "external",
        languageTag: coreLang ?? canonical.toUpperCase(),
        front: overrides?.front?.trim() || card.word,
        reading: card.phonetic?.trim() || undefined,
        meaning: overrides?.meaning?.trim() || meaningBase,
        subtitle: card.book?.trim() || "Kindle",
        status: resolveStatus(rev),
        canEdit: true,
      });
    }
  }

  // 3. Google Docs class notes cards (admin/synced notes)
  for (const item of allItems) {
    if (!isClassNotesStudyItem(item)) continue;
    if (langFilter !== "ALL" && item.language !== langFilter) continue;
    const rev = reviewStates[item.id];
    const overrides = rev?.customOverrides;
    const extracted = extractItemFrontAndMeaning(item);
    rows.push({
      id: item.id,
      source: "notes",
      languageTag: item.language,
      front: overrides?.front?.trim() || extracted.front,
      reading: extracted.reading,
      meaning: overrides?.meaning?.trim() || extracted.meaning,
      subtitle: item.sourceRef?.trim() || (isPt ? "Notas" : "Class notes"),
      status: resolveStatus(rev),
      canEdit: extracted.canEdit,
    });
  }

  return rows;
}
