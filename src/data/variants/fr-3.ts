import type { ExerciseVariantsRegistry } from "@/lib/exercise-variants";

/**
 * Curated rotating grammar variants for French batch 3 (Défi 2 and Défi 3).
 *
 * Each entry supplies 2 additional variants (3 total prompts per card including
 * the original primary payload). Rotation advances strictly on Right answers.
 */
export const FR_VARIANTS_3: ExerciseVariantsRegistry = {
  "defi28-transform-2": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Replace the repeated place and de-phrase with the pronouns y and en",
        sourceSentence:
          "Nous sommes allés à Lyon en octobre et nous avons ramené du chocolat de Lyon.",
        placeholder: "Type the rewritten French sentence...",
        sampleAnswer:
          "Nous y sommes allés en octobre et nous en avons ramené du chocolat.",
        requiredKeywords: ["y sommes", "en avons"],
        explanation:
          "y replaces the destination (à Lyon), and en replaces the origin phrase introduced by de (de Lyon), placed directly before the auxiliary.",
      },
      {
        cue: "Replace the repeated place and de-phrase with the pronouns y and en",
        sourceSentence:
          "Il est allé en Bretagne cet été et il a gardé de beaux souvenirs de Bretagne.",
        placeholder: "Type the rewritten French sentence...",
        sampleAnswer:
          "Il y est allé cet été et il en a gardé de beaux souvenirs.",
        requiredKeywords: ["y est", "en a"],
        explanation:
          "In the passé composé, both y (en Bretagne) and en (de Bretagne) sit immediately before être or avoir.",
      },
    ],
  },

  "defi28-produce-2": {
    exerciseType: "produce",
    variants: [
      {
        cue: "The sun was shining brightly when we entered a lovely old square.",
        patternHint:
          "Pattern: Le soleil [imparfait météo] quand nous [passé composé] sur une belle place [adjectif].",
        placeholder: "Write your own French sentence...",
        sampleAnswer:
          "Le soleil brillait fort quand nous sommes entrés sur une belle place ancienne.",
        requiredKeywords: ["quand"],
        explanation:
          "Use the imparfait for the weather backdrop (brillait) and the passé composé for the arrival (sommes entrés), placing belle before the noun and ancienne after.",
      },
      {
        cue: "A cold wind was blowing when they discovered a charming little port.",
        patternHint:
          "Pattern: Un vent froid [imparfait] quand ils [passé composé] un joli petit port [adjectif].",
        placeholder: "Write your own French sentence...",
        sampleAnswer:
          "Un vent froid soufflait quand ils ont découvert un joli petit port typique.",
        requiredKeywords: ["quand"],
        explanation:
          "Combine an imparfait scene (soufflait) with a passé composé discovery (ont découvert), keeping short common adjectives (joli, petit) before the noun.",
      },
    ],
  },

  "defi31-cloze-1": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Conjugate être in the subjonctif présent",
        before: "Je suis ravi que tu",
        baseVerb: "être",
        after: "de retour parmi nous.",
        acceptedAnswers: ["sois"],
        answerDisplay: "sois",
        explanation:
          "After être ravi que with a new subject (tu), use the subjonctif présent: être → que tu sois.",
      },
      {
        cue: "Conjugate être in the subjonctif présent",
        before: "Nos parents sont soulagés que nous",
        baseVerb: "être",
        after: "bien installés dans ce quartier.",
        acceptedAnswers: ["soyons"],
        answerDisplay: "soyons",
        explanation:
          "Feelings followed by que + a different subject trigger the subjonctif présent: être → que nous soyons.",
      },
    ],
  },

  "defi31-transform-1": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Combine these two ideas into a past narrative using imparfait for the scene and passé composé for the interruption",
        sourceSentence:
          "Je marchais le long du canal. J’ai croisé mon ancien professeur.",
        placeholder: "Type the rewritten French sentence...",
        sampleAnswer:
          "Je marchais le long du canal quand j’ai croisé mon ancien professeur.",
        requiredKeywords: ["marchais", "quand", "ai croisé"],
        explanation:
          "Link the ongoing action in the imparfait (marchais) with the sudden encounter in the passé composé (ai croisé) using quand.",
      },
      {
        cue: "Combine these two ideas into a past narrative using imparfait for the scene and passé composé for the interruption",
        sourceSentence:
          "Les enfants jouaient dans le jardin. La pluie a commencé à tomber.",
        placeholder: "Type the rewritten French sentence...",
        sampleAnswer:
          "Les enfants jouaient dans le jardin quand la pluie a commencé à tomber.",
        requiredKeywords: ["jouaient", "quand", "a commencé"],
        explanation:
          "Use imparfait (jouaient) for the background scene and quand + passé composé (a commencé) for the interrupting event.",
      },
    ],
  },

  "defi31-produce-1": {
    exerciseType: "produce",
    variants: [
      {
        cue: "Before, I used to take the car every morning, but two years ago I bought a bike.",
        patternHint:
          "Pattern: Avant, je + [imparfait], mais [time marker] j’ai / je suis + [passé composé]",
        placeholder: "Write your own French sentence...",
        sampleAnswer:
          "Avant, je prenais la voiture tous les matins, mais il y a deux ans j’ai acheté un vélo.",
        requiredKeywords: ["avant", "mais", "ais", "ai", "suis"],
        explanation:
          "Contrast the former habit in the imparfait (prenais) with the specific turning point in the passé composé (ai acheté).",
      },
      {
        cue: "Before, I never cooked at home, but last winter I took a cooking class.",
        patternHint:
          "Pattern: Avant, je + [imparfait], mais [time marker] j’ai / je suis + [passé composé]",
        placeholder: "Write your own French sentence...",
        sampleAnswer:
          "Avant, je ne cuisinais jamais chez moi, mais l’hiver dernier j’ai suivi un cours de cuisine.",
        requiredKeywords: ["avant", "mais", "ais", "ai", "suis"],
        explanation:
          "Imparfait (cuisinais) sets the past routine, while passé composé (ai suivi) marks the concrete change.",
      },
    ],
  },

  "defi31-cloze-2": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Form the past participle of écouter with avoir (watch agreement)",
        before: "La chanson que nous avons",
        baseVerb: "écouter",
        after: "hier soir me reste en tête.",
        acceptedAnswers: ["écoutée"],
        answerDisplay: "écoutée",
        explanation:
          "With avoir, the past participle agrees with a preceding direct object: que refers to la chanson (f.sg.), so add -e → écoutée.",
      },
      {
        cue: "Form the past participle of prendre with avoir (watch agreement)",
        before: "Les photos qu’elle a",
        baseVerb: "prendre",
        after: "pendant son voyage sont magnifiques.",
        acceptedAnswers: ["prises"],
        answerDisplay: "prises",
        explanation:
          "The preceding direct object is les photos (f.pl.) via qu’, so the past participle pris agrees to prises.",
      },
    ],
  },

  "defi31-nuance-1": {
    exerciseType: "nuance",
    variants: [
      {
        prompt:
          "Which sentence avoids repeating « quartier » (masculine singular) correctly using a possessive pronoun (“I prefer her neighborhood to mine”)?",
        options: [
          {
            text: "Je préfère son quartier à le mien.",
            correct: false,
            explanation:
              "In French, à + le always contracts to au, including before possessive pronouns (au mien, au tien, au sien).",
          },
          {
            text: "Je préfère son quartier au mien.",
            correct: true,
            explanation:
              "Correct! préférer ... à + le mien contracts à + le into au, giving « au mien ».",
          },
          {
            text: "Je préfère son quartier à la mienne.",
            correct: false,
            explanation:
              "un quartier is masculine singular, so the possessive pronoun must be masculine (au mien), not feminine.",
          },
        ],
      },
      {
        prompt:
          "Which sentence avoids repeating « méthode » (feminine singular) correctly using a possessive pronoun (“Their method is quite close to ours”)?",
        options: [
          {
            text: "Leur méthode est assez proche du nôtre.",
            correct: false,
            explanation:
              "une méthode is feminine singular, so you cannot use the masculine contraction du nôtre.",
          },
          {
            text: "Leur méthode est assez proche de le nôtre.",
            correct: false,
            explanation:
              "Both gender and contraction are wrong here: une méthode is feminine singular → de la nôtre.",
          },
          {
            text: "Leur méthode est assez proche de la nôtre.",
            correct: true,
            explanation:
              "Correct! With a feminine singular noun (une méthode), de + la nôtre stays uncontracted: « de la nôtre ».",
          },
        ],
      },
    ],
  },

  "defi31-transform-2": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Rewrite this project using envisager de + infinitif (considering doing)",
        sourceSentence:
          "Nous pensons ouvrir une petite librairie dans le centre-ville.",
        placeholder: "Type the rewritten French sentence...",
        sampleAnswer:
          "Nous envisageons d’ouvrir une petite librairie dans le centre-ville.",
        requiredKeywords: ["envisageons d", "ouvrir"],
        explanation:
          "envisager de + infinitif (with elision d’ouvrir before a vowel) expresses a serious plan clearly.",
      },
      {
        cue: "Rewrite this project using envisager de + infinitif (considering doing)",
        sourceSentence:
          "Elle pense suivre une formation en design à l’automne.",
        placeholder: "Type the rewritten French sentence...",
        sampleAnswer:
          "Elle envisage de suivre une formation en design à l’automne.",
        requiredKeywords: ["envisage de", "suivre"],
        explanation:
          "Replace penser + infinitif with envisager de + infinitif (envisage de suivre) for a concrete future plan.",
      },
    ],
  },

  "defi31-produce-2": {
    exerciseType: "produce",
    variants: [
      {
        cue: "My brother’s schedule is busier than mine: he travels every week whereas I work from home.",
        patternHint:
          "Pattern: ... le mien / la mienne ... alors que / tandis que ...",
        placeholder: "Write your own French sentence...",
        sampleAnswer:
          "L’emploi du temps de mon frère est plus chargé que le mien : il voyage chaque semaine alors que je travaille de chez moi.",
        requiredKeywords: [
          "le mien",
          "la mienne",
          "du mien",
          "alors qu",
          "tandis qu",
        ],
        explanation:
          "Use le mien to replace un emploi du temps (m.sg.) and alors que or tandis que (+ indicatif) to contrast the two routines.",
      },
      {
        cue: "Their apartment is brighter than ours, whereas our neighborhood is quieter.",
        patternHint:
          "Pattern: ... le nôtre / la nôtre ... alors que / tandis que ...",
        placeholder: "Write your own French sentence...",
        sampleAnswer:
          "Leur appartement est plus lumineux que le nôtre, tandis que notre quartier est plus calme.",
        requiredKeywords: [
          "le nôtre",
          "le notre",
          "la nôtre",
          "alors qu",
          "tandis qu",
        ],
        explanation:
          "le nôtre replaces un appartement (m.sg.) without repeating the noun, and tandis que introduces the contrast.",
      },
    ],
  },

  "defi32-nuance-1": {
    exerciseType: "nuance",
    variants: [
      {
        prompt:
          "Which sentence correctly uses mise en relief to highlight the subject (“What surprises me in this story is the hero’s courage”)?",
        options: [
          {
            text: "Ce que me surprend dans cette histoire, c’est le courage du héros.",
            correct: false,
            explanation:
              "Ce que introduces a direct object (followed by subject + verb), not a subject right before a verb.",
          },
          {
            text: "Ce qui me surprend dans cette histoire, c’est le courage du héros.",
            correct: true,
            explanation:
              "Correct! Ce qui acts as the subject of the verb surprend.",
          },
          {
            text: "Ce qui je surprends dans cette histoire, c’est le courage du héros.",
            correct: false,
            explanation:
              "This changes the meaning to “what I surprise” and misuses ce qui before a subject pronoun.",
          },
        ],
      },
      {
        prompt:
          "Which sentence correctly uses mise en relief to highlight a direct object (“What I love most about this festival is the music”)?",
        options: [
          {
            text: "Ce qui j’aime le plus dans ce festival, c’est la musique.",
            correct: false,
            explanation:
              "When a subject + verb (j’aime) follows, you need the object pronoun ce que, not ce qui.",
          },
          {
            text: "Ce que me plaît le plus dans ce festival, c’est la musique.",
            correct: false,
            explanation:
              "With plaire, the thing is the subject, so it would require ce qui me plaît, not ce que.",
          },
          {
            text: "Ce que j’aime le plus dans ce festival, c’est la musique.",
            correct: true,
            explanation:
              "Correct! Ce que is followed by subject + verb (j’aime) to spotlight the direct object.",
          },
        ],
      },
    ],
  },

  "defi32-transform-1": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Put the spotlight on « ma tante » using c’est ... qui",
        sourceSentence: "Ma tante a transmis ce vieux carnet de chansons.",
        placeholder: "Type the rewritten French sentence...",
        sampleAnswer:
          "C’est ma tante qui a transmis ce vieux carnet de chansons.",
        requiredKeywords: ["c’est", "c'est", "qui a transmis"],
        explanation:
          "Use C’est + singular subject (ma tante) + qui + verb to highlight who performed the action.",
      },
      {
        cue: "Put the spotlight on « les artisans du village » using ce sont / c’est ... qui",
        sourceSentence:
          "Les artisans du village fabriquent ces instruments à la main.",
        placeholder: "Type the rewritten French sentence...",
        sampleAnswer:
          "Ce sont les artisans du village qui fabriquent ces instruments à la main.",
        requiredKeywords: ["ce sont", "c’est", "c'est", "qui fabriquent"],
        explanation:
          "Frame a plural subject with Ce sont + [element] + qui + verb to emphasize the actors.",
      },
    ],
  },

  "defi32-produce-1": {
    exerciseType: "produce",
    variants: [
      {
        cue: "We must protect our local languages before they disappear.",
        patternHint: "Pattern: Il faut que nous / on + [subjonctif présent]...",
        placeholder: "Write your own French sentence...",
        sampleAnswer:
          "Il faut que nous protégions nos langues locales avant qu’elles ne disparaissent.",
        requiredKeywords: ["il faut que", "faut qu’", "faut qu'"],
        explanation:
          "Il faut que always triggers the subjonctif présent (que nous protégions, qu’on protège).",
      },
      {
        cue: "Everyone needs to know the history of their neighborhood.",
        patternHint: "Pattern: Il faut que + [sujet] + [subjonctif présent]...",
        placeholder: "Write your own French sentence...",
        sampleAnswer:
          "Il faut que tout le monde connaisse l’histoire de son quartier.",
        requiredKeywords: ["il faut que", "faut qu’", "faut qu'"],
        explanation:
          "After il faut que, conjugate connaître in the subjonctif présent: ils connaissent → qu’il connaisse.",
      },
    ],
  },

  "defi32-cloze-1": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Conjugate faire in the subjonctif présent (tu)",
        before: "Pour réussir cette recette ancienne, il faut que tu",
        baseVerb: "faire",
        after: "attention au temps de cuisson.",
        acceptedAnswers: ["fasses"],
        answerDisplay: "fasses",
        explanation:
          "faire uses the irregular subjunctive stem fass- for all persons: que tu fasses.",
      },
      {
        cue: "Conjugate faire in the subjonctif présent (ils)",
        before: "Il faut que les musées",
        baseVerb: "faire",
        after: "vivre ce patrimoine auprès des écoles.",
        acceptedAnswers: ["fassent"],
        answerDisplay: "fassent",
        explanation:
          "Irregular subjunctive stem fass- + -ent for third-person plural: qu’ils fassent.",
      },
    ],
  },

  "defi32-nuance-2": {
    exerciseType: "nuance",
    variants: [
      {
        prompt:
          "How do you replace « à son fils » (COI) and « de vieux contes » (en) in « La grand-mère raconte beaucoup de vieux contes à son fils »?",
        options: [
          {
            text: "La grand-mère en lui raconte beaucoup.",
            correct: false,
            explanation:
              "en always sits directly before the verb, after lui or leur.",
          },
          {
            text: "La grand-mère lui en raconte beaucoup.",
            correct: true,
            explanation:
              "Correct! COI (lui) comes before en, and beaucoup stays at the end: « lui en raconte beaucoup ».",
          },
          {
            text: "La grand-mère les lui raconte beaucoup.",
            correct: false,
            explanation:
              "With a quantity (beaucoup de + noun), replace the noun with en, not les.",
          },
        ],
      },
      {
        prompt:
          "How do you replace « aux visiteurs » (COI) and « des spécialités régionales » (en) in « Le guide offre des spécialités régionales aux visiteurs »?",
        options: [
          {
            text: "Le guide en leur offre.",
            correct: false,
            explanation:
              "The order is reversed: lui / leur must precede en.",
          },
          {
            text: "Le guide les leur offre.",
            correct: false,
            explanation:
              "des spécialités (indefinite/partitive) is replaced by en, not definite COD les.",
          },
          {
            text: "Le guide leur en offre.",
            correct: true,
            explanation:
              "Correct! leur (COI) + en (partitive) + verb gives « leur en offre ».",
          },
        ],
      },
    ],
  },

  "defi32-transform-2": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Put the spotlight on « ce plat traditionnel » (direct object) using c’est ... que",
        sourceSentence:
          "Nous préparons ce plat traditionnel pour les grandes fêtes.",
        placeholder: "Type the rewritten French sentence...",
        sampleAnswer:
          "C’est ce plat traditionnel que nous préparons pour les grandes fêtes.",
        requiredKeywords: ["c’est", "c'est", "ce plat traditionnel que"],
        explanation:
          "To highlight a direct object (ce plat traditionnel), wrap it in C’est + [element] + que + subject + verb.",
      },
      {
        cue: "Put the spotlight on « cette tapisserie » (direct object) using c’est ... que",
        sourceSentence:
          "Le musée expose cette tapisserie depuis plus d’un siècle.",
        placeholder: "Type the rewritten French sentence...",
        sampleAnswer:
          "C’est cette tapisserie que le musée expose depuis plus d’un siècle.",
        requiredKeywords: ["c’est", "c'est", "cette tapisserie que"],
        explanation:
          "Use C’est + direct object (cette tapisserie) + que + subject + verb for clean emphasis.",
      },
    ],
  },

  "defi32-produce-2": {
    exerciseType: "produce",
    variants: [
      {
        cue: "As for me, I love going to my grandparents’ place, and with them we always cook old recipes.",
        patternHint:
          "Pattern: Moi / Lui / Eux, ... + chez ... / avec eux / sans elles ...",
        placeholder: "Write your own French sentence...",
        sampleAnswer:
          "Moi, j’adore aller chez mes grands-parents, et avec eux, on cuisine toujours d’anciennes recettes.",
        requiredKeywords: ["moi", "eux", "avec ", "chez "],
        explanation:
          "Use stressed pronouns at the start for emphasis (Moi, j’adore) and after prepositions (avec eux).",
      },
      {
        cue: "As for them (feminine), they preserve these songs, and without them the tradition would fade.",
        patternHint:
          "Pattern: Elles / Eux, ... + sans elles / avec elles / grâce à elles ...",
        placeholder: "Write your own French sentence...",
        sampleAnswer:
          "Elles, elles préservent ces chansons, et sans elles, la tradition disparaîtrait.",
        requiredKeywords: ["elles", "sans ", "avec ", "grâce à"],
        explanation:
          "Tonic pronoun elles works both for upfront emphasis (Elles, elles...) and after prepositions like sans or grâce à.",
      },
    ],
  },

  "defi33-nuance-1": {
    exerciseType: "nuance",
    variants: [
      {
        prompt:
          "Choose the right compound relative pronoun for “the project I am participating in” (participer à + le projet, m.sg.):",
        options: [
          {
            text: "Voici le projet à lequel je participe.",
            correct: false,
            explanation:
              "à + lequel always contracts to auquel for a masculine singular noun.",
          },
          {
            text: "Voici le projet auquel je participe.",
            correct: true,
            explanation:
              "Correct! participer à + masculine singular (le projet) contracts to auquel.",
          },
          {
            text: "Voici le projet dont je participe.",
            correct: false,
            explanation:
              "dont replaces de, whereas participer takes à (participer à un projet → auquel).",
          },
        ],
      },
      {
        prompt:
          "Choose the right compound relative pronoun for “the question she is answering” (répondre à + la question, f.sg.):",
        options: [
          {
            text: "C’est la question auquel elle répond.",
            correct: false,
            explanation:
              "auquel is masculine singular, whereas une question is feminine singular.",
          },
          {
            text: "C’est la question dont elle répond.",
            correct: false,
            explanation:
              "répondre takes à (répondre à une question), not de, so dont does not fit.",
          },
          {
            text: "C’est la question à laquelle elle répond.",
            correct: true,
            explanation:
              "Correct! Feminine singular à + laquelle never contracts: « à laquelle ».",
          },
        ],
      },
    ],
  },

  "defi33-produce-1": {
    exerciseType: "produce",
    variants: [
      {
        cue: "If I had more free time, I would learn Japanese.",
        patternHint:
          "Pattern: Si j’ + [imparfait], je + [conditionnel présent]...",
        placeholder: "Write your own French sentence...",
        sampleAnswer:
          "Si j’avais plus de temps libre, j’apprendrais le japonais.",
        requiredKeywords: ["si ", "s’", "s'", "rais", "rait", "rions", "raient"],
        explanation:
          "Pair si + imparfait (avais) with the conditionnel présent (apprendrais) for a present hypothetical.",
      },
      {
        cue: "If we lived in Montreal, we would speak French and English every day.",
        patternHint:
          "Pattern: Si nous + [imparfait], nous + [conditionnel présent]...",
        placeholder: "Write your own French sentence...",
        sampleAnswer:
          "Si nous vivions à Montréal, nous parlerions français et anglais tous les jours.",
        requiredKeywords: ["si ", "s’", "s'", "rions", "rais", "rait", "raient"],
        explanation:
          "Keep the imparfait in the si-clause (vivions) and use the conditionnel présent in the main clause (parlerions).",
      },
    ],
  },

  "defi33-cloze-1": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Conjugate retenir in the conditionnel présent (tu) for an imaginary hypothesis",
        before: "Si tu lisais davantage en français, tu",
        baseVerb: "retenir",
        after: "le vocabulaire plus facilement.",
        acceptedAnswers: ["retiendrais"],
        answerDisplay: "retiendrais",
        explanation:
          "After si + imparfait (lisais), use conditionnel présent: future stem retiendr- + -ais → retiendrais.",
      },
      {
        cue: "Conjugate découvrir in the conditionnel présent (elle) for an imaginary hypothesis",
        before: "Si elle habitait à Bruxelles, elle",
        baseVerb: "découvrir",
        after: "d’autres expressions francophones.",
        acceptedAnswers: ["découvrirait"],
        answerDisplay: "découvrirait",
        explanation:
          "Future stem découvrir- + imparfait ending -ait gives the conditionnel présent: découvrirait.",
      },
    ],
  },

  "defi33-cloze-2": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Conjugate avoir in the subjonctif présent",
        before: "Je trouve cette règle logique, mais je ne pense pas qu’elle",
        baseVerb: "avoir",
        after: "beaucoup d’exceptions.",
        acceptedAnswers: ["ait"],
        answerDisplay: "ait",
        explanation:
          "Negative opinion (je ne pense pas que) introduces doubt and triggers the subjonctif: avoir → qu’elle ait.",
      },
      {
        cue: "Conjugate pouvoir in the subjonctif présent",
        before:
          "Il croit que ce mot vient de l’anglais, mais je ne crois pas qu’on",
        baseVerb: "pouvoir",
        after: "le traduire mot à mot.",
        acceptedAnswers: ["puisse"],
        answerDisplay: "puisse",
        explanation:
          "After negative je ne crois pas que, pouvoir takes its irregular subjunctive stem puiss- → qu’on puisse.",
      },
    ],
  },

  "defi33-nuance-2": {
    exerciseType: "nuance",
    variants: [
      {
        prompt:
          "Choose the correct compound relative pronoun for “the notebook in which I write down new words” (un carnet, m.sg.):",
        options: [
          {
            text: "C’est le carnet auquel je note les nouveaux mots.",
            correct: false,
            explanation:
              "auquel means “to which”, not “in which” (dans lequel).",
          },
          {
            text: "C’est le carnet dans lequel je note les nouveaux mots.",
            correct: true,
            explanation:
              "Correct! After dans referring to a masculine singular thing (le carnet), use dans lequel.",
          },
          {
            text: "C’est le carnet dans qui je note les nouveaux mots.",
            correct: false,
            explanation:
              "After a preposition, qui is only used for people, never for objects like un carnet.",
          },
        ],
      },
      {
        prompt:
          "Choose the correct compound relative pronoun for “the rules on which this grammar relies” (les règles, f.pl.):",
        options: [
          {
            text: "Ce sont les règles sur lesquels repose cette grammaire.",
            correct: false,
            explanation:
              "lesquels is masculine plural, whereas une règle is feminine plural (lesquelles).",
          },
          {
            text: "Ce sont les règles sur qui repose cette grammaire.",
            correct: false,
            explanation:
              "Use lesquelles (not qui) after a preposition when referring to things or concepts.",
          },
          {
            text: "Ce sont les règles sur lesquelles repose cette grammaire.",
            correct: true,
            explanation:
              "Correct! sur + feminine plural (les règles) gives « sur lesquelles ».",
          },
        ],
      },
    ],
  },

  "defi33-transform-1": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Combine these two sentences using a compound relative pronoun (avec laquelle)",
        sourceSentence:
          "C’est une application très pratique. Je révise mon vocabulaire avec cette application.",
        placeholder: "Type the rewritten French sentence...",
        sampleAnswer:
          "C’est une application très pratique avec laquelle je révise mon vocabulaire.",
        requiredKeywords: ["avec laquelle", "révise"],
        explanation:
          "Replace « avec cette application » (feminine singular thing) with avec laquelle to join the clauses.",
      },
      {
        cue: "Combine these two sentences using a compound relative pronoun (dans lequel)",
        sourceSentence:
          "Voici un manuel de phonétique. J’ai trouvé de bons exercices dans ce manuel.",
        placeholder: "Type the rewritten French sentence...",
        sampleAnswer:
          "Voici un manuel de phonétique dans lequel j’ai trouvé de bons exercices.",
        requiredKeywords: ["dans lequel", "ai trouvé"],
        explanation:
          "Keep the preposition dans and match lequel to un manuel (m.sg.): dans lequel.",
      },
    ],
  },

  "defi33-produce-2": {
    exerciseType: "produce",
    variants: [
      {
        cue: "A few words have changed meaning, and everyone keeps their own way of speaking.",
        patternHint:
          "Pattern: Quelques / Plusieurs + [nom pluriel], et chacun / certains ...",
        placeholder: "Write your own French sentence...",
        sampleAnswer:
          "Quelques mots ont changé de sens, et chacun garde sa propre façon de parler.",
        requiredKeywords: ["quelques", "plusieurs", "certains", "certaines", "chacun"],
        explanation:
          "Quelques takes a plural verb (ont changé), while chacun always takes a singular verb (garde).",
      },
      {
        cue: "Several languages are spoken in this country, and certain expressions are untranslatable.",
        patternHint:
          "Pattern: Plusieurs / Quelques + [nom pluriel], et certains / certaines ...",
        placeholder: "Write your own French sentence...",
        sampleAnswer:
          "Plusieurs langues sont parlées dans ce pays, et certaines expressions sont intraduisibles.",
        requiredKeywords: ["plusieurs", "certains", "certaines", "quelques", "chacun"],
        explanation:
          "Match certain(e)s to the noun gender: une expression (f.) → certaines expressions.",
      },
    ],
  },

  "defi33-nuance-3": {
    exerciseType: "nuance",
    variants: [
      {
        prompt:
          "Which sentence correctly contrasts espérer que (présent de l’indicatif) with vouloir que (subjonctif présent)?",
        options: [
          {
            text: "J’espère qu’il soit prêt pour le cours, parce que je veux qu’il vienne avec nous.",
            correct: false,
            explanation:
              "espérer que takes the indicatif présent (est), not the subjonctif (soit).",
          },
          {
            text: "J’espère qu’il est prêt pour le cours, parce que je veux qu’il vienne avec nous.",
            correct: true,
            explanation:
              "Correct! espérer que takes the indicatif présent (est), while vouloir que expresses a demand and takes the subjonctif présent (vienne).",
          },
          {
            text: "J’espère qu’il est prêt pour le cours, parce que je veux qu’il vient avec nous.",
            correct: false,
            explanation:
              "vouloir que triggers the subjonctif présent (vienne), not the indicatif (vient).",
          },
        ],
      },
      {
        prompt:
          "Which sentence correctly contrasts espérer que (présent de l’indicatif) with souhaiter que (subjonctif présent)?",
        options: [
          {
            text: "J’espère que vous ayez le temps de lire ce texte, et je souhaite que nous faisons un résumé ensemble.",
            correct: false,
            explanation:
              "Both moods are reversed: espérer que takes the indicatif présent (avez) and souhaiter que takes the subjonctif présent (fassions).",
          },
          {
            text: "J’espère que vous avez le temps de lire ce texte, et je souhaite que nous faisons un résumé ensemble.",
            correct: false,
            explanation:
              "After souhaiter que with a different subject, use the subjonctif présent (fassions) instead of the indicatif (faisons).",
          },
          {
            text: "J’espère que vous avez le temps de lire ce texte, et je souhaite que nous fassions un résumé ensemble.",
            correct: true,
            explanation:
              "Correct! espérer que takes the indicatif présent (avez), while souhaiter que triggers the subjonctif présent (fassions).",
          },
        ],
      },
    ],
  },

  "defi33-cloze-3": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Choose the right present mood (indicatif or subjonctif)",
        before: "J’espère que vous",
        baseVerb: "avoir",
        after: "tout ce qu’il vous faut dans votre bureau.",
        acceptedAnswers: ["avez"],
        answerDisplay: "avez",
        explanation:
          "After espérer que, use the indicatif présent (vous avez), not the subjonctif (vous ayez).",
      },
      {
        cue: "Choose the right present mood (indicatif or subjonctif)",
        before: "J’espère qu’elle",
        baseVerb: "être",
        after: "satisfaite de sa nouvelle classe de français.",
        acceptedAnswers: ["est"],
        answerDisplay: "est",
        explanation:
          "Even though Portuguese uses subjunctive here, French espérer que requires the indicatif présent (elle est), not the subjonctif (elle soit).",
      },
    ],
  },

  "defi34-nuance-1": {
    exerciseType: "nuance",
    variants: [
      {
        prompt:
          "You want to say “While listening to the musicians, he took notes on his program.” Which sentence uses the gérondif correctly?",
        options: [
          {
            text: "En écouter les musiciens, il a pris des notes sur son programme.",
            correct: false,
            explanation:
              "Never use an infinitive after en: the gérondif always uses the -ant form (en écoutant).",
          },
          {
            text: "En écoutant les musiciens, il a pris des notes sur son programme.",
            correct: true,
            explanation:
              "Correct! en + participe présent (écoutant) expresses simultaneous action with the same subject (il).",
          },
          {
            text: "En écoutant les musiciens, le concert lui a semblé court.",
            correct: false,
            explanation:
              "Both clauses must share the same subject. Here « le concert » cannot be the one listening to the musicians.",
          },
        ],
      },
      {
        prompt:
          "You want to say “By working with a vocal coach, the actor improved his diction.” Which sentence uses the gérondif correctly?",
        options: [
          {
            text: "En travailler avec un coach vocal, l’acteur a amélioré sa diction.",
            correct: false,
            explanation:
              "en must be followed by the participe présent (travaillant), not the infinitive.",
          },
          {
            text: "En travaillant avec un coach vocal, sa diction s’est améliorée.",
            correct: false,
            explanation:
              "The subject of the main clause is « sa diction », not the actor, breaking the same-subject rule.",
          },
          {
            text: "En travaillant avec un coach vocal, l’acteur a amélioré sa diction.",
            correct: true,
            explanation:
              "Correct! en travaillant expresses the method (“by working”) and shares the subject l’acteur.",
          },
        ],
      },
    ],
  },

  "defi34-transform-1": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Link these two sentences using the relative pronoun dont",
        sourceSentence:
          "Voici le metteur en scène. Tout le monde parle de ce metteur en scène.",
        placeholder: "Type the rewritten French sentence...",
        sampleAnswer: "Voici le metteur en scène dont tout le monde parle.",
        requiredKeywords: ["dont", "parle"],
        explanation:
          "parler takes de, so dont replaces « de ce metteur en scène » cleanly.",
      },
      {
        cue: "Link these two sentences using the relative pronoun dont",
        sourceSentence:
          "J’ai adoré cette pièce de théâtre. La musique de cette pièce était superbe.",
        placeholder: "Type the rewritten French sentence...",
        sampleAnswer:
          "J’ai adoré cette pièce de théâtre dont la musique était superbe.",
        requiredKeywords: ["dont", "la musique"],
        explanation:
          "dont replaces « de cette pièce » (possession), while keeping the definite article on la musique.",
      },
    ],
  },

  "defi34-produce-1": {
    exerciseType: "produce",
    variants: [
      {
        cue: "When we arrived at the concert hall, all the tickets had already sold out.",
        patternHint:
          "Pattern: Quand nous sommes arrivés, ... avait / avaient / était / étaient + [participe passé]",
        placeholder: "Write your own French sentence...",
        sampleAnswer:
          "Quand nous sommes arrivés à la salle de concert, tous les billets avaient déjà été vendus.",
        requiredKeywords: [
          "avais",
          "avait",
          "avions",
          "avaient",
          "étais",
          "était",
          "étions",
          "étaient",
        ],
        explanation:
          "Use the plus-que-parfait (avaient été vendus / s’étaient vendus) for the event that occurred before your arrival.",
      },
      {
        cue: "She recognized the dancer immediately because she had already seen him in Lyon.",
        patternHint:
          "Pattern: Elle a reconnu ... parce qu’elle avait / était + [participe passé]",
        placeholder: "Write your own French sentence...",
        sampleAnswer:
          "Elle a tout de suite reconnu le danseur parce qu’elle l’avait déjà vu à Lyon.",
        requiredKeywords: [
          "avais",
          "avait",
          "avions",
          "avaient",
          "étais",
          "était",
          "étions",
          "étaient",
        ],
        explanation:
          "Plus-que-parfait (avait vu) places the earlier sighting before the moment of recognition (a reconnu).",
      },
    ],
  },

  "defi34-cloze-1": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Conjugate afficher in the plus-que-parfait (il) to mark an earlier past state",
        before: "Quand nous avons voulu réserver nos places, le spectacle",
        baseVerb: "afficher",
        after: "complet depuis la veille.",
        acceptedAnswers: ["avait affiché"],
        answerDisplay: "avait affiché",
        explanation:
          "Plus-que-parfait = imparfait of avoir (avait) + past participle (affiché) for an event prior to avons voulu.",
      },
      {
        cue: "Conjugate préparer in the plus-que-parfait (ils) to mark an earlier past action",
        before: "Les spectateurs étaient ravis, car les artistes",
        baseVerb: "préparer",
        after: "une surprise pour le rappel.",
        acceptedAnswers: ["avaient préparé"],
        answerDisplay: "avaient préparé",
        explanation:
          "Use avaient (imparfait of avoir for ils) + préparé to show the preparation happened beforehand.",
      },
    ],
  },

  "defi34-cloze-2": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Form the participe présent (invariable -ant without en) of parler to characterize volunteers",
        before: "Nous cherchons des bénévoles",
        baseVerb: "parler",
        after: "deux langues pour accueillir le public.",
        acceptedAnswers: ["parlant"],
        answerDisplay: "parlant",
        explanation:
          "The participe présent (nous parlons → parlant) is invariable (never parlants here) and replaces « qui parlent ».",
      },
      {
        cue: "Form the participe présent (invariable -ant without en) of raconter to characterize films",
        before: "Le festival programme des films",
        baseVerb: "raconter",
        after: "la vie d’artistes méconnus.",
        acceptedAnswers: ["racontant"],
        answerDisplay: "racontant",
        explanation:
          "Take the nous present stem (racont-) + -ant → racontant, invariable even after plural des films.",
      },
    ],
  },

  "defi34-nuance-2": {
    exerciseType: "nuance",
    variants: [
      {
        prompt:
          "How do you correctly say “After reading the script twice, she accepted the role” using après + infinitif passé?",
        options: [
          {
            text: "Après lire le scénario deux fois, elle a accepté le rôle.",
            correct: false,
            explanation:
              "French never uses a simple infinitive after après: use the infinitif passé (après avoir lu).",
          },
          {
            text: "Après avoir lu le scénario deux fois, elle a accepté le rôle.",
            correct: true,
            explanation:
              "Correct! après always takes the infinitif passé (avoir / être + past participle): après avoir lu.",
          },
          {
            text: "Après de lire le scénario deux fois, elle a accepté le rôle.",
            correct: false,
            explanation:
              "après never takes de and always requires the infinitif passé.",
          },
        ],
      },
      {
        prompt:
          "How do you correctly say “After arriving at the theater, we picked up our tickets” using après + infinitif passé?",
        options: [
          {
            text: "Après arriver au théâtre, nous avons retiré nos billets.",
            correct: false,
            explanation:
              "You must use the infinitif passé after après (après être arrivés).",
          },
          {
            text: "Après avoir arrivé au théâtre, nous avons retiré nos billets.",
            correct: false,
            explanation:
              "arriver takes the auxiliary être, not avoir → après être arrivés.",
          },
          {
            text: "Après être arrivés au théâtre, nous avons retiré nos billets.",
            correct: true,
            explanation:
              "Correct! arriver uses être in compound forms, and the past participle agrees with nous → arrivés.",
          },
        ],
      },
    ],
  },

  "defi34-transform-2": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Make this review sentence more concise by replacing « qui réunit » with a participe présent",
        sourceSentence:
          "Le théâtre accueille un spectacle qui réunit danse classique et hip-hop.",
        placeholder: "Type the rewritten French sentence...",
        sampleAnswer:
          "Le théâtre accueille un spectacle réunissant danse classique et hip-hop.",
        requiredKeywords: ["spectacle", "réunissant"],
        explanation:
          "Replace « qui réunit » with the participe présent from nous réunissons → réunissant.",
      },
      {
        cue: "Make this review sentence more concise by replacing « qui attire » with a participe présent",
        sourceSentence:
          "C’est un festival qui attire des milliers de visiteurs chaque été.",
        placeholder: "Type the rewritten French sentence...",
        sampleAnswer:
          "C’est un festival attirant des milliers de visiteurs chaque été.",
        requiredKeywords: ["festival", "attirant"],
        explanation:
          "Drop qui and convert attire into its invariable participe présent (attirant).",
      },
    ],
  },

  "defi34-produce-2": {
    exerciseType: "produce",
    variants: [
      {
        cue: "After thanking the orchestra, the conductor smiled while the lights came back on.",
        patternHint:
          "Pattern: Après + [infinitif passé], ... pendant que / au moment où ...",
        placeholder: "Write your own French sentence...",
        sampleAnswer:
          "Après avoir remercié l’orchestre, le chef a souri pendant que les lumières se rallumaient.",
        requiredKeywords: [
          "avant de",
          "après avoir",
          "après être",
          "pendant qu",
          "au moment où",
        ],
        explanation:
          "Pair après + infinitif passé (après avoir remercié) with pendant que + imparfait (se rallumaient) for smooth sequencing.",
      },
      {
        cue: "Before closing the doors, the usher checked our tickets just as the bell rang.",
        patternHint:
          "Pattern: Avant de + [infinitif], ... au moment où / pendant que ...",
        placeholder: "Write your own French sentence...",
        sampleAnswer:
          "Avant de fermer les portes, l’ouvreuse a vérifié nos billets au moment où la sonnerie a retenti.",
        requiredKeywords: [
          "avant de",
          "après avoir",
          "après être",
          "pendant qu",
          "au moment où",
        ],
        explanation:
          "Combine avant de + infinitif (avant de fermer) with au moment où + passé composé (a retenti) for a sharp time cue.",
      },
    ],
  },

  "defi37-transform-1": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Rewrite using grâce à + noun (positive cause) instead of parce que",
        sourceSentence:
          "La consommation d’eau a baissé parce qu’on a installé des capteurs.",
        placeholder: "Type the rewritten French sentence...",
        sampleAnswer:
          "La consommation d’eau a baissé grâce à l’installation de capteurs.",
        requiredKeywords: ["grâce à", "grâce aux"],
        explanation:
          "grâce à introduces a positive cause followed by a noun phrase (grâce à l’installation de capteurs / grâce aux capteurs).",
      },
      {
        cue: "Rewrite using grâce à + noun (positive cause) instead of parce que",
        sourceSentence:
          "Le quartier est plus frais parce que la mairie a planté de nouveaux arbres.",
        placeholder: "Type the rewritten French sentence...",
        sampleAnswer:
          "Le quartier est plus frais grâce aux nouveaux arbres plantés par la mairie.",
        requiredKeywords: ["grâce à", "grâce au", "grâce aux"],
        explanation:
          "Convert the parce que clause into a noun phrase after grâce à (grâce aux nouveaux arbres / grâce à la plantation d’arbres).",
      },
    ],
  },

  "defi37-produce-1": {
    exerciseType: "produce",
    variants: [
      {
        cue: "We will cut energy waste provided that every building improves its insulation.",
        patternHint:
          "Pattern: ... à condition que + [subjonctif]  OR  ..., si bien que + [indicatif]",
        placeholder: "Write your own French sentence...",
        sampleAnswer:
          "Nous réduirons le gaspillage énergétique à condition que chaque immeuble améliore son isolation.",
        requiredKeywords: [
          "à condition qu",
          "si bien qu",
          "au cas où",
          "grâce à",
          "grâce au",
          "grâce aux",
        ],
        explanation:
          "Use à condition que + subjonctif (améliore) to set a clear prerequisite for an environmental goal.",
      },
      {
        cue: "Public transit became free on weekends, so much so that downtown traffic dropped sharply.",
        patternHint:
          "Pattern: ..., si bien que + [indicatif]  OR  ... à condition que + [subjonctif]",
        placeholder: "Write your own French sentence...",
        sampleAnswer:
          "Les transports en commun sont devenus gratuits le week-end, si bien que la circulation en centre-ville a nettement baissé.",
        requiredKeywords: [
          "si bien qu",
          "à condition qu",
          "au cas où",
          "grâce à",
          "grâce au",
          "grâce aux",
        ],
        explanation:
          "si bien que + indicatif (a baissé) highlights a concrete consequence of a policy change.",
      },
    ],
  },

  "defi37-cloze-1": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Conjugate menacer in the subjonctif présent",
        before: "Les biologistes craignent que la pollution",
        baseVerb: "menacer",
        after: "ces espèces marines.",
        acceptedAnswers: ["menace", "ne menace"],
        answerDisplay: "menace",
        explanation:
          "After craindre que with a different subject (la pollution), use the subjonctif présent: menace (optional formal ne explétif is also accepted).",
      },
      {
        cue: "Conjugate devenir in the subjonctif présent",
        before: "Les habitants craignent que les rivières",
        baseVerb: "devenir",
        after: "trop basses en août.",
        acceptedAnswers: ["deviennent", "ne deviennent"],
        answerDisplay: "deviennent",
        explanation:
          "craindre que + different subject triggers the subjonctif présent: ils deviennent → qu’elles deviennent.",
      },
    ],
  },

  "defi37-nuance-1": {
    exerciseType: "nuance",
    variants: [
      {
        prompt:
          "Which building notice accurately means “All residents can use the compost bin, including top-floor tenants, except commercial shops”?",
        options: [
          {
            text: "Tous les habitants peuvent utiliser le composteur, sauf les locataires du dernier étage, y compris les commerces.",
            correct: false,
            explanation:
              "This flips inclusion and exclusion: it excludes the top-floor tenants and includes the shops.",
          },
          {
            text: "Tous les habitants peuvent utiliser le composteur, y compris les locataires du dernier étage, sauf les commerces.",
            correct: true,
            explanation:
              "Correct! y compris marks inclusion (“including”) and sauf marks exclusion (“except”).",
          },
          {
            text: "Tous les habitants peuvent utiliser le composteur, excepté les locataires du dernier étage, à l’exception des commerces.",
            correct: false,
            explanation:
              "Both excepté and à l’exception de exclude items, so neither one conveys “including”.",
          },
        ],
      },
      {
        prompt:
          "Which park sign accurately means “The park is open every day, including public holidays, except during storms”?",
        options: [
          {
            text: "Le parc est ouvert tous les jours, sauf les jours fériés, y compris en cas d’orage.",
            correct: false,
            explanation:
              "This says the park is closed on holidays and open during storms, reversing the intended rule.",
          },
          {
            text: "Le parc est ouvert tous les jours, à l’exception des jours fériés, excepté en cas d’orage.",
            correct: false,
            explanation:
              "Both à l’exception de and excepté express exclusion, leaving out “including”.",
          },
          {
            text: "Le parc est ouvert tous les jours, y compris les jours fériés, sauf en cas d’orage.",
            correct: true,
            explanation:
              "Correct! y compris includes public holidays and sauf excludes stormy weather.",
          },
        ],
      },
    ],
  },

  "defi37-transform-2": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Rewrite using faute de + noun (due to a lack of) instead of parce qu’il n’y avait pas",
        sourceSentence:
          "L’atelier de réparation a été annulé parce qu’il n’y avait pas assez de bénévoles.",
        placeholder: "Type the rewritten French sentence...",
        sampleAnswer:
          "L’atelier de réparation a été annulé faute de bénévoles.",
        requiredKeywords: ["faute de", "bénévoles"],
        explanation:
          "faute de + bare noun (no article) concisely expresses a missing resource (“for lack of volunteers”).",
      },
      {
        cue: "Rewrite using faute de + noun (due to a lack of) instead of parce que nous n’avions pas",
        sourceSentence:
          "Nous n’avons pas pu créer le potager parce que nous n’avions pas assez d’espace.",
        placeholder: "Type the rewritten French sentence...",
        sampleAnswer: "Nous n’avons pas pu créer le potager faute d’espace.",
        requiredKeywords: ["faute d", "espace"],
        explanation:
          "Use faute d’ + bare noun (faute d’espace) with elision before a vowel and no article.",
      },
    ],
  },

  "defi37-produce-2": {
    exerciseType: "produce",
    variants: [
      {
        cue: "I fear that plastic waste will continue to pollute the oceans.",
        patternHint:
          "Pattern: Je crains que / J’ai peur que + [sujet] + [subjonctif présent]",
        placeholder: "Write your own French sentence...",
        sampleAnswer:
          "Je crains que les déchets plastiques continuent de polluer les océans.",
        requiredKeywords: ["peur qu", "crains qu", "craignons qu", "craignent qu"],
        explanation:
          "After je crains que with a different subject, use the subjonctif présent (continuent) even when referring to the future.",
      },
      {
        cue: "We are afraid that winters will have less and less snow in the mountains.",
        patternHint:
          "Pattern: Nous avons peur que / Nous craignons que + [sujet] + [subjonctif présent]",
        placeholder: "Write your own French sentence...",
        sampleAnswer:
          "Nous avons peur que les hivers aient de moins en moins de neige en montagne.",
        requiredKeywords: ["peur qu", "crains qu", "craignons qu", "craignent qu"],
        explanation:
          "avoir peur que + different subject triggers the subjonctif présent: avoir → qu’ils aient.",
      },
    ],
  },

  "defi38-nuance-1": {
    exerciseType: "nuance",
    variants: [
      {
        prompt:
          "Which sentence correctly handles indicative vs. subjunctive with espérer que and ne pas penser que?",
        options: [
          {
            text: "J’espère que l’équipe respecte le délai, mais je ne pense pas que le client signera aujourd’hui.",
            correct: false,
            explanation:
              "Negative je ne pense pas que expresses doubt and calls for the subjonctif (signe), not the future indicative.",
          },
          {
            text: "J’espère que l’équipe respectera le délai, mais je ne pense pas que le client signe aujourd’hui.",
            correct: true,
            explanation:
              "Correct! espérer que takes the indicative (respectera), while negative je ne pense pas que takes the subjonctif (signe).",
          },
          {
            text: "J’espère que l’équipe puisse respecter le délai, mais je pense que le client soit occupé.",
            correct: false,
            explanation:
              "Both espérer que and affirmative je pense que require the indicative, not the subjonctif.",
          },
        ],
      },
      {
        prompt:
          "Which sentence correctly handles indicative vs. subjunctive with espérer que and ne pas croire que?",
        options: [
          {
            text: "J’espère que ce nouveau poste te plaise, même si je ne crois pas que le trajet est facile.",
            correct: false,
            explanation:
              "The moods are inverted: espérer que takes the indicative (plaira) and negative je ne crois pas que takes the subjonctif (soit).",
          },
          {
            text: "J’espère que ce nouveau poste te plaira, même si je ne crois pas que le trajet sera facile.",
            correct: false,
            explanation:
              "After negative je ne crois pas que, use the subjonctif (soit) rather than the future indicative (sera).",
          },
          {
            text: "J’espère que ce nouveau poste te plaira, même si je ne crois pas que le trajet soit facile.",
            correct: true,
            explanation:
              "Correct! espérer que + indicative (plaira) paired with negative je ne crois pas que + subjonctif (soit).",
          },
        ],
      },
    ],
  },

  "defi38-cloze-1": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Conjugate être in the right mood",
        before: "L’idée est intéressante, mais je ne crois pas qu’elle",
        baseVerb: "être",
        after: "réalisable cette année.",
        acceptedAnswers: ["soit"],
        answerDisplay: "soit",
        explanation:
          "Negative croire que introduces doubt and requires the subjonctif présent: être → qu’elle soit.",
      },
      {
        cue: "Conjugate avoir in the right mood",
        before: "Ce candidat a de l’expérience, mais je ne pense pas qu’il",
        baseVerb: "avoir",
        after: "le profil recherché.",
        acceptedAnswers: ["ait"],
        answerDisplay: "ait",
        explanation:
          "Negating penser que shifts the subordinate verb into the subjonctif présent: avoir → qu’il ait.",
      },
    ],
  },

  "defi38-transform-1": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Turn this affirmative opinion into a negative one, switching from indicatif to subjonctif",
        sourceSentence: "Je pense que cette réunion est vraiment utile.",
        placeholder: "Type the rewritten French sentence...",
        sampleAnswer: "Je ne pense pas que cette réunion soit vraiment utile.",
        requiredKeywords: ["ne pense pas qu", "soit"],
        explanation:
          "Negating je pense que triggers the subjonctif présent: est → soit.",
      },
      {
        cue: "Turn this affirmative opinion into a negative one, switching from indicatif to subjonctif",
        sourceSentence:
          "Je crois que nous avons assez de temps pour finir ce dossier.",
        placeholder: "Type the rewritten French sentence...",
        sampleAnswer:
          "Je ne crois pas que nous ayons assez de temps pour finir ce dossier.",
        requiredKeywords: ["ne crois pas qu", "ayons"],
        explanation:
          "Negating je crois que shifts avoir from indicative (avons) to subjonctif présent (ayons).",
      },
    ],
  },

  "defi38-produce-1": {
    exerciseType: "produce",
    variants: [
      {
        cue: "Some employees enjoy open-plan offices, whereas others need quiet to focus.",
        patternHint:
          "Pattern: [Fact A], alors que / tandis que [Fact B]  OR  [Fact A]. En revanche, [Fact B]",
        placeholder: "Write your own French sentence...",
        sampleAnswer:
          "Certains employés apprécient les bureaux ouverts, alors que d’autres ont besoin de calme pour se concentrer.",
        requiredKeywords: ["alors qu", "tandis qu", "en revanche", "au contraire"],
        explanation:
          "Use alors que or tandis que (+ indicatif) to contrast two parallel workplace preferences.",
      },
      {
        cue: "Remote work saves commute time. On the other hand, it can make team bonding harder.",
        patternHint:
          "Pattern: [Fact A]. En revanche / Au contraire, [Fact B]  OR  [Fact A], alors que [Fact B]",
        placeholder: "Write your own French sentence...",
        sampleAnswer:
          "Le télétravail fait gagner du temps de trajet. En revanche, il peut rendre la cohésion d’équipe plus difficile.",
        requiredKeywords: ["en revanche", "au contraire", "alors qu", "tandis qu"],
        explanation:
          "En revanche cleanly balances an advantage against a contrasting drawback.",
      },
    ],
  },

  "defi38-cloze-2": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Conjugate respecter in the subjonctif présent",
        before: "Le syndicat exige que l’entreprise",
        baseVerb: "respecter",
        after: "le droit à la déconnexion.",
        acceptedAnswers: ["respecte"],
        answerDisplay: "respecte",
        explanation:
          "exiger que + different subject triggers the subjonctif présent: ils respectent → qu’elle respecte.",
      },
      {
        cue: "Conjugate répondre in the subjonctif présent",
        before: "Les clients demandent que le service",
        baseVerb: "répondre",
        after: "plus rapidement aux messages.",
        acceptedAnswers: ["réponde"],
        answerDisplay: "réponde",
        explanation:
          "demander que + new subject takes the subjonctif présent: ils répondent → qu’il réponde.",
      },
    ],
  },

  "defi38-nuance-2": {
    exerciseType: "nuance",
    variants: [
      {
        prompt:
          "Choose the correct mise en relief for “What I am proudest of is my team’s solidarity” (être fier de):",
        options: [
          {
            text: "Ce que je suis le plus fier, c’est de la solidarité de mon équipe.",
            correct: false,
            explanation:
              "ce que replaces a direct object without a preposition, whereas être fier de requires ce dont.",
          },
          {
            text: "Ce dont je suis le plus fier, c’est de la solidarité de mon équipe.",
            correct: true,
            explanation:
              "Correct! être fier takes de, so mise en relief uses ce dont (and repeats de before the noun).",
          },
          {
            text: "Ce qui je suis le plus fier, c’est la solidarité de mon équipe.",
            correct: false,
            explanation:
              "ce qui is only used as a subject directly before a verb, never before je suis.",
          },
        ],
      },
      {
        prompt:
          "Choose the correct mise en relief for “What this project lacks is a clear schedule” (manquer de):",
        options: [
          {
            text: "Ce que ce projet manque, c’est un calendrier clair.",
            correct: false,
            explanation:
              "manquer de takes the preposition de, so you must use ce dont, not ce que.",
          },
          {
            text: "Ce qui ce projet manque, c’est d’un calendrier clair.",
            correct: false,
            explanation:
              "ce qui cannot precede another subject (ce projet) and does not replace de.",
          },
          {
            text: "Ce dont ce projet manque, c’est d’un calendrier clair.",
            correct: true,
            explanation:
              "Correct! manquer de + noun maps to « Ce dont ... c’est de ... ».",
          },
        ],
      },
    ],
  },

  "defi38-transform-2": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Rewrite the cause clause using the participe présent composé (ayant + participe passé)",
        sourceSentence:
          "Comme elle a terminé son stage avec succès, elle a reçu une offre d’embauche.",
        placeholder: "Type the rewritten French sentence...",
        sampleAnswer:
          "Ayant terminé son stage avec succès, elle a reçu une offre d’embauche.",
        requiredKeywords: ["ayant terminé", "offre"],
        explanation:
          "Drop comme + subject and turn a terminé into ayant terminé to express a prior cause concisely.",
      },
      {
        cue: "Rewrite the cause clause using the participe présent composé (n’ayant pas + participe passé)",
        sourceSentence:
          "Comme nous n’avons pas trouvé de salle libre, nous avons reporté la réunion.",
        placeholder: "Type the rewritten French sentence...",
        sampleAnswer:
          "N’ayant pas trouvé de salle libre, nous avons reporté la réunion.",
        requiredKeywords: ["ayant pas trouvé", "reporté"],
        explanation:
          "Wrap ne ... pas around ayant (N’ayant pas trouvé) when both clauses share the same subject (nous).",
      },
    ],
  },

  "defi38-produce-2": {
    exerciseType: "produce",
    variants: [
      {
        cue: "According to this survey, two out of three young graduates would accept a job abroad.",
        patternHint:
          "Pattern: Selon cette enquête / D’après ce sondage, ... + [conditionnel présent]",
        placeholder: "Write your own French sentence...",
        sampleAnswer:
          "Selon cette enquête, deux jeunes diplômés sur trois accepteraient un poste à l’étranger.",
        requiredKeywords: [
          "selon",
          "d’après",
          "d'après",
          "rais",
          "rait",
          "rions",
          "riez",
          "raient",
        ],
        explanation:
          "Pair selon or d’après with the conditionnel présent (accepteraient) to report survey findings cautiously.",
      },
      {
        cue: "According to the latest report, remote work could boost productivity by ten percent.",
        patternHint:
          "Pattern: D’après le dernier rapport / Selon cette étude, ... + [conditionnel présent]",
        placeholder: "Write your own French sentence...",
        sampleAnswer:
          "D’après le dernier rapport, le télétravail pourrait augmenter la productivité de dix pour cent.",
        requiredKeywords: [
          "selon",
          "d’après",
          "d'après",
          "rais",
          "rait",
          "rions",
          "riez",
          "raient",
        ],
        explanation:
          "Journalistic French uses d’après + conditionnel présent (pourrait) to attribute a projection without stating it as absolute fact.",
      },
    ],
  },

  "defi39-nuance-1": {
    exerciseType: "nuance",
    variants: [
      {
        prompt:
          "Which connector best opens the first half of a structured two-part argument (“On the one hand, volunteering builds useful skills”)?",
        options: [
          {
            text: "En somme, le bénévolat développe des compétences utiles.",
            correct: false,
            explanation:
              "En somme introduces a final wrap-up or conclusion, not the first point of a two-part argument.",
          },
          {
            text: "D’une part, le bénévolat développe des compétences utiles.",
            correct: true,
            explanation:
              "Correct! D’une part opens the first half of a balanced argument (paired with d’autre part).",
          },
          {
            text: "Certes, le bénévolat développe des compétences utiles.",
            correct: false,
            explanation:
              "Certes signals a concession that will be countered with mais or cependant.",
          },
        ],
      },
      {
        prompt:
          "Which connector best introduces a concession before a counter-argument (“Admittedly, this reform costs money, but it is necessary”)?",
        options: [
          {
            text: "En somme, cette réforme coûte cher, mais elle est nécessaire.",
            correct: false,
            explanation:
              "En somme summarizes an argument at the end rather than conceding an opposing point.",
          },
          {
            text: "D’une part, cette réforme coûte cher, mais elle est nécessaire.",
            correct: false,
            explanation:
              "D’une part expects d’autre part rather than a direct concession followed by mais.",
          },
          {
            text: "Certes, cette réforme coûte cher, mais elle est nécessaire.",
            correct: true,
            explanation:
              "Correct! Certes ... mais acknowledges a valid point before introducing your main thesis.",
          },
        ],
      },
    ],
  },

  "defi39-cloze-1": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Conjugate recevoir in the futur antérieur (nous) to show completion before a future action",
        before: "Dès que nous",
        baseVerb: "recevoir",
        after: "les résultats du vote, nous les publierons en ligne.",
        acceptedAnswers: ["aurons reçu"],
        answerDisplay: "aurons reçu",
        explanation:
          "Futur antérieur = auxiliary avoir in futur simple (nous aurons) + past participle (reçu).",
      },
      {
        cue: "Conjugate arriver in the futur antérieur (elle) to show completion before a future action",
        before: "Quand elle",
        baseVerb: "arriver",
        after: "à la mairie, la cérémonie commencera.",
        acceptedAnswers: ["sera arrivée"],
        answerDisplay: "sera arrivée",
        explanation:
          "arriver takes être: futur simple of être (elle sera) + past participle agreeing with elle (arrivée).",
      },
    ],
  },

  "defi39-transform-1": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Combine these two future events using quand + futur antérieur for the earlier action",
        sourceSentence:
          "Tu signeras la pétition. Ensuite, tu la partageras avec tes voisins.",
        placeholder: "Type the rewritten French sentence...",
        sampleAnswer:
          "Quand tu auras signé la pétition, tu la partageras avec tes voisins.",
        requiredKeywords: ["auras signé", "partageras"],
        explanation:
          "Put the first completed future action in the futur antérieur (auras signé) after quand and keep the next action in the futur simple (partageras).",
      },
      {
        cue: "Combine these two future events using quand + futur antérieur for the earlier action",
        sourceSentence:
          "La ville rénovera l’ancienne gare. Ensuite, elle y ouvrira une médiathèque.",
        placeholder: "Type the rewritten French sentence...",
        sampleAnswer:
          "Quand la ville aura rénové l’ancienne gare, elle y ouvrira une médiathèque.",
        requiredKeywords: ["aura rénové", "ouvrira"],
        explanation:
          "Futur antérieur (aura rénové) marks completion before the subsequent futur simple action (ouvrira).",
      },
    ],
  },

  "defi39-produce-1": {
    exerciseType: "produce",
    variants: [
      {
        cue: "Admittedly, local debates take time, but they build trust between residents and officials.",
        patternHint:
          "Pattern: Certes, [concession], mais [main point]  OR  D’une part, [arg 1]. D’autre part, [arg 2].",
        placeholder: "Write your own French sentence...",
        sampleAnswer:
          "Certes, les débats locaux prennent du temps, mais ils renforcent la confiance entre les habitants et les élus.",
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
          "Certes ... mais concedes a drawback before landing your core civic argument.",
      },
      {
        cue: "On the one hand, this project creates jobs. On the other hand, it protects green spaces.",
        patternHint:
          "Pattern: D’une part, [arg 1]. D’autre part, [arg 2].  OR  Certes, ..., mais ...",
        placeholder: "Write your own French sentence...",
        sampleAnswer:
          "D’une part, ce projet crée des emplois. D’autre part, il protège les espaces verts.",
        requiredKeywords: [
          "d’une part",
          "d'une part",
          "d’autre part",
          "d'autre part",
          "certes",
          "en somme",
        ],
        explanation:
          "Pairing d’une part with d’autre part structures two complementary points clearly.",
      },
    ],
  },

  "defi39-cloze-2": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Conjugate devoir in the conditionnel passé (tu) to express a past reproach",
        before: "Tu",
        baseVerb: "devoir",
        after: "nous prévenir avant de modifier le programme.",
        acceptedAnswers: ["aurais dû"],
        answerDisplay: "aurais dû",
        explanation:
          "Conditionnel passé of devoir = conditionnel présent of avoir (tu aurais) + past participle dû (“should have”).",
      },
      {
        cue: "Conjugate devoir in the conditionnel passé (ils) to express a past regret or reproach",
        before: "Les élus",
        baseVerb: "devoir",
        after: "consulter les habitants plus tôt.",
        acceptedAnswers: ["auraient dû"],
        answerDisplay: "auraient dû",
        explanation:
          "Use auraient dû (avoir in conditionnel présent + dû) to say “they should have consulted”.",
      },
    ],
  },

  "defi39-nuance-2": {
    exerciseType: "nuance",
    variants: [
      {
        prompt:
          "Which sentence respects the French mood rule for avant que (+ subjonctif) and après que (+ indicatif)?",
        options: [
          {
            text: "Avant que le débat prend fin, chacun pose une question, et après que le vote ait eu lieu, on annonce le résultat.",
            correct: false,
            explanation:
              "Both moods are reversed: avant que needs the subjonctif (prenne fin) and après que takes the indicatif (a eu lieu).",
          },
          {
            text: "Avant que le débat prenne fin, chacun pose une question, et après que le vote a eu lieu, on annonce le résultat.",
            correct: true,
            explanation:
              "Correct! avant que triggers the subjonctif (prenne fin), while après que takes the indicatif (a eu lieu).",
          },
          {
            text: "Avant que le débat prenne fin, chacun pose une question, et après que le vote ait eu lieu, on annonce le résultat.",
            correct: false,
            explanation:
              "In standard grammar, après que takes the indicatif (a eu lieu), not the subjonctif.",
          },
        ],
      },
      {
        prompt:
          "Which sentence respects the French mood rule for avant que (+ subjonctif) and après que (+ indicatif)?",
        options: [
          {
            text: "Avant que le maire prend sa décision, les citoyens s’expriment, et après que le projet a été approuvé, les travaux commencent.",
            correct: false,
            explanation:
              "avant que always requires the subjonctif (prenne), never the indicative (prend).",
          },
          {
            text: "Avant que le maire prenne sa décision, les citoyens s’expriment, et après que le projet ait été approuvé, les travaux commencent.",
            correct: false,
            explanation:
              "après que refers to a completed fact and takes the indicatif (a été approuvé) in standard French.",
          },
          {
            text: "Avant que le maire prenne sa décision, les citoyens s’expriment, et après que le projet a été approuvé, les travaux commencent.",
            correct: true,
            explanation:
              "Correct! avant que + subjonctif (prenne) and après que + indicatif (a été approuvé).",
          },
        ],
      },
    ],
  },

  "defi39-transform-2": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Rewrite as an unrealized past hypothesis using si + plus-que-parfait and conditionnel passé",
        sourceSentence:
          "Nous n’avons pas lu l’annonce à temps, donc nous n’avons pas assisté au forum.",
        placeholder: "Type the rewritten French sentence...",
        sampleAnswer:
          "Si nous avions lu l’annonce à temps, nous aurions assisté au forum.",
        requiredKeywords: ["si nous avions lu", "aurions assisté"],
        explanation:
          "Pair si + plus-que-parfait (avions lu) with the conditionnel passé (aurions assisté) for an imaginary past result.",
      },
      {
        cue: "Rewrite as an unrealized past hypothesis using si + plus-que-parfait and conditionnel passé",
        sourceSentence:
          "Il n’a pas préparé son discours, donc il a perdu ses moyens.",
        placeholder: "Type the rewritten French sentence...",
        sampleAnswer:
          "S’il avait préparé son discours, il n’aurait pas perdu ses moyens.",
        requiredKeywords: ["avait préparé", "aurait pas perdu"],
        explanation:
          "Use s’il + plus-que-parfait (avait préparé) followed by the conditionnel passé (n’aurait pas perdu).",
      },
    ],
  },

  "defi39-produce-2": {
    exerciseType: "produce",
    variants: [
      {
        cue: "It is necessary that young people have a voice in neighborhood projects.",
        patternHint:
          "Pattern: Il est nécessaire / essentiel / indispensable que + [sujet] + [subjonctif présent]",
        placeholder: "Write your own French sentence...",
        sampleAnswer:
          "Il est nécessaire que les jeunes aient leur mot à dire dans les projets de quartier.",
        requiredKeywords: [
          "essentiel qu",
          "indispensable qu",
          "primordial qu",
          "important qu",
          "nécessaire qu",
        ],
        explanation:
          "Impersonal necessity expressions followed by que always trigger the subjonctif présent (aient).",
      },
      {
        cue: "It is essential that everyone respect the rules of the debate.",
        patternHint:
          "Pattern: Il est essentiel / primordial / important que + [sujet] + [subjonctif présent]",
        placeholder: "Write your own French sentence...",
        sampleAnswer:
          "Il est essentiel que chacun respecte les règles du débat.",
        requiredKeywords: [
          "essentiel qu",
          "indispensable qu",
          "primordial qu",
          "important qu",
          "nécessaire qu",
        ],
        explanation:
          "Use il est essentiel que + subjonctif présent (respecte) when specifying who must act.",
      },
    ],
  },

  "notes-fr-cloze-apres-avoir": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Use the infinitif passé (“After reading your message”)",
        before: "Après",
        baseVerb: "lire",
        after: "ton message, je t’ai immédiatement rappelé.",
        acceptedAnswers: ["avoir lu"],
        answerDisplay: "avoir lu",
        explanation:
          "Après always takes the infinitif passé: avoir + past participle of lire (lu) → avoir lu.",
      },
      {
        cue: "Use the infinitif passé (“After arriving in Marseille”)",
        before: "Après",
        baseVerb: "arriver",
        after: "à Marseille, elle a appelé sa famille.",
        acceptedAnswers: ["être arrivée"],
        answerDisplay: "être arrivée",
        explanation:
          "arriver uses être, and the past participle agrees with the subject elle → être arrivée.",
      },
    ],
  },

  "notes-fr-cloze-laquelle": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Complete with the compound relative pronoun (à + lequel, masculine singular)",
        before: "Voici le film",
        baseVerb: "penser à",
        after: "je pensais hier soir.",
        acceptedAnswers: ["auquel"],
        answerDisplay: "auquel",
        explanation:
          "un film is masculine singular + penser à → à + lequel contracts to auquel.",
      },
      {
        cue: "Complete with the compound relative pronoun (à + lequel, feminine plural)",
        before: "Ce sont les associations",
        baseVerb: "participer à",
        after: "mon frère participe chaque mois.",
        acceptedAnswers: ["auxquelles"],
        answerDisplay: "auxquelles",
        explanation:
          "les associations is feminine plural + participer à → à + lesquelles contracts to auxquelles.",
      },
    ],
  },

  "notes-fr-transform-si-passe": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Rewrite as a past unreal hypothesis (si + plus-que-parfait → conditionnel passé)",
        sourceSentence:
          "Tu n’as pas vérifié les horaires, donc tu as raté le train.",
        placeholder: "Si tu avais vérifié...",
        sampleAnswer:
          "Si tu avais vérifié les horaires, tu n’aurais pas raté le train.",
        requiredKeywords: ["avais vérifié", "aurais pas raté"],
        explanation:
          "Past unreal conditions always pair Si + plus-que-parfait (avais vérifié) with the conditionnel passé (n’aurais pas raté).",
      },
      {
        cue: "Rewrite as a past unreal hypothesis (si + plus-que-parfait → conditionnel passé)",
        sourceSentence:
          "Elle n’a pas pris son parapluie, donc elle a été trempée.",
        placeholder: "Si elle avait pris...",
        sampleAnswer:
          "Si elle avait pris son parapluie, elle n’aurait pas été trempée.",
        requiredKeywords: ["avait pris", "aurait pas été"],
        explanation:
          "Use Si + plus-que-parfait (avait pris) in the condition clause and conditionnel passé (n’aurait pas été) in the result.",
      },
    ],
  },

  "defi32-cloze-savoir-subj": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Conjugate irregular verb savoir in the subjonctif présent (tu)",
        before: "Il faut que tu",
        baseVerb: "savoir",
        after: "d’où vient cette tradition.",
        acceptedAnswers: ["saches"],
        answerDisplay: "saches",
        explanation:
          "savoir uses the irregular subjunctive stem sach- for all persons → que tu saches.",
      },
      {
        cue: "Conjugate irregular verb savoir in the subjonctif présent (ils)",
        before: "Je veux que nos enfants",
        baseVerb: "savoir",
        after: "parler la langue de leurs grands-parents.",
        acceptedAnswers: ["sachent"],
        answerDisplay: "sachent",
        explanation:
          "Irregular subjunctive stem sach- + -ent for third-person plural → qu’ils sachent.",
      },
    ],
  },

  "defi31-nuance-imp-pc": {
    exerciseType: "nuance",
    variants: [
      {
        prompt:
          "Choose the sentence that cleanly contrasts an ongoing background action with a sudden event:",
        options: [
          {
            text: "J’ai préparé le dîner quand l’électricité se coupait.",
            correct: false,
            explanation:
              "The tenses are swapped: the ongoing cooking needs the imparfait, and the sudden power cut needs the passé composé.",
          },
          {
            text: "Je préparais le dîner quand l’électricité s’est coupée.",
            correct: true,
            explanation:
              "Correct! Imparfait (préparais) sets the ongoing scene, and passé composé (s’est coupée) marks the sudden interruption.",
          },
        ],
      },
      {
        prompt:
          "Choose the sentence that cleanly contrasts a background situation with a sudden change:",
        options: [
          {
            text: "Nous attendions le bus quand il s’est mis à neiger d’un coup.",
            correct: true,
            explanation:
              "Correct! Imparfait (attendions) describes the ongoing wait, and passé composé (s’est mis) marks the sudden onset of snow.",
          },
          {
            text: "Nous avons attendu le bus quand il se mettait à neiger d’un coup.",
            correct: false,
            explanation:
              "Waiting is the background (imparfait) and starting to snow suddenly is the interrupting event (passé composé).",
          },
        ],
      },
    ],
  },

  "defi28-cloze-y-en": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Replace « à la bibliothèque » with the right pronoun (y / en)",
        before: "Tu vas souvent à la bibliothèque ? Oui, j’",
        baseVerb: "",
        after: "vais tous les samedis.",
        acceptedAnswers: ["y"],
        answerDisplay: "y",
        explanation:
          "y replaces à + place (aller à la bibliothèque → j’y vais).",
      },
      {
        cue: "Replace « du musée » with the right pronoun (y / en)",
        before: "Vous revenez du musée ? Oui, nous",
        baseVerb: "",
        after: "revenons à l’instant.",
        acceptedAnswers: ["en"],
        answerDisplay: "en",
        explanation:
          "en replaces de + place (revenir du musée → nous en revenons).",
      },
    ],
  },

  "defi27-transform-neque": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Rewrite “only” using the restriction structure ne ... que",
        sourceSentence: "Elle boit seulement un café le matin.",
        placeholder: "Elle ne boit...",
        sampleAnswer: "Elle ne boit qu’un café le matin.",
        requiredKeywords: ["ne boit qu"],
        explanation:
          "Place ne before the verb (boit) and qu’ directly before the restricted element (un café).",
      },
      {
        cue: "Rewrite “only” using the restriction structure ne ... que",
        sourceSentence: "Nous avons seulement vingt minutes avant le départ.",
        placeholder: "Nous n’avons...",
        sampleAnswer: "Nous n’avons que vingt minutes avant le départ.",
        requiredKeywords: ["n’avons que", "n'avons que"],
        explanation:
          "Wrap n’ before avons and place que right before vingt minutes to express “only”.",
      },
    ],
  },

  "defi25-cloze-relatifs": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Choose qui / que / où for a subject",
        before: "La boulangerie",
        baseVerb: "",
        after: "ouvre à six heures fait d’excellents croissants.",
        acceptedAnswers: ["qui"],
        answerDisplay: "qui",
        explanation:
          "The relative pronoun is followed directly by the verb (ouvre), so it acts as the subject → qui.",
      },
      {
        cue: "Choose qui / que / où for a place",
        before: "C’est le parc",
        baseVerb: "",
        after: "nous faisions du vélo quand nous étions enfants.",
        acceptedAnswers: ["où"],
        answerDisplay: "où",
        explanation:
          "Use où to replace a place complement (dans ce parc).",
      },
    ],
  },

  "defi22-nuance-cod-coi": {
    exerciseType: "nuance",
    variants: [
      {
        prompt:
          "Replace « à son ami » in « Elle écrit une longue lettre à son ami »:",
        options: [
          {
            text: "Elle l’écrit une longue lettre.",
            correct: false,
            explanation:
              "l’ is a direct object (COD), whereas écrire À quelqu’un requires an indirect object pronoun (lui).",
          },
          {
            text: "Elle lui écrit une longue lettre.",
            correct: true,
            explanation:
              "Correct! écrire à quelqu’un takes the indirect object pronoun lui (singular).",
          },
        ],
      },
      {
        prompt:
          "Replace « mes collègues » in « Je retrouve mes collègues devant la gare »:",
        options: [
          {
            text: "Je les retrouve devant la gare.",
            correct: true,
            explanation:
              "Correct! retrouver quelqu’un has no preposition, so it takes the direct object pronoun les.",
          },
          {
            text: "Je leur retrouve devant la gare.",
            correct: false,
            explanation:
              "leur is for indirect objects (with à), whereas retrouver takes a direct object (les).",
          },
        ],
      },
    ],
  },

  "defi32-nuance-subj-imp-1": {
    exerciseType: "nuance",
    variants: [
      {
        prompt:
          "Which sentence correctly expresses “She wanted you (vous) to know the truth” after « elle voulait que »?",
        options: [
          {
            text: "Elle voulait que vous sachiez la vérité.",
            correct: true,
            explanation:
              "Correct! After vouloir que (even in the imparfait), French keeps the subjonctif présent: savoir → que vous sachiez, not imparfait saviez.",
          },
          {
            text: "Elle voulait que vous saviez la vérité.",
            correct: false,
            explanation:
              "saviez is the imparfait. Even though regular vous forms match (parliez), savoir has an irregular subjunctive stem sach-.",
          },
          {
            text: "Elle voulait que vous savez la vérité.",
            correct: false,
            explanation:
              "savez is the présent de l’indicatif. After elle voulait que, use the subjonctif présent sachiez.",
          },
        ],
      },
      {
        prompt:
          "Which sentence correctly expresses “We were afraid you (vous) might be late” after « nous avions peur que »?",
        options: [
          {
            text: "Nous avions peur que vous soyez en retard.",
            correct: true,
            explanation:
              "Correct! avoir peur que triggers the subjonctif présent even in a past narrative: être → que vous soyez, not imparfait étiez.",
          },
          {
            text: "Nous avions peur que vous étiez en retard.",
            correct: false,
            explanation:
              "étiez is the imparfait. After nous avions peur que, French requires the subjonctif présent soyez.",
          },
          {
            text: "Nous avions peur que vous êtes en retard.",
            correct: false,
            explanation:
              "êtes is the présent de l’indicatif. Fear + que requires the subjonctif présent (soyez).",
          },
        ],
      },
    ],
  },

  "defi32-nuance-subj-imp-2": {
    exerciseType: "nuance",
    variants: [
      {
        prompt:
          "Which sentence correctly pairs the imparfait (past background) with the subjonctif présent?",
        options: [
          {
            text: "Quand nous faisions ce projet, le chef voulait que nous fassions un bilan chaque soir.",
            correct: true,
            explanation:
              "Correct! faisions is the imparfait (past habit) and fassions is the subjonctif présent after voulait que.",
          },
          {
            text: "Quand nous fassions ce projet, le chef voulait que nous faisions un bilan chaque soir.",
            correct: false,
            explanation:
              "Swapped! quand takes the indicative imparfait (faisions), while voulait que takes the subjonctif présent (fassions).",
          },
          {
            text: "Quand nous faisions ce projet, le chef voulait que nous faisions un bilan chaque soir.",
            correct: false,
            explanation:
              "The first faisions (imparfait) is right, but voulait que requires the subjonctif présent fassions.",
          },
        ],
      },
      {
        prompt:
          "Which sentence correctly pairs the imparfait in the first clause with the subjonctif présent in the second?",
        options: [
          {
            text: "Nous ne savions pas l’adresse, mais il fallait que nous ayons les clés avant 18 h.",
            correct: true,
            explanation:
              "Correct! savions is imparfait (past state) and ayons is the subjonctif présent of avoir after il fallait que.",
          },
          {
            text: "Nous ne sachions pas l’adresse, mais il fallait que nous avions les clés avant 18 h.",
            correct: false,
            explanation:
              "Swapped! Simple past state takes imparfait (savions), and il fallait que requires subjonctif présent (ayons).",
          },
          {
            text: "Nous ne savions pas l’adresse, mais il fallait que nous avions les clés avant 18 h.",
            correct: false,
            explanation:
              "savions is right for a past state, but il fallait que requires the subjonctif présent ayons, not imparfait avions.",
          },
        ],
      },
    ],
  },

  "defi32-cloze-subj-imp-1": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Complete with the appropriate form of pouvoir (vous)",
        before: "Le directeur voulait que vous",
        baseVerb: "pouvoir",
        after: "assister à la réunion.",
        acceptedAnswers: ["puissiez"],
        answerDisplay: "puissiez",
        explanation:
          "vouloir que keeps the subjonctif présent even when vouloir is in the imparfait: pouvoir → que vous puissiez (not imparfait pouviez).",
      },
      {
        cue: "Complete with the appropriate form of faire (vous)",
        before: "Il fallait que vous",
        baseVerb: "faire",
        after: "attention aux détails du contrat.",
        acceptedAnswers: ["fassiez"],
        answerDisplay: "fassiez",
        explanation:
          "After il fallait que, French uses the subjonctif présent: faire → que vous fassiez (not imparfait faisiez).",
      },
    ],
  },

  "defi32-cloze-subj-imp-2": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Complete with the appropriate form of savoir (vous)",
        before: "Je tenais à ce que vous",
        baseVerb: "savoir",
        after: "pourquoi nous avons changé de date.",
        acceptedAnswers: ["sachiez"],
        answerDisplay: "sachiez",
        explanation:
          "tenir à ce que triggers the subjonctif présent even in a past context: savoir → que vous sachiez (not imparfait saviez).",
      },
      {
        cue: "Complete with the appropriate form of être (nous)",
        before: "Nos parents craignaient que nous ne",
        baseVerb: "être",
        after: "pas prêts à temps.",
        acceptedAnswers: ["soyons"],
        answerDisplay: "soyons",
        explanation:
          "craindre que triggers the subjonctif présent even in the imparfait (craignaient que): être → que nous soyons (not imparfait étions).",
      },
    ],
  },

  "defi32-cloze-subj-imp-3": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Complete with the appropriate form of avoir (vous)",
        before: "Bien que vous n’",
        baseVerb: "avoir",
        after: "pas beaucoup d’expérience, vous avez réussi le test.",
        acceptedAnswers: ["ayez"],
        answerDisplay: "ayez",
        explanation:
          "bien que requires the subjonctif présent: avoir → que vous ayez (no extra i, unlike imparfait aviez).",
      },
      {
        cue: "Complete with the appropriate form of être (vous)",
        before: "Hier, vous étiez fatigués, mais il fallait que vous",
        baseVerb: "être",
        after: "présents pour l’ouverture.",
        acceptedAnswers: ["soyez"],
        answerDisplay: "soyez",
        explanation:
          "Contrast the two forms in one sentence: vous étiez (imparfait) vs il fallait que vous soyez (subjonctif présent of être).",
      },
    ],
  },
};
