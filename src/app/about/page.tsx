"use client";

import { useState } from "react";
import { ExerciseExampleCard } from "@/components/about/ExerciseExampleCard";
import { useMessages } from "@/i18n/useMessages";
import type { ExerciseType, UiLocale } from "@/types/nook";

interface ExercisePreview {
  type: ExerciseType;
  label: string;
  quickEligible: boolean;
  aiOnly?: boolean;
  summary: string;
}

function getExercisePreviews(locale: UiLocale): ExercisePreview[] {
  if (locale === "pt") {
    return [
      {
        type: "vocab",
        label: "Vocabulário",
        quickEligible: true,
        summary: "Lembre o significado de uma palavra de memória, com frase de contexto opcional.",
      },
      {
        type: "nuance",
        label: "Nuance",
        quickEligible: true,
        summary: "Escolha a formulação mais natural entre opções fáceis de confundir.",
      },
      {
        type: "reading",
        label: "Leitura",
        quickEligible: true,
        summary: "Entenda o sentido de uma frase natural em contexto, tocando em qualquer kanji para ver a leitura.",
      },
      {
        type: "kanji",
        label: "Kanji",
        quickEligible: true,
        summary: "Desenhe um kanji de memória com verificação automática da ordem dos traços, ou use o modo Guiado para cobrir os traços numerados.",
      },
      {
        type: "speak",
        label: "Fala",
        quickEligible: true,
        summary: "Fale a frase em voz alta para treinar a pronúncia.",
      },
      {
        type: "listen",
        label: "Escuta",
        quickEligible: true,
        summary: "Entenda o áudio falado e responda a uma pergunta de interpretação com nuances.",
      },
      {
        type: "cloze",
        label: "Lacuna",
        quickEligible: false,
        summary: "Complete a lacuna com a forma conjugada certa dentro de uma frase real.",
      },
      {
        type: "transform",
        label: "Reescrita",
        quickEligible: false,
        aiOnly: true,
        summary: "Reescreva uma frase dada usando uma nova forma ou estrutura gramatical.",
      },
      {
        type: "produce",
        label: "Produção",
        quickEligible: false,
        aiOnly: true,
        summary: "Expresse uma ideia do dia a dia em japonês ou francês, sem dicas de gramática.",
      },
    ];
  }

  return [
    {
      type: "vocab",
      label: "Vocab",
      quickEligible: true,
      summary: "Recall a word’s meaning from memory, with an optional context sentence.",
    },
    {
      type: "nuance",
      label: "Nuance",
      quickEligible: true,
      summary: "Choose the most natural phrasing between easily confused options.",
    },
    {
      type: "reading",
      label: "Reading",
      quickEligible: true,
      summary: "Understand the meaning of a natural sentence in context, with tap-to-peek readings on any kanji.",
    },
    {
      type: "kanji",
      label: "Kanji",
      quickEligible: true,
      summary: "Draw a kanji from memory with automatic stroke-order checks, or switch to Guided mode to trace numbered paths.",
    },
    {
      type: "speak",
      label: "Speak",
      quickEligible: true,
      summary: "Say the sentence aloud to train pronunciation.",
    },
    {
      type: "listen",
      label: "Listen",
      quickEligible: true,
      summary: "Understand spoken audio and answer a nuanced interpretation question.",
    },
    {
      type: "cloze",
      label: "Cloze",
      quickEligible: false,
      summary: "Fill in the blank with the right conjugated form inside a real sentence.",
    },
    {
      type: "transform",
      label: "Transform",
      quickEligible: false,
      aiOnly: true,
      summary: "Rewrite a given sentence into a target grammar form or structure.",
    },
    {
      type: "produce",
      label: "Produce",
      quickEligible: false,
      aiOnly: true,
      summary: "Express an everyday idea naturally in Japanese or French, with no grammar hints.",
    },
  ];
}

export default function AboutPage() {
  const { t, locale } = useMessages();
  const [activeType, setActiveType] = useState<ExerciseType>("vocab");
  const previews = getExercisePreviews(locale);
  const current = previews.find((e) => e.type === activeType) ?? previews[0];

  return (
    <div className="space-y-4">
      <h1 className="text-lg font-semibold text-[var(--nook-ink)]">{t.about.title}</h1>

      {/* Exercise types */}
      <section className="space-y-3 rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)] px-5 py-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-medium text-[var(--nook-ink)]">
            {t.about.exerciseTypesHeading}
          </h2>
          <div className="flex flex-wrap items-center gap-1.5">
            {current.type === "kanji" && (
              <span className="rounded-md border border-[var(--nook-border)] bg-[var(--nook-bg)] px-2 py-0.5 text-[11px] text-[var(--nook-ink-muted)]">
                {locale === "pt" ? "Apenas japonês" : "Japanese only"}
              </span>
            )}
            {current.aiOnly && (
              <span className="rounded-md border border-[var(--nook-border)] bg-[var(--nook-bg)] px-2 py-0.5 text-[11px] text-[var(--nook-ink-muted)]">
                {t.common.aiInviteOnly}
              </span>
            )}
            <span
              className={`rounded-md px-2 py-0.5 text-[11px] font-medium ${
                current.quickEligible
                  ? "bg-[var(--nook-accent-soft)] text-[var(--nook-accent)]"
                  : "bg-[var(--nook-surface-2)] text-[var(--nook-ink-subtle)]"
              }`}
            >
              {current.quickEligible ? t.about.includedInQuick : t.about.fullSession}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {previews.map((ex) => {
            const selected = ex.type === activeType;
            return (
              <button
                key={ex.type}
                type="button"
                onClick={() => setActiveType(ex.type)}
                className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
                  selected
                    ? "border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)] text-[var(--nook-accent)]"
                    : "border-[var(--nook-border)] bg-[var(--nook-bg)] text-[var(--nook-ink-muted)] hover:text-[var(--nook-ink)]"
                }`}
              >
                {ex.label}
              </button>
            );
          })}
        </div>

        <p className="text-sm font-medium leading-relaxed text-[var(--nook-ink)]">
          {current.summary}
        </p>

        <ExerciseExampleCard key={`${activeType}-${locale}`} type={activeType} />
      </section>

      {/* Garden points & milestones */}
      <section className="space-y-3 rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)] px-5 py-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-medium text-[var(--nook-ink)]">
            {t.about.livingGardenTitle}
          </h2>
          <span className="text-xs text-[var(--nook-ink-subtle)]">
            {locale === "pt"
              ? "1 estágio = 300 pts, 6 estágios até florir, nunca murcham"
              : "1 stage = 300 pts, 6 stages to bloom, never wilts"}
          </span>
        </div>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          <div className="flex items-center justify-between gap-3 rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] px-3.5 py-2.5">
            <span className="text-xs text-[var(--nook-ink-muted)]">
              {locale === "pt" ? "Cartões rápidos" : "Quick cards"}
            </span>
            <span className="shrink-0 whitespace-nowrap font-mono text-xs font-medium text-[var(--nook-ink)]">
              5 pts
            </span>
          </div>

          <div className="flex items-center justify-between gap-3 rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] px-3.5 py-2.5">
            <span className="text-xs text-[var(--nook-ink-muted)]">
              {locale === "pt" ? "Cartões ativos" : "Active cards"}
            </span>
            <span className="shrink-0 whitespace-nowrap font-mono text-xs font-medium text-[var(--nook-ink)]">
              10 pts
            </span>
          </div>

          <div className="flex items-center justify-between gap-3 rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] px-3.5 py-2.5">
            <span className="text-xs text-[var(--nook-ink-muted)]">
              {locale === "pt" ? "Limite diário de cartões" : "Daily card cap"}
            </span>
            <span className="shrink-0 whitespace-nowrap font-mono text-xs font-medium text-[var(--nook-ink)]">
              300 pts
            </span>
          </div>

          <div className="flex items-center justify-between gap-3 rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] px-3.5 py-2.5">
            <span className="text-xs text-[var(--nook-ink-muted)]">
              {locale === "pt"
                ? "Primeira leitura curta ou capítulo (1× por dia)"
                : "First short reading or chapter (once a day)"}
            </span>
            <span className="shrink-0 whitespace-nowrap font-mono text-xs font-medium text-[var(--nook-accent)]">
              +100 pts
            </span>
          </div>

          <div className="flex items-center justify-between gap-3 rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] px-3.5 py-2.5">
            <span className="text-xs text-[var(--nook-ink-muted)]">
              {locale === "pt" ? "Redação semanal" : "Weekly essay"}
            </span>
            <span className="shrink-0 whitespace-nowrap font-mono text-xs font-medium text-[var(--nook-accent)]">
              {locale === "pt" ? "+1 flor especial" : "+1 special bloom"}
            </span>
          </div>

          <div className="flex items-center justify-between gap-3 rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] px-3.5 py-2.5">
            <span className="text-xs text-[var(--nook-ink-muted)]">
              {locale === "pt" ? "2 conversas completas / semana" : "2 full chats / week"}
            </span>
            <span className="shrink-0 whitespace-nowrap font-mono text-xs font-medium text-[var(--nook-accent)]">
              {locale === "pt" ? "+1 flor especial" : "+1 special bloom"}
            </span>
          </div>
        </div>
      </section>

      {/* Keyboard shortcuts */}
      <section className="space-y-2.5 rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)] px-5 py-4">
        <h3 className="text-sm font-medium text-[var(--nook-ink)]">
          {locale === "pt" ? "Atalhos" : "Shortcuts"}
        </h3>
        <div className="grid grid-cols-1 gap-x-6 gap-y-2 text-xs text-[var(--nook-ink-muted)] sm:grid-cols-2">
          <div className="flex items-center gap-2">
            <kbd className="rounded border border-[var(--nook-border)] bg-[var(--nook-bg)] px-1.5 py-0.5 font-mono text-[11px] text-[var(--nook-ink)]">
              Space
            </kbd>
            <span>{locale === "pt" ? "Revelar cartão" : "Reveal card"}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1">
              <kbd className="rounded border border-[var(--nook-border)] bg-[var(--nook-bg)] px-1.5 py-0.5 font-mono text-[11px] text-[var(--nook-ink)]">
                ←
              </kbd>
              <span>/</span>
              <kbd className="rounded border border-[var(--nook-border)] bg-[var(--nook-bg)] px-1.5 py-0.5 font-mono text-[11px] text-[var(--nook-ink)]">
                →
              </kbd>
            </span>
            <span>{locale === "pt" ? "Errei / Acertei" : "Wrong / Right"}</span>
          </div>
          <div className="flex items-center gap-2">
            <kbd className="rounded border border-[var(--nook-border)] bg-[var(--nook-bg)] px-1.5 py-0.5 font-mono text-[11px] text-[var(--nook-ink)]">
              Enter
            </kbd>
            <span>{locale === "pt" ? "Continuar" : "Continue"}</span>
          </div>
          <div className="flex items-center gap-2">
            <kbd className="rounded border border-[var(--nook-border)] bg-[var(--nook-bg)] px-1.5 py-0.5 font-mono text-[11px] text-[var(--nook-ink)]">
              Z
            </kbd>
            <span>
              {locale === "pt"
                ? "Desfazer último cartão (ou ⌘/Ctrl+Z)"
                : "Undo last card (or ⌘/Ctrl+Z)"}
            </span>
          </div>
        </div>
      </section>
    </div>
  );
}
