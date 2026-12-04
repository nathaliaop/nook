"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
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
}

export function DayCompleteCard({
  gardenActive,
  studiedLanguages,
  bloomedSpecies,
  todayPlantGrowths,
  onSelectNextSeed,
}: DayCompleteCardProps) {
  const router = useRouter();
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

  const displayedPlants = isBloomAndOtherGrew
    ? activePlants
    : isBloomDay && bloomingPlants.length > 0
      ? bloomingPlants
      : activePlants;

  const joinWord = locale === "pt" ? " e " : " and ";
  const bloomNamesHeadline =
    bloomingPlants.length === 2
      ? `${getLocalizedSpeciesName(bloomingPlants[0].speciesId, locale, 1)}${joinWord}${getLocalizedSpeciesName(bloomingPlants[1].speciesId, locale, 1)}`
      : getLocalizedSpeciesName(singleBloomingPlant.speciesId, locale, 1);

  const formatLangLabel = (lang: Language) => {
    if (locale === "pt") {
      return lang === "JP" ? "japonês" : "francês";
    }
    return lang === "JP" ? "Japanese" : "French";
  };

  const singleGrewPlant = grewNonBloomPlants[0] ?? null;

  const headline = isBloomAndOtherGrew && singleGrewPlant
    ? t.study.celebration.bloomedAndGrewHeadline(
        bloomNamesHeadline,
        formatLangLabel(singleGrewPlant.language)
      )
    : isBloomDay
      ? t.study.celebration.bloomedHeadline(bloomNamesHeadline)
      : bothGrew
        ? t.study.celebration.bothGrewToday
        : oneGrew && singleGrewPlant
          ? activePlants.length === 2
            ? t.study.celebration.oneGrewToday(formatLangLabel(singleGrewPlant.language))
            : t.study.celebration.reachedStage(
                getLocalizedSpeciesName(singleGrewPlant.speciesId, locale, 1),
                getLocalizedStageLabel(singleGrewPlant.stage, locale)
              )
          : t.study.celebration.tendedToday;

  const subtitle = isDualBloom
    ? t.study.celebration.dualBloomSub
    : isBloomDay
      ? t.study.celebration.bloomSub
      : bothGrew
        ? t.study.celebration.bothGrewSub
        : oneGrew && singleGrewPlant
          ? t.study.celebration.oneGrewSub(formatLangLabel(singleGrewPlant.language))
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
    router.push("/garden");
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
              <span className="font-medium leading-tight">
                {getLocalizedSpeciesName(id, locale, 1)}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );

  return (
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
          const showCaption = !isBloomDay || isBloomAndOtherGrew;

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
              {showCaption && (
                <span
                  className={`text-xs ${
                    isBloomedPlant || didGrow
                      ? "font-medium text-[var(--nook-accent)]"
                      : "text-[var(--nook-ink-muted)]"
                  }`}
                >
                  {isBloomedPlant
                    ? `${plant.language}: ${t.study.celebration.fullBloom}`
                    : didGrow && growth
                      ? `${plant.language}: ${getLocalizedStageLabel(growth.fromStage as PlantStage, locale)} → ${getLocalizedStageLabel(plant.stage, locale)}`
                      : `${plant.language}: ${getLocalizedStageLabel(plant.stage, locale)}`}
                </span>
              )}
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
        <div className="flex items-center justify-start pt-2">
          <button
            type="button"
            onClick={handleDismissNonBloom}
            className="text-xs text-[var(--nook-ink-subtle)] transition-colors hover:text-[var(--nook-ink)]"
          >
            ← {t.study.celebration.keepStudying}
          </button>
        </div>
      )}
    </div>
  );
}
