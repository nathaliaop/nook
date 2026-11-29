import type { LessonRecap } from "./lesson-recaps";

export const DEFI_LESSON_RECAPS: Record<string, LessonRecap> = {
  // ==================== Défi 1 (A1) ====================
  "defi-1-1": {
    unitId: "defi-1-1",
    grammarPoints: [
      {
        pattern: "Être & Avoir au présent",
        summary: "Core foundation verbs for identity, nationality, profession (être) and age or possession (avoir).",
        examples: [
          { text: "Je suis étudiante et j’ai vingt-cinq ans.", translation: "I am a student and I am 25 years old." },
          { text: "Ils sont français et ils ont un chat.", translation: "They are French and they have a cat." },
        ],
        formation: {
          rule: "Both être and avoir are irregular and memorized directly:",
          rows: [
            { label: "être", value: "je suis · tu es · il/elle est · nous sommes · vous êtes · ils/elles sont" },
            { label: "avoir", value: "j’ai · tu as · il/elle a · nous avons · vous avez · ils/elles ont" },
          ],
        },
      },
      {
        pattern: "Les articles définis & indéfinis (le/la/les · un/une/des)",
        summary: "Every French noun carries masculine or feminine gender; use un/une/des for introducing something new and le/la/l’/les for specific or general categories.",
        examples: [
          { text: "C’est un livre intéressant. J’aime le cinéma.", translation: "It's an interesting book. I like cinema." },
        ],
      },
    ],
  },

  "defi-1-2": {
    unitId: "defi-1-2",
    grammarPoints: [
      {
        pattern: "Les verbes réguliers en -er au présent",
        summary: "Covers the vast majority of French verbs (parler, aimer, habiter, regarder, écouter).",
        examples: [
          { text: "J’écoute de la musique et nous regardons un film.", translation: "I listen to music and we watch a movie." },
        ],
        formation: {
          rule: "Drop -er from the infinitive to get the stem, then add the present endings:",
          exampleVerb: "parler → stem: parl-",
          rows: [
            { label: "je / tu / il·elle", value: "parle (-e) · parles (-es) · parle (-e)" },
            { label: "nous / vous / ils·elles", value: "parlons (-ons) · parlez (-ez) · parlent (-ent)" },
          ],
          irregulars: "Note: -e, -es, -e, and -ent are all silent!",
        },
      },
      {
        pattern: "La négation simple (ne ... pas)",
        summary: "Wrap ne (or n’ before a vowel/h) and pas directly around the conjugated verb. Indefinite/partitive articles un/une/des become de/d’ after a negative verb (except with être).",
        examples: [
          { text: "Je n’aime pas le café, je ne bois pas de thé.", translation: "I don't like coffee; I don't drink tea." },
        ],
      },
    ],
  },

  "defi-1-3": {
    unitId: "defi-1-3",
    grammarPoints: [
      {
        pattern: "Il y a & les prépositions de lieu",
        summary: "Describe what exists in a neighborhood (il y a / il n’y a pas de) and where things sit (à côté de, en face de, près de, entre, devant, derrière).",
        examples: [
          { text: "Il y a une boulangerie en face de la gare.", translation: "There is a bakery across from the station." },
        ],
      },
      {
        pattern: "L’impératif présent (directions & conseils)",
        summary: "Give directions or gentle commands without stating a subject pronoun.",
        examples: [
          { text: "Tournez à gauche, puis continuez tout droit !", translation: "Turn left, then keep going straight!" },
        ],
        formation: {
          rule: "Take the present tense tu, nous, and vous forms and drop the subject pronoun. For -er verbs (and aller), drop the final -s on the tu form:",
          exampleVerb: "tourner → tourne / tournons / tournez",
          rows: [
            { label: "tu (-er verbs)", value: "tu tournes → Tourne ! (drop -s)" },
            { label: "nous / vous", value: "Tournons ! / Tournez !" },
          ],
          irregulars: "être (sois, soyons, soyez) · avoir (aie, ayons, ayez) · savoir (sache, sachons, sachez).",
        },
        relatedLessons: [{ label: "Verbes en -er", unitId: "defi-1-2", unitCode: "Défi 1 U2" }],
      },
    ],
  },

  "defi-1-4": {
    unitId: "defi-1-4",
    grammarPoints: [
      {
        pattern: "Les verbes pronominaux (se lever, se coucher, se préparer)",
        summary: "Used for daily routines where the action reflects back on the subject.",
        examples: [
          { text: "Je me lève à sept heures et je me promène le soir.", translation: "I get up at seven and take a walk in the evening." },
        ],
        formation: {
          rule: "Add the matching reflexive pronoun directly before the conjugated verb:",
          exampleVerb: "se lever → stem: lèv-/lev-",
          rows: [
            { label: "je / tu / il·elle", value: "je me lève · tu te lèves · il/elle se lève" },
            { label: "nous / vous / ils·elles", value: "nous nous levons · vous vous levez · ils/elles se lèvent" },
          ],
          irregulars: "In the negative, ne goes before the reflexive pronoun: Je ne me lève pas tôt.",
        },
      },
      {
        pattern: "Dire l’heure & les moments de la journée",
        summary: "Use il est + heure (et quart, et demie, moins le quart) and le matin / l’après-midi / le soir for habits.",
        examples: [
          { text: "Il est huit heures et demie. Le matin, je lis vingt minutes.", translation: "It's 8:30. In the morning, I read for twenty minutes." },
        ],
      },
    ],
  },

  "defi-1-5": {
    unitId: "defi-1-5",
    grammarPoints: [
      {
        pattern: "Le futur proche (aller au présent + infinitif)",
        summary: "Express upcoming plans or something about to happen soon.",
        examples: [
          { text: "Ce week-end, nous allons visiter un musée.", translation: "This weekend, we're going to visit a museum." },
        ],
        formation: {
          rule: "Conjugate aller in the present tense + infinitive verb:",
          exampleVerb: "aller + partir",
          rows: [
            { label: "je / tu / il·elle", value: "je vais partir · tu vas partir · il/elle va partir" },
            { label: "nous / vous / ils·elles", value: "nous allons partir · vous allez partir · ils/elles vont partir" },
          ],
          irregulars: "Negation wraps around aller: Je ne vais pas sortir ce soir.",
        },
      },
      {
        pattern: "Pouvoir, vouloir, devoir + infinitif",
        summary: "Modal verbs for ability/permission (pouvoir), desire (vouloir), and obligation (devoir).",
        examples: [
          { text: "Tu peux venir demain ? Je dois finir un projet.", translation: "Can you come tomorrow? I have to finish a project." },
        ],
        formation: {
          rule: "Memorize the singular stems (x/x/t or s/s/t) and plural stems:",
          rows: [
            { label: "pouvoir", value: "peux · peux · peut · pouvons · pouvez · peuvent" },
            { label: "vouloir", value: "veux · veux · veut · voulons · voulez · veulent" },
            { label: "devoir", value: "dois · dois · doit · devons · devez · doivent" },
          ],
        },
      },
    ],
  },

  "defi-1-6": {
    unitId: "defi-1-6",
    grammarPoints: [
      {
        pattern: "Initiation au passé composé (avoir / être + participe passé)",
        summary: "Talk about completed events in the past. Most verbs use avoir; movement/change-of-state verbs and all pronominal verbs use être.",
        examples: [
          { text: "Hier, j’ai mangé au restaurant et je suis rentrée tard.", translation: "Yesterday, I ate at a restaurant and came home late." },
        ],
        formation: {
          rule: "Auxiliary (avoir or être in the present) + participe passé:",
          rows: [
            { label: "-er verbs → -é", value: "parler → parlé · manger → mangé" },
            { label: "-ir verbs → -i", value: "finir → fini · choisir → choisi" },
            { label: "-re verbs → -u", value: "vendre → vendu · attendre → attendu" },
          ],
          irregulars: "Key irregular participles: faire → fait · être → été · avoir → eu · prendre → pris · voir → vu · lire → lu · venir → venu.",
        },
        relatedLessons: [
          { label: "Être & Avoir", unitId: "defi-1-1", unitCode: "Défi 1 U1" },
          { label: "Accords du passé composé", unitId: "defi-2-4", unitCode: "Défi 2 U4" },
        ],
      },
    ],
  },

  "defi-1-7": {
    unitId: "defi-1-7",
    grammarPoints: [
      {
        pattern: "Les adjectifs démonstratifs (ce, cet, cette, ces)",
        summary: "Point to specific objects (“this / that / these / those”).",
        examples: [
          { text: "J’aime bien cette veste et cet imperméable.", translation: "I really like this jacket and this raincoat." },
        ],
        formation: {
          rule: "Match gender, number, and whether a masculine singular noun starts with a vowel/silent h:",
          rows: [
            { label: "Masc. sing. (consonant)", value: "ce manteau" },
            { label: "Masc. sing. (vowel / h)", value: "cet article · cet homme" },
            { label: "Fem. sing. / Plural", value: "cette robe · ces chaussures" },
          ],
        },
      },
      {
        pattern: "Poser des questions (quel, combien, est-ce que)",
        summary: "Ask about prices, choices, and details using quel(le)(s) + noun, combien coûte..., and est-ce que.",
        examples: [
          { text: "Quelle taille faites-vous ? Combien coûte ce pull ?", translation: "What size do you wear? How much is this sweater?" },
        ],
      },
    ],
  },

  "defi-1-8": {
    unitId: "defi-1-8",
    grammarPoints: [
      {
        pattern: "Les articles partitifs (du, de la, de l’, des) & quantités",
        summary: "Express unspecified quantities (“some”). After a quantity word (beaucoup, un peu, un kilo) or negation, drop the article to plain de / d’.",
        examples: [
          { text: "Je prends du pain, de la confiture et un peu de beurre.", translation: "I'm having some bread, jam, and a little butter." },
        ],
      },
      {
        pattern: "Le pronom EN (quantité / de + nom)",
        summary: "Replaces a noun introduced by du / de la / des, a number, or de, so you don't repeat the food or item.",
        examples: [
          { text: "Des pommes ? Oui, j’en achète souvent. J’en veux trois.", translation: "Apples? Yes, I buy them often. I want three of them." },
        ],
        relatedLessons: [{ label: "Pronoms Y et EN", unitId: "defi-2-8", unitCode: "Défi 2 U8" }],
      },
    ],
  },

  // ==================== Défi 2 (A2) ====================
  "defi-2-1": {
    unitId: "defi-2-1",
    grammarPoints: [
      {
        pattern: "Les indicateurs de fréquence & la quantité précise",
        summary: "Structure habits and shopping patterns using souvent, parfois, rarement, ne...jamais, trop de, assez de.",
        examples: [
          { text: "J’achète rarement en ligne, je préfère voir les produits.", translation: "I rarely buy online; I prefer seeing the products." },
        ],
      },
      {
        pattern: "Les verbes irréguliers du quotidien (acheter, préférer, payer)",
        summary: "Stem-changing -er verbs take a grave accent (è) when the ending is silent (je, tu, il/elle, ils/elles), keeping normal e/é for nous/vous.",
        examples: [
          { text: "J’achète local, mais nous achetons aussi au marché.", translation: "I buy locally, and we also buy at the market." },
        ],
        formation: {
          rule: "Boot-shaped stem change (je, tu, il/elle, ils/elles change; nous & vous keep the infinitive stem):",
          exampleVerb: "acheter → achèt- / achet-",
          rows: [
            { label: "je / tu / il·elle / ils·elles", value: "achète · achètes · achète · achètent" },
            { label: "nous / vous", value: "achetons · achetez" },
          ],
        },
      },
    ],
  },

  "defi-2-2": {
    unitId: "defi-2-2",
    grammarPoints: [
      {
        pattern: "Les pronoms COD (me, te, le, la, l’, nous, vous, les)",
        summary: "Replace a direct object (no preposition after the verb: voir quelqu’un, lire un livre). Placed directly before the verb (or before the infinitive).",
        examples: [
          { text: "Ce roman ? Je le lis chaque soir avant de dormir.", translation: "This novel? I read it every evening before sleeping." },
        ],
      },
      {
        pattern: "Les pronoms COI (me, te, lui, nous, vous, leur)",
        summary: "Replace an indirect person introduced by à (parler à, téléphoner à, écrire à, offrir à). lui works for both him and her!",
        examples: [
          { text: "J’appelle ma sœur → Je lui téléphone ce soir.", translation: "I'm calling my sister → I'll phone her tonight." },
          { text: "Je parle à mes amis → Je leur écris souvent.", translation: "I talk to my friends → I write to them often." },
        ],
      },
    ],
  },

  "defi-2-3": {
    unitId: "defi-2-3",
    grammarPoints: [
      {
        pattern: "Le comparatif (plus / moins / aussi ... que)",
        summary: "Compare qualities (adjectives/adverbs), quantities (plus de / moins de / autant de + noun), or actions (verb + plus / moins / autant).",
        examples: [
          { text: "Cet appartement est plus lumineux mais moins grand que l’ancien.", translation: "This apartment is brighter but smaller than the old one." },
        ],
        formation: {
          rule: "Watch the two key irregular comparatives:",
          rows: [
            { label: "bon → meilleur(e)(s)", value: "Ce café est meilleur que l’autre. (never plus bon)" },
            { label: "bien → mieux", value: "On dort mieux au calme. (never plus bien)" },
          ],
        },
      },
      {
        pattern: "Le superlatif (le / la / les plus ... de)",
        summary: "Express the top or bottom extreme within a group.",
        examples: [
          { text: "C’est le quartier le plus calme de la ville.", translation: "It's the quietest neighborhood in the city." },
        ],
      },
    ],
  },

  "defi-2-4": {
    unitId: "defi-2-4",
    grammarPoints: [
      {
        pattern: "Le passé composé : être vs avoir & les accords",
        summary: "With être (DR & MRS VANDERTRAMP + all pronominal verbs), the past participle agrees with the subject. With avoir, it agrees only with a preceding COD!",
        examples: [
          { text: "Elles sont parties tôt et elles se sont retrouvées au parc.", translation: "They left early and met up at the park." },
          { text: "La lettre que j’ai écrite est sur la table.", translation: "The letter that I wrote is on the table." },
        ],
        formation: {
          rule: "Check auxiliary first, then add -e (fem.) and/or -s (pl.) when agreement applies:",
          rows: [
            { label: "Auxiliary être", value: "Always matches subject: elle est allée · ils sont venus" },
            { label: "Auxiliary avoir", value: "No agreement unless COD comes BEFORE verb: les photos que j’ai prises" },
          ],
          irregulars: "Pronominal verbs don't agree if followed by a direct object: Elle s’est lavé les mains.",
        },
        relatedLessons: [
          { label: "Initiation passé composé", unitId: "defi-1-6", unitCode: "Défi 1 U6" },
          { label: "Pronoms COD", unitId: "defi-2-2", unitCode: "Défi 2 U2" },
        ],
      },
    ],
  },

  "defi-2-5": {
    unitId: "defi-2-5",
    grammarPoints: [
      {
        pattern: "Les pronoms relatifs simples (qui, que, où)",
        summary: "Connect two clauses cleanly without repeating the noun: qui = subject (followed by verb), que = direct object (followed by subject + verb), où = place or time.",
        examples: [
          { text: "C’est un métier qui demande de la patience.", translation: "It's a job that requires patience." },
          { text: "Le projet que nous préparons commence le jour où tu arrives.", translation: "The project that we're preparing starts the day you arrive." },
        ],
      },
      {
        pattern: "Le futur simple",
        summary: "Talk about future projects, predictions, and formal plans.",
        examples: [
          { text: "L’année prochaine, je parlerai mieux français et j’irai à Lyon.", translation: "Next year, I'll speak French better and I'll go to Lyon." },
        ],
        formation: {
          rule: "Keep the full infinitive (drop final -e for -re verbs) as the stem, then add the avoir-like endings:",
          exampleVerb: "parler → parler- | prendre → prendr-",
          rows: [
            { label: "je / tu / il·elle", value: "parlerai (-ai) · parleras (-as) · parlera (-a)" },
            { label: "nous / vous / ils·elles", value: "parlerons (-ons) · parlerez (-ez) · parleront (-ont)" },
          ],
          irregulars: "être → ser- · avoir → aur- · aller → ir- · faire → fer- · pouvoir → pourr- · vouloir → voudr- · venir → viendr- · voir → verr-.",
        },
      },
    ],
  },

  "defi-2-6": {
    unitId: "defi-2-6",
    grammarPoints: [
      {
        pattern: "Le conditionnel présent (conseil & politesse)",
        summary: "Give soft advice (tu devrais, il faudrait), make polite requests (je voudrais, pourriez-vous), or express wishes.",
        examples: [
          { text: "Tu devrais dormir un peu plus cette semaine.", translation: "You should sleep a bit more this week." },
        ],
        formation: {
          rule: "Take the exact same stem as the futur simple, and add the imparfait endings (-ais, -ais, -ait, -ions, -iez, -aient):",
          exampleVerb: "devoir → futur stem devr- + imparfait endings",
          rows: [
            { label: "je / tu / il·elle", value: "devrais · devrais · devrait" },
            { label: "nous / vous / ils·elles", value: "devrions · devriez · devraient" },
          ],
          irregulars: "Uses the exact same irregular stems as futur simple (ser-, aur-, ir-, fer-, pourr-, voudr-).",
        },
        relatedLessons: [
          { label: "Futur simple (stems)", unitId: "defi-2-5", unitCode: "Défi 2 U5" },
          { label: "Imparfait (endings)", unitId: "defi-2-7", unitCode: "Défi 2 U7" },
        ],
      },
      {
        pattern: "L’impératif avec pronoms",
        summary: "In affirmative commands, pronouns go AFTER the verb with a hyphen (me → moi, te → toi). In negative commands, they stay BEFORE the verb.",
        examples: [
          { text: "Repose-toi bien ! Ne te couche pas trop tard.", translation: "Rest well! Don't go to bed too late." },
        ],
        relatedLessons: [{ label: "Impératif présent", unitId: "defi-1-3", unitCode: "Défi 1 U3" }],
      },
    ],
  },

  "defi-2-7": {
    unitId: "defi-2-7",
    grammarPoints: [
      {
        pattern: "L’imparfait (descriptions & habitudes au passé)",
        summary: "Paint background scenery, feelings, weather, and repeated past habits (“used to / was doing”).",
        examples: [
          { text: "Quand j’étais petite, nous courions dans le jardin chaque été.", translation: "When I was little, we used to run in the garden every summer." },
        ],
        formation: {
          rule: "Take the nous form in the present tense, drop -ons to get the stem, and add the imparfait endings:",
          exampleVerb: "courir → nous courons → stem: cour-",
          rows: [
            { label: "je / tu / il·elle", value: "je courais (-ais) · tu courais (-ais) · il/elle courait (-ait)" },
            { label: "nous / vous / ils·elles", value: "nous courions (-ions) · vous couriez (-iez) · ils/elles couraient (-aient)" },
          ],
          irregulars: "Only ONE irregular stem in the entire language: être → ét- (j’étais, tu étais, nous étions...).",
        },
      },
      {
        pattern: "La négation complexe & la restriction (ne ... que)",
        summary: "Refine negation with ne...plus (no longer), ne...jamais (never), ne...rien (nothing), ne...personne (nobody), and ne...que (only).",
        examples: [
          { text: "Je ne regarde plus la télé, je n’écoute que des podcasts.", translation: "I no longer watch TV; I only listen to podcasts." },
        ],
        relatedLessons: [{ label: "Négation simple", unitId: "defi-1-2", unitCode: "Défi 1 U2" }],
      },
    ],
  },

  "defi-2-8": {
    unitId: "defi-2-8",
    grammarPoints: [
      {
        pattern: "Les pronoms Y et EN",
        summary: "Y replaces a place (à/en/dans/chez...) or à + thing (penser à → j’y pense). EN replaces de + noun or quantity (parler de → j’en parle).",
        examples: [
          { text: "Kyoto ? J’y suis allée l’automne dernier et j’en garde un beau souvenir.", translation: "Kyoto? I went there last autumn and keep a fond memory of it." },
        ],
        relatedLessons: [{ label: "Pronom EN (quantité)", unitId: "defi-1-8", unitCode: "Défi 1 U8" }],
      },
      {
        pattern: "Les adverbes en -ment",
        summary: "Describe how an action happens (lentement, doucement, facilement, vraiment).",
        examples: [
          { text: "Nous avons marché tranquillement le long de la rivière.", translation: "We walked peacefully along the river." },
        ],
        formation: {
          rule: "Take the feminine singular adjective + -ment (or masculine + -ment if it already ends in a vowel):",
          rows: [
            { label: "Standard (fem. + -ment)", value: "lent → lente → lentement · doux → douce → doucement" },
            { label: "Ends in vowel", value: "vrai → vraiment · facile → facilement" },
            { label: "-ant / -ent", value: "courant → couramment · prudent → prudemment" },
          ],
        },
      },
    ],
  },

  // ==================== Défi 3 (B1) ====================
  "defi-3-1": {
    unitId: "defi-3-1",
    grammarPoints: [
      {
        pattern: "Imparfait vs Passé composé (récit au passé)",
        summary: "Use imparfait for the ongoing scene, mood, or habit, and passé composé for the sudden completed action that moves the story forward.",
        examples: [
          { text: "Il pleuvait doucement quand le train est entré en gare.", translation: "It was raining softly when the train pulled into the station." },
        ],
        relatedLessons: [
          { label: "Imparfait", unitId: "defi-2-7", unitCode: "Défi 2 U7" },
          { label: "Passé composé", unitId: "defi-2-4", unitCode: "Défi 2 U4" },
        ],
      },
      {
        pattern: "Exprimer ses sentiments (être ravi de / avoir peur que)",
        summary: "Same subject uses de + infinitif; two different subjects trigger que + subjonctif!",
        examples: [
          { text: "Je suis heureuse de te revoir, et je suis ravie que tu sois là.", translation: "I'm happy to see you again, and delighted that you're here." },
        ],
        relatedLessons: [{ label: "Subjonctif présent", unitId: "defi-3-2", unitCode: "Défi 3 U2" }],
      },
    ],
  },

  "defi-3-2": {
    unitId: "defi-3-2",
    grammarPoints: [
      {
        pattern: "Le subjonctif présent",
        summary: "Required after que when expressing necessity (il faut que), desire (je veux que), emotion (je suis content que), doubt (je doute que), or concession (bien que).",
        examples: [
          { text: "Il faut que nous prenions le temps d’écouter les anciens.", translation: "We need to take the time to listen to the elders." },
        ],
        formation: {
          rule: "Take the ils/elles present form, drop -ent for the stem of je/tu/il·elle/ils·elles; use the nous/vous imparfait stem for nous/vous:",
          exampleVerb: "courir → ils courent (cour-) | prendre → ils prennent / nous prenions",
          rows: [
            { label: "je / tu / il·elle", value: "que je coure (-e) · que tu coures (-es) · qu’il coure (-e)" },
            { label: "nous / vous / ils·elles", value: "que nous courions (-ions) · que vous couriez (-iez) · qu’ils courent (-ent)" },
          ],
          irregulars: "Key irregulars: être (sois/soyons) · avoir (aie/ayons) · aller (aille/allions) · faire (fasse) · pouvoir (puisse) · savoir (sache) · vouloir (veuille/voulions).",
        },
      },
      {
        pattern: "La mise en relief (c’est ... qui / c’est ... que · ce qui / ce que ... c’est)",
        summary: "Spotlight the exact element you want to emphasize in a story or opinion.",
        examples: [
          { text: "Ce qui me touche dans ce conte, c’est sa simplicité.", translation: "What moves me in this tale is its simplicity." },
        ],
        relatedLessons: [{ label: "Qui / que / où", unitId: "defi-2-5", unitCode: "Défi 2 U5" }],
      },
    ],
  },

  "defi-3-3": {
    unitId: "defi-3-3",
    grammarPoints: [
      {
        pattern: "Les pronoms relatifs composés (lequel, auquel, duquel)",
        summary: "Used after prepositions (avec, pour, dans, à, de) when referring to things (for people, qui is usually preferred).",
        examples: [
          { text: "Voici la langue à laquelle je m’intéresse depuis trois ans.", translation: "Here is the language I've been interested in for three years." },
        ],
        formation: {
          rule: "Match gender & number; contract à + lequel → auquel / auxquels / auxquelles, and de + lequel → duquel / desquels / desquelles:",
          rows: [
            { label: "Base", value: "lequel (m.s.) · laquelle (f.s.) · lesquels (m.p.) · lesquelles (f.p.)" },
            { label: "With à", value: "auquel · à laquelle · auxquels · auxquelles" },
            { label: "With de", value: "duquel · de laquelle · desquels · desquelles" },
          ],
        },
      },
      {
        pattern: "L’hypothèse sur le présent / futur (si + imparfait → conditionnel présent)",
        summary: "Imagine a hypothetical situation right now (“If I had more time, I would travel”). Never put conditionnel right after si!",
        examples: [
          { text: "Si je parlais quatre langues, je lirais les romans en version originale.", translation: "If I spoke four languages, I'd read novels in the original." },
        ],
        relatedLessons: [
          { label: "Imparfait", unitId: "defi-2-7", unitCode: "Défi 2 U7" },
          { label: "Conditionnel présent", unitId: "defi-2-6", unitCode: "Défi 2 U6" },
        ],
      },
    ],
  },

  "defi-3-4": {
    unitId: "defi-3-4",
    grammarPoints: [
      {
        pattern: "Le pronom relatif DONT",
        summary: "Replaces anything introduced by de (parler de, avoir besoin de, être fier de, or possession “whose”).",
        examples: [
          { text: "C’est le film dont je t’ai parlé hier soir.", translation: "That's the movie I told you about last night." },
        ],
      },
      {
        pattern: "Le plus-que-parfait (antériorité dans le passé)",
        summary: "Express a past action that happened even earlier than another past event (“had done”).",
        examples: [
          { text: "Quand nous sommes arrivés, le spectacle avait déjà commencé.", translation: "When we arrived, the show had already started." },
        ],
        formation: {
          rule: "Auxiliary (avoir or être in the imparfait) + participe passé:",
          exampleVerb: "commencer → avait commencé | partir → était partie",
          rows: [
            { label: "With avoir", value: "j’avais · tu avais · il avait · nous avions · vous aviez · ils avaient + PP" },
            { label: "With être", value: "j’étais · tu étais · elle était · nous étions · vous étiez · ils étaient + PP (agrees)" },
          ],
        },
        relatedLessons: [
          { label: "Imparfait", unitId: "defi-2-7", unitCode: "Défi 2 U7" },
          { label: "Participe passé", unitId: "defi-2-4", unitCode: "Défi 2 U4" },
        ],
      },
      {
        pattern: "Le gérondif (en + participe présent)",
        summary: "Shows two simultaneous actions by the same subject (“while doing”) or the method (“by doing”).",
        examples: [
          { text: "J’apprends beaucoup en lisant un peu chaque matin.", translation: "I learn a lot by reading a little every morning." },
        ],
        formation: {
          rule: "Take the nous present form, drop -ons, add -ant, and place en in front:",
          exampleVerb: "lire → nous lisons → en lisant | courir → nous courons → en courant",
          rows: [
            { label: "Formula", value: "en + stem (nous présent minus -ons) + -ant" },
          ],
          irregulars: "Only 3 irregulars: être → en étant · avoir → en ayant · savoir → en sachant.",
        },
      },
    ],
  },

  "defi-3-5": {
    unitId: "defi-3-5",
    grammarPoints: [
      {
        pattern: "La concession (bien que / quoique + subjonctif · malgré + nom)",
        summary: "Acknowledge a contrast (“although / despite”). Bien que takes a clause with subjonctif; malgré takes a noun directly (never malgré que).",
        examples: [
          { text: "Bien qu’il pleuve, nous sortons marcher sans téléphone.", translation: "Although it's raining, we're going out for a walk without our phones." },
          { text: "Malgré la fatigue, elle a terminé son article.", translation: "Despite the fatigue, she finished her article." },
        ],
        relatedLessons: [{ label: "Subjonctif présent", unitId: "defi-3-2", unitCode: "Défi 3 U2" }],
      },
      {
        pattern: "Le but (pour que / afin que + subjonctif · pour / afin de + infinitif)",
        summary: "Use pour / afin de + infinitif when both clauses share the same subject, and pour que / afin que + subjonctif when the subjects differ.",
        examples: [
          { text: "Je coupe les notifications pour rester concentrée.", translation: "I turn off notifications in order to stay focused." },
          { text: "Il parle lentement pour que tout le monde comprenne.", translation: "He speaks slowly so that everyone understands." },
        ],
      },
      {
        pattern: "Le subjonctif passé",
        summary: "Used after a subjonctif trigger when the action happened BEFORE the main verb.",
        examples: [
          { text: "Je suis contente que tu aies pu déconnecter ce week-end.", translation: "I'm glad you were able to unplug this weekend." },
        ],
        formation: {
          rule: "Auxiliary (avoir or être in the subjonctif présent) + participe passé:",
          rows: [
            { label: "With avoir", value: "que j’aie · que tu aies · qu’il ait · que nous ayons · que vous ayez · qu’ils aient + PP" },
            { label: "With être", value: "que je sois · que tu sois · qu’elle soit · que nous soyons · que vous soyez · qu’ils soient + PP" },
          ],
        },
        relatedLessons: [
          { label: "Subjonctif présent", unitId: "defi-3-2", unitCode: "Défi 3 U2" },
          { label: "Participe passé", unitId: "defi-2-4", unitCode: "Défi 2 U4" },
        ],
      },
    ],
  },

  "defi-3-6": {
    unitId: "defi-3-6",
    grammarPoints: [
      {
        pattern: "La voix passive (être + participe passé + par / de)",
        summary: "Place the focus on what receives the action. Conjugate être in whatever tense you need, and always match the past participle to the subject.",
        examples: [
          { text: "Ces produits sont fabriqués par des artisans locaux.", translation: "These products are made by local artisans." },
          { text: "Cette marque est appréciée de tous.", translation: "This brand is appreciated by everyone." },
        ],
        formation: {
          rule: "être (in the target tense) + participe passé (agrees with subject) + par (action) or de (state/feeling):",
          rows: [
            { label: "Présent", value: "Le produit est vendu · Les légumes sont cultivés" },
            { label: "Passé composé", value: "La loi a été votée" },
            { label: "Futur simple", value: "L’objet sera réparé" },
          ],
        },
        relatedLessons: [{ label: "Participe passé & accords", unitId: "defi-2-4", unitCode: "Défi 2 U4" }],
      },
      {
        pattern: "Le discours rapporté au passé",
        summary: "When the reporting verb is in the past (elle a dit que...), shift the original tense one step backward.",
        examples: [
          { text: "Elle a expliqué qu’elle achetait moins en ligne.", translation: "She explained that she was buying less online." },
          { text: "Il a promis qu’il réparerait son téléphone.", translation: "He promised he would repair his phone." },
        ],
        formation: {
          rule: "Tense backshift table after a past reporting verb (a dit / expliquait / a affirmé):",
          rows: [
            { label: "Présent → Imparfait", value: "« Je viens » → Il a dit qu’il venait." },
            { label: "Passé composé → Plus-que-parfait", value: "« J’ai fini » → Elle a dit qu’elle avait fini." },
            { label: "Futur simple → Conditionnel présent", value: "« Je viendrai » → Il a dit qu’il viendrait." },
          ],
        },
        relatedLessons: [
          { label: "Imparfait", unitId: "defi-2-7", unitCode: "Défi 2 U7" },
          { label: "Plus-que-parfait", unitId: "defi-3-4", unitCode: "Défi 3 U4" },
          { label: "Conditionnel présent", unitId: "defi-2-6", unitCode: "Défi 2 U6" },
        ],
      },
    ],
  },

  "defi-3-7": {
    unitId: "defi-3-7",
    grammarPoints: [
      {
        pattern: "La cause & la conséquence (comme, puisque, grâce à, à cause de, donc, si bien que)",
        summary: "Nuance why something happened: grâce à (positive cause + noun), à cause de (negative cause + noun), puisque (known reason), si bien que (natural result).",
        examples: [
          { text: "Grâce aux pistes cyclables, beaucoup d’habitants prennent le vélo.", translation: "Thanks to bike lanes, many residents take the bicycle." },
        ],
      },
      {
        pattern: "La condition (à condition que + subjonctif · au cas où + conditionnel)",
        summary: "Go beyond plain si to specify strict conditions or precautions.",
        examples: [
          { text: "Nous réussirons à condition que chacun change ses habitudes.", translation: "We'll succeed provided everyone changes their habits." },
          { text: "Prends une gourde au cas où il ferait chaud.", translation: "Bring a water bottle in case it gets hot." },
        ],
        relatedLessons: [
          { label: "Subjonctif présent", unitId: "defi-3-2", unitCode: "Défi 3 U2" },
          { label: "Conditionnel présent", unitId: "defi-2-6", unitCode: "Défi 2 U6" },
        ],
      },
    ],
  },

  "defi-3-8": {
    unitId: "defi-3-8",
    grammarPoints: [
      {
        pattern: "La mise en relief avec ce qui, ce que, ce dont (2)",
        summary: "Spotlight what triggers indignation, hope, or debate in social issues (les inégalités, la contestation, les incivilités). Match the pronoun to the verb’s construction, then conclude with c’est / ce sont.",
        examples: [
          { text: "Ce qui est nouveau, c’est la variété des revendications.", translation: "What is new is the variety of demands." },
          { text: "Ce dont je suis fière, c’est d’avoir compris les idées principales.", translation: "What I’m proud of is having understood the main ideas." },
        ],
        formation: {
          rule: "Choose ce qui / ce que / ce dont based on its grammatical role before c’est / ce sont:",
          rows: [
            { label: "ce qui (+ verb)", value: "Subject: Ce qui me fâche, ce sont les incivilités." },
            { label: "ce que (+ subject + verb)", value: "Direct object: Ce que nous réclamons, c’est le partage équitable." },
            { label: "ce dont (+ verb taking de)", value: "Replaces de: Ce dont j’ai besoin, c’est de calme." },
          ],
        },
        relatedLessons: [
          { label: "Mise en relief (1)", unitId: "defi-3-2", unitCode: "Défi 3 U2" },
          { label: "Pronom dont", unitId: "defi-3-4", unitCode: "Défi 3 U4" },
        ],
      },
      {
        pattern: "Exprimer une volonté & revendiquer (souhaiter, exiger, réclamer, vouloir)",
        summary: "Rank demands from polite (j’aimerais, je souhaite) to firm (je réclame, j’exige, j’ordonne). Use infinitive when the subject is the same, and que + subjonctif when the subjects differ.",
        examples: [
          { text: "Nous exigeons que les entreprises atteignent la parité.", translation: "We demand that companies achieve parity." },
          { text: "Les riverains réclament que la mairie agisse contre le bruit.", translation: "Local residents demand that city hall act against the noise." },
        ],
        formation: {
          rule: "Same subject → infinitive · Different subjects → que + subjonctif:",
          rows: [
            { label: "Same subject", value: "Je souhaite participer · J’exige d’être écoutée" },
            { label: "Different subjects", value: "Je veux / souhaite / réclame / exige / ordonne que + subjonctif" },
          ],
          irregulars: "Key U8 lexique: une revendication (demand), le mécontentement, la grogne, le ras-le-bol, ne rien lâcher (never give up).",
        },
        relatedLessons: [{ label: "Subjonctif présent", unitId: "defi-3-2", unitCode: "Défi 3 U2" }],
      },
      {
        pattern: "Le participe présent composé (ayant + PP / étant + PP)",
        summary: "Formal/written way to state a prior cause (“having noticed...”, “having argued...”) when both clauses share the exact same subject.",
        examples: [
          { text: "N’ayant constaté aucune diminution des nuisances, je renouvelle ma demande.", translation: "Having observed no decrease in the noise disturbances, I renew my request." },
          { text: "S’étant disputée avec tous ses voisins, elle a décidé de déménager.", translation: "Having argued with all her neighbors, she decided to move." },
        ],
        formation: {
          rule: "Build with ayant or étant (with agreement!) + participe passé; negation wraps around ayant/étant:",
          rows: [
            { label: "With avoir", value: "ayant + PP (ayant constaté · n’ayant pas reçu)" },
            { label: "With être / pronominal", value: "étant + PP (étant partis · s’étant disputée)" },
          ],
        },
        relatedLessons: [
          { label: "Gérondif & participe présent", unitId: "defi-3-4", unitCode: "Défi 3 U4" },
          { label: "Accords du participe passé", unitId: "defi-2-4", unitCode: "Défi 2 U4" },
        ],
      },
      {
        pattern: "Le conditionnel d’information incertaine & expressions de colère",
        summary: "Press & debate use the conditionnel présent to report unverified facts or studies (“7.7 million people are reportedly in precarious work”). Pair with U8 idioms: broyer du noir, avoir le sang chaud, être la partie émergée de l’iceberg.",
        examples: [
          { text: "Selon ce rapport, 7,7 millions de personnes seraient en situation de mal-emploi.", translation: "According to this report, 7.7 million people are reportedly in precarious employment." },
          { text: "Râler rendrait plus lucide, mais il faut éviter de broyer du noir.", translation: "Grumbling reportedly makes one more clear-headed, yet one should avoid feeling gloomy." },
        ],
        relatedLessons: [{ label: "Conditionnel présent", unitId: "defi-2-6", unitCode: "Défi 2 U6" }],
      },
    ],
  },

  "defi-3-9": {
    unitId: "defi-3-9",
    grammarPoints: [
      {
        pattern: "Le conditionnel passé (regret, reproche, information non confirmée)",
        summary: "Express past regrets (j’aurais adoré), reproaches (tu aurais dû), or unconfirmed past news in journalism (le patron l’aurait embauchée).",
        examples: [
          { text: "J’aurais tellement adoré réaliser ce reportage !", translation: "I would have loved so much to shoot that report!" },
          { text: "Tu aurais dû tirer le signal d’alarme plus tôt.", translation: "You should have sounded the alarm earlier." },
        ],
        formation: {
          rule: "Auxiliary (avoir or être in the conditionnel présent) + participe passé:",
          rows: [
            { label: "With avoir", value: "j’aurais · tu aurais · il aurait · nous aurions · vous auriez · ils auraient + PP" },
            { label: "With être", value: "je serais · tu serais · elle serait · nous serions · vous seriez · ils seraient + PP (agrees)" },
          ],
          irregulars: "Most frequent regret/reproach pairs: j’aurais voulu, j’aurais aimé, tu aurais dû, vous auriez pu.",
        },
        relatedLessons: [
          { label: "Conditionnel présent", unitId: "defi-2-6", unitCode: "Défi 2 U6" },
          { label: "Accords du participe passé", unitId: "defi-2-4", unitCode: "Défi 2 U4" },
        ],
      },
      {
        pattern: "L’hypothèse imaginaire au passé (si + plus-que-parfait → conditionnel passé)",
        summary: "Reimagine a past outcome that never happened (“If I had..., I would have...”). Never place conditionnel directly after si.",
        examples: [
          { text: "Si elle avait obtenu son master, l’entreprise l’aurait embauchée.", translation: "If she had earned her master’s degree, the company would have hired her." },
          { text: "Si j’avais fait du théâtre au lycée, je serais peut-être entrée au conservatoire.", translation: "If I had done theater in high school, I might have entered the conservatory." },
        ],
        formation: {
          rule: "Fixed tense pairing for unrealized past hypotheses:",
          rows: [
            { label: "Condition clause", value: "Si + plus-que-parfait (avais / étais + PP)" },
            { label: "Result clause", value: "Conditionnel passé (aurais / serais + PP)" },
          ],
          irregulars: "Contrast with present hypothesis (Défi 3 U3): Si + imparfait → conditionnel présent.",
        },
        relatedLessons: [
          { label: "Hypothèse au présent", unitId: "defi-3-3", unitCode: "Défi 3 U3" },
          { label: "Plus-que-parfait", unitId: "defi-3-4", unitCode: "Défi 3 U4" },
        ],
      },
      {
        pattern: "Exprimer la nécessité (il est important / essentiel / indispensable de / que)",
        summary: "Defend human rights, parity, and solidarity by pairing impersonal adjectives (utile, nécessaire, important, essentiel, indispensable, impératif) with de + infinitif (general) or que + subjonctif (specific subject).",
        examples: [
          { text: "Il est indispensable d’être autonome et solidaire.", translation: "It is essential to be independent and supportive." },
          { text: "Il est primordial que les députés tiennent leurs promesses sur la parité.", translation: "It is vital that lawmakers keep their promises on gender parity." },
        ],
        formation: {
          rule: "Pick de + infinitif for a general truth, or que + subjonctif when naming who must act:",
          rows: [
            { label: "General necessity", value: "Il est essentiel / indispensable / impératif + de + infinitif" },
            { label: "Specific subject", value: "Il est important / nécessaire / primordial + que + subjonctif" },
          ],
        },
        relatedLessons: [{ label: "Subjonctif présent", unitId: "defi-3-2", unitCode: "Défi 3 U2" }],
      },
      {
        pattern: "Antériorité & postériorité (avant que / après que / une fois que) & n’importe qui/quoi",
        summary: "Watch the mood split: avant que takes the subjonctif, whereas après que and une fois que take the indicatif! Use n’importe qui / quoi / où / quand / comment for “anyone / anything / anywhere...”.",
        examples: [
          { text: "Avant que l’assemblée vote cette loi, le débat a duré des mois.", translation: "Before the assembly voted on this law, the debate lasted months." },
          { text: "Après que la guerre a éclaté, des bénévoles l’ont accueilli ; n’importe qui peut aider.", translation: "After the war broke out, volunteers welcomed him; anyone can help." },
        ],
        formation: {
          rule: "Mood after time connectors & indefinite n’importe + interrogative word:",
          rows: [
            { label: "avant que", value: "+ subjonctif (avant qu’il parte · avant que nous votions)" },
            { label: "après que / une fois que", value: "+ indicatif (après qu’il est arrivé · une fois que tu auras fini)" },
            { label: "n’importe + ?", value: "qui (anyone) · quoi (anything / nonsense!) · où (anywhere) · quand (anytime) · comment (any way)" },
          ],
          irregulars: "Informal exclamation: « Tu dis n’importe quoi ! » = You’re talking total nonsense!",
        },
        relatedLessons: [{ label: "Subjonctif présent", unitId: "defi-3-2", unitCode: "Défi 3 U2" }],
      },
    ],
  },
};
