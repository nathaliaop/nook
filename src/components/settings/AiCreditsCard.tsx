"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useNook } from "@/context/NookProvider";
import { useMessages } from "@/i18n/useMessages";
import { localizeClientError } from "@/lib/audio/recorder";
import type {
  AiCreditFeatureId,
  AiCreditsSnapshot,
} from "@/lib/ai/credits";
import type { UiLocale } from "@/types/nook";

class CreditsHttpError extends Error {
  status: number;
  serverMessage?: string;
  locale: UiLocale;

  constructor(status: number, serverMessage: string | undefined, locale: UiLocale) {
    super(serverMessage || `HTTP ${status}`);
    this.status = status;
    this.serverMessage = serverMessage;
    this.locale = locale;
  }
}

type CreditsErrorState = { kind: "offline" } | { kind: "error"; err: unknown };

function resolveCreditsError(state: CreditsErrorState | null, locale: UiLocale): string | null {
  if (!state) return null;
  if (state.kind === "offline") {
    return localizeClientError(new TypeError("offline"), locale, {
      en: "Could not load AI credits.",
      pt: "Não foi possível carregar os créditos.",
    });
  }
  if (state.err instanceof CreditsHttpError) {
    if (state.err.serverMessage && state.err.locale === locale) {
      return state.err.serverMessage;
    }
    return locale === "pt"
      ? `Não foi possível carregar os créditos (HTTP ${state.err.status}).`
      : `HTTP ${state.err.status}`;
  }
  return localizeClientError(
    state.err,
    locale,
    {
      en: "Could not load AI credits.",
      pt: "Não foi possível carregar os créditos.",
    },
    { hideRawMessageInPt: true }
  );
}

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

function getFeatureLabel(id: AiCreditFeatureId, isPt: boolean): string {
  switch (id) {
    case "ask":
      return isPt ? "Perguntar ao nook" : "Ask nook";
    case "essay":
      return isPt ? "Redações" : "Essays";
    case "chat":
      return isPt ? "Fala" : "Speaking";
    case "reading":
      return isPt ? "Histórias personalizadas com IA" : "Custom AI Stories";
    case "watch":
      return isPt ? "Quiz de vídeo" : "Watch Quizzes";
    case "dictionary":
      return isPt ? "Dicionário" : "Dictionary";
    case "koreader_definitions":
      return isPt ? "Definições da API KOReader" : "KOReader API definitions";
    case "transform":
      return isPt ? "Exercício de reescrita" : "Transform study exercise";
    case "produce":
      return isPt ? "Exercício de produção" : "Produce study exercise";
    case "speech":
      return isPt ? "Exercício de fala" : "Speak study exercise";
    case "docs_sync":
      return isPt ? "Google Docs" : "Google Docs Sync";
    default:
      return isPt ? "Outros" : "Other";
  }
}

export function AiCreditsCard() {
  const { state } = useNook();
  const { locale } = useMessages();
  const isPt = locale === "pt";
  const isLightTheme = state.settings.theme === "light";

  const [snapshot, setSnapshot] = useState<AiCreditsSnapshot | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorState, setErrorState] = useState<CreditsErrorState | null>(null);
  const error = resolveCreditsError(errorState, locale);
  const [period, setPeriod] = useState<CreditPeriod>("month");

  const mainBarWrapRef = useRef<HTMLDivElement | null>(null);
  const [mainPop, setMainPop] = useState<{
    id: AiCreditFeatureId;
    x: number;
  } | null>(null);

  const [rowPop, setRowPop] = useState<{
    id: AiCreditFeatureId;
    x: number;
  } | null>(null);

  const reqIdRef = useRef(0);
  const abortRef = useRef<AbortController | null>(null);

  const commitCreditsStatus = useCallback((data: AiCreditsSnapshot) => {
    const isLow = Boolean(data.keyStatus?.isLow);
    try {
      window.sessionStorage.setItem(
        "nook_ai_credits_low_v1",
        JSON.stringify({ isLow, checkedAt: Date.now() })
      );
      window.dispatchEvent(
        new CustomEvent("nook:ai-credits-status", { detail: { isLow } })
      );
    } catch {
      // Ignore storage/event errors
    }
  }, []);

  const fetchCreditsData = useCallback(
    async (signal: AbortSignal): Promise<AiCreditsSnapshot> => {
      const res = await fetch(`/api/ai/credits?uiLocale=${encodeURIComponent(locale)}`, {
        cache: "no-store",
        signal,
      });
      if (!res.ok) {
        const body = (await res.json().catch(() => ({}))) as { error?: string };
        throw new CreditsHttpError(
          res.status,
          typeof body.error === "string" && body.error.trim() ? body.error.trim() : undefined,
          locale
        );
      }
      return (await res.json()) as AiCreditsSnapshot;
    },
    [locale]
  );

  const handleRetry = useCallback(async () => {
    if (typeof navigator !== "undefined" && !navigator.onLine) {
      abortRef.current?.abort();
      abortRef.current = null;
      reqIdRef.current += 1;
      setLoading(false);
      setErrorState({ kind: "offline" });
      return;
    }
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    const reqId = ++reqIdRef.current;
    setLoading(true);
    try {
      const data = await fetchCreditsData(controller.signal);
      if (reqIdRef.current !== reqId || controller.signal.aborted) return;
      commitCreditsStatus(data);
      setErrorState(null);
      setSnapshot(data);
    } catch (err) {
      if (reqIdRef.current !== reqId || controller.signal.aborted) return;
      setErrorState({ kind: "error", err });
    } finally {
      if (abortRef.current === controller) {
        abortRef.current = null;
      }
      if (reqIdRef.current === reqId && !controller.signal.aborted) {
        setLoading(false);
      }
    }
  }, [commitCreditsStatus, fetchCreditsData]);

  useEffect(() => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    const reqId = ++reqIdRef.current;
    let cancelled = false;
    queueMicrotask(() => {
      if (!cancelled && reqIdRef.current === reqId) {
        setLoading(true);
      }
    });
    void fetchCreditsData(controller.signal)
      .then((data) => {
        if (reqIdRef.current !== reqId || controller.signal.aborted) return;
        commitCreditsStatus(data);
        setSnapshot(data);
        setErrorState(null);
      })
      .catch((err) => {
        if (reqIdRef.current !== reqId || controller.signal.aborted) return;
        setErrorState({ kind: "error", err });
      })
      .finally(() => {
        if (abortRef.current === controller) {
          abortRef.current = null;
        }
        if (reqIdRef.current === reqId && !controller.signal.aborted) {
          setLoading(false);
        }
      });
    return () => {
      cancelled = true;
      reqIdRef.current += 1;
      controller.abort();
      if (abortRef.current && abortRef.current !== controller) {
        abortRef.current.abort();
      }
      abortRef.current = null;
    };
  }, [commitCreditsStatus, fetchCreditsData]);

  if (loading && !snapshot && !error) {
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
            disabled={loading}
            onClick={() => void handleRetry()}
            className="text-xs font-medium text-[var(--nook-ink-muted)] hover:text-[var(--nook-ink)] disabled:opacity-50"
          >
            {loading
              ? isPt
                ? "Carregando…"
                : "Loading…"
              : isPt
                ? "Tentar novamente"
                : "Retry"}
          </button>
        </div>
        <p className="text-xs text-[var(--nook-ink-muted)]">{error}</p>
      </section>
    );
  }

  if (!snapshot || !snapshot.keyStatus.configured) {
    return null;
  }

  const { keyStatus, walletRows, periods } = snapshot;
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

  let activeMainPop: {
    name: string;
    value: string;
    hex: string;
    x: number;
  } | null = null;
  if (mainPop) {
    const idx = walletRows.findIndex((r) => r.id === mainPop.id);
    if (idx >= 0) {
      const row = walletRows[idx];
      const sharePct = Math.round((row.costUsd / walletTotal) * 100);
      activeMainPop = {
        name: getFeatureLabel(row.id, isPt),
        value: `${formatUsd(row.costUsd)} (${sharePct}%)`,
        hex: getAdaptiveShade(idx, isLow, isLightTheme),
        x: mainPop.x,
      };
    }
  }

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
        {activeMainPop && (
          <div
            className="pointer-events-none absolute -top-8 z-20 flex -translate-x-1/2 items-center gap-1.5 whitespace-nowrap rounded-lg border border-[var(--nook-border)] bg-[var(--nook-surface-2)] px-2.5 py-1 text-[11px] text-[var(--nook-ink)] shadow-lg"
            style={{ left: `${activeMainPop.x}px` }}
          >
            <span
              className="h-2 w-2 shrink-0 rounded-full"
              style={{ backgroundColor: activeMainPop.hex }}
            />
            <span className="font-medium">{activeMainPop.name}</span>
            <span className="font-mono tabular-nums text-[var(--nook-ink-muted)]">
              {activeMainPop.value}
            </span>
          </div>
        )}

        <div className="flex h-3 w-full gap-[1.5px] overflow-hidden rounded-full bg-[var(--nook-bg)]">
          {walletRows.map((row, idx) => {
            const widthPct = Math.min(
              100,
              Math.max(1.5, (row.costUsd / totalBarDenominator) * 100)
            );
            const hex = getAdaptiveShade(idx, isLow, isLightTheme);

            const updatePos = (clientX: number) => {
              const rect = mainBarWrapRef.current?.getBoundingClientRect();
              if (!rect) return;
              const rawX = clientX - rect.left;
              const clampedX = Math.max(82, Math.min(rect.width - 82, rawX));
              setMainPop({ id: row.id, x: clampedX });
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
                setRowPop({ id: row.id, x: clampedX });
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
                  {rowPop?.id === row.id && (
                    <div
                      className="pointer-events-none absolute -top-7 z-20 flex -translate-x-1/2 items-center gap-1.5 whitespace-nowrap rounded-lg border border-[var(--nook-border)] bg-[var(--nook-surface-2)] px-2 py-1 text-[11px] text-[var(--nook-ink)] shadow-lg"
                      style={{ left: `${rowPop.x}px` }}
                    >
                      <span
                        className="h-2 w-2 shrink-0 rounded-full"
                        style={{ backgroundColor: hex }}
                      />
                      <span className="font-mono tabular-nums">
                        {popText}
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

      {/* Captions (Supadata) section */}
      {snapshot.captions && snapshot.captions.configured && (() => {
        const cap = snapshot.captions;
        const maxCr = cap.maxCredits ?? 100;
        const remCr = cap.remainingCredits;
        const isTight = remCr !== null && remCr < 15;
        const isTranscribePaused = remCr !== null && remCr < 10;
        const capAccent = isTight
          ? isLightTheme
            ? "#A36B0C"
            : "#E2B86B"
          : isLightTheme
            ? "#3F6E54"
            : "#86B89A";

        const month = cap.month;
        const breakdownRows = [
          {
            key: "transcribed",
            color: getAdaptiveShade(0, isTight, isLightTheme),
            bold: isPt ? "Transcritos" : "Transcribed",
            rest: isPt ? "palavra por palavra" : "word for word",
            countLabel:
              month.transcribedVideos === 1
                ? isPt
                  ? "1 vídeo"
                  : "1 video"
                : isPt
                  ? `${month.transcribedVideos} vídeos`
                  : `${month.transcribedVideos} videos`,
            credits: month.transcribedCredits,
          },
          {
            key: "native",
            color: getAdaptiveShade(2, isTight, isLightTheme),
            bold: isPt ? "Busca de legendas" : "Caption fetch",
            rest: "",
            countLabel:
              month.nativeFetchVideos === 1
                ? isPt
                  ? "1 vídeo"
                  : "1 video"
                : isPt
                  ? `${month.nativeFetchVideos} vídeos`
                  : `${month.nativeFetchVideos} videos`,
            credits: month.nativeFetchCredits,
          },
          {
            key: "failed",
            color: isLightTheme ? "#A36B0C" : "#E2B86B",
            bold: isPt ? "Tentativas falhas" : "Failed attempts",
            rest: "",
            countLabel: String(month.failedAttempts),
            credits: month.failedCredits,
          },
        ];

        const loggedCredits =
          month.transcribedCredits + month.nativeFetchCredits + month.failedCredits;
        const meterDenom = Math.max(maxCr, loggedCredits, 1);
        const totalUsed = cap.usedCredits ?? loggedCredits;
        const untrackedUsed = Math.max(0, totalUsed - loggedCredits);

        const usedForReadout =
          cap.usedCredits ?? (remCr !== null ? Math.max(0, maxCr - remCr) : loggedCredits);

        return (
          <div className="space-y-2.5 border-t border-[var(--nook-border)] pt-3.5">
            <div className="flex items-start justify-between gap-3">
              <span className="text-xs font-semibold text-[var(--nook-ink)]">
                {isPt ? "Legendas (Supadata)" : "Captions (Supadata)"}
              </span>
              {remCr !== null ? (
                <div className="text-right">
                  <div
                    className="font-mono text-sm font-semibold tabular-nums leading-none"
                    style={{ color: capAccent }}
                  >
                    {isPt ? `${remCr} restantes` : `${remCr} left`}
                  </div>
                  <div className="mt-1 font-mono text-[11px] tabular-nums text-[var(--nook-ink-muted)]">
                    {isPt
                      ? `${usedForReadout} / ${maxCr} usados`
                      : `${usedForReadout} / ${maxCr} used`}
                  </div>
                </div>
              ) : (
                <span className="font-mono text-xs tabular-nums text-[var(--nook-ink-muted)]">
                  {isPt ? `${loggedCredits} cr este mês` : `${loggedCredits} cr this month`}
                </span>
              )}
            </div>

            <div className="flex h-2 w-full gap-[1.5px] overflow-hidden rounded-full bg-[var(--nook-bg)]">
              {breakdownRows
                .filter((r) => r.credits > 0)
                .map((r) => (
                  <div
                    key={r.key}
                    className="h-full"
                    style={{
                      width: `${Math.min(100, (r.credits / meterDenom) * 100)}%`,
                      backgroundColor: r.color,
                    }}
                  />
                ))}
              {untrackedUsed > 0 && (
                <div
                  className="h-full"
                  style={{
                    width: `${Math.min(100, (untrackedUsed / meterDenom) * 100)}%`,
                    backgroundColor: getAdaptiveShade(4, isTight, isLightTheme),
                  }}
                />
              )}
            </div>

            <p className="text-[11px] text-[var(--nook-ink-muted)]">
              {isPt
                ? "Plano gratuito. Renova todo mês. Créditos não acumulam."
                : "Free plan. Resets monthly. Unused credits do not carry over."}
            </p>

            {isTight && (
              <div className="rounded-xl border border-[var(--nook-warn-border)] bg-[var(--nook-warn-soft)] px-3 py-2 text-xs text-[var(--nook-warn)]">
                {isTranscribePaused
                  ? isPt
                    ? "Transcrição pausada até a renovação mensal. Vídeos novos continuam buscando legendas por 1 crédito."
                    : "Transcribe is paused until the monthly reset. New videos still get a normal caption fetch for 1 credit."
                  : isPt
                    ? "Créditos baixos. Uma transcrição de 5 minutos custa cerca de 10 créditos."
                    : "Running low. A 5 minute transcription costs about 10 credits."}
              </div>
            )}

            <div className="space-y-1.5">
              {breakdownRows.map((r) => (
                <div key={r.key} className="flex items-center gap-2.5 text-xs">
                  <span
                    className="h-2 w-2 shrink-0 rounded-full"
                    style={{ backgroundColor: r.color }}
                  />
                  <span className="min-w-0 flex-1 truncate text-[var(--nook-ink-muted)]">
                    <span className="font-medium text-[var(--nook-ink)]">{r.bold}</span>
                    {r.rest ? ` ${r.rest}` : ""}{" "}
                    <span className="text-[var(--nook-ink-subtle)]">({r.countLabel})</span>
                  </span>
                  <span className="shrink-0 font-mono text-xs tabular-nums text-[var(--nook-ink)]">
                    {r.credits} cr
                  </span>
                </div>
              ))}
            </div>
          </div>
        );
      })()}
    </section>
  );
}
