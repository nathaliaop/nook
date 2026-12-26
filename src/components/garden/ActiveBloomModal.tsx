"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useNook } from "@/context/NookProvider";
import { useMessages } from "@/i18n/useMessages";
import { SpecimenSvg, StageBotanicalSvg } from "@/components/garden/BotanicalSvg";
import { OrchardPotSvg, OrchardSpecimenSvg } from "@/components/garden/OrchardArt";
import { getLocalizedSpeciesName } from "@/i18n/pt-garden";
import {
  buildGardenModalSignature,
  getActiveGardenPlants,
  MAX_PLANT_STAGE,
  pickStableSeedsForBloom,
  readDismissedGardenModalSignature,
  resolveGardenModalVisibility,
  writeDismissedGardenModalSignature,
} from "@/lib/garden";
import {
  getEnabledOrchardLanguages,
  getOrchardPlant,
  getOrchardSpeciesByLanguage,
  getOrchardSpeciesName,
  MAX_ORCHARD_STAGE,
} from "@/lib/orchard";
import type { BotanicalSpeciesId, OrchardSpeciesId } from "@/types/nook";

export interface ActiveBloomModalProps {
  snoozedSignature?: string | null;
  onSnoozeSignature?: (sig: string | null) => void;
  snoozedOrchardSignature?: string | null;
  onSnoozeOrchardSignature?: (sig: string | null) => void;
}

export function ActiveBloomModal(props: ActiveBloomModalProps = {}) {
  const { cloudUser } = useNook();
  return <ActiveBloomModalInner key={cloudUser?.id ?? "local"} {...props} />;
}

function ActiveBloomModalInner({
  snoozedSignature: controlledSnoozedSignature,
  onSnoozeSignature,
  snoozedOrchardSignature: controlledSnoozedOrchardSignature,
  onSnoozeOrchardSignature,
}: ActiveBloomModalProps) {
  const {
    state,
    studiedLanguages,
    langFilter,
    hydrated,
    isAdmin,
    cloudUser,
    dayCompleteVisible,
    pendingSpecialBlooms,
    dismissDayCompleteAndPlant,
    harvestOrchardFruit,
  } = useNook();
  const { t, locale } = useMessages();
  const isPt = locale === "pt";
  const userScope = cloudUser?.id ?? "local";

  const activePlants = useMemo(
    () => getActiveGardenPlants(state.gardenActive, studiedLanguages),
    [state.gardenActive, studiedLanguages]
  );

  const bloomingPlants = useMemo(
    () => activePlants.filter((p) => p.stage === MAX_PLANT_STAGE),
    [activePlants]
  );

  const readyOrchardPlants = useMemo(() => {
    if (langFilter !== "ALL") return [];
    const langs = getEnabledOrchardLanguages({
      isAdmin,
      koreaderSync: state.settings.koreaderSync,
      orchard: state.settings.orchard,
    });
    return langs
      .map((lang) => getOrchardPlant(state.settings.orchard, lang))
      .filter((p) => p.stage >= MAX_ORCHARD_STAGE);
  }, [isAdmin, langFilter, state.settings.koreaderSync, state.settings.orchard]);

  const bloomSignature = buildGardenModalSignature(bloomingPlants);
  const orchardSignature = buildGardenModalSignature(readyOrchardPlants);

  const [localSnoozedSignature, setLocalSnoozedSignatureState] = useState<string | null>(() =>
    readDismissedGardenModalSignature("bloom", userScope)
  );
  const [localSnoozedOrchardSignature, setLocalSnoozedOrchardSignatureState] = useState<
    string | null
  >(() => readDismissedGardenModalSignature("orchard", userScope));

  const setLocalSnoozedSignature = useCallback(
    (sig: string | null) => {
      setLocalSnoozedSignatureState(sig);
      writeDismissedGardenModalSignature("bloom", userScope, sig);
    },
    [userScope]
  );
  const setLocalSnoozedOrchardSignature = useCallback(
    (sig: string | null) => {
      setLocalSnoozedOrchardSignatureState(sig);
      writeDismissedGardenModalSignature("orchard", userScope, sig);
    },
    [userScope]
  );

  const snoozedSignature = onSnoozeSignature
    ? (controlledSnoozedSignature ?? null)
    : localSnoozedSignature;
  const setSnoozedSignature = onSnoozeSignature ?? setLocalSnoozedSignature;
  const snoozedOrchardSignature = onSnoozeOrchardSignature
    ? (controlledSnoozedOrchardSignature ?? null)
    : localSnoozedOrchardSignature;
  const setSnoozedOrchardSignature =
    onSnoozeOrchardSignature ?? setLocalSnoozedOrchardSignature;
  const [pickedJp, setPickedJp] = useState<BotanicalSpeciesId | null>(null);
  const [pickedFr, setPickedFr] = useState<BotanicalSpeciesId | null>(null);
  const [pickedPtFruit, setPickedPtFruit] = useState<OrchardSpeciesId | null>(null);
  const [pickedEnFruit, setPickedEnFruit] = useState<OrchardSpeciesId | null>(null);

  const jpBloom = bloomingPlants.find((p) => p.language === "JP");
  const frBloom = bloomingPlants.find((p) => p.language === "FR");

  const jpChoices = useMemo<[BotanicalSpeciesId, BotanicalSpeciesId]>(
    () => pickStableSeedsForBloom("JP", jpBloom, state.gardenBlooms.length),
    [jpBloom, state.gardenBlooms.length]
  );
  const frChoices = useMemo<[BotanicalSpeciesId, BotanicalSpeciesId]>(
    () => pickStableSeedsForBloom("FR", frBloom, state.gardenBlooms.length),
    [frBloom, state.gardenBlooms.length]
  );

  const { isGardenVisible, isOrchardVisible } = resolveGardenModalVisibility({
    hydrated,
    dayCompleteVisible,
    hasPendingSpecialBlooms: pendingSpecialBlooms.length > 0,
    bloomingPlantsCount: bloomingPlants.length,
    bloomSignature,
    snoozedSignature,
    readyOrchardPlantsCount: readyOrchardPlants.length,
    orchardSignature,
    snoozedOrchardSignature,
    pendingWeeklyBoostLanguage: null,
    activePlants,
  });

  useEffect(() => {
    if (onSnoozeSignature && onSnoozeOrchardSignature) return;
    const onOpenPicker = () => setSnoozedSignature(null);
    const onOpenOrchardPicker = () => setSnoozedOrchardSignature(null);
    window.addEventListener("nook:open-bloom-picker", onOpenPicker);
    window.addEventListener("nook:open-orchard-picker", onOpenOrchardPicker);
    return () => {
      window.removeEventListener("nook:open-bloom-picker", onOpenPicker);
      window.removeEventListener("nook:open-orchard-picker", onOpenOrchardPicker);
    };
  }, [
    onSnoozeOrchardSignature,
    onSnoozeSignature,
    setSnoozedOrchardSignature,
    setSnoozedSignature,
  ]);

  const [unfoldedSignature, setUnfoldedSignature] = useState<string | null>(null);
  const [bloomReplayCount, setBloomReplayCount] = useState(0);
  const bloomUnfolded = isGardenVisible && unfoldedSignature === bloomSignature;

  useEffect(() => {
    if (!isGardenVisible) return;
    const prefersReducedMotion =
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // Hold the Opening bud long enough to register before Full Bloom unfolds.
    const timer = window.setTimeout(
      () => setUnfoldedSignature(bloomSignature),
      prefersReducedMotion ? 0 : 1800
    );
    return () => window.clearTimeout(timer);
  }, [isGardenVisible, bloomSignature, bloomReplayCount]);

  const replayBloom = () => {
    setUnfoldedSignature(null);
    setBloomReplayCount((n) => n + 1);
  };

  useEffect(() => {
    if (!isGardenVisible && !isOrchardVisible) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        if (isGardenVisible) {
          setSnoozedSignature(bloomSignature);
        } else if (isOrchardVisible) {
          setSnoozedOrchardSignature(orchardSignature);
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    bloomSignature,
    orchardSignature,
    isGardenVisible,
    isOrchardVisible,
    setSnoozedOrchardSignature,
    setSnoozedSignature,
  ]);

  if (!isGardenVisible && !isOrchardVisible) return null;

  if (isOrchardVisible) {
    const ptFruit = readyOrchardPlants.find((p) => p.language === "PT");
    const enFruit = readyOrchardPlants.find((p) => p.language === "EN");
    const ptChoices = getOrchardSpeciesByLanguage("PT");
    const enChoices = getOrchardSpeciesByLanguage("EN");
    const selectedPt =
      ptFruit && pickedPtFruit && ptChoices.some((s) => s.id === pickedPtFruit)
        ? pickedPtFruit
        : null;
    const selectedEn =
      enFruit && pickedEnFruit && enChoices.some((s) => s.id === pickedEnFruit)
        ? pickedEnFruit
        : null;
    const canPlantFruits =
      (!ptFruit || selectedPt !== null) && (!enFruit || selectedEn !== null);

    const getFruitName = (id: OrchardSpeciesId) => getOrchardSpeciesName(id, locale, 1);
    const joinWord = isPt ? " e " : " and ";
    const fruitHeadlineNames =
      readyOrchardPlants.length === 2
        ? `${getFruitName(readyOrchardPlants[0].speciesId)}${joinWord}${getFruitName(readyOrchardPlants[1].speciesId)}`
        : getFruitName(readyOrchardPlants[0].speciesId);

    const handleConfirmOrchardPlant = () => {
      if (!canPlantFruits) return;
      if (ptFruit && selectedPt) {
        harvestOrchardFruit("PT", selectedPt);
      }
      if (enFruit && selectedEn) {
        harvestOrchardFruit("EN", selectedEn);
      }
      setPickedPtFruit(null);
      setPickedEnFruit(null);
      setSnoozedOrchardSignature(null);
    };

    const harvestCounts = new Map<OrchardSpeciesId, number>();
    for (const h of state.settings.orchard?.harvests ?? []) {
      harvestCounts.set(h.speciesId, (harvestCounts.get(h.speciesId) ?? 0) + 1);
    }
    for (const ready of readyOrchardPlants) {
      harvestCounts.set(ready.speciesId, (harvestCounts.get(ready.speciesId) ?? 0) + 1);
    }

    const renderFruitRow = (
      label: string,
      choices: ReturnType<typeof getOrchardSpeciesByLanguage>,
      selected: OrchardSpeciesId | null,
      onSelect: (id: OrchardSpeciesId) => void
    ) => (
      <div className="space-y-2 text-left">
        <div className="text-xs font-medium text-[var(--nook-ink-muted)]">{label}</div>
        <div className="grid grid-cols-2 gap-2.5">
          {choices.map((species) => {
            const active = selected === species.id;
            const count = harvestCounts.get(species.id) ?? 0;
            return (
              <button
                key={species.id}
                type="button"
                onClick={() => onSelect(species.id)}
                className={`relative flex flex-col items-center gap-1 rounded-xl border p-2.5 text-center transition-colors ${
                  active
                    ? "border-[var(--nook-accent)] bg-[var(--nook-accent-soft)] text-[var(--nook-accent)]"
                    : "border-[var(--nook-border)] bg-[var(--nook-bg)] text-[var(--nook-ink-muted)] hover:border-[var(--nook-border-strong)] hover:text-[var(--nook-ink)]"
                }`}
              >
                <span
                  className={`absolute right-1.5 top-1.5 rounded-md px-1.5 py-0.5 text-[10px] font-medium leading-none ${
                    count === 0
                      ? "bg-[var(--nook-accent-soft)] text-[var(--nook-accent)]"
                      : active
                        ? "bg-[var(--nook-accent)]/15 text-[var(--nook-accent)]"
                        : "bg-[var(--nook-surface-2)] text-[var(--nook-ink-muted)]"
                  }`}
                >
                  {count === 0 ? (isPt ? "Novo" : "New") : `×${count}`}
                </span>
                <OrchardPotSvg speciesId={species.id} stage={4} className="h-10 w-10" />
                <span className="line-clamp-2 text-[11px] font-medium leading-tight">
                  {getFruitName(species.id)}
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
        aria-labelledby="orchard-harvest-title"
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-[2px]"
        onClick={() => setSnoozedOrchardSignature(orchardSignature)}
      >
        <div
          className="max-h-[calc(100dvh-2rem)] w-full max-w-sm space-y-4 overflow-y-auto rounded-2xl border border-[var(--nook-accent-border)] bg-[var(--nook-surface)] p-5 text-center shadow-2xl sm:p-6"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="space-y-1">
            <div className="text-xs font-medium text-[var(--nook-accent)]">
              {isPt ? "Colheita" : "Harvest"}
            </div>
            {(() => {
              const isDual = readyOrchardPlants.length === 2;
              const hasMasculine = readyOrchardPlants.some(
                (p) => p.speciesId === "maracuja" || p.speciesId === "caju" || p.speciesId === "strawberry"
              );
              const ptReady = isDual
                ? hasMasculine
                  ? "prontos"
                  : "prontas"
                : hasMasculine
                  ? "pronto"
                  : "pronta";
              const ptAdded = isDual
                ? hasMasculine
                  ? "Adicionados"
                  : "Adicionadas"
                : hasMasculine
                  ? "Adicionado"
                  : "Adicionada";
              return (
                <>
                  <h2
                    id="orchard-harvest-title"
                    className="text-base font-semibold text-[var(--nook-ink)] sm:text-lg"
                  >
                    {isPt
                      ? `${fruitHeadlineNames} ${ptReady} para colher`
                      : `Your ${fruitHeadlineNames} ${isDual ? "are" : "is"} ready to harvest`}
                  </h2>
                  <p className="text-xs leading-relaxed text-[var(--nook-ink-muted)]">
                    {isPt
                      ? `${ptAdded} ao seu pomar. Escolha ${isDual ? "as próximas frutas" : "a próxima fruta"} para plantar.`
                      : `Added to your orchard. Pick ${isDual ? "fresh fruits" : "a fresh fruit"} to plant next.`}
                  </p>
                </>
              );
            })()}
          </div>

          <div className="flex items-center justify-center gap-6">
            {readyOrchardPlants.map((plant) => (
              <div key={plant.language} className="flex flex-col items-center gap-1">
                <div className="flex h-20 w-20 items-center justify-center rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-bg)]">
                  <OrchardSpecimenSvg
                    speciesId={plant.speciesId}
                    tier={1}
                    className="h-16 w-16"
                  />
                </div>
                <span className="text-xs font-medium text-[var(--nook-accent)]">
                  {getFruitName(plant.speciesId)}
                </span>
              </div>
            ))}
          </div>

          <div className="space-y-3 pt-1">
            {ptFruit &&
              renderFruitRow(
                isPt ? "Próxima fruta (PT)" : "Next Portuguese fruit",
                ptChoices,
                selectedPt,
                setPickedPtFruit
              )}
            {enFruit &&
              renderFruitRow(
                isPt ? "Próxima fruta (EN)" : "Next English fruit",
                enChoices,
                selectedEn,
                setPickedEnFruit
              )}
            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => setSnoozedOrchardSignature(orchardSignature)}
                className="rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] px-3.5 py-2.5 text-xs font-medium text-[var(--nook-ink-muted)] transition-colors hover:border-[var(--nook-border-strong)] hover:text-[var(--nook-ink)]"
              >
                {isPt ? "Mais tarde" : "Later"}
              </button>
              <button
                type="button"
                disabled={!canPlantFruits}
                onClick={handleConfirmOrchardPlant}
                className={`flex-1 rounded-xl py-2.5 text-xs font-semibold transition-opacity ${
                  canPlantFruits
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

  const jpWaiting = state.settings.gardenWaitingQueue?.JP?.[0] ?? null;
  const frWaiting = state.settings.gardenWaitingQueue?.FR?.[0] ?? null;
  const needsJpPick = Boolean(jpBloom) && !jpWaiting;
  const needsFrPick = Boolean(frBloom) && !frWaiting;
  const selectedJp =
    needsJpPick && pickedJp && jpChoices.includes(pickedJp) ? pickedJp : null;
  const selectedFr =
    needsFrPick && pickedFr && frChoices.includes(pickedFr) ? pickedFr : null;
  const canPlant =
    (!needsJpPick || selectedJp !== null) && (!needsFrPick || selectedFr !== null);

  const getName = (id: BotanicalSpeciesId) => getLocalizedSpeciesName(id, locale, 1);
  const joinWord = isPt ? " e " : " and ";
  const bloomNamesHeadline =
    bloomingPlants.length === 2
      ? `${getName(bloomingPlants[0].speciesId)}${joinWord}${getName(bloomingPlants[1].speciesId)}`
      : getName(bloomingPlants[0].speciesId);

  const handleConfirmPlant = () => {
    if (!canPlant) return;
    const jpTarget = jpBloom ? (selectedJp ?? jpWaiting?.speciesId ?? null) : null;
    const frTarget = frBloom ? (selectedFr ?? frWaiting?.speciesId ?? null) : null;
    const first = jpTarget ?? frTarget ?? undefined;
    const second = jpTarget && frTarget ? frTarget : undefined;
    setPickedJp(null);
    setPickedFr(null);
    setSnoozedSignature(null);
    dismissDayCompleteAndPlant(first, second);
  };

  const renderWaitingRow = (label: string, speciesId: BotanicalSpeciesId) => (
    <div className="space-y-2 text-left">
      <div className="text-xs font-medium text-[var(--nook-ink-muted)]">{label}</div>
      <div className="flex items-center gap-3 rounded-xl border border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)] px-3 py-2 text-left">
        <SpecimenSvg speciesId={speciesId} tier={1} className="h-9 w-9 shrink-0" />
        <div className="min-w-0">
          <div className="truncate text-xs font-semibold text-[var(--nook-accent)]">
            {getName(speciesId)}
          </div>
          <div className="text-[11px] text-[var(--nook-ink-muted)]">
            {isPt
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
        className="max-h-[calc(100dvh-2rem)] w-full max-w-sm space-y-4 overflow-y-auto rounded-2xl border border-[var(--nook-accent-border)] bg-[var(--nook-surface)] p-5 text-center shadow-2xl sm:p-6"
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
            {(() => {
              const pickCount = Number(needsJpPick) + Number(needsFrPick);
              if (pickCount === 2) return t.study.celebration.dualBloomSub;
              if (pickCount === 1) return t.study.celebration.bloomSub;
              const isDual = bloomingPlants.length === 2;
              return isPt
                ? isDual
                  ? "Já na sua estufa. Suas próximas plantas da Bancada estão prontas para plantar."
                  : "Já na sua estufa. Sua próxima planta da Bancada está pronta para plantar."
                : isDual
                  ? "Added to your greenhouse. Your next plants on the Potting Bench are ready to plant."
                  : "Added to your greenhouse. Your next plant on the Potting Bench is ready to plant.";
            })()}
          </p>
        </div>

        <div
          className={`flex items-center justify-center ${
            bloomingPlants.length > 1 ? "gap-3 sm:gap-6" : "gap-6"
          }`}
        >
          {bloomingPlants.map((plant) => (
            <div key={plant.language} className="flex flex-col items-center gap-1.5">
              <button
                type="button"
                onClick={replayBloom}
                aria-label={isPt ? "Ver o florescimento de novo" : "Replay the bloom"}
                title={isPt ? "Toque para ver de novo" : "Tap to replay"}
                className={`relative flex cursor-pointer items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--nook-accent)] ${
                  bloomingPlants.length > 1
                    ? "h-24 w-24 sm:h-28 sm:w-28"
                    : "h-28 w-28"
                }`}
              >
                <div
                  aria-hidden="true"
                  className={`pointer-events-none absolute inset-0 rounded-full transition-all duration-[2000ms] ease-out ${
                    bloomUnfolded ? "nook-halo-breathe opacity-100" : "scale-90 opacity-30"
                  }`}
                  style={{
                    background:
                      "radial-gradient(circle, rgba(226,184,107,0.28) 0%, rgba(134,184,154,0.12) 48%, rgba(134,184,154,0) 74%)",
                  }}
                />
                <div
                  aria-hidden="true"
                  className={`pointer-events-none absolute inset-2.5 overflow-hidden rounded-full border bg-[var(--nook-bg)]/65 transition-colors duration-[1500ms] ${
                    bloomUnfolded
                      ? "border-[var(--nook-accent-border)]"
                      : "border-[var(--nook-border)]"
                  }`}
                >
                  <div
                    className={`absolute -top-4 left-3 h-28 w-14 -rotate-[20deg] blur-[4px] transition-opacity duration-[1500ms] ${
                      bloomUnfolded ? "opacity-75" : "opacity-0"
                    }`}
                    style={{
                      background:
                        "linear-gradient(180deg, rgba(226,184,107,0.22) 0%, rgba(134,184,154,0) 86%)",
                    }}
                  />
                </div>

                {/* Stage 5 (Opening) fades gently out */}
                <div
                  className={`absolute inset-0 flex items-center justify-center transition-all duration-[1600ms] ease-out ${
                    bloomUnfolded
                      ? "scale-105 -translate-y-1 opacity-0"
                      : "scale-100 translate-y-0 opacity-100"
                  }`}
                >
                  <StageBotanicalSvg stage={5} className="h-18 w-18" />
                </div>

                {/* Full Bloom unfolds once, then sways gently in the breeze */}
                <div
                  className={`relative z-10 flex items-center justify-center transition-all duration-[2000ms] ease-out delay-500 ${
                    bloomUnfolded
                      ? "scale-100 translate-y-0 opacity-100"
                      : "scale-75 translate-y-2 opacity-0"
                  }`}
                >
                  <div className={bloomUnfolded ? "nook-breeze-sway" : undefined}>
                    <SpecimenSvg speciesId={plant.speciesId} tier={1} className="h-18 w-18" />
                  </div>
                </div>
              </button>
              <span className="text-xs font-medium text-[var(--nook-accent)]">
                {getName(plant.speciesId)}
              </span>
            </div>
          ))}
        </div>

        <div className="space-y-3 pt-1">
          {Boolean(jpBloom) &&
            (jpWaiting
              ? renderWaitingRow(
                  isPt ? "Próxima da Bancada (Japonês)" : "Next from Potting Bench (Japanese)",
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
                  isPt ? "Próxima da Bancada (Francês)" : "Next from Potting Bench (French)",
                  frWaiting.speciesId
                )
              : renderSeedRow(
                  t.study.celebration.nextFrSeed,
                  frChoices,
                  selectedFr,
                  setPickedFr
                ))}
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
