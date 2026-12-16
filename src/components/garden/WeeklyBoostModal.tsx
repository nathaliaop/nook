"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useNook } from "@/context/NookProvider";
import { StageBotanicalSvg } from "@/components/garden/BotanicalSvg";
import { getLocalizedSpeciesName } from "@/i18n/pt-garden";
import {
  clampPlantStage,
  getActiveGardenPlants,
  MAX_PLANT_STAGE,
} from "@/lib/garden";

function CareIcon({ kind }: { kind: "read" | "watch" | "chat" }) {
  if (kind === "read") {
    return (
      <svg
        className="h-3.5 w-3.5 shrink-0"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
      </svg>
    );
  }
  if (kind === "watch") {
    return (
      <svg
        className="h-3.5 w-3.5 shrink-0"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M17.7 7.7a2.5 2.5 0 1 1 1.8 4.3H2" />
        <path d="M9.6 4.6A2 2 0 1 1 11 8H2" />
        <path d="M12.6 19.4A2 2 0 1 0 14 16H2" />
      </svg>
    );
  }
  return (
    <svg
      className="h-3.5 w-3.5 shrink-0"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="6" cy="6" r="3" />
      <circle cx="6" cy="18" r="3" />
      <path d="M20 4 8.12 15.88M14.47 14.48 20 20M8.12 8.12 12 12" />
    </svg>
  );
}

export function WeeklyBoostModal({ suppressed = false }: { suppressed?: boolean } = {}) {
  const {
    state,
    studiedLanguages,
    hydrated,
    dayCompleteVisible,
    pendingSpecialBlooms,
    pendingWeeklyBoost,
    dismissWeeklyBoost,
  } = useNook();

  const locale = state.settings.uiLocale ?? "en";
  const isPt = locale === "pt";

  const activePlants = getActiveGardenPlants(state.gardenActive, studiedLanguages);
  const boostedPlantAtFullBloom = Boolean(
    pendingWeeklyBoost &&
      activePlants.some(
        (p) => p.language === pendingWeeklyBoost.language && p.stage === MAX_PLANT_STAGE
      )
  );
  const shouldDismissStale = hydrated && Boolean(pendingWeeklyBoost) && boostedPlantAtFullBloom;

  const isVisible =
    hydrated &&
    Boolean(pendingWeeklyBoost) &&
    !boostedPlantAtFullBloom &&
    !dayCompleteVisible &&
    pendingSpecialBlooms.length === 0 &&
    !suppressed;

  useEffect(() => {
    if (!shouldDismissStale) return;
    let cancelled = false;
    queueMicrotask(() => {
      if (!cancelled) {
        dismissWeeklyBoost();
      }
    });
    return () => {
      cancelled = true;
    };
  }, [dismissWeeklyBoost, shouldDismissStale]);

  useEffect(() => {
    if (!isVisible) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        dismissWeeklyBoost();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [dismissWeeklyBoost, isVisible]);

  if (!isVisible || !pendingWeeklyBoost) return null;

  const { kind, language, speciesId, stage } = pendingWeeklyBoost;
  const speciesName = getLocalizedSpeciesName(speciesId, locale, 1);

  const careLabel =
    kind === "read"
      ? isPt
        ? "Luz do sol"
        : "Sunlight"
      : kind === "watch"
        ? isPt
          ? "Ar fresco"
          : "Fresh air"
        : isPt
          ? "Poda"
          : "Pruning";

  const langWordEn = language === "JP" ? "Japanese" : "French";
  const langWordPt = language === "JP" ? "japonês" : "francês";

  const subtitle =
    kind === "read"
      ? isPt
        ? `A leitura deu luz do sol para sua planta de ${langWordPt}.`
        : `Reading gave your ${langWordEn} plant some sunlight.`
      : kind === "watch"
        ? isPt
          ? `O vídeo deu ar fresco para sua planta de ${langWordPt}.`
          : `Watching gave your ${langWordEn} plant fresh air.`
        : isPt
          ? `A conversa deu uma poda fresca para sua planta de ${langWordPt}.`
          : `Speaking gave your ${langWordEn} plant a fresh trim.`;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="weekly-boost-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[2px]"
      onClick={dismissWeeklyBoost}
    >
      <div
        className="relative w-full max-w-[272px] space-y-3.5 rounded-2xl border border-[var(--nook-accent-border)] bg-[var(--nook-surface)] p-5 text-center shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={dismissWeeklyBoost}
          aria-label={isPt ? "Fechar" : "Close"}
          className="absolute right-3 top-3 flex h-7 w-7 items-center justify-center rounded-lg border border-[var(--nook-border)] bg-[var(--nook-bg)] text-sm leading-none text-[var(--nook-ink-muted)] transition-colors hover:border-[var(--nook-border-strong)] hover:text-[var(--nook-ink)]"
        >
          ×
        </button>

        <div className="inline-flex items-center justify-center gap-1.5 pt-0.5 text-xs font-medium text-[var(--nook-accent)]">
          <CareIcon kind={kind} />
          <span>{careLabel}</span>
        </div>

        <div className="mx-auto flex h-[68px] w-[68px] items-center justify-center rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-bg)]">
          <StageBotanicalSvg
            stage={clampPlantStage(stage)}
            className="h-12 w-12"
          />
        </div>

        <div className="space-y-1">
          <h2
            id="weekly-boost-title"
            className="text-[15px] font-semibold text-[var(--nook-ink)]"
          >
            {isPt ? `${speciesName} cresceu` : `${speciesName} grew`}
          </h2>
          <p className="mx-auto max-w-[215px] text-xs leading-relaxed text-[var(--nook-ink-muted)]">
            {subtitle}
          </p>
        </div>

        <div className="pt-0.5">
          <Link
            href="/garden"
            onClick={dismissWeeklyBoost}
            className="block w-full rounded-xl bg-[var(--nook-accent)] px-4 py-2 text-xs font-semibold text-[var(--nook-accent-ink)] transition-opacity hover:opacity-90"
          >
            {isPt ? "Ver no Jardim" : "View in Garden"}
          </Link>
        </div>
      </div>
    </div>
  );
}
