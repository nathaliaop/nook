"use client";

import { useRouter } from "next/navigation";
import { BOTANICAL_SPECIES, STAGE_LABELS } from "@/lib/garden";
import { MysterySeedSvg, SpecimenSvg, StageBotanicalSvg } from "@/components/garden/BotanicalSvg";
import type { BotanicalSpeciesId, GardenActiveState } from "@/types/nook";

interface DayCompleteCardProps {
  gardenActive: GardenActiveState;
  bloomedSpecies: BotanicalSpeciesId | null;
  onSelectNextSeed: (choice: "surprise" | BotanicalSpeciesId) => void;
}

export function DayCompleteCard({
  gardenActive,
  bloomedSpecies,
  onSelectNextSeed,
}: DayCompleteCardProps) {
  const router = useRouter();
  const activeMeta = BOTANICAL_SPECIES[gardenActive.speciesId];
  const isBloomDay = bloomedSpecies !== null || gardenActive.stage === 3;

  const seedPicks: Array<{
    id: "surprise" | BotanicalSpeciesId;
    label: string;
    sub: string;
  }> = [
    { id: "surprise", label: "Surprise me", sub: "Mystery seed" },
    { id: "moss", label: "Moss Bowl (苔)", sub: "JP" },
    { id: "fig", label: "Fig Tree", sub: "FR" },
  ];

  const handlePlantAndOpenGarden = (choice: "surprise" | BotanicalSpeciesId) => {
    onSelectNextSeed(choice);
    router.push("/garden");
  };

  return (
    <div className="space-y-5 rounded-2xl border border-[var(--nook-accent-border)] bg-[var(--nook-surface)] p-7 text-center">
      <div className="mx-auto flex h-24 w-24 items-center justify-center">
        <StageBotanicalSvg stage={gardenActive.stage} className="h-24 w-24" />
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
        <div className="mx-auto max-w-md space-y-2.5 pt-2">
          <div className="text-xs text-[var(--nook-ink-subtle)]">
            Pick your next seed to plant in your Garden
          </div>
          <div className="grid grid-cols-3 gap-2 text-xs">
            {seedPicks.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => handlePlantAndOpenGarden(opt.id)}
                className="flex flex-col items-center space-y-1 rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] p-2.5 text-center transition-colors hover:border-[var(--nook-accent-border)] hover:bg-[var(--nook-accent-soft)]"
              >
                <div className="flex h-11 w-11 items-center justify-center">
                  {opt.id === "surprise" ? (
                    <MysterySeedSvg className="h-11 w-11" />
                  ) : (
                    <SpecimenSvg speciesId={opt.id} className="h-11 w-11" />
                  )}
                </div>
                <div className="font-medium leading-tight text-[var(--nook-ink)]">{opt.label}</div>
                <div className="text-[var(--nook-ink-subtle)]">{opt.sub}</div>
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="pt-1">
          <button
            type="button"
            onClick={() => handlePlantAndOpenGarden("surprise")}
            className="rounded-xl bg-[var(--nook-accent)] px-4 py-2 text-xs font-semibold text-[var(--nook-accent-ink)]"
          >
            Open Garden
          </button>
        </div>
      )}

      <div className="pt-1">
        <button
          type="button"
          onClick={() => onSelectNextSeed("surprise")}
          className="text-xs text-[var(--nook-ink-muted)] underline decoration-dotted underline-offset-2 transition-colors hover:text-[var(--nook-ink)]"
        >
          Keep studying with a surprise seed
        </button>
      </div>
    </div>
  );
}
