export const VERSION_CHECK_THROTTLE_MS = 60 * 1000;
export const AUTO_RELOAD_GUARD_KEY = "nook_auto_reload_build_v1";

const NON_TEXT_INPUT_TYPES = new Set([
  "button",
  "checkbox",
  "color",
  "file",
  "hidden",
  "image",
  "radio",
  "range",
  "reset",
  "submit",
]);

export function getClientBuildId(): string {
  return process.env.NEXT_PUBLIC_APP_BUILD_ID || "dev";
}

export function isNewerBuildAvailable(
  clientBuildId: string,
  serverBuildId: string | null | undefined
): boolean {
  if (!clientBuildId || clientBuildId === "dev") return false;
  if (!serverBuildId || serverBuildId === "dev") return false;
  return serverBuildId !== clientBuildId;
}

export function hasAttemptedReloadForBuild(
  storage: Pick<Storage, "getItem"> | null | undefined,
  targetBuildId: string
): boolean {
  if (!storage || !targetBuildId) return false;
  try {
    return storage.getItem(AUTO_RELOAD_GUARD_KEY) === targetBuildId;
  } catch {
    return false;
  }
}

export function markAutoReloadAttempted(
  storage: Pick<Storage, "setItem"> | null | undefined,
  targetBuildId: string
): void {
  if (!storage || !targetBuildId) return;
  try {
    storage.setItem(AUTO_RELOAD_GUARD_KEY, targetBuildId);
  } catch {
    // Ignore storage quota or restricted-mode errors
  }
}

export function clearStaleAutoReloadGuard(
  storage: Pick<Storage, "getItem" | "removeItem"> | null | undefined,
  currentBuildId: string
): void {
  if (!storage || !currentBuildId) return;
  try {
    if (storage.getItem(AUTO_RELOAD_GUARD_KEY) === currentBuildId) {
      storage.removeItem(AUTO_RELOAD_GUARD_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}

// Components holding unsaved in-memory work (recorded Speak clips, in-flight AI grading,
// playing YouTube iframes, detached TTS audio) register a hold so a newer deploy is never
// applied via window.location.reload() underneath them.
const autoReloadHolds = new Set<string>();

export function setAutoReloadHold(key: string, active: boolean): void {
  if (!key) return;
  if (active) autoReloadHolds.add(key);
  else autoReloadHolds.delete(key);
}

export function hasAutoReloadHolds(): boolean {
  return autoReloadHolds.size > 0;
}

export interface AutoReloadSafetyOptions {
  isAdmin?: boolean;
  online?: boolean;
  isRecording?: boolean;
  isAskLoading?: boolean;
  hasHolds?: boolean;
}

export function isSafeToAutoReload(
  doc: Document | null | undefined,
  options: AutoReloadSafetyOptions = {}
): boolean {
  if (options.isAdmin === false) return false;
  if (options.online === false) return false;
  if (options.isRecording) return false;
  if (options.isAskLoading) return false;
  if (options.hasHolds) return false;
  if (!doc) return true;

  const active = doc.activeElement as HTMLElement | null;
  if (active) {
    const tag = active.tagName?.toUpperCase();
    if (tag === "TEXTAREA" || tag === "SELECT" || tag === "IFRAME") return false;
    if (tag === "INPUT") {
      const inputType = (active.getAttribute("type") || "text").toLowerCase();
      if (!NON_TEXT_INPUT_TYPES.has(inputType)) return false;
    }
    if (active.isContentEditable) return false;
  }

  const mediaNodes = doc.querySelectorAll("audio, video");
  for (const node of mediaNodes) {
    const media = node as HTMLMediaElement;
    if (!media.paused && !media.ended) return false;
  }

  if (doc.querySelector('[aria-busy="true"]')) return false;

  return true;
}

export async function fetchServerBuildId(
  fetchImpl: typeof fetch = fetch
): Promise<string | null> {
  try {
    const res = await fetchImpl("/api/version", {
      method: "GET",
      cache: "no-store",
      credentials: "same-origin",
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { buildId?: unknown };
    return typeof data?.buildId === "string" && data.buildId.trim()
      ? data.buildId.trim()
      : null;
  } catch {
    return null;
  }
}
