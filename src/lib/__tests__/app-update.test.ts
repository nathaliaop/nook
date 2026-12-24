import { describe, expect, it, vi } from "vitest";
import {
  AUTO_RELOAD_GUARD_KEY,
  clearStaleAutoReloadGuard,
  fetchServerBuildId,
  hasAttemptedReloadForBuild,
  isNewerBuildAvailable,
  isSafeToAutoReload,
  markAutoReloadAttempted,
} from "@/lib/app-update";
import { GET as getVersionRoute } from "@/app/api/version/route";

function createMemoryStorage(): Storage {
  const store = new Map<string, string>();
  return {
    get length() {
      return store.size;
    },
    clear() {
      store.clear();
    },
    getItem(key: string) {
      return store.has(key) ? store.get(key)! : null;
    },
    key(index: number) {
      return Array.from(store.keys())[index] ?? null;
    },
    removeItem(key: string) {
      store.delete(key);
    },
    setItem(key: string, value: string) {
      store.set(key, String(value));
    },
  };
}

function createFakeDoc(opts: {
  activeTag?: string;
  activeInputType?: string;
  contentEditable?: boolean;
  playingMedia?: boolean;
  ariaBusy?: boolean;
}): Document {
  const activeElement = opts.activeTag
    ? ({
        tagName: opts.activeTag,
        getAttribute: (name: string) => (name === "type" ? opts.activeInputType ?? null : null),
        isContentEditable: Boolean(opts.contentEditable),
      } as unknown as HTMLElement)
    : null;

  const mediaList = opts.playingMedia
    ? [{ paused: false, ended: false }]
    : [{ paused: true, ended: false }];

  return {
    activeElement,
    querySelectorAll: (selector: string) => (selector === "audio, video" ? mediaList : []),
    querySelector: (selector: string) =>
      selector === '[aria-busy="true"]' && opts.ariaBusy ? {} : null,
  } as unknown as Document;
}

describe("app auto-refresh helpers", () => {
  it("detects newer builds only for non-dev differing IDs", () => {
    expect(isNewerBuildAvailable("sha-1", "sha-2")).toBe(true);
    expect(isNewerBuildAvailable("sha-1", "sha-1")).toBe(false);
    expect(isNewerBuildAvailable("dev", "sha-2")).toBe(false);
    expect(isNewerBuildAvailable("sha-1", "dev")).toBe(false);
    expect(isNewerBuildAvailable("sha-1", null)).toBe(false);
  });

  it("prevents infinite reload loops via sessionStorage guard and clears once updated", () => {
    const storage = createMemoryStorage();
    expect(hasAttemptedReloadForBuild(storage, "sha-2")).toBe(false);

    markAutoReloadAttempted(storage, "sha-2");
    expect(storage.getItem(AUTO_RELOAD_GUARD_KEY)).toBe("sha-2");
    expect(hasAttemptedReloadForBuild(storage, "sha-2")).toBe(true);
    expect(hasAttemptedReloadForBuild(storage, "sha-3")).toBe(false);

    // Booting on sha-1 should keep the sha-2 guard; booting on sha-2 clears it
    clearStaleAutoReloadGuard(storage, "sha-1");
    expect(hasAttemptedReloadForBuild(storage, "sha-2")).toBe(true);
    clearStaleAutoReloadGuard(storage, "sha-2");
    expect(hasAttemptedReloadForBuild(storage, "sha-2")).toBe(false);
  });

  it("blocks auto-reload when offline, recording, waiting on Ask, typing, or playing media", () => {
    const idleDoc = createFakeDoc({});
    expect(isSafeToAutoReload(idleDoc, { online: true, isRecording: false, isAskLoading: false })).toBe(true);
    expect(isSafeToAutoReload(idleDoc, { online: false })).toBe(false);
    expect(isSafeToAutoReload(idleDoc, { online: true, isRecording: true })).toBe(false);
    expect(isSafeToAutoReload(idleDoc, { online: true, isAskLoading: true })).toBe(false);

    expect(isSafeToAutoReload(createFakeDoc({ activeTag: "TEXTAREA" }))).toBe(false);
    expect(isSafeToAutoReload(createFakeDoc({ activeTag: "INPUT", activeInputType: "text" }))).toBe(false);
    expect(isSafeToAutoReload(createFakeDoc({ activeTag: "INPUT", activeInputType: "checkbox" }))).toBe(true);
    expect(isSafeToAutoReload(createFakeDoc({ activeTag: "DIV", contentEditable: true }))).toBe(false);
    expect(isSafeToAutoReload(createFakeDoc({ playingMedia: true }))).toBe(false);
    expect(isSafeToAutoReload(createFakeDoc({ ariaBusy: true }))).toBe(false);
  });

  it("fetches server build ID cleanly with no-store cache", async () => {
    const mockFetch = vi.fn(async () => ({
      ok: true,
      json: async () => ({ buildId: "abc123" }),
    })) as unknown as typeof fetch;

    const id = await fetchServerBuildId(mockFetch);
    expect(id).toBe("abc123");
    expect(mockFetch).toHaveBeenCalledWith(
      "/api/version",
      expect.objectContaining({ cache: "no-store" })
    );
  });

  it("/api/version returns buildId with strict no-store Cache-Control", async () => {
    const res = await getVersionRoute();
    expect(res.status).toBe(200);
    expect(res.headers.get("cache-control")).toContain("no-store");
    const body = (await res.json()) as { buildId?: string };
    expect(typeof body.buildId).toBe("string");
    expect((body.buildId ?? "").length).toBeGreaterThan(0);
  });

  it("restricts auto-refresh on update strictly to admin users", async () => {
    const idleDoc = createFakeDoc({});
    expect(isSafeToAutoReload(idleDoc, { isAdmin: false, online: true })).toBe(false);
    expect(isSafeToAutoReload(idleDoc, { isAdmin: true, online: true })).toBe(true);

    const fs = await import("node:fs");
    const path = await import("node:path");
    const pwaSrc = fs.readFileSync(
      path.join(process.cwd(), "src/components/PwaRegistrar.tsx"),
      "utf8"
    );
    expect(pwaSrc).toContain("const { isAdmin } = useNook();");
    expect(pwaSrc).toContain("if (!isAdminRef.current) return false;");
    expect(pwaSrc).toContain("isAdmin: isAdminRef.current");
    expect(pwaSrc).toContain("if (disposed || versionCheckInFlight || !isAdminRef.current) return;");
  });
});

