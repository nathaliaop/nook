import type { StudyItem } from "@/types/nook";

/**
 * Standalone seeded French vocabulary is intentionally omitted so French sessions
 * focus on grammar, nuance, structure, and speaking (plus any custom notes synced
 * live from Google Docs).
 */
export const DEFI_FULL_VOCAB_ITEMS: StudyItem[] = [];

/**
 * Grammar, nuance, transform, and speaking exercises covering every unlocked
 * Défi 1 (U1–U8), Défi 2 (U1–U8), and Défi 3 (U1–U7) unit.
 */
export const DEFI_EXTRA_AND_SPEAK_ITEMS: StudyItem[] = [
  // ==================== Défi 3 U7 (Locked next unit — Planète pas nette) ====================
  {
    id: "defi37-cloze-condition",
    unitId: "defi-3-7",
    language: "FR",
    exerciseType: "cloze",
    isQuickEligible: false,
    sourceRef: "Défi 3 U7 Grammaire",
    payload: {
      cue: "Use à condition que + subjonctif (“provided that we act”)",
      before: "Nous réduirons la pollution à condition que tout le monde",
      baseVerb: "agir",
      after: "ensemble.",
      acceptedAnswers: ["agisse"],
      answerDisplay: "agisse",
      explanation: "à condition que always triggers the subjonctif (agir → ils agissent → qu’il/elle agisse).",
      askHint: "Other condition triggers + subjonctif: pourvu que, à moins que.",
    },
  },
  {
    id: "defi37-nuance-hypothese",
    unitId: "defi-3-7",
    language: "FR",
    exerciseType: "nuance",
    isQuickEligible: true,
    sourceRef: "Défi 3 U7 Grammaire",
    payload: {
      prompt: "Choose the grammatically correct “if” hypothesis (“If we took the train more often, we would pollute less”):",
      options: [
        {
          text: "Si nous prenions plus souvent le train, nous polluerions moins.",
          correct: true,
          explanation: "Correct! Si + imparfait → conditionnel présent (never si + conditionnel!).",
        },
        {
          text: "Si nous prendrions plus souvent le train, nous polluerions moins.",
          correct: false,
          explanation: "Never use the conditionnel directly after ‘si’ — use imparfait (‘si nous prenions’).",
        },
        {
          text: "Si nous prenons plus souvent le train, nous polluerions moins.",
          correct: false,
          explanation: "Si + présent pairs with présent or futur simple, not conditionnel.",
        },
      ],
      askHint: "French rule: ‘les si n’aiment pas les -rais’ — never put conditionnel right after si.",
    },
  },

  // ==================== Défi 3 U6 (Sprint — À consommer avec modération) ====================
  {
    id: "defi36-speak-slownews",
    unitId: "defi-3-6",
    language: "FR",
    exerciseType: "speak",
    isQuickEligible: true,
    sourceRef: "Défi 3 U6 · Speaking",
    payload: {
      cue: "Say aloud: Explain that you never watch TV news to avoid information overload.",
      targetText: "Je n’écoute jamais les infos à la télé pour éviter l’infobésité",
      englishGloss: "I never listen to TV news to avoid information overload.",
      acceptedKeywords: ["jamais", "télé", "éviter", "infobésité"],
      askHint: "Watch negation wrap (ne ... jamais) and preposition à la télé.",
    },
  },
  {
    id: "defi36-cloze-passif",
    unitId: "defi-3-6",
    language: "FR",
    exerciseType: "cloze",
    isQuickEligible: false,
    sourceRef: "Défi 3 U6 Grammaire",
    payload: {
      cue: "Complete the passive voice with past-participle agreement (f.pl.)",
      before: "Ces sources ont été",
      baseVerb: "vérifier",
      after: "par deux journalistes.",
      acceptedAnswers: ["vérifiées"],
      answerDisplay: "vérifiées",
      explanation: "With être in the passive voice, the past participle agrees with the subject (ces sources → f.pl. → vérifiées).",
      askHint: "Subject ‘ces sources’ is feminine plural.",
    },
  },

  // ==================== Défi 3 U5 (Sprint — Tous connectés !) ====================
  {
    id: "defi35-speak-bienque",
    unitId: "defi-3-5",
    language: "FR",
    exerciseType: "speak",
    isQuickEligible: true,
    sourceRef: "Défi 3 U5 · Speaking",
    payload: {
      cue: "Say aloud: Express a concession using bien que + subjonctif.",
      targetText: "Bien que je passe du temps en ligne, j’aime aussi me déconnecter",
      englishGloss: "Although I spend time online, I also like to disconnect.",
      acceptedKeywords: ["bien que", "passe", "déconnecter"],
      askHint: "Notice passer du temps (never dépenser du temps) + bien que + subjonctif.",
    },
  },
  {
    id: "defi35-cloze-bienque-etre",
    unitId: "defi-3-5",
    language: "FR",
    exerciseType: "cloze",
    isQuickEligible: false,
    sourceRef: "Défi 3 U5 Grammaire",
    payload: {
      cue: "Conjugate être in the subjonctif présent after bien que",
      before: "Bien que son téléphone",
      baseVerb: "être",
      after: "toujours allumé, elle répond rarement le soir.",
      acceptedAnswers: ["soit"],
      answerDisplay: "soit",
      explanation: "bien que always triggers the subjonctif (être → qu’il/elle soit).",
      askHint: "Compare même si + indicatif vs bien que + subjonctif.",
    },
  },

  // ==================== Défi 3 U4 (Maintenance — Bêtes de scène) ====================
  {
    id: "defi34-speak-dont",
    unitId: "defi-3-4",
    language: "FR",
    exerciseType: "speak",
    isQuickEligible: true,
    sourceRef: "Défi 3 U4 · Speaking",
    payload: {
      cue: "Say aloud: Describe a film whose story really moved you using dont.",
      targetText: "C’est un film dont l’histoire m’a vraiment touchée",
      englishGloss: "It’s a film whose story really moved me.",
      acceptedKeywords: ["dont", "histoire", "touché"],
      askHint: "dont replaces de + noun (l’histoire de ce film → un film dont l’histoire...).",
    },
  },

  // ==================== Défi 2 U1–U6 (Grammar for every unit) ====================
  {
    id: "defi26-cloze-conditionnel",
    unitId: "defi-2-6",
    language: "FR",
    exerciseType: "cloze",
    isQuickEligible: false,
    sourceRef: "Défi 2 U6 Grammaire",
    payload: {
      cue: "Give gentle health advice using devoir in the conditionnel présent (vous)",
      before: "Pour mieux dormir, vous",
      baseVerb: "devoir",
      after: "éteindre les écrans plus tôt.",
      acceptedAnswers: ["devriez"],
      answerDisplay: "devriez",
      explanation: "devoir in conditionnel présent (tu devrais / vous devriez) is the standard way to give polite advice.",
      askHint: "Futur stem devr- + imparfait ending -iez → devriez.",
    },
  },
  {
    id: "defi24-cloze-plusqueparfait",
    unitId: "defi-2-4",
    language: "FR",
    exerciseType: "cloze",
    isQuickEligible: false,
    sourceRef: "Défi 2 U4 Grammaire",
    payload: {
      cue: "Use the plus-que-parfait (an action completed before another past event)",
      before: "Quand je suis arrivée, ils",
      baseVerb: "partir",
      after: "déjà.",
      acceptedAnswers: ["étaient partis"],
      answerDisplay: "étaient partis",
      explanation: "partir uses être in compound tenses: imparfait of être (étaient) + past participle agreed with ils (partis).",
      askHint: "Plus-que-parfait = avoir/être à l’imparfait + participe passé.",
    },
  },
  {
    id: "defi23-nuance-comparatif",
    unitId: "defi-2-3",
    language: "FR",
    exerciseType: "nuance",
    isQuickEligible: true,
    sourceRef: "Défi 2 U3 Grammaire",
    payload: {
      prompt: "Pick the natural French comparison (“This apartment is better than the old one”):",
      options: [
        {
          text: "Cet appartement est meilleur que l’ancien.",
          correct: true,
          explanation: "Correct! bon → meilleur (never ‘plus bon’) to compare nouns/adjectives.",
        },
        {
          text: "Cet appartement est mieux que l’ancien.",
          correct: false,
          explanation: "‘mieux’ is an adverb (comparative of bien); ‘meilleur’ is the adjective (comparative of bon).",
        },
        {
          text: "Cet appartement est plus bon que l’ancien.",
          correct: false,
          explanation: "‘plus bon’ is ungrammatical in French — always use ‘meilleur’.",
        },
      ],
      askHint: "bon → meilleur (adj.); bien → mieux (adv.).",
    },
  },
  {
    id: "defi21-cloze-futur-simple",
    unitId: "defi-2-1",
    language: "FR",
    exerciseType: "cloze",
    isQuickEligible: false,
    sourceRef: "Défi 2 U1 Grammaire",
    payload: {
      cue: "Conjugate irregular verb faire in the futur simple (nous)",
      before: "La semaine prochaine, nous",
      baseVerb: "faire",
      after: "un pique-nique au parc.",
      acceptedAnswers: ["ferons"],
      answerDisplay: "ferons",
      explanation: "faire has the irregular future stem fer- → je ferai, nous ferons.",
      askHint: "Watch irregular future stems: être (ser-), avoir (aur-), aller (ir-), faire (fer-).",
    },
  },

  // ==================== Défi 1 U1–U7 (Grammar for every unit) ====================
  {
    id: "defi17-cloze-cod",
    unitId: "defi-1-7",
    language: "FR",
    exerciseType: "cloze",
    isQuickEligible: false,
    sourceRef: "Défi 1 U7 Grammaire",
    payload: {
      cue: "Replace “cette veste” with the direct-object pronoun (le / la / les)",
      before: "— Tu achètes cette veste ? — Oui, je",
      baseVerb: "cette veste",
      after: "prends.",
      acceptedAnswers: ["la"],
      answerDisplay: "la",
      explanation: "cette veste is feminine singular direct object → replaced by ‘la’ placed directly before the verb.",
      askHint: "COD pronouns (le, la, l’, les) sit right before the conjugated verb (or infinitive).",
    },
  },
  {
    id: "defi16-cloze-pc-etre",
    unitId: "defi-1-6",
    language: "FR",
    exerciseType: "cloze",
    isQuickEligible: false,
    sourceRef: "Défi 1 U6 Grammaire",
    payload: {
      cue: "Conjugate aller in the passé composé (elle)",
      before: "Hier, elle",
      baseVerb: "aller",
      after: "au musée avec sa sœur.",
      acceptedAnswers: ["est allée"],
      answerDisplay: "est allée",
      explanation: "aller takes auxiliary être in passé composé, and the past participle agrees with elle → est allée.",
      askHint: "DR MRS VANDERTRAMP verbs + all reflexive verbs take être.",
    },
  },
  {
    id: "defi15-nuance-futur-proche",
    unitId: "defi-1-5",
    language: "FR",
    exerciseType: "nuance",
    isQuickEligible: true,
    sourceRef: "Défi 1 U5 Grammaire",
    payload: {
      prompt: "Choose the correct negative futur proche (“I’m not going to go out tonight”):",
      options: [
        {
          text: "Je ne vais pas sortir ce soir.",
          correct: true,
          explanation: "Correct! In futur proche, ne ... pas wraps around the conjugated verb aller (‘ne vais pas’), before the infinitive.",
        },
        {
          text: "Je vais ne pas sortir ce soir.",
          correct: false,
          explanation: "Standard negation wraps around aller: ‘je ne vais pas sortir’.",
        },
        {
          text: "Je ne vais sortir pas ce soir.",
          correct: false,
          explanation: "‘pas’ comes directly after the conjugated verb ‘vais’, not after the infinitive.",
        },
      ],
      askHint: "Negation in French wraps around the conjugated verb: ne + [verb] + pas + [infinitive].",
    },
  },
  {
    id: "defi14-cloze-pronominal",
    unitId: "defi-1-4",
    language: "FR",
    exerciseType: "cloze",
    isQuickEligible: false,
    sourceRef: "Défi 1 U4 Grammaire",
    payload: {
      cue: "Conjugate se lever in the présent (nous)",
      before: "Le week-end, nous",
      baseVerb: "se lever",
      after: "vers neuf heures.",
      acceptedAnswers: ["nous levons"],
      answerDisplay: "nous levons",
      explanation: "Reflexive verb with nous repeats the pronoun: nous nous levons.",
      askHint: "Reflexive pronouns: je me, tu te, il/elle se, nous nous, vous vous, ils/elles se.",
    },
  },
  {
    id: "defi13-nuance-prepositions",
    unitId: "defi-1-3",
    language: "FR",
    exerciseType: "nuance",
    isQuickEligible: true,
    sourceRef: "Défi 1 U3 Grammaire",
    payload: {
      prompt: "Pick the right preposition for countries & cities (“She lives in France, in Lyon”):",
      options: [
        {
          text: "Elle habite en France, à Lyon.",
          correct: true,
          explanation: "Correct! Feminine countries take ‘en’ (en France), cities always take ‘à’ (à Lyon).",
        },
        {
          text: "Elle habite au France, en Lyon.",
          correct: false,
          explanation: "France is feminine (‘en France’) and cities take ‘à’ (‘à Lyon’).",
        },
        {
          text: "Elle habite dans France, à Lyon.",
          correct: false,
          explanation: "Country names without adjectives use en/au/aux, not ‘dans’.",
        },
      ],
      askHint: "Cities → à; feminine/vowel countries → en (en France, en Espagne); masculine consonant countries → au (au Brésil, au Japon).",
    },
  },
  {
    id: "defi12-cloze-article-contracte",
    unitId: "defi-1-2",
    language: "FR",
    exerciseType: "cloze",
    isQuickEligible: false,
    sourceRef: "Défi 1 U2 Grammaire",
    payload: {
      cue: "Use the contracted article (à + le = au, à + les = aux) for “to the cinema”",
      before: "Le vendredi soir, j’aime aller",
      baseVerb: "à + le cinéma",
      after: "avec des amis.",
      acceptedAnswers: ["au cinéma", "au"],
      answerDisplay: "au cinéma",
      explanation: "à + le ALWAYS contracts to ‘au’ (never ‘à le’).",
      askHint: "à + le → au, à + les → aux, de + le → du, de + les → des.",
    },
  },
  {
    id: "defi11-nuance-tu-vous",
    unitId: "defi-1-1",
    language: "FR",
    exerciseType: "nuance",
    isQuickEligible: true,
    sourceRef: "Défi 1 U1 Grammaire",
    payload: {
      prompt: "Choose the correct polite introduction with être / s’appeler (“What is your name?” formal):",
      options: [
        {
          text: "Comment vous appelez-vous ?",
          correct: true,
          explanation: "Correct! Formal inversion with vous + reflexive verb s’appeler.",
        },
        {
          text: "Comment vous appelez ?",
          correct: false,
          explanation: "s’appeler is reflexive — it requires both subject and reflexive pronoun (‘vous vous appelez’ or ‘vous appelez-vous’).",
        },
        {
          text: "Quel est tu nom ?",
          correct: false,
          explanation: "Use ‘Quel est votre nom ?’ (formal) or ‘Quel est ton nom ?’ (informal).",
        },
      ],
      askHint: "Informal: Comment tu t’appelles ? · Formal: Comment vous appelez-vous ?",
    },
  },
];
