"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  BOTANICAL_SPECIES,
  MAX_PLANT_STAGE,
  pickLanguageMatchedSeeds,
  STAGE_LABELS,
} from "@/lib/garden";
import { SpecimenSvg, StageBotanicalSvg } from "@/components/garden/BotanicalSvg";
import type { BotanicalSpeciesId, GardenActiveState, LanguageFilter } from "@/types/nook";

interface DayCompleteCardProps {
  gardenActive: GardenActiveState;
  langFilter: LanguageFilter;
  bloomedSpecies: BotanicalSpeciesId | null;
  onSelectNextSeed: (choice?: BotanicalSpeciesId) => void;
}

export function DayCompleteCard({
  gardenActive,
  langFilter,
  bloomedSpecies,
  onSelectNextSeed,
}: DayCompleteCardProps) {
  const router = useRouter();
  const activeMeta = BOTANICAL_SPECIES[gardenActive.speciesId];
  const isBloomDay = bloomedSpecies !== null || gardenActive.stage === MAX_PLANT_STAGE;
  const [twoChoices] = useState<[BotanicalSpeciesId, BotanicalSpeciesId]>(() =>
    pickLanguageMatchedSeeds(langFilter, gardenActive.speciesId)
  );

  const handlePlant = (speciesId: BotanicalSpeciesId) => {
    onSelectNextSeed(speciesId);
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
      <div className="mx-auto flex h-24 w-24 items-center justify-center">
        {isBloomDay ? (
          <SpecimenSvg speciesId={gardenActive.speciesId} tier={1} className="h-24 w-24" />
        ) : (
          <StageBotanicalSvg stage={gardenActive.stage} className="h-24 w-24" />
        )}
      </div>

      <div className="space-y-1.5">
        <div className="text-xs font-medium text-[var(--nook-accent)]">Day complete</div>
        <h3 className="text-lg font-semibold text-[var(--nook-ink)]">
          {isBloomDay
            ? `Your ${activeMeta.singleName} bloomed`
            : `Your ${activeMeta.singleName} reached ${STAGE_LABELS[gardenActive.stage]}`}
        </h3>
        <p className="mx-auto max-w-sm text-xs leading-relaxed text-[var(--nook-ink-muted)]">
          You hit today’s goal. Close the tab guilt-free, or keep studying if you’re in flow.
        </p>
      </div>

      {isBloomDay ? (
        <div className="mx-auto max-w-sm space-y-3 pt-2">
          <div className="text-xs text-[var(--nook-ink-subtle)]">
            {langFilter === "JP"
              ? "Choose your next Japanese seed to plant"
              : langFilter === "FR"
                ? "Choose your next French seed to plant"
                : "Choose your next seed to plant in your Garden"}
          </div>
          <div className="grid grid-cols-2 gap-3 text-xs">
            {twoChoices.map((id) => {
              const meta = BOTANICAL_SPECIES[id];
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => handlePlant(id)}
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
