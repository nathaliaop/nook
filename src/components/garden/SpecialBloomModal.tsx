"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useNook } from "@/context/NookProvider";
import { SpecimenSvg } from "@/components/garden/BotanicalSvg";
import {
  formatSpecialBloomReason,
  getLocalizedSpeciesName,
} from "@/i18n/pt-garden";

export function SpecialBloomModal() {
  const { state, pendingSpecialBlooms, dismissSpecialBloom } = useNook();
  const bloom = pendingSpecialBlooms[0] ?? null;
  const locale = state.settings.uiLocale ?? "en";
  const isPt = locale === "pt";

  useEffect(() => {
    if (!bloom) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        dismissSpecialBloom();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [bloom, dismissSpecialBloom]);

  if (!bloom) return null;

  const speciesName = getLocalizedSpeciesName(bloom.speciesId, locale, 1);
  const reasonText = formatSpecialBloomReason(bloom, locale);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="special-bloom-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[2px]"
      onClick={dismissSpecialBloom}
    >
      <div
        className="w-full max-w-xs space-y-3.5 rounded-2xl border border-[var(--nook-accent-border)] bg-[var(--nook-surface)] p-5 text-center shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="text-xs font-medium text-[var(--nook-accent)]">
          {isPt ? "Nova na sua Estufa" : "New in your Greenhouse"}
        </div>

        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-bg)]">
          <SpecimenSvg
            speciesId={bloom.speciesId}
            tier={1}
            className="h-12 w-12"
          />
        </div>

        <div className="space-y-1">
          <h2
            id="special-bloom-title"
            className="text-base font-semibold text-[var(--nook-ink)]"
          >
            {isPt ? `${speciesName} floresceu` : `${speciesName} bloomed`}
          </h2>
          <p className="text-xs leading-relaxed text-[var(--nook-ink-muted)]">
            {reasonText}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2 pt-1 text-xs">
          <button
            type="button"
            onClick={dismissSpecialBloom}
            className="rounded-xl bg-[var(--nook-accent)] px-4 py-2 font-semibold text-[var(--nook-accent-ink)] transition-opacity hover:opacity-90"
          >
            {isPt ? "Continuar" : "Continue"}
          </button>
          <Link
            href="/garden"
            onClick={dismissSpecialBloom}
            className="rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] px-3.5 py-2 font-medium text-[var(--nook-ink-muted)] transition-colors hover:border-[var(--nook-border-strong)] hover:text-[var(--nook-ink)]"
          >
            {isPt ? "Ver no Jardim" : "View in Garden"}
          </Link>
        </div>
      </div>
    </div>
  );
}
