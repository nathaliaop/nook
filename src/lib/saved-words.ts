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
  ClozePayload,
  KanjiPayload,
  KoreaderSyncSettings,
  LanguageFilter,
  ListenPayload,
  NuancePayload,
  ProducePayload,
  ReadingPayload,
  ReviewState,
  SpeakPayload,
  StudyItem,
  TransformPayload,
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
  baseFront: string;
  baseMeaning: string;
  subtitle: string;
  status: WordMemoryStatus;
  canEdit: boolean;
}

function isClassNotesStudyItem(item: StudyItem): boolean {
  if (!item || typeof item !== "object" || isReaderVocabStudyItem(item)) return false;
  const ref = typeof item.sourceRef === "string" ? item.sourceRef.trim() : "";
  return ref.startsWith("Google Docs") || /\bNotes\b/i.test(ref);
}

function asStr(value: unknown): string {
  return typeof value === "string" ? value : "";
}

function asOptionalStr(value: unknown): string | undefined {
  return typeof value === "string" ? value : undefined;
}

function extractItemFrontAndMeaning(item: StudyItem): {
  front: string;
  reading?: string;
  meaning: string;
  canEdit: boolean;
} {
  const rawPayload =
    item && item.payload && typeof item.payload === "object"
      ? (item.payload as unknown as Record<string, unknown>)
      : null;
  if (!rawPayload) {
    return { front: item?.id || "", meaning: "", canEdit: false };
  }
  switch (item.exerciseType) {
    case "vocab":
    case "kanji_read": {
      const p = rawPayload as Partial<VocabPayload>;
      return {
        front: asStr(p.word) || item.id,
        reading: asOptionalStr(p.reading),
        meaning: asStr(p.meaning),
        canEdit: true,
      };
    }
    case "kanji": {
      const p = rawPayload as Partial<KanjiPayload>;
      return {
        front: asStr(p.fullWord) || asStr(p.targetKanji) || item.id,
        reading: asOptionalStr(p.promptKana),
        meaning: asStr(p.promptMeaning),
        canEdit: false,
      };
    }
    case "cloze": {
      const p = rawPayload as Partial<ClozePayload>;
      return {
        front: `${asStr(p.before)}[${asStr(p.baseVerb) || "___"}]${asStr(p.after)}`,
        meaning: asStr(p.answerDisplay) || asStr(p.explanation),
        canEdit: false,
      };
    }
    case "transform": {
      const p = rawPayload as Partial<TransformPayload>;
      return {
        front: asStr(p.sourceSentence) || asStr(p.cue) || item.id,
        meaning: asStr(p.sampleAnswer) || asStr(p.explanation),
        canEdit: false,
      };
    }
    case "produce": {
      const p = rawPayload as Partial<ProducePayload>;
      return {
        front: asStr(p.cue) || item.id,
        meaning: asStr(p.sampleAnswer) || asStr(p.explanation),
        canEdit: false,
      };
    }
    case "nuance": {
      const p = rawPayload as Partial<NuancePayload>;
      const options = Array.isArray(p.options) ? p.options : [];
      return {
        front: asStr(p.prompt) || item.id,
        meaning: asStr(options.find((o) => o?.correct)?.text) || asStr(options[0]?.explanation),
        canEdit: false,
      };
    }
    case "speak": {
      const p = rawPayload as Partial<SpeakPayload>;
      return {
        front: asStr(p.targetText) || item.id,
        reading: asOptionalStr(p.readingHint),
        meaning: asStr(p.englishGloss),
        canEdit: false,
      };
    }
    case "listen": {
      const p = rawPayload as Partial<ListenPayload>;
      const first = Array.isArray(p.variants) ? p.variants[0] : undefined;
      return {
        front: asStr(first?.question) || asStr(first?.transcript) || item.id,
        meaning: asStr(first?.correctAnswer) || asStr(first?.english),
        canEdit: false,
      };
    }
    case "reading": {
      const p = rawPayload as Partial<ReadingPayload>;
      const segments = Array.isArray(p.segments) ? p.segments : [];
      const joined = segments.map((s) => asStr(s?.kanji) || asStr(s?.text)).join("");
      return {
        front: asStr(p.instruction) || joined || item.id,
        meaning: asStr(p.translation),
        canEdit: false,
      };
    }
    default:
      return { front: item.id, meaning: "", canEdit: false };
  }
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
    const payload =
      item.payload && typeof item.payload === "object"
        ? (item.payload as Partial<VocabPayload>)
        : {};
    const rev = Object.hasOwn(reviewStates, item.id) ? reviewStates[item.id] : undefined;
    const overrides = rev?.customOverrides;
    const baseFront = asStr(payload.word) || item.id;
    const baseMeaning = asStr(payload.meaning);
    const askHint = asStr(payload.askHint);
    const sourceRef = typeof item.sourceRef === "string" ? item.sourceRef.trim() : "";
    const rawSubtitle =
      sourceRef && sourceRef !== "Reader"
        ? sourceRef
        : askHint.replace(/^Saved from reading:\s*/i, "").trim() || "";
    const subtitle = rawSubtitle === "Stories" && isPt ? "Histórias" : rawSubtitle;
    rows.push({
      id: item.id,
      source: "stories",
      languageTag: item.language,
      front: overrides?.front?.trim() || baseFront,
      reading: asOptionalStr(payload.reading),
      meaning: overrides?.meaning?.trim() || baseMeaning,
      baseFront,
      baseMeaning,
      subtitle,
      status: resolveStatus(rev),
      canEdit: true,
    });
  }

  // 2. External (KOReader / Kindle) cards (admin-only when enabled with >= 1 language)
  if (isAdmin && koreaderSync.enabled && koreaderSync.languages.length > 0) {
    const enabledLangs = new Set(koreaderSync.languages);
    for (const card of koreaderCards) {
      const canonical = canonicalizeBcp47Tag(card.language) ?? card.language;
      if (!enabledLangs.has(canonical)) continue;
      const coreLang = koreaderCardMatchesCoreLanguage(canonical);
      if (langFilter === "JP" && coreLang !== "JP") continue;
      if (langFilter === "FR" && coreLang !== "FR") continue;
      const rev = Object.hasOwn(reviewStates, card.external_id)
        ? reviewStates[card.external_id]
        : undefined;
      const overrides = rev?.customOverrides;
      const defs = Array.isArray(card.definitions) ? card.definitions : [];
      const meaningBase =
        (coreLang === "FR" ? card.context?.native_definition?.trim() : "") ||
        card.definition?.trim() ||
        defs[0]?.text?.trim() ||
        "";
      rows.push({
        id: card.external_id,
        source: "external",
        languageTag: coreLang ?? canonical.toUpperCase(),
        front: overrides?.front?.trim() || card.word,
        reading: card.phonetic?.trim() || undefined,
        meaning: overrides?.meaning?.trim() || meaningBase,
        baseFront: card.word,
        baseMeaning: meaningBase,
        subtitle: card.book?.trim() || "Kindle",
        status: resolveStatus(rev),
        canEdit: true,
      });
    }
  }

  // 3. Google Docs class notes cards (admin/synced notes)
  if (isAdmin) {
    for (const item of allItems) {
      if (!isClassNotesStudyItem(item)) continue;
      if (langFilter !== "ALL" && item.language !== langFilter) continue;
      const rev = Object.hasOwn(reviewStates, item.id) ? reviewStates[item.id] : undefined;
      const overrides = rev?.customOverrides;
      const extracted = extractItemFrontAndMeaning(item);
      rows.push({
        id: item.id,
        source: "notes",
        languageTag: item.language,
        front: overrides?.front?.trim() || extracted.front,
        reading: extracted.reading,
        meaning: overrides?.meaning?.trim() || extracted.meaning,
        baseFront: extracted.front,
        baseMeaning: extracted.meaning,
        subtitle: localizeClassNotesSourceRef(item.sourceRef, isPt),
        status: resolveStatus(rev),
        canEdit: extracted.canEdit,
      });
    }
  }

  return rows;
}

export function localizeClassNotesSourceRef(
  rawRef: string | undefined,
  isPt: boolean
): string {
  const trimmed = typeof rawRef === "string" ? rawRef.trim() : "";
  if (!trimmed) return isPt ? "Notas" : "Class notes";
  if (!isPt) return trimmed;
  switch (trimmed) {
    case "Personal JP Notes":
      return "Notas pessoais de JP";
    case "Google Docs (fr_teacher)":
      return "Google Docs (Aulas de FR)";
    case "Google Docs (jp_teacher)":
      return "Google Docs (Aulas de JP)";
    case "Google Docs (jp_personal)":
      return "Google Docs (Notas de JP)";
    case "Google Docs (fr_personal)":
      return "Google Docs (Notas de FR)";
    case "Google Docs (jp)":
      return "Google Docs (JP)";
    case "Google Docs (fr)":
      return "Google Docs (FR)";
    default:
      return trimmed
        .replace(/^JP Class Notes\b/, "Notas de aula de JP")
        .replace(/^FR Class Notes\b/, "Notas de aula de FR")
        .replace(/\/\s*Class notes$/i, "/ Notas de aula")
        .replace(/\bAppearance vs Hearsay\b/i, "Aparência vs. ouvir dizer");
  }
}
