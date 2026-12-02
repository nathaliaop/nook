"use client";

import { useEffect, useMemo, useState } from "react";
import { useNook } from "@/context/NookProvider";
import { useAsk } from "@/context/AskProvider";
import { CHAT_PROMPT_PREFIX } from "@/components/essays/ChatPracticePanel";
import { useMessages } from "@/i18n/useMessages";
import { getDeskTabThreadKey } from "@/lib/ask-threads";
import {
  isCompletedChatEntry,
  startOfIsoWeekMs,
  WEEKLY_CHAT_GOAL,
} from "@/lib/garden";
import { ChatTabPanel } from "./ChatTabPanel";
import { daysUntilCredit, EssaysPanel } from "./EssaysPanel";
import { ReadShelfPanel } from "./ReadShelfPanel";
import { WatchShelfPanel } from "./WatchShelfPanel";

export type DeskTab = "read" | "watch" | "essays" | "chat";

function parseDeskTabFromSearch(search: string, fallback: DeskTab): DeskTab {
  const raw = new URLSearchParams(search).get("tab");
  if (raw === "read" || raw === "watch" || raw === "essays" || raw === "chat") return raw;
  return fallback;
}

export function DeskWorkspace({ initialTab = "read" }: { initialTab?: DeskTab }) {
  const { state, nowMs, langFilter } = useNook();
  const { setPageContext } = useAsk();
  const { t, locale } = useMessages();
  const isPt = locale === "pt";
  const [activeTab, setActiveTab] = useState<DeskTab>(initialTab);
  const [prevInitialTab, setPrevInitialTab] = useState<DeskTab>(initialTab);

  if (prevInitialTab !== initialTab) {
    setPrevInitialTab(initialTab);
    setActiveTab(initialTab);
  }

  useEffect(() => {
    const onPopState = () => {
      setActiveTab(parseDeskTabFromSearch(window.location.search, "read"));
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  useEffect(() => {
    // ReadShelfPanel / GradedReaderView and WatchShelfPanel / WatchVideoView manage their own Ask contexts
    if (activeTab === "read" || activeTab === "watch") return;
    const tabLabel = activeTab === "essays" ? t.desk.essays : t.desk.chat;
    setPageContext({
      label: `${t.nav.desk}: ${tabLabel}`,
      threadKey: getDeskTabThreadKey(activeTab),
      contextText:
        activeTab === "essays"
          ? `Desk -> Weekly Essays (${langFilter}). Learner is drafting or reviewing a Japanese/French composition.`
          : `Desk -> Voice and Text Chat (${langFilter}). Learner is practicing live conversation or reviewing chat feedback.`,
      language: langFilter,
      quickPrompts:
        activeTab === "essays"
          ? isPt
            ? ["Como digo isso de forma natural?", "Qual conector fica melhor aqui?", "Essa frase está gramaticalmente correta?"]
            : ["How do I phrase this naturally?", "Which connector fits best here?", "Is this sentence natural?"]
          : isPt
            ? ["Como responder de forma natural?", "Qual expressão casual usar aqui?", "Explique o feedback do chat"]
            : ["How can I reply naturally?", "What’s a more casual way to say this?", "Explain a point from my chat"],
    });
    return () => setPageContext(null);
  }, [activeTab, isPt, langFilter, setPageContext, t.desk.chat, t.desk.essays, t.nav.desk]);

  const handleSelectTab = (nextTab: DeskTab) => {
    if (nextTab === activeTab) return;
    setActiveTab(nextTab);
    try {
      const url = new URL(window.location.href);
      url.searchParams.set("tab", nextTab);
      url.searchParams.delete("story");
      url.searchParams.delete("video");
      url.searchParams.delete("view");
      window.history.pushState(null, "", `${url.pathname}${url.search}`);
    } catch {
      // Ignore history API errors in restricted environments
    }
  };

  const deskTabs: Array<{ key: DeskTab; label: string }> = [
    { key: "read", label: t.desk.read },
    { key: "watch", label: t.desk.watch },
    { key: "essays", label: t.desk.essays },
    { key: "chat", label: t.desk.chat },
  ];

  const credits = state.settings.essayCredits;

  const chatsThisWeek = useMemo(() => {
    const weekStart = startOfIsoWeekMs(nowMs);
    return state.compositions.filter(
      (c) =>
        c.prompt.startsWith(CHAT_PROMPT_PREFIX) &&
        isCompletedChatEntry(c) &&
        new Date(c.createdAt).getTime() >= weekStart
    ).length;
  }, [state.compositions, nowMs]);

  return (
    <div className="space-y-4">
      {/* Desk top switcher: full-width 4-column bar with icons + labels */}
      <div className="space-y-2.5">
        <div
          role="tablist"
          aria-label="Desk"
          className="grid w-full grid-cols-4 gap-1 rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)] p-1 text-xs font-medium"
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
                className={`flex items-center justify-center gap-1.5 rounded-xl px-2 py-2.5 transition-colors sm:gap-2 sm:px-3 ${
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

        {/* Quiet right status: blank on Read/Watch, credit status on Essays, 2-pip weekly cadence on Chat */}
        {activeTab === "essays" && (
          <div className="flex justify-end text-xs text-[var(--nook-ink-muted)]">
            {credits > 0 ? (
              <span className="rounded-lg border border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)] px-2.5 py-1 font-medium text-[var(--nook-accent)]">
                {t.desk.creditReady(credits)}
              </span>
            ) : (
              <span>
                {t.desk.nextCreditDays(daysUntilCredit(state.settings.essayNextCreditAt, nowMs))}
              </span>
            )}
          </div>
        )}

        {activeTab === "chat" && (
          <div className="flex items-center justify-end gap-2 text-xs text-[var(--nook-ink-muted)]">
            <span className="inline-flex items-center gap-1" aria-hidden="true">
              {Array.from({ length: WEEKLY_CHAT_GOAL }, (_, pip) => (
                <span
                  key={pip}
                  className={`h-2 w-2 rounded-full ${
                    pip < chatsThisWeek
                      ? "bg-[var(--nook-accent)]"
                      : "border border-[var(--nook-border-strong)] bg-transparent"
                  }`}
                />
              ))}
            </span>
            <span
              className={
                chatsThisWeek >= WEEKLY_CHAT_GOAL
                  ? "font-medium text-[var(--nook-accent)]"
                  : ""
              }
            >
              {t.desk.thisWeek(chatsThisWeek, WEEKLY_CHAT_GOAL)}
            </span>
          </div>
        )}
      </div>

      {activeTab === "read" && <ReadShelfPanel />}
      {activeTab === "watch" && <WatchShelfPanel />}
      {activeTab === "essays" && <EssaysPanel />}
      {activeTab === "chat" && <ChatTabPanel />}
    </div>
  );
}
