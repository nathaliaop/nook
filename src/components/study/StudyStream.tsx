"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  formatInputLimitWarning,
  INPUT_LIMIT_WARNING_CLASS,
  useInputLimitWarning,
} from "@/hooks/useInputLimitWarning";
import { AI_INPUT_LIMITS } from "@/lib/ai/input-limits";
import { getStudyThreadKey } from "@/lib/ask-threads";
import {
  checkClozeAnswer,
  matchesSampleAnswerExactly,
  type JpParticleTypingHint,
} from "@/lib/formation-drill";
import { convertJapaneseRomajiAtCaret, finalizeJapaneseRomaji } from "@/lib/romaji";
import {
  canStartTomorrowEarly,
  isAiOnlyExerciseType,
  isNewStudyItem,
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
import { resolveExerciseVariant } from "@/lib/exercise-variants";
import {
  isKoreaderStudyItem,
  isReaderVocabStudyItem,
  koreaderCardMatchesCoreLanguage,
  mapKoreaderCardToStudyItem,
} from "@/lib/koreader-study";
import { filterUnlockedSavedItems } from "@/lib/saved-for-later";
import { useNook } from "@/context/NookProvider";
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
import { SpecimenSvg, StageBotanicalSvg } from "@/components/garden/BotanicalSvg";
import { KanjiCanvas } from "./KanjiCanvas";
import { DayCompleteCard } from "./DayCompleteCard";
import { LinkedCueText } from "./LinkedCueText";
import { ListenCard } from "./ListenCard";
import {
  ClozeFeedbackCard,
  ClozeSlippedInline,
  ProductionFeedbackCard,
  SlippedAnswerPreview,
} from "./ProductionFeedbackCard";
import type { MinorSlip } from "@/lib/minor-slips";
import { RubyText } from "./RubyText";
import { SpeakCard } from "./SpeakCard";
import type {
  BotanicalSpeciesId,
  ClozePayload,
  KanjiPayload,
  ListenPayload,
  NuancePayload,
  ProducePayload,
  ReadingPayload,
  SpeakPayload,
  StudyItem,
  TransformPayload,
  UiLocale,
  VocabPayload,
} from "@/types/nook";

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
    quickOnly,
    canSpeak,
    snoozeSpeakOneHour,
    canListen,
    snoozeListenOneHour,
    focusUnitId,
    setFocusUnitId,
    dayJustCompleted,
    activeBloomedSpecies,
    todayPlantGrowths,
    dismissDayCompleteAndPlant,
    reopenDayComplete,
    startTomorrowEarly,
    setStarterGardenSeeds,
    recordRep,
    lastRepUndo,
    undoLastRep,
    savedForLaterIds,
    saveForLater,
    removeFromSavedForLater,
    setPinnedStudyCard,
    koreaderCards,
    editItem,
    getLessonKaiwaAudioUrl,
    cloudUser,
    cloudSyncReady,
    isAdmin,
    aiAllowed,
  } = useNook();

  const [starterJpSeed, setStarterJpSeed] = useState<BotanicalSpeciesId>("camellia");
  const [starterFrSeed, setStarterFrSeed] = useState<BotanicalSpeciesId>("lavender");
  const [keepStudyingBaseline, setKeepStudyingBaseline] = useState<Record<string, number>>(() => {
    if (typeof window === "undefined") return {};
    try {
      const raw = window.localStorage.getItem("nook_keep_studying_baseline_v1");
      if (!raw) return {};
      const parsed = JSON.parse(raw) as Record<string, unknown>;
      if (!parsed || typeof parsed !== "object") return {};
      const out: Record<string, number> = {};
      for (const [k, v] of Object.entries(parsed)) {
        if (typeof v === "number" && Number.isFinite(v) && v > 0) {
          out[k] = v;
        }
      }
      return out;
    } catch {
      return {};
    }
  });

  const lastVocabAutoPlayedRef = useRef<string | null>(null);
  const audioAutoPlayActive = canListen && Boolean(state.settings.autoPlayAudio);
  const [cardStep, setCardStep] = useState(0);
  const [cursor, setCursor] = useState(0);
  const [savedMode, setSavedMode] = useState(false);
  const [cardMenuOpen, setCardMenuOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editFront, setEditFront] = useState("");
  const [editMeaning, setEditMeaning] = useState("");
  const cardMenuRef = useRef<HTMLDivElement | null>(null);
  const [lastSavedUndoId, setLastSavedUndoId] = useState<string | null>(null);
  const [speakSnoozeToastOpen, setSpeakSnoozeToastOpen] = useState(false);
  const [listenSnoozeToastOpen, setListenSnoozeToastOpen] = useState(false);
  const todayKey = resolveEffectiveStudyDate(state.dailyEffort, new Date(nowMs));
  const [skippedUntilMap, setSkippedUntilMap] = useState<Record<string, SkippedEntry>>({});
  const [skippedLoaded, setSkippedLoaded] = useState(false);
  const skippedIds = useMemo(
    () =>
      Object.entries(skippedUntilMap)
        .filter(([, entry]) => entry.studyDate === todayKey && (entry.lockedForDay || entry.until > nowMs))
        .map(([id]) => id),
    [skippedUntilMap, nowMs, todayKey]
  );
  const [lastSkippedUndo, setLastSkippedUndo] = useState<{
    itemId: string;
    wasSavedMode: boolean;
  } | null>(null);

  useEffect(() => {
    if (!hydrated || skippedLoaded) return;
    let cancelled = false;
    queueMicrotask(() => {
      if (cancelled) return;
      setSkippedUntilMap(readActiveSkippedMap(nowMs, todayKey));
      setSkippedLoaded(true);
    });
    return () => {
      cancelled = true;
    };
  }, [hydrated, skippedLoaded, nowMs, todayKey]);

  useEffect(() => {
    if (!hydrated || !skippedLoaded) return;
    const active: Record<string, SkippedEntry> = {};
    for (const [id, entry] of Object.entries(skippedUntilMap)) {
      if (entry.studyDate === todayKey && (entry.lockedForDay || entry.until > nowMs)) {
        active[id] = entry;
      }
    }
    writeSkippedMap(active);
  }, [hydrated, skippedLoaded, skippedUntilMap, nowMs, todayKey]);
  const [pendingUndoItemId, setPendingUndoItemId] = useState<string | null>(null);
  const [dismissedPin, setDismissedPin] = useState<{ slot: string; id: string } | null>(null);
  const [hasNavigated, setHasNavigated] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const [contextPeeked, setContextPeeked] = useState(false);
  const [englishDefPeeked, setEnglishDefPeeked] = useState(false);
  const [selectedNuance, setSelectedNuance] = useState<number | null>(null);
  const [textInput, setTextInput] = useState("");
  const answerLimitWarning = useInputLimitWarning(AI_INPUT_LIMITS.exerciseAnswerChars);
  const [evalResult, setEvalResult] = useState<{
    passed: boolean;
    feedback: string;
    modelAnswer?: string;
    accentHint?: string;
    minorSlips?: MinorSlip[];
  } | null>(null);
  const [evalError, setEvalError] = useState<string | null>(null);
  const [particleHint, setParticleHint] = useState<JpParticleTypingHint | null>(null);
  const [evaluating, setEvaluating] = useState(false);
  const [shownFurigana, setShownFurigana] = useState<Record<number, boolean>>({});
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [pendingAdvance, setPendingAdvance] = useState<{ incrementCursor: boolean } | null>(null);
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

  const unitMap = useMemo(() => new Map(units.map((u) => [u.id, u])), [units]);
  const savedLookupItems = useMemo(() => {
    if (koreaderCards.length === 0) return allItems;
    const mappedKoreader = koreaderCards.map((card) =>
      mapKoreaderCardToStudyItem(card, locale)
    );
    return [...allItems, ...mappedKoreader];
  }, [allItems, koreaderCards, locale]);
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
  const savedIdSet = useMemo(() => new Set(savedForLaterIds), [savedForLaterIds]);
  const skippedIdSet = useMemo(() => new Set(skippedIds), [skippedIds]);
  const visibleSavedItems = useMemo(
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
  const effectiveSavedMode = savedMode && visibleSavedItems.length > 0;
  const showDayComplete = dayJustCompleted && !effectiveSavedMode;
  const streamStructureKey = useMemo(
    () =>
      JSON.stringify({
        langFilter,
        focusUnitId: focusUnitId ?? null,
        quickOnly,
        canSpeak,
        canListen,
        aiAllowed,
        priorityLessonId: state.settings.priorityLessonId ?? null,
        unitStates: state.unitStates,
        defiUnlocked: state.settings.defiUnlockedLessons ?? null,
        defiSprint: state.settings.defiSprintLessons ?? null,
        defiVocabPrep: state.settings.defiVocabPrepLessons ?? null,
        todayKey,
      }),
    [
      langFilter,
      focusUnitId,
      quickOnly,
      canSpeak,
      canListen,
      aiAllowed,
      state.settings.priorityLessonId,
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

  const regularQueue = useMemo(() => {
    const filtered = studyQueue.filter(
      (item) => !savedIdSet.has(item.id) && !skippedIdSet.has(item.id)
    );
    return sessionQueueOrder.key !== streamStructureKey || sessionQueueOrder.ids.length === 0
      ? filtered
      : stabilizeStudyQueueOrder(filtered, sessionQueueOrder.ids);
  }, [studyQueue, savedIdSet, skippedIdSet, sessionQueueOrder, streamStructureKey]);
  const activeQueue = effectiveSavedMode ? visibleSavedItems : regularQueue;
  const queuePhaseCounts = useMemo(() => {
    let due = 0;
    let newCards = 0;
    for (const item of regularQueue) {
      if (isNewStudyItem(state.reviewStates[item.id])) {
        newCards += 1;
      } else {
        due += 1;
      }
    }
    return { due, newCards, total: due + newCards };
  }, [regularQueue, state.reviewStates]);

  const studiedBkbKanji = useMemo(
    () => getStudiedBkbKanjiSet(state.unitStates, allItems),
    [state.unitStates, allItems]
  );
  const masteredWords = useMemo(
    () => getMasteredJapaneseWords(state.reviewStates, allItems),
    [state.reviewStates, allItems]
  );
  const streamCardStorageKey = `${langFilter}:${focusUnitId ?? "all"}:stream`;
  const studyCardStorageKey = effectiveSavedMode
    ? `${langFilter}:${focusUnitId ?? "all"}:saved`
    : streamCardStorageKey;

  const persistedPinnedId = state.settings.pinnedStudyCards?.[studyCardStorageKey] ?? null;
  const effectivePinnedId =
    dismissedPin &&
    dismissedPin.slot === studyCardStorageKey &&
    dismissedPin.id === persistedPinnedId
      ? null
      : persistedPinnedId;

  const activeIndex = useMemo(() => {
    if (activeQueue.length === 0) return 0;
    if (pendingUndoItemId) {
      const idx = activeQueue.findIndex((item) => item.id === pendingUndoItemId);
      if (idx >= 0) return idx;
    }
    if (effectivePinnedId) {
      const idx = activeQueue.findIndex((item) => item.id === effectivePinnedId);
      if (idx >= 0) {
        return idx;
      }
    }
    return cursor % activeQueue.length;
  }, [
    activeQueue,
    pendingUndoItemId,
    effectivePinnedId,
    cursor,
  ]);
  const rawCurrentItem = activeQueue.length > 0 ? activeQueue[activeIndex] : null;
  const currentItem = useMemo(
    () =>
      rawCurrentItem
        ? resolveExerciseVariant(rawCurrentItem, state.reviewStates[rawCurrentItem.id])
        : null,
    [rawCurrentItem, state.reviewStates]
  );
  const focusUnit = focusUnitId ? unitMap.get(focusUnitId) : null;
  const awaitingPinnedKoreader =
    Boolean(persistedPinnedId?.startsWith("koreader:")) &&
    koreaderCards.length === 0 &&
    !hasNavigated;

  useEffect(() => {
    if (!hydrated || !currentItem || showDayComplete || awaitingPinnedKoreader) return;
    if (!cloudSyncReady && !hasNavigated) return;
    if (persistedPinnedId === currentItem.id) return;
    setPinnedStudyCard(studyCardStorageKey, currentItem.id);
  }, [
    awaitingPinnedKoreader,
    cloudSyncReady,
    currentItem,
    showDayComplete,
    hasNavigated,
    hydrated,
    persistedPinnedId,
    setPinnedStudyCard,
    studyCardStorageKey,
  ]);

  // Fetch optional private Supabase Storage Kaiwa MP3 when focusing an MNN lesson
  useEffect(() => {
    if (!focusUnitId || !focusUnitId.startsWith("mnn-")) return;
    let cancelled = false;
    void getLessonKaiwaAudioUrl(focusUnitId).then((url) => {
      if (cancelled) return;
      setKaiwaAudio(url ? { unitId: focusUnitId, url } : null);
    });
    return () => {
      cancelled = true;
    };
  }, [focusUnitId, getLessonKaiwaAudioUrl]);

  // Keep global Ask drawer aware of the current Study card (without spoiling unrevealed answers unless asked)
  useEffect(() => {
    if (!currentItem || showDayComplete) {
      setPageContext(null);
      return;
    }
    const unit = unitMap.get(currentItem.unitId);
    const koreaderMeta = isKoreaderStudyItem(currentItem) ? currentItem.koreaderMeta : undefined;
    const koreaderCoreLang = koreaderMeta
      ? koreaderCardMatchesCoreLanguage(koreaderMeta.bcp47)
      : null;
    const isNonCoreKoreader = Boolean(koreaderMeta && koreaderCoreLang === null);
    const unitCode = koreaderMeta
      ? `${koreaderMeta.bcp47.toUpperCase()} Kindle`
      : (unit?.code ?? currentItem.unitId);
    const payload = currentItem.payload;
    const defaultHint = "askHint" in payload ? payload.askHint : undefined;
    const shortHead =
      "word" in payload
        ? payload.word
        : "targetKanji" in payload
          ? payload.targetKanji
          : t.exerciseTypes[currentItem.exerciseType];
    const isPt = locale === "pt";
    const baseRevealNote = revealed
      ? "Card is already revealed. Explain freely."
      : "Card is NOT revealed yet. Give helpful hints without directly spoiling the answer unless the learner explicitly asks for it.";
    const instructionNote = isNonCoreKoreader
      ? `${baseRevealNote} This is a Kindle vocabulary card in language '${koreaderMeta!.bcp47}'. Explain it in the context of that language and do NOT translate it into French or Japanese unless the learner explicitly asks.`
      : baseRevealNote;
    setPageContext({
      label: `${t.nav.study}: ${unitCode} (${shortHead})`,
      threadKey: getStudyThreadKey(currentItem.id),
      contextText: JSON.stringify({
        unit: koreaderMeta
          ? `${koreaderMeta.bcp47.toUpperCase()} Kindle${koreaderMeta.book ? ` (${koreaderMeta.book})` : ""}`
          : unit
            ? `${unit.code}: ${unit.title}`
            : currentItem.unitId,
        ...(koreaderMeta ? { cardLanguage: koreaderMeta.bcp47 } : {}),
        exerciseType: currentItem.exerciseType,
        revealed,
        instructionNote,
        card: payload,
      }),
      language: isNonCoreKoreader ? "ALL" : currentItem.language,
      defaultHint,
      quickPrompts: isPt
        ? revealed
          ? ["Explique este cartão", "Dê outro exemplo natural", "Qual erro comum evitar?"]
          : ["Me dê uma dica sem revelar a resposta", "Explique o padrão gramatical", "Como usar em outra frase?"]
        : revealed
          ? ["Explain this card", "Give another natural example", "What mistake should I watch out for?"]
          : ["Give me a hint without spoiling it", "Explain the grammar pattern", "How is this used in context?"],
    });
    return () => setPageContext(null);
  }, [currentItem, showDayComplete, locale, revealed, setPageContext, t.exerciseTypes, t.nav.study, unitMap]);

  const resetLocalCard = useCallback(() => {
    setRevealed(false);
    setContextPeeked(false);
    setEnglishDefPeeked(false);
    setSelectedNuance(null);
    setTextInput("");
    setEvalResult(null);
    setEvalError(null);
    setParticleHint(null);
    setShownFurigana({});
    setCardMenuOpen(false);
    setEditModalOpen(false);
  }, []);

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

  useEffect(() => {
    if (!pendingAdvance) return;
    const timer = setTimeout(() => {
      setToastMsg(null);
      setPendingAdvance(null);
      advance(pendingAdvance.incrementCursor);
    }, 650);
    return () => clearTimeout(timer);
  }, [advance, pendingAdvance]);

  const handleGrade = useCallback(
    (isRight: boolean, customMsg?: string) => {
      if (!currentItem) return;
      captureSessionQueueOrder();
      clearThread(getStudyThreadKey(currentItem.id));
      setPendingUndoItemId(null);
      setLastSkippedUndo(null);
      const isAlreadyDailyDone =
        state.dailyEffort.studyDate === todayKey &&
        state.dailyEffort.effortPoints >= DAILY_EFFORT_TARGET;
      if (isAlreadyDailyDone && !effectiveSavedMode && !focusUnitId && regularQueue.length > 0) {
        const baselineKey = `${todayKey}:${langFilter}`;
        setKeepStudyingBaseline((prev) => {
          const existing = prev[baselineKey] ?? 0;
          if (existing >= regularQueue.length) return prev;
          const next = { ...prev, [baselineKey]: regularQueue.length };
          try {
            window.localStorage.setItem(
              "nook_keep_studying_baseline_v1",
              JSON.stringify(next)
            );
          } catch {
            // Ignore storage write errors
          }
          return next;
        });
      }
      const { unitGraduated } = recordRep(currentItem, isRight);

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

      // If this completes the regular stream for today, lock any active skipped
      // cards for the rest of today so they do not reappear after 1 hour.
      if (!effectiveSavedMode && !focusUnitId && isRight && regularQueue.length <= 1) {
        setSkippedUntilMap((prev) => {
          let changed = false;
          const next: Record<string, SkippedEntry> = {};
          for (const [id, entry] of Object.entries(prev)) {
            if (entry.studyDate !== todayKey) continue;
            if (!entry.lockedForDay && entry.until > nowMs) {
              next[id] = { ...entry, lockedForDay: true };
              changed = true;
            } else if (entry.lockedForDay) {
              next[id] = entry;
            }
          }
          return changed ? next : prev;
        });
      }

      if (!msg) {
        advance(itemStaysInQueue);
        return;
      }

      setToastMsg(msg);
      setPendingAdvance({ incrementCursor: itemStaysInQueue });
    },
    [
      advance,
      captureSessionQueueOrder,
      clearThread,
      currentItem,
      effectiveSavedMode,
      focusUnitId,
      langFilter,
      locale,
      nowMs,
      recordRep,
      regularQueue.length,
      visibleSavedItems.length,
      state.dailyEffort.effortPoints,
      state.dailyEffort.studyDate,
      todayKey,
    ]
  );

  const handleSaveCurrentForLater = useCallback(() => {
    if (!currentItem) return;
    stopAllAudio();
    clearThread(getStudyThreadKey(currentItem.id));
    setCardMenuOpen(false);
    setLastSkippedUndo(null);
    if (!effectiveSavedMode && !focusUnitId && regularQueue.length <= 1) {
      setSkippedUntilMap((prev) => {
        let changed = false;
        const next: Record<string, SkippedEntry> = {};
        for (const [id, entry] of Object.entries(prev)) {
          if (entry.studyDate !== todayKey) continue;
          if (!entry.lockedForDay && entry.until > nowMs) {
            next[id] = { ...entry, lockedForDay: true };
            changed = true;
          } else if (entry.lockedForDay) {
            next[id] = entry;
          }
        }
        return changed ? next : prev;
      });
    }
    saveForLater(currentItem.id);
    advance(false);
  }, [
    advance,
    clearThread,
    currentItem,
    effectiveSavedMode,
    focusUnitId,
    nowMs,
    regularQueue.length,
    saveForLater,
    todayKey,
  ]);

  const handleSkipCurrent = useCallback(() => {
    if (!currentItem) return;
    stopAllAudio();
    clearThread(getStudyThreadKey(currentItem.id));
    setCardMenuOpen(false);
    setPendingAdvance(null);
    setToastMsg(null);
    const skippedId = currentItem.id;
    const expiresAt = Date.now() + SKIP_SNOOZE_MS;
    const finishingRegularToday = !effectiveSavedMode && !focusUnitId && regularQueue.length <= 1;
    setSkippedUntilMap((prev) => {
      const next: Record<string, SkippedEntry> = {};
      for (const [id, entry] of Object.entries(prev)) {
        if (entry.studyDate !== todayKey) continue;
        if (entry.lockedForDay || entry.until > nowMs) {
          next[id] = finishingRegularToday ? { ...entry, lockedForDay: true } : entry;
        }
      }
      next[skippedId] = {
        until: expiresAt,
        studyDate: todayKey,
        ...(finishingRegularToday ? { lockedForDay: true } : {}),
      };
      return next;
    });
    setLastSkippedUndo({ itemId: skippedId, wasSavedMode: effectiveSavedMode });
    advance(false);
  }, [
    advance,
    clearThread,
    currentItem,
    effectiveSavedMode,
    focusUnitId,
    nowMs,
    regularQueue.length,
    todayKey,
  ]);

  const getEditableCardDefaults = useCallback((item: StudyItem) => {
    switch (item.exerciseType) {
      case "vocab":
      case "kanji_read": {
        const p = item.payload as VocabPayload;
        return { front: p.word, meaning: p.meaning };
      }
      case "kanji": {
        const p = item.payload as KanjiPayload;
        return { front: p.fullWord || p.targetKanji, meaning: p.promptMeaning };
      }
      case "nuance": {
        const p = item.payload as NuancePayload;
        const correct = p.options.find((o) => o.correct);
        return { front: p.prompt, meaning: correct?.explanation ?? "" };
      }
      case "cloze": {
        const p = item.payload as ClozePayload;
        return { front: `${p.before}${p.baseVerb}${p.after}`, meaning: p.answerDisplay };
      }
      case "transform": {
        const p = item.payload as TransformPayload;
        return { front: p.sourceSentence, meaning: p.sampleAnswer };
      }
      case "produce": {
        const p = item.payload as ProducePayload;
        return { front: p.cue, meaning: p.sampleAnswer };
      }
      case "reading": {
        const p = item.payload as ReadingPayload;
        return { front: p.instruction, meaning: p.translation };
      }
      case "speak": {
        const p = item.payload as SpeakPayload;
        return { front: p.targetText, meaning: p.englishGloss };
      }
      case "listen": {
        const p = item.payload as ListenPayload;
        const first = p.variants[0];
        return { front: first?.question ?? "", meaning: first?.transcript ?? "" };
      }
      default:
        return { front: "", meaning: "" };
    }
  }, []);

  const handleOpenEditCurrent = useCallback(() => {
    if (!currentItem || !isAdmin) return;
    setCardMenuOpen(false);
    const defaults = getEditableCardDefaults(currentItem);
    const existing = state.reviewStates[currentItem.id]?.customOverrides;
    setEditFront(existing?.front?.trim() ? existing.front : defaults.front);
    setEditMeaning(existing?.meaning?.trim() ? existing.meaning : defaults.meaning);
    setEditModalOpen(true);
  }, [currentItem, getEditableCardDefaults, isAdmin, state.reviewStates]);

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

  const handleUndoSkip = useCallback(() => {
    if (!lastSkippedUndo) return;
    setHasNavigated(true);
    stopAllAudio();
    setCardStep((s) => s + 1);
    setPendingAdvance(null);
    setToastMsg(null);
    const restoreId = lastSkippedUndo.itemId;
    setSkippedUntilMap((prev) => {
      const next = { ...prev };
      delete next[restoreId];
      return next;
    });
    const targetSlot = lastSkippedUndo.wasSavedMode
      ? `${langFilter}:${focusUnitId ?? "all"}:saved`
      : streamCardStorageKey;
    if (lastSkippedUndo.wasSavedMode) {
      setSavedMode(true);
    }
    resetLocalCard();
    setDismissedPin(null);
    setPendingUndoItemId(restoreId);
    setPinnedStudyCard(targetSlot, restoreId);
    setLastSkippedUndo(null);
  }, [
    focusUnitId,
    langFilter,
    lastSkippedUndo,
    resetLocalCard,
    setPinnedStudyCard,
    streamCardStorageKey,
  ]);

  const handleUnsaveCurrent = useCallback(() => {
    if (!currentItem) return;
    setHasNavigated(true);
    stopAllAudio();
    setCardMenuOpen(false);
    setLastSkippedUndo(null);
    const unsavedId = currentItem.id;
    setPinnedStudyCard(streamCardStorageKey, unsavedId);
    removeFromSavedForLater(unsavedId);
    if (visibleSavedItems.length <= 1) {
      setCardStep((s) => s + 1);
      setSavedMode(false);
      resetLocalCard();
      setDismissedPin(null);
      setPendingUndoItemId(unsavedId);
    } else {
      clearThread(getStudyThreadKey(unsavedId));
      advance(false);
    }
  }, [
    advance,
    clearThread,
    currentItem,
    removeFromSavedForLater,
    resetLocalCard,
    setPinnedStudyCard,
    streamCardStorageKey,
    visibleSavedItems.length,
  ]);

  const handleContinueAutoGraded = useCallback(() => {
    if (!currentItem) return;
    if (currentItem.exerciseType === "nuance") {
      const p = currentItem.payload as NuancePayload;
      const isRight =
        selectedNuance !== null && Boolean(p.options[selectedNuance]?.correct);
      handleGrade(isRight);
      return;
    }
    handleGrade(Boolean(evalResult?.passed));
  }, [currentItem, evalResult?.passed, handleGrade, selectedNuance]);

  const handleUndo = useCallback(() => {
    if (lastSkippedUndo) {
      handleUndoSkip();
      return;
    }
    setHasNavigated(true);
    stopAllAudio();
    setCardStep((s) => s + 1);
    setPendingAdvance(null);
    setToastMsg(null);
    const undoneId = undoLastRep();
    if (!undoneId) return;
    const restoredToSaved = lastSavedUndoId === undoneId;
    if (restoredToSaved) {
      saveForLater(undoneId);
      setSavedMode(true);
      setLastSavedUndoId(null);
    }
    const targetSlot = restoredToSaved
      ? `${langFilter}:${focusUnitId ?? "all"}:saved`
      : streamCardStorageKey;
    resetLocalCard();
    setDismissedPin(null);
    setPendingUndoItemId(undoneId);
    setPinnedStudyCard(targetSlot, undoneId);
  }, [
    focusUnitId,
    handleUndoSkip,
    langFilter,
    lastSavedUndoId,
    lastSkippedUndo,
    resetLocalCard,
    saveForLater,
    setPinnedStudyCard,
    streamCardStorageKey,
    undoLastRep,
  ]);

  // Pre-load browser speechSynthesis voices on mount so the first card reveal
  // does not fall back to the raw OS default voice while voices initialize.
  useEffect(() => {
    warmUpVoices();
  }, []);

  // Auto-play Vocab audio on Reveal (back of card) only when "Play audio by default"
  // is checked in Settings and "Can listen" is enabled.
  // Listen & Speak cards never autoplay — they always wait for you to tap Listen.
  useEffect(() => {
    if (
      !hydrated ||
      !audioAutoPlayActive ||
      !revealed ||
      !currentItem ||
      showDayComplete
    ) {
      return;
    }
    if (currentItem.exerciseType !== "vocab" && currentItem.exerciseType !== "kanji_read") return;
    const cardKey = `${currentItem.id}:${cardStep}`;
    if (lastVocabAutoPlayedRef.current === cardKey) return;
    const p = currentItem.payload as VocabPayload;
    if (!p.word) return;
    lastVocabAutoPlayedRef.current = cardKey;
    const koreaderBcp47 = isKoreaderStudyItem(currentItem)
      ? currentItem.koreaderMeta?.bcp47
      : undefined;
    const spoken = resolveVocabSpeechText(
      p.word,
      p.reading,
      currentItem.language
    );
    const timer = window.setTimeout(() => {
      speakText(spoken, currentItem.language, koreaderBcp47 ? { bcp47: koreaderBcp47 } : undefined);
    }, 120);
    return () => {
      window.clearTimeout(timer);
      stopAllAudio();
    };
  }, [
    audioAutoPlayActive,
    cardStep,
    currentItem,
    showDayComplete,
    hydrated,
    revealed,
  ]);

  // Subtle desktop keyboard shortcuts: Space to reveal, Left/Right arrows for Wrong/Right, Enter to continue, Z to undo
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.isComposing) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "z" && !e.shiftKey) {
        if (lastSkippedUndo || lastRepUndo) {
          e.preventDefault();
          handleUndo();
        }
        return;
      }

      if (e.metaKey || e.ctrlKey || e.altKey) return;

      if (
        e.key.toLowerCase() === "z" &&
        (lastSkippedUndo || lastRepUndo) &&
        !showDayComplete
      ) {
        e.preventDefault();
        handleUndo();
        return;
      }

      if (showDayComplete || !currentItem || askOpen) return;

      const isTapReveal =
        currentItem.exerciseType === "vocab" ||
        currentItem.exerciseType === "kanji_read" ||
        currentItem.exerciseType === "reading";
      const isAutoGraded =
        currentItem.exerciseType === "nuance" ||
        currentItem.exerciseType === "listen" ||
        currentItem.exerciseType === "cloze" ||
        currentItem.exerciseType === "transform" ||
        currentItem.exerciseType === "produce";

      if (e.code === "Space" && isTapReveal && !revealed) {
        e.preventDefault();
        setRevealed(true);
        return;
      }

      if (isTapReveal && revealed) {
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

      if (e.key === "Enter" && isAutoGraded && revealed) {
        e.preventDefault();
        handleContinueAutoGraded();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    askOpen,
    currentItem,
    showDayComplete,
    handleContinueAutoGraded,
    handleGrade,
    handleUndo,
    lastRepUndo,
    lastSkippedUndo,
    revealed,
  ]);

  const handleTypedInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const raw = e.target.value.slice(0, AI_INPUT_LIMITS.exerciseAnswerChars);
    if (evalError) setEvalError(null);
    if (particleHint) setParticleHint(null);
    const isComposing = Boolean((e.nativeEvent as InputEvent | undefined)?.isComposing);
    if (currentItem?.language !== "JP" || isComposing) {
      setTextInput(raw);
      answerLimitWarning.notifyValueLength(raw.length);
      return;
    }
    const target = e.currentTarget;
    const caret = target.selectionStart ?? raw.length;
    const { value, nextCaret } = convertJapaneseRomajiAtCaret(raw, caret);
    const clamped = value.slice(0, AI_INPUT_LIMITS.exerciseAnswerChars);
    setTextInput(clamped);
    answerLimitWarning.notifyValueLength(clamped.length);
    if (clamped !== raw) {
      requestAnimationFrame(() => {
        try {
          target.setSelectionRange(nextCaret, nextCaret);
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
    if (finalInput !== textInput) setTextInput(finalInput);

    if (currentItem.exerciseType === "cloze") {
      const p = currentItem.payload as ClozePayload;
      const match = checkClozeAnswer({
        userInput: finalInput,
        acceptedAnswers: p.acceptedAnswers,
        language: currentItem.language,
        answerDisplay: p.answerDisplay,
        before: p.before,
        after: p.after,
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
        feedback: p.explanation,
        accentHint: match.accentHint,
      });
      setRevealed(true);
      return;
    }

    if (currentItem.exerciseType === "transform" || currentItem.exerciseType === "produce") {
      const p = currentItem.payload as TransformPayload | ProducePayload;
      if (
        matchesSampleAnswerExactly({
          userInput: finalInput,
          sampleAnswer: p.sampleAnswer,
          language: currentItem.language,
        })
      ) {
        setEvalError(null);
        setEvalResult({
          passed: true,
          feedback: p.explanation,
          modelAnswer: p.sampleAnswer,
        });
        setRevealed(true);
        return;
      }
      setEvaluating(true);
      setEvalError(null);
      try {
        const res = await fetch("/api/ai/evaluate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            language: currentItem.language,
            exerciseType: currentItem.exerciseType,
            cue: p.cue,
            userAnswer: finalInput,
            sampleAnswer: p.sampleAnswer,
            requiredKeywords: p.requiredKeywords,
            explanation: p.explanation,
            uiLocale: locale,
          }),
        });
        const data = (await res.json().catch(() => ({}))) as {
          passed?: boolean;
          feedback?: string;
          modelAnswer?: string;
          minorSlips?: MinorSlip[];
          error?: string;
        };
        if (!res.ok) {
          setEvalError(
            data.error ??
              (locale === "pt"
                ? "A verificação por IA não conseguiu responder agora. Toque em Tentar novamente."
                : "AI check couldn’t reach the server right now. Tap Retry.")
          );
          return;
        }
        setEvalResult({
          passed: Boolean(data.passed),
          feedback: data.feedback ?? p.explanation,
          modelAnswer: data.modelAnswer ?? p.sampleAnswer,
          minorSlips: Array.isArray(data.minorSlips) ? data.minorSlips : undefined,
        });
        setRevealed(true);
      } catch {
        setEvalError(
          locale === "pt"
            ? "Erro de rede ao verificar sua resposta. Toque em Tentar novamente."
            : "Network error while checking your answer. Tap Retry."
        );
      } finally {
        setEvaluating(false);
      }
    }
  };

  const todayEffortForBloom =
    state.dailyEffort.studyDate === todayKey ? state.dailyEffort.effortPoints : 0;
  const fullBloomClearedNow =
    hydrated &&
    todayEffortForBloom >= DAILY_EFFORT_TARGET &&
    queuePhaseCounts.total === 0;

  useEffect(() => {
    if (!fullBloomClearedNow) return;
    try {
      window.localStorage.setItem("nook_full_bloom_date_v1", todayKey);
    } catch {
      // Ignore storage errors
    }
  }, [fullBloomClearedNow, todayKey]);

  if (!hydrated || (!hasLocalCache && !cloudSyncReady) || !skippedLoaded) {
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

  const hasUnlockedUnits = units.some((u) => {
    if (langFilter !== "ALL" && u.language !== langFilter) return false;
    const st = state.unitStates[u.id] ?? "locked";
    return st !== "locked";
  });
  const queueGenuinelyEmpty =
    langFilter === "ALL" &&
    hasUnlockedUnits &&
    !focusUnitId &&
    !effectiveSavedMode &&
    visibleSavedItems.length === 0 &&
    queuePhaseCounts.total === 0;

  const canStartTomorrow =
    hydrated &&
    canStartTomorrowEarly(state.dailyEffort, new Date(nowMs), DAILY_EFFORT_TARGET, undefined, {
      queueEmpty: queueGenuinelyEmpty,
    });

  if (showDayComplete) {
    return (
      <DayCompleteCard
        gardenActive={state.gardenActive}
        studiedLanguages={studiedLanguages}
        bloomedSpecies={activeBloomedSpecies}
        todayPlantGrowths={todayPlantGrowths}
        onSelectNextSeed={dismissDayCompleteAndPlant}
        canStartTomorrow={canStartTomorrow && queuePhaseCounts.total === 0}
        onStartTomorrow={() => {
          startTomorrowEarly({ queueEmpty: queueGenuinelyEmpty });
        }}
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
    ? isKoreaderStudyItem(currentItem) || isReaderVocabStudyItem(currentItem)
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

  const todayEffort =
    state.dailyEffort.studyDate === todayKey ? state.dailyEffort.effortPoints : 0;
  const dailyRatio = Math.min(1, Math.max(0, todayEffort / DAILY_EFFORT_TARGET));
  const dailyDone = dailyRatio >= 1;
  const keepBaselineKey = `${todayKey}:${langFilter}`;
  const keepBaseline = Math.max(
    keepStudyingBaseline[keepBaselineKey] ?? 0,
    queuePhaseCounts.total
  );
  const keepCleared = Math.max(0, keepBaseline - queuePhaseCounts.total);
  const clearedNow = dailyDone && queuePhaseCounts.total === 0;
  let storedFullBloomDate: string | null = null;
  if (typeof window !== "undefined") {
    try {
      storedFullBloomDate = window.localStorage.getItem("nook_full_bloom_date_v1");
    } catch {
      storedFullBloomDate = null;
    }
  }
  const isFullBloomTier =
    (dailyDone && (clearedNow || storedFullBloomDate === todayKey)) ||
    (queueGenuinelyEmpty && todayEffort > 0);
  const isBloomingBonus = dailyDone && !isFullBloomTier && queuePhaseCounts.total > 0;
  const keepProgressRatio = isFullBloomTier
    ? 1
    : keepBaseline > 0
      ? Math.min(1, Math.max(0, keepCleared / keepBaseline))
      : 0;
  // Reserve a visible ~40-degree gap until actually done (both in Daily Goal and in Blooming lap)
  const dailyRingFillRatio = isFullBloomTier
    ? 1
    : isBloomingBonus
      ? keepProgressRatio === 0
        ? 0
        : Math.min(0.9, Math.max(0.08, keepProgressRatio * 0.9))
      : dailyRatio === 0
        ? 0
        : Math.min(0.86, Math.max(0.1, dailyRatio * 0.86));
  const dailyRingCircumference = 2 * Math.PI * 11.5;
  const dailyRingOffset = dailyRingCircumference * (1 - dailyRingFillRatio);
  const dailyPhrase = isFullBloomTier
    ? locale === "pt"
      ? "Em flor"
      : "Full bloom"
    : isBloomingBonus
      ? keepProgressRatio === 0
        ? locale === "pt"
          ? "Brotando"
          : "Budding"
        : locale === "pt"
          ? "Florescendo"
          : "Blooming"
      : getLocalizedDailyPhrase(todayEffort, locale);
  const sprintRightCount = currentItem
    ? Math.min(
        SPRINT_MASTERY_THRESHOLD,
        state.reviewStates[currentItem.id]?.sprintRightCount ?? 0
      )
    : 0;

  const handleCantSpeakNow = () => {
    stopAllAudio();
    snoozeSpeakOneHour();
    setCursor(0);
    setCardStep((s) => s + 1);
    resetLocalCard();
    setSpeakSnoozeToastOpen(true);
  };

  const handleCantListenNow = () => {
    stopAllAudio();
    snoozeListenOneHour();
    setCursor(0);
    setCardStep((s) => s + 1);
    resetLocalCard();
    setListenSnoozeToastOpen(true);
  };

  return (
    <section className="space-y-5">
      {/* Minimalist utility row: Due/New pill (left) + Saved / Wrap up + Daily/Blooming Ring (right) */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 text-xs">
        <div className="flex items-center gap-2 min-w-0">
          {!effectiveSavedMode && !focusUnit && queuePhaseCounts.total > 0 && (() => {
            const isInNewPhase = currentItem
              ? isNewStudyItem(state.reviewStates[currentItem.id])
              : queuePhaseCounts.due === 0;
            const dueLabel =
              locale === "pt"
                ? `${queuePhaseCounts.due} rev`
                : `${queuePhaseCounts.due} due`;
            const newLabel =
              locale === "pt"
                ? `${queuePhaseCounts.newCards} ${queuePhaseCounts.newCards === 1 ? "novo" : "novos"}`
                : `${queuePhaseCounts.newCards} new`;
            const totalTitle =
              locale === "pt"
                ? `${queuePhaseCounts.total} restantes hoje`
                : `${queuePhaseCounts.total} left today`;
            return (
              <div
                title={totalTitle}
                aria-label={`${totalTitle}: ${dueLabel}, ${newLabel}`}
                className="inline-flex items-center gap-1.5 rounded-full border border-[var(--nook-border)] bg-[var(--nook-surface)] px-2.5 py-1 font-mono text-[11px] tabular-nums"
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
                  <span>{dueLabel}</span>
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
                  <span>{newLabel}</span>
                </span>
              </div>
            );
          })()}
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2.5">
          {effectiveSavedMode ? (
            <button
              type="button"
              onClick={() => {
                stopAllAudio();
                setSavedMode(false);
                setCursor(0);
                setCardStep((s) => s + 1);
                resetLocalCard();
              }}
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--nook-border)] bg-[var(--nook-surface)] px-3 py-1 text-xs font-medium text-[var(--nook-ink-muted)] transition-colors hover:border-[var(--nook-border-strong)] hover:text-[var(--nook-ink)]"
            >
              <span>{locale === "pt" ? "← Voltar ao fluxo" : "← Back to stream"}</span>
            </button>
          ) : visibleSavedItems.length > 0 ? (
            <button
              type="button"
              onClick={() => {
                stopAllAudio();
                setSavedMode(true);
                setCursor(0);
                setCardStep((s) => s + 1);
                resetLocalCard();
              }}
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)] px-3 py-1 text-xs font-medium text-[var(--nook-accent)] transition-colors hover:bg-[var(--nook-accent-row)]"
            >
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
                <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
              </svg>
              <span>
                {locale === "pt"
                  ? `Salvos (${visibleSavedItems.length})`
                  : `Saved for later (${visibleSavedItems.length})`}
              </span>
            </button>
          ) : null}

          {focusUnit && !effectiveSavedMode && (
            <div className="inline-flex items-center gap-2 rounded-full border border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)] px-2.5 py-1 text-xs text-[var(--nook-accent)]">
              <span>{focusUnit.code}</span>
              <button
                type="button"
                onClick={() => {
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
              isBloomingBonus
                ? locale === "pt"
                  ? `${dailyPhrase} (${keepCleared}/${keepBaseline} restantes concluídos)`
                  : `${dailyPhrase} (${keepCleared}/${keepBaseline} remaining cleared)`
                : undefined
            }
            aria-label={`${locale === "pt" ? "Meta diária de estudo" : "Daily study goal"}: ${dailyPhrase}`}
            className="inline-flex items-center gap-2 text-xs transition-opacity hover:opacity-85"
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
                width={isFullBloomTier ? "18" : "16"}
                height={isFullBloomTier ? "18" : "16"}
                viewBox="0 0 64 64"
                fill="none"
                className="absolute inset-0 m-auto"
              >
                {isFullBloomTier ? (
                  <>
                    {/* Upright blush tulip bloom with sage stem and leaves */}
                    <path
                      d="M32 34 V54"
                      stroke="var(--nook-accent)"
                      strokeWidth="3.4"
                      strokeLinecap="round"
                    />
                    <path
                      d="M32 48 C23 47 17 41 16 34 C23 35 29 40 32 48 Z"
                      fill="var(--nook-accent-soft)"
                      stroke="var(--nook-accent)"
                      strokeWidth="2.6"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M32 50 C41 49 47 43 48 36 C41 37 35 42 32 50 Z"
                      fill="var(--nook-accent-soft)"
                      stroke="var(--nook-accent)"
                      strokeWidth="2.6"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M18 22 C18 33 24 38 32 38 C40 38 46 33 46 22 C46 15 41 11 37 15 L32 10 L27 15 C23 11 18 15 18 22 Z"
                      fill="var(--nook-blush-soft)"
                      stroke="var(--nook-blush)"
                      strokeWidth="2.8"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M25 18 C27 25 29 31 32 37 C35 31 37 25 39 18"
                      stroke="var(--nook-blush)"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      opacity="0.75"
                    />
                  </>
                ) : isBloomingBonus ? (
                  <>
                    {/* Hybrid upright tulip progression: 0% stem+leaves -> 25% green bud -> 50% blush bud -> 75% opening tulip -> 100% full bloom */}
                    <path
                      d={keepProgressRatio >= 0.75 ? "M32 54 V34" : "M32 54 V35"}
                      stroke="var(--nook-accent)"
                      strokeWidth="3.4"
                      strokeLinecap="round"
                    />
                    <path
                      d="M32 48 C23 47 17 41 16 34 C23 35 29 40 32 48 Z"
                      fill="var(--nook-accent-soft)"
                      stroke="var(--nook-accent)"
                      strokeWidth="2.6"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M32 50 C41 49 47 43 48 36 C41 37 35 42 32 50 Z"
                      fill="var(--nook-accent-soft)"
                      stroke="var(--nook-accent)"
                      strokeWidth="2.6"
                      strokeLinejoin="round"
                    />
                    {keepProgressRatio >= 0.75 ? (
                      <path
                        d="M21 23 C21 33 25.5 38 32 38 C38.5 38 43 33 43 23 C43 16 39 12 35.5 15.5 L32 11 L28.5 15.5 C25 12 21 16 21 23 Z"
                        fill="var(--nook-blush-soft)"
                        stroke="var(--nook-blush)"
                        strokeWidth="2.8"
                        strokeLinejoin="round"
                      />
                    ) : keepProgressRatio >= 0.5 ? (
                      <path
                        d="M25 25 C25 33 28 37 32 37 C36 37 39 33 39 25 C39 19 36 15 32 13 C28 15 25 19 25 25 Z"
                        fill="var(--nook-blush-soft)"
                        stroke="var(--nook-blush)"
                        strokeWidth="2.8"
                        strokeLinejoin="round"
                      />
                    ) : keepProgressRatio >= 0.25 ? (
                      <>
                        <path
                          d="M26 26 C26 34 28.5 37 32 37 C35.5 37 38 34 38 26 C38 20 35 16 32 14 C29 16 26 20 26 26 Z"
                          fill="var(--nook-accent-soft)"
                          stroke="var(--nook-accent)"
                          strokeWidth="2.8"
                          strokeLinejoin="round"
                        />
                        <path
                          d="M30 22 C31 19 33 19 34 22"
                          stroke="var(--nook-blush)"
                          strokeWidth="2.4"
                          strokeLinecap="round"
                        />
                      </>
                    ) : null}
                  </>
                ) : dailyRatio < 0.35 ? (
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

          {dailyDone && !showDayComplete && Boolean(currentItem) && (
            <button
              type="button"
              onClick={() => {
                if (effectiveSavedMode) setSavedMode(false);
                reopenDayComplete();
              }}
              className="inline-flex items-center rounded-full border border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)] px-3 py-1 text-xs font-medium text-[var(--nook-accent)] transition-opacity hover:opacity-85"
            >
              {locale === "pt" ? "Encerrar hoje" : "Wrap up"}
            </button>
          )}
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
        <div className="flex items-center gap-2 rounded-xl border border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)] px-3.5 py-2 text-xs text-[var(--nook-accent)]">
          <span aria-hidden="true">✦</span>
          <span>
            {locale === "pt"
              ? "Feliz aniversário! Progresso 2× no jardim hoje."
              : "Happy birthday! 2× garden boost today."}
          </span>
        </div>
      )}

      {/* Quiet inline Speak snooze banner */}
      {speakSnoozeToastOpen && !canSpeak && !showDayComplete && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-[var(--nook-border)] bg-[var(--nook-surface)] px-3.5 py-2 text-xs">
          <span className="text-[var(--nook-ink-muted)]">
            {locale === "pt"
              ? "Cartões de fala pausados por 1 hora. Eles voltam automaticamente."
              : "Speak cards paused for 1 hour. They will return automatically."}
          </span>
          <button
            type="button"
            onClick={() => setSpeakSnoozeToastOpen(false)}
            aria-label={t.common.close}
            className="shrink-0 px-1 text-[var(--nook-ink-subtle)] hover:text-[var(--nook-ink)]"
          >
            ×
          </button>
        </div>
      )}

      {/* Quiet inline Listen snooze banner */}
      {listenSnoozeToastOpen && !canListen && !showDayComplete && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-[var(--nook-border)] bg-[var(--nook-surface)] px-3.5 py-2 text-xs">
          <span className="text-[var(--nook-ink-muted)]">
            {locale === "pt"
              ? "Cartões de escuta pausados por 1 hora. Eles voltam automaticamente."
              : "Listen cards paused for 1 hour. They will return automatically."}
          </span>
          <button
            type="button"
            onClick={() => setListenSnoozeToastOpen(false)}
            aria-label={t.common.close}
            className="shrink-0 px-1 text-[var(--nook-ink-subtle)] hover:text-[var(--nook-ink)]"
          >
            ×
          </button>
        </div>
      )}

      {/* Quiet inline Skip Undo banner */}
      {lastSkippedUndo && !showDayComplete && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-[var(--nook-border)] bg-[var(--nook-surface)] px-3.5 py-2 text-xs">
          <span className="text-[var(--nook-ink-muted)]">
            {locale === "pt"
              ? "Cartão pulado nesta sessão."
              : "Skipped for this session."}
          </span>
          <button
            type="button"
            onClick={handleUndoSkip}
            className="shrink-0 rounded-lg border border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)] px-2.5 py-1 font-semibold text-[var(--nook-accent)] transition-opacity hover:opacity-85"
          >
            {t.common.undo}
          </button>
        </div>
      )}

      {/* Quiet late-evening (22:00+) Start tomorrow banner when still mid-queue */}
      {canStartTomorrow && currentItem && !showDayComplete && !effectiveSavedMode && !focusUnitId && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)] px-3.5 py-2.5 text-xs">
          <div className="min-w-0">
            <div className="font-medium text-[var(--nook-ink)]">
              {locale === "pt" ? "Concluído hoje" : "Done for today"}
            </div>
            <div className="text-[11px] text-[var(--nook-ink-muted)]">
              {locale === "pt"
                ? "Quer adiantar o estudo de amanhã?"
                : "Want to get a head start on tomorrow?"}
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              startTomorrowEarly();
            }}
            className="shrink-0 whitespace-nowrap rounded-lg bg-[var(--nook-accent)] px-3 py-1.5 font-semibold text-[var(--nook-accent-ink)] transition-opacity hover:opacity-90"
          >
            {locale === "pt" ? "Começar amanhã →" : "Start tomorrow →"}
          </button>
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
          ) : !hasUnlockedUnits ? (
            <div className="mx-auto max-w-sm space-y-4 text-center">
              <div className="space-y-1">
                <div className="text-xs font-medium text-[var(--nook-accent)]">
                  {t.study.welcomeTitle}
                </div>
                <div className="text-base font-semibold text-[var(--nook-ink)]">
                  {locale === "pt" ? "Plante suas primeiras sementes" : "Plant your first seeds"}
                </div>
                <p className="text-xs leading-relaxed text-[var(--nook-ink-muted)]">
                  {cloudUser
                    ? locale === "pt"
                      ? "Escolha o que quer cultivar primeiro e depois marque em Lições o que já estudou."
                      : "Pick what you want to grow first, then check off your studied lessons to begin."
                    : locale === "pt"
                      ? "Escolha suas sementes iniciais e abra Lições para começar, ou entre para sincronizar."
                      : "Pick your starter seeds and open Lessons to begin, or sign in to sync your progress."}
                </p>
              </div>

              <div className="space-y-2.5 text-left">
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
          ) : visibleSavedItems.length > 0 ? (() => {
            const allActivePlants = getActiveGardenPlants(state.gardenActive, studiedLanguages);
            const caughtUpPlants =
              langFilter === "ALL"
                ? allActivePlants
                : allActivePlants.filter((p) => p.language === langFilter);
            const displayedPlants = caughtUpPlants.length > 0 ? caughtUpPlants : allActivePlants;
            return (
              <div className="space-y-5 py-1">
                <div className="space-y-1.5">
                  <div className="text-xs font-medium text-[var(--nook-accent)]">
                    {isFullBloomTier || dailyDone
                      ? locale === "pt"
                        ? "Em flor"
                        : "Full bloom"
                      : locale === "pt"
                        ? "Tudo em dia"
                        : "All caught up"}
                  </div>
                  <h3 className="text-lg font-semibold text-[var(--nook-ink)]">
                    {locale === "pt"
                      ? `${visibleSavedItems.length} ${visibleSavedItems.length === 1 ? "cartão salvo" : "cartões salvos"} para depois`
                      : `${visibleSavedItems.length} ${visibleSavedItems.length === 1 ? "card" : "cards"} saved for later`}
                  </h3>
                  <p className="mx-auto max-w-sm text-xs leading-relaxed text-[var(--nook-ink-muted)]">
                    {locale === "pt"
                      ? "Os outros cartões estão em dia. Quando quiser, revise o que você salvou."
                      : "All other cards are caught up. Knock out what you saved whenever you’re ready."}
                  </p>
                </div>

                {displayedPlants.length > 0 && (
                  <div className="flex items-center justify-center gap-6 py-1">
                    {displayedPlants.map((plant) => {
                      const isBloomedPlant = plant.stage === MAX_PLANT_STAGE;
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
                          <div className="text-[11px] text-[var(--nook-ink-muted)]">
                            {plant.language} / {stageLabel}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                <div className="flex items-center justify-center pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setSavedMode(true);
                      setCursor(0);
                      resetLocalCard();
                    }}
                    className="inline-flex items-center rounded-xl bg-[var(--nook-accent)] px-4 py-2 text-xs font-semibold text-[var(--nook-accent-ink)] transition-opacity hover:opacity-90"
                  >
                    {locale === "pt"
                      ? `Estudar salvos (${visibleSavedItems.length})`
                      : `Study saved cards (${visibleSavedItems.length})`}
                  </button>
                </div>
              </div>
            );
          })() : (() => {
            const allActivePlants = getActiveGardenPlants(state.gardenActive, studiedLanguages);
            const caughtUpPlants =
              langFilter === "ALL"
                ? allActivePlants
                : allActivePlants.filter((p) => p.language === langFilter);
            const displayedPlants = caughtUpPlants.length > 0 ? caughtUpPlants : allActivePlants;
            return (
              <div className="space-y-5 py-1">
                <div className="space-y-1.5">
                  <div className="text-xs font-medium text-[var(--nook-accent)]">
                    {isFullBloomTier
                      ? locale === "pt"
                        ? "Em flor"
                        : "Full bloom"
                      : locale === "pt"
                        ? "Tudo em dia"
                        : "All caught up"}
                  </div>
                  <h3 className="text-lg font-semibold text-[var(--nook-ink)]">
                    {t.study.allCaughtUpTitle}
                  </h3>
                  <p className="mx-auto max-w-sm text-xs leading-relaxed text-[var(--nook-ink-muted)]">
                    {locale === "pt"
                      ? "Todos os cartões pendentes e os novos de hoje estão concluídos por agora."
                      : "Every due card and today’s new cards are done for now."}
                  </p>
                </div>

                {displayedPlants.length > 0 && (
                  <div className="flex items-center justify-center gap-6 py-1">
                    {displayedPlants.map((plant) => {
                      const isBloomedPlant = plant.stage === MAX_PLANT_STAGE;
                      const growth = todayPlantGrowths?.[plant.language];
                      const didGrow =
                        !isBloomedPlant && Boolean(growth && growth.fromStage < plant.stage);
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
                              : didGrow && growth
                                ? `${plant.language} / ${getLocalizedStageLabel(clampPlantStage(growth.fromStage), locale)} → ${stageLabel}`
                                : `${plant.language} / ${stageLabel}`}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                <div className="flex items-center justify-center pt-1">
                  {canStartTomorrow ? (
                    <button
                      type="button"
                      onClick={() => {
                        startTomorrowEarly({ queueEmpty: queueGenuinelyEmpty });
                      }}
                      className="inline-flex items-center rounded-xl bg-[var(--nook-accent)] px-4 py-2 text-xs font-semibold text-[var(--nook-accent-ink)] transition-opacity hover:opacity-90"
                    >
                      {locale === "pt" ? "Começar amanhã" : "Start tomorrow early"}
                    </button>
                  ) : (
                    <Link
                      href="/desk"
                      className="inline-flex items-center rounded-xl bg-[var(--nook-accent)] px-4 py-2 text-xs font-semibold text-[var(--nook-accent-ink)] transition-opacity hover:opacity-90"
                    >
                      {locale === "pt" ? "Abrir Mesa" : "Open Desk"}
                    </Link>
                  )}
                </div>
              </div>
            );
          })()}
        </div>
      ) : (
        <div className="relative space-y-6 rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)] p-5 sm:p-7">
          {/* Card Metadata Line */}
          <div className="flex items-center justify-between gap-2">
            <div className="flex min-w-0 flex-wrap items-center gap-2">
              <span className="rounded-md border border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)] px-2 py-0.5 text-xs font-medium text-[var(--nook-accent)]">
                {t.exerciseTypes[currentItem.exerciseType]}
              </span>
              {isKoreaderStudyItem(currentItem) && currentItem.koreaderMeta ? (
                <span className="truncate rounded-md px-1.5 py-0.5 text-xs text-[var(--nook-ink-muted)]">
                  {currentItem.koreaderMeta.bcp47.toUpperCase()} / Kindle
                  {currentItem.koreaderMeta.book ? ` / ${currentItem.koreaderMeta.book}` : ""}
                </span>
              ) : isReaderVocabStudyItem(currentItem) ? (
                <span className="truncate rounded-md px-1.5 py-0.5 text-xs text-[var(--nook-ink-muted)]">
                  {currentItem.language} / {locale === "pt" ? "Leitura" : "Reader"}
                  {currentItem.sourceRef && currentItem.sourceRef !== "Reader"
                    ? ` / ${currentItem.sourceRef}`
                    : ""}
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
                      ? `Abrir resumo de ${unit ? `${unit.code}${defiSubLesson ? ` ${defiSubLesson.code}` : ""} ${unit.title}` : currentItem.unitId}`
                      : `Open ${unit ? `${unit.code}${defiSubLesson ? ` ${defiSubLesson.code}` : ""} ${unit.title}` : currentItem.unitId} lesson recap`
                  }
                  className="truncate rounded-md border border-transparent px-1.5 py-0.5 text-xs text-[var(--nook-ink-muted)] transition-colors hover:border-[var(--nook-border)] hover:bg-[var(--nook-surface-2)] hover:text-[var(--nook-ink)]"
                >
                  {currentItem.language} / {unit ? unit.code : currentItem.unitId}
                  {defiSubLesson ? ` ${defiSubLesson.code}` : ""} /{" "}
                  {unitStatus === "vocab_prep"
                    ? t.lessons.vocabPrep
                    : unitStatus === "sprint"
                      ? t.lessons.sprint
                      : locale === "pt"
                        ? "Manut."
                        : "Maint"}
                </Link>
              )}
            </div>

            {/* Sprint / Vocab prep progress pips (4x Right to master) + universal overflow menu */}
            <div className="flex shrink-0 items-center gap-2">
              {(unitStatus === "sprint" || unitStatus === "vocab_prep") && (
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
                  {isAdmin && (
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
                </div>
              )}
              </div>
            </div>
          </div>

          {/* Modality Body */}
          {currentItem.exerciseType === "kanji" ? (
            <KanjiCanvas
              key={currentItem.id}
              payload={currentItem.payload as KanjiPayload}
              autoGuided={state.settings.autoGuidedKanji}
              onGrade={handleGrade}
              askOpen={askOpen}
            />
          ) : currentItem.exerciseType === "speak" ? (
            <SpeakCard
              key={currentItem.id}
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
                  key={`${currentItem.id}-${state.reviewStates[currentItem.id]?.fsrsCard.reps ?? 0}-${locale}`}
                  itemId={currentItem.id}
                  payload={currentItem.payload as ListenPayload}
                  language={currentItem.language}
                  studiedKanji={studiedBkbKanji}
                  masteredWords={masteredWords}
                  repIndex={state.reviewStates[currentItem.id]?.fsrsCard.reps ?? 0}
                  autoPlay={false}
                  onCantListenNow={handleCantListenNow}
                  onAnswered={(isRight) => {
                    setEvalResult({ passed: isRight, feedback: "" });
                    setRevealed(true);
                  }}
                />
              )}

              {(currentItem.exerciseType === "vocab" ||
                currentItem.exerciseType === "kanji_read") && (() => {
                const isKanjiRead = currentItem.exerciseType === "kanji_read";
                const p = currentItem.payload as VocabPayload;
                const displayWord = overrides?.front || p.word;
                const koreaderMeta = currentItem.koreaderMeta;
                const koreaderBcp47 = koreaderMeta?.bcp47;
                const hasContext = Boolean(p.contextSentence?.trim());
                const hasExample = Boolean(p.exampleSentence?.trim());
                return (
                  <div className="space-y-3 py-6 text-center">
                    <div className="text-4xl font-semibold leading-snug tracking-tight text-[var(--nook-ink)] sm:text-5xl">
                      {currentItem.language === "JP" ? (
                        <RubyText
                          text={displayWord}
                          reading={overrides?.front ? undefined : p.reading}
                          kanjiRuby={overrides?.front ? undefined : p.kanjiRuby}
                          kanjiReadMode={isKanjiRead}
                          studiedKanji={studiedBkbKanji}
                          masteredWords={isKanjiRead ? undefined : masteredWords}
                          scale="display"
                        />
                      ) : (
                        displayWord
                      )}
                    </div>
                    {p.contextCue && (
                      <div className="text-sm text-[var(--nook-ink-muted)]">
                        (
                        {currentItem.language === "JP" ? (
                          <RubyText
                            text={p.contextCue}
                            studiedKanji={studiedBkbKanji}
                            masteredWords={isKanjiRead ? undefined : masteredWords}
                          />
                        ) : (
                          p.contextCue
                        )}
                        )
                      </div>
                    )}
                    <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                      {revealed && (
                        <ListenButton
                          text={resolveVocabSpeechText(
                            displayWord,
                            overrides?.front ? undefined : p.reading,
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
                              text={p.contextSentence}
                              studiedKanji={studiedBkbKanji}
                              masteredWords={isKanjiRead ? undefined : masteredWords}
                            />
                          ) : (
                            p.contextSentence
                          )}
                        </p>
                      )
                    ) : (
                      <div className="mx-auto max-w-md space-y-2 border-t border-[var(--nook-border)] pt-3">
                        {p.reading && p.reading.trim() !== displayWord.trim() && (
                          <div className="text-base font-medium text-[var(--nook-accent)]">
                            {p.reading}
                          </div>
                        )}
                        {(() => {
                          const hasFrenchNativeDef =
                            !overrides?.meaning &&
                            Boolean(koreaderMeta?.nativeDefinition?.trim());
                          if (!hasFrenchNativeDef) {
                            return (
                              <div className="text-base font-medium text-[var(--nook-ink)]">
                                {overrides?.meaning || p.meaning}
                              </div>
                            );
                          }
                          return (
                            <div className="space-y-1.5">
                              <div className="text-base font-medium text-[var(--nook-ink)]">
                                {koreaderMeta!.nativeDefinition}
                              </div>
                              <div>
                                <button
                                  type="button"
                                  onClick={() => setEnglishDefPeeked((v) => !v)}
                                  aria-expanded={englishDefPeeked}
                                  className="inline-flex items-center gap-1 rounded-full border border-[var(--nook-border)] bg-[var(--nook-bg)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--nook-ink-muted)] transition-colors hover:border-[var(--nook-border-strong)] hover:text-[var(--nook-ink)]"
                                >
                                  <span>
                                    {englishDefPeeked
                                      ? locale === "pt"
                                        ? "Ocultar inglês"
                                        : "Hide English"
                                      : locale === "pt"
                                        ? "Inglês"
                                        : "English"}
                                  </span>
                                  <span aria-hidden="true">{englishDefPeeked ? "▴" : "▾"}</span>
                                </button>
                              </div>
                              {englishDefPeeked && (
                                <div className="text-sm text-[var(--nook-ink-muted)]">
                                  {p.meaning}
                                </div>
                              )}
                            </div>
                          );
                        })()}
                        {(hasExample || p.exampleEnglish) && (
                          <div className="space-y-1 pt-2 text-sm leading-relaxed text-[var(--nook-ink-muted)]">
                            {hasExample && (
                              <div className="flex items-center justify-center gap-1.5 text-sm leading-loose text-[var(--nook-ink)] sm:text-base">
                                <span>
                                  {currentItem.language === "JP" ? (
                                    <RubyText text={p.exampleSentence} showAll />
                                  ) : (
                                    p.exampleSentence
                                  )}
                                </span>
                                <button
                                  type="button"
                                  onClick={() =>
                                    speakText(
                                      resolveVocabExampleSpeechText(
                                        p.exampleSentence,
                                        displayWord,
                                        overrides?.front ? undefined : p.reading,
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
                            {p.exampleEnglish && (
                              <div className="text-[var(--nook-ink-subtle)]">
                                {p.exampleEnglish}
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })()}

              {currentItem.exerciseType === "nuance" && (() => {
                const p = currentItem.payload as NuancePayload;
                const pickedOpt = selectedNuance !== null ? p.options[selectedNuance] : null;
                const correctOpt = p.options.find((o) => o.correct) ?? null;
                const combinedWrongExplanation = pickedOpt
                  ? [
                      pickedOpt.explanation.trim(),
                      correctOpt && correctOpt.explanation.trim() !== pickedOpt.explanation.trim()
                        ? correctOpt.explanation.trim()
                        : "",
                    ]
                      .filter(Boolean)
                      .join(" ")
                  : "";
                return (
                  <div className="space-y-4">
                    <p className="text-sm leading-loose text-[var(--nook-ink)] sm:text-base">
                      {currentItem.language === "JP" ? (
                        <RubyText
                          text={p.prompt}
                          studiedKanji={studiedBkbKanji}
                          masteredWords={masteredWords}
                        />
                      ) : (
                        p.prompt
                      )}
                    </p>
                    <div className="space-y-2.5">
                      {p.options.map((opt, idx) => {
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
                        return (
                          <button
                            key={idx}
                            type="button"
                            disabled={selectedNuance !== null}
                            onClick={() => {
                              setSelectedNuance(idx);
                              setRevealed(true);
                            }}
                            className={`w-full rounded-xl border p-3.5 text-left transition-colors ${cls}`}
                          >
                            <div className="text-sm font-medium leading-loose">
                              {currentItem.language === "JP" ? (
                                <RubyText
                                  text={opt.text}
                                  studiedKanji={studiedBkbKanji}
                                  masteredWords={masteredWords}
                                />
                              ) : (
                                opt.text
                              )}
                            </div>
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
                                  ? pickedOpt.explanation
                                  : combinedWrongExplanation
                              }
                              showAll
                            />
                          ) : pickedOpt.correct ? (
                            pickedOpt.explanation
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
                const p = currentItem.payload as ReadingPayload;
                const fullPassage = p.segments.map((s) => s.kanji ?? s.text ?? "").join("");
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
                      {p.segments.map((seg, i) => {
                        if (!seg.kanji) return <span key={i}>{seg.text}</span>;
                        const nextSeg = p.segments[i + 1];
                        const followingPlain =
                          nextSeg && !nextSeg.kanji ? (nextSeg.text ?? "") : "";
                        const autoShow = !isRubyTokenMastered(
                          seg.kanji,
                          seg.furigana,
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
                            <rt>{seg.furigana}</rt>
                          </ruby>
                        );
                      })}
                    </p>
                    {revealed && (
                      <div className="border-t border-[var(--nook-border)] pt-3 text-sm leading-relaxed text-[var(--nook-ink-muted)]">
                        {p.translation}
                      </div>
                    )}
                  </div>
                );
              })()}

              {currentItem.exerciseType === "cloze" && (() => {
                const p = currentItem.payload as ClozePayload;
                return (
                  <div className="space-y-4">
                    <div className="text-sm leading-snug text-[var(--nook-ink-muted)]">
                      <LinkedCueText text={p.cue} language={currentItem.language} />
                    </div>
                    <div className="flex flex-wrap items-center gap-2 text-lg leading-loose text-[var(--nook-ink)] sm:text-xl">
                      <span>
                        {currentItem.language === "JP" ? (
                          <RubyText
                            text={p.before}
                            studiedKanji={studiedBkbKanji}
                            masteredWords={masteredWords}
                          />
                        ) : (
                          p.before
                        )}
                      </span>
                      <span className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--nook-border)] bg-[var(--nook-surface-2)] px-3 py-1.5 text-sm">
                        {p.baseVerb.trim() && (
                          <span className="text-xs text-[var(--nook-ink-muted)]">
                            {currentItem.language === "JP" ? (
                              <RubyText
                                text={p.baseVerb}
                                studiedKanji={studiedBkbKanji}
                                masteredWords={masteredWords}
                              />
                            ) : (
                              p.baseVerb
                            )}{" "}
                            →
                          </span>
                        )}
                        {(evalResult?.passed && evalResult.accentHint) ||
                        (evalResult && !evalResult.passed) ? (
                          <ClozeSlippedInline
                            typedAnswer={textInput}
                            corrected={
                              evalResult.passed && evalResult.accentHint
                                ? evalResult.accentHint
                                : p.answerDisplay
                            }
                            tone={evalResult.passed ? "accent" : "warn"}
                          />
                        ) : (
                          <input
                            type="text"
                            maxLength={AI_INPUT_LIMITS.exerciseAnswerChars}
                            autoComplete="off"
                            autoCorrect="off"
                            autoCapitalize="none"
                            spellCheck={false}
                            value={textInput}
                            onChange={handleTypedInputChange}
                            onKeyDown={(e) => {
                              if (e.nativeEvent.isComposing || e.keyCode === 229 || e.key !== "Enter") return;
                              e.preventDefault();
                              if (!revealed) {
                                void checkClozeOrProduction();
                              } else {
                                handleContinueAutoGraded();
                              }
                            }}
                            placeholder={t.study.typePlaceholder}
                            className="w-36 bg-transparent text-base font-medium text-[var(--nook-ink)] focus:outline-none sm:w-44"
                          />
                        )}
                      </span>
                      <span>
                        {currentItem.language === "JP" ? (
                          <RubyText
                            text={p.after}
                            studiedKanji={studiedBkbKanji}
                            masteredWords={masteredWords}
                          />
                        ) : (
                          p.after
                        )}
                      </span>
                    </div>
                    {particleHint && !revealed && (
                      <div
                        role="status"
                        className="rounded-xl border border-[var(--nook-warning-border,rgba(217,119,6,0.4))] bg-[var(--nook-warning-soft,rgba(217,119,6,0.1))] px-3.5 py-2.5 text-xs leading-relaxed text-[var(--nook-ink)]"
                      >
                        <strong className="font-semibold text-[var(--nook-warning,#d97706)]">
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
                        expectedDisplay={p.answerDisplay}
                        typedAnswer={textInput}
                        accentHint={evalResult.accentHint}
                        inlineSlipShown={Boolean(evalResult.passed && evalResult.accentHint)}
                        inlineWrongShown={!evalResult.passed}
                        language={currentItem.language}
                      />
                    )}
                  </div>
                );
              })()}

              {(currentItem.exerciseType === "transform" ||
                currentItem.exerciseType === "produce") && (() => {
                const p = currentItem.payload as TransformPayload | ProducePayload;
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
                return (
                  <div className="space-y-3.5">
                    {isProduce ? (
                      <div className="space-y-1.5">
                        <div className="text-xs font-medium text-[var(--nook-accent)]">
                          {produceLabel}
                        </div>
                        <div className="rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] px-4 py-3 text-sm font-medium leading-relaxed text-[var(--nook-ink)]">
                          <LinkedCueText text={p.cue} language={currentItem.language} />
                        </div>
                      </div>
                    ) : (
                      <>
                        <div className="text-sm font-medium text-[var(--nook-ink)]">
                          <LinkedCueText text={p.cue} language={currentItem.language} />
                        </div>
                        {"sourceSentence" in p && (
                          <div className="rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] p-3.5 text-sm italic leading-loose text-[var(--nook-ink-muted)]">
                            “
                            {currentItem.language === "JP" ? (
                              <RubyText
                                text={p.sourceSentence}
                                studiedKanji={studiedBkbKanji}
                                masteredWords={masteredWords}
                              />
                            ) : (
                              p.sourceSentence
                            )}
                            ”
                          </div>
                        )}
                      </>
                    )}
                    {activeMinorSlips ? (
                      <SlippedAnswerPreview answer={textInput} minorSlips={activeMinorSlips} />
                    ) : (
                      <textarea
                        rows={4}
                        maxLength={AI_INPUT_LIMITS.exerciseAnswerChars}
                        autoComplete="off"
                        autoCorrect="off"
                        autoCapitalize="none"
                        spellCheck={false}
                        value={textInput}
                        onChange={handleTypedInputChange}
                        onPaste={answerLimitWarning.handlePaste}
                        onKeyDown={answerLimitWarning.handleKeyDown}
                        placeholder={isProduce ? producePlaceholder : p.placeholder}
                        className="min-h-[120px] w-full rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] p-4 text-base leading-relaxed text-[var(--nook-ink)] placeholder:text-[var(--nook-ink-subtle)] focus:border-[var(--nook-accent-border)] focus:outline-none"
                      />
                    )}
                    {answerLimitWarning.reason && (
                      <p className={INPUT_LIMIT_WARNING_CLASS}>
                        {formatInputLimitWarning({
                          reason: answerLimitWarning.reason,
                          maxChars: AI_INPUT_LIMITS.exerciseAnswerChars,
                          isPt: locale === "pt",
                        })}
                      </p>
                    )}
                    {evalError && (
                      <div className="flex items-center justify-between gap-2.5 rounded-xl border border-[var(--nook-danger)]/35 bg-[var(--nook-danger-soft)] px-3.5 py-2.5 text-xs text-[var(--nook-danger)]">
                        <span>{evalError}</span>
                        <button
                          type="button"
                          disabled={evaluating}
                          onClick={() => void checkClozeOrProduction()}
                          className="shrink-0 font-semibold underline decoration-dotted underline-offset-2 hover:opacity-80 disabled:opacity-50"
                        >
                          {evaluating ? t.common.checking : t.common.retry}
                        </button>
                      </div>
                    )}
                    {evalResult && (
                      <ProductionFeedbackCard
                        passed={evalResult.passed}
                        feedback={evalResult.feedback}
                        modelAnswer={evalResult.modelAnswer ?? p.sampleAnswer}
                        userAnswer={textInput}
                        minorSlips={evalResult.minorSlips}
                        language={currentItem.language}
                        studiedKanji={studiedBkbKanji}
                      />
                    )}
                  </div>
                );
              })()}

              {/* Footer Actions (non-Kanji, non-Speak) */}
              {(revealed ||
                (currentItem.exerciseType !== "nuance" &&
                  currentItem.exerciseType !== "listen")) && (
                <div className="flex items-center justify-end gap-3 border-t border-[var(--nook-border)] pt-3">
                  {!revealed ? (
                    <button
                      type="button"
                      disabled={evaluating}
                      onClick={() =>
                        currentItem.exerciseType === "vocab" ||
                        currentItem.exerciseType === "kanji_read" ||
                        currentItem.exerciseType === "reading"
                          ? setRevealed(true)
                          : checkClozeOrProduction()
                      }
                      className="inline-flex items-center gap-2 rounded-xl bg-[var(--nook-accent)] px-5 py-2 text-xs font-semibold text-[var(--nook-accent-ink)] hover:opacity-90 disabled:opacity-50"
                    >
                      <span>
                        {evaluating
                          ? t.common.checking
                          : currentItem.exerciseType === "vocab" ||
                              currentItem.exerciseType === "kanji_read" ||
                              currentItem.exerciseType === "reading"
                            ? t.common.reveal
                            : t.common.check}
                      </span>
                    </button>
                  ) : currentItem.exerciseType === "vocab" ||
                    currentItem.exerciseType === "kanji_read" ||
                    currentItem.exerciseType === "reading" ? (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleGrade(false)}
                        className="inline-flex items-center gap-2 rounded-xl bg-[var(--nook-danger-soft)] px-5 py-2 text-xs font-semibold text-[var(--nook-danger)] hover:opacity-90"
                      >
                        <span>{t.common.wrong}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleGrade(true)}
                        className="inline-flex items-center gap-2 rounded-xl bg-[var(--nook-accent)] px-5 py-2 text-xs font-semibold text-[var(--nook-accent-ink)] hover:opacity-90"
                      >
                        <span>{t.common.right}</span>
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={handleContinueAutoGraded}
                      className="inline-flex items-center gap-2 rounded-xl bg-[var(--nook-accent)] px-5 py-2 text-xs font-semibold text-[var(--nook-accent-ink)] hover:opacity-90"
                    >
                      <span>{t.common.continue}</span>
                      <kbd className="hidden font-mono text-[10px] font-normal opacity-65 sm:inline">
                        ↵
                      </kbd>
                    </button>
                  )}
                </div>
              )}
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
      {(lastSkippedUndo || lastRepUndo) && !showDayComplete && (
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

      {isAdmin && editModalOpen && currentItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={locale === "pt" ? "Editar cartão" : "Edit card"}
          onClick={(e) => {
            if (e.target === e.currentTarget) setEditModalOpen(false);
          }}
          onKeyDown={(e) => {
            if (e.key === "Escape") setEditModalOpen(false);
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
                  {locale === "pt" ? "Frente" : "Front"}
                </span>
                <input
                  type="text"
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
