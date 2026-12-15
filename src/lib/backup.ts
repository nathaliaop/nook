import type { GradedReadingItem } from "@/data/graded-reading-types";
import type { WatchVideoItem } from "@/data/watch-videos";
import type { KoreaderClientCard } from "@/lib/koreader-study";
import { sanitizeAskLogs } from "@/lib/ask-logs";
import { sanitizeCustomReadings } from "@/lib/custom-readings";
import { sanitizeCustomWatchVideos } from "@/lib/custom-videos";
import { hydrateCard, sanitizeWeakSpotMemory, todayIsoDate } from "@/lib/fsrs";
import { sanitizeWeeklyDocSyncSchedule } from "@/lib/doc-sync-schedule";
import {
  sanitizeKoreaderSyncSettings,
  sanitizeStudyLanguages,
} from "@/lib/language-settings";
import { sanitizeOrchardState } from "@/lib/orchard";
import { sanitizeDeskDrafts } from "@/lib/desk-drafts";
import {
  sanitizeDeletedItemIds,
  sanitizePinnedStudyCards,
  sanitizePriorityLessonId,
  sanitizeSavedForLaterState,
  sanitizeSkippedStudyCards,
  sanitizeStudyStreamLock,
} from "@/lib/saved-for-later";
import { BOTANICAL_SPECIES, clampPlantStage, isBotanicalSpeciesId } from "@/lib/garden";
import { sanitizeReadingProgress, type ReadingProgressState } from "@/lib/reading-progress";
import { sanitizeStudyCalendarLog } from "@/lib/study-calendar";
import type {
  CompositionEntry,
  DailyEffortState,
  GardenActiveState,
  GardenBloomEvent,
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
    ...(reading?.koreaderCards && reading.koreaderCards.length > 0
      ? { koreaderCards: reading.koreaderCards }
      : {}),
    ...(reading?.docSyncCursors && reading.docSyncCursors.length > 0
      ? { docSyncCursors: reading.docSyncCursors }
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
  const exportedAt =
    typeof parsed.exportedAt === "string" && !Number.isNaN(Date.parse(parsed.exportedAt))
      ? parsed.exportedAt
      : new Date().toISOString();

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
    if (typeof status === "string" && VALID_UNIT_STATUSES.has(status as UnitStatus)) {
      unitStates[unitId] = status as UnitStatus;
    }
  }

  // Hydrate & sanitize reviewStates
  const reviewStates: Record<string, ReviewState> = {};
  for (const [itemId, val] of Object.entries(rawState.reviewStates)) {
    if (!isRecord(val) || !isRecord(val.fsrsCard)) continue;
    const weakSpot = sanitizeWeakSpotMemory(val.weakSpot);
    reviewStates[itemId] = {
      itemId: typeof val.itemId === "string" ? val.itemId : itemId,
      fsrsCard: hydrateCard(val.fsrsCard as unknown as ReviewState["fsrsCard"]),
      sprintRightCount: Math.max(0, Number(val.sprintRightCount ?? 0) || 0),
      isBacklogTrickle: Boolean(val.isBacklogTrickle),
      deferredUntil: typeof val.deferredUntil === "string" ? val.deferredUntil : null,
      lapseCount: Math.max(0, Number(val.lapseCount ?? 0) || 0),
      lastMissedAt: typeof val.lastMissedAt === "string" ? val.lastMissedAt : null,
      ...(typeof val.masteredAt === "string" ? { masteredAt: val.masteredAt } : {}),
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
          }
        : undefined,
    };
  }

  // Sanitize dailyEffort
  const rawDaily = isRecord(rawState.dailyEffort) ? rawState.dailyEffort : null;
  const dailyEffort: DailyEffortState = rawDaily
    ? {
        studyDate:
          typeof rawDaily.studyDate === "string"
            ? rawDaily.studyDate
            : fallbackDefaults.dailyEffort.studyDate,
        effortPoints: Math.max(0, Number(rawDaily.effortPoints ?? 0) || 0),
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
  const gardenActive: GardenActiveState = {
    speciesId: activeSpecies,
    language: BOTANICAL_SPECIES[activeSpecies].language,
    stage: clampPlantStage(Number(rawActive?.stage ?? 0)),
    ...(typeof rawActive?.effortInStage === "number"
      ? { effortInStage: Math.max(0, rawActive.effortInStage) }
      : {}),
    ...(typeof rawActive?.plantedAt === "string" && rawActive.plantedAt.trim()
      ? { plantedAt: rawActive.plantedAt }
      : {}),
    ...(secondarySpecies ? { secondarySpeciesId: secondarySpecies } : {}),
    ...(typeof rawActive?.secondaryStage === "number"
      ? { secondaryStage: clampPlantStage(rawActive.secondaryStage) }
      : {}),
    ...(typeof rawActive?.secondaryEffortInStage === "number"
      ? { secondaryEffortInStage: Math.max(0, rawActive.secondaryEffortInStage) }
      : {}),
    ...(typeof rawActive?.secondaryPlantedAt === "string" && rawActive.secondaryPlantedAt.trim()
      ? { secondaryPlantedAt: rawActive.secondaryPlantedAt }
      : {}),
  };

  // Sanitize gardenBlooms
  const gardenBlooms: GardenBloomEvent[] = [];
  for (const b of rawState.gardenBlooms) {
    if (!isRecord(b)) continue;
    const sp = typeof b.speciesId === "string" ? b.speciesId : "";
    if (!isBotanicalSpeciesId(sp)) continue;
    gardenBlooms.push({
      id: typeof b.id === "string" ? b.id : `restored-${gardenBlooms.length}`,
      speciesId: sp,
      language: BOTANICAL_SPECIES[sp].language,
      reason: typeof b.reason === "string" ? b.reason : "Garden bloom",
      bloomedAt:
        typeof b.bloomedAt === "string" ? b.bloomedAt : new Date().toISOString(),
      ...(typeof b.plantedAt === "string" && b.plantedAt.trim()
        ? { plantedAt: b.plantedAt }
        : {}),
    });
  }

  // Sanitize compositions
  const compositions: CompositionEntry[] = Array.isArray(rawState.compositions)
    ? (rawState.compositions.filter(
        (c) =>
          isRecord(c) &&
          typeof c.id === "string" &&
          (c.language === "JP" || c.language === "FR") &&
          typeof c.essayText === "string" &&
          isRecord(c.grading)
      ) as unknown as CompositionEntry[])
    : [];

  // Sanitize settings
  const rawSettings = isRecord(rawState.settings) ? rawState.settings : {};
  let defiUnlockedLessons: Record<string, number[]> | undefined;
  if (isRecord(rawSettings.defiUnlockedLessons)) {
    const cleanedMap: Record<string, number[]> = {};
    for (const [unitId, val] of Object.entries(rawSettings.defiUnlockedLessons)) {
      if (!unitId.startsWith("defi-") || !Array.isArray(val)) continue;
      const validIndices = Array.from(
        new Set(
          val
            .map((n) => Number(n))
            .filter((n) => Number.isInteger(n) && n >= 0 && n < 4)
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
    for (const [unitId, val] of Object.entries(rawSettings.defiSprintLessons)) {
      if (!unitId.startsWith("defi-") || !Array.isArray(val)) continue;
      const validIndices = Array.from(
        new Set(
          val
            .map((n) => Number(n))
            .filter((n) => Number.isInteger(n) && n >= 0 && n < 4)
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
    for (const [unitId, val] of Object.entries(rawSettings.defiVocabPrepLessons)) {
      if (!unitId.startsWith("defi-") || !Array.isArray(val)) continue;
      const validIndices = Array.from(
        new Set(
          val
            .map((n) => Number(n))
            .filter((n) => Number.isInteger(n) && n >= 0 && n < 4)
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
  const priorityLessonId = sanitizePriorityLessonId(rawSettings.priorityLessonId);
  const deskDrafts = sanitizeDeskDrafts(rawSettings.deskDrafts);
  const weeklyDocSync = sanitizeWeeklyDocSyncSchedule(rawSettings.weeklyDocSync);
  const askLogs = sanitizeAskLogs(rawSettings.askLogs);
  const deletedItemIds = sanitizeDeletedItemIds(rawSettings.deletedItemIds);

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
    autoGuidedKanji:
      typeof rawSettings.autoGuidedKanji === "boolean"
        ? rawSettings.autoGuidedKanji
        : fallbackDefaults.settings.autoGuidedKanji,
    autoPlayAudio:
      typeof rawSettings.autoPlayAudio === "boolean"
        ? rawSettings.autoPlayAudio
        : Boolean(fallbackDefaults.settings.autoPlayAudio),
    tripModeStartedAt:
      typeof rawSettings.tripModeStartedAt === "string"
        ? rawSettings.tripModeStartedAt
        : null,
    essayCredits: Math.max(
      0,
      Number(rawSettings.essayCredits ?? fallbackDefaults.settings.essayCredits) || 0
    ),
    essayNextCreditAt:
      typeof rawSettings.essayNextCreditAt === "string"
        ? rawSettings.essayNextCreditAt
        : fallbackDefaults.settings.essayNextCreditAt,
    lastDocsSyncedAt:
      typeof rawSettings.lastDocsSyncedAt === "string"
        ? rawSettings.lastDocsSyncedAt
        : null,
    ...(defiUnlockedLessons ? { defiUnlockedLessons } : {}),
    ...(defiSprintLessons ? { defiSprintLessons } : {}),
    ...(defiVocabPrepLessons ? { defiVocabPrepLessons } : {}),
    ...(savedForLater ? { savedForLater } : {}),
    ...(skippedStudyCards ? { skippedStudyCards } : {}),
    ...(studyStreamLock ? { studyStreamLock } : {}),
    ...(pinnedStudyCards ? { pinnedStudyCards } : {}),
    ...(priorityLessonId ? { priorityLessonId } : {}),
    ...(deskDrafts ? { deskDrafts } : {}),
    ...(weeklyDocSync ? { weeklyDocSync } : {}),
    ...(isRecord(rawSettings.studyCalendar)
      ? { studyCalendar: sanitizeStudyCalendarLog(rawSettings.studyCalendar) }
      : {}),
    ...(askLogs && askLogs.length > 0 ? { askLogs } : {}),
    ...(deletedItemIds ? { deletedItemIds } : {}),
  };

  const extraItems: StudyItem[] = Array.isArray(rawState.extraItems)
    ? (rawState.extraItems.filter(
        (item) =>
          isRecord(item) &&
          typeof item.id === "string" &&
          typeof item.unitId === "string" &&
          isRecord(item.payload)
      ) as unknown as StudyItem[])
    : [];

  const readingProgress = isRecord(parsed.readingProgress)
    ? sanitizeReadingProgress(parsed.readingProgress)
    : undefined;
  const customReadings = Array.isArray(parsed.customReadings)
    ? sanitizeCustomReadings(parsed.customReadings)
    : undefined;
  const customVideos = Array.isArray(parsed.customVideos)
    ? sanitizeCustomWatchVideos(parsed.customVideos)
    : undefined;
  const koreaderCards: KoreaderClientCard[] | undefined = Array.isArray(parsed.koreaderCards)
    ? parsed.koreaderCards
        .filter(
          (row): row is Record<string, unknown> =>
            isRecord(row) &&
            typeof row.external_id === "string" &&
            row.external_id.trim().length > 0 &&
            typeof row.word === "string" &&
            row.word.trim().length > 0 &&
            typeof row.language === "string" &&
            row.language.trim().length > 0
        )
        .map((row) => {
          const rawDefs = Array.isArray(row.definitions)
            ? row.definitions
                .filter((d): d is Record<string, unknown> => isRecord(d) && typeof d.text === "string")
                .map((d) => ({
                  part_of_speech:
                    typeof d.part_of_speech === "string" ? d.part_of_speech : null,
                  text: d.text as string,
                }))
            : [];
          const rawCtx = isRecord(row.context) && typeof row.context.sentence === "string"
            ? {
                before: typeof row.context.before === "string" ? row.context.before : null,
                highlight:
                  typeof row.context.highlight === "string" ? row.context.highlight : null,
                after: typeof row.context.after === "string" ? row.context.after : null,
                sentence: row.context.sentence,
                ...(typeof row.context.example === "string" || row.context.example === null
                  ? { example: row.context.example as string | null }
                  : {}),
                ...(typeof row.context.native_definition === "string" ||
                row.context.native_definition === null
                  ? { native_definition: row.context.native_definition as string | null }
                  : {}),
              }
            : null;
          return {
            id: typeof row.id === "string" && row.id.trim() ? row.id : (row.external_id as string),
            external_id: row.external_id as string,
            word: row.word as string,
            language: row.language as string,
            ...(typeof row.language_locked === "boolean"
              ? { language_locked: row.language_locked }
              : {}),
            definition: typeof row.definition === "string" ? row.definition : null,
            definitions: rawDefs,
            phonetic: typeof row.phonetic === "string" ? row.phonetic : null,
            context: rawCtx,
            book: typeof row.book === "string" ? row.book : null,
            looked_up_at:
              typeof row.looked_up_at === "string" && !Number.isNaN(Date.parse(row.looked_up_at))
                ? row.looked_up_at
                : exportedAt,
            source:
              typeof row.source === "string" && row.source.trim() ? row.source : "koreader",
          };
        })
    : undefined;

  const VALID_DOC_KINDS = new Set<DocSyncCursorKind>([
    "fr_teacher",
    "jp_teacher",
    "jp_personal",
    "fr_personal",
    "jp_archived",
  ]);
  const docSyncCursors: DocSyncCursorBackup[] | undefined = Array.isArray(parsed.docSyncCursors)
    ? parsed.docSyncCursors
        .filter(
          (row): row is Record<string, unknown> =>
            isRecord(row) &&
            typeof row.doc_id === "string" &&
            row.doc_id.trim().length > 0 &&
            typeof row.doc_kind === "string" &&
            VALID_DOC_KINDS.has(row.doc_kind as DocSyncCursorKind) &&
            (Array.isArray(row.synced_block_hashes) || isRecord(row.synced_block_hashes))
        )
        .map((row) => ({
          doc_id: (row.doc_id as string).trim(),
          doc_kind: row.doc_kind as DocSyncCursorKind,
          synced_block_hashes: row.synced_block_hashes,
          last_synced_at:
            typeof row.last_synced_at === "string" &&
            !Number.isNaN(Date.parse(row.last_synced_at))
              ? row.last_synced_at
              : null,
        }))
    : undefined;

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
    ...(koreaderCards && koreaderCards.length > 0 ? { koreaderCards } : {}),
    ...(docSyncCursors && docSyncCursors.length > 0 ? { docSyncCursors } : {}),
    summary: {
      exportedAt,
      reviewCount: Object.keys(reviewStates).length,
      bloomCount: gardenBlooms.length,
      essayCount: compositions.length,
      studiedUnitCount,
    },
  };
}
