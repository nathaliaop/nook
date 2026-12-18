import { afterEach, describe, expect, it, vi } from "vitest";
import { FR_VOCAB_ENRICHED_VARIANTS } from "@/data/variants/fr-vocab-enriched";
import { JP_VOCAB_ENRICHED_VARIANTS } from "@/data/variants/jp-vocab-enriched";
import { parseBackupPayload, projectCleanDocSyncStudyItem } from "@/lib/backup";
import { sanitizeCustomReadingItem } from "@/lib/custom-readings";
import { sanitizeCustomWatchVideo } from "@/lib/custom-videos";
import type { NookStoreState, StudyItem } from "@/types/nook";

function makeDefaultState(): NookStoreState {
  return {
    unitStates: {},
    reviewStates: {},
    dailyEffort: {
      studyDate: "2026-12-18",
      effortPoints: 0,
      dailyStageAwarded: false,
    },
    gardenActive: {
      speciesId: "camellia",
      language: "JP",
      stage: 0,
    },
    gardenBlooms: [],
    compositions: [],
    settings: {
      theme: "light",
      showAllLang: true,
      autoGuidedKanji: false,
      tripModeStartedAt: null,
      essayCredits: 2,
      essayNextCreditAt: "2026-12-25T12:00:00Z",
      lastDocsSyncedAt: null,
    },
    extraItems: [],
  };
}

describe("Round 53 audit regression fixes", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllEnvs();
  });

  it("strips stray koreaderMeta and normalizes fields in docSyncCursors via projectCleanDocSyncStudyItem", () => {
    const polluted = {
      id: " doc-jp_teacher-h1-0 ",
      unitId: " mnn-1 ",
      language: "JP",
      exerciseType: "vocab",
      isQuickEligible: "yes",
      defiSubLessonIndex: 99,
      koreaderMeta: { bcp47: 999 },
      payload: { word: "猫", reading: "ねこ", meaning: "cat" },
    } as unknown as StudyItem;

    const projected = projectCleanDocSyncStudyItem(polluted);
    expect(projected.id).toBe("doc-jp_teacher-h1-0");
    expect(projected.unitId).toBe("mnn-1");
    expect(projected.isQuickEligible).toBe(true);
    expect(projected.defiSubLessonIndex).toBeUndefined();
    expect(projected.koreaderMeta).toBeUndefined();

    const defaults = makeDefaultState();
    const rawBackup = JSON.stringify({
      version: 1,
      app: "nook",
      exportedAt: "2026-12-18T12:00:00Z",
      state: defaults,
      docSyncCursors: [
        {
          doc_id: "doc-1",
          doc_kind: "jp_teacher",
          last_synced_at: null,
          synced_block_hashes: {
            hashes: ["h1"],
            items: [polluted],
          },
        },
      ],
    });
    const parsed = parseBackupPayload(rawBackup, defaults);
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    const cursorHashes = parsed.docSyncCursors?.[0]?.synced_block_hashes as {
      items?: StudyItem[];
    };
    expect(cursorHashes.items).toHaveLength(1);
    expect(cursorHashes.items?.[0]?.koreaderMeta).toBeUndefined();
    expect(cursorHashes.items?.[0]?.defiSubLessonIndex).toBeUndefined();
    expect(cursorHashes.items?.[0]?.isQuickEligible).toBe(true);
  });

  it("authenticates GET /api/cards before validating query parameters", async () => {
    vi.stubEnv("VOCAB_SYNC_API_TOKEN", "expected-secret-token");
    const { GET } = await import("@/app/api/cards/route");

    const badBearerReq = new Request("http://localhost/api/cards?language=invalid_tag", {
      method: "GET",
      headers: { Authorization: "Bearer wrong-token" },
    });
    const res = await GET(badBearerReq);
    expect(res.status).toBe(401);
  });

  it("rejects malformed watch quiz comprehension and malformed AI story paragraphs via sanitizers", () => {
    const sanitizedVideo = sanitizeCustomWatchVideo({
      id: "custom-yt-abc12345678",
      youtubeId: "abc12345678",
      language: "FR",
      title: "Vidéo",
      channel: "Test",
      levelBadge: "Steady (B1)",
      durationLabel: "5 min",
      blurb: "",
      origin: "custom",
      comprehension: [{}],
      keyPhrases: [null],
    });
    expect(sanitizedVideo).not.toBeNull();
    expect(sanitizedVideo?.comprehension).toBeUndefined();
    expect(sanitizedVideo?.keyPhrases).toEqual([]);

    const sanitizedStory = sanitizeCustomReadingItem({
      id: "custom-ai-fr-1",
      language: "FR",
      format: "short",
      origin: "custom",
      sourceKind: "ai",
      title: "Histoire",
      englishTitle: "Story",
      levelBadge: "Steady (B1)",
      readTimeLabel: "3 min",
      blurb: "",
      chapters: [{ title: "Histoire", paragraphs: [{}], glossary: [] }],
    });
    expect(sanitizedStory).toBeNull();
  });

  it("keeps Round 53 enriched variant cues aligned with their sentences", () => {
    const defi25 = FR_VOCAB_ENRICHED_VARIANTS["defi25-transform-1"]?.variants[0];
    if (defi25 && "cue" in defi25) {
      expect(defi25.cue).not.toContain("embauche");
    }
    const defi32 = FR_VOCAB_ENRICHED_VARIANTS["defi32-transform-2"]?.variants[0];
    if (defi32 && "cue" in defi32 && "placeholder" in defi32) {
      expect(defi32.cue).toContain("cette pratique d’élevage qui fait débat");
      expect(defi32.placeholder).toContain("cette pratique d’élevage qui fait débat que");
    }
    const defi37 = FR_VOCAB_ENRICHED_VARIANTS["defi37-transform-2"]?.variants[0];
    if (defi37 && "cue" in defi37) {
      expect(defi37.cue).not.toContain("réchauffement climatique");
    }
    const mnn29 = JP_VOCAB_ENRICHED_VARIANTS["mnn29-transform-1"]?.variants[0];
    if (mnn29 && "cue" in mnn29) {
      expect(mnn29.cue).not.toContain("汚れる");
    }
    const mnn47 = JP_VOCAB_ENRICHED_VARIANTS["mnn47-transform-hearsay"]?.variants[0];
    if (mnn47 && "cue" in mnn47) {
      expect(mnn47.cue).toContain("医学");
      expect(mnn47.cue).not.toContain("人口");
    }
  });
});
