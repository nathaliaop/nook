import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { BUNDLED_READER_VOCAB_ITEMS } from "@/data/bundled-reader-vocab";
import { loadStudyItemPtOverlays, localizeStudyItem } from "@/i18n/localize";
import { isOfflineOrNetworkMessage } from "@/lib/audio/recorder";
import {
  collectWeakSpotHistory,
  createInitialReviewState,
  gradeBinaryReview,
  sanitizeWeakSpotMemory,
  updateWeakSpotMemory,
} from "@/lib/fsrs";
import {
  mapDbReviewRowToState,
  mapStateToDbReviewRow,
} from "@/lib/supabase/sync";
import {
  getGrammarMistakeTaxonomyForLanguage,
  sanitizeGrammarMistakeTags,
} from "@/lib/grammar-concept-links";
import {
  mapKoreaderCardToStudyItem,
  type KoreaderClientCard,
} from "@/lib/koreader-study";
import {
  partitionOfflineHeldDrafts,
  readOfflineAiDrafts,
  removeOfflineAiDraft,
  upsertOfflineAiDraft,
  writeOfflineAiDrafts,
  type OfflineAiDraftMap,
} from "@/lib/offline-drafts";
import {
  isQuickModeExcludedType,
  resolveActiveQueueIndex,
  resolveNextStudyCardId,
  resolveQuickModeActive,
} from "@/lib/study-prefs";
import { groupWeakSpots } from "@/lib/weak-spots-grouping";
import type { CurriculumUnit, NuancePayload, StudyItem } from "@/types/nook";

function makeFrTransformItem(id: string): StudyItem {
  return {
    id,
    unitId: "defi-3-5",
    language: "FR",
    exerciseType: "transform",
    isQuickEligible: false,
    payload: {
      cue: "Rewrite using subjonctif passé and passive voice",
      sourceSentence: "Il regrette qu'on ait fermé la librairie.",
      sampleAnswer: "Il regrette que la librairie ait été fermée.",
      requiredKeywords: ["ait été"],
      placeholder: "Écrivez en français...",
      explanation: "Subjonctif passé + voix passive",
    },
  };
}

describe("Multi-grammar Weak Spots tracking", () => {
  it("sanitizes, stores, refreshes on re-miss, and clears mistakeTags on graduation", () => {
    const itemId = "fr-multi-1";
    let review = createInitialReviewState(itemId);

    // 3 maintenance misses trigger active Weak Spot and preserve latest mistakeTags
    review = gradeBinaryReview(review, itemId, false, {
      unitStatus: "maintenance",
      now: new Date("2026-12-18T10:00:00Z"),
      mistakeTags: ["fr_subjonctif_passe"],
    });
    review = gradeBinaryReview(review, itemId, false, {
      unitStatus: "maintenance",
      now: new Date("2026-12-19T10:00:00Z"),
      mistakeTags: ["fr_subjonctif_passe"],
    });
    const thirdMiss = gradeBinaryReview(review, itemId, false, {
      unitStatus: "maintenance",
      now: new Date("2026-12-20T10:00:00Z"),
      mistakeTags: [
        "fr_subjonctif_passe",
        "fr_passive_voice",
        "not_a_real_tag",
        "fr_passive_voice",
      ],
    });
    expect(thirdMiss.weakSpot?.active).toBe(true);
    expect(thirdMiss.weakSpot?.mistakeTags).toEqual([
      "fr_subjonctif_passe",
      "fr_passive_voice",
    ]);

    // Re-missing refreshes mistakeTags to the latest mistake(s)
    const fourthMiss = gradeBinaryReview(thirdMiss, itemId, false, {
      unitStatus: "maintenance",
      now: new Date("2026-12-20T12:00:00Z"),
      mistakeTags: ["fr_relative_compound"],
    });
    expect(fourthMiss.weakSpot?.mistakeTags).toEqual(["fr_relative_compound"]);

    // First two clean passes preserve active mistakeTags
    const right1 = gradeBinaryReview(fourthMiss, itemId, true, {
      unitStatus: "maintenance",
      now: new Date("2026-12-21T10:00:00Z"),
    });
    const right2 = gradeBinaryReview(right1, itemId, true, {
      unitStatus: "maintenance",
      now: new Date("2026-12-22T10:00:00Z"),
    });
    expect(right2.weakSpot?.active).toBe(true);
    expect(right2.weakSpot?.mistakeTags).toEqual(["fr_relative_compound"]);

    // 3rd consecutive clean pass graduates the card and clears mistakeTags
    const graduated = gradeBinaryReview(right2, itemId, true, {
      unitStatus: "maintenance",
      now: new Date("2026-12-23T10:00:00Z"),
    });
    expect(graduated.weakSpot?.active).toBe(false);
    expect(graduated.weakSpot?.mistakeTags).toBeUndefined();
  });

  it("lists a multi-mistake card under each distinct missed grammar point and falls back for non-AI misses", () => {
    const units: CurriculumUnit[] = [
      {
        id: "defi-3-5",
        code: "Défi 3 U5",
        title: "Unité 5",
        language: "FR",
        track: "defi",
        sortOrder: 1,
      },
    ];
    const unitById = new Map(units.map((u) => [u.id, u]));
    const aiItem = makeFrTransformItem("fr-multi-card");
    const fallbackItem: StudyItem = {
      id: "fr-fallback-card",
      unitId: "defi-3-5",
      language: "FR",
      exerciseType: "cloze",
      isQuickEligible: true,
      payload: {
        cue: "Complete with subjonctif passé",
        before: "Bien qu'il ",
        after: " tôt, il a raté le train.",
        baseVerb: "partir",
        acceptedAnswers: ["soit parti"],
        answerDisplay: "soit parti",
        explanation: "Subjonctif passé after bien que.",
      },
    };

    const aiReview = {
      ...createInitialReviewState(aiItem.id),
      weakSpot: {
        active: true,
        recurring: false,
        missCount: 3,
        entryCount: 1,
        rightStreak: 0,
        enteredAt: "2026-12-20T10:00:00Z",
        mistakeTags: ["fr_subjonctif_passe", "fr_passive_voice"],
      },
    };
    const fallbackReview = {
      ...createInitialReviewState(fallbackItem.id),
      weakSpot: {
        active: true,
        recurring: false,
        missCount: 3,
        entryCount: 1,
        rightStreak: 0,
        enteredAt: "2026-12-20T10:00:00Z",
      },
    };

    const grouped = groupWeakSpots(
      [
        { item: aiItem, review: aiReview, isRecent: true, isRecurring: false },
        { item: fallbackItem, review: fallbackReview, isRecent: true, isRecurring: false },
      ],
      unitById,
      [aiItem, fallbackItem]
    );

    const groupTitles = grouped.grammarGroups.map((g) => g.title);
    expect(groupTitles).toContain("Subjonctif passé");
    expect(groupTitles).toContain("Forme passive");

    const subjGroup = grouped.grammarGroups.find((g) => g.title === "Subjonctif passé");
    const passiveGroup = grouped.grammarGroups.find((g) => g.title === "Forme passive");
    expect(subjGroup?.entries.map((e) => e.item.id)).toContain("fr-multi-card");
    expect(passiveGroup?.entries.map((e) => e.item.id)).toContain("fr-multi-card");
    const allGroupedIds = grouped.grammarGroups.flatMap((g) => g.entries.map((e) => e.item.id));
    expect(allGroupedIds).toContain("fr-fallback-card");
  });

  it("sanitizes unknown and cross-language mistakeTags cleanly", () => {
    expect(getGrammarMistakeTaxonomyForLanguage("FR").length).toBeGreaterThan(10);
    expect(getGrammarMistakeTaxonomyForLanguage("JP").length).toBeGreaterThan(10);
    expect(
      sanitizeGrammarMistakeTags(["fr_passive_voice", "jp_particles", "bogus"], "FR")
    ).toEqual(["fr_passive_voice"]);
    const sanitized = sanitizeWeakSpotMemory({
      active: true,
      recurring: false,
      missCount: 3,
      entryCount: 1,
      rightStreak: 0,
      mistakeTags: ["jp_te_form", "invalid"],
    });
    expect(sanitized?.mistakeTags).toEqual(["jp_te_form"]);
  });
});

describe("External French nuance cards and KOReader header", () => {
  it("includes both curated FR nuance cards (libraire/librairie and allaient/aillent) with 2 variants and PT overlays", async () => {
    await loadStudyItemPtOverlays();
    const libraire = BUNDLED_READER_VOCAB_ITEMS.find(
      (i) => i.id === "read-vocab-fr-1797856000000-libraire-librairie"
    );
    const aillent = BUNDLED_READER_VOCAB_ITEMS.find(
      (i) => i.id === "read-vocab-fr-1797856060000-allaient-aillent"
    );
    expect(libraire).toBeDefined();
    expect(aillent).toBeDefined();
    expect(libraire?.exerciseType).toBe("nuance");
    expect(aillent?.exerciseType).toBe("nuance");
    expect((libraire?.payload as NuancePayload).variants?.length).toBe(1);
    expect((aillent?.payload as NuancePayload).variants?.length).toBe(1);

    const librairePt = localizeStudyItem(libraire!, "pt").payload as NuancePayload;
    const aillentPt = localizeStudyItem(aillent!, "pt").payload as NuancePayload;
    expect(librairePt.prompt).toContain("livreiro");
    expect(librairePt.options[0]?.explanation).toContain("livraria");
    expect(aillentPt.prompt).toContain("relatando");
    expect(aillentPt.options[0]?.explanation).toContain("subjuntivo");
  });

  it("omits book title from KOReader exampleEnglish while preserving koreaderMeta.book", () => {
    const card: KoreaderClientCard = {
      id: "ko-card-1",
      external_id: "ext-1",
      word: "feutré",
      language: "fr",
      definition: "muffled, hushed",
      definitions: [{ part_of_speech: "adj", text: "muffled, hushed" }],
      phonetic: null,
      context: {
        before: null,
        highlight: "feutrés",
        after: null,
        sentence: "On entendait ses pas feutrés dans le couloir.",
        example: "Ses pas feutrés ne réveillaient personne.",
        native_definition: "assourdi, discret",
      },
      book: "La Femme de ménage - Freida McFadden",
      looked_up_at: "2026-12-20T10:00:00Z",
      source: "koreader",
    };
    const item = mapKoreaderCardToStudyItem(card, "en");
    expect((item.payload as { exampleEnglish?: string }).exampleEnglish).toBe("");
    expect(item.koreaderMeta?.book).toBe("La Femme de ménage - Freida McFadden");
  });
});

describe("Quick mode & offline AI drafts", () => {
  it("Quick mode keeps cloze and excludes only produce, transform, and kanji Write, resetting next day", () => {
    expect(isQuickModeExcludedType("produce")).toBe(true);
    expect(isQuickModeExcludedType("transform")).toBe(true);
    expect(isQuickModeExcludedType("kanji")).toBe(true);

    expect(isQuickModeExcludedType("cloze")).toBe(false);
    expect(isQuickModeExcludedType("vocab")).toBe(false);
    expect(isQuickModeExcludedType("kanji_read")).toBe(false);
    expect(isQuickModeExcludedType("reading")).toBe(false);
    expect(isQuickModeExcludedType("nuance")).toBe(false);
    expect(isQuickModeExcludedType("listen")).toBe(false);
    expect(isQuickModeExcludedType("speak")).toBe(false);

    expect(resolveQuickModeActive("2026-12-21", "2026-12-21")).toBe(true);
    expect(resolveQuickModeActive("2026-12-20", "2026-12-21")).toBe(false);
    expect(resolveQuickModeActive(null, "2026-12-21")).toBe(false);
  });

  it("holds saved AI drafts offline, keeps active card pinned on reconnect, and persists across reloads", () => {
    const vocabCard: StudyItem = {
      id: "v1",
      unitId: "defi-1-1",
      language: "FR",
      exerciseType: "vocab",
      isQuickEligible: true,
      payload: {
        word: "bonjour",
        reading: "",
        meaning: "hello",
        contextSentence: "Bonjour tout le monde.",
        exampleSentence: "Bonjour, comment allez-vous ?",
        exampleEnglish: "Hello, how are you?",
      },
    };
    const aiCard = makeFrTransformItem("ai-1");
    const aiCard2 = makeFrTransformItem("ai-2");

    let drafts: OfflineAiDraftMap = {};
    drafts = upsertOfflineAiDraft(drafts, {
      itemId: aiCard.id,
      text: "Il regrette que la librairie ait été fermée.",
      variantSlot: 0,
      savedAt: "2026-12-21T10:00:00Z",
      studyDate: "2026-12-21",
    });

    const mem = new Map<string, string>();
    const fakeStorage = {
      getItem: (k: string) => mem.get(k) ?? null,
      setItem: (k: string, v: string) => {
        mem.set(k, v);
      },
      removeItem: (k: string) => {
        mem.delete(k);
      },
    };
    writeOfflineAiDrafts(drafts, fakeStorage, "user-1");
    expect(readOfflineAiDrafts(fakeStorage, "user-1")[aiCard.id]?.text).toBe(
      "Il regrette que la librairie ait été fermée."
    );

    const offlinePart = partitionOfflineHeldDrafts({
      items: [vocabCard, aiCard, aiCard2],
      drafts,
      isOnline: false,
      parkedDraftIds: new Set(),
      activePinnedItemId: vocabCard.id,
    });
    expect(offlinePart.visibleItems.map((i) => i.id)).toEqual(["v1", "ai-2"]);
    expect(offlinePart.heldDraftItems.map((i) => i.id)).toEqual(["ai-1"]);

    const parkedPart = partitionOfflineHeldDrafts({
      items: [vocabCard, aiCard, aiCard2],
      drafts,
      isOnline: true,
      parkedDraftIds: new Set([aiCard.id]),
      activePinnedItemId: vocabCard.id,
    });
    expect(parkedPart.heldDraftItems.map((i) => i.id)).toEqual(["ai-1"]);

    const reconnectedPart = partitionOfflineHeldDrafts({
      items: [aiCard2, vocabCard, aiCard],
      drafts,
      isOnline: true,
      parkedDraftIds: new Set(),
      activePinnedItemId: vocabCard.id,
    });
    expect(reconnectedPart.heldDraftItems).toEqual([]);
    expect(reconnectedPart.visibleItems.map((i) => i.id)).toEqual(["v1", "ai-1", "ai-2"]);

    const spottyOfflinePart = partitionOfflineHeldDrafts({
      items: [vocabCard, aiCard, aiCard2],
      drafts,
      isOnline: false,
      parkedDraftIds: new Set(),
      activePinnedItemId: vocabCard.id,
    });
    expect(spottyOfflinePart.heldDraftItems.map((i) => i.id)).toEqual(["ai-1"]);

    const cleared = removeOfflineAiDraft(drafts, aiCard.id);
    expect(Object.keys(cleared)).toEqual([]);
  });

  it("prioritizes returning offline drafts ahead of a stale #2 lookahead pin so drafts return immediately after the current card", () => {
    const vocabB: StudyItem = {
      id: "v-b",
      unitId: "defi-3-5",
      language: "FR",
      exerciseType: "vocab",
      isQuickEligible: true,
      payload: {
        word: "bonjour",
        reading: "",
        meaning: "hello",
        contextSentence: "",
        exampleSentence: "",
        exampleEnglish: "",
      },
    };
    const vocabC: StudyItem = { ...vocabB, id: "v-c" };
    const draftA = makeFrTransformItem("ai-a");

    // Reconnected queue puts returning draft A right behind currently open card B,
    // while stale #2 pin from offline study still points to C.
    const activeQueue = [vocabB, draftA, vocabC];
    const returningDraftIds = new Set(["ai-a"]);

    // While finishing B, lookahead #2 must point to returning draft A, not stale C.
    expect(
      resolveNextStudyCardId({
        activeQueue,
        activeIndex: 0,
        effectiveNextPinnedId: "v-c",
        returningDraftIds,
      })
    ).toBe("ai-a");

    // Even if B finishes before #2 updates, active index jumps straight to A (index 0 of [A, C]),
    // never skipping over A to stale #2 pin C.
    expect(
      resolveActiveQueueIndex({
        activeQueue: [draftA, vocabC],
        cursor: 0,
        effectivePinnedId: null,
        effectiveNextPinnedId: "v-c",
        returningDraftIds,
      })
    ).toBe(0);

    // While B is still pinned, B stays undisturbed at index 0.
    expect(
      resolveActiveQueueIndex({
        activeQueue,
        cursor: 0,
        effectivePinnedId: "v-b",
        effectiveNextPinnedId: "v-c",
        returningDraftIds,
      })
    ).toBe(0);
  });

  it("classifies offline/network error messages for calm gray styling without catching mic/validation errors", () => {
    expect(isOfflineOrNetworkMessage("Couldn't check right now.")).toBe(true);
    expect(isOfflineOrNetworkMessage("Não foi possível corrigir agora.")).toBe(true);
    expect(
      isOfflineOrNetworkMessage("Connection error. Please check your internet and try again.")
    ).toBe(true);
    expect(
      isOfflineOrNetworkMessage("Erro de conexão. Verifique sua internet e tente novamente.")
    ).toBe(true);
    expect(isOfflineOrNetworkMessage("No microphone was found on this device.")).toBe(false);
    expect(isOfflineOrNetworkMessage("Invalid YouTube URL.")).toBe(false);
  });
});

describe("Service Worker offline route precaching & Settings/Garden/Copy invariants", () => {
  it("precaches /_next/static chunks from HTML routes, warms core RSC routes, and handles /lessons/* fallback in public/sw.js", () => {
    const sw = fs.readFileSync(path.join(process.cwd(), "public/sw.js"), "utf8");
    expect(sw).toContain('SHELL_CACHE = "nook-shell-v7"');
    expect(sw).toContain("extractNextStaticUrlsFromHtml");
    expect(sw).toContain("LESSON_DETAIL_SHELL_PATH");
    expect(sw).toContain('"/lessons/mnn-1"');
    expect(sw).toContain('headers: { RSC: "1" }');
    expect(sw).toContain('url.pathname.startsWith("/lessons/")');
    expect(sw).toContain("WARM_OFFLINE_SHELL");
  });

  it("removes raw pendingOfflineCount numbers from Settings sync badges and hides StudyStream sync warning pill", () => {
    const settingsSrc = fs.readFileSync(
      path.join(process.cwd(), "src/app/settings/page.tsx"),
      "utf8"
    );
    expect(settingsSrc).not.toContain("pendingOfflineCount");

    const studyStreamSrc = fs.readFileSync(
      path.join(process.cwd(), "src/components/study/StudyStream.tsx"),
      "utf8"
    );
    expect(studyStreamSrc).not.toContain("syncWarningPill");
  });

  it("guards Garden stageHorizons estimates to All-only when studying multiple languages", () => {
    const gardenStatsSrc = fs.readFileSync(
      path.join(process.cwd(), "src/components/garden/GardenCardStats.tsx"),
      "utf8"
    );
    const matches = gardenStatsSrc.match(
      /studiedLanguages\.length > 1 && effectiveTextbookLangFilter !== "ALL"/g
    );
    expect(matches?.length).toBeGreaterThanOrEqual(2);
  });
});

describe("Weak-spot lifetime episode history (backend + backup persistence)", () => {
  it("tracks enter date, repeat misses, exit date, recurring re-entry, recurring clear, and monotonic episode numbers", () => {
    let ws = updateWeakSpotMemory(undefined, 0, null, false, "2026-12-01T10:00:00.000Z");
    ws = updateWeakSpotMemory(ws, 1, "2026-12-01T10:00:00.000Z", false, "2026-12-02T10:00:00.000Z");
    expect(ws.active).toBe(false);
    expect(ws.history).toBeUndefined();

    // 3rd miss enters weak spots (episode 1)
    ws = updateWeakSpotMemory(ws, 2, "2026-12-02T10:00:00.000Z", false, "2026-12-03T10:00:00.000Z", [
      "fr_subjonctif_present",
    ]);
    expect(ws.active).toBe(true);
    expect(ws.recurring).toBe(false);
    expect(ws.history).toEqual([
      {
        enteredAt: "2026-12-03T10:00:00.000Z",
        exitedAt: null,
        recurring: false,
        episodeNumber: 1,
        missesInEpisode: 3,
        mistakeTags: ["fr_subjonctif_present"],
      },
    ]);

    // Extra miss while already active increments missesInEpisode, merges tags, preserves original episode enteredAt
    ws = updateWeakSpotMemory(ws, 3, "2026-12-03T10:00:00.000Z", false, "2026-12-04T10:00:00.000Z", [
      "fr_conditionnel_present",
    ]);
    expect(ws.enteredAt).toBe("2026-12-04T10:00:00.000Z");
    expect(ws.history?.[0]).toEqual({
      enteredAt: "2026-12-03T10:00:00.000Z",
      exitedAt: null,
      recurring: false,
      episodeNumber: 1,
      missesInEpisode: 4,
      mistakeTags: ["fr_subjonctif_present", "fr_conditionnel_present"],
    });

    // 3 consecutive Rights exit episode 1
    ws = updateWeakSpotMemory(ws, 4, "2026-12-04T10:00:00.000Z", true, "2026-12-05T10:00:00.000Z");
    ws = updateWeakSpotMemory(ws, 4, "2026-12-04T10:00:00.000Z", true, "2026-12-06T10:00:00.000Z");
    ws = updateWeakSpotMemory(ws, 4, "2026-12-04T10:00:00.000Z", true, "2026-12-07T10:00:00.000Z");
    expect(ws.active).toBe(false);
    expect(ws.history?.[0]?.exitedAt).toBe("2026-12-07T10:00:00.000Z");

    // 3 more misses re-enter as recurring (episode 2)
    ws = updateWeakSpotMemory(ws, 4, "2026-12-04T10:00:00.000Z", false, "2026-12-10T10:00:00.000Z");
    ws = updateWeakSpotMemory(ws, 5, "2026-12-10T10:00:00.000Z", false, "2026-12-11T10:00:00.000Z");
    ws = updateWeakSpotMemory(ws, 6, "2026-12-11T10:00:00.000Z", false, "2026-12-12T10:00:00.000Z");
    expect(ws.active).toBe(true);
    expect(ws.recurring).toBe(true);
    expect(ws.history).toHaveLength(2);
    expect(ws.history?.[1]).toEqual({
      enteredAt: "2026-12-12T10:00:00.000Z",
      exitedAt: null,
      recurring: true,
      episodeNumber: 2,
      missesInEpisode: 3,
    });

    // 3 Rights clear active (exitedAt), 3 more Rights clear recurring (recurringClearedAt) while keeping history intact
    for (let day = 13; day <= 15; day += 1) {
      ws = updateWeakSpotMemory(ws, 7, "2026-12-12T10:00:00.000Z", true, `2026-12-${day}T10:00:00.000Z`);
    }
    expect(ws.active).toBe(false);
    expect(ws.recurring).toBe(true);
    expect(ws.history?.[1]?.exitedAt).toBe("2026-12-15T10:00:00.000Z");
    expect(ws.history?.[1]?.recurringClearedAt).toBeUndefined();

    for (let day = 16; day <= 18; day += 1) {
      ws = updateWeakSpotMemory(ws, 7, "2026-12-12T10:00:00.000Z", true, `2026-12-${day}T10:00:00.000Z`);
    }
    expect(ws.recurring).toBe(false);
    expect(ws.entryCount).toBe(0);
    expect(ws.history).toHaveLength(2);
    expect(ws.history?.[1]?.recurringClearedAt).toBe("2026-12-18T10:00:00.000Z");

    // A later 3rd entry continues monotonic episode numbering at 3 even though entryCount reset to 0
    ws = updateWeakSpotMemory(ws, 7, "2026-12-12T10:00:00.000Z", false, "2026-12-20T10:00:00.000Z");
    ws = updateWeakSpotMemory(ws, 8, "2026-12-20T10:00:00.000Z", false, "2026-12-21T10:00:00.000Z");
    ws = updateWeakSpotMemory(ws, 9, "2026-12-21T10:00:00.000Z", false, "2026-12-22T10:00:00.000Z");
    expect(ws.history).toHaveLength(3);
    expect(ws.history?.[2]?.episodeNumber).toBe(3);
  });

  it("backfills legacy active weak spots on exit, sanitizes corrupted history, and survives Supabase row round-trip", () => {
    const legacyActive = {
      active: true,
      recurring: false,
      missCount: 0,
      entryCount: 1,
      rightStreak: 2,
      enteredAt: "2026-12-01T08:00:00.000Z",
    };
    const exited = updateWeakSpotMemory(
      legacyActive,
      3,
      "2026-12-01T08:00:00.000Z",
      true,
      "2026-12-10T08:00:00.000Z"
    );
    expect(exited.active).toBe(false);
    expect(exited.history).toEqual([
      {
        enteredAt: "2026-12-01T08:00:00.000Z",
        exitedAt: "2026-12-10T08:00:00.000Z",
        recurring: false,
        episodeNumber: 1,
        missesInEpisode: 3,
      },
    ]);

    // Round-trip through Supabase review_states row serialization
    const rev = createInitialReviewState("defi-3-5-c1", {
      now: new Date("2026-12-10T08:00:00.000Z"),
    });
    rev.weakSpot = exited;
    const dbRow = mapStateToDbReviewRow("user-1", rev);
    const restored = mapDbReviewRowToState(dbRow);
    expect(restored.weakSpot?.history).toEqual(exited.history);

    // collectWeakSpotHistory flattens episodes across cards
    const collected = collectWeakSpotHistory({ "defi-3-5-c1": restored });
    expect(collected).toHaveLength(1);
    expect(collected[0]).toMatchObject({
      itemId: "defi-3-5-c1",
      enteredAt: "2026-12-01T08:00:00.000Z",
      exitedAt: "2026-12-10T08:00:00.000Z",
      recurring: false,
      episodeNumber: 1,
      isCurrentlyActive: false,
    });

    // Corrupted history entries are safely dropped by sanitizeWeakSpotMemory
    const sanitized = sanitizeWeakSpotMemory({
      active: false,
      recurring: false,
      missCount: 0,
      entryCount: 0,
      rightStreak: 3,
      history: [
        null,
        { enteredAt: "   " },
        {
          enteredAt: "2026-12-01T08:00:00.000Z",
          exitedAt: "2026-12-05T08:00:00.000Z",
          recurring: "yes",
          episodeNumber: 2,
          missesInEpisode: 4,
          mistakeTags: ["jp_particles", "bogus"],
        },
      ],
    });
    expect(sanitized?.history).toEqual([
      {
        enteredAt: "2026-12-01T08:00:00.000Z",
        exitedAt: "2026-12-05T08:00:00.000Z",
        recurring: false,
        episodeNumber: 2,
        missesInEpisode: 4,
        mistakeTags: ["jp_particles"],
      },
    ]);
  });
});
