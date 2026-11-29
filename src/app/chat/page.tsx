"use client";

import { useMemo, useState } from "react";
import { useNook } from "@/context/NookProvider";
import {
  CHAT_PROMPT_PREFIX,
  ChatPracticePanel,
} from "@/components/essays/ChatPracticePanel";
import { GradingFeedback } from "@/components/essays/GradingFeedback";
import {
  getStudiedBkbKanjiSet,
  summarizeUnlockedCurriculum,
} from "@/lib/furigana";
import {
  isCompletedChatEntry,
  startOfIsoWeekMs,
  WEEKLY_CHAT_GOAL,
} from "@/lib/garden";
import type { Language } from "@/types/nook";

export default function ChatPage() {
  const {
    state,
    units,
    allItems,
    nowMs,
    langFilter,
    saveComposition,
    aiAllowed,
    aiStatusLoaded,
    cloudUser,
  } = useNook();

  const [tab, setTab] = useState<"practice" | "archive">("practice");
  const [selectedLang, setSelectedLang] = useState<Language>(
    langFilter === "FR" ? "FR" : "JP"
  );

  const activeLang: Language = langFilter === "ALL" ? selectedLang : langFilter;

  const studiedKanji = useMemo(
    () => getStudiedBkbKanjiSet(state.unitStates, allItems),
    [state.unitStates, allItems]
  );

  const unlockedBoundary = useMemo(
    () => summarizeUnlockedCurriculum(units, state.unitStates, activeLang),
    [units, state.unitStates, activeLang]
  );

  const allChats = useMemo(
    () => state.compositions.filter((c) => c.prompt.startsWith(CHAT_PROMPT_PREFIX)),
    [state.compositions]
  );

  const visibleChats = useMemo(
    () => allChats.filter((c) => langFilter === "ALL" || c.language === langFilter),
    [allChats, langFilter]
  );

  const chatsThisWeek = useMemo(() => {
    const weekStart = startOfIsoWeekMs(nowMs);
    return allChats.filter(
      (c) => isCompletedChatEntry(c) && new Date(c.createdAt).getTime() >= weekStart
    ).length;
  }, [allChats, nowMs]);

  return (
    <div className="space-y-6">
      {/* Top controls: Practice | Archive + quiet weekly cadence */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center rounded-lg border border-[var(--nook-border)] bg-[var(--nook-surface)] p-0.5 text-xs font-medium">
          {(["practice", "archive"] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => setTab(mode)}
              className={`rounded-md px-3 py-1.5 capitalize transition-colors ${
                tab === mode
                  ? "bg-[var(--nook-accent-soft)] font-semibold text-[var(--nook-accent)]"
                  : "text-[var(--nook-ink-muted)] hover:text-[var(--nook-ink)]"
              }`}
            >
              {mode}
              {mode === "archive" ? ` (${visibleChats.length})` : ""}
            </button>
          ))}
        </div>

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
      </div>

      {tab === "practice" ? (
        <ChatPracticePanel
          language={activeLang}
          langFilter={langFilter}
          onSelectLang={(l) => setSelectedLang(l)}
          studiedKanji={studiedKanji}
          units={units}
          unitStates={state.unitStates}
          unlockedBoundary={unlockedBoundary}
          aiAllowed={aiAllowed}
          aiStatusLoaded={aiStatusLoaded}
          isSignedIn={Boolean(cloudUser)}
          userEmail={cloudUser?.email}
          onSaveCompletedChat={(entry) =>
            saveComposition({ ...entry, kind: "chat" })
          }
          renderFeedback={(lang, grading) => (
            <GradingFeedback language={lang} grading={grading} isSpokenChat />
          )}
        />
      ) : (
        <div className="space-y-4">
          {visibleChats.length === 0 ? (
            <div className="rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)] p-8 text-center text-xs text-[var(--nook-ink-muted)]">
              No archived conversations yet for this language filter.
            </div>
          ) : (
            visibleChats.map((entry) => {
              const displayTopic = entry.prompt.slice(CHAT_PROMPT_PREFIX.length);
              const completed = isCompletedChatEntry(entry);
              return (
                <article
                  key={entry.id}
                  className="space-y-4 rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)] p-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--nook-ink-muted)]">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono">
                        {entry.language} ·{" "}
                        {new Date(entry.createdAt).toLocaleDateString(undefined, {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })}
                      </span>
                      {!completed && (
                        <span className="rounded-md border border-[var(--nook-border)] bg-[var(--nook-bg)] px-2 py-0.5 text-[11px] text-[var(--nook-ink-subtle)]">
                          Ended early
                        </span>
                      )}
                    </div>
                    <span className="font-medium text-[var(--nook-accent)]">
                      {entry.grading.accuracyScore}/100
                    </span>
                  </div>
                  <div className="text-xs font-medium text-[var(--nook-ink)]">
                    {displayTopic}
                  </div>
                  <p className="whitespace-pre-wrap text-sm leading-relaxed text-[var(--nook-ink)]">
                    {entry.essayText}
                  </p>
                  <GradingFeedback
                    language={entry.language}
                    grading={entry.grading}
                    isSpokenChat
                  />
                </article>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}
