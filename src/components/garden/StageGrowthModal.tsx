"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useNook } from "@/context/NookProvider";
import { StageBotanicalSvg } from "@/components/garden/BotanicalSvg";
import {
  getLocalizedSpeciesName,
  getLocalizedStageLabel,
} from "@/i18n/pt-garden";
import { useMessages } from "@/i18n/useMessages";
import { resolveEffectiveStudyDate } from "@/lib/fsrs";
import {
  clampPlantStage,
  filterUnseenStageGrowths,
  getActiveGardenPlants,
  MAX_PLANT_STAGE,
  mergeSeenStageGrowths,
  parseSeenStageGrowths,
  type SeenStageGrowthRecord,
  type StageGrowthEntry,
} from "@/lib/garden";
import type { BotanicalSpeciesId } from "@/types/nook";

const STAGE_GROWTH_SEEN_KEY = "nook_stage_growth_seen_v1";

export function StageGrowthModal({ suppressed = false }: { suppressed?: boolean } = {}) {
  const { cloudUser } = useNook();
  return <StageGrowthModalInner key={cloudUser?.id ?? "local"} suppressed={suppressed} />;
}

function StageGrowthModalInner({ suppressed = false }: { suppressed?: boolean }) {
  const {
    state,
    studiedLanguages,
    hydrated,
    nowMs,
    dayCompleteVisible,
    todayPlantGrowths,
    markStageGrowthSeen,
    pendingSpecialBlooms,
    pendingWeeklyBoost,
  } = useNook();
  const { t, locale } = useMessages();
  const isPt = locale === "pt";
  const studyDate = resolveEffectiveStudyDate(state.dailyEffort, new Date(nowMs));

  const activePlants = useMemo(
    () => getActiveGardenPlants(state.gardenActive, studiedLanguages),
    [state.gardenActive, studiedLanguages]
  );

  const hasBloomingPlant = useMemo(
    () => activePlants.some((p) => p.stage === MAX_PLANT_STAGE),
    [activePlants]
  );

  const [dismissedState, setDismissedState] = useState<{
    record: SeenStageGrowthRecord;
    persistedToStorage: boolean;
  } | null>(null);
  const [unfoldedSignature, setUnfoldedSignature] = useState<string | null>(null);

  const effectiveSeenRecord = useMemo<SeenStageGrowthRecord>(() => {
    if (!studyDate || !todayPlantGrowths || typeof window === "undefined") {
      return { date: studyDate, stages: {} };
    }
    let storageReadable = false;
    let stored: SeenStageGrowthRecord = { date: studyDate, stages: {} };
    try {
      const rawStored = window.localStorage.getItem(STAGE_GROWTH_SEEN_KEY);
      storageReadable = true;
      stored = parseSeenStageGrowths(rawStored, studyDate);
    } catch {
      // Ignore storage read errors
    }
    const dismissedRecord = dismissedState?.record ?? null;
    // Once handleClose persisted to localStorage, localStorage is authoritative so
    // external clears or cross-tab same-day backup restores are always observed.
    const storageIsAuthoritative =
      storageReadable && Boolean(dismissedState?.persistedToStorage);
    if (!dismissedRecord || dismissedRecord.date !== studyDate || storageIsAuthoritative) {
      return stored;
    }
    const mergedStages = { ...stored.stages };
    for (const lang of ["JP", "FR"] as const) {
      const mem = dismissedRecord.stages[lang];
      const disk = mergedStages[lang];
      if (!mem) continue;
      if (disk && disk.speciesId === mem.speciesId) {
        mergedStages[lang] = {
          speciesId: mem.speciesId,
          toStage: clampPlantStage(Math.max(disk.toStage, mem.toStage)),
        };
      } else {
        mergedStages[lang] = mem;
      }
    }
    return { date: studyDate, stages: mergedStages };
  }, [dismissedState, studyDate, todayPlantGrowths]);

  const grewPlants = useMemo<StageGrowthEntry[]>(() => {
    const allToday: StageGrowthEntry[] = [];
    for (const p of activePlants) {
      if (p.stage >= MAX_PLANT_STAGE) continue;
      const g = todayPlantGrowths?.[p.language];
      if (
        typeof g?.fromStage === "number" &&
        Number.isFinite(g.fromStage) &&
        clampPlantStage(g.fromStage) < p.stage
      ) {
        allToday.push({
          language: p.language,
          speciesId: p.speciesId,
          fromStage: clampPlantStage(g.fromStage),
          toStage: p.stage,
        });
      }
    }
    if (allToday.length === 0) return [];

    const cloudSeen =
      state.settings.dailyPlantGrowth?.date === studyDate
        ? state.settings.dailyPlantGrowth.seen
        : undefined;
    let combinedSeen = effectiveSeenRecord;
    if (cloudSeen) {
      const mergedStages = { ...effectiveSeenRecord.stages };
      for (const lang of ["JP", "FR"] as const) {
        const cs = cloudSeen[lang];
        if (!cs) continue;
        const local = mergedStages[lang];
        if (local && local.speciesId === cs.speciesId) {
          mergedStages[lang] = {
            speciesId: cs.speciesId,
            toStage: clampPlantStage(Math.max(local.toStage, cs.toStage)),
          };
        } else {
          mergedStages[lang] = {
            speciesId: cs.speciesId,
            toStage: clampPlantStage(cs.toStage),
          };
        }
      }
      combinedSeen = { date: studyDate, stages: mergedStages };
    }
    return filterUnseenStageGrowths(allToday, combinedSeen);
  }, [activePlants, todayPlantGrowths, effectiveSeenRecord, state.settings.dailyPlantGrowth, studyDate]);

  const growthSignature = useMemo(() => {
    if (grewPlants.length === 0) return "";
    const parts = grewPlants.map(
      (p) => `${p.language}:${p.speciesId}:${p.fromStage}->${p.toStage}`
    );
    return `${studyDate}|${parts.join(",")}`;
  }, [grewPlants, studyDate]);

  const isVisible =
    hydrated &&
    !suppressed &&
    !dayCompleteVisible &&
    !hasBloomingPlant &&
    pendingSpecialBlooms.length === 0 &&
    !pendingWeeklyBoost &&
    grewPlants.length > 0 &&
    growthSignature !== "";

  const grown = isVisible && unfoldedSignature === growthSignature;

  const handleClose = () => {
    if (!studyDate || grewPlants.length === 0) return;
    setUnfoldedSignature(null);
    let liveSeenRecord: SeenStageGrowthRecord = { date: studyDate, stages: {} };
    let storageReadable = false;
    if (typeof window !== "undefined") {
      try {
        const rawStored = window.localStorage.getItem(STAGE_GROWTH_SEEN_KEY);
        storageReadable = true;
        liveSeenRecord = parseSeenStageGrowths(rawStored, studyDate);
      } catch {
        // Ignore storage read errors
      }
    }
    const dismissedRecord = dismissedState?.record ?? null;
    const storageIsAuthoritative =
      storageReadable && Boolean(dismissedState?.persistedToStorage);
    if (dismissedRecord && dismissedRecord.date === studyDate && !storageIsAuthoritative) {
      const mergedStages = { ...liveSeenRecord.stages };
      for (const lang of ["JP", "FR"] as const) {
        const mem = dismissedRecord.stages[lang];
        const disk = mergedStages[lang];
        if (!mem) continue;
        if (disk && disk.speciesId === mem.speciesId) {
          mergedStages[lang] = {
            speciesId: mem.speciesId,
            toStage: clampPlantStage(Math.max(disk.toStage, mem.toStage)),
          };
        } else {
          mergedStages[lang] = mem;
        }
      }
      liveSeenRecord = { date: studyDate, stages: mergedStages };
    }
    const nextSeen = mergeSeenStageGrowths(liveSeenRecord, studyDate, grewPlants);
    let persistedToStorage = false;
    try {
      window.localStorage.setItem(STAGE_GROWTH_SEEN_KEY, JSON.stringify(nextSeen));
      persistedToStorage = true;
    } catch {
      // Ignore storage write errors
    }
    setDismissedState({ record: nextSeen, persistedToStorage });
    markStageGrowthSeen(grewPlants, studyDate);
  };

  const handleCloseRef = useRef(handleClose);
  useEffect(() => {
    handleCloseRef.current = handleClose;
  });

  useEffect(() => {
    if (!isVisible) return;
    const prefersReducedMotion =
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion) {
      const immediate = window.setTimeout(() => setUnfoldedSignature(growthSignature), 0);
      return () => window.clearTimeout(immediate);
    }

    let holdTimer: number | null = null;
    let resetTimer: number | null = null;
    const scheduleUnfold = (delayMs: number) => {
      holdTimer = window.setTimeout(() => {
        setUnfoldedSignature(growthSignature);
        resetTimer = window.setTimeout(() => {
          setUnfoldedSignature(null);
          scheduleUnfold(1900);
        }, 3800);
      }, delayMs);
    };
    scheduleUnfold(950);

    return () => {
      if (holdTimer !== null) window.clearTimeout(holdTimer);
      if (resetTimer !== null) window.clearTimeout(resetTimer);
    };
  }, [isVisible, growthSignature]);

  useEffect(() => {
    if (!isVisible) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        handleCloseRef.current();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isVisible, growthSignature]);

  if (!isVisible) return null;

  const joinWord = isPt ? " e " : " and ";
  const getName = (id: BotanicalSpeciesId) => getLocalizedSpeciesName(id, locale, 1);

  const headline =
    grewPlants.length === 2
      ? t.study.celebration.bothGrewToday(
          `${getName(grewPlants[0].speciesId)}${joinWord}${getName(grewPlants[1].speciesId)}`
        )
      : t.study.celebration.oneGrewToday(getName(grewPlants[0].speciesId));

  const subtitle =
    grewPlants.length === 2
      ? t.study.celebration.stageGrowthBothSub
      : t.study.celebration.stageGrowthSingleSub;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="stage-growth-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-[3px]"
      onClick={handleClose}
    >
      <div
        className={`relative max-h-[calc(100dvh-2rem)] w-full space-y-4 overflow-y-auto rounded-2xl border border-[var(--nook-accent-border)] bg-[var(--nook-surface)] px-4 py-5 text-center shadow-2xl sm:px-7 sm:py-7 ${
          grewPlants.length > 1
            ? "max-w-sm sm:max-w-[460px]"
            : "max-w-[300px] sm:max-w-[376px]"
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={handleClose}
          aria-label={isPt ? "Fechar" : "Close"}
          className="absolute right-3.5 top-3.5 flex h-7 w-7 items-center justify-center rounded-lg border border-[var(--nook-border)] bg-[var(--nook-bg)] text-sm leading-none text-[var(--nook-ink-muted)] transition-colors hover:border-[var(--nook-border-strong)] hover:text-[var(--nook-ink)]"
        >
          ×
        </button>

        <div className="space-y-1 pt-0.5">
          <div className="text-xs font-medium text-[var(--nook-accent)]">
            {t.study.celebration.newStage}
          </div>
          <h2
            id="stage-growth-title"
            className="text-base sm:text-lg font-semibold leading-snug text-[var(--nook-ink)]"
          >
            {headline}
          </h2>
          <p className="mx-auto max-w-[240px] sm:max-w-[300px] text-xs sm:text-sm leading-relaxed text-[var(--nook-ink-muted)]">
            {subtitle}
          </p>
        </div>

        <div
          className={`flex items-start justify-center ${
            grewPlants.length > 1 ? "gap-3 sm:gap-6" : ""
          }`}
        >
          {grewPlants.map((plant) => {
            const speciesName = getName(plant.speciesId);
            const fromLabel = getLocalizedStageLabel(plant.fromStage, locale);
            const toLabel = getLocalizedStageLabel(plant.toStage, locale);
            return (
              <div
                key={plant.language}
                className="flex flex-1 flex-col items-center gap-3"
              >
                <div
                  className={`relative flex items-center justify-center ${
                    grewPlants.length > 1
                      ? "h-24 w-24 sm:h-[132px] sm:w-[132px]"
                      : "h-28 w-28 sm:h-[132px] sm:w-[132px]"
                  }`}
                >
                  {/* Soft breathing sage halo */}
                  <div
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-1 rounded-full transition-all duration-[1400ms] ease-out ${
                      grown ? "nook-halo-breathe opacity-100" : "scale-90 opacity-30"
                    }`}
                    style={{
                      background:
                        "radial-gradient(circle, rgba(134,184,154,0.24) 0%, rgba(134,184,154,0) 70%)",
                    }}
                  />
                  <div
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-2.5 rounded-full border bg-[var(--nook-bg)]/65 transition-colors duration-[1400ms] ${
                      grown
                        ? "border-[var(--nook-accent-border)]"
                        : "border-[var(--nook-border)]"
                    }`}
                  />

                  {/* Before stage -> fades gently out without puffing up */}
                  <div
                    className={`absolute inset-0 flex origin-bottom items-center justify-center transition-opacity duration-[1100ms] ease-out ${
                      grown ? "opacity-0" : "opacity-100"
                    }`}
                  >
                    <StageBotanicalSvg
                      stage={plant.fromStage}
                      className="h-20 w-20 sm:h-24 sm:w-24"
                    />
                  </div>

                  {/* After stage -> unfolds gently upward from soil line without shrinking */}
                  <div
                    className={`absolute inset-0 flex origin-bottom items-center justify-center transition-all duration-[1400ms] ease-out delay-200 ${
                      grown ? "scale-100 opacity-100" : "scale-95 opacity-0"
                    }`}
                  >
                    <StageBotanicalSvg
                      stage={plant.toStage}
                      className="h-20 w-20 sm:h-24 sm:w-24"
                    />
                  </div>
                </div>

                {/* 6-segment Garden stage bar */}
                <div className="w-full max-w-[168px] sm:max-w-[192px] space-y-1.5">
                  <div className="grid grid-cols-6 gap-1">
                    {Array.from({ length: MAX_PLANT_STAGE }, (_, idx) => {
                      const stageNum = idx + 1;
                      const wasFilled = stageNum <= plant.fromStage;
                      const newlyFilled =
                        stageNum > plant.fromStage && stageNum <= plant.toStage;
                      return (
                        <div
                          key={stageNum}
                          className="h-1.5 overflow-hidden rounded-full bg-[var(--nook-border)]"
                        >
                          <div
                            className={`h-full rounded-full bg-[var(--nook-accent)] ${
                              wasFilled
                                ? "w-full"
                                : newlyFilled
                                  ? `transition-all duration-[1400ms] ease-out delay-300 ${
                                      grown ? "w-full" : "w-0"
                                    }`
                                  : "w-0"
                            }`}
                          />
                        </div>
                      );
                    })}
                  </div>
                  <div className="text-[11.5px] font-medium text-[var(--nook-accent)]">
                    {grewPlants.length > 1 ? `${speciesName}: ` : ""}
                    {fromLabel} → {toLabel}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
