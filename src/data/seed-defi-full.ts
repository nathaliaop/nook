import type { StudyItem } from "@/types/nook";
import { DEFI_1_VOCAB_ITEMS } from "./seed-defi-vocab-1";
import { DEFI_2_VOCAB_ITEMS } from "./seed-defi-vocab-2";
import { DEFI_3_VOCAB_ITEMS } from "./seed-defi-vocab-3";

/**
 * Curated French vocabulary across all 25 Défi 1–3 units (16 cards/unit = 400 cards),
 * paired with direct FR -> PT-BR overlays in src/i18n/overlays/pt-vocab-defi-*.json.
 */
export const DEFI_FULL_VOCAB_ITEMS: StudyItem[] = [
  ...DEFI_1_VOCAB_ITEMS,
  ...DEFI_2_VOCAB_ITEMS,
  ...DEFI_3_VOCAB_ITEMS,
];

/**
 * Grammar, nuance, transform, produce, and speaking exercises covering every
 * Défi 2 (U1–U8) and Défi 3 (U1–U9) unit.
 */
export const DEFI_EXTRA_AND_SPEAK_ITEMS: StudyItem[] = [
  // ==================== Défi 3 U9 (Êtres différents) ====================
  {
    id: "defi39-cloze-cond-passe",
    unitId: "defi-3-9",
    language: "FR",
    exerciseType: "cloze",
    isQuickEligible: false,
    sourceRef: "Défi 3 U9 Grammaire",
    payload: {
      cue: "Express a past reproach using devoir in the conditionnel passé (tu)",
      before: "Tu",
      baseVerb: "devoir",
      after: "tirer le signal d’alarme bien plus tôt !",
      acceptedAnswers: ["aurais dû"],
      answerDisplay: "aurais dû",
      explanation: "Conditionnel passé of devoir (aurais dû) expresses a reproach or regret about something not done in the past.",
      askHint: "Watch the circumflex accent on dû (masculine singular of devoir).",
    },
  },
  {
    id: "defi39-transform-hypothese-passe",
    unitId: "defi-3-9",
    language: "FR",
    exerciseType: "transform",
    isQuickEligible: false,
    sourceRef: "Défi 3 U9 Grammaire",
    payload: {
      cue: "Turn these past facts into an imaginary past hypothesis (si + plus-que-parfait → conditionnel passé)",
      sourceSentence: "Elle n’a pas obtenu son master, donc l’entreprise ne l’a pas embauchée.",
      placeholder: "Si elle avait obtenu...",
      sampleAnswer: "Si elle avait obtenu son master, l’entreprise l’aurait embauchée.",
      requiredKeywords: ["avait obtenu", "aurait embauchée"],
      explanation: "Unrealized past hypotheses always pair si + plus-que-parfait with the conditionnel passé (never si + conditionnel!).",
      askHint: "Don’t forget feminine agreement on embauchée because l’ (la) precedes avoir.",
    },
  },
  {
    id: "defi39-nuance-avant-apres",
    unitId: "defi-3-9",
    language: "FR",
    exerciseType: "nuance",
    isQuickEligible: true,
    sourceRef: "Défi 3 U9 Grammaire",
    payload: {
      prompt: "Which sentence uses the standard mood after “avant que” and “après que”?",
      options: [
        {
          text: "Avant que la loi soit votée, le débat a duré des mois. Après qu’elle a été adoptée, tout a changé.",
          correct: true,
          explanation: "Correct! avant que triggers the subjonctif (soit), while après que takes the indicatif (a été).",
        },
        {
          text: "Avant que la loi est votée, le débat a duré des mois. Après qu’elle soit adoptée, tout a changé.",
          correct: false,
          explanation: "The moods are inverted: avant que requires subjonctif because the action hadn’t happened yet. Après que refers to an accomplished fact (indicatif).",
        },
      ],
      askHint: "Memory hook: before it happens (avant que) = uncertain → subjonctif · after it happened (après que / une fois que) = fact → indicatif.",
    },
  },
  {
    id: "defi39-nuance-nimporte",
    unitId: "defi-3-9",
    language: "FR",
    exerciseType: "nuance",
    isQuickEligible: true,
    sourceRef: "Défi 3 U9 Grammaire et Lexique",
    payload: {
      prompt: "Choose the natural French expression for “Anyone can join the solidarity network, and you shouldn’t talk nonsense”:",
      options: [
        {
          text: "N’importe qui peut participer au collectif, mais il ne faut pas dire n’importe quoi !",
          correct: true,
          explanation: "Correct! n’importe qui = anyone · dire n’importe quoi = to talk nonsense.",
        },
        {
          text: "N’importe quoi peut participer au collectif, mais il ne faut pas dire n’importe qui !",
          correct: false,
          explanation: "qui is for people (anyone). Quoi is for things or statements (anything / nonsense).",
        },
      ],
      askHint: "n’importe + qui (person) / quoi (thing) / où (place) / quand (time) / comment (manner).",
    },
  },
  {
    id: "defi39-produce-necessite",
    unitId: "defi-3-9",
    language: "FR",
    exerciseType: "produce",
    isQuickEligible: false,
    sourceRef: "Défi 3 U9 Grammaire",
    payload: {
      cue: "Write 1 sentence expressing necessity for gender parity or human rights using « Il est essentiel / primordial / indispensable que + subjonctif ».",
      patternHint: "Pattern: Il est essentiel / indispensable / primordial que + [sujet] + [subjonctif]",
      placeholder: "Il est essentiel que les députés...",
      sampleAnswer: "Il est primordial que les politiciens tiennent leurs promesses sur la parité.",
      requiredKeywords: ["il est", "que"],
      explanation: "Impersonal expressions of necessity with a named subject (que) always trigger the subjonctif. General statements without a subject use de + infinitif.",
      askHint: "Try verbs like tenir (tiennent), agir (agissent), respecter (respectent), or être (soient).",
    },
  },
  {
    id: "defi39-speak-regret-hypothese",
    unitId: "defi-3-9",
    language: "FR",
    exerciseType: "speak",
    isQuickEligible: true,
    sourceRef: "Défi 3 U9 · Speaking",
    payload: {
      cue: "Say aloud: Express a past regret and solidarity using the conditionnel passé.",
      targetText: "J’aurais tellement adoré participer à ce projet solidaire",
      englishGloss: "I would have loved so much to take part in that solidarity project.",
      acceptedKeywords: ["aurais", "adoré", "participer", "solidaire"],
      askHint: "Conditionnel passé of adorer: j’aurais adoré + infinitif.",
    },
  },

  // ==================== Défi 3 U8 (On lâche rien !) ====================
  {
    id: "defi38-cloze-mise-en-relief",
    unitId: "defi-3-8",
    language: "FR",
    exerciseType: "cloze",
    isQuickEligible: false,
    sourceRef: "Défi 3 U8 Grammaire",
    payload: {
      cue: "Spotlight a verb that takes “de” (se plaindre de) using ce qui / ce que / ce dont",
      before: "",
      baseVerb: "se plaindre de",
      after: "les riverains se plaignent le plus, ce sont les nuisances sonores.",
      acceptedAnswers: ["Ce dont", "ce dont"],
      answerDisplay: "Ce dont",
      explanation: "Because se plaindre takes the preposition DE (se plaindre de quelque chose), the cleft opener must be Ce dont.",
      askHint: "Test the verb: subject → Ce qui · direct object → Ce que · takes de → Ce dont.",
    },
  },
  {
    id: "defi38-cloze-volonte-subj",
    unitId: "defi-3-8",
    language: "FR",
    exerciseType: "cloze",
    isQuickEligible: false,
    sourceRef: "Défi 3 U8 Grammaire",
    payload: {
      cue: "Conjugate atteindre in the subjonctif présent after “exiger que”",
      before: "Nous exigeons que les grandes entreprises",
      baseVerb: "atteindre",
      after: "la parité dans leurs instances décisionnelles.",
      acceptedAnswers: ["atteignent"],
      answerDisplay: "atteignent",
      explanation: "exiger que triggers the subjonctif: ils atteignent → qu’elles atteignent.",
      askHint: "All verbs of will/demand (vouloir, souhaiter, réclamer, exiger, ordonner) + que take the subjonctif.",
    },
  },
  {
    id: "defi38-transform-participe-compose",
    unitId: "defi-3-8",
    language: "FR",
    exerciseType: "transform",
    isQuickEligible: false,
    sourceRef: "Défi 3 U8 Grammaire",
    payload: {
      cue: "Rewrite formally using the participe présent composé (ayant / étant + PP) for a prior cause",
      sourceSentence: "Comme je n’ai constaté aucune diminution du bruit, je renouvelle ma demande.",
      placeholder: "N’ayant constaté...",
      sampleAnswer: "N’ayant constaté aucune diminution du bruit, je renouvelle ma demande.",
      requiredKeywords: ["ayant constaté"],
      explanation: "The compound present participle (ayant/étant + PP) formally expresses a cause completed before the main action when both clauses share the same subject.",
      askHint: "Negative wraps around ayant: N’ayant constaté aucune diminution...",
    },
  },
  {
    id: "defi38-nuance-idiomes-colere",
    unitId: "defi-3-8",
    language: "FR",
    exerciseType: "nuance",
    isQuickEligible: true,
    sourceRef: "Défi 3 U8 Lexique et Idiomes",
    payload: {
      prompt: "What does the Défi 3 U8 idiom « ne rien lâcher » mean in the context of social activism?",
      options: [
        {
          text: "Être persévérant(e) et refuser d’abandonner ses revendications.",
          correct: true,
          explanation: "Correct! « On lâche rien ! » / « ne rien lâcher » means refusing to give up and staying determined.",
        },
        {
          text: "Broyer du noir et se sentir triste face aux inégalités.",
          correct: false,
          explanation: "broyer du noir means to feel gloomy/depressed, not to stay persistent.",
        },
        {
          text: "Se faire marcher dessus sans oser réagir.",
          correct: false,
          explanation: "se faire marcher dessus means to let people walk all over you. The exact opposite of ne rien lâcher!",
        },
      ],
      askHint: "Key U8 idioms: ne rien lâcher (never give up) · broyer du noir (feel gloomy) · avoir le sang chaud (be hot-tempered).",
    },
  },
  {
    id: "defi38-produce-revendication",
    unitId: "defi-3-8",
    language: "FR",
    exerciseType: "produce",
    isQuickEligible: false,
    sourceRef: "Défi 3 U8 Grammaire",
    payload: {
      cue: "Write 1 civic manifesto demand using « Nous réclamons / exigeons que + subjonctif ».",
      patternHint: "Pattern: Pour une société plus juste, nous réclamons / exigeons que + [sujet] + [subjonctif]",
      placeholder: "Nous réclamons que la ville...",
      sampleAnswer: "Pour une société plus juste, nous réclamons que les transports publics soient gratuits.",
      requiredKeywords: ["que"],
      explanation: "Verbs of demand (réclamer, exiger, souhaiter, demander) require que + subjonctif whenever the two clauses have different subjects.",
      askHint: "Rank of firmness: souhaiter → demander → réclamer → exiger → ordonner.",
    },
  },
  {
    id: "defi38-speak-mise-en-relief",
    unitId: "defi-3-8",
    language: "FR",
    exerciseType: "speak",
    isQuickEligible: true,
    sourceRef: "Défi 3 U8 · Speaking",
    payload: {
      cue: "Say aloud: Express what frustrates you in everyday city life using Ce qui ... ce sont ...",
      targetText: "Ce qui me fait râler, ce sont les incivilités dans les transports",
      englishGloss: "What makes me grumble is rudeness on public transit.",
      acceptedKeywords: ["ce qui", "râler", "ce sont", "incivilités"],
      askHint: "Use ce sont (plural) when highlighting a plural noun like les incivilités.",
    },
  },

  // ==================== Défi 3 U7 (Planète pas nette) ====================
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
          explanation: "Never use the conditionnel directly after ‘si’. Use imparfait (‘si nous prenions’).",
        },
        {
          text: "Si nous prenons plus souvent le train, nous polluerions moins.",
          correct: false,
          explanation: "Si + présent pairs with présent or futur simple, not conditionnel.",
        },
      ],
      askHint: "French rule: ‘les si n’aiment pas les -rais’, never put conditionnel right after si.",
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
          explanation: "‘mieux’ is an adverb (comparative of bien). ‘Meilleur’ is the adjective (comparative of bon).",
        },
        {
          text: "Cet appartement est plus bon que l’ancien.",
          correct: false,
          explanation: "‘plus bon’ is ungrammatical in French. Always use ‘meilleur’.",
        },
      ],
      askHint: "bon → meilleur (adj.) · bien → mieux (adv.).",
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
];
