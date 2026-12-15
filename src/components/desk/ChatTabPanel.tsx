"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useAsk } from "@/context/AskProvider";
import { useNook } from "@/context/NookProvider";
import { useMessages } from "@/i18n/useMessages";
import { getDeskChatArchiveThreadKey } from "@/lib/ask-threads";
import {
  CHAT_PROMPT_PREFIX,
  ChatPracticePanel,
} from "@/components/essays/ChatPracticePanel";
import { GradingFeedback } from "@/components/essays/GradingFeedback";
import { RubyText } from "@/components/study/RubyText";
import {
  getStudiedBkbKanjiSet,
  summarizeUnlockedCurriculum,
} from "@/lib/furigana";
import { isCompletedChatEntry } from "@/lib/garden";
import type { Language } from "@/types/nook";

export function ChatTabPanel() {
  const { t, locale } = useMessages();
  const isPt = locale === "pt";
  const searchParams = useSearchParams();
  const searchKey = searchParams.toString();
  const { setPageContext } = useAsk();
  const {
    state,
    units,
    allItems,
    langFilter,
    saveComposition,
    aiAllowed,
    aiStatusLoaded,
    cloudUser,
  } = useNook();

  const [tab, setTab] = useState<"practice" | "archive">("practice");
  const [urlSynced, setUrlSynced] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const syncView = () => {
      const view = new URLSearchParams(window.location.search).get("view");
      setTab(view === "archive" ? "archive" : "practice");
      setUrlSynced(true);
    };
    queueMicrotask(() => {
      if (!cancelled) syncView();
    });
    window.addEventListener("popstate", syncView);
    return () => {
      cancelled = true;
      window.removeEventListener("popstate", syncView);
    };
  }, [searchKey]);

  const handleSelectMode = (mode: "practice" | "archive") => {
    if (mode === tab) return;
    setTab(mode);
    try {
      const url = new URL(window.location.href);
      url.searchParams.set("tab", "chat");
      if (mode === "archive") {
        url.searchParams.set("view", "archive");
      } else {
        url.searchParams.delete("view");
      }
      window.history.pushState(null, "", `${url.pathname}${url.search}`);
    } catch {
      // Ignore history API errors
    }
  };

  const activeLang: Language = langFilter === "FR" ? "FR" : "JP";

  const studiedKanji = useMemo(
    () => getStudiedBkbKanjiSet(state.unitStates, allItems),
    [state.unitStates, allItems]
  );

  const unlockedBoundary = useMemo(
    () => summarizeUnlockedCurriculum(units, state.unitStates, activeLang),
    [units, state.unitStates, activeLang]
  );

  const allChats = useMemo(
    () => state.compositions.filter((c) => isCompletedChatEntry(c)),
    [state.compositions]
  );

  const visibleChats = useMemo(
    () => allChats.filter((c) => langFilter === "ALL" || c.language === langFilter),
    [allChats, langFilter]
  );

  // Register Archive Ask Nook context when reviewing past chats (ChatPracticePanel manages live practice)
  useEffect(() => {
    if (tab !== "archive") return;
    const latestTopic = visibleChats[0]?.prompt.replace(CHAT_PROMPT_PREFIX, "").trim();
    setPageContext({
      label: `${t.nav.desk}: ${t.desk.chat} (${t.desk.archive})`,
      threadKey: getDeskChatArchiveThreadKey(langFilter),
      contextText: latestTopic
        ? `Desk -> Voice Chat Archive (${langFilter}). Learner is reviewing saved past conversations and feedback. Most recent archived topic: "${latestTopic}".`
        : `Desk -> Voice Chat Archive (${langFilter}). Learner is reviewing saved past conversations and feedback.`,
      language: langFilter,
      quickPrompts: isPt
        ? [
            "Explique os comentários de uma conversa anterior",
            "Como dizer isso de forma mais natural?",
            "Qual padrão devo praticar na próxima conversa?",
          ]
        : [
            "Explain a point from my past chat feedback",
            "How could I phrase this more naturally?",
            "What pattern should I practice next time?",
          ],
    });
    return () => setPageContext(null);
  }, [isPt, langFilter, setPageContext, t.desk.archive, t.desk.chat, t.nav.desk, tab, visibleChats]);

  if (!urlSynced) {
    return (
      <div
        className="min-h-[240px] rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)]"
        aria-hidden="true"
      />
    );
  }

  return (
    <div className="space-y-4">
      {/* Sub-mode: Chat | Archive */}
      <div className="flex items-center gap-3 text-xs">
        {(["practice", "archive"] as const).map((mode) => (
          <button
            key={mode}
            type="button"
            onClick={() => handleSelectMode(mode)}
            className={`transition-colors ${
              tab === mode
                ? "font-semibold text-[var(--nook-ink)]"
                : "text-[var(--nook-ink-muted)] hover:text-[var(--nook-ink)]"
            }`}
          >
            {mode === "practice" ? t.desk.chat : `${t.desk.archive} (${visibleChats.length})`}
          </button>
        ))}
      </div>

      {tab === "practice" ? (
        <ChatPracticePanel
          key={activeLang}
          language={activeLang}
          allItems={allItems}
          studiedKanji={studiedKanji}
          units={units}
          unitStates={state.unitStates}
          unlockedBoundary={unlockedBoundary}
          aiAllowed={aiAllowed}
          aiStatusLoaded={aiStatusLoaded}
          isSignedIn={Boolean(cloudUser)}
          onSaveCompletedChat={(entry, expectedUserId) =>
            saveComposition({ ...entry, kind: "chat" }, expectedUserId)
          }
          renderFeedback={(lang, grading) => (
            <GradingFeedback language={lang} grading={grading} isSpokenChat />
          )}
        />
      ) : (
        <div className="space-y-4">
          {visibleChats.length === 0 ? (
            <div className="rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)] p-8 text-center text-xs text-[var(--nook-ink-muted)]">
              {t.desk.noArchivedChats}
            </div>
          ) : (
            visibleChats.map((entry) => (
              <article
                key={entry.id}
                className="space-y-4 rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)] p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--nook-ink-muted)]">
                  <span className="font-mono">
                    {entry.language},{" "}
                    {new Date(entry.createdAt).toLocaleDateString(
                      locale === "pt" ? "pt-BR" : undefined,
                      {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      }
                    )}
                  </span>
                  <span className="font-medium text-[var(--nook-accent)]">
                    {entry.grading.accuracyScore}/100
                  </span>
                </div>
                <div className="text-xs font-medium text-[var(--nook-ink)]">
                  {entry.prompt.replace(CHAT_PROMPT_PREFIX, "")}
                </div>
                <p className="whitespace-pre-wrap rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] p-3.5 text-xs leading-loose text-[var(--nook-ink-muted)]">
                  {entry.language === "JP" ? (
                    <RubyText text={entry.essayText} studiedKanji={studiedKanji} showAll />
                  ) : (
                    entry.essayText
                  )}
                </p>
                <GradingFeedback language={entry.language} grading={entry.grading} isSpokenChat />
              </article>
            ))
          )}
        </div>
      )}
    </div>
  );
}
