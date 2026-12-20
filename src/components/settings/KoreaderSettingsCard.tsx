"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { SettingsToggle } from "@/components/settings/SettingsToggle";
import { useNook } from "@/context/NookProvider";
import { localizeClientError } from "@/lib/audio/recorder";
import {
  DEFAULT_KOREADER_SYNC_SETTINGS,
  formatBcp47LanguageLabel,
  sanitizeKoreaderSyncSettings,
  summarizeKoreaderLanguageCounts,
} from "@/lib/language-settings";
import type { KoreaderSyncSettings, UiLocale } from "@/types/nook";

interface KoreaderSettingsCardProps {
  value: KoreaderSyncSettings | undefined;
  uiLocale: UiLocale;
  onChange: (next: KoreaderSyncSettings) => void;
}

export function KoreaderSettingsCard({
  value,
  uiLocale,
  onChange,
}: KoreaderSettingsCardProps) {
  const { koreaderCards, koreaderCardsLoaded, refreshKoreaderCards, cloudUser, isRestoreBlocked } =
    useNook();
  const isPt = uiLocale === "pt";
  const settings = useMemo(
    () => sanitizeKoreaderSyncSettings(value ?? DEFAULT_KOREADER_SYNC_SETTINGS),
    [value]
  );

  const availableLangs = useMemo(
    () => summarizeKoreaderLanguageCounts(koreaderCards),
    [koreaderCards]
  );
  const [missingExamples, setMissingExamples] = useState(0);
  const [backfilling, setBackfilling] = useState(false);
  const [backfillProgress, setBackfillProgress] = useState<{ done: number; total: number } | null>(null);
  type BackfillErrorState =
    | { kind: "failed" }
    | { kind: "stalled" }
    | { kind: "error"; err: unknown };
  const [backfillErrorState, setBackfillErrorState] = useState<BackfillErrorState | null>(null);
  const backfillError =
    backfillErrorState === null
      ? null
      : backfillErrorState.kind === "failed"
        ? isPt
          ? "Não foi possível gerar os exemplos agora."
          : "Could not generate examples right now."
        : backfillErrorState.kind === "stalled"
          ? isPt
            ? "Não foi possível gerar mais exemplos agora. Tente novamente mais tarde."
            : "Could not generate any more examples right now. Please try again later."
          : localizeClientError(
              backfillErrorState.err,
              uiLocale,
              {
                en: "Could not generate examples right now.",
                pt: "Não foi possível gerar os exemplos agora.",
              },
              { hideRawMessageInPt: true }
            );
  const [loading, setLoading] = useState(true);

  const backfillAbortRef = useRef<AbortController | null>(null);
  const prevCloudUserIdRef = useRef<string | null>(cloudUser?.id ?? null);
  useEffect(() => {
    const nextUserId = cloudUser?.id ?? null;
    if (prevCloudUserIdRef.current === nextUserId) return;
    prevCloudUserIdRef.current = nextUserId;
    backfillAbortRef.current?.abort();
    backfillAbortRef.current = null;
    let cancelled = false;
    queueMicrotask(() => {
      if (cancelled) return;
      setBackfilling(false);
      setBackfillProgress(null);
      setBackfillErrorState(null);
      setMissingExamples(0);
      setLoading(true);
    });
    return () => {
      cancelled = true;
    };
  }, [cloudUser?.id]);

  useEffect(() => {
    if (!isRestoreBlocked) return;
    backfillAbortRef.current?.abort();
    backfillAbortRef.current = null;
    let cancelled = false;
    queueMicrotask(() => {
      if (cancelled) return;
      setBackfilling(false);
      setBackfillProgress(null);
      setBackfillErrorState(null);
      setMissingExamples(0);
      setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [isRestoreBlocked]);

  useEffect(() => {
    if (!settings.enabled || isRestoreBlocked) return;
    let cancelled = false;
    void fetch("/api/cards", { cache: "no-store" })
      .then(async (res) => {
        if (!res.ok) return 0;
        const data = (await res.json()) as {
          cards?: Array<{
            language?: string | null;
            context?: { example?: string | null; native_definition?: string | null } | null;
          }>;
        };
        const cards = data.cards ?? [];
        return cards.filter((c) => {
          const needsExample = !c.context?.example?.trim();
          const lang = (c.language ?? "").trim().toLowerCase();
          const isFrench = lang === "fr" || lang.startsWith("fr-");
          const needsNativeDef = isFrench && !c.context?.native_definition?.trim();
          return needsExample || needsNativeDef;
        }).length;
      })
      .then((missing) => {
        if (!cancelled) {
          setMissingExamples(missing);
          setLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [cloudUser?.id, isRestoreBlocked, settings.enabled, koreaderCards]);

  useEffect(() => {
    return () => {
      backfillAbortRef.current?.abort();
    };
  }, []);

  const handleBackfillExamples = async () => {
    if (backfilling || isRestoreBlocked || missingExamples <= 0) return;
    backfillAbortRef.current?.abort();
    const controller = new AbortController();
    backfillAbortRef.current = controller;
    setBackfilling(true);
    setBackfillErrorState(null);
    const initialTotal = missingExamples;
    let done = 0;
    setBackfillProgress({ done: 0, total: initialTotal });

    try {
      let remaining = initialTotal;
      let guard = 0;
      while (remaining > 0 && guard < 60) {
        if (controller.signal.aborted) break;
        guard += 1;
        const res = await fetch("/api/cards/backfill-examples", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ batchSize: 20 }),
          signal: controller.signal,
        });
        if (controller.signal.aborted) break;
        if (!res.ok) {
          setBackfillErrorState({ kind: "failed" });
          return;
        }
        const data = (await res.json().catch(() => null)) as {
          updated?: unknown;
          remaining?: unknown;
        } | null;
        if (controller.signal.aborted) break;
        if (
          typeof data?.updated !== "number" ||
          !Number.isFinite(data.updated) ||
          typeof data?.remaining !== "number" ||
          !Number.isFinite(data.remaining)
        ) {
          setBackfillErrorState({ kind: "failed" });
          return;
        }
        const batchUpdated = data.updated;
        remaining = data.remaining;
        done += batchUpdated;
        setMissingExamples(remaining);
        setBackfillProgress({ done: Math.min(initialTotal, done), total: initialTotal });
        if (batchUpdated === 0) {
          if (remaining > 0) {
            setBackfillErrorState({ kind: "stalled" });
          }
          break;
        }
      }
    } catch (err) {
      if (controller.signal.aborted) return;
      setBackfillErrorState({ kind: "error", err });
    } finally {
      if (!controller.signal.aborted && done > 0) {
        refreshKoreaderCards();
      }
      if (!controller.signal.aborted) {
        setBackfilling(false);
      }
    }
  };

  const selectedSet = useMemo(
    () => new Set(settings.languages),
    [settings.languages]
  );

  const handleToggleEnabled = (enabled: boolean) => {
    if (!enabled) {
      backfillAbortRef.current?.abort();
      backfillAbortRef.current = null;
      setBackfilling(false);
      setBackfillProgress(null);
      setBackfillErrorState(null);
    }
    onChange({
      ...settings,
      enabled,
    });
  };

  const handleToggleLanguage = (code: string) => {
    const nextLanguages = selectedSet.has(code)
      ? settings.languages.filter((c) => c !== code)
      : [...settings.languages, code];
    onChange({
      ...settings,
      languages: nextLanguages,
    });
  };

  const totalSelectedCards = availableLangs.reduce(
    (sum, item) => sum + (selectedSet.has(item.code) ? item.count : 0),
    0
  );
  const showLoading = (loading || !koreaderCardsLoaded) && availableLangs.length === 0;

  return (
    <section className="overflow-hidden rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)]">
      <label className="group flex cursor-pointer items-center justify-between gap-4 px-5 py-4 transition-colors hover:bg-[var(--nook-surface-2)]/60">
        <span className="text-sm font-medium text-[var(--nook-ink)]">
          {isPt ? "Vocabulário do Kindle (KOReader)" : "Kindle vocabulary (KOReader)"}
        </span>
        <SettingsToggle
          checked={settings.enabled}
          onChange={handleToggleEnabled}
        />
      </label>

      {settings.enabled && (
        <div className="space-y-2.5 border-t border-[var(--nook-border)] px-5 py-4">
          <div className="flex items-center justify-between gap-2 text-xs text-[var(--nook-ink-muted)]">
            <span>{isPt ? "Idiomas incluídos" : "Included languages"}</span>
            {!showLoading && availableLangs.length > 0 && (
              <span className="font-mono tabular-nums">
                {totalSelectedCards}{" "}
                {isPt
                  ? totalSelectedCards === 1
                    ? "cartão"
                    : "cartões"
                  : totalSelectedCards === 1
                    ? "card"
                    : "cards"}
              </span>
            )}
          </div>

          {showLoading ? (
            <p className="text-xs text-[var(--nook-ink-subtle)]">
              {isPt ? "Carregando idiomas sincronizados..." : "Loading synced languages..."}
            </p>
          ) : availableLangs.length === 0 ? (
            <p className="text-xs text-[var(--nook-ink-subtle)]">
              {isPt
                ? "Nenhum cartão do KOReader sincronizado ainda."
                : "No KOReader cards synced yet."}
            </p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {availableLangs.map((item) => {
                const label = formatBcp47LanguageLabel(item.code, uiLocale);
                const active = selectedSet.has(item.code);
                return (
                  <button
                    key={item.code}
                    type="button"
                    aria-pressed={active}
                    onClick={() => handleToggleLanguage(item.code)}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
                      active
                        ? "border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)] text-[var(--nook-ink)]"
                        : "border-[var(--nook-border)] bg-[var(--nook-bg)] text-[var(--nook-ink-muted)] hover:border-[var(--nook-border-strong)] hover:text-[var(--nook-ink)]"
                    }`}
                  >
                    <span>{label}</span>
                    <span
                      className={`font-mono text-[11px] tabular-nums ${
                        active ? "text-[var(--nook-accent)]" : "text-[var(--nook-ink-subtle)]"
                      }`}
                    >
                      {item.count}
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          {!loading && (missingExamples > 0 || backfilling) && (
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--nook-border)] pt-3 text-xs">
              <span className="text-[var(--nook-ink-muted)]">
                {backfilling && backfillProgress
                  ? isPt
                    ? `Gerando exemplos (${backfillProgress.done}/${backfillProgress.total})...`
                    : `Generating examples (${backfillProgress.done}/${backfillProgress.total})...`
                  : isPt
                    ? missingExamples === 1
                      ? "1 cartão ainda usa trecho bruto do livro"
                      : `${missingExamples} cartões ainda usam trechos brutos do livro`
                    : missingExamples === 1
                      ? "1 card still using a raw book excerpt"
                      : `${missingExamples} cards still using raw book excerpts`}
              </span>
              <button
                type="button"
                disabled={backfilling || isRestoreBlocked}
                onClick={() => void handleBackfillExamples()}
                className="rounded-lg border border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)] px-2.5 py-1 text-xs font-medium text-[var(--nook-accent)] transition-opacity hover:opacity-85 disabled:opacity-50"
              >
                {backfilling
                  ? isPt
                    ? "Gerando..."
                    : "Generating..."
                  : isPt
                    ? "Gerar exemplos"
                    : "Generate examples"}
              </button>
            </div>
          )}
          {backfillError && (
            <p className="text-xs text-[var(--nook-danger)]">{backfillError}</p>
          )}
        </div>
      )}
    </section>
  );
}
