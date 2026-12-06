"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useNook } from "@/context/NookProvider";
import { useMessages } from "@/i18n/useMessages";
import { computeCardLifecycleStats } from "@/lib/fsrs";

function formatPct(count: number, total: number, locale: "en" | "pt"): string {
  if (total <= 0 || count <= 0) return "0%";
  const raw = (count / total) * 100;
  const formatted = raw < 10 ? raw.toFixed(1) : Math.round(raw).toString();
  return locale === "pt" ? `${formatted.replace(".", ",")}%` : `${formatted}%`;
}

function formatNum(n: number, locale: "en" | "pt"): string {
  return n.toLocaleString(locale === "pt" ? "pt-BR" : "en-US");
}

function computeBarWidths(counts: number[], total: number): number[] {
  if (total <= 0) return counts.map(() => 0);
  // Give each non-zero segment a subtle minimum sliver (2.5%) so active stages stay visible
  const minSliver = 2.5;
  const raw = counts.map((c) => (c > 0 ? Math.max(minSliver, (c / total) * 100) : 0));
  const sum = raw.reduce((acc, v) => acc + v, 0);
  if (sum <= 0) return raw;
  return raw.map((v) => (v / sum) * 100);
}

export function GardenCardStats() {
  const { state, allItems, langFilter, aiAllowed } = useNook();
  const { locale } = useMessages();
  const isPt = locale === "pt";
  const [sprintOpen, setSprintOpen] = useState(false);
  const [vocabPrepOpen, setVocabPrepOpen] = useState(false);

  const stats = useMemo(
    () =>
      computeCardLifecycleStats({
        items: allItems,
        unitStates: state.unitStates,
        reviewStates: state.reviewStates,
        langFilter,
        aiEnabled: aiAllowed,
        defiUnlockedLessons: state.settings.defiUnlockedLessons,
        defiSprintLessons: state.settings.defiSprintLessons,
        defiVocabPrepLessons: state.settings.defiVocabPrepLessons,
      }),
    [
      allItems,
      state.unitStates,
      state.reviewStates,
      langFilter,
      aiAllowed,
      state.settings.defiUnlockedLessons,
      state.settings.defiSprintLessons,
      state.settings.defiVocabPrepLessons,
    ]
  );

  if (stats.totalUnlocked === 0) return null;

  const [wKnown, wMaint, wSprint, wVocab, wUnrev] = computeBarWidths(
    [stats.known, stats.maintenance, stats.sprint, stats.vocabPrep, stats.unreviewed],
    stats.totalUnlocked
  );

  const renderStepChips = (steps: [number, number, number, number, number]) => (
    <div className="mt-2 ml-4 flex flex-wrap gap-1.5 text-xs">
      {[0, 1, 2, 3].map((step) => (
        <span
          key={step}
          className="rounded-md border border-[var(--nook-border)] bg-[var(--nook-bg)] px-2 py-0.5 font-mono tabular-nums text-[var(--nook-ink-muted)]"
        >
          {step}x: {formatNum(steps[step], locale)}
        </span>
      ))}
      <span className="rounded-md border border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)] px-2 py-0.5 font-mono tabular-nums text-[var(--nook-accent)]">
        {isPt
          ? `4x prontos: ${formatNum(steps[4], locale)}`
          : `4x done: ${formatNum(steps[4], locale)}`}
      </span>
    </div>
  );

  return (
    <section className="rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)] p-4 sm:p-5 space-y-3.5">
      <div className="flex items-baseline justify-between gap-2">
        <h2 className="text-sm font-semibold text-[var(--nook-ink)]">
          {isPt ? "Seus cartões" : "Your cards"}
        </h2>
        <span className="font-mono text-xs tabular-nums text-[var(--nook-ink-muted)]">
          {formatNum(stats.totalUnlocked, locale)}{" "}
          {isPt ? "liberados" : "unlocked"}
        </span>
      </div>

      {/* Calm 5-stage botanical bar */}
      <div
        className="flex h-2 w-full overflow-hidden rounded-full border border-[var(--nook-border)] bg-[var(--nook-bg)]"
        role="img"
        aria-label={
          isPt
            ? `${stats.totalUnlocked} cartões liberados`
            : `${stats.totalUnlocked} unlocked cards`
        }
      >
        {wKnown > 0 && (
          <div
            style={{ width: `${wKnown}%` }}
            className="bg-[var(--nook-accent)]"
            title={`${isPt ? "Perenes (21d+)" : "Perennials (21d+)"}: ${stats.known}`}
          />
        )}
        {wMaint > 0 && (
          <div
            style={{ width: `${wMaint}%` }}
            className="bg-[var(--nook-accent)]/55"
            title={`${isPt ? "Manutenção (<21d)" : "Maintenance (<21d)"}: ${stats.maintenance}`}
          />
        )}
        {wSprint > 0 && (
          <div
            style={{ width: `${wSprint}%` }}
            className="bg-[var(--nook-warn)]/75"
            title={`Sprint: ${stats.sprint}`}
          />
        )}
        {wVocab > 0 && (
          <div
            style={{ width: `${wVocab}%` }}
            className="bg-[var(--nook-ink-subtle)]/55"
            title={`${isPt ? "Vocabulário" : "Vocab prep"}: ${stats.vocabPrep}`}
          />
        )}
        {wUnrev > 0 && (
          <div
            style={{ width: `${wUnrev}%` }}
            className="bg-transparent"
            title={`${isPt ? "Não revisados" : "Unreviewed"}: ${stats.unreviewed}`}
          />
        )}
      </div>

      {/* 5 mutually exclusive rows adding up to 100% of unlocked cards */}
      <div className="divide-y divide-[var(--nook-border)] text-xs">
        <div className="flex items-center justify-between py-2">
          <span className="flex items-center gap-2 text-[var(--nook-ink)]">
            <span className="h-2 w-2 shrink-0 rounded-full bg-[var(--nook-accent)]" />
            <span>
              {isPt ? "Perenes" : "Perennials"}{" "}
              <span className="text-[var(--nook-ink-muted)]">(21d+)</span>
            </span>
          </span>
          <span className="font-mono tabular-nums text-[var(--nook-ink)]">
            {formatNum(stats.known, locale)}{" "}
            <span className="text-[var(--nook-ink-muted)]">
              ({formatPct(stats.known, stats.totalUnlocked, locale)})
            </span>
          </span>
        </div>

        <div className="flex items-center justify-between py-2">
          <span className="flex items-center gap-2 text-[var(--nook-ink)]">
            <span className="h-2 w-2 shrink-0 rounded-full bg-[var(--nook-accent)]/55" />
            <span>
              {isPt ? "Manutenção" : "Maintenance"}{" "}
              <span className="text-[var(--nook-ink-muted)]">(&lt;21d)</span>
            </span>
          </span>
          <span className="font-mono tabular-nums text-[var(--nook-ink)]">
            {formatNum(stats.maintenance, locale)}{" "}
            <span className="text-[var(--nook-ink-muted)]">
              ({formatPct(stats.maintenance, stats.totalUnlocked, locale)})
            </span>
          </span>
        </div>

        {/* Expandable Sprint row */}
        <div className="py-2">
          <button
            type="button"
            onClick={() => setSprintOpen((o) => !o)}
            aria-expanded={sprintOpen}
            className="flex w-full items-center justify-between text-left transition-opacity hover:opacity-80"
          >
            <span className="flex items-center gap-2 text-[var(--nook-ink)]">
              <span className="h-2 w-2 shrink-0 rounded-full bg-[var(--nook-warn)]/75" />
              <span>Sprint</span>
              {stats.sprint > 0 && (
                <span className="text-[11px] text-[var(--nook-ink-muted)]">
                  {sprintOpen ? "▾" : "▸"} {isPt ? "0x a 4x" : "0x to 4x"}
                </span>
              )}
            </span>
            <span className="font-mono tabular-nums text-[var(--nook-ink)]">
              {formatNum(stats.sprint, locale)}{" "}
              <span className="text-[var(--nook-ink-muted)]">
                ({formatPct(stats.sprint, stats.totalUnlocked, locale)})
              </span>
            </span>
          </button>
          {sprintOpen && stats.sprint > 0 && renderStepChips(stats.sprintSteps)}
        </div>

        {/* Expandable Vocab prep row */}
        <div className="py-2">
          <button
            type="button"
            onClick={() => setVocabPrepOpen((o) => !o)}
            aria-expanded={vocabPrepOpen}
            className="flex w-full items-center justify-between text-left transition-opacity hover:opacity-80"
          >
            <span className="flex items-center gap-2 text-[var(--nook-ink)]">
              <span className="h-2 w-2 shrink-0 rounded-full bg-[var(--nook-ink-subtle)]/55" />
              <span>{isPt ? "Vocabulário" : "Vocab prep"}</span>
              {stats.vocabPrep > 0 && (
                <span className="text-[11px] text-[var(--nook-ink-muted)]">
                  {vocabPrepOpen ? "▾" : "▸"} {isPt ? "0x a 4x" : "0x to 4x"}
                </span>
              )}
            </span>
            <span className="font-mono tabular-nums text-[var(--nook-ink)]">
              {formatNum(stats.vocabPrep, locale)}{" "}
              <span className="text-[var(--nook-ink-muted)]">
                ({formatPct(stats.vocabPrep, stats.totalUnlocked, locale)})
              </span>
            </span>
          </button>
          {vocabPrepOpen && stats.vocabPrep > 0 && renderStepChips(stats.vocabPrepSteps)}
        </div>

        <div className="flex items-center justify-between py-2">
          <span className="flex items-center gap-2 text-[var(--nook-ink-muted)]">
            <span className="h-2 w-2 shrink-0 rounded-full border border-[var(--nook-border-strong)]" />
            <span>
              {isPt ? "Não revisados" : "Unreviewed"}{" "}
              <span className="text-[var(--nook-ink-subtle)]">
                ({isPt ? "lições concluídas" : "completed lessons"})
              </span>
            </span>
          </span>
          <span className="font-mono tabular-nums text-[var(--nook-ink)]">
            {formatNum(stats.unreviewed, locale)}{" "}
            <span className="text-[var(--nook-ink-muted)]">
              ({formatPct(stats.unreviewed, stats.totalUnlocked, locale)})
            </span>
          </span>
        </div>
      </div>

      {/* Quiet Weak spots subset footer row */}
      <Link
        href="/weak-spots"
        className="flex items-center justify-between gap-3 rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] px-3.5 py-2.5 text-xs transition-colors hover:border-[var(--nook-accent-border)]"
      >
        <div className="min-w-0">
          <span className="font-medium text-[var(--nook-ink)]">
            {isPt ? "Pontos fracos" : "Weak spots"}
          </span>
          <span className="text-[var(--nook-ink-muted)]">
            {isPt ? " (parte da Manutenção)" : " (subset of Maintenance)"}
          </span>
        </div>
        <div className="flex shrink-0 items-center gap-3">
          <span className="font-mono tabular-nums text-[var(--nook-ink)]">
            {formatNum(stats.weakSpots, locale)}{" "}
            <span className="text-[var(--nook-ink-muted)]">
              ({formatPct(stats.weakSpots, stats.totalUnlocked, locale)})
            </span>
          </span>
          <span className="font-medium text-[var(--nook-accent)]">
            {isPt ? "Revisar →" : "Review →"}
          </span>
        </div>
      </Link>
    </section>
  );
}
