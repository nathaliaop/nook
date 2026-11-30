"use client";

import { useState } from "react";
import { useMessages } from "@/i18n/useMessages";
import type { ExerciseType, UiLocale } from "@/types/nook";

interface ExercisePreview {
  type: ExerciseType;
  label: string;
  quickEligible: boolean;
  aiOnly?: boolean;
  summary: string;
  exampleTag: string;
  exampleFront: string;
  exampleDetail: string;
}

function getExercisePreviews(locale: UiLocale): ExercisePreview[] {
  if (locale === "pt") {
    return [
      {
        type: "vocab",
        label: "Vocabulário",
        quickEligible: true,
        summary: "Toque para virar e marque Errei ou Acertei.",
        exampleTag: "MNN L33 · Vocabulário",
        exampleFront: "伝える (つたえる)",
        exampleDetail: "transmitir, dar um recado — 田中さんに伝えていただけませんか。",
      },
      {
        type: "nuance",
        label: "Nuance",
        quickEligible: true,
        summary: "Escolha a formulação mais natural entre expressões parecidas.",
        exampleTag: "MNN L33 · Nuance",
        exampleFront: "Pedir com delicadeza a um colega para passar um recado:",
        exampleDetail: "「伝えていただけませんか」 vs 「伝えなさい」",
      },
      {
        type: "reading",
        label: "Leitura",
        quickEligible: true,
        summary: "Frase natural com furigana sob demanda ao tocar no kanji.",
        exampleTag: "MNN L32 · Leitura",
        exampleFront: "明日は雨が降るかもしれません。",
        exampleDetail: "Toque em qualquer kanji para espiar a leitura.",
      },
      {
        type: "kanji",
        label: "Kanji",
        quickEligible: true,
        summary: "Escrita livre ou guiada com verificação automática de traços.",
        exampleTag: "BKB L16 · Kanji",
        exampleFront: "[と]める — parar",
        exampleDetail: "Escreva 止 — ordem e direção verificadas na hora.",
      },
      {
        type: "speak",
        label: "Fala",
        quickEligible: true,
        summary: "Fale em voz alta com áudio modelo (reconhecimento local ou IA).",
        exampleTag: "MNN L33 · Fala",
        exampleFront: "田中さんは今席を外しています。",
        exampleDetail: "Ouça a frase modelo, toque para falar e confira.",
      },
      {
        type: "listen",
        label: "Escuta",
        quickEligible: true,
        summary: "Compreensão em áudio com clipes variados e opção devagar.",
        exampleTag: "MNN L32 · Escuta",
        exampleFront: "O que a pessoa está sugerindo?",
        exampleDetail: "Ouça primeiro, escolha e veja a transcrição.",
      },
      {
        type: "cloze",
        label: "Lacuna",
        quickEligible: false,
        summary: "Preencha a forma conjugada no contexto (verificação automática).",
        exampleTag: "Défi 3 U5 · Lacuna",
        exampleFront: "Bien qu’il _____ (pleuvoir), nous sortons marcher.",
        exampleDetail: "pleuve (subjonctif présent após bien que)",
      },
      {
        type: "transform",
        label: "Reescrita",
        quickEligible: false,
        aiOnly: true,
        summary: "Reescreva na estrutura-alvo com checagem por IA.",
        exampleTag: "MNN L32 · Reescrita",
        exampleFront: "Conselho gentil: 毎日少し運動します。",
        exampleDetail: "毎日少し運動したほうがいいですよ。",
      },
      {
        type: "produce",
        label: "Produção",
        quickEligible: false,
        aiOnly: true,
        summary: "Crie sua própria frase usando o padrão da lição.",
        exampleTag: "Défi 3 U4 · Produção",
        exampleFront: "Escreva uma frase usando en + gérondif.",
        exampleDetail: "J’apprends beaucoup en lisant un peu chaque matin.",
      },
    ];
  }

  return [
    {
      type: "vocab",
      label: "Vocab",
      quickEligible: true,
      summary: "Tap to flip, then mark Wrong or Right.",
      exampleTag: "MNN L33 · Vocab",
      exampleFront: "伝える (つたえる)",
      exampleDetail: "to convey, to pass on a message — 田中さんに伝えていただけませんか。",
    },
    {
      type: "nuance",
      label: "Nuance",
      quickEligible: true,
      summary: "Pick the natural phrasing between close cousins.",
      exampleTag: "MNN L33 · Nuance",
      exampleFront: "Politely ask a colleague to pass along a message:",
      exampleDetail: "「伝えていただけませんか」 vs 「伝えなさい」",
    },
    {
      type: "reading",
      label: "Reading",
      quickEligible: true,
      summary: "Natural sentence with tap-to-reveal furigana.",
      exampleTag: "MNN L32 · Reading",
      exampleFront: "明日は雨が降るかもしれません。",
      exampleDetail: "Tap any kanji to peek at its reading.",
    },
    {
      type: "kanji",
      label: "Kanji",
      quickEligible: true,
      summary: "Freestyle or Guided canvas with automatic stroke order checks.",
      exampleTag: "BKB L16 · Kanji",
      exampleFront: "[と]める — to stop",
      exampleDetail: "Draw 止 — stroke order and direction checked automatically.",
    },
    {
      type: "speak",
      label: "Speak",
      quickEligible: true,
      summary: "Speak aloud with model audio (browser speech or AI).",
      exampleTag: "MNN L33 · Speak",
      exampleFront: "田中さんは今席を外しています。",
      exampleDetail: "Listen to the model phrase, tap to speak, and verify.",
    },
    {
      type: "listen",
      label: "Listen",
      quickEligible: true,
      summary: "Audio-first comprehension with rotating clips and slow playback.",
      exampleTag: "MNN L32 · Listen",
      exampleFront: "What is the speaker suggesting?",
      exampleDetail: "Listen first, pick the match, then reveal the transcript.",
    },
    {
      type: "cloze",
      label: "Cloze",
      quickEligible: false,
      summary: "Fill the exact conjugated form in context (auto-checked).",
      exampleTag: "Défi 3 U5 · Cloze",
      exampleFront: "Bien qu’il _____ (pleuvoir), nous sortons marcher.",
      exampleDetail: "pleuve (subjonctif présent after bien que)",
    },
    {
      type: "transform",
      label: "Transform",
      quickEligible: false,
      aiOnly: true,
      summary: "Rewrite into a target pattern with AI naturalness check.",
      exampleTag: "MNN L32 · Transform",
      exampleFront: "Gentle advice: 毎日少し運動します。",
      exampleDetail: "毎日少し運動したほうがいいですよ。",
    },
    {
      type: "produce",
      label: "Produce",
      quickEligible: false,
      aiOnly: true,
      summary: "Write your own sentence using the lesson pattern.",
      exampleTag: "Défi 3 U4 · Produce",
      exampleFront: "Write one sentence using en + gérondif.",
      exampleDetail: "J’apprends beaucoup en lisant un peu chaque matin.",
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
        <h2 className="text-sm font-medium text-[var(--nook-ink)]">
          {t.about.exerciseTypesHeading}
        </h2>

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

        <div className="space-y-2 rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] p-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-mono text-[11px] text-[var(--nook-ink-subtle)]">
              {current.exampleTag}
            </span>
            <div className="flex flex-wrap items-center gap-1.5">
              {current.aiOnly && (
                <span className="rounded-md border border-[var(--nook-border)] bg-[var(--nook-surface)] px-2 py-0.5 text-[11px] text-[var(--nook-ink-muted)]">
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
          <div className="text-sm font-medium text-[var(--nook-ink)]">
            {current.exampleFront}
          </div>
          <div className="text-xs text-[var(--nook-ink-muted)]">
            {current.exampleDetail}
          </div>
          <div className="border-t border-[var(--nook-border)] pt-2 text-xs text-[var(--nook-ink-subtle)]">
            {current.summary}
          </div>
        </div>
      </section>

      {/* Garden points & milestones */}
      <section className="space-y-3 rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)] px-5 py-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-medium text-[var(--nook-ink)]">
            {t.about.livingGardenTitle}
          </h2>
          <span className="text-xs text-[var(--nook-ink-subtle)]">
            {locale === "pt"
              ? "1 estágio = 300 pts · 6 estágios até florir · Nunca murcham"
              : "1 stage = 300 pts · 6 stages to bloom · Never wilts"}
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
              +150 pts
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
