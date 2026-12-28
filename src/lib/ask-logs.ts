import type { AskLogEntry, AskLogMessage, Language, UiLocale } from "@/types/nook";

export const LOCAL_CACHE_RECENT_ASK_LOGS = 50;
export const DEFAULT_ASK_LOG_TITLE_EN = "Ask nook note";
export const DEFAULT_ASK_LOG_TITLE_PT = "Nota do Tutor";
const MAX_TITLE_CHARS = 58;

const LEGACY_ASK_LOG_TITLE_PT = "Nota do Perguntar ao nook";

export function formatAskLogTitle(title: string | undefined, locale: UiLocale = "en"): string {
  const trimmed = (title ?? "").trim();
  const isPt = locale === "pt";
  if (!trimmed) return isPt ? DEFAULT_ASK_LOG_TITLE_PT : DEFAULT_ASK_LOG_TITLE_EN;
  if (isPt && (trimmed === DEFAULT_ASK_LOG_TITLE_EN || trimmed === LEGACY_ASK_LOG_TITLE_PT)) {
    return DEFAULT_ASK_LOG_TITLE_PT;
  }
  if (!isPt && (trimmed === DEFAULT_ASK_LOG_TITLE_PT || trimmed === LEGACY_ASK_LOG_TITLE_PT)) {
    return DEFAULT_ASK_LOG_TITLE_EN;
  }
  return trimmed;
}

/**
 * Derive a short, readable title for an Ask nook thread from its first user message
 * (with fallback to the page context label). Runs synchronously with zero extra AI calls.
 */
export function deriveAskLogTitle(
  firstUserText: string,
  contextLabel?: string,
  locale: UiLocale = "en"
): string {
  let sourceText = firstUserText.trim();
  if (sourceText.startsWith("> ")) {
    const splitIdx = sourceText.indexOf("\n\n");
    const afterQuote = splitIdx >= 0 ? sourceText.slice(splitIdx + 2).trim() : "";
    sourceText = afterQuote || sourceText.slice(2).trim();
  }
  const cleaned = sourceText
    .replace(/\s+/g, " ")
    .replace(/^["'“”‘’]+|["'“”‘’]+$/g, "")
    .replace(
      /^(?:can you |could you |please |por favor |você pode |me )?(?:explain|tell me|help me understand|explica|explique|me explique|qual a diferença|what is|what's|what’s)\s+/i,
      ""
    )
    .replace(/[?!.]+$/g, "")
    .trim();

  const fallbackTitle = locale === "pt" ? DEFAULT_ASK_LOG_TITLE_PT : DEFAULT_ASK_LOG_TITLE_EN;
  const base = cleaned || (contextLabel ?? "").trim() || fallbackTitle;
  const capitalized = base.charAt(0).toUpperCase() + base.slice(1);
  if (capitalized.length <= MAX_TITLE_CHARS) return capitalized;
  return `${capitalized.slice(0, MAX_TITLE_CHARS - 1).trimEnd()}…`;
}

function compareAskLogDesc(a: AskLogEntry, b: AskLogEntry): number {
  const aMs = Date.parse(a.updatedAt);
  const bMs = Date.parse(b.updatedAt);
  if (Number.isFinite(aMs) && Number.isFinite(bMs) && bMs !== aMs) {
    return bMs - aMs;
  }
  return b.updatedAt.localeCompare(a.updatedAt);
}

function normalizeTimestampIso(raw: unknown, fallbackIso: string): string {
  if (typeof raw !== "string" || !raw.trim()) return fallbackIso;
  const ms = Date.parse(raw);
  if (!Number.isFinite(ms)) return fallbackIso;
  const d = new Date(ms);
  const year = d.getUTCFullYear();
  if (year < 1 || year > 9999) return fallbackIso;
  return d.toISOString();
}

/**
 * Insert or update an Ask log entry, keeping newest first.
 * All chats (both Recent and Saved/starred) are preserved indefinitely.
 */
export function upsertAskLogEntry(
  logs: AskLogEntry[] | undefined,
  entry: {
    id: string;
    threadKey: string;
    title: string;
    language: Language | "ALL";
    contextLabel: string;
    messages: AskLogMessage[];
    nowIso?: string;
  }
): AskLogEntry[] {
  const nowIso = entry.nowIso ?? new Date().toISOString();
  const list = Array.isArray(logs) ? logs : [];
  const existing = list.find((item) => item.id === entry.id);

  const nextItem: AskLogEntry = {
    id: entry.id,
    threadKey: existing?.threadKey || entry.threadKey,
    title: existing?.title || entry.title,
    language: existing?.language ?? entry.language,
    contextLabel: existing?.contextLabel || entry.contextLabel,
    starred: existing?.starred ?? false,
    createdAt: existing?.createdAt ?? nowIso,
    updatedAt: nowIso,
    messages: entry.messages.map((m) => ({ id: m.id, role: m.role, text: m.text })),
  };

  return [nextItem, ...list.filter((item) => item.id !== entry.id)].sort(compareAskLogDesc);
}

/**
 * Trim Ask logs for localStorage caching: keeps ALL starred/Saved chats
 * and only the newest `maxRecent` unstarred Recent chats.
 * Older chats remain in Supabase `user_ask_logs` and load on demand.
 */
export function trimAskLogsForLocalCache(
  logs: AskLogEntry[] | undefined,
  maxRecent = LOCAL_CACHE_RECENT_ASK_LOGS
): AskLogEntry[] {
  const list = Array.isArray(logs) ? logs : [];
  const sorted = [...list].sort(compareAskLogDesc);
  let unstarredSeen = 0;
  return sorted.filter((item) => {
    if (item.starred) return true;
    unstarredSeen += 1;
    return unstarredSeen <= maxRecent;
  });
}

/**
 * Merge two lists of AskLogEntry by id, keeping the entry with the newer updatedAt
 * and sorting newest-first.
 */
export function mergeAskLogs(
  primary: AskLogEntry[] | undefined,
  secondary: AskLogEntry[] | undefined
): AskLogEntry[] {
  const byId = new Map<string, AskLogEntry>();
  for (const item of [...(secondary ?? []), ...(primary ?? [])]) {
    const existing = byId.get(item.id);
    if (!existing) {
      byId.set(item.id, item);
      continue;
    }
    const itemMs = Date.parse(item.updatedAt);
    const existingMs = Date.parse(existing.updatedAt);
    const isNewerOrEqual =
      Number.isFinite(itemMs) && Number.isFinite(existingMs)
        ? itemMs >= existingMs
        : item.updatedAt >= existing.updatedAt;
    if (isNewerOrEqual) {
      byId.set(item.id, item);
    }
  }
  return Array.from(byId.values()).sort(compareAskLogDesc);
}

export function toggleAskLogStar(
  logs: AskLogEntry[] | undefined,
  logId: string
): AskLogEntry[] {
  const list = Array.isArray(logs) ? logs : [];
  return list
    .map((item) =>
      item.id === logId
        ? { ...item, starred: !item.starred, updatedAt: new Date().toISOString() }
        : item
    )
    .sort(compareAskLogDesc);
}

export const MAX_ASK_LOG_TITLE_CHARS = 120;

export function renameAskLogEntry(
  logs: AskLogEntry[] | undefined,
  logId: string,
  newTitle: string
): AskLogEntry[] {
  const list = Array.isArray(logs) ? logs : [];
  const cleaned = newTitle.replace(/\s+/g, " ").trim().slice(0, MAX_ASK_LOG_TITLE_CHARS);
  if (!cleaned) return list;
  let changed = false;
  const next = list.map((item) => {
    if (item.id !== logId || item.title === cleaned) return item;
    changed = true;
    return { ...item, title: cleaned };
  });
  return changed ? next : list;
}

export function deleteAskLogEntry(
  logs: AskLogEntry[] | undefined,
  logId: string
): AskLogEntry[] {
  const list = Array.isArray(logs) ? logs : [];
  return list.filter((item) => item.id !== logId);
}

export function sanitizeAskLogs(raw: unknown): AskLogEntry[] | undefined {
  if (!Array.isArray(raw)) return undefined;
  const fallbackIso = new Date().toISOString();
  const byId = new Map<string, AskLogEntry>();
  for (const item of raw) {
    if (!item || typeof item !== "object") continue;
    const obj = item as Record<string, unknown>;
    if (typeof obj.id !== "string" || !obj.id.trim()) continue;
    if (!Array.isArray(obj.messages) || obj.messages.length === 0) continue;
    const messages: AskLogMessage[] = [];
    for (const m of obj.messages) {
      if (!m || typeof m !== "object") continue;
      const mo = m as Record<string, unknown>;
      if (
        typeof mo.id === "string" &&
        (mo.role === "user" || mo.role === "assistant") &&
        typeof mo.text === "string"
      ) {
        messages.push({ id: mo.id, role: mo.role, text: mo.text });
      }
    }
    if (messages.length === 0) continue;
    const lang =
      obj.language === "JP" || obj.language === "FR" || obj.language === "ALL"
        ? obj.language
        : "ALL";
    const entry: AskLogEntry = {
      id: obj.id,
      threadKey: typeof obj.threadKey === "string" ? obj.threadKey : "global",
      title: typeof obj.title === "string" && obj.title.trim() ? obj.title : "Ask nook note",
      language: lang,
      contextLabel: typeof obj.contextLabel === "string" ? obj.contextLabel : "",
      starred: Boolean(obj.starred),
      createdAt: normalizeTimestampIso(obj.createdAt, fallbackIso),
      updatedAt: normalizeTimestampIso(obj.updatedAt, fallbackIso),
      messages,
    };
    const existing = byId.get(entry.id);
    if (!existing || Date.parse(entry.updatedAt) >= Date.parse(existing.updatedAt)) {
      byId.set(entry.id, entry);
    }
  }
  return Array.from(byId.values());
}

export const ASK_UNREAD_LOGS_STORAGE_PREFIX = "nook_ask_unread_logs_v1";
export const ASK_MANUAL_UNREAD_LOGS_STORAGE_PREFIX = "nook_ask_manual_unread_logs_v1";
export const ASK_OFFLINE_QUEUE_STORAGE_PREFIX = "nook_ask_offline_queue_v1";
const MAX_PERSISTED_UNREAD_ASK_LOGS = 100;
const MAX_PENDING_OFFLINE_ASK_ITEMS = 20;

export interface PendingOfflineAskContext {
  effectiveLang: Language | "ALL";
  weakList: string[];
  unlockedBoundary: string;
  baseContext: string;
  defaultHint?: string;
  source: string;
  contextLabel: string;
}

export interface PendingOfflineAskItem {
  logId: string;
  originThreadKey: string;
  baseMessages: AskLogMessage[];
  kind: "text" | "voice";
  promptQuestion?: string;
  userMsg?: AskLogMessage;
  activeQuote?: string | null;
  audioBase64Wav?: string;
  resolvedContext: PendingOfflineAskContext;
  locale: UiLocale;
  queuedAt: string;
}

export function getAskUnreadStorageKey(accountKey: string): string {
  const clean = accountKey.trim() || "local";
  return `${ASK_UNREAD_LOGS_STORAGE_PREFIX}:${clean}`;
}

export function getAskManualUnreadStorageKey(accountKey: string): string {
  const clean = accountKey.trim() || "local";
  return `${ASK_MANUAL_UNREAD_LOGS_STORAGE_PREFIX}:${clean}`;
}

export function getAskOfflineQueueStorageKey(accountKey: string): string {
  const clean = accountKey.trim() || "local";
  return `${ASK_OFFLINE_QUEUE_STORAGE_PREFIX}:${clean}`;
}

export function sanitizeUnreadAskLogIds(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of raw) {
    if (typeof item !== "string") continue;
    const clean = item.trim();
    if (!clean || clean.length > 160 || seen.has(clean)) continue;
    seen.add(clean);
    out.push(clean);
  }
  if (out.length > MAX_PERSISTED_UNREAD_ASK_LOGS) {
    return out.slice(out.length - MAX_PERSISTED_UNREAD_ASK_LOGS);
  }
  return out;
}

export function readPersistedUnreadAskLogIds(accountKey: string): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(getAskUnreadStorageKey(accountKey));
    if (!raw) return [];
    return sanitizeUnreadAskLogIds(JSON.parse(raw) as unknown);
  } catch {
    return [];
  }
}

export function writePersistedUnreadAskLogIds(accountKey: string, ids: string[]): void {
  if (typeof window === "undefined") return;
  try {
    const key = getAskUnreadStorageKey(accountKey);
    const clean = sanitizeUnreadAskLogIds(ids);
    if (clean.length === 0) {
      window.localStorage.removeItem(key);
    } else {
      window.localStorage.setItem(key, JSON.stringify(clean));
    }
  } catch {
    // Ignore storage errors
  }
}

export function readPersistedManualUnreadAskLogIds(accountKey: string): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(getAskManualUnreadStorageKey(accountKey));
    if (!raw) return [];
    return sanitizeUnreadAskLogIds(JSON.parse(raw) as unknown);
  } catch {
    return [];
  }
}

export function writePersistedManualUnreadAskLogIds(accountKey: string, ids: string[]): void {
  if (typeof window === "undefined") return;
  try {
    const key = getAskManualUnreadStorageKey(accountKey);
    const clean = sanitizeUnreadAskLogIds(ids);
    if (clean.length === 0) {
      window.localStorage.removeItem(key);
    } else {
      window.localStorage.setItem(key, JSON.stringify(clean));
    }
  } catch {
    // Ignore storage errors
  }
}

export function sanitizePendingOfflineAskQueue(raw: unknown): PendingOfflineAskItem[] {
  if (!Array.isArray(raw)) return [];
  const byLogId = new Map<string, PendingOfflineAskItem>();
  for (const entry of raw) {
    if (!entry || typeof entry !== "object") continue;
    const obj = entry as Record<string, unknown>;
    const logId = typeof obj.logId === "string" ? obj.logId.trim() : "";
    const originThreadKey =
      typeof obj.originThreadKey === "string" && obj.originThreadKey.trim()
        ? obj.originThreadKey.trim()
        : "";
    const kind = obj.kind === "voice" ? "voice" : obj.kind === "text" ? "text" : null;
    if (!logId || logId.length > 160 || !originThreadKey || !kind) continue;

    const rawCtx = obj.resolvedContext;
    if (!rawCtx || typeof rawCtx !== "object") continue;
    const ctxObj = rawCtx as Record<string, unknown>;
    const effectiveLang: Language | "ALL" =
      ctxObj.effectiveLang === "JP" || ctxObj.effectiveLang === "FR" || ctxObj.effectiveLang === "ALL"
        ? ctxObj.effectiveLang
        : "ALL";
    const baseContext =
      typeof ctxObj.baseContext === "string" && ctxObj.baseContext.trim()
        ? ctxObj.baseContext
        : "General study";
    const source =
      typeof ctxObj.source === "string" && ctxObj.source.trim()
        ? ctxObj.source.trim()
        : originThreadKey;
    const contextLabel = typeof ctxObj.contextLabel === "string" ? ctxObj.contextLabel : "";
    const weakList = Array.isArray(ctxObj.weakList)
      ? ctxObj.weakList.filter((w): w is string => typeof w === "string").slice(0, 15)
      : [];
    const unlockedBoundary =
      typeof ctxObj.unlockedBoundary === "string" ? ctxObj.unlockedBoundary : "";
    const defaultHint =
      typeof ctxObj.defaultHint === "string" && ctxObj.defaultHint.trim()
        ? ctxObj.defaultHint
        : undefined;

    const baseMessages: AskLogMessage[] = Array.isArray(obj.baseMessages)
      ? obj.baseMessages
          .filter((m): m is AskLogMessage => {
            if (!m || typeof m !== "object") return false;
            const mo = m as Record<string, unknown>;
            return (
              typeof mo.id === "string" &&
              (mo.role === "user" || mo.role === "assistant") &&
              typeof mo.text === "string"
            );
          })
          .map((m) => ({ id: m.id, role: m.role, text: m.text }))
      : [];

    const locale: UiLocale = obj.locale === "pt" ? "pt" : "en";
    const queuedAt = normalizeTimestampIso(obj.queuedAt, new Date().toISOString());
    const activeQuote =
      typeof obj.activeQuote === "string" && obj.activeQuote.trim() ? obj.activeQuote : null;

    if (kind === "text") {
      const promptQuestion = typeof obj.promptQuestion === "string" ? obj.promptQuestion.trim() : "";
      const rawUserMsg = obj.userMsg as Record<string, unknown> | undefined;
      const userMsg: AskLogMessage | null =
        rawUserMsg &&
        typeof rawUserMsg === "object" &&
        typeof rawUserMsg.id === "string" &&
        rawUserMsg.role === "user" &&
        typeof rawUserMsg.text === "string" &&
        rawUserMsg.text.trim().length > 0
          ? { id: rawUserMsg.id, role: "user", text: rawUserMsg.text }
          : null;
      if (!promptQuestion || !userMsg) continue;
      byLogId.set(logId, {
        logId,
        originThreadKey,
        baseMessages,
        kind: "text",
        promptQuestion,
        userMsg,
        activeQuote,
        resolvedContext: {
          effectiveLang,
          weakList,
          unlockedBoundary,
          baseContext,
          ...(defaultHint ? { defaultHint } : {}),
          source,
          contextLabel,
        },
        locale,
        queuedAt,
      });
    } else {
      const audioBase64Wav =
        typeof obj.audioBase64Wav === "string" && obj.audioBase64Wav.trim()
          ? obj.audioBase64Wav.trim()
          : "";
      if (!audioBase64Wav) continue;
      byLogId.set(logId, {
        logId,
        originThreadKey,
        baseMessages,
        kind: "voice",
        activeQuote,
        audioBase64Wav,
        resolvedContext: {
          effectiveLang,
          weakList,
          unlockedBoundary,
          baseContext,
          ...(defaultHint ? { defaultHint } : {}),
          source,
          contextLabel,
        },
        locale,
        queuedAt,
      });
    }
  }
  const values = Array.from(byLogId.values());
  if (values.length > MAX_PENDING_OFFLINE_ASK_ITEMS) {
    return values.slice(values.length - MAX_PENDING_OFFLINE_ASK_ITEMS);
  }
  return values;
}

export function readPersistedPendingOfflineAskQueue(accountKey: string): PendingOfflineAskItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(getAskOfflineQueueStorageKey(accountKey));
    if (!raw) return [];
    return sanitizePendingOfflineAskQueue(JSON.parse(raw) as unknown);
  } catch {
    return [];
  }
}

export function writePersistedPendingOfflineAskQueue(
  accountKey: string,
  items: PendingOfflineAskItem[]
): void {
  if (typeof window === "undefined") return;
  try {
    const key = getAskOfflineQueueStorageKey(accountKey);
    const clean = sanitizePendingOfflineAskQueue(items);
    if (clean.length === 0) {
      window.localStorage.removeItem(key);
    } else {
      window.localStorage.setItem(key, JSON.stringify(clean));
    }
  } catch {
    // Ignore storage quota or serialization errors
  }
}

