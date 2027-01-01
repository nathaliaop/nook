"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useNook } from "@/context/NookProvider";
import { useAsk } from "@/context/AskProvider";
import { useMessages } from "@/i18n/useMessages";
import {
  clearGardenRootsTab,
  clearLastDeskPath,
  DESK_CLOSE_ITEM_EVENT,
  DESK_PATH_CHANGE_EVENT,
  hasDeskOpenItem,
  LAST_DESK_STORAGE_KEY,
  normalizeDeskPath,
  normalizeStoredDeskPath,
  readLastDeskPath,
  saveLastDeskPath,
  stripDeskOpenItem,
} from "@/lib/session-nav";

const LAST_LESSON_STORAGE_KEY = "nook_last_lesson_path";
const AI_CREDITS_LOW_STORAGE_KEY = "nook_ai_credits_low_v1";
const AI_CREDITS_CHECK_TTL_MS = 6 * 60 * 60 * 1000;

function TabIcon({ href }: { href: string }) {
  if (href === "/") {
    return (
      <svg aria-hidden="true" className="h-[19px] w-[19px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="5" width="18" height="14" rx="2.5" />
        <path d="M7 10h10M7 14h6" />
      </svg>
    );
  }
  if (href === "/lessons") {
    return (
      <svg aria-hidden="true" className="h-[19px] w-[19px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
        <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
      </svg>
    );
  }
  if (href === "/desk") {
    return (
      <svg aria-hidden="true" className="h-[19px] w-[19px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M2 6.5A2.5 2.5 0 0 1 4.5 4H10a2 2 0 0 1 2 2v13a2 2 0 0 0-2-2H4.5A2.5 2.5 0 0 1 2 14.5z" />
        <path d="M22 6.5A2.5 2.5 0 0 0 19.5 4H14a2 2 0 0 0-2 2v13a2 2 0 0 1 2-2h5.5A2.5 2.5 0 0 0 22 14.5z" />
      </svg>
    );
  }
  return (
    <svg aria-hidden="true" className="h-[19px] w-[19px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 22v-9" />
      <path d="M12 13c-4.5 0-7-2.5-7-7 4.5 0 7 2.5 7 7z" />
      <path d="M12 16c4 0 6.5-2.2 6.5-6-4 0-6.5 2.2-6.5 6z" />
    </svg>
  );
}

export function TopNav() {
  const pathname = usePathname();
  const {
    state,
    units,
    toggleTheme,
    toggleDevTimer,
    devAutoPaused,
    pendingAutoPause,
    committedAutoPause,
    skipPendingAutoPause,
    undoCommittedAutoPause,
    dismissCommittedAutoPause,
    aiAllowed,
    isAdmin,
    cloudUser,
  } = useNook();
  const { askOpen, toggleAsk, hasUnreadBackgroundAnswer, hasAnyInFlight } = useAsk();
  const { t, locale } = useMessages();
  const [lastLessonPath, setLastLessonPath] = useState<string | null>(null);
  const [lastDeskPath, setLastDeskPath] = useState<string | null>(null);
  const prevCloudUserIdRef = useRef<string | null>(cloudUser?.id ?? null);
  const [aiCreditsLow, setAiCreditsLow] = useState(false);
  const [autoPauseMenuOpen, setAutoPauseMenuOpen] = useState(false);
  const autoPauseMenuRef = useRef<HTMLDivElement | null>(null);
  const isDark = state.settings.theme === "dark";
  const tripActive = Boolean(state.settings.tripModeStartedAt);
  const autoPauseActive = !tripActive && Boolean(pendingAutoPause || committedAutoPause);
  const devTimerActive = Boolean(state.settings.devTimerStartedAt);

  useEffect(() => {
    if (!autoPauseMenuOpen) return;
    const onPointerDown = (ev: MouseEvent) => {
      if (
        autoPauseMenuRef.current &&
        !autoPauseMenuRef.current.contains(ev.target as Node)
      ) {
        setAutoPauseMenuOpen(false);
      }
    };
    const onKeyDown = (ev: KeyboardEvent) => {
      if (ev.key === "Escape") setAutoPauseMenuOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [autoPauseMenuOpen]);

  useEffect(() => {
    if (!isAdmin) {
      queueMicrotask(() => setAiCreditsLow(false));
      return;
    }

    let cancelled = false;
    const onCreditsStatus = (event: Event) => {
      const detail = (event as CustomEvent<{ isLow?: boolean }>).detail;
      if (!cancelled && typeof detail?.isLow === "boolean") {
        setAiCreditsLow(detail.isLow);
        try {
          window.sessionStorage.setItem(
            AI_CREDITS_LOW_STORAGE_KEY,
            JSON.stringify({ isLow: detail.isLow, checkedAt: Date.now() })
          );
        } catch {
          // Ignore storage errors
        }
      }
    };
    window.addEventListener("nook:ai-credits-status", onCreditsStatus);

    let needsFetch = true;
    try {
      const raw = window.sessionStorage.getItem(AI_CREDITS_LOW_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as { isLow?: unknown; checkedAt?: unknown };
        if (
          typeof parsed.isLow === "boolean" &&
          typeof parsed.checkedAt === "number" &&
          Date.now() - parsed.checkedAt < AI_CREDITS_CHECK_TTL_MS
        ) {
          queueMicrotask(() => {
            if (!cancelled) setAiCreditsLow(parsed.isLow as boolean);
          });
          needsFetch = false;
        }
      }
    } catch {
      // Ignore storage errors
    }

    if (needsFetch) {
      void fetch("/api/ai/credits", { cache: "no-store" })
        .then(async (res) => {
          if (!res.ok) return;
          const data = (await res.json()) as { keyStatus?: { isLow?: boolean } };
          const isLow = Boolean(data.keyStatus?.isLow);
          if (cancelled) return;
          setAiCreditsLow(isLow);
          try {
            window.sessionStorage.setItem(
              AI_CREDITS_LOW_STORAGE_KEY,
              JSON.stringify({ isLow, checkedAt: Date.now() })
            );
          } catch {
            // Ignore storage errors
          }
        })
        .catch(() => {
          // Silent best-effort check
        });
    }

    return () => {
      cancelled = true;
      window.removeEventListener("nook:ai-credits-status", onCreditsStatus);
    };
  }, [isAdmin]);

  useEffect(() => {
    let cancelled = false;
    const nextUserId = cloudUser?.id ?? null;
    const prevUserId = prevCloudUserIdRef.current;
    prevCloudUserIdRef.current = nextUserId;
    const switchedOrSignedOut = prevUserId !== null && prevUserId !== nextUserId;
    const onDeskRoute =
      pathname === "/desk" || pathname.startsWith("/essays") || pathname.startsWith("/chat");

    const syncSessionMemory = () => {
      if (cancelled) return;
      try {
        if (switchedOrSignedOut) {
          clearGardenRootsTab();
          if (!pathname.startsWith("/lessons/")) {
            window.sessionStorage.removeItem(LAST_LESSON_STORAGE_KEY);
            setLastLessonPath(null);
          }
          if (!onDeskRoute) {
            clearLastDeskPath();
            setLastDeskPath(null);
          }
        }
        if (pathname.startsWith("/lessons/")) {
          const params = new URLSearchParams(window.location.search);
          const lessonParam = params.get("lesson");
          const remembered =
            lessonParam !== null
              ? `${pathname}?lesson=${encodeURIComponent(lessonParam)}`
              : pathname;
          window.sessionStorage.setItem(LAST_LESSON_STORAGE_KEY, remembered);
          setLastLessonPath(remembered);
        } else if (pathname === "/lessons") {
          window.sessionStorage.removeItem(LAST_LESSON_STORAGE_KEY);
          setLastLessonPath(null);
        } else if (!switchedOrSignedOut) {
          const saved = window.sessionStorage.getItem(LAST_LESSON_STORAGE_KEY);
          setLastLessonPath(saved && saved.startsWith("/lessons/") ? saved : null);
        }

        if (onDeskRoute) {
          const normalized = normalizeDeskPath(pathname, window.location.search);
          if (normalized) {
            window.sessionStorage.setItem(LAST_DESK_STORAGE_KEY, normalized);
            setLastDeskPath(normalized);
          }
        } else if (!switchedOrSignedOut) {
          setLastDeskPath(readLastDeskPath());
        }
      } catch {
        // Ignore storage errors
      }
    };
    const onLessonPathChange = (ev: Event) => {
      const detail = (ev as CustomEvent<{ path?: string }>).detail;
      if (typeof detail?.path === "string" && detail.path.startsWith("/lessons/")) {
        setLastLessonPath(detail.path);
      }
    };
    const onDeskPathChange = (ev: Event) => {
      const detail = (ev as CustomEvent<{ path?: string }>).detail;
      const normalized = normalizeStoredDeskPath(detail?.path);
      if (normalized) {
        setLastDeskPath(normalized);
      }
    };
    queueMicrotask(syncSessionMemory);
    window.addEventListener("popstate", syncSessionMemory);
    window.addEventListener("nook:lesson-path-change", onLessonPathChange);
    window.addEventListener(DESK_PATH_CHANGE_EVENT, onDeskPathChange);
    return () => {
      cancelled = true;
      window.removeEventListener("popstate", syncSessionMemory);
      window.removeEventListener("nook:lesson-path-change", onLessonPathChange);
      window.removeEventListener(DESK_PATH_CHANGE_EVENT, onDeskPathChange);
    };
  }, [pathname, cloudUser?.id]);

  const studyLanguages = state.settings.studyLanguages ?? "BOTH";

  const isLastLessonAllowed = (lessonPath: string | null): boolean => {
    if (!lessonPath || !lessonPath.startsWith("/lessons/")) return false;
    if (studyLanguages === "BOTH") return true;
    const match = /^\/lessons\/([^/?#]+)/.exec(lessonPath);
    if (!match) return false;
    let unitId = match[1];
    try {
      unitId = decodeURIComponent(unitId);
    } catch {
      // Keep raw segment if malformed
    }
    const unit = units.find((u) => u.id === unitId);
    if (unit) return unit.language === studyLanguages;
    if (/^(?:mnn|bkb|hiragana|katakana|kana)-/.test(unitId)) return studyLanguages === "JP";
    if (/^defi-/.test(unitId)) return studyLanguages === "FR";
    return true;
  };

  const effectiveLastLessonPath = isLastLessonAllowed(lastLessonPath) ? lastLessonPath : null;

  useEffect(() => {
    if (lastLessonPath && !effectiveLastLessonPath) {
      try {
        window.sessionStorage.removeItem(LAST_LESSON_STORAGE_KEY);
      } catch {
        // Ignore storage errors
      }
    }
  }, [lastLessonPath, effectiveLastLessonPath]);

  const navTabs = [
    { href: "/", label: t.nav.study },
    { href: "/lessons", label: t.nav.lessons },
    { href: "/desk", label: t.nav.desk },
    { href: "/garden", label: t.nav.garden },
  ];

  const isInsideLessonDetail = pathname.startsWith("/lessons/");
  const isOnDesk =
    pathname === "/desk" || pathname.startsWith("/essays") || pathname.startsWith("/chat");

  const getTabHref = (baseHref: string) => {
    if (baseHref === "/lessons" && !isInsideLessonDetail && effectiveLastLessonPath) {
      return effectiveLastLessonPath;
    }
    if (baseHref === "/desk" && lastDeskPath) {
      if (isOnDesk && hasDeskOpenItem(lastDeskPath)) {
        return stripDeskOpenItem(lastDeskPath);
      }
      return lastDeskPath;
    }
    return baseHref;
  };

  const handleTabClick = (baseHref: string) => {
    if (baseHref === "/lessons" && isInsideLessonDetail) {
      try {
        window.sessionStorage.removeItem(LAST_LESSON_STORAGE_KEY);
      } catch {
        // Ignore storage errors
      }
      setLastLessonPath(null);
      return;
    }
    if (baseHref === "/desk" && isOnDesk && hasDeskOpenItem(lastDeskPath)) {
      const shelfPath = stripDeskOpenItem(lastDeskPath);
      saveLastDeskPath(shelfPath);
      setLastDeskPath(shelfPath);
      try {
        window.dispatchEvent(new CustomEvent(DESK_CLOSE_ITEM_EVENT));
      } catch {
        // Ignore custom event errors
      }
    }
  };

  const isTabActive = (href: string) =>
    href === "/"
      ? pathname === "/"
      : pathname.startsWith(href) ||
        (href === "/lessons" &&
          (pathname.startsWith("/weak-spots") || pathname.startsWith("/extra-cards"))) ||
        (href === "/desk" &&
          (pathname.startsWith("/essays") || pathname.startsWith("/chat")));

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-[var(--nook-border)] bg-[var(--nook-bg)]/95 pt-[env(safe-area-inset-top)] backdrop-blur">
        <div className="mx-auto flex h-14 max-w-3xl items-center justify-between gap-1.5 px-3 max-[359px]:px-2 sm:gap-2 sm:px-4">
          {/* Left: Sprout mark (swaps to Trip mode airplane or Auto-pause snowflake) + nook wordmark */}
          <div ref={autoPauseMenuRef} className="relative flex shrink-0 items-center gap-1.5">
            {tripActive ? (
              <>
                <Link
                  href="/settings"
                  aria-label={locale === "pt" ? "Modo viagem ativo" : "Trip mode active"}
                  title={locale === "pt" ? "Modo viagem ativo" : "Trip mode active"}
                  className="flex h-5 w-5 items-center justify-center rounded-md text-[var(--nook-warn)] opacity-90 transition-opacity hover:opacity-100"
                >
                  <svg
                    className="h-[15px] w-[15px]"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.9"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z" />
                  </svg>
                </Link>
                <Link
                  href="/"
                  className="select-none text-base font-semibold tracking-tight text-[var(--nook-ink)]"
                >
                  nook
                </Link>
              </>
            ) : autoPauseActive ? (
              <>
                <button
                  type="button"
                  onClick={() => setAutoPauseMenuOpen((prev) => !prev)}
                  aria-expanded={autoPauseMenuOpen}
                  aria-label={locale === "pt" ? "Pausa automática ativa" : "Auto-pause active"}
                  title={locale === "pt" ? "Pausa automática ativa" : "Auto-pause active"}
                  className="flex h-5 w-5 cursor-pointer items-center justify-center rounded-md text-[var(--nook-freeze)] opacity-90 transition-opacity hover:opacity-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--nook-accent)]"
                >
                  <svg
                    className="h-[15px] w-[15px]"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.9"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <line x1="2" y1="12" x2="22" y2="12" />
                    <line x1="12" y1="2" x2="12" y2="22" />
                    <path d="m20 16-4-4 4-4" />
                    <path d="m4 8 4 4-4 4" />
                    <path d="m16 4-4 4-4-4" />
                    <path d="m8 20 4-4 4 4" />
                  </svg>
                </button>
                <Link
                  href="/"
                  className="select-none text-base font-semibold tracking-tight text-[var(--nook-ink)]"
                >
                  nook
                </Link>
                {autoPauseMenuOpen && (
                  <div className="absolute left-0 top-full z-40 mt-2 w-72 max-w-[calc(100vw-24px)] space-y-2.5 rounded-xl border border-[var(--nook-border-strong)] bg-[var(--nook-surface)] p-3 text-xs shadow-lg">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 font-medium text-[var(--nook-freeze)]">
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
                          <line x1="2" y1="12" x2="22" y2="12" />
                          <line x1="12" y1="2" x2="12" y2="22" />
                          <path d="m20 16-4-4 4-4" />
                          <path d="m4 8 4 4-4 4" />
                          <path d="m16 4-4 4-4-4" />
                          <path d="m8 20 4-4 4 4" />
                        </svg>
                        <span>{locale === "pt" ? "Pausa automática" : "Auto-pause"}</span>
                      </span>
                      <button
                        type="button"
                        onClick={() => setAutoPauseMenuOpen(false)}
                        aria-label={locale === "pt" ? "Fechar" : "Close"}
                        className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-[var(--nook-ink-muted)] transition-colors hover:bg-[var(--nook-surface-2)] hover:text-[var(--nook-ink)]"
                      >
                        <svg
                          className="h-3.5 w-3.5"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                        >
                          <path d="M18 6 6 18" />
                          <path d="m6 6 12 12" />
                        </svg>
                      </button>
                    </div>

                    {pendingAutoPause ? (
                      <>
                        <p className="leading-relaxed text-[var(--nook-ink-muted)]">
                          {locale === "pt"
                            ? `${pendingAutoPause.missedDays} dias sem revisões. Sua fila já está ajustada (com os novos de hoje) e congela ao responder o 1º card.`
                            : `${pendingAutoPause.missedDays} days without reviews. Your queue is shifted (keeping today's new cards) and commits on your 1st card.`}
                        </p>
                        <div className="flex items-center justify-end">
                          <button
                            type="button"
                            onClick={() => {
                              skipPendingAutoPause();
                              setAutoPauseMenuOpen(false);
                            }}
                            className="rounded-lg border border-[var(--nook-border)] bg-[var(--nook-bg)] px-2.5 py-1 text-xs font-medium text-[var(--nook-ink-muted)] transition-colors hover:border-[var(--nook-border-strong)] hover:text-[var(--nook-ink)]"
                          >
                            {locale === "pt" ? "Manter fila sem pausa" : "Keep backlog"}
                          </button>
                        </div>
                      </>
                    ) : committedAutoPause ? (
                      <>
                        <p className="leading-relaxed text-[var(--nook-ink-muted)]">
                          {locale === "pt"
                            ? `${committedAutoPause.missedDays} dias sem revisões compensados na sua fila.`
                            : `${committedAutoPause.missedDays} missed days frozen on your queue.`}
                        </p>
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              undoCommittedAutoPause();
                              setAutoPauseMenuOpen(false);
                            }}
                            className="rounded-lg border border-[var(--nook-border)] bg-[var(--nook-bg)] px-2.5 py-1 text-xs font-medium text-[var(--nook-ink-muted)] transition-colors hover:border-[var(--nook-border-strong)] hover:text-[var(--nook-ink)]"
                          >
                            {locale === "pt" ? "Desfazer" : "Undo"}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              dismissCommittedAutoPause();
                              setAutoPauseMenuOpen(false);
                            }}
                            className="rounded-lg border border-[var(--nook-freeze-border)] bg-[var(--nook-freeze-soft)] px-2.5 py-1 text-xs font-medium text-[var(--nook-freeze)] transition-opacity hover:opacity-85"
                          >
                            {locale === "pt" ? "Entendi" : "Got it"}
                          </button>
                        </div>
                      </>
                    ) : null}
                  </div>
                )}
              </>
            ) : (
              <Link
                href="/"
                className="inline-flex select-none items-center gap-1.5 text-base font-semibold tracking-tight text-[var(--nook-ink)]"
              >
                <span className="inline-flex h-5 w-5 items-center justify-center" aria-hidden="true">
                  <svg
                    className="h-[19px] w-[19px] shrink-0"
                    viewBox="14 16 36 34"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path
                      d="M18 46h28"
                      stroke="var(--nook-border-strong)"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                    />
                    <path
                      d="M32 46V26"
                      stroke="var(--nook-ink)"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                    />
                    <path
                      d="M32 37c-7-1-11-5-11-10 6 0 10 4 11 10z"
                      stroke="var(--nook-accent)"
                      strokeWidth="2.2"
                      fill="var(--nook-accent-soft)"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M32 31c7-1 11-5 11-10-6 0-10 4-11 10z"
                      stroke="var(--nook-accent)"
                      strokeWidth="2.2"
                      fill="var(--nook-accent-soft)"
                      strokeLinejoin="round"
                    />
                  </svg>
                </span>
                <span>nook</span>
              </Link>
            )}
          </div>

          {/* Center (Desktop >= 768px): 4 calm nav tabs */}
          <nav
            aria-label={locale === "pt" ? "Navegação principal" : "Primary navigation"}
            className="hidden items-center gap-1 text-sm md:flex"
          >
            {navTabs.map((tab) => {
              const active = isTabActive(tab.href);
              return (
                <Link
                  key={tab.href}
                  href={getTabHref(tab.href)}
                  aria-current={active ? "page" : undefined}
                  onClick={() => handleTabClick(tab.href)}
                  className={`shrink-0 rounded-lg px-2.5 py-1.5 transition-colors ${
                    active
                      ? "bg-[var(--nook-accent-soft)] font-semibold text-[var(--nook-accent)]"
                      : "font-medium text-[var(--nook-ink-muted)] hover:text-[var(--nook-ink)]"
                  }`}
                >
                  {tab.label}
                </Link>
              );
            })}
          </nav>

          {/* Right: Dev (admin) + Ask + About + Theme + Settings */}
          <div className="flex shrink-0 items-center gap-1 max-[359px]:gap-0.5 sm:gap-1.5">
            {isAdmin && (
              <button
                type="button"
                data-dev-timer-toggle="1"
                onClick={toggleDevTimer}
                aria-pressed={devTimerActive}
                aria-label={
                  devTimerActive
                    ? devAutoPaused
                      ? locale === "pt"
                        ? "Tempo dev pausado enquanto estuda, toque para desligar"
                        : "Dev time paused while studying, tap to turn off"
                      : locale === "pt"
                        ? "Parar contagem de tempo dev"
                        : "Stop dev time tracking"
                    : locale === "pt"
                      ? "Iniciar contagem de tempo dev"
                      : "Start dev time tracking"
                }
                title={
                  devTimerActive
                    ? devAutoPaused
                      ? locale === "pt"
                        ? "Tempo dev pausado (estudando), toque para desligar"
                        : "Dev time paused (studying), tap to turn off"
                      : locale === "pt"
                        ? "Contando tempo dev, toque para parar"
                        : "Tracking dev time, tap to stop"
                    : locale === "pt"
                      ? "Contar tempo dev"
                      : "Track dev time"
                }
                className={`flex h-8 w-8 max-[359px]:h-7 max-[359px]:w-7 items-center justify-center rounded-lg border transition-colors ${
                  devTimerActive
                    ? `border-[var(--nook-perennial-border)] bg-[var(--nook-perennial-soft)] text-[var(--nook-perennial)] hover:opacity-90 ${
                        devAutoPaused ? "opacity-65" : ""
                      }`
                    : "border-transparent text-[var(--nook-ink-muted)] hover:bg-[var(--nook-surface)] hover:text-[var(--nook-ink)]"
                }`}
              >
                <svg
                  className="h-[16px] w-[16px]"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <polyline points="16 18 22 12 16 6" />
                  <polyline points="8 6 2 12 8 18" />
                </svg>
              </button>
            )}

            {aiAllowed && (
              <button
                type="button"
                onClick={toggleAsk}
                aria-expanded={askOpen}
                aria-label={
                  !askOpen && hasAnyInFlight
                    ? `${t.common.ask} — ${t.study.thinking}`
                    : t.study.askNookTitle
                }
                title={
                  !askOpen && hasAnyInFlight
                    ? `${t.common.ask} — ${t.study.thinking}`
                    : t.study.askNookTitle
                }
                className={`relative inline-flex h-8 max-[359px]:h-7 items-center justify-center gap-1.5 rounded-lg border px-2.5 max-[359px]:px-2 text-xs font-semibold transition-all ${
                  askOpen
                    ? "border-[var(--nook-accent)] bg-[var(--nook-accent)] text-[var(--nook-accent-ink)]"
                    : "border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)] text-[var(--nook-accent)] hover:opacity-90"
                }`}
              >
                <svg
                  className="h-[14px] w-[14px] shrink-0"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                </svg>
                {locale === "pt" ? (
                  <>
                    <span className="max-[359px]:hidden">{t.common.ask}</span>
                    <span className="hidden max-[359px]:inline">IA</span>
                  </>
                ) : (
                  <span>{t.common.ask}</span>
                )}
                {!askOpen && hasUnreadBackgroundAnswer && !hasAnyInFlight && (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-[var(--nook-accent)] ring-2 ring-[var(--nook-bg)]"
                  />
                )}
              </button>
            )}

            <Link
              href={pathname === "/about" ? "/" : "/about"}
              aria-current={pathname === "/about" ? "page" : undefined}
              aria-label={t.nav.about}
              title={t.nav.about}
              className={`flex h-8 w-8 max-[359px]:h-7 max-[359px]:w-7 items-center justify-center rounded-lg border transition-colors ${
                pathname === "/about"
                  ? "border-[var(--nook-border)] bg-[var(--nook-surface)] text-[var(--nook-accent)]"
                  : "border-transparent text-[var(--nook-ink-muted)] hover:bg-[var(--nook-surface)] hover:text-[var(--nook-ink)]"
              }`}
            >
              <svg aria-hidden="true" className="h-[18px] w-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="9" />
                <line x1="12" y1="16" x2="12" y2="12" />
                <line x1="12" y1="8" x2="12.01" y2="8" />
              </svg>
            </Link>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={t.nav.toggleTheme}
              title={t.nav.toggleTheme}
              className="flex h-8 w-8 max-[359px]:h-7 max-[359px]:w-7 items-center justify-center rounded-lg text-[var(--nook-ink-muted)] transition-colors hover:bg-[var(--nook-surface)] hover:text-[var(--nook-ink)]"
            >
              {isDark ? (
                <svg aria-hidden="true" className="h-[18px] w-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="4" />
                  <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
                </svg>
              ) : (
                <svg aria-hidden="true" className="h-[18px] w-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
                </svg>
              )}
            </button>

            <Link
              href={pathname === "/settings" ? "/" : "/settings"}
              aria-current={pathname === "/settings" ? "page" : undefined}
              aria-label={
                aiCreditsLow
                  ? locale === "pt"
                    ? `${t.nav.settings} (créditos de IA baixos)`
                    : `${t.nav.settings} (AI credits low)`
                  : t.nav.settings
              }
              title={
                aiCreditsLow
                  ? locale === "pt"
                    ? `${t.nav.settings} (créditos de IA baixos)`
                    : `${t.nav.settings} (AI credits low)`
                  : t.nav.settings
              }
              className={`relative flex h-8 w-8 max-[359px]:h-7 max-[359px]:w-7 items-center justify-center rounded-lg border transition-colors ${
                pathname === "/settings"
                  ? "border-[var(--nook-border)] bg-[var(--nook-surface)] text-[var(--nook-accent)]"
                  : "border-transparent text-[var(--nook-ink-muted)] hover:bg-[var(--nook-surface)] hover:text-[var(--nook-ink)]"
              }`}
            >
              <svg aria-hidden="true" className="h-[18px] w-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="3" />
                <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
              </svg>
              {aiCreditsLow && (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute right-1 top-1 h-2 w-2 rounded-full ring-2 ring-[var(--nook-bg)]"
                  style={{ backgroundColor: isDark ? "#E2B86B" : "#BD8321" }}
                />
              )}
            </Link>
          </div>
        </div>
      </header>

      {/* Native Bottom Tab Bar (Mobile < 768px only) */}
      <nav
        aria-label={locale === "pt" ? "Navegação principal" : "Primary navigation"}
        className="fixed inset-x-0 bottom-0 z-30 border-t border-[var(--nook-border)] bg-[var(--nook-surface)]/95 px-2 pt-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))] backdrop-blur md:hidden"
      >
        <div className="mx-auto grid max-w-md grid-cols-4 gap-1">
          {navTabs.map((tab) => {
            const active = isTabActive(tab.href);
            return (
              <Link
                key={tab.href}
                href={getTabHref(tab.href)}
                aria-current={active ? "page" : undefined}
                onClick={() => handleTabClick(tab.href)}
                className={`flex flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 transition-colors ${
                  active
                    ? "bg-[var(--nook-accent-soft)] font-semibold text-[var(--nook-accent)]"
                    : "font-medium text-[var(--nook-ink-muted)] hover:text-[var(--nook-ink)]"
                }`}
              >
                <TabIcon href={tab.href} />
                <span className="text-[11px] leading-tight">{tab.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
}
