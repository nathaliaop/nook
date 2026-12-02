export interface AskMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
}

export type AskThreadStore = Record<string, AskMessage[]>;

export function getStudyThreadKey(itemId: string): string {
  return `study:${itemId}`;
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

export function clearThreadFromStore(
  store: AskThreadStore,
  key: string
): AskThreadStore {
  if (!(key in store)) return store;
  const next = { ...store };
  delete next[key];
  return next;
}
