"use client";

import { useState } from "react";
import { ExerciseExampleCard } from "@/components/about/ExerciseExampleCard";
import { useNook } from "@/context/NookProvider";
import { useMessages } from "@/i18n/useMessages";
import {
  ESSAY_EFFORT_POINTS,
  MAX_PLANT_STAGE,
  PLANT_STAGE_EFFORT,
  PRODUCTION_CARD_EFFORT_POINTS,
  RECALL_CARD_EFFORT_POINTS,
  SENTENCE_CARD_EFFORT_POINTS,
  SHORT_READ_EFFORT_POINTS,
  VOICE_CHAT_EFFORT_POINTS,
  WATCH_VIDEO_EFFORT_POINTS,
} from "@/lib/garden";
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
        summary: "Lembre o significado de uma palavra, com frase de contexto opcional.",
      },
      {
        type: "kanji_read",
        label: "Leitura",
        quickEligible: true,
        summary:
          "Leia palavras com os kanji que você já estudou, sem furigana neles. Se aparecer um kanji ainda não visto na mesma palavra, o furigana aparece só nele.",
      },
      {
        type: "kanji",
        label: "Escrita",
        quickEligible: false,
        summary:
          "Desenhe um kanji ou kana de memória com verificação automática da ordem dos traços, ou use o modo Guiado para cobrir os traços numerados.",
      },
      {
        type: "nuance",
        label: "Nuance",
        quickEligible: true,
        summary: "Escolha a formulação mais natural entre opções fáceis de confundir.",
      },
      {
        type: "speak",
        label: "Fala",
        quickEligible: true,
        summary: "Fale a frase em voz alta para praticar a pronúncia.",
      },
      {
        type: "listen",
        label: "Escuta",
        quickEligible: true,
        summary: "Ouça o áudio e responda a uma pergunta de interpretação mais sutil.",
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
        summary: "Reescreva uma frase usando uma nova forma ou estrutura gramatical.",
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
      type: "kanji_read",
      label: "Read",
      quickEligible: true,
      summary:
        "Read words built from kanji you have studied, with no furigana on learned kanji. Unseen kanji in a compound still show furigana individually.",
    },
    {
      type: "kanji",
      label: "Write",
      quickEligible: false,
      summary:
        "Draw a kanji or kana from memory with automatic stroke-order checks, or switch to Guided mode to trace numbered paths.",
    },
    {
      type: "nuance",
      label: "Nuance",
      quickEligible: true,
      summary: "Choose the most natural phrasing between easily confused options.",
    },
    {
      type: "speak",
      label: "Speak",
      quickEligible: true,
      summary: "Say the sentence aloud to practice pronunciation.",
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
  const { isAdmin } = useNook();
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
            {(current.type === "kanji" || current.type === "kanji_read") && (
              <span className="rounded-md border border-[var(--nook-border)] bg-[var(--nook-bg)] px-2 py-0.5 text-[11px] text-[var(--nook-ink-muted)]">
                {locale === "pt" ? "Apenas japonês" : "Japanese only"}
              </span>
            )}
            {current.aiOnly && (
              <span className="rounded-md border border-[var(--nook-border)] bg-[var(--nook-bg)] px-2 py-0.5 text-[11px] text-[var(--nook-ink-muted)]">
                {t.common.aiInviteOnly}
              </span>
            )}
            <span className="rounded-md bg-[var(--nook-accent-soft)] px-2 py-0.5 text-[11px] font-medium text-[var(--nook-accent)]">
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

      {/* Trip mode */}
      <section className="space-y-3 rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)] px-5 py-4">
        <h2 className="text-sm font-medium text-[var(--nook-ink)]">
          {locale === "pt" ? "Modo viagem" : "Trip mode"}
        </h2>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          <div className="space-y-0.5 rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] px-3.5 py-2.5">
            <div className="text-xs font-semibold text-[var(--nook-ink)]">
              {locale === "pt" ? "Enquanto ativo" : "While active"}
            </div>
            <p className="text-xs leading-relaxed text-[var(--nook-ink-muted)]">
              {locale === "pt"
                ? "Novos cartões ficam pausados e revisões pendentes seguem opcionais."
                : "New cards are paused and due reviews stay optional."}
            </p>
          </div>

          <div className="space-y-0.5 rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] px-3.5 py-2.5">
            <div className="text-xs font-semibold text-[var(--nook-ink)]">
              {locale === "pt" ? "Ao desativar" : "When turned off"}
            </div>
            <p className="text-xs leading-relaxed text-[var(--nook-ink-muted)]">
              {locale === "pt"
                ? "Datas pendentes avançam pelos dias fora, mantendo o FSRS intacto."
                : "Unreviewed due dates shift forward by the days away, without resetting FSRS intervals."}
            </p>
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
              ? `1 estágio = ${PLANT_STAGE_EFFORT} pts, ${MAX_PLANT_STAGE} estágios até florir, as plantas nunca murcham`
              : `1 stage = ${PLANT_STAGE_EFFORT} pts, ${MAX_PLANT_STAGE} stages to bloom, never wilts`}
          </span>
        </div>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          <div className="flex items-center justify-between gap-3 rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] px-3.5 py-2.5">
            <span className="text-xs text-[var(--nook-ink-muted)]">
              {locale === "pt"
                ? "Cartões de reconhecimento (acerto)"
                : "Recall cards (right)"}
            </span>
            <span className="shrink-0 whitespace-nowrap font-mono text-xs font-medium text-[var(--nook-ink)]">
              {RECALL_CARD_EFFORT_POINTS} {RECALL_CARD_EFFORT_POINTS === 1 ? "pt" : "pts"}
            </span>
          </div>

          <div className="flex items-center justify-between gap-3 rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] px-3.5 py-2.5">
            <span className="text-xs text-[var(--nook-ink-muted)]">
              {locale === "pt"
                ? "Lacuna e Fala (acerto)"
                : "Cloze and Speak (right)"}
            </span>
            <span className="shrink-0 whitespace-nowrap font-mono text-xs font-medium text-[var(--nook-ink)]">
              {PRODUCTION_CARD_EFFORT_POINTS} pts
            </span>
          </div>

          <div className="flex items-center justify-between gap-3 rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] px-3.5 py-2.5">
            <span className="text-xs text-[var(--nook-ink-muted)]">
              {locale === "pt"
                ? "Escrita de Kanji, Reescrita e Produção (acerto)"
                : "Kanji Write, Transform and Produce (right)"}
            </span>
            <span className="shrink-0 whitespace-nowrap font-mono text-xs font-medium text-[var(--nook-ink)]">
              {SENTENCE_CARD_EFFORT_POINTS} pts
            </span>
          </div>

          <div className="flex items-center justify-between gap-3 rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] px-3.5 py-2.5">
            <span className="text-xs text-[var(--nook-ink-muted)]">
              {locale === "pt"
                ? "Leitura ou capítulo (até 2× / semana)"
                : "Reading or chapter (up to 2× / week)"}
            </span>
            <span className="shrink-0 whitespace-nowrap font-mono text-xs font-medium text-[var(--nook-accent)]">
              +{SHORT_READ_EFFORT_POINTS} pts
            </span>
          </div>

          <div className="flex items-center justify-between gap-3 rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] px-3.5 py-2.5">
            <span className="text-xs text-[var(--nook-ink-muted)]">
              {locale === "pt"
                ? "Vídeo assistido (até 2× / semana)"
                : "Video watched (up to 2× / week)"}
            </span>
            <span className="shrink-0 whitespace-nowrap font-mono text-xs font-medium text-[var(--nook-accent)]">
              +{WATCH_VIDEO_EFFORT_POINTS} pts
            </span>
          </div>

          <div className="flex items-center justify-between gap-3 rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] px-3.5 py-2.5">
            <span className="text-xs text-[var(--nook-ink-muted)]">
              {locale === "pt"
                ? "Conversa por voz (1× / semana)"
                : "Voice chat (1× / week)"}
            </span>
            <span className="shrink-0 whitespace-nowrap font-mono text-xs font-medium text-[var(--nook-accent)]">
              +{VOICE_CHAT_EFFORT_POINTS} pts
            </span>
          </div>

          <div className="flex items-center justify-between gap-3 rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] px-3.5 py-2.5">
            <span className="text-xs text-[var(--nook-ink-muted)]">
              {locale === "pt"
                ? "Redação concluída"
                : "Completed essay"}
            </span>
            <span className="shrink-0 whitespace-nowrap font-mono text-xs font-medium text-[var(--nook-accent)]">
              +{ESSAY_EFFORT_POINTS} pts
            </span>
          </div>

          <div className="flex items-center justify-between gap-3 rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] px-3.5 py-2.5">
            <span className="text-xs text-[var(--nook-ink-muted)]">
              {locale === "pt"
                ? "A cada 3 redações (nota 80+)"
                : "Every 3 essays (80+ score)"}
            </span>
            <span className="shrink-0 whitespace-nowrap font-mono text-xs font-medium text-[var(--nook-accent)]">
              {locale === "pt" ? "+1 flor especial" : "+1 special bloom"}
            </span>
          </div>

          <div className="flex items-center justify-between gap-3 rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] px-3.5 py-2.5">
            <span className="text-xs text-[var(--nook-ink-muted)]">
              {locale === "pt"
                ? "Domínio de lição (todos do Sprint 4× certos)"
                : "Lesson mastery (all Sprint cards 4× right)"}
            </span>
            <span className="shrink-0 whitespace-nowrap font-mono text-xs font-medium text-[var(--nook-accent)]">
              {locale === "pt" ? "+1 flor especial" : "+1 special bloom"}
            </span>
          </div>

          <div className="flex items-center justify-between gap-3 rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] px-3.5 py-2.5">
            <span className="text-xs text-[var(--nook-ink-muted)]">
              {locale === "pt"
                ? "Domínio de revisão (todos de Manutenção perenes)"
                : "Backlog mastery (all Maintenance cards perennial)"}
            </span>
            <span className="shrink-0 whitespace-nowrap font-mono text-xs font-medium text-[var(--nook-accent)]">
              {locale === "pt" ? "+1 flor especial" : "+1 special bloom"}
            </span>
          </div>

          {isAdmin && (
            <div className="flex items-center justify-between gap-3 rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] px-3.5 py-2.5 sm:col-span-2">
              <span className="text-xs text-[var(--nook-ink-muted)]">
                {locale === "pt"
                  ? "Pomar (leitura PT / EN, acerto)"
                  : "Orchard (PT / EN reading, right)"}
              </span>
              <span className="shrink-0 whitespace-nowrap font-mono text-xs font-medium text-[var(--nook-ink)]">
                {locale === "pt"
                  ? "10 / estágio (40 para colher)"
                  : "10 / stage (40 to harvest)"}
              </span>
            </div>
          )}
        </div>
      </section>

      {/* Lesson stages and FSRS */}
      <section className="space-y-3 rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)] px-5 py-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-medium text-[var(--nook-ink)]">
            {locale === "pt" ? "Etapas das lições e FSRS" : "Lesson stages and FSRS"}
          </h2>
          <span className="text-xs text-[var(--nook-ink-subtle)]">
            {locale === "pt"
              ? "Todas usam FSRS binário (Errei = Again, Acertei = Good)"
              : "Every stage runs on binary FSRS (Wrong = Again, Right = Good)"}
          </span>
        </div>

        <div className="space-y-2">
          <div className="space-y-1 rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] px-3.5 py-2.5">
            <span className="inline-flex rounded-md border border-[var(--nook-warn-border)] bg-[var(--nook-warn-soft)] px-2 py-0.5 text-[11px] font-medium text-[var(--nook-warn)]">
              {locale === "pt" ? "Vocabulário" : "Vocab prep"}
            </span>
            <p className="text-xs leading-relaxed text-[var(--nook-ink-muted)]">
              {locale === "pt"
                ? "Prepare o vocabulário de uma lição antes da aula. Só cartões de vocabulário ficam priorizados até 4 acertos seguidos (errar antes de 4 zera o contador). Ao chegar em 4, o cartão segue no FSRS normal e entra direto no modo Sprint."
                : "Pre-learn a lesson’s vocabulary before class. Vocab cards stay prioritized until 4 right in a row (a miss before 4 resets to 0). Once a card hits 4, it moves to normal FSRS and carries straight into Sprint mode."}
            </p>
          </div>

          <div className="space-y-1 rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] px-3.5 py-2.5">
            <span className="inline-flex rounded-md border border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)] px-2 py-0.5 text-[11px] font-medium text-[var(--nook-accent)]">
              Sprint
            </span>
            <p className="text-xs leading-relaxed text-[var(--nook-ink-muted)]">
              {locale === "pt"
                ? "Prioriza a lição aprendida mais recentemente em todos os tipos de cartão. Os cartões ficam priorizados até 4 acertos seguidos (errar antes de 4 zera o contador). Quando todos chegam em 4, a lição passa para Manutenção."
                : "Prioritizes your most recently learned lesson across all card types. Cards stay prioritized until 4 right in a row (a miss before 4 resets to 0). Once every card hits 4, the lesson graduates to Maintenance."}
            </p>
          </div>

          <div className="space-y-1 rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] px-3.5 py-2.5">
            <span className="inline-flex rounded-md border border-[var(--nook-perennial-border)] bg-[var(--nook-perennial-soft)] px-2 py-0.5 text-[11px] font-medium text-[var(--nook-perennial)]">
              {locale === "pt" ? "Manutenção" : "Maintenance"}
            </span>
            <p className="text-xs leading-relaxed text-[var(--nook-ink-muted)]">
              {locale === "pt"
                ? "Lições concluídas no FSRS de longo prazo. Cartões do backlog acertados de primeira saltam 30+ dias (caso contrário, seguem o FSRS normal). Um intervalo de 21+ dias marca o cartão como Perene e erros repetidos aparecem em Pontos de atenção."
                : "Completed lessons on long-term FSRS. Backlog cards answered right on first sight jump 30+ days (otherwise they follow normal FSRS). A 21+ day interval marks a card Perennial, and repeated misses surface in Weak spots."}
            </p>
          </div>
        </div>
      </section>

      {/* Study stream exercise ratios */}
      <section className="space-y-3 rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)] px-5 py-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-medium text-[var(--nook-ink)]">
            {locale === "pt" ? "Fluxo de estudo" : "Study stream"}
          </h2>
          <span className="text-xs text-[var(--nook-ink-subtle)]">
            {locale === "pt"
              ? "No modo Todos, idiomas se intercalam conforme os cartões pendentes"
              : "In All mode, languages weave proportionally to your due cards"}
          </span>
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          <div className="space-y-2 rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] p-3.5">
            <div className="text-xs font-semibold text-[var(--nook-ink)]">
              {t.common.japanese}
            </div>
            <div className="space-y-1.5 text-xs">
              <div className="flex items-center justify-between gap-3">
                <span className="text-[var(--nook-ink-muted)]">
                  {locale === "pt" ? "Vocabulário e Leitura" : "Vocab and Read"}
                </span>
                <span className="font-mono font-medium text-[var(--nook-ink)]">40%</span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-[var(--nook-ink-muted)]">
                  {locale === "pt" ? "Escrita" : "Write"}
                </span>
                <span className="font-mono font-medium text-[var(--nook-ink)]">40%</span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-[var(--nook-ink-muted)]">
                  {locale === "pt"
                    ? "Gramática (Lacuna, Reescrita, Nuance, Produção)"
                    : "Grammar (Cloze, Transform, Nuance, Produce)"}
                </span>
                <span className="shrink-0 font-mono font-medium text-[var(--nook-ink)]">16%</span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-[var(--nook-ink-muted)]">
                  {locale === "pt" ? "Escuta e Fala" : "Listen and Speak"}
                </span>
                <span className="shrink-0 font-mono font-medium text-[var(--nook-ink)]">4%</span>
              </div>
            </div>
          </div>

          <div className="space-y-2 rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] p-3.5">
            <div className="text-xs font-semibold text-[var(--nook-ink)]">
              {t.common.french}
            </div>
            <div className="space-y-1.5 text-xs">
              <div className="flex items-center justify-between gap-3">
                <span className="text-[var(--nook-ink-muted)]">
                  {locale === "pt" ? "Lacuna" : "Cloze"}
                </span>
                <span className="shrink-0 font-mono font-medium text-[var(--nook-ink)]">33%</span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-[var(--nook-ink-muted)]">
                  {locale === "pt"
                    ? "Reescrita, Nuance e Produção"
                    : "Transform, Nuance, and Produce"}
                </span>
                <span className="shrink-0 font-mono font-medium text-[var(--nook-ink)]">33%</span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-[var(--nook-ink-muted)]">
                  {locale === "pt" ? "Escuta e Fala" : "Listen and Speak"}
                </span>
                <span className="shrink-0 font-mono font-medium text-[var(--nook-ink)]">22%</span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-[var(--nook-ink-muted)]">
                  {locale === "pt" ? "Vocabulário" : "Vocab"}
                </span>
                <span className="shrink-0 font-mono font-medium text-[var(--nook-ink)]">11%</span>
              </div>
            </div>
          </div>
        </div>

        <ul className="space-y-1.5 pt-0.5 text-xs leading-relaxed text-[var(--nook-ink-muted)]">
          <li className="flex items-start gap-2">
            <span
              aria-hidden="true"
              className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--nook-accent)]"
            />
            <span>
              <strong className="font-medium text-[var(--nook-ink)]">
                {locale === "pt" ? "Com os três ativos:" : "All three active:"}
              </strong>{" "}
              {locale === "pt"
                ? "alterna 1 Vocabulário, 1 Sprint e 1 Manutenção."
                : "weaves 1 Vocab prep, 1 Sprint, and 1 Maintenance."}
            </span>
          </li>
          <li className="flex items-start gap-2">
            <span
              aria-hidden="true"
              className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--nook-accent)]"
            />
            <span>
              <strong className="font-medium text-[var(--nook-ink)]">
                {locale === "pt"
                  ? "Só Vocabulário ou só Sprint:"
                  : "Vocab prep or Sprint only:"}
              </strong>{" "}
              {locale === "pt"
                ? "alterna 2 de Vocabulário (ou 2 de Sprint) para cada 1 de Manutenção."
                : "weaves 2 Vocab prep (or 2 Sprint) for every 1 Maintenance."}
            </span>
          </li>
          <li className="flex items-start gap-2">
            <span
              aria-hidden="true"
              className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--nook-accent)]"
            />
            <span>
              <strong className="font-medium text-[var(--nook-ink)]">
                {locale === "pt" ? "Ordem na Manutenção:" : "Maintenance order:"}
              </strong>{" "}
              {locale === "pt"
                ? "cartões pendentes primeiro, depois lições concluídas."
                : "due cards first, then completed lessons."}
            </span>
          </li>
        </ul>
      </section>

      {/* Essays and Voice Chat */}
      <section className="space-y-3 rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)] px-5 py-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-medium text-[var(--nook-ink)]">
            {locale === "pt" ? "Redações e Conversa por voz" : "Essays and Voice Chat"}
          </h2>
          <span className="text-xs text-[var(--nook-ink-subtle)]">
            {locale === "pt"
              ? "No modo Todos, os idiomas alternam entre japonês e francês a cada sessão concluída"
              : "In All mode, languages alternate between Japanese and French after each completed session"}
          </span>
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          <div className="space-y-2 rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] p-3.5">
            <div className="text-xs font-semibold text-[var(--nook-ink)]">
              {locale === "pt" ? "Redações em japonês" : "Japanese essays"}
            </div>
            <div className="space-y-1.5 text-xs">
              <div className="flex items-center justify-between gap-3">
                <span className="text-[var(--nook-ink-muted)]">
                  {locale === "pt" ? "Gramática" : "Grammar"}
                </span>
                <span className="font-mono font-medium text-[var(--nook-ink)]">40%</span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-[var(--nook-ink-muted)]">Kanji</span>
                <span className="font-mono font-medium text-[var(--nook-ink)]">40%</span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-[var(--nook-ink-muted)]">
                  {locale === "pt" ? "Naturalidade" : "Naturalness"}
                </span>
                <span className="font-mono font-medium text-[var(--nook-ink)]">20%</span>
              </div>
            </div>
          </div>

          <div className="space-y-2 rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] p-3.5">
            <div className="text-xs font-semibold text-[var(--nook-ink)]">
              {locale === "pt" ? "Redações em francês" : "French essays"}
            </div>
            <div className="space-y-1.5 text-xs">
              <div className="flex items-center justify-between gap-3">
                <span className="text-[var(--nook-ink-muted)]">
                  {locale === "pt" ? "Gramática" : "Grammar"}
                </span>
                <span className="font-mono font-medium text-[var(--nook-ink)]">30%</span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-[var(--nook-ink-muted)]">
                  {locale === "pt" ? "Naturalidade" : "Naturalness"}
                </span>
                <span className="font-mono font-medium text-[var(--nook-ink)]">30%</span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-[var(--nook-ink-muted)]">
                  {locale === "pt" ? "Concordância" : "Agreement"}
                </span>
                <span className="font-mono font-medium text-[var(--nook-ink)]">15%</span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-[var(--nook-ink-muted)]">
                  {locale === "pt" ? "Grafia" : "Spelling"}
                </span>
                <span className="font-mono font-medium text-[var(--nook-ink)]">15%</span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-[var(--nook-ink-muted)]">
                  {locale === "pt" ? "Acentos" : "Accents"}
                </span>
                <span className="font-mono font-medium text-[var(--nook-ink)]">10%</span>
              </div>
            </div>
          </div>

          <div className="space-y-2 rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] p-3.5">
            <div className="text-xs font-semibold text-[var(--nook-ink)]">
              {locale === "pt" ? "Conversa por voz (JP e FR)" : "Voice chat (JP and FR)"}
            </div>
            <div className="space-y-1.5 text-xs">
              <div className="flex items-center justify-between gap-3">
                <span className="text-[var(--nook-ink-muted)]">
                  {locale === "pt" ? "Gramática" : "Grammar"}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-[var(--nook-ink-muted)]">
                  {locale === "pt" ? "Vocabulário" : "Vocabulary"}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-[var(--nook-ink-muted)]">
                  {locale === "pt" ? "Naturalidade" : "Naturalness"}
                </span>
              </div>
            </div>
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
            <span className="inline-flex items-center gap-1">
              <kbd className="rounded border border-[var(--nook-border)] bg-[var(--nook-bg)] px-1.5 py-0.5 font-mono text-[11px] text-[var(--nook-ink)]">
                {locale === "pt" ? "Espaço" : "Space"}
              </kbd>
              <span>/</span>
              <kbd className="rounded border border-[var(--nook-border)] bg-[var(--nook-bg)] px-1.5 py-0.5 font-mono text-[11px] text-[var(--nook-ink)]">
                Enter
              </kbd>
            </span>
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
            <span className="inline-flex items-center gap-1">
              <kbd className="rounded border border-[var(--nook-border)] bg-[var(--nook-bg)] px-1.5 py-0.5 font-mono text-[11px] text-[var(--nook-ink)]">
                Z
              </kbd>
              <span>/</span>
              <kbd className="rounded border border-[var(--nook-border)] bg-[var(--nook-bg)] px-1.5 py-0.5 font-mono text-[11px] text-[var(--nook-ink)]">
                ⌘/Ctrl+Z
              </kbd>
            </span>
            <span>{locale === "pt" ? "Desfazer último cartão" : "Undo last card"}</span>
          </div>
        </div>
      </section>

      {/* Credits */}
      <section className="space-y-1.5 rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)] px-5 py-4">
        <h3 className="text-sm font-medium text-[var(--nook-ink)]">
          {locale === "pt" ? "Créditos" : "Credits"}
        </h3>
        <p className="text-xs leading-relaxed text-[var(--nook-ink-muted)]">
          {locale === "pt" ? (
            <>
              Os dados de ordem dos traços de kanji e kana são derivados do{" "}
              <a
                href="https://kanjivg.tagaini.net"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[var(--nook-ink)] underline decoration-dotted underline-offset-2 transition-colors hover:text-[var(--nook-accent)]"
              >
                KanjiVG
              </a>{" "}
              por Ulrich Apel, licenciado sob{" "}
              <a
                href="https://creativecommons.org/licenses/by-sa/3.0/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[var(--nook-ink)] underline decoration-dotted underline-offset-2 transition-colors hover:text-[var(--nook-accent)]"
              >
                CC BY-SA 3.0
              </a>
              .
            </>
          ) : (
            <>
              Kanji and kana stroke order data is derived from{" "}
              <a
                href="https://kanjivg.tagaini.net"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[var(--nook-ink)] underline decoration-dotted underline-offset-2 transition-colors hover:text-[var(--nook-accent)]"
              >
                KanjiVG
              </a>{" "}
              by Ulrich Apel, licensed under{" "}
              <a
                href="https://creativecommons.org/licenses/by-sa/3.0/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[var(--nook-ink)] underline decoration-dotted underline-offset-2 transition-colors hover:text-[var(--nook-accent)]"
              >
                CC BY-SA 3.0
              </a>
              .
            </>
          )}
        </p>
      </section>
    </div>
  );
}
