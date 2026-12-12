"use client";

import { useEffect, useMemo, useState } from "react";
import { useNook } from "@/context/NookProvider";
import { useMessages } from "@/i18n/useMessages";
import { SpecimenSvg } from "@/components/garden/BotanicalSvg";
import { getLocalizedSpeciesName } from "@/i18n/pt-garden";
import {
  getActiveGardenPlants,
  getStudiedLanguages,
  MAX_PLANT_STAGE,
  pickLanguageMatchedSeeds,
} from "@/lib/garden";
import type { BotanicalSpeciesId } from "@/types/nook";

export const OPEN_BLOOM_PICKER_EVENT = "nook:open-bloom-picker";

export function ActiveBloomModal() {
  const {
    state,
    units,
    hydrated,
    dayJustCompleted,
    dayCompleteVisible,
    pendingSpecialBlooms,
    dismissDayCompleteAndPlant,
  } = useNook();
  const { t, locale } = useMessages();
  const isPt = locale === "pt";

  const allStudiedLangs = useMemo(
    () => getStudiedLanguages(units, state.unitStates, "ALL"),
    [units, state.unitStates]
  );

  const bloomingPlants = useMemo(
    () =>
      getActiveGardenPlants(state.gardenActive, allStudiedLangs).filter(
        (p) => p.stage === MAX_PLANT_STAGE
      ),
    [state.gardenActive, allStudiedLangs]
  );

  const bloomSignature = bloomingPlants
    .map((p) => `${p.language}:${p.speciesId}`)
    .join("|");

  const [snoozedSignature, setSnoozedSignature] = useState<string | null>(null);
  const [pickedJp, setPickedJp] = useState<BotanicalSpeciesId | null>(null);
  const [pickedFr, setPickedFr] = useState<BotanicalSpeciesId | null>(null);

  const jpBloom = bloomingPlants.find((p) => p.language === "JP");
  const frBloom = bloomingPlants.find((p) => p.language === "FR");

  const jpChoices = useMemo<[BotanicalSpeciesId, BotanicalSpeciesId]>(
    () => pickLanguageMatchedSeeds("JP", jpBloom?.speciesId),
    [jpBloom?.speciesId]
  );
  const frChoices = useMemo<[BotanicalSpeciesId, BotanicalSpeciesId]>(
    () => pickLanguageMatchedSeeds("FR", frBloom?.speciesId),
    [frBloom?.speciesId]
  );

  useEffect(() => {
    const onOpen = () => {
      setSnoozedSignature(null);
      setPickedJp(null);
      setPickedFr(null);
    };
    window.addEventListener(OPEN_BLOOM_PICKER_EVENT, onOpen);
    return () => window.removeEventListener(OPEN_BLOOM_PICKER_EVENT, onOpen);
  }, []);

  const isVisible =
    hydrated &&
    !dayJustCompleted &&
    !dayCompleteVisible &&
    bloomingPlants.length > 0 &&
    pendingSpecialBlooms.length === 0 &&
    snoozedSignature !== bloomSignature;

  useEffect(() => {
    if (!isVisible) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        setSnoozedSignature(bloomSignature);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [bloomSignature, isVisible]);

  if (!isVisible) return null;

  const needsJpPick = Boolean(jpBloom);
  const needsFrPick = Boolean(frBloom);
  const canPlant = (!needsJpPick || pickedJp !== null) && (!needsFrPick || pickedFr !== null);

  const getName = (id: BotanicalSpeciesId) => getLocalizedSpeciesName(id, locale, 1);
  const joinWord = isPt ? " e " : " and ";
  const bloomNamesHeadline =
    bloomingPlants.length === 2
      ? `${getName(bloomingPlants[0].speciesId)}${joinWord}${getName(bloomingPlants[1].speciesId)}`
      : getName(bloomingPlants[0].speciesId);

  const handleConfirmPlant = () => {
    if (!canPlant) return;
    const first = pickedJp ?? pickedFr ?? undefined;
    const second = pickedJp && pickedFr ? pickedFr : undefined;
    setPickedJp(null);
    setPickedFr(null);
    setSnoozedSignature(null);
    dismissDayCompleteAndPlant(first, second);
  };

  const renderSeedRow = (
    label: string,
    choices: [BotanicalSpeciesId, BotanicalSpeciesId],
    selected: BotanicalSpeciesId | null,
    onSelect: (id: BotanicalSpeciesId) => void
  ) => (
    <div className="space-y-2 text-left">
      <div className="text-xs font-medium text-[var(--nook-ink-muted)]">{label}</div>
      <div className="grid grid-cols-2 gap-2.5">
        {choices.map((id) => {
          const active = selected === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onSelect(id)}
              className={`flex flex-col items-center gap-1 rounded-xl border p-2.5 text-center transition-colors ${
                active
                  ? "border-[var(--nook-accent)] bg-[var(--nook-accent-soft)] text-[var(--nook-accent)]"
                  : "border-[var(--nook-border)] bg-[var(--nook-bg)] text-[var(--nook-ink-muted)] hover:border-[var(--nook-border-strong)] hover:text-[var(--nook-ink)]"
              }`}
            >
              <SpecimenSvg speciesId={id} tier={1} className="h-10 w-10" />
              <span className="line-clamp-2 text-[11px] font-medium leading-tight">
                {getName(id)}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="active-bloom-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-[2px]"
      onClick={() => setSnoozedSignature(bloomSignature)}
    >
      <div
        className="w-full max-w-sm space-y-4 rounded-2xl border border-[var(--nook-accent-border)] bg-[var(--nook-surface)] p-5 text-center shadow-2xl sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="space-y-1">
          <div className="text-xs font-medium text-[var(--nook-accent)]">
            {t.study.celebration.fullBloom}
          </div>
          <h2
            id="active-bloom-title"
            className="text-base font-semibold text-[var(--nook-ink)] sm:text-lg"
          >
            {t.study.celebration.bloomedHeadline(bloomNamesHeadline)}
          </h2>
          <p className="text-xs leading-relaxed text-[var(--nook-ink-muted)]">
            {t.study.celebration.bloomSub}
          </p>
        </div>

        <div className="flex items-center justify-center gap-6">
          {bloomingPlants.map((plant) => (
            <div key={plant.language} className="flex flex-col items-center gap-1">
              <div className="flex h-20 w-20 items-center justify-center rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-bg)]">
                <SpecimenSvg speciesId={plant.speciesId} tier={1} className="h-16 w-16" />
              </div>
              <span className="text-xs font-medium text-[var(--nook-accent)]">
                {getName(plant.speciesId)}
              </span>
            </div>
          ))}
        </div>

        <div className="space-y-3 pt-1">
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
          <div className="flex items-center gap-2 pt-1">
            <button
              type="button"
              onClick={() => setSnoozedSignature(bloomSignature)}
              className="rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] px-3.5 py-2.5 text-xs font-medium text-[var(--nook-ink-muted)] transition-colors hover:border-[var(--nook-border-strong)] hover:text-[var(--nook-ink)]"
            >
              {isPt ? "Mais tarde" : "Later"}
            </button>
            <button
              type="button"
              disabled={!canPlant}
              onClick={handleConfirmPlant}
              className={`flex-1 rounded-xl py-2.5 text-xs font-semibold transition-opacity ${
                canPlant
                  ? "bg-[var(--nook-accent)] text-[var(--nook-accent-ink)] hover:opacity-90"
                  : "cursor-not-allowed border border-[var(--nook-border)] bg-[var(--nook-bg)] text-[var(--nook-ink-subtle)] opacity-60"
              }`}
            >
              {t.study.celebration.plant}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
