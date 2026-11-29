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
    sourceRef: "Défi 3 U1 · Reading",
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
    sourceRef: "Défi 3 U1 · Speaking",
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
    sourceRef: "Défi 3 U1 · Cloze",
    payload: {
      cue: "Conjugate être in the subjonctif présent after a feeling with two different subjects",
      before: "Elle est très heureuse que ses amis",
      baseVerb: "être",
      after: "présents pour son départ.",
      acceptedAnswers: ["soient"],
      answerDisplay: "soient",
      explanation:
        "After être heureux/heureuse que with a new subject (ses amis), use the subjonctif présent: être → qu’ils soient.",
      askHint:
        "Same subject = être heureux de + infinitif; different subject = être heureux que + subjonctif.",
    },
  },
  {
    id: "defi31-transform-1",
    unitId: "defi-3-1",
    language: "FR",
    exerciseType: "transform",
    isQuickEligible: false,
    sourceRef: "Défi 3 U1 · Transform",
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
    sourceRef: "Défi 3 U1 · Produce",
    payload: {
      cue: "Write 1 sentence contrasting a past habit (avant + imparfait) with a specific change you made (passé composé).",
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

  // ==================== Défi 3 U2 (Traditions et contes) ====================
  {
    id: "defi32-reading-1",
    unitId: "defi-3-2",
    language: "FR",
    exerciseType: "reading",
    isQuickEligible: true,
    sourceRef: "Défi 3 U2 · Reading",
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
    sourceRef: "Défi 3 U2 · Speaking",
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
    sourceRef: "Défi 3 U2 · Nuance",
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
      askHint: "Quick check: verb right after → ce qui; subject + verb after → ce que.",
    },
  },
  {
    id: "defi32-transform-1",
    unitId: "defi-3-2",
    language: "FR",
    exerciseType: "transform",
    isQuickEligible: false,
    sourceRef: "Défi 3 U2 · Transform",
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
    sourceRef: "Défi 3 U2 · Produce",
    payload: {
      cue: "Write 1 sentence saying what we need to do to keep a cultural tradition alive, using il faut que + subjonctif.",
      patternHint: "Pattern: Il faut que nous / on + [subjonctif présent]...",
      placeholder: "Write your own French sentence...",
      sampleAnswer: "Il faut que nous prenions le temps de raconter nos histoires aux plus jeunes.",
      requiredKeywords: ["il faut que", "faut qu’", "faut qu'"],
      explanation:
        "Il faut que always triggers the subjonctif présent (e.g., que nous prenions, que l’on protège, qu’ils apprennent).",
      askHint: "Remember nous/vous subjunctive ends in -ions/-iez (prenions, fassions, soyons).",
    },
  },

  // ==================== Défi 3 U3 (Les mots venus d’ailleurs) ====================
  {
    id: "defi33-reading-1",
    unitId: "defi-3-3",
    language: "FR",
    exerciseType: "reading",
    isQuickEligible: true,
    sourceRef: "Défi 3 U3 · Reading",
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
    sourceRef: "Défi 3 U3 · Speaking",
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
    sourceRef: "Défi 3 U3 · Nuance",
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
    sourceRef: "Défi 3 U3 · Produce",
    payload: {
      cue: "Write 1 hypothetical sentence about learning or speaking another language (si + imparfait → conditionnel présent).",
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

  // ==================== Défi 3 U4 (Bêtes de scène) ====================
  {
    id: "defi34-reading-1",
    unitId: "defi-3-4",
    language: "FR",
    exerciseType: "reading",
    isQuickEligible: true,
    sourceRef: "Défi 3 U4 · Reading",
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
    sourceRef: "Défi 3 U4 · Nuance",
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
            "Never put an infinitive after en — the gérondif always takes the -ant form (en répétant).",
        },
        {
          text: "En répétant chaque soir, le public l’a applaudie.",
          correct: false,
          explanation:
            "A gérondif must share the same subject as the main verb; here the sentence makes it sound like the audience was rehearsing.",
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
    sourceRef: "Défi 3 U4 · Transform",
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
    sourceRef: "Défi 3 U4 · Produce",
    payload: {
      cue: "Write 1 sentence about a show, movie, or outing where something had already happened before you arrived (plus-que-parfait).",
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

  // ==================== Défi 3 U5 (Tous connectés !) ====================
  {
    id: "defi35-reading-1",
    unitId: "defi-3-5",
    language: "FR",
    exerciseType: "reading",
    isQuickEligible: true,
    sourceRef: "Défi 3 U5 · Reading",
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

  // ==================== Défi 3 U6 (À consommer avec modération) ====================
  {
    id: "defi36-reading-1",
    unitId: "defi-3-6",
    language: "FR",
    exerciseType: "reading",
    isQuickEligible: true,
    sourceRef: "Défi 3 U6 · Reading",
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
        "Look for passive voice (sont triés par) and past reported speech backshifts (avait lancé = plus-que-parfait; préféraient = imparfait).",
    },
  },
  {
    id: "defi36-produce-1",
    unitId: "defi-3-6",
    language: "FR",
    exerciseType: "produce",
    isQuickEligible: false,
    sourceRef: "Défi 3 U6 · Produce",
    payload: {
      cue: "Report something a friend or journalist told you in the past using discours rapporté au passé (tense backshift).",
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
        "After a past reporting verb (a dit, a expliqué), shift présent → imparfait, passé composé → plus-que-parfait, and futur simple → conditionnel présent.",
      askHint:
        "Example: « Il m’a promis qu’il réduirait ses achats en ligne » (futur → conditionnel).",
    },
  },

  // ==================== Défi 3 U7 (Planète pas nette) ====================
  {
    id: "defi37-reading-1",
    unitId: "defi-3-7",
    language: "FR",
    exerciseType: "reading",
    isQuickEligible: true,
    sourceRef: "Défi 3 U7 · Reading",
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
    sourceRef: "Défi 3 U7 · Speaking",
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
    sourceRef: "Défi 3 U7 · Transform",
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
    sourceRef: "Défi 3 U7 · Produce",
    payload: {
      cue: "Write 1 sentence about protecting the environment using either à condition que + subjonctif OR si bien que (consequence).",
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

  // ==================== Défi 3 U8 (Au boulot !) ====================
  {
    id: "defi38-listen-1",
    unitId: "defi-3-8",
    language: "FR",
    exerciseType: "listen",
    isQuickEligible: true,
    sourceRef: "Défi 3 U8 · Listening",
    payload: {
      askHint:
        "Listen for workplace opposition (alors que, en revanche) and certainty vs. doubt (je trouve que + indicatif vs. je ne pense pas que + subjonctif).",
      variants: [
        {
          audioText:
            "Dans notre équipe, Marc adore travailler en présentiel tous les jours, alors que Sophie préfère organiser ses dossiers en télétravail.",
          question: "How do Marc and Sophie’s work preferences compare?",
          correctAnswer:
            "Marc loves working in person every day, whereas Sophie prefers handling her files remotely",
          distractors: [
            "Both Marc and Sophie recently switched to full-time remote work",
            "Sophie insists on coming to the office daily while Marc works from home",
            "Neither of them is allowed to work remotely on this team",
          ],
          transcript:
            "Dans notre équipe, Marc adore travailler en présentiel tous les jours, alors que Sophie préfère organiser ses dossiers en télétravail.",
          english:
            "On our team, Marc loves working in person every day, whereas Sophie prefers organizing her files remotely.",
          note: "alors que + indicatif — direct opposition between two facts",
        },
        {
          audioText:
            "Je trouve que cette offre d’emploi est vraiment intéressante, mais je ne pense pas que le salaire soit à la hauteur du poste.",
          question: "What is the speaker’s reservation about the job offer?",
          correctAnswer:
            "They find the role interesting, but don’t think the salary matches the position",
          distractors: [
            "They think the salary is generous, though the role sounds boring",
            "They are certain the company will raise the salary next month",
            "They already turned down the offer because of the long commute",
          ],
          transcript:
            "Je trouve que cette offre d’emploi est vraiment intéressante, mais je ne pense pas que le salaire soit à la hauteur du poste.",
          english:
            "I find this job offer really interesting, but I don’t think the salary matches the role.",
          note: "je trouve que + indicatif (est) vs. je ne pense pas que + subjonctif (soit)",
        },
        {
          audioText:
            "Ce nouvel emploi demande des horaires un peu plus longs ; en revanche, j’ai beaucoup plus d’autonomie sur mes projets.",
          question: "What upside does the speaker highlight about their new job?",
          correctAnswer:
            "They have much more autonomy on their projects, offsetting the longer hours",
          distractors: [
            "They work much shorter hours even though they have less freedom",
            "They have both shorter hours and twice as many vacation days",
            "They have no autonomy and are thinking of quitting soon",
          ],
          transcript:
            "Ce nouvel emploi demande des horaires un peu plus longs ; en revanche, j’ai beaucoup plus d’autonomie sur mes projets.",
          english:
            "This new job requires slightly longer hours; on the other hand, I have much more autonomy on my projects.",
          note: "en revanche — on the other hand (balanced workplace contrast)",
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
    sourceRef: "Défi 3 U8 · Reading",
    payload: {
      instruction: "Read the passage aloud or silently, then reveal the translation.",
      segments: [
        {
          text: "Depuis la semaine de quatre jours, les réunions sont plus courtes, tandis que la concentration au bureau s’est nettement améliorée. Je pense que ce modèle convient bien aux petites entreprises ; en revanche, je ne crois pas qu’il puisse s’appliquer facilement à tous les secteurs. J’espère néanmoins que notre direction prolongera l’expérience après l’été.",
        },
      ],
      unlockedKanji: [],
      translation:
        "Since the four-day workweek, meetings are shorter, whereas focus at the office has clearly improved. I think this model suits small companies well; on the other hand, I don’t believe it can easily apply to every sector. I still hope our management will extend the trial after the summer.",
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
    sourceRef: "Défi 3 U8 · Speaking",
    payload: {
      cue: "Say aloud: Express polite doubt about finishing a file before Friday using je ne pense pas que + subjonctif.",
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
    sourceRef: "Défi 3 U8 · Nuance",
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
    sourceRef: "Défi 3 U8 · Cloze",
    payload: {
      cue: "Conjugate être in the right mood after negative “je ne crois pas que”",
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
    sourceRef: "Défi 3 U8 · Transform",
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
    sourceRef: "Défi 3 U8 · Produce",
    payload: {
      cue: "Write 1 sentence contrasting two work styles or habits using alors que, tandis que, or en revanche.",
      patternHint:
        "Pattern: [Fact A], alors que / tandis que [Fact B]  OR  [Fact A] ; en revanche, [Fact B]",
      placeholder: "Write your own French sentence...",
      sampleAnswer:
        "Je suis très efficace le matin tôt, alors que mes collègues préfèrent travailler l’après-midi.",
      requiredKeywords: ["alors qu", "tandis qu", "en revanche", "au contraire"],
      explanation:
        "alors que and tandis que take the indicative to contrast two parallel facts; en revanche balances an advantage against a drawback.",
      askHint:
        "Unlike bien que (+ subjonctif), alors que and tandis que always use the indicative.",
    },
  },

  // ==================== Défi 3 U9 (S’engager pour demain) ====================
  {
    id: "defi39-listen-1",
    unitId: "defi-3-9",
    language: "FR",
    exerciseType: "listen",
    isQuickEligible: true,
    sourceRef: "Défi 3 U9 · Listening",
    payload: {
      askHint:
        "Listen for futur antérieur (dès que + aura + participe passé) and argumentation linkers (certes... mais, d’une part... d’autre part, en somme).",
      variants: [
        {
          audioText:
            "Dès que notre association aura réuni suffisamment de bénévoles, nous lancerons les cours gratuits dans le quartier.",
          question: "When will the association launch the free classes?",
          correctAnswer: "As soon as it has gathered enough volunteers",
          distractors: [
            "Right away, even before recruiting any volunteers",
            "Only after the neighborhood finishes building a new school",
            "Last month, once the volunteers finished their training",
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
          question: "What is the speaker’s view on volunteering?",
          correctAnswer: "It takes some weekly time, yet brings a genuine sense of purpose",
          distractors: [
            "It requires too much time to feel worthwhile",
            "It takes almost no time and offers financial rewards",
            "It is only useful for people who don’t have a full-time job",
          ],
          transcript:
            "Certes, s’engager comme bénévole demande un peu de temps chaque semaine, mais cela apporte un vrai sentiment d’utilité.",
          english:
            "Admittedly, volunteering takes a bit of time each week, but it brings a genuine sense of usefulness.",
          note: "certes ..., mais ... — balanced concession in an argument",
        },
        {
          audioText:
            "D’une part, cette initiative réduit le gaspillage alimentaire ; d’autre part, elle aide les étudiants à manger équilibré. En somme, tout le monde y gagne.",
          question: "How does the speaker summarize this initiative?",
          correctAnswer: "It cuts food waste and helps students eat well, so everyone benefits",
          distractors: [
            "It lowers food waste, though students still struggle to afford meals",
            "It helps students save money, but increases food waste on campus",
            "It only benefits local supermarkets rather than students",
          ],
          transcript:
            "D’une part, cette initiative réduit le gaspillage alimentaire ; d’autre part, elle aide les étudiants à manger équilibré. En somme, tout le monde y gagne.",
          english:
            "On the one hand, this initiative reduces food waste; on the other hand, it helps students eat a balanced diet. In short, everyone wins.",
          note: "d’une part ... d’autre part ... en somme — structured argumentation",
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
    sourceRef: "Défi 3 U9 · Reading",
    payload: {
      instruction: "Read the passage aloud or silently, then reveal the translation.",
      segments: [
        {
          text: "Certes, une action citoyenne locale ne résout pas tous les défis mondiaux, mais elle crée des liens concrets entre voisins. D’une part, chacun partage ses compétences ; d’autre part, les projets collectifs redonnent confiance en l’avenir. Quand nous aurons multiplié ces initiatives dans chaque quartier, la ville sera bien plus solidaire.",
        },
      ],
      unlockedKanji: [],
      translation:
        "Admittedly, local civic action doesn’t solve every global challenge, yet it creates concrete bonds between neighbors. On the one hand, everyone shares their skills; on the other hand, collective projects restore confidence in the future. Once we have multiplied these initiatives in every neighborhood, the city will be far more supportive.",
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
    sourceRef: "Défi 3 U9 · Speaking",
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
    sourceRef: "Défi 3 U9 · Nuance",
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
    sourceRef: "Défi 3 U9 · Cloze",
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
    sourceRef: "Défi 3 U9 · Transform",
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
    sourceRef: "Défi 3 U9 · Produce",
    payload: {
      cue: "Write 1–2 nuanced sentences defending a cause you care about using certes ... mais OR d’une part ... d’autre part.",
      patternHint:
        "Pattern: Certes, [concession], mais [main point]  OR  D’une part, [arg 1] ; d’autre part, [arg 2].",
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
        "Pairing certes with mais acknowledges a counterargument before landing your thesis—a hallmark of persuasive B1/B2 French.",
      askHint: "You can also finish with « En somme, ... » to tie your two arguments together.",
    },
  },
];
