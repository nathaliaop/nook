import { afterEach, describe, expect, it, vi } from "vitest";
import { parseBackupPayload } from "@/lib/backup";
import { sendBackupEmailViaResend } from "@/lib/backup-email";
import {
  isGrammarPatternVocabCard,
  isGrammarPatternVocabWord,
  isValidDocSyncStudyItem,
} from "@/lib/vocab-filter";
import type { StudyItem } from "@/types/nook";

function makeVocabItem(id: string, word: string, language: "JP" | "FR"): StudyItem {
  return {
    id,
    unitId: language === "JP" ? "mnn-31" : "defi-3-5",
    language,
    exerciseType: "vocab",
    isQuickEligible: true,
    sourceRef: language === "JP" ? "Google Docs (jp_teacher)" : "Google Docs (fr_teacher)",
    payload: {
      word,
      reading: "",
      meaning: "test",
      contextSentence: word,
      exampleSentence: word,
      exampleEnglish: "test",
    },
  };
}

describe("Round 9 Batch A: vocab-filter boundaries, malformed docSyncCursors, and PT Resend error", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("matches accented French grammar terms like passé composé and avoids JP hiragana false positives", () => {
    expect(isGrammarPatternVocabWord("passé composé", "FR")).toBe(true);
    expect(isGrammarPatternVocabWord("le passé composé", "FR")).toBe(true);
    expect(isGrammarPatternVocabWord("passé composé (être)", "FR")).toBe(true);
    expect(isGrammarPatternVocabWord("verbe au passé composé", "FR")).toBe(true);

    expect(isGrammarPatternVocabWord("un passé", "FR")).toBe(false);
    expect(isGrammarPatternVocabWord("imparfaitement", "FR")).toBe(false);
    expect(isGrammarPatternVocabWord("participer", "FR")).toBe(false);

    // Legitimate JP hiragana vocabulary and counters
    expect(isGrammarPatternVocabWord("とかい", "JP")).toBe(false);
    expect(isGrammarPatternVocabWord("といれ", "JP")).toBe(false);
    expect(isGrammarPatternVocabWord("〜ばん", "JP")).toBe(false);
    expect(isGrammarPatternVocabWord("〜ばい", "JP")).toBe(false);

    // Real JP grammar fragments still match
    expect(isGrammarPatternVocabWord("〜ば", "JP")).toBe(true);
    expect(isGrammarPatternVocabWord("〜ばいい", "JP")).toBe(true);
    expect(isGrammarPatternVocabWord("とかいてあります", "JP")).toBe(true);
    expect(isGrammarPatternVocabWord("といいました", "JP")).toBe(true);
  });

  it("guards null and malformed entries in isGrammarPatternVocabCard and parseBackupPayload docSyncCursors", () => {
    expect(isGrammarPatternVocabCard(null)).toBe(false);
    expect(isGrammarPatternVocabCard(undefined)).toBe(false);
    expect(isValidDocSyncStudyItem(null)).toBe(false);
    expect(isValidDocSyncStudyItem(123)).toBe(false);
    expect(isValidDocSyncStudyItem({ id: "x" })).toBe(false);

    const validVocab = makeVocabItem("doc-valid-1", "話題", "JP");
    const grammarVocab = makeVocabItem("doc-gram-1", "passé composé", "FR");
    expect(isValidDocSyncStudyItem(validVocab)).toBe(true);

    const backupJson = JSON.stringify({
      version: 2,
      exportedAt: "2026-12-16T10:00:00.000Z",
      state: {
        unitStates: { "mnn-1": "sprint" },
        reviewStates: {},
        dailyEffort: { studyDate: "2026-12-16", effortPoints: 0, dailyStageAwarded: false },
        gardenActive: { speciesId: "camellia", language: "JP", stage: 0, effortInStage: 0 },
        gardenBlooms: [],
        compositions: [],
        extraItems: [],
        settings: {
          theme: "dark",
          studyLanguages: ["JP", "FR"],
          uiLocale: "pt",
          lastDocsSyncedAt: null,
          studyCalendar: {},
          studyTimeLog: {},
        },
      },
      docSyncCursors: [
        {
          doc_id: "doc-1",
          doc_kind: "jp_teacher",
          synced_block_hashes: {
            hashes: ["h1"],
            items: [null, 123, { id: "broken" }, grammarVocab, validVocab],
          },
          last_synced_at: "2026-12-16T10:00:00.000Z",
        },
      ],
    });

    const fallbackDefaults = {
      unitStates: {},
      reviewStates: {},
      dailyEffort: { studyDate: "2026-12-16", effortPoints: 0, dailyStageAwarded: false },
      gardenActive: {
        speciesId: "camellia" as const,
        language: "JP" as const,
        stage: 0 as const,
        effortInStage: 0,
      },
      gardenBlooms: [],
      compositions: [],
      extraItems: [],
      settings: {
        theme: "dark" as const,
        studyLanguages: "BOTH" as const,
        uiLocale: "pt" as const,
        showAllLang: false,
        autoGuidedKanji: false,
        tripModeStartedAt: null,
        essayCredits: 10,
        essayNextCreditAt: "2026-12-23T00:00:00.000Z",
        lastDocsSyncedAt: null,
        studyCalendar: {},
        studyTimeLog: {},
      },
    };

    const parsed = parseBackupPayload(backupJson, fallbackDefaults, "pt");
    expect(parsed.ok).toBe(true);
    if (parsed.ok) {
      expect(parsed.docSyncCursors).toHaveLength(1);
      const hashes = parsed.docSyncCursors?.[0].synced_block_hashes as { items: StudyItem[] };
      expect(hashes.items.map((i) => i.id)).toEqual(["doc-valid-1"]);
    }
  });

  it("does not leak raw English Resend error text in PT mode backup emails", async () => {
    vi.stubEnv("RESEND_API_KEY", "re_test");
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(JSON.stringify({ message: "Rate limit exceeded" }), {
        status: 429,
        headers: { "Content-Type": "application/json" },
      })
    );

    const ptRes = await sendBackupEmailViaResend({
      toEmail: "user@example.com",
      isPt: true,
      filename: "nook-backup.json",
      content: "{}",
      summary: {
        studiedLessons: 1,
        studiedCards: 0,
        gardenBlooms: 0,
        essays: 0,
        voiceChats: 0,
        reads: 0,
        watches: 0,
      },
    });
    vi.unstubAllEnvs();

    expect(ptRes.ok).toBe(false);
    if (!ptRes.ok) {
      expect(ptRes.error).toBe(
        "Não foi possível enviar o e-mail (erro 429). Tente baixar o arquivo."
      );
      expect(ptRes.error).not.toMatch(/Rate limit/i);
    }
  });
});
