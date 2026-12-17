import { describe, expect, it } from "vitest";
import {
  evaluateSpokenTranscript,
  normalizeJapaneseNumerals,
  normalizeSpokenText,
  pickBestSpokenAlternative,
} from "@/lib/audio/speech";
import {
  filterKanaFlagsToStudiedKanji,
  getStudiedBkbKanjiSet,
  summarizeUnlockedCurriculum,
} from "@/lib/furigana";
import {
  clearOfflineMutations,
  enqueueOfflineMutation,
  listOfflineMutations,
  removeOfflineMutation,
} from "@/lib/storage/offline-queue";
import { detectKanaForLearnedKanji } from "@/lib/ai/openrouter";
import { CURRICULUM_UNITS, INITIAL_UNIT_STATES } from "@/data/curriculum-seed";

describe("v2 Speech evaluator, Offline queue & Essay learned-kanji detector", () => {
  it("normalizes and evaluates spoken JP and FR transcripts cleanly", () => {
    expect(normalizeSpokenText("Bonjour, ça va !", "FR")).toBe("bonjour ca va");
    expect(normalizeJapaneseNumerals("十時二十五分")).toBe("10時25分");
    expect(normalizeJapaneseNumerals("３人")).toBe("3人");

    // Numeral equivalence: 10時 <-> 十時
    const numeralPass = evaluateSpokenTranscript({
      transcript: "10時に駅で会いましょう",
      targetText: "十時に駅で会いましょう。",
      acceptedKeywords: ["十時", "会いましょう"],
      language: "JP",
    });
    expect(numeralPass.passed).toBe(true);

    // Reasonable near-match with keyword passes
    const jpPass = evaluateSpokenTranscript({
      transcript: "田中さんに伝えてください",
      targetText: "田中さんに伝えていただけませんか。",
      acceptedKeywords: ["伝えて"],
      language: "JP",
    });
    expect(jpPass.passed).toBe(true);

    // Single isolated keyword fragment no longer falsely passes a long sentence
    const fragmentFail = evaluateSpokenTranscript({
      transcript: "伝えて",
      targetText: "田中さんに伝えていただけませんか。",
      acceptedKeywords: ["伝えて"],
      language: "JP",
    });
    expect(fragmentFail.passed).toBe(false);

    // Best Web Speech alternative beats homophone mis-transcription
    const bestAlt = pickBestSpokenAlternative({
      alternatives: ["十字に駅で会いましょう", "10時に駅で会いましょう"],
      targetText: "十時に駅で会いましょう。",
      acceptedKeywords: ["十時"],
      language: "JP",
    });
    expect(bestAlt.result.passed).toBe(true);
    expect(bestAlt.transcript).toBe("10時に駅で会いましょう");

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

  it("strictly filters LLM kanji-in-kana flags to the learner's unlocked BKB kanji and summarizes real progress", () => {
    const onlyBkbL1 = { ...INITIAL_UNIT_STATES, "bkb-1": "sprint" as const, "mnn-5": "sprint" as const };
    const studiedL1 = getStudiedBkbKanjiSet(onlyBkbL1);

    // 山 is in BKB L1; 勉強 is in BKB L10 (locked!) -> only 山 passes
    const filtered = filterKanaFlagsToStudiedKanji({
      flags: [
        { kana: "やま", kanji: "山", unitCode: "BKB" },
        { kana: "べんきょう", kanji: "勉強", unitCode: "BKB L10" },
        { kana: "にほん", kanji: "日本", unitCode: "BKB L1" }, // already written in kanji below
      ],
      essayText: "日本でやまを見ました。べんきょうもしました。",
      studiedKanji: studiedL1,
    });

    expect(filtered).toEqual([{ kana: "やま", kanji: "山", unitCode: "BKB L1" }]);

    const jpSummary = summarizeUnlockedCurriculum(CURRICULUM_UNITS, onlyBkbL1, "JP");
    expect(jpSummary).toContain("MNN M-L5");
    expect(jpSummary).toContain("BKB K-L1");
    expect(jpSummary).not.toContain("L33");
  });

  it("resolves active Sprint unit, unlocked Essay nudges, dynamic Chat grammar topics, and cloud BKB kanji", async () => {
    const {
      getActiveUnitIdForLanguage,
      selectUnlockedGrammarNudges,
      buildUnlockedChatGrammarTopics,
      buildUnlockedCurriculumProfile,
    } = await import("@/lib/curriculum-context");

    const customStates = {
      ...INITIAL_UNIT_STATES,
      "mnn-26": "maintenance" as const,
      "mnn-34": "sprint" as const,
      "bkb-1": "maintenance" as const,
      "bkb-18": "sprint" as const,
      "defi-3-5": "maintenance" as const,
      "defi-3-7": "sprint" as const,
    };

    // Active unit prefers Sprint unit over older maintenance units
    expect(getActiveUnitIdForLanguage(CURRICULUM_UNITS, customStates, "JP")).toBe("mnn-34");
    expect(getActiveUnitIdForLanguage(CURRICULUM_UNITS, customStates, "FR")).toBe("defi-3-7");

    // Essay grammar nudges drop locked units (mnn-36, mnn-39) and backfill from unlocked recaps
    const nudges = selectUnlockedGrammarNudges({
      preferredNudges: [
        { label: "〜ようにしています", unitId: "mnn-36", unitCode: "MNN L36" },
        { label: "〜ので", unitId: "mnn-39", unitCode: "MNN L39" },
      ],
      units: CURRICULUM_UNITS,
      unitStates: customStates,
      language: "JP",
    });
    expect(nudges.length).toBeGreaterThan(0);
    expect(nudges.every((n) => n.unitId !== "mnn-36" && n.unitId !== "mnn-39")).toBe(true);
    expect(nudges[0].unitId).toBe("mnn-34");

    // Dynamic chat grammar topics synthesize unlocked Sprint/recent lessons
    const dynamicTopics = buildUnlockedChatGrammarTopics({
      units: CURRICULUM_UNITS,
      unitStates: customStates,
      language: "JP",
    });
    expect(dynamicTopics.length).toBeGreaterThan(0);
    expect(dynamicTopics[0].unitIds).toEqual(["mnn-34"]);

    // Cloud-added BKB L18 kanji is picked up when passing merged items
    const cloudBkbItem = {
      id: "bkb-18-kanji-1",
      unitId: "bkb-18",
      language: "JP" as const,
      exerciseType: "kanji" as const,
      isQuickEligible: false,
      payload: {
        targetKanji: "薬",
        promptKana: "[くすり]",
        promptMeaning: "medicine",
        fullWord: "薬",
        strokeCount: 16,
      },
    };
    const profile = buildUnlockedCurriculumProfile({
      units: CURRICULUM_UNITS,
      unitStates: customStates,
      items: [cloudBkbItem],
      language: "JP",
    });
    expect(profile.activeUnitId).toBe("mnn-34");
    expect(profile.studiedKanji).toContain("薬");
    expect(profile.studiedKanjiUnitCodes["薬"]).toBe("BKB L18");
    expect(profile.summary).toContain("current Sprint:");
    expect(profile.summary).toContain("BKB K-L18");
    expect(profile.summary).toContain("MNN M-L34");
  });
});
