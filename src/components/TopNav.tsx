"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useNook } from "@/context/NookProvider";
import type { LanguageFilter } from "@/types/nook";

export function TopNav() {
  const pathname = usePathname();
  const { state, langFilter, setLangFilter, toggleTheme, setTripMode } = useNook();
  const isDark = state.settings.theme === "dark";
  const tripActive = Boolean(state.settings.tripModeStartedAt);

  const langOptions: LanguageFilter[] = state.settings.showAllLang
    ? ["ALL", "JP", "FR"]
    : ["JP", "FR"];

  const navTabs = [
    { href: "/", label: "Study" },
    { href: "/lessons", label: "Lessons" },
    { href: "/essays", label: "Essays" },
    { href: "/garden", label: "Garden" },
  ];

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-[var(--nook-border)] bg-[var(--nook-bg)]/95 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-3xl items-center justify-between gap-2 px-4">
          {/* Left: Clean wordmark (no dot) + All | JP | FR */}
          <div className="flex min-w-0 items-center gap-3">
            <Link href="/" className="select-none text-base font-semibold tracking-tight text-[var(--nook-ink)]">
              nook
            </Link>

            <div className="flex items-center rounded-lg border border-[var(--nook-border)] bg-[var(--nook-surface)] p-0.5 text-xs font-medium">
              {langOptions.map((opt) => {
                const active = langFilter === opt;
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setLangFilter(opt)}
                    className={`rounded-md px-2.5 py-1 transition-colors ${
                      active
                        ? "bg-[var(--nook-accent-soft)] font-semibold text-[var(--nook-accent)]"
                        : "text-[var(--nook-ink-muted)] hover:text-[var(--nook-ink)]"
                    }`}
                  >
                    {opt === "ALL" ? "All" : opt}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Center: 4 calm nav tabs */}
          <nav className="flex items-center gap-1 overflow-x-auto text-sm font-medium">
            {navTabs.map((tab) => {
              const active =
                tab.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(tab.href) ||
                    (tab.href === "/lessons" && pathname.startsWith("/weak-spots"));
              return (
                <Link
                  key={tab.href}
                  href={tab.href}
                  className={`shrink-0 rounded-lg border px-3 py-1.5 transition-colors ${
                    active
                      ? "border-[var(--nook-border)] bg-[var(--nook-surface)] text-[var(--nook-ink)]"
                      : "border-transparent text-[var(--nook-ink-muted)] hover:text-[var(--nook-ink)]"
                  }`}
                >
                  {tab.label}
                </Link>
              );
            })}
          </nav>

          {/* Right: Uniform-weight SVG Info (About) + Moon/Sun + Gear (Settings) */}
          <div className="flex shrink-0 items-center gap-1">
            {tripActive && (
              <Link
                href="/settings"
                className="mr-1 rounded-md bg-[var(--nook-warn-soft)] px-2 py-1 text-xs font-medium text-[var(--nook-warn)]"
              >
                Paused
              </Link>
            )}

            <Link
              href={pathname === "/about" ? "/" : "/about"}
              aria-label="About nook"
              title="About nook"
              className={`flex h-9 w-9 items-center justify-center rounded-lg border transition-colors ${
                pathname === "/about"
                  ? "border-[var(--nook-border)] bg-[var(--nook-surface)] text-[var(--nook-accent)]"
                  : "border-transparent text-[var(--nook-ink-muted)] hover:bg-[var(--nook-surface)] hover:text-[var(--nook-ink)]"
              }`}
            >
              <svg className="h-[18px] w-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="9" />
                <line x1="12" y1="16" x2="12" y2="12" />
                <line x1="12" y1="8" x2="12.01" y2="8" />
              </svg>
            </Link>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle color theme"
              title="Toggle Dark / Light mode"
              className="flex h-9 w-9 items-center justify-center rounded-lg text-[var(--nook-ink-muted)] transition-colors hover:bg-[var(--nook-surface)] hover:text-[var(--nook-ink)]"
            >
              {isDark ? (
                <svg className="h-[18px] w-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="4" />
                  <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
                </svg>
              ) : (
                <svg className="h-[18px] w-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
                </svg>
              )}
            </button>

            <Link
              href={pathname === "/settings" ? "/" : "/settings"}
              aria-label="Settings"
              title="Settings"
              className={`flex h-9 w-9 items-center justify-center rounded-lg border transition-colors ${
                pathname === "/settings"
                  ? "border-[var(--nook-border)] bg-[var(--nook-surface)] text-[var(--nook-accent)]"
                  : "border-transparent text-[var(--nook-ink-muted)] hover:bg-[var(--nook-surface)] hover:text-[var(--nook-ink)]"
              }`}
            >
              <svg className="h-[18px] w-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="3" />
                <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
              </svg>
            </Link>
          </div>
        </div>
      </header>

      {tripActive && (
        <div className="border-b border-[var(--nook-border)] bg-[var(--nook-warn-soft)]">
          <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-2 text-xs">
            <span className="font-medium text-[var(--nook-warn)]">
              Trip / Pause mode is active — reviews are frozen with zero backlog penalty.
            </span>
            <button
              type="button"
              onClick={() => setTripMode(false)}
              className="rounded-md border border-[var(--nook-border)] bg-[var(--nook-surface)] px-2.5 py-1 font-medium text-[var(--nook-ink)] hover:border-[var(--nook-border-strong)]"
            >
              Resume
            </button>
          </div>
        </div>
      )}
    </>
  );
}
