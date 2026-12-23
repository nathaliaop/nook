import type { StudyItem } from "@/types/nook";

/**
 * Curated B1 French exercises completing core format coverage across
 * Défi 3 Units 1–9 (no standalone French vocab cards).
 */
export const DEFI_EXERCISES_2: StudyItem[] = [
  // ==================== Défi 3 U1 (Avant / Après) ====================
  {
    id: "defi31-reading-1",
    unitId: "defi-3-1",
    language: "FR",
    exerciseType: "reading",
    isQuickEligible: true,
    sourceRef: "Défi 3 U1 - Reading",
    payload: {
      instruction: "Read the passage aloud or silently, then reveal the translation.",
      segments: [
        {
          text: "Avant de déménager à Lyon, je vivais dans un tout petit studio et je prenais le métro pendant une heure chaque matin. Un jour, j’ai reçu une proposition inattendue et j’ai décidé de changer de vie. Aujourd’hui, je suis ravie d’avoir franchi le pas, même si mes parents avaient peur que je me sente seule au début.",
        },
      ],
      unlockedKanji: [],
      translation:
        "Before moving to Lyon, I lived in a tiny studio and took the metro for an hour every morning. One day, I received an unexpected offer and decided to change my life. Today, I’m thrilled to have taken the leap, even though my parents were afraid I might feel lonely at first.",
      askHint:
        "Notice imparfait for past habits (vivais, prenais, avaient peur), passé composé for turning points (ai reçu, ai décidé), plus être ravi de + infinitive vs. avoir peur que + subjonctif (me sente).",
    },
  },
  {
    id: "defi31-speak-1",
    unitId: "defi-3-1",
    language: "FR",
    exerciseType: "speak",
    isQuickEligible: true,
    sourceRef: "Défi 3 U1 - Speaking",
    payload: {
      cue: "Say aloud: Express that you are delighted your friend can come this weekend.",
      targetText: "Je suis vraiment ravi que tu puisses venir ce week-end",
      englishGloss: "I’m really delighted that you can come this weekend.",
      acceptedKeywords: ["ravi", "puisses", "venir", "week-end"],
      askHint:
        "Two different subjects (je / tu) after a feeling trigger que + subjonctif (pouvoir → que tu puisses).",
    },
  },
  {
    id: "defi31-cloze-1",
    unitId: "defi-3-1",
    language: "FR",
    exerciseType: "cloze",
    isQuickEligible: false,
    sourceRef: "Défi 3 U1 - Cloze",
    payload: {
      cue: "Conjugate être in the subjonctif présent",
      before: "Elle est très heureuse que ses amis",
      baseVerb: "être",
      after: "présents pour son départ.",
      acceptedAnswers: ["soient"],
      answerDisplay: "soient",
      explanation:
        "After être heureux/heureuse que with a new subject (ses amis), use the subjonctif présent: être → qu’ils soient.",
      askHint:
        "Same subject = être heureux de + infinitif, different subject = être heureux que + subjonctif.",
    },
  },
  {
    id: "defi31-transform-1",
    unitId: "defi-3-1",
    language: "FR",
    exerciseType: "transform",
    isQuickEligible: false,
    sourceRef: "Défi 3 U1 - Transform",
    payload: {
      cue: "Combine these two ideas into a past narrative using imparfait for the scene and passé composé for the interruption",
      sourceSentence: "Nous dînions sur la terrasse. L’orage a éclaté d’un coup.",
      placeholder: "Type the rewritten French sentence...",
      sampleAnswer: "Nous dînions sur la terrasse quand l’orage a éclaté d’un coup.",
      requiredKeywords: ["dînions", "quand", "a éclaté"],
      explanation:
        "Use quand (or lorsque) to link the ongoing background scene in the imparfait (dînions) with the sudden event in the passé composé (a éclaté).",
      askHint: "Imparfait (background scene) + quand + passé composé (sudden event).",
    },
  },
  {
    id: "defi31-produce-1",
    unitId: "defi-3-1",
    language: "FR",
    exerciseType: "produce",
    isQuickEligible: false,
    sourceRef: "Défi 3 U1 - Produce",
    payload: {
      cue: "Before, I used to work late every evening, but last year I changed my pace.",
      patternHint: "Pattern: Avant, je + [imparfait], mais [time marker] j’ai / je suis + [passé composé]",
      placeholder: "Write your own French sentence...",
      sampleAnswer: "Avant, je travaillais tard tous les soirs, mais l’an dernier j’ai changé de rythme.",
      requiredKeywords: ["avant", "mais", "ais", "ai", "suis"],
      explanation:
        "Use the imparfait for the repeated past routine and the passé composé for the concrete turning point.",
      askHint:
        "Example starters: « Avant, j’habitais... », « Avant, je ne faisais jamais... mais un jour j’ai décidé de... ».",
    },
  },
  {
    id: "defi31-cloze-2",
    unitId: "defi-3-1",
    language: "FR",
    exerciseType: "cloze",
    isQuickEligible: false,
    sourceRef: "Défi 3 U1 - Cloze",
    payload: {
      cue: "Form the past participle of garder with avoir",
      before: "Les lettres que ma grand-mère a",
      baseVerb: "garder",
      after: "racontent son arrivée en France.",
      acceptedAnswers: ["gardées"],
      answerDisplay: "gardées",
      explanation:
        "With avoir, the past participle agrees when the direct object (les lettres, feminine plural) comes BEFORE the verb via que → gardées.",
      askHint: "Find the COD before the verb: que refers to « les lettres » (f.pl.), so add -es.",
    },
  },
  {
    id: "defi31-nuance-1",
    unitId: "defi-3-1",
    language: "FR",
    exerciseType: "nuance",
    isQuickEligible: true,
    sourceRef: "Défi 3 U1 - Nuance",
    payload: {
      prompt:
        "Which sentence avoids repeating « parcours » (masculine singular) correctly using a possessive pronoun (“His path is very different from mine”)?",
      options: [
        {
          text: "Son parcours est très différent du mien.",
          correct: true,
          explanation:
            "Correct! différent de + le mien contracts de + le into du, giving « du mien ».",
        },
        {
          text: "Son parcours est très différent de le mien.",
          correct: false,
          explanation:
            "In French, de + le always contracts to du, including before possessive pronouns (du mien, du tien, du sien).",
        },
        {
          text: "Son parcours est très différent de la mienne.",
          correct: false,
          explanation:
            "un parcours is masculine singular, so the possessive pronoun must be masculine (du mien), not feminine (de la mienne).",
        },
      ],
      askHint: "Remember contractions with possessive pronouns: de + le mien → du mien, à + le mien → au mien.",
    },
  },
  {
    id: "defi31-transform-2",
    unitId: "defi-3-1",
    language: "FR",
    exerciseType: "transform",
    isQuickEligible: false,
    sourceRef: "Défi 3 U1 - Transform",
    payload: {
      cue: "Rewrite this relocation plan using envisager de + infinitif (considering doing)",
      sourceSentence: "Je pense partir vivre un an au Québec l’année prochaine.",
      placeholder: "Type the rewritten French sentence...",
      sampleAnswer: "J’envisage de partir vivre un an au Québec l’année prochaine.",
      requiredKeywords: ["envisage de", "partir"],
      explanation:
        "envisager de + infinitif (or avoir l’intention de + infinitif) expresses a concrete future project more precisely than plain penser + infinitif.",
      askHint: "Do not forget the preposition de after envisager: j’envisage de + infinitif.",
    },
  },
  {
    id: "defi31-produce-2",
    unitId: "defi-3-1",
    language: "FR",
    exerciseType: "produce",
    isQuickEligible: false,
    sourceRef: "Défi 3 U1 - Produce",
    payload: {
      cue: "My sister’s routine is calmer than mine: she lives in the countryside whereas I work in the city.",
      patternHint: "Pattern: ... le mien / la mienne / du mien ... alors que / tandis que ...",
      placeholder: "Write your own French sentence...",
      sampleAnswer:
        "La vie de ma sœur est plus calme que la mienne : elle vit à la campagne alors que je travaille en ville.",
      requiredKeywords: ["le mien", "la mienne", "du mien", "les miens", "les miennes", "alors qu", "tandis qu"],
      explanation:
        "Pair a possessive pronoun (le mien / la mienne) to avoid repetition with alors que or tandis que (+ indicatif) to contrast two lifestyles.",
      askHint: "Match the possessive pronoun to the noun it replaces (la vie → la mienne, le rythme → le mien).",
    },
  },

  // ==================== Défi 3 U2 (Traditions et contes) ====================
  {
    id: "defi32-reading-1",
    unitId: "defi-3-2",
    language: "FR",
    exerciseType: "reading",
    isQuickEligible: true,
    sourceRef: "Défi 3 U2 - Reading",
    payload: {
      instruction: "Read the passage aloud or silently, then reveal the translation.",
      segments: [
        {
          text: "Dans mon village, on organise chaque hiver une veillée où les anciens racontent des légendes locales. Ce qui me touche le plus dans cette tradition, c’est la façon dont les enfants écoutent en silence autour du feu. Il faut absolument que nous continuions à transmettre ces histoires aux nouvelles générations.",
        },
      ],
      unlockedKanji: [],
      translation:
        "In my village, every winter they organize an evening gathering where elders tell local legends. What moves me most about this tradition is the way the children listen in silence around the fire. We absolutely must keep passing these stories down to new generations.",
      askHint:
        "Spot the mise en relief (Ce qui me touche..., c’est...) and il faut que + subjonctif présent (que nous continuions).",
    },
  },
  {
    id: "defi32-speak-1",
    unitId: "defi-3-2",
    language: "FR",
    exerciseType: "speak",
    isQuickEligible: true,
    sourceRef: "Défi 3 U2 - Speaking",
    payload: {
      cue: "Say aloud: Emphasize what you love most about traditional folktales using ce que ... c’est.",
      targetText: "Ce que j’aime dans les contes, c’est qu’ils traversent les générations",
      englishGloss: "What I love about folktales is that they cross generations.",
      acceptedKeywords: ["aime", "contes", "traversent", "générations"],
      askHint:
        "Use ce que (direct object of aimer) + ..., c’est ... to put the spotlight on your main point.",
    },
  },
  {
    id: "defi32-nuance-1",
    unitId: "defi-3-2",
    language: "FR",
    exerciseType: "nuance",
    isQuickEligible: true,
    sourceRef: "Défi 3 U2 - Nuance",
    payload: {
      prompt:
        "Which sentence correctly uses mise en relief to highlight the subject (“What fascinates me in this legend is its ending”)?",
      options: [
        {
          text: "Ce qui me fascine dans cette légende, c’est sa fin.",
          correct: true,
          explanation:
            "Correct! Ce qui is used when the emphasized clause acts as the subject of the verb (fascine).",
        },
        {
          text: "Ce que me fascine dans cette légende, c’est sa fin.",
          correct: false,
          explanation:
            "Ce que introduces a direct object (followed by subject + verb), not a subject followed directly by a verb.",
        },
        {
          text: "Ce qui je fascine dans cette légende, c’est sa fin.",
          correct: false,
          explanation:
            "To say “what fascinates me”, use the object pronoun me before fascine (Ce qui me fascine), not subject je.",
        },
      ],
      askHint: "Quick check: verb right after → ce qui, subject + verb after → ce que.",
    },
  },
  {
    id: "defi32-transform-1",
    unitId: "defi-3-2",
    language: "FR",
    exerciseType: "transform",
    isQuickEligible: false,
    sourceRef: "Défi 3 U2 - Transform",
    payload: {
      cue: "Put the spotlight on “les grands-parents” using ce sont / c’est ... qui",
      sourceSentence: "Les grands-parents gardent vivantes les recettes de famille.",
      placeholder: "Type the rewritten French sentence...",
      sampleAnswer: "Ce sont les grands-parents qui gardent vivantes les recettes de famille.",
      requiredKeywords: ["ce sont", "qui gardent", "c’est", "c'est"],
      explanation:
        "Use ce sont + plural noun + qui (subject) to emphasize who performs the action (spoken French also accepts c’est, though ce sont is standard).",
      askHint: "Highlighting a subject → C’est / Ce sont [element] qui + verb.",
    },
  },
  {
    id: "defi32-produce-1",
    unitId: "defi-3-2",
    language: "FR",
    exerciseType: "produce",
    isQuickEligible: false,
    sourceRef: "Défi 3 U2 - Produce",
    payload: {
      cue: "We need to take the time to tell our stories to the younger generation.",
      patternHint: "Pattern: Il faut que nous / on + [subjonctif présent]...",
      placeholder: "Write your own French sentence...",
      sampleAnswer: "Il faut que nous prenions le temps de raconter nos histoires aux plus jeunes.",
      requiredKeywords: ["il faut que", "faut qu’", "faut qu'"],
      explanation:
        "Il faut que always triggers the subjonctif présent (e.g., que nous prenions, que l’on protège, qu’ils apprennent).",
      askHint: "Remember nous/vous subjunctive ends in -ions/-iez (prenions, fassions, soyons).",
    },
  },
  {
    id: "defi32-cloze-1",
    unitId: "defi-3-2",
    language: "FR",
    exerciseType: "cloze",
    isQuickEligible: false,
    sourceRef: "Défi 3 U2 - Cloze",
    payload: {
      cue: "Conjugate faire in the subjonctif présent (nous)",
      before: "Pour garder nos traditions vivantes, il faut que nous",
      baseVerb: "faire",
      after: "découvrir ces contes aux plus jeunes.",
      acceptedAnswers: ["fassions"],
      answerDisplay: "fassions",
      explanation:
        "faire has an irregular subjunctive stem fass- for all persons: que je fasse, que nous fassions, qu’ils fassent.",
      askHint: "Irregular stem of faire in subjonctif = fass- + -ions for nous.",
    },
  },
  {
    id: "defi32-nuance-subj-imp-1",
    unitId: "defi-3-2",
    language: "FR",
    exerciseType: "nuance",
    isQuickEligible: true,
    sourceRef: "Défi 3 U2 - Nuance",
    payload: {
      prompt:
        "Which sentence correctly expresses “We had to make a choice quickly” after « il fallait que »?",
      options: [
        {
          text: "Il fallait que nous fassions vite un choix.",
          correct: true,
          explanation:
            "Correct! Even when the trigger is in the imparfait (il fallait que), the subordinate verb stays in the subjonctif présent: faire → fassions, not imparfait faisions.",
        },
        {
          text: "Il fallait que nous faisions vite un choix.",
          correct: false,
          explanation:
            "faisions is the imparfait. Regular nous/vous forms match the imparfait (parlions), so it is easy to slip, but faire uses its irregular subjunctive stem fass-.",
        },
        {
          text: "Il fallait que nous faisons vite un choix.",
          correct: false,
          explanation:
            "faisons is the présent de l’indicatif. After il fallait que, French requires the subjonctif présent (fassions).",
        },
      ],
      askHint:
        "Compare subjonctif présent vs imparfait for nous/vous: regular verbs match (parlions), but irregulars split (fassions vs faisions).",
    },
  },
  {
    id: "defi32-nuance-subj-imp-2",
    unitId: "defi-3-2",
    language: "FR",
    exerciseType: "nuance",
    isQuickEligible: true,
    sourceRef: "Défi 3 U2 - Nuance",
    payload: {
      prompt:
        "Which sentence correctly pairs the imparfait (past habit) in the first clause with the subjonctif présent in the second?",
      options: [
        {
          text: "Avant, nous pouvions venir tard, mais maintenant il faut que nous soyons là à 8 h.",
          correct: true,
          explanation:
            "Correct! pouvions is the imparfait for a past habit, and soyons is the subjonctif présent of être after il faut que.",
        },
        {
          text: "Avant, nous puissions venir tard, mais maintenant il faut que nous étions là à 8 h.",
          correct: false,
          explanation:
            "Swapped! puissions is subjonctif présent (cannot describe a simple past habit), and étions is imparfait (cannot follow il faut que).",
        },
        {
          text: "Avant, nous pouvions venir tard, mais maintenant il faut que nous étions là à 8 h.",
          correct: false,
          explanation:
            "pouvions is right for a past habit, but il faut que requires the subjonctif présent soyons, never imparfait étions.",
        },
      ],
      askHint:
        "Watch the irregular nous pairs: pouvions vs puissions, étions vs soyons, avions vs ayons, savions vs sachions.",
    },
  },
  {
    id: "defi32-cloze-subj-imp-1",
    unitId: "defi-3-2",
    language: "FR",
    exerciseType: "cloze",
    isQuickEligible: false,
    sourceRef: "Défi 3 U2 - Cloze",
    payload: {
      cue: "Complete with the appropriate form of pouvoir (nous)",
      before: "Il fallait que nous",
      baseVerb: "pouvoir",
      after: "finir le dossier avant midi.",
      acceptedAnswers: ["puissions"],
      answerDisplay: "puissions",
      explanation:
        "After il fallait que, French keeps the subjonctif présent even in a past context: pouvoir → que nous puissions (not imparfait pouvions).",
      askHint:
        "Irregular subjonctif présent of pouvoir: puiss- + -ions → puissions (vs imparfait pouvions).",
    },
  },
  {
    id: "defi32-cloze-subj-imp-2",
    unitId: "defi-3-2",
    language: "FR",
    exerciseType: "cloze",
    isQuickEligible: false,
    sourceRef: "Défi 3 U2 - Cloze",
    payload: {
      cue: "Complete with the appropriate form of savoir (nous)",
      before: "La professeure voulait que nous",
      baseVerb: "savoir",
      after: "expliquer la règle sans notes.",
      acceptedAnswers: ["sachions"],
      answerDisplay: "sachions",
      explanation:
        "vouloir que triggers the subjonctif présent even when vouloir is in the imparfait (voulait que): savoir → que nous sachions (not imparfait savions).",
      askHint:
        "Irregular subjonctif présent of savoir: sach- + -ions → sachions (vs imparfait savions).",
    },
  },
  {
    id: "defi32-cloze-subj-imp-3",
    unitId: "defi-3-2",
    language: "FR",
    exerciseType: "cloze",
    isQuickEligible: false,
    sourceRef: "Défi 3 U2 - Cloze",
    payload: {
      cue: "Complete with the appropriate form of avoir (nous)",
      before: "À l’époque, nous avions peu de temps, mais il était essentiel que nous",
      baseVerb: "avoir",
      after: "un plan clair.",
      acceptedAnswers: ["ayons"],
      answerDisplay: "ayons",
      explanation:
        "Notice the contrast in the same sentence: nous avions (imparfait, background fact) vs il était essentiel que nous ayons (subjonctif présent of avoir, never avions).",
      askHint:
        "Subjonctif présent of avoir for nous is ayons (no extra i), whereas imparfait is avions.",
    },
  },
  {
    id: "defi32-nuance-2",
    unitId: "defi-3-2",
    language: "FR",
    exerciseType: "nuance",
    isQuickEligible: true,
    sourceRef: "Défi 3 U2 - Nuance",
    payload: {
      prompt:
        "How do you replace « aux enfants » (COI) and « de ces contes » (en) in « Le griot explique le sens de ces contes aux enfants »?",
      options: [
        {
          text: "Le griot leur en explique le sens.",
          correct: true,
          explanation:
            "Correct! COI (lui / leur) always precedes en (and y), giving « leur en explique ».",
        },
        {
          text: "Le griot en leur explique le sens.",
          correct: false,
          explanation:
            "en always comes last right before the verb, never before lui or leur.",
        },
        {
          text: "Le griot les leur explique le sens.",
          correct: false,
          explanation:
            "Here « de ces contes » is introduced by de, so it is replaced by en, not COD les (and you would not keep both les and le sens).",
        },
      ],
      askHint: "French double pronoun order ends with: lui / leur → y → en → verb.",
    },
  },
  {
    id: "defi32-transform-2",
    unitId: "defi-3-2",
    language: "FR",
    exerciseType: "transform",
    isQuickEligible: false,
    sourceRef: "Défi 3 U2 - Transform",
    payload: {
      cue: "Put the spotlight on « cette légende » (direct object) using c’est ... que",
      sourceSentence: "Les anciens racontent cette légende chaque hiver autour du feu.",
      placeholder: "Type the rewritten French sentence...",
      sampleAnswer: "C’est cette légende que les anciens racontent chaque hiver autour du feu.",
      requiredKeywords: ["c’est", "c'est", "cette légende que"],
      explanation:
        "To emphasize a direct object (cette légende), frame it with C’est + [element] + que + subject + verb.",
      askHint: "Highlighting a subject → c’est ... qui. Highlighting a direct object → c’est ... que.",
    },
  },
  {
    id: "defi32-produce-2",
    unitId: "defi-3-2",
    language: "FR",
    exerciseType: "produce",
    isQuickEligible: false,
    sourceRef: "Défi 3 U2 - Produce",
    payload: {
      cue: "As for him, he loves old legends, and without them we would forget our history.",
      patternHint: "Pattern: Lui / Moi / Eux, ... + sans elles / avec eux / chez moi ...",
      placeholder: "Write your own French sentence...",
      sampleAnswer: "Lui, il adore les légendes anciennes, et sans elles, on oublierait notre histoire.",
      requiredKeywords: ["lui", "moi", "toi", "eux", "elles", "sans ", "avec ", "chez "],
      explanation:
        "Stressed (tonic) pronouns (moi, toi, lui, elle, nous, vous, eux, elles) are used after prepositions (sans elles, avec eux) and at the start of a clause for emphasis.",
      askHint: "Never use il/ils after a preposition: say avec lui, sans elles, chez eux.",
    },
  },

  // ==================== Défi 3 U3 (Les mots venus d’ailleurs) ====================
  {
    id: "defi33-reading-1",
    unitId: "defi-3-3",
    language: "FR",
    exerciseType: "reading",
    isQuickEligible: true,
    sourceRef: "Défi 3 U3 - Reading",
    payload: {
      instruction: "Read the passage aloud or silently, then reveal the translation.",
      segments: [
        {
          text: "Le français emprunte des centaines de mots à d’autres langues, un sujet auquel de nombreux linguistes s’intéressent aujourd’hui. Certains puristes s’en inquiètent, mais la plupart des locuteurs trouvent ces échanges naturels et vivants. Si les langues ne s’enrichissaient jamais au contact des autres, notre vocabulaire serait bien plus pauvre.",
        },
      ],
      unlockedKanji: [],
      translation:
        "French borrows hundreds of words from other languages, a subject that many linguists are interested in today. Some purists worry about it, yet most speakers find these exchanges natural and lively. If languages never enriched themselves through contact with others, our vocabulary would be much poorer.",
      askHint:
        "Notice auquel (s’intéresser à un sujet → m.s.), indefinites (certains, la plupart), and si + imparfait → conditionnel présent.",
    },
  },
  {
    id: "defi33-speak-1",
    unitId: "defi-3-3",
    language: "FR",
    exerciseType: "speak",
    isQuickEligible: true,
    sourceRef: "Défi 3 U3 - Speaking",
    payload: {
      cue: "Say aloud: Name a foreign language you’re interested in using à laquelle.",
      targetText: "Le japonais est une langue à laquelle je m’intéresse beaucoup",
      englishGloss: "Japanese is a language I’m very interested in.",
      acceptedKeywords: ["langue", "laquelle", "intéresse", "beaucoup"],
      askHint:
        "s’intéresser à + une langue (feminine singular) → à laquelle (no contraction in the feminine singular).",
    },
  },
  {
    id: "defi33-nuance-1",
    unitId: "defi-3-3",
    language: "FR",
    exerciseType: "nuance",
    isQuickEligible: true,
    sourceRef: "Défi 3 U3 - Nuance",
    payload: {
      prompt:
        "Choose the right compound relative pronoun for “the expressions I’m thinking about” (penser à + les expressions, f.pl.):",
      options: [
        {
          text: "Voici les expressions auxquelles je pense.",
          correct: true,
          explanation:
            "Correct! penser à + feminine plural (les expressions) contracts to auxquelles.",
        },
        {
          text: "Voici les expressions auxquels je pense.",
          correct: false,
          explanation:
            "auxquels is masculine plural, whereas une expression is feminine (les expressions → auxquelles).",
        },
        {
          text: "Voici les expressions dont je pense.",
          correct: false,
          explanation:
            "dont replaces de, not à. Use penser à → auquel / à laquelle / auxquels / auxquelles.",
        },
      ],
      askHint:
        "Check both gender/number of the noun and the verb’s preposition (à → auquel / à laquelle / auxquels / auxquelles).",
    },
  },
  {
    id: "defi33-produce-1",
    unitId: "defi-3-3",
    language: "FR",
    exerciseType: "produce",
    isQuickEligible: false,
    sourceRef: "Défi 3 U3 - Produce",
    payload: {
      cue: "If I spoke Italian better, I would read novels in Rome all summer.",
      patternHint: "Pattern: Si je + [imparfait], je + [conditionnel présent]...",
      placeholder: "Write your own French sentence...",
      sampleAnswer: "Si je maîtrisais mieux l’italien, je lirais des romans à Rome tout l’été.",
      requiredKeywords: ["si ", "s’", "s'", "rais", "rait", "rions", "riez", "raient"],
      explanation:
        "Never place the conditionnel directly after si: use imparfait in the si-clause and conditionnel présent in the result clause.",
      askHint:
        "Examples: « Si j’avais le temps, j’apprendrais... », « Si je vivais à Montréal, je parlerais... ».",
    },
  },
  {
    id: "defi33-cloze-1",
    unitId: "defi-3-3",
    language: "FR",
    exerciseType: "cloze",
    isQuickEligible: false,
    sourceRef: "Défi 3 U3 - Cloze",
    payload: {
      cue: "Conjugate perdre in the conditionnel présent (nous) for an imaginary hypothesis",
      before: "Si nous parlions tous la même langue, nous",
      baseVerb: "perdre",
      after: "une grande richesse culturelle.",
      acceptedAnswers: ["perdrions"],
      answerDisplay: "perdrions",
      explanation:
        "In a present hypothetical sentence (si + imparfait), the result clause takes the conditionnel présent: future stem perdr- + imparfait ending -ions → perdrions.",
      askHint: "Rule: Si + imparfait (parlions) → conditionnel présent (perdrions).",
    },
  },
  {
    id: "defi33-cloze-2",
    unitId: "defi-3-3",
    language: "FR",
    exerciseType: "cloze",
    isQuickEligible: false,
    sourceRef: "Défi 3 U3 - Cloze",
    payload: {
      cue: "Conjugate être in the subjonctif présent",
      before: "Je crois que le latin aide, mais je ne pense pas qu’il",
      baseVerb: "être",
      after: "obligatoire pour aimer le français.",
      acceptedAnswers: ["soit"],
      answerDisplay: "soit",
      explanation:
        "Affirmative opinion (je crois que) takes the indicatif (aide), while negative opinion (je ne pense pas que) signals doubt and triggers the subjonctif (soit).",
      askHint: "Affirmative penser/croire que → indicatif. Negative → subjonctif.",
    },
  },
  {
    id: "defi33-nuance-2",
    unitId: "defi-3-3",
    language: "FR",
    exerciseType: "nuance",
    isQuickEligible: true,
    sourceRef: "Défi 3 U3 - Nuance",
    payload: {
      prompt:
        "Choose the correct compound relative pronoun for “the dictionary in which I found this borrowed word” (un dictionnaire, m.s.):",
      options: [
        {
          text: "Voici le dictionnaire dans lequel j’ai trouvé ce mot emprunté.",
          correct: true,
          explanation:
            "Correct! After a preposition like dans referring to a masculine singular thing (le dictionnaire), use dans lequel.",
        },
        {
          text: "Voici le dictionnaire auquel j’ai trouvé ce mot emprunté.",
          correct: false,
          explanation:
            "auquel contracts à + lequel (used with verbs taking à like s’intéresser à), not for « inside the dictionary » (dans lequel).",
        },
        {
          text: "Voici le dictionnaire dans qui j’ai trouvé ce mot emprunté.",
          correct: false,
          explanation:
            "After a preposition, qui is reserved for people. For objects or concepts, use lequel / laquelle / lesquels / lesquelles.",
        },
      ],
      askHint: "Preposition + thing → lequel / laquelle / lesquels / lesquelles (matching gender and number).",
    },
  },
  {
    id: "defi33-transform-1",
    unitId: "defi-3-3",
    language: "FR",
    exerciseType: "transform",
    isQuickEligible: false,
    sourceRef: "Défi 3 U3 - Transform",
    payload: {
      cue: "Combine these two sentences using a compound relative pronoun.",
      sourceSentence: "C’est un dictionnaire étymologique. Je travaille souvent avec ce dictionnaire.",
      placeholder: "Type the rewritten French sentence...",
      sampleAnswer: "C’est un dictionnaire étymologique avec lequel je travaille souvent.",
      requiredKeywords: ["avec lequel", "travaille"],
      explanation:
        "Replace « avec ce dictionnaire » (masculine singular thing) with avec lequel to join the two sentences cleanly.",
      askHint: "Keep the preposition (avec) and match lequel to un dictionnaire (m.s.).",
    },
  },
  {
    id: "defi33-produce-2",
    unitId: "defi-3-3",
    language: "FR",
    exerciseType: "produce",
    isQuickEligible: false,
    sourceRef: "Défi 3 U3 - Produce",
    payload: {
      cue: "Several regional languages still survive, and certain everyday words come from Arabic.",
      patternHint: "Pattern: Plusieurs / Quelques + [nom pluriel], et certains / certaines / chacun ...",
      placeholder: "Write your own French sentence...",
      sampleAnswer:
        "Plusieurs langues régionales survivent encore, et certains mots du quotidien viennent de l’arabe.",
      requiredKeywords: ["plusieurs", "certains", "certaines", "quelques", "chacun"],
      explanation:
        "Indefinite determiners and pronouns (plusieurs, quelques, certain(e)s, chacun) quantify languages and borrowings naturally without inventing exact statistics.",
      askHint: "Remember verb agreement: plusieurs / certains → plural verb, chacun → singular verb.",
    },
  },
  {
    id: "defi33-nuance-3",
    unitId: "defi-3-3",
    language: "FR",
    exerciseType: "nuance",
    isQuickEligible: true,
    sourceRef: "Défi 3 U3 - Nuance",
    payload: {
      prompt:
        "Which sentence correctly contrasts espérer que (présent de l’indicatif) with souhaiter que (subjonctif présent)?",
      options: [
        {
          text: "J’espère que tu vas bien aujourd’hui, et je souhaite que tu puisses te reposer ce soir.",
          correct: true,
          explanation:
            "Correct! espérer que treats hope as a confident expectation and takes the indicatif présent (vas), while souhaiter que expresses a wish and triggers the subjonctif présent (puisses).",
        },
        {
          text: "J’espère que tu ailles bien aujourd’hui, et je souhaite que tu peux te reposer ce soir.",
          correct: false,
          explanation:
            "Both moods are flipped: espérer que takes the indicatif présent (vas, never subjonctif ailles), while souhaiter que requires the subjonctif présent (puisses).",
        },
        {
          text: "J’espère que tu ailles bien aujourd’hui, et je souhaite que tu puisses te reposer ce soir.",
          correct: false,
          explanation:
            "Unlike Portuguese or Spanish esperar que, French espérer que takes the indicatif présent (tu vas bien), not the subjonctif (ailles).",
        },
      ],
      askHint:
        "Classic French trap: espérer que takes the indicatif (présent or futur), whereas vouloir que and souhaiter que take the subjonctif.",
    },
  },
  {
    id: "defi33-cloze-3",
    unitId: "defi-3-3",
    language: "FR",
    exerciseType: "cloze",
    isQuickEligible: false,
    sourceRef: "Défi 3 U3 - Cloze",
    payload: {
      cue: "Choose the right present mood (indicatif or subjonctif)",
      before: "J’espère que tu",
      baseVerb: "aller",
      after: "bien aujourd’hui, malgré toute cette pluie.",
      acceptedAnswers: ["vas"],
      answerDisplay: "vas",
      explanation:
        "espérer que treats hope as a confident projection and takes the indicatif présent (tu vas bien), never the subjonctif (ailles).",
      askHint:
        "espérer que + indicatif (présent or futur), unlike vouloir que or souhaiter que (+ subjonctif).",
    },
  },

  // ==================== Défi 3 U4 (Bêtes de scène) ====================
  {
    id: "defi34-reading-1",
    unitId: "defi-3-4",
    language: "FR",
    exerciseType: "reading",
    isQuickEligible: true,
    sourceRef: "Défi 3 U4 - Reading",
    payload: {
      instruction: "Read the passage aloud or silently, then reveal the translation.",
      segments: [
        {
          text: "Hier soir, nous sommes allés voir la pièce dont la presse parlait depuis des semaines. Heureusement, nous avions réservé nos billets en avance, car la salle affichait complet. Les comédiens ont conquis le public en improvisant une scène finale pleine d’humour.",
        },
      ],
      unlockedKanji: [],
      translation:
        "Last night, we went to see the play the press had been talking about for weeks. Fortunately, we had booked our tickets in advance, because the theater was sold out. The actors won over the audience by improvising a humorous final scene.",
      askHint:
        "All three U4 pillars appear together: dont (parler de), plus-que-parfait (avions réservé), and gérondif (en improvisant).",
    },
  },
  {
    id: "defi34-nuance-1",
    unitId: "defi-3-4",
    language: "FR",
    exerciseType: "nuance",
    isQuickEligible: true,
    sourceRef: "Défi 3 U4 - Nuance",
    payload: {
      prompt:
        "You want to say “By rehearsing every evening, she gained confidence on stage.” Which sentence uses the gérondif correctly?",
      options: [
        {
          text: "En répétant chaque soir, elle a gagné en confiance sur scène.",
          correct: true,
          explanation:
            "Correct! en + participe présent (nous répétons → répétant) expresses the method (“by rehearsing”) with the same subject.",
        },
        {
          text: "En répéter chaque soir, elle a gagné en confiance sur scène.",
          correct: false,
          explanation:
            "Never put an infinitive after en: the gérondif always takes the -ant form (en répétant).",
        },
        {
          text: "En répétant chaque soir, le public l’a applaudie.",
          correct: false,
          explanation:
            "A gérondif must share the same subject as the main verb. Here the sentence makes it sound like the audience was rehearsing.",
        },
      ],
      askHint:
        "Gérondif rule: en + [nous present stem] + -ant, and both clauses must share the same subject.",
    },
  },
  {
    id: "defi34-transform-1",
    unitId: "defi-3-4",
    language: "FR",
    exerciseType: "transform",
    isQuickEligible: false,
    sourceRef: "Défi 3 U4 - Transform",
    payload: {
      cue: "Link these two sentences using the relative pronoun dont",
      sourceSentence: "J’admire beaucoup cette actrice. J’ai vu le dernier spectacle de cette actrice.",
      placeholder: "Type the rewritten French sentence...",
      sampleAnswer: "J’admire beaucoup cette actrice dont j’ai vu le dernier spectacle.",
      requiredKeywords: ["dont", "spectacle"],
      explanation:
        "dont replaces « de cette actrice » (possession: whose latest show), and the noun keeps its definite article (le dernier spectacle).",
      askHint:
        "After dont for possession, keep le/la/les (never son/sa/ses): « l’actrice dont j’ai vu le spectacle ».",
    },
  },
  {
    id: "defi34-produce-1",
    unitId: "defi-3-4",
    language: "FR",
    exerciseType: "produce",
    isQuickEligible: false,
    sourceRef: "Défi 3 U4 - Produce",
    payload: {
      cue: "When I arrived at the theater, the curtain had already gone up.",
      patternHint:
        "Pattern: Quand nous sommes arrivés / Quand je suis arrivé(e), ... avait / était + [participe passé]",
      placeholder: "Write your own French sentence...",
      sampleAnswer: "Quand je suis arrivée au théâtre, le rideau s’était déjà levé.",
      requiredKeywords: ["avais", "avait", "avions", "avaient", "étais", "était", "étions", "étaient"],
      explanation:
        "The plus-que-parfait (imparfait of avoir/être + past participle) marks an event completed earlier than a past reference point.",
      askHint:
        "Useful markers: déjà, encore jamais, à peine (e.g., « le concert avait déjà commencé »).",
    },
  },
  {
    id: "defi34-cloze-1",
    unitId: "defi-3-4",
    language: "FR",
    exerciseType: "cloze",
    isQuickEligible: false,
    sourceRef: "Défi 3 U4 - Cloze",
    payload: {
      cue: "Conjugate commencer in the plus-que-parfait (il) to mark an action completed earlier in the past",
      before: "Quand les retardataires sont entrés dans la salle, l’orchestre",
      baseVerb: "commencer",
      after: "à jouer depuis cinq minutes.",
      acceptedAnswers: ["avait commencé"],
      answerDisplay: "avait commencé",
      explanation:
        "Plus-que-parfait = auxiliary avoir/être in the imparfait (avait) + past participle (commencé) for an event that happened before another past moment (sont entrés).",
      askHint: "Imparfait of avoir (il avait) + past participle of commencer (commencé).",
    },
  },
  {
    id: "defi34-cloze-2",
    unitId: "defi-3-4",
    language: "FR",
    exerciseType: "cloze",
    isQuickEligible: false,
    sourceRef: "Défi 3 U4 - Cloze",
    payload: {
      cue: "Form the participe présent (invariable -ant without en) of mêler to characterize a show",
      before: "C’est un cirque contemporain",
      baseVerb: "mêler",
      after: "acrobaties, musique vivante et théâtre.",
      acceptedAnswers: ["mêlant"],
      answerDisplay: "mêlant",
      explanation:
        "The participe présent (nous mêlons → mêlant) is invariable and concisely replaces « qui mêle » in cultural reviews and programs.",
      askHint: "Take the nous present form (nous mêlons), drop -ons, and add -ant.",
    },
  },
  {
    id: "defi34-nuance-2",
    unitId: "defi-3-4",
    language: "FR",
    exerciseType: "nuance",
    isQuickEligible: true,
    sourceRef: "Défi 3 U4 - Nuance",
    payload: {
      prompt:
        "How do you correctly say “After bowing to the audience, the actors left the stage” using après + infinitif passé?",
      options: [
        {
          text: "Après avoir salué le public, les comédiens ont quitté la scène.",
          correct: true,
          explanation:
            "Correct! Unlike avant de + infinitif présent, après always requires the infinitif passé (avoir / être + past participle).",
        },
        {
          text: "Après saluer le public, les comédiens ont quitté la scène.",
          correct: false,
          explanation:
            "French never uses a simple infinitive after après: you must use the infinitif passé (après avoir salué).",
        },
        {
          text: "Après de saluer le public, les comédiens ont quitté la scène.",
          correct: false,
          explanation:
            "après does not take de, and it always pairs with the infinitif passé (après avoir salué).",
        },
      ],
      askHint: "Contrast: avant de + infinitif (avant de monter sur scène) vs. après + infinitif passé (après avoir salué).",
    },
  },
  {
    id: "defi34-transform-2",
    unitId: "defi-3-4",
    language: "FR",
    exerciseType: "transform",
    isQuickEligible: false,
    sourceRef: "Défi 3 U4 - Transform",
    payload: {
      cue: "Make this review sentence more concise by replacing « qui propose » with a participe présent",
      sourceSentence: "C’est une compagnie qui propose des créations originales chaque saison.",
      placeholder: "Type the rewritten French sentence...",
      sampleAnswer: "C’est une compagnie proposant des créations originales chaque saison.",
      requiredKeywords: ["compagnie", "proposant"],
      explanation:
        "Dropping qui and converting the verb into its invariable participe présent (proposant) gives French reviews an idiomatic, compact style.",
      askHint: "Replace « qui propose » with the -ant form of proposer (proposant).",
    },
  },
  {
    id: "defi34-produce-2",
    unitId: "defi-3-4",
    language: "FR",
    exerciseType: "produce",
    isQuickEligible: false,
    sourceRef: "Défi 3 U4 - Produce",
    payload: {
      cue: "Before going on stage, the singer took a deep breath while the audience applauded.",
      patternHint: "Pattern: Avant de + [infinitif] / Après + [infinitif passé], ... pendant que / au moment où ...",
      placeholder: "Write your own French sentence...",
      sampleAnswer:
        "Avant de monter sur scène, la chanteuse a respiré profondément pendant que le public applaudissait.",
      requiredKeywords: ["avant de", "après avoir", "après être", "pendant qu", "au moment où"],
      explanation:
        "Combine avant de + infinitif (or après + infinitif passé) with pendant que or au moment où to sequence stage events cleanly.",
      askHint: "Use imparfait after pendant que for a background action happening at the same time.",
    },
  },

  // ==================== Défi 3 U5 (Tous connectés !) ====================
  {
    id: "defi35-reading-1",
    unitId: "defi-3-5",
    language: "FR",
    exerciseType: "reading",
    isQuickEligible: true,
    sourceRef: "Défi 3 U5 - Reading",
    payload: {
      instruction: "Read the passage aloud or silently, then reveal the translation.",
      segments: [
        {
          text: "Bien que mon smartphone me rende de nombreux services au quotidien, j’ai décidé de couper les notifications après vingt heures pour retrouver un peu de calme. Malgré mes doutes au début, cette habitude a vraiment amélioré mon sommeil. Je suis ravie que mes collègues aient respecté cette règle sans difficulté.",
        },
      ],
      unlockedKanji: [],
      translation:
        "Although my smartphone does me many favors day to day, I decided to turn off notifications after 8 p.m. in order to regain some calm. Despite my doubts at first, this habit has really improved my sleep. I’m delighted that my colleagues respected this rule without any trouble.",
      askHint:
        "Spot bien que + subjonctif présent (rende), pour + infinitif (same subject), malgré + noun, and subjonctif passé (aient respecté).",
    },
  },
  {
    id: "defi35-cloze-1",
    unitId: "defi-3-5",
    language: "FR",
    exerciseType: "cloze",
    isQuickEligible: false,
    sourceRef: "Défi 3 U5 - Cloze",
    payload: {
      cue: "Conjugate comprendre in the subjonctif présent",
      before: "Ce professeur publie de courtes vidéos pour que ses élèves",
      baseVerb: "comprendre",
      after: "mieux la leçon.",
      acceptedAnswers: ["comprennent"],
      answerDisplay: "comprennent",
      explanation:
        "When the two clauses have different subjects (ce professeur / ses élèves), express purpose with pour que + subjonctif présent (qu’ils comprennent).",
      askHint: "Same subject → pour + infinitif. Different subjects → pour que + subjonctif.",
    },
  },
  {
    id: "defi35-cloze-2",
    unitId: "defi-3-5",
    language: "FR",
    exerciseType: "cloze",
    isQuickEligible: false,
    sourceRef: "Défi 3 U5 - Cloze",
    payload: {
      cue: "Conjugate avoir in the subjonctif passé to express surprise about a past result",
      before: "Ça m’étonne que cette campagne en ligne",
      baseVerb: "avoir",
      after: "autant d’impact en une seule journée.",
      acceptedAnswers: ["ait eu"],
      answerDisplay: "ait eu",
      explanation:
        "Subjonctif passé = auxiliary avoir or être in the subjonctif présent (qu’elle ait) + past participle (eu). Use it when the triggered action happened before the main verb.",
      askHint: "Avoir in subjonctif présent (qu’elle ait) + past participle of avoir (eu) = ait eu.",
    },
  },
  {
    id: "defi35-nuance-1",
    unitId: "defi-3-5",
    language: "FR",
    exerciseType: "nuance",
    isQuickEligible: true,
    sourceRef: "Défi 3 U5 - Nuance",
    payload: {
      prompt:
        "Which sentence correctly expresses concession (“Although smartphones are handy, I prefer reading on paper”)?",
      options: [
        {
          text: "Bien que les smartphones soient pratiques, je préfère lire sur papier.",
          correct: true,
          explanation:
            "Correct! Bien que introduces a full clause and always takes the subjonctif (soient).",
        },
        {
          text: "Malgré que les smartphones sont pratiques, je préfère lire sur papier.",
          correct: false,
          explanation:
            "Avoid « malgré que » in standard French: malgré must be followed directly by a noun (malgré leur côté pratique), never a conjugated clause.",
        },
        {
          text: "Bien que les smartphones sont pratiques, je préfère lire sur papier.",
          correct: false,
          explanation:
            "Bien que always requires the subjonctif (soient), not the indicative (sont).",
        },
      ],
      askHint: "Rule of thumb: bien que / quoique + subjonctif (clause), malgré + noun (no verb).",
    },
  },
  {
    id: "defi35-transform-1",
    unitId: "defi-3-5",
    language: "FR",
    exerciseType: "transform",
    isQuickEligible: false,
    sourceRef: "Défi 3 U5 - Transform",
    payload: {
      cue: "Rewrite this concession using bien que instead of malgré + noun",
      sourceSentence: "Malgré la lenteur du réseau, ils ont réussi à envoyer le fichier.",
      placeholder: "Type the rewritten French sentence...",
      sampleAnswer: "Bien que le réseau soit lent, ils ont réussi à envoyer le fichier.",
      requiredKeywords: ["bien que", "soit", "lent"],
      explanation:
        "Turn the noun phrase (la lenteur du réseau) into a full clause after bien que using être in the subjonctif présent (soit lent).",
      askHint: "Replace Malgré la lenteur du réseau with Bien que le réseau + [être au subjonctif] + lent.",
    },
  },
  {
    id: "defi35-produce-1",
    unitId: "defi-3-5",
    language: "FR",
    exerciseType: "produce",
    isQuickEligible: false,
    sourceRef: "Défi 3 U5 - Produce",
    payload: {
      cue: "I turn off my phone in the evening so that my family can talk without distractions.",
      patternHint: "Pattern: ... pour que / afin que + [sujet différent] + [subjonctif présent]",
      placeholder: "Write your own French sentence...",
      sampleAnswer:
        "J’éteins mon téléphone le soir pour que ma famille puisse discuter sans distractions.",
      requiredKeywords: ["pour qu", "afin qu"],
      explanation:
        "Use pour que or afin que + subjonctif when the person doing the first action is different from the person benefiting from the goal.",
      askHint: "If both clauses share the same subject, use pour / afin de + infinitif instead.",
    },
  },

  // ==================== Défi 3 U6 (À consommer avec modération) ====================
  {
    id: "defi36-reading-1",
    unitId: "defi-3-6",
    language: "FR",
    exerciseType: "reading",
    isQuickEligible: true,
    sourceRef: "Défi 3 U6 - Reading",
    payload: {
      instruction: "Read the passage aloud or silently, then reveal the translation.",
      segments: [
        {
          text: "Dans cette petite librairie de quartier, les livres d’occasion sont soigneusement triés par deux passionnés. La gérante m’a expliqué qu’elle avait lancé un atelier de réparation d’objets pour encourager une consommation plus sobre. Elle m’a assuré que de plus en plus de clients préféraient réparer plutôt que jeter.",
        },
      ],
      unlockedKanji: [],
      translation:
        "In this small neighborhood bookstore, secondhand books are carefully sorted by two enthusiasts. The manager explained to me that she had launched an item-repair workshop to encourage more mindful consumption. She assured me that more and more customers preferred repairing rather than throwing away.",
      askHint:
        "Look for passive voice (sont triés par) and past reported speech backshifts (avait lancé = plus-que-parfait, préféraient = imparfait).",
    },
  },
  {
    id: "defi36-produce-1",
    unitId: "defi-3-6",
    language: "FR",
    exerciseType: "produce",
    isQuickEligible: false,
    sourceRef: "Défi 3 U6 - Produce",
    payload: {
      cue: "My friend (feminine) explained to me that she now buys her clothes secondhand.",
      patternHint:
        "Pattern: Il / Elle m’a dit / a expliqué que + [imparfait / plus-que-parfait / conditionnel présent]",
      placeholder: "Write your own French sentence...",
      sampleAnswer: "Mon amie m’a expliqué qu’elle achetait désormais ses vêtements de seconde main.",
      requiredKeywords: [
        "dit qu",
        "expliqué qu",
        "affirmé qu",
        "promis qu",
        "assuré qu",
        "raconté qu",
      ],
      explanation:
        "In past reported speech (discours rapporté au passé), after a past reporting verb (a dit, a expliqué), shift présent → imparfait, passé composé → plus-que-parfait, and futur simple → conditionnel présent.",
      askHint:
        "Example: « Il m’a promis qu’il réduirait ses achats en ligne » (futur → conditionnel).",
    },
  },
  {
    id: "defi36-cloze-1",
    unitId: "defi-3-6",
    language: "FR",
    exerciseType: "cloze",
    isQuickEligible: false,
    sourceRef: "Défi 3 U6 - Cloze",
    payload: {
      cue: "Put partager into the passive voice at the passé composé",
      before: "Cette fausse information",
      baseVerb: "partager",
      after: "par des milliers d’internautes.",
      acceptedAnswers: ["a été partagée"],
      answerDisplay: "a été partagée",
      explanation:
        "Passive passé composé = a été + past participle agreeing with the feminine singular subject (cette fausse information → partagée).",
      askHint: "Conjugate être in the passé composé (a été) and match partagée to cette fausse information.",
    },
  },
  {
    id: "defi36-cloze-2",
    unitId: "defi-3-6",
    language: "FR",
    exerciseType: "cloze",
    isQuickEligible: false,
    sourceRef: "Défi 3 U6 - Cloze",
    payload: {
      cue: "Conjugate dire in the subjonctif présent",
      before: "Je doute que cette publicité",
      baseVerb: "dire",
      after: "toute la vérité aux consommateurs.",
      acceptedAnswers: ["dise"],
      answerDisplay: "dise",
      explanation:
        "douter que expresses uncertainty and requires the subjonctif présent: ils disent → qu’elle dise.",
      askHint: "Certainty (je suis sûr que) → indicatif. Doubt (je doute que) → subjonctif.",
    },
  },
  {
    id: "defi36-nuance-1",
    unitId: "defi-3-6",
    language: "FR",
    exerciseType: "nuance",
    isQuickEligible: true,
    sourceRef: "Défi 3 U6 - Nuance",
    payload: {
      prompt:
        "Which sentence correctly contrasts certainty (indicatif) and doubt (subjonctif) when evaluating a news article?",
      options: [
        {
          text: "Il est évident que cette enquête est sérieuse, mais il est peu probable que la marque réponde vite.",
          correct: true,
          explanation:
            "Correct! il est évident que expresses certainty (+ indicatif: est), while il est peu probable que expresses doubt (+ subjonctif: réponde).",
        },
        {
          text: "Il est évident que cette enquête soit sérieuse, mais il est peu probable que la marque répondra vite.",
          correct: false,
          explanation:
            "Both moods are flipped: il est évident que takes the indicatif (est), and il est peu probable que triggers the subjonctif (réponde).",
        },
        {
          text: "Il est évident que cette enquête est sérieuse, mais il est peu probable que la marque répondra vite.",
          correct: false,
          explanation:
            "il est peu probable que expresses doubt, so it requires the subjonctif (réponde) instead of the future indicative.",
        },
      ],
      askHint: "Certainty (il est évident / certain que) → indicatif. Doubt (il est peu probable / je doute que) → subjonctif.",
    },
  },
  {
    id: "defi36-transform-1",
    unitId: "defi-3-6",
    language: "FR",
    exerciseType: "transform",
    isQuickEligible: false,
    sourceRef: "Défi 3 U6 - Transform",
    payload: {
      cue: "Report this in past reported speech.",
      sourceSentence: "La marque promet : « Nous réduirons nos emballages plastiques dès l’an prochain. »",
      placeholder: "Type the rewritten French sentence...",
      sampleAnswer: "La marque a promis qu’elle réduirait ses emballages plastiques dès l’an prochain.",
      requiredKeywords: ["promis qu", "réduirait"],
      explanation:
        "In past reported speech (discours rapporté au passé), with a past reporting verb (a promis), futur simple (réduirons) backshifts to conditionnel présent (réduirait), and pronouns adjust (nous → elle, nos → ses).",
      askHint: "Backshift rule: futur simple → conditionnel présent (réduirons → elle réduirait).",
    },
  },
  {
    id: "defi36-transform-2",
    unitId: "defi-3-6",
    language: "FR",
    exerciseType: "transform",
    isQuickEligible: false,
    sourceRef: "Défi 3 U6 - Transform",
    payload: {
      cue: "Report this in past reported speech.",
      sourceSentence: "La gérante affirme : « J’ai ouvert cet atelier pour lutter contre le gaspillage. »",
      placeholder: "Type the rewritten French sentence...",
      sampleAnswer: "La gérante a affirmé qu’elle avait ouvert cet atelier pour lutter contre le gaspillage.",
      requiredKeywords: ["affirmé qu", "avait ouvert"],
      explanation:
        "In past reported speech (discours rapporté au passé), after a past reporting verb (a affirmé que), passé composé (ai ouvert) shifts back to plus-que-parfait (avait ouvert), and je becomes elle.",
      askHint: "Backshift rule: passé composé → plus-que-parfait (j’ai ouvert → qu’elle avait ouvert).",
    },
  },
  {
    id: "defi36-transform-3",
    unitId: "defi-3-6",
    language: "FR",
    exerciseType: "transform",
    isQuickEligible: false,
    sourceRef: "Défi 3 U6 - Transform",
    payload: {
      cue: "Report this in past reported speech.",
      sourceSentence: "Le technicien conseille à ses clients : « Éteignez complètement vos appareils le soir ! »",
      placeholder: "Type the rewritten French sentence...",
      sampleAnswer: "Le technicien a conseillé à ses clients d’éteindre complètement leurs appareils le soir.",
      requiredKeywords: ["conseillé", "d’éteindre", "d'éteindre"],
      explanation:
        "In past reported speech (discours rapporté au passé), an imperative (Éteignez !) becomes de + infinitif (d’éteindre), and vos shifts to leurs.",
      askHint: "Impératif in reported speech always becomes de + infinitif: conseiller à quelqu’un de + infinitif.",
    },
  },
  {
    id: "defi36-transform-4",
    unitId: "defi-3-6",
    language: "FR",
    exerciseType: "transform",
    isQuickEligible: false,
    sourceRef: "Défi 3 U6 - Transform",
    payload: {
      cue: "Report this question in past reported speech.",
      sourceSentence: "Une cliente demande au vendeur : « Est-ce que ce produit est fabriqué en France ? »",
      placeholder: "Type the rewritten French sentence...",
      sampleAnswer: "Une cliente a demandé au vendeur si ce produit était fabriqué en France.",
      requiredKeywords: ["demandé", "si", "était"],
      explanation:
        "In past reported speech (discours rapporté au passé), a yes/no question (est-ce que) is introduced by demander si, and présent (est) shifts to imparfait (était).",
      askHint: "Closed questions use si (never est-ce que) in discours rapporté au passé, plus présent → imparfait.",
    },
  },
  {
    id: "defi36-transform-5",
    unitId: "defi-3-6",
    language: "FR",
    exerciseType: "transform",
    isQuickEligible: false,
    sourceRef: "Défi 3 U6 - Transform",
    payload: {
      cue: "Report this in past reported speech.",
      sourceSentence: "Le libraire annonce : « Je vais organiser un échange de livres samedi. »",
      placeholder: "Type the rewritten French sentence...",
      sampleAnswer: "Le libraire a annoncé qu’il allait organiser un échange de livres samedi.",
      requiredKeywords: ["annoncé qu", "allait organiser"],
      explanation:
        "In past reported speech (discours rapporté au passé), after a past reporting verb (a annoncé que), futur proche (vais organiser) shifts to aller in the imparfait + infinitif (allait organiser), and je becomes il.",
      askHint:
        "Backshift rule: futur proche (aller au présent + infinitif) → aller à l’imparfait + infinitif (je vais organiser → qu’il allait organiser).",
    },
  },
  {
    id: "defi36-cloze-time",
    unitId: "defi-3-6",
    language: "FR",
    exerciseType: "cloze",
    isQuickEligible: false,
    sourceRef: "Défi 3 U6 and discours-raporte-au-passe.pdf",
    payload: {
      cue: "Shift the time marker « demain » for past reported speech (discours rapporté au passé)",
      before: "L’animateur a informé le public que le concert serait diffusé en direct",
      baseVerb: "demain",
      after: "sur Internet.",
      acceptedAnswers: ["le lendemain"],
      answerDisplay: "le lendemain",
      explanation:
        "In past reported speech (discours rapporté au passé), time markers shift relative to the past moment: demain → le lendemain (and après-demain → le surlendemain).",
      askHint:
        "Key time shifts in discours rapporté au passé: aujourd’hui → ce jour-là, hier → la veille, demain → le lendemain.",
    },
  },
  {
    id: "defi36-transform-6",
    unitId: "defi-3-6",
    language: "FR",
    exerciseType: "transform",
    isQuickEligible: false,
    sourceRef: "Défi 3 U6 and discours-raporte-au-passe.pdf",
    payload: {
      cue: "Report this question in past reported speech using « vouloir savoir » (watch « qu’est-ce que » and the time marker).",
      sourceSentence: "Les parents veulent savoir : « Qu’est-ce que les enfants ont appris à l’école cette année ? »",
      placeholder: "Type the rewritten French sentence...",
      sampleAnswer: "Les parents ont voulu savoir ce que les enfants avaient appris à l’école cette année-là.",
      requiredKeywords: ["ce que", "avaient appris", "cette année-là"],
      explanation:
        "In past reported speech (discours rapporté au passé), vouloir savoir introduces questions cleanly, Qu’est-ce que becomes ce que, passé composé (ont appris) shifts to plus-que-parfait (avaient appris), and cette année becomes cette année-là.",
      askHint:
        "Question reporting verbs: demander, se demander, vouloir savoir. Open questions: Qu’est-ce que → ce que, Qu’est-ce qui → ce qui.",
    },
  },
  {
    id: "defi36-nuance-2",
    unitId: "defi-3-6",
    language: "FR",
    exerciseType: "nuance",
    isQuickEligible: true,
    sourceRef: "Défi 3 U6 and discours-raporte-au-passe.pdf",
    payload: {
      prompt:
        "How do you report « Le président voudrait proposer une nouvelle loi ce mois-ci » in past reported speech (discours rapporté au passé)?",
      options: [
        {
          text: "Un journaliste a annoncé que le président voudrait proposer une nouvelle loi ce mois-là.",
          correct: true,
          explanation:
            "Correct! In discours rapporté au passé, the conditionnel présent (voudrait) stays unchanged, while ce mois-ci shifts to ce mois-là.",
        },
        {
          text: "Un journaliste a annoncé que le président voulait proposer une nouvelle loi ce mois-là.",
          correct: false,
          explanation:
            "Do not backshift the conditionnel présent to imparfait (voulait changes the meaning from 'would like' to 'wanted').",
        },
        {
          text: "Un journaliste a annoncé que le président aurait voulu proposer une nouvelle loi ce mois-ci.",
          correct: false,
          explanation:
            "Conditionnel présent never shifts to conditionnel passé in reported speech, and ce mois-ci should become ce mois-là.",
        },
      ],
      askHint:
        "Tenses that stay unchanged in discours rapporté au passé: imparfait, plus-que-parfait, conditionnel présent, and subjonctif (présent and passé).",
    },
  },
  {
    id: "defi36-nuance-3",
    unitId: "defi-3-6",
    language: "FR",
    exerciseType: "nuance",
    isQuickEligible: true,
    sourceRef: "Défi 3 U6 and discours-raporte-au-passe.pdf",
    payload: {
      prompt:
        "In a formal written news article (discours rapporté au passé), how is « l’année prochaine » best reported when contrasting formality between « suivante » and « d’après »?",
      options: [
        {
          text: "Le blogueur a annoncé qu’un jeune Français traverserait l’Atlantique l’année suivante.",
          correct: true,
          explanation:
            "Correct! Both l’année suivante and l’année d’après are grammatically right, but suivant(e) is more formal and standard in written French (whereas d’après is more everyday/spoken).",
        },
        {
          text: "Le blogueur a annoncé qu’un jeune Français traverserait l’Atlantique l’année d’après.",
          correct: false,
          explanation:
            "« l’année d’après » is grammatically right, but it sounds everyday/spoken rather than formal written journalism (where « l’année suivante » is preferred).",
        },
        {
          text: "Le blogueur a annoncé qu’un jeune Français traverserait l’Atlantique l’année prochaine.",
          correct: false,
          explanation:
            "In discours rapporté au passé, l’année prochaine must shift to l’année suivante (more formal/written) or l’année d’après (more spoken).",
        },
      ],
      askHint:
        "Formality nuance in discours rapporté au passé: suivant(e) is more formal/written and agrees in gender (le mois suivant, la semaine suivante), while d’après is more everyday/spoken and invariable (le mois d’après, la semaine d’après).",
    },
  },
  {
    id: "defi36-nuance-4",
    unitId: "defi-3-6",
    language: "FR",
    exerciseType: "nuance",
    isQuickEligible: true,
    sourceRef: "Défi 3 U6 and discours-raporte-au-passe.pdf",
    payload: {
      prompt:
        "In a formal written news report (discours rapporté au passé), how is « la semaine dernière » best reported when contrasting formality between « précédente » and « d’avant »?",
      options: [
        {
          text: "Le journaliste a déclaré qu’un avion avait disparu la semaine précédente.",
          correct: true,
          explanation:
            "Correct! Both la semaine précédente and la semaine d’avant are valid, but précédent(e) is more formal and preferred in written French (whereas d’avant is more everyday/spoken).",
        },
        {
          text: "Le journaliste a déclaré qu’un avion avait disparu la semaine d’avant.",
          correct: false,
          explanation:
            "« la semaine d’avant » is grammatically right, but it sounds everyday/spoken rather than formal written journalism (where « la semaine précédente » is preferred).",
        },
        {
          text: "Le journaliste a déclaré qu’un avion avait disparu la semaine dernière.",
          correct: false,
          explanation:
            "In discours rapporté au passé, la semaine dernière must shift to la semaine précédente (more formal/written) or la semaine d’avant (more spoken).",
        },
      ],
      askHint:
        "Formality nuance in discours rapporté au passé: précédent(e) is more formal/written and agrees in gender (le mois précédent, la semaine précédente), while d’avant is more everyday/spoken and invariable (le mois d’avant, la semaine d’avant).",
    },
  },
  {
    id: "defi36-nuance-5",
    unitId: "defi-3-6",
    language: "FR",
    exerciseType: "nuance",
    isQuickEligible: true,
    sourceRef: "Défi 3 U6 and discours-raporte-au-passe.pdf",
    payload: {
      prompt:
        "You want to say « The mayor announced a new recycling plan » (referring to the person, not city hall). Which sentence is right?",
      options: [
        {
          text: "La maire a annoncé un nouveau projet de recyclage.",
          correct: true,
          explanation:
            "Correct! Le maire / la maire is the mayor (the person). La mairie is city hall / the municipal government.",
        },
        {
          text: "La mairie a annoncé un nouveau projet de recyclage.",
          correct: false,
          explanation:
            "La mairie means city hall or the municipal government (the institution/building, feminine singular), not the mayor herself.",
        },
        {
          text: "La préfecture a annoncé un nouveau projet de recyclage.",
          correct: false,
          explanation:
            "La préfecture is the regional/departmental administrative office representing the French state, not the mayor.",
        },
      ],
      askHint:
        "Vocabulary nuance in Défi 3 U6 (discours rapporté): la mairie = city hall / municipal government (feminine singular, takes elle), whereas le maire / la maire = the mayor (the person).",
    },
  },
  {
    id: "defi36-produce-2",
    unitId: "defi-3-6",
    language: "FR",
    exerciseType: "produce",
    isQuickEligible: false,
    sourceRef: "Défi 3 U6 - Produce",
    payload: {
      cue: "This neighborhood repair workshop was created by volunteers and is appreciated by everyone.",
      patternHint: "Pattern: [Sujet] + [être conjugué] + [participe passé accordé] + par / de ...",
      placeholder: "Write your own French sentence...",
      sampleAnswer: "Cet atelier de réparation de quartier a été créé par des bénévoles et est apprécié de tous.",
      requiredKeywords: ["a été", "ont été", "est ", "sont ", "par ", "de tous"],
      explanation:
        "Use être + agreed past participle with par for an action’s agent (créé par des bénévoles) and de for a feeling or state (apprécié de tous).",
      askHint: "Remember: passive past participle always agrees with the grammatical subject.",
    },
  },

  // ==================== Défi 3 U7 (Planète pas nette) ====================
  {
    id: "defi37-reading-1",
    unitId: "defi-3-7",
    language: "FR",
    exerciseType: "reading",
    isQuickEligible: true,
    sourceRef: "Défi 3 U7 - Reading",
    payload: {
      instruction: "Read the passage aloud or silently, then reveal the translation.",
      segments: [
        {
          text: "Grâce à la création de jardins partagés, notre quartier est devenu beaucoup plus frais en été, si bien que les voisins s’y retrouvent presque chaque soir. La mairie financera d’autres espaces verts à condition que les habitants participent à leur entretien. N’oublie pas d’apporter des gants au cas où nous planterions de nouveaux arbres demain.",
        },
      ],
      unlockedKanji: [],
      translation:
        "Thanks to the creation of community gardens, our neighborhood has become much cooler in summer, so much so that neighbors gather there almost every evening. City hall will fund more green spaces provided that residents take part in maintaining them. Don’t forget to bring gloves in case we plant new trees tomorrow.",
      askHint:
        "Notice grâce à (positive cause), si bien que (consequence), à condition que + subjonctif (participent), and au cas où + conditionnel (planterions).",
    },
  },
  {
    id: "defi37-speak-1",
    unitId: "defi-3-7",
    language: "FR",
    exerciseType: "speak",
    isQuickEligible: true,
    sourceRef: "Défi 3 U7 - Speaking",
    payload: {
      cue: "Say aloud: Advise someone to bring a reusable bottle in case it gets very hot this afternoon.",
      targetText: "Prends une gourde au cas où il ferait très chaud cet après-midi",
      englishGloss: "Take a reusable bottle in case it gets very hot this afternoon.",
      acceptedKeywords: ["gourde", "cas", "ferait", "chaud"],
      askHint:
        "au cas où is always followed by the conditionnel (il ferait), never the present or future.",
    },
  },
  {
    id: "defi37-transform-1",
    unitId: "defi-3-7",
    language: "FR",
    exerciseType: "transform",
    isQuickEligible: false,
    sourceRef: "Défi 3 U7 - Transform",
    payload: {
      cue: "Rewrite using grâce à + noun (positive cause) instead of parce que",
      sourceSentence: "La qualité de l’air s’est améliorée parce qu’on a développé les pistes cyclables.",
      placeholder: "Type the rewritten French sentence...",
      sampleAnswer: "La qualité de l’air s’est améliorée grâce au développement des pistes cyclables.",
      requiredKeywords: ["grâce à", "grâce au", "grâce aux"],
      explanation:
        "grâce à introduces a positive cause followed by a noun (never a conjugated verb): grâce au développement / grâce aux pistes cyclables.",
      askHint:
        "Nominalize the verb or point directly to the noun: grâce au développement des... or grâce aux pistes cyclables.",
    },
  },
  {
    id: "defi37-produce-1",
    unitId: "defi-3-7",
    language: "FR",
    exerciseType: "produce",
    isQuickEligible: false,
    sourceRef: "Défi 3 U7 - Produce",
    payload: {
      cue: "Recycling works well in our building, so much so that our trash has dropped by half.",
      patternHint: "Pattern: ... à condition que + [subjonctif]  OR  ..., si bien que + [indicatif]",
      placeholder: "Write your own French sentence...",
      sampleAnswer:
        "Le tri des déchets fonctionne bien dans notre immeuble, si bien que nos poubelles ont diminué de moitié.",
      requiredKeywords: ["à condition qu", "si bien qu", "au cas où", "grâce à", "grâce au", "grâce aux"],
      explanation:
        "Use à condition que + subjonctif for a strict requirement, or si bien que + indicatif to highlight a tangible result.",
      askHint:
        "Example: « On réduira notre empreinte carbone à condition que les transports publics soient plus fiables. »",
    },
  },
  {
    id: "defi37-cloze-1",
    unitId: "defi-3-7",
    language: "FR",
    exerciseType: "cloze",
    isQuickEligible: false,
    sourceRef: "Défi 3 U7 - Cloze",
    payload: {
      cue: "Conjugate détruire in the subjonctif présent",
      before: "Les agriculteurs craignent que la sécheresse",
      baseVerb: "détruire",
      after: "leurs récoltes cet été.",
      acceptedAnswers: ["détruise", "ne détruise"],
      answerDisplay: "détruise",
      explanation:
        "After verbs of fear or worry with a new subject (craindre que, avoir peur que), use the subjonctif présent: ils détruisent → qu’elle détruise (optional formal « ne explétif » is also accepted).",
      askHint: "Same subject = craindre de + infinitif. Different subject = craindre que + subjonctif.",
    },
  },
  {
    id: "defi37-nuance-1",
    unitId: "defi-3-7",
    language: "FR",
    exerciseType: "nuance",
    isQuickEligible: true,
    sourceRef: "Défi 3 U7 - Nuance",
    payload: {
      prompt:
        "Which recycling rule accurately means “All packaging goes in the yellow bin, including cardboard boxes, except glass”?",
      options: [
        {
          text: "Tous les emballages vont dans le bac jaune, y compris les boîtes en carton, sauf le verre.",
          correct: true,
          explanation:
            "Correct! y compris marks inclusion (“including”) and sauf marks exclusion (“except”).",
        },
        {
          text: "Tous les emballages vont dans le bac jaune, sauf les boîtes en carton, y compris le verre.",
          correct: false,
          explanation:
            "This reverses the rule: it excludes cardboard boxes and includes glass.",
        },
        {
          text: "Tous les emballages vont dans le bac jaune, excepté les boîtes en carton, à l’exception du verre.",
          correct: false,
          explanation:
            "Both excepté and à l’exception de express exclusion, so neither one translates “including”.",
        },
      ],
      askHint: "Inclusion: y compris / inclus. Exclusion: sauf / excepté / à l’exception de.",
    },
  },
  {
    id: "defi37-transform-2",
    unitId: "defi-3-7",
    language: "FR",
    exerciseType: "transform",
    isQuickEligible: false,
    sourceRef: "Défi 3 U7 - Transform",
    payload: {
      cue: "Rewrite using faute de + noun (due to a lack of) instead of parce qu’il n’y avait pas",
      sourceSentence: "Le projet écologique a été reporté parce qu’il n’y avait pas assez de financements.",
      placeholder: "Type the rewritten French sentence...",
      sampleAnswer: "Le projet écologique a été reporté faute de financements.",
      requiredKeywords: ["faute de", "financements"],
      explanation:
        "faute de + bare noun (no article!) cleanly expresses a missing cause (“for lack of funding”).",
      askHint: "Drop the article after faute de: faute de temps, faute de moyens, faute de financements.",
    },
  },
  {
    id: "defi37-produce-2",
    unitId: "defi-3-7",
    language: "FR",
    exerciseType: "produce",
    isQuickEligible: false,
    sourceRef: "Défi 3 U7 - Produce",
    payload: {
      cue: "I am afraid that summers will become too hot in our region.",
      patternHint: "Pattern: J’ai peur que / Je crains que + [sujet] + [subjonctif présent]",
      placeholder: "Write your own French sentence...",
      sampleAnswer: "J’ai peur que les étés deviennent trop chauds dans notre région.",
      requiredKeywords: ["peur qu", "crains qu", "craignons qu", "craignent qu"],
      explanation:
        "Expressing fear or anxiety about a different subject (avoir peur que, craindre que) requires the subjonctif présent (deviennent, disparaissent, manquent).",
      askHint: "Note: French has no future subjunctive, so use the subjonctif présent even for future fears.",
    },
  },

  // ==================== Défi 3 U8 (Au boulot !) ====================
  {
    id: "defi38-listen-1",
    unitId: "defi-3-8",
    language: "FR",
    exerciseType: "listen",
    isQuickEligible: true,
    sourceRef: "Défi 3 U8 - Listening",
    payload: {
      askHint:
        "Listen for workplace opposition (alors que, en revanche) and certainty vs. doubt (je trouve que + indicatif vs. je ne pense pas que + subjonctif).",
      variants: [
        {
          audioText:
            "Dans notre équipe, Marc adore travailler en présentiel tous les jours, alors que Sophie préfère organiser ses dossiers en télétravail.",
          question: "Quelle est la différence entre Marc et Sophie ?",
          correctAnswer:
            "Marc aime venir au bureau, Sophie préfère travailler chez elle",
          distractors: [
            "Ils travaillent tous les deux à distance depuis peu",
            "Sophie vient au bureau tous les jours, Marc reste chez lui",
            "Le télétravail est interdit dans toute leur équipe",
          ],
          transcript:
            "Dans notre équipe, Marc adore travailler en présentiel tous les jours, alors que Sophie préfère organiser ses dossiers en télétravail.",
          english:
            "On our team, Marc loves working in person every day, whereas Sophie prefers organizing her files remotely.",
          note: "alors que + indicatif: direct opposition between two facts",
        },
        {
          audioText:
            "Je trouve que cette offre d’emploi est vraiment intéressante, mais je ne pense pas que le salaire soit à la hauteur du poste.",
          question: "Quelle est la réserve de cette personne sur l’offre ?",
          correctAnswer:
            "Le poste lui plaît, mais la rémunération semble insuffisante",
          distractors: [
            "Le salaire est élevé, mais les missions semblent ennuyeuses",
            "Elle est certaine d’obtenir une augmentation le mois prochain",
            "Elle a refusé le poste à cause du trajet",
          ],
          transcript:
            "Je trouve que cette offre d’emploi est vraiment intéressante, mais je ne pense pas que le salaire soit à la hauteur du poste.",
          english:
            "I find this job offer really interesting, but I don’t think the salary matches the role.",
          note: "je trouve que + indicatif (est) vs. je ne pense pas que + subjonctif (soit)",
        },
        {
          audioText:
            "Ce nouvel emploi demande des horaires un peu plus longs. En revanche, j’ai beaucoup plus d’autonomie sur mes projets.",
          question: "Quel est le point positif de ce nouveau poste ?",
          correctAnswer:
            "Plus de liberté pour gérer ses projets",
          distractors: [
            "Des journées plus courtes, mais moins libres",
            "Moins d’heures et deux fois plus de congés",
            "Un manque d’indépendance qui donne envie de partir",
          ],
          transcript:
            "Ce nouvel emploi demande des horaires un peu plus longs. En revanche, j’ai beaucoup plus d’autonomie sur mes projets.",
          english:
            "This new job requires slightly longer hours. On the other hand, I have much more autonomy on my projects.",
          note: "en revanche: on the other hand (balanced workplace contrast)",
        },
      ],
    },
  },
  {
    id: "defi38-reading-1",
    unitId: "defi-3-8",
    language: "FR",
    exerciseType: "reading",
    isQuickEligible: true,
    sourceRef: "Défi 3 U8 - Reading",
    payload: {
      instruction: "Read the passage aloud or silently, then reveal the translation.",
      segments: [
        {
          text: "Depuis la semaine de quatre jours, les réunions sont plus courtes, tandis que la concentration au bureau s’est nettement améliorée. Je pense que ce modèle convient bien aux petites entreprises. En revanche, je ne crois pas qu’il puisse s’appliquer facilement à tous les secteurs. J’espère néanmoins que notre direction prolongera l’expérience après l’été.",
        },
      ],
      unlockedKanji: [],
      translation:
        "Since the four-day workweek, meetings are shorter, whereas focus at the office has clearly improved. I think this model suits small companies well. On the other hand, I don’t believe it can easily apply to every sector. I still hope our management will extend the trial after the summer.",
      askHint:
        "Watch the mood shifts: je pense que + indicatif (convient), je ne crois pas que + subjonctif (puisse), and j’espère que + indicatif/futur (prolongera).",
    },
  },
  {
    id: "defi38-speak-1",
    unitId: "defi-3-8",
    language: "FR",
    exerciseType: "speak",
    isQuickEligible: true,
    sourceRef: "Défi 3 U8 - Speaking",
    payload: {
      cue: "Say aloud: Express polite doubt about finishing a file before Friday using je ne pense pas que.",
      targetText: "Je ne pense pas que nous puissions finir ce dossier avant vendredi",
      englishGloss: "I don’t think we can finish this file before Friday.",
      acceptedKeywords: ["pense", "puissions", "finir", "vendredi"],
      askHint:
        "Negative penser que expresses doubt, triggering the subjonctif (pouvoir → que nous puissions).",
    },
  },
  {
    id: "defi38-nuance-1",
    unitId: "defi-3-8",
    language: "FR",
    exerciseType: "nuance",
    isQuickEligible: true,
    sourceRef: "Défi 3 U8 - Nuance",
    payload: {
      prompt:
        "Which sentence correctly handles indicative vs. subjunctive with espérer que and ne pas penser que?",
      options: [
        {
          text: "J’espère que l’entretien se passera bien, mais je ne pense pas qu’ils répondent dès demain.",
          correct: true,
          explanation:
            "Correct! espérer que takes the indicative (futur simple: se passera), while negative je ne pense pas que takes the subjonctif (répondent).",
        },
        {
          text: "J’espère que l’entretien se passe bien, mais je ne pense pas qu’ils répondront dès demain.",
          correct: false,
          explanation:
            "After negative je ne pense pas que, doubt calls for the subjonctif (répondent) rather than the future indicative.",
        },
        {
          text: "J’espère que l’entretien soit bien passé, mais je pense qu’il faille attendre.",
          correct: false,
          explanation:
            "Both moods are flipped: espérer que takes the indicative, and affirmative je pense que also takes the indicative (qu’il faut).",
        },
      ],
      askHint:
        "Classic French trap: espérer que always takes the indicative (never subjunctive), unlike souhaiter que.",
    },
  },
  {
    id: "defi38-cloze-1",
    unitId: "defi-3-8",
    language: "FR",
    exerciseType: "cloze",
    isQuickEligible: false,
    sourceRef: "Défi 3 U8 - Cloze",
    payload: {
      cue: "Conjugate être in the right mood",
      before: "Le projet est ambitieux, mais je ne crois pas que ce délai",
      baseVerb: "être",
      after: "suffisant.",
      acceptedAnswers: ["soit"],
      answerDisplay: "soit",
      explanation:
        "Negative croire que expresses doubt and triggers the subjonctif présent: être → qu’il soit.",
      askHint:
        "Affirmative: je crois que c’est suffisant (indicatif). Negative: je ne crois pas que ce soit suffisant (subjonctif).",
    },
  },
  {
    id: "defi38-transform-1",
    unitId: "defi-3-8",
    language: "FR",
    exerciseType: "transform",
    isQuickEligible: false,
    sourceRef: "Défi 3 U8 - Transform",
    payload: {
      cue: "Turn this affirmative opinion into a negative one, switching from indicatif to subjonctif",
      sourceSentence: "Je pense que le télétravail est adapté à tous les métiers.",
      placeholder: "Type the rewritten French sentence...",
      sampleAnswer: "Je ne pense pas que le télétravail soit adapté à tous les métiers.",
      requiredKeywords: ["ne pense pas qu", "soit"],
      explanation:
        "Negating penser que shifts the subordinate clause from indicative (est) to subjonctif présent (soit).",
      askHint: "Je pense que + indicatif (est) → Je ne pense pas que + subjonctif (soit).",
    },
  },
  {
    id: "defi38-produce-1",
    unitId: "defi-3-8",
    language: "FR",
    exerciseType: "produce",
    isQuickEligible: false,
    sourceRef: "Défi 3 U8 - Produce",
    payload: {
      cue: "I am very productive early in the morning, whereas my colleagues prefer working in the afternoon.",
      patternHint:
        "Pattern: [Fact A], alors que / tandis que [Fact B]  OR  [Fact A] / en revanche, [Fact B]",
      placeholder: "Write your own French sentence...",
      sampleAnswer:
        "Je suis très efficace le matin tôt, alors que mes collègues préfèrent travailler l’après-midi.",
      requiredKeywords: ["alors qu", "tandis qu", "en revanche", "au contraire"],
      explanation:
        "alors que and tandis que take the indicative to contrast two parallel facts. En revanche balances an advantage against a drawback.",
      askHint:
        "Unlike bien que (+ subjonctif), alors que and tandis que always use the indicative.",
    },
  },
  {
    id: "defi38-cloze-2",
    unitId: "defi-3-8",
    language: "FR",
    exerciseType: "cloze",
    isQuickEligible: false,
    sourceRef: "Défi 3 U8 - Cloze",
    payload: {
      cue: "Conjugate prendre in the subjonctif présent",
      before: "Les salariés exigent que la direction",
      baseVerb: "prendre",
      after: "des mesures concrètes contre le bruit.",
      acceptedAnswers: ["prenne"],
      answerDisplay: "prenne",
      explanation:
        "Verbs of will or demand (exiger que, réclamer que, souhaiter que) with two different subjects trigger the subjonctif présent: ils prennent → qu’elle prenne.",
      askHint: "Take the ils/elles present stem (prenn-) and add -e for il/elle.",
    },
  },
  {
    id: "defi38-nuance-2",
    unitId: "defi-3-8",
    language: "FR",
    exerciseType: "nuance",
    isQuickEligible: true,
    sourceRef: "Défi 3 U8 - Nuance",
    payload: {
      prompt:
        "Choose the correct mise en relief for “What employees need most is genuine recognition” (avoir besoin de):",
      options: [
        {
          text: "Ce dont les employés ont le plus besoin, c’est d’une vraie reconnaissance.",
          correct: true,
          explanation:
            "Correct! Because avoir besoin takes the preposition de, mise en relief uses ce dont (and repeats de before the noun).",
        },
        {
          text: "Ce que les employés ont le plus besoin, c’est d’une vraie reconnaissance.",
          correct: false,
          explanation:
            "ce que replaces a direct object without a preposition, whereas avoir besoin de requires ce dont.",
        },
        {
          text: "Ce qui les employés ont le plus besoin, c’est une vraie reconnaissance.",
          correct: false,
          explanation:
            "ce qui is only used as the subject directly before a verb, not with avoir besoin de.",
        },
      ],
      askHint: "Check the verb’s preposition: verb + de (avoir besoin de, être fier de, parler de) → ce dont ... c’est de.",
    },
  },
  {
    id: "defi38-transform-2",
    unitId: "defi-3-8",
    language: "FR",
    exerciseType: "transform",
    isQuickEligible: false,
    sourceRef: "Défi 3 U8 - Transform",
    payload: {
      cue: "Rewrite the cause clause using the participe présent composé.",
      sourceSentence: "Comme il n’a reçu aucune réponse à sa lettre, il a relancé la mairie.",
      placeholder: "Type the rewritten French sentence...",
      sampleAnswer: "N’ayant reçu aucune réponse à sa lettre, il a relancé la mairie.",
      requiredKeywords: ["ayant reçu", "relancé"],
      explanation:
        "The participe présent composé (ayant + past participle) expresses a prior cause formally when both clauses share the same subject. Negation wraps around ayant (n’ayant reçu aucune).",
      askHint: "Drop comme + subject, turn a reçu into ayant reçu, and wrap n’... aucune around ayant.",
    },
  },
  {
    id: "defi38-produce-2",
    unitId: "defi-3-8",
    language: "FR",
    exerciseType: "produce",
    isQuickEligible: false,
    sourceRef: "Défi 3 U8 - Produce",
    payload: {
      cue: "According to this study, nearly half of employees would prefer a four-day week.",
      patternHint: "Pattern: Selon cette étude / D’après ce rapport, ... + [conditionnel présent]",
      placeholder: "Write your own French sentence...",
      sampleAnswer:
        "Selon cette étude, près de la moitié des salariés préféreraient une semaine de quatre jours.",
      requiredKeywords: ["selon", "d’après", "d'après", "rais", "rait", "rions", "riez", "raient"],
      explanation:
        "Journalistic French uses the conditionnel présent with selon or d’après to report unverified figures or survey findings cautiously.",
      askHint: "Example: « D’après ce rapport, trois salariés sur dix seraient prêts à changer de métier. »",
    },
  },

  // ==================== Défi 3 U9 (S’engager pour demain) ====================
  {
    id: "defi39-listen-1",
    unitId: "defi-3-9",
    language: "FR",
    exerciseType: "listen",
    isQuickEligible: true,
    sourceRef: "Défi 3 U9 - Listening",
    payload: {
      askHint:
        "Listen for futur antérieur (dès que + aura + participe passé) and argumentation linkers (certes... mais, d’une part... d’autre part, en somme).",
      variants: [
        {
          audioText:
            "Dès que notre association aura réuni suffisamment de bénévoles, nous lancerons les cours gratuits dans le quartier.",
          question: "Quand l’association ouvrira-t-elle les cours gratuits ?",
          correctAnswer: "Aussitôt qu’elle aura recruté assez de volontaires",
          distractors: [
            "Tout de suite, sans attendre de nouveaux bénévoles",
            "Après la construction d’une nouvelle école dans le quartier",
            "Le mois dernier, à la fin de la formation",
          ],
          transcript:
            "Dès que notre association aura réuni suffisamment de bénévoles, nous lancerons les cours gratuits dans le quartier.",
          english:
            "As soon as our association has gathered enough volunteers, we will launch the free classes in the neighborhood.",
          note: "dès que + futur antérieur (aura réuni) → futur simple (lancerons)",
        },
        {
          audioText:
            "Certes, s’engager comme bénévole demande un peu de temps chaque semaine, mais cela apporte un vrai sentiment d’utilité.",
          question: "Que pense cette personne de l’engagement bénévole ?",
          correctAnswer: "Cela prend du temps, mais on se sent utile",
          distractors: [
            "Cela demande trop d’efforts pour être vraiment satisfaisant",
            "Cela ne prend presque aucun temps et rapporte de l’argent",
            "C’est réservé aux personnes qui n’ont pas d’emploi",
          ],
          transcript:
            "Certes, s’engager comme bénévole demande un peu de temps chaque semaine, mais cela apporte un vrai sentiment d’utilité.",
          english:
            "Admittedly, volunteering takes a bit of time each week, but it brings a genuine sense of usefulness.",
          note: "certes ..., mais ... balanced concession in an argument",
        },
        {
          audioText:
            "D’une part, cette initiative réduit le gaspillage alimentaire. D’autre part, elle aide les étudiants à manger équilibré. En somme, tout le monde y gagne.",
          question: "Comment résume-t-on le bilan de cette initiative ?",
          correctAnswer: "Moins de gaspillage et de meilleurs repas pour les étudiants",
          distractors: [
            "Moins de pertes, mais des repas trop chers pour les étudiants",
            "Des économies pour les étudiants, mais plus de déchets",
            "Un projet qui profite uniquement aux supermarchés locaux",
          ],
          transcript:
            "D’une part, cette initiative réduit le gaspillage alimentaire. D’autre part, elle aide les étudiants à manger équilibré. En somme, tout le monde y gagne.",
          english:
            "On the one hand, this initiative reduces food waste. On the other hand, it helps students eat a balanced diet. In short, everyone wins.",
          note: "d’une part ... d’autre part ... en somme: structured argumentation",
        },
      ],
    },
  },
  {
    id: "defi39-reading-1",
    unitId: "defi-3-9",
    language: "FR",
    exerciseType: "reading",
    isQuickEligible: true,
    sourceRef: "Défi 3 U9 - Reading",
    payload: {
      instruction: "Read the passage aloud or silently, then reveal the translation.",
      segments: [
        {
          text: "Certes, une action citoyenne locale ne résout pas tous les défis mondiaux, mais elle crée des liens concrets entre voisins. D’une part, chacun partage ses compétences. D’autre part, les projets collectifs redonnent confiance en l’avenir. Quand nous aurons multiplié ces initiatives dans chaque quartier, la ville sera bien plus solidaire.",
        },
      ],
      unlockedKanji: [],
      translation:
        "Admittedly, local civic action doesn’t solve every global challenge, yet it creates concrete bonds between neighbors. On the one hand, everyone shares their skills. On the other hand, collective projects restore confidence in the future. Once we have multiplied these initiatives in every neighborhood, the city will be far more supportive.",
      askHint:
        "Notice the B1/B2 essay arc: certes... mais, d’une part... d’autre part, and quand + futur antérieur (aurons multiplié) → futur simple (sera).",
    },
  },
  {
    id: "defi39-speak-1",
    unitId: "defi-3-9",
    language: "FR",
    exerciseType: "speak",
    isQuickEligible: true,
    sourceRef: "Défi 3 U9 - Speaking",
    payload: {
      cue: "Say aloud: State a future milestone using quand + futur antérieur followed by futur simple.",
      targetText: "Quand nous aurons terminé ce projet, nous organiserons une grande fête",
      englishGloss: "When we have finished this project, we will organize a big celebration.",
      acceptedKeywords: ["aurons", "terminé", "projet", "organiserons"],
      askHint:
        "After quand or dès que for a future milestone, French uses the futur antérieur (aurons terminé), never the present.",
    },
  },
  {
    id: "defi39-nuance-1",
    unitId: "defi-3-9",
    language: "FR",
    exerciseType: "nuance",
    isQuickEligible: true,
    sourceRef: "Défi 3 U9 - Nuance",
    payload: {
      prompt:
        "Which connector best introduces a concise wrap-up sentence at the end of a debate or essay (“In short, civic engagement benefits everyone”)?",
      options: [
        {
          text: "En somme, l’engagement citoyen profite à toute la société.",
          correct: true,
          explanation:
            "Correct! En somme (in short / all in all) cleanly summarizes an argument at the end.",
        },
        {
          text: "D’une part, l’engagement citoyen profite à toute la société.",
          correct: false,
          explanation:
            "D’une part opens the first half of a two-part argument (paired with d’autre part), not a final conclusion.",
        },
        {
          text: "Certes, l’engagement citoyen profite à toute la société.",
          correct: false,
          explanation:
            "Certes introduces a concession that expects a contrast (mais / cependant), not a wrap-up.",
        },
      ],
      askHint:
        "Map your connectors: d’une part / d’autre part (two sides), certes / mais (concession), en somme / en bref (conclusion).",
    },
  },
  {
    id: "defi39-cloze-1",
    unitId: "defi-3-9",
    language: "FR",
    exerciseType: "cloze",
    isQuickEligible: false,
    sourceRef: "Défi 3 U9 - Cloze",
    payload: {
      cue: "Conjugate finir in the futur antérieur (tu) to show completion before a future action",
      before: "Dès que tu",
      baseVerb: "finir",
      after: "ton rapport, nous l’enverrons au comité.",
      acceptedAnswers: ["auras fini"],
      answerDisplay: "auras fini",
      explanation:
        "Futur antérieur = auxiliary avoir/être in futur simple (tu auras) + past participle (fini).",
      askHint:
        "English uses present perfect (“as soon as you have finished”), while French requires futur antérieur (dès que tu auras fini).",
    },
  },
  {
    id: "defi39-transform-1",
    unitId: "defi-3-9",
    language: "FR",
    exerciseType: "transform",
    isQuickEligible: false,
    sourceRef: "Défi 3 U9 - Transform",
    payload: {
      cue: "Combine these two future events using quand + futur antérieur for the earlier action",
      sourceSentence: "Les bénévoles nettoieront la plage. Ensuite, ils trieront les déchets.",
      placeholder: "Type the rewritten French sentence...",
      sampleAnswer: "Quand les bénévoles auront nettoyé la plage, ils trieront les déchets.",
      requiredKeywords: ["auront nettoyé", "trieront"],
      explanation:
        "Put the action completed first into the futur antérieur (auront nettoyé) after quand / dès que, and keep the subsequent action in the futur simple (trieront).",
      askHint: "Futur antérieur = futur simple of avoir/être (auront) + past participle (nettoyé).",
    },
  },
  {
    id: "defi39-produce-1",
    unitId: "defi-3-9",
    language: "FR",
    exerciseType: "produce",
    isQuickEligible: false,
    sourceRef: "Défi 3 U9 - Produce",
    payload: {
      cue: "Admittedly, changing our habits takes a collective effort, but it’s the only way to protect the future.",
      patternHint:
        "Pattern: Certes, [concession], mais [main point]  OR  D’une part, [arg 1]. D’autre part, [arg 2].",
      placeholder: "Write your own French sentence...",
      sampleAnswer:
        "Certes, changer nos habitudes demande un effort collectif, mais c’est le seul moyen de protéger l’avenir.",
      requiredKeywords: [
        "certes",
        "mais",
        "d’une part",
        "d'une part",
        "d’autre part",
        "d'autre part",
        "en somme",
      ],
      explanation:
        "Pairing certes with mais acknowledges a counterargument before landing your thesis. A hallmark of persuasive B1/B2 French.",
      askHint: "You can also finish with « En somme, ... » to tie your two arguments together.",
    },
  },
  {
    id: "defi39-cloze-2",
    unitId: "defi-3-9",
    language: "FR",
    exerciseType: "cloze",
    isQuickEligible: false,
    sourceRef: "Défi 3 U9 - Cloze",
    payload: {
      cue: "Conjugate devoir in the conditionnel passé (nous) to express a past regret or reproach",
      before: "Nous",
      baseVerb: "devoir",
      after: "agir plus tôt pour protéger cette forêt.",
      acceptedAnswers: ["aurions dû"],
      answerDisplay: "aurions dû",
      explanation:
        "Use the conditionnel passé of devoir (avoir in conditionnel présent + dû) to express « should have » in the past.",
      askHint: "Conditionnel présent of avoir (nous aurions) + past participle of devoir (dû).",
    },
  },
  {
    id: "defi39-nuance-2",
    unitId: "defi-3-9",
    language: "FR",
    exerciseType: "nuance",
    isQuickEligible: true,
    sourceRef: "Défi 3 U9 - Nuance",
    payload: {
      prompt:
        "Which sentence respects the French mood rule for avant que (+ subjonctif) and après que (+ indicatif)?",
      options: [
        {
          text: "Avant que la loi soit votée, le débat a duré des mois, et après qu’elle est passée, les associations ont célébré.",
          correct: true,
          explanation:
            "Correct! Avant que always takes the subjonctif (soit votée), whereas après que takes the indicatif (est passée) because the event is already real.",
        },
        {
          text: "Avant que la loi est votée, le débat a duré des mois, et après qu’elle soit passée, les associations ont célébré.",
          correct: false,
          explanation:
            "Both moods are reversed here: avant que requires the subjonctif, while après que takes the indicatif.",
        },
        {
          text: "Avant que la loi soit votée, le débat a duré des mois, et après qu’elle soit passée, les associations ont célébré.",
          correct: false,
          explanation:
            "In standard grammar, après que takes the indicatif (est passée), not the subjonctif, since the action has already occurred.",
        },
      ],
      askHint: "Memory hook: before it happens (avant que) = uncertain → subjonctif. After it happened (après que) = fact → indicatif.",
    },
  },
  {
    id: "defi39-transform-2",
    unitId: "defi-3-9",
    language: "FR",
    exerciseType: "transform",
    isQuickEligible: false,
    sourceRef: "Défi 3 U9 - Transform",
    payload: {
      cue: "Rewrite as an unrealized past hypothesis using si + plus-que-parfait and conditionnel passé",
      sourceSentence: "Elle n’a pas connu cette association, donc elle ne s’est pas portée volontaire.",
      placeholder: "Type the rewritten French sentence...",
      sampleAnswer: "Si elle avait connu cette association, elle se serait portée volontaire.",
      requiredKeywords: ["si elle avait connu", "serait portée"],
      explanation:
        "For an imaginary past outcome, pair si + plus-que-parfait (avait connu) with the conditionnel passé (se serait portée).",
      askHint: "Never put conditionnel right after si: Si + plus-que-parfait, ... conditionnel passé.",
    },
  },
  {
    id: "defi39-produce-2",
    unitId: "defi-3-9",
    language: "FR",
    exerciseType: "produce",
    isQuickEligible: false,
    sourceRef: "Défi 3 U9 - Produce",
    payload: {
      cue: "It is essential that citizens stay informed and take part in local decisions.",
      patternHint: "Pattern: Il est essentiel / indispensable / primordial que + [sujet] + [subjonctif présent]",
      placeholder: "Write your own French sentence...",
      sampleAnswer: "Il est essentiel que les citoyens restent informés et participent aux décisions locales.",
      requiredKeywords: ["essentiel qu", "indispensable qu", "primordial qu", "important qu", "nécessaire qu"],
      explanation:
        "Impersonal necessity expressions with que (il est indispensable que, il est primordial que) always trigger the subjonctif présent.",
      askHint: "Use de + infinitif for a general rule, or que + subjonctif when naming who must act.",
    },
  },
];
