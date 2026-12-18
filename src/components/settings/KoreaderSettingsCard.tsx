"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { SettingsToggle } from "@/components/settings/SettingsToggle";
import { localizeClientError } from "@/lib/audio/recorder";
import {
  DEFAULT_KOREADER_SYNC_SETTINGS,
  formatBcp47LanguageLabel,
  sanitizeKoreaderSyncSettings,
  summarizeKoreaderLanguageCounts,
  type KoreaderLanguageCount,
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
  const isPt = uiLocale === "pt";
  const settings = useMemo(
    () => sanitizeKoreaderSyncSettings(value ?? DEFAULT_KOREADER_SYNC_SETTINGS),
    [value]
  );

  const [availableLangs, setAvailableLangs] = useState<KoreaderLanguageCount[]>([]);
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
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);

  useEffect(() => {
    let cancelled = false;
    void fetch("/api/cards")
      .then(async (res) => {
        if (!res.ok) return { counts: [], missing: 0 };
        const data = (await res.json()) as {
          cards?: Array<{
            language?: string | null;
            context?: { example?: string | null; native_definition?: string | null } | null;
          }>;
        };
        const cards = data.cards ?? [];
        const missing = cards.filter((c) => {
          const needsExample = !c.context?.example?.trim();
          const lang = (c.language ?? "").trim().toLowerCase();
          const isFrench = lang === "fr" || lang.startsWith("fr-");
          const needsNativeDef = isFrench && !c.context?.native_definition?.trim();
          return needsExample || needsNativeDef;
        }).length;
        return {
          counts: summarizeKoreaderLanguageCounts(cards),
          missing,
        };
      })
      .then(({ counts, missing }) => {
        if (!cancelled) {
          setAvailableLangs(counts);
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
  }, []);

  const backfillAbortRef = useRef<AbortController | null>(null);
  useEffect(() => {
    return () => {
      backfillAbortRef.current?.abort();
    };
  }, []);

  const handleBackfillExamples = async () => {
    if (backfilling || missingExamples <= 0) return;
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
      if (!controller.signal.aborted) {
        setBackfilling(false);
      }
    }
  };

  const countsByCode = useMemo(() => {
    const map = new Map<string, number>();
    for (const item of availableLangs) {
      map.set(item.code, item.count);
    }
    return map;
  }, [availableLangs]);

  // Only show chips for languages that actually have synced cards
  const activeAvailableChips = useMemo(
    () =>
      settings.languages.filter((code) => countsByCode.has(code)),
    [settings.languages, countsByCode]
  );

  // Dropdown suggestions: only languages that actually have cards and are not yet selected
  const suggestions = useMemo(() => {
    const q = query.trim().toLowerCase();
    return availableLangs.filter((item) => {
      if (settings.languages.includes(item.code)) return false;
      if (!q) return true;
      const label = formatBcp47LanguageLabel(item.code, uiLocale).toLowerCase();
      return label.includes(q) || item.code.toLowerCase().includes(q);
    });
  }, [availableLangs, settings.languages, query, uiLocale]);

  const handleToggleEnabled = (enabled: boolean) => {
    if (!enabled) {
      backfillAbortRef.current?.abort();
      backfillAbortRef.current = null;
      setBackfilling(false);
    }
    onChange({
      ...settings,
      enabled,
    });
  };

  const handleAddLanguage = (code: string) => {
    if (settings.languages.includes(code)) return;
    onChange({
      ...settings,
      languages: [...settings.languages, code],
    });
    setQuery("");
    setOpen(false);
  };

  const handleRemoveLanguage = (code: string) => {
    onChange({
      ...settings,
      languages: settings.languages.filter((c) => c !== code),
    });
  };

  const totalSelectedCards = activeAvailableChips.reduce(
    (sum, code) => sum + (countsByCode.get(code) ?? 0),
    0
  );

  return (
    <section className="overflow-hidden rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)]">
      <label className="group flex cursor-pointer items-center justify-between gap-4 px-5 py-4 transition-colors hover:bg-[var(--nook-surface-2)]/60">
        <div className="min-w-0 space-y-0.5">
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-[var(--nook-ink)]">
              {isPt ? "Vocabulário do Kindle (KOReader)" : "Kindle vocabulary (KOReader)"}
            </span>
            <span className="rounded bg-[var(--nook-surface-2)] px-1.5 py-0.5 text-[11px] font-medium text-[var(--nook-ink-muted)]">
              Admin
            </span>
          </div>
          <p className="text-xs text-[var(--nook-ink-muted)]">
            {isPt
              ? "Incluir palavras sincronizadas do Exlibris no fluxo de Estudo"
              : "Include synced Exlibris lookups in your Study stream"}
          </p>
        </div>
        <SettingsToggle
          checked={settings.enabled}
          onChange={handleToggleEnabled}
        />
      </label>

      {settings.enabled && (
        <div className="space-y-2.5 border-t border-[var(--nook-border)] px-5 py-4">
          <div className="flex items-center justify-between gap-2 text-xs text-[var(--nook-ink-muted)]">
            <span>{isPt ? "Idiomas incluídos" : "Included languages"}</span>
            {!loading && availableLangs.length > 0 && (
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

          {loading ? (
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
            <div
              className="relative"
              onBlur={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
                  setOpen(false);
                }
              }}
            >
              <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] px-2.5 py-2 focus-within:border-[var(--nook-accent)]">
                {activeAvailableChips.map((code) => {
                  const label = formatBcp47LanguageLabel(code, uiLocale);
                  const count = countsByCode.get(code) ?? 0;
                  return (
                    <span
                      key={code}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--nook-border)] bg-[var(--nook-surface)] px-2 py-0.5 text-xs font-medium text-[var(--nook-ink)]"
                    >
                      <span>{label}</span>
                      <span className="font-mono text-[11px] text-[var(--nook-ink-muted)]">
                        {code}
                      </span>
                      <span className="font-mono text-[11px] text-[var(--nook-ink-subtle)]">
                        {count}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleRemoveLanguage(code)}
                        aria-label={isPt ? `Remover ${label}` : `Remove ${label}`}
                        className="ml-0.5 text-[var(--nook-ink-muted)] transition-colors hover:text-[var(--nook-danger)]"
                      >
                        ×
                      </button>
                    </span>
                  );
                })}

                {suggestions.length > 0 || query.trim().length > 0 ? (
                  <input
                    type="text"
                    value={query}
                    onFocus={() => setOpen(true)}
                    onChange={(e) => {
                      setQuery(e.target.value);
                      setOpen(true);
                    }}
                    onKeyDown={(e) => {
                      if (e.nativeEvent.isComposing || e.keyCode === 229) return;
                      if (e.key === "Backspace" && query === "" && activeAvailableChips.length > 0) {
                        handleRemoveLanguage(activeAvailableChips[activeAvailableChips.length - 1]);
                      } else if (e.key === "Enter" && suggestions.length > 0) {
                        e.preventDefault();
                        handleAddLanguage(suggestions[0].code);
                      }
                    }}
                    placeholder={
                      isPt
                        ? "Digite um idioma para adicionar..."
                        : "Type a language to add..."
                    }
                    className="min-w-[140px] flex-1 bg-transparent py-0.5 text-xs text-[var(--nook-ink)] placeholder:text-[var(--nook-ink-subtle)] focus:outline-none"
                  />
                ) : null}
              </div>

              {open && suggestions.length > 0 && (
                <div className="mt-1.5 overflow-hidden rounded-xl border border-[var(--nook-border)] bg-[var(--nook-surface)] shadow-sm">
                  {suggestions.map((item) => {
                    const label = formatBcp47LanguageLabel(item.code, uiLocale);
                    return (
                      <button
                        key={item.code}
                        type="button"
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => handleAddLanguage(item.code)}
                        className="flex w-full items-center justify-between px-3 py-2 text-left text-xs transition-colors hover:bg-[var(--nook-surface-2)]"
                      >
                        <span className="flex items-center gap-2">
                          <span className="font-medium text-[var(--nook-ink)]">{label}</span>
                          <span className="font-mono text-[var(--nook-ink-muted)]">{item.code}</span>
                        </span>
                        <span className="font-mono text-[var(--nook-ink-subtle)]">
                          {item.count}{" "}
                          {isPt
                            ? item.count === 1
                              ? "cartão"
                              : "cartões"
                            : item.count === 1
                              ? "card"
                              : "cards"}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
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
                disabled={backfilling}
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
