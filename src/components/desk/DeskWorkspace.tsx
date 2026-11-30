"use client";

import { useEffect, useMemo, useState } from "react";
import { useNook } from "@/context/NookProvider";
import { CHAT_PROMPT_PREFIX } from "@/components/essays/ChatPracticePanel";
import { useMessages } from "@/i18n/useMessages";
import {
  isCompletedChatEntry,
  startOfIsoWeekMs,
  WEEKLY_CHAT_GOAL,
} from "@/lib/garden";
import { ChatTabPanel } from "./ChatTabPanel";
import { daysUntilCredit, EssaysPanel } from "./EssaysPanel";
import { ReadShelfPanel } from "./ReadShelfPanel";

export type DeskTab = "read" | "essays" | "chat";

function parseDeskTabFromSearch(search: string, fallback: DeskTab): DeskTab {
  const raw = new URLSearchParams(search).get("tab");
  if (raw === "read" || raw === "essays" || raw === "chat") return raw;
  return fallback;
}

export function DeskWorkspace({ initialTab = "read" }: { initialTab?: DeskTab }) {
  const { state, nowMs } = useNook();
  const { t } = useMessages();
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

  const handleSelectTab = (nextTab: DeskTab) => {
    if (nextTab === activeTab) return;
    setActiveTab(nextTab);
    try {
      const url = new URL(window.location.href);
      url.searchParams.set("tab", nextTab);
      url.searchParams.delete("story");
      url.searchParams.delete("view");
      window.history.pushState(null, "", `${url.pathname}${url.search}`);
    } catch {
      // Ignore history API errors in restricted environments
    }
  };

  const deskTabs: Array<{ key: DeskTab; label: string }> = [
    { key: "read", label: t.desk.read },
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
    <div className="space-y-5">
      {/* Desk top switcher: Read | Essays | Chat + contextual quiet right status */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex items-center rounded-xl border border-[var(--nook-border)] bg-[var(--nook-surface)] p-0.5 text-xs font-medium">
          {deskTabs.map((tab) => {
            const active = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => handleSelectTab(tab.key)}
                className={`rounded-lg px-3.5 py-1.5 transition-colors ${
                  active
                    ? "bg-[var(--nook-accent-soft)] font-semibold text-[var(--nook-accent)]"
                    : "text-[var(--nook-ink-muted)] hover:text-[var(--nook-ink)]"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Quiet right status: blank on Read, credit status on Essays, 2-pip weekly cadence on Chat */}
        {activeTab === "essays" && (
          <div className="text-xs text-[var(--nook-ink-muted)]">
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
          <div className="inline-flex items-center gap-2 text-xs text-[var(--nook-ink-muted)]">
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
      {activeTab === "essays" && <EssaysPanel />}
      {activeTab === "chat" && <ChatTabPanel />}
    </div>
  );
}
