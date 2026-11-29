import { describe, expect, it } from "vitest";
import { evaluateSpokenTranscript, normalizeSpokenText } from "@/lib/audio/speech";
import {
  clearOfflineMutations,
  enqueueOfflineMutation,
  listOfflineMutations,
  removeOfflineMutation,
} from "@/lib/storage/offline-queue";
import { detectKanaForLearnedKanji } from "@/lib/ai/openrouter";

describe("v2 Speech evaluator, Offline queue & Essay learned-kanji detector", () => {
  it("normalizes and evaluates spoken JP and FR transcripts cleanly", () => {
    expect(normalizeSpokenText("Bonjour, ça va !", "FR")).toBe("bonjour ca va");

    const jpPass = evaluateSpokenTranscript({
      transcript: "田中さんに伝えてください",
      targetText: "田中さんに伝えていただけませんか。",
      acceptedKeywords: ["伝えて"],
      language: "JP",
    });
    expect(jpPass.passed).toBe(true);

    const frFail = evaluateSpokenTranscript({
      transcript: "bonjour",
      targetText: "Bien qu'il pleuve, je sors marcher.",
      acceptedKeywords: ["bien qu", "pleuve"],
      language: "FR",
    });
    expect(frFail.passed).toBe(false);
  });

  it("enqueues, lists, removes, and clears offline sync mutations", async () => {
    await clearOfflineMutations();
    await enqueueOfflineMutation({
      id: "mut-1",
      createdAt: "2026-11-28T10:00:00Z",
      kind: "upsert_unit",
      unitId: "mnn-33",
      status: "sprint",
    });
    await enqueueOfflineMutation({
      id: "mut-2",
      createdAt: "2026-11-28T10:01:00Z",
      kind: "upsert_effort",
      effort: {
        studyDate: "2026-11-28",
        effortPoints: 50,
        dailyStageAwarded: false,
      },
    });

    const all = await listOfflineMutations();
    expect(all.map((m) => m.id)).toEqual(["mut-1", "mut-2"]);

    await removeOfflineMutation("mut-1");
    const remaining = await listOfflineMutations();
    expect(remaining.map((m) => m.id)).toEqual(["mut-2"]);

    await clearOfflineMutations();
    expect(await listOfflineMutations()).toEqual([]);
  });

  it("detects studied kanji written in hiragana across BKB L1-L16 and MNN", () => {
    const matches = detectKanaForLearnedKanji("きのうともだちとべんきょうしました。");
    const kanjiList = matches.map((m) => m.kanji);
    expect(kanjiList).toContain("友達");
    expect(kanjiList).toContain("勉強");
  });
});
