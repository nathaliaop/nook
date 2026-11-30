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
        summary: "Recordação em frase de contexto — toque para virar e marque Errei ou Acertei.",
        exampleTag: "MNN L33 · Vocabulário",
        exampleFront: "伝える (つたえる)",
        exampleDetail: "transmitir, dar um recado — 田中さんに伝えていただけませんか。",
      },
      {
        type: "nuance",
        label: "Nuance",
        quickEligible: true,
        summary: "Escolha a formulação mais natural entre expressões parecidas com explicação na hora.",
        exampleTag: "MNN L33 · Nuance",
        exampleFront: "Pedir com delicadeza a um colega para passar um recado:",
        exampleDetail: "「伝えていただけませんか」 vs 「伝えなさい」 (tom de ordem)",
      },
      {
        type: "reading",
        label: "Leitura",
        quickEligible: true,
        summary: "Frase natural com furigana sob demanda — toque em qualquer kanji quando precisar de dica.",
        exampleTag: "MNN L32 · Leitura",
        exampleFront: "明日は雨が降るかもしれません。",
        exampleDetail: "Toque em qualquer kanji para espiar a leitura e vire para confirmar o sentido.",
      },
      {
        type: "kanji",
        label: "Kanji",
        quickEligible: true,
        summary: "Tela generosa para caneta ou dedo no modo livre com verificação automática de traços e guias opcionais.",
        exampleTag: "BKB L16 · Kanji",
        exampleFront: "[と]める — parar",
        exampleDetail: "Escreva 止 — a ordem e a direção dos traços são verificadas automaticamente.",
      },
      {
        type: "cloze",
        label: "Lacuna",
        quickEligible: false,
        summary: "Preencha a forma conjugada exata no contexto (verificação automática); pausado em Só rápidos.",
        exampleTag: "Défi 3 U5 · Lacuna",
        exampleFront: "Bien qu’il _____ (pleuvoir), nous sortons marcher.",
        exampleDetail: "Resposta: pleuve (subjonctif présent após bien que — equivale ao subjuntivo em português).",
      },
      {
        type: "transform",
        label: "Reescrita",
        quickEligible: false,
        aiOnly: true,
        summary: "Reescreva uma frase usando a estrutura-alvo com checagem de naturalidade por IA. Disponível em contas com IA ativada.",
        exampleTag: "MNN L32 · Reescrita",
        exampleFront: "Reescreva como um conselho gentil: 毎日少し運動します。",
        exampleDetail: "毎日少し運動したほうがいいですよ。",
      },
      {
        type: "produce",
        label: "Produção",
        quickEligible: false,
        aiOnly: true,
        summary: "Crie sua própria frase usando o padrão da lição — checada por IA quanto à naturalidade. Disponível em contas com IA ativada.",
        exampleTag: "Défi 3 U4 · Produção",
        exampleFront: "Escreva uma frase usando en + gérondif.",
        exampleDetail: "J’apprends beaucoup en lisant un peu chaque matin.",
      },
      {
        type: "speak",
        label: "Fala",
        quickEligible: true,
        summary: "Fale a frase em voz alta com áudio de referência — funciona com reconhecimento do navegador (sem IA) ou análise de pronúncia por IA em contas habilitadas. Pausado ao desmarcar Posso falar.",
        exampleTag: "MNN L33 · Fala",
        exampleFront: "田中さんは今席を外しています。",
        exampleDetail: "Ouça a frase modelo, toque para falar e confira sua pronúncia.",
      },
      {
        type: "listen",
        label: "Escuta",
        quickEligible: true,
        summary: "Compreensão focada em áudio com clipes variados, alternativas embaralhadas e opção Ouvir devagar — usa áudio neural em cache com fallback offline do navegador (sem IA). Pausado ao desmarcar Posso ouvir.",
        exampleTag: "MNN L32 · Escuta",
        exampleFront: "O que a pessoa está sugerindo?",
        exampleDetail: "Ouça primeiro, escolha a melhor opção e depois veja a transcrição e a nota gramatical.",
      },
    ];
  }

  return [
    {
      type: "vocab",
      label: "Vocab",
      quickEligible: true,
      summary: "Contextual sentence recall — tap to flip, then mark Wrong or Right.",
      exampleTag: "MNN L33 · Vocab",
      exampleFront: "伝える (つたえる)",
      exampleDetail: "to convey, to pass on a message — 田中さんに伝えていただけませんか。",
    },
    {
      type: "nuance",
      label: "Nuance",
      quickEligible: true,
      summary: "Pick the natural phrasing between close textbook cousins with instant explanation.",
      exampleTag: "MNN L33 · Nuance",
      exampleFront: "Politely ask a colleague to pass along a message:",
      exampleDetail: "「伝えていただけませんか」 vs 「伝えなさい」 (commanding)",
    },
    {
      type: "reading",
      label: "Reading",
      quickEligible: true,
      summary: "Natural sentence with tap-to-reveal furigana only when you actually need a hint.",
      exampleTag: "MNN L32 · Reading",
      exampleFront: "明日は雨が降るかもしれません。",
      exampleDetail: "Tap any kanji to peek at its reading, then flip to check meaning.",
    },
    {
      type: "kanji",
      label: "Kanji",
      quickEligible: true,
      summary: "Generous stylus-friendly Freestyle canvas with automatic stroke order checks and Guided stroke overlays.",
      exampleTag: "BKB L16 · Kanji",
      exampleFront: "[と]める — to stop",
      exampleDetail: "Draw 止 — stroke order and direction are checked automatically.",
    },
    {
      type: "cloze",
      label: "Cloze",
      quickEligible: false,
      summary: "Fill the exact conjugated form in context (auto-checked); paused during Quick only.",
      exampleTag: "Défi 3 U5 · Cloze",
      exampleFront: "Bien qu’il _____ (pleuvoir), nous sortons marcher.",
      exampleDetail: "Target: pleuve (subjonctif présent after bien que).",
    },
    {
      type: "transform",
      label: "Transform",
      quickEligible: false,
      aiOnly: true,
      summary: "Rewrite a sentence into a target grammar structure with automatic AI naturalness check. Included on AI-enabled accounts only (hidden otherwise).",
      exampleTag: "MNN L32 · Transform",
      exampleFront: "Rewrite as gentle advice: 毎日少し運動します。",
      exampleDetail: "毎日少し運動したほうがいいですよ。",
    },
    {
      type: "produce",
      label: "Produce",
      quickEligible: false,
      aiOnly: true,
      summary: "Write your own original sentence using a target pattern — checked by AI for naturalness. Included on AI-enabled accounts only (hidden otherwise).",
      exampleTag: "Défi 3 U4 · Produce",
      exampleFront: "Write one sentence using en + gérondif.",
      exampleDetail: "J’apprends beaucoup en lisant un peu chaque matin.",
    },
    {
      type: "speak",
      label: "Speak",
      quickEligible: true,
      summary: "Speak target phrases aloud with TTS audio — uses browser speech recognition for everyone (no AI required), or native AI audio pronunciation checks on AI-enabled accounts. Paused when Can speak is unchecked.",
      exampleTag: "MNN L33 · Speak",
      exampleFront: "田中さんは今席を外しています。",
      exampleDetail: "Listen to the model phrase, tap to speak, and verify your phrasing.",
    },
    {
      type: "listen",
      label: "Listen",
      quickEligible: true,
      summary: "Audio-first comprehension with rotating clips, shuffled choices, and an understated Play slowly option — uses cached neural audio with automatic offline browser fallback (no AI required). Paused when Can listen is unchecked.",
      exampleTag: "MNN L32 · Listen",
      exampleFront: "What is the speaker suggesting?",
      exampleDetail: "Listen first, pick the best match, then reveal the transcript and grammar note.",
    },
  ];
}

export default function AboutPage() {
  const { t, locale } = useMessages();
  const [activeType, setActiveType] = useState<ExerciseType>("vocab");
  const previews = getExercisePreviews(locale);
  const current = previews.find((e) => e.type === activeType) ?? previews[0];

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-lg font-semibold text-[var(--nook-ink)]">{t.about.title}</h1>
        <p className="text-xs leading-relaxed text-[var(--nook-ink-muted)]">
          {t.about.subtitle}
        </p>
      </div>

      {/* 3 short principle tiles */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="space-y-1 rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)] p-4">
          <div className="text-xs font-semibold text-[var(--nook-accent)]">
            {locale === "pt" ? "Recordação inteligente" : "Smart recall"}
          </div>
          <p className="text-xs leading-relaxed text-[var(--nook-ink-muted)]">
            {locale === "pt"
              ? "Respostas digitadas, desenhadas, de escolha, escuta e fala são verificadas na hora; cartões de reconhecimento usam Errei ou Acertei. JP equilibra 40% vocabulário / 40% kanji / 20% gramática ativa; FR prioriza conjugação em Lacuna e gramática ativa (Leitura fica em Mesa → Ler)."
              : "Typed, drawn, choice, listening, and spoken answers check automatically; recognition cards use simple Wrong or Right. JP leans 40% vocab / 40% kanji / 20% active grammar recall; FR prioritizes conjugation Cloze and active grammar, with Listen and Speak sprinkled in (Reading lives in Desk → Read)."}
          </p>
        </div>

        <div className="space-y-1 rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)] p-4">
          <div className="text-xs font-semibold text-[var(--nook-accent)]">
            {locale === "pt" ? "Zero culpa" : "Zero guilt"}
          </div>
          <p className="text-xs leading-relaxed text-[var(--nook-ink-muted)]">
            {locale === "pt"
              ? "Sem ofensivas, sem contadores vermelhos de atraso — e suas plantas nunca murcham quando a rotina aperta."
              : "No streaks, no red overdue counters, and plants never wilt when life gets busy."}
          </p>
        </div>

        <div className="space-y-1 rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)] p-4">
          <div className="text-xs font-semibold text-[var(--nook-accent)]">
            {locale === "pt" ? "Seus livros didáticos" : "Your textbooks"}
          </div>
          <p className="text-xs leading-relaxed text-[var(--nook-ink-muted)]">
            {locale === "pt"
              ? "Baseado em Minna no Nihongo, Basic Kanji Book, Défi e nas suas próprias anotações do Google Docs."
              : "Grounded in Minna no Nihongo, Basic Kanji Book, Défi, and your own class Google Docs."}
          </p>
        </div>
      </div>

      {/* Interactive visual Exercise Types pill switcher */}
      <section className="space-y-4 rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)] p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-semibold text-[var(--nook-ink)]">
            {t.about.exerciseTypesHeading}
          </h2>
          <span className="text-xs text-[var(--nook-ink-subtle)]">
            {locale === "pt" ? "Toque em um formato para ver" : "Tap any format to preview"}
          </span>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {previews.map((ex) => {
            const selected = ex.type === activeType;
            return (
              <button
                key={ex.type}
                type="button"
                onClick={() => setActiveType(ex.type)}
                className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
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

        {/* Miniature live card preview */}
        <div className="space-y-3 rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-mono text-[var(--nook-ink-muted)]">
              {current.exampleTag}
            </span>
            <div className="flex flex-wrap items-center gap-1.5">
              {current.aiOnly ? (
                <span className="rounded-md border border-[var(--nook-border)] bg-[var(--nook-surface)] px-2 py-0.5 text-[11px] font-medium text-[var(--nook-ink-muted)]">
                  {t.common.aiInviteOnly}
                </span>
              ) : (
                <span className="rounded-md border border-[var(--nook-border)] bg-[var(--nook-surface)] px-2 py-0.5 text-[11px] font-medium text-[var(--nook-ink-subtle)]">
                  {t.common.worksWithoutAi}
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
          <div className="text-base font-medium text-[var(--nook-ink)]">
            {current.exampleFront}
          </div>
          <div className="text-xs text-[var(--nook-ink-muted)]">
            {current.exampleDetail}
          </div>
          <div className="border-t border-[var(--nook-border)] pt-2.5 text-xs text-[var(--nook-ink-subtle)]">
            {current.summary}
          </div>
        </div>
      </section>

      {/* Open visual reference cards */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="space-y-1.5 rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)] p-5">
          <h3 className="text-sm font-semibold text-[var(--nook-ink)]">
            {t.about.sprintAndMaintenanceTitle}
          </h3>
          <p className="text-xs leading-relaxed text-[var(--nook-ink-muted)]">
            {t.about.sprintAndMaintenanceBody}
          </p>
        </div>

        <div className="space-y-1.5 rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)] p-5">
          <h3 className="text-sm font-semibold text-[var(--nook-ink)]">
            {t.about.weakSpotsTitle}
          </h3>
          <p className="text-xs leading-relaxed text-[var(--nook-ink-muted)]">
            {t.about.weakSpotsBody}
          </p>
        </div>

        <div className="space-y-1.5 rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)] p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-semibold text-[var(--nook-ink)]">
              {t.about.deskTitle}
            </h3>
            <span className="rounded-md border border-[var(--nook-border)] bg-[var(--nook-bg)] px-2 py-0.5 text-[11px] font-medium text-[var(--nook-ink-muted)]">
              {t.about.deskBadge}
            </span>
          </div>
          <p className="text-xs leading-relaxed text-[var(--nook-ink-muted)]">
            {t.about.deskBody}
          </p>
        </div>

        <div className="space-y-1.5 rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)] p-5">
          <h3 className="text-sm font-semibold text-[var(--nook-ink)]">
            {t.about.livingGardenTitle}
          </h3>
          <p className="text-xs leading-relaxed text-[var(--nook-ink-muted)]">
            {t.about.livingGardenBody}
          </p>
          <p className="pt-0.5 text-[11px] leading-relaxed text-[var(--nook-ink-subtle)]">
            {t.about.livingGardenEffortNote}
          </p>
        </div>

        <div className="space-y-1.5 rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)] p-5">
          <h3 className="text-sm font-semibold text-[var(--nook-ink)]">
            {t.about.togglesTitle}
          </h3>
          <p className="text-xs leading-relaxed text-[var(--nook-ink-muted)]">
            {t.about.togglesBody}
          </p>
        </div>

        <div className="space-y-1.5 rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)] p-5">
          <h3 className="text-sm font-semibold text-[var(--nook-ink)]">
            {t.about.tripTitle}
          </h3>
          <p className="text-xs leading-relaxed text-[var(--nook-ink-muted)]">
            {t.about.tripBody}
          </p>
        </div>

        <div className="space-y-2.5 rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)] p-5 sm:col-span-2">
          <h3 className="text-sm font-semibold text-[var(--nook-ink)]">
            {locale === "pt" ? "Atalhos de teclado" : "Keyboard shortcuts"}
          </h3>
          <div className="grid grid-cols-1 gap-x-6 gap-y-2 text-xs text-[var(--nook-ink-muted)] sm:grid-cols-2">
            <div className="flex items-center gap-2">
              <kbd className="rounded border border-[var(--nook-border)] bg-[var(--nook-bg)] px-1.5 py-0.5 font-mono text-[11px] text-[var(--nook-ink)]">
                Space
              </kbd>
              <span>
                {locale === "pt"
                  ? "Revelar (Vocabulário, Leitura)"
                  : "Reveal (Vocab, Reading)"}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1">
                <kbd className="rounded border border-[var(--nook-border)] bg-[var(--nook-bg)] px-1.5 py-0.5 font-mono text-[11px] text-[var(--nook-ink)]">
                  1
                </kbd>
                <span>/</span>
                <kbd className="rounded border border-[var(--nook-border)] bg-[var(--nook-bg)] px-1.5 py-0.5 font-mono text-[11px] text-[var(--nook-ink)]">
                  2
                </kbd>
              </span>
              <span>
                {locale === "pt"
                  ? "Errei / Acertei (Vocabulário, Leitura)"
                  : "Wrong / Right (Vocab, Reading)"}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <kbd className="rounded border border-[var(--nook-border)] bg-[var(--nook-bg)] px-1.5 py-0.5 font-mono text-[11px] text-[var(--nook-ink)]">
                Enter
              </kbd>
              <span>
                {locale === "pt"
                  ? "Continuar (Nuance, Escuta, Lacuna, Reescrita, Produção)"
                  : "Continue (Nuance, Listen, Cloze, Transform, Produce)"}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <kbd className="rounded border border-[var(--nook-border)] bg-[var(--nook-bg)] px-1.5 py-0.5 font-mono text-[11px] text-[var(--nook-ink)]">
                Z
              </kbd>
              <span>
                {locale === "pt"
                  ? "Desfazer na janela de 5s (ou ⌘/Ctrl+Z)"
                  : "Undo during the 5s rescue window (or ⌘/Ctrl+Z)"}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
