"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useNook } from "@/context/NookProvider";
import { StageBotanicalSvg } from "@/components/garden/BotanicalSvg";
import {
  getLocalizedSpeciesName,
  getLocalizedStageLabel,
} from "@/i18n/pt-garden";
import { resolveEffectiveStudyDate } from "@/lib/fsrs";
import {
  clampPlantStage,
  getActiveGardenPlants,
  MAX_PLANT_STAGE,
  mergeSeenStageGrowths,
  parseSeenStageGrowths,
  PLANT_STAGE_EFFORT,
} from "@/lib/garden";

const STAGE_GROWTH_SEEN_KEY = "nook_stage_growth_seen_v1";

function CareIcon({ kind }: { kind: "read" | "watch" | "chat" | "essay" }) {
  if (kind === "read") {
    return (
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
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
      </svg>
    );
  }
  if (kind === "watch") {
    return (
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
        <path d="M17.7 7.7a2.5 2.5 0 1 1 1.8 4.3H2" />
        <path d="M9.6 4.6A2 2 0 1 1 11 8H2" />
        <path d="M12.6 19.4A2 2 0 1 0 14 16H2" />
      </svg>
    );
  }
  if (kind === "essay") {
    return (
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
        <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z" />
        <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" />
      </svg>
    );
  }
  return (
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
      <circle cx="6" cy="6" r="3" />
      <circle cx="6" cy="18" r="3" />
      <path d="M20 4 8.12 15.88M14.47 14.48 20 20M8.12 8.12 12 12" />
    </svg>
  );
}

export function WeeklyBoostModal({ suppressed = false }: { suppressed?: boolean } = {}) {
  const {
    state,
    studiedLanguages,
    hydrated,
    nowMs,
    dayCompleteVisible,
    pendingSpecialBlooms,
    pendingWeeklyBoost,
    dismissWeeklyBoost,
    markStageGrowthSeen,
  } = useNook();

  const locale = state.settings.uiLocale ?? "en";
  const isPt = locale === "pt";
  const studyDate = resolveEffectiveStudyDate(state.dailyEffort, new Date(nowMs));

  const activePlants = getActiveGardenPlants(state.gardenActive, studiedLanguages);
  const boostedPlantAtFullBloom = Boolean(
    pendingWeeklyBoost &&
      activePlants.some(
        (p) => p.language === pendingWeeklyBoost.language && p.stage === MAX_PLANT_STAGE
      )
  );
  const shouldDismissStale = hydrated && Boolean(pendingWeeklyBoost) && boostedPlantAtFullBloom;

  const isVisible =
    hydrated &&
    Boolean(pendingWeeklyBoost) &&
    !boostedPlantAtFullBloom &&
    !dayCompleteVisible &&
    pendingSpecialBlooms.length === 0 &&
    !suppressed;

  const fromStage = pendingWeeklyBoost
    ? clampPlantStage(pendingWeeklyBoost.fromStage ?? pendingWeeklyBoost.stage)
    : 0;
  const toStage = pendingWeeklyBoost ? clampPlantStage(pendingWeeklyBoost.stage) : 0;
  const crossedStage = toStage > fromStage;
  const boostSig = pendingWeeklyBoost
    ? `${pendingWeeklyBoost.kind}:${pendingWeeklyBoost.language}:${pendingWeeklyBoost.speciesId}:${fromStage}->${toStage}:${pendingWeeklyBoost.effortInStage ?? 0}`
    : "";

  const [unfoldedSig, setUnfoldedSig] = useState<string | null>(null);
  const grown = isVisible && (!crossedStage || unfoldedSig === boostSig);

  const handleClose = useCallback(() => {
    if (pendingWeeklyBoost && crossedStage && studyDate) {
      const entry = {
        language: pendingWeeklyBoost.language,
        speciesId: pendingWeeklyBoost.speciesId,
        fromStage,
        toStage,
      };
      try {
        const rawStored = window.localStorage.getItem(STAGE_GROWTH_SEEN_KEY);
        const liveSeen = parseSeenStageGrowths(rawStored, studyDate);
        const nextSeen = mergeSeenStageGrowths(liveSeen, studyDate, [entry]);
        window.localStorage.setItem(STAGE_GROWTH_SEEN_KEY, JSON.stringify(nextSeen));
      } catch {
        // Ignore storage errors
      }
      markStageGrowthSeen([entry], studyDate);
    }
    setUnfoldedSig(null);
    dismissWeeklyBoost();
  }, [
    crossedStage,
    dismissWeeklyBoost,
    fromStage,
    markStageGrowthSeen,
    pendingWeeklyBoost,
    studyDate,
    toStage,
  ]);

  useEffect(() => {
    if (!shouldDismissStale) return;
    let cancelled = false;
    queueMicrotask(() => {
      if (!cancelled) {
        dismissWeeklyBoost();
      }
    });
    return () => {
      cancelled = true;
    };
  }, [dismissWeeklyBoost, shouldDismissStale]);

  useEffect(() => {
    if (!isVisible || !crossedStage || !boostSig) return;
    const prefersReducedMotion =
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion) {
      const immediate = window.setTimeout(() => setUnfoldedSig(boostSig), 0);
      return () => window.clearTimeout(immediate);
    }
    let holdTimer: number | null = null;
    let resetTimer: number | null = null;
    const scheduleUnfold = (delayMs: number) => {
      holdTimer = window.setTimeout(() => {
        setUnfoldedSig(boostSig);
        resetTimer = window.setTimeout(() => {
          setUnfoldedSig(null);
          scheduleUnfold(1900);
        }, 3800);
      }, delayMs);
    };
    scheduleUnfold(850);
    return () => {
      if (holdTimer !== null) window.clearTimeout(holdTimer);
      if (resetTimer !== null) window.clearTimeout(resetTimer);
    };
  }, [boostSig, crossedStage, isVisible]);

  useEffect(() => {
    if (!isVisible) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        handleClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handleClose, isVisible]);

  if (!isVisible || !pendingWeeklyBoost) return null;

  const { kind, language, speciesId, effortInStage = 0 } = pendingWeeklyBoost;
  const speciesName = getLocalizedSpeciesName(speciesId, locale, 1);
  const fromLabel = getLocalizedStageLabel(fromStage, locale);
  const toLabel = getLocalizedStageLabel(toStage, locale);

  const careLabel =
    kind === "read"
      ? isPt
        ? "Luz do sol"
        : "Sunlight"
      : kind === "watch"
        ? isPt
          ? "Ar fresco"
          : "Fresh air"
        : kind === "essay"
          ? isPt
            ? "Adubo"
            : "Compost"
          : isPt
            ? "Poda"
            : "Pruning";

  const langWordEn = language === "JP" ? "Japanese" : "French";
  const langWordPt = language === "JP" ? "japonês" : "francês";

  const subtitle =
    kind === "read"
      ? isPt
        ? `A leitura deu luz do sol para sua planta de ${langWordPt}.`
        : `Reading gave your ${langWordEn} plant some sunlight.`
      : kind === "watch"
        ? isPt
          ? `O vídeo deu ar fresco para sua planta de ${langWordPt}.`
          : `Watching gave your ${langWordEn} plant fresh air.`
        : kind === "essay"
          ? isPt
            ? `A redação nutriu sua planta de ${langWordPt}.`
            : `Writing nourished your ${langWordEn} plant.`
          : isPt
            ? `A prática de fala deu uma poda fresca para sua planta de ${langWordPt}.`
            : `Speaking gave your ${langWordEn} plant a fresh trim.`;

  const stageFillPct = Math.max(
    0,
    Math.min(100, Math.round((effortInStage / PLANT_STAGE_EFFORT) * 100))
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="weekly-boost-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-[3px]"
      onClick={handleClose}
    >
      <div
        className="relative max-h-[calc(100dvh-2rem)] w-full max-w-[300px] space-y-4 overflow-y-auto rounded-2xl border border-[var(--nook-accent-border)] bg-[var(--nook-surface)] px-5 py-5 text-center shadow-2xl sm:max-w-[376px] sm:px-7 sm:py-7"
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
          <div className="inline-flex items-center justify-center gap-1.5 text-xs font-medium text-[var(--nook-accent)]">
            <CareIcon kind={kind} />
            <span>{careLabel}</span>
          </div>
          <h2
            id="weekly-boost-title"
            className="text-base sm:text-lg font-semibold leading-snug text-[var(--nook-ink)]"
          >
            {isPt ? `${speciesName} cresceu` : `${speciesName} grew`}
          </h2>
          <p className="mx-auto max-w-[240px] sm:max-w-[300px] text-xs sm:text-sm leading-relaxed text-[var(--nook-ink-muted)]">
            {subtitle}
          </p>
        </div>

        <div className="flex flex-col items-center gap-3">
          <div className="relative flex h-28 w-28 sm:h-[132px] sm:w-[132px] items-center justify-center">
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

            {crossedStage ? (
              <>
                <div
                  className={`absolute inset-0 flex origin-bottom items-center justify-center transition-opacity duration-[1100ms] ease-out ${
                    grown ? "opacity-0" : "opacity-100"
                  }`}
                >
                  <StageBotanicalSvg
                    stage={fromStage}
                    className="h-20 w-20 sm:h-24 sm:w-24"
                  />
                </div>
                <div
                  className={`absolute inset-0 flex origin-bottom items-center justify-center transition-all duration-[1400ms] ease-out delay-200 ${
                    grown ? "scale-100 opacity-100" : "scale-95 opacity-0"
                  }`}
                >
                  <StageBotanicalSvg
                    stage={toStage}
                    className="h-20 w-20 sm:h-24 sm:w-24"
                  />
                </div>
              </>
            ) : (
              <div className="relative flex items-center justify-center">
                <StageBotanicalSvg
                  stage={toStage}
                  className="h-20 w-20 sm:h-24 sm:w-24"
                />
              </div>
            )}
          </div>

          <div className="w-full max-w-[168px] sm:max-w-[192px] space-y-1.5">
            <div className="grid grid-cols-6 gap-1">
              {Array.from({ length: MAX_PLANT_STAGE }, (_, idx) => {
                const stageNum = idx + 1;
                const wasFilled = crossedStage
                  ? stageNum <= fromStage
                  : stageNum <= toStage;
                const newlyFilled =
                  crossedStage && stageNum > fromStage && stageNum <= toStage;
                const isActivePartial = !crossedStage && stageNum === toStage + 1;
                return (
                  <div
                    key={stageNum}
                    className="h-1.5 overflow-hidden rounded-full bg-[var(--nook-border)]"
                  >
                    {isActivePartial ? (
                      <div
                        className="h-full rounded-full bg-[var(--nook-accent)]/65 transition-all duration-700 ease-out"
                        style={{ width: `${stageFillPct}%` }}
                      />
                    ) : (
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
                    )}
                  </div>
                );
              })}
            </div>
            <div className="text-[11.5px] font-medium text-[var(--nook-accent)]">
              {crossedStage ? `${fromLabel} → ${toLabel}` : toLabel}
            </div>
          </div>
        </div>

        <div className="pt-0.5">
          <Link
            href="/garden"
            onClick={handleClose}
            className="block w-full rounded-xl bg-[var(--nook-accent)] px-4 py-2 text-xs font-semibold text-[var(--nook-accent-ink)] transition-opacity hover:opacity-90"
          >
            {isPt ? "Ver no Jardim" : "View in Garden"}
          </Link>
        </div>
      </div>
    </div>
  );
}
