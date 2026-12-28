import type { StudyItem } from "@/types/nook";

/**
 * Focused French ↔ Brazilian Portuguese gender-flip Cloze pack — 14 FSRS cards
 * distributed across Défi 1–3 units (with 4 rotating variants each = 70 drills)
 * targeting high-frequency nouns whose French grammatical gender is opposite to
 * Brazilian Portuguese, tested inside natural agreement frames (determiners,
 * demonstratives, adjectives, interrogatives, and negation) with zero spoilers.
 */
export const DEFI_GENDER_TRAP_ITEMS: StudyItem[] = [
  // ==================== Défi 1 (A1) ====================
  {
    id: "defi11-gender-age-masc",
    unitId: "defi-1-1",
    defiSubLessonIndex: 1,
    language: "FR",
    exerciseType: "cloze",
    isQuickEligible: false,
    sourceRef: "Défi 1 U1 - Gender Traps (FR ≠ PT)",
    payload: {
      cue: "Choose the right article for voyage (careful: opposite gender from Portuguese “a viagem”)",
      before: "Nous préparons",
      baseVerb: "un / une",
      after: "voyage en Bretagne.",
      acceptedAnswers: ["un"],
      answerDisplay: "un",
      explanation:
        "Un voyage is masculine in French (unlike Portuguese “uma viagem”). Almost all French nouns ending in -age are masculine: le voyage, le message, le paysage, le garage, le courage.",
      askHint:
        "Rule of thumb: Portuguese feminine -agem words are almost always masculine -age in French (only six common feminine exceptions: la page, la plage, l’image, la cage, la nage, la rage).",
    },
  },
  {
    id: "defi13-gender-eur-fem",
    unitId: "defi-1-3",
    defiSubLessonIndex: 1,
    language: "FR",
    exerciseType: "cloze",
    isQuickEligible: false,
    sourceRef: "Défi 1 U3 - Gender Traps (FR ≠ PT)",
    payload: {
      cue: "Complete with article + gros matching erreur (careful: opposite gender from Portuguese “um erro”)",
      before: "C’était",
      baseVerb: "un / une + gros",
      after: "erreur de partir sans carte.",
      acceptedAnswers: ["une grosse"],
      answerDisplay: "une grosse",
      explanation:
        "Une erreur is feminine in French (unlike Portuguese “um erro”), and l’ hides its gender! Abstract French nouns in -eur (la chaleur, l’odeur, la valeur, la peur, l’erreur) are feminine.",
      askHint:
        "Abstract -eur nouns are almost always feminine in French (unlike masculine -or in Portuguese), except le bonheur, le malheur, and le cœur.",
    },
  },
  {
    id: "defi14-gender-home-everyday",
    unitId: "defi-1-4",
    defiSubLessonIndex: 0,
    language: "FR",
    exerciseType: "cloze",
    isQuickEligible: false,
    sourceRef: "Défi 1 U4 - Gender Traps (FR ≠ PT)",
    payload: {
      cue: "Choose the right article for lit (careful: opposite gender from Portuguese “uma cama”)",
      before: "Dans cette chambre, il y a",
      baseVerb: "un / une",
      after: "lit très confortable.",
      acceptedAnswers: ["un"],
      answerDisplay: "un",
      explanation:
        "Un lit is masculine in French (unlike Portuguese “uma cama”). Home nouns often flip genders between French and Portuguese (un lit vs. une chambre).",
      askHint:
        "Home gender flips to keep in mind: un lit (a cama), une chambre (o quarto), un fauteuil (a poltrona), une horloge (o relógio de parede), un couteau (a faca).",
    },
  },
  {
    id: "defi16-gender-nature-cognates",
    unitId: "defi-1-6",
    defiSubLessonIndex: 0,
    language: "FR",
    exerciseType: "cloze",
    isQuickEligible: false,
    sourceRef: "Défi 1 U6 - Gender Traps (FR ≠ PT)",
    payload: {
      cue: "Choose the right definite article for mer (careful: opposite gender from Portuguese “o mar”)",
      before: "Nous passons une semaine au bord de",
      baseVerb: "le / la",
      after: "mer.",
      acceptedAnswers: ["la"],
      answerDisplay: "la",
      explanation:
        "La mer is feminine in French (unlike Portuguese “o mar”), so “by the sea” is au bord de la mer (not *du mer).",
      askHint:
        "Classic nature cognate flips: la mer (o mar), un pont (a ponte), un arbre (a árvore), une planète (o planeta), le printemps (a primavera).",
    },
  },
  {
    id: "defi17-gender-demonstratives",
    unitId: "defi-1-7",
    defiSubLessonIndex: 3,
    language: "FR",
    exerciseType: "cloze",
    isQuickEligible: false,
    sourceRef: "Défi 1 U7 - Gender Traps (FR ≠ PT)",
    payload: {
      cue: "Choose the demonstrative (ce / cet / cette) for voiture (opposite gender from Portuguese “esse carro”)",
      before: "J’adore",
      baseVerb: "ce / cet / cette",
      after: "voiture, ça change tout pour les longs trajets.",
      acceptedAnswers: ["cette"],
      answerDisplay: "cette",
      explanation:
        "Une voiture is feminine in French (unlike Portuguese “um carro”), so the demonstrative is cette voiture.",
      askHint:
        "Demonstratives expose gender clearly: ce + masc. consonant, cet + masc. vowel/silent h (cet arbre), cette + all feminine nouns (cette voiture, cette adresse).",
    },
  },
  {
    id: "defi18-gender-food-partitives",
    unitId: "defi-1-8",
    defiSubLessonIndex: 0,
    language: "FR",
    exerciseType: "cloze",
    isQuickEligible: false,
    sourceRef: "Défi 1 U8 - Gender Traps (FR ≠ PT)",
    payload: {
      cue: "Choose the partitive article (du / de la) for beurre (opposite gender from Portuguese “a manteiga”)",
      before: "Je mets toujours",
      baseVerb: "du / de la",
      after: "beurre sur mes tartines le matin.",
      acceptedAnswers: ["du"],
      answerDisplay: "du",
      explanation:
        "Le beurre is masculine in French (unlike Portuguese “a manteiga”), so the partitive is du beurre.",
      askHint:
        "Food gender flips: le beurre / du beurre (a manteiga), une glace (o sorvete), une tomate (o tomate), une fraise (o morango), un fruit (a fruta).",
    },
  },

  // ==================== Défi 2 (A2) ====================
  {
    id: "defi21-gender-celui-celle",
    unitId: "defi-2-1",
    defiSubLessonIndex: 2,
    language: "FR",
    exerciseType: "cloze",
    isQuickEligible: false,
    sourceRef: "Défi 2 U1 - Gender Traps (FR ≠ PT)",
    payload: {
      cue: "Choose the demonstrative pronoun (celui / celle) referring back to méthode (opposite gender from Portuguese “o método”)",
      before: "Parmi ces deux méthodes, je préfère",
      baseVerb: "celui / celle",
      after: "que le prof utilise.",
      acceptedAnswers: ["celle"],
      answerDisplay: "celle",
      explanation:
        "La méthode is feminine in French (unlike Portuguese “o método”). Even when the plural “ces deux méthodes” hides gender, the singular pronoun must be celle.",
      askHint:
        "Plural determiners (ces, les, des) hide gender — watch out when switching to singular celui (masc.) vs. celle (fem.).",
    },
  },
  {
    id: "defi22-gender-body-quel",
    unitId: "defi-2-2",
    defiSubLessonIndex: 1,
    language: "FR",
    exerciseType: "cloze",
    isQuickEligible: false,
    sourceRef: "Défi 2 U2 - Gender Traps (FR ≠ PT)",
    payload: {
      cue: "Choose the interrogative (quel / quelle) for dent (opposite gender from Portuguese “o dente”)",
      before: "Dis-moi",
      baseVerb: "quel / quelle",
      after: "dent te fait mal depuis hier.",
      acceptedAnswers: ["quelle"],
      answerDisplay: "quelle",
      explanation:
        "La dent is feminine in French (unlike Portuguese “o dente”), so you ask quelle dent (and say une dent cassée).",
      askHint:
        "Body-part gender flips: la dent (o dente), l’épaule f. (o ombro), un ongle m. (a unha), la cheville (o tornozelo), la lèvre (o lábio).",
    },
  },
  {
    id: "defi23-gender-lequel-laquelle",
    unitId: "defi-2-3",
    defiSubLessonIndex: 1,
    language: "FR",
    exerciseType: "cloze",
    isQuickEligible: false,
    sourceRef: "Défi 2 U3 - Gender Traps (FR ≠ PT)",
    payload: {
      cue: "Choose lequel or laquelle referring back to deux méthodes (opposite gender from Portuguese “o método”)",
      before: "Tu as essayé deux méthodes ;",
      baseVerb: "lequel / laquelle",
      after: "préfères-tu ?",
      acceptedAnswers: ["laquelle"],
      answerDisplay: "laquelle",
      explanation:
        "La méthode is feminine in French (unlike Portuguese “o método”), so “which one?” is laquelle.",
      askHint:
        "Match lequel (masc.) / laquelle (fem.) to the French gender of the noun, not its Portuguese counterpart.",
    },
  },
  {
    id: "defi24-gender-time-abstract",
    unitId: "defi-2-4",
    defiSubLessonIndex: 0,
    language: "FR",
    exerciseType: "cloze",
    isQuickEligible: false,
    sourceRef: "Défi 2 U4 - Gender Traps (FR ≠ PT)",
    payload: {
      cue: "Choose the right article for minute (opposite gender from Portuguese “um minuto”)",
      before: "Attends",
      baseVerb: "un / une",
      after: "minute, j’arrive tout de suite.",
      acceptedAnswers: ["une"],
      answerDisplay: "une",
      explanation:
        "Une minute is feminine in French (unlike Portuguese “um minuto”) — and so is une seconde (um segundo) and la fin (o fim)!",
      askHint:
        "Everyday time & abstract flips: une minute (um minuto), une seconde (um segundo), la fin (o fim), un doute (uma dúvida), un choix (uma escolha).",
    },
  },
  {
    id: "defi27-gender-aucun-aucune",
    unitId: "defi-2-7",
    defiSubLessonIndex: 2,
    language: "FR",
    exerciseType: "cloze",
    isQuickEligible: false,
    sourceRef: "Défi 2 U7 - Gender Traps (FR ≠ PT)",
    payload: {
      cue: "Complete ne... aucun(e) for magazine (careful: opposite gender from Portuguese “uma revista”)",
      before: "Il lit des romans, mais il n’a acheté",
      baseVerb: "aucun / aucune",
      after: "magazine.",
      acceptedAnswers: ["aucun"],
      answerDisplay: "aucun",
      explanation:
        "Un magazine is masculine in French (unlike Portuguese “uma revista”), so singular negation takes aucun magazine (not *aucune).",
      askHint:
        "Ne... aucun / aucune forces singular gender agreement even when the affirmative sentence used plural des/de.",
    },
  },
  {
    id: "defi28-gender-adj-place",
    unitId: "defi-2-8",
    defiSubLessonIndex: 3,
    language: "FR",
    exerciseType: "cloze",
    isQuickEligible: false,
    sourceRef: "Défi 2 U8 - Gender Traps (FR ≠ PT)",
    payload: {
      cue: "Complete with article + beau matching papillon (opposite gender from Portuguese “uma borboleta”)",
      before: "Nous avons vu",
      baseVerb: "un / une + beau",
      after: "papillon jaune dans le jardin.",
      acceptedAnswers: ["un beau"],
      answerDisplay: "un beau",
      explanation:
        "Un papillon is masculine in French (unlike Portuguese “uma borboleta”), so both the article and adjective are masculine: un beau papillon.",
      askHint:
        "Pre-noun adjectives (beau/belle, long/longue, gros/grosse, bon/bonne, grand/grande) are great daily anchors for tricky genders.",
    },
  },

  // ==================== Défi 3 (B1) ====================
  {
    id: "defi31-gender-vowel-l-traps",
    unitId: "defi-3-1",
    defiSubLessonIndex: 1,
    language: "FR",
    exerciseType: "cloze",
    isQuickEligible: false,
    sourceRef: "Défi 3 U1 - Gender Traps (FR ≠ PT)",
    payload: {
      cue: "Complete with article + long matching étude (careful: l’ hides gender, opposite of Portuguese “um estudo”)",
      before: "Les chercheurs ont publié",
      baseVerb: "un / une + long",
      after: "étude sur le sommeil.",
      acceptedAnswers: ["une longue"],
      answerDisplay: "une longue",
      explanation:
        "Une étude is feminine in French (unlike Portuguese “um estudo”). Because l’étude elides the article, vowel-initial cognates are prime gender traps.",
      askHint:
        "Vowel-initial l’ traps to memorize with un/une: une étude (um estudo), un art (uma arte), une alarme (um alarme), un ordre (uma ordem), une attaque (um ataque).",
    },
  },
  {
    id: "defi33-gender-abstract-b1",
    unitId: "defi-3-3",
    defiSubLessonIndex: 2,
    language: "FR",
    exerciseType: "cloze",
    isQuickEligible: false,
    sourceRef: "Défi 3 U3 - Gender Traps (FR ≠ PT)",
    payload: {
      cue: "Choose the right article for compte (opposite gender from Portuguese “uma conta”)",
      before: "J’ai ouvert",
      baseVerb: "un / une",
      after: "compte dans une banque en ligne.",
      acceptedAnswers: ["un"],
      answerDisplay: "un",
      explanation:
        "Un compte is masculine in French (unlike Portuguese “uma conta”): un compte bancaire, se rendre compte, en fin de compte.",
      askHint:
        "B1 abstract gender flips: un compte (uma conta), un mensonge (uma mentira), un mélange (uma mistura), la panique (o pânico), un manque (uma falta).",
    },
  },
];
