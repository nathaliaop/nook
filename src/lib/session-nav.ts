export type DeskTabKey = "read" | "watch" | "chat" | "essays";
export type GardenRootsTabKey = "all" | "maint" | "sprint" | "vocab" | "external";

export const LAST_DESK_STORAGE_KEY = "nook_last_desk_path";
export const GARDEN_ROOTS_TAB_STORAGE_KEY = "nook_garden_roots_tab";
export const DESK_PATH_CHANGE_EVENT = "nook:desk-path-change";
export const DESK_CLOSE_ITEM_EVENT = "nook:desk-close-item";

const VALID_DESK_TABS = new Set<DeskTabKey>(["read", "watch", "chat", "essays"]);
const VALID_GARDEN_ROOTS_TABS = new Set<GardenRootsTabKey>([
  "all",
  "maint",
  "sprint",
  "vocab",
  "external",
]);

export function parseDeskTabKey(raw: string | null | undefined): DeskTabKey | null {
  if (!raw) return null;
  return VALID_DESK_TABS.has(raw as DeskTabKey) ? (raw as DeskTabKey) : null;
}

/**
 * Normalize a Desk route (/desk, /essays, /chat) and its query params into a
 * canonical `/desk?tab=...` path safe to store in sessionStorage.
 */
export function normalizeDeskPath(pathname: string, search = ""): string | null {
  if (pathname === "/essays") return "/desk?tab=essays";
  if (pathname === "/chat") return "/desk?tab=chat";
  if (pathname !== "/desk") return null;

  const params = new URLSearchParams(search);
  const tab = parseDeskTabKey(params.get("tab")) ?? "read";
  const out = new URLSearchParams();
  out.set("tab", tab);

  if (tab === "read") {
    const story = params.get("story")?.trim();
    const view = params.get("view")?.trim();
    if (story) out.set("story", story);
    if (view === "read") out.set("view", view);
  } else if (tab === "watch") {
    const video = params.get("video")?.trim();
    const view = params.get("view")?.trim();
    if (video) out.set("video", video);
    if (view === "watched") out.set("view", view);
  }

  return `/desk?${out.toString()}`;
}

export function normalizeStoredDeskPath(raw: string | null | undefined): string | null {
  if (!raw || !raw.startsWith("/")) return null;
  const qIdx = raw.indexOf("?");
  const pathname = qIdx === -1 ? raw : raw.slice(0, qIdx);
  const search = qIdx === -1 ? "" : raw.slice(qIdx);
  return normalizeDeskPath(pathname, search);
}

export function hasDeskOpenItem(deskPath: string | null | undefined): boolean {
  const normalized = normalizeStoredDeskPath(deskPath);
  if (!normalized) return false;
  const qIdx = normalized.indexOf("?");
  if (qIdx === -1) return false;
  const params = new URLSearchParams(normalized.slice(qIdx + 1));
  return Boolean(params.get("story") || params.get("video"));
}

/**
 * Remove open story/video params from a Desk path while preserving the active
 * Desk tab and shelf filter view.
 */
export function stripDeskOpenItem(deskPath: string | null | undefined): string {
  const normalized = normalizeStoredDeskPath(deskPath);
  if (!normalized) return "/desk";
  const qIdx = normalized.indexOf("?");
  const params = new URLSearchParams(qIdx === -1 ? "" : normalized.slice(qIdx + 1));
  params.delete("story");
  params.delete("video");
  const query = params.toString();
  return query ? `/desk?${query}` : "/desk";
}

export function readLastDeskPath(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return normalizeStoredDeskPath(window.sessionStorage.getItem(LAST_DESK_STORAGE_KEY));
  } catch {
    return null;
  }
}

export function saveLastDeskPath(path: string): string | null {
  const normalized = normalizeStoredDeskPath(path);
  if (!normalized) return null;
  if (typeof window !== "undefined") {
    try {
      window.sessionStorage.setItem(LAST_DESK_STORAGE_KEY, normalized);
    } catch {
      // Ignore storage errors
    }
    try {
      window.dispatchEvent(
        new CustomEvent(DESK_PATH_CHANGE_EVENT, { detail: { path: normalized } })
      );
    } catch {
      // Ignore custom event errors
    }
  }
  return normalized;
}

export function clearLastDeskPath(): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.removeItem(LAST_DESK_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}

export function parseGardenRootsTab(
  raw: string | null | undefined
): GardenRootsTabKey | null {
  if (!raw) return null;
  return VALID_GARDEN_ROOTS_TABS.has(raw as GardenRootsTabKey)
    ? (raw as GardenRootsTabKey)
    : null;
}

export function readGardenRootsTab(): GardenRootsTabKey | null {
  if (typeof window === "undefined") return null;
  try {
    return parseGardenRootsTab(window.sessionStorage.getItem(GARDEN_ROOTS_TAB_STORAGE_KEY));
  } catch {
    return null;
  }
}

export function saveGardenRootsTab(tab: GardenRootsTabKey): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(GARDEN_ROOTS_TAB_STORAGE_KEY, tab);
  } catch {
    // Ignore storage errors
  }
}

export function clearGardenRootsTab(): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.removeItem(GARDEN_ROOTS_TAB_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}
