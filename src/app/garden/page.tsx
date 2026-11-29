"use client";

import { useState } from "react";
import { useNook } from "@/context/NookProvider";
import {
  BOTANICAL_SPECIES,
  condenseGardenBlooms,
  getGentleDailyPhrase,
  STAGE_LABELS,
  type CondensedSpecimen,
} from "@/lib/garden";
import { SpecimenSvg, StageBotanicalSvg } from "@/components/garden/BotanicalSvg";

export default function GardenPage() {
  const { state, langFilter } = useNook();
  const [selectedSpecimen, setSelectedSpecimen] = useState<CondensedSpecimen | null>(null);

  const activeMeta = BOTANICAL_SPECIES[state.gardenActive.speciesId];
  const dailyPhrase = getGentleDailyPhrase(state.dailyEffort.effortPoints);
  const specimens = condenseGardenBlooms(state.gardenBlooms, langFilter);

  const showActivePlant =
    langFilter === "ALL" || state.gardenActive.language === langFilter;

  return (
    <div className="space-y-6">
      {/* Active Tending Plant (gentle effort phrase only, no %, no Seed catalog, no Preview next stage) */}
      <section className="rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)] p-6">
        {showActivePlant ? (
          <div className="flex flex-col items-center gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-5">
              <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-bg)]">
                <StageBotanicalSvg stage={state.gardenActive.stage} className="h-16 w-16" />
              </div>

              <div className="space-y-2">
                <div className="text-xs font-medium text-[var(--nook-accent)]">
                  Tending now · {dailyPhrase}
                </div>
                <h2 className="text-base font-semibold text-[var(--nook-ink)]">
                  {activeMeta.singleName}
                </h2>

                {/* 4-stage Seed -> Sprout -> Leaf -> Bloom pips */}
                <div className="flex items-center gap-2 pt-0.5 text-xs">
                  {STAGE_LABELS.map((label, idx) => {
                    const reached = idx <= state.gardenActive.stage;
                    return (
                      <div key={label} className="flex items-center gap-1.5">
                        <span
                          className={`h-2 w-2 rounded-full ${
                            reached
                              ? "bg-[var(--nook-accent)]"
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

            <div className="text-center text-xs text-[var(--nook-ink-subtle)] sm:text-right">
              <div>Grows 1 stage per study day</div>
              <div className="mt-0.5">Never wilts if you rest</div>
            </div>
          </div>
        ) : (
          <div className="py-2 text-center text-xs text-[var(--nook-ink-muted)]">
            Your current sprout is {activeMeta.singleName} ({state.gardenActive.language}) —{" "}
            <span className="text-[var(--nook-ink)]">{dailyPhrase}</span>.
          </div>
        )}
      </section>

      {/* Condensing Botanical Collection */}
      <section className="space-y-3">
        <div className="flex flex-col gap-0.5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
          <h3 className="text-sm font-semibold text-[var(--nook-ink)]">Collection</h3>
          <span className="text-xs text-[var(--nook-ink-subtle)]">
            Every 3 of a kind condense into a grove, bouquet, or orchard
          </span>
        </div>

        {specimens.length === 0 ? (
          <div className="rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)] p-8 text-center text-xs text-[var(--nook-ink-muted)]">
            Complete a daily goal, graduate a lesson, or finish a weekly essay to add your first bloom.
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
                    condensed={spec.isCondensed}
                    className="h-14 w-14"
                  />
                </div>
                <div className="min-w-0 space-y-1">
                  <div className="truncate text-sm font-semibold text-[var(--nook-ink)]">
                    {spec.displayName}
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
                <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)]">
                  <SpecimenSvg
                    speciesId={selectedSpecimen.speciesId}
                    condensed={selectedSpecimen.isCondensed}
                    className="h-10 w-10"
                  />
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-[var(--nook-ink)]">
                    {selectedSpecimen.displayName}
                  </h4>
                  <p className="text-xs text-[var(--nook-ink-muted)]">
                    {selectedSpecimen.subtitle}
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
