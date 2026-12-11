import { describe, expect, it } from "vitest";
import {
  isClearedChatDraft,
  mergeDeskDrafts,
  sanitizeDeskDrafts,
} from "@/lib/desk-drafts";
import {
  decodeSavedForLaterFromDb,
  encodeSavedForLaterForDb,
} from "@/lib/saved-for-later";
import type { ChatDraftEntry, DeskDraftsState } from "@/types/nook";

const sampleJpChat: ChatDraftEntry = {
  activeTopic: "Books and stories that stayed with you",
  activeCategory: "favorites",
  messages: [
    { role: "assistant", text: "最近読んだ本はありますか？" },
    { role: "user", text: "はい、昨日読み終わりました。" },
  ],
  pronunciationNotes: [],
  userTurnCount: 1,
  turnLimit: 4,
  shouldWrapUp: false,
  savedAt: "2026-12-10T10:00:00.000Z",
};

const sampleFrChat: ChatDraftEntry = {
  activeTopic: "Une ville que tu voudrais visiter",
  activeCategory: "favorites",
  messages: [{ role: "assistant", text: "Quelle ville voudrais-tu visiter ?" }],
  pronunciationNotes: ["Good rhythm"],
  userTurnCount: 0,
  turnLimit: 4,
  shouldWrapUp: false,
  savedAt: "2026-12-10T11:00:00.000Z",
};

describe("desk-drafts", () => {
  it("merges per-language essay and chat drafts without clobbering sibling languages", () => {
    const deviceA: DeskDraftsState = {
      essays: {
        JP: { text: "日本語の作文の下書きです。", updatedAt: "2026-12-10T12:00:00.000Z" },
      },
      chats: {
        JP: sampleJpChat,
      },
    };
    const deviceB: DeskDraftsState = {
      essays: {
        FR: { text: "Brouillon de rédaction en français.", updatedAt: "2026-12-10T12:05:00.000Z" },
      },
      chats: {
        FR: sampleFrChat,
      },
    };

    const merged = mergeDeskDrafts(deviceA, deviceB);
    expect(merged?.essays?.JP?.text).toBe("日本語の作文の下書きです。");
    expect(merged?.essays?.FR?.text).toBe("Brouillon de rédaction en français.");
    expect(merged?.chats?.JP).toEqual(sampleJpChat);
    expect(merged?.chats?.FR).toEqual(sampleFrChat);
  });

  it("picks the newest timestamp per language and respects cleared chat tombstones", () => {
    const older: DeskDraftsState = {
      essays: {
        JP: { text: "old text", updatedAt: "2026-12-10T09:00:00.000Z" },
      },
      chats: {
        JP: sampleJpChat,
      },
    };
    const newerClear: DeskDraftsState = {
      essays: {
        JP: { text: "", updatedAt: "2026-12-10T13:00:00.000Z" },
      },
      chats: {
        JP: { clearedAt: "2026-12-10T13:00:00.000Z" },
      },
    };

    const merged = mergeDeskDrafts(older, newerClear);
    expect(merged?.essays?.JP?.text).toBe("");
    expect(isClearedChatDraft(merged?.chats?.JP)).toBe(true);

    // Older snapshot arriving later must not resurrect cleared draft
    const mergedReverse = mergeDeskDrafts(newerClear, older);
    expect(mergedReverse?.essays?.JP?.text).toBe("");
    expect(isClearedChatDraft(mergedReverse?.chats?.JP)).toBe(true);
  });

  it("drops malformed draft payloads cleanly during sanitization", () => {
    expect(
      sanitizeDeskDrafts({
        essays: { JP: { text: 123, updatedAt: "bad-date" } },
        chats: { FR: { activeTopic: "", messages: [], savedAt: "nope" } },
      })
    ).toBeUndefined();
  });

  it("round-trips deskDrafts inside saved_for_later JSONB alongside sibling keys", () => {
    const drafts: DeskDraftsState = {
      essays: {
        FR: { text: "Mon essai en cours", updatedAt: "2026-12-10T14:00:00.000Z" },
      },
      chats: {
        JP: sampleJpChat,
      },
    };
    const encoded = encodeSavedForLaterForDb(
      { date: "2026-12-10", ids: ["card-1"] },
      { "ALL:main": "card-2" },
      "mnn-33",
      drafts
    );
    const decoded = decodeSavedForLaterFromDb(encoded);
    expect(decoded.savedForLater).toEqual({ date: "2026-12-10", ids: ["card-1"] });
    expect(decoded.pinnedStudyCards).toEqual({ "ALL:main": "card-2" });
    expect(decoded.priorityLessonId).toBe("mnn-33");
    expect(decoded.deskDrafts).toEqual(drafts);
  });
});
