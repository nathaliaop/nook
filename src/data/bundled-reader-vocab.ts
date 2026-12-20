import { READER_VOCAB_UNIT_ID } from "@/lib/koreader-study";
import type { StudyItem } from "@/types/nook";

/**
 * Curated supplemental vocab cards classified under the Stories / Reader pool
 * (`unitId: "reader-vocab"` and `read-vocab-*` IDs) so they appear in Study
 * and count under Stories in Garden -> Roots stats across all devices.
 */
export const BUNDLED_READER_VOCAB_ITEMS: StudyItem[] = [
  {
    id: "read-vocab-jp-1796900001000-hanamizu",
    unitId: READER_VOCAB_UNIT_ID,
    language: "JP",
    exerciseType: "vocab",
    isQuickEligible: true,
    sourceRef: "Stories",
    payload: {
      word: "鼻水",
      reading: "はなみず",
      meaning: "runny nose",
      contextCue: "鼻水が出る",
      contextSentence: "かぜをひいて、朝から鼻水が出ます。",
      exampleSentence: "かぜをひいて、朝から鼻水が出ます。",
      exampleEnglish: "I caught a cold and have had a runny nose since morning.",
    },
  },
  {
    id: "read-vocab-fr-1797681840000-recul",
    unitId: READER_VOCAB_UNIT_ID,
    language: "FR",
    exerciseType: "vocab",
    isQuickEligible: true,
    sourceRef: "Stories",
    payload: {
      word: "le recul",
      reading: "",
      meaning: "perspective, hindsight, a step back (prendre du recul = to step back)",
      contextCue: "prendre du recul",
      contextSentence: "Il faut prendre du recul pour bien analyser la situation.",
      exampleSentence: "Il faut prendre du recul pour bien analyser la situation.",
      exampleEnglish: "You need to step back to analyze the situation properly.",
      askHint:
        "From reculer (to move back). Common in prendre du recul (to step back / gain perspective) and avec le recul (in hindsight).",
    },
  },
  {
    id: "read-vocab-jp-1797769440000-houkokusho-repoto",
    unitId: READER_VOCAB_UNIT_ID,
    language: "JP",
    exerciseType: "nuance",
    isQuickEligible: true,
    sourceRef: "Stories",
    payload: {
      prompt:
        "You’re submitting a formal weekly status report to your manager at work. Which sentence sounds more natural in a Japanese office?",
      options: [
        {
          text: "今週のレポートを提出します。",
          correct: false,
          explanation:
            "レポート is mainly used for school papers, university essays, or general research write-ups, so using it for a routine workplace document can sound like a school assignment.",
        },
        {
          text: "今週の報告書を提出します。",
          correct: true,
          explanation:
            "報告書 (ほうこくしょ) is the standard business term for formal workplace documents such as status updates, weekly logs, business trip summaries, or incident reports.",
        },
      ],
      askHint:
        "Office document = 報告書 (ほうこくしょ, or 週報 しゅうほう for a weekly report). School or university essay or research write-up = レポート.",
      variants: [
        {
          prompt:
            "You’re telling a classmate that you have to finish a university essay by Friday. Which word fits naturally?",
          options: [
            {
              text: "金曜日までに大学の報告書を書かなければなりません。",
              correct: false,
              explanation:
                "報告書 is a formal workplace or business document, so it sounds overly corporate for a university assignment.",
            },
            {
              text: "金曜日までに大学のレポートを書かなければなりません。",
              correct: true,
              explanation:
                "レポート is the standard word for school papers, university essays, and academic write-ups.",
            },
          ],
          askHint:
            "Academic essay or research paper = レポート. Formal office or business report = 報告書 (ほうこくしょ).",
        },
      ],
    },
  },
];
