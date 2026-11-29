"use client";

import { useMemo, useState } from "react";
import { useNook } from "@/context/NookProvider";
import { CHAT_PROMPT_PREFIX } from "@/components/essays/ChatPracticePanel";
import {
  isCompletedChatEntry,
  startOfIsoWeekMs,
  WEEKLY_CHAT_GOAL,
} from "@/lib/garden";
import { ChatTabPanel } from "./ChatTabPanel";
import { daysUntilCredit, EssaysPanel } from "./EssaysPanel";
import { ReadShelfPanel } from "./ReadShelfPanel";

export type DeskTab = "read" | "essays" | "chat";

const DESK_TABS: Array<{ key: DeskTab; label: string }> = [
  { key: "read", label: "Read" },
  { key: "essays", label: "Essays" },
  { key: "chat", label: "Chat" },
];

export function DeskWorkspace({ initialTab = "read" }: { initialTab?: DeskTab }) {
  const { state, nowMs } = useNook();
  const [activeTab, setActiveTab] = useState<DeskTab>(initialTab);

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
          {DESK_TABS.map((tab) => {
            const active = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveTab(tab.key)}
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
                {credits} {credits === 1 ? "credit" : "credits"} ready
              </span>
            ) : (
              <span>
                Next unlocks in {daysUntilCredit(state.settings.essayNextCreditAt, nowMs)} days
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
              {chatsThisWeek > WEEKLY_CHAT_GOAL
                ? `${chatsThisWeek} this week ✓`
                : chatsThisWeek === WEEKLY_CHAT_GOAL
                  ? `${chatsThisWeek} of ${WEEKLY_CHAT_GOAL} this week ✓`
                  : `${chatsThisWeek} of ${WEEKLY_CHAT_GOAL} this week`}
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
