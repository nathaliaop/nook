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
import { AI_INPUT_LIMITS } from "@/lib/ai/input-limits";
import { probeAskConnectivity } from "@/lib/ask-connectivity";
import {
  deleteAskLogEntry,
  deriveAskLogTitle,
  LOCAL_CACHE_RECENT_ASK_LOGS,
  mergeAskLogs,
  renameAskLogEntry,
  toggleAskLogStar,
  trimAskLogsForLocalCache,
  upsertAskLogEntry,
} from "@/lib/ask-logs";
import {
  appendMessageToThread,
  clearThreadFromStore,
  removeMessageFromThread,
  updateMessageInThread,
  type AskMessage,
  type AskThreadStore,
} from "@/lib/ask-threads";
import { localizeClientError } from "@/lib/audio/recorder";
import { summarizeUnlockedCurriculum } from "@/lib/furigana";
import { createSupabaseBrowserClient, isSupabaseConfigured } from "@/lib/supabase/client";
import {
  deleteAskLogRow,
  fetchInitialAskLogs,
  fetchOlderAskLogs,
  upsertAskLogRow,
  upsertAskLogsBatch,
} from "@/lib/supabase/sync";
import { summarizeWeakSpotLabels } from "@/lib/weak-spots-grouping";
import type { AskLogEntry, Language } from "@/types/nook";

export type { AskLogEntry, AskMessage };

const ASK_LOGS_CLOUD_SYNCED_KEY = "nook_ask_logs_cloud_synced_v1";

function hasAskLogsSyncedForUser(userId: string): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.localStorage.getItem(ASK_LOGS_CLOUD_SYNCED_KEY) === userId;
  } catch {
    return false;
  }
}

function markAskLogsSyncedForUser(userId: string): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(ASK_LOGS_CLOUD_SYNCED_KEY, userId);
  } catch {
    // Ignore storage errors
  }
}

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

type FailedAskRequest =
  | {
      kind: "text";
      promptQuestion: string;
      userMsg: AskMessage;
      baseMessages: AskMessage[];
      activeQuote: string | null;
    }
  | {
      kind: "voice";
      audioBase64Wav: string;
      activeQuote: string | null;
    };

type AskErrorKind = "offline" | "server";

interface AskErrorState {
  message: string;
  kind: AskErrorKind;
}

function isNetworkOrOfflineError(err: unknown): boolean {
  if (typeof navigator !== "undefined" && !navigator.onLine) {
    return true;
  }
  if (err instanceof TypeError) {
    return true;
  }
  if (err instanceof Error) {
    return /failed to fetch|networkerror|load failed|network request failed|internet|offline/i.test(
      err.message
    );
  }
  return false;
}

function buildAskError(err: unknown, isPt: boolean): AskErrorState {
  if (isNetworkOrOfflineError(err)) {
    return {
      kind: "offline",
      message: isPt
        ? "Sem conexão com a internet. Reconecte e toque para tentar novamente."
        : "No internet connection. Reconnect and tap retry.",
    };
  }
  return {
    kind: "server",
    message: localizeClientError(err, isPt ? "pt" : "en", {
      en: "AI tutor is temporarily unavailable.",
      pt: "O tutor de IA está temporariamente indisponível.",
    }),
  };
}

interface AskContextValue {
  askOpen: boolean;
  canAsk: boolean;
  hasUnreadBackgroundAnswer: boolean;
  pendingFocusMessageId: string | null;
  clearPendingFocusMessageId: () => void;
  openAsk: (prefill?: string | { quote?: string; draft?: string }) => void;
  closeAsk: () => void;
  toggleAsk: () => void;
  draft: string;
  setDraft: (value: string) => void;
  quotedText: string | null;
  setQuotedText: (value: string | null) => void;
  pageContext: AskPageContext;
  setPageContext: (ctx: AskPageContext | null) => void;
  clearThread: (threadKey: string, options?: { cancelInFlight?: boolean }) => void;
  messages: AskMessage[];
  loading: boolean;
  error: string | null;
  errorKind: AskErrorKind | null;
  canRetry: boolean;
  sendQuestion: (question: string) => Promise<void>;
  sendVoiceQuestion: (audioBase64Wav: string, overrideQuote?: string | null) => Promise<void>;
  retryLastQuestion: () => Promise<void>;
  askLogs: AskLogEntry[];
  activeLogEntry: AskLogEntry | null;
  hasMoreOlderLogs: boolean;
  loadingOlderLogs: boolean;
  loadOlderLogs: () => Promise<void>;
  toggleStarLog: (logId: string) => void;
  renameLog: (logId: string, newTitle: string) => void;
  deleteLog: (logId: string) => void;
  openLogEntry: (logId: string) => void;
  startNewChat: () => void;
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
      contextText: "Desk page (Graded Reading, Watch Videos, Voice Monologues, and Essays).",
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
  const {
    state,
    units,
    allItems,
    langFilter,
    weakSpots,
    aiAllowed,
    cloudUser,
    syncStatus,
    isRestoreBlocked,
    saveAskLogs,
  } = useNook();
  const { locale } = useMessages();
  const isPt = locale === "pt";
  const syncStatusRef = useRef(syncStatus);
  React.useEffect(() => {
    syncStatusRef.current = syncStatus;
  }, [syncStatus]);
  const isRestoreBlockedRef = useRef(isRestoreBlocked);
  React.useEffect(() => {
    isRestoreBlockedRef.current = isRestoreBlocked;
  }, [isRestoreBlocked]);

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
  const threadsByKeyRef = useRef<AskThreadStore>(threadsByKey);
  const [loadingByKey, setLoadingByKey] = useState<Record<string, boolean>>({});
  const [errorByKey, setErrorByKey] = useState<Record<string, AskErrorState | null>>({});
  const [lastFailedByKey, setLastFailedByKey] = useState<Record<string, FailedAskRequest | null>>({});
  const lastFailedByKeyRef = useRef<Record<string, FailedAskRequest | null>>(lastFailedByKey);
  const [activeLogIdByKey, setActiveLogIdByKey] = useState<Record<string, string>>({});
  const activeLogIdByKeyRef = useRef<Record<string, string>>(activeLogIdByKey);
  const [hasUnreadBackgroundAnswer, setHasUnreadBackgroundAnswer] = useState(false);
  const unreadBackgroundLogIdRef = useRef<string | null>(null);
  const unreadBackgroundMessageIdRef = useRef<string | null>(null);
  const [pendingFocusMessageId, setPendingFocusMessageId] = useState<string | null>(null);
  const clearPendingFocusMessageId = useCallback(() => {
    setPendingFocusMessageId(null);
  }, []);
  const askOpenRef = useRef(false);
  const [openedLogSnapshots, setOpenedLogSnapshots] = useState<Record<string, AskLogEntry>>({});
  const openedLogSnapshotByKeyRef = useRef<Record<string, AskLogEntry>>({});
  const inFlightByKeyRef = useRef<Set<string>>(new Set());
  const [draft, setDraft] = useState("");
  const [quotedText, setQuotedText] = useState<string | null>(null);
  const [quotedPath, setQuotedPath] = useState<string>(pathname);
  if (quotedPath !== pathname) {
    setQuotedPath(pathname);
    if (quotedText !== null) setQuotedText(null);
    if (openForPath !== null) setOpenForPath(null);
  }
  const threadGenRef = useRef<Record<string, number>>({});
  const cancelledThreadGenRef = useRef<Record<string, number>>({});
  const askSessionEpochRef = useRef(0);
  const deletedLogIdsRef = useRef<Set<string>>(new Set());
  const lastOpenThreadKeyRef = useRef<string | null>(null);

  // Older chats loaded on demand from Supabase (kept in memory only, never bloating localStorage)
  const [olderRemoteLogs, setOlderRemoteLogs] = useState<AskLogEntry[]>([]);
  const olderRemoteLogsRef = useRef<AskLogEntry[]>(olderRemoteLogs);
  React.useEffect(() => {
    olderRemoteLogsRef.current = olderRemoteLogs;
  }, [olderRemoteLogs]);
  const [hasMoreOlderLogs, setHasMoreOlderLogs] = useState(false);
  const [loadingOlderLogs, setLoadingOlderLogs] = useState(false);
  const loadingOlderLogsRef = useRef(false);
  const olderLogsEpochRef = useRef(0);
  const skipInitialBackfillRef = useRef(false);

  // Hydrate Ask logs from dedicated Supabase `user_ask_logs` table on sign-in,
  // when opening the Ask drawer, and when returning to the tab/PWA.
  const askLogsSyncInFlightRef = useRef(false);
  const askLogsSyncReqIdRef = useRef(0);
  const lastAskLogsSyncMsRef = useRef(0);
  const activeAskUserIdRef = useRef<string | null>(null);
  const localAskMutationEpochRef = useRef(0);
  const pendingAskWriteCountRef = useRef(0);
  const askCloudWriteChainRef = useRef<Promise<void>>(Promise.resolve());
  const preSyncUpsertedIdsRef = useRef<Set<string>>(new Set());

  const localAskLogs = useMemo(() => state.settings.askLogs ?? [], [state.settings.askLogs]);
  const askLogs = useMemo(
    () => (olderRemoteLogs.length > 0 ? mergeAskLogs(localAskLogs, olderRemoteLogs) : localAskLogs),
    [localAskLogs, olderRemoteLogs]
  );
  const askLogsRef = useRef<AskLogEntry[]>(askLogs);
  React.useEffect(() => {
    askLogsRef.current = askLogs;
  }, [askLogs]);

  const localAskLogsRef = useRef<AskLogEntry[]>(localAskLogs);
  const ownedLocalAskLogsRef = useRef<AskLogEntry[]>(localAskLogs);
  React.useEffect(() => {
    localAskLogsRef.current = localAskLogs;
    if (localAskLogs === ownedLocalAskLogsRef.current) return;
    ownedLocalAskLogsRef.current = localAskLogs;
    askSessionEpochRef.current += 1;
    deletedLogIdsRef.current.clear();
    cancelledThreadGenRef.current = {};
    preSyncUpsertedIdsRef.current.clear();
    askLogsSyncReqIdRef.current += 1;
    askLogsSyncInFlightRef.current = false;
    localAskMutationEpochRef.current += 1;
    olderLogsEpochRef.current += 1;
    loadingOlderLogsRef.current = false;
    olderRemoteLogsRef.current = [];
    lastAskLogsSyncMsRef.current = 0;
    unreadBackgroundLogIdRef.current = null;
    unreadBackgroundMessageIdRef.current = null;
    const keysToBump = new Set<string>([
      ...Object.keys(threadsByKeyRef.current),
      ...Object.keys(activeLogIdByKeyRef.current),
      ...Object.keys(openedLogSnapshotByKeyRef.current),
      ...inFlightByKeyRef.current,
    ]);
    for (const k of keysToBump) {
      threadGenRef.current[k] = (threadGenRef.current[k] ?? 0) + 1;
    }
    inFlightByKeyRef.current.clear();
    lastOpenThreadKeyRef.current = null;
    threadsByKeyRef.current = {};
    activeLogIdByKeyRef.current = {};
    openedLogSnapshotByKeyRef.current = {};
    lastFailedByKeyRef.current = {};
    let cancelled = false;
    queueMicrotask(() => {
      if (cancelled) return;
      setHasUnreadBackgroundAnswer(false);
      setPendingFocusMessageId(null);
      setThreadsByKey({});
      setActiveLogIdByKey({});
      setOpenedLogSnapshots({});
      setLastFailedByKey({});
      setErrorByKey({});
      setLoadingByKey({});
      setOlderRemoteLogs([]);
      setLoadingOlderLogs(false);
      setHasMoreOlderLogs(false);
    });
    return () => {
      cancelled = true;
    };
  }, [localAskLogs]);

  const syncAskLogsFromCloud = useCallback(
    async (userId: string, options?: { force?: boolean }) => {
      if (!isSupabaseConfigured()) return;
      const isCloudBlocked = () =>
        syncStatusRef.current === "syncing" || isRestoreBlockedRef.current;
      if (isCloudBlocked() || pendingAskWriteCountRef.current > 0) return;
      const nowMs = Date.now();
      if (askLogsSyncInFlightRef.current && !options?.force) return;
      if (!options?.force && nowMs - lastAskLogsSyncMsRef.current < 15_000) return;

      const client = createSupabaseBrowserClient();
      if (!client) return;

      const syncReqId = ++askLogsSyncReqIdRef.current;
      askLogsSyncInFlightRef.current = true;
      const pullEpoch = localAskMutationEpochRef.current;
      try {
        const res = await fetchInitialAskLogs(client, userId, LOCAL_CACHE_RECENT_ASK_LOGS);
        if (
          askLogsSyncReqIdRef.current !== syncReqId ||
          activeAskUserIdRef.current !== userId ||
          !res.tableAvailable ||
          localAskMutationEpochRef.current !== pullEpoch ||
          isCloudBlocked() ||
          pendingAskWriteCountRef.current > 0
        ) {
          return;
        }
        const currentLocal = localAskLogsRef.current;
        const allowBackfill =
          !skipInitialBackfillRef.current && !hasAskLogsSyncedForUser(userId);

        // First-time migration only: when the cloud table is empty (or contains only
        // single-row upserts sent by this session before initial sync finished), push
        // existing local logs up so unmigrated local threads are never wiped.
        // Skip backfill after a prior cloud sync for this account or right after switching accounts
        // so cross-device deletions propagate cleanly instead of being resurrected from local cache.
        const cloudOnlyHasPreSyncUpserts =
          res.logs.length === 0 ||
          (preSyncUpsertedIdsRef.current.size > 0 &&
            res.logs.every((l) => preSyncUpsertedIdsRef.current.has(l.id)));
        if (
          allowBackfill &&
          cloudOnlyHasPreSyncUpserts &&
          !res.hasMoreOlder &&
          currentLocal.length > 0
        ) {
          let didBackfill = false;
          let backfillFailed = false;
          const runBackfill = askCloudWriteChainRef.current
            .catch(() => {})
            .then(async () => {
              if (
                askLogsSyncReqIdRef.current !== syncReqId ||
                activeAskUserIdRef.current !== userId ||
                localAskMutationEpochRef.current !== pullEpoch ||
                isCloudBlocked() ||
                pendingAskWriteCountRef.current > 0
              ) {
                return;
              }
              await upsertAskLogsBatch(client, userId, currentLocal);
              didBackfill = true;
            })
            .catch((err) => {
              backfillFailed = true;
              console.error("[ask-logs] backfill failed:", err);
            });
          askCloudWriteChainRef.current = runBackfill;
          await runBackfill;
          if (
            backfillFailed ||
            !didBackfill ||
            askLogsSyncReqIdRef.current !== syncReqId ||
            activeAskUserIdRef.current !== userId ||
            localAskMutationEpochRef.current !== pullEpoch ||
            isCloudBlocked() ||
            pendingAskWriteCountRef.current > 0
          ) {
            return;
          }
          preSyncUpsertedIdsRef.current.clear();
          lastAskLogsSyncMsRef.current = Date.now();
          skipInitialBackfillRef.current = true;
          markAskLogsSyncedForUser(userId);
          setHasMoreOlderLogs(false);
          return;
        }
        preSyncUpsertedIdsRef.current.clear();
        lastAskLogsSyncMsRef.current = Date.now();
        skipInitialBackfillRef.current = true;
        markAskLogsSyncedForUser(userId);

        const remoteIds = new Set(res.logs.map((l) => l.id));
        const hasLoadedOlder = olderRemoteLogsRef.current.length > 0;
        const windowShifted =
          hasLoadedOlder && currentLocal.some((l) => !l.starred && !remoteIds.has(l.id));
        olderLogsEpochRef.current += 1;
        if (loadingOlderLogsRef.current) {
          loadingOlderLogsRef.current = false;
          setLoadingOlderLogs(false);
        }
        const nextOlder =
          res.hasMoreOlder && !windowShifted
            ? olderRemoteLogsRef.current.filter((l) => !remoteIds.has(l.id))
            : [];
        olderRemoteLogsRef.current = nextOlder;
        setOlderRemoteLogs(nextOlder);
        if (!res.hasMoreOlder) {
          setHasMoreOlderLogs(false);
        } else if (!hasLoadedOlder || windowShifted) {
          setHasMoreOlderLogs(true);
        }
        const trimmedCloud = trimAskLogsForLocalCache(res.logs);
        localAskLogsRef.current = trimmedCloud;
        ownedLocalAskLogsRef.current = trimmedCloud;
        saveAskLogs(trimmedCloud, {
          authoritativeComplete: !res.hasMoreOlder,
          authoritativeHasMoreOlder: res.hasMoreOlder,
        });
      } catch (err) {
        console.error("[ask-logs] sync failed:", err);
      } finally {
        if (askLogsSyncReqIdRef.current === syncReqId) {
          askLogsSyncInFlightRef.current = false;
        }
      }
    },
    [saveAskLogs]
  );

  React.useEffect(() => {
    const userId = cloudUser?.id ?? null;
    const prevUserId = activeAskUserIdRef.current;
    let cancelled = false;
    if (prevUserId !== userId) {
      activeAskUserIdRef.current = userId;
      askSessionEpochRef.current += 1;
      deletedLogIdsRef.current.clear();
      cancelledThreadGenRef.current = {};
      askLogsSyncReqIdRef.current += 1;
      askLogsSyncInFlightRef.current = false;
      pendingAskWriteCountRef.current = 0;
      askCloudWriteChainRef.current = Promise.resolve();
      preSyncUpsertedIdsRef.current.clear();
      lastAskLogsSyncMsRef.current = 0;
      olderLogsEpochRef.current += 1;
      loadingOlderLogsRef.current = false;
      unreadBackgroundLogIdRef.current = null;
      unreadBackgroundMessageIdRef.current = null;
      const switchedFromSignedInUser = prevUserId !== null;
      skipInitialBackfillRef.current =
        switchedFromSignedInUser || (userId !== null && hasAskLogsSyncedForUser(userId));
      if (switchedFromSignedInUser) {
        localAskLogsRef.current = [];
        askLogsRef.current = [];
      }
      const allKeys = new Set([
        ...Object.keys(threadGenRef.current),
        ...Object.keys(threadsByKeyRef.current),
        ...Object.keys(activeLogIdByKeyRef.current),
        ...Object.keys(openedLogSnapshotByKeyRef.current),
        ...inFlightByKeyRef.current,
      ]);
      for (const key of allKeys) {
        threadGenRef.current[key] = (threadGenRef.current[key] ?? 0) + 1;
      }
      inFlightByKeyRef.current.clear();
      lastOpenThreadKeyRef.current = null;
      threadsByKeyRef.current = {};
      lastFailedByKeyRef.current = {};
      activeLogIdByKeyRef.current = {};
      openedLogSnapshotByKeyRef.current = {};
      olderRemoteLogsRef.current = [];
      queueMicrotask(() => {
        if (cancelled) return;
        if (switchedFromSignedInUser) {
          const empty: AskLogEntry[] = [];
          ownedLocalAskLogsRef.current = empty;
          saveAskLogs(empty);
        }
        setHasUnreadBackgroundAnswer(false);
        setPendingFocusMessageId(null);
        setOpenForPath(null);
        setThreadsByKey({});
        setLoadingByKey({});
        setErrorByKey({});
        setLastFailedByKey({});
        setActiveLogIdByKey({});
        setOpenedLogSnapshots({});
        setDraft("");
        setQuotedText(null);
        setLoadingOlderLogs(false);
        setOlderRemoteLogs([]);
        setHasMoreOlderLogs(false);
      });
    }
    if (!userId || !isSupabaseConfigured()) {
      lastAskLogsSyncMsRef.current = 0;
      return () => {
        cancelled = true;
      };
    }

    void syncAskLogsFromCloud(userId, { force: true });

    const onVisibility = () => {
      if (document.visibilityState === "visible") {
        void syncAskLogsFromCloud(userId);
      }
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      cancelled = true;
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [cloudUser?.id, saveAskLogs, syncAskLogsFromCloud]);

  React.useEffect(() => {
    const userId = cloudUser?.id ?? null;
    if (
      !userId ||
      syncStatus !== "synced" ||
      isRestoreBlocked ||
      lastAskLogsSyncMsRef.current !== 0
    ) {
      return;
    }
    void syncAskLogsFromCloud(userId, { force: true });
  }, [cloudUser?.id, syncStatus, isRestoreBlocked, syncAskLogsFromCloud]);

  React.useEffect(() => {
    const userId = cloudUser?.id ?? null;
    if (!userId || !openForPath) return;
    void syncAskLogsFromCloud(userId);
  }, [cloudUser?.id, openForPath, syncAskLogsFromCloud]);

  const loadOlderLogs = useCallback(async () => {
    const userId = cloudUser?.id;
    if (
      !userId ||
      !isSupabaseConfigured() ||
      loadingOlderLogsRef.current ||
      !hasMoreOlderLogs ||
      isRestoreBlockedRef.current
    ) {
      return;
    }
    const client = createSupabaseBrowserClient();
    if (!client) return;

    const unstarred = askLogsRef.current.filter((l) => !l.starred);
    let oldestUpdatedAt: string | null = null;
    let oldestId: string | undefined;
    for (const entry of unstarred) {
      if (
        oldestUpdatedAt === null ||
        entry.updatedAt < oldestUpdatedAt ||
        (entry.updatedAt === oldestUpdatedAt && (oldestId === undefined || entry.id < oldestId))
      ) {
        oldestUpdatedAt = entry.updatedAt;
        oldestId = entry.id;
      }
    }
    const epoch = ++olderLogsEpochRef.current;
    loadingOlderLogsRef.current = true;
    setLoadingOlderLogs(true);
    try {
      if (!oldestUpdatedAt) {
        const res = await fetchInitialAskLogs(client, userId, LOCAL_CACHE_RECENT_ASK_LOGS);
        if (activeAskUserIdRef.current !== userId || olderLogsEpochRef.current !== epoch) return;
        const existingIds = new Set(askLogsRef.current.map((l) => l.id));
        const unstarredFetched = res.logs.filter((l) => !l.starred && !existingIds.has(l.id));
        if (unstarredFetched.length > 0) {
          const nextOlder = mergeAskLogs(olderRemoteLogsRef.current, unstarredFetched);
          olderRemoteLogsRef.current = nextOlder;
          setOlderRemoteLogs(nextOlder);
        }
        setHasMoreOlderLogs(res.hasMoreOlder);
        return;
      }

      const res = await fetchOlderAskLogs(
        client,
        userId,
        oldestUpdatedAt,
        LOCAL_CACHE_RECENT_ASK_LOGS,
        oldestId
      );
      if (activeAskUserIdRef.current !== userId || olderLogsEpochRef.current !== epoch) return;
      if (res.logs.length > 0) {
        const nextOlder = mergeAskLogs(olderRemoteLogsRef.current, res.logs);
        olderRemoteLogsRef.current = nextOlder;
        setOlderRemoteLogs(nextOlder);
      }
      setHasMoreOlderLogs(res.hasMoreOlder);
    } catch (err) {
      console.error("[ask-logs] load older failed:", err);
    } finally {
      if (activeAskUserIdRef.current === userId && olderLogsEpochRef.current === epoch) {
        loadingOlderLogsRef.current = false;
        setLoadingOlderLogs(false);
      }
    }
  }, [cloudUser?.id, hasMoreOlderLogs]);

  const activeLogId = activeLogIdByKey[activeThreadKey] ?? null;
  const activeLogEntry = useMemo(() => {
    if (!activeLogId) return null;
    const found = askLogs.find((l) => l.id === activeLogId);
    if (found) return found;
    const snap = openedLogSnapshots[activeThreadKey];
    return snap && snap.id === activeLogId ? snap : null;
  }, [activeLogId, activeThreadKey, askLogs, openedLogSnapshots]);

  const askOpen = aiAllowed && openForPath === pathname;
  const messages = threadsByKey[activeThreadKey] ?? EMPTY_MESSAGES;
  const loading = Boolean(loadingByKey[activeThreadKey]);
  const activeError = errorByKey[activeThreadKey] ?? null;
  const error = activeError?.message ?? null;
  const errorKind = activeError?.kind ?? null;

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

  const clearThread = useCallback(
    (threadKey: string, options?: { cancelInFlight?: boolean }) => {
      const nextGen = (threadGenRef.current[threadKey] ?? 0) + 1;
      threadGenRef.current[threadKey] = nextGen;
      if (options?.cancelInFlight) {
        cancelledThreadGenRef.current[threadKey] = nextGen;
      }
      inFlightByKeyRef.current.delete(threadKey);
      const nextThreads = clearThreadFromStore(threadsByKeyRef.current, threadKey);
      threadsByKeyRef.current = nextThreads;
      setThreadsByKey(nextThreads);
      if (threadKey in activeLogIdByKeyRef.current) {
        const nextIds = { ...activeLogIdByKeyRef.current };
        delete nextIds[threadKey];
        activeLogIdByKeyRef.current = nextIds;
        setActiveLogIdByKey(nextIds);
      }
      if (threadKey in openedLogSnapshotByKeyRef.current) {
        const nextSnapshots = { ...openedLogSnapshotByKeyRef.current };
        delete nextSnapshots[threadKey];
        openedLogSnapshotByKeyRef.current = nextSnapshots;
        setOpenedLogSnapshots(nextSnapshots);
      }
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
      if (threadKey in lastFailedByKeyRef.current) {
        const nextFailed = { ...lastFailedByKeyRef.current };
        delete nextFailed[threadKey];
        lastFailedByKeyRef.current = nextFailed;
        setLastFailedByKey(nextFailed);
      }
    },
    []
  );

  const commitAskLogs = useCallback(
    (
      nextLogs: AskLogEntry[],
      options?: { deletedIds?: string[]; updatedEntries?: AskLogEntry[] }
    ) => {
      olderLogsEpochRef.current += 1;
      if (loadingOlderLogsRef.current) {
        loadingOlderLogsRef.current = false;
        setLoadingOlderLogs(false);
      }
      const trimmed = trimAskLogsForLocalCache(nextLogs);
      const trimmedIds = new Set(trimmed.map((l) => l.id));
      const evicted = nextLogs.filter((l) => !trimmedIds.has(l.id));
      askLogsRef.current = nextLogs;
      localAskLogsRef.current = trimmed;
      if (evicted.length > 0) {
        if (olderRemoteLogsRef.current.length > 0) {
          const nextIds = new Set(nextLogs.map((l) => l.id));
          const mergedOlder = mergeAskLogs(
            evicted,
            olderRemoteLogsRef.current.filter((l) => !trimmedIds.has(l.id) && nextIds.has(l.id))
          );
          olderRemoteLogsRef.current = mergedOlder;
          setOlderRemoteLogs(mergedOlder);
        } else if (
          activeAskUserIdRef.current &&
          isSupabaseConfigured() &&
          !isRestoreBlockedRef.current
        ) {
          setHasMoreOlderLogs(true);
        } else {
          olderRemoteLogsRef.current = evicted;
          setOlderRemoteLogs(evicted);
        }
      } else if (olderRemoteLogsRef.current.length > 0) {
        const nextIds = new Set(nextLogs.map((l) => l.id));
        const nextOlder = olderRemoteLogsRef.current.filter(
          (l) => !trimmedIds.has(l.id) && nextIds.has(l.id)
        );
        olderRemoteLogsRef.current = nextOlder;
        setOlderRemoteLogs(nextOlder);
      }
      localAskMutationEpochRef.current += 1;
      ownedLocalAskLogsRef.current = trimmed;
      saveAskLogs(trimmed, options);
    },
    [saveAskLogs]
  );

  const trackAskCloudWrite = useCallback(
    (userId: string, label: string, writeFn: () => Promise<void>) => {
      pendingAskWriteCountRef.current += 1;
      let writeSucceeded = false;
      const run = askCloudWriteChainRef.current
        .catch(() => {})
        .then(async () => {
          if (activeAskUserIdRef.current !== userId || isRestoreBlockedRef.current) {
            return;
          }
          await writeFn();
          writeSucceeded = true;
        })
        .catch((err) => {
          console.error(`[ask-logs] ${label} failed:`, err);
        })
        .finally(() => {
          if (activeAskUserIdRef.current === userId) {
            pendingAskWriteCountRef.current = Math.max(0, pendingAskWriteCountRef.current - 1);
            localAskMutationEpochRef.current += 1;
            if (writeSucceeded) {
              if (lastAskLogsSyncMsRef.current > 0) {
                lastAskLogsSyncMsRef.current = Date.now();
              } else if (
                pendingAskWriteCountRef.current === 0 &&
                syncStatusRef.current === "synced" &&
                !isRestoreBlockedRef.current
              ) {
                void syncAskLogsFromCloud(userId, { force: true });
              }
            }
          }
        });
      askCloudWriteChainRef.current = run;
    },
    [syncAskLogsFromCloud]
  );

  const persistThreadToLog = useCallback(
    (
      requestKey: string,
      nextMessages: AskMessage[],
      meta: {
        language: Language | "ALL";
        contextLabel: string;
        overrideLogId?: string;
        skipActiveThreadBind?: boolean;
      }
    ): string | null => {
      const cleanMessages = nextMessages
        .filter((m) => !m.transcribing && m.text.trim().length > 0)
        .map((m) => ({ id: m.id, role: m.role, text: m.text }));
      const firstUser = cleanMessages.find((m) => m.role === "user");
      const hasAssistant = cleanMessages.some((m) => m.role === "assistant");
      if (!firstUser || !hasAssistant) return null;

      const existingId = meta.overrideLogId ?? activeLogIdByKeyRef.current[requestKey];
      const logId =
        existingId ?? `ask-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      if (!existingId && !meta.skipActiveThreadBind) {
        activeLogIdByKeyRef.current = { ...activeLogIdByKeyRef.current, [requestKey]: logId };
        setActiveLogIdByKey(activeLogIdByKeyRef.current);
      }
      const snapshot = openedLogSnapshotByKeyRef.current[requestKey];
      const baseLogs =
        existingId &&
        !askLogsRef.current.some((l) => l.id === existingId) &&
        snapshot?.id === existingId
          ? [...askLogsRef.current, snapshot]
          : askLogsRef.current;
      const nextLogs = upsertAskLogEntry(baseLogs, {
        id: logId,
        threadKey: requestKey,
        title: deriveAskLogTitle(firstUser.text, meta.contextLabel, locale),
        language: meta.language,
        contextLabel: meta.contextLabel,
        messages: cleanMessages,
      });
      commitAskLogs(nextLogs);

      const savedEntry = nextLogs.find((l) => l.id === logId);
      if (savedEntry && openedLogSnapshotByKeyRef.current[requestKey]?.id === logId) {
        const nextSnaps = {
          ...openedLogSnapshotByKeyRef.current,
          [requestKey]: savedEntry,
        };
        openedLogSnapshotByKeyRef.current = nextSnaps;
        setOpenedLogSnapshots(nextSnaps);
      }
      const userId = cloudUser?.id;
      if (savedEntry && userId && isSupabaseConfigured() && !isRestoreBlockedRef.current) {
        const client = createSupabaseBrowserClient();
        if (client) {
          if (
            lastAskLogsSyncMsRef.current === 0 &&
            !skipInitialBackfillRef.current &&
            !hasAskLogsSyncedForUser(userId)
          ) {
            preSyncUpsertedIdsRef.current.add(savedEntry.id);
          }
          trackAskCloudWrite(userId, "upsert", () => upsertAskLogRow(client, userId, savedEntry));
        }
      }
      return logId;
    },
    [cloudUser?.id, commitAskLogs, locale, trackAskCloudWrite]
  );

  const toggleStarLog = useCallback(
    (logId: string) => {
      const snapshotFallback = !askLogsRef.current.some((l) => l.id === logId)
        ? Object.values(openedLogSnapshotByKeyRef.current).find((s) => s.id === logId)
        : undefined;
      const baseLogs = snapshotFallback
        ? [...askLogsRef.current, snapshotFallback]
        : askLogsRef.current;
      const nextLogs = toggleAskLogStar(baseLogs, logId);
      const updated = nextLogs.find((l) => l.id === logId);
      commitAskLogs(nextLogs, updated ? { updatedEntries: [updated] } : undefined);
      if (updated) {
        let snapsChanged = false;
        const nextSnaps = { ...openedLogSnapshotByKeyRef.current };
        for (const [k, snap] of Object.entries(nextSnaps)) {
          if (snap.id === logId) {
            nextSnaps[k] = updated;
            snapsChanged = true;
          }
        }
        if (snapsChanged) {
          openedLogSnapshotByKeyRef.current = nextSnaps;
          setOpenedLogSnapshots(nextSnaps);
        }
      }

      const userId = cloudUser?.id;
      if (updated && userId && isSupabaseConfigured() && !isRestoreBlockedRef.current) {
        const client = createSupabaseBrowserClient();
        if (client) {
          if (
            lastAskLogsSyncMsRef.current === 0 &&
            !skipInitialBackfillRef.current &&
            !hasAskLogsSyncedForUser(userId)
          ) {
            preSyncUpsertedIdsRef.current.add(updated.id);
          }
          trackAskCloudWrite(userId, "star sync", () => upsertAskLogRow(client, userId, updated));
        }
      }
    },
    [cloudUser?.id, commitAskLogs, trackAskCloudWrite]
  );

  const renameLog = useCallback(
    (logId: string, newTitle: string) => {
      const snapshotFallback = !askLogsRef.current.some((l) => l.id === logId)
        ? Object.values(openedLogSnapshotByKeyRef.current).find((s) => s.id === logId)
        : undefined;
      const baseLogs = snapshotFallback
        ? [...askLogsRef.current, snapshotFallback]
        : askLogsRef.current;
      const nextLogs = renameAskLogEntry(baseLogs, logId, newTitle);
      if (nextLogs === baseLogs) return;
      const updated = nextLogs.find((l) => l.id === logId);
      commitAskLogs(nextLogs, updated ? { updatedEntries: [updated] } : undefined);
      if (updated) {
        let snapsChanged = false;
        const nextSnaps = { ...openedLogSnapshotByKeyRef.current };
        for (const [k, snap] of Object.entries(nextSnaps)) {
          if (snap.id === logId) {
            nextSnaps[k] = updated;
            snapsChanged = true;
          }
        }
        if (snapsChanged) {
          openedLogSnapshotByKeyRef.current = nextSnaps;
          setOpenedLogSnapshots(nextSnaps);
        }
      }

      const userId = cloudUser?.id;
      if (updated && userId && isSupabaseConfigured() && !isRestoreBlockedRef.current) {
        const client = createSupabaseBrowserClient();
        if (client) {
          if (
            lastAskLogsSyncMsRef.current === 0 &&
            !skipInitialBackfillRef.current &&
            !hasAskLogsSyncedForUser(userId)
          ) {
            preSyncUpsertedIdsRef.current.add(updated.id);
          }
          trackAskCloudWrite(userId, "rename sync", () => upsertAskLogRow(client, userId, updated));
        }
      }
    },
    [cloudUser?.id, commitAskLogs, trackAskCloudWrite]
  );

  const deleteLog = useCallback(
    (logId: string) => {
      deletedLogIdsRef.current.add(logId);
      if (unreadBackgroundLogIdRef.current === logId) {
        unreadBackgroundLogIdRef.current = null;
        unreadBackgroundMessageIdRef.current = null;
        setHasUnreadBackgroundAnswer(false);
      }
      const nextLogs = deleteAskLogEntry(askLogsRef.current, logId);
      commitAskLogs(nextLogs, { deletedIds: [logId] });

      const userId = cloudUser?.id;
      if (userId && isSupabaseConfigured() && !isRestoreBlockedRef.current) {
        const client = createSupabaseBrowserClient();
        if (client) {
          trackAskCloudWrite(userId, "delete sync", () => deleteAskLogRow(client, userId, logId));
        }
      }
      for (const [key, mappedLogId] of Object.entries(activeLogIdByKeyRef.current)) {
        if (mappedLogId === logId) {
          clearThread(key, { cancelInFlight: true });
        }
      }
      let snapsChanged = false;
      const nextSnaps = { ...openedLogSnapshotByKeyRef.current };
      for (const [key, snap] of Object.entries(nextSnaps)) {
        if (snap.id === logId) {
          delete nextSnaps[key];
          snapsChanged = true;
        }
      }
      if (snapsChanged) {
        openedLogSnapshotByKeyRef.current = nextSnaps;
        setOpenedLogSnapshots(nextSnaps);
      }
    },
    [clearThread, cloudUser?.id, commitAskLogs, trackAskCloudWrite]
  );

  const openLogEntry = useCallback(
    (logId: string) => {
      const entry = askLogsRef.current.find((l) => l.id === logId);
      if (!entry) return;
      setQuotedText(null);
      threadGenRef.current[activeThreadKey] = (threadGenRef.current[activeThreadKey] ?? 0) + 1;
      inFlightByKeyRef.current.delete(activeThreadKey);
      const nextThreads = {
        ...threadsByKeyRef.current,
        [activeThreadKey]: entry.messages.map((m) => ({ ...m })),
      };
      threadsByKeyRef.current = nextThreads;
      setThreadsByKey(nextThreads);
      activeLogIdByKeyRef.current = { ...activeLogIdByKeyRef.current, [activeThreadKey]: entry.id };
      setActiveLogIdByKey(activeLogIdByKeyRef.current);
      const nextSnaps = {
        ...openedLogSnapshotByKeyRef.current,
        [activeThreadKey]: entry,
      };
      openedLogSnapshotByKeyRef.current = nextSnaps;
      setOpenedLogSnapshots(nextSnaps);
      setErrorByKey((prev) => ({ ...prev, [activeThreadKey]: null }));
      setLoadingByKey((prev) => {
        if (!prev[activeThreadKey]) return prev;
        const next = { ...prev };
        delete next[activeThreadKey];
        return next;
      });
      if (activeThreadKey in lastFailedByKeyRef.current) {
        const nextFailed = { ...lastFailedByKeyRef.current };
        delete nextFailed[activeThreadKey];
        lastFailedByKeyRef.current = nextFailed;
        setLastFailedByKey(nextFailed);
      }
    },
    [activeThreadKey]
  );

  const startNewChat = useCallback(() => {
    setQuotedText(null);
    clearThread(activeThreadKey, { cancelInFlight: true });
  }, [activeThreadKey, clearThread]);

  const openAsk = useCallback(
    (prefill?: string | { quote?: string; draft?: string }) => {
      if (!aiAllowed) return;
      setErrorByKey((prev) => {
        if (!prev[activeThreadKey] || lastFailedByKeyRef.current[activeThreadKey]) return prev;
        return { ...prev, [activeThreadKey]: null };
      });
      const unreadLogId = unreadBackgroundLogIdRef.current;
      const unreadMessageId = unreadBackgroundMessageIdRef.current;
      unreadBackgroundLogIdRef.current = null;
      unreadBackgroundMessageIdRef.current = null;
      setHasUnreadBackgroundAnswer(false);

      const hasPrefill =
        (typeof prefill === "string" && prefill.trim().length > 0) ||
        Boolean(
          prefill &&
            typeof prefill === "object" &&
            ((typeof prefill.quote === "string" && prefill.quote.trim().length > 0) ||
              (typeof prefill.draft === "string" && prefill.draft.trim().length > 0))
        );

      if (typeof prefill === "string" && prefill.trim()) {
        setPendingFocusMessageId(null);
        setDraft(prefill.trim().slice(0, AI_INPUT_LIMITS.askQuestionChars));
      } else if (prefill && typeof prefill === "object") {
        setPendingFocusMessageId(null);
        if (typeof prefill.quote === "string" && prefill.quote.trim()) {
          setQuotedText(prefill.quote.trim().slice(0, 420));
          setDraft(
            typeof prefill.draft === "string"
              ? prefill.draft.trim().slice(0, AI_INPUT_LIMITS.askQuestionChars)
              : ""
          );
        } else if (typeof prefill.draft === "string" && prefill.draft.trim()) {
          setDraft(prefill.draft.trim().slice(0, AI_INPUT_LIMITS.askQuestionChars));
        }
      } else if (
        !hasPrefill &&
        unreadLogId &&
        askLogsRef.current.some((l) => l.id === unreadLogId)
      ) {
        openLogEntry(unreadLogId);
        setPendingFocusMessageId(unreadMessageId);
      } else {
        setPendingFocusMessageId(null);
      }
      setOpenForPath(pathname);
    },
    [activeThreadKey, aiAllowed, openLogEntry, pathname]
  );

  const closeAsk = useCallback(() => {
    setQuotedText(null);
    setPendingFocusMessageId(null);
    lastOpenThreadKeyRef.current = null;
    if (!inFlightByKeyRef.current.has(activeThreadKey)) {
      clearThread(activeThreadKey);
    }
    setOpenForPath(null);
  }, [activeThreadKey, clearThread]);

  React.useEffect(() => {
    askOpenRef.current = askOpen;
    if (askOpen) {
      lastOpenThreadKeyRef.current = activeThreadKey;
      return;
    }
    const staleKey = lastOpenThreadKeyRef.current;
    if (!staleKey) return;
    lastOpenThreadKeyRef.current = null;
    if (inFlightByKeyRef.current.has(staleKey)) return;
    threadGenRef.current[staleKey] = (threadGenRef.current[staleKey] ?? 0) + 1;
    inFlightByKeyRef.current.delete(staleKey);
    queueMicrotask(() => {
      if (lastOpenThreadKeyRef.current !== staleKey && !inFlightByKeyRef.current.has(staleKey)) {
        clearThread(staleKey);
      }
    });
  }, [askOpen, activeThreadKey, clearThread]);

  const toggleAsk = useCallback(() => {
    if (!aiAllowed) return;
    if (openForPath === pathname) {
      closeAsk();
      return;
    }
    openAsk();
  }, [aiAllowed, closeAsk, openAsk, openForPath, pathname]);

  const resolveAskRequestContext = useCallback(
    (requestKey: string) => {
      const mappedLogId = activeLogIdByKeyRef.current[requestKey];
      const snapshot = openedLogSnapshotByKeyRef.current[requestKey];
      const activeLog = mappedLogId
        ? askLogsRef.current.find((l) => l.id === mappedLogId) ??
          (snapshot?.id === mappedLogId ? snapshot : undefined)
        : undefined;
      const isCrossOriginHistory = Boolean(activeLog && activeLog.threadKey !== requestKey);
      const effectiveLang: Language | "ALL" = isCrossOriginHistory
        ? activeLog!.language
        : (pageContext.language ?? langFilter);
      const unitById = new Map(units.map((u) => [u.id, u]));
      const weakList = summarizeWeakSpotLabels(
        weakSpots.filter((w) => effectiveLang === "ALL" || w.item.language === effectiveLang),
        unitById,
        6,
        allItems
      );
      const unlockedBoundary =
        effectiveLang === "ALL"
          ? `${summarizeUnlockedCurriculum(units, state.unitStates, "JP")}, ${summarizeUnlockedCurriculum(units, state.unitStates, "FR")}`
          : summarizeUnlockedCurriculum(units, state.unitStates, effectiveLang);
      const baseContext = isCrossOriginHistory
        ? activeLog!.contextLabel || activeLog!.title || "Previous conversation"
        : pageContext.contextText || pageContext.label || "General study";
      const defaultHint = isCrossOriginHistory ? undefined : pageContext.defaultHint;
      const source = isCrossOriginHistory ? activeLog!.threadKey : requestKey;
      const contextLabel = isCrossOriginHistory ? activeLog!.contextLabel : pageContext.label;
      return {
        effectiveLang,
        weakList,
        unlockedBoundary,
        baseContext,
        defaultHint,
        source,
        contextLabel,
      };
    },
    [allItems, langFilter, pageContext, state.unitStates, units, weakSpots]
  );

  const sendQuestion = useCallback(
    async (rawQuestion: string) => {
      const trimmed = rawQuestion.trim();
      const activeQuote = quotedText?.trim() || null;
      const requestKey = activeThreadKey;
      if ((!trimmed && !activeQuote) || inFlightByKeyRef.current.has(requestKey) || !aiAllowed) {
        return;
      }

      const requestGen = threadGenRef.current[requestKey] ?? 0;
      const capturedEpoch = askSessionEpochRef.current;
      const capturedUserId = activeAskUserIdRef.current;
      const capturedLogId = activeLogIdByKeyRef.current[requestKey];
      inFlightByKeyRef.current.add(requestKey);
      const priorFailed = lastFailedByKeyRef.current[requestKey];
      const baseStore =
        priorFailed?.kind === "text"
          ? removeMessageFromThread(threadsByKeyRef.current, requestKey, priorFailed.userMsg.id)
          : threadsByKeyRef.current;
      const currentMessages = baseStore[requestKey] ?? EMPTY_MESSAGES;
      const historyPayload = currentMessages
        .filter((m) => !m.transcribing)
        .slice(-14)
        .map((m) => ({
          role: m.role,
          text: m.text,
        }));
      const displayText = activeQuote
        ? trimmed
          ? `> ${activeQuote}\n\n${trimmed}`
          : `> ${activeQuote}`
        : trimmed;
      const promptQuestion = trimmed
        ? trimmed
        : activeQuote
          ? isPt
            ? "Explique brevemente este trecho."
            : "Briefly explain this excerpt."
          : "";
      const userMsg: AskMessage = {
        id: `u-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        role: "user",
        text: displayText,
      };

      if (activeQuote) {
        setQuotedText(null);
      }
      setErrorByKey((prev) => ({ ...prev, [requestKey]: null }));
      lastFailedByKeyRef.current = { ...lastFailedByKeyRef.current, [requestKey]: null };
      setLastFailedByKey(lastFailedByKeyRef.current);
      threadsByKeyRef.current = appendMessageToThread(baseStore, requestKey, userMsg);
      setThreadsByKey(threadsByKeyRef.current);
      setLoadingByKey((prev) => ({ ...prev, [requestKey]: true }));

      try {
        const {
          effectiveLang,
          weakList,
          unlockedBoundary,
          baseContext,
          defaultHint,
          source,
          contextLabel,
        } = resolveAskRequestContext(requestKey);
        const requestContext = activeQuote
          ? `Quoted excerpt: "${activeQuote}"\n${baseContext}`
          : baseContext;

        if (typeof navigator !== "undefined" && !navigator.onLine) {
          throw new TypeError("offline");
        }

        const res = await fetch("/api/ai/ask", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            language: effectiveLang,
            cardContext: requestContext.slice(0, 7800),
            question: promptQuestion.slice(0, AI_INPUT_LIMITS.askQuestionChars),
            history: historyPayload
              .filter((m) => m.text.trim().length > 0)
              .map((m) => ({ role: m.role, text: m.text.slice(0, 3900) })),
            weakSpots: weakList.map((w) => w.slice(0, 120)).slice(0, 15),
            defaultHint: defaultHint?.slice(0, 950),
            unlockedBoundary: unlockedBoundary.slice(0, 950),
            source: source.slice(0, 200),
            uiLocale: locale,
          }),
        });
        const data = (await res.json().catch(() => ({}))) as { answer?: string; error?: string };
        const isInvalidated =
          askSessionEpochRef.current !== capturedEpoch ||
          activeAskUserIdRef.current !== capturedUserId ||
          (cancelledThreadGenRef.current[requestKey] ?? 0) > requestGen ||
          Boolean(capturedLogId && deletedLogIdsRef.current.has(capturedLogId));
        if (isInvalidated) return;
        const stillActive = (threadGenRef.current[requestKey] ?? 0) === requestGen;
        if (!res.ok) {
          if (!stillActive) return;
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
        const nextThreadMessages = [...currentMessages, userMsg, assistantMsg];
        if (stillActive) {
          const nextThreads = appendMessageToThread(
            threadsByKeyRef.current,
            requestKey,
            assistantMsg
          );
          threadsByKeyRef.current = nextThreads;
          setThreadsByKey(nextThreads);
          const savedId = persistThreadToLog(requestKey, nextThreadMessages, {
            language: effectiveLang,
            contextLabel,
          });
          if (savedId && !askOpenRef.current) {
            unreadBackgroundLogIdRef.current = savedId;
            unreadBackgroundMessageIdRef.current = userMsg.id;
            setHasUnreadBackgroundAnswer(true);
          }
        } else {
          const savedId = persistThreadToLog(requestKey, nextThreadMessages, {
            language: effectiveLang,
            contextLabel,
            overrideLogId: capturedLogId,
            skipActiveThreadBind: true,
          });
          if (savedId && !askOpenRef.current) {
            unreadBackgroundLogIdRef.current = savedId;
            unreadBackgroundMessageIdRef.current = userMsg.id;
            setHasUnreadBackgroundAnswer(true);
          }
        }
      } catch (err) {
        if (
          askSessionEpochRef.current !== capturedEpoch ||
          activeAskUserIdRef.current !== capturedUserId ||
          (threadGenRef.current[requestKey] ?? 0) !== requestGen
        ) {
          return;
        }
        lastFailedByKeyRef.current = {
          ...lastFailedByKeyRef.current,
          [requestKey]: {
            kind: "text",
            promptQuestion,
            activeQuote,
            userMsg,
            baseMessages: currentMessages,
          },
        };
        setLastFailedByKey(lastFailedByKeyRef.current);
        setErrorByKey((prev) => ({
          ...prev,
          [requestKey]: buildAskError(err, isPt),
        }));
      } finally {
        if (
          askSessionEpochRef.current === capturedEpoch &&
          (threadGenRef.current[requestKey] ?? 0) === requestGen
        ) {
          inFlightByKeyRef.current.delete(requestKey);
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
      locale,
      persistThreadToLog,
      quotedText,
      resolveAskRequestContext,
    ]
  );

  const sendVoiceQuestion = useCallback(
    async (
      audioBase64Wav: string,
      overrideQuote?: string | null,
      overrideThreadKey?: string
    ) => {
      const requestKey = overrideThreadKey ?? activeThreadKey;
      if (!audioBase64Wav || inFlightByKeyRef.current.has(requestKey) || !aiAllowed) return;

      const activeQuote =
        overrideQuote !== undefined ? overrideQuote?.trim() || null : quotedText?.trim() || null;
      if (overrideQuote === undefined && activeQuote) {
        setQuotedText(null);
      }

      const requestGen = threadGenRef.current[requestKey] ?? 0;
      const capturedEpoch = askSessionEpochRef.current;
      const capturedUserId = activeAskUserIdRef.current;
      const capturedLogId = activeLogIdByKeyRef.current[requestKey];
      inFlightByKeyRef.current.add(requestKey);
      const priorFailed = lastFailedByKeyRef.current[requestKey];
      const baseStore =
        priorFailed?.kind === "text"
          ? removeMessageFromThread(threadsByKeyRef.current, requestKey, priorFailed.userMsg.id)
          : threadsByKeyRef.current;
      const currentMessages = baseStore[requestKey] ?? EMPTY_MESSAGES;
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
        text: isPt ? "Transcrevendo áudio..." : "Transcribing voice...",
        transcribing: true,
      };

      setErrorByKey((prev) => ({ ...prev, [requestKey]: null }));
      lastFailedByKeyRef.current = { ...lastFailedByKeyRef.current, [requestKey]: null };
      setLastFailedByKey(lastFailedByKeyRef.current);
      threadsByKeyRef.current = appendMessageToThread(baseStore, requestKey, placeholderMsg);
      setThreadsByKey(threadsByKeyRef.current);
      setLoadingByKey((prev) => ({ ...prev, [requestKey]: true }));

      try {
        const {
          effectiveLang,
          weakList,
          unlockedBoundary,
          baseContext,
          defaultHint,
          source,
          contextLabel,
        } = resolveAskRequestContext(requestKey);
        const voiceContext = activeQuote
          ? `Quoted excerpt: "${activeQuote}"\n${baseContext}`
          : baseContext;

        if (typeof navigator !== "undefined" && !navigator.onLine) {
          throw new TypeError("offline");
        }

        const res = await fetch("/api/ai/ask", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            language: effectiveLang,
            cardContext: voiceContext.slice(0, 7800),
            question: "",
            audioBase64Wav,
            history: historyPayload
              .filter((m) => m.text.trim().length > 0)
              .map((m) => ({ role: m.role, text: m.text.slice(0, 3900) })),
            weakSpots: weakList.map((w) => w.slice(0, 120)).slice(0, 15),
            defaultHint: defaultHint?.slice(0, 950),
            unlockedBoundary: unlockedBoundary.slice(0, 950),
            source: source.slice(0, 200),
            uiLocale: locale,
          }),
        });
        const data = (await res.json().catch(() => ({}))) as {
          transcript?: string;
          answer?: string;
          error?: string;
        };
        const isInvalidated =
          askSessionEpochRef.current !== capturedEpoch ||
          activeAskUserIdRef.current !== capturedUserId ||
          (cancelledThreadGenRef.current[requestKey] ?? 0) > requestGen ||
          Boolean(capturedLogId && deletedLogIdsRef.current.has(capturedLogId));
        if (isInvalidated) return;
        const stillActive = (threadGenRef.current[requestKey] ?? 0) === requestGen;
        if (!res.ok) {
          if (!stillActive) return;
          throw new Error(
            data.error ??
              (isPt
                ? "O tutor de IA está temporariamente indisponível. Tente novamente em instantes."
                : "AI tutor is temporarily unavailable. Please try again in a moment.")
          );
        }

        const resolvedTranscript =
          data.transcript?.trim() || (isPt ? "Pergunta por voz" : "Voice question");
        const displayTranscript = activeQuote
          ? `> ${activeQuote}\n\n${resolvedTranscript}`
          : resolvedTranscript;
        const assistantMsg: AskMessage = {
          id: `a-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          role: "assistant",
          text:
            data.answer?.trim() ||
            (isPt
              ? "Não consegui formular uma resposta agora. Tente perguntar de outro jeito."
              : "I couldn’t put together a reply just now. Try asking another way."),
        };

        const resolvedUserMsg: AskMessage = {
          id: placeholderId,
          role: "user",
          text: displayTranscript,
          transcribing: false,
        };
        const nextThreadMessages = [...currentMessages, resolvedUserMsg, assistantMsg];

        if (stillActive) {
          const withTranscript = updateMessageInThread(
            threadsByKeyRef.current,
            requestKey,
            placeholderId,
            {
              text: displayTranscript,
              transcribing: false,
            }
          );
          const nextThreads = appendMessageToThread(withTranscript, requestKey, assistantMsg);
          threadsByKeyRef.current = nextThreads;
          setThreadsByKey(nextThreads);
          const savedId = persistThreadToLog(requestKey, nextThreadMessages, {
            language: effectiveLang,
            contextLabel,
          });
          if (savedId && !askOpenRef.current) {
            unreadBackgroundLogIdRef.current = savedId;
            unreadBackgroundMessageIdRef.current = resolvedUserMsg.id;
            setHasUnreadBackgroundAnswer(true);
          }
        } else {
          const savedId = persistThreadToLog(requestKey, nextThreadMessages, {
            language: effectiveLang,
            contextLabel,
            overrideLogId: capturedLogId,
            skipActiveThreadBind: true,
          });
          if (savedId && !askOpenRef.current) {
            unreadBackgroundLogIdRef.current = savedId;
            unreadBackgroundMessageIdRef.current = resolvedUserMsg.id;
            setHasUnreadBackgroundAnswer(true);
          }
        }
      } catch (err) {
        if (
          askSessionEpochRef.current !== capturedEpoch ||
          activeAskUserIdRef.current !== capturedUserId ||
          (threadGenRef.current[requestKey] ?? 0) !== requestGen
        ) {
          return;
        }
        const nextThreads = removeMessageFromThread(
          threadsByKeyRef.current,
          requestKey,
          placeholderId
        );
        threadsByKeyRef.current = nextThreads;
        setThreadsByKey(nextThreads);
        lastFailedByKeyRef.current = {
          ...lastFailedByKeyRef.current,
          [requestKey]: {
            kind: "voice",
            audioBase64Wav,
            activeQuote,
          },
        };
        setLastFailedByKey(lastFailedByKeyRef.current);
        setErrorByKey((prev) => ({
          ...prev,
          [requestKey]: buildAskError(err, isPt),
        }));
      } finally {
        if (
          askSessionEpochRef.current === capturedEpoch &&
          (threadGenRef.current[requestKey] ?? 0) === requestGen
        ) {
          inFlightByKeyRef.current.delete(requestKey);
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
      locale,
      persistThreadToLog,
      quotedText,
      resolveAskRequestContext,
    ]
  );

  const retryLastQuestion = useCallback(async () => {
    const requestKey = activeThreadKey;
    const failed = lastFailedByKeyRef.current[requestKey] ?? lastFailedByKey[requestKey];
    if (!failed || inFlightByKeyRef.current.has(requestKey) || !aiAllowed) return;

    if (typeof navigator !== "undefined" && !navigator.onLine) {
      const offlineErr = buildAskError(new TypeError("offline"), isPt);
      setErrorByKey((prev) => {
        const cur = prev[requestKey];
        if (cur && cur.kind === offlineErr.kind && cur.message === offlineErr.message) {
          return prev;
        }
        return { ...prev, [requestKey]: offlineErr };
      });
      return;
    }

    const requestGen = threadGenRef.current[requestKey] ?? 0;
    const capturedEpoch = askSessionEpochRef.current;
    const capturedUserId = activeAskUserIdRef.current;
    const capturedLogId = activeLogIdByKeyRef.current[requestKey];
    inFlightByKeyRef.current.add(requestKey);
    setLoadingByKey((prev) => ({ ...prev, [requestKey]: true }));
    let delegatedToVoice = false;

    try {
      const reachable = await probeAskConnectivity();
      const isProbeInvalidated =
        askSessionEpochRef.current !== capturedEpoch ||
        activeAskUserIdRef.current !== capturedUserId ||
        (cancelledThreadGenRef.current[requestKey] ?? 0) > requestGen ||
        Boolean(capturedLogId && deletedLogIdsRef.current.has(capturedLogId)) ||
        (threadGenRef.current[requestKey] ?? 0) !== requestGen;
      if (isProbeInvalidated) return;

      if (!reachable) {
        throw new TypeError("offline");
      }

      if (failed.kind === "voice") {
        inFlightByKeyRef.current.delete(requestKey);
        delegatedToVoice = true;
        await sendVoiceQuestion(failed.audioBase64Wav, failed.activeQuote, requestKey);
        return;
      }

      // Network is confirmed reachable: dismiss the error banner so the retry arrow
      // stops spinning and the regular "Answering..." bubble shows while the AI replies.
      setErrorByKey((prev) => ({ ...prev, [requestKey]: null }));

      const historyPayload = failed.baseMessages
        .filter((m) => !m.transcribing)
        .slice(-14)
        .map((m) => ({
          role: m.role,
          text: m.text,
        }));

      const {
        effectiveLang,
        weakList,
        unlockedBoundary,
        baseContext,
        defaultHint,
        source,
        contextLabel,
      } = resolveAskRequestContext(requestKey);
      const requestContext = failed.activeQuote
        ? `Quoted excerpt: "${failed.activeQuote}"\n${baseContext}`
        : baseContext;

      if (typeof navigator !== "undefined" && !navigator.onLine) {
        throw new TypeError("offline");
      }

      const res = await fetch("/api/ai/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          language: effectiveLang,
          cardContext: requestContext.slice(0, 7800),
          question: failed.promptQuestion.slice(0, AI_INPUT_LIMITS.askQuestionChars),
          history: historyPayload
            .filter((m) => m.text.trim().length > 0)
            .map((m) => ({ role: m.role, text: m.text.slice(0, 3900) })),
          weakSpots: weakList.map((w) => w.slice(0, 120)).slice(0, 15),
          defaultHint: defaultHint?.slice(0, 950),
          unlockedBoundary: unlockedBoundary.slice(0, 950),
          source: source.slice(0, 200),
          uiLocale: locale,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { answer?: string; error?: string };
      const isInvalidated =
        askSessionEpochRef.current !== capturedEpoch ||
        activeAskUserIdRef.current !== capturedUserId ||
        (cancelledThreadGenRef.current[requestKey] ?? 0) > requestGen ||
        Boolean(capturedLogId && deletedLogIdsRef.current.has(capturedLogId));
      if (isInvalidated) return;
      const stillActive = (threadGenRef.current[requestKey] ?? 0) === requestGen;
      if (!res.ok) {
        if (!stillActive) return;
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
      const nextThreadMessages = [...failed.baseMessages, failed.userMsg, assistantMsg];
      if (stillActive) {
        setErrorByKey((prev) => ({ ...prev, [requestKey]: null }));
        lastFailedByKeyRef.current = { ...lastFailedByKeyRef.current, [requestKey]: null };
        setLastFailedByKey(lastFailedByKeyRef.current);
        const nextThreads = appendMessageToThread(
          threadsByKeyRef.current,
          requestKey,
          assistantMsg
        );
        threadsByKeyRef.current = nextThreads;
        setThreadsByKey(nextThreads);
        const savedId = persistThreadToLog(requestKey, nextThreadMessages, {
          language: effectiveLang,
          contextLabel,
        });
        if (savedId && !askOpenRef.current) {
          unreadBackgroundLogIdRef.current = savedId;
          unreadBackgroundMessageIdRef.current = failed.userMsg.id;
          setHasUnreadBackgroundAnswer(true);
        }
      } else {
        const savedId = persistThreadToLog(requestKey, nextThreadMessages, {
          language: effectiveLang,
          contextLabel,
          overrideLogId: capturedLogId,
          skipActiveThreadBind: true,
        });
        if (savedId && !askOpenRef.current) {
          unreadBackgroundLogIdRef.current = savedId;
          unreadBackgroundMessageIdRef.current = failed.userMsg.id;
          setHasUnreadBackgroundAnswer(true);
        }
      }
    } catch (err) {
      if (
        askSessionEpochRef.current !== capturedEpoch ||
        activeAskUserIdRef.current !== capturedUserId ||
        (threadGenRef.current[requestKey] ?? 0) !== requestGen
      ) {
        return;
      }
      lastFailedByKeyRef.current = { ...lastFailedByKeyRef.current, [requestKey]: failed };
      setLastFailedByKey(lastFailedByKeyRef.current);
      setErrorByKey((prev) => ({
        ...prev,
        [requestKey]: buildAskError(err, isPt),
      }));
    } finally {
      if (
        !delegatedToVoice &&
        askSessionEpochRef.current === capturedEpoch &&
        (threadGenRef.current[requestKey] ?? 0) === requestGen
      ) {
        inFlightByKeyRef.current.delete(requestKey);
        setLoadingByKey((prev) => {
          if (!prev[requestKey]) return prev;
          const next = { ...prev };
          delete next[requestKey];
          return next;
        });
      }
    }
  }, [
    activeThreadKey,
    aiAllowed,
    isPt,
    lastFailedByKey,
    locale,
    persistThreadToLog,
    resolveAskRequestContext,
    sendVoiceQuestion,
  ]);

  const canRetry = Boolean(lastFailedByKey[activeThreadKey]);

  const value = useMemo<AskContextValue>(
    () => ({
      askOpen,
      canAsk: aiAllowed,
      hasUnreadBackgroundAnswer,
      pendingFocusMessageId,
      clearPendingFocusMessageId,
      openAsk,
      closeAsk,
      toggleAsk,
      draft,
      setDraft,
      quotedText,
      setQuotedText,
      pageContext,
      setPageContext,
      clearThread,
      messages,
      loading,
      error,
      errorKind,
      canRetry,
      sendQuestion,
      sendVoiceQuestion,
      retryLastQuestion,
      askLogs,
      activeLogEntry,
      hasMoreOlderLogs,
      loadingOlderLogs,
      loadOlderLogs,
      toggleStarLog,
      renameLog,
      deleteLog,
      openLogEntry,
      startNewChat,
    }),
    [
      askOpen,
      aiAllowed,
      hasUnreadBackgroundAnswer,
      pendingFocusMessageId,
      clearPendingFocusMessageId,
      openAsk,
      closeAsk,
      toggleAsk,
      draft,
      quotedText,
      pageContext,
      setPageContext,
      clearThread,
      messages,
      loading,
      error,
      errorKind,
      canRetry,
      sendQuestion,
      sendVoiceQuestion,
      retryLastQuestion,
      askLogs,
      activeLogEntry,
      hasMoreOlderLogs,
      loadingOlderLogs,
      loadOlderLogs,
      toggleStarLog,
      renameLog,
      deleteLog,
      openLogEntry,
      startNewChat,
    ]
  );

  return <AskContext.Provider value={value}>{children}</AskContext.Provider>;
}

export function useAsk() {
  const ctx = useContext(AskContext);
  if (!ctx) throw new Error("useAsk must be used inside AskProvider");
  return ctx;
}
