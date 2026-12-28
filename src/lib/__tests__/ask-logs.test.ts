import { describe, expect, it } from "vitest";
import {
  deleteAskLogEntry,
  deriveAskLogTitle,
  getAskManualUnreadStorageKey,
  getAskOfflineQueueStorageKey,
  getAskUnreadStorageKey,
  readPersistedManualUnreadAskLogIds,
  readPersistedPendingOfflineAskQueue,
  readPersistedUnreadAskLogIds,
  renameAskLogEntry,
  sanitizeAskLogs,
  sanitizePendingOfflineAskQueue,
  sanitizeUnreadAskLogIds,
  toggleAskLogStar,
  upsertAskLogEntry,
  writePersistedManualUnreadAskLogIds,
  writePersistedPendingOfflineAskQueue,
  writePersistedUnreadAskLogIds,
  type PendingOfflineAskItem,
} from "@/lib/ask-logs";
import type { AskLogEntry } from "@/types/nook";

describe("Ask nook auto-log and starred favorites", () => {
  it("derives crisp auto-titles by stripping filler prefixes and capping length", () => {
    expect(deriveAskLogTitle("Can you explain que vs dont after avoir peur de?")).toBe(
      "Que vs dont after avoir peur de"
    );
    expect(deriveAskLogTitle("Me explique a diferença entre しまう e おく?")).toBe(
      "A diferença entre しまう e おく"
    );
    expect(deriveAskLogTitle("   ", "Study: 出る")).toBe("Study: 出る");

    const longTitle = deriveAskLogTitle(
      "Why do French speakers sometimes use the subjonctif after espérer in negative sentences?"
    );
    expect(longTitle.length).toBeLessThanOrEqual(58);
    expect(longTitle.endsWith("…")).toBe(true);
  });

  it("preserves both starred favorites and unstarred recent chats indefinitely without capping", () => {
    let logs: AskLogEntry[] = [];

    // Create 1 starred favorite early on
    logs = upsertAskLogEntry(logs, {
      id: "fav-1",
      threadKey: "study:1",
      title: "Starred explanation",
      language: "FR",
      contextLabel: "Défi 3 U4",
      messages: [
        { id: "u1", role: "user", text: "Why dont?" },
        { id: "a1", role: "assistant", text: "Because avoir peur takes de." },
      ],
      nowIso: "2026-12-01T10:00:00Z",
    });
    logs = toggleAskLogStar(logs, "fav-1");

    // Add 35 unstarred recent chats afterwards
    for (let i = 1; i <= 35; i++) {
      logs = upsertAskLogEntry(logs, {
        id: `recent-${i}`,
        threadKey: `study:${i}`,
        title: `Recent chat ${i}`,
        language: "JP",
        contextLabel: "MNN L32",
        messages: [
          { id: `u-${i}`, role: "user", text: `Question ${i}` },
          { id: `a-${i}`, role: "assistant", text: `Answer ${i}` },
        ],
        nowIso: new Date(Date.parse("2026-12-02T00:00:00Z") + i * 60_000).toISOString(),
      });
    }

    // Both starred favorite and all 35 unstarred recent chats survive, newest first
    expect(logs.some((l) => l.id === "fav-1" && l.starred)).toBe(true);
    const unstarred = logs.filter((l) => !l.starred);
    expect(unstarred.length).toBe(35);
    expect(unstarred[0].id).toBe("recent-35");
    expect(unstarred[34].id).toBe("recent-1");
  });

  it("updates an existing thread in place preserving its starred status and deletes cleanly", () => {
    let logs = upsertAskLogEntry(undefined, {
      id: "chat-1",
      threadKey: "study:1",
      title: "Original title",
      language: "FR",
      contextLabel: "Défi 3 U5",
      messages: [
        { id: "u1", role: "user", text: "Q1" },
        { id: "a1", role: "assistant", text: "A1" },
      ],
      nowIso: "2026-12-04T10:00:00Z",
    });
    logs = toggleAskLogStar(logs, "chat-1");

    logs = upsertAskLogEntry(logs, {
      id: "chat-1",
      threadKey: "study:different-card",
      title: "Updated title ignored",
      language: "JP",
      contextLabel: "MNN L32",
      messages: [
        { id: "u1", role: "user", text: "Q1" },
        { id: "a1", role: "assistant", text: "A1" },
        { id: "u2", role: "user", text: "Follow up" },
        { id: "a2", role: "assistant", text: "Follow up answer" },
      ],
      nowIso: "2026-12-04T10:05:00Z",
    });

    expect(logs.length).toBe(1);
    expect(logs[0].starred).toBe(true);
    expect(logs[0].title).toBe("Original title");
    expect(logs[0].threadKey).toBe("study:1");
    expect(logs[0].language).toBe("FR");
    expect(logs[0].contextLabel).toBe("Défi 3 U5");
    expect(logs[0].messages.length).toBe(4);

    logs = deleteAskLogEntry(logs, "chat-1");
    expect(logs.length).toBe(0);
  });

  it("sanitizes persisted Ask logs safely", () => {
    expect(sanitizeAskLogs(null)).toBeUndefined();
    const cleaned = sanitizeAskLogs([
      { id: "", messages: [] },
      {
        id: "valid-1",
        threadKey: "study:1",
        title: "Good note",
        language: "JP",
        contextLabel: "MNN L32",
        starred: true,
        createdAt: "2026-12-04T10:00:00Z",
        updatedAt: "2026-12-04T10:00:00Z",
        messages: [{ id: "u1", role: "user", text: "Hello" }],
      },
    ]);
    expect(cleaned?.length).toBe(1);
    expect(cleaned?.[0].id).toBe("valid-1");
  });

  it("trims localStorage cache to 50 newest unstarred chats while keeping all starred chats and merges cleanly", async () => {
    const { LOCAL_CACHE_RECENT_ASK_LOGS, mergeAskLogs, trimAskLogsForLocalCache } = await import(
      "@/lib/ask-logs"
    );

    let logs: AskLogEntry[] = [];
    // 2 older starred chats
    for (let s = 1; s <= 2; s++) {
      logs = upsertAskLogEntry(logs, {
        id: `star-${s}`,
        threadKey: `study:s-${s}`,
        title: `Starred ${s}`,
        language: "FR",
        contextLabel: "Défi 3",
        messages: [
          { id: `su-${s}`, role: "user", text: "Q" },
          { id: `sa-${s}`, role: "assistant", text: "A" },
        ],
        nowIso: `2026-11-0${s}T10:00:00Z`,
      });
      logs = toggleAskLogStar(logs, `star-${s}`);
    }

    // 65 unstarred recent chats
    for (let i = 1; i <= 65; i++) {
      logs = upsertAskLogEntry(logs, {
        id: `rec-${i}`,
        threadKey: `study:${i}`,
        title: `Recent ${i}`,
        language: "JP",
        contextLabel: "MNN L33",
        messages: [
          { id: `u-${i}`, role: "user", text: `Q ${i}` },
          { id: `a-${i}`, role: "assistant", text: `A ${i}` },
        ],
        nowIso: new Date(Date.parse("2026-12-01T00:00:00Z") + i * 60_000).toISOString(),
      });
    }

    const cached = trimAskLogsForLocalCache(logs);
    expect(cached.filter((l) => l.starred)).toHaveLength(2);
    expect(cached.filter((l) => !l.starred)).toHaveLength(LOCAL_CACHE_RECENT_ASK_LOGS);
    expect(cached.some((l) => l.id === "rec-65")).toBe(true);
    expect(cached.some((l) => l.id === "rec-1")).toBe(false);

    // Merging older remote logs back in restores full list without duplicates
    const olderPage = logs.filter((l) => !l.starred && !cached.some((c) => c.id === l.id));
    const merged = mergeAskLogs(cached, olderPage);
    expect(merged).toHaveLength(67);
    expect(merged.some((l) => l.id === "rec-1")).toBe(true);
  });

  it("renames an Ask log cleanly, ignores blank titles, and preserves starred status, updatedAt, and order", () => {
    let logs = upsertAskLogEntry(undefined, {
      id: "chat-older",
      threadKey: "study:1",
      title: "This card",
      language: "JP",
      contextLabel: "Study: L34",
      messages: [
        { id: "u1", role: "user", text: "What does this mean?" },
        { id: "a1", role: "assistant", text: "It means suitable size." },
      ],
      nowIso: "2026-12-01T10:00:00Z",
    });
    logs = upsertAskLogEntry(logs, {
      id: "chat-newer",
      threadKey: "study:2",
      title: "Newer chat",
      language: "FR",
      contextLabel: "Study: Défi 2",
      messages: [
        { id: "u2", role: "user", text: "Hi" },
        { id: "a2", role: "assistant", text: "Bonjour" },
      ],
      nowIso: "2026-12-10T10:00:00Z",
    });
    logs = toggleAskLogStar(logs, "chat-older");
    const olderBefore = logs.find((l) => l.id === "chat-older")!;
    const orderBefore = logs.map((l) => l.id);

    // Blank title is a no-op
    const unchanged = renameAskLogEntry(logs, "chat-older", "   \n  ");
    expect(unchanged).toBe(logs);

    // Trims and collapses whitespace while preserving starred status, updatedAt, and list order
    const renamed = renameAskLogEntry(logs, "chat-older", "  適当な大きさに   nuance  ");
    const olderAfter = renamed.find((l) => l.id === "chat-older")!;
    expect(olderAfter.title).toBe("適当な大きさに nuance");
    expect(olderAfter.starred).toBe(true);
    expect(olderAfter.updatedAt).toBe(olderBefore.updatedAt);
    expect(renamed.map((l) => l.id)).toEqual(orderBefore);
  });

  it("sanitizes and persists unread Ask log IDs scoped per account", () => {
    expect(getAskUnreadStorageKey("")).toBe("nook_ask_unread_logs_v1:local");
    expect(getAskUnreadStorageKey("user-123")).toBe("nook_ask_unread_logs_v1:user-123");

    expect(
      sanitizeUnreadAskLogIds([" chat-1 ", "", 42, "chat-2", "chat-1", null, "x".repeat(200)])
    ).toEqual(["chat-1", "chat-2"]);

    // Caps at 100 entries keeping the newest IDs
    const many = Array.from({ length: 120 }, (_, i) => `log-${i}`);
    const capped = sanitizeUnreadAskLogIds(many);
    expect(capped).toHaveLength(100);
    expect(capped[0]).toBe("log-20");
    expect(capped[99]).toBe("log-119");

    // Round-trips cleanly with a mocked browser localStorage and removes key when cleared
    const backing = new Map<string, string>();
    const prevWindow = (globalThis as { window?: unknown }).window;
    (globalThis as { window?: unknown }).window = {
      localStorage: {
        getItem: (k: string) => backing.get(k) ?? null,
        setItem: (k: string, v: string) => {
          backing.set(k, v);
        },
        removeItem: (k: string) => {
          backing.delete(k);
        },
      },
    };
    try {
      writePersistedUnreadAskLogIds("user-a", ["chat-1", "chat-2", "chat-1"]);
      writePersistedUnreadAskLogIds("user-b", ["chat-9"]);
      expect(readPersistedUnreadAskLogIds("user-a")).toEqual(["chat-1", "chat-2"]);
      expect(readPersistedUnreadAskLogIds("user-b")).toEqual(["chat-9"]);

      writePersistedUnreadAskLogIds("user-a", []);
      expect(readPersistedUnreadAskLogIds("user-a")).toEqual([]);
      expect(backing.has(getAskUnreadStorageKey("user-a"))).toBe(false);

      // Corrupted JSON degrades safely to []
      backing.set(getAskUnreadStorageKey("user-a"), "{not-valid-json");
      expect(readPersistedUnreadAskLogIds("user-a")).toEqual([]);

      // Manual unread IDs persist separately per account
      expect(getAskManualUnreadStorageKey("user-a")).toBe("nook_ask_manual_unread_logs_v1:user-a");
      writePersistedManualUnreadAskLogIds("user-a", ["chat-2"]);
      expect(readPersistedManualUnreadAskLogIds("user-a")).toEqual(["chat-2"]);
      expect(readPersistedManualUnreadAskLogIds("user-b")).toEqual([]);
      writePersistedManualUnreadAskLogIds("user-a", []);
      expect(backing.has(getAskManualUnreadStorageKey("user-a"))).toBe(false);

      // Offline Ask queue preserves exact card threadKey + context snapshot per account
      expect(getAskOfflineQueueStorageKey("user-a")).toBe("nook_ask_offline_queue_v1:user-a");
      const textItem: PendingOfflineAskItem = {
        logId: "ask-offline-1",
        originThreadKey: "study:defi27-gender-aucun-aucune:v1",
        baseMessages: [],
        kind: "text",
        promptQuestion: "Tipo mal arrumado?",
        userMsg: { id: "u-1", role: "user", text: "Tipo mal arrumado?" },
        activeQuote: null,
        resolvedContext: {
          effectiveLang: "FR",
          weakList: [],
          unlockedBoundary: "Défi 1-2",
          baseContext: "Card: mal rangé",
          source: "study:defi27-gender-aucun-aucune:v1",
          contextLabel: "Estudar: FR / Défi",
        },
        locale: "pt",
        queuedAt: "2026-12-28T19:10:50.000Z",
      };
      const voiceItem: PendingOfflineAskItem = {
        logId: "ask-offline-2",
        originThreadKey: "study:mnn-32-v-burn-19",
        baseMessages: [{ id: "u-0", role: "user", text: "Anterior" }],
        kind: "voice",
        audioBase64Wav: "UklGRg==",
        activeQuote: "やけど",
        resolvedContext: {
          effectiveLang: "JP",
          weakList: [],
          unlockedBoundary: "MNN L32",
          baseContext: "Card: やけど",
          source: "study:mnn-32-v-burn-19",
          contextLabel: "Estudar: JP / MNN L32",
        },
        locale: "pt",
        queuedAt: "2026-12-28T19:11:00.000Z",
      };
      writePersistedPendingOfflineAskQueue("user-a", [textItem, voiceItem]);
      const restored = readPersistedPendingOfflineAskQueue("user-a");
      expect(restored).toHaveLength(2);
      expect(restored[0].originThreadKey).toBe("study:defi27-gender-aucun-aucune:v1");
      expect(restored[0].resolvedContext.baseContext).toBe("Card: mal rangé");
      expect(restored[1].kind).toBe("voice");
      expect(restored[1].audioBase64Wav).toBe("UklGRg==");
      expect(readPersistedPendingOfflineAskQueue("user-b")).toEqual([]);

      // Drops malformed entries and caps queue at 20 items
      const validMany = Array.from({ length: 25 }, (_, i) => ({
        ...textItem,
        logId: `ask-offline-${i}`,
      }));
      const sanitized = sanitizePendingOfflineAskQueue([null, { logId: "bad" }, ...validMany]);
      expect(sanitized).toHaveLength(20);
      expect(sanitized[0].logId).toBe("ask-offline-5");
      expect(sanitized[19].logId).toBe("ask-offline-24");

      writePersistedPendingOfflineAskQueue("user-a", []);
      expect(backing.has(getAskOfflineQueueStorageKey("user-a"))).toBe(false);
    } finally {
      if (prevWindow === undefined) {
        delete (globalThis as { window?: unknown }).window;
      } else {
        (globalThis as { window?: unknown }).window = prevWindow;
      }
    }
  });
});
