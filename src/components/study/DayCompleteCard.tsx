"use client";

import { useState } from "react";
import Link from "next/link";
import type { DailyPlantGrowths } from "@/context/NookProvider";
import {
  getLocalizedSpeciesName,
  getLocalizedStageLabel,
} from "@/i18n/pt-garden";
import { useMessages } from "@/i18n/useMessages";
import {
  getActiveGardenPlants,
  MAX_PLANT_STAGE,
  pickLanguageMatchedSeeds,
} from "@/lib/garden";
import { SpecimenSvg, StageBotanicalSvg } from "@/components/garden/BotanicalSvg";
import type {
  BotanicalSpeciesId,
  GardenActiveState,
  Language,
  PlantStage,
} from "@/types/nook";

interface DayCompleteCardProps {
  gardenActive: GardenActiveState;
  studiedLanguages: Language[];
  bloomedSpecies: BotanicalSpeciesId | null;
  todayPlantGrowths?: DailyPlantGrowths;
  onSelectNextSeed: (
    choice?: BotanicalSpeciesId,
    secondaryChoice?: BotanicalSpeciesId
  ) => void;
  canStartTomorrow?: boolean;
  onStartTomorrow?: () => void;
  allCaughtUp?: boolean;
}

export function DayCompleteCard({
  gardenActive,
  studiedLanguages,
  bloomedSpecies,
  todayPlantGrowths,
  onSelectNextSeed,
  canStartTomorrow,
  onStartTomorrow,
  allCaughtUp = false,
}: DayCompleteCardProps) {
  const { t, locale } = useMessages();
  const activePlants = getActiveGardenPlants(gardenActive, studiedLanguages);
  const bloomingPlants = activePlants.filter((p) => p.stage === MAX_PLANT_STAGE);
  const grewNonBloomPlants = activePlants.filter((p) => {
    const g = todayPlantGrowths?.[p.language];
    return p.stage < MAX_PLANT_STAGE && Boolean(g && g.fromStage < p.stage);
  });

  const isBloomDay = bloomingPlants.length > 0 || bloomedSpecies !== null;
  const isDualBloom = bloomingPlants.length === 2;
  const isBloomAndOtherGrew = bloomingPlants.length === 1 && grewNonBloomPlants.length === 1;
  const bothGrew = !isBloomDay && activePlants.length === 2 && grewNonBloomPlants.length === 2;
  const oneGrew = !isBloomDay && grewNonBloomPlants.length === 1;

  const jpActive = activePlants.find((p) => p.language === "JP");
  const frActive = activePlants.find((p) => p.language === "FR");

  const [jpChoices] = useState<[BotanicalSpeciesId, BotanicalSpeciesId]>(() =>
    pickLanguageMatchedSeeds("JP", jpActive?.speciesId)
  );
  const [frChoices] = useState<[BotanicalSpeciesId, BotanicalSpeciesId]>(() =>
    pickLanguageMatchedSeeds("FR", frActive?.speciesId)
  );
  const [pickedJp, setPickedJp] = useState<BotanicalSpeciesId | null>(null);
  const [pickedFr, setPickedFr] = useState<BotanicalSpeciesId | null>(null);

  const singleBloomingPlant = bloomingPlants[0] ?? activePlants[0];
  const needsJpPick = isDualBloom || (isBloomDay && singleBloomingPlant.language === "JP");
  const needsFrPick = isDualBloom || (isBloomDay && singleBloomingPlant.language === "FR");
  const canPlant =
    (!needsJpPick || pickedJp !== null) && (!needsFrPick || pickedFr !== null);

  // Always show all active plants, placing any growing plant BEFORE a full-bloom plant
  // so left-to-right visuals build up to the bloom.
  const nonBloomingPlants = activePlants.filter((p) => p.stage < MAX_PLANT_STAGE);
  const displayedPlants =
    bloomingPlants.length === 1 && nonBloomingPlants.length === 1
      ? [nonBloomingPlants[0], bloomingPlants[0]]
      : activePlants;

  const joinWord = locale === "pt" ? " e " : " and ";
  const getName = (id: BotanicalSpeciesId) => getLocalizedSpeciesName(id, locale, 1);

  const bloomNamesHeadline =
    bloomingPlants.length === 2
      ? `${getName(bloomingPlants[0].speciesId)}${joinWord}${getName(bloomingPlants[1].speciesId)}`
      : getName(singleBloomingPlant.speciesId);

  const bothActiveNames =
    activePlants.length === 2
      ? `${getName(activePlants[0].speciesId)}${joinWord}${getName(activePlants[1].speciesId)}`
      : getName(activePlants[0].speciesId);

  const singleGrewPlant = grewNonBloomPlants[0] ?? null;
  const steadyCompanionPlant =
    bloomingPlants.length === 1 && !isBloomAndOtherGrew && nonBloomingPlants.length === 1
      ? nonBloomingPlants[0]
      : null;

  const headline = isBloomAndOtherGrew && singleGrewPlant
    ? t.study.celebration.bloomedAndGrewHeadline(
        getName(singleGrewPlant.speciesId),
        bloomNamesHeadline
      )
    : isBloomDay
      ? t.study.celebration.bloomedHeadline(bloomNamesHeadline)
      : bothGrew
        ? t.study.celebration.bothGrewToday(bothActiveNames)
        : oneGrew && singleGrewPlant
          ? activePlants.length === 2
            ? t.study.celebration.oneGrewToday(getName(singleGrewPlant.speciesId))
            : t.study.celebration.reachedStage(
                getName(singleGrewPlant.speciesId),
                getLocalizedStageLabel(singleGrewPlant.stage, locale)
              )
          : t.study.celebration.tendedToday;

  const subtitle = isDualBloom
    ? t.study.celebration.dualBloomSub
    : steadyCompanionPlant
      ? t.study.celebration.bloomSteadySub(
          getName(steadyCompanionPlant.speciesId),
          bloomNamesHeadline
        )
      : isBloomDay
        ? t.study.celebration.bloomSub
        : bothGrew
          ? t.study.celebration.bothGrewSub
          : oneGrew && singleGrewPlant
            ? t.study.celebration.oneGrewSub(getName(singleGrewPlant.speciesId))
            : activePlants.length === 2
              ? t.study.celebration.dayCompleteSub
              : t.study.celebration.dayCompleteSingleSub;

  const handleConfirmPlant = () => {
    if (!canPlant) return;
    if (isDualBloom) {
      onSelectNextSeed(pickedJp ?? undefined, pickedFr ?? undefined);
    } else {
      onSelectNextSeed((needsJpPick ? pickedJp : pickedFr) ?? undefined);
    }
  };

  const handleDismissNonBloom = () => {
    onSelectNextSeed();
  };

  const renderSeedRow = (
    label: string,
    choices: [BotanicalSpeciesId, BotanicalSpeciesId],
    selected: BotanicalSpeciesId | null,
    onSelect: (id: BotanicalSpeciesId) => void
  ) => (
    <div className="space-y-1.5 text-left">
      <div className="text-[11px] font-medium text-[var(--nook-ink-muted)]">{label}</div>
      <div className="grid grid-cols-2 gap-2.5 text-xs">
        {choices.map((id) => {
          const isSelected = selected === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onSelect(id)}
              className={`flex items-center gap-2.5 rounded-xl border px-3 py-2.5 text-left transition-colors ${
                isSelected
                  ? "border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)] text-[var(--nook-ink)]"
                  : "border-[var(--nook-border)] bg-[var(--nook-bg)] text-[var(--nook-ink-muted)] hover:border-[var(--nook-border-strong)] hover:text-[var(--nook-ink)]"
              }`}
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center">
                <SpecimenSvg speciesId={id} tier={1} className="h-10 w-10" />
              </div>
              <span className="font-medium leading-tight">{getName(id)}</span>
            </button>
          );
        })}
      </div>
    </div>
  );

  return (
    <section className="space-y-5">
      <div className="flex items-center justify-end text-xs">
        <div className="inline-flex items-center gap-2 py-1 text-xs">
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
                stroke="var(--nook-accent)"
                strokeWidth="2"
              />
            </svg>
            <svg
              width="15"
              height="15"
              viewBox="0 0 64 64"
              fill="none"
              className="absolute inset-0 m-auto"
            >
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
              <circle cx="25" cy="27" r="2.6" fill="var(--nook-warn)" />
              <circle cx="38" cy="24" r="2.6" fill="var(--nook-warn)" />
              <circle cx="33" cy="33" r="2.6" fill="var(--nook-warn)" />
            </svg>
          </span>
          <span className="font-medium text-[var(--nook-accent)]">
            {locale === "pt" ? "Concluído hoje" : "Done for today"}
          </span>
        </div>
      </div>

      <div className="space-y-5 rounded-2xl border border-[var(--nook-accent-border)] bg-[var(--nook-surface)] p-6 text-center sm:p-7">
        <div className="space-y-1.5">
          <div className="text-xs font-medium text-[var(--nook-accent)]">
            {isBloomDay ? t.study.celebration.fullBloom : t.study.celebration.dayComplete}
          </div>
          <h3 className="text-lg font-semibold text-[var(--nook-ink)]">{headline}</h3>
          <p className="mx-auto max-w-sm text-xs leading-relaxed text-[var(--nook-ink-muted)]">
            {subtitle}
          </p>
        </div>

      <div className="flex items-center justify-center gap-6">
        {displayedPlants.map((plant) => {
          const isBloomedPlant = plant.stage === MAX_PLANT_STAGE;
          const growth = todayPlantGrowths?.[plant.language];
          const didGrow = !isBloomedPlant && Boolean(growth && growth.fromStage < plant.stage);
          const speciesName = getName(plant.speciesId);

          return (
            <div
              key={plant.language}
              className="flex flex-col items-center gap-1"
            >
              <div className="flex h-24 w-24 items-center justify-center">
                {isBloomedPlant ? (
                  <SpecimenSvg speciesId={plant.speciesId} tier={1} className="h-24 w-24" />
                ) : (
                  <StageBotanicalSvg stage={plant.stage} className="h-24 w-24" />
                )}
              </div>
              <span
                className={`text-xs ${
                  isBloomedPlant || didGrow
                    ? "font-medium text-[var(--nook-accent)]"
                    : "text-[var(--nook-ink-muted)]"
                }`}
              >
                {isBloomedPlant
                  ? `${speciesName}: ${t.study.celebration.fullBloom}`
                  : didGrow && growth
                    ? `${speciesName}: ${getLocalizedStageLabel(growth.fromStage as PlantStage, locale)} → ${getLocalizedStageLabel(plant.stage, locale)}`
                    : `${speciesName}: ${getLocalizedStageLabel(plant.stage, locale)}`}
              </span>
            </div>
          );
        })}
      </div>

      {isBloomDay ? (
        <div className="mx-auto max-w-sm space-y-3 pt-1">
          {needsJpPick &&
            renderSeedRow(
              t.study.celebration.nextJpSeed,
              jpChoices,
              pickedJp,
              setPickedJp
            )}
          {needsFrPick &&
            renderSeedRow(
              t.study.celebration.nextFrSeed,
              frChoices,
              pickedFr,
              setPickedFr
            )}
          <button
            type="button"
            disabled={!canPlant}
            onClick={handleConfirmPlant}
            className={`w-full rounded-xl py-2.5 text-xs font-semibold transition-opacity ${
              canPlant
                ? "bg-[var(--nook-accent)] text-[var(--nook-accent-ink)] hover:opacity-90"
                : "cursor-not-allowed border border-[var(--nook-border)] bg-[var(--nook-bg)] text-[var(--nook-ink-subtle)] opacity-60"
            }`}
          >
            {t.study.celebration.plant}
          </button>
        </div>
      ) : (
        <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
          {canStartTomorrow && onStartTomorrow ? (
            <>
              <button
                type="button"
                onClick={onStartTomorrow}
                className="inline-flex items-center rounded-xl bg-[var(--nook-accent)] px-4 py-2 text-xs font-semibold text-[var(--nook-accent-ink)] transition-opacity hover:opacity-90"
              >
                {locale === "pt" ? "Começar amanhã" : "Start tomorrow early"}
              </button>
              {allCaughtUp && (
                <Link
                  href="/desk"
                  className="inline-flex items-center rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] px-4 py-2 text-xs font-medium text-[var(--nook-ink-muted)] transition-colors hover:border-[var(--nook-border-strong)] hover:text-[var(--nook-ink)]"
                >
                  {locale === "pt" ? "Abrir Mesa" : "Open Desk"}
                </Link>
              )}
            </>
          ) : allCaughtUp ? (
            <Link
              href="/desk"
              className="inline-flex items-center rounded-xl bg-[var(--nook-accent)] px-4 py-2 text-xs font-semibold text-[var(--nook-accent-ink)] transition-opacity hover:opacity-90"
            >
              {locale === "pt" ? "Abrir Mesa" : "Open Desk"}
            </Link>
          ) : (
            <button
              type="button"
              onClick={handleDismissNonBloom}
              className="inline-flex items-center rounded-xl bg-[var(--nook-accent)] px-4 py-2 text-xs font-semibold text-[var(--nook-accent-ink)] transition-opacity hover:opacity-90"
            >
              {t.study.celebration.keepStudying}
            </button>
          )}
        </div>
      )}
      </div>
    </section>
  );
}
