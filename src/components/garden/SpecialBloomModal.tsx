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
        className="w-full max-w-xs sm:max-w-[360px] space-y-3.5 sm:space-y-4 rounded-2xl border border-[var(--nook-accent-border)] bg-[var(--nook-surface)] p-5 sm:p-6 text-center shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="text-xs font-medium text-[var(--nook-accent)]">
          {isPt ? "Nova na sua Estufa" : "New in your Greenhouse"}
        </div>

        <div className="relative mx-auto flex h-28 w-28 sm:h-[128px] sm:w-[128px] items-center justify-center">
          <div
            aria-hidden="true"
            className="nook-halo-breathe pointer-events-none absolute inset-0 rounded-full"
            style={{
              background:
                "radial-gradient(circle, rgba(134,184,154,0.28) 0%, rgba(134,184,154,0.10) 50%, rgba(134,184,154,0) 74%)",
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-2.5 rounded-full border border-[var(--nook-accent-border)] bg-[var(--nook-bg)]/65"
          />
          <span
            aria-hidden="true"
            className="nook-twinkle pointer-events-none absolute left-5 top-4 h-1.5 w-1.5 rounded-full bg-[var(--nook-accent)] shadow-[0_0_8px_rgba(134,184,154,0.75)]"
          />
          <span
            aria-hidden="true"
            className="nook-twinkle pointer-events-none absolute right-4 top-6 h-1 w-1 rounded-full bg-[var(--nook-ink)]/80"
            style={{ animationDelay: "0.8s" }}
          />
          <span
            aria-hidden="true"
            className="nook-twinkle pointer-events-none absolute bottom-7 left-4 h-1 w-1 rounded-full bg-[var(--nook-ink)]/80"
            style={{ animationDelay: "1.4s" }}
          />
          <span
            aria-hidden="true"
            className="nook-twinkle pointer-events-none absolute bottom-5 right-5 h-1.5 w-1.5 rounded-full bg-[var(--nook-accent)] shadow-[0_0_8px_rgba(134,184,154,0.75)]"
            style={{ animationDelay: "1.9s" }}
          />
          <div className="nook-special-float relative z-10 flex items-center justify-center">
            <SpecimenSvg
              speciesId={bloom.speciesId}
              tier={1}
              className="h-16 w-16 sm:h-20 sm:w-20"
            />
          </div>
        </div>

        <div className="space-y-1">
          <h2
            id="special-bloom-title"
            className="text-base sm:text-lg font-semibold text-[var(--nook-ink)]"
          >
            {speciesName}
          </h2>
          <p className="text-xs sm:text-sm leading-relaxed text-[var(--nook-ink-muted)]">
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
