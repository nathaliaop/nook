import type { ExerciseVariantsRegistry } from "@/lib/exercise-variants";

/**
 * 4 rotating variants for each of the 4 avoir past-participle agreement cards
 * (16 variants + 4 base cards = 20 drills total).
 */
export const FR_AVOIR_AGREEMENT_VARIANTS: ExerciseVariantsRegistry = {
  "defi24-pp-avoir-cod-pronouns": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Form the past participle of prendre with avoir (les = ces photos, f.pl.)",
        before: "Ces photos de vacances ? Nous les avons",
        baseVerb: "prendre",
        after: "en Bretagne.",
        acceptedAnswers: ["prises"],
        answerDisplay: "prises",
        explanation:
          "The preceding COD pronoun les replaces ces photos (feminine plural), so pris agrees to prises (audible /z/).",
      },
      {
        cue: "Form the past participle of faire with avoir (l’ = ta tarte, f.sg.)",
        before: "Ta tarte aux pommes ? Je l’ai",
        baseVerb: "faire",
        after: "ce matin.",
        acceptedAnswers: ["faite"],
        answerDisplay: "faite",
        explanation:
          "The preceding COD pronoun l’ replaces ta tarte (feminine singular), so fait agrees to faite (audible /t/).",
      },
      {
        cue: "Form the past participle of ouvrir with avoir (l’ = la fenêtre, f.sg.)",
        before: "La fenêtre du salon ? Il l’a",
        baseVerb: "ouvrir",
        after: "pour aérer.",
        acceptedAnswers: ["ouverte"],
        answerDisplay: "ouverte",
        explanation:
          "The preceding COD pronoun l’ replaces la fenêtre (feminine singular), so ouvert agrees to ouverte (audible /t/).",
      },
      {
        cue: "Form the past participle of mettre with avoir (les = mes clés, f.pl.)",
        before: "Mes clés ? Tu les as",
        baseVerb: "mettre",
        after: "sur la table de l’entrée.",
        acceptedAnswers: ["mises"],
        answerDisplay: "mises",
        explanation:
          "The preceding COD pronoun les replaces mes clés (feminine plural), so mis agrees to mises (audible /z/).",
      },
    ],
  },

  "defi31-pp-avoir-position-contrast": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Form the past participle of prendre with avoir (check where the direct object sits)",
        before: "La décision qu’elle a",
        baseVerb: "prendre",
        after: "hier a surpris toute l’équipe.",
        acceptedAnswers: ["prise"],
        answerDisplay: "prise",
        explanation:
          "Agreement applies! The direct object (la décision, feminine singular) comes BEFORE the verb via qu’, so pris becomes prise.",
      },
      {
        cue: "Form the past participle of écrire with avoir (check where the direct object sits)",
        before: "Nous avons",
        baseVerb: "écrire",
        after: "une longue lettre à nos voisins.",
        acceptedAnswers: ["écrit"],
        answerDisplay: "écrit",
        explanation:
          "No agreement here! The direct object (une longue lettre) comes AFTER avons écrit, so the participle stays invariable: écrit.",
      },
      {
        cue: "Form the past participle of découvrir with avoir (check where the direct object sits)",
        before: "Ces chansons d’enfance, je les ai",
        baseVerb: "découvrir",
        after: "grâce à mon oncle.",
        acceptedAnswers: ["découvertes"],
        answerDisplay: "découvertes",
        explanation:
          "Agreement applies! The direct object pronoun les (ces chansons, feminine plural) comes BEFORE ai découvert, giving découvertes.",
      },
      {
        cue: "Form the past participle of ouvrir with avoir (check where the direct object sits)",
        before: "Elle a",
        baseVerb: "ouvrir",
        after: "les deux fenêtres pour faire entrer l’air.",
        acceptedAnswers: ["ouvert"],
        answerDisplay: "ouvert",
        explanation:
          "No agreement here! The direct object (les deux fenêtres) comes AFTER a ouvert, so the participle stays invariable: ouvert.",
      },
    ],
  },

  "defi31-pp-avoir-no-agree-traps": {
    exerciseType: "nuance",
    variants: [
      {
        prompt:
          "Your friend asks if you took photos in Lyon, and you answer “Yes, I took lots of them!” using en. Which sentence is standard?",
        options: [
          {
            text: "Oui, j’en ai prises beaucoup !",
            correct: false,
            explanation:
              "Even though en refers to feminine plural des photos, the past participle with avoir stays invariable after en: pris.",
          },
          {
            text: "Oui, j’en ai pris beaucoup !",
            correct: true,
            explanation:
              "Correct! After the pronoun en, standard French keeps the past participle invariable: j’en ai pris beaucoup.",
          },
        ],
      },
      {
        prompt:
          "You want to say “I spoke to Claire this morning” using lui (parler à quelqu’un). Which sentence is right?",
        options: [
          {
            text: "Je lui ai parlée ce matin.",
            correct: false,
            explanation:
              "Even though Claire is feminine, parler à takes an indirect object (COI = lui), so parlé never agrees.",
          },
          {
            text: "Je lui ai parlé ce matin.",
            correct: true,
            explanation:
              "Correct! lui is a COI (parler à Claire), so the past participle with avoir stays invariable: parlé.",
          },
        ],
      },
      {
        prompt:
          "You want to say “I read all of those letters” (replacing ces lettres directly with les). Which sentence is correct?",
        options: [
          {
            text: "Ces lettres, je les ai lues jusqu’au bout.",
            correct: true,
            explanation:
              "Correct! Unlike lui/leur or en, les before avoir is a true direct object (COD = ces lettres, f.pl.), so lu agrees to lues.",
          },
          {
            text: "Ces lettres, je les ai lu jusqu’au bout.",
            correct: false,
            explanation:
              "Because les replaces ces lettres (feminine plural) as a preceding direct object (COD) before avoir, the participle must agree: lues.",
          },
        ],
      },
      {
        prompt:
          "You want to say “I called my sisters yesterday” using leur (téléphoner à quelqu’un). Which sentence is correct?",
        options: [
          {
            text: "Mes sœurs ? Je leur ai téléphoné hier.",
            correct: true,
            explanation:
              "Correct! téléphoner à takes an indirect object (COI = leur), so even for feminine plural mes sœurs, téléphoné stays invariable.",
          },
          {
            text: "Mes sœurs ? Je leur ai téléphonées hier.",
            correct: false,
            explanation:
              "Do not let feminine plural mes sœurs trick you: leur is a COI (téléphoner à), never a COD, so there is no agreement.",
          },
        ],
      },
    ],
  },

  "defi31-pp-avoir-quel-combien": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Form the past participle of lire with avoir (watch Combien de pages, f.pl.)",
        before: "Combien de pages as-tu",
        baseVerb: "lire",
        after: "ce week-end ?",
        acceptedAnswers: ["lues"],
        answerDisplay: "lues",
        explanation:
          "Combien de pages (une page, feminine plural) is the direct object placed before as lu, so the participle agrees: lues.",
      },
      {
        cue: "Form the past participle of choisir with avoir (watch Quelle série, f.sg.)",
        before: "Quelle série avez-vous",
        baseVerb: "choisir",
        after: "pour ce soir ?",
        acceptedAnswers: ["choisie"],
        answerDisplay: "choisie",
        explanation:
          "Quelle série (feminine singular) is the direct object placed before avez choisi, so the participle agrees: choisie.",
      },
      {
        cue: "Form the past participle of acheter with avoir (watch Quels livres, m.pl.)",
        before: "Quels livres as-tu",
        baseVerb: "acheter",
        after: "à la librairie ?",
        acceptedAnswers: ["achetés"],
        answerDisplay: "achetés",
        explanation:
          "Quels livres (masculine plural) is the direct object placed before as acheté, so the participle takes -s: achetés.",
      },
      {
        cue: "Form the past participle of prendre with avoir (watch Combien de photos, f.pl.)",
        before: "Combien de photos ont-ils",
        baseVerb: "prendre",
        after: "pendant le mariage ?",
        acceptedAnswers: ["prises"],
        answerDisplay: "prises",
        explanation:
          "Combien de photos (une photo, feminine plural) is the direct object placed before ont pris, so pris agrees to prises.",
      },
    ],
  },
};
