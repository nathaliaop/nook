"use client";

import { useMemo, useState } from "react";
import { useNook } from "@/context/NookProvider";
import { useMessages } from "@/i18n/useMessages";
import { computeCardLifecycleStats } from "@/lib/fsrs";

type RootsTab = "all" | "maint" | "sprint" | "vocab";

// Solid sage-green shade ramps matching AiCreditsCard (calibrated for dark and light surfaces)
const DARK_GREEN_RAMP = [
  "#A5D3B8",
  "#86B89A",
  "#689B7E",
  "#4D7E63",
  "#264737",
];
const LIGHT_GREEN_RAMP = [
  "#2E5640",
  "#3F6E54",
  "#55886C",
  "#71A387",
  "#B5D5C3",
];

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
  // Subtle minimum sliver (2.5%) so non-zero active stages remain visible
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
  const isLightTheme = state.settings.theme === "light";
  const ramp = isLightTheme ? LIGHT_GREEN_RAMP : DARK_GREEN_RAMP;
  // Step mini-bars progress from lightest (0x) to richest sage (4x)
  const stepRamp = isLightTheme
    ? [...LIGHT_GREEN_RAMP].reverse()
    : [...DARK_GREEN_RAMP].reverse();
  const accentHex = isLightTheme ? "#3F6E54" : "#86B89A";

  const [tab, setTab] = useState<RootsTab>("all");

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

  const reviewedMaintTotal = stats.known + stats.maintenance + stats.weakSpots;

  const [wMaintAll, wSprintAll, wVocabAll] = computeBarWidths(
    [reviewedMaintTotal, stats.sprint, stats.vocabPrep, stats.unreviewed],
    stats.totalUnlocked
  );

  const [wPerennials, wActiveMaint, wWeakSpots] = computeBarWidths(
    [stats.known, stats.maintenance, stats.weakSpots],
    reviewedMaintTotal
  );

  const tabOptions: Array<{ key: RootsTab; label: string }> = [
    { key: "all", label: isPt ? "Todos" : "All" },
    { key: "maint", label: isPt ? "Manut." : "Maint" },
    { key: "sprint", label: "Sprint" },
    { key: "vocab", label: "Vocab" },
  ];

  const subtitle =
    tab === "all"
      ? isPt
        ? "Visão geral"
        : "Overview"
      : tab === "maint"
        ? isPt
          ? `${formatNum(reviewedMaintTotal, locale)} revisados em Manutenção`
          : `${formatNum(reviewedMaintTotal, locale)} reviewed in Maintenance`
        : tab === "sprint"
          ? isPt
            ? `${formatNum(stats.sprint, locale)} cartões em Sprint`
            : `${formatNum(stats.sprint, locale)} cards in Sprint`
          : isPt
            ? `${formatNum(stats.vocabPrep, locale)} cartões em Vocabulário`
            : `${formatNum(stats.vocabPrep, locale)} cards in Vocab prep`;

  const footnote =
    tab === "all"
      ? isPt
        ? "Cartões não revisados ocupam a parte vazia da barra até a primeira revisão."
        : "Unreviewed cards sit in the empty portion of the bar until your first review."
      : tab === "maint"
        ? isPt
          ? "Perenes são cartões agendados para 21+ dias. Pontos fracos fazem parte da Manutenção."
          : "Perennials are cards scheduled 21+ days out. Weak spots are part of Maintenance."
        : tab === "sprint"
          ? isPt
            ? "Cartões em 4x concluíram o Sprint e aguardam a conclusão da lição."
            : "Cards at 4x are finished for Sprint and wait for the lesson to graduate."
          : isPt
            ? "Cartões em 4x concluíram o Vocabulário e seguem prontos para o Sprint."
            : "Cards at 4x are finished for Vocab prep and carry over into Sprint.";

  const renderStepBars = (steps: [number, number, number, number, number], total: number) => {
    if (total === 0) {
      return (
        <p className="py-1 text-xs text-[var(--nook-ink-muted)]">
          {isPt ? "Nenhum cartão nesta etapa agora." : "No cards in this stage right now."}
        </p>
      );
    }
    const maxVal = Math.max(...steps, 1);
    return (
      <div className="space-y-2 text-xs">
        {steps.map((count, idx) => {
          const pct = count > 0 ? Math.max(4, Math.round((count / maxVal) * 100)) : 0;
          return (
            <div key={idx} className="flex items-center gap-2.5">
              <span className="w-6 font-mono text-[var(--nook-ink-muted)]">{idx}x</span>
              <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[var(--nook-bg)]">
                {pct > 0 && (
                  <div
                    className="h-full rounded-full"
                    style={{ width: `${pct}%`, backgroundColor: stepRamp[idx] }}
                  />
                )}
              </div>
              <span className="w-20 text-right font-mono tabular-nums text-[var(--nook-ink)]">
                {formatNum(count, locale)}{" "}
                <span className="text-[var(--nook-ink-muted)]">
                  ({formatPct(count, total, locale)})
                </span>
              </span>
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <section className="space-y-3">
      {/* Outside-the-card section heading matching Almanac, Tending now, and Greenhouse */}
      <div className="flex items-baseline justify-between gap-2">
        <h2 className="text-sm font-semibold text-[var(--nook-ink)]">
          {isPt ? "Raízes" : "Roots"}
        </h2>
        <span className="font-mono text-xs tabular-nums text-[var(--nook-ink-muted)]">
          {formatNum(stats.totalUnlocked, locale)} total
        </span>
      </div>

      <div className="space-y-3.5 rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)] p-4 sm:p-5">
        {/* Quiet top-right tabs matching AiCreditsCard */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-medium text-[var(--nook-ink-muted)]">
            {subtitle}
          </span>
          <div className="flex items-center gap-1" role="tablist">
            {tabOptions.map((opt) => {
              const active = tab === opt.key;
              return (
                <button
                  key={opt.key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setTab(opt.key)}
                  className="rounded-md border px-2 py-0.5 text-[11px] font-medium transition-colors"
                  style={
                    active
                      ? {
                          backgroundColor: "var(--nook-accent-soft)",
                          borderColor: "var(--nook-accent-border)",
                          color: accentHex,
                        }
                      : {
                          backgroundColor: "transparent",
                          borderColor: "transparent",
                          color: "var(--nook-ink-muted)",
                        }
                  }
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        {tab === "all" && (
          <div className="space-y-3">
            {/* Solid sage-green bar with empty track for Unreviewed */}
            <div
              className="flex h-2 w-full overflow-hidden rounded-full border border-[var(--nook-border)] bg-[var(--nook-bg)]"
              role="img"
              aria-label={
                isPt
                  ? `${stats.totalUnlocked} cartões no total`
                  : `${stats.totalUnlocked} total cards`
              }
            >
              {wMaintAll > 0 && (
                <div
                  style={{ width: `${wMaintAll}%`, backgroundColor: ramp[0] }}
                  title={`${isPt ? "Manutenção" : "Maintenance"}: ${reviewedMaintTotal}`}
                />
              )}
              {wSprintAll > 0 && (
                <div
                  style={{ width: `${wSprintAll}%`, backgroundColor: ramp[2] }}
                  title={`Sprint: ${stats.sprint}`}
                />
              )}
              {wVocabAll > 0 && (
                <div
                  style={{ width: `${wVocabAll}%`, backgroundColor: ramp[3] }}
                  title={`${isPt ? "Vocabulário" : "Vocab prep"}: ${stats.vocabPrep}`}
                />
              )}
            </div>

            {/* 4 borderless top-level rows */}
            <div className="space-y-1.5 text-xs">
              <div className="flex items-center justify-between py-0.5">
                <span className="flex items-center gap-2.5 text-[var(--nook-ink)]">
                  <span
                    className="h-2 w-2 shrink-0 rounded-full"
                    style={{ backgroundColor: ramp[0] }}
                  />
                  <span>{isPt ? "Manutenção" : "Maintenance"}</span>
                </span>
                <span className="font-mono tabular-nums text-[var(--nook-ink)]">
                  {formatNum(reviewedMaintTotal, locale)}{" "}
                  <span className="text-[var(--nook-ink-muted)]">
                    ({formatPct(reviewedMaintTotal, stats.totalUnlocked, locale)})
                  </span>
                </span>
              </div>

              <div className="flex items-center justify-between py-0.5">
                <span className="flex items-center gap-2.5 text-[var(--nook-ink)]">
                  <span
                    className="h-2 w-2 shrink-0 rounded-full"
                    style={{ backgroundColor: ramp[2] }}
                  />
                  <span>Sprint</span>
                </span>
                <span className="font-mono tabular-nums text-[var(--nook-ink)]">
                  {formatNum(stats.sprint, locale)}{" "}
                  <span className="text-[var(--nook-ink-muted)]">
                    ({formatPct(stats.sprint, stats.totalUnlocked, locale)})
                  </span>
                </span>
              </div>

              <div className="flex items-center justify-between py-0.5">
                <span className="flex items-center gap-2.5 text-[var(--nook-ink)]">
                  <span
                    className="h-2 w-2 shrink-0 rounded-full"
                    style={{ backgroundColor: ramp[3] }}
                  />
                  <span>{isPt ? "Vocabulário" : "Vocab prep"}</span>
                </span>
                <span className="font-mono tabular-nums text-[var(--nook-ink)]">
                  {formatNum(stats.vocabPrep, locale)}{" "}
                  <span className="text-[var(--nook-ink-muted)]">
                    ({formatPct(stats.vocabPrep, stats.totalUnlocked, locale)})
                  </span>
                </span>
              </div>

              <div className="flex items-center justify-between py-0.5">
                <span className="flex items-center gap-2.5 text-[var(--nook-ink-muted)]">
                  <span className="h-2 w-2 shrink-0 rounded-full border border-[var(--nook-border-strong)] bg-transparent" />
                  <span>{isPt ? "Não revisados" : "Unreviewed"}</span>
                </span>
                <span className="font-mono tabular-nums text-[var(--nook-ink)]">
                  {formatNum(stats.unreviewed, locale)}{" "}
                  <span className="text-[var(--nook-ink-muted)]">
                    ({formatPct(stats.unreviewed, stats.totalUnlocked, locale)})
                  </span>
                </span>
              </div>
            </div>
          </div>
        )}

        {tab === "maint" && (
          <div className="space-y-3">
            {reviewedMaintTotal === 0 ? (
              <p className="py-1 text-xs text-[var(--nook-ink-muted)]">
                {isPt
                  ? "Nenhum cartão revisado em Manutenção ainda."
                  : "No reviewed Maintenance cards yet."}
              </p>
            ) : (
              <>
                <div className="flex h-2 w-full overflow-hidden rounded-full bg-[var(--nook-bg)]">
                  {wPerennials > 0 && (
                    <div
                      style={{ width: `${wPerennials}%`, backgroundColor: ramp[0] }}
                      title={`${isPt ? "Perenes" : "Perennials"}: ${stats.known}`}
                    />
                  )}
                  {wActiveMaint > 0 && (
                    <div
                      style={{ width: `${wActiveMaint}%`, backgroundColor: ramp[2] }}
                      title={`${isPt ? "Ativos" : "Active"}: ${stats.maintenance}`}
                    />
                  )}
                  {wWeakSpots > 0 && (
                    <div
                      style={{ width: `${wWeakSpots}%`, backgroundColor: ramp[3] }}
                      title={`${isPt ? "Pontos fracos" : "Weak spots"}: ${stats.weakSpots}`}
                    />
                  )}
                </div>

                <div className="space-y-1.5 text-xs">
                  <div className="flex items-center justify-between py-0.5">
                    <span className="flex items-center gap-2.5 text-[var(--nook-ink)]">
                      <span
                        className="h-2 w-2 shrink-0 rounded-full"
                        style={{ backgroundColor: ramp[0] }}
                      />
                      <span>{isPt ? "Perenes" : "Perennials"}</span>
                    </span>
                    <span className="font-mono tabular-nums text-[var(--nook-ink)]">
                      {formatNum(stats.known, locale)}{" "}
                      <span className="text-[var(--nook-ink-muted)]">
                        ({formatPct(stats.known, reviewedMaintTotal, locale)})
                      </span>
                    </span>
                  </div>

                  <div className="flex items-center justify-between py-0.5">
                    <span className="flex items-center gap-2.5 text-[var(--nook-ink)]">
                      <span
                        className="h-2 w-2 shrink-0 rounded-full"
                        style={{ backgroundColor: ramp[2] }}
                      />
                      <span>{isPt ? "Ativos" : "Active"}</span>
                    </span>
                    <span className="font-mono tabular-nums text-[var(--nook-ink)]">
                      {formatNum(stats.maintenance, locale)}{" "}
                      <span className="text-[var(--nook-ink-muted)]">
                        ({formatPct(stats.maintenance, reviewedMaintTotal, locale)})
                      </span>
                    </span>
                  </div>

                  <div className="flex items-center justify-between py-0.5">
                    <span className="flex items-center gap-2.5 text-[var(--nook-ink)]">
                      <span
                        className="h-2 w-2 shrink-0 rounded-full"
                        style={{ backgroundColor: ramp[3] }}
                      />
                      <span>{isPt ? "Pontos fracos" : "Weak spots"}</span>
                    </span>
                    <span className="font-mono tabular-nums text-[var(--nook-ink)]">
                      {formatNum(stats.weakSpots, locale)}{" "}
                      <span className="text-[var(--nook-ink-muted)]">
                        ({formatPct(stats.weakSpots, reviewedMaintTotal, locale)})
                      </span>
                    </span>
                  </div>
                </div>
              </>
            )}
          </div>
        )}

        {tab === "sprint" && renderStepBars(stats.sprintSteps, stats.sprint)}

        {tab === "vocab" && renderStepBars(stats.vocabPrepSteps, stats.vocabPrep)}
      </div>

      {/* Quiet context-sensitive footnote outside the box */}
      <p className="px-1 text-xs text-[var(--nook-ink-subtle)]">{footnote}</p>
    </section>
  );
}
