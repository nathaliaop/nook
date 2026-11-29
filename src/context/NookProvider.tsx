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
  getUnitMasteryStats,
  getWeakSpots,
  gradeBinaryReview,
  shiftReviewsForTripResume,
  todayIsoDate,
} from "@/lib/fsrs";
import {
  applyStudyEffort,
  BOTANICAL_SPECIES,
  getMilestoneSpecies,
  pickSurpriseSpecies,
} from "@/lib/garden";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import {
  createUuid,
  insertComposition,
  insertGardenBloom,
  loadOrBootstrapCloudState,
  mergeCatalogItems,
  mergeCatalogUnits,
  upsertDailyEffort,
  upsertGardenActive,
  upsertReviewStates,
  upsertUnitState,
  upsertUserSettings,
} from "@/lib/supabase/sync";
import type {
  BotanicalSpeciesId,
  CompositionEntry,
  CurriculumUnit,
  EssayGradingResult,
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

export type CloudSyncStatus = "local" | "syncing" | "synced" | "error";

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

function buildDefaultState(referenceDate: Date = new Date(STATIC_SEED_ISO)): NookStoreState {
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
  const initialWeakIds = ["mnn33-nuance-request", "bkb16-kanji-tomeru", "defi35-transform-bienque"];
  for (const id of initialWeakIds) {
    const base = createInitialReviewState(id, { now });
    reviewStates[id] = {
      ...base,
      lapseCount: id === "mnn33-nuance-request" ? 4 : 3,
      lastMissedAt: now.toISOString(),
    };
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
      stage: 2,
    },
    gardenBlooms: [...INITIAL_GARDEN_BLOOMS],
    compositions: [
      {
        id: "seed-essay-1",
        language: "FR",
        prompt: "Le journalisme lent vaut-il la peine ?",
        essayText:
          "L’idée du journalisme lent est géniale. Bien que les réseaux sociaux soient rapides, tout le monde a beaucoup à gagner en passant du temps à consommer l’information de manière plus lente.",
        grading: {
          accuracyScore: 91,
          naturalnessSummary: "Clear B1 argumentation with accurate concession.",
          corrections: [],
          patternsUsed: [
            "bien que + subjonctif (Défi 3 U5)",
            "en + gérondif (Défi 3 U4)",
            "passer du temps à + inf.",
          ],
          kanjiUsed: [],
          kanaForLearnedKanji: [],
        },
        createdAt: "2026-11-23T15:00:00Z",
      },
      {
        id: "seed-essay-2",
        language: "JP",
        prompt: "休みの日の過ごし方と予定について書いてください。",
        essayText:
          "来週の週末は友達と公園を散歩しようと思っています。もし雨が降ったら、家で本を読んでしまいます。",
        grading: {
          accuracyScore: 93,
          naturalnessSummary: "Natural polite register and accurate volitional + conditional.",
          corrections: [],
          patternsUsed: [
            "〜ようと思っています (MNN L31)",
            "もし〜たら (MNN L25)",
            "〜てしまいます (MNN L29)",
          ],
          kanjiUsed: ["来", "週", "末", "友", "達", "公", "園", "散", "歩", "思", "雨", "降", "家", "本", "読"],
          kanaForLearnedKanji: [],
        },
        createdAt: "2026-11-16T15:00:00Z",
      },
    ],
    settings: {
      theme: "dark",
      showAllLang: true,
      autoGuidedKanji: true,
      tripModeStartedAt: null,
      essayCredits: 2,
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
  quickOnly: boolean;
  setQuickOnly: (v: boolean) => void;
  canSpeak: boolean;
  setCanSpeak: (v: boolean) => void;
  focusUnitId: string | null;
  setFocusUnitId: (unitId: string | null) => void;
  dayJustCompleted: boolean;
  activeBloomedSpecies: BotanicalSpeciesId | null;
  dismissDayCompleteAndPlant: (choice: "surprise" | BotanicalSpeciesId) => void;
  studyQueue: StudyItem[];
  weakSpots: Array<{ item: StudyItem; review: ReviewState }>;
  recordRep: (item: StudyItem, isRight: boolean) => { unitGraduated?: string };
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
  }) => void;
  mergeSyncedDocItems: (items: StudyItem[], syncedAt: string) => void;
  cloudUser: CloudUserInfo | null;
  syncStatus: CloudSyncStatus;
  syncError: string | null;
  refreshFromCloud: () => Promise<void>;
  signOutCloud: () => Promise<void>;
}

const NookContext = createContext<NookContextValue | null>(null);

export function NookProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<NookStoreState>(() => buildDefaultState());
  const [hydrated, setHydrated] = useState(false);
  const [clientNow, setClientNow] = useState<Date>(() => new Date(STATIC_SEED_ISO));

  const [remoteUnits, setRemoteUnits] = useState<CurriculumUnit[]>([]);
  const [remoteItems, setRemoteItems] = useState<StudyItem[]>([]);
  const [cloudUser, setCloudUser] = useState<CloudUserInfo | null>(null);
  const [syncStatus, setSyncStatus] = useState<CloudSyncStatus>("local");
  const [syncError, setSyncError] = useState<string | null>(null);

  const [langFilter, setLangFilter] = useState<LanguageFilter>("ALL");
  const [quickOnly, setQuickOnly] = useState(false);
  const [canSpeak, setCanSpeak] = useState(true);
  const [focusUnitId, setFocusUnitId] = useState<string | null>(null);
  const [dayJustCompleted, setDayJustCompleted] = useState(false);
  const [activeBloomedSpecies, setActiveBloomedSpecies] = useState<BotanicalSpeciesId | null>(null);

  const supabaseRef = useRef<SupabaseClient | null>(null);
  const stateRef = useRef<NookStoreState>(state);
  const cloudUserRef = useRef<CloudUserInfo | null>(null);
  const lastVisibilitySyncRef = useRef<number>(0);

  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  useEffect(() => {
    cloudUserRef.current = cloudUser;
  }, [cloudUser]);

  const knownCatalogItemIds = useMemo(
    () =>
      new Set<string>([
        ...SEED_STUDY_ITEMS.map((i) => i.id),
        ...remoteItems.map((i) => i.id),
      ]),
    [remoteItems]
  );

  const runCloudWrite = useCallback(
    (task: (client: SupabaseClient, userId: string) => Promise<void>) => {
      const client = supabaseRef.current;
      const user = cloudUserRef.current;
      if (!client || !user) return;
      setSyncStatus("syncing");
      setSyncError(null);
      task(client, user.id)
        .then(() => {
          setSyncStatus("synced");
        })
        .catch((err) => {
          setSyncStatus("error");
          setSyncError(err instanceof Error ? err.message : "Cloud sync failed");
        });
    },
    []
  );

  const syncDownForUser = useCallback(
    async (client: SupabaseClient, user: CloudUserInfo) => {
      setSyncStatus("syncing");
      setSyncError(null);
      try {
        const res = await loadOrBootstrapCloudState(
          client,
          user.id,
          stateRef.current,
          new Set(SEED_STUDY_ITEMS.map((i) => i.id))
        );
        if (res.catalogUnits.length > 0) setRemoteUnits(res.catalogUnits);
        if (res.catalogItems.length > 0) setRemoteItems(res.catalogItems);
        if (!res.bootstrappedNewAccount && Object.keys(res.statePatch).length > 0) {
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
    []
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
          const merged = applyWeeklyCreditAccrual(
            {
              ...buildDefaultState(liveNow),
              ...parsed,
              settings: { ...buildDefaultState(liveNow).settings, ...(parsed.settings ?? {}) },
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
      setHydrated(true);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  // Connect Supabase Auth & multi-device Postgres sync when configured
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

    // Gently refresh from cloud when switching back from another device (throttled to 15s)
    const onVisibilityChange = () => {
      if (document.visibilityState !== "visible") return;
      const user = cloudUserRef.current;
      if (!user) return;
      if (Date.now() - lastVisibilitySyncRef.current < 15_000) return;
      void syncDownForUser(client, user);
    };
    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      active = false;
      sub.subscription.unsubscribe();
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [hydrated, syncDownForUser]);

  // Persist every rep & state mutation immediately to localStorage (instant offline cache)
  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors
    }
  }, [state, hydrated]);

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
        focusUnitId,
        now: clientNow,
      }),
    [units, state.unitStates, allItems, state.reviewStates, langFilter, quickOnly, focusUnitId, clientNow]
  );

  const weakSpots = useMemo(
    () => getWeakSpots(allItems, state.reviewStates, state.unitStates, langFilter),
    [allItems, state.reviewStates, state.unitStates, langFilter]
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
    setSyncStatus("local");
    setSyncError(null);
  }, []);

  const recordRep = (item: StudyItem, isRight: boolean) => {
    const prev = stateRef.current;
    const now = new Date();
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
      const stats = getUnitMasteryStats(item.unitId, allItems, nextReviewStates);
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
          bloomedAt: now.toISOString(),
        };
        nextBlooms.unshift(graduationBloom);
      }
    }

    const effortRes = applyStudyEffort(
      prev.dailyEffort,
      prev.gardenActive,
      item.exerciseType,
      now
    );

    if (effortRes.justCompletedDay) {
      setDayJustCompleted(true);
      setActiveBloomedSpecies(
        effortRes.justBloomedActivePlant ? prev.gardenActive.speciesId : null
      );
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

    runCloudWrite(async (client, userId) => {
      const tasks: Promise<unknown>[] = [
        upsertDailyEffort(client, userId, effortRes.dailyEffort),
        upsertGardenActive(client, userId, effortRes.gardenActive),
      ];
      if (knownCatalogItemIds.has(item.id)) {
        tasks.push(upsertReviewStates(client, userId, [nextRev]));
      }
      if (unitGraduated && graduationBloom) {
        tasks.push(upsertUnitState(client, userId, item.unitId, "maintenance"));
        tasks.push(insertGardenBloom(client, userId, graduationBloom));
      }
      await Promise.all(tasks);
    });

    return { unitGraduated };
  };

  const dismissDayCompleteAndPlant = (choice: "surprise" | BotanicalSpeciesId) => {
    const prev = stateRef.current;
    const now = new Date();
    const nextBlooms = [...prev.gardenBlooms];
    let nextActive = { ...prev.gardenActive };
    let bloomEvent: GardenBloomEvent | null = null;

    if (prev.gardenActive.stage === 3) {
      bloomEvent = {
        id: createUuid(),
        speciesId: prev.gardenActive.speciesId,
        language: prev.gardenActive.language,
        reason: "Completed 4 daily goals",
        bloomedAt: now.toISOString(),
      };
      nextBlooms.unshift(bloomEvent);
      const nextSpecies =
        choice === "surprise"
          ? pickSurpriseSpecies(prev.gardenActive.speciesId)
          : choice;
      nextActive = {
        speciesId: nextSpecies,
        language: BOTANICAL_SPECIES[nextSpecies].language,
        stage: 0,
      };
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

    if (bloomEvent) {
      const newBloom = bloomEvent;
      runCloudWrite(async (client, userId) => {
        await Promise.all([
          insertGardenBloom(client, userId, newBloom),
          upsertGardenActive(client, userId, nextActive),
        ]);
      });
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

    if (knownCatalogItemIds.has(itemId)) {
      runCloudWrite((client, userId) => upsertReviewStates(client, userId, [nextRev]));
    }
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

    if (knownCatalogItemIds.has(itemId)) {
      runCloudWrite((client, userId) => upsertReviewStates(client, userId, [nextRev]));
    }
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

    runCloudWrite((client, userId) => upsertUnitState(client, userId, unitId, status));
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

    runCloudWrite((client, userId) => upsertUserSettings(client, userId, nextSettings));
  };

  const setShowAllLang = (v: boolean) => {
    const prev = stateRef.current;
    const nextSettings = { ...prev.settings, showAllLang: v };
    const nextState: NookStoreState = { ...prev, settings: nextSettings };
    stateRef.current = nextState;
    setState(nextState);
    if (!v && langFilter === "ALL") setLangFilter("JP");

    runCloudWrite((client, userId) => upsertUserSettings(client, userId, nextSettings));
  };

  const setAutoGuidedKanji = (v: boolean) => {
    const prev = stateRef.current;
    const nextSettings = { ...prev.settings, autoGuidedKanji: v };
    const nextState: NookStoreState = { ...prev, settings: nextSettings };
    stateRef.current = nextState;
    setState(nextState);

    runCloudWrite((client, userId) => upsertUserSettings(client, userId, nextSettings));
  };

  const setTripMode = (enabled: boolean) => {
    const prev = stateRef.current;
    const now = new Date();
    if (enabled) {
      const nextSettings = { ...prev.settings, tripModeStartedAt: now.toISOString() };
      const nextState: NookStoreState = { ...prev, settings: nextSettings };
      stateRef.current = nextState;
      setState(nextState);
      runCloudWrite((client, userId) => upsertUserSettings(client, userId, nextSettings));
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

    const validShifted = Object.values(shifted).filter((r) =>
      knownCatalogItemIds.has(r.itemId)
    );
    runCloudWrite(async (client, userId) => {
      await Promise.all([
        upsertUserSettings(client, userId, nextSettings),
        upsertReviewStates(client, userId, validShifted),
      ]);
    });
  };

  const saveComposition = (entry: {
    language: Language;
    prompt: string;
    essayText: string;
    grading: EssayGradingResult;
  }) => {
    const prev = stateRef.current;
    const now = new Date();
    const nextWeek = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000).toISOString();
    const comp: CompositionEntry = {
      id: createUuid(),
      language: entry.language,
      prompt: entry.prompt,
      essayText: entry.essayText,
      grading: entry.grading,
      createdAt: now.toISOString(),
    };

    const effortRes = applyStudyEffort(prev.dailyEffort, prev.gardenActive, "essay", now);
    const speciesId = getMilestoneSpecies(entry.language, "essay");
    const bloom: GardenBloomEvent = {
      id: createUuid(),
      speciesId,
      language: entry.language,
      reason: `Weekly Essay (${entry.language})`,
      bloomedAt: now.toISOString(),
    };
    const nextSettings = {
      ...prev.settings,
      essayCredits: Math.max(0, prev.settings.essayCredits - 1),
      essayNextCreditAt: nextWeek,
    };

    const nextState: NookStoreState = {
      ...prev,
      compositions: [comp, ...prev.compositions],
      dailyEffort: effortRes.dailyEffort,
      gardenActive: effortRes.gardenActive,
      gardenBlooms: [bloom, ...prev.gardenBlooms],
      settings: nextSettings,
    };
    stateRef.current = nextState;
    setState(nextState);

    runCloudWrite(async (client, userId) => {
      await Promise.all([
        insertComposition(client, userId, comp),
        insertGardenBloom(client, userId, bloom),
        upsertDailyEffort(client, userId, effortRes.dailyEffort),
        upsertGardenActive(client, userId, effortRes.gardenActive),
        upsertUserSettings(client, userId, nextSettings),
      ]);
    });
  };

  const mergeSyncedDocItems = (items: StudyItem[], syncedAt: string) => {
    setState((prev) => {
      const existingIds = new Set([...SEED_STUDY_ITEMS, ...prev.extraItems].map((i) => i.id));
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

  return (
    <NookContext.Provider
      value={{
        state,
        nowMs: clientNow.getTime(),
        units,
        allItems,
        langFilter,
        setLangFilter,
        quickOnly,
        setQuickOnly,
        canSpeak,
        setCanSpeak,
        focusUnitId,
        setFocusUnitId,
        dayJustCompleted,
        activeBloomedSpecies,
        dismissDayCompleteAndPlant,
        studyQueue,
        weakSpots,
        recordRep,
        deferItem,
        editItem,
        toggleUnitStudied,
        toggleTheme,
        setShowAllLang,
        setAutoGuidedKanji,
        setTripMode,
        saveComposition,
        mergeSyncedDocItems,
        cloudUser,
        syncStatus,
        syncError,
        refreshFromCloud,
        signOutCloud,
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
