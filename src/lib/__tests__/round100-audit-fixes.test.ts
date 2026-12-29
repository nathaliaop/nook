import fs from "node:fs";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import {
  hasAutoReloadHolds,
  isSafeToAutoReload,
  setAutoReloadHold,
} from "@/lib/app-update";
import {
  getInflightWatchCaptionPrewarm,
  getWatchCaptionPrewarmKey,
  trackWatchCaptionPrewarm,
} from "@/lib/watch-subtitles";
import { buildMonologueTranscript } from "@/lib/ai/openrouter";

function readSrc(relPath: string): string {
  return fs.readFileSync(path.join(process.cwd(), relPath), "utf8");
}

function fakeDoc(activeTag: string | null): Document {
  return {
    activeElement: activeTag
      ? {
          tagName: activeTag,
          getAttribute: () => null,
          isContentEditable: false,
        }
      : null,
    querySelectorAll: () => [] as unknown as NodeListOf<Element>,
    querySelector: () => null,
  } as unknown as Document;
}

describe("Round 100 - Pass 2 skeptical verification fixes", () => {
  describe("PWA auto-reload holds for in-memory work", () => {
    afterEach(() => {
      setAutoReloadHold("test-a", false);
      setAutoReloadHold("test-b", false);
    });

    it("tracks holds by key and only clears when every holder releases", () => {
      expect(hasAutoReloadHolds()).toBe(false);
      setAutoReloadHold("test-a", true);
      setAutoReloadHold("test-b", true);
      expect(hasAutoReloadHolds()).toBe(true);
      setAutoReloadHold("test-a", false);
      expect(hasAutoReloadHolds()).toBe(true);
      setAutoReloadHold("test-b", false);
      expect(hasAutoReloadHolds()).toBe(false);
    });

    it("refuses to reload while a hold is active or a YouTube iframe has focus", () => {
      expect(isSafeToAutoReload(fakeDoc("BUTTON"), { hasHolds: false })).toBe(true);
      expect(isSafeToAutoReload(fakeDoc("BUTTON"), { hasHolds: true })).toBe(false);
      expect(isSafeToAutoReload(fakeDoc("IFRAME"))).toBe(false);
    });

    it("keeps auto-reload disabled in PwaRegistrar and wires hold registry into in-memory-work surfaces", () => {
      expect(readSrc("src/components/PwaRegistrar.tsx")).not.toContain(
        "window.location.reload()"
      );
      const mono = readSrc("src/components/essays/VoiceMonologuePanel.tsx");
      expect(mono).toMatch(/useAutoReloadHold\(\s*!result &&/);
      expect(mono).toContain("recordedClips.length > 0");
      expect(mono).toContain("lastSubmittedClips !== null");
      expect(readSrc("src/components/desk/EssaysPanel.tsx")).toContain(
        "useAutoReloadHold(submittingByLang.JP || submittingByLang.FR)"
      );
      expect(readSrc("src/components/desk/WatchVideoView.tsx")).toContain(
        "useAutoReloadHold(isPlaying)"
      );
      expect(readSrc("src/components/study/SpeakCard.tsx")).toContain(
        "useAutoReloadHold(checking)"
      );
    });
  });

  describe("Speak grading survives panel unmount", () => {
    it("does not abort the in-flight grade on unmount and still saves when unmounted", () => {
      const mono = readSrc("src/components/essays/VoiceMonologuePanel.tsx");
      const unmountStart = mono.indexOf("mountedRef.current = false;");
      const unmountEnd = mono.indexOf("dispatchDeskActivity(null);", unmountStart);
      expect(unmountStart).toBeGreaterThan(0);
      const unmountBody = mono.slice(unmountStart, unmountEnd);
      expect(unmountBody).not.toContain("abortRef.current?.abort()");

      const mergeIdx = mono.indexOf("mergeMonologueBatchResults(batchResults)");
      const saveIdx = mono.indexOf("onSaveCompletedMonologue(", mergeIdx);
      const preSave = mono.slice(mergeIdx, saveIdx);
      expect(preSave).not.toContain("!mountedRef.current");
      const postSave = mono.slice(saveIdx, mono.indexOf("setResult(enrichedResult)", saveIdx));
      expect(postSave).toContain("!mountedRef.current");
    });
  });

  describe("Speak transcripts keep one paragraph per recorded step", () => {
    it("keeps silent clip slots so later answers stay under their own prompt", () => {
      expect(buildMonologueTranscript(["Bonjour.", "", "Merci."], undefined)).toBe(
        "Bonjour.\n\n\u2026\n\nMerci."
      );
    });

    it("collapses blank lines inside a clip, including the single-transcript path", () => {
      expect(buildMonologueTranscript(["Un.\n\nDeux.", "Trois."], undefined)).toBe(
        "Un.\nDeux.\n\nTrois."
      );
      expect(buildMonologueTranscript(undefined, "  Un.\n \nDeux.  ")).toBe("Un.\nDeux.");
    });

    it("returns empty when no clip has speech", () => {
      expect(buildMonologueTranscript(["", "  "], "")).toBe("");
      expect(buildMonologueTranscript([null, 3], undefined)).toBe("");
    });
  });

  describe("Watch caption prewarm never double-requests paid transcription", () => {
    it("registers in-flight prewarms by language and video and clears them when done", async () => {
      const key = getWatchCaptionPrewarmKey("abc123", "FR");
      expect(key).toBe("FR:abc123");
      let resolveWork: () => void = () => {};
      const work = new Promise<void>((resolve) => {
        resolveWork = resolve;
      });
      const tracked = trackWatchCaptionPrewarm(key, work);
      expect(getInflightWatchCaptionPrewarm(key)).toBe(tracked);
      resolveWork();
      await tracked;
      expect(getInflightWatchCaptionPrewarm(key)).toBeNull();
    });

    it("swallows prewarm failures so joiners never throw", async () => {
      const key = getWatchCaptionPrewarmKey("fail1", "JP");
      const tracked = trackWatchCaptionPrewarm(key, Promise.reject(new Error("boom")));
      await expect(tracked).resolves.toBeUndefined();
      expect(getInflightWatchCaptionPrewarm(key)).toBeNull();
    });

    it("uses stable primitive deps, never aborts in-flight requests, and is joined by WatchVideoView", () => {
      const shelf = readSrc("src/components/desk/WatchShelfPanel.tsx");
      const effectStart = shelf.indexOf("// Quietly pre-warm captions for unwatched videos");
      const effectEnd = shelf.indexOf("const activeLookupKey", effectStart);
      const effect = shelf.slice(effectStart, effectEnd);
      expect(effect).not.toContain("controller.abort()");
      expect(effect).not.toContain("signal: controller.signal");
      expect(effect).toContain("trackWatchCaptionPrewarm(inflightKey, work)");
      expect(effect).toContain("prewarmQueueJson");
      expect(effect).toContain("cloudUserId,");
      expect(effect).not.toMatch(/^\s+allVideos,$/m);
      expect(effect).not.toMatch(/^\s+isVideoWatched,$/m);

      const view = readSrc("src/components/desk/WatchVideoView.tsx");
      expect(view).toContain("getInflightWatchCaptionPrewarm(");
      expect(view).toContain("nowMs - lastCloudResumeSaveMsRef.current >= 300_000");
    });
  });
});
