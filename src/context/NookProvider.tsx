"use client";

import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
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
import type {
  BotanicalSpeciesId,
  CompositionEntry,
  CurriculumUnit,
  EssayGradingResult,
  Language,
  LanguageFilter,
  NookStoreState,
  ReviewState,
  StudyItem,
} from "@/types/nook";

const STORAGE_KEY = "nook_v1_state";
const STATIC_SEED_ISO = "2026-11-28T12:00:00Z";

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

  // Seed initial review states: maintenance items marked as backlog trickle,
  // plus 3 realistic Weak Spots so the learner sees Weak Spots immediately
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
}

const NookContext = createContext<NookContextValue | null>(null);

export function NookProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<NookStoreState>(() => buildDefaultState());
  const [hydrated, setHydrated] = useState(false);
  const [clientNow, setClientNow] = useState<Date>(() => new Date(STATIC_SEED_ISO));

  const [langFilter, setLangFilter] = useState<LanguageFilter>("ALL");
  const [quickOnly, setQuickOnly] = useState(false);
  const [canSpeak, setCanSpeak] = useState(true);
  const [focusUnitId, setFocusUnitId] = useState<string | null>(null);
  const [dayJustCompleted, setDayJustCompleted] = useState(false);
  const [activeBloomedSpecies, setActiveBloomedSpecies] = useState<BotanicalSpeciesId | null>(null);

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
          setState((prev) =>
            applyWeeklyCreditAccrual(
              {
                ...prev,
                ...parsed,
                settings: { ...prev.settings, ...(parsed.settings ?? {}) },
              },
              liveNow.getTime()
            )
          );
        } else {
          setState(buildDefaultState(liveNow));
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

  // Persist every rep & state mutation immediately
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

  const units = useMemo(() => CURRICULUM_UNITS.filter((u) => !u.hiddenInV1), []);
  const allItems = useMemo(() => [...SEED_STUDY_ITEMS, ...state.extraItems], [state.extraItems]);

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

  const recordRep = (item: StudyItem, isRight: boolean) => {
    let unitGraduated: string | undefined;

    setState((prev) => {
      const now = new Date();
      const unitStatus = prev.unitStates[item.unitId] ?? "locked";
      const nextRev = gradeBinaryReview(prev.reviewStates[item.id], item.id, isRight, {
        isBacklogTrickle: unitStatus === "maintenance",
        now,
      });

      const nextReviewStates = { ...prev.reviewStates, [item.id]: nextRev };
      const nextUnitStates = { ...prev.unitStates };
      const nextBlooms = [...prev.gardenBlooms];

      // Auto-graduate Sprint -> Maintenance at fixed 3x Right per item
      if (unitStatus === "sprint" && isRight) {
        const stats = getUnitMasteryStats(item.unitId, allItems, nextReviewStates);
        if (stats.isComplete) {
          nextUnitStates[item.unitId] = "maintenance";
          const unitObj = units.find((u) => u.id === item.unitId);
          unitGraduated = unitObj ? `${unitObj.code}` : item.unitId;
          const speciesId = getMilestoneSpecies(item.language, "lesson");
          nextBlooms.unshift({
            id: `grad-${item.unitId}-${now.getTime()}`,
            speciesId,
            language: item.language,
            reason: `Graduated ${unitObj?.code ?? item.unitId}`,
            bloomedAt: now.toISOString(),
          });
        }
      }

      // Apply effort points toward today's quiet daily goal (capped at 1 daily stage/day)
      const effortRes = applyStudyEffort(
        prev.dailyEffort,
        prev.gardenActive,
        item.exerciseType,
        now
      );

      if (effortRes.justCompletedDay) {
        setDayJustCompleted(true);
        if (effortRes.justBloomedActivePlant) {
          setActiveBloomedSpecies(prev.gardenActive.speciesId);
        } else {
          setActiveBloomedSpecies(null);
        }
      }

      return {
        ...prev,
        unitStates: nextUnitStates,
        reviewStates: nextReviewStates,
        dailyEffort: effortRes.dailyEffort,
        gardenActive: effortRes.gardenActive,
        gardenBlooms: nextBlooms,
      };
    });

    return { unitGraduated };
  };

  const dismissDayCompleteAndPlant = (choice: "surprise" | BotanicalSpeciesId) => {
    setState((prev) => {
      const now = new Date();
      const nextBlooms = [...prev.gardenBlooms];
      let nextActive = { ...prev.gardenActive };

      if (prev.gardenActive.stage === 3) {
        // Move newly bloomed plant onto collection & plant chosen/surprise seed
        nextBlooms.unshift({
          id: `daily-bloom-${now.getTime()}`,
          speciesId: prev.gardenActive.speciesId,
          language: prev.gardenActive.language,
          reason: "Completed 4 daily goals",
          bloomedAt: now.toISOString(),
        });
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

      return {
        ...prev,
        gardenActive: nextActive,
        gardenBlooms: nextBlooms,
      };
    });
    setDayJustCompleted(false);
    setActiveBloomedSpecies(null);
  };

  const deferItem = (itemId: string) => {
    setState((prev) => ({
      ...prev,
      reviewStates: {
        ...prev.reviewStates,
        [itemId]: deferReviewToTomorrow(prev.reviewStates[itemId], itemId),
      },
    }));
  };

  const editItem = (itemId: string, front: string, meaning: string) => {
    setState((prev) => {
      const existing = prev.reviewStates[itemId] ?? createInitialReviewState(itemId);
      return {
        ...prev,
        reviewStates: {
          ...prev.reviewStates,
          [itemId]: {
            ...existing,
            customOverrides: { front, meaning },
          },
        },
      };
    });
  };

  const toggleUnitStudied = (unitId: string, studied: boolean) => {
    setState((prev) => ({
      ...prev,
      unitStates: {
        ...prev.unitStates,
        [unitId]: studied ? "sprint" : "locked",
      },
    }));
  };

  const toggleTheme = () => {
    setState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        theme: prev.settings.theme === "dark" ? "light" : "dark",
      },
    }));
  };

  const setShowAllLang = (v: boolean) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, showAllLang: v },
    }));
    if (!v && langFilter === "ALL") setLangFilter("JP");
  };

  const setAutoGuidedKanji = (v: boolean) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, autoGuidedKanji: v },
    }));
  };

  const setTripMode = (enabled: boolean) => {
    setState((prev) => {
      const now = new Date();
      if (enabled) {
        return {
          ...prev,
          settings: { ...prev.settings, tripModeStartedAt: now.toISOString() },
        };
      }
      const shifted = prev.settings.tripModeStartedAt
        ? shiftReviewsForTripResume(prev.reviewStates, prev.settings.tripModeStartedAt, now)
        : prev.reviewStates;
      return {
        ...prev,
        reviewStates: shifted,
        settings: { ...prev.settings, tripModeStartedAt: null },
      };
    });
  };

  const saveComposition = (entry: {
    language: Language;
    prompt: string;
    essayText: string;
    grading: EssayGradingResult;
  }) => {
    setState((prev) => {
      const now = new Date();
      const nextWeek = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000).toISOString();
      const comp: CompositionEntry = {
        id: `essay-${now.getTime()}`,
        language: entry.language,
        prompt: entry.prompt,
        essayText: entry.essayText,
        grading: entry.grading,
        createdAt: now.toISOString(),
      };

      // Completing a Weekly Essay completes today's effort goal + blooms a milestone specimen
      const effortRes = applyStudyEffort(prev.dailyEffort, prev.gardenActive, "essay", now);
      const speciesId = getMilestoneSpecies(entry.language, "essay");

      return {
        ...prev,
        compositions: [comp, ...prev.compositions],
        dailyEffort: effortRes.dailyEffort,
        gardenActive: effortRes.gardenActive,
        gardenBlooms: [
          {
            id: `essay-bloom-${now.getTime()}`,
            speciesId,
            language: entry.language,
            reason: `Weekly Essay (${entry.language})`,
            bloomedAt: now.toISOString(),
          },
          ...prev.gardenBlooms,
        ],
        settings: {
          ...prev.settings,
          essayCredits: Math.max(0, prev.settings.essayCredits - 1),
          essayNextCreditAt: nextWeek,
        },
      };
    });
  };

  const mergeSyncedDocItems = (items: StudyItem[], syncedAt: string) => {
    setState((prev) => {
      const existingIds = new Set([...SEED_STUDY_ITEMS, ...prev.extraItems].map((i) => i.id));
      const fresh = items.filter((i) => !existingIds.has(i.id));
      return {
        ...prev,
        extraItems: [...prev.extraItems, ...fresh],
        settings: { ...prev.settings, lastDocsSyncedAt: syncedAt },
      };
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
