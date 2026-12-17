import { describe, expect, it } from "vitest";
import {
  appendMessageToThread,
  clearThreadFromStore,
  getDeskChatArchiveThreadKey,
  getDeskChatLobbyThreadKey,
  getDeskChatTopicThreadKey,
  getDeskEssayPromptThreadKey,
  getDeskEssaysArchiveThreadKey,
  getDeskStoryThreadKey,
  getDeskTabThreadKey,
  getLessonPracticeThreadKey,
  getLessonRecapThreadKey,
  getStudyThreadKey,
  parseStudyThreadKey,
  removeMessageFromThread,
  updateMessageInThread,
  type AskMessage,
  type AskThreadStore,
} from "@/lib/ask-threads";
import { inferExerciseVariantForMessages } from "@/lib/exercise-variants";
import type { ProducePayload, StudyItem } from "@/types/nook";

function msg(id: string, role: "user" | "assistant", text: string): AskMessage {
  return { id, role, text };
}

describe("Ask Nook item-scoped thread persistence (Option 1)", () => {
  it("preserves a Study card thread across Study -> Lesson Recap -> Study hops until graded or saved", () => {
    let store: AskThreadStore = {};
    const studyKey = getStudyThreadKey("mnn33-vocab-tsutaeru");
    const recapKey = getLessonRecapThreadKey("mnn-33");

    // Learner asks on Study card
    store = appendMessageToThread(store, studyKey, msg("u1", "user", "What does 伝える imply?"));
    store = appendMessageToThread(store, studyKey, msg("a1", "assistant", "Passing a message along."));

    // Learner jumps to Lesson Recap and asks a separate question
    store = appendMessageToThread(store, recapKey, msg("u2", "user", "Summarize imperative form"));
    store = appendMessageToThread(store, recapKey, msg("a2", "assistant", "Group I shifts to -e..."));

    // Returning to Study card still has the original thread intact (deterministic key across remounts)
    expect(store[getStudyThreadKey("mnn33-vocab-tsutaeru")]).toHaveLength(2);
    expect(store[getLessonRecapThreadKey("mnn-33")]).toHaveLength(2);

    // Grading (Right or Wrong) or Saving for later clears only that Study card's thread
    store = clearThreadFromStore(store, studyKey);
    expect(store[studyKey]).toBeUndefined();
    // Even if the missed card reappears later, it starts fresh while Lesson Recap remains intact
    expect(store[recapKey]).toHaveLength(2);
  });

  it("isolates Desk tabs (Essays, Chat, Read shelf) and individual open stories in Read", () => {
    let store: AskThreadStore = {};
    const essaysKey = getDeskTabThreadKey("essays");
    const chatKey = getDeskTabThreadKey("chat");
    const readShelfKey = getDeskTabThreadKey("read");
    const storyAKey = getDeskStoryThreadKey("jp-n4-rainy-station");
    const storyBKey = getDeskStoryThreadKey("jp-n4-night-bakery");

    expect(new Set([essaysKey, chatKey, readShelfKey, storyAKey, storyBKey]).size).toBe(5);

    store = appendMessageToThread(store, essaysKey, msg("u1", "user", "Better connector than だから?"));
    store = appendMessageToThread(store, storyAKey, msg("u2", "user", "Explain わざわざ here"));

    // Hopping Read <-> Essays preserves both threads; opening Story B starts fresh
    expect(store[essaysKey]).toHaveLength(1);
    expect(store[storyAKey]).toHaveLength(1);
    expect(store[storyBKey]).toBeUndefined();
  });

  it("isolates Essays per language and prompt index, plus separate Archive and Chat conversation keys", () => {
    const jpPrompt0 = getDeskEssayPromptThreadKey("JP", 0);
    const frPrompt0 = getDeskEssayPromptThreadKey("FR", 0);
    const jpPrompt1 = getDeskEssayPromptThreadKey("JP", 1);
    const essaysArchiveAll = getDeskEssaysArchiveThreadKey("ALL");
    const essaysArchiveJp = getDeskEssaysArchiveThreadKey("JP");

    expect(jpPrompt0).toBe("desk:essays:JP:prompt-0");
    expect(frPrompt0).toBe("desk:essays:FR:prompt-0");
    expect(jpPrompt1).toBe("desk:essays:JP:prompt-1");
    expect(essaysArchiveAll).toBe("desk:essays:archive");
    expect(essaysArchiveJp).toBe("desk:essays:archive:JP");

    const chatLobbyJp = getDeskChatLobbyThreadKey("JP");
    const chatTopicJp = getDeskChatTopicThreadKey("JP", "週末の予定について");
    const chatTopicFr = getDeskChatTopicThreadKey("FR", "Au café du matin !");
    const chatArchive = getDeskChatArchiveThreadKey("ALL");

    expect(chatLobbyJp).toBe("desk:chat:JP:lobby");
    expect(chatTopicJp).toBe("desk:chat:JP:topic:週末の予定について");
    expect(chatTopicFr).toBe("desk:chat:FR:topic:au-café-du-matin");
    expect(chatArchive).toBe("desk:chat:archive");
    expect(new Set([jpPrompt0, frPrompt0, jpPrompt1, essaysArchiveAll, chatLobbyJp, chatTopicJp, chatTopicFr, chatArchive]).size).toBe(8);
  });

  it("keeps Lesson Practice Deck threads separate from Lesson Recap threads", () => {
    const recapKey = getLessonRecapThreadKey("defi-3-5");
    const practiceKey = getLessonPracticeThreadKey("defi-3-5", "defi35-cloze-1");

    expect(recapKey).not.toBe(practiceKey);

    let store: AskThreadStore = {};
    store = appendMessageToThread(store, recapKey, msg("u1", "user", "Explain bien que + subjunctive"));
    store = appendMessageToThread(store, practiceKey, msg("u2", "user", "Hint without spoiling"));

    // Advancing the practice card clears only the practice card thread, not the lesson recap thread
    store = clearThreadFromStore(store, practiceKey);
    expect(store[practiceKey]).toBeUndefined();
    expect(store[recapKey]).toHaveLength(1);
  });

  it("is a no-op when clearing an already-empty thread", () => {
    const store: AskThreadStore = {
      [getDeskTabThreadKey("essays")]: [msg("u1", "user", "Check this")],
    };
    const next = clearThreadFromStore(store, getStudyThreadKey("nonexistent"));
    expect(next).toBe(store);
  });

  it("updates a transcribing voice placeholder in place and removes it cleanly on failure", () => {
    const key = getStudyThreadKey("defi35-transform-1");
    let store: AskThreadStore = {};
    store = appendMessageToThread(store, key, {
      id: "voice-1",
      role: "user",
      text: "Transcribing...",
      transcribing: true,
    });

    const updated = updateMessageInThread(store, key, "voice-1", {
      text: "Why bien que + subjunctive instead of même si?",
      transcribing: false,
    });
    expect(updated[key]).toEqual([
      {
        id: "voice-1",
        role: "user",
        text: "Why bien que + subjunctive instead of même si?",
        transcribing: false,
      },
    ]);

    const cleaned = removeMessageFromThread(store, key, "voice-1");
    expect(cleaned[key]).toEqual([]);
  });

  it("encodes and parses study variant slots without breaking legacy keys", () => {
    expect(getStudyThreadKey("defi36-produce-1")).toBe("study:defi36-produce-1");
    expect(getStudyThreadKey("defi36-produce-1", 0)).toBe("study:defi36-produce-1");
    expect(getStudyThreadKey("defi36-produce-1", 1)).toBe("study:defi36-produce-1:v1");
    expect(parseStudyThreadKey("study:defi36-produce-1")).toEqual({
      itemId: "defi36-produce-1",
      variantSlot: null,
    });
    expect(parseStudyThreadKey("study:defi36-produce-1:v1")).toEqual({
      itemId: "defi36-produce-1",
      variantSlot: 1,
    });
    expect(parseStudyThreadKey("practice:defi-3-6:defi36-produce-1:v2")).toEqual({
      itemId: "defi36-produce-1",
      variantSlot: 2,
    });
  });

  it("infers the matching exercise variant for legacy Ask logs from chat messages", () => {
    const item: StudyItem = {
      id: "defi36-produce-1",
      unitId: "defi-3-6",
      language: "FR",
      exerciseType: "produce",
      isQuickEligible: false,
      sourceRef: "Défi 3 U6 - Produce",
      payload: {
        cue: "My friend (feminine) explained to me that she now buys her clothes secondhand.",
        patternHint: "Pattern: Il / Elle m’a dit / a expliqué que + [imparfait]",
        placeholder: "Write your own French sentence...",
        sampleAnswer:
          "Mon amie m’a expliqué qu’elle achetait désormais ses vêtements de seconde main.",
        requiredKeywords: ["expliqué qu"],
        explanation: "Backshift rule.",
        variants: [
          {
            cue: "The journalist said that the investigation would continue next week.",
            patternHint: "Pattern: Le/La journaliste a dit que + [conditionnel présent]",
            placeholder: "Write your own French sentence...",
            sampleAnswer: "La journaliste a dit que l’enquête continuerait la semaine suivante.",
            requiredKeywords: ["dit qu"],
            explanation: "Futur simple shifts to conditionnel présent.",
          },
          {
            cue: "He told me that he had already read the article.",
            patternHint: "Pattern: Il m’a dit que + [plus-que-parfait]",
            placeholder: "Write your own French sentence...",
            sampleAnswer: "Il m’a dit qu’il avait déjà lu l’article.",
            requiredKeywords: ["dit qu"],
            explanation: "Passé composé shifts to plus-que-parfait.",
          },
        ],
      },
    };

    const resolved = inferExerciseVariantForMessages(item, [
      {
        text: "Why does 'would continue' translate as continuerait here?",
      },
      {
        text: "In French, the conditionnel présent matches English 'would + verb', so 'would continue' translates directly as continuerait.",
      },
    ]);
    const payload = resolved.payload as ProducePayload;
    expect(payload.cue).toBe(
      "The journalist said that the investigation would continue next week."
    );
    expect(payload.sampleAnswer).toBe(
      "La journaliste a dit que l’enquête continuerait la semaine suivante."
    );
  });
});
