"use client";

import Link from "next/link";
import { useMessages } from "@/i18n/useMessages";

interface SessionBreatherCardProps {
  cardsReviewed: number;
  onKeepStudying: () => void;
}

export function SessionBreatherCard({
  cardsReviewed,
  onKeepStudying,
}: SessionBreatherCardProps) {
  const { locale } = useMessages();
  const isPt = locale === "pt";

  return (
    <section className="space-y-5">
      <div className="space-y-5 rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)] px-6 py-7 text-center sm:px-8">
        <div className="space-y-1.5">
          <div className="text-xs font-medium text-[var(--nook-accent)]">
            {isPt ? `${cardsReviewed} cartões hoje` : `${cardsReviewed} cards today`}
          </div>
          <h2 className="text-base font-semibold text-[var(--nook-ink)]">
            {isPt ? "Um bom momento para pausar" : "A good place to pause"}
          </h2>
          <p className="mx-auto max-w-sm text-xs leading-relaxed text-[var(--nook-ink-muted)]">
            {isPt
              ? "Você já revisou bastante para sua memória absorver bem hoje. Encerre por hoje, passe para a Mesa ou Conversa sem acumular revisões, ou continue se ainda estiver descansado."
              : "You have reviewed plenty for your memory to absorb cleanly today. Wrap up, switch to Desk or Chat for zero-backlog practice, or keep going if you feel fresh."}
          </p>
        </div>

        <div className="flex justify-center py-1">
          <div className="flex h-16 w-16 items-center justify-center rounded-full border border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)]">
            <svg width="34" height="34" viewBox="0 0 64 64" fill="none" aria-hidden="true">
              <path
                d="M32 50V24"
                stroke="var(--nook-ink)"
                strokeWidth="3"
                strokeLinecap="round"
              />
              <path
                d="M32 39c-9-1.4-14-6.4-14-13 7.8 0 13 5.2 14 13z"
                stroke="var(--nook-accent)"
                strokeWidth="2.8"
                fill="var(--nook-accent-soft)"
                strokeLinejoin="round"
              />
              <path
                d="M32 31c9-1.4 14-6.4 14-13-7.8 0-13 5.2-14 13z"
                stroke="var(--nook-accent)"
                strokeWidth="2.8"
                fill="var(--nook-accent-soft)"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2.5">
          <Link
            href="/garden"
            className="inline-flex items-center rounded-xl bg-[var(--nook-accent)] px-4 py-2 text-xs font-semibold text-[var(--nook-accent-ink)] transition-opacity hover:opacity-90"
          >
            {isPt ? "Encerrar por hoje" : "Wrap up for today"}
          </Link>
          <Link
            href="/desk"
            className="inline-flex items-center rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] px-4 py-2 text-xs font-medium text-[var(--nook-ink)] transition-colors hover:border-[var(--nook-border-strong)] hover:bg-[var(--nook-surface-2)]"
          >
            {isPt ? "Abrir Mesa" : "Open Desk"}
          </Link>
        </div>

        <div className="flex items-center justify-start border-t border-[var(--nook-border)] pt-3">
          <button
            type="button"
            onClick={onKeepStudying}
            className="text-xs text-[var(--nook-ink-subtle)] transition-colors hover:text-[var(--nook-ink)]"
          >
            ← {isPt ? "Continuar estudando" : "Keep studying"}
          </button>
        </div>
      </div>
    </section>
  );
}
