"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useNook } from "@/context/NookProvider";
import {
  getLocalizedPlantFact,
  getLocalizedSpeciesCountLabel,
  getLocalizedSpeciesName,
  getLocalizedStageLabel,
  getLocalizedStageLabels,
} from "@/i18n/pt-garden";
import { useMessages } from "@/i18n/useMessages";
import {
  condenseGardenBlooms,
  formatGrowWindow,
  formatPlantedSince,
  getActiveGardenPlants,
  MAX_PLANT_STAGE,
  type CondensedSpecimen,
} from "@/lib/garden";
import { SpecimenSvg, StageBotanicalSvg } from "@/components/garden/BotanicalSvg";
import { GardenCardStats } from "@/components/garden/GardenCardStats";
import { GardenRhythmCard } from "@/components/garden/GardenRhythmCard";
import { GardenWeekStrip } from "@/components/garden/GardenWeekStrip";
import { OrchardPotSvg, OrchardSpecimenSvg } from "@/components/garden/OrchardArt";
import {
  condenseOrchardHarvests,
  getEnabledOrchardLanguages,
  getOrchardCountLabel,
  getOrchardFact,
  getOrchardPlant,
  getOrchardSpeciesName,
  getOrchardStageLabel,
  MAX_ORCHARD_STAGE,
  ORCHARD_STAGE_EFFORT,
  ORCHARD_STAGE_LABELS_EN,
  ORCHARD_STAGE_LABELS_PT,
} from "@/lib/orchard";
import type { OrchardSpeciesId, UiLocale } from "@/types/nook";

function localizeBloomReason(reason: string, locale: UiLocale): string {
  if (locale !== "pt") return reason;
  if (reason === "Bloomed from daily study") return "Floriu com o estudo diário";
  if (reason === "Garden bloom") return "Floração do jardim";
  const graduatedMatch = /^Graduated (.+)$/.exec(reason);
  if (graduatedMatch) return `Lição concluída: ${graduatedMatch[1]}`;
  const masteredMatch = /^Mastered (.+)$/.exec(reason);
  if (masteredMatch) return `Lição dominada: ${masteredMatch[1]}`;
  const chatMilestoneMatch = /^Chat Milestone \((.+)\)$/.exec(reason);
  if (chatMilestoneMatch) return `15 conversas (${chatMilestoneMatch[1]})`;
  const essayMilestoneMatch = /^Essay Milestone \((.+)\)$/.exec(reason);
  if (essayMilestoneMatch) return `3 redações 80+ (${essayMilestoneMatch[1]})`;
  const chatMatch = /^Weekly Chat \((.+)\)$/.exec(reason);
  if (chatMatch) return `Fala (${chatMatch[1]})`;
  const essayMatch = /^Weekly Essay \((.+)\)$/.exec(reason);
  if (essayMatch) return `Redação (${essayMatch[1]})`;
  return reason;
}

export default function GardenPage() {
  const {
    state,
    hydrated,
    hasLocalCache,
    cloudSyncReady,
    langFilter,
    studiedLanguages,
    isAdmin,
    isBirthdayBoostActive,
    nowMs,
  } = useNook();
  const { t, locale } = useMessages();
  const [selectedSpeciesId, setSelectedSpeciesId] = useState<string | null>(null);
  const [selectedOrchardSpeciesId, setSelectedOrchardSpeciesId] =
    useState<OrchardSpeciesId | null>(null);
  const pushedSpecimenRef = useRef(false);

  const activePlants = getActiveGardenPlants(state.gardenActive, studiedLanguages);
  const visibleActivePlants =
    langFilter === "ALL"
      ? activePlants
      : activePlants.filter((p) => p.language === langFilter);
  const stageLabels = getLocalizedStageLabels(locale);
  const specimens = condenseGardenBlooms(state.gardenBlooms, langFilter);

  const orchardLanguages =
    langFilter === "ALL"
      ? getEnabledOrchardLanguages({
          koreaderSync: state.settings.koreaderSync,
          orchard: state.settings.orchard,
          isAdmin,
        })
      : [];
  const orchardSpecimens =
    isAdmin && langFilter === "ALL"
      ? condenseOrchardHarvests(state.settings.orchard?.harvests ?? [])
      : [];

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
  const selectedOrchardSpecimen = selectedOrchardSpeciesId
    ? orchardSpecimens.find((s) => s.speciesId === selectedOrchardSpeciesId) ?? null
    : null;

  useEffect(() => {
    if (!selectedSpecimen && !selectedOrchardSpecimen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        if (selectedOrchardSpecimen) {
          setSelectedOrchardSpeciesId(null);
        } else if (selectedSpecimen) {
          closeSpecimen();
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedSpecimen, selectedOrchardSpecimen, closeSpecimen]);

  if (!hydrated || (!hasLocalCache && !cloudSyncReady)) {
    return (
      <div className="space-y-6" aria-hidden="true">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="h-32 rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)]" />
          <div className="h-32 rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)]" />
        </div>
        <div className="h-28 rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)]" />
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="h-44 rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)]" />
          <div className="h-44 rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)]" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {isBirthdayBoostActive && (
        <div className="flex items-center gap-2.5 rounded-xl border border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)] px-3.5 py-2 text-xs text-[var(--nook-accent)]">
          <svg
            className="h-4 w-4 shrink-0"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <rect x="3" y="8" width="18" height="4" rx="1" />
            <path d="M12 8v13" />
            <path d="M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7" />
            <path d="M7.5 8a2.5 2.5 0 0 1 0-5C11 3 12 8 12 8s1-5 4.5-5a2.5 2.5 0 0 1 0 5" />
          </svg>
          <span>
            {locale === "pt"
              ? "Feliz aniversário! Progresso 2× no jardim hoje."
              : "Happy birthday! 2× garden boost today."}
          </span>
        </div>
      )}

      {/* Read-only auto-checking Garden Rhythm checklist */}
      <GardenRhythmCard />

      {/* 7-day Study Calendar preview strip */}
      <GardenWeekStrip />

      {/* Unlocked card lifecycle breakdown */}
      <GardenCardStats />

      {/* Active Tending Plant(s): Card Footnote layout */}
      <section className="space-y-3">
        <h2 className="text-sm font-semibold text-[var(--nook-ink)]">
          {t.garden.tendingNow}
        </h2>

        {visibleActivePlants.length > 0 ? (
          <div
            className={
              visibleActivePlants.length === 2
                ? "grid grid-cols-1 gap-3 sm:grid-cols-2"
                : "grid grid-cols-1 gap-3"
            }
          >
            {visibleActivePlants.map((plant) => {
              const name = getLocalizedSpeciesName(plant.speciesId, locale, 1);
              const priorCount = state.gardenBlooms.filter(
                (b) => b.speciesId === plant.speciesId
              ).length;
              const fact = getLocalizedPlantFact(plant.speciesId, priorCount, locale);
              const wateringNext =
                (plant.effortInStage ?? 0) > 0 && plant.stage < MAX_PLANT_STAGE;
              const stageName = getLocalizedStageLabel(plant.stage, locale);

              return (
                <div
                  key={plant.language}
                  className="flex flex-col justify-between gap-3.5 rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)] p-4 sm:p-5"
                >
                  <div className="space-y-3">
                    <div className="flex items-center gap-3.5">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center">
                        {plant.stage === MAX_PLANT_STAGE ? (
                          <SpecimenSvg
                            speciesId={plant.speciesId}
                            tier={1}
                            className="h-12 w-12"
                          />
                        ) : (
                          <StageBotanicalSvg stage={plant.stage} className="h-12 w-12" />
                        )}
                      </div>

                      <div className="min-w-0 flex-1 space-y-0.5">
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="truncate text-sm font-semibold text-[var(--nook-ink)]">
                            {name}
                          </h3>
                          {visibleActivePlants.length > 1 && (
                            <span className="shrink-0 font-mono text-xs text-[var(--nook-ink-subtle)]">
                              {plant.language}
                            </span>
                          )}
                        </div>
                        <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 text-xs text-[var(--nook-ink-muted)]">
                          <span>{stageName}</span>
                          {plant.plantedAt && (
                            <span className="text-[var(--nook-ink-subtle)]">
                              {formatPlantedSince(plant.plantedAt, new Date(nowMs), locale)}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Calm 6-segment growth bar (Sprout → Full Bloom; Seed starts at 0/6) */}
                    <div
                      className="flex items-center gap-1.5"
                      role="img"
                      aria-label={`${name}: ${stageName}`}
                    >
                      {stageLabels.slice(1).map((label, idx) => {
                        const step = idx + 1;
                        const reached = step <= plant.stage;
                        const growingNext = step === plant.stage + 1 && wateringNext;
                        return (
                          <span
                            key={label}
                            title={label}
                            className={`h-1.5 flex-1 rounded-full transition-colors ${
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

                    {plant.stage === MAX_PLANT_STAGE && (
                      <button
                        type="button"
                        onClick={() =>
                          window.dispatchEvent(new Event("nook:open-bloom-picker"))
                        }
                        className="w-full rounded-xl bg-[var(--nook-accent)] py-2 text-xs font-semibold text-[var(--nook-accent-ink)] transition-opacity hover:opacity-90"
                      >
                        {(state.settings.gardenWaitingQueue?.[plant.language]?.length ?? 0) > 0
                          ? locale === "pt"
                            ? "Colher e plantar próxima"
                            : "Harvest and plant next"
                          : locale === "pt"
                            ? "Colher e escolher nova semente"
                            : "Harvest and pick new seed"}
                      </button>
                    )}
                  </div>

                  {/* Card Footnote with bold Did you know? */}
                  <p className="border-t border-[var(--nook-border)] pt-3 text-xs leading-relaxed text-[var(--nook-ink-muted)]">
                    <span className="font-semibold text-[var(--nook-ink)]">
                      {t.garden.didYouKnow}
                    </span>{" "}
                    {fact}
                  </p>
                </div>
              );
            })}

            {visibleActivePlants.flatMap((plant) =>
              (state.settings.gardenWaitingQueue?.[plant.language] ?? []).map((waiting, wIdx) => {
                const wName = getLocalizedSpeciesName(waiting.speciesId, locale, 1);
                const wPriorCount = state.gardenBlooms.filter(
                  (b) => b.speciesId === waiting.speciesId
                ).length;
                const wFact = getLocalizedPlantFact(waiting.speciesId, wPriorCount, locale);
                return (
                  <div
                    key={`${plant.language}-waiting-${waiting.speciesId}-${wIdx}`}
                    className="flex flex-col justify-between gap-3.5 rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)] p-4 opacity-80 sm:p-5"
                  >
                    <div className="space-y-3">
                      <div className="flex items-center gap-3.5">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center">
                          <StageBotanicalSvg stage={0} className="h-12 w-12" />
                        </div>

                        <div className="min-w-0 flex-1 space-y-0.5">
                          <div className="flex items-center justify-between gap-2">
                            <h3 className="truncate text-sm font-semibold text-[var(--nook-ink)]">
                              {wName}
                            </h3>
                            <span className="shrink-0 font-mono text-xs text-[var(--nook-ink-subtle)]">
                              {plant.language}
                            </span>
                          </div>
                          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 text-xs text-[var(--nook-ink-muted)]">
                            <span>{locale === "pt" ? "Aguardando" : "Waiting"}</span>
                            {waiting.plantedAt && (
                              <span className="text-[var(--nook-ink-subtle)]">
                                {formatPlantedSince(waiting.plantedAt, new Date(nowMs), locale)}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      <div
                        className="flex items-center gap-1.5"
                        role="img"
                        aria-label={`${wName}: ${locale === "pt" ? "Aguardando" : "Waiting"}`}
                      >
                        {stageLabels.slice(1).map((label) => (
                          <span
                            key={label}
                            title={label}
                            className="h-1.5 flex-1 rounded-full border border-[var(--nook-border-strong)] bg-transparent"
                          />
                        ))}
                      </div>
                    </div>

                    <p className="border-t border-[var(--nook-border)] pt-3 text-xs leading-relaxed text-[var(--nook-ink-muted)]">
                      <span className="font-semibold text-[var(--nook-ink)]">
                        {t.garden.didYouKnow}
                      </span>{" "}
                      {wFact}
                    </p>
                  </div>
                );
              })
            )}
          </div>
        ) : (
          <div className="rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)] px-5 py-6 text-center text-xs text-[var(--nook-ink-muted)]">
            {activePlants
              .map((p) => `${getLocalizedSpeciesName(p.speciesId, locale, 1)} (${p.language})`)
              .join(locale === "pt" ? " e " : " and ")}
          </div>
        )}
        {/* Active PT & EN fruit pots on the Potting bench */}
        {orchardLanguages.length > 0 && (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {orchardLanguages.map((lang) => {
              const plant = getOrchardPlant(state.settings.orchard, lang);
              const name = getOrchardSpeciesName(plant.speciesId, locale, 1);
              const stageLabel = getOrchardStageLabel(plant.stage, locale);
              const fact = getOrchardFact(plant.speciesId, plant.stage, locale);
              const isReadyToHarvest = plant.stage >= MAX_ORCHARD_STAGE;
              const wateringNext = plant.effortInStage > 0 && !isReadyToHarvest;
              const orchardStageLabels =
                locale === "pt" ? ORCHARD_STAGE_LABELS_PT : ORCHARD_STAGE_LABELS_EN;

              return (
                <div
                  key={lang}
                  className="flex flex-col justify-between gap-3.5 rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)] p-4 sm:p-5"
                >
                  <div className="space-y-3">
                    <div className="flex items-center gap-3.5">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center">
                        <OrchardPotSvg
                          speciesId={plant.speciesId}
                          stage={plant.stage}
                          className="h-12 w-12"
                        />
                      </div>

                      <div className="min-w-0 flex-1 space-y-0.5">
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="truncate text-sm font-semibold text-[var(--nook-ink)]">
                            {name}
                          </h3>
                          <span className="shrink-0 font-mono text-xs text-[var(--nook-ink-subtle)]">
                            {lang}
                          </span>
                        </div>
                        <div className="flex items-baseline justify-between gap-2 text-xs text-[var(--nook-ink-muted)]">
                          <span>{stageLabel}</span>
                          <span className="font-mono text-[11px] tabular-nums text-[var(--nook-ink-subtle)]">
                            {isReadyToHarvest
                              ? locale === "pt"
                                ? "Pronto"
                                : "Ready"
                              : `${plant.effortInStage} / ${ORCHARD_STAGE_EFFORT}`}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Calm 4-step growth bar (Seed → Sprout → Flowering → Ripening → Harvest) */}
                    <div
                      className="flex items-center gap-1.5"
                      role="img"
                      aria-label={`${name}: ${stageLabel}`}
                    >
                      {orchardStageLabels.slice(1).map((label, idx) => {
                        const reached = idx < plant.stage;
                        const growingNext = idx === plant.stage && wateringNext;
                        return (
                          <span
                            key={label}
                            title={label}
                            className={`h-1.5 flex-1 rounded-full transition-colors ${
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

                    {isReadyToHarvest && (
                      <button
                        type="button"
                        onClick={() =>
                          window.dispatchEvent(new Event("nook:open-orchard-picker"))
                        }
                        className="w-full rounded-xl bg-[var(--nook-accent)] py-2 text-xs font-semibold text-[var(--nook-accent-ink)] transition-opacity hover:opacity-90"
                      >
                        {locale === "pt" ? "Colher e plantar próxima" : "Harvest and plant next"}
                      </button>
                    )}
                  </div>

                  <p className="border-t border-[var(--nook-border)] pt-3 text-xs leading-relaxed text-[var(--nook-ink-muted)]">
                    <span className="font-semibold text-[var(--nook-ink)]">
                      {t.garden.didYouKnow}
                    </span>{" "}
                    {fact}
                  </p>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Greenhouse — 4-Tier Condensing Botanical Collection (JP & FR flowers) */}
      {specimens.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-sm font-semibold text-[var(--nook-ink)]">
            {t.garden.greenhouseTitle}
          </h2>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {specimens.map((spec) => {
              const displayName = getLocalizedSpeciesName(spec.speciesId, locale, spec.tier);
              const countText = getLocalizedSpeciesCountLabel(spec.speciesId, spec.count, locale);
              const latestWithWindow =
                spec.history.find((ev) => Boolean(ev.plantedAt)) ?? spec.history[0];
              const latestDateText = latestWithWindow
                ? latestWithWindow.plantedAt
                  ? formatGrowWindow(
                      latestWithWindow.plantedAt,
                      latestWithWindow.bloomedAt,
                      locale
                    )
                  : new Date(latestWithWindow.bloomedAt).toLocaleDateString(
                      locale === "pt" ? "pt-BR" : "en-US",
                      {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      }
                    )
                : null;
              const hoverTooltip = latestDateText
                ? spec.count > 1
                  ? locale === "pt"
                    ? `Mais recente: ${latestDateText}, toque para ver todas as ${spec.count}`
                    : `Latest: ${latestDateText}, tap for all ${spec.count}`
                  : latestDateText
                : undefined;

              return (
                <div key={spec.speciesId} className="group relative">
                  {hoverTooltip && (
                    <div
                      role="tooltip"
                      className="pointer-events-none absolute -top-9 left-1/2 z-20 hidden -translate-x-1/2 whitespace-nowrap rounded-lg border border-[var(--nook-border-strong)] bg-[var(--nook-surface)] px-2.5 py-1 text-xs font-medium text-[var(--nook-ink)] opacity-0 shadow-md transition-opacity group-hover:opacity-100 group-focus-within:opacity-100 sm:block"
                    >
                      {hoverTooltip}
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={() => openSpecimen(spec)}
                    title={hoverTooltip}
                    className="flex w-full items-center gap-4 rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)] p-4 text-left transition-colors hover:border-[var(--nook-accent-border)] hover:bg-[var(--nook-surface-2)]/40"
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
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Orchard — 4-Tier Condensing Fruit Collection (PT & EN reading vocabulary) */}
      {orchardSpecimens.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-sm font-semibold text-[var(--nook-ink)]">
            {locale === "pt" ? "Pomar" : "Orchard"}
          </h2>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {orchardSpecimens.map((spec) => {
              const displayName = getOrchardSpeciesName(spec.speciesId, locale, spec.tier);
              const countText = getOrchardCountLabel(spec.speciesId, spec.count, locale);
              const latest = spec.history[0];
              const latestDateText = latest
                ? latest.plantedAt
                  ? formatGrowWindow(latest.plantedAt, latest.harvestedAt, locale)
                  : new Date(latest.harvestedAt).toLocaleDateString(
                      locale === "pt" ? "pt-BR" : "en-US",
                      {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      }
                    )
                : null;
              const hoverTooltip = latestDateText
                ? spec.count > 1
                  ? locale === "pt"
                    ? `Mais recente: ${latestDateText}, toque para ver todas as ${spec.count}`
                    : `Latest: ${latestDateText}, tap for all ${spec.count}`
                  : latestDateText
                : undefined;

              return (
                <div key={`orchard-${spec.speciesId}`} className="group relative">
                  {hoverTooltip && (
                    <div
                      role="tooltip"
                      className="pointer-events-none absolute -top-9 left-1/2 z-20 hidden -translate-x-1/2 whitespace-nowrap rounded-lg border border-[var(--nook-border-strong)] bg-[var(--nook-surface)] px-2.5 py-1 text-xs font-medium text-[var(--nook-ink)] opacity-0 shadow-md transition-opacity group-hover:opacity-100 group-focus-within:opacity-100 sm:block"
                    >
                      {hoverTooltip}
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={() => setSelectedOrchardSpeciesId(spec.speciesId)}
                    title={hoverTooltip}
                    className="flex w-full items-center gap-4 rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)] p-4 text-left transition-colors hover:border-[var(--nook-accent-border)] hover:bg-[var(--nook-surface-2)]/40"
                  >
                    <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)]">
                      <OrchardSpecimenSvg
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
                </div>
              );
            })}
          </div>
        </section>
      )}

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
                      : `Tier ${selectedSpecimen.tier} of 4`}
                    ,{" "}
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
                  <span className="font-medium text-[var(--nook-ink)]">
                    {localizeBloomReason(ev.reason, locale)}
                  </span>
                  <span className="shrink-0 text-[var(--nook-ink-subtle)]">
                    {ev.plantedAt
                      ? formatGrowWindow(ev.plantedAt, ev.bloomedAt, locale)
                      : new Date(ev.bloomedAt).toLocaleDateString(
                          locale === "pt" ? "pt-BR" : "en-US",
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

      {/* Orchard Specimen History Modal */}
      {selectedOrchardSpecimen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
          onClick={() => setSelectedOrchardSpeciesId(null)}
        >
          <div
            className="w-full max-w-md space-y-4 rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)] p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)]">
                  <OrchardSpecimenSvg
                    speciesId={selectedOrchardSpecimen.speciesId}
                    tier={selectedOrchardSpecimen.tier}
                    className="h-10 w-10"
                  />
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-[var(--nook-ink)]">
                    {getOrchardSpeciesName(
                      selectedOrchardSpecimen.speciesId,
                      locale,
                      selectedOrchardSpecimen.tier
                    )}
                  </h4>
                  <p className="text-xs text-[var(--nook-ink-muted)]">
                    {locale === "pt"
                      ? `Nível ${selectedOrchardSpecimen.tier} de 4`
                      : `Tier ${selectedOrchardSpecimen.tier} of 4`}
                    ,{" "}
                    {getOrchardCountLabel(
                      selectedOrchardSpecimen.speciesId,
                      selectedOrchardSpecimen.count,
                      locale
                    )}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrchardSpeciesId(null)}
                aria-label={t.common.close}
                className="rounded-lg border border-[var(--nook-border)] px-2.5 py-1 text-xs text-[var(--nook-ink-muted)] hover:text-[var(--nook-ink)]"
              >
                {t.common.close}
              </button>
            </div>

            <div className="max-h-64 divide-y divide-[var(--nook-border)] overflow-y-auto rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)]">
              {selectedOrchardSpecimen.history.map((ev) => (
                <div
                  key={ev.id}
                  className="flex items-center justify-between gap-3 px-4 py-3 text-xs"
                >
                  <span className="font-medium text-[var(--nook-ink)]">
                    {locale === "pt"
                      ? `Colhido (${ev.language})`
                      : `Harvested (${ev.language})`}
                  </span>
                  <span className="shrink-0 text-[var(--nook-ink-subtle)]">
                    {ev.plantedAt
                      ? formatGrowWindow(ev.plantedAt, ev.harvestedAt, locale)
                      : new Date(ev.harvestedAt).toLocaleDateString(
                          locale === "pt" ? "pt-BR" : "en-US",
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
