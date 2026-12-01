import type { LessonRecap } from "./lesson-recaps";

export const DEFI_1_LESSON_RECAPS: Record<string, LessonRecap> = {
  // ==================== Défi 1 (A1) : 8 Units x 4 Construire Lessons ====================
  "defi-1-1": {
    unitId: "defi-1-1",
    grammarPoints: [
      {
        pattern: "Se présenter : s’appeler, les pronoms sujets et tu / vous",
        summary: "Introduce yourself with je m’appelle, match subject pronouns (je, tu, il, elle, on, nous, vous, ils, elles), and choose tu for friends or peers vs. vous for polite or plural address.",
        examples: [
          { text: "Bonjour, je m’appelle Clara. Et vous, comment vous appelez-vous ?", translation: "Hello, my name is Clara. And you, what is your name?" },
          { text: "Salut ! Tu t’appelles comment ? Moi, c’est Lucas.", translation: "Hi! What's your name? I'm Lucas." },
        ],
      },
      {
        pattern: "Les articles définis (le, la, l’, les)",
        summary: "Every French noun carries grammatical gender and number: le (masc. sing.), la (fem. sing.), l’ (singular before a vowel or silent h), and les (all plurals).",
        examples: [
          { text: "Le cinéma, la musique, l’architecture et les langues francophones.", translation: "Cinema, music, architecture, and French-speaking languages." },
          { text: "L’hôtel est près de la gare, dans le centre-ville.", translation: "The hotel is near the train station, in the city center." },
        ],
      },
      {
        pattern: "Les verbes être et avoir au présent",
        summary: "Master the two core French verbs: être (identity, nationality, profession, state) and avoir (age, possession, expressions like avoir un rendez-vous).",
        examples: [
          { text: "Je suis brésilienne et j’ai vingt-huit ans.", translation: "I am Brazilian and I am twenty-eight years old." },
          { text: "Nous sommes étudiants et nous avons un cours de français le lundi.", translation: "We are students and we have a French class on Mondays." },
        ],
        formation: {
          rule: "Both être and avoir are completely irregular in the present tense. Memorize all six forms and watch the liaison in nous avons, vous avez, ils ont, and ils sont:",
          rows: [
            { label: "je / j’", value: "je suis · j’ai" },
            { label: "tu", value: "tu es · tu as" },
            { label: "il / elle / on", value: "il est · elle a" },
            { label: "nous", value: "nous sommes · nous avons" },
            { label: "vous", value: "vous êtes · vous avez" },
            { label: "ils / elles", value: "ils sont · elles ont" },
          ],
          irregulars: "French uses avoir (not être) for age: J’ai trente ans (never je suis trente ans).",
          drills: [
            { prompt: "être (présent, je)", accepted: ["je suis", "suis"], displayAnswer: "je suis" },
            { prompt: "avoir (présent, j’)", accepted: ["j'ai", "ai"], displayAnswer: "j’ai" },
            { prompt: "être (présent, tu)", accepted: ["tu es", "es"], displayAnswer: "tu es" },
            { prompt: "avoir (présent, tu)", accepted: ["tu as", "as"], displayAnswer: "tu as" },
            { prompt: "être (présent, elle)", accepted: ["elle est", "est"], displayAnswer: "elle est" },
            { prompt: "avoir (présent, il)", accepted: ["il a", "a"], displayAnswer: "il a" },
            { prompt: "être (présent, nous)", accepted: ["nous sommes", "sommes"], displayAnswer: "nous sommes" },
            { prompt: "avoir (présent, nous)", accepted: ["nous avons", "avons"], displayAnswer: "nous avons" },
            { prompt: "être (présent, vous)", accepted: ["vous êtes", "êtes"], displayAnswer: "vous êtes" },
            { prompt: "avoir (présent, ils)", accepted: ["ils ont", "ont"], displayAnswer: "ils ont" },
          ],
        },
      },
      {
        pattern: "Les nombres, les adjectifs ordinaux et le féminin des métiers",
        summary: "Count from 0 to 100 (soixante-dix = 70, quatre-vingts = 80, quatre-vingt-dix = 90), form ordinals with -ième (premier/première, deuxième), and adapt profession nouns to the feminine (-e, -euse, -trice, -ère, or unchanged -e).",
        examples: [
          { text: "C’est mon premier cours de français, en salle vingt-quatre, au troisième étage.", translation: "It's my first French class, in room twenty-four, on the third floor." },
          { text: "Il est serveur et musicien, elle est serveuse et musicienne.", translation: "He is a waiter and musician, she is a waitress and musician." },
        ],
      },
    ],
  },

  "defi-1-2": {
    unitId: "defi-1-2",
    grammarPoints: [
      {
        pattern: "L’interrogation (mots interrogatifs, quel, est-ce que)",
        summary: "Ask everyday questions using rising intonation, est-ce que for yes/no questions, question words (où, quand, comment, pourquoi, combien), and quel / quelle / quels / quelles agreeing with the noun.",
        examples: [
          { text: "Est-ce que tu habites à Lyon ? Quel est ton quartier préféré ?", translation: "Do you live in Lyon? What is your favorite neighborhood?" },
          { text: "Quelle langue parlez-vous et où travaillez-vous ?", translation: "Which language do you speak and where do you work?" },
        ],
      },
      {
        pattern: "Le genre des pays et les prépositions + pays / ville (en, au, aux, à)",
        summary: "Countries ending in -e are usually feminine (la France, l’Italie), with key masculine exceptions (le Mexique, le Cambodge, le Mozambique, le Zimbabwe). Match the preposition to gender, first letter, and number.",
        examples: [
          { text: "J’habite à Montréal, au Canada, mais je travaille souvent en France.", translation: "I live in Montreal, in Canada, but I often work in France." },
          { text: "Ils partent aux États-Unis et en Espagne cet été.", translation: "They are going to the United States and Spain this summer." },
        ],
        formation: {
          rule: "Use the same preposition for both location (être / habiter) and destination (aller):",
          rows: [
            { label: "à + ville", value: "à Paris · à Tokyo · à Dakar" },
            { label: "en + pays fém. ou voyelle", value: "en France · en Belgique · en Iran" },
            { label: "au + pays masc. consonne", value: "au Brésil · au Japon · au Maroc" },
            { label: "aux + pays pluriel", value: "aux États-Unis · aux Pays-Bas" },
          ],
          irregulars: "Key masculine countries ending in -e: au Mexique, au Cambodge, au Mozambique, au Zimbabwe.",
          drills: [
            { prompt: "habiter + Paris", hint: "city", accepted: ["à Paris"], displayAnswer: "à Paris" },
            { prompt: "aller + France (f.)", accepted: ["en France"], displayAnswer: "en France" },
            { prompt: "vivre + Brésil (m.)", accepted: ["au Brésil"], displayAnswer: "au Brésil" },
            { prompt: "voyager + États-Unis (pl.)", accepted: ["aux États-Unis"], displayAnswer: "aux États-Unis" },
            { prompt: "aller + Japon (m.)", accepted: ["au Japon"], displayAnswer: "au Japon" },
            { prompt: "travailler + Italie (f., vowel)", accepted: ["en Italie"], displayAnswer: "en Italie" },
            { prompt: "habiter + Canada (m.)", accepted: ["au Canada"], displayAnswer: "au Canada" },
            { prompt: "partir + Mexique (m. exception)", hint: "masculine despite -e", accepted: ["au Mexique"], displayAnswer: "au Mexique" },
            { prompt: "aller + Iran (m., vowel)", hint: "starts with a vowel", accepted: ["en Iran"], displayAnswer: "en Iran" },
            { prompt: "vivre + Pays-Bas (pl.)", accepted: ["aux Pays-Bas"], displayAnswer: "aux Pays-Bas" },
          ],
        },
      },
      {
        pattern: "Les verbes venir et aller au présent",
        summary: "Talk about origin with venir de (du / de / d’ / des) and movement or well-being with aller (je vais à... / comment allez-vous ?).",
        examples: [
          { text: "Je viens du Brésil et mes amis viennent de Belgique.", translation: "I come from Brazil and my friends come from Belgium." },
          { text: "Comment vas-tu ? Nous allons au musée cet après-midi.", translation: "How are you? We are going to the museum this afternoon." },
        ],
        formation: {
          rule: "Memorize the irregular present stems of venir (vien- / ven- / vienn-) and aller (vai- / va- / all- / vont):",
          rows: [
            { label: "je", value: "je viens · je vais" },
            { label: "tu", value: "tu viens · tu vas" },
            { label: "il / elle / on", value: "il vient · elle va" },
            { label: "nous", value: "nous venons · nous allons" },
            { label: "vous", value: "vous venez · vous allez" },
            { label: "ils / elles", value: "ils viennent · elles vont" },
          ],
          irregulars: "With venir + country of origin: de + fem./vowel (de France, d’Italie), du + masc. (du Portugal), des + pl. (des États-Unis).",
          drills: [
            { prompt: "venir (présent, je)", accepted: ["je viens", "viens"], displayAnswer: "je viens" },
            { prompt: "aller (présent, je)", accepted: ["je vais", "vais"], displayAnswer: "je vais" },
            { prompt: "aller (présent, tu)", accepted: ["tu vas", "vas"], displayAnswer: "tu vas" },
            { prompt: "venir (présent, il)", accepted: ["il vient", "vient"], displayAnswer: "il vient" },
            { prompt: "aller (présent, elle)", accepted: ["elle va", "va"], displayAnswer: "elle va" },
            { prompt: "venir (présent, nous)", accepted: ["nous venons", "venons"], displayAnswer: "nous venons" },
            { prompt: "aller (présent, nous)", accepted: ["nous allons", "allons"], displayAnswer: "nous allons" },
            { prompt: "venir (présent, vous)", accepted: ["vous venez", "venez"], displayAnswer: "vous venez" },
            { prompt: "venir (présent, ils)", hint: "double n", accepted: ["ils viennent", "viennent"], displayAnswer: "ils viennent" },
            { prompt: "aller (présent, elles)", accepted: ["elles vont", "vont"], displayAnswer: "elles vont" },
          ],
        },
      },
      {
        pattern: "Les goûts (aimer), la négation (ne... pas), les articles indéfinis et moi aussi / moi non plus",
        summary: "Express likes with aimer / adorer / détester + definite article or infinitive, negate with ne (n’) + verb + pas (changing un/une/des to de/d’), and agree using moi aussi (after affirmative) or moi non plus (after negative).",
        examples: [
          { text: "J’adore le café, mais je n’aime pas le thé. Moi non plus !", translation: "I love coffee, but I don't like tea. Me neither!" },
          { text: "Tu as un vélo ? Non, je n’ai pas de vélo, mais j’ai une trottinette.", translation: "Do you have a bicycle? No, I don't have a bicycle, but I have a scooter." },
        ],
      },
    ],
  },

  "defi-1-3": {
    unitId: "defi-1-3",
    grammarPoints: [
      {
        pattern: "Les déterminants possessifs (mon, ma, mes, son, sa, ses)",
        summary: "French possessive determiners agree in gender and number with the noun possessed (NOT the owner): son père / sa mère means both his and her.",
        examples: [
          { text: "Voici mon frère, ma sœur et mes grands-parents.", translation: "Here are my brother, my sister, and my grandparents." },
          { text: "Paul présente son amie, sa cousine et ses collègues.", translation: "Paul introduces his friend, his cousin, and his coworkers." },
        ],
        formation: {
          rule: "Pick the row by owner and the column by the possessed noun (masc. sing. / fem. sing. / plural):",
          rows: [
            { label: "je", value: "mon · ma · mes" },
            { label: "tu", value: "ton · ta · tes" },
            { label: "il / elle / on", value: "son · sa · ses" },
            { label: "nous", value: "notre · notre · nos" },
            { label: "vous", value: "votre · votre · vos" },
            { label: "ils / elles", value: "leur · leur · leurs" },
          ],
          irregulars: "Before a feminine singular noun starting with a vowel or silent h, use mon / ton / son: mon amie, ton école, son histoire.",
          drills: [
            { prompt: "mon / ma / mes + frère (m.s.)", accepted: ["mon frère", "mon"], displayAnswer: "mon frère" },
            { prompt: "mon / ma / mes + sœur (f.s.)", accepted: ["ma sœur", "ma soeur", "ma"], displayAnswer: "ma sœur" },
            { prompt: "mon / ma / mes + amie (f.s., vowel)", hint: "vowel liaison", accepted: ["mon amie", "mon"], displayAnswer: "mon amie" },
            { prompt: "ton / ta / tes + parents (pl.)", accepted: ["tes parents", "tes"], displayAnswer: "tes parents" },
            { prompt: "son / sa / ses + mère (f.s.)", accepted: ["sa mère", "sa"], displayAnswer: "sa mère" },
            { prompt: "son / sa / ses + école (f.s., vowel)", hint: "starts with a vowel", accepted: ["son école", "son"], displayAnswer: "son école" },
            { prompt: "notre / nos + famille (f.s.)", accepted: ["notre famille", "notre"], displayAnswer: "notre famille" },
            { prompt: "notre / nos + amis (pl.)", accepted: ["nos amis", "nos"], displayAnswer: "nos amis" },
            { prompt: "votre / vos + enfants (pl.)", accepted: ["vos enfants", "vos"], displayAnswer: "vos enfants" },
            { prompt: "leur / leurs + maison (f.s.)", accepted: ["leur maison", "leur"], displayAnswer: "leur maison" },
          ],
        },
      },
      {
        pattern: "L’accord de l’adjectif qualificatif",
        summary: "Adjectives agree in gender and number with the noun they describe: usually add -e for feminine and -s for plural, with key patterns like -eux → -euse, -if → -ive, and irregulars (beau/belle, nouveau/nouvelle).",
        examples: [
          { text: "Mon oncle est grand et sportif, ma tante est grande et sportive.", translation: "My uncle is tall and athletic, my aunt is tall and athletic." },
          { text: "Ils sont heureux et très sympas, elles sont heureuses et souriantes.", translation: "They are happy and very nice, they (fem.) are happy and smiling." },
        ],
      },
      {
        pattern: "Présenter quelqu’un : c’est vs. il / elle est",
        summary: "Use c’est / ce sont before a determiner + noun or a proper name (c’est un ami, c’est Marie), and use il / elle est directly before an adjective or an unmodified profession or nationality (il est médecin, elle est gentille).",
        examples: [
          { text: "C’est mon meilleur ami. Il est architecte et il est très drôle.", translation: "This is my best friend. He is an architect and he is very funny." },
          { text: "Ce sont mes voisines : elles sont canadiennes et étudiantes en art.", translation: "These are my neighbors: they are Canadian and art students." },
        ],
      },
      {
        pattern: "Le féminin des nationalités et les connecteurs (et, ou, mais)",
        summary: "Form feminine nationalities with -e (français → française), -ienne (brésilien → brésilienne), or keep -e unchanged (suisse, belge), and link ideas smoothly with et (addition), ou (choice), and mais (contrast).",
        examples: [
          { text: "Elle est italienne et suisse, mais elle habite à Paris.", translation: "She is Italian and Swiss, but she lives in Paris." },
          { text: "Ton collègue est mexicain ou colombien ?", translation: "Is your coworker Mexican or Colombian?" },
        ],
      },
    ],
  },

  "defi-1-4": {
    unitId: "defi-1-4",
    grammarPoints: [
      {
        pattern: "Décrire un logement : il y a / il n’y a pas de et c’est + adjectif",
        summary: "Present rooms and furniture with invariable il y a (there is / there are), negate with il n’y a pas de / d’ (dropping un/une/des), and give a general impression with c’est + masculine singular adjective.",
        examples: [
          { text: "Dans mon appartement, il y a deux chambres et un grand salon, mais il n’y a pas de balcon.", translation: "In my apartment, there are two bedrooms and a large living room, but there is no balcony." },
          { text: "C’est lumineux et calme, c’est super agréable !", translation: "It's bright and quiet, it's super pleasant!" },
        ],
      },
      {
        pattern: "Les prépositions de localisation (sur, sous, devant, à côté de)",
        summary: "Place furniture and objects accurately with simple prepositions (dans, sur, sous, devant, derrière, entre) and compound ones with de (à côté de, en face de, au milieu de, à droite de, à gauche de).",
        examples: [
          { text: "La lampe est sur la table basse, à côté du canapé.", translation: "The lamp is on the coffee table, next to the sofa." },
          { text: "Le bureau se trouve devant la fenêtre, entre l’étagère et le lit.", translation: "The desk is in front of the window, between the shelf and the bed." },
        ],
      },
      {
        pattern: "Les adjectifs de couleur et les matières",
        summary: "Most color adjectives agree like regular adjectives (vert/verte, blanc/blanche), except marron and orange which are invariable. Describe materials with en + material (en bois, en verre, en métal, en coton).",
        examples: [
          { text: "J’ai acheté une table en bois clair et quatre chaises blanches.", translation: "I bought a light wood table and four white chairs." },
          { text: "Les rideaux sont orange et le tapis marron est en laine.", translation: "The curtains are orange and the brown rug is made of wool." },
        ],
      },
      {
        pattern: "Possibilité et obligation : pouvoir, devoir et il faut + infinitif",
        summary: "State what is allowed or possible with pouvoir + infinitive, personal obligation with devoir + infinitive, and general rules or necessities with impersonal il faut + infinitive.",
        examples: [
          { text: "Tu peux utiliser la cuisine, mais tu dois nettoyer après le dîner.", translation: "You can use the kitchen, but you must clean up after dinner." },
          { text: "Dans cet immeuble, il faut trier les déchets et respecter le silence après 22 heures.", translation: "In this building, you have to sort the trash and respect quiet hours after 10 p.m." },
        ],
        formation: {
          rule: "Conjugate pouvoir (peux / pouv- / peuv-) or devoir (dois / dev- / doiv-), or use invariable il faut, followed directly by an infinitive:",
          rows: [
            { label: "je", value: "je peux · je dois" },
            { label: "tu", value: "tu peux · tu dois" },
            { label: "il / elle / on", value: "il peut · elle doit · il faut" },
            { label: "nous", value: "nous pouvons · nous devons" },
            { label: "vous", value: "vous pouvez · vous devez" },
            { label: "ils / elles", value: "ils peuvent · elles doivent" },
          ],
          irregulars: "il faut only exists in the il form (negation: il ne faut pas + infinitive = must not).",
          drills: [
            { prompt: "pouvoir (présent, je)", accepted: ["je peux", "peux"], displayAnswer: "je peux" },
            { prompt: "devoir (présent, je)", accepted: ["je dois", "dois"], displayAnswer: "je dois" },
            { prompt: "pouvoir (présent, elle)", accepted: ["elle peut", "peut"], displayAnswer: "elle peut" },
            { prompt: "devoir (présent, tu)", accepted: ["tu dois", "dois"], displayAnswer: "tu dois" },
            { prompt: "pouvoir (présent, nous)", accepted: ["nous pouvons", "pouvons"], displayAnswer: "nous pouvons" },
            { prompt: "devoir (présent, nous)", accepted: ["nous devons", "devons"], displayAnswer: "nous devons" },
            { prompt: "pouvoir (présent, vous)", accepted: ["vous pouvez", "pouvez"], displayAnswer: "vous pouvez" },
            { prompt: "devoir (présent, vous)", accepted: ["vous devez", "devez"], displayAnswer: "vous devez" },
            { prompt: "pouvoir (présent, ils)", accepted: ["ils peuvent", "peuvent"], displayAnswer: "ils peuvent" },
            { prompt: "devoir (présent, elles)", accepted: ["elles doivent", "doivent"], displayAnswer: "elles doivent" },
          ],
        },
      },
    ],
  },

  "defi-1-5": {
    unitId: "defi-1-5",
    grammarPoints: [
      {
        pattern: "Les verbes pronominaux au présent (se réveiller, se lever, se coucher)",
        summary: "Describe daily routines with reflexive verbs: place the matching reflexive pronoun (me, te, se, nous, vous, se) right before the conjugated verb, and wrap ne... pas around both pronoun and verb.",
        examples: [
          { text: "En semaine, je me réveille à sept heures et je me lève tout de suite.", translation: "On weekdays, I wake up at seven and get up right away." },
          { text: "Le dimanche, nous ne nous levons pas tôt et nous nous couchons tard.", translation: "On Sundays, we don't get up early and we go to bed late." },
        ],
        formation: {
          rule: "Pair each subject pronoun with its reflexive pronoun (elide me/te/se to m’/t’/s’ before a vowel or silent h):",
          exampleVerb: "se lever (watch the è accent in boot forms)",
          rows: [
            { label: "je", value: "je me réveille · je me lève" },
            { label: "tu", value: "tu te réveilles · tu te lèves" },
            { label: "il / elle / on", value: "il se réveille · elle se lève" },
            { label: "nous", value: "nous nous réveillons · nous nous levons" },
            { label: "vous", value: "vous vous réveillez · vous vous levez" },
            { label: "ils / elles", value: "ils se réveillent · elles se lèvent" },
          ],
          irregulars: "Negation wraps the reflexive pronoun too: Je ne me couche pas avant minuit.",
          drills: [
            { prompt: "se réveiller (présent, je)", accepted: ["je me réveille", "me réveille"], displayAnswer: "je me réveille" },
            { prompt: "se lever (présent, tu)", hint: "add grave accent è", accepted: ["tu te lèves", "te lèves"], displayAnswer: "tu te lèves" },
            { prompt: "se coucher (présent, elle)", accepted: ["elle se couche", "se couche"], displayAnswer: "elle se couche" },
            { prompt: "s’habiller (présent, je)", hint: "elide me before silent h", accepted: ["je m'habille", "m'habille"], displayAnswer: "je m’habille" },
            { prompt: "se doucher (présent, nous)", accepted: ["nous nous douchons", "nous douchons"], displayAnswer: "nous nous douchons" },
            { prompt: "se lever (présent, nous)", hint: "no accent on nous", accepted: ["nous nous levons", "nous levons"], displayAnswer: "nous nous levons" },
            { prompt: "se préparer (présent, vous)", accepted: ["vous vous préparez", "vous préparez"], displayAnswer: "vous vous préparez" },
            { prompt: "se lever (présent, ils)", hint: "add grave accent è", accepted: ["ils se lèvent", "se lèvent"], displayAnswer: "ils se lèvent" },
            { prompt: "s’amuser (présent, tu)", hint: "elide te before vowel", accepted: ["tu t'amuses", "t'amuses"], displayAnswer: "tu t’amuses" },
            { prompt: "se reposer (présent, elles)", accepted: ["elles se reposent", "se reposent"], displayAnswer: "elles se reposent" },
          ],
        },
      },
      {
        pattern: "Les verbes sortir et dormir au présent",
        summary: "Both sortir and dormir drop the final stem consonant in the singular (je sors, tu dors, il sort, elle dort) and restore it in the plural (nous sortons, vous dormez, ils sortent, elles dorment).",
        examples: [
          { text: "Tu dors combien d’heures par nuit ? Moi, je dors sept heures.", translation: "How many hours a night do you sleep? Me, I sleep seven hours." },
          { text: "Le vendredi soir, nous sortons avec des amis mais nos voisins dorment déjà.", translation: "On Friday evenings, we go out with friends while our neighbors are already asleep." },
        ],
      },
      {
        pattern: "Le verbe prendre au présent et ses expressions",
        summary: "Conjugate prendre (je prends, tu prends, il prend, nous prenons, vous prenez, ils prennent) and use it for meals, transport, and habits (prendre le petit déjeuner, prendre le métro, prendre une douche).",
        examples: [
          { text: "Je prends le bus à huit heures et je prends un café au bureau.", translation: "I take the bus at eight o'clock and have a coffee at the office." },
          { text: "Le week-end, ils prennent leur temps et ils prennent le petit déjeuner au soleil.", translation: "On weekends, they take their time and have breakfast in the sun." },
        ],
      },
      {
        pattern: "L’heure, la durée et les adverbes de fréquence",
        summary: "Tell time with Il est... heure(s) (et quart, et demie, moins le quart, midi, minuit), express duration with de... à... or pendant, and rate routine frequency (toujours, souvent, parfois, rarement, ne... jamais).",
        examples: [
          { text: "Il est huit heures et quart : je travaille de neuf heures à dix-huit heures.", translation: "It's a quarter past eight: I work from nine to six." },
          { text: "Je fais souvent du sport le matin, mais je ne cours jamais le soir.", translation: "I often work out in the morning, but I never run in the evening." },
        ],
      },
    ],
  },

  "defi-1-6": {
    unitId: "defi-1-6",
    grammarPoints: [
      {
        pattern: "Les articles contractés (au, à la, aux / du, de la, des)",
        summary: "Never say à le, à les, de le, or de les in French: contract them automatically to au, aux, du, and des, while keeping à la, à l’, de la, and de l’ separate.",
        examples: [
          { text: "Je vais au cinéma avec des amis, puis à la bibliothèque.", translation: "I am going to the movie theater with friends, then to the library." },
          { text: "C’est l’entrée du parc, juste en face des terrains de tennis.", translation: "It's the entrance to the park, right across from the tennis courts." },
        ],
        relatedLessons: [{ label: "Articles définis", unitId: "defi-1-1", unitCode: "Défi 1 U1" }],
        formation: {
          rule: "Contract à and de with le and les, and keep la / l’ unchanged:",
          rows: [
            { label: "à + masc. sing.", value: "à + le → au (au parc, au théâtre)" },
            { label: "à + fem. / vowel", value: "à la piscine · à l’opéra" },
            { label: "à + plural", value: "à + les → aux (aux cartes, aux musées)" },
            { label: "de + masc. sing.", value: "de + le → du (du sport, du piano)" },
            { label: "de + fem. / vowel", value: "de la guitare · de l’escalade" },
            { label: "de + plural", value: "de + les → des (près des magasins)" },
          ],
          drills: [
            { prompt: "à + le cinéma", accepted: ["au cinéma"], displayAnswer: "au cinéma" },
            { prompt: "à + la piscine", accepted: ["à la piscine"], displayAnswer: "à la piscine" },
            { prompt: "à + l’université", accepted: ["à l'université"], displayAnswer: "à l’université" },
            { prompt: "à + les échecs", accepted: ["aux échecs"], displayAnswer: "aux échecs" },
            { prompt: "de + le vélo", accepted: ["du vélo"], displayAnswer: "du vélo" },
            { prompt: "de + la natation", accepted: ["de la natation"], displayAnswer: "de la natation" },
            { prompt: "de + l’accordéon", accepted: ["de l'accordéon"], displayAnswer: "de l’accordéon" },
            { prompt: "de + les concerts", accepted: ["des concerts"], displayAnswer: "des concerts" },
            { prompt: "à + le restaurant", accepted: ["au restaurant"], displayAnswer: "au restaurant" },
            { prompt: "de + le yoga", accepted: ["du yoga"], displayAnswer: "du yoga" },
          ],
        },
      },
      {
        pattern: "Les verbes faire et jouer pour les loisirs",
        summary: "Use faire de (du, de la, de l’) for individual sports and hobbies, jouer à (au, à la, aux) for games and team sports, and jouer de (du, de la, de l’) for musical instruments.",
        examples: [
          { text: "Le samedi, je fais de la randonnée et je joue au tennis.", translation: "On Saturdays, I go hiking and I play tennis." },
          { text: "Ma sœur joue de la guitare, mais elle ne fait pas de sport.", translation: "My sister plays the guitar, but she doesn't do sports." },
        ],
      },
      {
        pattern: "Le pronom on et la différence entre pour et parce que",
        summary: "Use on (conjugated like il/elle) for casual “we” or general “people”. Explain a goal with pour + infinitive, and explain a cause with parce que + full clause.",
        examples: [
          { text: "On va au concert ce soir parce qu’on adore ce groupe.", translation: "We're going to the concert tonight because we love this band." },
          { text: "Je fais du yoga pour me détendre après le travail.", translation: "I do yoga in order to relax after work." },
        ],
      },
      {
        pattern: "Décrire le caractère et inviter, accepter ou refuser",
        summary: "Describe personality traits (généreux, timide, optimiste, curieux) and manage social plans naturally with Ça te dit de... ?, Tu veux... ?, Avec plaisir !, Volontiers !, or Désolé(e), je ne peux pas.",
        examples: [
          { text: "Ça te dit d’aller au théâtre vendredi ? Oui, avec plaisir !", translation: "Do you feel like going to the theater on Friday? Yes, gladly!" },
          { text: "C’est dommage, je ne suis pas libre samedi, mais on peut se voir dimanche.", translation: "That's a shame, I'm not free Saturday, but we can meet on Sunday." },
        ],
      },
    ],
  },

  "defi-1-7": {
    unitId: "defi-1-7",
    grammarPoints: [
      {
        pattern: "Le futur proche (aller + infinitif) et les connecteurs temporels",
        summary: "Talk about upcoming plans with aller (present) + infinitive, place ne... pas around aller (je ne vais pas partir), and sequence events with d’abord, ensuite, puis, and enfin.",
        examples: [
          { text: "Demain, je vais d’abord visiter le quartier, ensuite je vais déjeuner au marché.", translation: "Tomorrow, I'm going to visit the neighborhood first, then I'm going to have lunch at the market." },
          { text: "Ce week-end, nous n’allons pas rester à la maison : nous allons partir à la mer.", translation: "This weekend, we're not going to stay home: we're going to head to the sea." },
        ],
        relatedLessons: [{ label: "Verbe aller", unitId: "defi-1-2", unitCode: "Défi 1 U2" }],
      },
      {
        pattern: "Le pronom y (remplacer un lieu)",
        summary: "Avoid repeating a place introduced by à, en, dans, sur, or chez by replacing it with y right before the conjugated verb (or before the infinitive in futur proche).",
        examples: [
          { text: "Tu vas souvent à la librairie ? Oui, j’y vais chaque semaine.", translation: "Do you go to the bookstore often? Yes, I go there every week." },
          { text: "Vous allez partir en Bretagne ? Oui, nous allons y passer trois jours.", translation: "Are you going to leave for Brittany? Yes, we're going to spend three days there." },
        ],
      },
      {
        pattern: "Les pronoms personnels COD (le, la, l’, les)",
        summary: "Replace a direct object noun (person or thing without a preposition) with me, te, le/la/l’, nous, vous, or les directly before the verb (or before the infinitive when two verbs appear).",
        examples: [
          { text: "Ce manteau est superbe : je le trouve très élégant, je vais l’essayer.", translation: "This coat is gorgeous: I find it very stylish, I'm going to try it on." },
          { text: "Ces chaussures ? Je les adore, mais je ne les achète pas aujourd’hui.", translation: "These shoes? I love them, but I'm not buying them today." },
        ],
        formation: {
          rule: "Match the COD pronoun to the replaced noun and put it BEFORE the verb (or BEFORE the infinitive with aller / pouvoir / vouloir):",
          rows: [
            { label: "masc. sing.", value: "le (or l’ before vowel) : Je le porte · Je l’achète" },
            { label: "fem. sing.", value: "la (or l’ before vowel) : Je la vois · Je l’essaye" },
            { label: "plural (m. / f.)", value: "les : Je les aime · Je vais les prendre" },
            { label: "1st / 2nd person", value: "me (m’) · te (t’) · nous · vous : Il m’invite" },
          ],
          irregulars: "Never omit the pronoun in French: Tu connais ce magasin ? Oui, je le connais (never oui, je connais).",
          drills: [
            { prompt: "J’achète ce pull → Je ___ achète.", hint: "vowel elision", accepted: ["l'", "je l'achète", "l'achète"], displayAnswer: "Je l’achète." },
            { prompt: "Je porte cette veste → Je ___ porte.", accepted: ["la", "je la porte", "la porte"], displayAnswer: "Je la porte." },
            { prompt: "Tu connais ce quartier ? → Oui, je ___ connais.", accepted: ["le", "je le connais", "le connais"], displayAnswer: "Je le connais." },
            { prompt: "Elle aime ces chaussures → Elle ___ aime.", accepted: ["les", "elle les aime", "les aime"], displayAnswer: "Elle les aime." },
            { prompt: "Nous prenons le métro → Nous ___ prenons.", accepted: ["le", "nous le prenons", "le prenons"], displayAnswer: "Nous le prenons." },
            { prompt: "Je vais essayer cette robe → Je vais ___ essayer.", hint: "before infinitive + vowel", accepted: ["l'", "l'essayer", "je vais l'essayer"], displayAnswer: "Je vais l’essayer." },
            { prompt: "Il regarde la vitrine → Il ___ regarde.", accepted: ["la", "il la regarde", "la regarde"], displayAnswer: "Il la regarde." },
            { prompt: "Vous invitez vos amis → Vous ___ invitez.", accepted: ["les", "vous les invitez", "les invitez"], displayAnswer: "Vous les invitez." },
            { prompt: "Tu écoutes cette chanson → Tu ___ écoutes.", hint: "vowel elision", accepted: ["l'", "tu l'écoutes", "l'écoutes"], displayAnswer: "Tu l’écoutes." },
            { prompt: "Je ne prends pas ces billets → Je ne ___ prends pas.", accepted: ["les", "je ne les prends pas"], displayAnswer: "Je ne les prends pas." },
          ],
        },
      },
      {
        pattern: "L’impératif et les déterminants démonstratifs (ce, cet, cette, ces)",
        summary: "Give directions or advice using the tu, nous, and vous imperative forms (dropping the final -s on -er verbs and aller in tu: tourne ! va !), and point out items with ce (m. cons.), cet (m. vowel/h), cette (f.), and ces (pl.).",
        examples: [
          { text: "Prenez cette rue, tournez à gauche et regardez cet immeuble ancien.", translation: "Take this street, turn left, and look at this old building." },
          { text: "Essaie ce chapeau et ces lunettes, ils te vont très bien !", translation: "Try on this hat and these glasses, they suit you really well!" },
        ],
      },
    ],
  },

  "defi-1-8": {
    unitId: "defi-1-8",
    grammarPoints: [
      {
        pattern: "Les articles partitifs (du, de la, de l’, des) et la négation (pas de)",
        summary: "Express an unspecified quantity of food or drink with du (m.), de la (f.), de l’ (vowel/h), or des (pl.). In negative sentences, all partitive articles turn into de / d’ (except with être).",
        examples: [
          { text: "Le matin, je prends du pain, de la confiture et de l’eau fraîche.", translation: "In the morning, I have bread, jam, and fresh water." },
          { text: "Je bois du café, mais je ne mets pas de sucre et je ne prends pas de lait.", translation: "I drink coffee, but I don't add sugar and I don't take milk." },
        ],
        formation: {
          rule: "Choose the partitive by gender and sound in affirmative sentences, and switch to de / d’ after ne... pas:",
          rows: [
            { label: "masc. sing.", value: "du fromage · du poisson · du riz" },
            { label: "fem. sing.", value: "de la salade · de la viande · de la soupe" },
            { label: "vowel / silent h", value: "de l’eau · de l’huile d’olive" },
            { label: "plural", value: "des légumes · des fruits · des pâtes" },
            { label: "negation (all genders)", value: "ne... pas de / d’ : pas de sucre · pas d’œufs" },
          ],
          irregulars: "With aimer / préférer / détester (general taste), use definite articles even in negation: Je n’aime pas le fromage.",
          drills: [
            { prompt: "Je mange ___ pain (m.).", accepted: ["du", "du pain"], displayAnswer: "du pain" },
            { prompt: "Elle achète ___ salade (f.).", accepted: ["de la", "de la salade"], displayAnswer: "de la salade" },
            { prompt: "Nous buvons ___ eau (f., vowel).", accepted: ["de l'", "de l'eau"], displayAnswer: "de l’eau" },
            { prompt: "Tu prépares ___ légumes (pl.).", accepted: ["des", "des légumes"], displayAnswer: "des légumes" },
            { prompt: "Je ne mange pas ___ viande (neg.).", hint: "negation turns partitive to de", accepted: ["de", "de viande"], displayAnswer: "de viande" },
            { prompt: "Il n’y a pas ___ huile (neg., vowel).", accepted: ["d'", "d'huile"], displayAnswer: "d’huile" },
            { prompt: "Vous prenez ___ fromage (m.) ?", accepted: ["du", "du fromage"], displayAnswer: "du fromage" },
            { prompt: "Elle met ___ farine (f.) dans le bol.", accepted: ["de la", "de la farine"], displayAnswer: "de la farine" },
            { prompt: "Je ne bois pas ___ alcool (neg., vowel).", accepted: ["d'", "d'alcool"], displayAnswer: "d’alcool" },
            { prompt: "Ils commandent ___ pâtes (pl.).", accepted: ["des", "des pâtes"], displayAnswer: "des pâtes" },
          ],
        },
      },
      {
        pattern: "Les adverbes de quantité (beaucoup de, un peu de, trop de) et le verbe manger",
        summary: "Specify quantities with un peu de, beaucoup de, assez de, trop de, un kilo de, une bouteille de (always de / d’ with NO article!), and keep the e in nous mangeons so the g stays soft.",
        examples: [
          { text: "Nous mangeons beaucoup de fruits, un peu de chocolat et pas trop de sel.", translation: "We eat a lot of fruit, a little chocolate, and not too much salt." },
          { text: "J’ai acheté un kilo de tomates et une bouteille d’huile d’olive au marché.", translation: "I bought a kilo of tomatoes and a bottle of olive oil at the market." },
        ],
      },
      {
        pattern: "Le passé composé avec avoir et être (participes passés irréguliers)",
        summary: "Recount completed past events using present avoir or être + past participle. Most verbs take avoir, while movement verbs (aller, venir, partir, arriver, rester, tomber, naître, mourir) and all pronominal verbs take être.",
        examples: [
          { text: "Hier soir, j’ai préparé un gratin et nous avons bu un bon jus de pomme.", translation: "Last night, I made a gratin and we drank a good apple juice." },
          { text: "Samedi, je suis allé au restaurant et j’ai pris un dessert délicieux.", translation: "On Saturday, I went to the restaurant and had a delicious dessert." },
        ],
        formation: {
          rule: "Combine present avoir or être + past participle (regular -er → -é, -ir → -i, and essential irregulars):",
          rows: [
            { label: "regular -er / -ir", value: "manger → mangé · finir → fini" },
            { label: "avoir / être / faire", value: "eu · été · fait" },
            { label: "prendre / mettre / dire", value: "pris · mis · dit" },
            { label: "boire / voir / lire / venir", value: "bu · vu · lu · venu" },
            { label: "pouvoir / vouloir / devoir", value: "pu · voulu · dû" },
            { label: "auxiliary être (motion)", value: "aller · venir · arriver · partir · entrer · sortir · rester · monter · descendre · tomber" },
          ],
          irregulars: "Pronominal verbs always take être: Je me suis réveillé(e), nous nous sommes promenés.",
          drills: [
            { prompt: "manger (passé composé, j’)", accepted: ["j'ai mangé", "ai mangé"], displayAnswer: "j’ai mangé" },
            { prompt: "finir (passé composé, nous)", accepted: ["nous avons fini", "avons fini"], displayAnswer: "nous avons fini" },
            { prompt: "prendre (passé composé, tu)", hint: "irregular past participle", accepted: ["tu as pris", "as pris"], displayAnswer: "tu as pris" },
            { prompt: "faire (passé composé, elle)", hint: "irregular past participle", accepted: ["elle a fait", "a fait"], displayAnswer: "elle a fait" },
            { prompt: "boire (passé composé, ils)", hint: "irregular past participle", accepted: ["ils ont bu", "ont bu"], displayAnswer: "ils ont bu" },
            { prompt: "voir (passé composé, vous)", hint: "irregular past participle", accepted: ["vous avez vu", "avez vu"], displayAnswer: "vous avez vu" },
            { prompt: "être (passé composé, j’)", hint: "uses avoir + été", accepted: ["j'ai été", "ai été"], displayAnswer: "j’ai été" },
            { prompt: "aller (passé composé, il)", hint: "uses être", accepted: ["il est allé", "est allé"], displayAnswer: "il est allé" },
            { prompt: "venir (passé composé, ils)", hint: "uses être + plural -s", accepted: ["ils sont venus", "sont venus"], displayAnswer: "ils sont venus" },
            { prompt: "partir (passé composé, elle)", hint: "uses être + feminine -e", accepted: ["elle est partie", "est partie"], displayAnswer: "elle est partie" },
          ],
        },
      },
      {
        pattern: "L’accord et la négation au passé composé",
        summary: "With être, the past participle agrees with the subject (-e, -s, -es), whereas with avoir it stays unchanged after the subject. For negation, wrap ne... pas around the auxiliary (NOT the participle).",
        examples: [
          { text: "Marie est arrivée à midi, mais ses sœurs ne sont pas venues.", translation: "Marie arrived at noon, but her sisters did not come." },
          { text: "Nous n’avons pas goûté le gâteau, et elle ne s’est pas couchée tard.", translation: "We didn't taste the cake, and she didn't go to bed late." },
        ],
        relatedLessons: [{ label: "Passé composé (rappel)", unitId: "defi-2-1", unitCode: "Défi 2 U1" }],
      },
    ],
  },
};
