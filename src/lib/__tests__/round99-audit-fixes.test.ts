import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { createEmptyCard } from "ts-fsrs";
import {
  isSeedPlantedOnStudyDate,
  mergeDailyPlantGrowthRecords,
  shouldAwardCompositionMilestoneBloom,
} from "@/lib/garden";
import { parseTimedTextXmlCues } from "@/lib/youtube-captions";
import { filterSpokenChatCorrections } from "@/lib/ai/openrouter";
import { trimSharedCorrectionAffixes } from "@/lib/essay-annotations";
import { getSpeakTierMeta, SPEAK_TOPICS } from "@/lib/speak-prompts";
import {
  applyStudyCalendarDelta,
  buildStudyCalendarMap,
} from "@/lib/study-calendar";
import { buildStudyTimeBreakdownEntries } from "@/components/garden/StudyCalendarIcons";
import { GRAMMAR_MISTAKE_CONCEPTS } from "@/lib/grammar-concept-links";
import { groupWeakSpots } from "@/lib/weak-spots-grouping";
import { createBackupPayload, parseBackupPayload } from "@/lib/backup";
import type { WeakSpotEntry } from "@/lib/fsrs";
import type { CurriculumUnit, NookStoreState, ReviewState, StudyItem } from "@/types/nook";

function readSrc(relPath: string): string {
  return fs.readFileSync(path.join(process.cwd(), relPath), "utf8");
}

describe("Round 99 - Pass 1 diff-scoped audit fixes", () => {
  describe("Garden blooms, growth merging, and midnight-opened seed matching", () => {
    it("does not award Essay Milestone blooms for [Speak] sessions scoring 80+", () => {
      const priorEssays = [
        {
          language: "FR" as const,
          prompt: "Écrivez sur votre week-end.",
          essayText: "Ce week-end, j'ai visité un musée.",
          accuracyScore: 88,
        },
        {
          language: "FR" as const,
          prompt: "Parlez d'un voyage récent.",
          essayText: "L'année dernière, je suis allé à Lyon.",
          accuracyScore: 91,
        },
      ];

      const speakBloom = shouldAwardCompositionMilestoneBloom({
        newComp: {
          language: "FR",
          prompt: "[Speak] Parlez d'un livre que vous aimez",
          essayText: "J'ai lu un roman très intéressant récemment.",
          accuracyScore: 92,
        },
        priorCompositions: priorEssays,
      });
      expect(speakBloom).toBeNull();

      const essayBloom = shouldAwardCompositionMilestoneBloom({
        newComp: {
          language: "FR",
          prompt: "Décrivez votre ville préférée.",
          essayText: "J'aime beaucoup cette ville pour ses parcs.",
          accuracyScore: 86,
        },
        priorCompositions: priorEssays,
      });
      expect(essayBloom).not.toBeNull();
    });

    it("matches stage-0 seeds planted during a midnight-opened 00:00-03:59 study window", () => {
      const now = new Date("2026-07-15T04:30:00Z"); // 01:30 BRT on 2026-07-15
      const plantedAt = "2026-07-15T04:10:00Z"; // 01:10 BRT on 2026-07-15
      const matched = isSeedPlantedOnStudyDate({
        plant: { language: "JP", stage: 0, plantedAt },
        studyDate: "2026-07-15",
        now,
        timeZone: "America/Sao_Paulo",
      });
      expect(matched).toBe(true);
    });

    it("resolves cross-device dailyPlantGrowth seen species conflicts in favor of preferred active species", () => {
      const merged = mergeDailyPlantGrowthRecords(
        {
          date: "2026-07-15",
          growths: { JP: { fromStage: 1, toStage: 2 } },
          seen: { JP: { speciesId: "sakura", toStage: 2 } },
        },
        {
          date: "2026-07-15",
          growths: { JP: { fromStage: 1, toStage: 2 } },
          seen: { JP: { speciesId: "camellia", toStage: 3 } },
        },
        { JP: "sakura" }
      );
      expect(merged?.seen?.JP).toEqual({ speciesId: "sakura", toStage: 2 });
    });
  });

  describe("YouTube timedtext XML cue parsing", () => {
    it("joins JP <s> morphemes without inserting spaces and handles self-closing <s/> tags", () => {
      const xml =
        '<timedtext><body><p t="1000" d="2500"><s>今日</s><s t="200"/><s>は</s><s>いい</s><s>天気</s></p></body></timedtext>';
      const cues = parseTimedTextXmlCues(xml, { language: "JP" });
      expect(cues).toHaveLength(1);
      expect(cues[0].text).toBe("今日はいい天気");
    });

    it("normalizes French ASR spacing when language is FR", () => {
      const xml =
        '<timedtext><body><p t="2000" d="3000"><s>C</s><s>\'est</s><s>très</s><s>bien !</s></p></body></timedtext>';
      const cues = parseTimedTextXmlCues(xml, { language: "FR" });
      expect(cues).toHaveLength(1);
      expect(cues[0].text).toBe("C'est très bien !");
    });
  });

  describe("Speak prompts, spoken diff filtering, and apostrophe affix trimming", () => {
    it("strips inline JP furigana brackets before comparing spoken chat corrections", () => {
      const filtered = filterSpokenChatCorrections([
        {
          original: "今日[きょう]は雨[あめ]です。",
          suggestion: "今日は雨です。",
          note: "No-op furigana diff",
        },
        {
          original: "電車[でんしゃ]を乗[の]りました。",
          suggestion: "電車[でんしゃ]に乗[の]りました。",
          note: "Use に with 乗る",
        },
      ]);
      expect(filtered).toHaveLength(1);
      expect(filtered[0].suggestion).toContain("に乗[の]りました");
    });

    it("trims shared contractions across straight and curly apostrophes", () => {
      const trimmed = trimSharedCorrectionAffixes("j'ai allé", "j’ai été");
      expect(trimmed.original).toBe("allé");
      expect(trimmed.suggestion).toBe("été");
    });

    it("keeps upper-tier Speak Step 1 hardMaxSec within single-clip upload limits and preserves JP furigana/PT glosses", () => {
      const meta = getSpeakTierMeta("upper", "FR");
      expect(meta.stepGoals[0].hardMaxSec).toBeLessThanOrEqual(190);
      // 190s at 8 kHz 16-bit mono WAV is ~3.04 MB raw / ~4.05M base64 chars (< 4.3M limit)
      const estimatedBase64Chars = Math.ceil(((meta.stepGoals[0].hardMaxSec * 8000 * 2 + 44) * 4) / 3);
      expect(estimatedBase64Chars).toBeLessThan(4_300_000);

      const jpTopicText = JSON.stringify(SPEAK_TOPICS.JP);
      expect(jpTopicText).toContain("一[ひと]つ");
      expect(jpTopicText).toContain("その中[なか]で");
      expect(jpTopicText).toContain("querer que alguém faça / quero recomendar");
    });
  });

  describe("Study Calendar undo reconciliation, Speak ruby stripping, and breakdown labels", () => {
    it("trims newCardIds down to decremented newCards count on legacy undo without itemId", () => {
      const next = applyStudyCalendarDelta(
        {
          "2026-07-15": {
            effortPoints: 40,
            cardsReviewed: 2,
            newCards: { regular: 2 },
            newCardIds: { regular: ["item-a", "item-b"] },
          },
        },
        {
          date: "2026-07-15",
          revertRep: {
            effortDelta: 20,
            cardsDelta: 1,
            newCardKind: "regular",
          },
        }
      );
      expect(next["2026-07-15"]?.newCards?.regular).toBe(1);
      expect(next["2026-07-15"]?.newCardIds?.regular).toHaveLength(1);
    });

    it("strips inline ruby brackets from Speak session titles in calendar items", () => {
      const state: NookStoreState = {
        unitStates: {},
        reviewStates: {},
        dailyEffort: {
          studyDate: "2026-07-15",
          effortPoints: 0,
          dailyStageAwarded: false,
        },
        gardenActive: { speciesId: "sakura", language: "JP", stage: 0 },
        gardenBlooms: [],
        compositions: [
          {
            id: "comp-speak-1",
            language: "JP",
            prompt: "[Speak] 最近[さいきん]の映画[えいが]",
            essayText: "最近見た映画はおもしろかったです。",
            grading: {
              accuracyScore: 86,
              naturalnessSummary: "Good.",
              corrections: [],
              patternsUsed: [],
              kanjiUsed: [],
              kanaForLearnedKanji: [],
            },
            createdAt: "2026-07-15T15:00:00Z",
          },
        ],
        extraItems: [],
        settings: {
          showAllLang: true,
          autoGuidedKanji: true,
          autoPlayAudio: false,
          theme: "dark",
          uiLocale: "en",
          tripModeStartedAt: null,
          essayCredits: 2,
          essayNextCreditAt: "2026-07-22T00:00:00.000Z",
          lastDocsSyncedAt: null,
        },
      };
      const map = buildStudyCalendarMap({
        state,
        langFilter: "ALL",
        locale: "en",
      });
      const day = map.get("2026-07-15");
      expect(day?.items.some((it) => it.text === "Speaking: 最近の映画")).toBe(true);
      expect(day?.items.some((it) => it.text.includes("["))).toBe(false);
    });

    it("uses updated Videos / Vídeos and Speaking / Fala labels in breakdown entries", () => {
      const ptEntries = buildStudyTimeBreakdownEntries({ watch: 120, chat: 180 }, "pt");
      const enEntries = buildStudyTimeBreakdownEntries({ watch: 120, chat: 180 }, "en");
      expect(ptEntries.find((e) => e.key === "watch")?.label).toBe("Vídeos");
      expect(ptEntries.find((e) => e.key === "chat")?.label).toBe("Fala");
      expect(enEntries.find((e) => e.key === "watch")?.label).toBe("Videos");
      expect(enEntries.find((e) => e.key === "chat")?.label).toBe("Speaking");
    });
  });

  describe("Weak Spots PT-BR grammar concept localization", () => {
    it("provides PT-BR titles for every grammar mistake concept and renders them in PT mode", () => {
      for (const concept of GRAMMAR_MISTAKE_CONCEPTS) {
        expect(concept.titlePt.trim().length).toBeGreaterThan(0);
      }

      const unitById = new Map<string, CurriculumUnit>([
        [
          "defi-3-6",
          {
            id: "defi-3-6",
            code: "Défi 3 U6",
            title: "Unité 6",
            language: "FR",
            sortOrder: 1,
            track: "defi",
          },
        ],
        [
          "mnn-27",
          {
            id: "mnn-27",
            code: "MNN L27",
            title: "Potential form",
            language: "JP",
            sortOrder: 2,
            track: "mnn",
          },
        ],
      ]);

      const mkEntry = (item: StudyItem, mistakeTags: string[]): WeakSpotEntry => {
        const review: ReviewState = {
          itemId: item.id,
          fsrsCard: createEmptyCard(new Date("2026-07-15T12:00:00Z")),
          sprintRightCount: 0,
          isBacklogTrickle: false,
          deferredUntil: null,
          lapseCount: 1,
          lastMissedAt: "2026-07-15T12:00:00Z",
          weakSpot: {
            active: true,
            recurring: false,
            missCount: 1,
            entryCount: 1,
            rightStreak: 0,
            enteredAt: "2026-07-15T12:00:00Z",
            mistakeTags,
          },
        };
        return {
          item,
          review,
          isRecent: true,
          isRecurring: false,
        };
      };

      const frItem: StudyItem = {
        id: "defi36-tr-1",
        unitId: "defi-3-6",
        language: "FR",
        exerciseType: "transform",
        isQuickEligible: false,
        payload: {
          cue: "Transform",
          sourceSentence: "Il a dit : je viens.",
          placeholder: "",
          sampleAnswer: "Il a dit qu'il venait.",
          requiredKeywords: [],
          explanation: "",
        },
      };
      const jpItem: StudyItem = {
        id: "mnn27-tr-1",
        unitId: "mnn-27",
        language: "JP",
        exerciseType: "transform",
        isQuickEligible: false,
        payload: {
          cue: "Potential",
          sourceSentence: "漢字を読みます",
          placeholder: "",
          sampleAnswer: "漢字が読めます",
          requiredKeywords: [],
          explanation: "",
        },
      };

      const entries = [
        mkEntry(frItem, ["fr_past_reported_speech", "fr_adjective_agreement"]),
        mkEntry(jpItem, ["jp_potential"]),
      ];
      const ptGrouped = groupWeakSpots(entries, unitById, [frItem, jpItem], "pt");
      const enGrouped = groupWeakSpots(entries, unitById, [frItem, jpItem], "en");

      expect(ptGrouped.grammarGroups.map((g) => g.title)).toEqual([
        "Discurso indireto no passado",
        "Concordância de gênero e número",
        "Forma potencial",
      ]);
      expect(ptGrouped.grammarGroups.map((g) => g.key)).toEqual(
        enGrouped.grammarGroups.map((g) => g.key)
      );
    });
  });

  describe("Backup round-trip for dailyPlantGrowth", () => {
    it("preserves sanitized settings.dailyPlantGrowth across createBackupPayload and parseBackupPayload", () => {
      const baseState: NookStoreState = {
        unitStates: {},
        reviewStates: {},
        dailyEffort: {
          studyDate: "2026-07-15",
          effortPoints: 40,
          dailyStageAwarded: false,
        },
        gardenActive: {
          speciesId: "sakura",
          language: "JP",
          stage: 2,
        },
        gardenBlooms: [],
        compositions: [],
        extraItems: [],
        settings: {
          showAllLang: true,
          autoGuidedKanji: true,
          autoPlayAudio: false,
          theme: "dark",
          uiLocale: "en",
          tripModeStartedAt: null,
          essayCredits: 2,
          essayNextCreditAt: "2026-07-22T00:00:00.000Z",
          lastDocsSyncedAt: null,
        },
      };
      const stateWithGrowth: NookStoreState = {
        ...baseState,
        settings: {
          ...baseState.settings,
          dailyPlantGrowth: {
            date: "2026-07-15",
            growths: {
              JP: { fromStage: 1, toStage: 2 },
            },
            seen: {
              JP: { speciesId: "sakura", toStage: 2 },
            },
          },
        },
      };
      const payload = createBackupPayload(stateWithGrowth, new Date("2026-07-15T12:00:00Z"));
      const parsed = parseBackupPayload(JSON.stringify(payload), baseState, "en");
      expect(parsed.ok).toBe(true);
      if (parsed.ok) {
        expect(parsed.state.settings.dailyPlantGrowth).toEqual({
          date: "2026-07-15",
          growths: { JP: { fromStage: 1, toStage: 2 } },
          seen: { JP: { speciesId: "sakura", toStage: 2 } },
        });
      }
    });
  });

  describe("Component, Provider, and Sync contract guards", () => {
    it("enforces Watch popup visibility on touch viewports, scrubber pointer capture, and WatchVideoView hygiene", () => {
      const popupSrc = readSrc("src/components/desk/WatchWordPopup.tsx");
      expect(popupSrc).not.toContain('fixed inset-x-0 bottom-0 z-40 sm:hidden');
      expect(popupSrc).toContain("max-h-[calc(100%-24px)]");
      expect(popupSrc).toContain("overflow-y-auto");

      const subSrc = readSrc("src/components/desk/WatchSubtitles.tsx");
      expect(subSrc).toContain("setPointerCapture");
      expect(subSrc).toContain("onLostPointerCapture");
      expect(subSrc).toContain('window.addEventListener("pointerup"');

      const viewSrc = readSrc("src/components/desk/WatchVideoView.tsx");
      expect(viewSrc).not.toContain('<div className="hidden sm:block">\n              <WatchWordPopup');
      expect(viewSrc).toContain("parseWatchDurationLabelSec(video.durationLabel)");
      expect(viewSrc).not.toContain("veja em Configurações");
      expect(viewSrc).toContain("saveWatchProgressRef.current(video.id, 0);");
    });

    it("enforces Reader desktop drag selection <rt> stripping and window pointerup handling", () => {
      const readerSrc = readSrc("src/components/desk/GradedReaderView.tsx");
      expect(readerSrc).toContain('frag.querySelectorAll("rt").forEach');
      expect(readerSrc).toContain("onPointerDown={handleStoryPointerDown}");
      expect(readerSrc).toContain('window.addEventListener("pointerup", onWindowPointerUp');
    });

    it("enforces AskProvider session epoch, deleted log, and explicit cancelInFlight guards", () => {
      const askSrc = readSrc("src/context/AskProvider.tsx");
      expect(askSrc).toContain("askSessionEpochRef");
      expect(askSrc).toContain("deletedLogIdsRef");
      expect(askSrc).toContain("cancelledThreadGenRef");
      expect(askSrc).toContain("clearThread(activeThreadKey, { cancelInFlight: true })");
      expect(askSrc).toContain("clearThread(key, { cancelInFlight: true })");
    });

    it("enforces VoiceMonologuePanel offline recovery, dedup, ref guards, and account/save checks", () => {
      const monoSrc = readSrc("src/components/essays/VoiceMonologuePanel.tsx");
      expect(monoSrc).toContain("partitionMonologueClipsIntoBatches");
      expect(monoSrc).toContain("parseEssayGradingApiPayload");
      expect(monoSrc).toContain("submittingRef.current = false");
      expect(monoSrc).toContain("cloudUserIdRef.current !== expectedUserId");
      expect(monoSrc).toContain("onSaveCompletedMonologue");
    });

    it("enforces StudyStream offline draft scoping, unfiltered online switch, saved-mode undo key, and variantSlot matching", () => {
      const streamSrc = readSrc("src/components/study/StudyStream.tsx");
      expect(streamSrc).toContain("loadedOfflineDraftScope");
      expect(streamSrc).toContain("savedCardStorageKey");
      expect(streamSrc).toContain("entry.variantSlot !== effectiveVariantSlot");
      expect(streamSrc).toContain("unfilteredRegularQueue");
    });

    it("enforces NookProvider watch resume isolation, recordRep growth ordering, and replaceDailyPlantGrowth sync", () => {
      const nookSrc = readSrc("src/context/NookProvider.tsx");
      expect(nookSrc).toContain("WATCH_RESUME_STORAGE_KEY");
      expect(nookSrc).toContain("replaceDailyPlantGrowth: true");
      const syncSrc = readSrc("src/lib/supabase/sync.ts");
      expect(syncSrc).toContain("replaceDailyPlantGrowth");
    });

    it("enforces EssaysPanel draft-gated lang restore, SpeakCard recallMode, PwaRegistrar reload polling, and About quick-mode Cloze", () => {
      const essaysSrc = readSrc("src/components/desk/EssaysPanel.tsx");
      expect(essaysSrc).toContain("nextDrafts[parsedLang].trim().length > 0");
      const speakCardSrc = readSrc("src/components/study/SpeakCard.tsx");
      expect(speakCardSrc).toContain("recallMode: hasRecallPrompt && !peeked && gradedPassed === null");
      const pwaSrc = readSrc("src/components/PwaRegistrar.tsx");
      expect(pwaSrc).toContain("hasAttemptedReloadForBuild(window.sessionStorage, pendingBuildIdRef.current)");
      const aboutSrc = readSrc("src/app/about/page.tsx");
      expect(aboutSrc).toMatch(/type:\s*"cloze",\s*\n\s*label:\s*"Lacuna",\s*\n\s*quickEligible:\s*true/);
      expect(aboutSrc).toMatch(/type:\s*"cloze",\s*\n\s*label:\s*"Cloze",\s*\n\s*quickEligible:\s*true/);
    });
  });
});
