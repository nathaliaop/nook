"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type { SupabaseClient } from "@supabase/supabase-js";
import {
  CURRICULUM_UNITS,
  INITIAL_GARDEN_BLOOMS,
  INITIAL_UNIT_STATES,
  SEED_STUDY_ITEMS,
} from "@/data/curriculum-seed";
import {
  buildStudyQueue,
  createInitialReviewState,
  deferReviewToTomorrow,
  getNextDueDate,
  getUnitMasteryStats,
  getWeakSpots,
  gradeBinaryReview,
  shiftReviewsForTripResume,
  todayIsoDate,
} from "@/lib/fsrs";
import {
  applyStudyEffort,
  BOTANICAL_SPECIES,
  getActiveGardenPlants,
  getMilestoneSpecies,
  getStudiedLanguages,
  isCompletedChatEntry,
  MAX_PLANT_STAGE,
  startOfIsoWeekMs,
  WEEKLY_CHAT_GOAL,
} from "@/lib/garden";
import { getSignedMnnKaiwaUrl } from "@/lib/audio/kaiwa-storage";
import {
  enqueueOfflineMutation,
  listOfflineMutations,
  removeOfflineMutation,
  type OfflineMutation,
} from "@/lib/storage/offline-queue";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import {
  createUuid,
  loadOrBootstrapCloudState,
  mergeCatalogItems,
  mergeCatalogUnits,
  replayOfflineMutation,
  syncRestoredBackupToCloud,
} from "@/lib/supabase/sync";
import { readStudyTogglePrefs, writeStudyTogglePrefs } from "@/lib/study-prefs";
import {
  DEFAULT_READING_PROGRESS,
  readReadingProgress,
  writeReadingProgress,
  type ReadingProgressState,
} from "@/lib/reading-progress";
import { applyRepUndo, UNDO_WINDOW_MS, type RepUndoSnapshot } from "@/lib/undo";
import type {
  BotanicalSpeciesId,
  CompositionEntry,
  CurriculumUnit,
  EssayGradingResult,
  GardenActiveState,
  GardenBloomEvent,
  Language,
  LanguageFilter,
  NookStoreState,
  ReviewState,
  StudyItem,
} from "@/types/nook";

const STORAGE_KEY = "nook_v1_state";
const STATIC_SEED_ISO = "2026-11-28T12:00:00Z";

export interface CloudUserInfo {
  id: string;
  email: string | null;
}

export type CloudSyncStatus = "local" | "syncing" | "synced" | "offline" | "error";

function applyWeeklyCreditAccrual(current: NookStoreState, nowMs: number): NookStoreState {
  const nextAt = new Date(current.settings.essayNextCreditAt).getTime();
  if (Number.isNaN(nextAt) || nowMs < nextAt) return current;
  const weekMs = 7 * 24 * 60 * 60 * 1000;
  const earned = Math.floor((nowMs - nextAt) / weekMs) + 1;
  const nextScheduled = new Date(nextAt + earned * weekMs).toISOString();
  return {
    ...current,
    settings: {
      ...current.settings,
      essayCredits: current.settings.essayCredits + earned,
      essayNextCreditAt: nextScheduled,
    },
  };
}

/**
 * Clean real starting state:
 * - Preserves all checkboxed completed/active lessons (MNN L1–L33, BKB L1–L16, Défi 1–3 U6)
 * - Clean empty Garden (Stage 0 Seed, 0 demo blooms)
 * - Clean Weak Spots (0 fake seeded lapses)
 * - Clean Essays archive (0 fake demo essays, 1 fresh weekly essay credit ready)
 */
export function buildDefaultState(
  referenceDate: Date = new Date(STATIC_SEED_ISO)
): NookStoreState {
  const now = referenceDate;
  const nextWeek = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000).toISOString();

  const reviewStates: Record<string, ReviewState> = {};
  for (const item of SEED_STUDY_ITEMS) {
    const unitStatus = INITIAL_UNIT_STATES[item.unitId] ?? "locked";
    if (unitStatus === "maintenance") {
      reviewStates[item.id] = createInitialReviewState(item.id, {
        isBacklogTrickle: true,
        now,
      });
    }
  }

  return {
    unitStates: { ...INITIAL_UNIT_STATES },
    reviewStates,
    dailyEffort: {
      studyDate: todayIsoDate(now),
      effortPoints: 0,
      dailyStageAwarded: false,
    },
    gardenActive: {
      speciesId: "camellia",
      language: "JP",
      stage: 0,
    },
    gardenBlooms: [...INITIAL_GARDEN_BLOOMS],
    compositions: [],
    settings: {
      theme: "dark",
      showAllLang: true,
      autoGuidedKanji: true,
      tripModeStartedAt: null,
      essayCredits: 1,
      essayNextCreditAt: nextWeek,
      lastDocsSyncedAt: null,
    },
    extraItems: [],
  };
}

interface NookContextValue {
  state: NookStoreState;
  nowMs: number;
  units: CurriculumUnit[];
  allItems: StudyItem[];
  langFilter: LanguageFilter;
  setLangFilter: (f: LanguageFilter) => void;
  studiedLanguages: Language[];
  quickOnly: boolean;
  setQuickOnly: (v: boolean) => void;
  canSpeak: boolean;
  setCanSpeak: (v: boolean) => void;
  canListen: boolean;
  setCanListen: (v: boolean) => void;
  focusUnitId: string | null;
  setFocusUnitId: (unitId: string | null) => void;
  dayJustCompleted: boolean;
  activeBloomedSpecies: BotanicalSpeciesId | null;
  dismissDayCompleteAndPlant: (
    choice?: BotanicalSpeciesId,
    secondaryChoice?: BotanicalSpeciesId
  ) => void;
  studyQueue: StudyItem[];
  nextDueDate: Date | null;
  weakSpots: Array<{ item: StudyItem; review: ReviewState }>;
  recordRep: (item: StudyItem, isRight: boolean) => { unitGraduated?: string };
  lastRepUndo: { itemId: string; isRight: boolean } | null;
  undoLastRep: () => string | null;
  deferItem: (itemId: string) => void;
  editItem: (itemId: string, front: string, meaning: string) => void;
  toggleUnitStudied: (unitId: string, studied: boolean) => void;
  toggleTheme: () => void;
  setShowAllLang: (v: boolean) => void;
  setAutoGuidedKanji: (v: boolean) => void;
  setTripMode: (enabled: boolean) => void;
  saveComposition: (entry: {
    language: Language;
    prompt: string;
    essayText: string;
    grading: EssayGradingResult;
    kind?: "essay" | "chat";
  }) => void;
  readingProgress: ReadingProgressState;
  saveReadingChapter: (readingId: string, chapterIndex: number) => void;
  completeGradedReading: (reading: {
    id: string;
    title: string;
    language: Language;
    format: "short" | "book";
  }) => {
    shortReadPipAwarded: boolean;
    bookBloomSpecies: BotanicalSpeciesId | null;
  };
  toggleReadingCompleted: (readingId: string, completed: boolean) => void;
  mergeSyncedDocItems: (items: StudyItem[], syncedAt: string) => void;
  restoreBackupState: (restored: NookStoreState) => Promise<void>;
  cloudUser: CloudUserInfo | null;
  aiAllowed: boolean;
  aiStatusLoaded: boolean;
  syncStatus: CloudSyncStatus;
  syncError: string | null;
  pendingOfflineCount: number;
  refreshFromCloud: () => Promise<void>;
  signOutCloud: () => Promise<void>;
  getLessonKaiwaAudioUrl: (unitId: string) => Promise<string | null>;
}

const NookContext = createContext<NookContextValue | null>(null);

export function NookProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<NookStoreState>(() => buildDefaultState());
  const [hydrated, setHydrated] = useState(false);
  const [clientNow, setClientNow] = useState<Date>(() => new Date(STATIC_SEED_ISO));

  const [remoteUnits, setRemoteUnits] = useState<CurriculumUnit[]>([]);
  const [remoteItems, setRemoteItems] = useState<StudyItem[]>([]);
  const [cloudUser, setCloudUser] = useState<CloudUserInfo | null>(null);
  const [aiAllowed, setAiAllowed] = useState(false);
  const [aiStatusLoaded, setAiStatusLoaded] = useState(false);
  const [syncStatus, setSyncStatus] = useState<CloudSyncStatus>("local");
  const [syncError, setSyncError] = useState<string | null>(null);
  const [pendingOfflineCount, setPendingOfflineCount] = useState(0);

  const [langFilter, setLangFilter] = useState<LanguageFilter>("ALL");
  const [quickOnly, setQuickOnly] = useState(false);
  const [canSpeak, setCanSpeak] = useState(true);
  const [canListen, setCanListen] = useState(true);
  const [focusUnitId, setFocusUnitId] = useState<string | null>(null);
  const [dayJustCompleted, setDayJustCompleted] = useState(false);
  const [activeBloomedSpecies, setActiveBloomedSpecies] = useState<BotanicalSpeciesId | null>(null);
  const [repUndoSnapshot, setRepUndoSnapshot] = useState<RepUndoSnapshot | null>(null);
  const [readingProgress, setReadingProgress] = useState<ReadingProgressState>(
    () => ({ ...DEFAULT_READING_PROGRESS })
  );

  const supabaseRef = useRef<SupabaseClient | null>(null);
  const stateRef = useRef<NookStoreState>(state);
  const readingProgressRef = useRef<ReadingProgressState>(readingProgress);
  const cloudUserRef = useRef<CloudUserInfo | null>(null);
  const lastVisibilitySyncRef = useRef<number>(0);
  const repUndoRef = useRef<RepUndoSnapshot | null>(null);
  const repUndoTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearRepUndo = useCallback(() => {
    if (repUndoTimerRef.current) {
      clearTimeout(repUndoTimerRef.current);
      repUndoTimerRef.current = null;
    }
    repUndoRef.current = null;
    setRepUndoSnapshot(null);
  }, []);

  useEffect(() => {
    return () => {
      if (repUndoTimerRef.current) clearTimeout(repUndoTimerRef.current);
    };
  }, []);

  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  useEffect(() => {
    cloudUserRef.current = cloudUser;
  }, [cloudUser]);

  // Check whether the signed-in account is allowlisted for AI features (Transform, Produce, Ask, Essays)
  useEffect(() => {
    let cancelled = false;
    void fetch("/api/ai/status", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : { allowed: false }))
      .then((data: { allowed?: boolean }) => {
        if (cancelled) return;
        setAiAllowed(Boolean(data.allowed));
        setAiStatusLoaded(true);
      })
      .catch(() => {
        if (cancelled) return;
        setAiAllowed(false);
        setAiStatusLoaded(true);
      });
    return () => {
      cancelled = true;
    };
  }, [cloudUser?.id]);

  const knownCatalogItemIds = useMemo(
    () =>
      new Set<string>([
        ...SEED_STUDY_ITEMS.map((i) => i.id),
        ...remoteItems.map((i) => i.id),
      ]),
    [remoteItems]
  );

  const flushOfflineQueue = useCallback(async (client: SupabaseClient, userId: string) => {
    const queued = await listOfflineMutations();
    setPendingOfflineCount(queued.length);
    if (queued.length === 0) return;

    for (const mut of queued) {
      await replayOfflineMutation(client, userId, mut);
      await removeOfflineMutation(mut.id);
    }
    setPendingOfflineCount(0);
  }, []);

  const persistCloudMutations = useCallback((mutations: OfflineMutation[]) => {
    const client = supabaseRef.current;
    const user = cloudUserRef.current;
    if (!client || !user || mutations.length === 0) return;

    const execute = async () => {
      if (typeof navigator !== "undefined" && !navigator.onLine) {
        for (const m of mutations) await enqueueOfflineMutation(m);
        const remaining = await listOfflineMutations();
        setPendingOfflineCount(remaining.length);
        setSyncStatus("offline");
        return;
      }

      setSyncStatus("syncing");
      setSyncError(null);
      try {
        for (const m of mutations) {
          await replayOfflineMutation(client, user.id, m);
        }
        setSyncStatus("synced");
      } catch (err) {
        for (const m of mutations) await enqueueOfflineMutation(m);
        const remaining = await listOfflineMutations();
        setPendingOfflineCount(remaining.length);
        setSyncStatus(typeof navigator !== "undefined" && !navigator.onLine ? "offline" : "error");
        setSyncError(err instanceof Error ? err.message : "Queued offline for retry");
      }
    };

    void execute();
  }, []);

  const syncDownForUser = useCallback(
    async (client: SupabaseClient, user: CloudUserInfo) => {
      if (typeof navigator !== "undefined" && !navigator.onLine) {
        setSyncStatus("offline");
        return;
      }
      setSyncStatus("syncing");
      setSyncError(null);
      try {
        // First push any queued offline mutations before pulling latest cloud state
        await flushOfflineQueue(client, user.id);

        const res = await loadOrBootstrapCloudState(
          client,
          user.id,
          stateRef.current,
          new Set(SEED_STUDY_ITEMS.map((i) => i.id))
        );
        if (res.catalogUnits.length > 0) setRemoteUnits(res.catalogUnits);
        if (res.catalogItems.length > 0) setRemoteItems(res.catalogItems);
        if (Object.keys(res.statePatch).length > 0) {
          setState((prev) =>
            applyWeeklyCreditAccrual(
              {
                ...prev,
                ...res.statePatch,
                settings: {
                  ...prev.settings,
                  ...(res.statePatch.settings ?? {}),
                },
              },
              Date.now()
            )
          );
        }
        lastVisibilitySyncRef.current = Date.now();
        setSyncStatus("synced");
      } catch (err) {
        setSyncStatus("error");
        setSyncError(err instanceof Error ? err.message : "Unable to sync with cloud");
      }
    },
    [flushOfflineQueue]
  );

  // Hydrate persisted state from localStorage & sync real wall-clock time on client mount
  useEffect(() => {
    let cancelled = false;
    queueMicrotask(() => {
      if (cancelled) return;
      const liveNow = new Date();
      setClientNow(liveNow);
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as Partial<NookStoreState>;
          const defaults = buildDefaultState(liveNow);
          const merged = applyWeeklyCreditAccrual(
            {
              ...defaults,
              ...parsed,
              unitStates: { ...defaults.unitStates, ...(parsed.unitStates ?? {}) },
              settings: { ...defaults.settings, ...(parsed.settings ?? {}) },
            },
            liveNow.getTime()
          );
          stateRef.current = merged;
          setState(merged);
        } else {
          const fresh = buildDefaultState(liveNow);
          stateRef.current = fresh;
          setState(fresh);
        }
      } catch {
        // Ignore malformed storage
      }
      const savedPrefs = readStudyTogglePrefs();
      setQuickOnly(savedPrefs.quickOnly);
      setCanSpeak(savedPrefs.canSpeak);
      setCanListen(savedPrefs.canListen);
      const savedReading = readReadingProgress();
      readingProgressRef.current = savedReading;
      setReadingProgress(savedReading);
      void listOfflineMutations().then((rows) => {
        if (!cancelled) setPendingOfflineCount(rows.length);
      });
      setHydrated(true);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  // Connect Supabase Auth, multi-device Postgres sync, and offline->online auto-replay
  useEffect(() => {
    if (!hydrated) return;
    const client = createSupabaseBrowserClient();
    if (!client) return;
    supabaseRef.current = client;

    let active = true;

    client.auth
      .getUser()
      .then(({ data }) => {
        if (!active) return;
        if (data.user) {
          const info: CloudUserInfo = { id: data.user.id, email: data.user.email ?? null };
          setCloudUser(info);
          cloudUserRef.current = info;
          void syncDownForUser(client, info);
        } else {
          setCloudUser(null);
          cloudUserRef.current = null;
          setSyncStatus("local");
        }
      })
      .catch(() => {
        if (active) setSyncStatus("local");
      });

    const { data: sub } = client.auth.onAuthStateChange((_event, session) => {
      if (!active) return;
      if (session?.user) {
        const info: CloudUserInfo = {
          id: session.user.id,
          email: session.user.email ?? null,
        };
        setCloudUser(info);
        cloudUserRef.current = info;
        void syncDownForUser(client, info);
      } else {
        setCloudUser(null);
        cloudUserRef.current = null;
        setSyncStatus("local");
        setSyncError(null);
      }
    });

    const onVisibilityChange = () => {
      if (document.visibilityState !== "visible") return;
      const user = cloudUserRef.current;
      if (!user) return;
      if (Date.now() - lastVisibilitySyncRef.current < 15_000) return;
      void syncDownForUser(client, user);
    };

    const onOnline = () => {
      const user = cloudUserRef.current;
      if (!user) return;
      void syncDownForUser(client, user);
    };

    const onOffline = () => {
      if (cloudUserRef.current) setSyncStatus("offline");
    };

    document.addEventListener("visibilitychange", onVisibilityChange);
    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOffline);

    return () => {
      active = false;
      sub.subscription.unsubscribe();
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.removeEventListener("online", onOnline);
      window.removeEventListener("offline", onOffline);
    };
  }, [hydrated, syncDownForUser]);

  // Persist every rep & state mutation immediately to localStorage
  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors
    }
  }, [state, hydrated]);

  // Persist Study session toggles (Quick only, Can speak, Can listen) across refreshes
  useEffect(() => {
    if (!hydrated) return;
    writeStudyTogglePrefs({ quickOnly, canSpeak, canListen });
  }, [quickOnly, canSpeak, canListen, hydrated]);

  // Persist Graded Reading shelf & chapter progress locally
  useEffect(() => {
    readingProgressRef.current = readingProgress;
    if (!hydrated) return;
    writeReadingProgress(readingProgress);
  }, [readingProgress, hydrated]);

  // Sync theme class on <html>
  useEffect(() => {
    document.documentElement.classList.toggle("nook-light", state.settings.theme === "light");
  }, [state.settings.theme]);

  const units = useMemo(
    () => mergeCatalogUnits(CURRICULUM_UNITS, remoteUnits).filter((u) => !u.hiddenInV1),
    [remoteUnits]
  );

  const allItems = useMemo(
    () => [...mergeCatalogItems(SEED_STUDY_ITEMS, remoteItems), ...state.extraItems],
    [remoteItems, state.extraItems]
  );

  const studyQueue = useMemo(
    () =>
      buildStudyQueue({
        units,
        unitStates: state.unitStates,
        items: allItems,
        reviewStates: state.reviewStates,
        langFilter,
        quickOnly,
        canSpeak,
        canListen,
        aiEnabled: aiAllowed,
        focusUnitId,
        now: clientNow,
      }),
    [
      units,
      state.unitStates,
      allItems,
      state.reviewStates,
      langFilter,
      quickOnly,
      canSpeak,
      canListen,
      aiAllowed,
      focusUnitId,
      clientNow,
    ]
  );

  const nextDueDate = useMemo(
    () =>
      getNextDueDate({
        unitStates: state.unitStates,
        items: allItems,
        reviewStates: state.reviewStates,
        langFilter,
        quickOnly,
        canSpeak,
        canListen,
        aiEnabled: aiAllowed,
        now: clientNow,
      }),
    [
      state.unitStates,
      allItems,
      state.reviewStates,
      langFilter,
      quickOnly,
      canSpeak,
      canListen,
      aiAllowed,
      clientNow,
    ]
  );

  const weakSpots = useMemo(
    () =>
      getWeakSpots(allItems, state.reviewStates, state.unitStates, langFilter, {
        aiEnabled: aiAllowed,
      }),
    [allItems, state.reviewStates, state.unitStates, langFilter, aiAllowed]
  );

  const refreshFromCloud = useCallback(async () => {
    const client = supabaseRef.current;
    const user = cloudUserRef.current;
    if (!client || !user) return;
    await syncDownForUser(client, user);
  }, [syncDownForUser]);

  const signOutCloud = useCallback(async () => {
    const client = supabaseRef.current;
    if (!client) return;
    await client.auth.signOut();
    setCloudUser(null);
    cloudUserRef.current = null;
    setAiAllowed(false);
    setSyncStatus("local");
    setSyncError(null);
  }, []);

  const getLessonKaiwaAudioUrl = useCallback(async (unitId: string) => {
    return getSignedMnnKaiwaUrl(supabaseRef.current, unitId);
  }, []);

  const recordRep = (item: StudyItem, isRight: boolean) => {
    const prev = stateRef.current;
    const now = new Date();
    setClientNow(now);
    const nowIso = now.toISOString();
    const unitStatus = prev.unitStates[item.unitId] ?? "locked";
    const nextRev = gradeBinaryReview(prev.reviewStates[item.id], item.id, isRight, {
      isBacklogTrickle: unitStatus === "maintenance",
      now,
    });

    const nextReviewStates = { ...prev.reviewStates, [item.id]: nextRev };
    const nextUnitStates = { ...prev.unitStates };
    const nextBlooms = [...prev.gardenBlooms];
    let unitGraduated: string | undefined;
    let graduationBloom: GardenBloomEvent | null = null;

    if (unitStatus === "sprint" && isRight) {
      const stats = getUnitMasteryStats(item.unitId, allItems, nextReviewStates, {
        aiEnabled: aiAllowed,
      });
      if (stats.isComplete) {
        nextUnitStates[item.unitId] = "maintenance";
        const unitObj = units.find((u) => u.id === item.unitId);
        unitGraduated = unitObj ? `${unitObj.code}` : item.unitId;
        const speciesId = getMilestoneSpecies(item.language, "lesson");
        graduationBloom = {
          id: createUuid(),
          speciesId,
          language: item.language,
          reason: `Graduated ${unitObj?.code ?? item.unitId}`,
          bloomedAt: nowIso,
        };
        nextBlooms.unshift(graduationBloom);
      }
    }

    const effortRes = applyStudyEffort(
      prev.dailyEffort,
      prev.gardenActive,
      item.exerciseType,
      now,
      { language: item.language }
    );

    const undoSnapshot: RepUndoSnapshot = {
      itemId: item.id,
      unitId: item.unitId,
      isRight,
      createdAtMs: now.getTime(),
      prevReviewState: prev.reviewStates[item.id],
      prevUnitStatus: unitStatus,
      prevDailyEffort: prev.dailyEffort,
      prevGardenActive: prev.gardenActive,
      prevGardenBlooms: prev.gardenBlooms,
      createdGraduationBloomId: graduationBloom?.id ?? null,
      prevDayJustCompleted: dayJustCompleted,
      prevActiveBloomedSpecies: activeBloomedSpecies,
    };

    if (effortRes.justCompletedDay || effortRes.justBloomedActivePlant) {
      setDayJustCompleted(true);
      if (effortRes.justBloomedActivePlant) {
        const bloomedLang = effortRes.bloomedLanguages[0];
        const bloomedPlant = getActiveGardenPlants(
          effortRes.gardenActive,
          bloomedLang ? [bloomedLang] : [item.language]
        )[0];
        setActiveBloomedSpecies(bloomedPlant?.speciesId ?? effortRes.gardenActive.speciesId);
      } else {
        setActiveBloomedSpecies(null);
      }
    }

    const nextState: NookStoreState = {
      ...prev,
      unitStates: nextUnitStates,
      reviewStates: nextReviewStates,
      dailyEffort: effortRes.dailyEffort,
      gardenActive: effortRes.gardenActive,
      gardenBlooms: nextBlooms,
    };
    stateRef.current = nextState;
    setState(nextState);

    if (repUndoTimerRef.current) clearTimeout(repUndoTimerRef.current);
    repUndoRef.current = undoSnapshot;
    setRepUndoSnapshot(undoSnapshot);
    repUndoTimerRef.current = setTimeout(() => {
      repUndoRef.current = null;
      setRepUndoSnapshot(null);
      repUndoTimerRef.current = null;
    }, UNDO_WINDOW_MS);

    const mutations: OfflineMutation[] = [
      { id: createUuid(), createdAt: nowIso, kind: "upsert_effort", effort: effortRes.dailyEffort },
      { id: createUuid(), createdAt: nowIso, kind: "upsert_garden_active", active: effortRes.gardenActive },
      {
        id: createUuid(),
        createdAt: nowIso,
        kind: "upsert_reviews",
        reviews: [nextRev],
      },
    ];
    if (unitGraduated && graduationBloom) {
      mutations.push({
        id: createUuid(),
        createdAt: nowIso,
        kind: "upsert_unit",
        unitId: item.unitId,
        status: "maintenance",
      });
      mutations.push({
        id: createUuid(),
        createdAt: nowIso,
        kind: "insert_bloom",
        bloom: graduationBloom,
      });
    }
    persistCloudMutations(mutations);

    return { unitGraduated };
  };

  const undoLastRep = useCallback((): string | null => {
    const snap = repUndoRef.current;
    if (!snap) return null;

    clearRepUndo();

    const now = new Date();
    const nowIso = now.toISOString();
    const revertedState = applyRepUndo(stateRef.current, snap);
    stateRef.current = revertedState;
    setState(revertedState);
    setDayJustCompleted(snap.prevDayJustCompleted);
    setActiveBloomedSpecies(snap.prevActiveBloomedSpecies);

    const mutations: OfflineMutation[] = [
      { id: createUuid(), createdAt: nowIso, kind: "upsert_effort", effort: snap.prevDailyEffort },
      { id: createUuid(), createdAt: nowIso, kind: "upsert_garden_active", active: snap.prevGardenActive },
      snap.prevReviewState
        ? { id: createUuid(), createdAt: nowIso, kind: "upsert_reviews", reviews: [snap.prevReviewState] }
        : { id: createUuid(), createdAt: nowIso, kind: "delete_review", itemId: snap.itemId },
    ];
    if (snap.createdGraduationBloomId) {
      mutations.push({
        id: createUuid(),
        createdAt: nowIso,
        kind: "upsert_unit",
        unitId: snap.unitId,
        status: snap.prevUnitStatus,
      });
      mutations.push({
        id: createUuid(),
        createdAt: nowIso,
        kind: "delete_bloom",
        bloomId: snap.createdGraduationBloomId,
      });
    }
    persistCloudMutations(mutations);

    return snap.itemId;
  }, [clearRepUndo, persistCloudMutations]);

  const studiedLanguages = useMemo(
    () => getStudiedLanguages(units, state.unitStates, langFilter),
    [units, state.unitStates, langFilter]
  );

  const dismissDayCompleteAndPlant = (
    choice?: BotanicalSpeciesId,
    secondaryChoice?: BotanicalSpeciesId
  ) => {
    clearRepUndo();
    const prev = stateRef.current;
    const now = new Date();
    const nowIso = now.toISOString();
    const nextBlooms = [...prev.gardenBlooms];
    let nextActive: GardenActiveState = { ...prev.gardenActive };
    const createdBlooms: GardenBloomEvent[] = [];

    const currentLangs = getStudiedLanguages(units, prev.unitStates, langFilter);
    const activePlants = getActiveGardenPlants(prev.gardenActive, currentLangs);
    const bloomingPlants = activePlants.filter((p) => p.stage === MAX_PLANT_STAGE);

    if (bloomingPlants.length > 0) {
      for (const plant of bloomingPlants) {
        const bloomEvent: GardenBloomEvent = {
          id: createUuid(),
          speciesId: plant.speciesId,
          language: plant.language,
          reason: "Bloomed from daily study",
          bloomedAt: nowIso,
        };
        createdBlooms.push(bloomEvent);
        nextBlooms.unshift(bloomEvent);
      }

      const picks = [choice, secondaryChoice].filter(
        (id): id is BotanicalSpeciesId => Boolean(id)
      );
      const primaryLang = BOTANICAL_SPECIES[prev.gardenActive.speciesId].language;

      for (const plant of bloomingPlants) {
        const pickedForLang =
          picks.find((id) => BOTANICAL_SPECIES[id].language === plant.language) ??
          plant.speciesId;
        if (plant.language === primaryLang) {
          nextActive = {
            ...nextActive,
            speciesId: pickedForLang,
            language: BOTANICAL_SPECIES[pickedForLang].language,
            stage: 0,
            effortInStage: 0,
          };
        } else {
          nextActive = {
            ...nextActive,
            secondarySpeciesId: pickedForLang,
            secondaryStage: 0,
            secondaryEffortInStage: 0,
          };
        }
      }
    }

    const nextState: NookStoreState = {
      ...prev,
      gardenActive: nextActive,
      gardenBlooms: nextBlooms,
    };
    stateRef.current = nextState;
    setState(nextState);
    setDayJustCompleted(false);
    setActiveBloomedSpecies(null);

    if (createdBlooms.length > 0) {
      persistCloudMutations([
        ...createdBlooms.map(
          (bloom): OfflineMutation => ({
            id: createUuid(),
            createdAt: nowIso,
            kind: "insert_bloom",
            bloom,
          })
        ),
        { id: createUuid(), createdAt: nowIso, kind: "upsert_garden_active", active: nextActive },
      ]);
    }
  };

  const deferItem = (itemId: string) => {
    const prev = stateRef.current;
    const nextRev = deferReviewToTomorrow(prev.reviewStates[itemId], itemId);
    const nextState: NookStoreState = {
      ...prev,
      reviewStates: { ...prev.reviewStates, [itemId]: nextRev },
    };
    stateRef.current = nextState;
    setState(nextState);

    persistCloudMutations([
      {
        id: createUuid(),
        createdAt: new Date().toISOString(),
        kind: "upsert_reviews",
        reviews: [nextRev],
      },
    ]);
  };

  const editItem = (itemId: string, front: string, meaning: string) => {
    const prev = stateRef.current;
    const existing = prev.reviewStates[itemId] ?? createInitialReviewState(itemId);
    const nextRev: ReviewState = {
      ...existing,
      customOverrides: { front, meaning },
    };
    const nextState: NookStoreState = {
      ...prev,
      reviewStates: { ...prev.reviewStates, [itemId]: nextRev },
    };
    stateRef.current = nextState;
    setState(nextState);

    persistCloudMutations([
      {
        id: createUuid(),
        createdAt: new Date().toISOString(),
        kind: "upsert_reviews",
        reviews: [nextRev],
      },
    ]);
  };

  const toggleUnitStudied = (unitId: string, studied: boolean) => {
    const prev = stateRef.current;
    const status = studied ? "sprint" : "locked";
    const nextState: NookStoreState = {
      ...prev,
      unitStates: { ...prev.unitStates, [unitId]: status },
    };
    stateRef.current = nextState;
    setState(nextState);

    persistCloudMutations([
      { id: createUuid(), createdAt: new Date().toISOString(), kind: "upsert_unit", unitId, status },
    ]);
  };

  const toggleTheme = () => {
    const prev = stateRef.current;
    const nextSettings = {
      ...prev.settings,
      theme: (prev.settings.theme === "dark" ? "light" : "dark") as "dark" | "light",
    };
    const nextState: NookStoreState = { ...prev, settings: nextSettings };
    stateRef.current = nextState;
    setState(nextState);

    persistCloudMutations([
      { id: createUuid(), createdAt: new Date().toISOString(), kind: "upsert_settings", settings: nextSettings },
    ]);
  };

  const setShowAllLang = (v: boolean) => {
    const prev = stateRef.current;
    const nextSettings = { ...prev.settings, showAllLang: v };
    const nextState: NookStoreState = { ...prev, settings: nextSettings };
    stateRef.current = nextState;
    setState(nextState);
    if (!v && langFilter === "ALL") setLangFilter("JP");

    persistCloudMutations([
      { id: createUuid(), createdAt: new Date().toISOString(), kind: "upsert_settings", settings: nextSettings },
    ]);
  };

  const setAutoGuidedKanji = (v: boolean) => {
    const prev = stateRef.current;
    const nextSettings = { ...prev.settings, autoGuidedKanji: v };
    const nextState: NookStoreState = { ...prev, settings: nextSettings };
    stateRef.current = nextState;
    setState(nextState);

    persistCloudMutations([
      { id: createUuid(), createdAt: new Date().toISOString(), kind: "upsert_settings", settings: nextSettings },
    ]);
  };

  const setTripMode = (enabled: boolean) => {
    const prev = stateRef.current;
    const now = new Date();
    const nowIso = now.toISOString();
    if (enabled) {
      const nextSettings = { ...prev.settings, tripModeStartedAt: nowIso };
      const nextState: NookStoreState = { ...prev, settings: nextSettings };
      stateRef.current = nextState;
      setState(nextState);
      persistCloudMutations([
        { id: createUuid(), createdAt: nowIso, kind: "upsert_settings", settings: nextSettings },
      ]);
      return;
    }

    const shifted = prev.settings.tripModeStartedAt
      ? shiftReviewsForTripResume(prev.reviewStates, prev.settings.tripModeStartedAt, now)
      : prev.reviewStates;
    const nextSettings = { ...prev.settings, tripModeStartedAt: null };
    const nextState: NookStoreState = {
      ...prev,
      reviewStates: shifted,
      settings: nextSettings,
    };
    stateRef.current = nextState;
    setState(nextState);

    const allShifted = Object.values(shifted);
    const mutations: OfflineMutation[] = [
      { id: createUuid(), createdAt: nowIso, kind: "upsert_settings", settings: nextSettings },
    ];
    if (allShifted.length > 0) {
      mutations.push({
        id: createUuid(),
        createdAt: nowIso,
        kind: "upsert_reviews",
        reviews: allShifted,
      });
    }
    persistCloudMutations(mutations);
  };

  const saveComposition = (entry: {
    language: Language;
    prompt: string;
    essayText: string;
    grading: EssayGradingResult;
    kind?: "essay" | "chat";
  }) => {
    const prev = stateRef.current;
    const now = new Date();
    const nowIso = now.toISOString();
    const isChat = entry.kind === "chat";
    const nextWeek = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000).toISOString();
    const comp: CompositionEntry = {
      id: createUuid(),
      language: entry.language,
      prompt: entry.prompt,
      essayText: entry.essayText,
      grading: entry.grading,
      createdAt: nowIso,
    };

    // Essays and Chat stay separate from the daily Study Garden goal (Study = cards only).
    // Essays award 1 bonus bloom; Chat awards 1 bonus bloom once per week upon hitting 2 of 2.
    let bloom: GardenBloomEvent | null = null;
    if (isChat) {
      if (isCompletedChatEntry(comp)) {
        const weekStart = startOfIsoWeekMs(now.getTime());
        const priorCompletedChatsThisWeek = prev.compositions.filter(
          (c) =>
            isCompletedChatEntry(c) &&
            new Date(c.createdAt).getTime() >= weekStart
        ).length;
        const alreadyBloomedChatThisWeek = prev.gardenBlooms.some(
          (b) =>
            b.reason.startsWith("Weekly Chat") &&
            new Date(b.bloomedAt).getTime() >= weekStart
        );
        if (
          priorCompletedChatsThisWeek + 1 >= WEEKLY_CHAT_GOAL &&
          !alreadyBloomedChatThisWeek
        ) {
          bloom = {
            id: createUuid(),
            speciesId: getMilestoneSpecies(entry.language, "chat"),
            language: entry.language,
            reason: `Weekly Chat (${entry.language})`,
            bloomedAt: nowIso,
          };
        }
      }
    } else {
      bloom = {
        id: createUuid(),
        speciesId: getMilestoneSpecies(entry.language, "essay"),
        language: entry.language,
        reason: `Weekly Essay (${entry.language})`,
        bloomedAt: nowIso,
      };
    }

    const nextSettings = isChat
      ? prev.settings
      : {
          ...prev.settings,
          essayCredits: Math.max(0, prev.settings.essayCredits - 1),
          essayNextCreditAt: nextWeek,
        };

    const nextState: NookStoreState = {
      ...prev,
      compositions: [comp, ...prev.compositions],
      gardenBlooms: bloom ? [bloom, ...prev.gardenBlooms] : prev.gardenBlooms,
      settings: nextSettings,
    };
    stateRef.current = nextState;
    setState(nextState);

    const mutations: OfflineMutation[] = [
      { id: createUuid(), createdAt: nowIso, kind: "insert_composition", comp },
    ];
    if (bloom) {
      mutations.push({ id: createUuid(), createdAt: nowIso, kind: "insert_bloom", bloom });
    }
    if (!isChat) {
      mutations.push({ id: createUuid(), createdAt: nowIso, kind: "upsert_settings", settings: nextSettings });
    }
    persistCloudMutations(mutations);
  };

  const saveReadingChapter = useCallback((readingId: string, chapterIndex: number) => {
    setReadingProgress((prev) => {
      const next: ReadingProgressState = {
        ...prev,
        chapterProgress: {
          ...prev.chapterProgress,
          [readingId]: Math.max(0, chapterIndex),
        },
      };
      readingProgressRef.current = next;
      return next;
    });
  }, []);

  const toggleReadingCompleted = useCallback((readingId: string, completed: boolean) => {
    setReadingProgress((prev) => {
      const set = new Set(prev.completedIds);
      if (completed) set.add(readingId);
      else set.delete(readingId);
      const nextChapterProgress = { ...prev.chapterProgress };
      if (completed) delete nextChapterProgress[readingId];
      const next: ReadingProgressState = {
        ...prev,
        completedIds: Array.from(set),
        chapterProgress: nextChapterProgress,
      };
      readingProgressRef.current = next;
      return next;
    });
  }, []);

  const completeGradedReading = useCallback(
    (reading: {
      id: string;
      title: string;
      language: Language;
      format: "short" | "book";
    }): {
      shortReadPipAwarded: boolean;
      bookBloomSpecies: BotanicalSpeciesId | null;
    } => {
      const now = new Date();
      const nowIso = now.toISOString();
      const today = todayIsoDate(now);
      const prevProgress = readingProgressRef.current;
      const prevState = stateRef.current;

      const completedSet = new Set(prevProgress.completedIds);
      completedSet.add(reading.id);
      const nextChapters = { ...prevProgress.chapterProgress };
      delete nextChapters[reading.id];

      if (reading.format === "short") {
        const canAwardDailyPip = prevProgress.lastShortReadRewardDate !== today;
        const nextProgress: ReadingProgressState = {
          ...prevProgress,
          completedIds: Array.from(completedSet),
          chapterProgress: nextChapters,
          lastShortReadRewardDate: canAwardDailyPip
            ? today
            : prevProgress.lastShortReadRewardDate,
        };
        readingProgressRef.current = nextProgress;
        setReadingProgress(nextProgress);

        if (!canAwardDailyPip) {
          return { shortReadPipAwarded: false, bookBloomSpecies: null };
        }

        const effortRes = applyStudyEffort(
          prevState.dailyEffort,
          prevState.gardenActive,
          "short_read",
          now,
          { language: reading.language }
        );
        const nextState: NookStoreState = {
          ...prevState,
          dailyEffort: effortRes.dailyEffort,
          gardenActive: effortRes.gardenActive,
        };
        stateRef.current = nextState;
        setState(nextState);
        setClientNow(now);

        if (effortRes.justCompletedDay || effortRes.justBloomedActivePlant) {
          setDayJustCompleted(true);
          if (effortRes.justBloomedActivePlant) {
            const bloomedLang = effortRes.bloomedLanguages[0];
            const bloomedPlant = getActiveGardenPlants(
              effortRes.gardenActive,
              bloomedLang ? [bloomedLang] : [reading.language]
            )[0];
            setActiveBloomedSpecies(bloomedPlant?.speciesId ?? effortRes.gardenActive.speciesId);
          } else {
            setActiveBloomedSpecies(null);
          }
        }

        persistCloudMutations([
          { id: createUuid(), createdAt: nowIso, kind: "upsert_effort", effort: effortRes.dailyEffort },
          { id: createUuid(), createdAt: nowIso, kind: "upsert_garden_active", active: effortRes.gardenActive },
        ]);

        return { shortReadPipAwarded: true, bookBloomSpecies: null };
      }

      // Mini-Book: one-time milestone specimen bloom (Wisteria for JP, Rose for FR)
      const bloomReason = `Finished mini-book: ${reading.title}`;
      const alreadyRewarded =
        prevProgress.rewardedBookIds.includes(reading.id) ||
        prevState.gardenBlooms.some((b) => b.reason === bloomReason);

      const rewardedSet = new Set(prevProgress.rewardedBookIds);
      rewardedSet.add(reading.id);

      const nextProgress: ReadingProgressState = {
        ...prevProgress,
        completedIds: Array.from(completedSet),
        chapterProgress: nextChapters,
        rewardedBookIds: Array.from(rewardedSet),
      };
      readingProgressRef.current = nextProgress;
      setReadingProgress(nextProgress);

      if (alreadyRewarded) {
        return { shortReadPipAwarded: false, bookBloomSpecies: null };
      }

      const speciesId = getMilestoneSpecies(reading.language, "book");
      const bloom: GardenBloomEvent = {
        id: createUuid(),
        speciesId,
        language: reading.language,
        reason: bloomReason,
        bloomedAt: nowIso,
      };
      const nextState: NookStoreState = {
        ...prevState,
        gardenBlooms: [bloom, ...prevState.gardenBlooms],
      };
      stateRef.current = nextState;
      setState(nextState);

      persistCloudMutations([
        { id: createUuid(), createdAt: nowIso, kind: "insert_bloom", bloom },
      ]);

      return { shortReadPipAwarded: false, bookBloomSpecies: speciesId };
    },
    [persistCloudMutations]
  );

  const mergeSyncedDocItems = (items: StudyItem[], syncedAt: string) => {
    setState((prev) => {
      const existingIds = new Set(
        [...SEED_STUDY_ITEMS, ...remoteItems, ...prev.extraItems].map((i) => i.id)
      );
      const fresh = items.filter((i) => !existingIds.has(i.id));
      const nextState: NookStoreState = {
        ...prev,
        extraItems: [...prev.extraItems, ...fresh],
        settings: { ...prev.settings, lastDocsSyncedAt: syncedAt },
      };
      stateRef.current = nextState;
      return nextState;
    });
  };

  const restoreBackupState = useCallback(
    async (restored: NookStoreState) => {
      stateRef.current = restored;
      setState(restored);
      setClientNow(new Date());
      setDayJustCompleted(false);
      setActiveBloomedSpecies(null);

      const client = supabaseRef.current;
      const user = cloudUserRef.current;
      if (!client || !user) return;

      setSyncStatus("syncing");
      setSyncError(null);
      try {
        await syncRestoredBackupToCloud(client, user.id, restored, knownCatalogItemIds);
        lastVisibilitySyncRef.current = Date.now();
        setSyncStatus("synced");
      } catch (err) {
        setSyncStatus("error");
        setSyncError(err instanceof Error ? err.message : "Unable to sync restored backup");
        throw err;
      }
    },
    [knownCatalogItemIds]
  );

  return (
    <NookContext.Provider
      value={{
        state,
        nowMs: clientNow.getTime(),
        units,
        allItems,
        langFilter,
        setLangFilter,
        studiedLanguages,
        quickOnly,
        setQuickOnly,
        canSpeak,
        setCanSpeak,
        canListen,
        setCanListen,
        focusUnitId,
        setFocusUnitId,
        dayJustCompleted,
        activeBloomedSpecies,
        dismissDayCompleteAndPlant,
        studyQueue,
        nextDueDate,
        weakSpots,
        recordRep,
        lastRepUndo: repUndoSnapshot
          ? { itemId: repUndoSnapshot.itemId, isRight: repUndoSnapshot.isRight }
          : null,
        undoLastRep,
        deferItem,
        editItem,
        toggleUnitStudied,
        toggleTheme,
        setShowAllLang,
        setAutoGuidedKanji,
        setTripMode,
        saveComposition,
        readingProgress,
        saveReadingChapter,
        completeGradedReading,
        toggleReadingCompleted,
        mergeSyncedDocItems,
        restoreBackupState,
        cloudUser,
        aiAllowed,
        aiStatusLoaded,
        syncStatus,
        syncError,
        pendingOfflineCount,
        refreshFromCloud,
        signOutCloud,
        getLessonKaiwaAudioUrl,
      }}
    >
      {children}
    </NookContext.Provider>
  );
}

export function useNook() {
  const ctx = useContext(NookContext);
  if (!ctx) throw new Error("useNook must be used inside NookProvider");
  return ctx;
}
