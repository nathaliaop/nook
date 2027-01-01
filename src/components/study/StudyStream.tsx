"use client";

import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { dispatchStudyCardActive } from "@/components/ActiveStudyTimeTracker";
import {
  formatInputLimitWarning,
  INPUT_LIMIT_WARNING_CLASS,
  useInputLimitWarning,
} from "@/hooks/useInputLimitWarning";
import {
  advanceCounterClozeProgress,
  getCounterClozeStep,
  isCounterClozeItem,
  JP_COUNTER_GUIDES,
  resolveCounterClozeProgress,
  type CounterClozeProgress,
} from "@/data/jp-counters";
import { AI_INPUT_LIMITS } from "@/lib/ai/input-limits";
import { getStudyThreadKey } from "@/lib/ask-threads";
import {
  checkClozeAnswer,
  matchesSampleAnswerExactly,
  type JpParticleTypingHint,
} from "@/lib/formation-drill";
import { convertJapaneseRomajiAtCaret, finalizeJapaneseRomaji } from "@/lib/romaji";
import {
  combineNuanceWrongExplanation,
  computeNuanceOptionSegments,
  getNuanceDiffRanges,
  stripLeadingCorrectPraise,
} from "@/lib/nuance-diff";
import {
  canStartTomorrowEarly,
  DAY_GRACE_CUTOFF_HOUR_BRT,
  getLocalHour,
  isAiOnlyExerciseType,
  isNewStudyItem,
  previousIsoDate,
  resolveEffectiveStudyDate,
  SPRINT_MASTERY_THRESHOLD,
  stabilizeStudyQueueOrder,
} from "@/lib/fsrs";
import {
  findDefiSubLessonForItem,
  getDefiSubLessonStatus,
  isDefiUnitId,
} from "@/lib/defi-lessons";
import {
  clampPlantStage,
  DAILY_EFFORT_TARGET,
  getActiveGardenPlants,
  MAX_PLANT_STAGE,
} from "@/lib/garden";
import {
  buildOverrideTranslationKey,
  claimOverrideTranslationKey,
  getPendingOverrideTranslation,
  needsPtCardTranslation,
  releaseOverrideTranslationKey,
  resolveCustomOverrideMeaning,
} from "@/lib/card-pt-translate";
import {
  getActiveExerciseVariantSlot,
  resolveExerciseVariant,
} from "@/lib/exercise-variants";
import {
  canonicalizeBcp47Tag,
  sanitizeKoreaderSyncSettings,
} from "@/lib/language-settings";
import {
  isClassNotesStudyItem,
  isKoreaderStudyItem,
  isReaderVocabStudyItem,
  koreaderCardMatchesCoreLanguage,
  mapKoreaderCardToStudyItem,
} from "@/lib/koreader-study";
import {
  partitionOfflineHeldDrafts,
  readOfflineAiDrafts,
  removeOfflineAiDraft,
  upsertOfflineAiDraft,
  writeOfflineAiDrafts,
  type OfflineAiDraftMap,
} from "@/lib/offline-drafts";
import {
  countStreamStudyModeRemaining,
  getPriorityStudyModeAvailability,
  isOnlineFirstCardType,
  isQuickFirstCardType,
  isWriteFirstCardType,
  prioritizeOnlineAiItems,
  prioritizeQuickItems,
  prioritizeStreamQueueWithLearnAhead,
  prioritizeWriteItems,
  resolveActiveQueueIndex,
  resolveNextStudyCardId,
  resolveRestoredPriorityStudyMode,
  shouldAutoExitPriorityStudyMode,
  type AutoExitedPriorityModeUndo,
  type PriorityStudyMode,
} from "@/lib/study-prefs";
import {
  applyStudyStreamLock,
  areStudyStreamLocksEqual,
  filterUnlockedSavedItems,
  getStudyModePinnedSlotKey,
  studyItemMatchesLangFilter,
} from "@/lib/saved-for-later";
import { isHydratedGraceYesterdayUndo, useNook } from "@/context/NookProvider";
import { useAsk } from "@/context/AskProvider";
import { useMessages } from "@/i18n/useMessages";
import {
  getLocalizedDailyPhrase,
  getLocalizedSpeciesName,
  getLocalizedStageLabel,
} from "@/i18n/pt-garden";
import { stopAllAudio } from "@/lib/audio/cached-audio";
import {
  resolveVocabExampleSpeechText,
  resolveVocabSpeechText,
  speakText,
  warmUpVoices,
} from "@/lib/audio/tts";
import {
  getMasteredJapaneseWords,
  getStudiedBkbKanjiSet,
  isRubyTokenMastered,
} from "@/lib/furigana";
import { normalizeCardDefinition } from "@/lib/typography";
import { SpecimenSvg, StageBotanicalSvg } from "@/components/garden/BotanicalSvg";
import { KanjiCanvas } from "./KanjiCanvas";
import { DayCompleteCard } from "./DayCompleteCard";
import { LinkedCueText } from "./LinkedCueText";
import { ListenCard } from "./ListenCard";
import {
  ClozeFeedbackCard,
  ClozeSlippedInline,
  ProductionFeedbackCard,
  resolveJapaneseModelKana,
  SlippedAnswerPreview,
  WrongAnswerInlineDiff,
} from "./ProductionFeedbackCard";
import { computeInlineSentenceDiff, type MinorSlip } from "@/lib/minor-slips";
import { RubyText } from "./RubyText";
import { SpeakCard } from "./SpeakCard";
import type {
  BotanicalSpeciesId,
  ClozePayload,
  ExerciseType,
  KanjiPayload,
  LanguageFilter,
  ListenPayload,
  NookStoreState,
  NuancePayload,
  ProducePayload,
  ReadingPayload,
  SpeakPayload,
  StudyItem,
  StudyStreamLockState,
  TransformPayload,
  UserSettings,
  VocabPayload,
} from "@/types/nook";

function isTouchPointerDevice(): boolean {
  return (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    Boolean(window.matchMedia("(pointer: coarse)")?.matches)
  );
}

function ListenButton({
  text,
  language,
  bcp47,
  label = "Listen",
}: {
  text: string;
  language: "JP" | "FR";
  bcp47?: string;
  label?: string;
}) {
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        speakText(text, language, bcp47 ? { bcp47 } : undefined);
      }}
      title={label}
      aria-label={label}
      className="inline-flex items-center gap-1 rounded-full border border-[var(--nook-border)] bg-[var(--nook-bg)] px-2.5 py-1 text-xs text-[var(--nook-ink-muted)] transition-colors hover:border-[var(--nook-accent-border)] hover:text-[var(--nook-accent)]"
    >
      <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
        <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
      </svg>
      <span>{label}</span>
    </button>
  );
}

const SKIP_SNOOZE_STORAGE_KEY = "nook_skipped_until_v1";
const SKIP_SNOOZE_MS = 60 * 60 * 1000;

interface SkippedEntry {
  until: number;
  studyDate: string;
  lockedForDay?: boolean;
}

function readActiveSkippedMap(now: number, studyDate: string): Record<string, SkippedEntry> {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(SKIP_SNOOZE_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return {};
    const active: Record<string, SkippedEntry> = {};
    for (const [id, val] of Object.entries(parsed as Record<string, unknown>)) {
      if (typeof val === "number" && Number.isFinite(val) && val > now) {
        active[id] = { until: val, studyDate };
      } else if (val && typeof val === "object" && !Array.isArray(val)) {
        const entry = val as Partial<SkippedEntry>;
        if (entry.studyDate !== studyDate) continue;
        if (entry.lockedForDay) {
          active[id] = { until: entry.until ?? now, studyDate, lockedForDay: true };
        } else if (typeof entry.until === "number" && Number.isFinite(entry.until) && entry.until > now) {
          active[id] = { until: entry.until, studyDate };
        }
      }
    }
    return active;
  } catch {
    return {};
  }
}

function writeSkippedMap(map: Record<string, SkippedEntry>): void {
  if (typeof window === "undefined") return;
  try {
    if (Object.keys(map).length === 0) {
      window.localStorage.removeItem(SKIP_SNOOZE_STORAGE_KEY);
    } else {
      window.localStorage.setItem(SKIP_SNOOZE_STORAGE_KEY, JSON.stringify(map));
    }
  } catch {
    // Ignore storage quota or private mode errors
  }
}

const STUDY_INPUT_DRAFTS_KEY = "nook_study_input_drafts_v1";
const MAX_STUDY_INPUT_DRAFTS = 24;

function isTypedInputCard(item: StudyItem | null | undefined): boolean {
  return (
    item?.exerciseType === "cloze" ||
    item?.exerciseType === "transform" ||
    item?.exerciseType === "produce" ||
    isCounterClozeItem(item?.id)
  );
}

function readStudyInputDraftsMap(): Record<string, string> {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(STUDY_INPUT_DRAFTS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return {};
    const out: Record<string, string> = {};
    for (const [k, v] of Object.entries(parsed as Record<string, unknown>)) {
      if (typeof v === "string" && v.length > 0) {
        out[k] = v.slice(0, AI_INPUT_LIMITS.exerciseAnswerChars);
      }
    }
    return out;
  } catch {
    return {};
  }
}

function isStudyDraftKeyForItem(key: string, itemId: string): boolean {
  return (
    key === itemId ||
    (key.startsWith(`${itemId}:`) && /^\d+:/.test(key.slice(itemId.length + 1)))
  );
}

function readStudyInputDraft(promptKey: string | null | undefined): string {
  if (!promptKey) return "";
  const map = readStudyInputDraftsMap();
  return Object.hasOwn(map, promptKey) && typeof map[promptKey] === "string" ? map[promptKey] : "";
}

function writeStudyInputDraft(
  itemId: string | undefined,
  value: string,
  promptKey?: string | null
): void {
  if (!itemId || typeof window === "undefined") return;
  try {
    const map = readStudyInputDraftsMap();
    let removedAny = false;
    for (const key of Object.keys(map)) {
      if (isStudyDraftKeyForItem(key, itemId)) {
        delete map[key];
        removedAny = true;
      }
    }
    if (!value) {
      if (!removedAny) return;
    } else {
      const storageKey = promptKey || itemId;
      map[storageKey] = value.slice(0, AI_INPUT_LIMITS.exerciseAnswerChars);
      const keys = Object.keys(map);
      if (keys.length > MAX_STUDY_INPUT_DRAFTS) {
        for (const oldKey of keys.slice(0, keys.length - MAX_STUDY_INPUT_DRAFTS)) {
          delete map[oldKey];
        }
      }
    }
    if (Object.keys(map).length === 0) {
      window.localStorage.removeItem(STUDY_INPUT_DRAFTS_KEY);
    } else {
      window.localStorage.setItem(STUDY_INPUT_DRAFTS_KEY, JSON.stringify(map));
    }
  } catch {
    // Ignore storage quota / private-mode errors
  }
}

function clearStudyInputDraft(itemId: string | undefined): void {
  writeStudyInputDraft(itemId, "");
}

function resolveItemSlotLang(item: StudyItem): LanguageFilter {
  if (item.koreaderMeta) {
    return koreaderCardMatchesCoreLanguage(item.koreaderMeta.bcp47) ?? "ALL";
  }
  return item.language;
}

export function isYesterdayCompletedInGraceWindow(params: {
  dailyEffort: NookStoreState["dailyEffort"];
  studyCalendar: UserSettings["studyCalendar"];
  todayKey: string;
  now: Date;
  lastDeletedUndoStudyDate?: string | null;
  lastSkippedUndoStudyDate?: string | null;
  lastRepUndoStudyDate?: string | null;
}): boolean {
  const {
    dailyEffort,
    studyCalendar,
    todayKey,
    now,
    lastDeletedUndoStudyDate,
    lastSkippedUndoStudyDate,
    lastRepUndoStudyDate,
  } = params;
  if (getLocalHour(now) >= DAY_GRACE_CUTOFF_HOUR_BRT) return false;
  const yesterdayIso = previousIsoDate(now);
  const activeUndoStudyDate =
    lastDeletedUndoStudyDate ?? lastSkippedUndoStudyDate ?? lastRepUndoStudyDate ?? null;
  if (dailyEffort.studyDate === yesterdayIso && dailyEffort.dailyStageAwarded) {
    return !(
      activeUndoStudyDate !== null &&
      activeUndoStudyDate === todayKey &&
      todayKey !== yesterdayIso
    );
  }
  return (
    dailyEffort.studyDate === todayKey &&
    dailyEffort.effortPoints === 0 &&
    !dailyEffort.dailyStageAwarded &&
    Boolean(studyCalendar?.[yesterdayIso]?.dailyGoalReached) &&
    activeUndoStudyDate === yesterdayIso
  );
}

export function isLocalStudyUndoValidForNow(params: {
  undoStudyDate: string;
  dailyEffort: NookStoreState["dailyEffort"];
  studyCalendar: UserSettings["studyCalendar"];
  now: Date;
  allowGraceYesterday?: boolean;
}): boolean {
  const {
    undoStudyDate,
    dailyEffort,
    studyCalendar,
    now,
    allowGraceYesterday = true,
  } = params;
  const activeStudyDate = resolveEffectiveStudyDate(dailyEffort, now);
  if (undoStudyDate === activeStudyDate) return true;
  if (!allowGraceYesterday) return false;
  return isHydratedGraceYesterdayUndo({
    undoDate: undoStudyDate,
    dailyEffort,
    studyCalendar,
    now,
  });
}

export function StudyStream() {
  const { t, locale } = useMessages();
  const { askOpen, setPageContext, clearThread } = useAsk();
  const {
    state,
    hydrated,
    hasLocalCache,
    isBirthdayBoostActive,
    nowMs,
    units,
    allItems,
    langFilter,
    studiedLanguages,
    studyQueue,
    waitingLearnAheadQueue,
    otherLanguageQueue,
    snoozedAudioPending,
    deletingLastCardBackfills,
    deletingSavedCardBackfillIds,
    deletingLastCardBackfillsOther,
    deletingSavedCardBackfillOtherIds,
    gradingLastCardBackfills,
    gradingSavedCardBackfillIds,
    gradingLastCardBackfillsOther,
    gradingSavedCardBackfillOtherIds,
    canSpeak,
    speakSnoozedUntil,
    snoozeSpeakOneHour,
    resumeSpeak,
    canListen,
    listenSnoozedUntil,
    snoozeListenOneHour,
    resumeListen,
    quickMode,
    setQuickMode,
    onlineFirstMode,
    setOnlineFirstMode,
    writeFirstMode,
    setWriteFirstMode,
    focusUnitId,
    setFocusUnitId,
    setDayCompleteVisible,
    todayPlantGrowths,
    dismissDayCompleteAndPlant,
    markDailyQueueComplete,
    revertDailyQueueComplete,
    startTomorrowEarly,
    setStarterGardenSeeds,
    recordRep,
    lastRepUndo,
    undoLastRep,
    pendingAutoPause,
    committedAutoPause,
    skipPendingAutoPause,
    undoCommittedAutoPause,
    dismissCommittedAutoPause,
    savedForLaterIds,
    saveForLater,
    removeFromSavedForLater,
    skippedStudyCards,
    mutateSkippedStudyCards,
    setStudyStreamLock,
    setPinnedStudyCard,
    koreaderCards,
    koreaderCardsLoaded,
    editItem,
    applyAutoTranslatedCard,
    deleteItem,
    restoreDeletedItem,
    getLessonKaiwaAudioUrl,
    cloudUser,
    cloudSyncReady,
    isAdmin,
    aiAllowed,
    aiStatusLoaded,
    isRestoreBlocked,
  } = useNook();

  const koreaderSync = sanitizeKoreaderSyncSettings(state.settings.koreaderSync);
  const awaitingKoreaderCards =
    Boolean(cloudUser) &&
    isAdmin &&
    !isRestoreBlocked &&
    koreaderSync.enabled &&
    koreaderSync.languages.length > 0 &&
    !koreaderCardsLoaded;

  const [starterJpSeed, setStarterJpSeed] = useState<BotanicalSpeciesId>("camellia");
  const [starterFrSeed, setStarterFrSeed] = useState<BotanicalSpeciesId>("lavender");

  const lastVocabAutoPlayedRef = useRef<string | null>(null);
  const audioAutoPlayActive = canListen && Boolean(state.settings.autoPlayAudio);
  const [cardStep, setCardStep] = useState(0);
  const [cursor, setCursor] = useState(0);
  const [savedMode, setSavedMode] = useState(false);
  const [studyModeMenuOpen, setStudyModeMenuOpen] = useState(false);
  const [cardMenuOpen, setCardMenuOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const editBackdropPressRef = useRef(false);
  const [editFront, setEditFront] = useState("");
  const [editMeaning, setEditMeaning] = useState("");
  const studyModeMenuRef = useRef<HTMLDivElement | null>(null);
  const cardMenuRef = useRef<HTMLDivElement | null>(null);
  const [lastSavedUndoId, setLastSavedUndoId] = useState<string | null>(null);
  const offlineDraftScopeKey = cloudUser?.id ?? "local";
  const [isOnline, setIsOnline] = useState<boolean>(true);
  const [offlineDrafts, setOfflineDrafts] = useState<OfflineAiDraftMap>({});
  const [loadedOfflineDraftScope, setLoadedOfflineDraftScope] = useState<string | null>(null);
  const [parkedDraftIds, setParkedDraftIds] = useState<Set<string>>(() => new Set());
  const todayKey = resolveEffectiveStudyDate(state.dailyEffort, new Date(nowMs));
  const skippedUntilMap = skippedStudyCards;
  const skippedLoaded = hydrated;
  const skippedIds = useMemo(() => Object.keys(skippedUntilMap), [skippedUntilMap]);
  const [lastSkippedUndo, setLastSkippedUndo] = useState<{
    itemId: string;
    wasSavedMode: boolean;
    studyDate: string;
    lockedSkippedIds?: string[];
    prevStreamLockUndo?: { prev: StudyStreamLockState | undefined };
  } | null>(null);
  const [lastDeletedUndo, setLastDeletedUndo] = useState<{
    itemId: string;
    itemLang: LanguageFilter;
    exerciseType: ExerciseType;
    wasSavedMode: boolean;
    wasInSavedForLater: boolean;
    studyDate: string;
    lockedSkippedIds?: string[];
    prevStreamLockUndo?: { prev: StudyStreamLockState | undefined };
  } | null>(null);
  const [lastSavedActionUndo, setLastSavedActionUndo] = useState<{
    itemId: string;
    studyDate: string;
    lockedSkippedIds?: string[];
    prevStreamLockUndo?: { prev: StudyStreamLockState | undefined };
  } | null>(null);
  const dayCompleteUndoTokenRef = useRef<object | null>(null);
  const autoExitedPriorityModeRef = useRef<AutoExitedPriorityModeUndo | null>(null);

  const activeDeletedUndo =
    lastDeletedUndo &&
    isLocalStudyUndoValidForNow({
      undoStudyDate: lastDeletedUndo.studyDate,
      dailyEffort: state.dailyEffort,
      studyCalendar: state.settings.studyCalendar,
      now: new Date(nowMs),
      allowGraceYesterday: true,
    })
      ? lastDeletedUndo
      : null;
  const activeSkippedUndo =
    lastSkippedUndo &&
    isLocalStudyUndoValidForNow({
      undoStudyDate: lastSkippedUndo.studyDate,
      dailyEffort: state.dailyEffort,
      studyCalendar: state.settings.studyCalendar,
      now: new Date(nowMs),
      allowGraceYesterday: true,
    })
      ? lastSkippedUndo
      : null;
  const activeSavedActionUndo =
    lastSavedActionUndo &&
    isLocalStudyUndoValidForNow({
      undoStudyDate: lastSavedActionUndo.studyDate,
      dailyEffort: state.dailyEffort,
      studyCalendar: state.settings.studyCalendar,
      now: new Date(nowMs),
      allowGraceYesterday: false,
    })
      ? lastSavedActionUndo
      : null;

  const unlockSkippedForDay = useCallback(
    (ids?: string[] | null) => {
      if (!ids?.length) return;
      const rawSkipped = state.settings.skippedStudyCards ?? {};
      const upsert: Record<string, SkippedEntry> = {};
      for (const id of ids) {
        const entry = Object.hasOwn(rawSkipped, id) ? rawSkipped[id] : undefined;
        if (entry?.lockedForDay) {
          upsert[id] = { until: entry.until, studyDate: entry.studyDate };
        }
      }
      if (Object.keys(upsert).length > 0) {
        mutateSkippedStudyCards({ upsert });
      }
    },
    [mutateSkippedStudyCards, state.settings.skippedStudyCards]
  );

  const legacySkippedMigratedRef = useRef(false);
  useEffect(() => {
    if (!hydrated || legacySkippedMigratedRef.current) return;
    legacySkippedMigratedRef.current = true;
    const legacy = readActiveSkippedMap(nowMs, todayKey);
    const toMigrate: Record<string, SkippedEntry> = {};
    for (const [id, entry] of Object.entries(legacy)) {
      if (!skippedUntilMap[id]) {
        toMigrate[id] = entry;
      }
    }
    if (Object.keys(toMigrate).length > 0) {
      mutateSkippedStudyCards({ upsert: toMigrate }, { preserveRepUndo: true });
    }
    writeSkippedMap({});
  }, [hydrated, mutateSkippedStudyCards, nowMs, skippedUntilMap, todayKey]);
  const [pendingUndoItemId, setPendingUndoItemId] = useState<{ slot: string; id: string } | null>(null);
  const [dismissedPin, setDismissedPin] = useState<{
    slot: string;
    id: string;
    nextId?: string | null;
  } | null>(null);
  const [hasNavigated, setHasNavigated] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const [contextPeeked, setContextPeeked] = useState(false);
  const [selectedNuance, setSelectedNuance] = useState<number | null>(null);
  const [textInput, setTextInput] = useState("");
  const answerLimitWarning = useInputLimitWarning(AI_INPUT_LIMITS.exerciseAnswerChars);
  const [evalResult, setEvalResult] = useState<{
    passed: boolean;
    feedback: string;
    mistakeHint?: string;
    modelAnswer?: string;
    modelAnswerKana?: string;
    accentHint?: string;
    minorSlips?: MinorSlip[];
    mistakeTags?: string[];
  } | null>(null);
  const [evalError, setEvalError] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const syncOnline = () => {
      const online = typeof navigator === "undefined" ? true : navigator.onLine !== false;
      setIsOnline(online);
      if (online) {
        setParkedDraftIds((prev) => (prev.size > 0 ? new Set() : prev));
        setEvalError(null);
      }
    };
    queueMicrotask(syncOnline);
    const onOnline = () => {
      setIsOnline(true);
      setParkedDraftIds((prev) => (prev.size > 0 ? new Set() : prev));
      setEvalError(null);
    };
    const onOffline = () => {
      setIsOnline(false);
    };
    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOffline);
    return () => {
      window.removeEventListener("online", onOnline);
      window.removeEventListener("offline", onOffline);
    };
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    const loaded = readOfflineAiDrafts(undefined, offlineDraftScopeKey);
    let cancelled = false;
    queueMicrotask(() => {
      if (cancelled) return;
      setOfflineDrafts(loaded);
      setParkedDraftIds(new Set());
      setLoadedOfflineDraftScope(offlineDraftScopeKey);
    });
    return () => {
      cancelled = true;
    };
  }, [hydrated, offlineDraftScopeKey]);

  useEffect(() => {
    if (!hydrated || loadedOfflineDraftScope !== offlineDraftScopeKey) return;
    writeOfflineAiDrafts(offlineDrafts, undefined, offlineDraftScopeKey);
  }, [hydrated, loadedOfflineDraftScope, offlineDrafts, offlineDraftScopeKey]);
  const [particleHint, setParticleHint] = useState<JpParticleTypingHint | null>(null);
  const [evaluating, setEvaluating] = useState(false);
  const [shownFurigana, setShownFurigana] = useState<Record<number, boolean>>({});
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [pendingAdvance, setPendingAdvance] = useState<{
    incrementCursor: boolean;
    frozenItem?: StudyItem;
    frozenCounterStep?: ReturnType<typeof getCounterClozeStep> | null;
    frozenVariantSlot?: number;
  } | null>(null);
  const [kaiwaAudio, setKaiwaAudio] = useState<{ unitId: string; url: string } | null>(null);

  useEffect(() => {
    if (!cardMenuOpen) return;
    const onPointerDown = (e: PointerEvent) => {
      if (cardMenuRef.current && !cardMenuRef.current.contains(e.target as Node)) {
        setCardMenuOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setCardMenuOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [cardMenuOpen]);

  useEffect(() => {
    if (!studyModeMenuOpen) return;
    const onPointerDown = (e: PointerEvent) => {
      if (studyModeMenuRef.current && !studyModeMenuRef.current.contains(e.target as Node)) {
        setStudyModeMenuOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setStudyModeMenuOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [studyModeMenuOpen]);

  const unitMap = useMemo(() => new Map(units.map((u) => [u.id, u])), [units]);
  const savedLookupItems = useMemo(() => {
    if (!isAdmin || koreaderCards.length === 0) return allItems;
    const koSettings = sanitizeKoreaderSyncSettings(state.settings.koreaderSync);
    if (!koSettings.enabled || koSettings.languages.length === 0) return allItems;
    const enabledLangs = new Set(koSettings.languages);
    const mappedKoreader = koreaderCards
      .filter((card) => enabledLangs.has(canonicalizeBcp47Tag(card.language) ?? card.language))
      .map((card) => mapKoreaderCardToStudyItem(card, locale));
    return mappedKoreader.length > 0 ? [...allItems, ...mappedKoreader] : allItems;
  }, [allItems, isAdmin, koreaderCards, locale, state.settings.koreaderSync]);
  const savedLookupItemById = useMemo(
    () => new Map(savedLookupItems.map((item) => [item.id, item])),
    [savedLookupItems]
  );
  const collectLockedSkippedUpsert = useCallback(
    (scope: LanguageFilter): { lockedIds: string[]; upsert: Record<string, SkippedEntry> } => {
      const liveNow = new Date();
      const liveNowMs = liveNow.getTime();
      const liveToday = resolveEffectiveStudyDate(state.dailyEffort, liveNow);
      const lockedIds: string[] = [];
      const upsert: Record<string, SkippedEntry> = {};
      for (const [id, entry] of Object.entries(skippedUntilMap)) {
        if (entry.studyDate !== liveToday || entry.lockedForDay || entry.until <= liveNowMs) continue;
        if (scope !== "ALL") {
          const item = savedLookupItemById.get(id);
          if (!item || !studyItemMatchesLangFilter(item, scope)) continue;
        }
        lockedIds.push(id);
        upsert[id] = { ...entry, lockedForDay: true };
      }
      return { lockedIds, upsert };
    },
    [savedLookupItemById, skippedUntilMap, state.dailyEffort]
  );
  const lockStreamOnFinish = useCallback(
    (scope: LanguageFilter): { prev: StudyStreamLockState | undefined } | undefined => {
      const liveNow = new Date();
      const liveToday = resolveEffectiveStudyDate(state.dailyEffort, liveNow);
      const prevLock = state.settings.studyStreamLock;
      const nextLock = applyStudyStreamLock(prevLock, liveToday, scope, liveNow.getTime());
      if (areStudyStreamLocksEqual(prevLock, nextLock)) return undefined;
      setStudyStreamLock(nextLock);
      return { prev: prevLock };
    },
    [setStudyStreamLock, state.dailyEffort, state.settings.studyStreamLock]
  );
  const savedItems = useMemo(
    () =>
      filterUnlockedSavedItems({
        savedIds: savedForLaterIds,
        allItems: savedLookupItems,
        unitStates: state.unitStates,
        defiUnlockedLessons: state.settings.defiUnlockedLessons,
        defiSprintLessons: state.settings.defiSprintLessons,
        defiVocabPrepLessons: state.settings.defiVocabPrepLessons,
        langFilter,
      }),
    [
      savedForLaterIds,
      savedLookupItems,
      state.unitStates,
      state.settings.defiUnlockedLessons,
      state.settings.defiSprintLessons,
      state.settings.defiVocabPrepLessons,
      langFilter,
    ]
  );
  const skippedIdSet = useMemo(() => new Set(skippedIds), [skippedIds]);
  const writeFirstAvailable =
    (state.settings.studyLanguages ?? "BOTH") !== "FR" && langFilter !== "FR";
  const activeQuickMode = quickMode && !focusUnitId;
  const activeOnlineFirst = onlineFirstMode && aiAllowed && !focusUnitId && !activeQuickMode;
  const activeWriteFirst =
    writeFirstMode &&
    writeFirstAvailable &&
    !focusUnitId &&
    !activeQuickMode &&
    !activeOnlineFirst;
  const activeStudyMode: "normal" | "quick" | "online" | "write" = activeQuickMode
    ? "quick"
    : activeOnlineFirst
      ? "online"
      : activeWriteFirst
        ? "write"
        : "normal";
  const baseStreamCardStorageKey = `${langFilter}:${focusUnitId ?? "all"}:stream`;
  const baseSavedCardStorageKey = `${langFilter}:${focusUnitId ?? "all"}:saved`;
  const streamCardStorageKey = getStudyModePinnedSlotKey(
    baseStreamCardStorageKey,
    activeStudyMode
  );
  const savedCardStorageKey = getStudyModePinnedSlotKey(
    baseSavedCardStorageKey,
    activeStudyMode
  );
  const persistedStreamPinnedId = state.settings.pinnedStudyCards?.[streamCardStorageKey] ?? null;
  const persistedSavedPinnedId = state.settings.pinnedStudyCards?.[savedCardStorageKey] ?? null;

  const baseVisibleSavedItems = useMemo(
    () =>
      savedItems.filter((item) => {
        if (skippedIdSet.has(item.id)) return false;
        if (!canSpeak && item.exerciseType === "speak") return false;
        if (!canListen && item.exerciseType === "listen") return false;
        if (!aiAllowed && isAiOnlyExerciseType(item.exerciseType)) return false;
        return true;
      }),
    [savedItems, skippedIdSet, canSpeak, canListen, aiAllowed]
  );
  const quickFilteredSavedItems = useMemo(() => {
    if (activeQuickMode) {
      return prioritizeQuickItems(baseVisibleSavedItems);
    }
    if (activeOnlineFirst) {
      return prioritizeOnlineAiItems(baseVisibleSavedItems);
    }
    if (activeWriteFirst) {
      return prioritizeWriteItems(baseVisibleSavedItems);
    }
    return baseVisibleSavedItems;
  }, [activeOnlineFirst, activeQuickMode, activeWriteFirst, baseVisibleSavedItems]);
  const { visibleItems: visibleSavedItems, heldDraftItems: heldDraftSavedItems } = useMemo(
    () =>
      partitionOfflineHeldDrafts({
        items: quickFilteredSavedItems,
        drafts: offlineDrafts,
        isOnline,
        parkedDraftIds,
        activePinnedItemId: persistedSavedPinnedId,
      }),
    [quickFilteredSavedItems, offlineDrafts, isOnline, parkedDraftIds, persistedSavedPinnedId]
  );
  const speakSnoozedActive = !canSpeak && speakSnoozedUntil !== null;
  const listenSnoozedActive = !canListen && listenSnoozedUntil !== null;
  const snoozedSavedSpeakCount = speakSnoozedActive
    ? savedItems.filter(
        (item) =>
          item.exerciseType === "speak" &&
          !skippedIdSet.has(item.id) &&
          (aiAllowed || !isAiOnlyExerciseType(item.exerciseType))
      ).length
    : 0;
  const snoozedSavedListenCount = listenSnoozedActive
    ? savedItems.filter(
        (item) =>
          item.exerciseType === "listen" &&
          !skippedIdSet.has(item.id) &&
          (aiAllowed || !isAiOnlyExerciseType(item.exerciseType))
      ).length
    : 0;
  const hasRegularSnoozedCurrent =
    snoozedAudioPending.speak > 0 || snoozedAudioPending.listen > 0;
  const snoozedCurrentSpeakTotal = snoozedAudioPending.speak + snoozedSavedSpeakCount;
  const snoozedCurrentListenTotal = snoozedAudioPending.listen + snoozedSavedListenCount;
  const hasSnoozedPending =
    snoozedAudioPending.anyLang || snoozedSavedSpeakCount > 0 || snoozedSavedListenCount > 0;

  const isDualStudyMode = (state.settings.studyLanguages ?? "BOTH") === "BOTH";
  const otherLangHasRegularPending =
    langFilter !== "ALL" &&
    (otherLanguageQueue.length > 0 || snoozedAudioPending.otherLang);
  const otherLangHasSavedPending = useMemo(() => {
    if (langFilter === "ALL" || !isDualStudyMode) return false;
    const allSaved = filterUnlockedSavedItems({
      savedIds: savedForLaterIds,
      allItems: savedLookupItems,
      unitStates: state.unitStates,
      defiUnlockedLessons: state.settings.defiUnlockedLessons,
      defiSprintLessons: state.settings.defiSprintLessons,
      defiVocabPrepLessons: state.settings.defiVocabPrepLessons,
      langFilter: "ALL",
    });
    return allSaved.some((item) => {
      if (
        !state.settings.showAllLang &&
        isKoreaderStudyItem(item) &&
        item.koreaderMeta &&
        koreaderCardMatchesCoreLanguage(item.koreaderMeta.bcp47) === null
      ) {
        return false;
      }
      if (studyItemMatchesLangFilter(item, langFilter)) return false;
      if (skippedIdSet.has(item.id)) return false;
      if (!canSpeak && speakSnoozedUntil === null && item.exerciseType === "speak") return false;
      if (!canListen && listenSnoozedUntil === null && item.exerciseType === "listen") return false;
      if (!aiAllowed && isAiOnlyExerciseType(item.exerciseType)) return false;
      return true;
    });
  }, [
    aiAllowed,
    canListen,
    canSpeak,
    isDualStudyMode,
    langFilter,
    listenSnoozedUntil,
    savedForLaterIds,
    savedLookupItems,
    skippedIdSet,
    speakSnoozedUntil,
    state.settings.defiSprintLessons,
    state.settings.defiUnlockedLessons,
    state.settings.defiVocabPrepLessons,
    state.settings.showAllLang,
    state.unitStates,
  ]);
  const otherLangHasPending = otherLangHasRegularPending || otherLangHasSavedPending;
  const allLanguagesRegularClear = !otherLangHasRegularPending;
  const allLanguagesClear = !otherLangHasPending;
  const hasUnlockedUnits = units.some((u) => {
    if (langFilter !== "ALL" && u.language !== langFilter) return false;
    const st = state.unitStates[u.id] ?? "locked";
    return st !== "locked";
  });
  const [savedModeLang, setSavedModeLang] = useState<LanguageFilter>(langFilter);
  if (savedModeLang !== langFilter) {
    setSavedModeLang(langFilter);
    if (savedMode) setSavedMode(false);
  }
  if (savedMode && visibleSavedItems.length === 0) {
    setSavedMode(false);
  }
  const effectiveSavedMode = savedMode && visibleSavedItems.length > 0;
  const streamStructureKey = useMemo(
    () =>
      JSON.stringify({
        langFilter,
        focusUnitId: focusUnitId ?? null,
        canSpeak,
        canListen,
        aiAllowed,
        unitStates: state.unitStates,
        defiUnlocked: state.settings.defiUnlockedLessons ?? null,
        defiSprint: state.settings.defiSprintLessons ?? null,
        defiVocabPrep: state.settings.defiVocabPrepLessons ?? null,
        todayKey,
      }),
    [
      langFilter,
      focusUnitId,
      canSpeak,
      canListen,
      aiAllowed,
      state.unitStates,
      state.settings.defiUnlockedLessons,
      state.settings.defiSprintLessons,
      state.settings.defiVocabPrepLessons,
      todayKey,
    ]
  );
  const [sessionQueueOrder, setSessionQueueOrder] = useState<{
    key: string;
    ids: string[];
  }>({ key: "", ids: [] });
  const captureSessionQueueOrder = useCallback(() => {
    if (studyQueue.length === 0) return;
    setSessionQueueOrder((prev) => {
      if (prev.key === streamStructureKey && prev.ids.length > 0) {
        return prev;
      }
      return { key: streamStructureKey, ids: studyQueue.map((item) => item.id) };
    });
  }, [streamStructureKey, studyQueue]);

  const unfilteredRegularQueue = useMemo(() => {
    return sessionQueueOrder.key !== streamStructureKey || sessionQueueOrder.ids.length === 0
      ? studyQueue
      : stabilizeStudyQueueOrder(studyQueue, sessionQueueOrder.ids);
  }, [studyQueue, sessionQueueOrder, streamStructureKey]);
  const {
    visibleItems: visibleUnfilteredRegularQueue,
    heldDraftItems: heldDraftUnfilteredRegularItems,
  } = useMemo(
    () =>
      partitionOfflineHeldDrafts({
        items: unfilteredRegularQueue,
        drafts: offlineDrafts,
        isOnline,
        parkedDraftIds,
        activePinnedItemId: persistedStreamPinnedId,
      }),
    [unfilteredRegularQueue, offlineDrafts, isOnline, parkedDraftIds, persistedStreamPinnedId]
  );
  const {
    visibleItems: visibleWaitingLearnAheadQueue,
    heldDraftItems: heldDraftLearnAheadItems,
  } = useMemo(
    () =>
      partitionOfflineHeldDrafts({
        items: waitingLearnAheadQueue,
        drafts: offlineDrafts,
        isOnline,
        parkedDraftIds,
        activePinnedItemId: persistedStreamPinnedId,
      }),
    [waitingLearnAheadQueue, offlineDrafts, isOnline, parkedDraftIds, persistedStreamPinnedId]
  );
  const regularQueue = useMemo(() => {
    if (activeQuickMode) {
      return prioritizeStreamQueueWithLearnAhead(
        visibleUnfilteredRegularQueue,
        visibleWaitingLearnAheadQueue,
        "quick"
      );
    }
    if (activeOnlineFirst) {
      return prioritizeStreamQueueWithLearnAhead(
        visibleUnfilteredRegularQueue,
        visibleWaitingLearnAheadQueue,
        "online"
      );
    }
    if (activeWriteFirst) {
      return prioritizeStreamQueueWithLearnAhead(
        visibleUnfilteredRegularQueue,
        visibleWaitingLearnAheadQueue,
        "write"
      );
    }
    return visibleUnfilteredRegularQueue;
  }, [
    activeOnlineFirst,
    activeQuickMode,
    activeWriteFirst,
    visibleUnfilteredRegularQueue,
    visibleWaitingLearnAheadQueue,
  ]);
  const heldDraftRegularItems = useMemo(
    () => [...heldDraftUnfilteredRegularItems, ...heldDraftLearnAheadItems],
    [heldDraftLearnAheadItems, heldDraftUnfilteredRegularItems]
  );
  const heldDraftCount = heldDraftRegularItems.length + heldDraftSavedItems.length;
  const activeQueue = effectiveSavedMode ? visibleSavedItems : regularQueue;
  const queuePhaseCounts = useMemo(() => {
    let due = 0;
    let newCards = 0;
    const regularIds = new Set<string>();
    for (const item of regularQueue) {
      regularIds.add(item.id);
      const rev = Object.hasOwn(state.reviewStates, item.id)
        ? state.reviewStates[item.id]
        : undefined;
      if (isNewStudyItem(rev)) {
        newCards += 1;
      } else {
        due += 1;
      }
    }
    if (regularQueue.length > 0) {
      for (const item of visibleWaitingLearnAheadQueue) {
        if (!regularIds.has(item.id)) {
          due += 1;
        }
      }
    }
    return { due, newCards, total: due + newCards };
  }, [regularQueue, visibleWaitingLearnAheadQueue, state.reviewStates]);

  const quickModeRemainingCount = useMemo(() => {
    if (effectiveSavedMode) {
      return visibleSavedItems.filter((item) =>
        isQuickFirstCardType(item.exerciseType)
      ).length;
    }
    return countStreamStudyModeRemaining(
      regularQueue,
      visibleWaitingLearnAheadQueue,
      "quick"
    );
  }, [
    visibleSavedItems,
    effectiveSavedMode,
    regularQueue,
    visibleWaitingLearnAheadQueue,
  ]);

  const onlineModeRemainingCount = useMemo(() => {
    if (effectiveSavedMode) {
      return visibleSavedItems.filter((item) =>
        isOnlineFirstCardType(item.exerciseType)
      ).length;
    }
    return countStreamStudyModeRemaining(
      regularQueue,
      visibleWaitingLearnAheadQueue,
      "online"
    );
  }, [
    visibleSavedItems,
    effectiveSavedMode,
    regularQueue,
    visibleWaitingLearnAheadQueue,
  ]);

  const writeModeRemainingCount = useMemo(() => {
    if (effectiveSavedMode) {
      return visibleSavedItems.filter((item) =>
        isWriteFirstCardType(item.exerciseType)
      ).length;
    }
    return countStreamStudyModeRemaining(
      regularQueue,
      visibleWaitingLearnAheadQueue,
      "write"
    );
  }, [
    visibleSavedItems,
    effectiveSavedMode,
    regularQueue,
    visibleWaitingLearnAheadQueue,
  ]);

  const activeModeRemainingCount = useMemo(() => {
    if (effectiveSavedMode) return null;
    if (activeStudyMode === "quick") return quickModeRemainingCount;
    if (activeStudyMode === "online") return onlineModeRemainingCount;
    if (activeStudyMode === "write") return writeModeRemainingCount;
    return null;
  }, [
    activeStudyMode,
    effectiveSavedMode,
    onlineModeRemainingCount,
    quickModeRemainingCount,
    writeModeRemainingCount,
  ]);

  const menuTotalRemainingCount = effectiveSavedMode
    ? visibleSavedItems.length
    : queuePhaseCounts.total;
  const quickModeAvailability = getPriorityStudyModeAvailability(
    quickModeRemainingCount,
    menuTotalRemainingCount
  );
  const onlineModeAvailability = getPriorityStudyModeAvailability(
    onlineModeRemainingCount,
    menuTotalRemainingCount
  );
  const writeModeAvailability = getPriorityStudyModeAvailability(
    writeModeRemainingCount,
    menuTotalRemainingCount
  );

  const studiedBkbKanji = useMemo(
    () => getStudiedBkbKanjiSet(state.unitStates, allItems),
    [state.unitStates, allItems]
  );
  const masteredWords = useMemo(
    () => getMasteredJapaneseWords(state.reviewStates, allItems, studiedBkbKanji),
    [state.reviewStates, allItems, studiedBkbKanji]
  );
  const studyCardStorageKey = effectiveSavedMode
    ? savedCardStorageKey
    : streamCardStorageKey;

  const persistedPinnedId = state.settings.pinnedStudyCards?.[studyCardStorageKey] ?? null;
  const persistedNextPinnedId =
    state.settings.pinnedStudyCards?.[`${studyCardStorageKey}#2`] ?? null;
  const effectivePinnedId =
    dismissedPin &&
    dismissedPin.slot === studyCardStorageKey &&
    dismissedPin.id === persistedPinnedId
      ? null
      : persistedPinnedId;
  const effectiveNextPinnedId =
    persistedNextPinnedId &&
    persistedNextPinnedId !== effectivePinnedId &&
    !(
      dismissedPin &&
      dismissedPin.slot === studyCardStorageKey &&
      (dismissedPin.id === persistedNextPinnedId ||
        dismissedPin.nextId === persistedNextPinnedId)
    )
      ? persistedNextPinnedId
      : null;

  const activePriorityMode: PriorityStudyMode | null = activeQuickMode
    ? "quick"
    : activeOnlineFirst
      ? "online"
      : activeWriteFirst
        ? "write"
        : null;

  const returningDraftIds = useMemo(() => {
    if (!isOnline) return null;
    const ids = new Set<string>();
    for (const item of activeQueue) {
      if (
        isAiOnlyExerciseType(item.exerciseType) &&
        Object.hasOwn(offlineDrafts, item.id) &&
        !parkedDraftIds.has(item.id)
      ) {
        ids.add(item.id);
      }
    }
    return ids.size > 0 ? ids : null;
  }, [activeQueue, isOnline, offlineDrafts, parkedDraftIds]);

  const activeIndex = useMemo(
    () =>
      resolveActiveQueueIndex({
        activeQueue,
        cursor,
        pendingUndoItemId:
          pendingUndoItemId && pendingUndoItemId.slot === studyCardStorageKey
            ? pendingUndoItemId.id
            : null,
        effectivePinnedId,
        effectiveNextPinnedId,
        returningDraftIds,
        priorityMode: activePriorityMode,
      }),
    [
      activePriorityMode,
      activeQueue,
      cursor,
      effectiveNextPinnedId,
      effectivePinnedId,
      pendingUndoItemId,
      returningDraftIds,
      studyCardStorageKey,
    ]
  );
  const rawCurrentItem = activeQueue.length > 0 ? activeQueue[activeIndex] : null;
  const nextCardItemId = useMemo(
    () =>
      resolveNextStudyCardId({
        activeQueue,
        activeIndex,
        effectiveNextPinnedId,
        returningDraftIds,
        priorityMode: activePriorityMode,
      }),
    [activeIndex, activePriorityMode, activeQueue, effectiveNextPinnedId, returningDraftIds]
  );
  const liveVariantSlot = useMemo(
    () =>
      rawCurrentItem
        ? getActiveExerciseVariantSlot(rawCurrentItem, state.reviewStates[rawCurrentItem.id])
        : 0,
    [rawCurrentItem, state.reviewStates]
  );
  const liveResolvedItem = useMemo(
    () =>
      rawCurrentItem
        ? resolveExerciseVariant(rawCurrentItem, state.reviewStates[rawCurrentItem.id])
        : null,
    [rawCurrentItem, state.reviewStates]
  );
  const currentItem =
    pendingAdvance?.frozenItem && pendingAdvance.frozenItem.id === rawCurrentItem?.id
      ? pendingAdvance.frozenItem
      : liveResolvedItem;
  const liveCounterClozeStep = useMemo(() => {
    if (!currentItem || !isCounterClozeItem(currentItem.id)) return null;
    const progress = resolveCounterClozeProgress(
      currentItem.id,
      state.reviewStates[currentItem.id]
    );
    return getCounterClozeStep(currentItem.id, progress.stepIndex, progress.cycleCount);
    // Re-read progress whenever cardStep or synced reviewState advances
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentItem?.id, cardStep, state.reviewStates]);
  const effectiveVariantSlot =
    pendingAdvance?.frozenItem && pendingAdvance.frozenItem.id === rawCurrentItem?.id
      ? (pendingAdvance.frozenVariantSlot ?? liveVariantSlot)
      : liveVariantSlot;
  const counterClozeStep =
    pendingAdvance?.frozenItem && pendingAdvance.frozenItem.id === currentItem?.id
      ? (pendingAdvance.frozenCounterStep ?? null)
      : liveCounterClozeStep;
  const isCounterCloze = Boolean(counterClozeStep);
  const currentPromptKey = currentItem
    ? `${currentItem.id}:${effectiveVariantSlot}:${counterClozeStep ? `${counterClozeStep.stepNumber}:${counterClozeStep.num}` : ""}`
    : null;
  const focusUnit = focusUnitId ? unitMap.get(focusUnitId) : null;

  useEffect(() => {
    if (!hydrated || !currentItem) return;
    if ((!cloudSyncReady || !aiStatusLoaded || awaitingKoreaderCards) && !hasNavigated) return;
    if (persistedPinnedId === currentItem.id && persistedNextPinnedId === nextCardItemId) return;
    setPinnedStudyCard(studyCardStorageKey, currentItem.id, nextCardItemId);
  }, [
    aiStatusLoaded,
    awaitingKoreaderCards,
    cloudSyncReady,
    currentItem,
    hasNavigated,
    hydrated,
    nextCardItemId,
    persistedNextPinnedId,
    persistedPinnedId,
    setPinnedStudyCard,
    studyCardStorageKey,
  ]);

  // Fetch optional private Supabase Storage Kaiwa MP3 when focusing an MNN lesson
  useEffect(() => {
    let cancelled = false;
    if (!focusUnitId || !focusUnitId.startsWith("mnn-")) {
      queueMicrotask(() => {
        if (!cancelled) setKaiwaAudio(null);
      });
      return () => {
        cancelled = true;
      };
    }
    void getLessonKaiwaAudioUrl(focusUnitId)
      .then((url) => {
        if (cancelled) return;
        setKaiwaAudio(url ? { unitId: focusUnitId, url } : null);
      })
      .catch(() => {
        if (!cancelled) setKaiwaAudio(null);
      });
    return () => {
      cancelled = true;
    };
  }, [cloudUser?.id, focusUnitId, getLessonKaiwaAudioUrl]);

  const currentOverrides =
    currentItem && Object.hasOwn(state.reviewStates, currentItem.id)
      ? state.reviewStates[currentItem.id]?.customOverrides
      : undefined;
  const currentOverrideFront = currentOverrides?.front?.trim();
  const currentOverrideMeaning = resolveCustomOverrideMeaning(currentOverrides, locale);

  // Lazily translate legacy English Class Notes (doc-*) cards to PT-BR and backfill
  // missing sibling-locale translations (PT -> EN or EN -> PT) on manual custom overrides
  // (e.g. if edited offline or created before bilingual overrides existed).
  const attemptedTranslateKeysRef = useRef<Set<string>>(new Set());
  useEffect(() => {
    if (!currentItem || !aiAllowed) return;
    if (typeof navigator !== "undefined" && navigator.onLine === false) return;

    const koreaderMeta = isKoreaderStudyItem(currentItem) ? currentItem.koreaderMeta : undefined;
    const isNonCoreKoreader = Boolean(
      koreaderMeta && koreaderCardMatchesCoreLanguage(koreaderMeta.bcp47) === null
    );
    const rawDocItem = currentItem.id.startsWith("doc-")
      ? state.extraItems.find((candidate) => candidate.id === currentItem.id)
      : undefined;
    const targetItem = rawDocItem ?? currentItem;

    const { translateItem } = needsPtCardTranslation({
      item: targetItem,
      locale,
      isNonCoreKoreader,
    });
    const pendingOverride = getPendingOverrideTranslation({
      overrides: currentOverrides,
      locale,
      isNonCoreKoreader,
    });

    if (!translateItem && !pendingOverride) return;

    const vocabPayload =
      targetItem.exerciseType === "vocab" || targetItem.exerciseType === "kanji_read"
        ? (targetItem.payload as Partial<VocabPayload>)
        : undefined;
    const buildContextHint = () =>
      vocabPayload
        ? {
            ...(currentOverrideFront || vocabPayload.word
              ? { word: currentOverrideFront || vocabPayload.word }
              : {}),
            ...(vocabPayload.reading ? { reading: vocabPayload.reading } : {}),
            ...(vocabPayload.exampleSentence
              ? { exampleSentence: vocabPayload.exampleSentence }
              : {}),
            ...(vocabPayload.meaning ? { builtInMeaning: vocabPayload.meaning } : {}),
          }
        : undefined;

    const dispatchTranslation = (opts: {
      includeItem: boolean;
      override?: { sourceText: string; targetLocale: "en" | "pt" };
    }) => {
      const targetLocale = opts.override?.targetLocale ?? "pt";
      const overrideKey = opts.override
        ? buildOverrideTranslationKey(targetItem.id, targetLocale, opts.override.sourceText)
        : null;
      const attemptKey = `${targetItem.id}::${targetLocale}::${opts.includeItem ? "item" : ""}::${opts.override?.sourceText ?? ""}`;
      if (attemptedTranslateKeysRef.current.has(attemptKey)) return;
      if (overrideKey && !claimOverrideTranslationKey(overrideKey)) {
        if (!opts.includeItem) return;
        opts = { includeItem: true };
      }
      attemptedTranslateKeysRef.current.add(attemptKey);

      const claimedOverrideKey = opts.override ? overrideKey : null;
      const contextHint = !opts.includeItem && opts.override ? buildContextHint() : undefined;

      void fetch("/api/ai/translate-card", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          uiLocale: locale,
          targetLocale,
          language: targetItem.language,
          ...(opts.includeItem ? { item: targetItem } : {}),
          ...(contextHint ? { contextHint } : {}),
          ...(opts.override ? { customOverrideMeaning: opts.override.sourceText } : {}),
        }),
      })
        .then(async (res) => {
          if (!res.ok) return;
          const data = (await res.json().catch(() => null)) as {
            translatedItem?: StudyItem;
            translatedOverrideMeaning?: string;
            targetLocale?: "en" | "pt";
          } | null;
          if (!data) return;
          if (!data.translatedItem && !data.translatedOverrideMeaning) return;
          applyAutoTranslatedCard({
            itemId: targetItem.id,
            ...(data.translatedItem ? { translatedItem: data.translatedItem } : {}),
            ...(data.translatedOverrideMeaning && opts.override
              ? {
                  expectedOverrideMeaning: opts.override.sourceText,
                  translatedOverrideMeaning: data.translatedOverrideMeaning,
                  targetLocale: data.targetLocale ?? opts.override.targetLocale,
                }
              : {}),
          });
        })
        .catch(() => {
          // Silent best-effort: keep original text if offline or transient error.
        })
        .finally(() => {
          if (claimedOverrideKey) releaseOverrideTranslationKey(claimedOverrideKey);
        });
    };

    if (translateItem && pendingOverride && pendingOverride.targetLocale === "pt") {
      dispatchTranslation({ includeItem: true, override: pendingOverride });
    } else {
      if (translateItem) {
        dispatchTranslation({ includeItem: true });
      }
      if (pendingOverride) {
        dispatchTranslation({ includeItem: false, override: pendingOverride });
      }
    }
  }, [
    currentItem,
    currentOverrideFront,
    currentOverrides,
    locale,
    aiAllowed,
    state.extraItems,
    applyAutoTranslatedCard,
  ]);

  // Keep global Ask drawer aware of the current Study card (without spoiling unrevealed answers unless asked)
  const revealedUserAnswer = revealed ? textInput.trim() : "";
  useEffect(() => {
    if (!currentItem) {
      setPageContext(null);
      return;
    }
    const unit = unitMap.get(currentItem.unitId);
    const koreaderMeta = isKoreaderStudyItem(currentItem) ? currentItem.koreaderMeta : undefined;
    const koreaderCoreLang = koreaderMeta
      ? koreaderCardMatchesCoreLanguage(koreaderMeta.bcp47)
      : null;
    const isNonCoreKoreader = Boolean(koreaderMeta && koreaderCoreLang === null);
    const isPt = locale === "pt";
    const isReaderVocab = isReaderVocabStudyItem(currentItem);
    const readerVocabLabel = `${currentItem.language} ${isPt ? "Externo" : "External"}`;
    const unitCode = koreaderMeta
      ? `${koreaderMeta.bcp47.toUpperCase()} Kindle`
      : isReaderVocab
        ? readerVocabLabel
        : (unit?.code ?? currentItem.unitId);
    const rawPayload = currentItem.payload as unknown as Record<string, unknown>;
    let effectiveExerciseType = currentItem.exerciseType;
    let effectiveCardPayload: Record<string, unknown> = rawPayload;

    if (isCounterCloze && counterClozeStep) {
      effectiveExerciseType = "cloze";
      effectiveCardPayload = {
        ...rawPayload,
        before: counterClozeStep.before,
        after: counterClozeStep.after,
        num: counterClozeStep.num,
        cue: isPt ? counterClozeStep.hintPt : counterClozeStep.hintEn,
        answerDisplay: `${counterClozeStep.displayKanji} (${counterClozeStep.reading})`,
        acceptedAnswers: counterClozeStep.acceptedAnswers,
      };
    } else if (
      (currentItem.exerciseType === "vocab" || currentItem.exerciseType === "kanji_read") &&
      rawPayload &&
      typeof rawPayload === "object"
    ) {
      const baseWord = typeof rawPayload.word === "string" ? rawPayload.word : "";
      const baseMeaning =
        koreaderMeta?.nativeDefinition?.trim() ||
        (typeof rawPayload.meaning === "string" ? rawPayload.meaning : "");
      const frontChanged = Boolean(
        currentOverrideFront && currentOverrideFront !== baseWord.trim()
      );
      effectiveCardPayload = {
        ...rawPayload,
        word: currentOverrideFront || baseWord,
        meaning: currentOverrideMeaning || baseMeaning,
        ...(frontChanged ? { reading: "", kanjiRuby: undefined } : {}),
      };
    }

    const rawDefaultHint =
      typeof effectiveCardPayload?.askHint === "string" && effectiveCardPayload.askHint.trim()
        ? effectiveCardPayload.askHint
        : undefined;
    // Reader-saved cards store an English "Saved from reading: <title>" hint.
    const defaultHint =
      rawDefaultHint && isPt
        ? rawDefaultHint.replace(/^Saved from reading:\s*/i, "Salvo da leitura: ")
        : rawDefaultHint;
    const shortHead =
      typeof effectiveCardPayload?.word === "string" && effectiveCardPayload.word.trim()
        ? effectiveCardPayload.word
        : typeof effectiveCardPayload?.targetKanji === "string" &&
            effectiveCardPayload.targetKanji.trim()
          ? effectiveCardPayload.targetKanji
          : t.exerciseTypes[effectiveExerciseType];
    const baseRevealNote = revealed
      ? "Card is already revealed. Explain freely. If learnerEvaluation is present, align with the exact correctedSentence and graderFeedback shown on screen (noting when the card's stored sampleAnswer uses a different valid phrasing)."
      : "Card is NOT revealed yet. Answer only what the learner asked (for example, the meaning of a word). Do NOT volunteer hints on how to solve the card unless the learner asks for a hint, and never spoil the answer unless the learner explicitly asks for it.";
    const instructionNote = isNonCoreKoreader
      ? `${baseRevealNote} This is a Kindle vocabulary card in language '${koreaderMeta!.bcp47}'. Explain it in the context of that language and do NOT translate it into French or Japanese unless the learner explicitly asks.`
      : baseRevealNote;
    const combinedGraderFeedback = evalResult
      ? [evalResult.mistakeHint, evalResult.feedback].filter(Boolean).join(" ")
      : "";
    const learnerEvaluation =
      revealed && (revealedUserAnswer || evalResult)
        ? {
            ...(revealedUserAnswer ? { userAnswer: revealedUserAnswer } : {}),
            ...(evalResult
              ? {
                  passed: evalResult.passed,
                  ...(evalResult.modelAnswer ? { correctedSentence: evalResult.modelAnswer } : {}),
                  ...(combinedGraderFeedback ? { graderFeedback: combinedGraderFeedback } : {}),
                }
              : {}),
          }
        : undefined;
    setPageContext({
      label: `${t.nav.study}: ${unitCode} (${shortHead})`,
      threadKey: getStudyThreadKey(currentItem.id, effectiveVariantSlot),
      contextText: JSON.stringify({
        unit: koreaderMeta
          ? `${koreaderMeta.bcp47.toUpperCase()} Kindle${koreaderMeta.book ? ` (${koreaderMeta.book})` : ""}`
          : isReaderVocab
            ? readerVocabLabel
            : unit
              ? `${unit.code}: ${unit.title}`
              : currentItem.unitId,
        ...(koreaderMeta ? { cardLanguage: koreaderMeta.bcp47 } : {}),
        exerciseType: effectiveExerciseType,
        revealed,
        instructionNote,
        card: effectiveCardPayload,
        ...(learnerEvaluation ? { learnerEvaluation } : {}),
      }),
      language: isNonCoreKoreader ? "ALL" : currentItem.language,
      defaultHint,
      quickPrompts: isPt
        ? revealed
          ? ["Explique este cartão", "Me dê outros exemplos"]
          : ["Me dê uma dica sem revelar a resposta", "Explique o padrão gramatical", "Como usar em outra frase?"]
        : revealed
          ? ["Explain this card", "Give me other examples"]
          : ["Give me a hint without spoiling it", "Explain the grammar pattern", "How is this used in context?"],
    });
    return () => setPageContext(null);
  }, [
    counterClozeStep,
    currentItem,
    currentOverrideFront,
    currentOverrideMeaning,
    effectiveVariantSlot,
    evalResult,
    isCounterCloze,
    locale,
    revealed,
    revealedUserAnswer,
    setPageContext,
    t.exerciseTypes,
    t.nav.study,
    unitMap,
  ]);

  const evalAbortRef = useRef<AbortController | null>(null);
  const romajiCaretRafRef = useRef<number | null>(null);
  const cancelRomajiCaretRaf = useCallback(() => {
    if (romajiCaretRafRef.current !== null) {
      cancelAnimationFrame(romajiCaretRafRef.current);
      romajiCaretRafRef.current = null;
    }
  }, []);
  useLayoutEffect(() => {
    return () => {
      evalAbortRef.current?.abort();
      evalAbortRef.current = null;
      cancelRomajiCaretRaf();
    };
  }, [cancelRomajiCaretRaf, currentPromptKey, cardStep]);

  const clearAnswerLimitWarning = answerLimitWarning.clear;
  const resetLocalCard = useCallback(() => {
    evalAbortRef.current?.abort();
    evalAbortRef.current = null;
    cancelRomajiCaretRaf();
    stopAllAudio();
    setEvaluating(false);
    setRevealed(false);
    setContextPeeked(false);
    setSelectedNuance(null);
    setTextInput("");
    setEvalResult(null);
    setEvalError(null);
    setParticleHint(null);
    setShownFurigana({});
    setCardMenuOpen(false);
    setEditModalOpen(false);
    clearAnswerLimitWarning();
  }, [cancelRomajiCaretRaf, clearAnswerLimitWarning]);

  const prevCloudUserIdRef = useRef<string | null>(cloudUser?.id ?? null);
  useEffect(() => {
    const nextUserId = cloudUser?.id ?? null;
    if (prevCloudUserIdRef.current === nextUserId) return;
    prevCloudUserIdRef.current = nextUserId;
    evalAbortRef.current?.abort();
    evalAbortRef.current = null;
    autoExitedPriorityModeRef.current = null;
    cancelRomajiCaretRaf();
    stopAllAudio();
    let cancelled = false;
    queueMicrotask(() => {
      if (cancelled) return;
      setLastDeletedUndo(null);
      setLastSkippedUndo(null);
      setLastSavedActionUndo(null);
      setLastSavedUndoId(null);
      setPendingUndoItemId(null);
      setDismissedPin(null);
      setPendingAdvance(null);
      setToastMsg(null);
      setKaiwaAudio(null);
      setSessionQueueOrder({ key: "", ids: [] });
      setSavedMode(false);
      setCursor(0);
      setHasNavigated(false);
      setCardStep((s) => s + 1);
      resetLocalCard();
    });
    return () => {
      cancelled = true;
    };
  }, [cancelRomajiCaretRaf, cloudUser?.id, resetLocalCard]);

  const advance = useCallback(
    (incrementCursor: boolean) => {
      setHasNavigated(true);
      setCardStep((s) => s + 1);
      setPendingUndoItemId(null);
      if (currentItem) {
        setDismissedPin({ slot: studyCardStorageKey, id: currentItem.id });
      }
      resetLocalCard();
      if (incrementCursor) {
        setCursor(activeQueue.length > 0 ? (activeIndex + 1) % activeQueue.length : 0);
      } else {
        setCursor(activeIndex);
      }
    },
    [activeIndex, currentItem, resetLocalCard, studyCardStorageKey, activeQueue.length]
  );

  const handleSelectStudyMode = useCallback(
    (nextMode: "normal" | "quick" | "online" | "write") => {
      setStudyModeMenuOpen(false);
      if (nextMode === "write" && !writeFirstAvailable) return;
      if (nextMode === activeStudyMode) return;
      if (nextMode === "quick" && quickModeAvailability !== "available") return;
      if (nextMode === "online" && onlineModeAvailability !== "available") return;
      if (nextMode === "write" && writeModeAvailability !== "available") return;

      autoExitedPriorityModeRef.current = null;

      const baseSlot = effectiveSavedMode
        ? baseSavedCardStorageKey
        : baseStreamCardStorageKey;
      const nextSlot = getStudyModePinnedSlotKey(baseSlot, nextMode);

      if (activeStudyMode === "normal" && currentItem) {
        setPinnedStudyCard(baseSlot, currentItem.id, nextCardItemId);
      }

      setQuickMode(nextMode === "quick");
      setOnlineFirstMode(nextMode === "online");
      setWriteFirstMode(nextMode === "write");
      if (pendingAdvance) return;

      const candidatePool = effectiveSavedMode
        ? visibleSavedItems
        : visibleUnfilteredRegularQueue.length > 0
          ? [...visibleUnfilteredRegularQueue, ...visibleWaitingLearnAheadQueue]
          : visibleUnfilteredRegularQueue;
      const hasAnyQuickFirstCandidate =
        nextMode === "quick" &&
        candidatePool.some((item) => isQuickFirstCardType(item.exerciseType));
      const currentNotQuickForQuickFirst =
        nextMode === "quick" &&
        hasAnyQuickFirstCandidate &&
        Boolean(currentItem && !isQuickFirstCardType(currentItem.exerciseType));
      const hasAnyOnlineFirstCandidate =
        nextMode === "online" &&
        candidatePool.some((item) => isOnlineFirstCardType(item.exerciseType));
      const currentNotOnlineForOnlineFirst =
        nextMode === "online" &&
        hasAnyOnlineFirstCandidate &&
        Boolean(currentItem && !isOnlineFirstCardType(currentItem.exerciseType));
      const hasAnyWriteFirstCandidate =
        nextMode === "write" &&
        candidatePool.some((item) => isWriteFirstCardType(item.exerciseType));
      const currentNotWriteForWriteFirst =
        nextMode === "write" &&
        hasAnyWriteFirstCandidate &&
        Boolean(currentItem && !isWriteFirstCardType(currentItem.exerciseType));

      if (
        nextMode !== "normal" &&
        currentItem &&
        !currentNotQuickForQuickFirst &&
        !currentNotOnlineForOnlineFirst &&
        !currentNotWriteForWriteFirst
      ) {
        setPinnedStudyCard(nextSlot, currentItem.id);
        setDismissedPin(null);
        return;
      }

      const targetPinnedId = state.settings.pinnedStudyCards?.[nextSlot] ?? null;
      if (nextMode === "normal" && currentItem && targetPinnedId === currentItem.id) {
        setDismissedPin(null);
        return;
      }

      stopAllAudio();
      setToastMsg(null);
      setPendingUndoItemId(null);
      setDismissedPin(null);
      setCursor(0);
      setCardStep((s) => s + 1);
      resetLocalCard();
    },
    [
      activeStudyMode,
      baseSavedCardStorageKey,
      baseStreamCardStorageKey,
      currentItem,
      effectiveSavedMode,
      nextCardItemId,
      onlineModeAvailability,
      pendingAdvance,
      quickModeAvailability,
      resetLocalCard,
      setOnlineFirstMode,
      setPinnedStudyCard,
      setQuickMode,
      setWriteFirstMode,
      state.settings.pinnedStudyCards,
      visibleSavedItems,
      visibleUnfilteredRegularQueue,
      visibleWaitingLearnAheadQueue,
      writeFirstAvailable,
      writeModeAvailability,
    ]
  );

  useEffect(() => {
    if (
      !shouldAutoExitPriorityStudyMode({
        hydrated: hydrated && cloudSyncReady && aiStatusLoaded && !awaitingKoreaderCards,
        effectiveSavedMode,
        pendingAdvance: Boolean(pendingAdvance),
        activeStudyMode,
        activeModeRemainingCount,
        totalRemainingCount: queuePhaseCounts.total,
      })
    ) {
      return;
    }
    const latestUndoItemId =
      activeDeletedUndo?.itemId ??
      activeSavedActionUndo?.itemId ??
      activeSkippedUndo?.itemId ??
      lastRepUndo?.itemId ??
      null;
    autoExitedPriorityModeRef.current =
      latestUndoItemId && activeStudyMode !== "normal" && activeModeRemainingCount === 0
        ? { mode: activeStudyMode, itemId: latestUndoItemId }
        : null;
    if (activeStudyMode === "quick") {
      setQuickMode(false);
    } else if (activeStudyMode === "online") {
      setOnlineFirstMode(false);
    } else if (activeStudyMode === "write") {
      setWriteFirstMode(false);
    }
  }, [
    activeDeletedUndo?.itemId,
    activeModeRemainingCount,
    activeSavedActionUndo?.itemId,
    activeSkippedUndo?.itemId,
    activeStudyMode,
    aiStatusLoaded,
    awaitingKoreaderCards,
    cloudSyncReady,
    effectiveSavedMode,
    hydrated,
    lastRepUndo?.itemId,
    pendingAdvance,
    queuePhaseCounts.total,
    setOnlineFirstMode,
    setQuickMode,
    setWriteFirstMode,
  ]);

  useEffect(() => {
    if (!pendingAdvance) return;
    const timer = setTimeout(() => {
      setToastMsg(null);
      setPendingAdvance(null);
      advance(pendingAdvance.incrementCursor);
    }, 650);
    return () => clearTimeout(timer);
  }, [advance, pendingAdvance]);

  useEffect(() => {
    if (!toastMsg || pendingAdvance) return;
    const timer = setTimeout(() => {
      setToastMsg(null);
    }, 2400);
    return () => clearTimeout(timer);
  }, [pendingAdvance, toastMsg]);

  const currentItemId = currentItem?.id ?? null;
  const [trackedPromptKey, setTrackedPromptKey] = useState<string | null>(currentPromptKey);
  if (trackedPromptKey !== currentPromptKey) {
    setTrackedPromptKey(currentPromptKey);
    if (pendingAdvance) {
      setPendingAdvance(null);
      setToastMsg(null);
    }
    setEvaluating(false);
    setRevealed(false);
    setContextPeeked(false);
    setSelectedNuance(null);
    setTextInput("");
    setEvalResult(null);
    setEvalError(null);
    setParticleHint(null);
    setShownFurigana({});
    setCardMenuOpen(false);
    setEditModalOpen(false);
  }

  const matchedOfflineDraft =
    currentItem &&
    isAiOnlyExerciseType(currentItem.exerciseType) &&
    Object.hasOwn(offlineDrafts, currentItem.id)
      ? (() => {
          const entry = offlineDrafts[currentItem.id];
          if (!entry) return null;
          if (entry.variantSlot !== undefined && entry.variantSlot !== effectiveVariantSlot) {
            return null;
          }
          return entry;
        })()
      : null;
  const activeOfflineDraftText = matchedOfflineDraft?.text ?? "";

  const prevPromptRef = useRef<{ itemId: string | null; promptKey: string | null }>({
    itemId: currentItemId,
    promptKey: currentPromptKey,
  });
  useEffect(() => {
    const prev = prevPromptRef.current;
    const promptChanged = prev.promptKey !== currentPromptKey;
    const sameItemVariantChanged =
      promptChanged && prev.itemId !== null && prev.itemId === currentItemId;
    prevPromptRef.current = { itemId: currentItemId, promptKey: currentPromptKey };
    if (sameItemVariantChanged && currentItem) {
      clearStudyInputDraft(currentItem.id);
    }
    const savedDraft =
      currentItem && isTypedInputCard(currentItem) && !sameItemVariantChanged
        ? readStudyInputDraft(currentPromptKey) || activeOfflineDraftText
        : "";
    if (!promptChanged && !savedDraft) return;
    if (promptChanged) {
      evalAbortRef.current?.abort();
      evalAbortRef.current = null;
      cancelRomajiCaretRaf();
      lastVocabAutoPlayedRef.current = null;
      stopAllAudio();
    }
    let cancelled = false;
    queueMicrotask(() => {
      if (cancelled) return;
      if (promptChanged) {
        clearAnswerLimitWarning();
        if (savedDraft) {
          setTextInput(savedDraft);
        }
      } else if (savedDraft) {
        setTextInput((prevText) => (prevText === "" ? savedDraft : prevText));
      }
    });
    return () => {
      cancelled = true;
    };
  }, [
    activeOfflineDraftText,
    cancelRomajiCaretRaf,
    cardStep,
    clearAnswerLimitWarning,
    currentItem,
    currentItemId,
    currentPromptKey,
  ]);

  const clearOfflineDraftForItem = useCallback((itemId: string) => {
    setOfflineDrafts((prev) => removeOfflineAiDraft(prev, itemId));
    setParkedDraftIds((prev) => {
      if (!prev.has(itemId)) return prev;
      const next = new Set(prev);
      next.delete(itemId);
      return next;
    });
  }, []);

  const currentReviewState =
    currentItem && Object.hasOwn(state.reviewStates, currentItem.id)
      ? state.reviewStates[currentItem.id]
      : undefined;

  const handleGrade = useCallback(
    (isRight: boolean, customMsg?: string, mistakeTags?: string[]) => {
      if (!currentItem || pendingAdvance) return;
      clearStudyInputDraft(currentItem.id);
      clearOfflineDraftForItem(currentItem.id);
      captureSessionQueueOrder();
      clearThread(getStudyThreadKey(currentItem.id, liveVariantSlot));
      setPendingUndoItemId(null);
      setLastSkippedUndo(null);
      setLastDeletedUndo(null);
      setLastSavedActionUndo(null);
      let capMaxIntervalDays: number | undefined;
      let prevCounterProgress: CounterClozeProgress | undefined;
      if (isCounterClozeItem(currentItem.id) && isRight) {
        prevCounterProgress = resolveCounterClozeProgress(currentItem.id, currentReviewState);
        const nextProgress = advanceCounterClozeProgress(currentItem.id, currentReviewState);
        if (!nextProgress.cycledOnce) {
          capMaxIntervalDays = 1;
        }
      }

      // If this completes the regular or saved stream for today, lock active skipped cards
      // in scope and freeze intraday due checks at the completion timestamp so newly due
      // cards do not reappear later today (even when saved-for-later cards remain).
      const hasSnoozedSavedAudioCurrent =
        snoozedSavedSpeakCount > 0 || snoozedSavedListenCount > 0;
      const readyToFinishStream = cloudSyncReady && aiStatusLoaded && !awaitingKoreaderCards;
      const finishingRegularToday =
        readyToFinishStream &&
        !effectiveSavedMode &&
        !focusUnitId &&
        regularQueue.length <= 1 &&
        waitingLearnAheadQueue.length === 0 &&
        heldDraftRegularItems.length === 0 &&
        !snoozedAudioPending.afterGradeCurrent &&
        !gradingLastCardBackfills;
      const finishingSavedToday =
        readyToFinishStream &&
        effectiveSavedMode &&
        !focusUnitId &&
        visibleSavedItems.length <= 1 &&
        regularQueue.length === 0 &&
        waitingLearnAheadQueue.length === 0 &&
        heldDraftCount === 0 &&
        !hasSnoozedSavedAudioCurrent &&
        !snoozedAudioPending.afterSavedGradeCurrentIds.has(currentItem.id) &&
        !gradingSavedCardBackfillIds.has(currentItem.id);
      const otherBackfillsOnGrade = effectiveSavedMode
        ? gradingSavedCardBackfillOtherIds.has(currentItem.id)
        : gradingLastCardBackfillsOther;
      const otherRegularSnoozedAfterGrade = effectiveSavedMode
        ? snoozedAudioPending.afterSavedGradeOtherIds.has(currentItem.id)
        : snoozedAudioPending.afterGradeOther;
      const otherLangHasRegularPendingAfterGrade =
        langFilter !== "ALL" &&
        (otherLanguageQueue.length > 0 || otherRegularSnoozedAfterGrade);
      const allLanguagesRegularClearAfterGrade = !otherLangHasRegularPendingAfterGrade;
      const allLanguagesClearAfterGrade =
        allLanguagesRegularClearAfterGrade && !otherLangHasSavedPending;
      const lockScope: LanguageFilter | null = finishingRegularToday
        ? allLanguagesRegularClearAfterGrade && !otherBackfillsOnGrade
          ? "ALL"
          : langFilter
        : finishingSavedToday
          ? allLanguagesClearAfterGrade && !otherBackfillsOnGrade
            ? "ALL"
            : langFilter
          : null;
      let lockedSkippedIds: string[] | undefined;
      let prevStreamLock: { prev: StudyStreamLockState | undefined } | undefined;
      if (isRight && lockScope !== null) {
        const { lockedIds, upsert: lockedUpsert } = collectLockedSkippedUpsert(lockScope);
        if (lockedIds.length > 0) {
          lockedSkippedIds = lockedIds;
          mutateSkippedStudyCards({ upsert: lockedUpsert });
        }
        prevStreamLock = lockStreamOnFinish(lockScope);
      }

      const { unitGraduated } = recordRep(currentItem, isRight, {
        ...(capMaxIntervalDays ? { capMaxIntervalDays } : {}),
        ...(prevCounterProgress ? { prevCounterProgress } : {}),
        ...(lockedSkippedIds ? { lockedSkippedIds } : {}),
        ...(prevStreamLock ? { prevStreamLock } : {}),
        ...(!isRight && mistakeTags?.length ? { mistakeTags } : {}),
      });

      if (effectiveSavedMode) {
        setLastSavedUndoId(currentItem.id);
        if (visibleSavedItems.length <= 1) {
          setSavedMode(false);
        }
      } else {
        setLastSavedUndoId(null);
      }

      // In the default stream, both Right and Wrong answers schedule the card into the future
      // (days out or 1m/10m spacing) so it leaves activeQueue immediately; only focus-lesson
      // practice keeps graded cards in activeQueue.
      const itemStaysInQueue = !effectiveSavedMode && Boolean(focusUnitId);

      const msg =
        customMsg ??
        (unitGraduated
          ? locale === "pt"
            ? `${unitGraduated} passou para a Manutenção e uma nova espécie floresceu.`
            : `${unitGraduated} graduated to Maintenance and bloomed a specimen.`
          : null);

      if (!msg) {
        advance(itemStaysInQueue);
        return;
      }

      setToastMsg(msg);
      if (itemStaysInQueue) {
        setPendingAdvance({
          incrementCursor: true,
          frozenItem: currentItem,
          frozenCounterStep: counterClozeStep,
          frozenVariantSlot: liveVariantSlot,
        });
      } else {
        advance(false);
      }
    },
    [
      advance,
      aiStatusLoaded,
      awaitingKoreaderCards,
      captureSessionQueueOrder,
      clearOfflineDraftForItem,
      clearThread,
      cloudSyncReady,
      collectLockedSkippedUpsert,
      counterClozeStep,
      currentItem,
      currentReviewState,
      effectiveSavedMode,
      focusUnitId,
      gradingLastCardBackfills,
      gradingLastCardBackfillsOther,
      gradingSavedCardBackfillIds,
      gradingSavedCardBackfillOtherIds,
      heldDraftCount,
      heldDraftRegularItems.length,
      langFilter,
      liveVariantSlot,
      locale,
      lockStreamOnFinish,
      mutateSkippedStudyCards,
      otherLangHasSavedPending,
      otherLanguageQueue.length,
      pendingAdvance,
      recordRep,
      regularQueue.length,
      snoozedAudioPending.afterGradeCurrent,
      snoozedAudioPending.afterGradeOther,
      snoozedAudioPending.afterSavedGradeCurrentIds,
      snoozedAudioPending.afterSavedGradeOtherIds,
      snoozedSavedListenCount,
      snoozedSavedSpeakCount,
      visibleSavedItems.length,
      waitingLearnAheadQueue.length,
    ]
  );

  const handleSaveOfflineDraft = useCallback(() => {
    if (!currentItem || !isAiOnlyExerciseType(currentItem.exerciseType)) return;
    const finalInput =
      currentItem.language === "JP" ? finalizeJapaneseRomaji(textInput) : textInput;
    if (!finalInput.trim()) return;
    stopAllAudio();
    evalAbortRef.current?.abort();
    evalAbortRef.current = null;
    setEvaluating(false);
    setEvalError(null);
    setCardMenuOpen(false);
    setPendingAdvance(null);
    setToastMsg(null);
    clearStudyInputDraft(currentItem.id);
    const liveToday = resolveEffectiveStudyDate(state.dailyEffort, new Date());
    setOfflineDrafts((prev) =>
      upsertOfflineAiDraft(prev, {
        itemId: currentItem.id,
        text: finalInput,
        variantSlot: liveVariantSlot,
        savedAt: new Date().toISOString(),
        studyDate: liveToday,
      })
    );
    setParkedDraftIds((prev) => {
      const next = new Set(prev);
      next.add(currentItem.id);
      return next;
    });
    if (effectiveSavedMode && visibleSavedItems.length <= 1) {
      setSavedMode(false);
    }
    advance(false);
  }, [
    advance,
    currentItem,
    effectiveSavedMode,
    liveVariantSlot,
    state.dailyEffort,
    textInput,
    visibleSavedItems.length,
  ]);

  const handleSaveCurrentForLater = useCallback(() => {
    if (!currentItem) return;
    stopAllAudio();
    clearThread(getStudyThreadKey(currentItem.id, liveVariantSlot));
    setCardMenuOpen(false);
    setPendingAdvance(null);
    setToastMsg(null);
    setLastSkippedUndo(null);
    setLastDeletedUndo(null);
    const finishingRegularToday =
      cloudSyncReady &&
      aiStatusLoaded &&
      !awaitingKoreaderCards &&
      !effectiveSavedMode &&
      !focusUnitId &&
      regularQueue.length <= 1 &&
      waitingLearnAheadQueue.length === 0 &&
      heldDraftRegularItems.length === 0 &&
      !hasRegularSnoozedCurrent;
    const lockScope: LanguageFilter | null = finishingRegularToday
      ? allLanguagesRegularClear
        ? "ALL"
        : langFilter
      : null;
    let lockedSkippedIds: string[] = [];
    let prevStreamLockUndo: { prev: StudyStreamLockState | undefined } | undefined;
    if (lockScope !== null) {
      const { lockedIds, upsert: lockedUpsert } = collectLockedSkippedUpsert(lockScope);
      lockedSkippedIds = lockedIds;
      if (lockedSkippedIds.length > 0) {
        mutateSkippedStudyCards({ upsert: lockedUpsert });
      }
      prevStreamLockUndo = lockStreamOnFinish(lockScope);
    }
    const liveToday = resolveEffectiveStudyDate(state.dailyEffort, new Date());
    setLastSavedActionUndo({
      itemId: currentItem.id,
      studyDate: liveToday,
      ...(lockedSkippedIds.length > 0 ? { lockedSkippedIds } : {}),
      ...(prevStreamLockUndo ? { prevStreamLockUndo } : {}),
    });
    saveForLater(currentItem.id);
    advance(false);
  }, [
    advance,
    aiStatusLoaded,
    allLanguagesRegularClear,
    awaitingKoreaderCards,
    clearThread,
    cloudSyncReady,
    collectLockedSkippedUpsert,
    currentItem,
    effectiveSavedMode,
    focusUnitId,
    hasRegularSnoozedCurrent,
    heldDraftRegularItems.length,
    langFilter,
    liveVariantSlot,
    lockStreamOnFinish,
    mutateSkippedStudyCards,
    regularQueue.length,
    saveForLater,
    state.dailyEffort,
    waitingLearnAheadQueue.length,
  ]);

  const handleSkipCurrent = useCallback(() => {
    if (!currentItem) return;
    stopAllAudio();
    clearOfflineDraftForItem(currentItem.id);
    clearThread(getStudyThreadKey(currentItem.id, liveVariantSlot));
    setCardMenuOpen(false);
    setPendingAdvance(null);
    setToastMsg(null);
    const skippedId = currentItem.id;
    const liveNow = new Date();
    const liveToday = resolveEffectiveStudyDate(state.dailyEffort, liveNow);
    const expiresAt = liveNow.getTime() + SKIP_SNOOZE_MS;
    const readyToFinishStream = cloudSyncReady && aiStatusLoaded && !awaitingKoreaderCards;
    const finishingRegularToday =
      readyToFinishStream &&
      !effectiveSavedMode &&
      !focusUnitId &&
      regularQueue.length <= 1 &&
      waitingLearnAheadQueue.length === 0 &&
      heldDraftRegularItems.length === 0 &&
      !hasRegularSnoozedCurrent;
    const finishingSavedToday =
      readyToFinishStream &&
      effectiveSavedMode &&
      !focusUnitId &&
      visibleSavedItems.length <= 1 &&
      regularQueue.length === 0 &&
      waitingLearnAheadQueue.length === 0 &&
      heldDraftCount === 0 &&
      snoozedCurrentSpeakTotal === 0 &&
      snoozedCurrentListenTotal === 0;
    const lockScope: LanguageFilter | null = finishingRegularToday
      ? allLanguagesRegularClear
        ? "ALL"
        : langFilter
      : finishingSavedToday
        ? allLanguagesClear
          ? "ALL"
          : langFilter
        : null;
    let lockedSkippedIds: string[] = [];
    let upsert: Record<string, SkippedEntry> = {};
    let prevStreamLockUndo: { prev: StudyStreamLockState | undefined } | undefined;
    if (lockScope !== null) {
      const collected = collectLockedSkippedUpsert(lockScope);
      lockedSkippedIds = collected.lockedIds;
      upsert = collected.upsert;
      prevStreamLockUndo = lockStreamOnFinish(lockScope);
    }
    upsert[skippedId] = {
      until: expiresAt,
      studyDate: liveToday,
      lockedForDay: true,
    };
    mutateSkippedStudyCards({ upsert });
    setLastDeletedUndo(null);
    setLastSavedActionUndo(null);
    setLastSkippedUndo({
      itemId: skippedId,
      wasSavedMode: effectiveSavedMode,
      studyDate: liveToday,
      ...(lockedSkippedIds.length > 0 ? { lockedSkippedIds } : {}),
      ...(prevStreamLockUndo ? { prevStreamLockUndo } : {}),
    });
    if (effectiveSavedMode && visibleSavedItems.length <= 1) {
      setSavedMode(false);
    }
    advance(false);
  }, [
    advance,
    aiStatusLoaded,
    allLanguagesClear,
    allLanguagesRegularClear,
    awaitingKoreaderCards,
    clearOfflineDraftForItem,
    clearThread,
    cloudSyncReady,
    collectLockedSkippedUpsert,
    currentItem,
    effectiveSavedMode,
    focusUnitId,
    hasRegularSnoozedCurrent,
    heldDraftCount,
    heldDraftRegularItems.length,
    langFilter,
    liveVariantSlot,
    lockStreamOnFinish,
    mutateSkippedStudyCards,
    regularQueue.length,
    snoozedCurrentListenTotal,
    snoozedCurrentSpeakTotal,
    state.dailyEffort,
    visibleSavedItems.length,
    waitingLearnAheadQueue.length,
  ]);

  const isEditableVocabCard = (item: StudyItem | null | undefined): boolean =>
    Boolean(
      item &&
        !isCounterClozeItem(item.id) &&
        (item.exerciseType === "vocab" || item.exerciseType === "kanji_read")
    );

  const getEditableCardDefaults = useCallback((item: StudyItem) => {
    if (item.exerciseType === "vocab" || item.exerciseType === "kanji_read") {
      const p = item.payload as Partial<VocabPayload> | undefined;
      const front = typeof p?.word === "string" ? p.word : "";
      const meaning =
        item.koreaderMeta?.nativeDefinition?.trim() ||
        (typeof p?.meaning === "string" ? p.meaning : "");
      return { front, meaning };
    }
    return { front: "", meaning: "" };
  }, []);

  const handleOpenEditCurrent = useCallback(() => {
    if (!currentItem || !isAdmin || !isEditableVocabCard(currentItem)) return;
    setCardMenuOpen(false);
    const defaults = getEditableCardDefaults(currentItem);
    const existing = Object.hasOwn(state.reviewStates, currentItem.id)
      ? state.reviewStates[currentItem.id]?.customOverrides
      : undefined;
    const existingMeaning = resolveCustomOverrideMeaning(existing, locale);
    setEditFront(existing?.front?.trim() ? existing.front : defaults.front);
    setEditMeaning(existingMeaning ? existingMeaning : defaults.meaning);
    setEditModalOpen(true);
  }, [currentItem, getEditableCardDefaults, isAdmin, locale, state.reviewStates]);

  const handleSaveEditCurrent = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      if (!currentItem || !isAdmin) return;
      const defaults = getEditableCardDefaults(currentItem);
      const trimmedFront = editFront.trim();
      const trimmedMeaning = editMeaning.trim();
      const nextFront = trimmedFront === defaults.front.trim() ? "" : trimmedFront;
      const nextMeaning = trimmedMeaning === defaults.meaning.trim() ? "" : trimmedMeaning;
      editItem(currentItem.id, nextFront, nextMeaning);
      setEditModalOpen(false);
    },
    [currentItem, editFront, editItem, editMeaning, getEditableCardDefaults, isAdmin]
  );

  const handleDeleteCurrent = useCallback(() => {
    if (!currentItem || !isAdmin) return;
    setHasNavigated(true);
    stopAllAudio();
    setCardMenuOpen(false);
    setEditModalOpen(false);
    setPendingAdvance(null);
    setToastMsg(null);
    const deletedId = currentItem.id;
    const wasInSavedForLater = savedForLaterIds.includes(deletedId);
    const readyToFinishStream = cloudSyncReady && aiStatusLoaded && !awaitingKoreaderCards;
    const finishingRegularToday =
      readyToFinishStream &&
      !effectiveSavedMode &&
      !focusUnitId &&
      regularQueue.length <= 1 &&
      waitingLearnAheadQueue.length === 0 &&
      heldDraftRegularItems.length === 0 &&
      !hasRegularSnoozedCurrent &&
      !deletingLastCardBackfills;
    const finishingSavedToday =
      readyToFinishStream &&
      effectiveSavedMode &&
      !focusUnitId &&
      visibleSavedItems.length <= 1 &&
      regularQueue.length === 0 &&
      waitingLearnAheadQueue.length === 0 &&
      heldDraftCount === 0 &&
      snoozedCurrentSpeakTotal === 0 &&
      snoozedCurrentListenTotal === 0 &&
      !deletingSavedCardBackfillIds.has(deletedId);
    const otherBackfillsOnDelete = effectiveSavedMode
      ? deletingSavedCardBackfillOtherIds.has(deletedId)
      : deletingLastCardBackfillsOther;
    const lockScope: LanguageFilter | null = finishingRegularToday
      ? allLanguagesRegularClear && !otherBackfillsOnDelete
        ? "ALL"
        : langFilter
      : finishingSavedToday
        ? allLanguagesClear && !otherBackfillsOnDelete
          ? "ALL"
          : langFilter
        : null;
    let lockedSkippedIds: string[] = [];
    let prevStreamLockUndo: { prev: StudyStreamLockState | undefined } | undefined;
    if (lockScope !== null) {
      const { lockedIds, upsert: lockedUpsert } = collectLockedSkippedUpsert(lockScope);
      lockedSkippedIds = lockedIds;
      if (lockedSkippedIds.length > 0) {
        mutateSkippedStudyCards({ upsert: lockedUpsert });
      }
      prevStreamLockUndo = lockStreamOnFinish(lockScope);
    }
    const liveNow = new Date();
    const liveToday = resolveEffectiveStudyDate(state.dailyEffort, liveNow);

    clearStudyInputDraft(deletedId);
    clearOfflineDraftForItem(deletedId);
    clearThread(getStudyThreadKey(deletedId, liveVariantSlot));
    setPendingUndoItemId(null);
    setLastSkippedUndo(null);
    setLastSavedActionUndo(null);
    deleteItem(deletedId);
    setLastDeletedUndo({
      itemId: deletedId,
      itemLang: resolveItemSlotLang(currentItem),
      exerciseType: currentItem.exerciseType,
      wasSavedMode: effectiveSavedMode,
      wasInSavedForLater,
      studyDate: liveToday,
      ...(lockedSkippedIds.length > 0 ? { lockedSkippedIds } : {}),
      ...(prevStreamLockUndo ? { prevStreamLockUndo } : {}),
    });
    if (effectiveSavedMode && visibleSavedItems.length <= 1) {
      setSavedMode(false);
    }
    advance(false);
  }, [
    advance,
    aiStatusLoaded,
    allLanguagesClear,
    allLanguagesRegularClear,
    awaitingKoreaderCards,
    clearOfflineDraftForItem,
    clearThread,
    cloudSyncReady,
    collectLockedSkippedUpsert,
    currentItem,
    deleteItem,
    deletingLastCardBackfills,
    deletingLastCardBackfillsOther,
    deletingSavedCardBackfillIds,
    deletingSavedCardBackfillOtherIds,
    effectiveSavedMode,
    focusUnitId,
    hasRegularSnoozedCurrent,
    heldDraftCount,
    heldDraftRegularItems.length,
    isAdmin,
    langFilter,
    liveVariantSlot,
    lockStreamOnFinish,
    mutateSkippedStudyCards,
    regularQueue.length,
    savedForLaterIds,
    snoozedCurrentListenTotal,
    snoozedCurrentSpeakTotal,
    state.dailyEffort,
    visibleSavedItems.length,
    waitingLearnAheadQueue.length,
  ]);

  const restoreAutoExitedPriorityMode = useCallback(
    (
      undoneItemId: string,
      restoredExerciseType: ExerciseType | null | undefined,
      restoredToSaved: boolean,
      matchesCurrentLang: boolean
    ): string | null => {
      const restoredMode = resolveRestoredPriorityStudyMode(
        autoExitedPriorityModeRef.current,
        undoneItemId,
        restoredExerciseType,
        restoredToSaved
      );
      if (!restoredMode || !matchesCurrentLang) return null;
      autoExitedPriorityModeRef.current = null;
      if (restoredMode === "quick") {
        setQuickMode(true);
      } else if (restoredMode === "online") {
        setOnlineFirstMode(true);
      } else {
        setWriteFirstMode(true);
      }
      return getStudyModePinnedSlotKey(baseStreamCardStorageKey, restoredMode);
    },
    [baseStreamCardStorageKey, setOnlineFirstMode, setQuickMode, setWriteFirstMode]
  );

  const handleUndoDelete = useCallback(() => {
    if (!lastDeletedUndo) return;
    if (
      !isLocalStudyUndoValidForNow({
        undoStudyDate: lastDeletedUndo.studyDate,
        dailyEffort: state.dailyEffort,
        studyCalendar: state.settings.studyCalendar,
        now: new Date(),
        allowGraceYesterday: true,
      })
    ) {
      if (dayCompleteUndoTokenRef.current === lastDeletedUndo) {
        dayCompleteUndoTokenRef.current = null;
      }
      setLastDeletedUndo(null);
      return;
    }
    const restoreId = lastDeletedUndo.itemId;
    const restoredItem = savedLookupItemById.get(restoreId);
    const matchesCurrentLang =
      langFilter === "ALL" || lastDeletedUndo.itemLang === langFilter;
    if (dayCompleteUndoTokenRef.current === lastDeletedUndo) {
      dayCompleteUndoTokenRef.current = null;
      revertDailyQueueComplete();
    }
    unlockSkippedForDay(lastDeletedUndo.lockedSkippedIds);
    if (lastDeletedUndo.prevStreamLockUndo) {
      setStudyStreamLock(lastDeletedUndo.prevStreamLockUndo.prev);
    }
    restoreDeletedItem(restoreId);
    if (lastDeletedUndo.wasInSavedForLater) {
      saveForLater(restoreId);
    }
    const restoredPrioritySlot = restoreAutoExitedPriorityMode(
      restoreId,
      restoredItem?.exerciseType ?? lastDeletedUndo.exerciseType,
      lastDeletedUndo.wasSavedMode,
      matchesCurrentLang
    );
    const targetSlot = matchesCurrentLang
      ? lastDeletedUndo.wasSavedMode
        ? savedCardStorageKey
        : restoredPrioritySlot ?? streamCardStorageKey
      : `${lastDeletedUndo.itemLang}:all:${lastDeletedUndo.wasSavedMode ? "saved" : "stream"}`;
    if (matchesCurrentLang) {
      setHasNavigated(true);
      stopAllAudio();
      setCardStep((s) => s + 1);
      setPendingAdvance(null);
      setToastMsg(null);
      setSavedMode(lastDeletedUndo.wasSavedMode);
      resetLocalCard();
      setDismissedPin(null);
      setPendingUndoItemId({ slot: targetSlot, id: restoreId });
    } else {
      setDismissedPin((prev) =>
        prev && prev.slot === targetSlot && prev.id === restoreId ? null : prev
      );
    }
    setPinnedStudyCard(targetSlot, restoreId);
    setLastDeletedUndo(null);
  }, [
    langFilter,
    lastDeletedUndo,
    resetLocalCard,
    restoreAutoExitedPriorityMode,
    restoreDeletedItem,
    revertDailyQueueComplete,
    savedCardStorageKey,
    savedLookupItemById,
    saveForLater,
    setPinnedStudyCard,
    setStudyStreamLock,
    state.dailyEffort,
    state.settings.studyCalendar,
    streamCardStorageKey,
    unlockSkippedForDay,
  ]);

  const handleUndoSkip = useCallback(() => {
    if (!lastSkippedUndo) return;
    if (
      !isLocalStudyUndoValidForNow({
        undoStudyDate: lastSkippedUndo.studyDate,
        dailyEffort: state.dailyEffort,
        studyCalendar: state.settings.studyCalendar,
        now: new Date(),
        allowGraceYesterday: true,
      })
    ) {
      if (dayCompleteUndoTokenRef.current === lastSkippedUndo) {
        dayCompleteUndoTokenRef.current = null;
      }
      setLastSkippedUndo(null);
      return;
    }
    const restoreId = lastSkippedUndo.itemId;
    const restoredItem = savedLookupItemById.get(restoreId);
    const matchesCurrentLang =
      !restoredItem || studyItemMatchesLangFilter(restoredItem, langFilter);
    if (dayCompleteUndoTokenRef.current === lastSkippedUndo) {
      dayCompleteUndoTokenRef.current = null;
      revertDailyQueueComplete();
    }
    const rawSkipped = state.settings.skippedStudyCards ?? {};
    const unlockedUpsert: Record<string, SkippedEntry> = {};
    if (lastSkippedUndo.lockedSkippedIds?.length) {
      for (const id of lastSkippedUndo.lockedSkippedIds) {
        if (id === restoreId) continue;
        const entry = Object.hasOwn(rawSkipped, id) ? rawSkipped[id] : undefined;
        if (entry?.lockedForDay) {
          unlockedUpsert[id] = { until: entry.until, studyDate: entry.studyDate };
        }
      }
    }
    mutateSkippedStudyCards({
      remove: [restoreId],
      ...(Object.keys(unlockedUpsert).length > 0 ? { upsert: unlockedUpsert } : {}),
    });
    if (lastSkippedUndo.prevStreamLockUndo) {
      setStudyStreamLock(lastSkippedUndo.prevStreamLockUndo.prev);
    }
    const restoredPrioritySlot = restoreAutoExitedPriorityMode(
      restoreId,
      restoredItem?.exerciseType,
      lastSkippedUndo.wasSavedMode,
      matchesCurrentLang
    );
    const targetSlot = matchesCurrentLang
      ? lastSkippedUndo.wasSavedMode
        ? savedCardStorageKey
        : restoredPrioritySlot ?? streamCardStorageKey
      : `${resolveItemSlotLang(restoredItem)}:all:${lastSkippedUndo.wasSavedMode ? "saved" : "stream"}`;
    if (matchesCurrentLang) {
      setHasNavigated(true);
      stopAllAudio();
      setCardStep((s) => s + 1);
      setPendingAdvance(null);
      setToastMsg(null);
      setSavedMode(lastSkippedUndo.wasSavedMode);
      resetLocalCard();
      setDismissedPin(null);
      setPendingUndoItemId({ slot: targetSlot, id: restoreId });
    } else {
      setDismissedPin((prev) =>
        prev && prev.slot === targetSlot && prev.id === restoreId ? null : prev
      );
    }
    setPinnedStudyCard(targetSlot, restoreId);
    setLastSkippedUndo(null);
  }, [
    langFilter,
    lastSkippedUndo,
    mutateSkippedStudyCards,
    resetLocalCard,
    restoreAutoExitedPriorityMode,
    revertDailyQueueComplete,
    savedCardStorageKey,
    savedLookupItemById,
    setPinnedStudyCard,
    setStudyStreamLock,
    state.dailyEffort,
    state.settings.skippedStudyCards,
    state.settings.studyCalendar,
    streamCardStorageKey,
  ]);

  const handleUndoSaveForLater = useCallback(() => {
    if (!lastSavedActionUndo) return;
    if (
      !isLocalStudyUndoValidForNow({
        undoStudyDate: lastSavedActionUndo.studyDate,
        dailyEffort: state.dailyEffort,
        studyCalendar: state.settings.studyCalendar,
        now: new Date(),
        allowGraceYesterday: false,
      })
    ) {
      setLastSavedActionUndo(null);
      return;
    }
    const restoreId = lastSavedActionUndo.itemId;
    const restoredItem = savedLookupItemById.get(restoreId);
    const matchesCurrentLang =
      !restoredItem || studyItemMatchesLangFilter(restoredItem, langFilter);
    unlockSkippedForDay(lastSavedActionUndo.lockedSkippedIds);
    if (lastSavedActionUndo.prevStreamLockUndo) {
      setStudyStreamLock(lastSavedActionUndo.prevStreamLockUndo.prev);
    }
    removeFromSavedForLater(restoreId);
    const restoredPrioritySlot = restoreAutoExitedPriorityMode(
      restoreId,
      restoredItem?.exerciseType,
      false,
      matchesCurrentLang
    );
    const targetSlot = matchesCurrentLang
      ? restoredPrioritySlot ?? streamCardStorageKey
      : `${resolveItemSlotLang(restoredItem)}:all:stream`;
    if (matchesCurrentLang) {
      setHasNavigated(true);
      stopAllAudio();
      setCardStep((s) => s + 1);
      setPendingAdvance(null);
      setToastMsg(null);
      setSavedMode(false);
      resetLocalCard();
      setDismissedPin(null);
      setPendingUndoItemId({ slot: targetSlot, id: restoreId });
    } else {
      setDismissedPin((prev) =>
        prev && prev.slot === targetSlot && prev.id === restoreId ? null : prev
      );
    }
    setPinnedStudyCard(targetSlot, restoreId);
    setLastSavedActionUndo(null);
  }, [
    langFilter,
    lastSavedActionUndo,
    removeFromSavedForLater,
    resetLocalCard,
    restoreAutoExitedPriorityMode,
    savedLookupItemById,
    setPinnedStudyCard,
    setStudyStreamLock,
    state.dailyEffort,
    state.settings.studyCalendar,
    streamCardStorageKey,
    unlockSkippedForDay,
  ]);

  const handleUnsaveCurrent = useCallback(() => {
    if (!currentItem) return;
    setHasNavigated(true);
    stopAllAudio();
    setCardMenuOpen(false);
    setLastSkippedUndo(null);
    setLastDeletedUndo(null);
    setLastSavedActionUndo(null);
    const unsavedId = currentItem.id;
    setPinnedStudyCard(streamCardStorageKey, unsavedId);
    removeFromSavedForLater(unsavedId);
    if (visibleSavedItems.length <= 1) {
      setCardStep((s) => s + 1);
      setSavedMode(false);
      resetLocalCard();
      setDismissedPin(null);
      setPendingUndoItemId({ slot: streamCardStorageKey, id: unsavedId });
    } else {
      clearThread(getStudyThreadKey(unsavedId, liveVariantSlot));
      advance(false);
    }
  }, [
    advance,
    clearThread,
    currentItem,
    liveVariantSlot,
    removeFromSavedForLater,
    resetLocalCard,
    setPinnedStudyCard,
    streamCardStorageKey,
    visibleSavedItems.length,
  ]);

  const handleContinueAutoGraded = useCallback(() => {
    if (!currentItem) return;
    if (currentItem.exerciseType === "nuance") {
      const p = currentItem.payload as Partial<NuancePayload> | undefined;
      const options = Array.isArray(p?.options)
        ? p.options.filter((o): o is NonNullable<NuancePayload["options"][number]> =>
            Boolean(o && typeof o === "object")
          )
        : [];
      const isRight =
        selectedNuance !== null && Boolean(options[selectedNuance]?.correct);
      handleGrade(isRight);
      return;
    }
    const passed = Boolean(evalResult?.passed);
    handleGrade(passed, undefined, passed ? undefined : evalResult?.mistakeTags);
  }, [currentItem, evalResult?.mistakeTags, evalResult?.passed, handleGrade, selectedNuance]);

  const handleClozeInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.nativeEvent.isComposing || e.keyCode === 229 || e.repeat || e.key !== "Enter") return;
    if (isTouchPointerDevice()) return;
    e.preventDefault();
    if (!revealed) {
      void checkClozeOrProduction();
    } else {
      handleContinueAutoGraded();
    }
  };

  const handleUndo = useCallback(() => {
    if (activeDeletedUndo) {
      handleUndoDelete();
      return;
    }
    if (activeSavedActionUndo) {
      handleUndoSaveForLater();
      return;
    }
    if (activeSkippedUndo) {
      handleUndoSkip();
      return;
    }
    const prevUndo = lastRepUndo;
    const undoneId = undoLastRep();
    if (!undoneId) return;
    const restoredItem = savedLookupItemById.get(undoneId);
    const matchesCurrentLang =
      !restoredItem || studyItemMatchesLangFilter(restoredItem, langFilter);
    const restoredToSaved =
      lastSavedUndoId === undoneId ||
      Boolean(prevUndo?.itemId === undoneId && prevUndo.wasSavedForLater);
    setLastSavedUndoId(null);
    const restoredPrioritySlot = restoreAutoExitedPriorityMode(
      undoneId,
      restoredItem?.exerciseType,
      restoredToSaved,
      matchesCurrentLang
    );
    const targetSlot = matchesCurrentLang
      ? restoredToSaved
        ? savedCardStorageKey
        : restoredPrioritySlot ?? streamCardStorageKey
      : `${resolveItemSlotLang(restoredItem)}:all:${restoredToSaved ? "saved" : "stream"}`;
    if (matchesCurrentLang) {
      setHasNavigated(true);
      stopAllAudio();
      setCardStep((s) => s + 1);
      setPendingAdvance(null);
      setToastMsg(null);
      setSavedMode(restoredToSaved);
      resetLocalCard();
      setDismissedPin(null);
      setPendingUndoItemId({ slot: targetSlot, id: undoneId });
    } else {
      setDismissedPin((prev) =>
        prev && prev.slot === targetSlot && prev.id === undoneId ? null : prev
      );
    }
    setPinnedStudyCard(targetSlot, undoneId);
  }, [
    activeDeletedUndo,
    activeSavedActionUndo,
    activeSkippedUndo,
    handleUndoDelete,
    handleUndoSaveForLater,
    handleUndoSkip,
    langFilter,
    lastRepUndo,
    lastSavedUndoId,
    resetLocalCard,
    restoreAutoExitedPriorityMode,
    savedCardStorageKey,
    savedLookupItemById,
    setPinnedStudyCard,
    streamCardStorageKey,
    undoLastRep,
  ]);

  // Pre-load browser speechSynthesis voices on mount so the first card reveal
  // does not fall back to the raw OS default voice while voices initialize.
  useEffect(() => {
    warmUpVoices();
  }, []);

  useEffect(() => () => stopAllAudio(), []);

  const autoPlayItemId = currentItem?.id ?? null;
  const autoPlayExerciseType = currentItem?.exerciseType ?? null;
  const autoPlayLanguage = currentItem?.language ?? null;
  const autoPlayVocabPayload =
    currentItem &&
    (currentItem.exerciseType === "vocab" || currentItem.exerciseType === "kanji_read")
      ? (currentItem.payload as Partial<VocabPayload> | undefined)
      : undefined;
  const autoPlayRawWord =
    typeof autoPlayVocabPayload?.word === "string" ? autoPlayVocabPayload.word : "";
  const autoPlayRawReading =
    typeof autoPlayVocabPayload?.reading === "string"
      ? autoPlayVocabPayload.reading
      : undefined;
  const autoPlayKoreaderBcp47 =
    currentItem && isKoreaderStudyItem(currentItem)
      ? currentItem.koreaderMeta?.bcp47
      : undefined;

  // Auto-play Vocab audio on Reveal (back of card) only when "Play audio by default"
  // is checked in Settings and "Can listen" is enabled.
  // Listen & Speak cards never autoplay — they always wait for you to tap Listen.
  useEffect(() => {
    if (
      !hydrated ||
      !audioAutoPlayActive ||
      !revealed ||
      !autoPlayItemId ||
      !autoPlayLanguage
    ) {
      return;
    }
    if (
      isCounterCloze ||
      (autoPlayExerciseType !== "vocab" && autoPlayExerciseType !== "kanji_read")
    ) {
      return;
    }
    const cardKey = `${autoPlayItemId}:${cardStep}`;
    if (lastVocabAutoPlayedRef.current === cardKey) return;
    const frontChanged = Boolean(
      currentOverrideFront && currentOverrideFront !== autoPlayRawWord.trim()
    );
    const spokenWord = currentOverrideFront || autoPlayRawWord;
    const spokenReading = frontChanged ? undefined : autoPlayRawReading;
    if (!spokenWord) return;
    const spoken = resolveVocabSpeechText(
      spokenWord,
      spokenReading,
      autoPlayLanguage
    );
    const timer = window.setTimeout(() => {
      lastVocabAutoPlayedRef.current = cardKey;
      speakText(
        spoken,
        autoPlayLanguage,
        autoPlayKoreaderBcp47 ? { bcp47: autoPlayKoreaderBcp47 } : undefined
      );
    }, 120);
    return () => {
      window.clearTimeout(timer);
      stopAllAudio();
    };
  }, [
    audioAutoPlayActive,
    autoPlayExerciseType,
    autoPlayItemId,
    autoPlayKoreaderBcp47,
    autoPlayLanguage,
    autoPlayRawReading,
    autoPlayRawWord,
    cardStep,
    currentOverrideFront,
    hydrated,
    isCounterCloze,
    revealed,
  ]);

  // Subtle desktop keyboard shortcuts: Space to reveal, Left/Right arrows for Wrong/Right, Enter to continue, Z to undo
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.isComposing || e.keyCode === 229 || e.repeat) return;

      if (e.key === "Escape") {
        if (editModalOpen) {
          e.preventDefault();
          setEditModalOpen(false);
          return;
        }
        if (cardMenuOpen) {
          e.preventDefault();
          setCardMenuOpen(false);
          return;
        }
        if (studyModeMenuOpen) {
          e.preventDefault();
          setStudyModeMenuOpen(false);
          return;
        }
      }

      if (editModalOpen || cardMenuOpen || studyModeMenuOpen) return;
      if (document.querySelector('[role="dialog"][aria-modal="true"]')) return;

      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.tagName === "AUDIO" ||
          target.tagName === "VIDEO" ||
          target.isContentEditable)
      ) {
        return;
      }

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "z" && !e.shiftKey) {
        if (
          !askOpen &&
          (activeDeletedUndo || activeSavedActionUndo || activeSkippedUndo || lastRepUndo)
        ) {
          e.preventDefault();
          handleUndo();
        }
        return;
      }

      if (e.metaKey || e.ctrlKey || e.altKey) return;

      if (
        e.key.toLowerCase() === "z" &&
        (activeDeletedUndo || activeSavedActionUndo || activeSkippedUndo || lastRepUndo) &&
        !askOpen
      ) {
        e.preventDefault();
        handleUndo();
        return;
      }

      if (!currentItem || askOpen) return;

      const isFocusedInteractive = Boolean(
        target?.closest('button, a[href], [role="button"], [role="menuitem"]')
      );

      const isTapReveal =
        !isCounterCloze &&
        (currentItem.exerciseType === "vocab" ||
          currentItem.exerciseType === "kanji_read" ||
          currentItem.exerciseType === "reading");
      const isAutoGraded =
        isCounterCloze ||
        currentItem.exerciseType === "nuance" ||
        currentItem.exerciseType === "listen" ||
        currentItem.exerciseType === "cloze" ||
        currentItem.exerciseType === "transform" ||
        currentItem.exerciseType === "produce";

      if (
        (e.code === "Space" || (e.key === "Enter" && !e.isComposing && !e.repeat)) &&
        isTapReveal &&
        !revealed &&
        !isFocusedInteractive
      ) {
        e.preventDefault();
        setRevealed(true);
        return;
      }

      if (isTapReveal && revealed && !pendingAdvance) {
        if (e.key === "ArrowLeft") {
          e.preventDefault();
          handleGrade(false);
          return;
        }
        if (e.key === "ArrowRight") {
          e.preventDefault();
          handleGrade(true);
          return;
        }
      }

      if (
        e.key === "Enter" &&
        isAutoGraded &&
        revealed &&
        !pendingAdvance &&
        !isFocusedInteractive &&
        !isTouchPointerDevice()
      ) {
        e.preventDefault();
        handleContinueAutoGraded();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    activeDeletedUndo,
    activeSavedActionUndo,
    activeSkippedUndo,
    askOpen,
    cardMenuOpen,
    currentItem,
    editModalOpen,
    handleContinueAutoGraded,
    handleGrade,
    handleUndo,
    isCounterCloze,
    pendingAdvance,
    lastRepUndo,
    revealed,
    studyModeMenuOpen,
  ]);

  const handleTypedInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    if (revealed || evaluating) return;
    cancelRomajiCaretRaf();
    const raw = e.target.value.slice(0, AI_INPUT_LIMITS.exerciseAnswerChars);
    if (evalError) setEvalError(null);
    if (particleHint) setParticleHint(null);
    const isComposing = Boolean((e.nativeEvent as InputEvent | undefined)?.isComposing);
    if (currentItem?.language !== "JP" || isComposing) {
      setTextInput(raw);
      if (isTypedInputCard(currentItem)) {
        writeStudyInputDraft(currentItem?.id, raw, currentPromptKey);
      }
      answerLimitWarning.notifyValueLength(raw.length);
      return;
    }
    const target = e.currentTarget;
    const caret = target.selectionStart ?? raw.length;
    const { value, nextCaret } = convertJapaneseRomajiAtCaret(raw, caret);
    const clamped = value.slice(0, AI_INPUT_LIMITS.exerciseAnswerChars);
    setTextInput(clamped);
    if (isTypedInputCard(currentItem)) {
      writeStudyInputDraft(currentItem?.id, clamped, currentPromptKey);
    }
    answerLimitWarning.notifyValueLength(clamped.length);
    if (clamped !== raw) {
      romajiCaretRafRef.current = requestAnimationFrame(() => {
        romajiCaretRafRef.current = null;
        try {
          if (document.activeElement === target && target.value === clamped) {
            target.setSelectionRange(nextCaret, nextCaret);
          }
        } catch {
          // Ignore selection errors on unmounted elements
        }
      });
    }
  };

  const checkClozeOrProduction = async () => {
    if (!currentItem) return;
    const finalInput =
      currentItem.language === "JP" ? finalizeJapaneseRomaji(textInput) : textInput;
    if (finalInput !== textInput) {
      setTextInput(finalInput);
      answerLimitWarning.notifyValueLength(finalInput.length);
    }
    const isBlank = !finalInput.trim();

    if (counterClozeStep) {
      const answerLabel = `${counterClozeStep.displayKanji} (${counterClozeStep.reading})`;
      if (isBlank) {
        setParticleHint(null);
        setEvalError(null);
        setEvalResult({
          passed: false,
          feedback:
            locale === "pt"
              ? `Esperado: ${answerLabel}`
              : `Expected: ${answerLabel}`,
          modelAnswer: answerLabel,
        });
        clearAnswerLimitWarning();
        setRevealed(true);
        if (audioAutoPlayActive) {
          speakText(counterClozeStep.reading, "JP");
        }
        return;
      }
      const match = checkClozeAnswer({
        userInput: finalInput,
        acceptedAnswers: counterClozeStep.acceptedAnswers,
        language: "JP",
        answerDisplay: answerLabel,
        before: counterClozeStep.before,
        after: counterClozeStep.after,
      });
      if (!match.passed && match.particleTypingHint) {
        setEvalError(null);
        setParticleHint(match.particleTypingHint);
        return;
      }
      setParticleHint(null);
      setEvalError(null);
      setEvalResult({
        passed: match.passed,
        feedback: match.passed
          ? t.study.correct
          : locale === "pt"
            ? `Esperado: ${answerLabel}`
            : `Expected: ${answerLabel}`,
        modelAnswer: answerLabel,
        accentHint: match.accentHint,
      });
      clearAnswerLimitWarning();
      setRevealed(true);
      if (audioAutoPlayActive) {
        speakText(counterClozeStep.reading, "JP");
      }
      return;
    }

    if (currentItem.exerciseType === "cloze") {
      const p = currentItem.payload as Partial<ClozePayload> | undefined;
      const acceptedAnswers = Array.isArray(p?.acceptedAnswers)
        ? p.acceptedAnswers.filter((a): a is string => typeof a === "string")
        : [];
      const answerDisplay = typeof p?.answerDisplay === "string" ? p.answerDisplay : "";
      const before = typeof p?.before === "string" ? p.before : "";
      const after = typeof p?.after === "string" ? p.after : "";
      const baseVerb = typeof p?.baseVerb === "string" ? p.baseVerb : "";
      const explanation = typeof p?.explanation === "string" ? p.explanation : "";
      if (isBlank) {
        setParticleHint(null);
        setEvalError(null);
        setEvalResult({
          passed: false,
          feedback: explanation,
        });
        clearAnswerLimitWarning();
        setRevealed(true);
        return;
      }
      const match = checkClozeAnswer({
        userInput: finalInput,
        acceptedAnswers,
        language: currentItem.language,
        answerDisplay,
        before,
        after,
        baseVerb,
      });
      if (!match.passed && match.particleTypingHint) {
        setEvalError(null);
        setParticleHint(match.particleTypingHint);
        return;
      }
      const mistakeHint =
        !match.passed && match.mistakeHint
          ? locale === "pt"
            ? match.mistakeHint.pt
            : match.mistakeHint.en
          : undefined;
      setParticleHint(null);
      setEvalError(null);
      setEvalResult({
        passed: match.passed,
        feedback: explanation,
        mistakeHint,
        accentHint: match.accentHint,
      });
      clearAnswerLimitWarning();
      setRevealed(true);
      return;
    }

    if (currentItem.exerciseType === "transform" || currentItem.exerciseType === "produce") {
      const p = currentItem.payload as Partial<TransformPayload | ProducePayload> | undefined;
      const sampleAnswer = typeof p?.sampleAnswer === "string" ? p.sampleAnswer : "";
      const cue = typeof p?.cue === "string" ? p.cue : "";
      const requiredKeywords = Array.isArray(p?.requiredKeywords)
        ? p.requiredKeywords.filter((kw): kw is string => typeof kw === "string")
        : [];
      const explanation = typeof p?.explanation === "string" ? p.explanation : "";
      if (isBlank) {
        setEvalError(null);
        setEvalResult({
          passed: false,
          feedback: explanation,
          modelAnswer: sampleAnswer,
        });
        clearAnswerLimitWarning();
        setRevealed(true);
        return;
      }
      if (
        sampleAnswer &&
        matchesSampleAnswerExactly({
          userInput: finalInput,
          sampleAnswer,
          language: currentItem.language,
        })
      ) {
        setEvalError(null);
        setEvalResult({
          passed: true,
          feedback: currentItem.language === "JP" ? "よくできました！" : "Bien joué !",
          modelAnswer: sampleAnswer,
        });
        clearAnswerLimitWarning();
        setRevealed(true);
        return;
      }
      if (typeof navigator !== "undefined" && !navigator.onLine) {
        setIsOnline(false);
        setEvalError(null);
        return;
      }
      evalAbortRef.current?.abort();
      const controller = new AbortController();
      evalAbortRef.current = controller;
      setEvaluating(true);
      try {
        const res = await fetch("/api/ai/evaluate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal: controller.signal,
          body: JSON.stringify({
            language: currentItem.language,
            exerciseType: currentItem.exerciseType,
            cue,
            userAnswer: finalInput,
            sampleAnswer,
            requiredKeywords,
            explanation,
            uiLocale: locale,
          }),
        });
        if (controller.signal.aborted || evalAbortRef.current !== controller) return;
        const rawData = (await res.json().catch(() => null)) as unknown;
        const data = (
          rawData && typeof rawData === "object" && !Array.isArray(rawData) ? rawData : {}
        ) as {
          passed?: boolean;
          feedback?: string;
          modelAnswer?: string;
          modelAnswerKana?: string;
          minorSlips?: MinorSlip[];
          mistakeTags?: string[];
          error?: string;
        };
        if (controller.signal.aborted || evalAbortRef.current !== controller) return;
        if (!res.ok || typeof data.passed !== "boolean") {
          setEvalError(
            typeof data.error === "string" && data.error.trim()
              ? data.error.trim()
              : locale === "pt"
                ? "Não foi possível corrigir agora."
                : "Couldn't check right now."
          );
          return;
        }
        setEvalError(null);
        // Any successful AI check proves grading is back up — unpark drafts saved during
        // a transient hiccup so they queue up right behind the current card.
        setParkedDraftIds((prev) => (prev.size > 0 ? new Set() : prev));
        setEvalResult({
          passed: data.passed,
          feedback: typeof data.feedback === "string" ? data.feedback : explanation,
          modelAnswer: typeof data.modelAnswer === "string" ? data.modelAnswer : sampleAnswer,
          minorSlips: Array.isArray(data.minorSlips) ? data.minorSlips : undefined,
          mistakeTags: Array.isArray(data.mistakeTags)
            ? data.mistakeTags.filter((tag): tag is string => typeof tag === "string")
            : undefined,
          modelAnswerKana:
            typeof data.modelAnswerKana === "string" && data.modelAnswerKana.trim()
              ? data.modelAnswerKana.trim()
              : undefined,
        });
        clearAnswerLimitWarning();
        setRevealed(true);
      } catch {
        if (controller.signal.aborted || evalAbortRef.current !== controller) return;
        setEvalError(
          locale === "pt"
            ? "Não foi possível corrigir agora."
            : "Couldn't check right now."
        );
      } finally {
        if (evalAbortRef.current === controller) {
          evalAbortRef.current = null;
        }
        if (!controller.signal.aborted) {
          setEvaluating(false);
        }
      }
    }
  };

  const hasAnyUnlockedUnit = units.some(
    (u) => (state.unitStates[u.id] ?? "locked") !== "locked"
  );
  const queueGenuinelyEmpty =
    hydrated &&
    cloudSyncReady &&
    aiStatusLoaded &&
    !awaitingKoreaderCards &&
    skippedLoaded &&
    allLanguagesClear &&
    !hasSnoozedPending &&
    heldDraftCount === 0 &&
    hasUnlockedUnits &&
    !focusUnitId &&
    !effectiveSavedMode &&
    visibleSavedItems.length === 0 &&
    queuePhaseCounts.total === 0;

  const isDailyStageAwardedToday =
    state.dailyEffort.studyDate === todayKey && state.dailyEffort.dailyStageAwarded;

  const justCompletedYesterdayInGrace = isYesterdayCompletedInGraceWindow({
    dailyEffort: state.dailyEffort,
    studyCalendar: state.settings.studyCalendar,
    todayKey,
    now: new Date(nowMs),
    lastDeletedUndoStudyDate: activeDeletedUndo?.studyDate,
    lastSkippedUndoStudyDate: activeSkippedUndo?.studyDate,
    lastRepUndoStudyDate: lastRepUndo?.studyDate,
  });

  const isDayCompleteScreen = queueGenuinelyEmpty;

  useEffect(() => {
    setDayCompleteVisible(isDayCompleteScreen);
    return () => {
      setDayCompleteVisible(false);
    };
  }, [isDayCompleteScreen, setDayCompleteVisible]);

  const hasActiveStudyCard = Boolean(
    hydrated &&
      (hasLocalCache || cloudSyncReady) &&
      skippedLoaded &&
      !isDayCompleteScreen &&
      currentItem
  );

  useEffect(() => {
    dispatchStudyCardActive(hasActiveStudyCard);
    return () => {
      dispatchStudyCardActive(false);
    };
  }, [hasActiveStudyCard]);

  useEffect(() => {
    if (!queueGenuinelyEmpty || isDailyStageAwardedToday || justCompletedYesterdayInGrace) return;
    dayCompleteUndoTokenRef.current = activeDeletedUndo ?? activeSkippedUndo ?? null;
    markDailyQueueComplete();
  }, [
    queueGenuinelyEmpty,
    isDailyStageAwardedToday,
    justCompletedYesterdayInGrace,
    activeDeletedUndo,
    activeSkippedUndo,
    markDailyQueueComplete,
  ]);

  if (
    !hydrated ||
    (!hasLocalCache && !cloudSyncReady) ||
    (!currentItem && (!cloudSyncReady || !aiStatusLoaded || awaitingKoreaderCards)) ||
    !skippedLoaded
  ) {
    return (
      <div className="space-y-4" aria-hidden="true">
        <div className="flex items-center justify-between gap-2">
          <div className="h-7 w-28 rounded-full border border-[var(--nook-border)] bg-[var(--nook-surface)]" />
          <div className="h-7 w-20 rounded-full border border-[var(--nook-border)] bg-[var(--nook-surface)]" />
        </div>
        <div className="min-h-[340px] rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)] p-6 sm:p-8" />
      </div>
    );
  }

  const canStartTomorrow =
    hydrated &&
    canStartTomorrowEarly(state.dailyEffort, new Date(nowMs), undefined, {
      queueEmpty: queueGenuinelyEmpty,
    });

  if (isDayCompleteScreen) {
    return (
      <DayCompleteCard
        key={cloudUser?.id ?? "local"}
        gardenActive={state.gardenActive}
        gardenWaitingQueue={state.settings.gardenWaitingQueue}
        gardenBlooms={state.gardenBlooms}
        studiedLanguages={studiedLanguages}
        todayPlantGrowths={todayPlantGrowths}
        studyDate={todayKey}
        nowMs={nowMs}
        onSelectNextSeed={(choice, secondaryChoice) => {
          setLastSkippedUndo(null);
          setLastDeletedUndo(null);
          setLastSavedActionUndo(null);
          dismissDayCompleteAndPlant(choice, secondaryChoice);
        }}
        canStartTomorrow={canStartTomorrow && queuePhaseCounts.total === 0}
        onStartTomorrow={() => {
          setLastSkippedUndo(null);
          setLastDeletedUndo(null);
          setLastSavedActionUndo(null);
          startTomorrowEarly({ queueEmpty: queueGenuinelyEmpty });
        }}
        canUndo={Boolean(activeDeletedUndo || activeSavedActionUndo || activeSkippedUndo || lastRepUndo)}
        onUndo={handleUndo}
      />
    );
  }

  const unit = currentItem ? unitMap.get(currentItem.unitId) : null;
  const defiSubLesson =
    currentItem && isDefiUnitId(currentItem.unitId)
      ? findDefiSubLessonForItem(
          currentItem.unitId,
          currentItem.id,
          allItems.filter((candidate) => candidate.unitId === currentItem.unitId)
        )
      : null;
  const unitStatus = currentItem
    ? isKoreaderStudyItem(currentItem) ||
      isReaderVocabStudyItem(currentItem) ||
      isClassNotesStudyItem(currentItem)
      ? "maintenance"
      : defiSubLesson
        ? getDefiSubLessonStatus(
            currentItem.unitId,
            defiSubLesson.index,
            state.unitStates[currentItem.unitId] ?? "sprint",
            state.settings.defiUnlockedLessons,
            state.settings.defiSprintLessons,
            state.settings.defiVocabPrepLessons
          )
        : (state.unitStates[currentItem.unitId] ?? "sprint")
    : "sprint";
  const overrides = currentItem ? state.reviewStates[currentItem.id]?.customOverrides : undefined;

  const cardsDoneToday = state.settings.studyCalendar?.[todayKey]?.cardsReviewed ?? 0;
  const cardsRemaining = queuePhaseCounts.total;
  const totalForDay = cardsDoneToday + cardsRemaining;
  const dailyDone = isDailyStageAwardedToday || queueGenuinelyEmpty;
  const dailyRatio = dailyDone
    ? 1
    : totalForDay > 0
      ? Math.min(0.99, Math.max(0, cardsDoneToday / totalForDay))
      : 0;
  // Reserve a visible ~40-degree gap until all today's cards are finished
  const dailyRingFillRatio = dailyDone
    ? 1
    : dailyRatio === 0
      ? 0
      : Math.min(0.86, Math.max(0.1, dailyRatio * 0.86));
  const dailyRingCircumference = 2 * Math.PI * 11.5;
  const dailyRingOffset = dailyRingCircumference * (1 - dailyRingFillRatio);
  const dailyPhraseEffort =
    dailyRatio > 0 ? Math.max(1, Math.round(dailyRatio * DAILY_EFFORT_TARGET)) : 0;
  const dailyPhrase = dailyDone
    ? locale === "pt"
      ? "Concluído hoje"
      : "Done for today"
    : getLocalizedDailyPhrase(dailyPhraseEffort, locale);
  const sprintRightCount = currentItem
    ? Math.min(
        SPRINT_MASTERY_THRESHOLD,
        state.reviewStates[currentItem.id]?.sprintRightCount ?? 0
      )
    : 0;

  const handleCantSpeakNow = () => {
    stopAllAudio();
    snoozeSpeakOneHour();
    setPendingAdvance(null);
    setLastSkippedUndo(null);
    setLastDeletedUndo(null);
    setLastSavedActionUndo(null);
    setToastMsg(null);
    if (
      effectiveSavedMode &&
      !visibleSavedItems.some((item) => item.exerciseType !== "speak")
    ) {
      setSavedMode(false);
    }
    setCursor(0);
    setCardStep((s) => s + 1);
    resetLocalCard();
  };

  const handleCantListenNow = () => {
    stopAllAudio();
    snoozeListenOneHour();
    setPendingAdvance(null);
    setLastSkippedUndo(null);
    setLastDeletedUndo(null);
    setLastSavedActionUndo(null);
    setToastMsg(null);
    if (
      effectiveSavedMode &&
      !visibleSavedItems.some((item) => item.exerciseType !== "listen")
    ) {
      setSavedMode(false);
    }
    setCursor(0);
    setCardStep((s) => s + 1);
    resetLocalCard();
  };

  const handleOpenSavedQueue = () => {
    stopAllAudio();
    setPendingAdvance(null);
    setToastMsg(null);
    setSavedMode(true);
    setCursor(0);
    resetLocalCard();
  };

  const handleResumeFullQueue = () => {
    stopAllAudio();
    setPendingAdvance(null);
    setToastMsg(null);
    if (snoozedCurrentSpeakTotal > 0) resumeSpeak();
    if (snoozedCurrentListenTotal > 0) resumeListen();
    setCursor(0);
    resetLocalCard();
  };

  const handleCheckParkedDrafts = () => {
    stopAllAudio();
    setPendingAdvance(null);
    setToastMsg(null);
    setParkedDraftIds(new Set());
    if (heldDraftRegularItems.length === 0 && heldDraftSavedItems.length > 0) {
      setSavedMode(true);
    } else if (currentItem && !Object.hasOwn(offlineDrafts, currentItem.id)) {
      setDismissedPin({ slot: studyCardStorageKey, id: currentItem.id });
    }
    setEvalError(null);
    setCursor(0);
    setCardStep((s) => s + 1);
    resetLocalCard();
  };

  const handleStartTomorrowFromEndCard = () => {
    setLastSkippedUndo(null);
    setLastDeletedUndo(null);
    setLastSavedActionUndo(null);
    startTomorrowEarly({ queueEmpty: queueGenuinelyEmpty });
  };

  const endOfQueueCard = (() => {
    const allActivePlants = getActiveGardenPlants(state.gardenActive, studiedLanguages);
    const caughtUpPlants =
      langFilter === "ALL"
        ? allActivePlants
        : allActivePlants.filter((p) => p.language === langFilter);
    const displayedPlants = caughtUpPlants.length > 0 ? caughtUpPlants : allActivePlants;

    const isPt = locale === "pt";
    const pausedSpeak = snoozedCurrentSpeakTotal > 0;
    const pausedListen = snoozedCurrentListenTotal > 0;
    const pausedAudioCount = snoozedCurrentSpeakTotal + snoozedCurrentListenTotal;
    const hasPausedAudio = pausedAudioCount > 0;
    const hasSavedWaiting = visibleSavedItems.length > 0;
    const hasOfflineDrafts = heldDraftCount > 0;

    let eyebrow = dailyDone
      ? isPt
        ? "Concluído hoje"
        : "Done for today"
      : isPt
        ? "Tudo em dia"
        : "All caught up";
    let headline = t.study.allCaughtUpTitle;
    let subtitle = isPt
      ? "Todos os cartões pendentes e os novos de hoje estão concluídos por agora."
      : "Every due card and today’s new cards are done for now.";
    let primaryKind: "resume_full" | "open_saved" | "check_drafts" | "start_tomorrow" | null = null;
    let primaryLabel = "";
    let secondaryKind: "open_saved" | "check_drafts" | null = null;
    let secondaryLabel = "";

    if (hasPausedAudio) {
      eyebrow = isPt ? "Todo o resto em dia" : "All else clear";
      headline =
        pausedSpeak && pausedListen
          ? isPt
            ? "Cartões de fala e escuta pausados"
            : "Speak and Listen cards paused"
          : pausedSpeak
            ? isPt
              ? "Cartões de fala pausados"
              : "Speak cards paused"
            : isPt
              ? "Cartões de escuta pausados"
              : "Listen cards paused";
      const baseLine = isPt
        ? `${pausedAudioCount} ${pausedAudioCount === 1 ? "cartão restante volta" : "cartões restantes voltam"} automaticamente em 1 hora, ou você pode retomar agora.`
        : `${pausedAudioCount} remaining ${pausedAudioCount === 1 ? "card will return" : "cards will return"} automatically in 1 hour, or you can resume now.`;
      const extras: string[] = [];
      if (hasSavedWaiting) {
        extras.push(
          isPt
            ? `Você também tem ${visibleSavedItems.length} ${visibleSavedItems.length === 1 ? "cartão salvo" : "cartões salvos"} para depois.`
            : `You also have ${visibleSavedItems.length} ${visibleSavedItems.length === 1 ? "card" : "cards"} saved for later.`
        );
      }
      if (hasOfflineDrafts) {
        extras.push(
          isPt
            ? `${heldDraftCount} ${heldDraftCount === 1 ? "rascunho volta" : "rascunhos voltam"} quando estiver online.`
            : `${heldDraftCount} saved ${heldDraftCount === 1 ? "draft returns" : "drafts return"} when online.`
        );
      }
      subtitle = [baseLine, ...extras].join(" ");
      primaryKind = "resume_full";
      primaryLabel =
        pausedSpeak && pausedListen
          ? isPt
            ? "Mostrar fila completa"
            : "Show full queue"
          : pausedSpeak
            ? isPt
              ? "Retomar fala agora"
              : "Resume Speak now"
            : isPt
              ? "Retomar escuta agora"
              : "Resume Listen now";
      if (hasSavedWaiting) {
        secondaryKind = "open_saved";
        secondaryLabel = isPt ? "Estudar salvos" : "Study saved cards";
      } else if (hasOfflineDrafts && isOnline) {
        secondaryKind = "check_drafts";
        secondaryLabel = isPt ? "Corrigir rascunhos" : "Check drafts";
      }
    } else if (hasSavedWaiting) {
      eyebrow = isPt ? "Fila principal em dia" : "Main queue clear";
      headline = isPt
        ? `${visibleSavedItems.length} ${visibleSavedItems.length === 1 ? "cartão salvo" : "cartões salvos"} para depois`
        : `${visibleSavedItems.length} ${visibleSavedItems.length === 1 ? "card" : "cards"} saved for later`;
      const baseLine = isPt
        ? "Os outros cartões estão em dia. Quando quiser, revise o que você salvou."
        : "All other cards are caught up. Knock out what you saved whenever you’re ready.";
      subtitle = hasOfflineDrafts
        ? `${baseLine} ${
            isPt
              ? `${heldDraftCount} ${heldDraftCount === 1 ? "rascunho volta" : "rascunhos voltam"} quando estiver online.`
              : `${heldDraftCount} saved ${heldDraftCount === 1 ? "draft returns" : "drafts return"} when online.`
          }`
        : baseLine;
      primaryKind = "open_saved";
      primaryLabel = isPt ? "Estudar salvos" : "Study saved cards";
      if (hasOfflineDrafts && isOnline) {
        secondaryKind = "check_drafts";
        secondaryLabel = isPt ? "Corrigir rascunhos" : "Check drafts";
      }
    } else if (hasOfflineDrafts) {
      eyebrow = isPt ? "Aguardando conexão" : "Waiting for connection";
      headline = isPt
        ? `${heldDraftCount} ${heldDraftCount === 1 ? "rascunho aguardando" : "rascunhos aguardando"}`
        : `${heldDraftCount} ${heldDraftCount === 1 ? "draft" : "drafts"} waiting`;
      subtitle = isPt
        ? "Todo o resto está em dia. Seus rascunhos salvos voltam automaticamente quando você estiver online."
        : "Everything else is caught up. Your saved drafts will return automatically when you're back online.";
      if (isOnline) {
        primaryKind = "check_drafts";
        primaryLabel = isPt ? "Corrigir rascunhos" : "Check drafts";
      }
    } else if (canStartTomorrow) {
      primaryKind = "start_tomorrow";
      primaryLabel = isPt ? "Começar amanhã" : "Start tomorrow early";
    }

    return {
      displayedPlants,
      eyebrow,
      headline,
      subtitle,
      primaryKind,
      primaryLabel,
      secondaryKind,
      secondaryLabel,
    };
  })();

  return (
    <section className="space-y-5">
      {/* Minimalist utility row: Queue/Back + Study mode + Saved pill (left) + Focus/Daily Ring (right) */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="relative flex items-center gap-1.5 min-w-0">
          {effectiveSavedMode ? (
            <button
              type="button"
              onClick={() => {
                stopAllAudio();
                setPendingAdvance(null);
                setToastMsg(null);
                setSavedMode(false);
                setCursor(0);
                setCardStep((s) => s + 1);
                resetLocalCard();
              }}
              aria-label={locale === "pt" ? "Voltar ao fluxo" : "Back to stream"}
              className="inline-flex items-center gap-1 rounded-full border border-[var(--nook-border)] bg-[var(--nook-surface)] px-2.5 py-1 text-xs font-medium text-[var(--nook-ink-muted)] whitespace-nowrap transition-colors hover:border-[var(--nook-border-strong)] hover:text-[var(--nook-ink)]"
            >
              <span className="sm:hidden">{locale === "pt" ? "← Fluxo" : "← Stream"}</span>
              <span className="hidden sm:inline">
                {locale === "pt" ? "← Voltar ao fluxo" : "← Back to stream"}
              </span>
            </button>
          ) : !focusUnit && queuePhaseCounts.total > 0 ? (() => {
            const isInNewPhase = currentItem
              ? isNewStudyItem(
                  Object.hasOwn(state.reviewStates, currentItem.id)
                    ? state.reviewStates[currentItem.id]
                    : undefined
                )
              : queuePhaseCounts.due === 0;
            const dueWord = locale === "pt" ? "rev" : "due";
            const newWord =
              locale === "pt"
                ? queuePhaseCounts.newCards === 1
                  ? "novo"
                  : "novos"
                : "new";
            const totalTitle =
              locale === "pt"
                ? `${queuePhaseCounts.total} ${queuePhaseCounts.total === 1 ? "restante" : "restantes"} hoje`
                : `${queuePhaseCounts.total} left today`;
            return (
              <div
                title={totalTitle}
                aria-label={`${totalTitle}: ${queuePhaseCounts.due} ${dueWord}, ${queuePhaseCounts.newCards} ${newWord}`}
                className="inline-flex items-center gap-1 rounded-full border border-[var(--nook-border)] bg-[var(--nook-surface)] px-2 py-1 font-mono text-[11px] tabular-nums whitespace-nowrap sm:gap-1.5 sm:px-2.5"
              >
                <span
                  className={`inline-flex items-center gap-1 ${
                    !isInNewPhase
                      ? "font-semibold text-[var(--nook-ink)]"
                      : "text-[var(--nook-ink-subtle)]"
                  }`}
                >
                  {!isInNewPhase && (
                    <span
                      aria-hidden="true"
                      className="h-1.5 w-1.5 rounded-full bg-[var(--nook-accent)]"
                    />
                  )}
                  <span>{`${queuePhaseCounts.due} ${dueWord}`}</span>
                </span>
                <span aria-hidden="true" className="text-[var(--nook-ink-subtle)] opacity-50">
                  /
                </span>
                <span
                  className={`inline-flex items-center gap-1 ${
                    isInNewPhase
                      ? "font-semibold text-[var(--nook-ink)]"
                      : "text-[var(--nook-ink-muted)]"
                  }`}
                >
                  {isInNewPhase && (
                    <span
                      aria-hidden="true"
                      className="h-1.5 w-1.5 rounded-full bg-[var(--nook-accent)]"
                    />
                  )}
                  <span>{`${queuePhaseCounts.newCards} ${newWord}`}</span>
                </span>
              </div>
            );
          })() : null}

          {!focusUnit && (() => {
            const isPt = locale === "pt";
            const slidersIcon = (
              <svg
                width="12"
                height="12"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.1"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <line x1="4" y1="6" x2="20" y2="6" />
                <circle cx="9" cy="6" r="2" fill="currentColor" />
                <line x1="4" y1="12" x2="20" y2="12" />
                <circle cx="15" cy="12" r="2" fill="currentColor" />
                <line x1="4" y1="18" x2="20" y2="18" />
                <circle cx="10" cy="18" r="2" fill="currentColor" />
              </svg>
            );
            const boltIcon = (
              <svg
                width="12"
                height="12"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.1"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
              </svg>
            );
            const wifiIcon = (
              <svg
                width="12"
                height="12"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.1"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M5 12.55a11 11 0 0 1 14.08 0" />
                <path d="M1.42 9a16 16 0 0 1 21.16 0" />
                <path d="M8.53 16.11a6 6 0 0 1 6.95 0" />
                <line x1="12" y1="20" x2="12.01" y2="20" />
              </svg>
            );

            const writeIcon = (
              <svg
                width="12"
                height="12"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M12 2L6 13l3 4h6l3-4L12 2z" />
                <path d="M12 2v8" />
                <circle cx="12" cy="11.5" r="1.2" fill="currentColor" stroke="none" />
                <path d="M8.5 21h7" />
              </svg>
            );

            const quickModeDisabled = quickModeAvailability !== "available";
            const onlineModeDisabled = onlineModeAvailability !== "available";
            const writeModeDisabled = writeModeAvailability !== "available";
            const activeModeUnavailable =
              (activeStudyMode === "quick" && quickModeDisabled) ||
              (activeStudyMode === "online" && onlineModeDisabled) ||
              (activeStudyMode === "write" && writeModeDisabled);

            if (!aiAllowed && !writeFirstAvailable) {
              const effectiveQuickActive =
                activeQuickMode && !quickModeDisabled;
              const showQuickPill =
                effectiveQuickActive &&
                activeModeRemainingCount !== null &&
                activeModeRemainingCount > 0;
              const quickLabel =
                quickModeAvailability === "none"
                  ? isPt
                    ? "Nenhum cartão rápido restante"
                    : "No quick cards left"
                  : quickModeAvailability === "all_already"
                    ? isPt
                      ? "Todos os cartões restantes já são rápidos"
                      : "All remaining cards are already quick"
                    : isPt
                      ? effectiveQuickActive
                        ? "Desativar rápidos primeiro (puxar cartões rápidos primeiro)"
                        : "Ativar rápidos primeiro (puxar cartões rápidos primeiro)"
                      : effectiveQuickActive
                        ? "Turn off Quick cards first"
                        : "Turn on Quick cards first";
              return (
                <button
                  type="button"
                  data-quick-mode-toggle="1"
                  disabled={quickModeDisabled}
                  onClick={() =>
                    handleSelectStudyMode(effectiveQuickActive ? "normal" : "quick")
                  }
                  aria-pressed={effectiveQuickActive}
                  aria-label={quickLabel}
                  title={quickLabel}
                  className={
                    showQuickPill
                      ? "inline-flex h-[26px] shrink-0 items-center gap-1 rounded-full border border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)] px-2 font-mono text-[11px] font-medium tabular-nums whitespace-nowrap text-[var(--nook-accent)] transition-colors hover:bg-[var(--nook-accent-row)]"
                      : `inline-flex h-[26px] w-[26px] shrink-0 items-center justify-center rounded-full border transition-colors ${
                          quickModeDisabled
                            ? "cursor-default border-[var(--nook-border)] bg-[var(--nook-surface)] text-[var(--nook-ink-muted)] opacity-45"
                            : effectiveQuickActive
                              ? "border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)] text-[var(--nook-accent)] hover:bg-[var(--nook-accent-row)]"
                              : "border-[var(--nook-border)] bg-[var(--nook-surface)] text-[var(--nook-ink-muted)] hover:border-[var(--nook-border-strong)] hover:text-[var(--nook-ink)]"
                        }`
                  }
                >
                  {boltIcon}
                  {showQuickPill && <span>{activeModeRemainingCount}</span>}
                </button>
              );
            }

            const displayStudyMode =
              activeStudyMode !== "normal" && activeModeUnavailable
                ? "normal"
                : activeStudyMode;

            const remainingSuffix =
              displayStudyMode !== "normal" &&
              activeModeRemainingCount !== null &&
              activeModeRemainingCount > 0
                ? isPt
                  ? ` (${activeModeRemainingCount} ${activeModeRemainingCount === 1 ? "restante" : "restantes"})`
                  : ` (${activeModeRemainingCount} left)`
                : "";

            const modeTriggerTitle =
              displayStudyMode === "quick"
                ? isPt
                  ? `Modo de estudo: Rápidos primeiro${remainingSuffix}`
                  : `Study mode: Quick cards first${remainingSuffix}`
                : displayStudyMode === "online"
                  ? isPt
                    ? `Modo de estudo: Online primeiro${remainingSuffix}`
                    : `Study mode: Online cards first${remainingSuffix}`
                  : displayStudyMode === "write"
                    ? isPt
                      ? `Modo de estudo: Escrita primeiro${remainingSuffix}`
                      : `Study mode: Write first${remainingSuffix}`
                    : isPt
                      ? "Modo de estudo: Normal"
                      : "Study mode: Normal";

            const modeOptions: Array<{
              id: "normal" | "quick" | "online" | "write";
              label: string;
              description: string;
              icon: React.ReactNode;
              disabled?: boolean;
            }> = [
              {
                id: "normal",
                label: "Normal",
                description: isPt
                  ? "Todos os tipos de cartão"
                  : "All card types",
                icon: slidersIcon,
              },
              {
                id: "quick",
                label: isPt ? "Rápidos primeiro" : "Quick cards first",
                description:
                  quickModeAvailability === "none"
                    ? isPt
                      ? "Nenhum cartão rápido restante"
                      : "No quick cards left"
                    : quickModeAvailability === "all_already"
                      ? isPt
                        ? "Todos os cartões restantes já são rápidos"
                        : "All remaining cards are already quick"
                      : isPt
                        ? "Puxar cartões rápidos (sem escrita, produção ou reescrita) primeiro"
                        : "Pull quick cards (no Write, Produce, or Transform) first",
                icon: boltIcon,
                disabled: quickModeDisabled,
              },
              ...(aiAllowed
                ? [
                    {
                      id: "online" as const,
                      label: isPt ? "Online primeiro" : "Online cards first",
                      description:
                        onlineModeAvailability === "none"
                          ? isPt
                            ? "Nenhum cartão online restante"
                            : "No online cards left"
                          : onlineModeAvailability === "all_already"
                            ? isPt
                              ? "Todos os cartões restantes já são online"
                              : "All remaining cards are already online"
                            : isPt
                              ? "Puxar cartões corrigidos online (produção e reescrita) antes de ficar offline"
                              : "Pull online-graded cards (Produce and Transform) first before going offline",
                      icon: wifiIcon,
                      disabled: onlineModeDisabled,
                    },
                  ]
                : []),
              ...(writeFirstAvailable
                ? [
                    {
                      id: "write" as const,
                      label: isPt ? "Escrita primeiro" : "Write first",
                      description:
                        writeModeAvailability === "none"
                          ? isPt
                            ? "Nenhum cartão de escrita restante"
                            : "No Write cards left"
                          : writeModeAvailability === "all_already"
                            ? isPt
                              ? "Todos os cartões restantes já são de escrita"
                              : "All remaining cards are already Write"
                            : isPt
                              ? "Puxar cartões de escrita (kanji e kana) primeiro"
                              : "Pull Write cards (kanji and kana) first",
                      icon: writeIcon,
                      disabled: writeModeDisabled,
                    },
                  ]
                : []),
            ];

            const activeModeIcon =
              displayStudyMode === "quick"
                ? boltIcon
                : displayStudyMode === "online"
                  ? wifiIcon
                  : displayStudyMode === "write"
                    ? writeIcon
                    : slidersIcon;
            const showPriorityPill =
              displayStudyMode !== "normal" &&
              activeModeRemainingCount !== null &&
              activeModeRemainingCount > 0;

            return (
              <div ref={studyModeMenuRef} className="sm:relative">
                <button
                  type="button"
                  data-study-mode-toggle="1"
                  data-study-mode={displayStudyMode}
                  onClick={() => setStudyModeMenuOpen((open) => !open)}
                  aria-haspopup="menu"
                  aria-expanded={studyModeMenuOpen}
                  aria-label={modeTriggerTitle}
                  title={modeTriggerTitle}
                  className={
                    showPriorityPill
                      ? "inline-flex h-[26px] shrink-0 items-center gap-1 rounded-full border border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)] px-2 font-mono text-[11px] font-medium tabular-nums whitespace-nowrap text-[var(--nook-accent)] transition-colors hover:bg-[var(--nook-accent-row)]"
                      : `inline-flex h-[26px] w-[26px] shrink-0 items-center justify-center rounded-full border transition-colors ${
                          displayStudyMode !== "normal"
                            ? "border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)] text-[var(--nook-accent)] hover:bg-[var(--nook-accent-row)]"
                            : "border-[var(--nook-border)] bg-[var(--nook-surface)] text-[var(--nook-ink-muted)] hover:border-[var(--nook-border-strong)] hover:text-[var(--nook-ink)]"
                        }`
                  }
                >
                  {activeModeIcon}
                  {showPriorityPill && <span>{activeModeRemainingCount}</span>}
                </button>
                {studyModeMenuOpen && (
                  <div
                    role="menu"
                    aria-label={isPt ? "Modo de estudo" : "Study mode"}
                    className="absolute left-0 top-full z-40 mt-2 w-64 max-w-[calc(100vw-2rem)] rounded-2xl border border-[var(--nook-border-strong)] bg-[var(--nook-surface)] p-1.5 shadow-xl"
                  >
                    {modeOptions.map((opt) => {
                      const selected = displayStudyMode === opt.id;
                      const isDisabled = Boolean(opt.disabled);
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          role="menuitemradio"
                          aria-checked={selected}
                          aria-disabled={isDisabled || undefined}
                          disabled={isDisabled}
                          onClick={() => handleSelectStudyMode(opt.id)}
                          className={`flex w-full items-start gap-2.5 rounded-xl px-2.5 py-2 text-left transition-colors ${
                            isDisabled
                              ? "cursor-default text-[var(--nook-ink-muted)] opacity-45"
                              : selected
                                ? "bg-[var(--nook-accent-soft)] text-[var(--nook-accent)]"
                                : "text-[var(--nook-ink)] hover:bg-[var(--nook-surface-2)]"
                          }`}
                        >
                          <span
                            className={`mt-0.5 shrink-0 ${
                              selected && !isDisabled
                                ? "text-[var(--nook-accent)]"
                                : "text-[var(--nook-ink-muted)]"
                            }`}
                          >
                            {opt.icon}
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block text-xs font-medium leading-tight">
                              {opt.label}
                            </span>
                            <span
                              className={`mt-0.5 block text-[11px] leading-snug ${
                                selected && !isDisabled
                                  ? "text-[var(--nook-accent)]/85"
                                  : "text-[var(--nook-ink-muted)]"
                              }`}
                            >
                              {opt.description}
                            </span>
                          </span>
                          {selected && !isDisabled && (
                            <svg
                              width="13"
                              height="13"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2.4"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              aria-hidden="true"
                              className="mt-0.5 shrink-0 text-[var(--nook-accent)]"
                            >
                              <polyline points="20 6 9 17 4 12" />
                            </svg>
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })()}

          {visibleSavedItems.length > 0 && (() => {
            const savedCount = visibleSavedItems.length;
            const savedTitle =
              locale === "pt"
                ? `${savedCount} ${savedCount === 1 ? "cartão salvo restante" : "cartões salvos restantes"}`
                : `${savedCount} saved ${savedCount === 1 ? "card" : "cards"} left`;
            const bookmarkIcon = (
              <svg
                width="11"
                height="11"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
              </svg>
            );

            if (effectiveSavedMode) {
              const exitSavedTitle =
                locale === "pt"
                  ? `${savedTitle} (voltar ao fluxo)`
                  : `${savedTitle} (back to stream)`;
              return (
                <button
                  type="button"
                  onClick={() => {
                    stopAllAudio();
                    setPendingAdvance(null);
                    setToastMsg(null);
                    setSavedMode(false);
                    setCursor(0);
                    setCardStep((s) => s + 1);
                    resetLocalCard();
                  }}
                  title={exitSavedTitle}
                  aria-label={exitSavedTitle}
                  className="inline-flex h-[26px] items-center gap-1 rounded-full border border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)] px-2 font-mono text-[11px] font-medium text-[var(--nook-accent)] tabular-nums whitespace-nowrap transition-colors hover:bg-[var(--nook-accent-row)]"
                >
                  {bookmarkIcon}
                  <span>{savedCount}</span>
                </button>
              );
            }

            return (
              <button
                type="button"
                onClick={() => {
                  stopAllAudio();
                  setPendingAdvance(null);
                  setToastMsg(null);
                  setSavedMode(true);
                  setCursor(0);
                  setCardStep((s) => s + 1);
                  resetLocalCard();
                }}
                title={savedTitle}
                aria-label={
                  locale === "pt"
                    ? `Estudar salvos (${savedCount})`
                    : `Study saved (${savedCount})`
                }
                className="inline-flex h-[26px] items-center gap-1 rounded-full border border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)] px-2 font-mono text-[11px] font-medium text-[var(--nook-accent)] tabular-nums whitespace-nowrap transition-colors hover:bg-[var(--nook-accent-row)]"
              >
                {bookmarkIcon}
                <span>{savedCount}</span>
              </button>
            );
          })()}

          {heldDraftCount > 0 && (() => {
            const draftIcon = (
              <svg
                width="11"
                height="11"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M12 20h9" />
                <path d="M16.5 3.5a2.121 2.121 0 1 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
              </svg>
            );
            const draftTitle = isOnline
              ? locale === "pt"
                ? `${heldDraftCount} ${heldDraftCount === 1 ? "rascunho salvo — tocar para corrigir agora" : "rascunhos salvos — tocar para corrigir agora"}`
                : `${heldDraftCount} saved ${heldDraftCount === 1 ? "draft" : "drafts"} — tap to check now`
              : locale === "pt"
                ? `${heldDraftCount} ${heldDraftCount === 1 ? "rascunho volta quando estiver online" : "rascunhos voltam quando estiver online"}`
                : `${heldDraftCount} saved ${heldDraftCount === 1 ? "draft returns" : "drafts return"} when online`;
            return isOnline ? (
              <button
                type="button"
                onClick={handleCheckParkedDrafts}
                title={draftTitle}
                aria-label={draftTitle}
                className="inline-flex h-[26px] items-center gap-1 rounded-full border border-[var(--nook-warn-border)] bg-[var(--nook-warn-soft)] px-2 font-mono text-[11px] font-medium text-[var(--nook-warn)] tabular-nums whitespace-nowrap transition-opacity hover:opacity-85"
              >
                {draftIcon}
                <span>{heldDraftCount}</span>
              </button>
            ) : (
              <span
                title={draftTitle}
                aria-label={draftTitle}
                className="inline-flex h-[26px] items-center gap-1 rounded-full border border-[var(--nook-border)] bg-[var(--nook-surface)] px-2 font-mono text-[11px] font-medium text-[var(--nook-ink-muted)] tabular-nums whitespace-nowrap"
              >
                {draftIcon}
                <span>{heldDraftCount}</span>
              </span>
            );
          })()}
        </div>

        <div className="flex items-center justify-end gap-2 shrink-0">

          {focusUnit && !effectiveSavedMode && (
            <div className="inline-flex items-center gap-2 rounded-full border border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)] px-2.5 py-1 text-xs text-[var(--nook-accent)]">
              <span>{focusUnit.code}</span>
              <button
                type="button"
                onClick={() => {
                  stopAllAudio();
                  setPendingAdvance(null);
                  setToastMsg(null);
                  setFocusUnitId(null);
                  setCursor(0);
                  setCardStep((s) => s + 1);
                  resetLocalCard();
                }}
                aria-label={locale === "pt" ? "Limpar foco da lição" : "Clear focused lesson"}
                className="font-semibold hover:opacity-75"
              >
                ×
              </button>
            </div>
          )}

          <Link
            href="/garden"
            title={
              totalForDay > 0
                ? `${dailyPhrase} (${cardsDoneToday}/${totalForDay})`
                : undefined
            }
            aria-label={`${locale === "pt" ? "Meta diária de estudo" : "Daily study goal"}: ${dailyPhrase}`}
            className="inline-flex items-center gap-1.5 text-[11px] whitespace-nowrap transition-opacity hover:opacity-85 sm:gap-2 sm:text-xs"
          >
            <span
              className="relative inline-flex h-[26px] w-[26px] shrink-0 items-center justify-center"
              aria-hidden="true"
            >
              <svg width="26" height="26" viewBox="0 0 28 28" className="-rotate-90">
                <circle
                  cx="14"
                  cy="14"
                  r="11.5"
                  fill="none"
                  stroke="var(--nook-border-strong)"
                  strokeWidth="2"
                />
                {dailyRingFillRatio > 0 && (
                  <circle
                    cx="14"
                    cy="14"
                    r="11.5"
                    fill="none"
                    stroke="var(--nook-accent)"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeDasharray={dailyRingCircumference}
                    strokeDashoffset={dailyRingOffset}
                    className="transition-[stroke-dashoffset] duration-300"
                  />
                )}
              </svg>
              <svg
                width="16"
                height="16"
                viewBox="0 0 64 64"
                fill="none"
                className="absolute inset-0 m-auto"
              >
                {dailyRatio < 0.35 ? (
                  <>
                    <path
                      d="M20 46c4-2 8-3 12-3s8 1 12 3"
                      stroke="var(--nook-border-strong)"
                      strokeWidth="3"
                      strokeLinecap="round"
                    />
                    <path
                      d="M32 24c6 5 8 11 6 16-2 4-10 4-12 0-2-5 0-11 6-16z"
                      stroke="var(--nook-accent)"
                      strokeWidth="3"
                      fill="var(--nook-accent-soft)"
                      strokeLinejoin="round"
                    />
                  </>
                ) : dailyRatio < 0.75 ? (
                  <>
                    <path
                      d="M32 50V25"
                      stroke="var(--nook-ink)"
                      strokeWidth="3.2"
                      strokeLinecap="round"
                    />
                    <path
                      d="M32 39c-8-1.2-13-6-13-12 7.2 0 12 4.8 13 12z"
                      stroke="var(--nook-accent)"
                      strokeWidth="3"
                      fill="var(--nook-accent-soft)"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M32 32c8-1.2 13-6 13-12-7.2 0-12 4.8-13 12z"
                      stroke="var(--nook-accent)"
                      strokeWidth="3"
                      fill="var(--nook-accent-soft)"
                      strokeLinejoin="round"
                    />
                  </>
                ) : (
                  <>
                    <path
                      d="M32 51V35"
                      stroke="var(--nook-ink)"
                      strokeWidth="3.4"
                      strokeLinecap="round"
                    />
                    <path
                      d="M32 16c-9 0-15 6-15 13 0 6 5 10 15 10s15-4 15-10c0-7-6-13-15-13z"
                      stroke="var(--nook-accent)"
                      strokeWidth="3"
                      fill="var(--nook-accent-soft)"
                      strokeLinejoin="round"
                    />
                    {dailyDone && (
                      <>
                        <circle cx="25" cy="27" r="2.6" fill="var(--nook-warn)" />
                        <circle cx="38" cy="24" r="2.6" fill="var(--nook-warn)" />
                        <circle cx="33" cy="33" r="2.6" fill="var(--nook-warn)" />
                      </>
                    )}
                  </>
                )}
              </svg>
            </span>
            <span
              className={
                dailyDone
                  ? "font-medium text-[var(--nook-accent)]"
                  : "text-[var(--nook-ink-muted)]"
              }
            >
              {dailyPhrase}
            </span>
          </Link>
        </div>
      </div>

      {/* Optional Lesson Kaiwa Audio Player (from private Supabase Storage mnn-audio bucket) */}
      {focusUnit && !effectiveSavedMode && kaiwaAudio && kaiwaAudio.unitId === focusUnit.id && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--nook-border)] bg-[var(--nook-surface)] px-4 py-2.5">
          <span className="text-xs font-medium text-[var(--nook-ink-muted)]">
            {focusUnit.code}: {locale === "pt" ? "Áudio Kaiwa" : "Kaiwa audio"}
          </span>
          <audio
            controls
            preload="none"
            src={kaiwaAudio.url}
            onError={() => setKaiwaAudio(null)}
            className="h-8 max-w-full"
          />
        </div>
      )}

      {/* Quiet admin birthday boost banner */}
      {isBirthdayBoostActive && (
        <div className="flex items-center gap-2.5 rounded-xl border border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)] px-3.5 py-2 text-xs text-[var(--nook-accent)]">
          <svg
            className="h-4 w-4 shrink-0"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <rect x="3" y="8" width="18" height="4" rx="1" />
            <path d="M12 8v13" />
            <path d="M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7" />
            <path d="M7.5 8a2.5 2.5 0 0 1 0-5C11 3 12 8 12 8s1-5 4.5-5a2.5 2.5 0 0 1 0 5" />
          </svg>
          <span>
            {locale === "pt"
              ? "Feliz aniversário! Progresso 2× no jardim hoje."
              : "Happy birthday! 2× garden boost today."}
          </span>
        </div>
      )}

      {/* Quiet auto-pause rescue banner (preview before 1st card, or committed with Undo) */}
      {pendingAutoPause && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--nook-freeze-border)] bg-[var(--nook-freeze-soft)] px-3.5 py-2 text-xs text-[var(--nook-freeze)]">
          <div className="flex min-w-0 items-center gap-2">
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
              <line x1="2" y1="12" x2="22" y2="12" />
              <line x1="12" y1="2" x2="12" y2="22" />
              <path d="m20 16-4-4 4-4" />
              <path d="m4 8 4 4-4 4" />
              <path d="m16 4-4 4-4-4" />
              <path d="m8 20 4-4 4 4" />
            </svg>
            <span>
              {locale === "pt"
                ? `${pendingAutoPause.missedDays} dias sem revisões · fila congelada ao responder o 1º card`
                : `${pendingAutoPause.missedDays} days away · queue freezes on your 1st card`}
            </span>
          </div>
          <button
            type="button"
            onClick={skipPendingAutoPause}
            className="shrink-0 rounded-lg border border-[var(--nook-freeze-border)] bg-[var(--nook-surface)]/80 px-2.5 py-1 text-xs font-medium text-[var(--nook-ink-muted)] transition-colors hover:text-[var(--nook-ink)]"
          >
            {locale === "pt" ? "Manter fila" : "Keep backlog"}
          </button>
        </div>
      )}

      {!pendingAutoPause && committedAutoPause && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--nook-freeze-border)] bg-[var(--nook-freeze-soft)] px-3.5 py-2 text-xs text-[var(--nook-freeze)]">
          <div className="flex min-w-0 items-center gap-2">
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
              <line x1="2" y1="12" x2="22" y2="12" />
              <line x1="12" y1="2" x2="12" y2="22" />
              <path d="m20 16-4-4 4-4" />
              <path d="m4 8 4 4-4 4" />
              <path d="m16 4-4 4-4-4" />
              <path d="m8 20 4-4 4 4" />
            </svg>
            <span>
              {locale === "pt"
                ? `${committedAutoPause.missedDays} dias sem revisões compensados na fila`
                : `${committedAutoPause.missedDays} missed days frozen on your queue`}
            </span>
          </div>
          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={undoCommittedAutoPause}
              className="rounded-lg border border-[var(--nook-freeze-border)] bg-[var(--nook-surface)]/80 px-2.5 py-1 text-xs font-medium text-[var(--nook-ink)] transition-colors hover:bg-[var(--nook-surface)]"
            >
              {locale === "pt" ? "Desfazer" : "Undo"}
            </button>
            <button
              type="button"
              onClick={dismissCommittedAutoPause}
              aria-label={locale === "pt" ? "Fechar" : "Close"}
              className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-[var(--nook-freeze)] opacity-80 transition-colors hover:bg-[var(--nook-surface)]/50 hover:opacity-100"
            >
              <svg
                className="h-3.5 w-3.5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M18 6 6 18" />
                <path d="m6 6 12 12" />
              </svg>
            </button>
          </div>
        </div>
      )}

      {/* Bar-free Primary Study Card */}
      {!currentItem ? (
        <div className="space-y-4 rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)] p-8 text-center sm:p-10">
          {focusUnit && !effectiveSavedMode ? (
            <>
              <div className="text-sm font-medium text-[var(--nook-ink)]">
                {locale === "pt"
                  ? `Nenhum cartão ativo em ${focusUnit.code} com este filtro.`
                  : `No active cards in ${focusUnit.code} with this filter.`}
              </div>
              <button
                type="button"
                onClick={() => setFocusUnitId(null)}
                className="rounded-xl border border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)] px-4 py-2 text-xs font-medium text-[var(--nook-accent)] hover:opacity-90"
              >
                {t.study.studyAllUnlocked}
              </button>
            </>
          ) : !hasAnyUnlockedUnit ? (() => {
            const studyLangs = state.settings.studyLanguages ?? "BOTH";
            const showJpSeed = studyLangs !== "FR";
            const showFrSeed = studyLangs !== "JP";
            const isBothSeeds = showJpSeed && showFrSeed;
            return (
            <div className="mx-auto max-w-sm space-y-4 text-center">
              <div className="space-y-1">
                <div className="text-xs font-medium text-[var(--nook-accent)]">
                  {t.study.welcomeTitle}
                </div>
                <div className="text-base font-semibold text-[var(--nook-ink)]">
                  {locale === "pt"
                    ? isBothSeeds
                      ? "Plante suas primeiras sementes"
                      : "Plante sua primeira semente"
                    : isBothSeeds
                      ? "Plant your first seeds"
                      : "Plant your first seed"}
                </div>
                <p className="text-xs leading-relaxed text-[var(--nook-ink-muted)]">
                  {cloudUser
                    ? locale === "pt"
                      ? "Escolha o que quer cultivar primeiro e depois marque em Lições o que já estudou."
                      : "Pick what you want to grow first, then check off your studied lessons to begin."
                    : locale === "pt"
                      ? isBothSeeds
                        ? "Escolha suas sementes iniciais e abra Lições para começar, ou entre para sincronizar."
                        : "Escolha sua semente inicial e abra Lições para começar, ou entre para sincronizar."
                      : isBothSeeds
                        ? "Pick your starter seeds and open Lessons to begin, or sign in to sync your progress."
                        : "Pick your starter seed and open Lessons to begin, or sign in to sync your progress."}
                </p>
              </div>

              <div className="space-y-2.5 text-left">
                {showJpSeed && (
                <div className="space-y-1.5">
                  <div className="text-[11px] font-medium text-[var(--nook-ink-muted)]">
                    {locale === "pt" ? "Semente japonesa" : "Japanese seed"}
                  </div>
                  <div className="grid grid-cols-2 gap-2.5 text-xs">
                    {(["camellia", "sakura"] as const).map((id) => {
                      const sel = starterJpSeed === id;
                      return (
                        <button
                          key={id}
                          type="button"
                          aria-pressed={sel}
                          onClick={() => setStarterJpSeed(id)}
                          className={`flex items-center gap-2.5 rounded-xl border px-3 py-2.5 text-left transition-colors ${
                            sel
                              ? "border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)] text-[var(--nook-ink)]"
                              : "border-[var(--nook-border)] bg-[var(--nook-bg)] text-[var(--nook-ink-muted)] hover:border-[var(--nook-border-strong)] hover:text-[var(--nook-ink)]"
                          }`}
                        >
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center">
                            <SpecimenSvg speciesId={id} tier={1} className="h-9 w-9" />
                          </div>
                          <span className="font-medium leading-tight">
                            {getLocalizedSpeciesName(id, locale, 1)}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
                )}

                {showFrSeed && (
                <div className="space-y-1.5">
                  <div className="text-[11px] font-medium text-[var(--nook-ink-muted)]">
                    {locale === "pt" ? "Semente francesa" : "French seed"}
                  </div>
                  <div className="grid grid-cols-2 gap-2.5 text-xs">
                    {(["lavender", "rose"] as const).map((id) => {
                      const sel = starterFrSeed === id;
                      return (
                        <button
                          key={id}
                          type="button"
                          aria-pressed={sel}
                          onClick={() => setStarterFrSeed(id)}
                          className={`flex items-center gap-2.5 rounded-xl border px-3 py-2.5 text-left transition-colors ${
                            sel
                              ? "border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)] text-[var(--nook-ink)]"
                              : "border-[var(--nook-border)] bg-[var(--nook-bg)] text-[var(--nook-ink-muted)] hover:border-[var(--nook-border-strong)] hover:text-[var(--nook-ink)]"
                          }`}
                        >
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center">
                            <SpecimenSvg speciesId={id} tier={1} className="h-9 w-9" />
                          </div>
                          <span className="font-medium leading-tight">
                            {getLocalizedSpeciesName(id, locale, 1)}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
                <Link
                  href="/lessons"
                  onClick={() => setStarterGardenSeeds(starterJpSeed, starterFrSeed)}
                  className="inline-flex items-center rounded-xl bg-[var(--nook-accent)] px-4 py-2.5 text-xs font-semibold text-[var(--nook-accent-ink)] transition-opacity hover:opacity-90"
                >
                  {locale === "pt" ? "Plantar e abrir Lições" : "Plant and open Lessons"}
                </Link>
                {!cloudUser && (
                  <Link
                    href="/settings"
                    className="inline-flex items-center rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] px-4 py-2.5 text-xs font-medium text-[var(--nook-ink)] transition-colors hover:border-[var(--nook-border-strong)] hover:bg-[var(--nook-surface-2)]"
                  >
                    {locale === "pt" ? "Entrar para sincronizar" : "Sign in to sync"}
                  </Link>
                )}
              </div>
            </div>
            );
          })() : !hasUnlockedUnits ? (
            <div className="mx-auto max-w-sm space-y-3 text-center">
              <div className="text-sm font-medium text-[var(--nook-ink)]">
                {locale === "pt"
                  ? "Nenhuma lição liberada para este idioma ainda."
                  : "No lessons unlocked for this language yet."}
              </div>
              <Link
                href="/lessons"
                className="inline-flex items-center rounded-xl border border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)] px-4 py-2 text-xs font-medium text-[var(--nook-accent)] hover:opacity-90"
              >
                {locale === "pt" ? "Abrir Lições" : "Open Lessons"}
              </Link>
            </div>
          ) : (
            <div className="space-y-5 py-1">
              <div className="space-y-1.5">
                <div className="text-xs font-medium text-[var(--nook-accent)]">
                  {endOfQueueCard.eyebrow}
                </div>
                <h3 className="text-lg font-semibold text-[var(--nook-ink)]">
                  {endOfQueueCard.headline}
                </h3>
                <p className="mx-auto max-w-sm text-xs leading-relaxed text-[var(--nook-ink-muted)]">
                  {endOfQueueCard.subtitle}
                </p>
              </div>

              {endOfQueueCard.displayedPlants.length > 0 && (
                <div className="flex items-center justify-center gap-6 py-1">
                  {endOfQueueCard.displayedPlants.map((plant) => {
                    const isBloomedPlant = plant.stage === MAX_PLANT_STAGE;
                    const growth = todayPlantGrowths?.[plant.language];
                    const fromStage =
                      typeof growth?.fromStage === "number" && Number.isFinite(growth.fromStage)
                        ? clampPlantStage(growth.fromStage)
                        : null;
                    const didGrow =
                      !isBloomedPlant && fromStage !== null && fromStage < plant.stage;
                    const speciesName = getLocalizedSpeciesName(plant.speciesId, locale, 1);
                    const stageLabel = getLocalizedStageLabel(plant.stage, locale);
                    return (
                      <div key={plant.language} className="flex flex-col items-center gap-1">
                        <div className="flex h-20 w-20 items-center justify-center">
                          {isBloomedPlant ? (
                            <SpecimenSvg
                              speciesId={plant.speciesId}
                              tier={1}
                              className="h-20 w-20"
                            />
                          ) : (
                            <StageBotanicalSvg stage={plant.stage} className="h-20 w-20" />
                          )}
                        </div>
                        <div className="text-xs font-medium text-[var(--nook-ink)]">
                          {speciesName}
                        </div>
                        <div
                          className={`text-[11px] ${
                            isBloomedPlant || didGrow
                              ? "font-medium text-[var(--nook-accent)]"
                              : "text-[var(--nook-ink-muted)]"
                          }`}
                        >
                          {isBloomedPlant
                            ? `${plant.language} / ${t.study.celebration.fullBloom}`
                            : didGrow && fromStage !== null
                              ? `${plant.language} / ${getLocalizedStageLabel(fromStage, locale)} → ${stageLabel}`
                              : `${plant.language} / ${stageLabel}`}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {(endOfQueueCard.primaryKind || endOfQueueCard.secondaryKind) && (
                <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                  {endOfQueueCard.primaryKind && (
                    <button
                      type="button"
                      onClick={() => {
                        if (endOfQueueCard.primaryKind === "resume_full") {
                          handleResumeFullQueue();
                        } else if (endOfQueueCard.primaryKind === "open_saved") {
                          handleOpenSavedQueue();
                        } else if (endOfQueueCard.primaryKind === "check_drafts") {
                          handleCheckParkedDrafts();
                        } else if (endOfQueueCard.primaryKind === "start_tomorrow") {
                          handleStartTomorrowFromEndCard();
                        }
                      }}
                      className="inline-flex items-center rounded-xl bg-[var(--nook-accent)] px-4 py-2 text-xs font-semibold text-[var(--nook-accent-ink)] transition-opacity hover:opacity-90"
                    >
                      {endOfQueueCard.primaryLabel}
                    </button>
                  )}
                  {(endOfQueueCard.secondaryKind === "open_saved" ||
                    endOfQueueCard.secondaryKind === "check_drafts") && (
                    <button
                      type="button"
                      onClick={
                        endOfQueueCard.secondaryKind === "check_drafts"
                          ? handleCheckParkedDrafts
                          : handleOpenSavedQueue
                      }
                      className="inline-flex items-center rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] px-4 py-2 text-xs font-medium text-[var(--nook-ink-muted)] transition-colors hover:border-[var(--nook-border-strong)] hover:text-[var(--nook-ink)]"
                    >
                      {endOfQueueCard.secondaryLabel}
                    </button>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      ) : (
        <div className="relative space-y-6 rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)] p-5 sm:p-7">
          {/* Card Metadata Line */}
          <div className="flex items-center justify-between gap-2">
            <div className="flex min-w-0 flex-1 flex-nowrap items-center gap-2">
              <span className="shrink-0 rounded-md border border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)] px-2 py-0.5 text-xs font-medium text-[var(--nook-accent)]">
                {isCounterCloze
                  ? t.exerciseTypes.cloze
                  : t.exerciseTypes[currentItem.exerciseType]}
              </span>
              {isKoreaderStudyItem(currentItem) && currentItem.koreaderMeta ? (() => {
                const base = currentItem.koreaderMeta.bcp47.toLowerCase().split("-")[0];
                const langCode = base === "ja" ? "JP" : base.toUpperCase();
                const bookTitle = currentItem.koreaderMeta.book?.trim() || "KOReader";
                const originLabel = `${langCode} / ${bookTitle}`;
                return (
                  <span
                    title={originLabel}
                    className="min-w-0 truncate rounded-md px-1.5 py-0.5 text-xs text-[var(--nook-ink-muted)]"
                  >
                    {originLabel}
                  </span>
                );
              })() : isReaderVocabStudyItem(currentItem) ? (
                <span className="truncate rounded-md px-1.5 py-0.5 text-xs text-[var(--nook-ink-muted)]">
                  {currentItem.language} / {locale === "pt" ? "Externo" : "External"}
                </span>
              ) : currentItem.id.startsWith("doc-") ? (
                <span className="truncate rounded-md px-1.5 py-0.5 text-xs text-[var(--nook-ink-muted)]">
                  {(() => {
                    const isTeacher =
                      currentItem.id.includes("_teacher") ||
                      Boolean(currentItem.sourceRef?.includes("_teacher"));
                    const label = isTeacher
                      ? locale === "pt"
                        ? "Notas de aula"
                        : "Class Notes"
                      : locale === "pt"
                        ? "Minhas notas"
                        : "My Notes";
                    return `${currentItem.language} / ${label}`;
                  })()}
                </span>
              ) : (
                <Link
                  href={
                    defiSubLesson
                      ? `/lessons/${currentItem.unitId}?lesson=${defiSubLesson.index}`
                      : `/lessons/${currentItem.unitId}`
                  }
                  title={
                    locale === "pt"
                      ? `Abrir resumo de ${unit ? `${defiSubLesson ? `Défi ${defiSubLesson.code}` : unit.code} ${unit.title}` : currentItem.unitId}`
                      : `Open ${unit ? `${defiSubLesson ? `Défi ${defiSubLesson.code}` : unit.code} ${unit.title}` : currentItem.unitId} lesson recap`
                  }
                  className="truncate rounded-md border border-transparent px-1.5 py-0.5 text-xs text-[var(--nook-ink-muted)] transition-colors hover:border-[var(--nook-border)] hover:bg-[var(--nook-surface-2)] hover:text-[var(--nook-ink)]"
                >
                  {currentItem.language} /{" "}
                  {unit
                    ? defiSubLesson
                      ? `Défi ${defiSubLesson.code}`
                      : unit.code
                    : currentItem.unitId}
                </Link>
              )}
            </div>

            {/* Sprint / Vocab prep progress pips (4x Right to master) + universal overflow menu */}
            <div className="flex shrink-0 items-center gap-2">
              {(unitStatus === "sprint" || unitStatus === "vocab_prep") &&
                sprintRightCount < SPRINT_MASTERY_THRESHOLD && (
                <div
                  className="inline-flex items-center gap-1"
                  title={
                    unitStatus === "vocab_prep"
                      ? locale === "pt"
                        ? `Vocabulário: ${sprintRightCount}/${SPRINT_MASTERY_THRESHOLD}`
                        : `Vocab prep: ${sprintRightCount}/${SPRINT_MASTERY_THRESHOLD}`
                      : locale === "pt"
                        ? `Domínio Sprint: ${sprintRightCount}/${SPRINT_MASTERY_THRESHOLD}`
                        : `Sprint mastery: ${sprintRightCount}/${SPRINT_MASTERY_THRESHOLD}`
                  }
                  aria-label={
                    unitStatus === "vocab_prep"
                      ? locale === "pt"
                        ? `Vocabulário: ${sprintRightCount} de ${SPRINT_MASTERY_THRESHOLD}`
                        : `Vocab prep: ${sprintRightCount} of ${SPRINT_MASTERY_THRESHOLD}`
                      : locale === "pt"
                        ? `Domínio Sprint: ${sprintRightCount} de ${SPRINT_MASTERY_THRESHOLD}`
                        : `Sprint mastery: ${sprintRightCount} of ${SPRINT_MASTERY_THRESHOLD}`
                  }
                >
                  {Array.from({ length: SPRINT_MASTERY_THRESHOLD }, (_, idx) => {
                    const filled = idx < sprintRightCount;
                    return (
                      <span
                        key={idx}
                        aria-hidden="true"
                        className={`inline-block h-[7px] w-[7px] rounded-full border-[1.5px] transition-colors ${
                          filled
                            ? "border-[var(--nook-accent)] bg-[var(--nook-accent)]"
                            : "border-[var(--nook-border-strong)] bg-transparent"
                        }`}
                      />
                    );
                  })}
                </div>
              )}

              <div ref={cardMenuRef} className="relative">
              <button
                type="button"
                onClick={() => setCardMenuOpen((o) => !o)}
                aria-expanded={cardMenuOpen}
                aria-haspopup="menu"
                aria-label={locale === "pt" ? "Opções do cartão" : "Card options"}
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-transparent text-[var(--nook-ink-muted)] transition-colors hover:border-[var(--nook-border)] hover:bg-[var(--nook-surface-2)] hover:text-[var(--nook-ink)]"
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <circle cx="5" cy="12" r="2" />
                  <circle cx="12" cy="12" r="2" />
                  <circle cx="19" cy="12" r="2" />
                </svg>
              </button>

              {cardMenuOpen && (
                <div
                  role="menu"
                  className="absolute right-0 top-full z-20 mt-1.5 min-w-[188px] rounded-xl border border-[var(--nook-border-strong)] bg-[var(--nook-surface)] p-1.5 shadow-xl"
                >
                  <button
                    type="button"
                    role="menuitem"
                    onClick={
                      effectiveSavedMode ? handleUnsaveCurrent : handleSaveCurrentForLater
                    }
                    className="flex w-full items-center gap-2.5 rounded-lg px-3.5 py-2.5 text-left text-xs font-medium text-[var(--nook-ink)] transition-colors hover:bg-[var(--nook-surface-2)]"
                  >
                    <svg
                      width="14"
                      height="14"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                      className="shrink-0 text-[var(--nook-accent)]"
                    >
                      <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
                    </svg>
                    <span>
                      {effectiveSavedMode
                        ? locale === "pt"
                          ? "Remover dos salvos"
                          : "Remove from saved"
                        : locale === "pt"
                          ? "Salvar para depois"
                          : "Save for later"}
                    </span>
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={handleSkipCurrent}
                    className="flex w-full items-center gap-2.5 rounded-lg px-3.5 py-2.5 text-left text-xs font-medium text-[var(--nook-ink)] transition-colors hover:bg-[var(--nook-surface-2)]"
                  >
                    <svg
                      width="14"
                      height="14"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                      className="shrink-0 text-[var(--nook-ink-muted)]"
                    >
                      <path d="M5 12h14" />
                      <path d="m13 6 6 6-6 6" />
                    </svg>
                    <span>{locale === "pt" ? "Pular" : "Skip"}</span>
                  </button>
                  {isAdmin && isEditableVocabCard(currentItem) && (
                    <button
                      type="button"
                      role="menuitem"
                      onClick={handleOpenEditCurrent}
                      className="flex w-full items-center gap-2.5 rounded-lg px-3.5 py-2.5 text-left text-xs font-medium text-[var(--nook-ink)] transition-colors hover:bg-[var(--nook-surface-2)]"
                    >
                      <svg
                        width="14"
                        height="14"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                        className="shrink-0 text-[var(--nook-ink-muted)]"
                      >
                        <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
                        <path d="m15 5 4 4" />
                      </svg>
                      <span>{locale === "pt" ? "Editar" : "Edit"}</span>
                    </button>
                  )}
                  {isAdmin && (
                    <button
                      type="button"
                      role="menuitem"
                      onClick={handleDeleteCurrent}
                      className="flex w-full items-center gap-2.5 rounded-lg px-3.5 py-2.5 text-left text-xs font-medium text-[var(--nook-danger)] transition-colors hover:bg-[var(--nook-danger-soft)]"
                    >
                      <svg
                        width="14"
                        height="14"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                        className="shrink-0"
                      >
                        <path d="M3 6h18" />
                        <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
                        <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
                      </svg>
                      <span>{locale === "pt" ? "Excluir" : "Delete"}</span>
                    </button>
                  )}
                </div>
              )}
              </div>
            </div>
          </div>

          {/* Modality Body */}
          {currentItem.exerciseType === "kanji" ? (
            <KanjiCanvas
              key={`${currentItem.id}-${cardStep}`}
              payload={currentItem.payload as KanjiPayload}
              autoGuided={state.settings.autoGuidedKanji}
              onGrade={handleGrade}
              askOpen={askOpen}
            />
          ) : currentItem.exerciseType === "speak" ? (
            <SpeakCard
              key={`${currentItem.id}-${cardStep}`}
              language={currentItem.language}
              payload={currentItem.payload as SpeakPayload}
              studiedKanji={studiedBkbKanji}
              aiAllowed={aiAllowed}
              autoPlay={false}
              onGrade={handleGrade}
              onCantSpeakNow={handleCantSpeakNow}
            />
          ) : (
            <>
              {currentItem.exerciseType === "listen" && (
                <ListenCard
                  key={`${currentItem.id}-${cardStep}`}
                  itemId={currentItem.id}
                  payload={currentItem.payload as ListenPayload}
                  language={currentItem.language}
                  studiedKanji={studiedBkbKanji}
                  masteredWords={masteredWords}
                  repIndex={
                    Object.hasOwn(state.reviewStates, currentItem.id)
                      ? (state.reviewStates[currentItem.id]?.fsrsCard.reps ?? 0)
                      : 0
                  }
                  autoPlay={false}
                  onCantListenNow={handleCantListenNow}
                  onAnswered={(isRight) => {
                    if (revealed) return;
                    setEvalResult({ passed: isRight, feedback: "" });
                    setRevealed(true);
                  }}
                />
              )}

              {isCounterCloze && counterClozeStep && (() => {
                const counterGuide = JP_COUNTER_GUIDES[currentItem.id];
                const step = counterClozeStep;
                const answerDisplay = `${step.displayKanji} (${step.reading})`;
                return (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between gap-2 text-xs text-[var(--nook-ink-muted)]">
                      <span>{locale === "pt" ? step.hintPt : step.hintEn}</span>
                      <span className="shrink-0 rounded-full border border-[var(--nook-border)] bg-[var(--nook-bg)] px-2 py-0.5 font-mono text-[11px] tabular-nums text-[var(--nook-ink-muted)]">
                        {step.stepNumber}/{step.totalSteps}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 text-lg leading-loose text-[var(--nook-ink)] sm:text-xl">
                      <span>
                        <RubyText
                          text={step.before}
                          studiedKanji={studiedBkbKanji}
                          masteredWords={masteredWords}
                        />
                      </span>
                      <span className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--nook-border)] bg-[var(--nook-surface-2)] px-3 py-1.5 text-sm">
                        <span className="font-mono text-xs font-semibold text-[var(--nook-accent)]">
                          {step.num} →
                        </span>
                        {evalResult && !evalResult.passed ? (
                          <ClozeSlippedInline
                            typedAnswer={textInput}
                            corrected={step.reading}
                            tone="warn"
                            language="JP"
                          />
                        ) : (
                          <input
                            type="text"
                            readOnly={revealed || evaluating}
                            maxLength={AI_INPUT_LIMITS.exerciseAnswerChars}
                            autoComplete="off"
                            autoCorrect="off"
                            autoCapitalize="none"
                            spellCheck={false}
                            value={textInput}
                            onChange={handleTypedInputChange}
                            onKeyDown={handleClozeInputKeyDown}
                            placeholder={t.study.typePlaceholder}
                            className="w-32 bg-transparent text-base font-medium text-[var(--nook-ink)] focus:outline-none sm:w-40"
                          />
                        )}
                      </span>
                      <span>
                        <RubyText
                          text={step.after}
                          studiedKanji={studiedBkbKanji}
                          masteredWords={masteredWords}
                        />
                      </span>
                    </div>

                    {particleHint && !revealed && (
                      <div
                        role="status"
                        className="rounded-xl border border-[var(--nook-warn-border)] bg-[var(--nook-warn-soft)] px-3.5 py-2.5 text-xs leading-relaxed text-[var(--nook-ink)]"
                      >
                        <strong className="font-semibold text-[var(--nook-warn)]">
                          {locale === "pt" ? "Dica de digitação:" : "Typing tip:"}
                        </strong>{" "}
                        {locale === "pt" ? (
                          <>
                            Digite{" "}
                            <code className="rounded bg-[var(--nook-bg)] px-1 py-0.5 font-mono text-[var(--nook-ink)]">
                              {particleHint.romajiKey}
                            </code>{" "}
                            para a partícula{" "}
                            <strong className="font-semibold">
                              {particleHint.expectedParticle}
                            </strong>{" "}
                            e verifique de novo.
                          </>
                        ) : (
                          <>
                            Type{" "}
                            <code className="rounded bg-[var(--nook-bg)] px-1 py-0.5 font-mono text-[var(--nook-ink)]">
                              {particleHint.romajiKey}
                            </code>{" "}
                            for the particle{" "}
                            <strong className="font-semibold">
                              {particleHint.expectedParticle}
                            </strong>
                            , then check again.
                          </>
                        )}
                      </div>
                    )}

                    {revealed && evalResult && (
                      <div className="space-y-3">
                        <div className="flex items-center justify-between gap-2 rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] px-3.5 py-2.5 text-sm">
                          <div className="min-w-0 space-y-0.5">
                            <div
                              className={`text-xs font-semibold ${
                                evalResult.passed
                                  ? "text-[var(--nook-accent)]"
                                  : "text-[var(--nook-danger)]"
                              }`}
                            >
                              {evalResult.passed ? t.study.correct : t.study.wrong}
                            </div>
                            <div className="font-medium text-[var(--nook-ink)]">
                              {answerDisplay}
                            </div>
                          </div>
                          <ListenButton
                            text={step.reading}
                            language="JP"
                            label={t.common.listen}
                          />
                        </div>

                        {counterGuide && (
                          <div className="space-y-2 border-t border-[var(--nook-border)] pt-3 text-center">
                            <div className="text-xs text-[var(--nook-ink-muted)]">
                              {locale === "pt"
                                ? `Ex.: ${counterGuide.examplesPt}`
                                : `e.g. ${counterGuide.examplesEn}`}
                            </div>
                            <div className="flex flex-wrap items-center justify-center gap-1.5 pt-0.5">
                              {counterGuide.forms.map((form) => (
                                <button
                                  key={form.num}
                                  type="button"
                                  onClick={() => speakText(form.reading, "JP")}
                                  title={
                                    locale === "pt"
                                      ? `Ouvir ${form.reading}`
                                      : `Listen to ${form.reading}`
                                  }
                                  className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs transition-colors hover:border-[var(--nook-accent)] ${
                                    form.num === step.num
                                      ? "border-[var(--nook-accent)] bg-[var(--nook-accent-soft)] font-semibold text-[var(--nook-accent)]"
                                      : form.irregular
                                        ? "border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)] font-medium text-[var(--nook-accent)]"
                                        : "border-[var(--nook-border)] bg-[var(--nook-bg)] text-[var(--nook-ink-muted)] hover:text-[var(--nook-ink)]"
                                  }`}
                                >
                                  <span className="font-mono text-[10px] opacity-70 tabular-nums">
                                    {form.num}
                                  </span>
                                  <span>{form.reading}</span>
                                </button>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })()}

              {!isCounterCloze &&
                (currentItem.exerciseType === "vocab" ||
                  currentItem.exerciseType === "kanji_read") && (() => {
                const isKanjiRead = currentItem.exerciseType === "kanji_read";
                const p = currentItem.payload as Partial<VocabPayload> | undefined;
                const rawWord = typeof p?.word === "string" ? p.word : "";
                const rawReading = typeof p?.reading === "string" ? p.reading : "";
                const rawMeaning = typeof p?.meaning === "string" ? p.meaning : "";
                const rawContextCue = typeof p?.contextCue === "string" ? p.contextCue : "";
                const rawContextSentence =
                  typeof p?.contextSentence === "string" ? p.contextSentence : "";
                const rawExampleSentence =
                  typeof p?.exampleSentence === "string" ? p.exampleSentence : "";
                const rawExampleEnglish =
                  typeof p?.exampleEnglish === "string" ? p.exampleEnglish : "";
                const overrideFront = overrides?.front?.trim();
                const overrideMeaning = resolveCustomOverrideMeaning(overrides, locale);
                const frontChanged = Boolean(
                  overrideFront && overrideFront !== rawWord.trim()
                );
                const displayWord = overrideFront || rawWord;
                const effectiveReading = frontChanged ? undefined : rawReading || undefined;
                const koreaderMeta = currentItem.koreaderMeta;
                const koreaderBcp47 = koreaderMeta?.bcp47;
                const hasContext = Boolean(rawContextSentence.trim());
                const hasExample = Boolean(rawExampleSentence.trim());
                return (
                  <div className="space-y-3 py-6 text-center">
                    <div className="text-4xl font-semibold leading-snug tracking-tight text-[var(--nook-ink)] sm:text-5xl">
                      {currentItem.language === "JP" ? (
                        <RubyText
                          text={displayWord}
                          reading={effectiveReading}
                          kanjiRuby={
                            frontChanged
                              ? undefined
                              : typeof p?.kanjiRuby === "string"
                                ? p.kanjiRuby
                                : undefined
                          }
                          kanjiReadMode={isKanjiRead}
                          studiedKanji={studiedBkbKanji}
                          masteredWords={isKanjiRead ? undefined : masteredWords}
                          scale="display"
                        />
                      ) : (
                        displayWord
                      )}
                    </div>
                    {rawContextCue && (
                      <div className="text-sm text-[var(--nook-ink-muted)]">
                        (
                        {currentItem.language === "JP" ? (
                          <RubyText
                            text={rawContextCue}
                            studiedKanji={studiedBkbKanji}
                            masteredWords={isKanjiRead ? undefined : masteredWords}
                          />
                        ) : (
                          rawContextCue
                        )}
                        )
                      </div>
                    )}
                    <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                      {revealed && (
                        <ListenButton
                          text={resolveVocabSpeechText(
                            displayWord,
                            effectiveReading,
                            currentItem.language
                          )}
                          language={currentItem.language}
                          bcp47={koreaderBcp47}
                          label={t.common.listen}
                        />
                      )}
                      {!revealed && hasContext && (
                        <button
                          type="button"
                          onClick={() => setContextPeeked((v) => !v)}
                          aria-expanded={contextPeeked}
                          className="rounded-full border border-[var(--nook-border)] bg-[var(--nook-bg)] px-2.5 py-1 text-xs text-[var(--nook-ink-muted)] transition-colors hover:border-[var(--nook-border-strong)] hover:text-[var(--nook-ink)]"
                        >
                          {contextPeeked
                            ? t.common.hide
                            : locale === "pt"
                              ? "Contexto"
                              : "Context"}
                        </button>
                      )}
                    </div>
                    {!revealed ? (
                      contextPeeked && hasContext && (
                        <p className="mx-auto max-w-md pt-1 text-sm leading-loose text-[var(--nook-ink-muted)]">
                          {currentItem.language === "JP" ? (
                            <RubyText
                              text={rawContextSentence}
                              studiedKanji={studiedBkbKanji}
                              masteredWords={isKanjiRead ? undefined : masteredWords}
                            />
                          ) : (
                            rawContextSentence
                          )}
                        </p>
                      )
                    ) : (
                      <div className="mx-auto max-w-md space-y-2 border-t border-[var(--nook-border)] pt-3">
                        {!frontChanged &&
                          rawReading &&
                          rawReading.trim() !== displayWord.trim() && (
                            <div className="text-base font-medium text-[var(--nook-accent)]">
                              {rawReading}
                            </div>
                          )}
                        {(() => {
                          const displayMeaning = normalizeCardDefinition(
                            overrideMeaning ||
                              koreaderMeta?.nativeDefinition?.trim() ||
                              rawMeaning
                          );
                          const cleanExampleTranslation = rawExampleEnglish.trim();
                          const showExampleTranslation =
                            Boolean(cleanExampleTranslation) &&
                            normalizeCardDefinition(cleanExampleTranslation).toLowerCase() !==
                              displayMeaning.toLowerCase();
                          return (
                            <>
                              <div className="whitespace-pre-line text-base font-medium leading-relaxed text-[var(--nook-ink)]">
                                {displayMeaning}
                              </div>
                              {(hasExample || showExampleTranslation) && (
                                <div className="space-y-1 pt-2 text-sm leading-relaxed text-[var(--nook-ink-muted)]">
                                  {hasExample && (
                                    <div className="flex items-center justify-center gap-1.5 text-sm leading-loose text-[var(--nook-ink)] sm:text-base">
                                      <span>
                                        {currentItem.language === "JP" ? (
                                          <RubyText text={rawExampleSentence} showAll />
                                        ) : (
                                          rawExampleSentence
                                        )}
                                      </span>
                                      <button
                                        type="button"
                                        onClick={() =>
                                          speakText(
                                            resolveVocabExampleSpeechText(
                                              rawExampleSentence,
                                              displayWord,
                                              effectiveReading,
                                              currentItem.language
                                            ),
                                            currentItem.language,
                                            koreaderBcp47 ? { bcp47: koreaderBcp47 } : undefined
                                          )
                                        }
                                        title={
                                          locale === "pt"
                                            ? "Ouvir frase de exemplo"
                                            : "Listen to example sentence"
                                        }
                                        aria-label={
                                          locale === "pt"
                                            ? "Ouvir frase de exemplo"
                                            : "Listen to example sentence"
                                        }
                                        className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[var(--nook-ink-subtle)] transition-colors hover:bg-[var(--nook-surface-2)] hover:text-[var(--nook-accent)]"
                                      >
                                        <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                                          <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                                          <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                                        </svg>
                                      </button>
                                    </div>
                                  )}
                                  {showExampleTranslation && (
                                    <div className="text-[var(--nook-ink-subtle)]">
                                      {rawExampleEnglish}
                                    </div>
                                  )}
                                </div>
                              )}
                            </>
                          );
                        })()}
                      </div>
                    )}
                  </div>
                );
              })()}

              {currentItem.exerciseType === "nuance" && (() => {
                const p = currentItem.payload as Partial<NuancePayload> | undefined;
                const promptText = typeof p?.prompt === "string" ? p.prompt : "";
                const options = Array.isArray(p?.options)
                  ? p.options
                      .filter((o): o is NonNullable<NuancePayload["options"][number]> =>
                        Boolean(o && typeof o === "object")
                      )
                      .map((o) => ({
                        text: typeof o.text === "string" ? o.text : "",
                        correct: Boolean(o.correct),
                        explanation: typeof o.explanation === "string" ? o.explanation : "",
                      }))
                  : [];
                const pickedOpt = selectedNuance !== null ? (options[selectedNuance] ?? null) : null;
                const correctOpt = options.find((o) => o.correct) ?? null;
                const nuanceSegments = computeNuanceOptionSegments(
                  options.map((o) => o.text),
                  currentItem.language
                );
                const renderNuanceText = (text: string) =>
                  currentItem.language === "JP" ? (
                    <RubyText
                      text={text}
                      studiedKanji={studiedBkbKanji}
                      masteredWords={masteredWords}
                    />
                  ) : (
                    text
                  );
                const combinedWrongExplanation = pickedOpt
                  ? combineNuanceWrongExplanation(
                      pickedOpt.explanation,
                      correctOpt?.explanation
                    )
                  : "";
                const cleanCorrectExplanation = pickedOpt
                  ? stripLeadingCorrectPraise(pickedOpt.explanation) || pickedOpt.explanation
                  : "";
                return (
                  <div className="space-y-4">
                    <p className="text-sm leading-loose text-[var(--nook-ink)] sm:text-base">
                      {currentItem.language === "JP" ? (
                        <RubyText
                          text={promptText}
                          studiedKanji={studiedBkbKanji}
                          masteredWords={masteredWords}
                        />
                      ) : (
                        promptText
                      )}
                    </p>
                    <div className="space-y-2.5">
                      {options.map((opt, idx) => {
                        let cls =
                          "border-[var(--nook-border)] bg-[var(--nook-bg)] text-[var(--nook-ink)] hover:border-[var(--nook-border-strong)]";
                        if (selectedNuance !== null) {
                          if (opt.correct) {
                            cls =
                              "border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)] text-[var(--nook-ink)]";
                          } else if (idx === selectedNuance) {
                            cls =
                              "border-[var(--nook-warn-border)] bg-[var(--nook-warn-soft)] text-[var(--nook-ink)]";
                          } else {
                            cls =
                              "border-[var(--nook-border)] bg-[var(--nook-bg)] text-[var(--nook-ink-muted)] opacity-55";
                          }
                        }
                        const optionClass = `w-full rounded-xl border p-3.5 text-left transition-colors ${cls}`;
                        const diffSegments = nuanceSegments?.[idx] ?? null;
                        const optionInner = (
                          <div className="text-sm font-medium leading-loose">
                            {diffSegments ? (
                              currentItem.language === "JP" ? (
                                <RubyText
                                  text={opt.text}
                                  studiedKanji={studiedBkbKanji}
                                  masteredWords={masteredWords}
                                  highlightRanges={{
                                    ranges: getNuanceDiffRanges(diffSegments),
                                    className: "font-semibold text-[var(--nook-ink)]",
                                    dimClassName: "font-normal text-[var(--nook-ink-muted)]",
                                  }}
                                />
                              ) : (
                                <>
                                  {diffSegments.map((seg, segIdx) => (
                                    <span
                                      key={segIdx}
                                      className={
                                        seg.diff
                                          ? "font-semibold text-[var(--nook-ink)]"
                                          : "font-normal text-[var(--nook-ink-muted)]"
                                      }
                                    >
                                      {renderNuanceText(seg.text)}
                                    </span>
                                  ))}
                                </>
                              )
                            ) : (
                              renderNuanceText(opt.text)
                            )}
                          </div>
                        );
                        if (selectedNuance !== null) {
                          return (
                            <div key={idx} className={`${optionClass} select-text`}>
                              {optionInner}
                            </div>
                          );
                        }
                        return (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => {
                              setSelectedNuance(idx);
                              setRevealed(true);
                            }}
                            className={optionClass}
                          >
                            {optionInner}
                          </button>
                        );
                      })}
                    </div>
                    {pickedOpt && (
                      <div
                        className={`space-y-1 rounded-xl border p-3.5 ${
                          pickedOpt.correct
                            ? "border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)]"
                            : "border-[var(--nook-warn-border)] bg-[var(--nook-warn-soft)]"
                        }`}
                      >
                        <div
                          className={`text-xs font-semibold ${
                            pickedOpt.correct
                              ? "text-[var(--nook-accent)]"
                              : "text-[var(--nook-warn)]"
                          }`}
                        >
                          {pickedOpt.correct ? t.study.correct : t.study.wrong}
                        </div>
                        <p
                          className={`text-sm text-[var(--nook-ink)] ${
                            currentItem.language === "JP" ? "leading-[2]" : "leading-relaxed"
                          }`}
                        >
                          {currentItem.language === "JP" ? (
                            <RubyText
                              text={
                                pickedOpt.correct
                                  ? cleanCorrectExplanation
                                  : combinedWrongExplanation
                              }
                              showAll
                            />
                          ) : pickedOpt.correct ? (
                            cleanCorrectExplanation
                          ) : (
                            combinedWrongExplanation
                          )}
                        </p>
                      </div>
                    )}
                  </div>
                );
              })()}

              {currentItem.exerciseType === "reading" && (() => {
                const p = currentItem.payload as Partial<ReadingPayload> | undefined;
                const segments = Array.isArray(p?.segments)
                  ? p.segments.filter((s): s is ReadingPayload["segments"][number] =>
                      Boolean(s && typeof s === "object")
                    )
                  : [];
                const fullPassage = segments
                  .map((s) =>
                    typeof s.kanji === "string" && s.kanji
                      ? s.kanji
                      : typeof s.text === "string"
                        ? s.text
                        : ""
                  )
                  .join("");
                return (
                  <div className="space-y-4">
                    <div className="flex justify-end">
                      <ListenButton
                        text={fullPassage}
                        language={currentItem.language}
                        label={t.common.listen}
                      />
                    </div>
                    <p className="text-lg leading-loose text-[var(--nook-ink)] sm:text-xl">
                      {segments.map((seg, i) => {
                        if (typeof seg.kanji !== "string" || !seg.kanji) {
                          return <span key={i}>{typeof seg.text === "string" ? seg.text : ""}</span>;
                        }
                        const safeFurigana =
                          typeof seg.furigana === "string" ? seg.furigana : undefined;
                        const nextSeg = segments[i + 1];
                        const followingPlain =
                          nextSeg && !nextSeg.kanji && typeof nextSeg.text === "string"
                            ? nextSeg.text
                            : "";
                        const autoShow = !isRubyTokenMastered(
                          seg.kanji,
                          safeFurigana,
                          followingPlain,
                          masteredWords
                        );
                        return (
                          <ruby
                            key={i}
                            onClick={() =>
                              setShownFurigana((prev) => ({ ...prev, [i]: !prev[i] }))
                            }
                            className={`furi-word ${autoShow || shownFurigana[i] ? "shown" : ""}`}
                          >
                            {seg.kanji}
                            <rt>{safeFurigana ?? ""}</rt>
                          </ruby>
                        );
                      })}
                    </p>
                    {revealed && (
                      <div className="border-t border-[var(--nook-border)] pt-3 text-sm leading-relaxed text-[var(--nook-ink-muted)]">
                        {typeof p?.translation === "string" ? p.translation : ""}
                      </div>
                    )}
                  </div>
                );
              })()}

              {currentItem.exerciseType === "cloze" && (() => {
                const p = currentItem.payload as Partial<ClozePayload> | undefined;
                const clozeCue = typeof p?.cue === "string" ? p.cue : "";
                const clozeBefore = typeof p?.before === "string" ? p.before : "";
                const clozeAfter = typeof p?.after === "string" ? p.after : "";
                const clozeBaseVerb = typeof p?.baseVerb === "string" ? p.baseVerb : "";
                const clozeAnswerDisplay =
                  typeof p?.answerDisplay === "string" ? p.answerDisplay : "";
                const clozeAcceptedAnswers = Array.isArray(p?.acceptedAnswers)
                  ? p.acceptedAnswers.filter((a): a is string => typeof a === "string")
                  : undefined;
                return (
                  <div className="space-y-4">
                    {clozeCue && !/\[blank\]|_{2,}/i.test(clozeCue) && (
                      <div className="text-sm leading-snug text-[var(--nook-ink-muted)]">
                        <LinkedCueText text={clozeCue} language={currentItem.language} />
                      </div>
                    )}
                    <div className="flex flex-wrap items-center gap-2 text-lg leading-loose text-[var(--nook-ink)] sm:text-xl">
                      <span>
                        {currentItem.language === "JP" ? (
                          <RubyText
                            text={clozeBefore}
                            studiedKanji={studiedBkbKanji}
                            masteredWords={masteredWords}
                          />
                        ) : (
                          clozeBefore
                        )}
                      </span>
                      <span className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--nook-border)] bg-[var(--nook-surface-2)] px-3 py-1.5 text-sm">
                        {clozeBaseVerb.trim() && (
                          <span className="text-xs text-[var(--nook-ink-muted)]">
                            {currentItem.language === "JP" ? (
                              <RubyText
                                text={clozeBaseVerb}
                                studiedKanji={studiedBkbKanji}
                                masteredWords={masteredWords}
                              />
                            ) : (
                              clozeBaseVerb
                            )}{" "}
                            →
                          </span>
                        )}
                        {(evalResult?.passed && evalResult.accentHint) ||
                        (evalResult && !evalResult.passed) ? (
                          <ClozeSlippedInline
                            typedAnswer={textInput}
                            corrected={evalResult.accentHint ?? clozeAnswerDisplay}
                            tone={evalResult.passed ? "accent" : "warn"}
                            extractAccentSpan={Boolean(evalResult.accentHint)}
                            language={currentItem.language}
                            acceptedAnswers={clozeAcceptedAnswers}
                          />
                        ) : (
                          <input
                            type="text"
                            readOnly={revealed || evaluating}
                            maxLength={AI_INPUT_LIMITS.exerciseAnswerChars}
                            autoComplete="off"
                            autoCorrect="off"
                            autoCapitalize="none"
                            spellCheck={false}
                            value={textInput}
                            onChange={handleTypedInputChange}
                            onKeyDown={handleClozeInputKeyDown}
                            placeholder={t.study.typePlaceholder}
                            className="w-36 bg-transparent text-base font-medium text-[var(--nook-ink)] focus:outline-none sm:w-44"
                          />
                        )}
                      </span>
                      <span>
                        {currentItem.language === "JP" ? (
                          <RubyText
                            text={clozeAfter}
                            studiedKanji={studiedBkbKanji}
                            masteredWords={masteredWords}
                          />
                        ) : (
                          clozeAfter
                        )}
                      </span>
                    </div>
                    {particleHint && !revealed && (
                      <div
                        role="status"
                        className="rounded-xl border border-[var(--nook-warn-border)] bg-[var(--nook-warn-soft)] px-3.5 py-2.5 text-xs leading-relaxed text-[var(--nook-ink)]"
                      >
                        <strong className="font-semibold text-[var(--nook-warn)]">
                          {locale === "pt" ? "Dica de digitação:" : "Typing tip:"}
                        </strong>{" "}
                        {locale === "pt" ? (
                          <>
                            Digite{" "}
                            <code className="rounded bg-[var(--nook-bg)] px-1 py-0.5 font-mono text-[var(--nook-ink)]">
                              {particleHint.romajiKey}
                            </code>{" "}
                            para a partícula{" "}
                            <strong className="font-semibold">
                              {particleHint.expectedParticle}
                            </strong>{" "}
                            e verifique de novo.
                          </>
                        ) : (
                          <>
                            Type{" "}
                            <code className="rounded bg-[var(--nook-bg)] px-1 py-0.5 font-mono text-[var(--nook-ink)]">
                              {particleHint.romajiKey}
                            </code>{" "}
                            for the particle{" "}
                            <strong className="font-semibold">
                              {particleHint.expectedParticle}
                            </strong>
                            , then check again.
                          </>
                        )}
                      </div>
                    )}
                    {evalResult && (
                      <ClozeFeedbackCard
                        passed={evalResult.passed}
                        feedback={evalResult.feedback}
                        mistakeHint={evalResult.mistakeHint}
                        expectedDisplay={clozeAnswerDisplay}
                        acceptedAnswers={clozeAcceptedAnswers}
                        typedAnswer={textInput}
                        accentHint={evalResult.accentHint}
                        inlineSlipShown={Boolean(evalResult.accentHint)}
                        inlineWrongShown={!evalResult.passed}
                        language={currentItem.language}
                      />
                    )}
                  </div>
                );
              })()}

              {(currentItem.exerciseType === "transform" ||
                currentItem.exerciseType === "produce") && (() => {
                const p = currentItem.payload as Partial<TransformPayload & ProducePayload> | undefined;
                const cue = typeof p?.cue === "string" ? p.cue : "";
                const sampleAnswer = typeof p?.sampleAnswer === "string" ? p.sampleAnswer : "";
                const sourceSentence =
                  typeof p?.sourceSentence === "string" ? p.sourceSentence : "";
                const placeholder = typeof p?.placeholder === "string" ? p.placeholder : "";
                const isProduce = currentItem.exerciseType === "produce";
                const produceLabel =
                  currentItem.language === "JP"
                    ? locale === "pt"
                      ? "Como dizer em japonês"
                      : "Express in Japanese"
                    : locale === "pt"
                      ? "Como dizer em francês"
                      : "Express in French";
                const producePlaceholder =
                  currentItem.language === "JP"
                    ? locale === "pt"
                      ? "Escreva em japonês..."
                      : "Write in Japanese..."
                    : locale === "pt"
                      ? "Escreva em francês..."
                      : "Write in French...";
                const activeMinorSlips =
                  revealed && evalResult?.passed && evalResult.minorSlips?.length
                    ? evalResult.minorSlips
                    : null;
                const resolvedModelAnswer = evalResult?.modelAnswer ?? sampleAnswer;
                const wrongInlineDiff = (() => {
                  if (!revealed || !evalResult || evalResult.passed || !textInput.trim()) return null;
                  const isJp = currentItem.language === "JP";
                  const diffTarget =
                    isJp && !/[\u3400-\u9fff\uf900-\ufaff々〆]/.test(textInput)
                      ? (resolveJapaneseModelKana(
                          resolvedModelAnswer,
                          evalResult.modelAnswerKana
                        ) ?? resolvedModelAnswer)
                      : resolvedModelAnswer;
                  if (isJp && /\[[^\]]*\]/.test(diffTarget)) return null;
                  return computeInlineSentenceDiff(textInput, diffTarget, currentItem.language);
                })();
                return (
                  <div className="space-y-3.5">
                    {isProduce ? (
                      <div className="space-y-1.5">
                        <div className="text-xs font-medium text-[var(--nook-accent)]">
                          {produceLabel}
                        </div>
                        <div className="rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] px-4 py-3 text-sm font-medium leading-relaxed text-[var(--nook-ink)]">
                          <LinkedCueText text={cue} language={currentItem.language} />
                        </div>
                      </div>
                    ) : (
                      <>
                        <div className="text-sm font-medium text-[var(--nook-ink)]">
                          <LinkedCueText text={cue} language={currentItem.language} />
                        </div>
                        {sourceSentence && (
                          <div className="rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] p-3.5 text-sm italic leading-loose text-[var(--nook-ink-muted)]">
                            “
                            {currentItem.language === "JP" ? (
                              <RubyText
                                text={sourceSentence}
                                studiedKanji={studiedBkbKanji}
                                masteredWords={masteredWords}
                              />
                            ) : (
                              sourceSentence
                            )}
                            ”
                          </div>
                        )}
                      </>
                    )}
                    {activeMinorSlips ? (
                      <SlippedAnswerPreview answer={textInput} minorSlips={activeMinorSlips} />
                    ) : wrongInlineDiff ? (
                      <WrongAnswerInlineDiff
                        ops={wrongInlineDiff}
                        language={currentItem.language}
                      />
                    ) : revealed && !textInput.trim() ? null : (
                      <div className="space-y-1.5">
                        {!revealed &&
                          isOnline &&
                          Boolean(matchedOfflineDraft) && (
                            <p className="text-xs font-medium text-[var(--nook-accent)]">
                              {locale === "pt"
                                ? "Salvo offline. Edite ou corrija agora."
                                : "Saved while offline. Edit or check now."}
                            </p>
                          )}
                        <textarea
                          rows={4}
                          readOnly={revealed || evaluating}
                          maxLength={AI_INPUT_LIMITS.exerciseAnswerChars}
                          autoComplete="off"
                          autoCorrect="off"
                          autoCapitalize="none"
                          spellCheck={false}
                          value={textInput}
                          onChange={handleTypedInputChange}
                          onPaste={answerLimitWarning.handlePaste}
                          onKeyDown={answerLimitWarning.handleKeyDown}
                          placeholder={isProduce ? producePlaceholder : placeholder}
                          className="min-h-[120px] w-full rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] p-4 text-base leading-relaxed text-[var(--nook-ink)] placeholder:text-[var(--nook-ink-subtle)] focus:border-[var(--nook-accent-border)] focus:outline-none"
                        />
                      </div>
                    )}
                    {!revealed && answerLimitWarning.reason && (
                      <p className={INPUT_LIMIT_WARNING_CLASS}>
                        {formatInputLimitWarning({
                          reason: answerLimitWarning.reason,
                          maxChars: AI_INPUT_LIMITS.exerciseAnswerChars,
                          isPt: locale === "pt",
                        })}
                      </p>
                    )}
                    {evalError && (
                      <div className="flex items-center justify-between gap-2.5 rounded-xl border border-[var(--nook-border)] bg-[var(--nook-surface-2)] px-3.5 py-2.5 text-xs text-[var(--nook-ink-muted)]">
                        <div className="flex min-w-0 items-center gap-2">
                          {!isOnline ? (
                            <svg
                              width="14"
                              height="14"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="1.9"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              className="shrink-0 opacity-80"
                              aria-hidden="true"
                            >
                              <line x1="2" y1="2" x2="22" y2="22" />
                              <path d="M8.5 16.5a5 5 0 0 1 7 0" />
                              <path d="M5 12.859a10 10 0 0 1 5.17-2.69" />
                              <path d="M19 12.859a10 10 0 0 0-2.007-1.523" />
                              <line x1="12" y1="20" x2="12.01" y2="20" />
                            </svg>
                          ) : (
                            <svg
                              width="14"
                              height="14"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="1.9"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              className="shrink-0 opacity-80"
                              aria-hidden="true"
                            >
                              <circle cx="12" cy="12" r="10" />
                              <line x1="12" y1="8" x2="12" y2="12" />
                              <line x1="12" y1="16" x2="12.01" y2="16" />
                            </svg>
                          )}
                          <span>{evalError}</span>
                        </div>
                        <button
                          type="button"
                          disabled={evaluating}
                          onClick={() => void checkClozeOrProduction()}
                          title={evaluating ? t.common.checking : t.common.retry}
                          aria-label={evaluating ? t.common.checking : t.common.retry}
                          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[var(--nook-border)] bg-[var(--nook-surface)] text-[var(--nook-ink)] transition-opacity hover:opacity-85 disabled:opacity-50"
                        >
                          <svg
                            width="15"
                            height="15"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            className={evaluating ? "animate-spin" : undefined}
                            aria-hidden="true"
                          >
                            <path d="M21 12a9 9 0 1 1-2.64-6.36" />
                            <polyline points="21 3 21 9 15 9" />
                          </svg>
                        </button>
                      </div>
                    )}
                    {evalResult && (
                      <ProductionFeedbackCard
                        passed={evalResult.passed}
                        feedback={evalResult.feedback}
                        modelAnswer={resolvedModelAnswer}
                        modelAnswerKana={evalResult.modelAnswerKana}
                        userAnswer={textInput}
                        minorSlips={evalResult.minorSlips}
                        inlineDiffShown={Boolean(wrongInlineDiff)}
                        language={currentItem.language}
                      />
                    )}
                  </div>
                );
              })()}

              {/* Footer Actions (non-Kanji, non-Speak) */}
              {(revealed ||
                (currentItem.exerciseType !== "nuance" &&
                  currentItem.exerciseType !== "listen")) && (() => {
                const isAiGradedCard = isAiOnlyExerciseType(currentItem.exerciseType);
                const showSaveOfflineDraft =
                  !revealed &&
                  isAiGradedCard &&
                  (!isOnline || Boolean(evalError)) &&
                  textInput.trim().length > 0;
                return (
                <div
                  className={`flex items-center gap-3 pt-1 ${
                    showSaveOfflineDraft ? "justify-between" : "justify-end"
                  }`}
                >
                  {!revealed ? (() => {
                    const isSelfRevealCard =
                      !isCounterCloze &&
                      (currentItem.exerciseType === "vocab" ||
                        currentItem.exerciseType === "kanji_read" ||
                        currentItem.exerciseType === "reading");
                    if (showSaveOfflineDraft) {
                      return (
                        <>
                          <span className="text-xs text-[var(--nook-ink-muted)]">
                            {!isOnline
                              ? locale === "pt"
                                ? "Offline. O rascunho volta online."
                                : "Offline. Draft returns when online."
                              : locale === "pt"
                                ? "Volta quando a IA responder"
                                : "Returns when AI is back"}
                          </span>
                          <button
                            type="button"
                            disabled={evaluating || !textInput.trim()}
                            onClick={handleSaveOfflineDraft}
                            className="inline-flex shrink-0 items-center rounded-xl border border-[var(--nook-warn-border)] bg-[var(--nook-warn-soft)] px-4 py-2 text-xs font-semibold text-[var(--nook-warn)] transition-opacity hover:opacity-90 disabled:opacity-50"
                          >
                            <span>{locale === "pt" ? "Salvar rascunho" : "Save draft"}</span>
                          </button>
                        </>
                      );
                    }
                    return (
                      <button
                        type="button"
                        disabled={evaluating}
                        onClick={() =>
                          isSelfRevealCard ? setRevealed(true) : checkClozeOrProduction()
                        }
                        className="inline-flex items-center gap-2 rounded-xl bg-[var(--nook-accent)] px-5 py-2 text-xs font-semibold text-[var(--nook-accent-ink)] hover:opacity-90 disabled:opacity-50"
                      >
                        <span>
                          {evaluating
                            ? t.common.checking
                            : isSelfRevealCard
                              ? t.common.reveal
                              : t.common.check}
                        </span>
                      </button>
                    );
                  })() : !isCounterCloze &&
                    (currentItem.exerciseType === "vocab" ||
                      currentItem.exerciseType === "kanji_read" ||
                      currentItem.exerciseType === "reading") ? (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={Boolean(pendingAdvance)}
                        onClick={() => handleGrade(false)}
                        className="inline-flex items-center gap-2 rounded-xl bg-[var(--nook-danger-soft)] px-5 py-2 text-xs font-semibold text-[var(--nook-danger)] hover:opacity-90 disabled:opacity-50"
                      >
                        <span>{t.common.wrong}</span>
                      </button>
                      <button
                        type="button"
                        disabled={Boolean(pendingAdvance)}
                        onClick={() => handleGrade(true)}
                        className="inline-flex items-center gap-2 rounded-xl bg-[var(--nook-accent)] px-5 py-2 text-xs font-semibold text-[var(--nook-accent-ink)] hover:opacity-90 disabled:opacity-50"
                      >
                        <span>{t.common.right}</span>
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      disabled={Boolean(pendingAdvance)}
                      onClick={handleContinueAutoGraded}
                      className="inline-flex items-center gap-2 rounded-xl bg-[var(--nook-accent)] px-5 py-2 text-xs font-semibold text-[var(--nook-accent-ink)] hover:opacity-90 disabled:opacity-50"
                    >
                      <span>{t.common.continue}</span>
                      <kbd className="hidden font-mono text-[10px] font-normal opacity-65 sm:inline">
                        ↵
                      </kbd>
                    </button>
                  )}
                </div>
                );
              })()}
            </>
          )}

          {/* Calm Instant Toast */}
          {toastMsg && (
            <div className="rounded-lg border border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)] px-3 py-2 text-xs text-[var(--nook-accent)]">
              {toastMsg}
            </div>
          )}
        </div>
      )}

      {/* Bottom row outside the card: subtle Undo arrow (left) */}
      {(activeDeletedUndo || activeSavedActionUndo || activeSkippedUndo || lastRepUndo) && (
        <div className="flex items-center pt-0.5">
          <button
            type="button"
            onClick={handleUndo}
            aria-label={t.common.undo}
            title={`${t.common.undo} (Z)`}
            className="inline-flex items-center justify-center rounded-lg p-2 -ml-1 text-[var(--nook-ink-subtle)] transition-colors hover:bg-[var(--nook-surface)] hover:text-[var(--nook-ink-muted)]"
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M9 14 4 9l5-5" />
              <path d="M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5a5.5 5.5 0 0 1-5.5 5.5H11" />
            </svg>
          </button>
        </div>
      )}

      {isAdmin && editModalOpen && isEditableVocabCard(currentItem) && currentItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={locale === "pt" ? "Editar cartão" : "Edit card"}
          onMouseDown={(e) => {
            editBackdropPressRef.current = e.target === e.currentTarget;
          }}
          onClick={(e) => {
            // A drag that starts inside the form and ends on the backdrop also fires click here
            if (e.target === e.currentTarget && editBackdropPressRef.current) setEditModalOpen(false);
            editBackdropPressRef.current = false;
          }}
          onKeyDown={(e) => {
            if (e.key === "Escape" && !e.nativeEvent.isComposing && e.keyCode !== 229) {
              setEditModalOpen(false);
            }
          }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
        >
          <form
            onSubmit={handleSaveEditCurrent}
            className="w-full max-w-md space-y-4 rounded-2xl border border-[var(--nook-border-strong)] bg-[var(--nook-surface)] p-5 shadow-2xl"
          >
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-semibold text-[var(--nook-ink)]">
                {locale === "pt" ? "Editar cartão" : "Edit card"}
              </h2>
              <button
                type="button"
                onClick={() => setEditModalOpen(false)}
                aria-label={locale === "pt" ? "Fechar" : "Close"}
                className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-[var(--nook-ink-muted)] transition-colors hover:bg-[var(--nook-surface-2)] hover:text-[var(--nook-ink)]"
              >
                ×
              </button>
            </div>

            <div className="space-y-3">
              <label className="block space-y-1.5">
                <span className="block text-xs font-medium text-[var(--nook-ink-muted)]">
                  {locale === "pt" ? "Palavra" : "Word"}
                </span>
                <input
                  type="text"
                  autoFocus
                  value={editFront}
                  onChange={(e) => setEditFront(e.target.value)}
                  className="w-full rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] px-3 py-2 text-sm text-[var(--nook-ink)] focus:border-[var(--nook-accent-border)] focus:outline-none"
                />
              </label>

              <label className="block space-y-1.5">
                <span className="block text-xs font-medium text-[var(--nook-ink-muted)]">
                  {locale === "pt" ? "Significado" : "Meaning"}
                </span>
                <textarea
                  rows={3}
                  value={editMeaning}
                  onChange={(e) => setEditMeaning(e.target.value)}
                  className="w-full resize-y rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] px-3 py-2 text-sm text-[var(--nook-ink)] focus:border-[var(--nook-accent-border)] focus:outline-none"
                />
              </label>
            </div>

            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setEditModalOpen(false)}
                className="rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] px-3.5 py-2 text-xs font-medium text-[var(--nook-ink-muted)] transition-colors hover:border-[var(--nook-border-strong)] hover:text-[var(--nook-ink)]"
              >
                {locale === "pt" ? "Cancelar" : "Cancel"}
              </button>
              <button
                type="submit"
                className="rounded-xl bg-[var(--nook-accent)] px-4 py-2 text-xs font-semibold text-[var(--nook-accent-ink)] transition-opacity hover:opacity-90"
              >
                {locale === "pt" ? "Salvar" : "Save"}
              </button>
            </div>
          </form>
        </div>
      )}
    </section>
  );
}
