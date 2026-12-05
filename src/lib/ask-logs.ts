import type { AskLogEntry, AskLogMessage, Language } from "@/types/nook";

export const MAX_RECENT_ASK_LOGS = 30;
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
 * Starred entries are preserved indefinitely; unstarred recent entries are capped at MAX_RECENT_ASK_LOGS.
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
    threadKey: entry.threadKey,
    title: existing?.title || entry.title,
    language: entry.language,
    contextLabel: entry.contextLabel,
    starred: existing?.starred ?? false,
    createdAt: existing?.createdAt ?? nowIso,
    updatedAt: nowIso,
    messages: entry.messages.map((m) => ({ id: m.id, role: m.role, text: m.text })),
  };

  const merged = [nextItem, ...list.filter((item) => item.id !== entry.id)].sort((a, b) =>
    b.updatedAt.localeCompare(a.updatedAt)
  );

  // Preserve all starred logs; cap only unstarred recent logs at MAX_RECENT_ASK_LOGS
  let unstarredSeen = 0;
  return merged.filter((item) => {
    if (item.starred) return true;
    unstarredSeen += 1;
    return unstarredSeen <= MAX_RECENT_ASK_LOGS;
  });
}

export function toggleAskLogStar(
  logs: AskLogEntry[] | undefined,
  logId: string
): AskLogEntry[] {
  const list = Array.isArray(logs) ? logs : [];
  return list.map((item) =>
    item.id === logId ? { ...item, starred: !item.starred } : item
  );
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
