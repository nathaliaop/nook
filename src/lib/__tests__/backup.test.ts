import { describe, expect, it } from "vitest";
import { createInitialReviewState } from "@/lib/fsrs";
import {
  createBackupPayload,
  formatBackupFilename,
  parseBackupPayload,
} from "@/lib/backup";
import type { NookStoreState } from "@/types/nook";

function makeSampleState(): NookStoreState {
  const now = new Date("2026-11-29T12:00:00Z");
  return {
    unitStates: {
      "mnn-33": "sprint",
      "mnn-32": "maintenance",
      "mnn-34": "locked",
    },
    reviewStates: {
      "mnn-33-vocab-1": {
        ...createInitialReviewState("mnn-33-vocab-1", { now }),
        sprintRightCount: 2,
        lapseCount: 1,
        lastMissedAt: now.toISOString(),
      },
    },
    dailyEffort: {
      studyDate: "2026-11-29",
      effortPoints: 140,
      dailyStageAwarded: false,
    },
    gardenActive: {
      speciesId: "sakura",
      language: "JP",
      stage: 4,
    },
    gardenBlooms: [
      {
        id: "bloom-1",
        speciesId: "lavender",
        language: "FR",
        reason: "Completed 6 daily goals",
        bloomedAt: now.toISOString(),
      },
    ],
    compositions: [],
    settings: {
      theme: "light",
      showAllLang: true,
      autoGuidedKanji: false,
      tripModeStartedAt: null,
      essayCredits: 2,
      essayNextCreditAt: "2026-12-06T12:00:00Z",
      lastDocsSyncedAt: null,
    },
    extraItems: [],
  };
}

describe("JSON Backup & Restore", () => {
  it("formats dated backup filenames cleanly", () => {
    expect(formatBackupFilename(new Date("2026-11-29T12:00:00Z"))).toBe(
      "nook-backup-2026-11-29.json"
    );
  });

  it("round-trips full nook state and rehydrates FSRS Date fields", () => {
    const sample = makeSampleState();
    sample.gardenActive = {
      speciesId: "sakura",
      language: "JP",
      stage: 4,
      effortInStage: 85,
      secondarySpeciesId: "lavender",
      secondaryStage: 2,
      secondaryEffortInStage: 140,
    };
    sample.settings.uiLocale = "pt";
    sample.settings.defiUnlockedLessons = { "defi-3-6": [0, 1] };
    const defaults = makeSampleState();
    defaults.settings.theme = "dark";
    defaults.gardenActive = { speciesId: "camellia", language: "JP", stage: 0 };

    const payload = createBackupPayload(sample, new Date("2026-11-29T15:00:00Z"));
    const serialized = JSON.stringify(payload);
    const parsed = parseBackupPayload(serialized, defaults);

    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;

    expect(parsed.summary.reviewCount).toBe(1);
    expect(parsed.summary.bloomCount).toBe(1);
    expect(parsed.summary.studiedUnitCount).toBe(2);
    expect(parsed.state.gardenActive).toEqual({
      speciesId: "sakura",
      language: "JP",
      stage: 4,
      effortInStage: 85,
      secondarySpeciesId: "lavender",
      secondaryStage: 2,
      secondaryEffortInStage: 140,
    });
    expect(parsed.state.settings.theme).toBe("light");
    expect(parsed.state.settings.uiLocale).toBe("pt");
    expect(parsed.state.settings.defiUnlockedLessons).toEqual({ "defi-3-6": [0, 1] });
    expect(parsed.state.reviewStates["mnn-33-vocab-1"].fsrsCard.due).toBeInstanceOf(Date);
    expect(parsed.state.reviewStates["mnn-33-vocab-1"].sprintRightCount).toBe(2);
  });

  it("rejects malformed or non-nook JSON cleanly", () => {
    const defaults = makeSampleState();
    expect(parseBackupPayload("not json {", defaults).ok).toBe(false);
    expect(parseBackupPayload(JSON.stringify({ hello: "world" }), defaults).ok).toBe(false);
  });

  it("clamps out-of-range plant stages and falls back gracefully on unknown species", () => {
    const defaults = makeSampleState();
    const raw = JSON.stringify({
      version: 1,
      exportedAt: "2026-11-29T12:00:00Z",
      state: {
        ...defaults,
        gardenActive: { speciesId: "unknown_plant", language: "JP", stage: 99 },
      },
    });
    const parsed = parseBackupPayload(raw, defaults);
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;

    expect(parsed.state.gardenActive.speciesId).toBe(defaults.gardenActive.speciesId);
    expect(parsed.state.gardenActive.stage).toBe(6);
  });

  it("round-trips optional readingProgress and customReadings in JSON backups", () => {
    const sample = makeSampleState();
    const payload = createBackupPayload(sample, new Date("2026-11-29T15:00:00Z"), {
      readingProgress: {
        completedIds: ["jp-short-1"],
        chapterProgress: { "jp-classic-tebukuro": 1 },
        completedChapters: { "jp-classic-tebukuro": [0] },
      },
      customReadings: [
        {
          id: "custom-fr-1",
          language: "FR",
          format: "short",
          origin: "custom",
          title: "Un café à Lyon",
          englishTitle: "A café in Lyon",
          levelBadge: "Steady (B1)",
          readTimeLabel: "2 min",
          blurb: "",
          chapters: [
            {
              title: "Un café à Lyon",
              paragraphs: [{ text: "Il pleut doucement sur le Rhône.", english: "It rains softly over the Rhône." }],
              glossary: [{ word: "doucement", meaning: "softly" }],
            },
          ],
        },
      ],
    });

    const parsed = parseBackupPayload(JSON.stringify(payload), sample);
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;

    expect(parsed.readingProgress?.completedIds).toEqual(["jp-short-1"]);
    expect(parsed.readingProgress?.chapterProgress).toEqual({ "jp-classic-tebukuro": 1 });
    expect(parsed.readingProgress?.completedChapters).toEqual({ "jp-classic-tebukuro": [0] });
    expect(parsed.customReadings).toHaveLength(1);
    expect(parsed.customReadings?.[0].id).toBe("custom-fr-1");
  });

  it("preserves plantedAt dates and full 4-lesson Défi sprint/vocab maps on restore", () => {
    const sample = makeSampleState();
    sample.gardenActive = {
      ...sample.gardenActive,
      plantedAt: "2026-12-01T10:00:00Z",
      secondaryPlantedAt: "2026-12-03T10:00:00Z",
    };
    sample.gardenBlooms = [
      {
        ...sample.gardenBlooms[0],
        plantedAt: "2026-11-18T10:00:00Z",
      },
    ];
    sample.settings = {
      ...sample.settings,
      defiSprintLessons: { "defi-3-5": [0, 1, 2, 3] },
      defiVocabPrepLessons: { "defi-3-6": [0, 1, 2, 3] },
    };

    const payload = createBackupPayload(sample, new Date("2026-12-10T15:00:00Z"));
    const parsed = parseBackupPayload(JSON.stringify(payload), makeSampleState());
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;

    expect(parsed.state.gardenActive.plantedAt).toBe("2026-12-01T10:00:00Z");
    expect(parsed.state.gardenActive.secondaryPlantedAt).toBe("2026-12-03T10:00:00Z");
    expect(parsed.state.gardenBlooms[0].plantedAt).toBe("2026-11-18T10:00:00Z");
    expect(parsed.state.settings.defiSprintLessons).toEqual({ "defi-3-5": [0, 1, 2, 3] });
    expect(parsed.state.settings.defiVocabPrepLessons).toEqual({ "defi-3-6": [0, 1, 2, 3] });
  });

  it("round-trips KOReader / Kindle vocabulary cards including enriched definitions and context", () => {
    const sample = makeSampleState();
    const payload = createBackupPayload(sample, new Date("2026-12-14T06:00:00Z"), {
      koreaderCards: [
        {
          id: "kr-1",
          external_id: "ex-1",
          word: "éphémère",
          language: "fr",
          language_locked: true,
          definition: "qui ne dure qu'un temps très court",
          definitions: [{ part_of_speech: "adj", text: "short-lived" }],
          phonetic: "/e.fe.mɛʁ/",
          context: {
            before: "Une beauté ",
            highlight: "éphémère",
            after: " au printemps.",
            sentence: "Une beauté éphémère au printemps.",
            example: "La gloire est souvent éphémère.",
            native_definition: "Qui dure peu de temps.",
          },
          book: "Le Petit Prince",
          looked_up_at: "2026-12-10T12:00:00Z",
          source: "koreader",
        },
      ],
    });

    const parsed = parseBackupPayload(JSON.stringify(payload), makeSampleState());
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;

    expect(parsed.koreaderCards).toHaveLength(1);
    expect(parsed.koreaderCards?.[0].external_id).toBe("ex-1");
    expect(parsed.koreaderCards?.[0].language_locked).toBe(true);
    expect(parsed.koreaderCards?.[0].context?.example).toBe("La gloire est souvent éphémère.");
  });

  it("round-trips doc_sync_cursors and filters out invalid doc kinds", () => {
    const sample = makeSampleState();
    const payload = createBackupPayload(sample, new Date("2026-12-14T06:00:00Z"), {
      docSyncCursors: [
        {
          doc_id: "gdoc-jp-123",
          doc_kind: "jp_teacher",
          synced_block_hashes: { hashes: ["h1", "h2"], items: [] },
          last_synced_at: "2026-12-14T03:00:00Z",
        },
      ],
    });
    const raw = JSON.parse(JSON.stringify(payload)) as Record<string, unknown>;
    (raw.docSyncCursors as unknown[]).push({
      doc_id: "bad-doc",
      doc_kind: "not_a_real_kind",
      synced_block_hashes: [],
      last_synced_at: null,
    });

    const parsed = parseBackupPayload(JSON.stringify(raw), makeSampleState());
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;

    expect(parsed.docSyncCursors).toEqual([
      {
        doc_id: "gdoc-jp-123",
        doc_kind: "jp_teacher",
        synced_block_hashes: { hashes: ["h1", "h2"], items: [] },
        last_synced_at: "2026-12-14T03:00:00Z",
      },
    ]);
  });

  it("preserves surface_word, canonicalizes and deduplicates records, and drops invalid fields", () => {
    const defaults = makeSampleState();
    const raw = JSON.stringify({
      version: 1,
      app: "nook",
      exportedAt: "2026-12-15T12:00:00Z",
      state: {
        ...defaults,
        unitStates: { "mnn-1": "sprint", constructor: "maintenance" },
        reviewStates: {
          "card-1": {
            ...defaults.reviewStates["mnn-33-vocab-1"],
            itemId: "spoofed-id",
            sprintRightCount: 9e12,
            deferredUntil: "2026-02-31",
            lastMissedAt: "not-a-date",
          },
          prototype: { ...defaults.reviewStates["mnn-33-vocab-1"] },
        },
        dailyEffort: { studyDate: "2026-02-30", effortPoints: 12.6, dailyStageAwarded: false },
        compositions: [
          {
            id: "bad-comp",
            language: "JP",
            essayText: "hello",
            grading: {},
            createdAt: "not-a-date",
          },
          {
            id: "good-comp",
            language: "JP",
            prompt: "Write about today",
            essayText: "今日は晴れ。",
            grading: { score: 8 },
            createdAt: "2026-12-15T10:00:00Z",
          },
        ],
        extraItems: [
          { id: "read-vocab-bad", unitId: "reader-vocab", language: "DE", exerciseType: "vocab", payload: {} },
          { id: "read-vocab-ok", unitId: "reader-vocab", language: "FR", exerciseType: "vocab", payload: {} },
        ],
        settings: {
          ...defaults.settings,
          essayCredits: 3.7,
          tripModeStartedAt: "invalid",
        },
      },
      koreaderCards: [
        {
          id: "k1",
          external_id: "ex-1",
          word: "aller",
          language: "FR_fr",
          context: { before: null, highlight: "vais", after: null, sentence: "Je vais bien.", surface_word: "vais" },
        },
        {
          id: "k2",
          external_id: "ex-1",
          word: "aller",
          language: "fr",
          context: { before: null, highlight: "vais", after: null, sentence: "Je vais bien.", surface_word: "vais" },
        },
        {
          id: "k-bad",
          external_id: "ex-bad",
          word: "oops",
          language: "not-a-valid-language-tag",
        },
      ],
      docSyncCursors: [
        { doc_id: "d1", doc_kind: "jp_teacher", synced_block_hashes: ["a"], last_synced_at: null },
        { doc_id: "d1", doc_kind: "jp_teacher", synced_block_hashes: ["a", "b"], last_synced_at: null },
      ],
    });

    const parsed = parseBackupPayload(raw, defaults);
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;

    expect(Object.hasOwn(parsed.state.unitStates, "constructor")).toBe(false);
    expect(Object.hasOwn(parsed.state.reviewStates, "prototype")).toBe(false);
    expect(parsed.state.reviewStates["card-1"].itemId).toBe("card-1");
    expect(parsed.state.reviewStates["card-1"].sprintRightCount).toBe(2_147_483_647);
    expect(parsed.state.reviewStates["card-1"].deferredUntil).toBeNull();
    expect(parsed.state.reviewStates["card-1"].lastMissedAt).toBeNull();
    expect(parsed.state.dailyEffort.studyDate).toBe(defaults.dailyEffort.studyDate);
    expect(parsed.state.dailyEffort.effortPoints).toBe(13);
    expect(parsed.state.compositions.map((c) => c.id)).toEqual(["good-comp"]);
    expect(parsed.state.extraItems.map((i) => i.id)).toEqual(["read-vocab-ok"]);
    expect(parsed.state.settings.essayCredits).toBe(4);
    expect(parsed.state.settings.tripModeStartedAt).toBeNull();
    expect(parsed.koreaderCards).toHaveLength(1);
    expect(parsed.koreaderCards?.[0].language).toBe("fr");
    expect(parsed.koreaderCards?.[0].context?.surface_word).toBe("vais");
    expect(parsed.docSyncCursors).toHaveLength(1);
  });
});
