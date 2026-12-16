import { AI_INPUT_LIMITS } from "@/lib/ai/input-limits";
import type {
  ChatDraftEntry,
  ChatDraftMessage,
  ChatDraftSlot,
  ClearedChatDraftTombstone,
  DeskDraftsState,
  EssayDraftEntry,
  Language,
} from "@/types/nook";

const LANGUAGES: readonly Language[] = ["JP", "FR"];
const MAX_CHAT_MESSAGES = 40;
const MAX_CHAT_MESSAGE_CHARS = 2000;
const MAX_PRONUNCIATION_NOTES = 40;
const MAX_TOPIC_CHARS = AI_INPUT_LIMITS.chatTopicChars;
const MAX_GRAMMAR_CHARS = 160;

export function isClearedChatDraft(
  slot: ChatDraftSlot | undefined | null
): slot is ClearedChatDraftTombstone {
  return Boolean(slot && "clearedAt" in slot && typeof slot.clearedAt === "string");
}

export function getChatDraftTimestampMs(slot: ChatDraftSlot | undefined | null): number {
  if (!slot) return -1;
  const iso = isClearedChatDraft(slot) ? slot.clearedAt : slot.savedAt;
  const parsed = Date.parse(iso);
  return Number.isFinite(parsed) ? parsed : -1;
}

function getEssayDraftTimestampMs(entry: EssayDraftEntry | undefined | null): number {
  if (!entry) return -1;
  const parsed = Date.parse(entry.updatedAt);
  return Number.isFinite(parsed) ? parsed : -1;
}

export function sanitizeEssayDraftEntry(raw: unknown): EssayDraftEntry | undefined {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return undefined;
  const obj = raw as { text?: unknown; updatedAt?: unknown };
  if (typeof obj.text !== "string") return undefined;
  if (typeof obj.updatedAt !== "string" || !Number.isFinite(Date.parse(obj.updatedAt))) {
    return undefined;
  }
  return {
    text: obj.text.slice(0, AI_INPUT_LIMITS.essayChars),
    updatedAt: obj.updatedAt,
  };
}

export function sanitizeChatDraftSlot(raw: unknown): ChatDraftSlot | undefined {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return undefined;
  const obj = raw as Record<string, unknown>;

  if (typeof obj.clearedAt === "string" && Number.isFinite(Date.parse(obj.clearedAt))) {
    return { clearedAt: obj.clearedAt };
  }

  if (typeof obj.activeTopic !== "string" || !obj.activeTopic.trim()) return undefined;
  if (!Array.isArray(obj.messages) || obj.messages.length === 0) return undefined;
  if (typeof obj.savedAt !== "string" || !Number.isFinite(Date.parse(obj.savedAt))) {
    return undefined;
  }

  const allMessages: ChatDraftMessage[] = [];
  for (const m of obj.messages) {
    if (!m || typeof m !== "object" || Array.isArray(m)) continue;
    const msg = m as { role?: unknown; text?: unknown };
    if ((msg.role === "assistant" || msg.role === "user") && typeof msg.text === "string") {
      allMessages.push({
        role: msg.role,
        text: msg.text.slice(0, MAX_CHAT_MESSAGE_CHARS),
      });
    }
  }
  const messages = allMessages.slice(-MAX_CHAT_MESSAGES);
  if (messages.length === 0) return undefined;

  const cat = obj.activeCategory;
  const activeCategory: ChatDraftEntry["activeCategory"] =
    cat === "favorites" || cat === "grammar" || cat === "challenge" || cat === "custom"
      ? cat
      : "favorites";

  const pronunciationNotes = Array.isArray(obj.pronunciationNotes)
    ? obj.pronunciationNotes
        .filter((n): n is string => typeof n === "string" && n.trim().length > 0)
        .slice(-MAX_PRONUNCIATION_NOTES)
        .map((n) => n.slice(0, 400))
    : [];

  const inferredTurns = messages.filter((m) => m.role === "user").length;
  const maxConsistentTurns =
    messages.length < MAX_CHAT_MESSAGES || inferredTurns < 4 ? inferredTurns : 40;
  const userTurnCount =
    typeof obj.userTurnCount === "number" && Number.isFinite(obj.userTurnCount) && obj.userTurnCount >= 0
      ? Math.min(maxConsistentTurns, Math.floor(obj.userTurnCount))
      : Math.min(40, inferredTurns);
  const turnLimit =
    typeof obj.turnLimit === "number" && Number.isFinite(obj.turnLimit) && obj.turnLimit >= 1
      ? Math.max(3, Math.min(40, Math.floor(obj.turnLimit)))
      : 5;

  return {
    activeTopic: obj.activeTopic.trim().slice(0, MAX_TOPIC_CHARS),
    ...(typeof obj.activeGrammar === "string" && obj.activeGrammar.trim()
      ? { activeGrammar: obj.activeGrammar.trim().slice(0, MAX_GRAMMAR_CHARS) }
      : {}),
    activeCategory,
    messages,
    pronunciationNotes,
    userTurnCount,
    turnLimit,
    shouldWrapUp:
      Boolean(obj.shouldWrapUp) && userTurnCount >= 4 && inferredTurns >= 4 && messages.length >= 2,
    savedAt: obj.savedAt,
  };
}

export function sanitizeDeskDrafts(raw: unknown): DeskDraftsState | undefined {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return undefined;
  const obj = raw as { essays?: unknown; chats?: unknown };

  const essays: Partial<Record<Language, EssayDraftEntry>> = {};
  if (obj.essays && typeof obj.essays === "object" && !Array.isArray(obj.essays)) {
    const rawEssays = obj.essays as Record<string, unknown>;
    for (const lang of LANGUAGES) {
      const clean = sanitizeEssayDraftEntry(rawEssays[lang]);
      if (clean) essays[lang] = clean;
    }
  }

  const chats: Partial<Record<Language, ChatDraftSlot>> = {};
  if (obj.chats && typeof obj.chats === "object" && !Array.isArray(obj.chats)) {
    const rawChats = obj.chats as Record<string, unknown>;
    for (const lang of LANGUAGES) {
      const clean = sanitizeChatDraftSlot(rawChats[lang]);
      if (clean) chats[lang] = clean;
    }
  }

  const hasEssays = Object.keys(essays).length > 0;
  const hasChats = Object.keys(chats).length > 0;
  if (!hasEssays && !hasChats) return undefined;

  return {
    ...(hasEssays ? { essays } : {}),
    ...(hasChats ? { chats } : {}),
  };
}

/**
 * Merge two DeskDraftsState snapshots per language using newest-wins timestamps.
 * Ensures Device A editing a JP essay and Device B editing a FR chat (or clearing a JP chat)
 * never clobber each other when syncing across devices.
 */
export function mergeDeskDrafts(
  base?: DeskDraftsState,
  incoming?: DeskDraftsState
): DeskDraftsState | undefined {
  const cleanBase = sanitizeDeskDrafts(base);
  const cleanIncoming = sanitizeDeskDrafts(incoming);
  if (!cleanBase) return cleanIncoming;
  if (!cleanIncoming) return cleanBase;

  const essays: Partial<Record<Language, EssayDraftEntry>> = {};
  for (const lang of LANGUAGES) {
    const a = cleanBase.essays?.[lang];
    const b = cleanIncoming.essays?.[lang];
    if (a && b) {
      essays[lang] = getEssayDraftTimestampMs(b) >= getEssayDraftTimestampMs(a) ? b : a;
    } else if (b) {
      essays[lang] = b;
    } else if (a) {
      essays[lang] = a;
    }
  }

  const chats: Partial<Record<Language, ChatDraftSlot>> = {};
  for (const lang of LANGUAGES) {
    const a = cleanBase.chats?.[lang];
    const b = cleanIncoming.chats?.[lang];
    if (a && b) {
      chats[lang] = getChatDraftTimestampMs(b) >= getChatDraftTimestampMs(a) ? b : a;
    } else if (b) {
      chats[lang] = b;
    } else if (a) {
      chats[lang] = a;
    }
  }

  const hasEssays = Object.keys(essays).length > 0;
  const hasChats = Object.keys(chats).length > 0;
  if (!hasEssays && !hasChats) return undefined;

  return {
    ...(hasEssays ? { essays } : {}),
    ...(hasChats ? { chats } : {}),
  };
}
