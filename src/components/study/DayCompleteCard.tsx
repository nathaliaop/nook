"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  BOTANICAL_SPECIES,
  getActiveGardenPlants,
  MAX_PLANT_STAGE,
  pickLanguageMatchedSeeds,
  STAGE_LABELS,
} from "@/lib/garden";
import { SpecimenSvg, StageBotanicalSvg } from "@/components/garden/BotanicalSvg";
import type { BotanicalSpeciesId, GardenActiveState, Language } from "@/types/nook";

interface DayCompleteCardProps {
  gardenActive: GardenActiveState;
  studiedLanguages: Language[];
  bloomedSpecies: BotanicalSpeciesId | null;
  onSelectNextSeed: (
    choice?: BotanicalSpeciesId,
    secondaryChoice?: BotanicalSpeciesId
  ) => void;
}

export function DayCompleteCard({
  gardenActive,
  studiedLanguages,
  bloomedSpecies,
  onSelectNextSeed,
}: DayCompleteCardProps) {
  const router = useRouter();
  const activePlants = getActiveGardenPlants(gardenActive, studiedLanguages);
  const bloomingPlants = activePlants.filter((p) => p.stage === MAX_PLANT_STAGE);
  const isBloomDay = bloomingPlants.length > 0 || bloomedSpecies !== null;
  const isDualBloom = bloomingPlants.length === 2;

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

  const displayedPlants = isBloomDay && bloomingPlants.length > 0 ? bloomingPlants : activePlants;
  const bloomNamesHeadline =
    bloomingPlants.length === 2
      ? `${BOTANICAL_SPECIES[bloomingPlants[0].speciesId].singleName} and ${BOTANICAL_SPECIES[bloomingPlants[1].speciesId].singleName}`
      : BOTANICAL_SPECIES[singleBloomingPlant.speciesId].singleName;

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

  const handleDismissNonBloom = (openGarden: boolean) => {
    onSelectNextSeed();
    if (openGarden) {
      router.push("/garden");
    }
  };

  return (
    <div className="space-y-5 rounded-2xl border border-[var(--nook-accent-border)] bg-[var(--nook-surface)] p-7 text-center">
      <div className="flex items-center justify-center gap-4">
        {displayedPlants.map((plant) => (
          <div
            key={plant.language}
            className="flex flex-col items-center gap-1"
          >
            <div className="flex h-24 w-24 items-center justify-center">
              {plant.stage === MAX_PLANT_STAGE ? (
                <SpecimenSvg speciesId={plant.speciesId} tier={1} className="h-24 w-24" />
              ) : (
                <StageBotanicalSvg stage={plant.stage} className="h-24 w-24" />
              )}
            </div>
            {displayedPlants.length === 2 && !isBloomDay && (
              <span className="text-[11px] text-[var(--nook-ink-muted)]">
                {plant.language} · {STAGE_LABELS[plant.stage]}
              </span>
            )}
          </div>
        ))}
      </div>

      <div className="space-y-1.5">
        <div className="text-xs font-medium text-[var(--nook-accent)]">
          {isBloomDay ? "Full Bloom" : "Day complete"}
        </div>
        <h3 className="text-lg font-semibold text-[var(--nook-ink)]">
          {isBloomDay
            ? `Your ${bloomNamesHeadline} bloomed`
            : activePlants.length === 2
              ? "You tended your garden today"
              : `Your ${BOTANICAL_SPECIES[activePlants[0].speciesId].singleName} reached ${STAGE_LABELS[activePlants[0].stage]}`}
        </h3>
        <p className="mx-auto max-w-sm text-xs leading-relaxed text-[var(--nook-ink-muted)]">
          {isBloomDay
            ? "Added to your greenhouse. Plant a fresh seed whenever you’re ready."
            : "You hit today’s goal. Close the tab guilt-free, or keep studying if you’re in flow."}
        </p>
      </div>

      {isBloomDay ? (
        <div className="mx-auto max-w-sm space-y-3 pt-2">
          {isDualBloom && pickedJp && (
            <div className="inline-flex items-center gap-2 rounded-full border border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)] px-3 py-1 text-xs text-[var(--nook-accent)]">
              <span>Japanese: {BOTANICAL_SPECIES[pickedJp].singleName}</span>
              <button
                type="button"
                onClick={() => setPickedJp(null)}
                className="underline decoration-current/50 underline-offset-2 hover:opacity-80"
              >
                Change
              </button>
            </div>
          )}

          <div className="text-xs text-[var(--nook-ink-subtle)]">
            {isDualBloom
              ? pickedJp === null
                ? "Step 1 of 2 · Choose your next Japanese seed"
                : "Step 2 of 2 · Choose your next French seed"
              : activeStepLang === "JP"
                ? "Choose your next Japanese seed to plant"
                : "Choose your next French seed to plant"}
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs">
            {currentChoices.map((id) => {
              const meta = BOTANICAL_SPECIES[id];
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => handlePickSeed(id)}
                  className="flex flex-col items-center space-y-1.5 rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] p-3.5 text-center transition-colors hover:border-[var(--nook-accent-border)] hover:bg-[var(--nook-accent-soft)]"
                >
                  <div className="flex h-12 w-12 items-center justify-center">
                    <SpecimenSvg speciesId={id} tier={1} className="h-12 w-12" />
                  </div>
                  <div className="font-medium leading-tight text-[var(--nook-ink)]">
                    {meta.singleName}
                  </div>
                  <div className="text-[var(--nook-ink-subtle)]">{meta.language}</div>
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
          <button
            type="button"
            onClick={() => handleDismissNonBloom(true)}
            className="rounded-xl bg-[var(--nook-accent)] px-4 py-2 text-xs font-semibold text-[var(--nook-accent-ink)]"
          >
            Open Garden
          </button>
          <button
            type="button"
            onClick={() => handleDismissNonBloom(false)}
            className="rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] px-4 py-2 text-xs font-medium text-[var(--nook-ink-muted)] transition-colors hover:text-[var(--nook-ink)]"
          >
            Keep studying
          </button>
        </div>
      )}
    </div>
  );
}
