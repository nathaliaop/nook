"use client";

import { useState } from "react";
import { useNook } from "@/context/NookProvider";
import {
  BOTANICAL_SPECIES,
  condenseGardenBlooms,
  getActiveGardenPlants,
  getActivePlantFact,
  getGentleDailyPhrase,
  MAX_PLANT_STAGE,
  STAGE_LABELS,
  type CondensedSpecimen,
} from "@/lib/garden";
import { SpecimenSvg, StageBotanicalSvg } from "@/components/garden/BotanicalSvg";

export default function GardenPage() {
  const { state, langFilter, studiedLanguages } = useNook();
  const [selectedSpecimen, setSelectedSpecimen] = useState<CondensedSpecimen | null>(null);

  const activePlants = getActiveGardenPlants(state.gardenActive, studiedLanguages);
  const visibleActivePlants =
    langFilter === "ALL"
      ? activePlants
      : activePlants.filter((p) => p.language === langFilter);
  const dailyPhrase = getGentleDailyPhrase(state.dailyEffort.effortPoints);
  const specimens = condenseGardenBlooms(state.gardenBlooms, langFilter);

  return (
    <div className="space-y-6">
      {/* Active Tending Plant(s) (gentle effort phrase only, 7-stage Seed -> Full Bloom) */}
      <section className="rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)] p-6">
        {visibleActivePlants.length === 1 ? (
          (() => {
            const plant = visibleActivePlants[0];
            const activeMeta = BOTANICAL_SPECIES[plant.speciesId];
            const activeFact = getActivePlantFact(plant.speciesId, state.gardenBlooms);
            return (
              <div className="flex flex-col items-center gap-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-col items-center gap-4 text-center sm:flex-row sm:items-center sm:gap-5 sm:text-left">
                  <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-bg)]">
                    {plant.stage === MAX_PLANT_STAGE ? (
                      <SpecimenSvg
                        speciesId={plant.speciesId}
                        tier={1}
                        className="h-16 w-16"
                      />
                    ) : (
                      <StageBotanicalSvg stage={plant.stage} className="h-16 w-16" />
                    )}
                  </div>

                  <div className="space-y-2">
                    <div className="text-xs font-medium text-[var(--nook-accent)]">
                      Tending now · {dailyPhrase}
                    </div>
                    <div className="space-y-1">
                      <h2 className="text-base font-semibold text-[var(--nook-ink)]">
                        {activeMeta.singleName}
                      </h2>
                      <p className="max-w-md text-xs leading-relaxed text-[var(--nook-ink-muted)]">
                        <span className="font-medium text-[var(--nook-ink-subtle)]">
                          Did you know?
                        </span>{" "}
                        {activeFact}
                      </p>
                    </div>

                    {/* 7-stage Seed -> Sprout -> Seedling -> Leaves -> Budding -> Opening -> Full Bloom pips */}
                    <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1.5 pt-0.5 text-xs sm:justify-start">
                      {STAGE_LABELS.map((label, idx) => {
                        const reached = idx <= plant.stage;
                        const growingNext =
                          idx === plant.stage + 1 && (plant.effortInStage ?? 0) > 0;
                        return (
                          <div key={label} className="flex items-center gap-1.5">
                            <span
                              className={`h-2 w-2 shrink-0 rounded-full ${
                                reached
                                  ? "bg-[var(--nook-accent)]"
                                  : growingNext
                                    ? "nook-pip-growing bg-[var(--nook-accent)] ring-2 ring-[var(--nook-accent-border)]"
                                    : "border border-[var(--nook-border-strong)] bg-transparent"
                              }`}
                            />
                            <span
                              className={
                                reached
                                  ? "font-medium text-[var(--nook-ink)]"
                                  : "text-[var(--nook-ink-subtle)]"
                              }
                            >
                              {label}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                <div className="shrink-0 text-center text-xs text-[var(--nook-ink-subtle)] sm:text-right">
                  <div>Grows 1 stage per study day</div>
                  <div className="mt-0.5">6 study days to bloom · Never wilts</div>
                </div>
              </div>
            );
          })()
        ) : visibleActivePlants.length === 2 ? (
          <div className="space-y-4">
            <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
              <div className="text-xs font-medium text-[var(--nook-accent)]">
                Tending now · {dailyPhrase}
              </div>
              <div className="text-xs text-[var(--nook-ink-subtle)]">
                JP cards water JP · FR cards water FR · Never wilts
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {visibleActivePlants.map((plant) => {
                const meta = BOTANICAL_SPECIES[plant.speciesId];
                const fact = getActivePlantFact(plant.speciesId, state.gardenBlooms);
                const wateringNext = (plant.effortInStage ?? 0) > 0 && plant.stage < MAX_PLANT_STAGE;
                return (
                  <div
                    key={plant.language}
                    className="flex flex-col justify-between gap-3.5 rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] p-4"
                  >
                    <div className="flex items-start gap-4">
                      <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl border border-[var(--nook-border)] bg-[var(--nook-surface)]">
                        {plant.stage === MAX_PLANT_STAGE ? (
                          <SpecimenSvg
                            speciesId={plant.speciesId}
                            tier={1}
                            className="h-14 w-14"
                          />
                        ) : (
                          <StageBotanicalSvg stage={plant.stage} className="h-14 w-14" />
                        )}
                      </div>
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <h2 className="text-sm font-semibold text-[var(--nook-ink)]">
                            {meta.singleName}
                          </h2>
                          <span className="shrink-0 rounded-md border border-[var(--nook-border)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--nook-ink-subtle)]">
                            {plant.language}
                          </span>
                        </div>
                        <p className="text-xs leading-relaxed text-[var(--nook-ink-muted)]">
                          <span className="font-medium text-[var(--nook-ink-subtle)]">
                            Did you know?
                          </span>{" "}
                          {fact}
                        </p>
                      </div>
                    </div>

                    {/* Independent per-plant stage pips */}
                    <div className="flex items-center justify-between gap-2 border-t border-[var(--nook-border)] pt-2.5 text-xs">
                      <span className="font-medium text-[var(--nook-ink)]">
                        {STAGE_LABELS[plant.stage]}
                      </span>
                      <div className="flex items-center gap-1.5" aria-label={`${plant.language} stage ${plant.stage} of ${MAX_PLANT_STAGE}`}>
                        {STAGE_LABELS.map((label, idx) => {
                          const reached = idx <= plant.stage;
                          const growingNext = idx === plant.stage + 1 && wateringNext;
                          return (
                            <span
                              key={label}
                              title={label}
                              className={`h-2 w-2 rounded-full ${
                                reached
                                  ? "bg-[var(--nook-accent)]"
                                  : growingNext
                                    ? "nook-pip-growing bg-[var(--nook-accent)] ring-2 ring-[var(--nook-accent-border)]"
                                    : "border border-[var(--nook-border-strong)] bg-transparent"
                              }`}
                            />
                          );
                        })}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="py-2 text-center text-xs text-[var(--nook-ink-muted)]">
            Your current sprout is{" "}
            {activePlants.map((p) => `${BOTANICAL_SPECIES[p.speciesId].singleName} (${p.language})`).join(" & ")}{" "}
            — <span className="text-[var(--nook-ink)]">{dailyPhrase}</span>.
          </div>
        )}
      </section>

      {/* 4-Tier Condensing Botanical Collection */}
      <section className="space-y-3">
        <div className="flex flex-col gap-0.5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
          <h3 className="text-sm font-semibold text-[var(--nook-ink)]">Collection</h3>
          <span className="text-xs text-[var(--nook-ink-subtle)]">
            Evolves at 3, 6, and 12 of a kind
          </span>
        </div>

        {specimens.length === 0 ? (
          <div className="rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)] p-8 text-center text-xs text-[var(--nook-ink-muted)]">
            Complete a daily goal, graduate a lesson, finish a weekly essay, or complete 2 chats in a week to add your first bloom.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {specimens.map((spec) => (
              <button
                key={spec.speciesId}
                type="button"
                onClick={() => setSelectedSpecimen(spec)}
                className="flex items-center gap-4 rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)] p-4 text-left transition-colors hover:border-[var(--nook-accent-border)] hover:bg-[var(--nook-surface-2)]/40"
              >
                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)]">
                  <SpecimenSvg
                    speciesId={spec.speciesId}
                    tier={spec.tier}
                    className="h-14 w-14"
                  />
                </div>
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <div className="truncate text-sm font-semibold text-[var(--nook-ink)]">
                      {spec.displayName}
                    </div>
                    <span className="shrink-0 rounded-full border border-[var(--nook-border)] bg-[var(--nook-bg)] px-2 py-0.5 font-mono text-[11px] font-medium text-[var(--nook-ink-muted)]">
                      ×{spec.count}
                    </span>
                  </div>
                  <div className="text-xs text-[var(--nook-ink-muted)]">
                    {spec.subtitle}
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}
      </section>

      {/* Specimen History Modal */}
      {selectedSpecimen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
          onClick={() => setSelectedSpecimen(null)}
        >
          <div
            className="w-full max-w-md space-y-4 rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)] p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)]">
                  <SpecimenSvg
                    speciesId={selectedSpecimen.speciesId}
                    tier={selectedSpecimen.tier}
                    className="h-10 w-10"
                  />
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-[var(--nook-ink)]">
                    {selectedSpecimen.displayName}
                  </h4>
                  <p className="text-xs text-[var(--nook-ink-muted)]">
                    Tier {selectedSpecimen.tier} of 4 · {selectedSpecimen.subtitle}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedSpecimen(null)}
                className="rounded-lg px-2 py-1 text-xs text-[var(--nook-ink-muted)] hover:bg-[var(--nook-surface-2)] hover:text-[var(--nook-ink)]"
              >
                Close
              </button>
            </div>

            <div className="max-h-64 divide-y divide-[var(--nook-border)] overflow-y-auto rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)]">
              {selectedSpecimen.history.map((ev) => (
                <div
                  key={ev.id}
                  className="flex items-center justify-between gap-3 px-4 py-3 text-xs"
                >
                  <span className="font-medium text-[var(--nook-ink)]">{ev.reason}</span>
                  <span className="shrink-0 text-[var(--nook-ink-subtle)]">
                    {new Date(ev.bloomedAt).toLocaleDateString(undefined, {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
