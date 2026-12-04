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
  BOTANICAL_SPECIES,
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

  const singleBloomingPlant = bloomingPlants[0] ?? activePlants[0];
  const activeStepLang: Language = isDualBloom
    ? pickedJp === null
      ? "JP"
      : "FR"
    : singleBloomingPlant.language;
  const currentChoices = activeStepLang === "JP" ? jpChoices : frChoices;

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

  const handlePickSeed = (speciesId: BotanicalSpeciesId) => {
    if (!isDualBloom) {
      onSelectNextSeed(speciesId);
      router.push("/garden");
      return;
    }

    if (pickedJp === null) {
      setPickedJp(speciesId);
      return;
    }

    onSelectNextSeed(pickedJp, speciesId);
    router.push("/garden");
  };

  const handleDismissNonBloom = () => {
    onSelectNextSeed();
  };

  return (
    <div className="space-y-5 rounded-2xl border border-[var(--nook-accent-border)] bg-[var(--nook-surface)] p-7 text-center">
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
        <div className="mx-auto max-w-sm space-y-3 pt-2">
          {isDualBloom && pickedJp && (
            <div className="inline-flex items-center gap-2 rounded-full border border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)] px-3 py-1 text-xs text-[var(--nook-accent)]">
              <SpecimenSvg speciesId={pickedJp} tier={1} className="h-4 w-4 shrink-0" />
              <span>
                {t.common.japanese}: {getLocalizedSpeciesName(pickedJp, locale, 1)}
              </span>
              <button
                type="button"
                onClick={() => setPickedJp(null)}
                className="underline decoration-current/50 underline-offset-2 hover:opacity-80"
              >
                {t.study.celebration.change}
              </button>
            </div>
          )}

          <div className="text-xs text-[var(--nook-ink-subtle)]">
            {isDualBloom
              ? pickedJp === null
                ? t.study.celebration.step1Jp
                : t.study.celebration.step2Fr
              : activeStepLang === "JP"
                ? t.study.celebration.chooseJpSeed
                : t.study.celebration.chooseFrSeed}
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs">
            {currentChoices.map((id) => {
              const meta = BOTANICAL_SPECIES[id];
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => handlePickSeed(id)}
                  className="flex flex-col items-center space-y-2 rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] p-4 text-center transition-colors hover:border-[var(--nook-accent-border)] hover:bg-[var(--nook-accent-soft)]"
                >
                  <div className="flex h-16 w-16 items-center justify-center">
                    <SpecimenSvg speciesId={id} tier={1} className="h-16 w-16" />
                  </div>
                  <div className="font-medium leading-tight text-[var(--nook-ink)]">
                    {getLocalizedSpeciesName(id, locale, 1)}
                  </div>
                  <div className="text-[var(--nook-ink-subtle)]">{meta.language}</div>
                </button>
              );
            })}
          </div>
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
