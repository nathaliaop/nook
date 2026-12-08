import type { ExerciseVariantsRegistry } from "@/lib/exercise-variants";

/**
 * Curated rotating grammar variants for French batch 2 (63 cards):
 * defi-1-7, defi-1-8, defi-2-1 through defi-2-8.
 *
 * Each entry supplies 2 additional variants (3 total prompts per card including
 * the original primary payload). Rotation advances strictly on Right answers.
 */
export const FR_VARIANTS_2: ExerciseVariantsRegistry = {
  // ── Défi 1 Unit 7 ──────────────────────────────────────────────────────────
  "defi1u7-cloze-1": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Replace “à Lyon” with the place pronoun",
        before: "Tu habites toujours à Lyon ? Oui, j’",
        baseVerb: "pronom de lieu",
        after: "habite depuis trois ans.",
        acceptedAnswers: ["y"],
        answerDisplay: "y",
        explanation:
          "The pronoun y replaces a place introduced by à, en, dans, sur, or chez (à Lyon → j’y habite).",
      },
      {
        cue: "Replace “au cinéma” with the place pronoun",
        before: "Vous allez souvent au cinéma ? Oui, nous",
        baseVerb: "pronom de lieu",
        after: "allons presque chaque semaine.",
        acceptedAnswers: ["y"],
        answerDisplay: "y",
        explanation:
          "Use y directly before the conjugated verb to replace au cinéma (nous y allons).",
      },
    ],
  },

  "defi1u7-cloze-2": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Conjugate continuer in the tu imperative",
        before: "",
        baseVerb: "continuer (impératif tu)",
        after: "tout droit jusqu’au parc, puis regarde à droite.",
        acceptedAnswers: ["Continue", "continue"],
        answerDisplay: "Continue",
        explanation:
          "Regular -er verbs drop the final -s in the tu imperative: Tu continues → Continue !",
      },
      {
        cue: "Conjugate traverser in the tu imperative",
        before: "",
        baseVerb: "traverser (impératif tu)",
        after: "la place et entre dans la petite boulangerie.",
        acceptedAnswers: ["Traverse", "traverse"],
        answerDisplay: "Traverse",
        explanation:
          "In the tu imperative, -er verbs drop the -s: Tu traverses → Traverse !",
      },
    ],
  },

  "defi1u7-transform-1": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Put both verbs into the futur proche (aller + infinitive) and replace “mes voisins” with the COD pronoun “les”",
        sourceSentence: "Je prépare ce gâteau ce soir et j’invite mes voisins.",
        placeholder: "Type the rewritten French sentence...",
        sampleAnswer: "Je vais préparer ce gâteau ce soir et je vais les inviter.",
        requiredKeywords: ["vais préparer", "vais les inviter"],
        explanation:
          "In the futur proche, place the COD pronoun les directly before the infinitive: je vais les inviter.",
      },
      {
        cue: "Put both verbs into the futur proche (aller + infinitive) and replace “la photo” with the COD pronoun “la”",
        sourceSentence: "Nous cherchons cette rue et nous prenons la photo devant le musée.",
        placeholder: "Type the rewritten French sentence...",
        sampleAnswer: "Nous allons chercher cette rue et nous allons la prendre devant le musée.",
        requiredKeywords: ["allons chercher", "allons la prendre"],
        explanation:
          "With aller + infinitive, the COD pronoun (la) sits right before the infinitive: nous allons la prendre.",
      },
    ],
  },

  "defi1u7-produce-1": {
    exerciseType: "produce",
    variants: [
      {
        cue: "Tomorrow afternoon, I’m going to visit that old museum near the river. I’m going there on foot.",
        patternHint: "Pattern: Demain, je vais visiter ce/cette [lieu]. J’y vais à pied / en ...",
        placeholder: "Write your own French sentence...",
        sampleAnswer: "Demain après-midi, je vais visiter ce vieux musée près du fleuve. J’y vais à pied.",
        requiredKeywords: ["vais", "allons", "allez", "ce", "cet", "cette", "ces", "y"],
        explanation:
          "Combine futur proche (je vais visiter), a demonstrative adjective (ce vieux musée), and y (j’y vais) for natural city plans.",
      },
      {
        cue: "This Sunday, we’re going to see this French movie at the theater. We’re going there by bus.",
        patternHint: "Pattern: Ce dimanche, nous allons voir ce/cette [nom]. Nous y allons en ...",
        placeholder: "Write your own French sentence...",
        sampleAnswer: "Ce dimanche, nous allons voir ce film français au cinéma. Nous y allons en bus.",
        requiredKeywords: ["vais", "allons", "allez", "ce", "cet", "cette", "ces", "y"],
        explanation:
          "Use nous allons + infinitive for near-future plans and place y before allons (nous y allons).",
      },
    ],
  },

  // ── Défi 1 Unit 8 ──────────────────────────────────────────────────────────
  "defi1u8-nuance-1": {
    exerciseType: "nuance",
    variants: [
      {
        prompt:
          "Choose the sentence that uses partitives, quantity expressions, and negative pas de correctly (“I eat bread and a little jam, but I do not drink milk”):",
        options: [
          {
            text: "Je mange du pain et un peu de confiture, mais je ne bois pas de lait.",
            correct: true,
            explanation:
              "Correct! Unspecified affirmative quantity takes du pain, while un peu de and pas de always take plain de.",
          },
          {
            text: "Je mange du pain et un peu de la confiture, mais je ne bois pas du lait.",
            correct: false,
            explanation:
              "Drop the article after quantity expressions (un peu de) and negation (pas de).",
          },
          {
            text: "Je mange de pain et un peu de confiture, mais je ne bois pas de lait.",
            correct: false,
            explanation:
              "In an affirmative sentence without a quantity adverb, bread needs the full partitive du pain.",
          },
        ],
      },
      {
        prompt:
          "Choose the sentence that uses partitives, quantity adverbs, and negative pas de correctly (“We buy salad and too much cheese, but we do not take dessert”):",
        options: [
          {
            text: "Nous achetons de la salade et trop du fromage, mais nous ne prenons pas du dessert.",
            correct: false,
            explanation:
              "Both trop de and pas de require plain de without an article.",
          },
          {
            text: "Nous achetons de salade et trop de fromage, mais nous ne prenons pas de dessert.",
            correct: false,
            explanation:
              "Affirmative unspecified feminine nouns require the full partitive de la salade.",
          },
          {
            text: "Nous achetons de la salade et trop de fromage, mais nous ne prenons pas de dessert.",
            correct: true,
            explanation:
              "Correct! Affirmative de la salade contrasts cleanly with quantity trop de and negative pas de.",
          },
        ],
      },
    ],
  },

  "defi1u8-cloze-1": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Conjugate arriver in the passé composé",
        before: "Samedi dernier, mes parents",
        baseVerb: "arriver",
        after: "à Paris par le train du matin.",
        acceptedAnswers: ["sont arrivés"],
        answerDisplay: "sont arrivés",
        explanation:
          "Arriver uses être in the passé composé, so the past participle agrees with plural mes parents: sont arrivés.",
      },
      {
        cue: "Conjugate partir in the passé composé",
        before: "Hier après-midi, Claire",
        baseVerb: "partir",
        after: "tôt du bureau pour prendre son avion.",
        acceptedAnswers: ["est partie"],
        answerDisplay: "est partie",
        explanation:
          "Partir takes auxiliary être, and the past participle adds -e for feminine singular Claire: est partie.",
      },
    ],
  },

  "defi1u8-cloze-2": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Conjugate faire in the negative passé composé for “je”",
        before: "Hier soir, je",
        baseVerb: "ne pas faire",
        after: "la cuisine parce que j’étais fatigué.",
        acceptedAnswers: ["n’ai pas fait", "n'ai pas fait"],
        answerDisplay: "n’ai pas fait",
        explanation:
          "Faire has the irregular past participle fait. In negation, ne ... pas wraps the auxiliary: je n’ai pas fait.",
      },
      {
        cue: "Conjugate voir in the negative passé composé for “nous”",
        before: "Ce week-end, nous",
        baseVerb: "ne pas voir",
        after: "ce film au cinéma.",
        acceptedAnswers: ["n’avons pas vu", "n'avons pas vu"],
        answerDisplay: "n’avons pas vu",
        explanation:
          "Voir has the irregular past participle vu. Place ne ... pas around avons: nous n’avons pas vu.",
      },
    ],
  },

  "defi1u8-transform-1": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Rewrite this present-tense story in the passé composé (start with “Hier”)",
        sourceSentence: "Aujourd’hui, elle sort de chez elle, elle prend le métro et elle achète du pain.",
        placeholder: "Type the rewritten French sentence...",
        sampleAnswer: "Hier, elle est sortie de chez elle, elle a pris le métro et elle a acheté du pain.",
        requiredKeywords: ["est sortie", "a pris", "a acheté"],
        explanation:
          "Sortir uses être with feminine agreement (est sortie), prendre has irregular pris (a pris), and acheter is regular (a acheté).",
      },
      {
        cue: "Rewrite this present-tense story in the passé composé (start with “Hier”)",
        sourceSentence: "Aujourd’hui, nous entrons dans le café, nous buvons un chocolat chaud et nous lisons le journal.",
        placeholder: "Type the rewritten French sentence...",
        sampleAnswer: "Hier, nous sommes entrés dans le café, nous avons bu un chocolat chaud et nous avons lu le journal.",
        requiredKeywords: ["sommes entrés", "avons bu", "avons lu"],
        explanation:
          "Entrer takes être with plural agreement (sommes entrés), while boire (bu) and lire (lu) take avoir.",
      },
    ],
  },

  "defi1u8-produce-1": {
    exerciseType: "produce",
    variants: [
      {
        cue: "Yesterday at lunch, I made soup with a lot of vegetables, and I didn’t eat any meat.",
        patternHint: "Pattern: Hier à midi, j’ai préparé / fait de la [plat] avec beaucoup de [ingrédient], et je n’ai pas mangé de [aliment].",
        placeholder: "Write your own French sentence...",
        sampleAnswer: "Hier à midi, j’ai préparé de la soupe avec beaucoup de légumes, et je n’ai pas mangé de viande.",
        requiredKeywords: ["ai", "avons", "suis", "sommes", "du", "de la", "des", "beaucoup de", "pas de"],
        explanation:
          "Pair passé composé with full partitives (de la soupe), quantity adverbs (beaucoup de), and negative pas de.",
      },
      {
        cue: "On Sunday morning, I went to the bakery and bought some croissants, but I didn’t take any jam.",
        patternHint: "Pattern: Dimanche matin, je suis allé(e) à ... et j’ai acheté des [aliment], mais je n’ai pas pris de [aliment].",
        placeholder: "Write your own French sentence...",
        sampleAnswer: "Dimanche matin, je suis allé à la boulangerie et j’ai acheté des croissants, mais je n’ai pas pris de confiture.",
        requiredKeywords: ["suis", "sommes", "ai", "avons", "des", "du", "de la", "pas de"],
        explanation:
          "Use être for aller (je suis allé) and avoir for acheter/prendre, switching to plain de after pas.",
      },
    ],
  },

  // ── Défi 2 Unit 1 ──────────────────────────────────────────────────────────
  "defi21-nuance-1": {
    exerciseType: "nuance",
    variants: [
      {
        prompt:
          "Choose the sentence with the correct stem-change accents (“You prefer fresh products, but she often buys at the supermarket”):",
        options: [
          {
            text: "Vous préférez les produits frais, mais elle achète souvent au supermarché.",
            correct: true,
            explanation:
              "Correct! Vous keeps the acute accent (préférez), while elle takes the grave accent before a silent ending (achète).",
          },
          {
            text: "Vous préfèrez les produits frais, mais elle achète souvent au supermarché.",
            correct: false,
            explanation:
              "In the nous and vous forms, préférer keeps é: vous préférez.",
          },
          {
            text: "Vous préférez les produits frais, mais elle achete souvent au supermarché.",
            correct: false,
            explanation:
              "Before a silent ending, acheter requires a grave accent: elle achète.",
          },
        ],
      },
      {
        prompt:
          "Choose the sentence with the correct stem-change accents (“We always repeat the same mistakes, whereas they hope to change their habits”):",
        options: [
          {
            text: "Nous répètons toujours les mêmes erreurs, alors qu’ils espèrent changer leurs habitudes.",
            correct: false,
            explanation:
              "The nous form keeps the original é without shifting to è: nous répétons.",
          },
          {
            text: "Nous répétons toujours les mêmes erreurs, alors qu’ils espèrent changer leurs habitudes.",
            correct: true,
            explanation:
              "Correct! Nous keeps é (répétons), while ils shifts é → è before the silent ending -ent (espèrent).",
          },
          {
            text: "Nous répétons toujours les mêmes erreurs, alors qu’ils espérent changer leurs habitudes.",
            correct: false,
            explanation:
              "Before silent -ent, espérer shifts é → è: ils espèrent.",
          },
        ],
      },
    ],
  },

  "defi21-transform-1": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Rewrite this shopping habit from “nous” to “je”",
        sourceSentence: "Nous achetons nos légumes au marché et nous espérons éviter le plastique.",
        placeholder: "Type the rewritten French sentence...",
        sampleAnswer: "J’achète mes légumes au marché et j’espère éviter le plastique.",
        requiredKeywords: ["j’achète", "j'achète", "j’espère", "j'espère"],
        explanation:
          "With je, both boot verbs take a grave accent (j’achète, j’espère), and nos changes to mes.",
      },
      {
        cue: "Rewrite this shopping habit from “vous” to “tu”",
        sourceSentence: "Vous préférez les vêtements d’occasion et vous achetez peu d’objets neufs.",
        placeholder: "Type the rewritten French sentence...",
        sampleAnswer: "Tu préfères les vêtements d’occasion et tu achètes peu d’objets neufs.",
        requiredKeywords: ["tu préfères", "tu achètes"],
        explanation:
          "Shifting from vous to tu puts both verbs inside the boot, so both take è: tu préfères, tu achètes.",
      },
    ],
  },

  "defi21-produce-1": {
    exerciseType: "produce",
    variants: [
      {
        cue: "I rarely buy new clothes, and I always prefer repairing what I already have.",
        patternHint: "Pattern: J’achète rarement [produit], et je préfère toujours [infinitif] ...",
        placeholder: "Write your own French sentence...",
        sampleAnswer: "J’achète rarement des vêtements neufs, et je préfère toujours réparer ce que j’ai déjà.",
        requiredKeywords: ["souvent", "parfois", "rarement", "jamais", "toujours", "achète", "préfère"],
        explanation:
          "Frequency adverbs (rarement, toujours) follow the conjugated verb directly in the present tense.",
      },
      {
        cue: "We often buy fruit at the local market, and we never order groceries online.",
        patternHint: "Pattern: Nous achetons souvent [produit] au marché, et nous ne commandons jamais ...",
        placeholder: "Write your own French sentence...",
        sampleAnswer: "Nous achetons souvent des fruits au marché local, et nous ne commandons jamais nos courses en ligne.",
        requiredKeywords: ["souvent", "parfois", "rarement", "jamais", "toujours", "achetons", "préférons"],
        explanation:
          "Remember that nous achetons has no grave accent, and ne ... jamais wraps the conjugated verb.",
      },
    ],
  },

  "defi21-cloze-2": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Conjugate jeter in the present tense (ils) with its doubled-t stem change",
        before: "Les habitants",
        baseVerb: "jeter",
        after: "moins d’emballages depuis qu’ils trient leurs déchets.",
        acceptedAnswers: ["jettent"],
        answerDisplay: "jettent",
        explanation:
          "Inside the boot (je, tu, il, ils), jeter doubles its t before the silent ending: ils jettent.",
      },
      {
        cue: "Conjugate appeler in the present tense (je) with its doubled-l stem change",
        before: "Chaque fois que mon vélo a un problème, j’",
        baseVerb: "appeler",
        after: "l’atelier de réparation du quartier.",
        acceptedAnswers: ["appelle"],
        answerDisplay: "appelle",
        explanation:
          "Like jeter, appeler doubles its consonant before silent endings: j’appelle (vs. nous appelons).",
      },
    ],
  },

  "defi21-nuance-2": {
    exerciseType: "nuance",
    variants: [
      {
        prompt:
          "Choose the sentence using the right demonstrative pronoun (“I like this electric bike, but I prefer the one that is lighter”):",
        options: [
          {
            text: "J’aime bien ce vélo électrique, mais je préfère celui qui est plus léger.",
            correct: true,
            explanation:
              "Correct! un vélo is masculine singular, so celui matches it cleanly before qui.",
          },
          {
            text: "J’aime bien ce vélo électrique, mais je préfère celle qui est plus léger.",
            correct: false,
            explanation:
              "un vélo is masculine singular, so use celui rather than feminine celle.",
          },
          {
            text: "J’aime bien ce vélo électrique, mais je préfère le qui est plus léger.",
            correct: false,
            explanation:
              "Never place a definite article directly before qui: use the demonstrative pronoun celui qui.",
          },
        ],
      },
      {
        prompt:
          "Choose the sentence using the right demonstrative pronoun (“Among all these reusable bags, take the ones that are made of organic cotton”):",
        options: [
          {
            text: "Parmi tous ces sacs réutilisables, prends celles qui sont en coton bio.",
            correct: false,
            explanation:
              "un sac is masculine, so its plural demonstrative pronoun is ceux (not feminine celles).",
          },
          {
            text: "Parmi tous ces sacs réutilisables, prends les qui sont en coton bio.",
            correct: false,
            explanation:
              "You cannot follow les directly with qui. Use ceux qui to mean “the ones that”.",
          },
          {
            text: "Parmi tous ces sacs réutilisables, prends ceux qui sont en coton bio.",
            correct: true,
            explanation:
              "Correct! ceux agrees with masculine plural ces sacs and introduces the relative clause qui sont.",
          },
        ],
      },
    ],
  },

  "defi21-transform-2": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Combine these two sentences into one using the relative pronoun qui",
        sourceSentence: "J’ai trouvé un magasin. Ce magasin vend des produits en vrac.",
        placeholder: "Type the rewritten French sentence...",
        sampleAnswer: "J’ai trouvé un magasin qui vend des produits en vrac.",
        requiredKeywords: ["qui vend"],
        explanation:
          "Replace the repeated subject “ce magasin” with qui directly before the verb vend.",
      },
      {
        cue: "Combine these two sentences into one using the relative pronoun qui",
        sourceSentence: "Nous connaissons une association. Cette association répare les vieux ordinateurs.",
        placeholder: "Type the rewritten French sentence...",
        sampleAnswer: "Nous connaissons une association qui répare les vieux ordinateurs.",
        requiredKeywords: ["qui répare"],
        explanation:
          "Because “cette association” is the subject of répare, link the clauses with qui répare.",
      },
    ],
  },

  "defi21-produce-2": {
    exerciseType: "produce",
    variants: [
      {
        cue: "These recycled shoes are more comfortable than the ones I wore last winter.",
        patternHint: "Pattern: Ces [nom] sont plus / moins [adj] que ceux / celles que j’ai ...",
        placeholder: "Write your own French sentence...",
        sampleAnswer: "Ces chaussures recyclées sont plus confortables que celles que j’ai portées l’hiver dernier.",
        requiredKeywords: ["plus ", "moins ", "aussi ", "meilleur", "celui", "celle", "ceux", "celles"],
        explanation:
          "Match celles to feminine plural chaussures and follow it with que to avoid repeating the noun.",
      },
      {
        cue: "This local honey is better than the one you find at the supermarket.",
        patternHint: "Pattern: Ce [nom] est meilleur que celui que / qu’on ...",
        placeholder: "Write your own French sentence...",
        sampleAnswer: "Ce miel local est meilleur que celui qu’on trouve au supermarché.",
        requiredKeywords: ["meilleur", "plus ", "moins ", "aussi ", "celui", "celle", "ceux", "celles"],
        explanation:
          "Use irregular comparative meilleur (not plus bon) with masculine singular celui for ce miel.",
      },
    ],
  },

  // ── Défi 2 Unit 2 ──────────────────────────────────────────────────────────
  "defi22-cloze-1": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Insert the indirect object pronoun (COI) replacing “à mes grands-parents” right before the infinitive",
        before: "Mes grands-parents habitent loin : dimanche, je vais",
        baseVerb: "à mes grands-parents (COI)",
        after: "téléphoner pendant une heure.",
        acceptedAnswers: ["leur"],
        answerDisplay: "leur",
        explanation:
          "téléphoner À quelqu’un takes a COI pronoun. For plural “mes grands-parents”, use leur right before the infinitive.",
      },
      {
        cue: "Insert the indirect object pronoun (COI) replacing “à Claire” right before the infinitive",
        before: "Claire cherche un appartement : tu peux",
        baseVerb: "à Claire (COI)",
        after: "envoyer cette annonce ?",
        acceptedAnswers: ["lui"],
        answerDisplay: "lui",
        explanation:
          "envoyer quelque chose À quelqu’un takes lui for both him and her, placed directly before envoyer.",
      },
    ],
  },

  "defi22-transform-1": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Replace the repeated nouns with the right COD (l’) and COI (lui) pronouns",
        sourceSentence: "J’appelle souvent ma sœur et j’écris à ma sœur chaque semaine.",
        placeholder: "Type the rewritten French sentence...",
        sampleAnswer: "Je l’appelle souvent et je lui écris chaque semaine.",
        requiredKeywords: ["l’appelle", "l'appelle", "lui écris"],
        explanation:
          "appeler quelqu’un is direct (COD → l’appelle), whereas écrire À quelqu’un is indirect (COI → lui écris).",
      },
      {
        cue: "Replace the repeated nouns with the right COD (les) and COI (leur) pronouns",
        sourceSentence: "Nous invitons nos voisins samedi et nous offrons des fleurs à nos voisins.",
        placeholder: "Type the rewritten French sentence...",
        sampleAnswer: "Nous les invitons samedi et nous leur offrons des fleurs.",
        requiredKeywords: ["les invitons", "leur offrons"],
        explanation:
          "inviter quelqu’un takes COD les (nous les invitons), while offrir À quelqu’un takes COI leur (nous leur offrons).",
      },
    ],
  },

  "defi22-produce-1": {
    exerciseType: "produce",
    variants: [
      {
        cue: "My cousins live in Marseille, so I visit them in summer and I send them postcards.",
        patternHint: "Pattern: Mes cousins habitent à ..., alors je les vois ... et je leur envoie ...",
        placeholder: "Write your own French sentence...",
        sampleAnswer: "Mes cousins habitent à Marseille, alors je les vois en été et je leur envoie des cartes postales.",
        requiredKeywords: [" le ", " la ", " les ", "l’", "l'", " lui ", " leur "],
        explanation:
          "Use COD les with voir (no preposition) and COI leur with envoyer à (indirect person).",
      },
      {
        cue: "My best friend is very busy, so I call him on Friday and I tell him about my week.",
        patternHint: "Pattern: Mon meilleur ami est ..., alors je l’appelle ... et je lui raconte ...",
        placeholder: "Write your own French sentence...",
        sampleAnswer: "Mon meilleur ami est très occupé, alors je l’appelle le vendredi et je lui raconte ma semaine.",
        requiredKeywords: [" le ", " la ", " les ", "l’", "l'", " lui ", " leur "],
        explanation:
          "appeler takes COD l’ before a vowel, while raconter quelque chose à quelqu’un takes COI lui.",
      },
    ],
  },

  "defi22-cloze-2": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Insert the contracted preposition for avoir mal à + plural “les yeux”",
        before: "Après six heures devant l’écran, j’ai mal",
        baseVerb: "à + les (contraction)",
        after: "yeux et je dois faire une pause.",
        acceptedAnswers: ["aux"],
        answerDisplay: "aux",
        explanation:
          "With plural body parts, à + les contracts to aux: avoir mal aux yeux, aux dents, aux pieds.",
      },
      {
        cue: "Insert the preposition for avoir mal à + feminine singular “la gorge”",
        before: "Il ne peut pas chanter aujourd’hui parce qu’il a mal",
        baseVerb: "à + la",
        after: "gorge.",
        acceptedAnswers: ["à la"],
        answerDisplay: "à la",
        explanation:
          "Before a feminine singular noun starting with a consonant, à la does not contract: avoir mal à la gorge, à la tête.",
      },
    ],
  },

  "defi22-nuance-2": {
    exerciseType: "nuance",
    variants: [
      {
        prompt:
          "Choose the sentence forming the superlative accurately (“Walking is the best exercise for the heart, and it is the most accessible activity of all”):",
        options: [
          {
            text: "La marche est le meilleur exercice pour le cœur, et c’est l’activité la plus accessible de toutes.",
            correct: true,
            explanation:
              "Correct! Use irregular le meilleur for bon, repeat the article (l’activité la plus accessible), and introduce the group with de.",
          },
          {
            text: "La marche est le plus bon exercice pour le cœur, et c’est l’activité la plus accessible de toutes.",
            correct: false,
            explanation:
              "The superlative of bon is never le plus bon: always use le meilleur.",
          },
          {
            text: "La marche est le meilleur exercice pour le cœur, et c’est l’activité plus accessible dans toutes.",
            correct: false,
            explanation:
              "Repeat the definite article before plus (l’activité LA plus accessible) and use de instead of dans.",
          },
        ],
      },
      {
        prompt:
          "Choose the sentence forming the superlative accurately (“This syrup is the best medicine for a cough, and it is the fastest remedy in the pharmacy”):",
        options: [
          {
            text: "Ce sirop est le plus bon médicament contre la toux, et c’est le remède le plus rapide de la pharmacie.",
            correct: false,
            explanation:
              "Replace le plus bon with the irregular superlative le meilleur.",
          },
          {
            text: "Ce sirop est le meilleur médicament contre la toux, et c’est le remède plus rapide dans la pharmacie.",
            correct: false,
            explanation:
              "Repeat le before plus rapide (le remède le plus rapide) and use de la pharmacie, not dans.",
          },
          {
            text: "Ce sirop est le meilleur médicament contre la toux, et c’est le remède le plus rapide de la pharmacie.",
            correct: true,
            explanation:
              "Correct! Irregular le meilleur, repeated article le plus rapide, and de la pharmacie.",
          },
        ],
      },
    ],
  },

  "defi22-transform-2": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Rewrite this medical question using formal subject-verb inversion (drop est-ce que)",
        sourceSentence: "Est-ce que vous prenez un traitement en ce moment ?",
        placeholder: "Type the rewritten French sentence...",
        sampleAnswer: "Prenez-vous un traitement en ce moment ?",
        requiredKeywords: ["prenez-vous"],
        explanation:
          "Drop est-ce que and invert the conjugated verb and subject pronoun with a hyphen: Prenez-vous.",
      },
      {
        cue: "Rewrite this medical question using formal subject-verb inversion (drop est-ce que)",
        sourceSentence: "Où est-ce que vous avez mal exactement ?",
        placeholder: "Type the rewritten French sentence...",
        sampleAnswer: "Où avez-vous mal exactement ?",
        requiredKeywords: ["où", "avez-vous"],
        explanation:
          "Keep Où at the front, remove est-ce que, and invert verb + hyphen + subject: Où avez-vous mal ?",
      },
    ],
  },

  "defi22-produce-2": {
    exerciseType: "produce",
    variants: [
      {
        cue: "My brother has a stomachache, so the pharmacist advises him to drink herbal tea.",
        patternHint: "Pattern: Mon frère a mal au [partie du corps], alors le pharmacien lui conseille de ...",
        placeholder: "Write your own French sentence...",
        sampleAnswer: "Mon frère a mal au ventre, alors le pharmacien lui conseille de boire une tisane.",
        requiredKeywords: ["mal au", "mal à", "lui ", "leur "],
        explanation:
          "Combine avoir mal au ventre with COI lui before conseiller de + infinitive.",
      },
      {
        cue: "My children have a headache and a cough, so the doctor gives them some syrup.",
        patternHint: "Pattern: Mes enfants ont mal à la [partie du corps], alors le médecin leur donne / prescrit ...",
        placeholder: "Write your own French sentence...",
        sampleAnswer: "Mes enfants ont mal à la tête et toussent, alors le médecin leur donne du sirop.",
        requiredKeywords: ["mal au", "mal à", "lui ", "leur "],
        explanation:
          "Use avoir mal à la tête and plural COI leur for donner quelque chose à quelqu’un.",
      },
    ],
  },

  // ── Défi 2 Unit 3 ──────────────────────────────────────────────────────────
  "defi23-cloze-1": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Use the irregular comparative of the adverb bien (“better”)",
        before: "Avec ce nouveau four, mon pain cuit beaucoup",
        baseVerb: "bien → comparatif",
        after: "qu’avant.",
        acceptedAnswers: ["mieux"],
        answerDisplay: "mieux",
        explanation:
          "The comparative of the adverb bien is always mieux (never plus bien). Here it modifies the verb cuire.",
      },
      {
        cue: "Use the irregular comparative of the adverb bien (“better”)",
        before: "Depuis qu’elle s’entraîne tous les matins, elle nage",
        baseVerb: "bien → comparatif",
        after: "que l’an dernier.",
        acceptedAnswers: ["mieux"],
        answerDisplay: "mieux",
        explanation:
          "Use mieux to compare how well an action (nager) is performed: bien → mieux.",
      },
    ],
  },

  "defi23-transform-1": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Combine these two observations into one comparison using “plus ... que”",
        sourceSentence: "Cette cuisine est spacieuse. Mon ancienne cuisine était petite.",
        placeholder: "Type the rewritten French sentence...",
        sampleAnswer: "Cette cuisine est plus spacieuse que mon ancienne cuisine.",
        requiredKeywords: ["plus spacieuse que"],
        explanation:
          "Place the adjective between plus and que, keeping feminine agreement (spacieuse) with cette cuisine.",
      },
      {
        cue: "Combine these two observations into one comparison using “plus ... que”",
        sourceSentence: "Ce quartier est animé. Le village de mes parents est calme.",
        placeholder: "Type the rewritten French sentence...",
        sampleAnswer: "Ce quartier est plus animé que le village de mes parents.",
        requiredKeywords: ["plus animé que"],
        explanation:
          "Use plus + adjective + que (plus animé que) to compare the two places directly.",
      },
    ],
  },

  "defi23-produce-1": {
    exerciseType: "produce",
    variants: [
      {
        cue: "Our new kitchen is bigger than the old one, and it’s the nicest room in the house.",
        patternHint: "Pattern: Notre [pièce] est plus [adj] que ..., et c’est la pièce la plus [adj] de la maison.",
        placeholder: "Write your own French sentence...",
        sampleAnswer: "Notre nouvelle cuisine est plus grande que l’ancienne, et c’est la pièce la plus agréable de la maison.",
        requiredKeywords: ["plus ", "moins ", "aussi ", "meilleur", "mieux", "autant "],
        explanation:
          "Follow a superlative with de (de la maison), never dans, and agree adjectives with feminine la cuisine / la pièce.",
      },
      {
        cue: "This park is quieter than the city center, and it’s the greenest place in the neighborhood.",
        patternHint: "Pattern: Ce parc est plus [adj] que ..., et c’est l’endroit le plus [adj] du quartier.",
        placeholder: "Write your own French sentence...",
        sampleAnswer: "Ce parc est plus calme que le centre-ville, et c’est l’endroit le plus vert du quartier.",
        requiredKeywords: ["plus ", "moins ", "aussi ", "meilleur", "mieux", "autant "],
        explanation:
          "Pair comparative plus calme que with superlative le plus vert du quartier (de + le → du).",
      },
    ],
  },

  "defi23-cloze-2": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Insert the interrogative pronoun matching masculine singular “un plat” (which one?)",
        before: "Parmi ces deux plats épicés,",
        baseVerb: "lequel (m. sg.)",
        after: "veux-tu goûter en premier ?",
        acceptedAnswers: ["lequel"],
        answerDisplay: "lequel",
        explanation:
          "Because un plat is masculine singular, “which one?” takes lequel.",
      },
      {
        cue: "Insert the interrogative pronoun matching feminine plural “des épices” (which ones?)",
        before: "Voici trois épices différentes :",
        baseVerb: "lequel (f. pl.)",
        after: "utilises-tu pour cette sauce ?",
        acceptedAnswers: ["lesquelles"],
        answerDisplay: "lesquelles",
        explanation:
          "une épice is feminine, so plural “which ones?” takes the feminine plural form lesquelles.",
      },
    ],
  },

  "defi23-nuance-2": {
    exerciseType: "nuance",
    variants: [
      {
        prompt:
          "Choose the sentence with correct pronoun placement and spelling in affirmative vs. negative imperatives (“Eat a piece of it, and don’t let it get cold!”):",
        options: [
          {
            text: "Manges-en un morceau, et ne le laisse pas refroidir !",
            correct: true,
            explanation:
              "Correct! Restore the -s before en in an affirmative -er imperative (Manges-en !), and place le before the verb in negation.",
          },
          {
            text: "Mange-en un morceau, et ne le laisse pas refroidir !",
            correct: false,
            explanation:
              "Before en or y, a tu imperative of an -er verb keeps its -s for liaison: Manges-en !",
          },
          {
            text: "Manges-en un morceau, et ne laisse-le pas refroidir !",
            correct: false,
            explanation:
              "In a negative imperative, the object pronoun always goes BEFORE the verb: ne le laisse pas.",
          },
        ],
      },
      {
        prompt:
          "Choose the sentence with correct pronoun placement and spelling in affirmative vs. negative imperatives (“Talk to the chef about it, but don’t ask him for the secret recipe!”):",
        options: [
          {
            text: "Parle-en au chef, mais ne lui demande pas la recette secrète !",
            correct: false,
            explanation:
              "An -er tu imperative restores its -s right before en: Parles-en !",
          },
          {
            text: "En parle au chef, mais ne demande-lui pas la recette secrète !",
            correct: false,
            explanation:
              "Both pronouns are in the wrong slot: affirmative goes after (Parles-en !), negative goes before (ne lui demande pas).",
          },
          {
            text: "Parles-en au chef, mais ne lui demande pas la recette secrète !",
            correct: true,
            explanation:
              "Correct! Keep -s before en (Parles-en !) and place lui before the verb in the negative command (ne lui demande pas).",
          },
        ],
      },
    ],
  },

  "defi23-transform-2": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Replace “des légumes locaux” with the pronoun en and add “de plus en plus”",
        sourceSentence: "Nous achetons souvent des légumes locaux.",
        placeholder: "Type the rewritten French sentence...",
        sampleAnswer: "Nous en achetons de plus en plus souvent.",
        requiredKeywords: ["en achetons", "de plus en plus"],
        explanation:
          "en replaces des légumes locaux directly before achetons, and de plus en plus expresses a growing habit.",
      },
      {
        cue: "Replace “du thé vert” with the pronoun en and add “de plus en plus”",
        sourceSentence: "Il boit du thé vert le matin.",
        placeholder: "Type the rewritten French sentence...",
        sampleAnswer: "Il en boit de plus en plus le matin.",
        requiredKeywords: ["en boit", "de plus en plus"],
        explanation:
          "Use en before boit to replace partitive du thé vert, followed by de plus en plus.",
      },
    ],
  },

  "defi23-produce-2": {
    exerciseType: "produce",
    variants: [
      {
        cue: "I think that this soup is a bit salty, but really tasty.",
        patternHint: "Pattern: Je pense que / Je trouve que cette soupe est [un peu / vraiment] + [adjectif].",
        placeholder: "Write your own French sentence...",
        sampleAnswer: "Je pense que cette soupe est un peu salée, mais vraiment savoureuse.",
        requiredKeywords: ["trouve que", "pense que", "trouve qu’", "trouve qu'", "pense qu’", "pense qu'"],
        explanation:
          "Affirmative je pense que takes the indicative, and adjectives agree with feminine cette soupe (salée, savoureuse).",
      },
      {
        cue: "I find that this chocolate cake is too sweet, yet quite light.",
        patternHint: "Pattern: Je trouve que / Je pense que ce gâteau est [trop / assez] + [adjectif].",
        placeholder: "Write your own French sentence...",
        sampleAnswer: "Je trouve que ce gâteau au chocolat est trop sucré, mais assez léger.",
        requiredKeywords: ["trouve que", "pense que", "trouve qu’", "trouve qu'", "pense qu’", "pense qu'"],
        explanation:
          "Pair je trouve que with intensity adverbs (trop, assez) and masculine singular adjectives (sucré, léger).",
      },
    ],
  },

  // ── Défi 2 Unit 4 ──────────────────────────────────────────────────────────
  "defi24-nuance-1": {
    exerciseType: "nuance",
    variants: [
      {
        prompt:
          "Choose the sentence with the correct past-participle agreement (“The song that we listened to was very moving”):",
        options: [
          {
            text: "La chanson que nous avons écoutée était très émouvante.",
            correct: true,
            explanation:
              "Correct! Feminine singular la chanson precedes avoir via que, so the past participle adds -e → écoutée.",
          },
          {
            text: "La chanson que nous avons écouté était très émouvante.",
            correct: false,
            explanation:
              "Because the direct object (la chanson, f.sg.) precedes avons écouté, the participle must agree: écoutée.",
          },
          {
            text: "La chanson que nous sommes écoutée était très émouvante.",
            correct: false,
            explanation:
              "écouter takes auxiliary avoir (nous avons écoutée), never être.",
          },
        ],
      },
      {
        prompt:
          "Choose the sentence with the correct past-participle agreement (“The letters that he sent arrived this morning”):",
        options: [
          {
            text: "Les lettres qu’il a envoyé sont arrivées ce matin.",
            correct: false,
            explanation:
              "les lettres (f.pl.) precedes a envoyé via qu’, so the past participle must agree: envoyées.",
          },
          {
            text: "Les lettres qu’il est envoyées sont arrivées ce matin.",
            correct: false,
            explanation:
              "envoyer uses auxiliary avoir (il a envoyées), not être.",
          },
          {
            text: "Les lettres qu’il a envoyées sont arrivées ce matin.",
            correct: true,
            explanation:
              "Correct! Preceding feminine plural COD les lettres triggers -es on envoyées (and arriver agrees with être: sont arrivées).",
          },
        ],
      },
    ],
  },

  "defi24-transform-1": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Rewrite starting with “Voici les photos que...”",
        sourceSentence: "Nous avons pris ces photos pendant notre randonnée.",
        placeholder: "Type the rewritten French sentence...",
        sampleAnswer: "Voici les photos que nous avons prises pendant notre randonnée.",
        requiredKeywords: ["que nous avons prises"],
        explanation:
          "Because feminine plural les photos now precedes avons pris, add -es → prises.",
      },
      {
        cue: "Rewrite starting with “Voici la petite plage qu’...”",
        sourceSentence: "Elle a découvert cette petite plage l’été dernier.",
        placeholder: "Type the rewritten French sentence...",
        sampleAnswer: "Voici la petite plage qu’elle a découverte l’été dernier.",
        requiredKeywords: ["qu’elle a découverte", "qu'elle a découverte"],
        explanation:
          "Feminine singular la petite plage precedes a découvert, triggering feminine agreement → découverte.",
      },
    ],
  },

  "defi24-produce-1": {
    exerciseType: "produce",
    variants: [
      {
        cue: "Yesterday morning, she got up early and went out to run in the park.",
        patternHint: "Pattern: Hier matin, elle s’est levée ... et elle est sortie ...",
        placeholder: "Write your own French sentence...",
        sampleAnswer: "Hier matin, elle s’est levée tôt et elle est sortie courir dans le parc.",
        requiredKeywords: ["suis ", "est ", "sommes ", "êtes ", "sont ", "se sont", "nous sommes", "s’est", "s'est"],
        explanation:
          "Both pronominal se lever (s’est levée) and sortir (est sortie) use être with feminine agreement.",
      },
      {
        cue: "Last weekend, we went to the mountains and came back Sunday evening.",
        patternHint: "Pattern: Le week-end dernier, nous sommes allé(e)s ... et nous sommes rentré(e)s ...",
        placeholder: "Write your own French sentence...",
        sampleAnswer: "Le week-end dernier, nous sommes allés à la montagne et nous sommes rentrés dimanche soir.",
        requiredKeywords: ["suis ", "est ", "sommes ", "êtes ", "sont ", "se sont", "nous sommes", "s’est", "s'est"],
        explanation:
          "Aller and rentrer are both être verbs in the passé composé, requiring plural agreement with nous.",
      },
    ],
  },

  "defi24-cloze-2": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Conjugate pouvoir in the futur simple (tu) for an upcoming race",
        before: "Avec un bon entraînement, tu",
        baseVerb: "pouvoir (futur simple)",
        after: "finir la course sans difficulté.",
        acceptedAnswers: ["pourras"],
        answerDisplay: "pourras",
        explanation:
          "pouvoir has the irregular double-r future stem pourr- plus the tu ending -as → tu pourras.",
      },
      {
        cue: "Conjugate courir in the futur simple (nous) for a weekend run",
        before: "Dimanche matin, nous",
        baseVerb: "courir (futur simple)",
        after: "dix kilomètres le long du canal.",
        acceptedAnswers: ["courrons"],
        answerDisplay: "courrons",
        explanation:
          "courir keeps its double-r future stem (courr-) in all persons: nous courrons.",
      },
    ],
  },

  "defi24-nuance-2": {
    exerciseType: "nuance",
    variants: [
      {
        prompt:
          "Choose the sentence expressing positive cause, consequence, and purpose accurately (“Thanks to swimming, her back hurts less, so she goes twice a week to stay in shape”):",
        options: [
          {
            text: "Grâce à la natation, elle a moins mal au dos, donc elle y va deux fois par semaine pour rester en forme.",
            correct: true,
            explanation:
              "Correct! grâce à + noun gives a positive cause, donc marks the consequence, and pour + infinitive expresses purpose.",
          },
          {
            text: "À cause de la natation, elle a moins mal au dos, donc elle y va deux fois par semaine pour rester en forme.",
            correct: false,
            explanation:
              "à cause de introduces a negative cause. Use grâce à for a positive result.",
          },
          {
            text: "Parce que la natation, elle a moins mal au dos, donc elle y va deux fois par semaine pour rester en forme.",
            correct: false,
            explanation:
              "parce que requires a full clause (subject + verb), never a standalone noun.",
          },
        ],
      },
      {
        prompt:
          "Choose the sentence expressing positive cause, consequence, and purpose accurately (“Thanks to his new coach, he progresses quickly, so he runs every morning in order to prepare for the marathon”):",
        options: [
          {
            text: "À cause de son nouvel entraîneur, il progresse vite, alors il court chaque matin afin de préparer le marathon.",
            correct: false,
            explanation:
              "Progressing quickly is positive, so use grâce à rather than à cause de.",
          },
          {
            text: "Parce que son nouvel entraîneur, il progresse vite, alors il court chaque matin pour préparer le marathon.",
            correct: false,
            explanation:
              "parce que cannot be followed by a noun phrase alone. Use grâce à + noun.",
          },
          {
            text: "Grâce à son nouvel entraîneur, il progresse vite, alors il court chaque matin afin de préparer le marathon.",
            correct: true,
            explanation:
              "Correct! grâce à introduces the positive cause, alors links the consequence, and afin de + infinitive marks the goal.",
          },
        ],
      },
    ],
  },

  "defi24-transform-2": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Rewrite using complex negation ne... plus (no longer) and soft advice with tu devrais (conditionnel présent)",
        sourceSentence: "Tu bois encore trop de soda le soir. Bois plutôt de l’eau fraîche.",
        placeholder: "Type the rewritten French sentence...",
        sampleAnswer: "Ne bois plus trop de soda le soir : tu devrais plutôt boire de l’eau fraîche.",
        requiredKeywords: ["plus", "devrais", "boire"],
        explanation:
          "Replace encore with ne... plus and turn the imperative bois into tu devrais + infinitive (boire).",
      },
      {
        cue: "Rewrite using complex negation ne... plus (no longer) and soft advice with tu devrais (conditionnel présent)",
        sourceSentence: "Tu restes encore assis toute la journée. Fais des étirements chaque heure.",
        placeholder: "Type the rewritten French sentence...",
        sampleAnswer: "Ne reste plus assis toute la journée : tu devrais faire des étirements chaque heure.",
        requiredKeywords: ["plus", "devrais faire"],
        explanation:
          "Use ne reste plus to stop the habit, and soften fais into tu devrais faire.",
      },
    ],
  },

  "defi24-produce-2": {
    exerciseType: "produce",
    variants: [
      {
        cue: "This spring, I will buy a bike to commute to work, and we could ride together on weekends.",
        patternHint: "Pattern: Ce printemps, je [futur simple] pour [infinitif], et on pourrait ...",
        placeholder: "Write your own French sentence...",
        sampleAnswer: "Ce printemps, j’achèterai un vélo pour aller au travail, et on pourrait rouler ensemble le week-end.",
        requiredKeywords: ["pour ", "afin de", "devrais", "pourrait", "pourrais"],
        explanation:
          "Combine futur simple (j’achèterai), pour + infinitive for purpose, and on pourrait + infinitive for a friendly suggestion.",
      },
      {
        cue: "Tomorrow, I will go to the swimming pool to relax, and you should come too.",
        patternHint: "Pattern: Demain, j’irai ... afin de / pour [infinitif], et tu devrais ...",
        placeholder: "Write your own French sentence...",
        sampleAnswer: "Demain, j’irai à la piscine afin de me détendre, et tu devrais venir aussi.",
        requiredKeywords: ["pour ", "afin de", "devrais", "pourrait", "pourrais"],
        explanation:
          "Use irregular futur simple j’irai, afin de + infinitive (me détendre), and conditionnel tu devrais venir.",
      },
    ],
  },

  // ── Défi 2 Unit 5 ──────────────────────────────────────────────────────────
  "defi25-nuance-1": {
    exerciseType: "nuance",
    variants: [
      {
        prompt:
          "Choose the sentence using “où” and “qui” accurately (“That’s the neighborhood where I grew up, and it’s a place that is changing a lot”):",
        options: [
          {
            text: "C’est le quartier où j’ai grandi, et c’est un endroit qui change beaucoup.",
            correct: true,
            explanation:
              "Correct! où replaces the place (dans le quartier), and qui is the subject directly before the verb change.",
          },
          {
            text: "C’est le quartier que j’ai grandi, et c’est un endroit qui change beaucoup.",
            correct: false,
            explanation:
              "You grow up IN a neighborhood (dans un quartier → place), so use où rather than que.",
          },
          {
            text: "C’est le quartier où j’ai grandi, et c’est un endroit que change beaucoup.",
            correct: false,
            explanation:
              "Because the verb change follows immediately, the relative pronoun is the subject → use qui.",
          },
        ],
      },
      {
        prompt:
          "Choose the sentence using “où” and “qui” accurately (“Here is the room where we will take the seminar, and it’s a course that helps you speak in public”):",
        options: [
          {
            text: "Voici la salle que nous suivrons le séminaire, et c’est un cours qui aide à parler en public.",
            correct: false,
            explanation:
              "You take a seminar IN a room (dans une salle), so use the place relative pronoun où.",
          },
          {
            text: "Voici la salle où nous suivrons le séminaire, et c’est un cours que aide à parler en public.",
            correct: false,
            explanation:
              "Never use que as a subject before a verb (aide): always use qui.",
          },
          {
            text: "Voici la salle où nous suivrons le séminaire, et c’est un cours qui aide à parler en public.",
            correct: true,
            explanation:
              "Correct! où replaces dans la salle, and qui serves as the subject of aide.",
          },
        ],
      },
    ],
  },

  "defi25-transform-1": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Combine these two sentences with “où” and shift the second verb into the futur simple",
        sourceSentence: "C’est la ville. Je vais chercher mon premier emploi dans cette ville cet été.",
        placeholder: "Type the rewritten French sentence...",
        sampleAnswer: "C’est la ville où je chercherai mon premier emploi cet été.",
        requiredKeywords: ["où", "chercherai"],
        explanation:
          "Replace “dans cette ville” with où, and form the futur simple of chercher: infinitive + -ai → chercherai.",
      },
      {
        cue: "Combine these two sentences with “où” and shift the second verb into the futur simple",
        sourceSentence: "Voici le laboratoire. Nous allons travailler dans ce laboratoire en septembre.",
        placeholder: "Type the rewritten French sentence...",
        sampleAnswer: "Voici le laboratoire où nous travaillerons en septembre.",
        requiredKeywords: ["où", "travaillerons"],
        explanation:
          "Use où to replace “dans ce laboratoire”, and conjugate travailler in the futur simple: nous travaillerons.",
      },
    ],
  },

  "defi25-produce-1": {
    exerciseType: "produce",
    variants: [
      {
        cue: "Next year, I will live in a city where I can walk everywhere.",
        patternHint: "Pattern: L’an prochain, j’habiterai dans une ville où je pourrai ...",
        placeholder: "Write your own French sentence...",
        sampleAnswer: "L’an prochain, j’habiterai dans une ville où je pourrai marcher partout.",
        requiredKeywords: ["qui ", "que ", "qu’", "qu'", "où "],
        explanation:
          "Combine futur simple (j’habiterai, je pourrai) with où to describe a future place smoothly.",
      },
      {
        cue: "After my degree, I will look for a team that values creativity.",
        patternHint: "Pattern: Après mon diplôme, je chercherai une équipe qui ...",
        placeholder: "Write your own French sentence...",
        sampleAnswer: "Après mon diplôme, je chercherai une équipe qui valorise la créativité.",
        requiredKeywords: ["qui ", "que ", "qu’", "qu'", "où "],
        explanation:
          "Pair futur simple (je chercherai) with subject relative pronoun qui + verb (qui valorise).",
      },
    ],
  },

  "defi25-cloze-2": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Insert the duration preposition for an action that started in the past and is still continuing (for five years)",
        before: "Elle travaille dans cette agence de design",
        baseVerb: "durée en cours",
        after: "cinq ans et elle adore son équipe.",
        acceptedAnswers: ["depuis"],
        answerDisplay: "depuis",
        explanation:
          "Use depuis + present tense when an action began in the past and is still going on right now.",
      },
      {
        cue: "Insert the duration preposition for an action that started in September and is still continuing (since September)",
        before: "Nous suivons ce cours du soir",
        baseVerb: "durée en cours",
        after: "le mois de septembre.",
        acceptedAnswers: ["depuis"],
        answerDisplay: "depuis",
        explanation:
          "depuis works with both a duration (depuis cinq ans) and a starting point (depuis le mois de septembre) for ongoing actions.",
      },
    ],
  },

  "defi25-nuance-2": {
    exerciseType: "nuance",
    variants: [
      {
        prompt:
          "Choose the sentence expressing a realistic condition with si accurately (“If you prepare well for this interview, you will easily convince the panel”):",
        options: [
          {
            text: "Si vous préparez bien cet entretien, vous convaincrez facilement le jury.",
            correct: true,
            explanation:
              "Correct! A realistic future condition pairs si + présent (préparez) with futur simple (convaincrez).",
          },
          {
            text: "Si vous préparerez bien cet entretien, vous convaincrez facilement le jury.",
            correct: false,
            explanation:
              "Never put the futur simple directly after si in a conditional clause: use the present tense.",
          },
          {
            text: "Si vous prépariez bien cet entretien, vous convaincrez facilement le jury.",
            correct: false,
            explanation:
              "Imparfait after si pairs with conditionnel présent, not futur simple. For a realistic condition, use si + présent.",
          },
        ],
      },
      {
        prompt:
          "Choose the sentence expressing a realistic condition with si accurately (“If we finish this project on time, we will have a week off”):",
        options: [
          {
            text: "Si nous terminerons ce projet à temps, nous aurons une semaine de congé.",
            correct: false,
            explanation:
              "French never uses futur simple right after si for a condition: use présent (si nous terminons).",
          },
          {
            text: "Si nous terminions ce projet à temps, nous aurons une semaine de congé.",
            correct: false,
            explanation:
              "Do not mix imparfait (terminions) with futur simple (aurons). Use présent + futur simple.",
          },
          {
            text: "Si nous terminons ce projet à temps, nous aurons une semaine de congé.",
            correct: true,
            explanation:
              "Correct! Si + présent (terminons) → futur simple (aurons) is the standard realistic condition pattern.",
          },
        ],
      },
    ],
  },

  "defi25-transform-2": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Rewrite using venir de (just finished) and être en train de (currently in the middle of)",
        sourceSentence: "Il a envoyé sa candidature il y a deux minutes et maintenant il prépare son entretien.",
        placeholder: "Type the rewritten French sentence...",
        sampleAnswer: "Il vient d’envoyer sa candidature et il est en train de préparer son entretien.",
        requiredKeywords: ["vient d", "en train de"],
        explanation:
          "venir de + infinitive (vient d’envoyer) marks the immediate past, and être en train de + infinitive marks the ongoing action.",
      },
      {
        cue: "Rewrite using venir de (just finished) and être en train de (currently in the middle of)",
        sourceSentence: "Nous avons fini la réunion il y a un instant et maintenant nous rédigeons le compte rendu.",
        placeholder: "Type the rewritten French sentence...",
        sampleAnswer: "Nous venons de finir la réunion et nous sommes en train de rédiger le compte rendu.",
        requiredKeywords: ["venons de", "en train de"],
        explanation:
          "Both expressions take the infinitive: nous venons de finir, nous sommes en train de rédiger.",
      },
    ],
  },

  "defi25-produce-2": {
    exerciseType: "produce",
    variants: [
      {
        cue: "I would like to find an internship in Lyon. When I get an answer, I will call you right away.",
        patternHint: "Pattern: J’aimerais / J’espère [infinitif]. Quand j’[futur simple], je [futur simple].",
        placeholder: "Write your own French sentence...",
        sampleAnswer: "J’aimerais trouver un stage à Lyon. Quand j’aurai une réponse, je t’appellerai tout de suite.",
        requiredKeywords: ["quand", "espère", "aimerais", "voudrais"],
        explanation:
          "After quand referring to the future, French uses futur simple in both clauses (quand j’aurai, je t’appellerai).",
      },
      {
        cue: "I hope to learn Spanish quickly. When I speak fluently, I will travel to South America.",
        patternHint: "Pattern: J’espère [infinitif]. Quand je [futur simple], je [futur simple].",
        placeholder: "Write your own French sentence...",
        sampleAnswer: "J’espère apprendre l’espagnol rapidement. Quand je parlerai couramment, je voyagerai en Amérique du Sud.",
        requiredKeywords: ["quand", "espère", "aimerais", "voudrais"],
        explanation:
          "Pair j’espère + infinitive with quand + futur simple (parlerai) → futur simple (voyagerai).",
      },
    ],
  },

  // ── Défi 2 Unit 6 ──────────────────────────────────────────────────────────
  "defi26-nuance-1": {
    exerciseType: "nuance",
    variants: [
      {
        prompt:
          "Choose the sentence with correct pronoun placement in affirmative vs. negative imperatives (“Hurry up a little, but don’t stress about the train!”):",
        options: [
          {
            text: "Te dépêche un peu, mais ne te stresse pas pour le train !",
            correct: false,
            explanation:
              "In an affirmative imperative, the reflexive pronoun goes AFTER the verb as -toi: Dépêche-toi !",
          },
          {
            text: "Dépêche-toi un peu, mais ne te stresse pas pour le train !",
            correct: true,
            explanation:
              "Correct! Affirmative imperative places -toi after the verb (Dépêche-toi !), while negative imperative puts te before it (ne te stresse pas).",
          },
          {
            text: "Dépêche-toi un peu, mais ne stresse-toi pas pour le train !",
            correct: false,
            explanation:
              "In a negative imperative, never attach -toi after the verb: use ne te stresse pas.",
          },
        ],
      },
      {
        prompt:
          "Choose the sentence with correct pronoun placement in affirmative vs. negative imperatives (“Get up early tomorrow, and don’t go to bed too late tonight!”):",
        options: [
          {
            text: "Te lève tôt demain, et ne te couche pas trop tard ce soir !",
            correct: false,
            explanation:
              "Move the pronoun after the verb with a hyphen in an affirmative command: Lève-toi !",
          },
          {
            text: "Lève-toi tôt demain, et ne couche-toi pas trop tard ce soir !",
            correct: false,
            explanation:
              "Negative imperatives return to pre-verb order: ne te couche pas.",
          },
          {
            text: "Lève-toi tôt demain, et ne te couche pas trop tard ce soir !",
            correct: true,
            explanation:
              "Correct! Lève-toi (affirmative, after verb) contrasts cleanly with ne te couche pas (negative, before verb).",
          },
        ],
      },
    ],
  },

  "defi26-transform-1": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Soften this direct command into gentle advice using “tu devrais” (conditionnel présent)",
        sourceSentence: "Éteins ton téléphone le soir et lis quelques pages avant de dormir !",
        placeholder: "Type the rewritten French sentence...",
        sampleAnswer: "Tu devrais éteindre ton téléphone le soir et lire quelques pages avant de dormir.",
        requiredKeywords: ["tu devrais", "éteindre", "lire"],
        explanation:
          "After tu devrais, switch both imperative verbs back to their infinitives: éteins → éteindre, lis → lire.",
      },
      {
        cue: "Soften this direct command into gentle advice using “tu devrais” (conditionnel présent)",
        sourceSentence: "Prends le vélo pour aller au bureau et garde le sourire !",
        placeholder: "Type the rewritten French sentence...",
        sampleAnswer: "Tu devrais prendre le vélo pour aller au bureau et garder le sourire.",
        requiredKeywords: ["tu devrais", "prendre", "garder"],
        explanation:
          "tu devrais + infinitive (prendre, garder) turns a direct command into polite, friendly advice.",
      },
    ],
  },

  "defi26-produce-1": {
    exerciseType: "produce",
    variants: [
      {
        cue: "You should take a short break at noon and not check your emails in the evening.",
        patternHint: "Pattern: Tu devrais [infinitif] et ne pas [infinitif] ...",
        placeholder: "Write your own French sentence...",
        sampleAnswer: "Tu devrais faire une petite pause à midi et ne pas regarder tes mails le soir.",
        requiredKeywords: ["devrais", "devriez", "faudrait", "pourrais", "pourriez", "-toi", "-vous", "ne te ", "ne t’", "ne t'"],
        explanation:
          "Use conditionnel présent (tu devrais) for gentle advice, and place ne pas right before a negative infinitive.",
      },
      {
        cue: "Take a deep breath and don’t worry about that presentation!",
        patternHint: "Pattern: [Impératif] et ne te / ne t’[verbe] pas pour ...",
        placeholder: "Write your own French sentence...",
        sampleAnswer: "Respire profondément et ne t’inquiète pas pour cette présentation !",
        requiredKeywords: ["devrais", "devriez", "faudrait", "pourrais", "pourriez", "-toi", "-vous", "ne te ", "ne t’", "ne t'"],
        explanation:
          "In a negative reflexive imperative, keep the pronoun right before the verb: ne t’inquiète pas.",
      },
    ],
  },

  "defi26-cloze-2": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Turn the direct question “Qu’est-ce que tu penses ?” into an indirect question",
        before: "Mon collègue me demande",
        baseVerb: "qu’est-ce que → indirect",
        after: "je pense de ce nouveau projet.",
        acceptedAnswers: ["ce que"],
        answerDisplay: "ce que",
        explanation:
          "In indirect questions, direct « qu’est-ce que » becomes ce que + subject + verb.",
      },
      {
        cue: "Turn the direct question “Qu’est-ce qui motive notre équipe ?” into an indirect question",
        before: "Le responsable veut savoir",
        baseVerb: "qu’est-ce qui → indirect",
        after: "motive notre équipe.",
        acceptedAnswers: ["ce qui"],
        answerDisplay: "ce qui",
        explanation:
          "When followed directly by a verb (motive), direct « qu’est-ce qui » shifts to ce qui in indirect speech.",
      },
    ],
  },

  "defi26-nuance-2": {
    exerciseType: "nuance",
    variants: [
      {
        prompt:
          "Choose the sentence expressing workplace permission and prohibition accurately (“In this office, you are allowed to work in silence, but it is forbidden to make phone calls in the open-plan space”):",
        options: [
          {
            text: "Dans ce bureau, on a le droit de travailler en silence, mais il est interdit de téléphoner dans l’open space.",
            correct: true,
            explanation:
              "Correct! Both avoir le droit de and il est interdit de require de before the infinitive.",
          },
          {
            text: "Dans ce bureau, on a le droit à travailler en silence, mais il est interdit téléphoner dans l’open space.",
            correct: false,
            explanation:
              "Always use de before an infinitive with both avoir le droit DE and il est interdit DE.",
          },
          {
            text: "Dans ce bureau, on est obligé de travailler en silence, mais on a le droit de téléphoner dans l’open space.",
            correct: false,
            explanation:
              "This reverses the meaning: être obligé de means required, and avoir le droit de means permitted.",
          },
        ],
      },
      {
        prompt:
          "Choose the sentence expressing workplace permission and obligation accurately (“Employees are allowed to take two remote days, but they are required to attend Tuesday’s meeting”):",
        options: [
          {
            text: "Les employés ont le droit à prendre deux jours de télétravail, mais ils sont obligés assister à la réunion du mardi.",
            correct: false,
            explanation:
              "Both avoir le droit DE and être obligé DE require de/d’ before an infinitive verb.",
          },
          {
            text: "Les employés sont obligés de prendre deux jours de télétravail, mais ils ont le droit d’assister à la réunion du mardi.",
            correct: false,
            explanation:
              "Permission and obligation are swapped here: avoir le droit de = allowed, être obligé de = required.",
          },
          {
            text: "Les employés ont le droit de prendre deux jours de télétravail, mais ils sont obligés d’assister à la réunion du mardi.",
            correct: true,
            explanation:
              "Correct! avoir le droit de + infinitive expresses permission, and être obligé d’ + infinitive expresses obligation.",
          },
        ],
      },
    ],
  },

  "defi26-transform-2": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Turn this direct workplace question into reported speech starting with “La directrice me demande...”",
        sourceSentence: "La directrice dit : « Est-ce que tu veux participer à cette formation ? »",
        placeholder: "Type the rewritten French sentence...",
        sampleAnswer: "La directrice me demande si je veux participer à cette formation.",
        requiredKeywords: ["demande si", "je veux"],
        explanation:
          "Replace est-ce que with si in indirect yes/no questions, and shift tu veux → je veux.",
      },
      {
        cue: "Turn this direct workplace question into reported speech starting with “Mon collègue me demande...”",
        sourceSentence: "Mon collègue dit : « Est-ce que tu as reçu le nouveau planning ? »",
        placeholder: "Type the rewritten French sentence...",
        sampleAnswer: "Mon collègue me demande si j’ai reçu le nouveau planning.",
        requiredKeywords: ["demande si", "j’ai reçu", "j'ai reçu"],
        explanation:
          "Drop est-ce que and the question mark, introduce the clause with si, and adjust tu as → j’ai.",
      },
    ],
  },

  "defi26-produce-2": {
    exerciseType: "produce",
    variants: [
      {
        cue: "I am delighted to join this new team, even though we have to finish the report by Friday.",
        patternHint: "Pattern: Je suis ravi(e) de [infinitif], même si nous devons / il faut ...",
        placeholder: "Write your own French sentence...",
        sampleAnswer: "Je suis ravi de rejoindre cette nouvelle équipe, même si nous devons finir le rapport avant vendredi.",
        requiredKeywords: ["me sens", "suis ravi", "suis stress", "suis inquiet", "suis inquièt", "il faut", "devons", "dois", "obligé"],
        explanation:
          "Combine être ravi(e) de + infinitive with an obligation verb (nous devons finir) to balance feelings and duties.",
      },
      {
        cue: "I feel a little stressed before the interview, so I have to prepare my answers carefully.",
        patternHint: "Pattern: Je me sens [adjectif] avant ..., alors je dois / il faut ...",
        placeholder: "Write your own French sentence...",
        sampleAnswer: "Je me sens un peu stressée avant l’entretien, alors je dois préparer mes réponses soigneusement.",
        requiredKeywords: ["me sens", "suis ravi", "suis stress", "suis inquiet", "suis inquièt", "il faut", "devons", "dois", "obligé"],
        explanation:
          "Use se sentir + agreed adjective (stressé/stressée) paired with devoir + infinitive.",
      },
    ],
  },

  // ── Défi 2 Unit 7 ──────────────────────────────────────────────────────────
  "defi27-nuance-1": {
    exerciseType: "nuance",
    variants: [
      {
        prompt:
          "Choose the sentence that forms complex negations cleanly (“After the show, I didn’t meet anyone and I don’t regret anything”):",
        options: [
          {
            text: "Après le spectacle, je n’ai rencontré personne et je ne regrette rien.",
            correct: true,
            explanation:
              "Correct! personne and rien replace pas completely, and personne follows the past participle (rencontré personne).",
          },
          {
            text: "Après le spectacle, je n’ai pas rencontré personne et je ne regrette rien.",
            correct: false,
            explanation:
              "Never use pas together with personne: personne replaces pas.",
          },
          {
            text: "Après le spectacle, je n’ai rencontré personne et je ne regrette pas rien.",
            correct: false,
            explanation:
              "Do not stack pas and rien: “nothing” is simply ne ... rien.",
          },
        ],
      },
      {
        prompt:
          "Choose the sentence that forms complex negations cleanly (“In this quiet museum, we didn’t hear anyone and we don’t want to leave anymore”):",
        options: [
          {
            text: "Dans ce musée tranquille, nous n’avons pas entendu personne et nous ne voulons plus partir.",
            correct: false,
            explanation:
              "Drop pas when using personne: nous n’avons entendu personne.",
          },
          {
            text: "Dans ce musée tranquille, nous n’avons entendu personne et nous ne voulons plus partir.",
            correct: true,
            explanation:
              "Correct! Both ne ... personne and ne ... plus replace pas cleanly.",
          },
          {
            text: "Dans ce musée tranquille, nous n’avons entendu personne et nous ne voulons pas plus partir.",
            correct: false,
            explanation:
              "“No longer” is ne ... plus without pas.",
          },
        ],
      },
    ],
  },

  "defi27-cloze-1": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Conjugate finir in the imparfait (nous) for a repeated past habit",
        before: "Chaque été, nous",
        baseVerb: "finir",
        after: "nos lectures sur la terrasse avant le dîner.",
        acceptedAnswers: ["finissions"],
        answerDisplay: "finissions",
        explanation:
          "From nous finissons, drop -ons → stem finiss-, then add the nous imparfait ending -ions → finissions.",
      },
      {
        cue: "Conjugate choisir in the imparfait (vous) for a repeated past habit",
        before: "Autrefois, vous",
        baseVerb: "choisir",
        after: "toujours des pièces de théâtre classiques.",
        acceptedAnswers: ["choisissiez"],
        answerDisplay: "choisissiez",
        explanation:
          "Regular -ir verbs keep -iss- throughout the imparfait: stem choisiss- + -iez → choisissiez.",
      },
    ],
  },

  "defi27-produce-1": {
    exerciseType: "produce",
    variants: [
      {
        cue: "Before, I used to buy paper newspapers every morning, but now I don’t read them anymore.",
        patternHint: "Pattern: Avant, je [imparfait], mais maintenant je ne [verbe] plus ...",
        placeholder: "Write your own French sentence...",
        sampleAnswer: "Avant, j’achetais des journaux papier chaque matin, mais maintenant je ne lis plus la presse papier.",
        requiredKeywords: ["plus", "jamais", "rien", "personne", "que ", "qu’", "qu'"],
        explanation:
          "Contrast a past habit in the imparfait (j’achetais) with a current change using ne ... plus.",
      },
      {
        cue: "Before, we often went to the cinema on Fridays, but now we only watch documentaries at home.",
        patternHint: "Pattern: Avant, nous [imparfait], mais maintenant nous ne [verbe] que ...",
        placeholder: "Write your own French sentence...",
        sampleAnswer: "Avant, nous allions souvent au cinéma le vendredi, mais maintenant nous ne regardons que des documentaires à la maison.",
        requiredKeywords: ["plus", "jamais", "rien", "personne", "que ", "qu’", "qu'"],
        explanation:
          "Pair imparfait (nous allions) with restriction ne ... que (nous ne regardons que) to show how habits changed.",
      },
    ],
  },

  "defi27-cloze-2": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Insert the time preposition expressing the total time needed to finish an action (in two weeks)",
        before: "L’artiste a peint cette grande toile",
        baseVerb: "durée pour accomplir",
        after: "deux semaines.",
        acceptedAnswers: ["en"],
        answerDisplay: "en",
        explanation:
          "Use en + duration to state how long it took to complete a finished task (peindre une toile en deux semaines).",
      },
      {
        cue: "Insert the time preposition expressing the total time needed to finish an action (in barely an hour)",
        before: "Nous avons traversé toute la galerie",
        baseVerb: "durée pour accomplir",
        after: "une heure à peine.",
        acceptedAnswers: ["en"],
        answerDisplay: "en",
        explanation:
          "en + duration expresses the total time required to accomplish an action from start to finish.",
      },
    ],
  },

  "defi27-nuance-2": {
    exerciseType: "nuance",
    variants: [
      {
        prompt:
          "Choose the sentence using dès, jusqu’à, and ne... aucun(e) accurately (“The museum welcomes visitors from 10 a.m. until 6 p.m., and there is not a single paid ticket on Sunday”):",
        options: [
          {
            text: "Le musée accueille le public dès dix heures jusqu’à dix-huit heures, et il n’y a pas aucun billet payant le dimanche.",
            correct: false,
            explanation:
              "Never combine pas with aucun: aucun replaces pas completely.",
          },
          {
            text: "Le musée accueille le public dès dix heures jusqu’à dix-huit heures, et il n’y a aucun billet payant le dimanche.",
            correct: true,
            explanation:
              "Correct! dès marks the opening time, jusqu’à marks the closing time, and aucun takes singular billet without pas.",
          },
          {
            text: "Le musée accueille le public en dix heures jusqu’à dix-huit heures, et il n’y a aucuns billets payants le dimanche.",
            correct: false,
            explanation:
              "Use dès (starting at) for opening hours, not en, and keep aucun + noun singular.",
          },
        ],
      },
      {
        prompt:
          "Choose the sentence using dès, jusqu’à, and ne... aucun(e) accurately (“The exhibition is open from 8 a.m. until 8 p.m., and we had not a single difficulty at the entrance”):",
        options: [
          {
            text: "L’exposition est accessible en huit heures jusqu’à vingt heures, et nous n’avons rencontré aucune difficulté à l’entrée.",
            correct: false,
            explanation:
              "Use dès (starting from) rather than en before an opening hour.",
          },
          {
            text: "L’exposition est accessible dès huit heures jusqu’à vingt heures, et nous n’avons pas rencontré aucune difficulté à l’entrée.",
            correct: false,
            explanation:
              "Remove pas before aucune: ne ... aucune already expresses complete negation.",
          },
          {
            text: "L’exposition est accessible dès huit heures jusqu’à vingt heures, et nous n’avons rencontré aucune difficulté à l’entrée.",
            correct: true,
            explanation:
              "Correct! dès ... jusqu’à frames the hours cleanly, and feminine singular aucune agrees with difficulté without pas.",
          },
        ],
      },
    ],
  },

  "defi27-transform-2": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Rewrite using the restriction ne... que (only) and the total negation ne... aucun (not a single)",
        sourceSentence: "Elle écoute seulement de la musique classique et elle n’a pas manqué de concerts.",
        placeholder: "Type the rewritten French sentence...",
        sampleAnswer: "Elle n’écoute que de la musique classique et elle n’a manqué aucun concert.",
        requiredKeywords: ["n’écoute que", "n'écoute que", "aucun concert"],
        explanation:
          "Replace seulement with ne ... que around écoute, and replace pas de concerts with singular aucun concert.",
      },
      {
        cue: "Rewrite using the restriction ne... que (only) and the total negation ne... aucune (not a single)",
        sourceSentence: "Nous regardons seulement des films indépendants et nous n’avons pas acheté de places en ligne.",
        placeholder: "Type the rewritten French sentence...",
        sampleAnswer: "Nous ne regardons que des films indépendants et nous n’avons acheté aucune place en ligne.",
        requiredKeywords: ["ne regardons que", "aucune place"],
        explanation:
          "Use ne regardons que for “only” and feminine singular aucune place (without pas) for “not a single ticket”.",
      },
    ],
  },

  "defi27-produce-2": {
    exerciseType: "produce",
    variants: [
      {
        cue: "Across from the theater stands a cozy bookstore open from 10 a.m. until 7 p.m.",
        patternHint: "Pattern: En face du [lieu] se trouve [lieu], ouvert(e) dès ... jusqu’à ...",
        placeholder: "Write your own French sentence...",
        sampleAnswer: "En face du théâtre se trouve une librairie chaleureuse ouverte dès dix heures jusqu’à dix-neuf heures.",
        requiredKeywords: ["dès", "jusqu’à", "jusqu'à"],
        explanation:
          "Combine a spatial phrase (en face du théâtre) with dès ... jusqu’à for opening hours.",
      },
      {
        cue: "At the back of the courtyard there is a small café open from 8 a.m. until 6 p.m.",
        patternHint: "Pattern: Au fond de [lieu], il y a [lieu], ouvert(e) dès ... jusqu’à ...",
        placeholder: "Write your own French sentence...",
        sampleAnswer: "Au fond de la cour, il y a un petit café ouvert dès huit heures jusqu’à dix-huit heures.",
        requiredKeywords: ["dès", "jusqu’à", "jusqu'à"],
        explanation:
          "Pair spatial orientation (au fond de la cour) with time boundaries dès and jusqu’à.",
      },
    ],
  },

  // ── Défi 2 Unit 8 ──────────────────────────────────────────────────────────
  "defi28-nuance-1": {
    exerciseType: "nuance",
    variants: [
      {
        prompt:
          "Someone asks “Tu rêves encore de ce voyage au Japon ?” Pick the natural reply (“Yes, I dream about it often and I think about it every day”):",
        options: [
          {
            text: "Oui, j’en rêve souvent et j’y pense tous les jours.",
            correct: true,
            explanation:
              "Correct! rêver DE + thing takes en (j’en rêve), while penser À + thing takes y (j’y pense).",
          },
          {
            text: "Oui, j’y rêve souvent et j’en pense tous les jours.",
            correct: false,
            explanation:
              "Both pronouns are reversed: rêver DE requires en, and penser À requires y.",
          },
          {
            text: "Oui, j’en rêve souvent et j’en pense tous les jours.",
            correct: false,
            explanation:
              "j’en rêve is correct, but penser À quelque chose requires y → j’y pense.",
          },
        ],
      },
      {
        prompt:
          "Someone asks “Tu t’intéresses à cette région ?” Pick the natural reply (“Yes, I am very interested in it and I often talk about it with my friends”):",
        options: [
          {
            text: "Oui, je m’en intéresse beaucoup et j’y parle souvent avec mes amis.",
            correct: false,
            explanation:
              "The pronouns are swapped: s’intéresser À takes y, while parler DE takes en.",
          },
          {
            text: "Oui, je m’y intéresse beaucoup et j’en parle souvent avec mes amis.",
            correct: true,
            explanation:
              "Correct! s’intéresser À → y (je m’y intéresse), and parler DE → en (j’en parle).",
          },
          {
            text: "Oui, je m’y intéresse beaucoup et j’y parle souvent avec mes amis.",
            correct: false,
            explanation:
              "parler DE quelque chose requires en (j’en parle), not y.",
          },
        ],
      },
    ],
  },

  "defi28-transform-1": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Combine these two simultaneous actions using the gérondif (en + participe présent of écouter)",
        sourceSentence: "Elle écoute un podcast et elle prépare sa valise pour le départ.",
        placeholder: "Type the rewritten French sentence...",
        sampleAnswer: "Elle prépare sa valise pour le départ en écoutant un podcast.",
        requiredKeywords: ["en écoutant"],
        explanation:
          "Form the gérondif from nous écoutons → drop -ons → add -ant with en: en écoutant.",
      },
      {
        cue: "Combine these two simultaneous actions using the gérondif (en + participe présent of prendre)",
        sourceSentence: "Nous prenons des photos et nous visitons le vieux port.",
        placeholder: "Type the rewritten French sentence...",
        sampleAnswer: "Nous visitons le vieux port en prenant des photos.",
        requiredKeywords: ["en prenant"],
        explanation:
          "Take the nous present stem of prendre (nous prenons → pren-) and add -ant with en: en prenant.",
      },
    ],
  },

  "defi28-produce-1": {
    exerciseType: "produce",
    variants: [
      {
        cue: "Brittany? We went there in August and drove slowly along the coast.",
        patternHint: "Pattern: [Lieu] ? Nous y sommes allés ... et nous avons conduit [adverbe en -ment] ...",
        placeholder: "Write your own French sentence...",
        sampleAnswer: "La Bretagne ? Nous y sommes allés en août et nous avons conduit lentement le long de la côte.",
        requiredKeywords: ["ment"],
        explanation:
          "Use y to avoid repeating the destination and form lentement from feminine lente + -ment.",
      },
      {
        cue: "Lisbon? I spent four days there and I easily explored the old town on foot.",
        patternHint: "Pattern: [Lieu] ? J’y ai passé ... et j’ai [adverbe en -ment] exploré ...",
        placeholder: "Write your own French sentence...",
        sampleAnswer: "Lisbonne ? J’y ai passé quatre jours et j’ai facilement exploré la vieille ville à pied.",
        requiredKeywords: ["ment"],
        explanation:
          "Adjectives ending in a vowel like facile add -ment directly: facile → facilement.",
      },
    ],
  },

  "defi28-cloze-2": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Form the -ment adverb from the adjective courant (fluently)",
        before: "Après deux ans à Montréal, il parle français",
        baseVerb: "courant → adverbe",
        after: "avec ses collègues.",
        acceptedAnswers: ["couramment"],
        answerDisplay: "couramment",
        explanation:
          "Adjectives ending in -ant form their adverb in -amment: courant → couramment.",
      },
      {
        cue: "Form the -ment adverb from the adjective patient (patiently)",
        before: "Nous avons attendu le bateau",
        baseVerb: "patient → adverbe",
        after: "sur le petit quai.",
        acceptedAnswers: ["patiemment"],
        answerDisplay: "patiemment",
        explanation:
          "Adjectives ending in -ent form their adverb in -emment: patient → patiemment.",
      },
    ],
  },

  "defi28-nuance-2": {
    exerciseType: "nuance",
    variants: [
      {
        prompt:
          "Choose the travel narrative that alternates imparfait and passé composé accurately (“The sea was very calm when a pod of dolphins appeared near the boat”):",
        options: [
          {
            text: "La mer était très calme quand un groupe de dauphins est apparu près du bateau.",
            correct: true,
            explanation:
              "Correct! Imparfait describes the ongoing scene (était calme), and passé composé marks the sudden event (est apparu).",
          },
          {
            text: "La mer a été très calme quand un groupe de dauphins apparaissait près du bateau.",
            correct: false,
            explanation:
              "The two tenses are swapped: background scenery takes imparfait (était), and the sudden appearance takes passé composé (est apparu).",
          },
          {
            text: "La mer était très calme quand un groupe de dauphins apparaissait près du bateau.",
            correct: false,
            explanation:
              "Using imparfait for both turns the dolphins’ appearance into a repeated habit instead of a single memorable event.",
          },
        ],
      },
      {
        prompt:
          "Choose the travel narrative that alternates imparfait and passé composé accurately (“We were walking peacefully in the forest when it started to rain”):",
        options: [
          {
            text: "Nous avons marché tranquillement dans la forêt quand il commençait à pleuvoir.",
            correct: false,
            explanation:
              "The ongoing action in progress takes imparfait (nous marchions), and the interrupting event takes passé composé (il a commencé).",
          },
          {
            text: "Nous marchions tranquillement dans la forêt quand il commençait à pleuvoir.",
            correct: false,
            explanation:
              "Use passé composé (il a commencé) for the sudden change in weather that interrupts the walk.",
          },
          {
            text: "Nous marchions tranquillement dans la forêt quand il a commencé à pleuvoir.",
            correct: true,
            explanation:
              "Correct! Imparfait sets the ongoing walk (nous marchions), while passé composé marks the sudden rain (il a commencé).",
          },
        ],
      },
    ],
  },
};
