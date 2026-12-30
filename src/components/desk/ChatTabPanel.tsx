"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useAsk } from "@/context/AskProvider";
import { useNook } from "@/context/NookProvider";
import { useMessages } from "@/i18n/useMessages";
import { getDeskChatArchiveThreadKey } from "@/lib/ask-threads";
import { CHAT_PROMPT_PREFIX } from "@/components/essays/ChatPracticePanel";
import { AnnotatedEssayText } from "@/components/essays/AnnotatedEssayText";
import { GradingFeedback } from "@/components/essays/GradingFeedback";
import { VoiceMonologuePanel } from "@/components/essays/VoiceMonologuePanel";
import { RubyText } from "@/components/study/RubyText";
import {
  getStudiedBkbKanjiSet,
  summarizeUnlockedCurriculum,
} from "@/lib/furigana";
import { isCompletedChatEntry, SPEAK_PROMPT_PREFIX } from "@/lib/garden";
import { resolveSpeakPromptsForEntry } from "@/lib/speak-prompts";

function stripSpeakOrChatPrefix(prompt: string): string {
  if (prompt.startsWith(SPEAK_PROMPT_PREFIX)) {
    return prompt.slice(SPEAK_PROMPT_PREFIX.length).trim();
  }
  if (prompt.startsWith(CHAT_PROMPT_PREFIX)) {
    return prompt.slice(CHAT_PROMPT_PREFIX.length).trim();
  }
  return prompt.trim();
}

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
  const [focusedEntryId, setFocusedEntryId] = useState<string | null>(null);
  const [urlSynced, setUrlSynced] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const syncView = () => {
      const params = new URLSearchParams(window.location.search);
      const view = params.get("view");
      const entry = params.get("entry");
      setFocusedEntryId(entry);
      setTab(view === "archive" || Boolean(entry) ? "archive" : "practice");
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

  useEffect(() => {
    if (!urlSynced || tab !== "archive" || !focusedEntryId) return;
    const rafId = window.requestAnimationFrame(() => {
      const el = document.getElementById(`chat-archive-${focusedEntryId}`);
      el?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
    return () => window.cancelAnimationFrame(rafId);
  }, [focusedEntryId, tab, urlSynced]);

  const handleSelectMode = (mode: "practice" | "archive") => {
    if (mode === tab) return;
    setTab(mode);
    if (mode !== "archive") setFocusedEntryId(null);
    try {
      const url = new URL(window.location.href);
      url.searchParams.set("tab", "chat");
      if (mode === "archive") {
        url.searchParams.set("view", "archive");
      } else {
        url.searchParams.delete("view");
        url.searchParams.delete("entry");
      }
      window.history.pushState(null, "", `${url.pathname}${url.search}`);
    } catch {
      // Ignore history API errors
    }
  };

  const studiedKanji = useMemo(
    () => getStudiedBkbKanjiSet(state.unitStates, allItems),
    [state.unitStates, allItems]
  );

  const unlockedBoundaries = useMemo(
    () => ({
      JP: summarizeUnlockedCurriculum(units, state.unitStates, "JP"),
      FR: summarizeUnlockedCurriculum(units, state.unitStates, "FR"),
    }),
    [units, state.unitStates]
  );

  const allChats = useMemo(
    () => state.compositions.filter((c) => isCompletedChatEntry(c)),
    [state.compositions]
  );

  const visibleChats = useMemo(
    () => allChats.filter((c) => langFilter === "ALL" || c.language === langFilter),
    [allChats, langFilter]
  );

  // Register Archive Ask Nook context when reviewing past monologues and chats
  useEffect(() => {
    if (tab !== "archive") return;
    const latestTopic = visibleChats[0] ? stripSpeakOrChatPrefix(visibleChats[0].prompt) : "";
    setPageContext({
      label: `${t.nav.desk}: ${t.desk.chat} (${t.desk.archive})`,
      threadKey: getDeskChatArchiveThreadKey(langFilter),
      contextText: latestTopic
        ? `Desk -> Speaking Archive (${langFilter}). Learner is reviewing saved monologues and past speaking feedback. Most recent archived topic: "${latestTopic}".`
        : `Desk -> Speaking Archive (${langFilter}). Learner is reviewing saved monologues and past speaking feedback.`,
      language: langFilter,
      quickPrompts: isPt
        ? [
            "Explique os comentários de um monólogo anterior",
            "Como dizer isso de forma mais natural?",
            "Qual estrutura devo praticar na próxima fala?",
          ]
        : [
            "Explain a point from my past speaking feedback",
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
      {/* Sub-mode: Speak | Archive */}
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
        <VoiceMonologuePanel
          key={`${cloudUser?.id ?? "local"}:${langFilter}`}
          languageFilter={langFilter}
          studiedKanji={studiedKanji}
          units={units}
          unitStates={state.unitStates}
          unlockedBoundaries={unlockedBoundaries}
          aiAllowed={aiAllowed}
          aiStatusLoaded={aiStatusLoaded}
          isSignedIn={Boolean(cloudUser)}
          onSaveCompletedMonologue={(entry, expectedUserId) =>
            saveComposition({ ...entry, kind: "chat" }, expectedUserId)
          }
          renderFeedback={(lang, grading, essayText) => (
            <GradingFeedback
              language={lang}
              grading={grading}
              essayText={essayText}
              isSpokenChat
            />
          )}
        />
      ) : (
        <div className="space-y-4">
          {visibleChats.length === 0 ? (
            <div className="rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)] p-8 text-center text-xs text-[var(--nook-ink-muted)]">
              {t.desk.noArchivedChats}
            </div>
          ) : (
            visibleChats.map((entry) => {
              const isMonologue = entry.prompt.startsWith(SPEAK_PROMPT_PREFIX);
              const displayTitle = stripSpeakOrChatPrefix(entry.prompt);
              const monologuePrompts = isMonologue
                ? resolveSpeakPromptsForEntry(
                    displayTitle,
                    entry.language,
                    entry.grading.stepPrompts
                  )
                : [];
              const isFocused = focusedEntryId === entry.id;
              return (
                <article
                  key={entry.id}
                  id={`chat-archive-${entry.id}`}
                  className={`scroll-mt-20 space-y-4 rounded-2xl border bg-[var(--nook-surface)] p-5 transition-colors ${
                    isFocused
                      ? "border-[var(--nook-accent-border)] ring-1 ring-[var(--nook-accent)]/35"
                      : "border-[var(--nook-border)]"
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--nook-ink-muted)]">
                    <div className="flex items-center gap-2">
                      {entry.grading.levelBadge && (
                        <span className="rounded-md border border-[var(--nook-border)] bg-[var(--nook-bg)] px-1.5 py-0.5 text-[11px] font-semibold text-[var(--nook-ink-muted)]">
                          {entry.grading.levelBadge}
                        </span>
                      )}
                      <span className="font-mono">
                        {new Date(entry.createdAt).toLocaleDateString(
                          locale === "pt" ? "pt-BR" : undefined,
                          {
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                          }
                        )}
                      </span>
                    </div>
                    <span className="font-medium text-[var(--nook-accent)]">
                      {entry.grading.accuracyScore}/100
                    </span>
                  </div>
                  <div className="text-xs font-medium text-[var(--nook-ink)]">
                    {entry.language === "JP" ? (
                      <RubyText text={displayTitle} studiedKanji={studiedKanji} showAll />
                    ) : (
                      displayTitle
                    )}
                  </div>
                  {isMonologue ? (
                    <AnnotatedEssayText
                      essayText={entry.essayText}
                      corrections={entry.grading.corrections}
                      language={entry.language}
                      sectionPrompts={
                        monologuePrompts.length > 0 ? monologuePrompts : undefined
                      }
                      studiedKanji={studiedKanji}
                      framed
                    />
                  ) : (
                    <p className="whitespace-pre-wrap rounded-xl border border-[var(--nook-border)] bg-[var(--nook-bg)] p-3.5 text-xs leading-loose text-[var(--nook-ink-muted)]">
                      {entry.language === "JP" ? (
                        <RubyText text={entry.essayText} studiedKanji={studiedKanji} showAll />
                      ) : (
                        entry.essayText
                      )}
                    </p>
                  )}
                  <GradingFeedback
                    language={entry.language}
                    grading={entry.grading}
                    essayText={isMonologue ? entry.essayText : undefined}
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
