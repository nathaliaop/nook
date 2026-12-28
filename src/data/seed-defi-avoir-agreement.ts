import type { StudyItem } from "@/types/nook";

/**
 * Targeted French past-participle agreement with avoir pack — 4 FSRS cards
 * (5 rotating prompts each = 20 drills) placed in Défi 2 U4 and Défi 3 U1.
 * Covers the three real-world gaps beyond simple `que` positive agreement:
 * 1. Preceding COD pronouns (l’, les) with audible/irregular participles
 * 2. Before vs. after verb contrast (decide whether to agree or stay invariable)
 * 3. No-agreement traps (COI lui/leur and pronoun en vs. true COD les)
 * 4. Fronted interrogative CODs (Quel(le)(s) / Combien de)
 */
export const DEFI_AVOIR_AGREEMENT_ITEMS: StudyItem[] = [
  {
    id: "defi24-pp-avoir-cod-pronouns",
    unitId: "defi-2-4",
    defiSubLessonIndex: 1,
    language: "FR",
    exerciseType: "cloze",
    isQuickEligible: false,
    sourceRef: "Défi 2 U4 - Accord du participe passé (COD pronom)",
    payload: {
      cue: "Form the past participle of écrire with avoir (l’ = cette lettre, f.sg.)",
      before: "Cette lettre ? Je l’ai",
      baseVerb: "écrire",
      after: "hier soir.",
      acceptedAnswers: ["écrite"],
      answerDisplay: "écrite",
      explanation:
        "With avoir, when a direct object pronoun (l’ = cette lettre, feminine singular) comes before the verb, the past participle agrees: écrite (and you hear the final /t/).",
      askHint:
        "Check what the COD pronoun replaces before avoir: l’ (cette lettre, f.sg.) -> écrite, les (ces photos, f.pl.) -> prises.",
    },
  },
  {
    id: "defi31-pp-avoir-position-contrast",
    unitId: "defi-3-1",
    defiSubLessonIndex: 1,
    language: "FR",
    exerciseType: "cloze",
    isQuickEligible: false,
    sourceRef: "Défi 3 U1 - Accord du participe passé (avant vs. après)",
    payload: {
      cue: "Form the past participle of garder with avoir (check where the direct object sits)",
      before: "Ma grand-mère a",
      baseVerb: "garder",
      after: "toutes ces lettres dans une boîte.",
      acceptedAnswers: ["gardé"],
      answerDisplay: "gardé",
      explanation:
        "No agreement here! The direct object (toutes ces lettres) comes AFTER the verb a gardé, so the participle stays invariable: gardé. Compare with « Les lettres qu’elle a gardées ».",
      askHint:
        "Ask « quoi ? » after avoir: if the answer comes AFTER the verb, never agree. If it already appeared BEFORE the verb, agree in gender and number.",
    },
  },
  {
    id: "defi31-pp-avoir-no-agree-traps",
    unitId: "defi-3-1",
    defiSubLessonIndex: 2,
    language: "FR",
    exerciseType: "nuance",
    isQuickEligible: true,
    sourceRef: "Défi 3 U1 - Accord du participe passé (COI & en)",
    payload: {
      prompt:
        "You want to say “I wrote to my parents last night” using leur (écrire à quelqu’un). Which sentence is correct?",
      options: [
        {
          text: "Je leur ai écrit hier soir.",
          correct: true,
          explanation:
            "Correct! leur is an indirect object (COI, écrire à mes parents), never a direct object, so the past participle with avoir stays invariable: écrit.",
        },
        {
          text: "Je leur ai écrits hier soir.",
          correct: false,
          explanation:
            "With avoir, agreement only happens for a preceding direct object (COD). Because écrire takes à (COI = lui / leur), écrit never takes -s.",
        },
      ],
      askHint:
        "No agreement with avoir for COI pronouns (lui, leur) or the pronoun en. Only a preceding direct object (le, la, l’, les, que, quel) triggers agreement.",
    },
  },
  {
    id: "defi31-pp-avoir-quel-combien",
    unitId: "defi-3-1",
    defiSubLessonIndex: 3,
    language: "FR",
    exerciseType: "cloze",
    isQuickEligible: false,
    sourceRef: "Défi 3 U1 - Accord du participe passé (Quel / Combien)",
    payload: {
      cue: "Form the past participle of mettre with avoir (watch the fronted question noun)",
      before: "Quelles chaussures as-tu",
      baseVerb: "mettre",
      after: "pour la fête ?",
      acceptedAnswers: ["mises"],
      answerDisplay: "mises",
      explanation:
        "In a question starting with Quel(le)(s) or Combien de, the direct object (quelles chaussures, feminine plural) is placed BEFORE the verb, so mis agrees to mises.",
      askHint:
        "Fronted question objects count as preceding CODs: Quelles chaussures (f.pl.) -> mises, Combien de pages (f.pl.) -> lues.",
    },
  },
];
