"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useMessages } from "@/i18n/useMessages";
import type {
  AiCreditFeatureId,
  AiCreditsSnapshot,
} from "@/lib/ai/credits";

type CreditPeriod = "today" | "week" | "month";

// 100% solid hex ramps calibrated for Nook dark and light surfaces (zero opacity)
const DARK_GREEN_RAMP = [
  "#A5D3B8",
  "#86B89A",
  "#689B7E",
  "#4D7E63",
  "#38634B",
  "#264737",
];
const DARK_AMBER_RAMP = [
  "#F0D493",
  "#E2B86B",
  "#C79B4C",
  "#A57D38",
  "#826129",
  "#5E461C",
];
const LIGHT_GREEN_RAMP = [
  "#2E5640",
  "#3F6E54",
  "#55886C",
  "#71A387",
  "#92BDA5",
  "#B5D5C3",
];
const LIGHT_AMBER_RAMP = [
  "#8A5605",
  "#A36B0C",
  "#BD8321",
  "#D49E3E",
  "#E3B96A",
  "#EFD39B",
];

function getAdaptiveShade(rank: number, isLow: boolean, isLight: boolean): string {
  const idx = Math.min(5, Math.max(0, rank));
  if (isLight) {
    return (isLow ? LIGHT_AMBER_RAMP : LIGHT_GREEN_RAMP)[idx];
  }
  return (isLow ? DARK_AMBER_RAMP : DARK_GREEN_RAMP)[idx];
}

function formatUsd(amount: number): string {
  if (!Number.isFinite(amount) || amount <= 0) return "$0.00";
  if (amount < 0.01) return `$${amount.toFixed(3)}`;
  return `$${amount.toFixed(2)}`;
}

function formatCount(value: number, isPt: boolean): string {
  if (!Number.isFinite(value) || value <= 0) return "0";
  return Math.round(value).toLocaleString(isPt ? "pt-BR" : "en-US");
}

function formatResetDate(iso: string, isPt: boolean): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return isPt ? "dia 1" : "1st";
  return new Intl.DateTimeFormat(isPt ? "pt-BR" : "en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  })
    .format(date)
    .replace(/\.$/, "");
}

function getFeatureLabel(id: AiCreditFeatureId, isPt: boolean): string {
  switch (id) {
    case "ask":
      return isPt ? "Perguntar ao Nook" : "Ask Nook";
    case "essay":
      return isPt ? "Redações" : "Weekly Essays";
    case "chat":
      return isPt ? "Conversa por voz" : "Voice Chat";
    case "reading":
      return isPt ? "Histórias personalizadas com IA" : "Custom AI Stories";
    case "watch":
      return isPt ? "Quizzes de vídeo" : "Watch Quizzes";
    case "dictionary":
      return isPt ? "Dicionário" : "Dictionary";
    case "transform":
      return isPt ? "Exercício de transformação" : "Transform study exercise";
    case "produce":
      return isPt ? "Exercício de produção" : "Produce study exercise";
    case "speech":
      return isPt ? "Exercício de fala" : "Speak study exercise";
    case "docs_sync":
      return isPt ? "Sincr. do Google Docs" : "Google Docs Sync";
    default:
      return isPt ? "Outros" : "Other";
  }
}

export function AiCreditsCard() {
  const { locale } = useMessages();
  const isPt = locale === "pt";

  const [snapshot, setSnapshot] = useState<AiCreditsSnapshot | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [period, setPeriod] = useState<CreditPeriod>("month");
  const [isLightTheme, setIsLightTheme] = useState(false);

  const mainBarWrapRef = useRef<HTMLDivElement | null>(null);
  const [mainPop, setMainPop] = useState<{
    name: string;
    value: string;
    hex: string;
    x: number;
  } | null>(null);

  const [rowPop, setRowPop] = useState<{
    idx: number;
    text: string;
    hex: string;
    x: number;
  } | null>(null);

  const elBarWrapRef = useRef<HTMLDivElement | null>(null);
  const [elPop, setElPop] = useState<{
    text: string;
    hex: string;
    x: number;
  } | null>(null);

  // Sync adaptive solid palette live with Nook's html.nook-light theme class
  useEffect(() => {
    const syncTheme = () => {
      setIsLightTheme(document.documentElement.classList.contains("nook-light"));
    };
    syncTheme();
    const observer = new MutationObserver(syncTheme);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });
    return () => observer.disconnect();
  }, []);

  const fetchCreditsData = useCallback(async (): Promise<AiCreditsSnapshot> => {
    const res = await fetch("/api/ai/credits", { cache: "no-store" });
    if (!res.ok) {
      const body = (await res.json().catch(() => ({}))) as { error?: string };
      throw new Error(body.error || `HTTP ${res.status}`);
    }
    return (await res.json()) as AiCreditsSnapshot;
  }, []);

  const handleRetry = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchCreditsData();
      setSnapshot(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : isPt
            ? "Não foi possível carregar os créditos."
            : "Could not load AI credits."
      );
    } finally {
      setLoading(false);
    }
  }, [fetchCreditsData, isPt]);

  useEffect(() => {
    let cancelled = false;
    void fetchCreditsData()
      .then((data) => {
        if (!cancelled) {
          setSnapshot(data);
          setError(null);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : isPt
                ? "Não foi possível carregar os créditos."
                : "Could not load AI credits."
          );
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [fetchCreditsData, isPt]);

  if (loading && !snapshot) {
    return (
      <section className="rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)] px-5 py-4">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-[var(--nook-ink)]">
            {isPt ? "Créditos de IA" : "AI Credits"}
          </span>
          <span className="text-xs text-[var(--nook-ink-muted)]">
            {isPt ? "Carregando…" : "Loading…"}
          </span>
        </div>
      </section>
    );
  }

  if (error && !snapshot) {
    return (
      <section className="space-y-2 rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)] px-5 py-4">
        <div className="flex items-center justify-between gap-3">
          <span className="text-sm font-medium text-[var(--nook-ink)]">
            {isPt ? "Créditos de IA" : "AI Credits"}
          </span>
          <button
            type="button"
            onClick={() => void handleRetry()}
            className="text-xs font-medium text-[var(--nook-ink-muted)] hover:text-[var(--nook-ink)]"
          >
            {isPt ? "Tentar novamente" : "Retry"}
          </button>
        </div>
        <p className="text-xs text-[var(--nook-ink-muted)]">{error}</p>
      </section>
    );
  }

  if (!snapshot || !snapshot.keyStatus.configured) {
    return null;
  }

  const { keyStatus, walletRows, periods, elevenLabs } = snapshot;
  const isLow = keyStatus.isLow;
  const activePeriod = periods[period];

  const accentHex = isLow
    ? isLightTheme
      ? "#A36B0C"
      : "#E2B86B"
    : isLightTheme
      ? "#3F6E54"
      : "#86B89A";
  const pillBg = isLow
    ? "var(--nook-warn-soft)"
    : "var(--nook-accent-soft)";
  const pillBorder = isLow
    ? "var(--nook-warn-border)"
    : "var(--nook-accent-border)";

  const totalBarDenominator =
    keyStatus.limitUsd && keyStatus.limitUsd > 0
      ? keyStatus.limitUsd
      : Math.max(keyStatus.spentUsd, 0.001);
  const walletTotal = Math.max(
    walletRows.reduce((s, r) => s + r.costUsd, 0),
    keyStatus.spentUsd,
    0.0001
  );

  const maxRowCost = Math.max(
    ...activePeriod.rows.map((r) => r.costUsd),
    0.0001
  );
  const periodRowSum = Math.max(
    activePeriod.rows.reduce((s, r) => s + r.costUsd, 0),
    activePeriod.totalUsd,
    0.0001
  );

  const periodNoun =
    period === "today"
      ? isPt
        ? "de hoje"
        : "of today"
      : period === "week"
        ? isPt
          ? "desta semana"
          : "of this week"
        : isPt
          ? "deste mês"
          : "of this month";

  const periodOptions: Array<{ key: CreditPeriod; label: string }> = [
    { key: "today", label: isPt ? "Hoje" : "Today" },
    { key: "week", label: isPt ? "Semana" : "This week" },
    { key: "month", label: isPt ? "Mês" : "This month" },
  ];

  return (
    <section className="space-y-4 rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)] px-5 py-4">
      {/* Header: title on left, balance readout on right */}
      <div className="flex items-start justify-between gap-3">
        <span className="text-sm font-medium text-[var(--nook-ink)]">
          {isPt ? "Créditos de IA" : "AI Credits"}
        </span>

        <div className="text-right">
          {keyStatus.remainingUsd !== null ? (
            <>
              <div
                className="font-mono text-lg font-semibold tabular-nums leading-none"
                style={{ color: accentHex }}
              >
                {formatUsd(keyStatus.remainingUsd)}
              </div>
              <div className="mt-1 font-mono text-[11px] tabular-nums text-[var(--nook-ink-muted)]">
                {keyStatus.limitUsd !== null
                  ? isPt
                    ? `${formatUsd(keyStatus.spentUsd)} / ${formatUsd(keyStatus.limitUsd)} usados`
                    : `${formatUsd(keyStatus.spentUsd)} / ${formatUsd(keyStatus.limitUsd)} used`
                  : isPt
                    ? `${formatUsd(keyStatus.spentUsd)} usados`
                    : `${formatUsd(keyStatus.spentUsd)} used`}
              </div>
            </>
          ) : (
            <>
              <div
                className="font-mono text-lg font-semibold tabular-nums leading-none"
                style={{ color: accentHex }}
              >
                {formatUsd(keyStatus.spentUsd)}
              </div>
              <div className="mt-1 font-mono text-[11px] tabular-nums text-[var(--nook-ink-muted)]">
                {isPt ? "total gasto" : "total spent"}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Main stacked balance bar with cursor-following popover */}
      <div ref={mainBarWrapRef} className="relative pt-1">
        {mainPop && (
          <div
            className="pointer-events-none absolute -top-8 z-20 flex -translate-x-1/2 items-center gap-1.5 whitespace-nowrap rounded-lg border border-[var(--nook-border)] bg-[var(--nook-surface-2)] px-2.5 py-1 text-[11px] text-[var(--nook-ink)] shadow-lg"
            style={{ left: `${mainPop.x}px` }}
          >
            <span
              className="h-2 w-2 shrink-0 rounded-full"
              style={{ backgroundColor: mainPop.hex }}
            />
            <span className="font-medium">{mainPop.name}</span>
            <span className="font-mono tabular-nums text-[var(--nook-ink-muted)]">
              {mainPop.value}
            </span>
          </div>
        )}

        <div className="flex h-3 w-full gap-[1.5px] overflow-hidden rounded-full bg-[var(--nook-bg)]">
          {walletRows.map((row, idx) => {
            const widthPct = Math.min(
              100,
              Math.max(1.5, (row.costUsd / totalBarDenominator) * 100)
            );
            const sharePct = Math.round((row.costUsd / walletTotal) * 100);
            const hex = getAdaptiveShade(idx, isLow, isLightTheme);
            const name = getFeatureLabel(row.id, isPt);
            const valueText = `${formatUsd(row.costUsd)} (${sharePct}%)`;

            const updatePos = (clientX: number) => {
              const rect = mainBarWrapRef.current?.getBoundingClientRect();
              if (!rect) return;
              const rawX = clientX - rect.left;
              const clampedX = Math.max(82, Math.min(rect.width - 82, rawX));
              setMainPop({ name, value: valueText, hex, x: clampedX });
            };

            return (
              <div
                key={row.id}
                role="presentation"
                className="h-full cursor-pointer transition-[filter] duration-150 hover:brightness-110"
                style={{ width: `${widthPct.toFixed(2)}%`, backgroundColor: hex }}
                onMouseMove={(e) => updatePos(e.clientX)}
                onMouseLeave={() => setMainPop(null)}
                onClick={(e) => updatePos(e.clientX)}
              />
            );
          })}
        </div>
      </div>

      {/* By feature breakdown */}
      <div className="space-y-2.5 border-t border-[var(--nook-border)] pt-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-[var(--nook-ink)]">
              {isPt ? "Por recurso" : "By feature"}
            </span>
            <span className="font-mono text-xs tabular-nums text-[var(--nook-ink-muted)]">
              {formatUsd(activePeriod.totalUsd)}
            </span>
          </div>

          <div className="flex items-center gap-1">
            {periodOptions.map((opt) => {
              const active = period === opt.key;
              return (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => {
                    setPeriod(opt.key);
                    setRowPop(null);
                  }}
                  className="rounded-md border px-2 py-0.5 text-[11px] font-medium transition-colors"
                  style={
                    active
                      ? {
                          backgroundColor: pillBg,
                          borderColor: pillBorder,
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

        {activePeriod.rows.length === 0 ? (
          <p className="text-xs text-[var(--nook-ink-muted)]">
            {isPt
              ? "Nenhuma chamada de IA registrada neste período ainda."
              : "No tracked AI calls in this period yet."}
          </p>
        ) : (
          <div className="space-y-1">
            {activePeriod.rows.map((row, idx) => {
              const barPct = Math.max(
                5,
                Math.round((row.costUsd / maxRowCost) * 100)
              );
              const sharePct = Math.round((row.costUsd / periodRowSum) * 100);
              const hex = getAdaptiveShade(idx, isLow, isLightTheme);
              const label = getFeatureLabel(row.id, isPt);
              const popText = `${sharePct}% ${periodNoun}`;

              const handleRowPointer = (
                e: React.MouseEvent<HTMLDivElement>
              ) => {
                const rect = e.currentTarget.getBoundingClientRect();
                const rawX = e.clientX - rect.left;
                const clampedX = Math.max(66, Math.min(rect.width - 66, rawX));
                setRowPop({ idx, text: popText, hex, x: clampedX });
              };

              return (
                <div
                  key={row.id}
                  role="presentation"
                  className="relative -mx-1.5 flex cursor-pointer items-center gap-3 rounded-lg px-1.5 py-1 transition-colors hover:bg-[var(--nook-bg)]"
                  onMouseMove={handleRowPointer}
                  onMouseLeave={() => setRowPop(null)}
                  onClick={handleRowPointer}
                >
                  {rowPop?.idx === idx && (
                    <div
                      className="pointer-events-none absolute -top-7 z-20 flex -translate-x-1/2 items-center gap-1.5 whitespace-nowrap rounded-lg border border-[var(--nook-border)] bg-[var(--nook-surface-2)] px-2 py-1 text-[11px] text-[var(--nook-ink)] shadow-lg"
                      style={{ left: `${rowPop.x}px` }}
                    >
                      <span
                        className="h-2 w-2 shrink-0 rounded-full"
                        style={{ backgroundColor: rowPop.hex }}
                      />
                      <span className="font-mono tabular-nums">
                        {rowPop.text}
                      </span>
                    </div>
                  )}

                  <span className="w-28 shrink-0 truncate text-xs text-[var(--nook-ink-muted)]">
                    {label}
                  </span>
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-[var(--nook-bg)]">
                    <div
                      className="h-full rounded-full transition-all duration-200"
                      style={{
                        width: `${barPct}%`,
                        backgroundColor: hex,
                      }}
                    />
                  </div>
                  <span className="w-12 shrink-0 text-right font-mono text-xs tabular-nums text-[var(--nook-ink)]">
                    {formatUsd(row.costUsd)}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Dedicated ElevenLabs Voice Chat monthly cap block */}
      {elevenLabs?.configured && (() => {
        const elWarn = elevenLabs.isLow || elevenLabs.capReached;
        const elHex = elWarn
          ? isLightTheme
            ? "#A36B0C"
            : "#E2B86B"
          : isLightTheme
            ? "#3F6E54"
            : "#86B89A";
        const hasCap = elevenLabs.capCredits !== null && elevenLabs.capCredits > 0;
        const fillPct = hasCap
          ? Math.min(
              100,
              elevenLabs.usedCredits > 0
                ? Math.max(1.5, (elevenLabs.usedCredits / (elevenLabs.capCredits ?? 1)) * 100)
                : 0
            )
          : 0;
        const resetDateLabel = formatResetDate(elevenLabs.resetAt, isPt);
        const popPct = elevenLabs.percentUsed ?? 0;
        const popText = isPt
          ? `${popPct}% usados (${formatCount(elevenLabs.charsSynthesized, true)} caracteres sintetizados)`
          : `${popPct}% used (${formatCount(elevenLabs.charsSynthesized, false)} chars synthesized)`;

        const handleElPointer = (clientX: number) => {
          const rect = elBarWrapRef.current?.getBoundingClientRect();
          if (!rect) return;
          const rawX = clientX - rect.left;
          const clampedX = Math.max(96, Math.min(rect.width - 96, rawX));
          setElPop({ text: popText, hex: elHex, x: clampedX });
        };

        return (
          <div className="space-y-2 border-t border-[var(--nook-border)] pt-3.5">
            <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs">
              <div className="flex items-center gap-1.5">
                <span className="font-semibold text-[var(--nook-ink)]">
                  ElevenLabs
                </span>
                <span className="text-[var(--nook-ink-muted)]">
                  {isPt ? "Conversa por voz" : "Voice Chat"}
                </span>
              </div>
              <div className="font-mono font-medium tabular-nums text-[var(--nook-ink)]">
                {hasCap
                  ? isPt
                    ? `${formatCount(elevenLabs.usedCredits, true)} / ${formatCount(elevenLabs.capCredits ?? 0, true)} créditos`
                    : `${formatCount(elevenLabs.usedCredits, false)} / ${formatCount(elevenLabs.capCredits ?? 0, false)} credits`
                  : isPt
                    ? `${formatCount(elevenLabs.usedCredits, true)} créditos usados`
                    : `${formatCount(elevenLabs.usedCredits, false)} credits used`}
              </div>
            </div>

            {hasCap && (
              <div ref={elBarWrapRef} className="relative pt-0.5">
                {elPop && (
                  <div
                    className="pointer-events-none absolute -top-8 z-20 flex -translate-x-1/2 items-center gap-1.5 whitespace-nowrap rounded-lg border border-[var(--nook-border)] bg-[var(--nook-surface-2)] px-2.5 py-1 text-[11px] text-[var(--nook-ink)] shadow-lg"
                    style={{ left: `${elPop.x}px` }}
                  >
                    <span
                      className="h-2 w-2 shrink-0 rounded-full"
                      style={{ backgroundColor: elPop.hex }}
                    />
                    <span className="font-mono tabular-nums">{elPop.text}</span>
                  </div>
                )}

                <div
                  role="presentation"
                  className="h-2.5 w-full cursor-pointer overflow-hidden rounded-full bg-[var(--nook-bg)]"
                  onMouseMove={(e) => handleElPointer(e.clientX)}
                  onMouseLeave={() => setElPop(null)}
                  onClick={(e) => handleElPointer(e.clientX)}
                >
                  <div
                    className="h-full rounded-full transition-all duration-200"
                    style={{
                      width: `${fillPct.toFixed(2)}%`,
                      backgroundColor: elHex,
                    }}
                  />
                </div>
              </div>
            )}

            <p className="text-xs text-[var(--nook-ink-muted)]">
              {hasCap
                ? elevenLabs.capReached
                  ? isPt
                    ? `Limite mensal do Nook atingido (reinicia em ${resetDateLabel})`
                    : `Monthly Nook cap reached (resets ${resetDateLabel})`
                  : isPt
                    ? `${formatCount(elevenLabs.remainingCredits ?? 0, true)} restantes neste mês (reinicia em ${resetDateLabel})`
                    : `${formatCount(elevenLabs.remainingCredits ?? 0, false)} left this month (resets ${resetDateLabel})`
                : isPt
                  ? `Neste mês (${formatCount(elevenLabs.charsSynthesized, true)} caracteres sintetizados, reinicia em ${resetDateLabel})`
                  : `This month (${formatCount(elevenLabs.charsSynthesized, false)} chars synthesized, resets ${resetDateLabel})`}
            </p>
          </div>
        );
      })()}
    </section>
  );
}
