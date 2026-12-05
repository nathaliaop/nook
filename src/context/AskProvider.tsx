"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
} from "react";
import { usePathname } from "next/navigation";
import { useNook } from "@/context/NookProvider";
import { useMessages } from "@/i18n/useMessages";
import {
  appendMessageToThread,
  clearThreadFromStore,
  removeMessageFromThread,
  updateMessageInThread,
  type AskMessage,
  type AskThreadStore,
} from "@/lib/ask-threads";
import { summarizeUnlockedCurriculum } from "@/lib/furigana";
import { summarizeWeakSpotLabels } from "@/lib/weak-spots-grouping";
import type { Language } from "@/types/nook";

export type { AskMessage };

const EMPTY_MESSAGES: AskMessage[] = [];

export interface AskPageContext {
  /** Short badge shown in the drawer header, e.g. "Study: 伝える (MNN L33)" */
  label: string;
  /** Rich context passed to /api/ai/ask */
  contextText: string;
  /** Scope key for the item being worked on (card, story, Desk tab, lesson recap) */
  threadKey?: string;
  language?: Language | "ALL";
  defaultHint?: string;
  quickPrompts?: string[];
}

interface AskContextValue {
  askOpen: boolean;
  openAsk: () => void;
  closeAsk: () => void;
  toggleAsk: () => void;
  pageContext: AskPageContext;
  setPageContext: (ctx: AskPageContext | null) => void;
  clearThread: (threadKey: string) => void;
  messages: AskMessage[];
  loading: boolean;
  error: string | null;
  sendQuestion: (question: string) => Promise<void>;
  sendVoiceQuestion: (audioBase64Wav: string) => Promise<void>;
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
      contextText: "Main Study stream (Japanese and French spaced repetition).",
      language: langFilter,
      quickPrompts: isPt
        ? ["Explique uma nuance de gramática", "Dê um exemplo natural", "Como evitar esse erro?"]
        : ["Explain a grammar nuance", "Give a natural example", "How do I avoid this mistake?"],
    };
  }
  if (pathname.startsWith("/desk") || pathname.startsWith("/essays") || pathname.startsWith("/chat")) {
    return {
      label: isPt ? "Mesa" : "Desk",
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
      contextText: "Lessons and curriculum recaps (Minna no Nihongo, Basic Kanji Book, Défi 1–3).",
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
      quickPrompts: isPt
        ? [
            "Por que continuo confundindo isso?",
            "Me dê uma dica para memorizar",
            "Dê 2 exemplos naturais",
          ]
        : [
            "Why do I keep mixing these up?",
            "Give me a quick memory trick",
            "Give 2 natural examples",
          ],
    };
  }
  if (pathname.startsWith("/garden")) {
    return {
      label: isPt ? "Jardim" : "Garden",
      contextText: "Garden page.",
      language: langFilter,
      quickPrompts: isPt
        ? [
            "Explique um ponto de gramática",
            "Compare duas palavras parecidas",
            "Como digo isso de forma natural?",
          ]
        : [
            "Explain a grammar point",
            "Compare two similar words",
            "How do I say this naturally?",
          ],
    };
  }
  return {
    label: "nook",
    contextText: "General Japanese and French study question.",
    language: langFilter,
    quickPrompts: isPt
      ? [
          "Explique um ponto de gramática",
          "Compare duas palavras parecidas",
          "Como digo isso de forma natural?",
        ]
      : [
          "Explain a grammar point",
          "Compare two similar words",
          "How do I say this naturally?",
        ],
  };
}

export function AskProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() || "/";
  const { state, units, langFilter, weakSpots, aiAllowed } = useNook();
  const { locale } = useMessages();
  const isPt = locale === "pt";

  // Keying open state by pathname closes the drawer on navigation, while storing
  // conversation threads in memory by activeThreadKey (card-scoped on Study until
  // graded/saved, per-tab and per-story on Desk, per-lesson on Recaps) lets you
  // bounce between tabs without losing your explanation and resets automatically
  // on page reload.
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

  const [threadsByKey, setThreadsByKey] = useState<AskThreadStore>({});
  const [loadingByKey, setLoadingByKey] = useState<Record<string, boolean>>({});
  const [errorByKey, setErrorByKey] = useState<Record<string, string | null>>({});
  const threadGenRef = useRef<Record<string, number>>({});

  const askOpen = aiAllowed && openForPath === pathname;
  const messages = threadsByKey[activeThreadKey] ?? EMPTY_MESSAGES;
  const loading = Boolean(loadingByKey[activeThreadKey]);
  const error = errorByKey[activeThreadKey] ?? null;

  const setPageContext = useCallback(
    (ctx: AskPageContext | null) => {
      setCustomContext((prev) => {
        // Ignore stale unmount cleanups from a previous route once a newer route has registered context
        if (ctx === null && prev.path !== pathname) {
          return prev;
        }
        return { path: pathname, ctx };
      });
    },
    [pathname]
  );

  const clearThread = useCallback((threadKey: string) => {
    threadGenRef.current[threadKey] = (threadGenRef.current[threadKey] ?? 0) + 1;
    setThreadsByKey((prev) => clearThreadFromStore(prev, threadKey));
    setLoadingByKey((prev) => {
      if (!prev[threadKey]) return prev;
      const next = { ...prev };
      delete next[threadKey];
      return next;
    });
    setErrorByKey((prev) => {
      if (!(threadKey in prev)) return prev;
      const next = { ...prev };
      delete next[threadKey];
      return next;
    });
  }, []);

  const openAsk = useCallback(() => {
    if (!aiAllowed) return;
    setErrorByKey((prev) => {
      if (!prev[activeThreadKey]) return prev;
      return { ...prev, [activeThreadKey]: null };
    });
    setOpenForPath(pathname);
  }, [activeThreadKey, aiAllowed, pathname]);

  const closeAsk = useCallback(() => {
    clearThread(activeThreadKey);
    setOpenForPath(null);
  }, [activeThreadKey, clearThread]);

  const toggleAsk = useCallback(() => {
    if (!aiAllowed) return;
    if (openForPath === pathname) {
      closeAsk();
      return;
    }
    openAsk();
  }, [aiAllowed, closeAsk, openAsk, openForPath, pathname]);

  const sendQuestion = useCallback(
    async (rawQuestion: string) => {
      const trimmed = rawQuestion.trim();
      if (!trimmed || loading || !aiAllowed) return;

      const requestKey = activeThreadKey;
      const requestGen = threadGenRef.current[requestKey] ?? 0;
      const currentMessages = threadsByKey[requestKey] ?? EMPTY_MESSAGES;
      const historyPayload = currentMessages
        .filter((m) => !m.transcribing)
        .slice(-14)
        .map((m) => ({
          role: m.role,
          text: m.text,
        }));
      const userMsg: AskMessage = {
        id: `u-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        role: "user",
        text: trimmed,
      };

      setErrorByKey((prev) => ({ ...prev, [requestKey]: null }));
      setThreadsByKey((prev) => appendMessageToThread(prev, requestKey, userMsg));
      setLoadingByKey((prev) => ({ ...prev, [requestKey]: true }));

      try {
        const effectiveLang: Language | "ALL" = pageContext.language ?? langFilter;
        const unitById = new Map(units.map((u) => [u.id, u]));
        const weakList = summarizeWeakSpotLabels(
          weakSpots.filter((w) => effectiveLang === "ALL" || w.item.language === effectiveLang),
          unitById,
          6
        );
        const unlockedBoundary =
          effectiveLang === "ALL"
            ? `${summarizeUnlockedCurriculum(units, state.unitStates, "JP")}, ${summarizeUnlockedCurriculum(units, state.unitStates, "FR")}`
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
            source: requestKey,
            uiLocale: locale,
          }),
        });
        const data = (await res.json()) as { answer?: string; error?: string };
        if ((threadGenRef.current[requestKey] ?? 0) !== requestGen) return;
        if (!res.ok) {
          throw new Error(
            data.error ??
              (isPt
                ? "O tutor de IA está temporariamente indisponível. Tente novamente em instantes."
                : "AI tutor is temporarily unavailable. Please try again in a moment.")
          );
        }
        const assistantMsg: AskMessage = {
          id: `a-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          role: "assistant",
          text:
            data.answer?.trim() ||
            (isPt
              ? "Não consegui formular uma resposta agora. Tente perguntar de outro jeito."
              : "I couldn’t put together a reply just now. Try asking another way."),
        };
        setThreadsByKey((prev) => {
          if ((threadGenRef.current[requestKey] ?? 0) !== requestGen) return prev;
          return appendMessageToThread(prev, requestKey, assistantMsg);
        });
      } catch (err) {
        if ((threadGenRef.current[requestKey] ?? 0) !== requestGen) return;
        setErrorByKey((prev) => ({
          ...prev,
          [requestKey]:
            err instanceof Error
              ? err.message
              : isPt
                ? "O tutor de IA está temporariamente indisponível."
                : "AI tutor is temporarily unavailable.",
        }));
      } finally {
        if ((threadGenRef.current[requestKey] ?? 0) === requestGen) {
          setLoadingByKey((prev) => {
            if (!prev[requestKey]) return prev;
            const next = { ...prev };
            delete next[requestKey];
            return next;
          });
        }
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
      threadsByKey,
      units,
      weakSpots,
    ]
  );

  const sendVoiceQuestion = useCallback(
    async (audioBase64Wav: string) => {
      if (!audioBase64Wav || loading || !aiAllowed) return;

      const requestKey = activeThreadKey;
      const requestGen = threadGenRef.current[requestKey] ?? 0;
      const currentMessages = threadsByKey[requestKey] ?? EMPTY_MESSAGES;
      const historyPayload = currentMessages
        .filter((m) => !m.transcribing)
        .slice(-14)
        .map((m) => ({
          role: m.role,
          text: m.text,
        }));
      const placeholderId = `u-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const placeholderMsg: AskMessage = {
        id: placeholderId,
        role: "user",
        text: isPt ? "Transcrevendo..." : "Transcribing...",
        transcribing: true,
      };

      setErrorByKey((prev) => ({ ...prev, [requestKey]: null }));
      setThreadsByKey((prev) => appendMessageToThread(prev, requestKey, placeholderMsg));
      setLoadingByKey((prev) => ({ ...prev, [requestKey]: true }));

      try {
        const effectiveLang: Language | "ALL" = pageContext.language ?? langFilter;
        const unitById = new Map(units.map((u) => [u.id, u]));
        const weakList = summarizeWeakSpotLabels(
          weakSpots.filter((w) => effectiveLang === "ALL" || w.item.language === effectiveLang),
          unitById,
          6
        );
        const unlockedBoundary =
          effectiveLang === "ALL"
            ? `${summarizeUnlockedCurriculum(units, state.unitStates, "JP")}, ${summarizeUnlockedCurriculum(units, state.unitStates, "FR")}`
            : summarizeUnlockedCurriculum(units, state.unitStates, effectiveLang);

        const res = await fetch("/api/ai/ask", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            language: effectiveLang,
            cardContext: pageContext.contextText,
            question: "",
            audioBase64Wav,
            history: historyPayload,
            weakSpots: weakList,
            defaultHint: pageContext.defaultHint,
            unlockedBoundary,
            source: requestKey,
            uiLocale: locale,
          }),
        });
        const data = (await res.json()) as {
          transcript?: string;
          answer?: string;
          error?: string;
        };
        if ((threadGenRef.current[requestKey] ?? 0) !== requestGen) return;
        if (!res.ok) {
          throw new Error(
            data.error ??
              (isPt
                ? "O tutor de IA está temporariamente indisponível. Tente novamente em instantes."
                : "AI tutor is temporarily unavailable. Please try again in a moment.")
          );
        }

        const resolvedTranscript =
          data.transcript?.trim() || (isPt ? "Pergunta por voz" : "Voice question");
        const assistantMsg: AskMessage = {
          id: `a-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          role: "assistant",
          text:
            data.answer?.trim() ||
            (isPt
              ? "Não consegui formular uma resposta agora. Tente perguntar de outro jeito."
              : "I couldn’t put together a reply just now. Try asking another way."),
        };

        setThreadsByKey((prev) => {
          if ((threadGenRef.current[requestKey] ?? 0) !== requestGen) return prev;
          const withTranscript = updateMessageInThread(prev, requestKey, placeholderId, {
            text: resolvedTranscript,
            transcribing: false,
          });
          return appendMessageToThread(withTranscript, requestKey, assistantMsg);
        });
      } catch (err) {
        if ((threadGenRef.current[requestKey] ?? 0) !== requestGen) return;
        setThreadsByKey((prev) => removeMessageFromThread(prev, requestKey, placeholderId));
        setErrorByKey((prev) => ({
          ...prev,
          [requestKey]:
            err instanceof Error
              ? err.message
              : isPt
                ? "O tutor de IA está temporariamente indisponível."
                : "AI tutor is temporarily unavailable.",
        }));
      } finally {
        if ((threadGenRef.current[requestKey] ?? 0) === requestGen) {
          setLoadingByKey((prev) => {
            if (!prev[requestKey]) return prev;
            const next = { ...prev };
            delete next[requestKey];
            return next;
          });
        }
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
      threadsByKey,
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
      clearThread,
      messages,
      loading,
      error,
      sendQuestion,
      sendVoiceQuestion,
    }),
    [
      askOpen,
      openAsk,
      closeAsk,
      toggleAsk,
      pageContext,
      setPageContext,
      clearThread,
      messages,
      loading,
      error,
      sendQuestion,
      sendVoiceQuestion,
    ]
  );

  return <AskContext.Provider value={value}>{children}</AskContext.Provider>;
}

export function useAsk() {
  const ctx = useContext(AskContext);
  if (!ctx) throw new Error("useAsk must be used inside AskProvider");
  return ctx;
}
