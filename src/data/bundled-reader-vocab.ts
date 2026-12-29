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
  {
    id: "read-vocab-fr-1797856000000-libraire-librairie",
    unitId: READER_VOCAB_UNIT_ID,
    language: "FR",
    exerciseType: "nuance",
    isQuickEligible: true,
    sourceRef: "Stories",
    payload: {
      prompt:
        "You want to say that the bookseller (the person) announced a book swap for Saturday. Which sentence is right?",
      options: [
        {
          text: "La librairie a annoncé qu'il allait organiser un échange de livres samedi.",
          correct: false,
          explanation:
            "La librairie is the bookshop (the place), not the person who runs it, and it is feminine so it also clashes with il.",
        },
        {
          text: "Le libraire a annoncé qu'il allait organiser un échange de livres samedi.",
          correct: true,
          explanation:
            "Le libraire (or la libraire) is the bookseller (the person). It pairs with the matching subject pronoun il (or elle for la libraire).",
        },
      ],
      askHint:
        "Person = le/la libraire (bookseller). Shop = la librairie (bookshop). Library = la bibliothèque.",
      variants: [
        {
          prompt:
            "You want to tell a friend that you bought a novel at the neighborhood bookshop. Which sentence is right?",
          options: [
            {
              text: "J'ai acheté ce roman dans le libraire du quartier.",
              correct: false,
              explanation:
                "Le libraire is the bookseller (a person), so you cannot buy a book inside le libraire. Use chez le libraire for the person or dans la librairie for the shop.",
            },
            {
              text: "J'ai acheté ce roman dans la librairie du quartier.",
              correct: true,
              explanation:
                "La librairie is the bookshop (the place where books are sold), so dans la librairie du quartier is natural.",
            },
          ],
          askHint:
            "Bookshop (place) = la librairie. Bookseller (person) = le/la libraire (use chez le libraire when referring to the person).",
        },
      ],
    },
  },
  {
    id: "read-vocab-fr-1797856060000-allaient-aillent",
    unitId: READER_VOCAB_UNIT_ID,
    language: "FR",
    exerciseType: "nuance",
    isQuickEligible: true,
    sourceRef: "Stories",
    payload: {
      prompt:
        "You are reporting a past statement: your friends told you they were going to cut back on online shopping. Which sentence uses the right form of aller?",
      options: [
        {
          text: "Mes amis m'ont dit qu'ils aillent réduire leurs achats en ligne cette année-là.",
          correct: false,
          explanation:
            "Aillent is the present subjunctive of aller. A factual statement after ont dit que takes the indicative, not the subjunctive.",
        },
        {
          text: "Mes amis m'ont dit qu'ils allaient réduire leurs achats en ligne cette année-là.",
          correct: true,
          explanation:
            "After a past reporting verb like ont dit que, futur proche (allons réduire) shifts to aller in the imparfait (allaient) + infinitive.",
        },
      ],
      askHint:
        "Reported statement (ont dit que) takes imparfait indicative: allaient. Wish, demand, or necessity (veulent que, il faut que) takes subjunctive: aillent.",
      variants: [
        {
          prompt:
            "You want to say that the teacher wants the students to go to the library before noon. Which sentence uses the right form of aller?",
          options: [
            {
              text: "Le professeur veut que les élèves allaient à la bibliothèque avant midi.",
              correct: false,
              explanation:
                "Allaient is the imparfait indicative. Verbs of wishing or demanding like vouloir que require the subjunctive.",
            },
            {
              text: "Le professeur veut que les élèves aillent à la bibliothèque avant midi.",
              correct: true,
              explanation:
                "Vouloir que triggers the subjunctive, so aller takes its third-person plural subjunctive form aillent.",
            },
          ],
          askHint:
            "Vouloir que / demander que / il faut que trigger the subjunctive: qu'ils aillent. Past reported speech (ont dit que) shifts futur proche to imparfait: qu'ils allaient.",
        },
      ],
    },
  },
  {
    id: "read-vocab-jp-1797866100000-kippu-chiketto",
    unitId: READER_VOCAB_UNIT_ID,
    language: "JP",
    exerciseType: "nuance",
    isQuickEligible: true,
    sourceRef: "Stories",
    payload: {
      prompt:
        "You’re at a JR station and want to ask where to buy a regular train ticket. Which sentence sounds more natural?",
      options: [
        {
          text: "すみません、電車のチケットはどこで買えますか。",
          correct: false,
          explanation:
            "チケット is mainly used for entertainment, events (concerts, movies, museums), and plane flights. For Shinkansen it can refer to digital reservations or app QR codes, but 切符 remains the standard everyday word for train tickets.",
        },
        {
          text: "すみません、電車の切符はどこで買えますか。",
          correct: true,
          explanation:
            "切符 (きっぷ) is used for land transportation like trains, buses, and subways. That is why JR stations label their ticket machines and counters きっぷうりば.",
        },
      ],
      askHint:
        "Land transport (trains, buses, subways) = 切符 (きっぷ, as in JR's きっぷうりば). Concerts, movies, museums, flights (and digital/QR Shinkansen reservations) = チケット.",
      variants: [
        {
          prompt:
            "You’re telling a friend that you bought two concert tickets for Saturday. Which word fits naturally?",
          options: [
            {
              text: "土曜日のコンサートの切符を二枚買いました。",
              correct: false,
              explanation:
                "切符 is used for land transportation like trains, buses, and subways, so it sounds unnatural for a concert.",
            },
            {
              text: "土曜日のコンサートのチケットを二枚買いました。",
              correct: true,
              explanation:
                "チケット is the standard word for entertainment and events, such as concerts, movies, and museums, as well as plane flights.",
            },
          ],
          askHint:
            "Entertainment, events (concerts, movies, museums), and flights = チケット. Everyday trains, buses, and subways = 切符 (きっぷ).",
        },
      ],
    },
  },
  {
    id: "read-vocab-jp-1797866200000-spell-chiketto",
    unitId: READER_VOCAB_UNIT_ID,
    language: "JP",
    exerciseType: "cloze",
    isQuickEligible: true,
    sourceRef: "Stories",
    payload: {
      cue: "Spell the katakana loanword for “ticket” (concert, movie, museum, flight)",
      before: "土曜日のコンサートの",
      baseVerb: "ticket (katakana)",
      after: "を二枚買いました。",
      acceptedAnswers: ["チケット"],
      answerDisplay: "チケット",
      explanation:
        "チケット uses チ + ケ + small ッ + ト (not ティケット or チケト).",
      askHint:
        "Katakana spelling trap: チ (chi) + ケ (ke) + small ッ + ト (to) = チケット.",
    },
  },
  {
    id: "read-vocab-jp-1797866260000-spell-ryokou",
    unitId: READER_VOCAB_UNIT_ID,
    language: "JP",
    exerciseType: "cloze",
    isQuickEligible: true,
    sourceRef: "Stories",
    payload: {
      cue: "Spell “trip / travel” in hiragana",
      before: "来月、北海道へ",
      baseVerb: "trip / travel (hiragana)",
      after: "に行きます。",
      acceptedAnswers: ["りょこう"],
      answerDisplay: "りょこう",
      explanation:
        "りょこう has small ょ (りょ) and a long vowel こう (not りょこ or りょうこう).",
      askHint:
        "Hiragana spelling trap: りょ (short) + こう (long vowel with う) = りょこう.",
    },
  },
  {
    id: "read-vocab-fr-1797872800000-sans-avec-corps",
    unitId: READER_VOCAB_UNIT_ID,
    language: "FR",
    exerciseType: "nuance",
    isQuickEligible: true,
    sourceRef: "Stories",
    payload: {
      prompt:
        "You want to say you never arrive at a friend’s house empty-handed. Which sentence sounds natural in French?",
      options: [
        {
          text: "Je n'arrive jamais avec les mains vides chez des amis.",
          correct: false,
          explanation:
            "French drops avec when a body part describes posture, condition, or manner. Adding avec makes your own hands sound like external accessories.",
        },
        {
          text: "Je n'arrive jamais les mains vides chez des amis.",
          correct: true,
          explanation:
            "French omits avec before a body part describing how you do an action: rentrer les mains vides, marcher les pieds nus, dormir les yeux ouverts, écouter la bouche bée.",
        },
      ],
      askHint:
        "Drop avec before body parts describing posture or manner: les mains vides, les pieds nus, les yeux ouverts, la bouche bée.",
      variants: [
        {
          prompt:
            "You want to say she loves walking barefoot on the beach. Which sentence sounds natural in French?",
          options: [
            {
              text: "Elle adore marcher avec les pieds nus sur le sable.",
              correct: false,
              explanation:
                "Do not add avec before a body part describing manner or state in French.",
            },
            {
              text: "Elle adore marcher les pieds nus sur le sable.",
              correct: true,
              explanation:
                "French uses the body part directly without avec: marcher les pieds nus, rentrer les mains vides, dormir les yeux ouverts.",
            },
          ],
          askHint:
            "No avec before body-part manner phrases: marcher les pieds nus, rentrer les mains vides, écouter la bouche bée.",
        },
      ],
    },
  },
  {
    id: "read-vocab-fr-1797872860000-sentir-bon-direct",
    unitId: READER_VOCAB_UNIT_ID,
    language: "FR",
    exerciseType: "nuance",
    isQuickEligible: true,
    sourceRef: "Stories",
    payload: {
      prompt:
        "You want to say that this pear cake smells wonderful like cinnamon. Which sentence is natural in French?",
      options: [
        {
          text: "Ce gâteau aux poires sent bon à la cannelle.",
          correct: false,
          explanation:
            "Watch the Portuguese (cheira a) and English (smells of) trap. In French, sentir bon takes a direct noun with the definite article, with no à or de.",
        },
        {
          text: "Ce gâteau aux poires sent bon la cannelle.",
          correct: true,
          explanation:
            "French uses sentir bon + le/la/les + noun directly: sentir bon la cannelle, sentir bon le café, sentir bon le pain chaud, sentir bon les vacances.",
        },
      ],
      askHint:
        "Pattern: sentir bon + le/la/les + noun (no à, no de). Examples: sentir bon la cannelle, ça sent bon le café, ça sent bon les vacances.",
      variants: [
        {
          prompt:
            "You step into a bakery and want to say it smells wonderful like warm bread. Which sentence is right?",
          options: [
            {
              text: "Dans cette boulangerie, ça sent bon de pain chaud.",
              correct: false,
              explanation:
                "Omit de and use the definite article directly after sentir bon.",
            },
            {
              text: "Dans cette boulangerie, ça sent bon le pain chaud.",
              correct: true,
              explanation:
                "Use ça sent bon + le/la/les + noun directly, without à or de: ça sent bon le pain chaud, ça sent bon la cannelle.",
            },
          ],
          askHint:
            "Direct definite article after sentir bon (no à or de): ça sent bon le pain chaud, ça sent bon la pluie.",
        },
      ],
    },
  },
  {
    id: "read-vocab-fr-1797872920000-tasse-verre",
    unitId: READER_VOCAB_UNIT_ID,
    language: "FR",
    exerciseType: "nuance",
    isQuickEligible: true,
    sourceRef: "Stories",
    payload: {
      prompt:
        "You’re at a restaurant and want to order a glass of red wine. Which sentence is right in French?",
      options: [
        {
          text: "Je vais prendre une tasse de vin rouge, s'il vous plaît.",
          correct: false,
          explanation:
            "False friend with Portuguese taça. In French, une tasse is a cup with a handle for hot drinks like coffee or tea, never a wine glass.",
        },
        {
          text: "Je vais prendre un verre de vin rouge, s'il vous plaît.",
          correct: true,
          explanation:
            "Un verre covers both an everyday drinking glass and a stemmed wine glass: un verre d'eau, un verre de vin rouge (and une coupe for champagne).",
        },
      ],
      askHint:
        "False friend: une tasse = cup for hot drinks (Portuguese xícara, not taça). Glass or wine glass = un verre (un verre d'eau, un verre de vin).",
      variants: [
        {
          prompt:
            "You want to offer your friend a cup of hot tea. Which sentence sounds natural in French?",
          options: [
            {
              text: "Tu veux un verre de thé chaud ?",
              correct: false,
              explanation:
                "Un verre is a drinking glass (for water, juice, or wine). For hot tea or coffee in a cup, French uses une tasse.",
            },
            {
              text: "Tu veux une tasse de thé chaud ?",
              correct: true,
              explanation:
                "Une tasse is a cup for hot drinks like tea, coffee, or hot chocolate (equivalent to Portuguese xícara, not taça).",
            },
          ],
          askHint:
            "Hot drinks in a cup (xícara) = une tasse (une tasse de thé, une tasse de café). Drinking glass or wine glass (copo / taça) = un verre.",
        },
      ],
    },
  },
  {
    id: "read-vocab-fr-1797872980000-tout-sans-article",
    unitId: READER_VOCAB_UNIT_ID,
    language: "FR",
    exerciseType: "nuance",
    isQuickEligible: true,
    sourceRef: "Stories",
    payload: {
      prompt:
        "You want to say that any problem must be reported immediately to reception. Which sentence expresses “any problem” in French?",
      options: [
        {
          text: "Tout le problème doit être signalé immédiatement à l'accueil.",
          correct: false,
          explanation:
            "With the article le, tout le problème means “the whole problem” (one specific problem in its entirety), not “any problem”.",
        },
        {
          text: "Tout problème doit être signalé immédiatement à l'accueil.",
          correct: true,
          explanation:
            "When tout or toute sits right before a singular noun with no article (no le or un), it means “any” or “every kind of”: tout problème (any problem), toute personne (anyone), à tout moment (at any time).",
        },
      ],
      askHint:
        "tout/toute + singular noun (no article) = “any” or “every kind of” (tout problème, toute question). Adding le/la changes it to “the whole / entire” (tout le problème).",
      variants: [
        {
          prompt:
            "You want to say that any question is welcome at the end of the talk. Which sentence is right in French?",
          options: [
            {
              text: "Toute la question est la bienvenue à la fin de la présentation.",
              correct: false,
              explanation:
                "Toute la question means “the whole question” (one specific question), not “any question”.",
            },
            {
              text: "Toute question est la bienvenue à la fin de la présentation.",
              correct: true,
              explanation:
                "Dropping the article after toute gives the meaning “any” or “every kind of”: toute question (any question), toute personne (any person), en toute liberté (in complete freedom).",
            },
          ],
          askHint:
            "No article after tout/toute = “any / every kind of” (toute question, tout problème). With la/le = “the entire / whole” (toute la question).",
        },
      ],
    },
  },
  {
    id: "read-vocab-fr-1797873040000-tout-sans-article-cloze",
    unitId: READER_VOCAB_UNIT_ID,
    language: "FR",
    exerciseType: "cloze",
    isQuickEligible: true,
    sourceRef: "Stories",
    payload: {
      cue: "Say “any mail” (tout + singular noun, no article)",
      before: "Safran s’endort profondément, son ruban bleu enfin débarrassé de ",
      baseVerb: "tout + courrier",
      after: ".",
      acceptedAnswers: ["tout courrier"],
      answerDisplay: "tout courrier",
      explanation:
        "Place tout directly before a singular noun with no le or un to mean “any” or “every kind of”: débarrassé de tout courrier (cleared of any mail), tout retard (any delay), tout problème (any problem).",
      askHint:
        "Drop the article after tout/toute to mean “any / every kind of”: débarrassé de tout courrier (no le or un).",
      variants: [
        {
          cue: "Say “any delay” (tout + singular noun, no article)",
          before: "Merci de nous prévenir de ",
          baseVerb: "tout + retard",
          after: " avant le départ.",
          acceptedAnswers: ["tout retard"],
          answerDisplay: "tout retard",
          explanation:
            "Place tout directly before a singular noun with no le or un to mean “any” or “every kind of”: tout retard (any delay), tout courrier (any mail), à tout moment (at any time).",
          askHint:
            "Drop the article after tout/toute to mean “any / every kind of”: tout retard (not tout le retard, which means “the entire delay”).",
        },
        {
          cue: "Say “any person / anyone” (toute + feminine singular noun, no article)",
          before: "",
          baseVerb: "tout + personne",
          after: " souhaitant participer doit s'inscrire avant vendredi.",
          acceptedAnswers: ["Toute personne", "toute personne"],
          answerDisplay: "Toute personne",
          explanation:
            "With a feminine singular noun and no article, toute means “any” or “every”: toute personne (any person / anyone), toute question (any question).",
          askHint:
            "Feminine singular noun with no article after toute = “any / every”: Toute personne (no la or une).",
        },
      ],
    },
  },
  {
    id: "read-vocab-jp-1797873100000-nureru",
    unitId: READER_VOCAB_UNIT_ID,
    language: "JP",
    exerciseType: "vocab",
    isQuickEligible: true,
    sourceRef: "Stories",
    payload: {
      word: "濡れる",
      reading: "ぬれる",
      meaning: "to get wet",
      contextCue: "雨で濡れる",
      contextSentence: "傘を忘れて、雨で濡れてしまいました。",
      exampleSentence: "傘を忘れて、雨で濡れてしまいました。",
      exampleEnglish: "I forgot my umbrella and ended up getting wet in the rain.",
      askHint:
        "Group II (ru-verb): 濡れる (ぬれる), 濡れます, 濡れて. Often paired with 〜てしまう for getting caught in the rain (雨で濡れてしまいました). Antonym: 乾く (かわく, to dry).",
    },
  },
  {
    id: "read-vocab-jp-1797873160000-noriokureru",
    unitId: READER_VOCAB_UNIT_ID,
    language: "JP",
    exerciseType: "vocab",
    isQuickEligible: true,
    sourceRef: "Stories",
    payload: {
      word: "乗り遅れる",
      reading: "のりおくれる",
      meaning: "to miss (a train, bus, or flight)",
      contextCue: "電車に乗り遅れる",
      contextSentence: "雨が強くて、電車に乗り遅れてしまいました。",
      exampleSentence: "雨が強くて、電車に乗り遅れてしまいました。",
      exampleEnglish: "The rain was heavy, and I ended up missing the train.",
      askHint:
        "Compound Group II verb: 乗る (to board) + 遅れる (to be late). Always takes the particle に for the vehicle you miss (電車に乗り遅れる, バスに乗り遅れる).",
    },
  },
  {
    id: "read-vocab-jp-1797873220000-noriokureru-nureru-cloze",
    unitId: READER_VOCAB_UNIT_ID,
    language: "JP",
    exerciseType: "cloze",
    isQuickEligible: true,
    sourceRef: "Stories",
    payload: {
      cue: "Fill in the particle + verb for “missed the train” (te-form before しまいました)",
      before: "傘を忘れて、電車",
      baseVerb: "particle + 乗り遅れる (て-form)",
      after: "しまいました。",
      acceptedAnswers: ["に乗り遅れて", "にのりおくれて"],
      answerDisplay: "に乗り遅れて",
      explanation:
        "乗り遅れる (のりおくれる, to miss a train or bus) always takes the particle に for the vehicle you miss, never を. As a Group II verb, its te-form is 乗り遅れて.",
      askHint:
        "Use に + 乗り遅れる (Group II: drop る and add て for 乗り遅れて) before しまいました.",
      variants: [
        {
          cue: "Fill in “got wet” (te-form before しまいました)",
          before: "傘を忘れて、雨で",
          baseVerb: "濡れる (て-form)",
          after: "しまいました。",
          acceptedAnswers: ["濡れて", "ぬれて"],
          answerDisplay: "濡れて",
          explanation:
            "濡れる (ぬれる, to get wet) is a Group II (ru-verb), so its te-form is 濡れて. Pairing it with 〜てしまいました expresses the regret or bad luck of getting wet.",
          askHint:
            "Group II verb 濡れる (ぬれる): drop る and add て for 濡れて.",
        },
      ],
    },
  },
  {
    id: "read-vocab-fr-1797873280000-phalene",
    unitId: READER_VOCAB_UNIT_ID,
    language: "FR",
    exerciseType: "vocab",
    isQuickEligible: true,
    sourceRef: "Stories",
    payload: {
      word: "la phalène",
      reading: "",
      meaning: "moth (a night-flying moth, plural les phalènes)",
      contextCue: "les phalènes autour de la lampe",
      contextSentence: "Le soir, les phalènes tournent autour de la lampe du jardin.",
      exampleSentence: "Le soir, les phalènes tournent autour de la lampe du jardin.",
      exampleEnglish: "In the evening, the moths flutter around the garden lamp.",
      askHint:
        "Usually feminine (une phalène, la phalène), plural les phalènes. A literary word for a night moth. Everyday French says un papillon de nuit, and un papillon alone means a butterfly.",
    },
  },
  {
    id: "read-vocab-fr-1797873340000-ensoleille",
    unitId: READER_VOCAB_UNIT_ID,
    language: "FR",
    exerciseType: "vocab",
    isQuickEligible: true,
    sourceRef: "Stories",
    payload: {
      word: "ensoleillé, ensoleillée",
      reading: "",
      meaning: "sunny, sunlit",
      contextCue: "une journée ensoleillée",
      contextSentence: "Nous avons passé une journée ensoleillée au bord de la mer.",
      exampleSentence: "Nous avons passé une journée ensoleillée au bord de la mer.",
      exampleEnglish: "We spent a sunny day by the sea.",
      askHint:
        "From le soleil (the sun). Agrees like any adjective: un temps ensoleillé, une journée ensoleillée, des matins ensoleillés. Also used for places that get lots of sun: un appartement ensoleillé.",
    },
  },
  {
    id: "read-vocab-fr-1797873400000-apprendre-enseigner",
    unitId: READER_VOCAB_UNIT_ID,
    language: "FR",
    exerciseType: "nuance",
    isQuickEligible: true,
    sourceRef: "Stories",
    payload: {
      prompt:
        "You are at the cheese shop and want to say that Madame Bernard teaches (or tells) you that the flavor changes with the season. Which sentence is right in French?",
      options: [
        {
          text: "J'apprends à Madame Bernard que le goût change selon la saison.",
          correct: false,
          explanation:
            "False friend with Portuguese aprender. In French, apprendre quelque chose à quelqu'un means to teach or tell something to someone, never to learn from them. This sentence says you are teaching or telling Madame Bernard.",
        },
        {
          text: "Madame Bernard m'apprend que le goût change selon la saison.",
          correct: true,
          explanation:
            "With an indirect object (m', te, lui, nous, vous, leur, or à quelqu'un), apprendre switches from “to learn” to “to teach” or “to tell/inform” (ensinar or contar in Portuguese). Without an indirect object, apprendre means to learn (j'apprends le français) or to find out/hear news (j'ai appris la nouvelle).",
        },
      ],
      askHint:
        "False friend with Portuguese aprender: apprendre quelque chose = to learn (aprender) or to find out (ficar sabendo), whereas apprendre quelque chose à quelqu'un (m'apprend, lui apprend) = to teach (ensinar) or to tell/inform (contar). To say “learn from someone”, use apprendre avec or apprendre de.",
      variants: [
        {
          prompt:
            "You want to say that your grandmother teaches you how to bake bread. Which sentence is right in French?",
          options: [
            {
              text: "J'apprends à ma grand-mère à faire du pain.",
              correct: false,
              explanation:
                "False friend with Portuguese aprender. Apprendre à quelqu'un à + infinitive means to teach someone to do something, so this sentence says you are teaching your grandmother to bake bread.",
            },
            {
              text: "Ma grand-mère m'apprend à faire du pain.",
              correct: true,
              explanation:
                "With an indirect object (m', te, lui, à quelqu'un), apprendre means to teach (ensinar), the natural everyday counterpart to formal enseigner. Without an indirect object, j'apprends à faire du pain means I am learning to bake bread.",
            },
          ],
          askHint:
            "False friend with Portuguese aprender: X apprend à Y à faire = X teaches Y to do (ensina Y a fazer), while X apprend à faire = X learns to do (aprende a fazer).",
        },
      ],
    },
  },
  {
    id: "read-vocab-fr-1797873460000-tiens-a-souligner",
    unitId: READER_VOCAB_UNIT_ID,
    language: "FR",
    exerciseType: "vocab",
    isQuickEligible: true,
    sourceRef: "Stories",
    payload: {
      word: "je tiens à souligner",
      reading: "",
      meaning: "I want to emphasize, I would like to highlight (I make a point of pointing out)",
      contextCue: "je tiens à souligner que...",
      contextSentence: "Je tiens à souligner que toute l'équipe a travaillé dur sur ce projet.",
      exampleSentence: "Je tiens à souligner que toute l'équipe a travaillé dur sur ce projet.",
      exampleEnglish: "I want to emphasize that the whole team worked hard on this project.",
      askHint:
        "Combines tenir à + infinitive (to make a point of, be keen to) with souligner (literally to underline, figuratively to highlight or emphasize). Takes que + indicative (je tiens à souligner que...) or a direct noun (je tiens à souligner l'importance de...). Same useful pattern as je tiens à vous remercier and je tiens à préciser.",
    },
  },
  {
    id: "read-vocab-fr-1797873520000-ne-pas-que",
    unitId: READER_VOCAB_UNIT_ID,
    language: "FR",
    exerciseType: "nuance",
    isQuickEligible: true,
    sourceRef: "Stories",
    payload: {
      prompt:
        "You want to conclude an essay by saying that advertising does not only have negative effects on children (it has positive ones too). Which sentence is right in French?",
      options: [
        {
          text: "La publicité n'a que des effets négatifs sur les enfants.",
          correct: false,
          explanation:
            "Without pas, ne... que means “only” (seulement). This sentence says the opposite: that advertising has only negative effects.",
        },
        {
          text: "La publicité n'a pas que d'effets négatifs sur les enfants.",
          correct: false,
          explanation:
            "ne... pas que (“not only”) is the right structure, but after pas que the article stays des (not de/d') because pas negates que, not the noun itself. Compare: n'a pas d'effets (no effects) vs n'a pas que des effets (not only negative effects).",
        },
        {
          text: "La publicité n'a pas que des effets négatifs sur les enfants.",
          correct: true,
          explanation:
            "ne... que means “only” (seulement), so adding pas gives ne... pas que (“not only”, não só). Keep the full article des/du/de la after que: n'a pas que des effets négatifs, il n'y a pas que du mauvais.",
        },
      ],
      askHint:
        "ne... que = only (só). ne... pas que = not only (não só, pas seulement). Keep des/du/de la after que (n'a pas que des défauts, never pas que de défauts).",
      variants: [
        {
          prompt:
            "You want to say that remote work does not only have advantages (it also has downsides). Which sentence is right in French?",
          options: [
            {
              text: "Le télétravail n'a que des avantages.",
              correct: false,
              explanation:
                "Without pas, ne... que means “only”, so this says remote work has only advantages.",
            },
            {
              text: "Le télétravail n'a pas que d'avantages.",
              correct: false,
              explanation:
                "Keep the full indefinite article des after pas que (not d'), because pas negates que rather than the noun.",
            },
            {
              text: "Le télétravail n'a pas que des avantages.",
              correct: true,
              explanation:
                "ne... pas que means “not only” (pas seulement), and keeps des/du/de la before the noun: n'a pas que des avantages.",
            },
          ],
          askHint:
            "ne... pas que = not only (não só), and keeps des/du/de la (n'a pas que des avantages).",
        },
      ],
    },
  },
  {
    id: "read-vocab-fr-1797873580000-faute-de-frappe",
    unitId: READER_VOCAB_UNIT_ID,
    language: "FR",
    exerciseType: "vocab",
    isQuickEligible: true,
    sourceRef: "Stories",
    payload: {
      word: "une faute de frappe",
      reading: "",
      meaning: "typo, typing mistake",
      contextCue: "c'est sûrement une faute de frappe",
      contextSentence: "Désolé pour la faute de frappe dans mon dernier message.",
      exampleSentence: "Désolé pour la faute de frappe dans mon dernier message.",
      exampleEnglish: "Sorry for the typo in my last message.",
      askHint:
        "Literally a “keystroke mistake” (from frapper, to strike a key). Distinct from une faute d'orthographe (a spelling mistake) and une faute de grammaire (a grammar mistake).",
    },
  },
  {
    id: "read-vocab-fr-1797873640000-en-effet-consequence",
    unitId: READER_VOCAB_UNIT_ID,
    language: "FR",
    exerciseType: "nuance",
    isQuickEligible: true,
    sourceRef: "Stories",
    payload: {
      prompt:
        "« En effet » introduces a reason or proof for what you just said (not a result). Which sentence uses « en effet » correctly?",
      options: [
        {
          text: "Il a plu toute la journée. En effet, le pique-nique a été annulé.",
          correct: false,
          explanation:
            "False friend trap! En effet never introduces a result or consequence (“as a result / therefore”). Here the canceled picnic is a consequence of the rain, so French uses donc or par conséquent (not en effet).",
        },
        {
          text: "Les résultats sont positifs. En effet, la consommation de lait a augmenté.",
          correct: true,
          explanation:
            "En effet introduces a reason, proof, or confirmation for what you just said (like “indeed / in fact”, Portuguese de fato or é que). Never use it for a consequence (use donc or par conséquent for results).",
        },
      ],
      askHint:
        "False friend with Portuguese “com efeito” (result): en effet = indeed / in fact (de fato, é que) introducing proof or a reason for the previous sentence. For a result or consequence, use donc or par conséquent.",
      variants: [
        {
          prompt:
            "Remember that « en effet » introduces a reason or proof for the previous claim, never a consequence. Which sentence uses it correctly?",
          options: [
            {
              text: "J'ai pris un gros déjeuner. En effet, je n'ai pas faim ce soir.",
              correct: false,
              explanation:
                "Not being hungry is a result of eating a big lunch, so use donc or par conséquent here (not en effet).",
            },
            {
              text: "Je n'ai pas faim ce soir. En effet, j'ai pris un gros déjeuner.",
              correct: true,
              explanation:
                "Here en effet introduces the reason explaining the previous claim (de fato / é que): claim first, then en effet + proof or reason.",
            },
          ],
          askHint:
            "Order matters: claim first, then en effet + reason/proof (de fato, é que). Cause first, then donc / par conséquent + result.",
        },
      ],
    },
  },
  {
    id: "read-vocab-fr-1797873700000-reglement-regulation",
    unitId: READER_VOCAB_UNIT_ID,
    language: "FR",
    exerciseType: "nuance",
    isQuickEligible: true,
    sourceRef: "Stories",
    payload: {
      prompt:
        "You are writing to the mayor about an official city bylaw on noise. Which French sentence uses the right word (avoiding the false friend « régulation »)?",
      options: [
        {
          text: "Il faut renforcer la régulation municipale sur le bruit.",
          correct: false,
          explanation:
            "False friend trap! In French, la régulation means the ongoing process of balancing or managing a system (like traffic flow or temperature), not a written law or bylaw.",
        },
        {
          text: "Il faut renforcer le règlement municipal sur le bruit.",
          correct: true,
          explanation:
            "Un règlement (or la réglementation) is an official regulation, bylaw, or set of written rules from an authority. Use une règle for a general rule (les règles de tri), and reserve la régulation for balancing a system (la régulation du trafic).",
        },
      ],
      askHint:
        "False friend with English “regulation”: un règlement / la réglementation = official written bylaw or rules (regulamento / regulamentação). une règle = general rule. la régulation = ongoing process of regulating or balancing a system (la régulation du trafic, la régulation thermique).",
      variants: [
        {
          prompt:
            "Which sentence uses « la régulation » naturally in French (as an ongoing balancing process, not a written rule)?",
          options: [
            {
              text: "Les visiteurs doivent respecter la régulation du parc.",
              correct: false,
              explanation:
                "A set of park rules to follow is le règlement du parc (or les règles du parc), not la régulation.",
            },
            {
              text: "La ville investit dans la régulation du trafic automobile.",
              correct: true,
              explanation:
                "Here la régulation describes the ongoing management and balancing of traffic flow, which is its natural French meaning.",
            },
          ],
          askHint:
            "Written rules you follow = un règlement / une règle. System flow or balance control = la régulation (du trafic, thermique, émotionnelle).",
        },
      ],
    },
  },
  {
    id: "read-vocab-fr-1797873760000-en-dehors-de",
    unitId: READER_VOCAB_UNIT_ID,
    language: "FR",
    exerciseType: "nuance",
    isQuickEligible: true,
    sourceRef: "Stories",
    payload: {
      prompt:
        "You want to say “outside the neighborhood” (linking directly to a noun). Which sentence is grammatical in French?",
      options: [
        {
          text: "Ce parc se trouve dehors le quartier.",
          correct: false,
          explanation:
            "dehors is a standalone adverb (“outdoors / outside”, as in Il fait froid dehors) and cannot attach directly to a noun.",
        },
        {
          text: "Ce parc se trouve dehors du quartier.",
          correct: false,
          explanation:
            "Even with du, dehors cannot act as a preposition before a noun. French requires the full prepositional phrase en dehors de.",
        },
        {
          text: "Ce parc se trouve en dehors du quartier.",
          correct: true,
          explanation:
            "Use en dehors de (+ noun) whenever you specify a physical or figurative boundary (en dehors du quartier, en dehors des heures de bureau). Use plain dehors only on its own as an adverb (Les enfants jouent dehors).",
        },
      ],
      askHint:
        "dehors = standalone adverb (Il fait froid dehors, Les enfants jouent dehors). en dehors de (+ noun) = preposition for any physical, time, or figurative boundary (en dehors du quartier, en dehors des heures d'ouverture).",
      variants: [
        {
          prompt:
            "Remember that plain « dehors » only stands alone, while « en dehors de » links to a noun. Which sentence correctly says “outside opening hours”?",
          options: [
            {
              text: "Le bureau est fermé dehors des heures d'ouverture.",
              correct: false,
              explanation:
                "Before a noun (les heures d'ouverture), French requires en dehors de (en dehors des heures d'ouverture), never plain dehors.",
            },
            {
              text: "Le bureau est fermé en dehors des heures d'ouverture.",
              correct: true,
              explanation:
                "en dehors de works for time boundaries as well as places: en dehors des heures d'ouverture (outside opening hours).",
            },
          ],
          askHint:
            "No noun after it -> dehors (Il attend dehors). Noun after it -> en dehors de + du/de la/des (en dehors de la ville, en dehors des horaires).",
        },
      ],
    },
  },
  {
    id: "read-vocab-jp-1798167900000-spell-tanjoubi",
    unitId: READER_VOCAB_UNIT_ID,
    language: "JP",
    exerciseType: "cloze",
    isQuickEligible: true,
    sourceRef: "Stories",
    payload: {
      cue: "Spell “birthday” in hiragana",
      before: "友達の",
      baseVerb: "birthday (hiragana)",
      after: "にケーキを作りました。",
      acceptedAnswers: ["たんじょうび"],
      answerDisplay: "たんじょうび",
      explanation:
        "たんじょうび has small ょ and a long vowel じょう (た・ん・じょ・う・び, not たんじょび).",
      askHint:
        "Hiragana spelling trap: たん + じょう (long vowel with う) + び = たんじょうび.",
    },
  },
  {
    id: "read-vocab-jp-1798512000000-noun-ability-transform",
    unitId: READER_VOCAB_UNIT_ID,
    language: "JP",
    exerciseType: "transform",
    isQuickEligible: false,
    sourceRef: "Stories",
    payload: {
      cue: "Rewrite in the shorter noun form (N₁ の N₂ ができます)",
      sourceSentence: "このアプリでホテルを予約することができます。",
      placeholder: "Type the shorter Japanese sentence...",
      sampleAnswer: "このアプリでホテルの予約ができます。",
      requiredKeywords: ["の予約", "のよやく", "ができます"],
      explanation:
        "Change を to の and drop すること to turn ホテルを予約することができます into the concise noun form ホテルの予約ができます. This N₁ の N₂ ができます pattern is very common for services and things you can do.",
      askHint:
        "N₁ を N₂ することができます → N₁ の N₂ ができます (flip を to の and drop すること). Works for skills (車の運転ができます) and services or possibilities (ホテルの予約ができます).",
    },
  },
  {
    id: "read-vocab-jp-1798512060000-noun-ability-cloze",
    unitId: READER_VOCAB_UNIT_ID,
    language: "JP",
    exerciseType: "cloze",
    isQuickEligible: true,
    sourceRef: "Stories",
    payload: {
      cue: "Express ability with a noun phrase (N₁ の N₂ ができます)",
      before: "兄はパソコン",
      baseVerb: "修理する",
      after: "ができます。",
      acceptedAnswers: ["の修理", "のしゅうり"],
      answerDisplay: "の修理",
      explanation:
        "Turn パソコンを修理することができます into the concise noun phrase パソコンの修理ができます by changing を to の and dropping すること.",
      askHint:
        "Noun-form ability: N₁ を N₂ することができます → N₁ の N₂ ができます (パソコンの修理ができます, 車の運転ができます).",
      variants: [
        {
          cue: "Express ability with a noun phrase (N₁ の N₂ ができます)",
          before: "彼女は英語",
          baseVerb: "翻訳する",
          after: "ができます。",
          acceptedAnswers: ["の翻訳", "のほんやく"],
          answerDisplay: "の翻訳",
          explanation:
            "Turn 英語を翻訳することができます into the concise noun form 英語の翻訳ができます by replacing を with の and dropping すること.",
          askHint:
            "N₁ を N₂ することができます → N₁ の N₂ ができます (英語の翻訳ができます).",
        },
      ],
    },
  },
  {
    id: "read-vocab-jp-1798512120000-noun-ability-particle-trap",
    unitId: READER_VOCAB_UNIT_ID,
    language: "JP",
    exerciseType: "nuance",
    isQuickEligible: true,
    sourceRef: "Stories",
    payload: {
      prompt:
        "You want to say concisely that you can drive a car using the noun 運転 (not 運転すること). Which sentence uses the right particle?",
      options: [
        {
          text: "私は車を運転ができます。",
          correct: false,
          explanation:
            "Trap! を marks the object of a verb (車を運転する), so you cannot link 車を directly to the bare noun 運転ができます. Switch を to の to connect two nouns.",
        },
        {
          text: "私は車の運転ができます。",
          correct: true,
          explanation:
            "When nominalizing 車を運転する before ができます, connect the two nouns with の (車の運転ができます). You can also use the potential verb form 車が運転できます, but never mix を with a bare noun.",
        },
        {
          text: "私は車に運転ができます。",
          correct: false,
          explanation:
            "に does not link a noun to an action noun here. Use の to connect two nouns (車の運転ができます).",
        },
      ],
      askHint:
        "Three natural ways to say “can drive a car”: 車を運転することができます (verb + こと), 車が運転できます (potential verb), and 車の運転ができます (noun phrase with の). Never 車を運転ができます.",
      variants: [
        {
          prompt:
            "You want to tell a guest that they can book a hotel on this website using the concise noun form. Which sentence is grammatical?",
          options: [
            {
              text: "このサイトでホテルを予約ができます。",
              correct: false,
              explanation:
                "You cannot put を directly before the bare noun 予約ができます. Either keep the verb (ホテルを予約することができます), use potential form (ホテルが予約できます), or link the nouns with の (ホテルの予約ができます).",
            },
            {
              text: "このサイトでホテルの予約ができます。",
              correct: true,
              explanation:
                "ホテルの予約 connects the two nouns cleanly with の before ができます, which is the standard concise phrasing on websites, signs, and in everyday speech.",
            },
            {
              text: "このサイトでホテルの予約をできます。",
              correct: false,
              explanation:
                "できます always marks what is possible with が (never を), so it must be ホテルの予約ができます.",
            },
          ],
          askHint:
            "Noun + ができます uses の between the two nouns and が before できます: ホテルの予約ができます (not を…ができます and not …をできます).",
        },
      ],
    },
  },
];




