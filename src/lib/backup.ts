import type { GradedReadingItem } from "@/data/graded-reading-types";
import type { WatchVideoItem } from "@/data/watch-videos";
import type { KoreaderClientCard } from "@/lib/koreader-study";
import { sanitizeAskLogs } from "@/lib/ask-logs";
import { sanitizeCustomReadings } from "@/lib/custom-readings";
import { sanitizeCustomWatchVideos } from "@/lib/custom-videos";
import { hydrateCard, sanitizeWeakSpotMemory, todayIsoDate } from "@/lib/fsrs";
import { sanitizeWeeklyDocSyncSchedule } from "@/lib/doc-sync-schedule";
import {
  canonicalizeBcp47Tag,
  sanitizeKoreaderSyncSettings,
  sanitizeStudyLanguages,
} from "@/lib/language-settings";
import { sanitizeOrchardState } from "@/lib/orchard";
import { sanitizeDeskDrafts } from "@/lib/desk-drafts";
import {
  sanitizeDeletedItemIds,
  sanitizePinnedDeskItems,
  sanitizePinnedStudyCards,
  sanitizeSavedForLaterState,
  sanitizeSkippedStudyCards,
  sanitizeStudyStreamLock,
} from "@/lib/saved-for-later";
import {
  BOTANICAL_SPECIES,
  clampPlantStage,
  isBotanicalSpeciesId,
  isEssayEntry,
  sanitizeDailyPlantGrowth,
  sanitizeGardenWaitingQueue,
} from "@/lib/garden";
import { sanitizeReadingProgress, type ReadingProgressState } from "@/lib/reading-progress";
import {
  parseFiniteScore,
  sanitizeEssayAspectScores,
  sanitizeEssayCorrections,
} from "@/lib/essay-annotations";
import { sanitizeStudyCalendarLog } from "@/lib/study-calendar";
import {
  hasValidStudyItemTermFields,
  isGrammarPatternVocabCard,
  isValidDocSyncStudyItem,
} from "@/lib/vocab-filter";
import type {
  CompositionEntry,
  DailyEffortState,
  EssayGradingResult,
  GardenActiveState,
  GardenBloomEvent,
  Language,
  NookStoreState,
  ReviewState,
  StudyItem,
  UiLocale,
  UnitStatus,
  UserSettings,
} from "@/types/nook";

export type DocSyncCursorKind =
  | "fr_teacher"
  | "jp_teacher"
  | "jp_personal"
  | "fr_personal"
  | "jp_archived";

export interface DocSyncCursorBackup {
  doc_id: string;
  doc_kind: DocSyncCursorKind;
  synced_block_hashes: unknown;
  last_synced_at: string | null;
}

export interface NookBackupFile {
  version: 1;
  app: "nook";
  exportedAt: string;
  state: NookStoreState;
  readingProgress?: ReadingProgressState;
  customReadings?: GradedReadingItem[];
  customVideos?: WatchVideoItem[];
  koreaderCards?: KoreaderClientCard[];
  docSyncCursors?: DocSyncCursorBackup[];
  askLogsComplete?: boolean;
}

export interface BackupSummary {
  exportedAt: string;
  reviewCount: number;
  bloomCount: number;
  essayCount: number;
  studiedUnitCount: number;
}

export type ParseBackupResult =
  | {
      ok: true;
      state: NookStoreState;
      summary: BackupSummary;
      readingProgress?: ReadingProgressState;
      customReadings?: GradedReadingItem[];
      customVideos?: WatchVideoItem[];
      koreaderCards?: KoreaderClientCard[];
      docSyncCursors?: DocSyncCursorBackup[];
      askLogsComplete?: boolean;
    }
  | { ok: false; error: string };

export function formatBackupFilename(now: Date = new Date()): string {
  return `nook-backup-${todayIsoDate(now)}.json`;
}

export function createBackupPayload(
  state: NookStoreState,
  now: Date = new Date(),
  reading?: {
    readingProgress?: ReadingProgressState;
    customReadings?: GradedReadingItem[];
    customVideos?: WatchVideoItem[];
    koreaderCards?: KoreaderClientCard[];
    docSyncCursors?: DocSyncCursorBackup[];
    askLogsComplete?: boolean;
  }
): NookBackupFile {
  return {
    version: 1,
    app: "nook",
    exportedAt: now.toISOString(),
    state,
    ...(reading?.readingProgress ? { readingProgress: reading.readingProgress } : {}),
    ...(reading?.customReadings ? { customReadings: reading.customReadings } : {}),
    ...(reading?.customVideos ? { customVideos: reading.customVideos } : {}),
    ...(reading?.koreaderCards !== undefined ? { koreaderCards: reading.koreaderCards } : {}),
    ...(reading?.docSyncCursors !== undefined ? { docSyncCursors: reading.docSyncCursors } : {}),
    ...(typeof reading?.askLogsComplete === "boolean"
      ? { askLogsComplete: reading.askLogsComplete }
      : {}),
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

const VALID_UNIT_STATUSES = new Set<UnitStatus>([
  "locked",
  "vocab_prep",
  "sprint",
  "maintenance",
]);
const UNSAFE_OBJECT_KEYS = new Set(["__proto__", "constructor", "prototype"]);
const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const STRICT_ISO_DATETIME_RE =
  /^(\d{4}-\d{2}-\d{2})[T ](\d{2}):(\d{2})(?::(\d{2})(?:\.\d{1,9})?)?(Z|z|[+-](\d{2})(?::?(\d{2}))?)$/;
const MAX_PG_INT = 2_147_483_647;

function clampNonNegInt(value: unknown, fallback = 0): number {
  const n =
    typeof value === "number"
      ? value
      : typeof value === "string" && value.trim() !== ""
        ? Number(value)
        : Number.NaN;
  return Number.isFinite(n) ? Math.min(MAX_PG_INT, Math.max(0, Math.round(n))) : fallback;
}

function parseValidIsoDate(value: unknown): string | null {
  if (typeof value !== "string" || !ISO_DATE_RE.test(value)) return null;
  if (value.startsWith("0000-")) return null;
  const parsed = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value
    ? value
    : null;
}

function parseValidTimestamp(value: unknown): string | null {
  if (typeof value !== "string" || !value.trim()) return null;
  const m = STRICT_ISO_DATETIME_RE.exec(value);
  if (!m) return null;
  const [, datePart, hhStr, mmStr, ssStr, , tzHhStr, tzMmStr] = m;
  if (!parseValidIsoDate(datePart)) return null;
  const hh = Number(hhStr);
  const mm = Number(mmStr);
  const ss = ssStr !== undefined ? Number(ssStr) : 0;
  if (hh > 23 || mm > 59 || ss > 59) return null;
  if (tzHhStr !== undefined && Number(tzHhStr) > 15) return null;
  if (tzMmStr !== undefined && Number(tzMmStr) > 59) return null;
  const normalizedForParse = value
    .replace(" ", "T")
    .replace(/([+-]\d{2})$/, "$1:00")
    .replace(/([+-]\d{2})(\d{2})$/, "$1:$2");
  return Number.isNaN(Date.parse(normalizedForParse)) ? null : value;
}

function parseCanonicalTimestampIso(value: unknown): string | null {
  const valid = parseValidTimestamp(value);
  if (!valid) return null;
  const normalizedForParse = valid
    .replace(" ", "T")
    .replace(/([+-]\d{2})$/, "$1:00")
    .replace(/([+-]\d{2})(\d{2})$/, "$1:$2");
  const ms = Date.parse(normalizedForParse);
  if (!Number.isFinite(ms)) return null;
  const d = new Date(ms);
  const year = d.getUTCFullYear();
  if (year < 1 || year > 9999) return null;
  return d.toISOString();
}

export function sanitizeEssayGradingResult(
  raw: unknown,
  language: Language
): EssayGradingResult {
  const g = isRecord(raw) ? raw : {};
  const parsedScore = parseFiniteScore(g.accuracyScore);
  const accuracyScore =
    parsedScore !== null ? Math.max(0, Math.min(100, Math.round(parsedScore))) : 0;
  const aspectScores = isRecord(g.aspectScores)
    ? sanitizeEssayAspectScores(g.aspectScores, language, accuracyScore)
    : undefined;
  const naturalnessSummary = typeof g.naturalnessSummary === "string" ? g.naturalnessSummary : "";
  const corrections = sanitizeEssayCorrections(g.corrections);
  const patternsUsed = Array.isArray(g.patternsUsed)
    ? g.patternsUsed.filter((p): p is string => typeof p === "string")
    : [];
  const kanjiUsed = Array.isArray(g.kanjiUsed)
    ? g.kanjiUsed.filter((k): k is string => typeof k === "string")
    : [];
  const kanaForLearnedKanji: Array<{ kana: string; kanji: string; unitCode: string }> = [];
  if (Array.isArray(g.kanaForLearnedKanji)) {
    for (const entry of g.kanaForLearnedKanji) {
      if (!isRecord(entry) || typeof entry.kana !== "string" || typeof entry.kanji !== "string") {
        continue;
      }
      kanaForLearnedKanji.push({
        kana: entry.kana,
        kanji: entry.kanji,
        unitCode: typeof entry.unitCode === "string" ? entry.unitCode : "",
      });
    }
  }
  const stepPrompts = Array.isArray(g.stepPrompts)
    ? g.stepPrompts
        .filter((p): p is string => typeof p === "string" && p.trim().length > 0)
        .map((p) => p.trim())
        .slice(0, 10)
    : [];
  const levelBadge =
    typeof g.levelBadge === "string" && g.levelBadge.trim()
      ? g.levelBadge.trim().slice(0, 12)
      : undefined;
  return {
    accuracyScore,
    ...(aspectScores ? { aspectScores } : {}),
    naturalnessSummary,
    corrections,
    patternsUsed,
    kanjiUsed,
    kanaForLearnedKanji,
    ...(stepPrompts.length > 0 ? { stepPrompts } : {}),
    ...(levelBadge ? { levelBadge } : {}),
  };
}

export function parseEssayGradingApiPayload(
  raw: unknown,
  language: Language
): EssayGradingResult | null {
  if (!isRecord(raw)) return null;
  if (parseFiniteScore(raw.accuracyScore) === null) return null;
  if (typeof raw.naturalnessSummary !== "string" || !raw.naturalnessSummary.trim()) {
    return null;
  }
  return sanitizeEssayGradingResult(raw, language);
}

export function projectCleanDocSyncStudyItem(item: StudyItem): StudyItem {
  const raw = item as unknown as Record<string, unknown>;
  const defiSubLessonIndex =
    typeof raw.defiSubLessonIndex === "number" &&
    Number.isInteger(raw.defiSubLessonIndex) &&
    raw.defiSubLessonIndex >= 0 &&
    raw.defiSubLessonIndex < 4
      ? raw.defiSubLessonIndex
      : undefined;
  const contentLocale =
    raw.contentLocale === "pt" || raw.contentLocale === "en" ? raw.contentLocale : undefined;
  return {
    id: item.id.trim(),
    unitId: item.unitId.trim(),
    language: item.language,
    exerciseType: item.exerciseType,
    isQuickEligible: Boolean(raw.isQuickEligible),
    payload: item.payload,
    ...(typeof raw.sourceRef === "string" ? { sourceRef: raw.sourceRef } : {}),
    ...(defiSubLessonIndex !== undefined ? { defiSubLessonIndex } : {}),
    ...(contentLocale ? { contentLocale } : {}),
  };
}

export function parseBackupPayload(
  rawJson: string,
  fallbackDefaults: NookStoreState,
  locale: UiLocale = "en"
): ParseBackupResult {
  const isPt = locale === "pt";
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch {
    return {
      ok: false,
      error: isPt ? "Este arquivo não é um JSON válido." : "This file is not valid JSON.",
    };
  }

  if (!isRecord(parsed)) {
    return {
      ok: false,
      error: isPt
        ? "Este arquivo não parece ser um backup do nook."
        : "This file does not look like a nook backup.",
    };
  }

  const rawState = isRecord(parsed.state) ? parsed.state : parsed;
  const exportedAt = parseValidTimestamp(parsed.exportedAt) ?? new Date().toISOString();

  if (
    !isRecord(rawState.unitStates) ||
    !isRecord(rawState.reviewStates) ||
    !Array.isArray(rawState.gardenBlooms)
  ) {
    return {
      ok: false,
      error: isPt
        ? "Faltam dados de progresso do nook neste arquivo."
        : "Missing nook progress data (unitStates, reviewStates, or gardenBlooms).",
    };
  }

  // Sanitize unitStates
  const unitStates: Record<string, UnitStatus> = { ...fallbackDefaults.unitStates };
  for (const [unitId, status] of Object.entries(rawState.unitStates)) {
    const cleanUnitId = unitId.trim();
    if (!cleanUnitId || UNSAFE_OBJECT_KEYS.has(cleanUnitId)) continue;
    if (typeof status === "string" && VALID_UNIT_STATUSES.has(status as UnitStatus)) {
      unitStates[cleanUnitId] = status as UnitStatus;
    }
  }

  // Hydrate & sanitize reviewStates
  const reviewStates: Record<string, ReviewState> = {};
  for (const [itemId, val] of Object.entries(rawState.reviewStates)) {
    const cleanItemId = itemId.trim();
    if (!cleanItemId || UNSAFE_OBJECT_KEYS.has(cleanItemId)) continue;
    if (!isRecord(val) || !isRecord(val.fsrsCard)) continue;
    const weakSpot = sanitizeWeakSpotMemory(val.weakSpot);
    const masteredAt = parseValidIsoDate(val.masteredAt);
    reviewStates[cleanItemId] = {
      itemId: cleanItemId,
      fsrsCard: hydrateCard(val.fsrsCard as unknown as ReviewState["fsrsCard"]),
      sprintRightCount: clampNonNegInt(val.sprintRightCount),
      isBacklogTrickle: Boolean(val.isBacklogTrickle),
      deferredUntil: parseValidIsoDate(val.deferredUntil),
      lapseCount: clampNonNegInt(val.lapseCount),
      lastMissedAt: parseValidTimestamp(val.lastMissedAt),
      ...(masteredAt ? { masteredAt } : {}),
      ...(weakSpot ? { weakSpot } : {}),
      customOverrides: isRecord(val.customOverrides)
        ? {
            front:
              typeof val.customOverrides.front === "string"
                ? val.customOverrides.front
                : undefined,
            meaning:
              typeof val.customOverrides.meaning === "string"
                ? val.customOverrides.meaning
                : undefined,
            ...(typeof val.customOverrides.meaningEn === "string"
              ? { meaningEn: val.customOverrides.meaningEn }
              : {}),
            ...(typeof val.customOverrides.meaningPt === "string"
              ? { meaningPt: val.customOverrides.meaningPt }
              : {}),
            ...(val.customOverrides.meaningSourceLocale === "en" ||
            val.customOverrides.meaningSourceLocale === "pt"
              ? { meaningSourceLocale: val.customOverrides.meaningSourceLocale }
              : {}),
          }
        : undefined,
    };
  }

  // Sanitize dailyEffort
  const rawDaily = isRecord(rawState.dailyEffort) ? rawState.dailyEffort : null;
  const dailyEffort: DailyEffortState = rawDaily
    ? {
        studyDate:
          parseValidIsoDate(rawDaily.studyDate) ?? fallbackDefaults.dailyEffort.studyDate,
        effortPoints: clampNonNegInt(rawDaily.effortPoints),
        dailyStageAwarded: Boolean(rawDaily.dailyStageAwarded),
      }
    : { ...fallbackDefaults.dailyEffort };

  // Sanitize gardenActive
  const rawActive = isRecord(rawState.gardenActive) ? rawState.gardenActive : null;
  const activeSpeciesStr =
    rawActive && typeof rawActive.speciesId === "string" ? rawActive.speciesId : "";
  const activeSpecies = isBotanicalSpeciesId(activeSpeciesStr)
    ? activeSpeciesStr
    : fallbackDefaults.gardenActive.speciesId;
  const secondarySpeciesStr =
    rawActive && typeof rawActive.secondarySpeciesId === "string"
      ? rawActive.secondarySpeciesId
      : "";
  const secondarySpecies =
    isBotanicalSpeciesId(secondarySpeciesStr) &&
    BOTANICAL_SPECIES[secondarySpeciesStr].language !== BOTANICAL_SPECIES[activeSpecies].language
      ? secondarySpeciesStr
      : undefined;
  const activePlantedAt = parseValidTimestamp(rawActive?.plantedAt);
  const secondaryPlantedAt = parseValidTimestamp(rawActive?.secondaryPlantedAt);
  const gardenActive: GardenActiveState = {
    speciesId: activeSpecies,
    language: BOTANICAL_SPECIES[activeSpecies].language,
    stage: typeof rawActive?.stage === "number" ? clampPlantStage(rawActive.stage) : 0,
    ...(typeof rawActive?.effortInStage === "number" && Number.isFinite(rawActive.effortInStage)
      ? { effortInStage: clampNonNegInt(rawActive.effortInStage) }
      : {}),
    ...(activePlantedAt ? { plantedAt: activePlantedAt } : {}),
    ...(secondarySpecies ? { secondarySpeciesId: secondarySpecies } : {}),
    ...(typeof rawActive?.secondaryStage === "number"
      ? { secondaryStage: clampPlantStage(rawActive.secondaryStage) }
      : {}),
    ...(typeof rawActive?.secondaryEffortInStage === "number" &&
    Number.isFinite(rawActive.secondaryEffortInStage)
      ? { secondaryEffortInStage: clampNonNegInt(rawActive.secondaryEffortInStage) }
      : {}),
    ...(secondaryPlantedAt ? { secondaryPlantedAt } : {}),
  };

  // Sanitize gardenBlooms (deduplicated by trimmed/lowercased UUID, avoiding synthetic restored-* collisions)
  const backupUuidRe = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  const normalizeBackupRowId = (raw: unknown): string => {
    if (typeof raw !== "string") return "";
    const trimmed = raw.trim();
    if (!trimmed || UNSAFE_OBJECT_KEYS.has(trimmed)) return "";
    return backupUuidRe.test(trimmed) ? trimmed.toLowerCase() : trimmed;
  };
  const gardenBloomsById = new Map<string, GardenBloomEvent>();
  const explicitBloomIds = new Set<string>();
  for (const b of rawState.gardenBlooms) {
    if (!isRecord(b)) continue;
    const normId = normalizeBackupRowId(b.id);
    if (normId) explicitBloomIds.add(normId);
  }
  let nextSyntheticBloomIdx = 0;
  for (const b of rawState.gardenBlooms) {
    if (!isRecord(b)) continue;
    const sp = typeof b.speciesId === "string" ? b.speciesId : "";
    if (!isBotanicalSpeciesId(sp)) continue;
    const bloomPlantedAt = parseValidTimestamp(b.plantedAt);
    let bloomId = normalizeBackupRowId(b.id);
    if (!bloomId) {
      while (
        explicitBloomIds.has(`restored-${nextSyntheticBloomIdx}`) ||
        gardenBloomsById.has(`restored-${nextSyntheticBloomIdx}`)
      ) {
        nextSyntheticBloomIdx += 1;
      }
      bloomId = `restored-${nextSyntheticBloomIdx}`;
      nextSyntheticBloomIdx += 1;
    }
    gardenBloomsById.set(bloomId, {
      id: bloomId,
      speciesId: sp,
      language: BOTANICAL_SPECIES[sp].language,
      reason: typeof b.reason === "string" ? b.reason : "Garden bloom",
      bloomedAt: parseValidTimestamp(b.bloomedAt) ?? exportedAt,
      ...(bloomPlantedAt ? { plantedAt: bloomPlantedAt } : {}),
    });
  }
  const gardenBlooms = Array.from(gardenBloomsById.values());

  // Sanitize compositions (require non-empty safe id, deduplicated by id / lowercased UUID)
  const compositionsById = new Map<string, CompositionEntry>();
  if (Array.isArray(rawState.compositions)) {
    for (const c of rawState.compositions) {
      if (
        !isRecord(c) ||
        (c.language !== "JP" && c.language !== "FR") ||
        typeof c.prompt !== "string" ||
        typeof c.essayText !== "string" ||
        !isRecord(c.grading)
      ) {
        continue;
      }
      const createdAt = parseValidTimestamp(c.createdAt);
      if (createdAt === null) continue;
      const normId = normalizeBackupRowId(c.id);
      if (!normId) continue;
      compositionsById.set(normId, {
        id: normId,
        language: c.language,
        prompt: c.prompt,
        essayText: c.essayText,
        grading: sanitizeEssayGradingResult(c.grading, c.language),
        createdAt,
      });
    }
  }
  const compositions = Array.from(compositionsById.values());

  // Sanitize settings
  const rawSettings = isRecord(rawState.settings) ? rawState.settings : {};
  let defiUnlockedLessons: Record<string, number[]> | undefined;
  if (isRecord(rawSettings.defiUnlockedLessons)) {
    const cleanedMap: Record<string, number[]> = {};
    for (const [rawUnitId, val] of Object.entries(rawSettings.defiUnlockedLessons)) {
      const unitId = rawUnitId.trim();
      if (!unitId.startsWith("defi-") || !Array.isArray(val)) continue;
      const validIndices = Array.from(
        new Set(
          val.filter(
            (n): n is number => typeof n === "number" && Number.isInteger(n) && n >= 0 && n < 4
          )
        )
      ).sort((a, b) => a - b);
      if (validIndices.length > 0 && validIndices.length < 4) {
        cleanedMap[unitId] = validIndices;
      }
    }
    if (Object.keys(cleanedMap).length > 0) {
      defiUnlockedLessons = cleanedMap;
    }
  }

  let defiSprintLessons: Record<string, number[]> | undefined;
  if (isRecord(rawSettings.defiSprintLessons)) {
    const cleanedSprint: Record<string, number[]> = {};
    for (const [rawUnitId, val] of Object.entries(rawSettings.defiSprintLessons)) {
      const unitId = rawUnitId.trim();
      if (!unitId.startsWith("defi-") || !Array.isArray(val)) continue;
      const validIndices = Array.from(
        new Set(
          val.filter(
            (n): n is number => typeof n === "number" && Number.isInteger(n) && n >= 0 && n < 4
          )
        )
      ).sort((a, b) => a - b);
      if (validIndices.length > 0) {
        cleanedSprint[unitId] = validIndices;
      }
    }
    if (Object.keys(cleanedSprint).length > 0) {
      defiSprintLessons = cleanedSprint;
    }
  }

  let defiVocabPrepLessons: Record<string, number[]> | undefined;
  if (isRecord(rawSettings.defiVocabPrepLessons)) {
    const cleanedVocabPrep: Record<string, number[]> = {};
    for (const [rawUnitId, val] of Object.entries(rawSettings.defiVocabPrepLessons)) {
      const unitId = rawUnitId.trim();
      if (!unitId.startsWith("defi-") || !Array.isArray(val)) continue;
      const validIndices = Array.from(
        new Set(
          val.filter(
            (n): n is number => typeof n === "number" && Number.isInteger(n) && n >= 0 && n < 4
          )
        )
      ).sort((a, b) => a - b);
      if (validIndices.length > 0) {
        cleanedVocabPrep[unitId] = validIndices;
      }
    }
    if (Object.keys(cleanedVocabPrep).length > 0) {
      defiVocabPrepLessons = cleanedVocabPrep;
    }
  }

  const savedForLater = sanitizeSavedForLaterState(rawSettings.savedForLater);
  const skippedStudyCards = sanitizeSkippedStudyCards(rawSettings.skippedStudyCards);
  const studyStreamLock = sanitizeStudyStreamLock(rawSettings.studyStreamLock);
  const pinnedStudyCards = sanitizePinnedStudyCards(rawSettings.pinnedStudyCards);
  const deskDrafts = sanitizeDeskDrafts(rawSettings.deskDrafts);
  const weeklyDocSync = sanitizeWeeklyDocSyncSchedule(rawSettings.weeklyDocSync);
  const askLogsFallbackIso =
    parseCanonicalTimestampIso(exportedAt) ?? new Date().toISOString();
  const normalizedRawAskLogs = Array.isArray(rawSettings.askLogs)
    ? rawSettings.askLogs
        .map((entry) => {
          if (!isRecord(entry)) return null;
          const trimmedId = typeof entry.id === "string" ? entry.id.trim() : "";
          if (!trimmedId || UNSAFE_OBJECT_KEYS.has(trimmedId)) return null;
          return {
            ...entry,
            id: trimmedId,
            createdAt: parseCanonicalTimestampIso(entry.createdAt) ?? askLogsFallbackIso,
            updatedAt: parseCanonicalTimestampIso(entry.updatedAt) ?? askLogsFallbackIso,
          };
        })
        .filter((entry): entry is NonNullable<typeof entry> => entry !== null)
    : rawSettings.askLogs;
  const askLogs = sanitizeAskLogs(normalizedRawAskLogs);
  const deletedItemIds = sanitizeDeletedItemIds(rawSettings.deletedItemIds);
  const pinnedDeskItems = sanitizePinnedDeskItems(rawSettings.pinnedDeskItems);

  const settings: UserSettings = {
    theme:
      rawSettings.theme === "light" || rawSettings.theme === "dark"
        ? rawSettings.theme
        : fallbackDefaults.settings.theme,
    uiLocale:
      rawSettings.uiLocale === "pt" || rawSettings.uiLocale === "en"
        ? rawSettings.uiLocale
        : (fallbackDefaults.settings.uiLocale ?? "en"),
    studyLanguages:
      rawSettings.studyLanguages !== undefined
        ? sanitizeStudyLanguages(rawSettings.studyLanguages)
        : (fallbackDefaults.settings.studyLanguages ?? "BOTH"),
    showAllLang:
      typeof rawSettings.showAllLang === "boolean"
        ? rawSettings.showAllLang
        : fallbackDefaults.settings.showAllLang,
    ...(rawSettings.koreaderSync !== undefined
      ? { koreaderSync: sanitizeKoreaderSyncSettings(rawSettings.koreaderSync) }
      : {}),
    ...(rawSettings.orchard !== undefined
      ? { orchard: sanitizeOrchardState(rawSettings.orchard) }
      : {}),
    ...(typeof rawSettings.gardenScaleVersion === "number" &&
    Number.isFinite(rawSettings.gardenScaleVersion) &&
    rawSettings.gardenScaleVersion >= 1
      ? { gardenScaleVersion: Math.floor(rawSettings.gardenScaleVersion) }
      : {}),
    ...(rawSettings.gardenWaitingQueue !== undefined
      ? (() => {
          const q = sanitizeGardenWaitingQueue(rawSettings.gardenWaitingQueue);
          return q ? { gardenWaitingQueue: q } : {};
        })()
      : {}),
    ...(rawSettings.dailyPlantGrowth !== undefined
      ? (() => {
          const g = sanitizeDailyPlantGrowth(rawSettings.dailyPlantGrowth);
          return g ? { dailyPlantGrowth: g } : {};
        })()
      : {}),
    autoGuidedKanji:
      typeof rawSettings.autoGuidedKanji === "boolean"
        ? rawSettings.autoGuidedKanji
        : fallbackDefaults.settings.autoGuidedKanji,
    autoPlayAudio:
      typeof rawSettings.autoPlayAudio === "boolean"
        ? rawSettings.autoPlayAudio
        : Boolean(fallbackDefaults.settings.autoPlayAudio),
    tripModeStartedAt: parseValidTimestamp(rawSettings.tripModeStartedAt),
    ...(parseValidTimestamp(rawSettings.devTimerStartedAt)
      ? { devTimerStartedAt: parseValidTimestamp(rawSettings.devTimerStartedAt) }
      : {}),
    essayCredits: clampNonNegInt(
      rawSettings.essayCredits,
      fallbackDefaults.settings.essayCredits
    ),
    essayNextCreditAt:
      parseValidTimestamp(rawSettings.essayNextCreditAt) ??
      fallbackDefaults.settings.essayNextCreditAt,
    lastDocsSyncedAt: parseValidTimestamp(rawSettings.lastDocsSyncedAt),
    ...(defiUnlockedLessons ? { defiUnlockedLessons } : {}),
    ...(defiSprintLessons ? { defiSprintLessons } : {}),
    ...(defiVocabPrepLessons ? { defiVocabPrepLessons } : {}),
    ...(savedForLater ? { savedForLater } : {}),
    ...(skippedStudyCards ? { skippedStudyCards } : {}),
    ...(studyStreamLock ? { studyStreamLock } : {}),
    ...(pinnedStudyCards ? { pinnedStudyCards } : {}),
    ...(deskDrafts ? { deskDrafts } : {}),
    ...(weeklyDocSync ? { weeklyDocSync } : {}),
    ...(isRecord(rawSettings.studyCalendar)
      ? { studyCalendar: sanitizeStudyCalendarLog(rawSettings.studyCalendar) }
      : {}),
    ...(askLogs && askLogs.length > 0 ? { askLogs } : {}),
    ...(deletedItemIds ? { deletedItemIds } : {}),
    ...(pinnedDeskItems ? { pinnedDeskItems } : {}),
  };

  const VALID_STUDY_EXERCISE_TYPES = new Set([
    "vocab",
    "kanji_read",
    "nuance",
    "reading",
    "kanji",
    "cloze",
    "transform",
    "produce",
    "speak",
    "listen",
  ]);
  const extraItems: StudyItem[] = (() => {
    if (!Array.isArray(rawState.extraItems)) return [];
    const byId = new Map<string, StudyItem>();
    for (const item of rawState.extraItems) {
      if (
        !isRecord(item) ||
        typeof item.id !== "string" ||
        typeof item.unitId !== "string" ||
        typeof item.exerciseType !== "string" ||
        !isRecord(item.payload)
      ) {
        continue;
      }
      const trimmedId = item.id.trim();
      const trimmedUnitId = item.unitId.trim();
      if (
        !trimmedId ||
        !trimmedUnitId ||
        UNSAFE_OBJECT_KEYS.has(trimmedId) ||
        UNSAFE_OBJECT_KEYS.has(trimmedUnitId) ||
        (item.language !== "JP" && item.language !== "FR") ||
        !VALID_STUDY_EXERCISE_TYPES.has(item.exerciseType) ||
        !hasValidStudyItemTermFields({
          exerciseType: item.exerciseType,
          payload: item.payload,
        })
      ) {
        continue;
      }
      if (trimmedId.startsWith("read-vocab-") && item.exerciseType !== "vocab") {
        continue;
      }
      const defiSubLessonIndex =
        typeof item.defiSubLessonIndex === "number" &&
        Number.isInteger(item.defiSubLessonIndex) &&
        item.defiSubLessonIndex >= 0 &&
        item.defiSubLessonIndex < 4
          ? item.defiSubLessonIndex
          : undefined;
      const candidateItem: StudyItem = {
        id: trimmedId,
        unitId: trimmedUnitId,
        language: item.language,
        exerciseType: item.exerciseType as StudyItem["exerciseType"],
        isQuickEligible: Boolean(item.isQuickEligible),
        payload: item.payload as unknown as StudyItem["payload"],
        ...(typeof item.sourceRef === "string" ? { sourceRef: item.sourceRef } : {}),
        ...(defiSubLessonIndex !== undefined ? { defiSubLessonIndex } : {}),
      };
      if (isGrammarPatternVocabCard(candidateItem)) {
        continue;
      }
      byId.set(trimmedId, candidateItem);
    }
    return Array.from(byId.values());
  })();

  const readingProgress = isRecord(parsed.readingProgress)
    ? sanitizeReadingProgress(parsed.readingProgress)
    : undefined;
  const customReadings = Array.isArray(parsed.customReadings)
    ? sanitizeCustomReadings(parsed.customReadings)
    : undefined;
  const customVideos = Array.isArray(parsed.customVideos)
    ? sanitizeCustomWatchVideos(parsed.customVideos)
    : undefined;
  let koreaderCards: KoreaderClientCard[] | undefined;
  if (Array.isArray(parsed.koreaderCards)) {
    const byExternalId = new Map<string, KoreaderClientCard>();
    for (const row of parsed.koreaderCards) {
      if (
        !isRecord(row) ||
        typeof row.external_id !== "string" ||
        row.external_id.trim().length === 0 ||
        typeof row.word !== "string" ||
        row.word.trim().length === 0 ||
        typeof row.language !== "string" ||
        row.language.trim().length === 0
      ) {
        continue;
      }
      const canonicalLang = canonicalizeBcp47Tag(row.language);
      if (!canonicalLang) continue;
      const rawDefs = Array.isArray(row.definitions)
        ? row.definitions
            .filter((d): d is Record<string, unknown> => isRecord(d) && typeof d.text === "string")
            .map((d) => ({
              part_of_speech:
                typeof d.part_of_speech === "string" ? d.part_of_speech : null,
              text: d.text as string,
            }))
        : [];
      const hasContextData =
        isRecord(row.context) &&
        (typeof row.context.sentence === "string" ||
          typeof row.context.example === "string" ||
          typeof row.context.native_definition === "string" ||
          typeof row.context.surface_word === "string" ||
          typeof row.context.before === "string" ||
          typeof row.context.highlight === "string" ||
          typeof row.context.after === "string");
      const rawCtx = hasContextData && isRecord(row.context)
        ? {
            before: typeof row.context.before === "string" ? row.context.before : null,
            highlight:
              typeof row.context.highlight === "string" ? row.context.highlight : null,
            after: typeof row.context.after === "string" ? row.context.after : null,
            sentence: typeof row.context.sentence === "string" ? row.context.sentence : "",
            ...(typeof row.context.example === "string" || row.context.example === null
              ? { example: row.context.example as string | null }
              : {}),
            ...(typeof row.context.native_definition === "string" ||
            row.context.native_definition === null
              ? { native_definition: row.context.native_definition as string | null }
              : {}),
            ...(typeof row.context.surface_word === "string" ||
            row.context.surface_word === null
              ? { surface_word: row.context.surface_word as string | null }
              : {}),
          }
        : null;
      const externalId = row.external_id.trim();
      if (UNSAFE_OBJECT_KEYS.has(externalId)) continue;
      const trimmedRowId = typeof row.id === "string" ? row.id.trim() : "";
      const safeRowId =
        trimmedRowId && !UNSAFE_OBJECT_KEYS.has(trimmedRowId) ? trimmedRowId : externalId;
      byExternalId.set(externalId, {
        id: safeRowId,
        external_id: externalId,
        word: row.word,
        language: canonicalLang,
        ...(typeof row.language_locked === "boolean"
          ? { language_locked: row.language_locked }
          : {}),
        definition: typeof row.definition === "string" ? row.definition : null,
        definitions: rawDefs,
        phonetic: typeof row.phonetic === "string" ? row.phonetic : null,
        context: rawCtx,
        book: typeof row.book === "string" ? row.book : null,
        looked_up_at: parseValidTimestamp(row.looked_up_at) ?? exportedAt,
        source:
          typeof row.source === "string" && row.source.trim() ? row.source : "koreader",
      });
    }
    koreaderCards = Array.from(byExternalId.values());
  }

  const VALID_DOC_KINDS = new Set<DocSyncCursorKind>([
    "fr_teacher",
    "jp_teacher",
    "jp_personal",
    "fr_personal",
    "jp_archived",
  ]);
  let docSyncCursors: DocSyncCursorBackup[] | undefined;
  if (Array.isArray(parsed.docSyncCursors)) {
    const byDocId = new Map<string, DocSyncCursorBackup>();
    for (const row of parsed.docSyncCursors) {
      if (
        !isRecord(row) ||
        typeof row.doc_id !== "string" ||
        row.doc_id.trim().length === 0 ||
        typeof row.doc_kind !== "string" ||
        !VALID_DOC_KINDS.has(row.doc_kind as DocSyncCursorKind) ||
        !(Array.isArray(row.synced_block_hashes) || isRecord(row.synced_block_hashes))
      ) {
        continue;
      }
      const docId = row.doc_id.trim();
      if (UNSAFE_OBJECT_KEYS.has(docId)) continue;
      const rawHashes = row.synced_block_hashes;
      const cleanHashes =
        isRecord(rawHashes) && Array.isArray(rawHashes.items)
          ? {
              ...rawHashes,
              items: rawHashes.items
                .filter(
                  (i): i is StudyItem =>
                    isValidDocSyncStudyItem(i) &&
                    !isGrammarPatternVocabCard(i) &&
                    !UNSAFE_OBJECT_KEYS.has(i.id.trim()) &&
                    !UNSAFE_OBJECT_KEYS.has(i.unitId.trim())
                )
                .map(projectCleanDocSyncStudyItem),
            }
          : rawHashes;
      byDocId.set(docId, {
        doc_id: docId,
        doc_kind: row.doc_kind as DocSyncCursorKind,
        synced_block_hashes: cleanHashes,
        last_synced_at: parseValidTimestamp(row.last_synced_at),
      });
    }
    docSyncCursors = Array.from(byDocId.values());
  }

  const studiedUnitCount = Object.values(unitStates).filter((s) => s !== "locked").length;

  return {
    ok: true,
    state: {
      unitStates,
      reviewStates,
      dailyEffort,
      gardenActive,
      gardenBlooms,
      compositions,
      settings,
      extraItems,
    },
    ...(readingProgress ? { readingProgress } : {}),
    ...(customReadings ? { customReadings } : {}),
    ...(customVideos ? { customVideos } : {}),
    ...(koreaderCards !== undefined ? { koreaderCards } : {}),
    ...(docSyncCursors !== undefined ? { docSyncCursors } : {}),
    ...(typeof parsed.askLogsComplete === "boolean"
      ? { askLogsComplete: parsed.askLogsComplete }
      : {}),
    summary: {
      exportedAt,
      reviewCount: Object.keys(reviewStates).length,
      bloomCount: gardenBlooms.length,
      essayCount: compositions.filter((c) => isEssayEntry(c)).length,
      studiedUnitCount,
    },
  };
}
