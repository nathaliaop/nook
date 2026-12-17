export interface AskMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  transcribing?: boolean;
}

export type AskThreadStore = Record<string, AskMessage[]>;

export function getStudyThreadKey(itemId: string, variantSlot?: number): string {
  if (typeof variantSlot === "number" && Number.isFinite(variantSlot) && variantSlot > 0) {
    return `study:${itemId}:v${Math.floor(variantSlot)}`;
  }
  return `study:${itemId}`;
}

export function parseStudyThreadKey(
  threadKey: string
): { itemId: string; variantSlot: number | null } | null {
  let raw: string | null = null;
  if (threadKey.startsWith("study:")) {
    raw = threadKey.slice("study:".length);
  } else if (threadKey.startsWith("practice:")) {
    const rest = threadKey.slice("practice:".length);
    const sep = rest.indexOf(":");
    if (sep >= 0) {
      raw = rest.slice(sep + 1);
    }
  }
  if (!raw) return null;
  const match = raw.match(/^(.*):v(\d+)$/);
  if (match && match[1]) {
    return {
      itemId: match[1],
      variantSlot: Number.parseInt(match[2], 10),
    };
  }
  return { itemId: raw, variantSlot: null };
}

export function getLessonRecapThreadKey(unitId: string, defiLessonIndex?: number): string {
  return defiLessonIndex !== undefined ? `lesson:${unitId}:${defiLessonIndex}` : `lesson:${unitId}`;
}

export function getLessonPracticeThreadKey(unitId: string, itemId: string): string {
  return `practice:${unitId}:${itemId}`;
}

export function getDeskTabThreadKey(tab: "read" | "watch" | "essays" | "chat"): string {
  if (tab === "read") return "desk:read:shelf";
  if (tab === "watch") return "desk:watch:shelf";
  return `desk:${tab}`;
}

export function getDeskStoryThreadKey(storyId: string): string {
  return `desk:read:story:${storyId}`;
}

export function getDeskVideoThreadKey(videoId: string): string {
  return `desk:watch:video:${videoId}`;
}

export function getDeskEssayPromptThreadKey(
  language: "JP" | "FR",
  promptIndex: number
): string {
  const safeIndex = Math.max(0, Math.floor(promptIndex));
  return `desk:essays:${language}:prompt-${safeIndex}`;
}

export function getDeskEssaysArchiveThreadKey(
  langFilter: "JP" | "FR" | "ALL" = "ALL"
): string {
  return langFilter === "ALL"
    ? "desk:essays:archive"
    : `desk:essays:archive:${langFilter}`;
}

function slugifyChatTopic(raw: string): string {
  const normalized = raw
    .trim()
    .toLowerCase()
    .replace(/[\s/\\:?&#]+/g, "-")
    .replace(/[^\p{L}\p{N}-]+/gu, "")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 48);
  return normalized || "custom";
}

export function getDeskChatLobbyThreadKey(language: "JP" | "FR"): string {
  return `desk:chat:${language}:lobby`;
}

export function getDeskChatTopicThreadKey(
  language: "JP" | "FR",
  topic: string
): string {
  return `desk:chat:${language}:topic:${slugifyChatTopic(topic)}`;
}

export function getDeskChatArchiveThreadKey(
  langFilter: "JP" | "FR" | "ALL" = "ALL"
): string {
  return langFilter === "ALL"
    ? "desk:chat:archive"
    : `desk:chat:archive:${langFilter}`;
}

export function appendMessageToThread(
  store: AskThreadStore,
  key: string,
  message: AskMessage
): AskThreadStore {
  const existing = store[key] ?? [];
  return {
    ...store,
    [key]: [...existing, message],
  };
}

export function updateMessageInThread(
  store: AskThreadStore,
  key: string,
  messageId: string,
  patch: Partial<Pick<AskMessage, "text" | "transcribing">>
): AskThreadStore {
  const existing = store[key];
  if (!existing || existing.length === 0) return store;
  let changed = false;
  const next = existing.map((msg) => {
    if (msg.id !== messageId) return msg;
    changed = true;
    return { ...msg, ...patch };
  });
  return changed ? { ...store, [key]: next } : store;
}

export function removeMessageFromThread(
  store: AskThreadStore,
  key: string,
  messageId: string
): AskThreadStore {
  const existing = store[key];
  if (!existing || existing.length === 0) return store;
  const filtered = existing.filter((msg) => msg.id !== messageId);
  if (filtered.length === existing.length) return store;
  return {
    ...store,
    [key]: filtered,
  };
}

export function clearThreadFromStore(
  store: AskThreadStore,
  key: string
): AskThreadStore {
  if (!(key in store)) return store;
  const next = { ...store };
  delete next[key];
  return next;
}
