"use client";

import { useMemo, useState, type ReactNode } from "react";
import type { DailyPlantGrowths } from "@/context/NookProvider";
import {
  getLocalizedSpeciesName,
  getLocalizedStageLabel,
  getPtSpeciesGender,
} from "@/i18n/pt-garden";
import { useMessages } from "@/i18n/useMessages";
import {
  clampPlantStage,
  getActiveGardenPlants,
  isSeedPlantedOnStudyDate,
  MAX_PLANT_STAGE,
  pickStableSeedsForBloom,
} from "@/lib/garden";
import { SpecimenSvg, StageBotanicalSvg } from "@/components/garden/BotanicalSvg";
import type {
  BotanicalSpeciesId,
  GardenActiveState,
  GardenBloomEvent,
  Language,
  UserSettings,
} from "@/types/nook";

interface DayCompleteCardProps {
  gardenActive: GardenActiveState;
  gardenWaitingQueue?: UserSettings["gardenWaitingQueue"];
  gardenBlooms?: readonly GardenBloomEvent[];
  studiedLanguages: Language[];
  todayPlantGrowths?: DailyPlantGrowths;
  studyDate?: string;
  nowMs?: number;
  onSelectNextSeed: (
    choice?: BotanicalSpeciesId,
    secondaryChoice?: BotanicalSpeciesId
  ) => void;
  canStartTomorrow?: boolean;
  onStartTomorrow?: () => void;
  canUndo?: boolean;
  onUndo?: () => void;
  syncWarning?: ReactNode;
}

export function DayCompleteCard({
  gardenActive,
  gardenWaitingQueue,
  gardenBlooms,
  studiedLanguages,
  todayPlantGrowths,
  studyDate,
  nowMs,
  onSelectNextSeed,
  canStartTomorrow,
  onStartTomorrow,
  canUndo = false,
  onUndo,
  syncWarning,
}: DayCompleteCardProps) {
  const { t, locale } = useMessages();
  const activePlants = useMemo(
    () => getActiveGardenPlants(gardenActive, studiedLanguages),
    [gardenActive, studiedLanguages]
  );
  const bloomingPlants = activePlants.filter((p) => p.stage === MAX_PLANT_STAGE);
  const grewNonBloomPlants = activePlants.filter((p) => {
    const g = todayPlantGrowths?.[p.language];
    return (
      p.stage < MAX_PLANT_STAGE &&
      typeof g?.fromStage === "number" &&
      Number.isFinite(g.fromStage) &&
      clampPlantStage(g.fromStage) < p.stage
    );
  });
  const grewLangs = new Set<Language>(grewNonBloomPlants.map((p) => p.language));
  const nowDate = useMemo(
    () => (typeof nowMs === "number" ? new Date(nowMs) : new Date()),
    [nowMs]
  );
  const plantedTodayPlants = activePlants.filter(
    (p) =>
      p.stage === 0 &&
      !grewLangs.has(p.language) &&
      Boolean(studyDate) &&
      isSeedPlantedOnStudyDate({
        plant: p,
        studyDate: studyDate!,
        now: nowDate,
        gardenBlooms,
      })
  );
  const plantedTodayLangs = new Set<Language>(plantedTodayPlants.map((p) => p.language));

  const isBloomDay = bloomingPlants.length > 0;
  const isDualBloom = bloomingPlants.length === 2;
  const isBloomAndOtherGrew = bloomingPlants.length === 1 && grewNonBloomPlants.length === 1;
  const bothGrew = !isBloomDay && activePlants.length === 2 && grewNonBloomPlants.length === 2;
  const isGrewAndPlanted =
    !isBloomDay && grewNonBloomPlants.length === 1 && plantedTodayPlants.length === 1;
  const bothPlanted =
    !isBloomDay && activePlants.length === 2 && plantedTodayPlants.length === 2;
  const onePlanted =
    !isBloomDay && grewNonBloomPlants.length === 0 && plantedTodayPlants.length === 1;
  const oneGrew = !isBloomDay && grewNonBloomPlants.length === 1 && !isGrewAndPlanted;

  const jpBloom = bloomingPlants.find((p) => p.language === "JP") ?? null;
  const frBloom = bloomingPlants.find((p) => p.language === "FR") ?? null;
  const jpWaiting = gardenWaitingQueue?.JP?.[0] ?? null;
  const frWaiting = gardenWaitingQueue?.FR?.[0] ?? null;

  const jpPlant = activePlants.find((p) => p.language === "JP");
  const frPlant = activePlants.find((p) => p.language === "FR");

  const jpChoices = useMemo<[BotanicalSpeciesId, BotanicalSpeciesId]>(
    () => pickStableSeedsForBloom("JP", jpPlant, gardenBlooms?.length ?? 0),
    [jpPlant, gardenBlooms?.length]
  );
  const frChoices = useMemo<[BotanicalSpeciesId, BotanicalSpeciesId]>(
    () => pickStableSeedsForBloom("FR", frPlant, gardenBlooms?.length ?? 0),
    [frPlant, gardenBlooms?.length]
  );
  const [pickedJp, setPickedJp] = useState<BotanicalSpeciesId | null>(null);
  const [pickedFr, setPickedFr] = useState<BotanicalSpeciesId | null>(null);

  const singleBloomingPlant = bloomingPlants[0] ?? activePlants[0];
  const needsJpPick = Boolean(jpBloom) && !jpWaiting;
  const needsFrPick = Boolean(frBloom) && !frWaiting;
  const selectedJp = needsJpPick && pickedJp && jpChoices.includes(pickedJp) ? pickedJp : null;
  const selectedFr = needsFrPick && pickedFr && frChoices.includes(pickedFr) ? pickedFr : null;
  const canPlant =
    (!needsJpPick || selectedJp !== null) && (!needsFrPick || selectedFr !== null);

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
  const singlePlantedPlant = plantedTodayPlants[0] ?? null;
  const steadyPlantedCompanion =
    onePlanted && activePlants.length === 2
      ? activePlants.find((p) => !plantedTodayLangs.has(p.language)) ?? null
      : null;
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
        : isGrewAndPlanted && singleGrewPlant && singlePlantedPlant
          ? t.study.celebration.grewAndPlantedHeadline(
              getName(singleGrewPlant.speciesId),
              getName(singlePlantedPlant.speciesId),
              getPtSpeciesGender(singlePlantedPlant.speciesId)
            )
          : bothPlanted
            ? t.study.celebration.bothPlantedToday(
                bothActiveNames,
                plantedTodayPlants.some((p) => getPtSpeciesGender(p.speciesId) === "m")
              )
            : onePlanted && singlePlantedPlant
              ? t.study.celebration.onePlantedToday(
                  getName(singlePlantedPlant.speciesId),
                  getPtSpeciesGender(singlePlantedPlant.speciesId)
                )
              : oneGrew && singleGrewPlant
                ? activePlants.length === 2
                  ? t.study.celebration.oneGrewToday(getName(singleGrewPlant.speciesId))
                  : t.study.celebration.reachedStage(
                      getName(singleGrewPlant.speciesId),
                      getLocalizedStageLabel(singleGrewPlant.stage, locale)
                    )
                : t.study.celebration.tendedToday;

  const pickCount = Number(needsJpPick) + Number(needsFrPick);
  const subtitle = isBloomDay
    ? pickCount === 2
      ? t.study.celebration.dualBloomSub
      : steadyCompanionPlant
        ? t.study.celebration.bloomSteadySub(
            getName(steadyCompanionPlant.speciesId),
            bloomNamesHeadline
          )
        : pickCount === 1
          ? t.study.celebration.bloomSub
          : locale === "pt"
            ? isDualBloom
              ? "Já na sua estufa. Suas próximas plantas da Bancada estão prontas para plantar."
              : "Já na sua estufa. Sua próxima planta da Bancada está pronta para plantar."
            : isDualBloom
              ? "Added to your greenhouse. Your next plants on the Potting Bench are ready to plant."
              : "Added to your greenhouse. Your next plant on the Potting Bench is ready to plant."
    : bothGrew
      ? t.study.celebration.bothGrewSub
      : isGrewAndPlanted && singleGrewPlant
        ? t.study.celebration.grewAndPlantedSub(getName(singleGrewPlant.speciesId))
        : bothPlanted
          ? t.study.celebration.bothPlantedSub
          : onePlanted
            ? steadyPlantedCompanion
              ? t.study.celebration.onePlantedWithSteadySub(
                  getName(steadyPlantedCompanion.speciesId)
                )
              : t.study.celebration.onePlantedSingleSub
            : oneGrew && singleGrewPlant
              ? t.study.celebration.oneGrewSub(getName(singleGrewPlant.speciesId))
              : activePlants.length === 2
                ? t.study.celebration.dayCompleteSub
                : t.study.celebration.dayCompleteSingleSub;

  const handleConfirmPlant = () => {
    if (!canPlant) return;
    const jpTarget = jpBloom ? (selectedJp ?? jpWaiting?.speciesId ?? null) : null;
    const frTarget = frBloom ? (selectedFr ?? frWaiting?.speciesId ?? null) : null;
    const first = jpTarget ?? frTarget ?? undefined;
    const second = jpTarget && frTarget ? frTarget : undefined;
    onSelectNextSeed(first, second);
    setPickedJp(null);
    setPickedFr(null);
  };

  const renderWaitingRow = (label: string, speciesId: BotanicalSpeciesId) => (
    <div className="space-y-1.5 text-left">
      <div className="text-[11px] font-medium text-[var(--nook-ink-muted)]">{label}</div>
      <div className="flex items-center gap-3 rounded-xl border border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)] px-3 py-2 text-left">
        <SpecimenSvg speciesId={speciesId} tier={1} className="h-9 w-9 shrink-0" />
        <div className="min-w-0">
          <div className="truncate text-xs font-semibold text-[var(--nook-accent)]">
            {getName(speciesId)}
          </div>
          <div className="text-[11px] text-[var(--nook-ink-muted)]">
            {locale === "pt"
              ? "Vai ser plantada automaticamente da Bancada."
              : "Will be planted automatically from the Potting Bench."}
          </div>
        </div>
      </div>
    </div>
  );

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
              aria-pressed={isSelected}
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
      <div
        className={`flex flex-wrap items-center gap-2 text-xs ${
          syncWarning ? "justify-between" : "justify-end"
        }`}
      >
        {syncWarning}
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

      <div
        className={
          displayedPlants.length === 2
            ? "mx-auto grid max-w-xs grid-cols-2 gap-4 pt-0.5"
            : "flex justify-center pt-0.5"
        }
      >
        {displayedPlants.map((plant) => {
          const isBloomedPlant = plant.stage === MAX_PLANT_STAGE;
          const growth = todayPlantGrowths?.[plant.language];
          const fromStage =
            typeof growth?.fromStage === "number" && Number.isFinite(growth.fromStage)
              ? clampPlantStage(growth.fromStage)
              : null;
          const didGrow = !isBloomedPlant && fromStage !== null && fromStage < plant.stage;
          const isPlantedToday = !isBloomedPlant && !didGrow && plantedTodayLangs.has(plant.language);
          const speciesName = getName(plant.speciesId);
          const statusLabel = isBloomedPlant
            ? t.study.celebration.fullBloom
            : didGrow && fromStage !== null
              ? `${getLocalizedStageLabel(fromStage, locale)} → ${getLocalizedStageLabel(plant.stage, locale)}`
              : isPlantedToday
                ? t.study.celebration.plantedToday(getPtSpeciesGender(plant.speciesId))
                : getLocalizedStageLabel(plant.stage, locale);
          const isHighlighted = isBloomedPlant || didGrow || isPlantedToday;

          return (
            <div
              key={plant.language}
              className="flex min-w-0 flex-col items-center gap-1"
            >
              <div className="flex h-24 w-24 items-center justify-center">
                {isBloomedPlant ? (
                  <SpecimenSvg speciesId={plant.speciesId} tier={1} className="h-24 w-24" />
                ) : (
                  <StageBotanicalSvg
                    stage={plant.stage}
                    freshlyPlanted={isPlantedToday}
                    className="h-24 w-24"
                  />
                )}
              </div>
              <div className="min-w-0 max-w-full space-y-0.5">
                <div className="truncate text-xs font-medium text-[var(--nook-ink)]">
                  {speciesName}
                </div>
                <div
                  className={`text-xs ${
                    isHighlighted
                      ? "font-medium text-[var(--nook-accent)]"
                      : "text-[var(--nook-ink-muted)]"
                  }`}
                >
                  {statusLabel}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {isBloomDay ? (
        <div className="mx-auto max-w-sm space-y-3 pt-1">
          {Boolean(jpBloom) &&
            (jpWaiting
              ? renderWaitingRow(
                  locale === "pt"
                    ? "Próxima da Bancada (Japonês)"
                    : "Next from Potting Bench (Japanese)",
                  jpWaiting.speciesId
                )
              : renderSeedRow(
                  t.study.celebration.nextJpSeed,
                  jpChoices,
                  selectedJp,
                  setPickedJp
                ))}
          {Boolean(frBloom) &&
            (frWaiting
              ? renderWaitingRow(
                  locale === "pt"
                    ? "Próxima da Bancada (Francês)"
                    : "Next from Potting Bench (French)",
                  frWaiting.speciesId
                )
              : renderSeedRow(
                  t.study.celebration.nextFrSeed,
                  frChoices,
                  selectedFr,
                  setPickedFr
                ))}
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
      ) : canStartTomorrow && onStartTomorrow ? (
        <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
          <button
            type="button"
            onClick={onStartTomorrow}
            className="inline-flex items-center rounded-xl bg-[var(--nook-accent)] px-4 py-2 text-xs font-semibold text-[var(--nook-accent-ink)] transition-opacity hover:opacity-90"
          >
            {locale === "pt" ? "Começar amanhã" : "Start tomorrow early"}
          </button>
        </div>
      ) : null}
      </div>
      {canUndo && onUndo && (
        <div className="flex items-center pt-0.5">
          <button
            type="button"
            onClick={onUndo}
            aria-label={t.common.undo}
            title={`${t.common.undo} (Z)`}
            className="inline-flex items-center justify-center rounded-lg p-2 -ml-1 text-[var(--nook-ink-subtle)] transition-colors hover:bg-[var(--nook-surface)] hover:text-[var(--nook-ink-muted)]"
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M9 14 4 9l5-5" />
              <path d="M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5a5.5 5.5 0 0 1-5.5 5.5H11" />
            </svg>
          </button>
        </div>
      )}
    </section>
  );
}
