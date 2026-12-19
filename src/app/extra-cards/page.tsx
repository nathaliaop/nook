"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { useNook } from "@/context/NookProvider";
import { useMessages } from "@/i18n/useMessages";
import { finalizeJapaneseRomaji, japaneseKanaToRomaji } from "@/lib/romaji";
import {
  buildUnifiedSavedWords,
  type WordSource,
} from "@/lib/saved-words";
import { normalizeCardDefinition } from "@/lib/typography";

export default function ExtraCardsPage() {
  const {
    state,
    hydrated,
    hasLocalCache,
    cloudUser,
    cloudSyncReady,
    allItems,
    langFilter,
    koreaderCards,
    isAdmin,
    editItem,
    deleteItem,
    removeCustomVocabItem,
  } = useNook();
  const { t, locale } = useMessages();
  const isPt = locale === "pt";

  const [wordSourceFilter, setWordSourceFilter] = useState<"all" | WordSource>("all");
  const [wordSearch, setWordSearch] = useState("");
  const [cardLangFilter, setCardLangFilter] = useState<string>("ALL");
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const langMenuRef = useRef<HTMLDivElement | null>(null);
  const [editingWordId, setEditingWordId] = useState<string | null>(null);
  const [openWordMenuKey, setOpenWordMenuKey] = useState<string | null>(null);
  const [editFront, setEditFront] = useState("");
  const [editMeaning, setEditMeaning] = useState("");
  const prevCloudUserIdRef = useRef<string | null>(cloudUser?.id ?? null);

  useEffect(() => {
    const nextUserId = cloudUser?.id ?? null;
    if (prevCloudUserIdRef.current === nextUserId) return;
    prevCloudUserIdRef.current = nextUserId;
    let cancelled = false;
    queueMicrotask(() => {
      if (cancelled) return;
      setEditingWordId(null);
      setOpenWordMenuKey(null);
      setEditFront("");
      setEditMeaning("");
      setWordSearch("");
      setWordSourceFilter("all");
      setCardLangFilter("ALL");
      setLangMenuOpen(false);
    });
    return () => {
      cancelled = true;
    };
  }, [cloudUser?.id]);

  useEffect(() => {
    if (!langMenuOpen) return;
    const handlePointerDown = (event: PointerEvent) => {
      if (!langMenuRef.current || !langMenuRef.current.contains(event.target as Node)) {
        setLangMenuOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setLangMenuOpen(false);
    };
    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [langMenuOpen]);

  useEffect(() => {
    if (openWordMenuKey === null) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpenWordMenuKey(null);
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [openWordMenuKey]);

  const savedWords = useMemo(
    () =>
      buildUnifiedSavedWords({
        allItems,
        koreaderCards,
        koreaderSyncSettings: state.settings.koreaderSync,
        reviewStates: state.reviewStates,
        langFilter,
        isAdmin,
        isPt,
      }),
    [
      allItems,
      isAdmin,
      isPt,
      koreaderCards,
      langFilter,
      state.reviewStates,
      state.settings.koreaderSync,
    ]
  );

  const wordSourceCounts = useMemo(() => {
    let stories = 0;
    let external = 0;
    let notes = 0;
    for (const row of savedWords) {
      if (row.source === "stories") stories += 1;
      else if (row.source === "external") external += 1;
      else notes += 1;
    }
    return { stories, external, notes };
  }, [savedWords]);

  const activeWordSourceCount =
    (wordSourceCounts.stories > 0 ? 1 : 0) +
    (wordSourceCounts.external > 0 ? 1 : 0) +
    (wordSourceCounts.notes > 0 ? 1 : 0);

  const effectiveWordSourceFilter: "all" | WordSource =
    wordSourceFilter !== "all" && wordSourceCounts[wordSourceFilter] === 0
      ? "all"
      : wordSourceFilter;

  const availableLanguages = useMemo(() => {
    const langs = new Set<string>();
    for (const row of savedWords) {
      if (effectiveWordSourceFilter !== "all" && row.source !== effectiveWordSourceFilter) {
        continue;
      }
      if (row.languageTag) langs.add(row.languageTag);
    }
    const order = ["JP", "FR", "EN", "PT"];
    return Array.from(langs).sort((a, b) => {
      const ia = order.indexOf(a);
      const ib = order.indexOf(b);
      if (ia !== -1 && ib !== -1) return ia - ib;
      if (ia !== -1) return -1;
      if (ib !== -1) return 1;
      return a.localeCompare(b);
    });
  }, [effectiveWordSourceFilter, savedWords]);

  const effectiveCardLangFilter =
    cardLangFilter !== "ALL" && !availableLanguages.includes(cardLangFilter)
      ? "ALL"
      : cardLangFilter;

  const filteredSavedWords = useMemo(() => {
    const rawQ = wordSearch.trim();
    const fold = (value: string) =>
      value
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .normalize("NFC");
    const toHiragana = (value: string) =>
      value.replace(/[\u30a1-\u30f6]/g, (ch) =>
        String.fromCharCode(ch.charCodeAt(0) - 0x60)
      );
    const q = fold(rawQ);
    const isLatinQuery = Boolean(rawQ && /^[a-zA-Z'\-\s]+$/.test(rawQ));
    const kanaQuery = isLatinQuery
      ? toHiragana(finalizeJapaneseRomaji(rawQ.toLowerCase()).trim())
      : "";
    const hasKanaQuery = Boolean(kanaQuery && /[\u3040-\u309f]/.test(kanaQuery));

    return savedWords.filter((row) => {
      if (effectiveWordSourceFilter !== "all" && row.source !== effectiveWordSourceFilter) {
        return false;
      }
      if (effectiveCardLangFilter !== "ALL" && row.languageTag !== effectiveCardLangFilter) {
        return false;
      }
      if (!q) return true;
      if (
        fold(row.front).includes(q) ||
        (row.reading ? fold(row.reading).includes(q) : false) ||
        fold(row.meaning).includes(q) ||
        fold(row.subtitle).includes(q)
      ) {
        return true;
      }
      if (hasKanaQuery) {
        if (
          toHiragana(row.front).includes(kanaQuery) ||
          (row.reading ? toHiragana(row.reading).includes(kanaQuery) : false)
        ) {
          return true;
        }
      }
      if (isLatinQuery) {
        if (
          japaneseKanaToRomaji(row.front).includes(q) ||
          (row.reading ? japaneseKanaToRomaji(row.reading).includes(q) : false)
        ) {
          return true;
        }
      }
      return false;
    });
  }, [effectiveCardLangFilter, effectiveWordSourceFilter, savedWords, wordSearch]);

  if (!hydrated || (!hasLocalCache && !cloudSyncReady)) {
    return (
      <div className="space-y-4" aria-hidden="true">
        <div className="h-9 w-40 rounded-xl border border-[var(--nook-border)] bg-[var(--nook-surface)]" />
        <div className="min-h-[220px] rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)]" />
      </div>
    );
  }

  const subtitleText = isAdmin
    ? isPt
      ? "Cartões salvos de leituras na Mesa, KOReader e notas de aula."
      : "Cards saved from Desk reading, KOReader, and class notes."
    : isPt
      ? "Cartões salvos das suas leituras na Mesa."
      : "Cards saved from your Desk reading.";

  const emptyText = isAdmin
    ? isPt
      ? "Nenhum cartão extra ainda. Cartões salvos de leituras na Mesa, KOReader ou notas de aula aparecerão aqui."
      : "No extra cards yet. Cards saved from Desk reading, KOReader, or class notes will appear here."
    : isPt
      ? "Nenhum cartão extra ainda. Cartões salvos das suas leituras na Mesa aparecerão aqui."
      : "No extra cards yet. Cards saved from your Desk reading will appear here.";

  return (
    <div className="space-y-4">
      <div>
        <Link
          href="/lessons"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--nook-ink-muted)] transition-colors hover:text-[var(--nook-ink)]"
        >
          ← {t.lessons.backToLessons}
        </Link>
      </div>

      <div className="space-y-1">
        <h1 className="text-lg font-semibold text-[var(--nook-ink)]">
          {isPt ? "Cartões extras" : "Extra cards"}
        </h1>
        <p className="text-xs text-[var(--nook-ink-muted)]">{subtitleText}</p>
      </div>

      {savedWords.length === 0 ? (
        <div className="rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)] p-8 text-center text-xs text-[var(--nook-ink-muted)]">
          {emptyText}
        </div>
      ) : (
        <div className="space-y-3">
          {(activeWordSourceCount > 1 ||
            savedWords.length > 5 ||
            wordSearch.length > 0 ||
            availableLanguages.length > 1) && (
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              {activeWordSourceCount > 1 && (() => {
                const visibleChips = (
                  [
                    {
                      id: "all" as const,
                      label: isPt ? "Todos" : "All",
                      count: savedWords.length,
                      show: true,
                    },
                    {
                      id: "stories" as const,
                      label: isPt ? "Histórias" : "Stories",
                      count: wordSourceCounts.stories,
                      show: wordSourceCounts.stories > 0,
                    },
                    {
                      id: "external" as const,
                      label: isPt ? "Externo" : "External",
                      count: wordSourceCounts.external,
                      show: wordSourceCounts.external > 0,
                    },
                    {
                      id: "notes" as const,
                      label: isPt ? "Notas" : "Notes",
                      count: wordSourceCounts.notes,
                      show: wordSourceCounts.notes > 0,
                    },
                  ] as const
                ).filter((chip) => chip.show);

                const gridColsClass =
                  visibleChips.length === 4
                    ? "grid-cols-4"
                    : visibleChips.length === 3
                      ? "grid-cols-3"
                      : "grid-cols-2";

                return (
                  <div
                    className={`grid ${gridColsClass} gap-0.5 rounded-xl border border-[var(--nook-border)] bg-[var(--nook-surface)] p-1 sm:inline-flex sm:w-auto`}
                  >
                    {visibleChips.map((chip) => {
                      const active = effectiveWordSourceFilter === chip.id;
                      return (
                        <button
                          key={chip.id}
                          type="button"
                          onClick={() => {
                            setWordSourceFilter(chip.id);
                            setEditingWordId(null);
                            setOpenWordMenuKey(null);
                            setLangMenuOpen(false);
                          }}
                          className={`whitespace-nowrap rounded-lg px-2 py-1.5 text-center text-[11.5px] transition-colors sm:px-2.5 sm:py-1 sm:text-xs ${
                            active
                              ? "bg-[var(--nook-accent-soft)] font-semibold text-[var(--nook-accent)]"
                              : "font-medium text-[var(--nook-ink-muted)] hover:text-[var(--nook-ink)]"
                          }`}
                        >
                          {chip.label}
                          <span className="ml-1 hidden opacity-75 sm:inline">
                            ({chip.count})
                          </span>
                        </button>
                      );
                    })}
                  </div>
                );
              })()}

              {(savedWords.length > 5 ||
                wordSearch.length > 0 ||
                availableLanguages.length > 1) && (
                <div className="flex items-center gap-2">
                  {(savedWords.length > 5 || wordSearch.length > 0) && (
                    <input
                      type="search"
                      value={wordSearch}
                      onChange={(e) => setWordSearch(e.target.value)}
                      placeholder={isPt ? "Buscar cartões extras..." : "Search extra cards..."}
                      aria-label={isPt ? "Buscar cartões extras" : "Search extra cards"}
                      className="min-w-0 flex-1 rounded-xl border border-[var(--nook-border)] bg-[var(--nook-surface)] px-3 py-1.5 text-xs text-[var(--nook-ink)] placeholder:text-[var(--nook-ink-subtle)] focus:border-[var(--nook-accent-border)] focus:outline-none sm:w-52 sm:flex-none"
                    />
                  )}

                  {availableLanguages.length > 1 && (
                    <div ref={langMenuRef} className="relative shrink-0">
                      <button
                        type="button"
                        aria-haspopup="listbox"
                        aria-expanded={langMenuOpen}
                        aria-label={isPt ? "Filtrar por idioma" : "Filter by language"}
                        onClick={() => setLangMenuOpen((prev) => !prev)}
                        className="inline-flex min-w-[68px] cursor-pointer items-center justify-between gap-2 rounded-xl border border-[var(--nook-border)] bg-[var(--nook-surface)] px-3 py-1.5 text-xs font-medium text-[var(--nook-ink)] transition-colors hover:border-[var(--nook-border-strong)] focus:border-[var(--nook-accent-border)] focus:outline-none"
                      >
                        <span>
                          {effectiveCardLangFilter === "ALL"
                            ? isPt
                              ? "Todos"
                              : "All"
                            : effectiveCardLangFilter}
                        </span>
                        <svg
                          className={`text-[var(--nook-ink-muted)] transition-transform duration-150 ${
                            langMenuOpen ? "rotate-180" : ""
                          }`}
                          width="12"
                          height="12"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                        >
                          <path d="m6 9 6 6 6-6" />
                        </svg>
                      </button>

                      {langMenuOpen && (
                        <div
                          role="listbox"
                          aria-label={isPt ? "Idiomas" : "Languages"}
                          className={`absolute top-full z-20 mt-1.5 w-28 rounded-xl border border-[var(--nook-border)] bg-[var(--nook-surface)] p-1 shadow-lg ${
                            savedWords.length > 5 || wordSearch.length > 0
                              ? "right-0"
                              : activeWordSourceCount > 1
                                ? "left-0 sm:left-auto sm:right-0"
                                : "left-0"
                          }`}
                        >
                          {["ALL", ...availableLanguages].map((lang) => {
                            const active = effectiveCardLangFilter === lang;
                            const label =
                              lang === "ALL" ? (isPt ? "Todos" : "All") : lang;
                            return (
                              <button
                                key={lang}
                                type="button"
                                role="option"
                                aria-selected={active}
                                onClick={() => {
                                  setCardLangFilter(lang);
                                  setLangMenuOpen(false);
                                  setEditingWordId(null);
                                  setOpenWordMenuKey(null);
                                }}
                                className={`flex w-full cursor-pointer items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs transition-colors ${
                                  active
                                    ? "bg-[var(--nook-accent-soft)] font-semibold text-[var(--nook-accent)]"
                                    : "text-[var(--nook-ink)] hover:bg-[var(--nook-surface-2)]"
                                }`}
                              >
                                <span>{label}</span>
                                {active && (
                                  <svg
                                    width="12"
                                    height="12"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2.5"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    aria-hidden="true"
                                  >
                                    <path d="M20 6 9 17l-5-5" />
                                  </svg>
                                )}
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {filteredSavedWords.length === 0 ? (
            <div className="rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)] p-6 text-center text-xs text-[var(--nook-ink-muted)]">
              {isPt ? "Nenhum cartão encontrado." : "No matching cards."}
            </div>
          ) : (
            <div className="divide-y divide-[var(--nook-border)] rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)]">
              {filteredSavedWords.map((row) => {
                const isEditing = editingWordId === row.id;
                const sourceLabel =
                  row.source === "stories"
                    ? isPt
                      ? "Histórias"
                      : "Stories"
                    : row.source === "external"
                      ? isPt
                        ? "Externo"
                        : "External"
                      : isPt
                        ? "Notas"
                        : "Notes";

                return (
                  <div key={`${row.source}-${row.id}`} className="px-4 py-3">
                    {isEditing ? (
                      <div className="space-y-2.5">
                        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                          <input
                            type="text"
                            value={editFront}
                            onChange={(e) => setEditFront(e.target.value)}
                            placeholder={isPt ? "Frente" : "Front"}
                            className="rounded-lg border border-[var(--nook-border)] bg-[var(--nook-bg)] px-2.5 py-1.5 text-xs text-[var(--nook-ink)] focus:border-[var(--nook-accent-border)] focus:outline-none"
                          />
                          <input
                            type="text"
                            value={editMeaning}
                            onChange={(e) => setEditMeaning(e.target.value)}
                            placeholder={isPt ? "Significado" : "Meaning"}
                            className="rounded-lg border border-[var(--nook-border)] bg-[var(--nook-bg)] px-2.5 py-1.5 text-xs text-[var(--nook-ink)] focus:border-[var(--nook-accent-border)] focus:outline-none"
                          />
                        </div>
                        <div className="flex items-center justify-end gap-1.5 text-xs">
                          <button
                            type="button"
                            onClick={() => setEditingWordId(null)}
                            className="rounded-lg border border-[var(--nook-border)] bg-[var(--nook-bg)] px-2.5 py-1 text-[var(--nook-ink-muted)] hover:text-[var(--nook-ink)]"
                          >
                            {isPt ? "Cancelar" : "Cancel"}
                          </button>
                          <button
                            type="button"
                            disabled={!editFront.trim() || !editMeaning.trim()}
                            onClick={() => {
                              const trimmedFront = editFront.trim();
                              const trimmedMeaning = editMeaning.trim();
                              const nextFront =
                                trimmedFront === row.baseFront.trim() ? "" : trimmedFront;
                              const nextMeaning =
                                trimmedMeaning === row.baseMeaning.trim() ? "" : trimmedMeaning;
                              editItem(row.id, nextFront, nextMeaning);
                              setEditingWordId(null);
                            }}
                            className="rounded-lg bg-[var(--nook-accent)] px-3 py-1 font-semibold text-[var(--nook-accent-ink)] disabled:opacity-40"
                          >
                            {isPt ? "Salvar" : "Save"}
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0 space-y-0.5">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="text-sm font-semibold text-[var(--nook-ink)]">
                              {row.front}
                            </span>
                            {row.front.trim() === row.baseFront.trim() &&
                              row.reading &&
                              row.reading !== row.front && (
                                <span className="text-xs text-[var(--nook-accent)]">
                                  {row.reading}
                                </span>
                              )}
                            <span className="rounded border border-[var(--nook-border-strong)] bg-[var(--nook-surface-2)] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[var(--nook-ink-muted)]">
                              {row.languageTag}
                            </span>
                            {effectiveWordSourceFilter === "all" &&
                              activeWordSourceCount > 1 && (
                                <span className="rounded border border-[var(--nook-border)] bg-[var(--nook-bg)] px-1.5 py-0.5 text-[10px] text-[var(--nook-ink-muted)]">
                                  {sourceLabel}
                                </span>
                              )}
                            {row.status === "perennial" ? (
                              <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[var(--nook-perennial)]">
                                <span
                                  aria-hidden="true"
                                  className="h-1.5 w-1.5 rounded-full bg-[var(--nook-perennial)]"
                                />
                                {isPt ? "Perene" : "Perennial"}
                              </span>
                            ) : row.status === "active" ? (
                              <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[var(--nook-accent)]">
                                <span
                                  aria-hidden="true"
                                  className="h-1.5 w-1.5 rounded-full bg-[var(--nook-accent)]"
                                />
                                {isPt ? "Ativo" : "Active"}
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[var(--nook-ink-muted)]">
                                <span
                                  aria-hidden="true"
                                  className="h-1.5 w-1.5 rounded-full border border-[var(--nook-border-strong)] bg-transparent"
                                />
                                {isPt ? "Novo" : "Unreviewed"}
                              </span>
                            )}
                          </div>
                          {row.meaning && (
                            <p className="text-xs text-[var(--nook-ink-muted)]">
                              {normalizeCardDefinition(row.meaning)}
                            </p>
                          )}
                          {row.subtitle && (
                            <p className="text-[11px] text-[var(--nook-ink-subtle)]">
                              {row.subtitle}
                            </p>
                          )}
                        </div>
                        <div className="relative shrink-0">
                          <button
                            type="button"
                            aria-haspopup="menu"
                            aria-expanded={openWordMenuKey === `${row.source}-${row.id}`}
                            aria-label={isPt ? "Ações do cartão" : "Card actions"}
                            onClick={() => {
                              const rowKey = `${row.source}-${row.id}`;
                              setOpenWordMenuKey((prev) =>
                                prev === rowKey ? null : rowKey
                              );
                            }}
                            className="flex h-7 w-7 items-center justify-center rounded-lg text-[var(--nook-ink-muted)] transition-colors hover:bg-[var(--nook-surface-2)] hover:text-[var(--nook-ink)]"
                          >
                            <svg
                              className="h-4 w-4"
                              viewBox="0 0 24 24"
                              fill="currentColor"
                              aria-hidden="true"
                            >
                              <circle cx="5" cy="12" r="1.75" />
                              <circle cx="12" cy="12" r="1.75" />
                              <circle cx="19" cy="12" r="1.75" />
                            </svg>
                          </button>
                          {openWordMenuKey === `${row.source}-${row.id}` && (
                            <>
                              <div
                                className="fixed inset-0 z-20"
                                aria-hidden="true"
                                onClick={() => setOpenWordMenuKey(null)}
                              />
                              <div
                                role="menu"
                                className="absolute right-0 top-8 z-30 min-w-[112px] rounded-xl border border-[var(--nook-border-strong)] bg-[var(--nook-surface)] p-1 shadow-xl"
                              >
                                {row.canEdit && (
                                  <button
                                    type="button"
                                    role="menuitem"
                                    onClick={() => {
                                      setOpenWordMenuKey(null);
                                      setEditingWordId(row.id);
                                      setEditFront(row.front);
                                      setEditMeaning(row.meaning);
                                    }}
                                    className="flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-left text-xs text-[var(--nook-ink)] transition-colors hover:bg-[var(--nook-surface-2)]"
                                  >
                                    <svg
                                      className="h-3.5 w-3.5 shrink-0 text-[var(--nook-ink-muted)]"
                                      viewBox="0 0 24 24"
                                      fill="none"
                                      stroke="currentColor"
                                      strokeWidth="2"
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                      aria-hidden="true"
                                    >
                                      <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
                                    </svg>
                                    <span>{isPt ? "Editar" : "Edit"}</span>
                                  </button>
                                )}
                                <button
                                  type="button"
                                  role="menuitem"
                                  onClick={() => {
                                    setOpenWordMenuKey(null);
                                    if (row.source === "stories") {
                                      removeCustomVocabItem(row.id);
                                    } else {
                                      deleteItem(row.id);
                                    }
                                  }}
                                  className="flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-left text-xs text-[var(--nook-danger)] transition-colors hover:bg-[var(--nook-surface-2)]"
                                >
                                  <svg
                                    className="h-3.5 w-3.5 shrink-0"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    aria-hidden="true"
                                  >
                                    <path d="M3 6h18" />
                                    <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
                                    <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
                                  </svg>
                                  <span>{isPt ? "Excluir" : "Delete"}</span>
                                </button>
                              </div>
                            </>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
