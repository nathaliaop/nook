import { describe, expect, it } from "vitest";
import {
  hasDeskOpenItem,
  normalizeDeskPath,
  normalizeStoredDeskPath,
  parseGardenRootsTab,
  stripDeskOpenItem,
} from "@/lib/session-nav";

describe("session-nav", () => {
  it("normalizes Desk routes, sub-tabs, and open stories/videos", () => {
    expect(normalizeDeskPath("/desk", "")).toBe("/desk?tab=read");
    expect(normalizeDeskPath("/desk", "?tab=watch&video=yt-123")).toBe(
      "/desk?tab=watch&video=yt-123"
    );
    expect(normalizeDeskPath("/desk", "?tab=read&story=fr-1&view=read")).toBe(
      "/desk?tab=read&story=fr-1&view=read"
    );
    expect(normalizeDeskPath("/desk", "?tab=chat")).toBe("/desk?tab=chat");
    expect(normalizeDeskPath("/desk", "?tab=essays")).toBe("/desk?tab=essays");
    expect(normalizeDeskPath("/essays", "")).toBe("/desk?tab=essays");
    expect(normalizeDeskPath("/chat", "")).toBe("/desk?tab=chat");
    expect(normalizeDeskPath("/garden", "?tab=watch")).toBeNull();
  });

  it("drops invalid or cross-tab query parameters", () => {
    expect(normalizeDeskPath("/desk", "?tab=unknown&story=abc")).toBe(
      "/desk?tab=read&story=abc"
    );
    expect(normalizeDeskPath("/desk", "?tab=chat&video=yt-123&story=fr-1")).toBe(
      "/desk?tab=chat"
    );
    expect(normalizeStoredDeskPath("https://evil.example/desk?tab=watch")).toBeNull();
  });

  it("detects and strips open Desk stories and videos while preserving tab and shelf view", () => {
    expect(hasDeskOpenItem("/desk?tab=watch")).toBe(false);
    expect(hasDeskOpenItem("/desk?tab=watch&video=abc")).toBe(true);
    expect(hasDeskOpenItem("/desk?tab=read&story=xyz")).toBe(true);

    expect(stripDeskOpenItem("/desk?tab=watch&video=abc")).toBe("/desk?tab=watch");
    expect(stripDeskOpenItem("/desk?tab=watch&video=abc&view=watched")).toBe(
      "/desk?tab=watch&view=watched"
    );
    expect(stripDeskOpenItem("/desk?tab=read&story=xyz&view=read")).toBe(
      "/desk?tab=read&view=read"
    );
  });

  it("validates Garden Roots tab keys", () => {
    expect(parseGardenRootsTab("all")).toBe("all");
    expect(parseGardenRootsTab("maint")).toBe("maint");
    expect(parseGardenRootsTab("sprint")).toBe("sprint");
    expect(parseGardenRootsTab("vocab")).toBe("vocab");
    expect(parseGardenRootsTab("external")).toBe("external");
    expect(parseGardenRootsTab("invalid")).toBeNull();
    expect(parseGardenRootsTab(null)).toBeNull();
  });
});
