"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useNook } from "@/context/NookProvider";
import { ActiveBloomModal } from "@/components/garden/ActiveBloomModal";
import { SpecialBloomModal } from "@/components/garden/SpecialBloomModal";
import { StageGrowthModal } from "@/components/garden/StageGrowthModal";
import { WeeklyBoostModal } from "@/components/garden/WeeklyBoostModal";
import {
  buildGardenModalSignature,
  getActiveGardenPlants,
  MAX_PLANT_STAGE,
  readDismissedGardenModalSignature,
  resolveGardenModalVisibility,
  writeDismissedGardenModalSignature,
} from "@/lib/garden";
import {
  getEnabledOrchardLanguages,
  getOrchardPlant,
  MAX_ORCHARD_STAGE,
} from "@/lib/orchard";

export function GardenModals() {
  const { cloudUser } = useNook();
  return <GardenModalsInner key={cloudUser?.id ?? "local"} />;
}

function GardenModalsInner() {
  const {
    state,
    studiedLanguages,
    langFilter,
    hydrated,
    isAdmin,
    cloudUser,
    dayCompleteVisible,
    pendingSpecialBlooms,
    pendingWeeklyBoost,
  } = useNook();

  const userScope = cloudUser?.id ?? "local";

  const [snoozedSignature, setSnoozedSignatureState] = useState<string | null>(() =>
    readDismissedGardenModalSignature("bloom", userScope)
  );
  const [snoozedOrchardSignature, setSnoozedOrchardSignatureState] = useState<string | null>(
    () => readDismissedGardenModalSignature("orchard", userScope)
  );

  const setSnoozedSignature = useCallback(
    (sig: string | null) => {
      setSnoozedSignatureState(sig);
      writeDismissedGardenModalSignature("bloom", userScope, sig);
    },
    [userScope]
  );

  const setSnoozedOrchardSignature = useCallback(
    (sig: string | null) => {
      setSnoozedOrchardSignatureState(sig);
      writeDismissedGardenModalSignature("orchard", userScope, sig);
    },
    [userScope]
  );

  useEffect(() => {
    const onOpenPicker = () => setSnoozedSignature(null);
    const onOpenOrchardPicker = () => setSnoozedOrchardSignature(null);
    window.addEventListener("nook:open-bloom-picker", onOpenPicker);
    window.addEventListener("nook:open-orchard-picker", onOpenOrchardPicker);
    return () => {
      window.removeEventListener("nook:open-bloom-picker", onOpenPicker);
      window.removeEventListener("nook:open-orchard-picker", onOpenOrchardPicker);
    };
  }, [setSnoozedOrchardSignature, setSnoozedSignature]);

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

  const visibility = resolveGardenModalVisibility({
    hydrated,
    dayCompleteVisible,
    hasPendingSpecialBlooms: pendingSpecialBlooms.length > 0,
    bloomingPlantsCount: bloomingPlants.length,
    bloomSignature,
    snoozedSignature,
    readyOrchardPlantsCount: readyOrchardPlants.length,
    orchardSignature,
    snoozedOrchardSignature,
    pendingWeeklyBoostLanguage: pendingWeeklyBoost?.language ?? null,
    activePlants,
  });

  const activeBloomOpen = visibility.isGardenVisible || visibility.isOrchardVisible;

  return (
    <>
      <ActiveBloomModal
        snoozedSignature={snoozedSignature}
        onSnoozeSignature={setSnoozedSignature}
        snoozedOrchardSignature={snoozedOrchardSignature}
        onSnoozeOrchardSignature={setSnoozedOrchardSignature}
      />
      <SpecialBloomModal />
      <WeeklyBoostModal suppressed={activeBloomOpen} />
      <StageGrowthModal suppressed={activeBloomOpen || dayCompleteVisible} />
    </>
  );
}
