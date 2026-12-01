"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useNook } from "@/context/NookProvider";
import {
  getLocalizedDailyPhrase,
  getLocalizedPlantFact,
  getLocalizedSpeciesCountLabel,
  getLocalizedSpeciesName,
  getLocalizedStageLabel,
  getLocalizedStageLabels,
} from "@/i18n/pt-garden";
import { useMessages } from "@/i18n/useMessages";
import {
  condenseGardenBlooms,
  getActiveGardenPlants,
  MAX_PLANT_STAGE,
  type CondensedSpecimen,
} from "@/lib/garden";
import { resolveEffectiveStudyDate } from "@/lib/fsrs";
import { SpecimenSvg, StageBotanicalSvg } from "@/components/garden/BotanicalSvg";

export default function GardenPage() {
  const { state, nowMs, langFilter, studiedLanguages } = useNook();
  const { t, locale } = useMessages();
  const [selectedSpeciesId, setSelectedSpeciesId] = useState<string | null>(null);
  const pushedSpecimenRef = useRef(false);

  const activePlants = getActiveGardenPlants(state.gardenActive, studiedLanguages);
  const visibleActivePlants =
    langFilter === "ALL"
      ? activePlants
      : activePlants.filter((p) => p.language === langFilter);
  const todayKey = resolveEffectiveStudyDate(state.dailyEffort, new Date(nowMs));
  const todayEffortPts =
    state.dailyEffort.studyDate === todayKey ? state.dailyEffort.effortPoints : 0;
  const dailyPhrase = getLocalizedDailyPhrase(todayEffortPts, locale);
  const stageLabels = getLocalizedStageLabels(locale);
  const specimens = condenseGardenBlooms(state.gardenBlooms, langFilter);

  useEffect(() => {
    const syncSpecimen = () => {
      const id = new URLSearchParams(window.location.search).get("specimen");
      setSelectedSpeciesId(id);
      if (!id) pushedSpecimenRef.current = false;
    };
    syncSpecimen();
    window.addEventListener("popstate", syncSpecimen);
    return () => window.removeEventListener("popstate", syncSpecimen);
  }, []);

  const openSpecimen = useCallback((spec: CondensedSpecimen) => {
    setSelectedSpeciesId(spec.speciesId);
    try {
      const url = new URL(window.location.href);
      url.searchParams.set("specimen", spec.speciesId);
      window.history.pushState(null, "", `${url.pathname}${url.search}`);
      pushedSpecimenRef.current = true;
    } catch {
      // Ignore history API errors
    }
  }, []);

  const closeSpecimen = useCallback(() => {
    try {
      const hasParam = new URLSearchParams(window.location.search).has("specimen");
      if (pushedSpecimenRef.current && hasParam) {
        pushedSpecimenRef.current = false;
        window.history.back();
        return;
      }
      if (hasParam) {
        const url = new URL(window.location.href);
        url.searchParams.delete("specimen");
        window.history.replaceState(null, "", `${url.pathname}${url.search}`);
      }
    } catch {
      // Ignore history API errors
    }
    pushedSpecimenRef.current = false;
    setSelectedSpeciesId(null);
  }, []);

  const selectedSpecimen = selectedSpeciesId
    ? specimens.find((s) => s.speciesId === selectedSpeciesId) ?? null
    : null;

  return (
    <div className="space-y-6">
      {/* Active Tending Plant(s) (gentle effort phrase only, 7-stage Seed -> Full Bloom) */}
      <section className="rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)] p-6">
        {visibleActivePlants.length === 1 ? (
          (() => {
            const plant = visibleActivePlants[0];
            const activeName = getLocalizedSpeciesName(plant.speciesId, locale, 1);
            const priorCount = state.gardenBlooms.filter((b) => b.speciesId === plant.speciesId).length;
            const activeFact = getLocalizedPlantFact(plant.speciesId, priorCount, locale);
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
                      {t.garden.tendingNow} · {dailyPhrase}
                    </div>
                    <div className="space-y-1">
                      <h2 className="text-base font-semibold text-[var(--nook-ink)]">
                        {activeName}
                      </h2>
                      <p className="max-w-md text-xs leading-relaxed text-[var(--nook-ink-muted)]">
                        <span className="font-medium text-[var(--nook-ink-subtle)]">
                          {t.garden.didYouKnow}
                        </span>{" "}
                        {activeFact}
                      </p>
                    </div>

                    {/* 7-stage Seed -> Full Bloom pips */}
                    <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1.5 pt-0.5 text-xs sm:justify-start">
                      {stageLabels.map((label, idx) => {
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
              </div>
            );
          })()
        ) : visibleActivePlants.length === 2 ? (
          <div className="space-y-4">
            <div className="text-xs font-medium text-[var(--nook-accent)]">
              {t.garden.tendingNow} · {dailyPhrase}
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {visibleActivePlants.map((plant) => {
                const name = getLocalizedSpeciesName(plant.speciesId, locale, 1);
                const priorCount = state.gardenBlooms.filter((b) => b.speciesId === plant.speciesId).length;
                const fact = getLocalizedPlantFact(plant.speciesId, priorCount, locale);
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
                            {name}
                          </h2>
                          <span className="shrink-0 rounded-md border border-[var(--nook-border)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--nook-ink-subtle)]">
                            {plant.language}
                          </span>
                        </div>
                        <p className="text-xs leading-relaxed text-[var(--nook-ink-muted)]">
                          <span className="font-medium text-[var(--nook-ink-subtle)]">
                            {t.garden.didYouKnow}
                          </span>{" "}
                          {fact}
                        </p>
                      </div>
                    </div>

                    {/* Independent per-plant stage pips */}
                    <div className="flex items-center justify-between gap-2 border-t border-[var(--nook-border)] pt-2.5 text-xs">
                      <span className="font-medium text-[var(--nook-ink)]">
                        {getLocalizedStageLabel(plant.stage, locale)}
                      </span>
                      <div className="flex items-center gap-1.5" aria-label={`${plant.language} stage ${plant.stage} of ${MAX_PLANT_STAGE}`}>
                        {stageLabels.map((label, idx) => {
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
            {activePlants
              .map((p) => `${getLocalizedSpeciesName(p.speciesId, locale, 1)} (${p.language})`)
              .join(locale === "pt" ? " e " : " and ")}{" "}
            · <span className="text-[var(--nook-ink)]">{dailyPhrase}</span>.
          </div>
        )}
      </section>

      {/* 4-Tier Condensing Botanical Collection */}
      <section className="space-y-3">
        <h3 className="text-sm font-semibold text-[var(--nook-ink)]">
          {t.garden.greenhouseTitle}
        </h3>

        {specimens.length === 0 ? (
          <div className="rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)] p-8 text-center text-xs text-[var(--nook-ink-muted)]">
            {t.garden.greenhouseEmpty}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {specimens.map((spec) => {
              const displayName = getLocalizedSpeciesName(spec.speciesId, locale, spec.tier);
              const countText = getLocalizedSpeciesCountLabel(spec.speciesId, spec.count, locale);
              return (
                <button
                  key={spec.speciesId}
                  type="button"
                  onClick={() => openSpecimen(spec)}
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
                        {displayName}
                      </div>
                      <span className="shrink-0 rounded-full border border-[var(--nook-border)] bg-[var(--nook-bg)] px-2 py-0.5 font-mono text-[11px] font-medium text-[var(--nook-ink-muted)]">
                        ×{spec.count}
                      </span>
                    </div>
                    <div className="text-xs text-[var(--nook-ink-muted)]">
                      {countText}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* Specimen History Modal */}
      {selectedSpecimen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
          onClick={closeSpecimen}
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
                    {getLocalizedSpeciesName(
                      selectedSpecimen.speciesId,
                      locale,
                      selectedSpecimen.tier
                    )}
                  </h4>
                  <p className="text-xs text-[var(--nook-ink-muted)]">
                    {locale === "pt"
                      ? `Nível ${selectedSpecimen.tier} de 4`
                      : `Tier ${selectedSpecimen.tier} of 4`}{" "}
                    ·{" "}
                    {getLocalizedSpeciesCountLabel(
                      selectedSpecimen.speciesId,
                      selectedSpecimen.count,
                      locale
                    )}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={closeSpecimen}
                className="rounded-lg px-2 py-1 text-xs text-[var(--nook-ink-muted)] hover:bg-[var(--nook-surface-2)] hover:text-[var(--nook-ink)]"
              >
                {t.common.close}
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
                    {new Date(ev.bloomedAt).toLocaleDateString(
                      locale === "pt" ? "pt-BR" : undefined,
                      {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      }
                    )}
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
