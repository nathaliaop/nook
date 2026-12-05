import type { StudyItem } from "@/types/nook";
import rawMnnVocab from "./seed-mnn-vocab.json";
import { VOCAB_CONTEXT_CUES } from "./vocab-context-cues";

type MnnVocabTuple = [
  unitId: string,
  slug: string,
  word: string,
  reading: string,
  meaning: string,
  exampleSentence: string,
  exampleEnglish: string,
  askHint?: string,
];

/**
 * Complete Minna no Nihongo Shokyu I & II vocabulary across every lesson L1–L50,
 * extracted directly from the textbook vocabulary lists (including Kaiwa & Reading sections).
 */
export const MNN_FULL_VOCAB_ITEMS: StudyItem[] = (rawMnnVocab as MnnVocabTuple[]).map(
  ([unitId, slug, word, reading, meaning, exampleSentence, exampleEnglish, askHint]) => {
    const id = `${unitId}-v-${slug}`;
    const contextCue = VOCAB_CONTEXT_CUES[id];
    return {
      id,
      unitId,
      language: "JP",
      exerciseType: "vocab",
      isQuickEligible: true,
      sourceRef: `MNN ${unitId.replace("mnn-", "L")}`,
      payload: {
        word,
        reading,
        meaning,
        ...(contextCue ? { contextCue } : {}),
        contextSentence: exampleSentence,
        exampleSentence,
        exampleEnglish,
        ...(askHint ? { askHint } : {}),
      },
    };
  }
);

/**
 * v2 Japanese Speaking / Shadowing drills (strictly gated by `Can speak` toggle).
 */
export const MNN_SPEAK_ITEMS: StudyItem[] = [
  {
    id: "mnn33-speak-relay",
    unitId: "mnn-33",
    language: "JP",
    exerciseType: "speak",
    isQuickEligible: true,
    sourceRef: "MNN II L33 - Speaking",
    payload: {
      cue: "Say aloud: Politely ask someone to tell Tanaka that you’ll arrive at 10 tomorrow.",
      targetText: "田中さんに明日十時に来ると伝えていただけませんか",
      readingHint: "たなかさんに あした じゅうじに くると つたえていただけませんか",
      englishGloss: "Could you please tell Tanaka that I will come at 10 tomorrow?",
      acceptedKeywords: ["伝えて", "つたえて", "いただけませんか", "ください"],
      askHint: "Plain form (来る) + と + 伝えていただけませんか.",
    },
  },
  {
    id: "mnn33-speak-desk",
    unitId: "mnn-33",
    language: "JP",
    exerciseType: "speak",
    isQuickEligible: true,
    sourceRef: "MNN II L33 - Speaking",
    payload: {
      cue: "Say aloud: Let a caller know Tanaka is away from his desk right now.",
      targetText: "田中さんは今席を外しています",
      readingHint: "たなかさんは いま せきを はずしています",
      englishGloss: "Tanaka is away from his desk right now.",
      acceptedKeywords: ["席", "せき", "外して", "はずして"],
      askHint: "Standard polite workplace phrase: 席を外しています.",
    },
  },
  {
    id: "mnn32-speak-advice",
    unitId: "mnn-32",
    language: "JP",
    exerciseType: "speak",
    isQuickEligible: true,
    sourceRef: "MNN II L32 - Speaking",
    payload: {
      cue: "Say aloud: Advise a tired friend that they shouldn’t push themselves too hard.",
      targetText: "あまり無理をしないほうがいいですよ",
      readingHint: "あまり むりを しないほうが いいですよ",
      englishGloss: "You shouldn’t push yourself too hard.",
      acceptedKeywords: ["無理", "むり", "しないほう", "いいです"],
      askHint: "Vない + ほうがいいです gives gentle advice against doing something.",
    },
  },
  {
    id: "mnn34-speak-manual",
    unitId: "mnn-34",
    language: "JP",
    exerciseType: "speak",
    isQuickEligible: true,
    sourceRef: "MNN II L34 - Speaking",
    payload: {
      cue: "Say aloud: Ask someone to fold the paper along this line.",
      targetText: "この線のとおりに折ってください",
      readingHint: "この せんの とおりに おってください",
      englishGloss: "Please fold it along this line.",
      acceptedKeywords: ["とおり", "折って", "おって"],
      askHint: "Noun + の + とおりに = just as / following [noun].",
    },
  },
];
