import type { AskLogEntry, AskLogMessage, Language } from "@/types/nook";

export const LOCAL_CACHE_RECENT_ASK_LOGS = 50;
const MAX_TITLE_CHARS = 58;

/**
 * Derive a short, readable title for an Ask nook thread from its first user message
 * (with fallback to the page context label). Runs synchronously with zero extra AI calls.
 */
export function deriveAskLogTitle(firstUserText: string, contextLabel?: string): string {
  const cleaned = firstUserText
    .replace(/\s+/g, " ")
    .replace(/^["'“”‘’]+|["'“”‘’]+$/g, "")
    .replace(
      /^(?:can you |could you |please |por favor |você pode |me )?(?:explain|tell me|help me understand|explica|explique|me explique|qual a diferença|what is|what's|what’s)\s+/i,
      ""
    )
    .replace(/[?!.]+$/g, "")
    .trim();

  const base = cleaned || (contextLabel ?? "").trim() || "Ask nook note";
  const capitalized = base.charAt(0).toUpperCase() + base.slice(1);
  if (capitalized.length <= MAX_TITLE_CHARS) return capitalized;
  return `${capitalized.slice(0, MAX_TITLE_CHARS - 1).trimEnd()}…`;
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

  return [nextItem, ...list.filter((item) => item.id !== entry.id)].sort((a, b) =>
    b.updatedAt.localeCompare(a.updatedAt)
  );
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
  const sorted = [...list].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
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
    if (!existing || item.updatedAt >= existing.updatedAt) {
      byId.set(item.id, item);
    }
  }
  return Array.from(byId.values()).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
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
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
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
  const cleaned: AskLogEntry[] = [];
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
    cleaned.push({
      id: obj.id,
      threadKey: typeof obj.threadKey === "string" ? obj.threadKey : "global",
      title: typeof obj.title === "string" && obj.title.trim() ? obj.title : "Ask nook note",
      language: lang,
      contextLabel: typeof obj.contextLabel === "string" ? obj.contextLabel : "",
      starred: Boolean(obj.starred),
      createdAt:
        typeof obj.createdAt === "string" ? obj.createdAt : new Date().toISOString(),
      updatedAt:
        typeof obj.updatedAt === "string" ? obj.updatedAt : new Date().toISOString(),
      messages,
    });
  }
  return cleaned;
}
