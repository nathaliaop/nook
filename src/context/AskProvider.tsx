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
  readPersistedManualUnreadAskLogIds,
  readPersistedPendingOfflineAskQueue,
  readPersistedUnreadAskLogIds,
  renameAskLogEntry,
  toggleAskLogStar,
  trimAskLogsForLocalCache,
  upsertAskLogEntry,
  writePersistedManualUnreadAskLogIds,
  writePersistedPendingOfflineAskQueue,
  writePersistedUnreadAskLogIds,
  type PendingOfflineAskItem,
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

interface ResolvedAskRequestContext {
  effectiveLang: Language | "ALL";
  weakList: string[];
  unlockedBoundary: string;
  baseContext: string;
  defaultHint?: string;
  source: string;
  contextLabel: string;
}

interface FailedAskOriginMeta {
  originThreadKey: string;
  capturedLogId?: string;
  capturedSnapshot?: AskLogEntry;
  resolvedContext?: ResolvedAskRequestContext;
}

type FailedAskRequest =
  | {
      kind: "text";
      promptQuestion: string;
      userMsg: AskMessage;
      baseMessages: AskMessage[];
      activeQuote: string | null;
      originMeta?: FailedAskOriginMeta;
    }
  | {
      kind: "voice";
      audioBase64Wav: string;
      activeQuote: string | null;
      originMeta?: FailedAskOriginMeta;
    };

type AskErrorKind = "offline" | "server";

interface AskErrorState {
  message: string;
  kind: AskErrorKind;
}

interface InFlightAskRecord {
  requestId: string;
  originThreadKey: string;
  originRequestGen: number;
  attachedThreadKey: string | null;
  attachedGen: number;
  capturedEpoch: number;
  capturedUserId: string | null;
  capturedLogId?: string;
  capturedSnapshot?: AskLogEntry;
  pendingMessages: AskMessage[];
  userMsgId: string;
  kind: "text" | "voice";
}

interface UnreadBackgroundFailure {
  failedRequest: FailedAskRequest;
  error: AskErrorState;
  messages: AskMessage[];
  originThreadKey: string;
  capturedLogId?: string;
  capturedSnapshot?: AskLogEntry;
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
  hasAnyInFlight: boolean;
  unreadLogIds: string[];
  inFlightLogIds: string[];
  pendingOfflineLogIds: string[];
  pendingFocusMessageId: string | null;
  clearPendingFocusMessageId: () => void;
  setViewingLogs: (viewing: boolean) => void;
  beginVoiceEncode: () => { token: number; threadKey: string; quote: string | null };
  endVoiceEncode: (token: number) => void;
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
  sendVoiceQuestion: (
    audioBase64Wav: string,
    overrideQuote?: string | null,
    overrideThreadKey?: string
  ) => Promise<void>;
  retryLastQuestion: () => Promise<void>;
  queueFailedQuestionForOnline: () => string | null;
  flushPendingOfflineAskQueue: (options?: { targetLogId?: string }) => Promise<void>;
  askLogs: AskLogEntry[];
  activeLogEntry: AskLogEntry | null;
  hasMoreOlderLogs: boolean;
  loadingOlderLogs: boolean;
  loadOlderLogs: () => Promise<void>;
  toggleStarLog: (logId: string) => void;
  renameLog: (logId: string, newTitle: string) => void;
  deleteLog: (logId: string) => void;
  markLogAsUnread: (logId: string) => void;
  markLogAsRead: (logId: string) => void;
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
  const activeThreadKeyRef = useRef(activeThreadKey);
  React.useEffect(() => {
    activeThreadKeyRef.current = activeThreadKey;
  }, [activeThreadKey]);

  const [threadsByKey, setThreadsByKey] = useState<AskThreadStore>({});
  const threadsByKeyRef = useRef<AskThreadStore>(threadsByKey);
  const [loadingByKey, setLoadingByKey] = useState<Record<string, boolean>>({});
  const [errorByKey, setErrorByKey] = useState<Record<string, AskErrorState | null>>({});
  const [lastFailedByKey, setLastFailedByKey] = useState<Record<string, FailedAskRequest | null>>({});
  const lastFailedByKeyRef = useRef<Record<string, FailedAskRequest | null>>(lastFailedByKey);
  const [activeLogIdByKey, setActiveLogIdByKey] = useState<Record<string, string>>({});
  const activeLogIdByKeyRef = useRef<Record<string, string>>(activeLogIdByKey);
  const [hasUnreadBackgroundAnswer, setHasUnreadBackgroundAnswer] = useState(false);
  const [hasAnyInFlight, setHasAnyInFlight] = useState(false);
  const [unreadLogIds, setUnreadLogIds] = useState<string[]>([]);
  const [inFlightLogIds, setInFlightLogIds] = useState<string[]>([]);
  const [pendingOfflineLogIds, setPendingOfflineLogIds] = useState<string[]>([]);
  const unreadBackgroundLogIdRef = useRef<string | null>(null);
  const unreadBackgroundMessageIdRef = useRef<string | null>(null);
  const unreadLogIdsRef = useRef<Set<string>>(new Set());
  const manualUnreadLogIdsRef = useRef<Set<string>>(new Set());
  const unreadMessageIdByLogIdRef = useRef<Map<string, string>>(new Map());
  const unreadFailuresByLogIdRef = useRef<Map<string, UnreadBackgroundFailure>>(new Map());
  const unreadBackgroundFailureRef = useRef<UnreadBackgroundFailure | null>(null);
  const pendingOfflineQueueRef = useRef<PendingOfflineAskItem[]>([]);
  const inFlightOfflineLogIdsRef = useRef<Set<string>>(new Set());
  const flushingOfflineQueueRef = useRef(false);
  const lastOfflineEnqueueAtRef = useRef<number>(0);
  const unreadAccountKeyRef = useRef<string>(cloudUser?.id ?? "local");
  const hasHydratedUnreadRef = useRef(false);
  const [pendingFocusMessageId, setPendingFocusMessageId] = useState<string | null>(null);
  const clearPendingFocusMessageId = useCallback(() => {
    setPendingFocusMessageId(null);
  }, []);
  const askOpenRef = useRef(false);
  const showingLogsRef = useRef(false);
  const [openedLogSnapshots, setOpenedLogSnapshots] = useState<Record<string, AskLogEntry>>({});
  const openedLogSnapshotByKeyRef = useRef<Record<string, AskLogEntry>>({});
  const inFlightByKeyRef = useRef<Set<string>>(new Set());
  const inFlightRecordsRef = useRef<Map<string, InFlightAskRecord>>(new Map());
  const cancelledRequestIdsRef = useRef<Set<string>>(new Set());
  const requestSeqRef = useRef(0);
  const pendingRetryOriginMetaRef = useRef<FailedAskOriginMeta | null>(null);
  const pendingVoiceEncodesRef = useRef<Map<number, string>>(new Map());
  const voiceEncodeSeqRef = useRef(0);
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

  const syncHasAnyInFlight = useCallback(() => {
    setHasAnyInFlight(
      inFlightRecordsRef.current.size > 0 ||
        pendingVoiceEncodesRef.current.size > 0 ||
        inFlightOfflineLogIdsRef.current.size > 0
    );
    const activeLogIds = new Set<string>(inFlightOfflineLogIdsRef.current);
    for (const rec of inFlightRecordsRef.current.values()) {
      if (rec.capturedLogId) {
        activeLogIds.add(rec.capturedLogId);
      }
    }
    const nextIds = Array.from(activeLogIds);
    setInFlightLogIds((prev) =>
      prev.length === nextIds.length && prev.every((id, i) => id === nextIds[i]) ? prev : nextIds
    );
  }, []);

  const syncPendingOfflineState = useCallback((options?: { persist?: boolean }) => {
    const queue = pendingOfflineQueueRef.current;
    if (options?.persist !== false) {
      writePersistedPendingOfflineAskQueue(unreadAccountKeyRef.current, queue);
    }
    const nextIds = queue.map((item) => item.logId);
    setPendingOfflineLogIds((prev) =>
      prev.length === nextIds.length && prev.every((id, i) => id === nextIds[i]) ? prev : nextIds
    );
  }, []);

  const syncUnreadState = useCallback((options?: { persist?: boolean }) => {
    const unreadAnswers = Array.from(unreadLogIdsRef.current);
    // Keep manualUnreadLogIdsRef strictly a subset of unreadLogIdsRef.
    for (const id of Array.from(manualUnreadLogIdsRef.current)) {
      if (!unreadLogIdsRef.current.has(id)) {
        manualUnreadLogIdsRef.current.delete(id);
      }
    }
    const manualUnread = Array.from(manualUnreadLogIdsRef.current);
    const latestAnswerId = unreadAnswers.length > 0 ? unreadAnswers[unreadAnswers.length - 1] : null;
    unreadBackgroundLogIdRef.current = latestAnswerId;
    unreadBackgroundMessageIdRef.current = latestAnswerId
      ? (unreadMessageIdByLogIdRef.current.get(latestAnswerId) ?? null)
      : null;

    if (options?.persist !== false) {
      writePersistedUnreadAskLogIds(unreadAccountKeyRef.current, unreadAnswers);
      writePersistedManualUnreadAskLogIds(unreadAccountKeyRef.current, manualUnread);
    }

    const combined = new Set<string>(unreadAnswers);
    for (const id of unreadFailuresByLogIdRef.current.keys()) {
      combined.add(id);
    }
    const nextIds = Array.from(combined);
    setUnreadLogIds((prev) =>
      prev.length === nextIds.length && prev.every((id, i) => id === nextIds[i]) ? prev : nextIds
    );
    setHasUnreadBackgroundAnswer(
      combined.size > 0 || Boolean(unreadBackgroundFailureRef.current)
    );
  }, []);

  const markLogUnread = useCallback(
    (logId: string, focusMessageId: string | null) => {
      // Re-insert so Set iteration order keeps the newest unread log last.
      unreadLogIdsRef.current.delete(logId);
      unreadLogIdsRef.current.add(logId);
      // Fresh background replies take precedence over manual unread so opening Tutor
      // jumps directly back to the reply the user closed while waiting for.
      manualUnreadLogIdsRef.current.delete(logId);
      if (focusMessageId) {
        unreadMessageIdByLogIdRef.current.set(logId, focusMessageId);
      } else {
        unreadMessageIdByLogIdRef.current.delete(logId);
      }
      unreadFailuresByLogIdRef.current.delete(logId);
      syncUnreadState();
    },
    [syncUnreadState]
  );

  const markFailureUnread = useCallback(
    (failure: UnreadBackgroundFailure) => {
      if (failure.capturedLogId) {
        unreadFailuresByLogIdRef.current.delete(failure.capturedLogId);
        unreadFailuresByLogIdRef.current.set(failure.capturedLogId, failure);
      } else {
        unreadBackgroundFailureRef.current = failure;
      }
      syncUnreadState();
    },
    [syncUnreadState]
  );

  const hasPendingVoiceEncodeForKey = useCallback((key: string) => {
    for (const k of pendingVoiceEncodesRef.current.values()) {
      if (k === key) return true;
    }
    return false;
  }, []);

  const beginVoiceEncode = useCallback(() => {
    const token = ++voiceEncodeSeqRef.current;
    const threadKey = activeThreadKey;
    const quote = quotedText?.trim() || null;
    pendingVoiceEncodesRef.current.set(token, threadKey);
    if (quote) {
      setQuotedText(null);
    }
    syncHasAnyInFlight();
    return { token, threadKey, quote };
  }, [activeThreadKey, quotedText, syncHasAnyInFlight]);

  const endVoiceEncode = useCallback(
    (token: number) => {
      if (!pendingVoiceEncodesRef.current.has(token)) return;
      pendingVoiceEncodesRef.current.delete(token);
      syncHasAnyInFlight();
    },
    [syncHasAnyInFlight]
  );

  const setViewingLogs = useCallback(
    (viewing: boolean) => {
      showingLogsRef.current = viewing;
      if (!viewing && askOpenRef.current) {
        const key = activeThreadKeyRef.current;
        const activeId = activeLogIdByKeyRef.current[key];
        let changed = false;
        if (activeId && unreadLogIdsRef.current.has(activeId)) {
          unreadLogIdsRef.current.delete(activeId);
          manualUnreadLogIdsRef.current.delete(activeId);
          unreadMessageIdByLogIdRef.current.delete(activeId);
          changed = true;
        }
        if (
          activeId &&
          unreadFailuresByLogIdRef.current.get(activeId)?.failedRequest ===
            lastFailedByKeyRef.current[key]
        ) {
          unreadFailuresByLogIdRef.current.delete(activeId);
          changed = true;
        }
        if (
          unreadBackgroundFailureRef.current &&
          lastFailedByKeyRef.current[key] === unreadBackgroundFailureRef.current.failedRequest
        ) {
          unreadBackgroundFailureRef.current = null;
          changed = true;
        }
        if (changed) {
          syncUnreadState();
        }
      }
    },
    [syncUnreadState]
  );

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
    cancelledRequestIdsRef.current.clear();
    inFlightRecordsRef.current.clear();
    pendingRetryOriginMetaRef.current = null;
    pendingVoiceEncodesRef.current.clear();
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
    unreadLogIdsRef.current.clear();
    manualUnreadLogIdsRef.current.clear();
    unreadMessageIdByLogIdRef.current.clear();
    unreadFailuresByLogIdRef.current.clear();
    unreadBackgroundFailureRef.current = null;
    pendingOfflineQueueRef.current = [];
    inFlightOfflineLogIdsRef.current.clear();
    writePersistedUnreadAskLogIds(unreadAccountKeyRef.current, []);
    writePersistedManualUnreadAskLogIds(unreadAccountKeyRef.current, []);
    writePersistedPendingOfflineAskQueue(unreadAccountKeyRef.current, []);
    showingLogsRef.current = false;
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
      setHasAnyInFlight(false);
      setUnreadLogIds([]);
      setInFlightLogIds([]);
      setPendingOfflineLogIds([]);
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
        const pendingIdSet = new Set(pendingOfflineQueueRef.current.map((q) => q.logId));
        const pendingLocalLogs =
          pendingIdSet.size > 0
            ? currentLocal.filter((l) => pendingIdSet.has(l.id))
            : [];
        const mergedWithPending =
          pendingLocalLogs.length > 0 ? mergeAskLogs(pendingLocalLogs, res.logs) : res.logs;
        const trimmedCloud = trimAskLogsForLocalCache(mergedWithPending);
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
    const accountKey = userId ?? "local";
    unreadAccountKeyRef.current = accountKey;
    const prevUserId = activeAskUserIdRef.current;
    let cancelled = false;
    if (prevUserId !== userId) {
      hasHydratedUnreadRef.current = true;
      activeAskUserIdRef.current = userId;
      askSessionEpochRef.current += 1;
      deletedLogIdsRef.current.clear();
      cancelledThreadGenRef.current = {};
      cancelledRequestIdsRef.current.clear();
      inFlightRecordsRef.current.clear();
      pendingRetryOriginMetaRef.current = null;
      pendingVoiceEncodesRef.current.clear();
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
      const persistedUnread = readPersistedUnreadAskLogIds(accountKey);
      const persistedManualUnread = readPersistedManualUnreadAskLogIds(accountKey);
      const persistedQueue = readPersistedPendingOfflineAskQueue(accountKey);
      unreadLogIdsRef.current = new Set(persistedUnread);
      manualUnreadLogIdsRef.current = new Set(
        persistedManualUnread.filter((id) => unreadLogIdsRef.current.has(id))
      );
      pendingOfflineQueueRef.current = persistedQueue;
      inFlightOfflineLogIdsRef.current.clear();
      unreadMessageIdByLogIdRef.current.clear();
      unreadFailuresByLogIdRef.current.clear();
      unreadBackgroundFailureRef.current = null;
      if (persistedUnread.length > 0) {
        unreadBackgroundLogIdRef.current = persistedUnread[persistedUnread.length - 1];
      }
      showingLogsRef.current = false;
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
        setHasUnreadBackgroundAnswer(persistedUnread.length > 0);
        setHasAnyInFlight(false);
        setUnreadLogIds(persistedUnread);
        setInFlightLogIds([]);
        setPendingOfflineLogIds(persistedQueue.map((item) => item.logId));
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
    } else if (!hasHydratedUnreadRef.current) {
      hasHydratedUnreadRef.current = true;
      const persistedUnread = readPersistedUnreadAskLogIds(accountKey);
      const persistedManualUnread = readPersistedManualUnreadAskLogIds(accountKey);
      const persistedQueue = readPersistedPendingOfflineAskQueue(accountKey);
      if (persistedUnread.length > 0) {
        for (const id of persistedUnread) {
          unreadLogIdsRef.current.add(id);
        }
        for (const id of persistedManualUnread) {
          if (unreadLogIdsRef.current.has(id)) {
            manualUnreadLogIdsRef.current.add(id);
          }
        }
      }
      if (persistedQueue.length > 0) {
        pendingOfflineQueueRef.current = persistedQueue;
      }
      if (persistedUnread.length > 0 || persistedQueue.length > 0) {
        queueMicrotask(() => {
          if (cancelled) return;
          if (persistedUnread.length > 0) {
            syncUnreadState({ persist: false });
          }
          if (persistedQueue.length > 0) {
            syncPendingOfflineState({ persist: false });
          }
        });
      }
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
  }, [cloudUser?.id, saveAskLogs, syncAskLogsFromCloud, syncPendingOfflineState, syncUnreadState]);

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
      for (const [reqId, rec] of inFlightRecordsRef.current.entries()) {
        if (rec.attachedThreadKey === threadKey) {
          if (options?.cancelInFlight) {
            cancelledRequestIdsRef.current.add(reqId);
            inFlightRecordsRef.current.delete(reqId);
          } else {
            rec.attachedThreadKey = null;
          }
        } else if (
          options?.cancelInFlight &&
          rec.attachedThreadKey === null &&
          !rec.capturedLogId &&
          rec.originThreadKey === threadKey
        ) {
          cancelledRequestIdsRef.current.add(reqId);
          inFlightRecordsRef.current.delete(reqId);
        }
      }
      if (options?.cancelInFlight) {
        for (const [token, k] of pendingVoiceEncodesRef.current.entries()) {
          if (k === threadKey) {
            pendingVoiceEncodesRef.current.delete(token);
          }
        }
      }
      syncHasAnyInFlight();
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
    [syncHasAnyInFlight]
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
        overrideSnapshot?: AskLogEntry;
        skipActiveThreadBind?: boolean;
        allowUserOnly?: boolean;
        skipCloudSync?: boolean;
      }
    ): string | null => {
      const cleanMessages = nextMessages
        .filter((m) => !m.transcribing && m.text.trim().length > 0)
        .map((m) => ({ id: m.id, role: m.role, text: m.text }));
      const firstUser = cleanMessages.find((m) => m.role === "user");
      const hasAssistant = cleanMessages.some((m) => m.role === "assistant");
      if (!firstUser || (!meta.allowUserOnly && !hasAssistant)) return null;

      const existingId = meta.overrideLogId ?? activeLogIdByKeyRef.current[requestKey];
      const logId =
        existingId ?? `ask-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      if (!existingId && !meta.skipActiveThreadBind) {
        activeLogIdByKeyRef.current = { ...activeLogIdByKeyRef.current, [requestKey]: logId };
        setActiveLogIdByKey(activeLogIdByKeyRef.current);
      }
      const snapshot = meta.overrideSnapshot ?? openedLogSnapshotByKeyRef.current[requestKey];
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
      if (
        !meta.skipCloudSync &&
        savedEntry &&
        userId &&
        isSupabaseConfigured() &&
        !isRestoreBlockedRef.current
      ) {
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
      for (const [reqId, rec] of inFlightRecordsRef.current.entries()) {
        if (rec.capturedLogId === logId) {
          cancelledRequestIdsRef.current.add(reqId);
          inFlightRecordsRef.current.delete(reqId);
        }
      }
      syncHasAnyInFlight();
      if (unreadBackgroundFailureRef.current?.capturedLogId === logId) {
        unreadBackgroundFailureRef.current = null;
      }
      unreadLogIdsRef.current.delete(logId);
      manualUnreadLogIdsRef.current.delete(logId);
      unreadMessageIdByLogIdRef.current.delete(logId);
      unreadFailuresByLogIdRef.current.delete(logId);
      syncUnreadState();
      if (pendingOfflineQueueRef.current.some((item) => item.logId === logId)) {
        pendingOfflineQueueRef.current = pendingOfflineQueueRef.current.filter(
          (item) => item.logId !== logId
        );
        syncPendingOfflineState();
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
    [
      clearThread,
      cloudUser?.id,
      commitAskLogs,
      syncHasAnyInFlight,
      syncPendingOfflineState,
      syncUnreadState,
      trackAskCloudWrite,
    ]
  );

  const markLogAsUnread = useCallback(
    (logId: string) => {
      if (!askLogsRef.current.some((l) => l.id === logId)) return;
      unreadLogIdsRef.current.delete(logId);
      unreadLogIdsRef.current.add(logId);
      manualUnreadLogIdsRef.current.add(logId);
      unreadMessageIdByLogIdRef.current.delete(logId);
      unreadFailuresByLogIdRef.current.delete(logId);
      syncUnreadState();

      // Detach any idle open thread slot currently showing this chat so returning
      // to the chat view or closing the drawer never immediately clears the unread flag.
      for (const [key, mappedLogId] of Object.entries(activeLogIdByKeyRef.current)) {
        if (mappedLogId === logId && !inFlightByKeyRef.current.has(key)) {
          clearThread(key);
        }
      }
      let snapsChanged = false;
      const nextSnaps = { ...openedLogSnapshotByKeyRef.current };
      for (const [key, snap] of Object.entries(nextSnaps)) {
        if (snap.id === logId && !inFlightByKeyRef.current.has(key)) {
          delete nextSnaps[key];
          snapsChanged = true;
        }
      }
      if (snapsChanged) {
        openedLogSnapshotByKeyRef.current = nextSnaps;
        setOpenedLogSnapshots(nextSnaps);
      }
    },
    [clearThread, syncUnreadState]
  );

  const markLogAsRead = useCallback(
    (logId: string) => {
      let changed = false;
      if (unreadLogIdsRef.current.delete(logId)) {
        changed = true;
      }
      if (manualUnreadLogIdsRef.current.delete(logId)) {
        changed = true;
      }
      if (unreadMessageIdByLogIdRef.current.delete(logId)) {
        changed = true;
      }
      if (unreadFailuresByLogIdRef.current.delete(logId)) {
        changed = true;
      }
      if (unreadBackgroundFailureRef.current?.capturedLogId === logId) {
        unreadBackgroundFailureRef.current = null;
        changed = true;
      }
      if (changed) {
        syncUnreadState();
      }
    },
    [syncUnreadState]
  );

  const openLogEntry = useCallback(
    (logId: string) => {
      const entry = askLogsRef.current.find((l) => l.id === logId);
      if (!entry) return;
      setQuotedText(null);

      const focusMsgId = unreadMessageIdByLogIdRef.current.get(logId) ?? null;
      const hadUnreadAnswer = unreadLogIdsRef.current.delete(logId);
      manualUnreadLogIdsRef.current.delete(logId);
      unreadMessageIdByLogIdRef.current.delete(logId);
      const matchingFailure = unreadFailuresByLogIdRef.current.get(logId) ?? null;
      if (matchingFailure) {
        unreadFailuresByLogIdRef.current.delete(logId);
      }
      if (hadUnreadAnswer || matchingFailure) {
        syncUnreadState();
      }

      // Check if this exact History log still has an in-flight question running in the background.
      let matchingInFlight: InFlightAskRecord | null = null;
      for (const rec of inFlightRecordsRef.current.values()) {
        if (rec.capturedLogId === logId) {
          matchingInFlight = rec;
        }
      }
      for (const rec of inFlightRecordsRef.current.values()) {
        if (rec !== matchingInFlight && rec.attachedThreadKey === activeThreadKey) {
          rec.attachedThreadKey = null;
        }
      }

      if (matchingInFlight) {
        if (
          matchingInFlight.attachedThreadKey &&
          matchingInFlight.attachedThreadKey !== activeThreadKey
        ) {
          clearThread(matchingInFlight.attachedThreadKey);
        }
        const nextGen = (threadGenRef.current[activeThreadKey] ?? 0) + 1;
        threadGenRef.current[activeThreadKey] = nextGen;
        matchingInFlight.attachedThreadKey = activeThreadKey;
        matchingInFlight.attachedGen = nextGen;
        inFlightByKeyRef.current.add(activeThreadKey);
        const nextThreads = {
          ...threadsByKeyRef.current,
          [activeThreadKey]: matchingInFlight.pendingMessages.map((m) => ({ ...m })),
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
        setLoadingByKey((prev) => ({ ...prev, [activeThreadKey]: true }));
        if (activeThreadKey in lastFailedByKeyRef.current) {
          const nextFailed = { ...lastFailedByKeyRef.current };
          delete nextFailed[activeThreadKey];
          lastFailedByKeyRef.current = nextFailed;
          setLastFailedByKey(nextFailed);
        }
        setPendingFocusMessageId(null);
        return;
      }

      threadGenRef.current[activeThreadKey] = (threadGenRef.current[activeThreadKey] ?? 0) + 1;
      inFlightByKeyRef.current.delete(activeThreadKey);
      const nextThreads = {
        ...threadsByKeyRef.current,
        [activeThreadKey]: (matchingFailure ? matchingFailure.messages : entry.messages).map(
          (m) => ({ ...m })
        ),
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
      setLoadingByKey((prev) => {
        if (!prev[activeThreadKey]) return prev;
        const next = { ...prev };
        delete next[activeThreadKey];
        return next;
      });
      if (matchingFailure) {
        lastFailedByKeyRef.current = {
          ...lastFailedByKeyRef.current,
          [activeThreadKey]: matchingFailure.failedRequest,
        };
        setLastFailedByKey(lastFailedByKeyRef.current);
        setErrorByKey((prev) => ({ ...prev, [activeThreadKey]: matchingFailure.error }));
        setPendingFocusMessageId(null);
        return;
      }
      setErrorByKey((prev) => ({ ...prev, [activeThreadKey]: null }));
      if (activeThreadKey in lastFailedByKeyRef.current) {
        const nextFailed = { ...lastFailedByKeyRef.current };
        delete nextFailed[activeThreadKey];
        lastFailedByKeyRef.current = nextFailed;
        setLastFailedByKey(nextFailed);
      }
      setPendingFocusMessageId(focusMsgId);
    },
    [activeThreadKey, clearThread, syncUnreadState]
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

      const hasPrefill =
        (typeof prefill === "string" && prefill.trim().length > 0) ||
        Boolean(
          prefill &&
            typeof prefill === "object" &&
            ((typeof prefill.quote === "string" && prefill.quote.trim().length > 0) ||
              (typeof prefill.draft === "string" && prefill.draft.trim().length > 0))
        );

      if (hasPrefill) {
        // Keep any unread background reply/failure dot intact when opening Ask specifically
        // for a newly quoted passage or prefilled draft.
        setPendingFocusMessageId(null);
        if (typeof prefill === "string" && prefill.trim()) {
          setDraft(prefill.trim().slice(0, AI_INPUT_LIMITS.askQuestionChars));
        } else if (prefill && typeof prefill === "object") {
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
        }
      } else {
        // Pick the newest background unread answer log (a reply that arrived after
        // closing Tutor while waiting, or a finished offline-queued question),
        // skipping chats the user manually marked as unread so those stay in History.
        let unreadBackgroundLogIdToOpen: string | null = null;
        const unreadCandidates = Array.from(unreadLogIdsRef.current);
        let prunedStale = false;
        for (let i = unreadCandidates.length - 1; i >= 0; i -= 1) {
          const candidateId = unreadCandidates[i];
          if (!askLogsRef.current.some((l) => l.id === candidateId)) {
            unreadLogIdsRef.current.delete(candidateId);
            manualUnreadLogIdsRef.current.delete(candidateId);
            unreadMessageIdByLogIdRef.current.delete(candidateId);
            prunedStale = true;
            continue;
          }
          if (!unreadBackgroundLogIdToOpen && !manualUnreadLogIdsRef.current.has(candidateId)) {
            unreadBackgroundLogIdToOpen = candidateId;
          }
        }
        let unreadFailedLogIdToOpen: string | null = null;
        if (!unreadBackgroundLogIdToOpen && unreadFailuresByLogIdRef.current.size > 0) {
          const failedIds = Array.from(unreadFailuresByLogIdRef.current.keys());
          for (let i = failedIds.length - 1; i >= 0; i -= 1) {
            const candidateId = failedIds[i];
            if (askLogsRef.current.some((l) => l.id === candidateId)) {
              unreadFailedLogIdToOpen = candidateId;
              break;
            }
            unreadFailuresByLogIdRef.current.delete(candidateId);
            prunedStale = true;
          }
        }
        if (prunedStale) {
          syncUnreadState();
        }

        if (unreadBackgroundLogIdToOpen) {
          openLogEntry(unreadBackgroundLogIdToOpen);
        } else if (unreadFailedLogIdToOpen) {
          openLogEntry(unreadFailedLogIdToOpen);
        } else if (unreadBackgroundFailureRef.current) {
          const failure = unreadBackgroundFailureRef.current;
          unreadBackgroundFailureRef.current = null;
          syncUnreadState();
          if (
            failure.originThreadKey !== activeThreadKey &&
            !inFlightByKeyRef.current.has(failure.originThreadKey)
          ) {
            clearThread(failure.originThreadKey);
          }
          clearThread(activeThreadKey);
          const nextThreads = {
            ...threadsByKeyRef.current,
            [activeThreadKey]: failure.messages.map((m) => ({ ...m })),
          };
          threadsByKeyRef.current = nextThreads;
          setThreadsByKey(nextThreads);
          if (failure.capturedLogId) {
            activeLogIdByKeyRef.current = {
              ...activeLogIdByKeyRef.current,
              [activeThreadKey]: failure.capturedLogId,
            };
            setActiveLogIdByKey(activeLogIdByKeyRef.current);
            if (failure.capturedSnapshot) {
              openedLogSnapshotByKeyRef.current = {
                ...openedLogSnapshotByKeyRef.current,
                [activeThreadKey]: failure.capturedSnapshot,
              };
              setOpenedLogSnapshots(openedLogSnapshotByKeyRef.current);
            }
          }
          lastFailedByKeyRef.current = {
            ...lastFailedByKeyRef.current,
            [activeThreadKey]: failure.failedRequest,
          };
          setLastFailedByKey(lastFailedByKeyRef.current);
          setErrorByKey((prev) => ({ ...prev, [activeThreadKey]: failure.error }));
          setPendingFocusMessageId(null);
        } else {
          // Re-attach the most recent in-flight background question when the current thread
          // is empty and idle, so reopening Ask while still waiting after changing cards or
          // pages shows the pending question and "Answering..." instead of a blank screen.
          const currentMessages = threadsByKeyRef.current[activeThreadKey] ?? EMPTY_MESSAGES;
          const currentBusy =
            inFlightByKeyRef.current.has(activeThreadKey) ||
            hasPendingVoiceEncodeForKey(activeThreadKey);
          if (!currentBusy && currentMessages.length === 0 && inFlightRecordsRef.current.size > 0) {
            const records = Array.from(inFlightRecordsRef.current.values());
            const latestRec = records[records.length - 1];
            if (latestRec) {
              if (latestRec.attachedThreadKey && latestRec.attachedThreadKey !== activeThreadKey) {
                clearThread(latestRec.attachedThreadKey);
              }
              const nextGen = (threadGenRef.current[activeThreadKey] ?? 0) + 1;
              threadGenRef.current[activeThreadKey] = nextGen;
              latestRec.attachedThreadKey = activeThreadKey;
              latestRec.attachedGen = nextGen;
              inFlightByKeyRef.current.add(activeThreadKey);
              const nextThreads = {
                ...threadsByKeyRef.current,
                [activeThreadKey]: latestRec.pendingMessages.map((m) => ({ ...m })),
              };
              threadsByKeyRef.current = nextThreads;
              setThreadsByKey(nextThreads);
              setLoadingByKey((prev) => ({ ...prev, [activeThreadKey]: true }));
              setErrorByKey((prev) => ({ ...prev, [activeThreadKey]: null }));
              if (latestRec.capturedLogId) {
                activeLogIdByKeyRef.current = {
                  ...activeLogIdByKeyRef.current,
                  [activeThreadKey]: latestRec.capturedLogId,
                };
                setActiveLogIdByKey(activeLogIdByKeyRef.current);
                if (latestRec.capturedSnapshot) {
                  openedLogSnapshotByKeyRef.current = {
                    ...openedLogSnapshotByKeyRef.current,
                    [activeThreadKey]: latestRec.capturedSnapshot,
                  };
                  setOpenedLogSnapshots(openedLogSnapshotByKeyRef.current);
                }
              }
            }
          }
          setPendingFocusMessageId(null);
        }
      }
      askOpenRef.current = true;
      showingLogsRef.current = false;
      setOpenForPath(pathname);
    },
    [
      activeThreadKey,
      aiAllowed,
      clearThread,
      hasPendingVoiceEncodeForKey,
      openLogEntry,
      pathname,
      syncUnreadState,
    ]
  );

  const closeAsk = useCallback(() => {
    askOpenRef.current = false;
    showingLogsRef.current = false;
    setQuotedText(null);
    setPendingFocusMessageId(null);
    lastOpenThreadKeyRef.current = null;
    if (
      !inFlightByKeyRef.current.has(activeThreadKey) &&
      !hasPendingVoiceEncodeForKey(activeThreadKey)
    ) {
      clearThread(activeThreadKey);
    }
    setOpenForPath(null);
  }, [activeThreadKey, clearThread, hasPendingVoiceEncodeForKey]);

  React.useEffect(() => {
    askOpenRef.current = askOpen;
    if (askOpen) {
      lastOpenThreadKeyRef.current = activeThreadKey;
      return;
    }
    showingLogsRef.current = false;
    const staleKey = lastOpenThreadKeyRef.current;
    if (!staleKey) return;
    lastOpenThreadKeyRef.current = null;
    if (inFlightByKeyRef.current.has(staleKey) || hasPendingVoiceEncodeForKey(staleKey)) return;
    threadGenRef.current[staleKey] = (threadGenRef.current[staleKey] ?? 0) + 1;
    inFlightByKeyRef.current.delete(staleKey);
    queueMicrotask(() => {
      if (
        lastOpenThreadKeyRef.current !== staleKey &&
        !inFlightByKeyRef.current.has(staleKey) &&
        !hasPendingVoiceEncodeForKey(staleKey)
      ) {
        clearThread(staleKey);
      }
    });
  }, [askOpen, activeThreadKey, clearThread, hasPendingVoiceEncodeForKey]);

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

  const finalizeAskSuccess = useCallback(
    (params: {
      inFlightRecord: InFlightAskRecord;
      originThreadKey: string;
      nextThreadMessages: AskMessage[];
      assistantMsg: AskMessage;
      focusUserMsgId: string;
      effectiveLang: Language | "ALL";
      contextLabel: string;
      capturedLogId?: string;
      capturedSnapshot?: AskLogEntry;
      voiceTranscriptUpdate?: { placeholderId: string; text: string };
    }) => {
      const {
        inFlightRecord,
        originThreadKey,
        nextThreadMessages,
        assistantMsg,
        focusUserMsgId,
        effectiveLang,
        contextLabel,
        capturedLogId,
        capturedSnapshot,
        voiceTranscriptUpdate,
      } = params;
      const targetKey = inFlightRecord.attachedThreadKey;
      const isAttached =
        targetKey !== null &&
        (threadGenRef.current[targetKey] ?? 0) === inFlightRecord.attachedGen;
      const isSameActiveThread =
        isAttached && askOpenRef.current && activeThreadKeyRef.current === targetKey;
      const isCurrentlyVisible = isSameActiveThread && !showingLogsRef.current;

      const savedId = persistThreadToLog(originThreadKey, nextThreadMessages, {
        language: effectiveLang,
        contextLabel,
        overrideLogId: capturedLogId,
        overrideSnapshot: capturedSnapshot,
        skipActiveThreadBind: true,
      });
      const savedEntry = savedId ? askLogsRef.current.find((l) => l.id === savedId) : undefined;

      if (isSameActiveThread && targetKey) {
        setErrorByKey((prev) => ({ ...prev, [targetKey]: null }));
        if (targetKey in lastFailedByKeyRef.current) {
          lastFailedByKeyRef.current = { ...lastFailedByKeyRef.current, [targetKey]: null };
          setLastFailedByKey(lastFailedByKeyRef.current);
        }
        const baseForAppend = voiceTranscriptUpdate
          ? updateMessageInThread(
              threadsByKeyRef.current,
              targetKey,
              voiceTranscriptUpdate.placeholderId,
              { text: voiceTranscriptUpdate.text, transcribing: false }
            )
          : threadsByKeyRef.current;
        const nextThreads = appendMessageToThread(baseForAppend, targetKey, assistantMsg);
        threadsByKeyRef.current = nextThreads;
        setThreadsByKey(nextThreads);
        if (savedId) {
          activeLogIdByKeyRef.current = {
            ...activeLogIdByKeyRef.current,
            [targetKey]: savedId,
          };
          setActiveLogIdByKey(activeLogIdByKeyRef.current);
          if (savedEntry) {
            openedLogSnapshotByKeyRef.current = {
              ...openedLogSnapshotByKeyRef.current,
              [targetKey]: savedEntry,
            };
            setOpenedLogSnapshots(openedLogSnapshotByKeyRef.current);
          }
        }
        if (savedId && !isCurrentlyVisible) {
          markLogUnread(savedId, focusUserMsgId);
        }
      } else {
        if (isAttached && targetKey) {
          clearThread(targetKey);
        }
        if (savedId) {
          markLogUnread(savedId, focusUserMsgId);
        }
      }
    },
    [clearThread, markLogUnread, persistThreadToLog]
  );

  const enqueueOfflineAskRequest = useCallback(
    (params: {
      failedRequest: FailedAskRequest;
      baseThreadMessages?: AskMessage[];
      originThreadKey?: string;
      capturedLogId?: string;
      capturedSnapshot?: AskLogEntry;
      bindThreadKey?: string | null;
    }): string | null => {
      if (!aiAllowed) return null;
      const { failedRequest, bindThreadKey } = params;
      const fallbackThreadKey = bindThreadKey || params.originThreadKey || activeThreadKey;
      const resolvedCtx =
        failedRequest.originMeta?.resolvedContext ?? resolveAskRequestContext(fallbackThreadKey);
      const originThreadKey =
        resolvedCtx.source ||
        failedRequest.originMeta?.originThreadKey ||
        params.originThreadKey ||
        fallbackThreadKey;
      const capturedLogId =
        failedRequest.originMeta?.capturedLogId ??
        params.capturedLogId ??
        (bindThreadKey ? activeLogIdByKeyRef.current[bindThreadKey] : undefined);
      const capturedSnapshot =
        failedRequest.originMeta?.capturedSnapshot ??
        params.capturedSnapshot ??
        (bindThreadKey ? openedLogSnapshotByKeyRef.current[bindThreadKey] : undefined);

      const rawBaseMessages =
        failedRequest.kind === "text"
          ? failedRequest.baseMessages
          : (params.baseThreadMessages ??
              (bindThreadKey ? threadsByKeyRef.current[bindThreadKey] : undefined) ??
              EMPTY_MESSAGES);
      const baseMessages = rawBaseMessages
        .filter((m) => !m.transcribing && m.text.trim().length > 0)
        .map((m) => ({ id: m.id, role: m.role, text: m.text }));

      const voicePlaceholderMsg: AskMessage | null =
        failedRequest.kind === "voice"
          ? {
              id: `u-queued-voice-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
              role: "user",
              text: isPt
                ? "🎤 Mensagem de voz (aguardando conexão)"
                : "🎤 Voice question (waiting for connection)",
            }
          : null;

      const messagesToSave: AskMessage[] =
        failedRequest.kind === "text"
          ? [
              ...baseMessages,
              { id: failedRequest.userMsg.id, role: "user", text: failedRequest.userMsg.text },
            ]
          : [...baseMessages, voicePlaceholderMsg!];

      const savedId = persistThreadToLog(originThreadKey, messagesToSave, {
        language: resolvedCtx.effectiveLang,
        contextLabel: resolvedCtx.contextLabel,
        overrideLogId: capturedLogId,
        overrideSnapshot: capturedSnapshot,
        skipActiveThreadBind: true,
        allowUserOnly: true,
        skipCloudSync: true,
      });
      if (!savedId) return null;

      const queuedItem: PendingOfflineAskItem =
        failedRequest.kind === "text"
          ? {
              logId: savedId,
              originThreadKey,
              baseMessages,
              kind: "text",
              promptQuestion: failedRequest.promptQuestion,
              userMsg: {
                id: failedRequest.userMsg.id,
                role: "user",
                text: failedRequest.userMsg.text,
              },
              activeQuote: failedRequest.activeQuote,
              resolvedContext: resolvedCtx,
              locale,
              queuedAt: new Date().toISOString(),
            }
          : {
              logId: savedId,
              originThreadKey,
              baseMessages,
              kind: "voice",
              activeQuote: failedRequest.activeQuote,
              audioBase64Wav: failedRequest.audioBase64Wav,
              resolvedContext: resolvedCtx,
              locale,
              queuedAt: new Date().toISOString(),
            };

      lastOfflineEnqueueAtRef.current = Date.now();
      pendingOfflineQueueRef.current = [
        ...pendingOfflineQueueRef.current.filter((item) => item.logId !== savedId),
        queuedItem,
      ];
      syncPendingOfflineState();

      if (bindThreadKey) {
        const savedEntry = askLogsRef.current.find((l) => l.id === savedId);
        const nextThreads = {
          ...threadsByKeyRef.current,
          [bindThreadKey]: messagesToSave.map((m) => ({ ...m })),
        };
        threadsByKeyRef.current = nextThreads;
        setThreadsByKey(nextThreads);
        activeLogIdByKeyRef.current = {
          ...activeLogIdByKeyRef.current,
          [bindThreadKey]: savedId,
        };
        setActiveLogIdByKey(activeLogIdByKeyRef.current);
        if (savedEntry) {
          openedLogSnapshotByKeyRef.current = {
            ...openedLogSnapshotByKeyRef.current,
            [bindThreadKey]: savedEntry,
          };
          setOpenedLogSnapshots(openedLogSnapshotByKeyRef.current);
        }
        setErrorByKey((prev) => ({ ...prev, [bindThreadKey]: null }));
        if (bindThreadKey in lastFailedByKeyRef.current) {
          const nextFailed = { ...lastFailedByKeyRef.current };
          delete nextFailed[bindThreadKey];
          lastFailedByKeyRef.current = nextFailed;
          setLastFailedByKey(nextFailed);
        }
      }
      unreadFailuresByLogIdRef.current.delete(savedId);
      if (unreadBackgroundFailureRef.current?.capturedLogId === savedId) {
        unreadBackgroundFailureRef.current = null;
      }
      syncUnreadState();
      return savedId;
    },
    [
      activeThreadKey,
      aiAllowed,
      isPt,
      locale,
      persistThreadToLog,
      resolveAskRequestContext,
      syncPendingOfflineState,
      syncUnreadState,
    ]
  );

  const finalizeAskFailure = useCallback(
    (params: {
      inFlightRecord: InFlightAskRecord;
      err: unknown;
      failedRequest: FailedAskRequest;
      restoreMessages: AskMessage[];
      originThreadKey: string;
      capturedLogId?: string;
      capturedSnapshot?: AskLogEntry;
      removePlaceholderId?: string;
    }) => {
      const {
        inFlightRecord,
        err,
        failedRequest,
        restoreMessages,
        originThreadKey,
        capturedLogId,
        capturedSnapshot,
        removePlaceholderId,
      } = params;
      const askError = buildAskError(err, isPt);
      const targetKey = inFlightRecord.attachedThreadKey;
      const isAttached =
        targetKey !== null &&
        (threadGenRef.current[targetKey] ?? 0) === inFlightRecord.attachedGen;
      const isSameActiveThread =
        isAttached && askOpenRef.current && activeThreadKeyRef.current === targetKey;
      const isCurrentlyVisible = isSameActiveThread && !showingLogsRef.current;

      // Offline / network drops automatically save to History and queue for auto-send
      // when connectivity returns — no extra button click required.
      if (askError.kind === "offline") {
        const savedId = enqueueOfflineAskRequest({
          failedRequest,
          baseThreadMessages: restoreMessages,
          originThreadKey,
          capturedLogId,
          capturedSnapshot,
          bindThreadKey: isSameActiveThread ? targetKey : null,
        });
        if (savedId) {
          if (!isSameActiveThread && isAttached && targetKey) {
            clearThread(targetKey);
          }
          return;
        }
      }

      if (isSameActiveThread && targetKey) {
        if (removePlaceholderId) {
          const nextThreads = removeMessageFromThread(
            threadsByKeyRef.current,
            targetKey,
            removePlaceholderId
          );
          threadsByKeyRef.current = nextThreads;
          setThreadsByKey(nextThreads);
        }
        lastFailedByKeyRef.current = {
          ...lastFailedByKeyRef.current,
          [targetKey]: failedRequest,
        };
        setLastFailedByKey(lastFailedByKeyRef.current);
        setErrorByKey((prev) => ({ ...prev, [targetKey]: askError }));
        if (!isCurrentlyVisible) {
          markFailureUnread({
            failedRequest,
            error: askError,
            messages: restoreMessages,
            originThreadKey,
            capturedLogId,
            capturedSnapshot,
          });
        }
      } else {
        if (isAttached && targetKey) {
          clearThread(targetKey);
        }
        markFailureUnread({
          failedRequest,
          error: askError,
          messages: restoreMessages,
          originThreadKey,
          capturedLogId,
          capturedSnapshot,
        });
      }
    },
    [clearThread, enqueueOfflineAskRequest, isPt, markFailureUnread]
  );

  const cleanupInFlightRequest = useCallback(
    (inFlightRecord: InFlightAskRecord) => {
      inFlightRecordsRef.current.delete(inFlightRecord.requestId);
      cancelledRequestIdsRef.current.delete(inFlightRecord.requestId);
      syncHasAnyInFlight();
      const targetKey = inFlightRecord.attachedThreadKey;
      if (
        askSessionEpochRef.current === inFlightRecord.capturedEpoch &&
        targetKey !== null &&
        (threadGenRef.current[targetKey] ?? 0) === inFlightRecord.attachedGen
      ) {
        inFlightByKeyRef.current.delete(targetKey);
        setLoadingByKey((prev) => {
          if (!prev[targetKey]) return prev;
          const next = { ...prev };
          delete next[targetKey];
          return next;
        });
      }
    },
    [syncHasAnyInFlight]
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
      const capturedSnapshot = openedLogSnapshotByKeyRef.current[requestKey];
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
      const pendingMessages = [...currentMessages, userMsg];
      const resolvedCtx = resolveAskRequestContext(requestKey);
      const requestId = `req-${++requestSeqRef.current}`;
      const inFlightRecord: InFlightAskRecord = {
        requestId,
        originThreadKey: requestKey,
        originRequestGen: requestGen,
        attachedThreadKey: requestKey,
        attachedGen: requestGen,
        capturedEpoch,
        capturedUserId,
        capturedLogId,
        capturedSnapshot,
        pendingMessages,
        userMsgId: userMsg.id,
        kind: "text",
      };
      inFlightRecordsRef.current.set(requestId, inFlightRecord);
      syncHasAnyInFlight();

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
        } = resolvedCtx;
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
          cancelledRequestIdsRef.current.has(requestId) ||
          (cancelledThreadGenRef.current[requestKey] ?? 0) > requestGen ||
          Boolean(capturedLogId && deletedLogIdsRef.current.has(capturedLogId));
        if (isInvalidated) return;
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
        const nextThreadMessages = [...currentMessages, userMsg, assistantMsg];
        inFlightRecordsRef.current.delete(requestId);
        finalizeAskSuccess({
          inFlightRecord,
          originThreadKey: requestKey,
          nextThreadMessages,
          assistantMsg,
          focusUserMsgId: userMsg.id,
          effectiveLang,
          contextLabel,
          capturedLogId,
          capturedSnapshot,
        });
      } catch (err) {
        const isInvalidated =
          askSessionEpochRef.current !== capturedEpoch ||
          activeAskUserIdRef.current !== capturedUserId ||
          cancelledRequestIdsRef.current.has(requestId) ||
          (cancelledThreadGenRef.current[requestKey] ?? 0) > requestGen ||
          Boolean(capturedLogId && deletedLogIdsRef.current.has(capturedLogId));
        if (isInvalidated) return;
        inFlightRecordsRef.current.delete(requestId);
        finalizeAskFailure({
          inFlightRecord,
          err,
          failedRequest: {
            kind: "text",
            promptQuestion,
            activeQuote,
            userMsg,
            baseMessages: currentMessages,
            originMeta: {
              originThreadKey: requestKey,
              capturedLogId,
              capturedSnapshot,
              resolvedContext: resolvedCtx,
            },
          },
          restoreMessages: pendingMessages,
          originThreadKey: requestKey,
          capturedLogId,
          capturedSnapshot,
        });
      } finally {
        cleanupInFlightRequest(inFlightRecord);
      }
    },
    [
      activeThreadKey,
      aiAllowed,
      cleanupInFlightRequest,
      finalizeAskFailure,
      finalizeAskSuccess,
      isPt,
      locale,
      quotedText,
      resolveAskRequestContext,
      syncHasAnyInFlight,
    ]
  );

  const sendVoiceQuestion = useCallback(
    async (
      audioBase64Wav: string,
      overrideQuote?: string | null,
      overrideThreadKey?: string
    ) => {
      const requestKey = overrideThreadKey ?? activeThreadKey;
      const retryOriginMeta = pendingRetryOriginMetaRef.current;
      pendingRetryOriginMetaRef.current = null;
      if (!audioBase64Wav || inFlightByKeyRef.current.has(requestKey) || !aiAllowed) return;

      const activeQuote =
        overrideQuote !== undefined ? overrideQuote?.trim() || null : quotedText?.trim() || null;
      if (overrideQuote === undefined && activeQuote) {
        setQuotedText(null);
      }

      const requestGen = threadGenRef.current[requestKey] ?? 0;
      const capturedEpoch = askSessionEpochRef.current;
      const capturedUserId = activeAskUserIdRef.current;
      const originThreadKey = retryOriginMeta?.originThreadKey ?? requestKey;
      const capturedLogId = retryOriginMeta?.capturedLogId ?? activeLogIdByKeyRef.current[requestKey];
      const capturedSnapshot =
        retryOriginMeta?.capturedSnapshot ?? openedLogSnapshotByKeyRef.current[requestKey];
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
      const pendingMessages = [...currentMessages, placeholderMsg];
      const resolvedCtx = retryOriginMeta?.resolvedContext ?? resolveAskRequestContext(requestKey);
      const requestId = `req-${++requestSeqRef.current}`;
      const inFlightRecord: InFlightAskRecord = {
        requestId,
        originThreadKey,
        originRequestGen: requestGen,
        attachedThreadKey: requestKey,
        attachedGen: requestGen,
        capturedEpoch,
        capturedUserId,
        capturedLogId,
        capturedSnapshot,
        pendingMessages,
        userMsgId: placeholderId,
        kind: "voice",
      };
      inFlightRecordsRef.current.set(requestId, inFlightRecord);
      syncHasAnyInFlight();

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
        } = resolvedCtx;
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
          cancelledRequestIdsRef.current.has(requestId) ||
          (cancelledThreadGenRef.current[requestKey] ?? 0) > requestGen ||
          Boolean(capturedLogId && deletedLogIdsRef.current.has(capturedLogId));
        if (isInvalidated) return;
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

        inFlightRecordsRef.current.delete(requestId);
        finalizeAskSuccess({
          inFlightRecord,
          originThreadKey,
          nextThreadMessages,
          assistantMsg,
          focusUserMsgId: resolvedUserMsg.id,
          effectiveLang,
          contextLabel,
          capturedLogId,
          capturedSnapshot,
          voiceTranscriptUpdate: {
            placeholderId,
            text: displayTranscript,
          },
        });
      } catch (err) {
        const isInvalidated =
          askSessionEpochRef.current !== capturedEpoch ||
          activeAskUserIdRef.current !== capturedUserId ||
          cancelledRequestIdsRef.current.has(requestId) ||
          (cancelledThreadGenRef.current[requestKey] ?? 0) > requestGen ||
          Boolean(capturedLogId && deletedLogIdsRef.current.has(capturedLogId));
        if (isInvalidated) return;
        inFlightRecordsRef.current.delete(requestId);
        finalizeAskFailure({
          inFlightRecord,
          err,
          failedRequest: {
            kind: "voice",
            audioBase64Wav,
            activeQuote,
            originMeta: {
              originThreadKey,
              capturedLogId,
              capturedSnapshot,
              resolvedContext: resolvedCtx,
            },
          },
          restoreMessages: currentMessages,
          originThreadKey,
          capturedLogId,
          capturedSnapshot,
          removePlaceholderId: placeholderId,
        });
      } finally {
        cleanupInFlightRequest(inFlightRecord);
      }
    },
    [
      activeThreadKey,
      aiAllowed,
      cleanupInFlightRequest,
      finalizeAskFailure,
      finalizeAskSuccess,
      isPt,
      locale,
      quotedText,
      resolveAskRequestContext,
      syncHasAnyInFlight,
    ]
  );

  const registerRetryInFlight = useCallback(
    (
      requestKey: string,
      requestGen: number,
      capturedEpoch: number,
      capturedUserId: string | null,
      failed: FailedAskRequest
    ): InFlightAskRecord => {
      const requestId = `req-${++requestSeqRef.current}`;
      const record: InFlightAskRecord = {
        requestId,
        originThreadKey: failed.originMeta?.originThreadKey ?? requestKey,
        originRequestGen: requestGen,
        attachedThreadKey: requestKey,
        attachedGen: requestGen,
        capturedEpoch,
        capturedUserId,
        capturedLogId: failed.originMeta?.capturedLogId ?? activeLogIdByKeyRef.current[requestKey],
        capturedSnapshot:
          failed.originMeta?.capturedSnapshot ?? openedLogSnapshotByKeyRef.current[requestKey],
        pendingMessages:
          failed.kind === "text"
            ? [...failed.baseMessages, failed.userMsg]
            : (threadsByKeyRef.current[requestKey] ?? EMPTY_MESSAGES),
        userMsgId: failed.kind === "text" ? failed.userMsg.id : "",
        kind: failed.kind,
      };
      inFlightByKeyRef.current.add(requestKey);
      inFlightRecordsRef.current.set(requestId, record);
      syncHasAnyInFlight();
      return record;
    },
    [syncHasAnyInFlight]
  );

  const retryLastQuestion = useCallback(async () => {
    const requestKey = activeThreadKey;
    const failed = lastFailedByKeyRef.current[requestKey] ?? lastFailedByKey[requestKey];
    if (!failed || inFlightByKeyRef.current.has(requestKey) || !aiAllowed) return;

    if (typeof navigator !== "undefined" && !navigator.onLine) {
      enqueueOfflineAskRequest({
        failedRequest: failed,
        bindThreadKey: requestKey,
      });
      return;
    }

    const requestGen = threadGenRef.current[requestKey] ?? 0;
    const capturedEpoch = askSessionEpochRef.current;
    const capturedUserId = activeAskUserIdRef.current;
    const inFlightRecord = registerRetryInFlight(
      requestKey,
      requestGen,
      capturedEpoch,
      capturedUserId,
      failed
    );
    const { requestId, originThreadKey, capturedLogId, capturedSnapshot } = inFlightRecord;
    setLoadingByKey((prev) => ({ ...prev, [requestKey]: true }));
    let delegatedToVoice = false;

    try {
      const reachable = await probeAskConnectivity();
      const isProbeInvalidated =
        askSessionEpochRef.current !== capturedEpoch ||
        activeAskUserIdRef.current !== capturedUserId ||
        cancelledRequestIdsRef.current.has(requestId) ||
        (cancelledThreadGenRef.current[requestKey] ?? 0) > requestGen ||
        Boolean(capturedLogId && deletedLogIdsRef.current.has(capturedLogId));
      if (isProbeInvalidated) return;

      if (!reachable) {
        throw new TypeError("offline");
      }

      if (failed.kind === "voice") {
        inFlightByKeyRef.current.delete(requestKey);
        inFlightRecordsRef.current.delete(requestId);
        pendingRetryOriginMetaRef.current = failed.originMeta ?? null;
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
        .map((m) => ({ role: m.role, text: m.text }));

      const resolvedCtx = failed.originMeta?.resolvedContext ?? resolveAskRequestContext(requestKey);
      const {
        effectiveLang,
        weakList,
        unlockedBoundary,
        baseContext,
        defaultHint,
        source,
        contextLabel,
      } = resolvedCtx;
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
        cancelledRequestIdsRef.current.has(requestId) ||
        (cancelledThreadGenRef.current[requestKey] ?? 0) > requestGen ||
        Boolean(capturedLogId && deletedLogIdsRef.current.has(capturedLogId));
      if (isInvalidated) return;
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
      const nextThreadMessages = [...failed.baseMessages, failed.userMsg, assistantMsg];
      inFlightRecordsRef.current.delete(requestId);
      finalizeAskSuccess({
        inFlightRecord,
        originThreadKey,
        nextThreadMessages,
        assistantMsg,
        focusUserMsgId: failed.userMsg.id,
        effectiveLang,
        contextLabel,
        capturedLogId,
        capturedSnapshot,
      });
    } catch (err) {
      const isInvalidated =
        askSessionEpochRef.current !== capturedEpoch ||
        activeAskUserIdRef.current !== capturedUserId ||
        cancelledRequestIdsRef.current.has(requestId) ||
        (cancelledThreadGenRef.current[requestKey] ?? 0) > requestGen ||
        Boolean(capturedLogId && deletedLogIdsRef.current.has(capturedLogId));
      if (isInvalidated) return;
      inFlightRecordsRef.current.delete(requestId);
      finalizeAskFailure({
        inFlightRecord,
        err,
        failedRequest: failed,
        restoreMessages:
          failed.kind === "text"
            ? [...failed.baseMessages, failed.userMsg]
            : (threadsByKeyRef.current[requestKey] ?? EMPTY_MESSAGES),
        originThreadKey,
        capturedLogId,
        capturedSnapshot,
      });
    } finally {
      if (!delegatedToVoice) {
        cleanupInFlightRequest(inFlightRecord);
      }
    }
  }, [
    activeThreadKey,
    aiAllowed,
    cleanupInFlightRequest,
    enqueueOfflineAskRequest,
    finalizeAskFailure,
    finalizeAskSuccess,
    isPt,
    lastFailedByKey,
    locale,
    registerRetryInFlight,
    resolveAskRequestContext,
    sendVoiceQuestion,
  ]);

  const queueFailedQuestionForOnline = useCallback((): string | null => {
    const requestKey = activeThreadKey;
    const failed = lastFailedByKeyRef.current[requestKey] ?? lastFailedByKey[requestKey];
    if (!failed || inFlightByKeyRef.current.has(requestKey) || !aiAllowed) return null;
    return enqueueOfflineAskRequest({
      failedRequest: failed,
      bindThreadKey: requestKey,
    });
  }, [activeThreadKey, aiAllowed, enqueueOfflineAskRequest, lastFailedByKey]);

  const flushPendingOfflineAskQueue = useCallback(
    async (options?: { targetLogId?: string }) => {
      if (flushingOfflineQueueRef.current || !aiAllowed) return;
      if (pendingOfflineQueueRef.current.length === 0) return;
      if (typeof navigator !== "undefined" && !navigator.onLine) return;

      const capturedEpoch = askSessionEpochRef.current;
      const capturedUserId = activeAskUserIdRef.current;
      flushingOfflineQueueRef.current = true;
      try {
        const reachable = await probeAskConnectivity();
        if (
          !reachable ||
          askSessionEpochRef.current !== capturedEpoch ||
          activeAskUserIdRef.current !== capturedUserId
        ) {
          return;
        }

        const ordered = options?.targetLogId
          ? [
              ...pendingOfflineQueueRef.current.filter((i) => i.logId === options.targetLogId),
              ...pendingOfflineQueueRef.current.filter((i) => i.logId !== options.targetLogId),
            ]
          : [...pendingOfflineQueueRef.current];

        for (const item of ordered) {
          if (
            askSessionEpochRef.current !== capturedEpoch ||
            activeAskUserIdRef.current !== capturedUserId
          ) {
            break;
          }
          if (typeof navigator !== "undefined" && !navigator.onLine) {
            break;
          }
          if (
            deletedLogIdsRef.current.has(item.logId) ||
            !pendingOfflineQueueRef.current.some((q) => q.logId === item.logId)
          ) {
            continue;
          }
          const existingLog = askLogsRef.current.find((l) => l.id === item.logId);
          if (!existingLog) {
            pendingOfflineQueueRef.current = pendingOfflineQueueRef.current.filter(
              (q) => q.logId !== item.logId
            );
            syncPendingOfflineState();
            continue;
          }

          inFlightOfflineLogIdsRef.current.add(item.logId);
          syncHasAnyInFlight();

          const {
            effectiveLang,
            weakList,
            unlockedBoundary,
            baseContext,
            defaultHint,
            source,
            contextLabel,
          } = item.resolvedContext;
          const requestContext = item.activeQuote
            ? `Quoted excerpt: "${item.activeQuote}"\n${baseContext}`
            : baseContext;
          const historyPayload = item.baseMessages
            .slice(-14)
            .map((m) => ({ role: m.role, text: m.text }));

          try {
            let finalUserMsg: AskMessage;
            let answerText: string;

            if (item.kind === "text" && item.promptQuestion && item.userMsg) {
              const res = await fetch("/api/ai/ask", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  language: effectiveLang,
                  cardContext: requestContext.slice(0, 7800),
                  question: item.promptQuestion.slice(0, AI_INPUT_LIMITS.askQuestionChars),
                  history: historyPayload
                    .filter((m) => m.text.trim().length > 0)
                    .map((m) => ({ role: m.role, text: m.text.slice(0, 3900) })),
                  weakSpots: weakList.map((w) => w.slice(0, 120)).slice(0, 15),
                  defaultHint: defaultHint?.slice(0, 950),
                  unlockedBoundary: unlockedBoundary.slice(0, 950),
                  source: source.slice(0, 200),
                  uiLocale: item.locale,
                }),
              });
              const data = (await res.json().catch(() => ({}))) as {
                answer?: string;
                error?: string;
              };
              if (!res.ok) {
                throw new Error(
                  data.error ??
                    (isPt
                      ? "O tutor de IA está temporariamente indisponível. Tente novamente em instantes."
                      : "AI tutor is temporarily unavailable. Please try again in a moment.")
                );
              }
              finalUserMsg = item.userMsg;
              answerText =
                data.answer?.trim() ||
                (isPt
                  ? "Não consegui formular uma resposta agora. Tente perguntar de outro jeito."
                  : "I couldn’t put together a reply just now. Try asking another way.");
            } else if (item.kind === "voice" && item.audioBase64Wav) {
              const res = await fetch("/api/ai/ask-voice", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  audioBase64Wav: item.audioBase64Wav,
                  language: effectiveLang,
                  cardContext: requestContext.slice(0, 7800),
                  history: historyPayload
                    .filter((m) => m.text.trim().length > 0)
                    .map((m) => ({ role: m.role, text: m.text.slice(0, 3900) })),
                  weakSpots: weakList.map((w) => w.slice(0, 120)).slice(0, 15),
                  defaultHint: defaultHint?.slice(0, 950),
                  unlockedBoundary: unlockedBoundary.slice(0, 950),
                  source: source.slice(0, 200),
                  uiLocale: item.locale,
                }),
              });
              const data = (await res.json().catch(() => ({}))) as {
                transcript?: string;
                answer?: string;
                error?: string;
              };
              if (!res.ok) {
                throw new Error(
                  data.error ??
                    (isPt
                      ? "O tutor de voz está temporariamente indisponível."
                      : "Voice tutor is temporarily unavailable.")
                );
              }
              const transcriptText =
                data.transcript?.trim() || (isPt ? "🎤 Mensagem de voz" : "🎤 Voice question");
              const displayTranscript = item.activeQuote
                ? `> ${item.activeQuote}\n\n${transcriptText}`
                : transcriptText;
              finalUserMsg = {
                id: `u-voice-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                role: "user",
                text: displayTranscript,
              };
              answerText =
                data.answer?.trim() ||
                (isPt
                  ? "Não consegui formular uma resposta agora. Tente perguntar de outro jeito."
                  : "I couldn’t put together a reply just now. Try asking another way.");
            } else {
              pendingOfflineQueueRef.current = pendingOfflineQueueRef.current.filter(
                (q) => q.logId !== item.logId
              );
              syncPendingOfflineState();
              continue;
            }

            if (
              askSessionEpochRef.current !== capturedEpoch ||
              activeAskUserIdRef.current !== capturedUserId ||
              deletedLogIdsRef.current.has(item.logId)
            ) {
              continue;
            }

            const assistantMsg: AskMessage = {
              id: `a-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
              role: "assistant",
              text: answerText,
            };
            const nextThreadMessages = [...item.baseMessages, finalUserMsg, assistantMsg];

            pendingOfflineQueueRef.current = pendingOfflineQueueRef.current.filter(
              (q) => q.logId !== item.logId
            );
            syncPendingOfflineState();

            const savedId = persistThreadToLog(item.originThreadKey, nextThreadMessages, {
              language: effectiveLang,
              contextLabel,
              overrideLogId: item.logId,
              overrideSnapshot: existingLog,
              skipActiveThreadBind: true,
            });
            const updatedEntry = savedId
              ? askLogsRef.current.find((l) => l.id === savedId)
              : undefined;

            const currentActiveKey = activeThreadKeyRef.current;
            const isViewingThisLog =
              askOpenRef.current &&
              !showingLogsRef.current &&
              activeLogIdByKeyRef.current[currentActiveKey] === item.logId;

            if (isViewingThisLog) {
              const nextThreads = {
                ...threadsByKeyRef.current,
                [currentActiveKey]: nextThreadMessages.map((m) => ({ ...m })),
              };
              threadsByKeyRef.current = nextThreads;
              setThreadsByKey(nextThreads);
              if (updatedEntry) {
                openedLogSnapshotByKeyRef.current = {
                  ...openedLogSnapshotByKeyRef.current,
                  [currentActiveKey]: updatedEntry,
                };
                setOpenedLogSnapshots(openedLogSnapshotByKeyRef.current);
              }
            } else if (savedId) {
              markLogUnread(savedId, finalUserMsg.id);
            }
          } catch (err) {
            if (isNetworkOrOfflineError(err)) {
              // Connection dropped again; keep remaining items queued for next online event.
              break;
            }
            // Non-network server error: drop from auto-queue and surface Retry on the History chat.
            pendingOfflineQueueRef.current = pendingOfflineQueueRef.current.filter(
              (q) => q.logId !== item.logId
            );
            syncPendingOfflineState();
            const failedRequest: FailedAskRequest =
              item.kind === "text" && item.promptQuestion && item.userMsg
                ? {
                    kind: "text",
                    promptQuestion: item.promptQuestion,
                    userMsg: item.userMsg,
                    baseMessages: item.baseMessages,
                    activeQuote: item.activeQuote ?? null,
                    originMeta: {
                      originThreadKey: item.originThreadKey,
                      capturedLogId: item.logId,
                      capturedSnapshot: existingLog,
                      resolvedContext: item.resolvedContext,
                    },
                  }
                : {
                    kind: "voice",
                    audioBase64Wav: item.audioBase64Wav ?? "",
                    activeQuote: item.activeQuote ?? null,
                    originMeta: {
                      originThreadKey: item.originThreadKey,
                      capturedLogId: item.logId,
                      capturedSnapshot: existingLog,
                      resolvedContext: item.resolvedContext,
                    },
                  };
            markFailureUnread({
              failedRequest,
              error: buildAskError(err, isPt),
              messages: existingLog.messages,
              originThreadKey: item.originThreadKey,
              capturedLogId: item.logId,
              capturedSnapshot: existingLog,
            });
          } finally {
            inFlightOfflineLogIdsRef.current.delete(item.logId);
            syncHasAnyInFlight();
          }
        }
      } finally {
        flushingOfflineQueueRef.current = false;
      }
    },
    [
      aiAllowed,
      isPt,
      markFailureUnread,
      markLogUnread,
      persistThreadToLog,
      syncHasAnyInFlight,
      syncPendingOfflineState,
    ]
  );

  // Auto-flush offline-queued Ask Nook conversations as soon as internet returns.
  React.useEffect(() => {
    if (!aiAllowed || pendingOfflineLogIds.length === 0) return;
    const triggerFlush = () => {
      if (typeof navigator !== "undefined" && !navigator.onLine) return;
      void flushPendingOfflineAskQueue();
    };
    if (Date.now() - lastOfflineEnqueueAtRef.current > 3_000) {
      triggerFlush();
    }
    const onOnline = () => triggerFlush();
    const onVisibility = () => {
      if (document.visibilityState === "visible") {
        triggerFlush();
      }
    };
    const intervalId = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        triggerFlush();
      }
    }, 15_000);
    window.addEventListener("online", onOnline);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.clearInterval(intervalId);
      window.removeEventListener("online", onOnline);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [aiAllowed, flushPendingOfflineAskQueue, pendingOfflineLogIds.length]);

  const canRetry = Boolean(lastFailedByKey[activeThreadKey]);

  const value = useMemo<AskContextValue>(
    () => ({
      askOpen,
      canAsk: aiAllowed,
      hasUnreadBackgroundAnswer,
      hasAnyInFlight,
      unreadLogIds,
      inFlightLogIds,
      pendingOfflineLogIds,
      pendingFocusMessageId,
      clearPendingFocusMessageId,
      setViewingLogs,
      beginVoiceEncode,
      endVoiceEncode,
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
      queueFailedQuestionForOnline,
      flushPendingOfflineAskQueue,
      askLogs,
      activeLogEntry,
      hasMoreOlderLogs,
      loadingOlderLogs,
      loadOlderLogs,
      toggleStarLog,
      renameLog,
      deleteLog,
      markLogAsUnread,
      markLogAsRead,
      openLogEntry,
      startNewChat,
    }),
    [
      askOpen,
      aiAllowed,
      hasUnreadBackgroundAnswer,
      hasAnyInFlight,
      unreadLogIds,
      inFlightLogIds,
      pendingOfflineLogIds,
      pendingFocusMessageId,
      clearPendingFocusMessageId,
      setViewingLogs,
      beginVoiceEncode,
      endVoiceEncode,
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
      queueFailedQuestionForOnline,
      flushPendingOfflineAskQueue,
      askLogs,
      activeLogEntry,
      hasMoreOlderLogs,
      loadingOlderLogs,
      loadOlderLogs,
      toggleStarLog,
      renameLog,
      deleteLog,
      markLogAsUnread,
      markLogAsRead,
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
