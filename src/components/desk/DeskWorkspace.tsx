"use client";

import { useEffect, useState } from "react";
import { useNook } from "@/context/NookProvider";
import { useMessages } from "@/i18n/useMessages";
import { saveLastDeskPath } from "@/lib/session-nav";
import { ChatTabPanel } from "./ChatTabPanel";
import { EssaysPanel } from "./EssaysPanel";
import { ReadShelfPanel } from "./ReadShelfPanel";
import { WatchShelfPanel } from "./WatchShelfPanel";

export type DeskTab = "read" | "watch" | "essays" | "chat";

function parseDeskTabFromSearch(search: string, fallback: DeskTab): DeskTab {
  const raw = new URLSearchParams(search).get("tab");
  if (raw === "read" || raw === "watch" || raw === "essays" || raw === "chat") return raw;
  return fallback;
}

export function DeskWorkspace({ initialTab = "read" }: { initialTab?: DeskTab }) {
  const { hydrated, hasLocalCache, cloudSyncReady, cloudUser } = useNook();
  const { t } = useMessages();
  const accountKey = cloudUser?.id ?? "local";
  const [activeTab, setActiveTab] = useState<DeskTab>(initialTab);
  const [prevInitialTab, setPrevInitialTab] = useState<DeskTab>(initialTab);

  if (prevInitialTab !== initialTab) {
    setPrevInitialTab(initialTab);
    setActiveTab(initialTab);
  }

  useEffect(() => {
    const syncStoredPath = () => {
      const path = window.location.pathname;
      const search = window.location.search;
      if (path === "/desk" && !new URLSearchParams(search).get("tab")) {
        saveLastDeskPath(`/desk?tab=${initialTab}`);
      } else {
        saveLastDeskPath(`${path}${search}`);
      }
    };
    syncStoredPath();

    const onPopState = () => {
      const path = window.location.pathname;
      const routeFallback: DeskTab =
        path === "/essays" ? "essays" : path === "/chat" ? "chat" : "read";
      setActiveTab(parseDeskTabFromSearch(window.location.search, routeFallback));
      saveLastDeskPath(`${path}${window.location.search}`);
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, [initialTab]);

  const handleSelectTab = (nextTab: DeskTab) => {
    if (nextTab === activeTab) return;
    setActiveTab(nextTab);
    window.scrollTo(0, 0);
    try {
      const url = new URL(window.location.href);
      url.pathname = "/desk";
      url.searchParams.set("tab", nextTab);
      url.searchParams.delete("story");
      url.searchParams.delete("chapter");
      url.searchParams.delete("video");
      url.searchParams.delete("view");
      url.searchParams.delete("entry");
      const nextUrl = `${url.pathname}${url.search}`;
      window.history.pushState(null, "", nextUrl);
      saveLastDeskPath(nextUrl);
    } catch {
      saveLastDeskPath(`/desk?tab=${nextTab}`);
    }
  };

  const deskTabs: Array<{ key: DeskTab; label: string }> = [
    { key: "read", label: t.desk.read },
    { key: "watch", label: t.desk.watch },
    { key: "chat", label: t.desk.chat },
    { key: "essays", label: t.desk.essays },
  ];

  if (!hydrated || (!hasLocalCache && !cloudSyncReady)) {
    return (
      <div className="space-y-4" aria-hidden="true">
        <div className="h-12 rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)]" />
        <div className="min-h-[260px] rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)]" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Desk top switcher: full-width 4-column bar with icons + labels */}
      <div className="space-y-2.5">
        <div
          role="tablist"
          aria-label={t.nav.desk}
          className="flex w-full items-center gap-0.5 rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)] p-1 text-xs font-medium sm:grid sm:grid-cols-4 sm:gap-1"
        >
          {deskTabs.map((tab) => {
            const active = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                role="tab"
                aria-selected={active}
                type="button"
                onClick={() => handleSelectTab(tab.key)}
                className={`flex min-w-0 flex-1 items-center justify-center gap-1 rounded-xl px-1.5 py-2.5 transition-colors sm:flex-none sm:gap-2 sm:px-3 ${
                  active
                    ? "bg-[var(--nook-accent-soft)] font-semibold text-[var(--nook-accent)]"
                    : "text-[var(--nook-ink-muted)] hover:text-[var(--nook-ink)]"
                }`}
              >
                {tab.key === "read" && (
                  <svg
                    className="h-4 w-4 shrink-0"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M2 4h6a4 4 0 0 1 4 4v12a3 3 0 0 0-3-3H2z" />
                    <path d="M22 4h-6a4 4 0 0 0-4 4v12a3 3 0 0 1 3-3h7z" />
                  </svg>
                )}
                {tab.key === "watch" && (
                  <svg
                    className="h-4 w-4 shrink-0"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <rect x="2.5" y="4.5" width="19" height="15" rx="3" />
                    <polygon points="10 9 15.5 12 10 15 10 9" fill="currentColor" stroke="none" />
                  </svg>
                )}
                {tab.key === "essays" && (
                  <svg
                    className="h-4 w-4 shrink-0"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                    <polyline points="14 2 14 8 20 8" />
                    <line x1="8" y1="13" x2="16" y2="13" />
                    <line x1="8" y1="17" x2="13" y2="17" />
                  </svg>
                )}
                {tab.key === "chat" && (
                  <svg
                    className="h-4 w-4 shrink-0"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
                  </svg>
                )}
                <span className="truncate">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {activeTab === "read" && <ReadShelfPanel key={accountKey} />}
      {activeTab === "watch" && <WatchShelfPanel key={accountKey} />}
      {activeTab === "essays" && <EssaysPanel key={accountKey} />}
      {activeTab === "chat" && <ChatTabPanel key={accountKey} />}
    </div>
  );
}
