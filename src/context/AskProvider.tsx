"use client";

import React, { createContext, useCallback, useContext, useMemo, useState } from "react";
import { usePathname } from "next/navigation";
import { useNook } from "@/context/NookProvider";
import { useMessages } from "@/i18n/useMessages";
import { summarizeUnlockedCurriculum } from "@/lib/furigana";
import type { Language } from "@/types/nook";

export interface AskPageContext {
  /** Short badge shown in the drawer header, e.g. "Study · 伝える (MNN L33)" */
  label: string;
  /** Rich context passed to /api/ai/ask */
  contextText: string;
  /** Optional scope key (e.g. current card instance) — changing it starts a fresh conversation */
  threadKey?: string;
  language?: Language | "ALL";
  defaultHint?: string;
  quickPrompts?: string[];
}

export interface AskMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
}

interface AskContextValue {
  askOpen: boolean;
  openAsk: () => void;
  closeAsk: () => void;
  toggleAsk: () => void;
  pageContext: AskPageContext;
  setPageContext: (ctx: AskPageContext | null) => void;
  messages: AskMessage[];
  loading: boolean;
  error: string | null;
  sendQuestion: (question: string) => Promise<void>;
}

const AskContext = createContext<AskContextValue | null>(null);

function getDefaultRouteContext(
  pathname: string,
  langFilter: Language | "ALL",
  isPt: boolean
): AskPageContext {
  if (pathname === "/") {
    return {
      label: isPt ? "Estudo" : "Study",
      contextText: "Main Study stream (Japanese & French spaced repetition).",
      language: langFilter,
      quickPrompts: isPt
        ? ["Explique uma diferença de gramática", "Dê um exemplo natural", "Como evitar esse erro?"]
        : ["Explain a grammar nuance", "Give a natural example", "How do I avoid this mistake?"],
    };
  }
  if (pathname.startsWith("/desk") || pathname.startsWith("/essays") || pathname.startsWith("/chat")) {
    return {
      label: isPt ? "Escrivaninha" : "Desk",
      contextText: "Desk page (Graded Reading, Weekly Essays, and Voice/Text Chat).",
      language: langFilter,
      quickPrompts: isPt
        ? ["Como digo isso de forma natural?", "Qual a diferença entre essas palavras?", "Corrija esta frase"]
        : ["How do I say this naturally?", "What’s the nuance between these words?", "Check this sentence"],
    };
  }
  if (pathname.startsWith("/lessons")) {
    return {
      label: isPt ? "Lições" : "Lessons",
      contextText: "Lessons & curriculum recaps (Minna no Nihongo, Basic Kanji Book, Défi 2–3).",
      language: langFilter,
      quickPrompts: isPt
        ? ["Resuma este ponto gramatical", "Compare com uma forma parecida", "Dê 2 frases de exemplo"]
        : ["Summarize this grammar point", "Compare with a similar pattern", "Give 2 example sentences"],
    };
  }
  if (pathname.startsWith("/weak-spots")) {
    return {
      label: isPt ? "Pontos de atenção" : "Weak spots",
      contextText: "Weak spots review page.",
      language: langFilter,
    };
  }
  if (pathname.startsWith("/garden")) {
    return {
      label: isPt ? "Jardim" : "Garden",
      contextText: "Garden page.",
      language: langFilter,
    };
  }
  return {
    label: "nook",
    contextText: "General Japanese & French study question.",
    language: langFilter,
  };
}

export function AskProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() || "/";
  const { state, units, langFilter, weakSpots, aiAllowed } = useNook();
  const { locale } = useMessages();
  const isPt = locale === "pt";

  // Keying open state by pathname closes the drawer on navigation, while keying
  // the conversation thread by activeThreadKey (card-scoped on Study/Practice,
  // tab-scoped on Desk, path-scoped elsewhere) keeps follow-ups on the current
  // card and automatically forgets the chat when moving on.
  const [openForPath, setOpenForPath] = useState<string | null>(null);
  const [customContext, setCustomContext] = useState<{
    path: string;
    ctx: AskPageContext | null;
  }>({ path: pathname, ctx: null });

  const pageContext = useMemo<AskPageContext>(() => {
    if (customContext.path === pathname && customContext.ctx) {
      return customContext.ctx;
    }
    return getDefaultRouteContext(pathname, langFilter, isPt);
  }, [customContext, pathname, langFilter, isPt]);

  const activeThreadKey =
    customContext.path === pathname && customContext.ctx?.threadKey
      ? customContext.ctx.threadKey
      : pathname;

  const [thread, setThread] = useState<{ key: string; messages: AskMessage[] }>({
    key: activeThreadKey,
    messages: [],
  });
  const [loadingKey, setLoadingKey] = useState<string | null>(null);
  const [errorState, setErrorState] = useState<{ key: string; message: string } | null>(null);

  const askOpen = aiAllowed && openForPath === pathname;
  const messages = useMemo(
    () => (thread.key === activeThreadKey ? thread.messages : []),
    [thread, activeThreadKey]
  );
  const loading = loadingKey === activeThreadKey;
  const error = errorState?.key === activeThreadKey ? errorState.message : null;

  const setPageContext = useCallback(
    (ctx: AskPageContext | null) => {
      setCustomContext({ path: pathname, ctx });
    },
    [pathname]
  );

  const openAsk = useCallback(() => {
    if (!aiAllowed) return;
    setErrorState(null);
    setOpenForPath(pathname);
  }, [aiAllowed, pathname]);

  const closeAsk = useCallback(() => {
    setOpenForPath(null);
  }, []);

  const toggleAsk = useCallback(() => {
    if (!aiAllowed) return;
    setErrorState(null);
    setOpenForPath((prev) => (prev === pathname ? null : pathname));
  }, [aiAllowed, pathname]);

  const sendQuestion = useCallback(
    async (rawQuestion: string) => {
      const trimmed = rawQuestion.trim();
      if (!trimmed || loading || !aiAllowed) return;

      const requestKey = activeThreadKey;
      const currentMessages = thread.key === requestKey ? thread.messages : [];
      const historyPayload = currentMessages.slice(-14).map((m) => ({
        role: m.role,
        text: m.text,
      }));
      const userMsg: AskMessage = {
        id: `u-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        role: "user",
        text: trimmed,
      };

      setErrorState(null);
      setThread({ key: requestKey, messages: [...currentMessages, userMsg] });
      setLoadingKey(requestKey);

      try {
        const effectiveLang: Language | "ALL" = pageContext.language ?? langFilter;
        const weakList = weakSpots
          .filter((w) => effectiveLang === "ALL" || w.item.language === effectiveLang)
          .slice(0, 6)
          .map((w) => ("word" in w.item.payload ? w.item.payload.word : w.item.id));
        const unlockedBoundary =
          effectiveLang === "ALL"
            ? `${summarizeUnlockedCurriculum(units, state.unitStates, "JP")}; ${summarizeUnlockedCurriculum(units, state.unitStates, "FR")}`
            : summarizeUnlockedCurriculum(units, state.unitStates, effectiveLang);

        const res = await fetch("/api/ai/ask", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            language: effectiveLang,
            cardContext: pageContext.contextText,
            question: trimmed,
            history: historyPayload,
            weakSpots: weakList,
            defaultHint: pageContext.defaultHint,
            unlockedBoundary,
            uiLocale: locale,
          }),
        });
        const data = (await res.json()) as { answer?: string; error?: string };
        if (!res.ok) {
          throw new Error(
            data.error ??
              (isPt
                ? "O tutor IA está temporariamente indisponível — tente novamente em instantes."
                : "AI tutor is temporarily unavailable — please try again in a moment.")
          );
        }
        const assistantMsg: AskMessage = {
          id: `a-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          role: "assistant",
          text:
            data.answer?.trim() ||
            (isPt
              ? "Não consegui formular uma resposta agora — tente perguntar de outro jeito."
              : "I couldn’t put together a reply just now — try asking another way."),
        };
        setThread((prev) => {
          if (prev.key !== requestKey) return prev;
          return { key: requestKey, messages: [...prev.messages, assistantMsg] };
        });
      } catch (err) {
        setErrorState({
          key: requestKey,
          message:
            err instanceof Error
              ? err.message
              : isPt
                ? "O tutor IA está temporariamente indisponível."
                : "AI tutor is temporarily unavailable.",
        });
      } finally {
        setLoadingKey((cur) => (cur === requestKey ? null : cur));
      }
    },
    [
      activeThreadKey,
      aiAllowed,
      isPt,
      langFilter,
      loading,
      locale,
      pageContext,
      state.unitStates,
      thread,
      units,
      weakSpots,
    ]
  );

  const value = useMemo<AskContextValue>(
    () => ({
      askOpen,
      openAsk,
      closeAsk,
      toggleAsk,
      pageContext,
      setPageContext,
      messages,
      loading,
      error,
      sendQuestion,
    }),
    [
      askOpen,
      openAsk,
      closeAsk,
      toggleAsk,
      pageContext,
      setPageContext,
      messages,
      loading,
      error,
      sendQuestion,
    ]
  );

  return <AskContext.Provider value={value}>{children}</AskContext.Provider>;
}

export function useAsk() {
  const ctx = useContext(AskContext);
  if (!ctx) throw new Error("useAsk must be used inside AskProvider");
  return ctx;
}
