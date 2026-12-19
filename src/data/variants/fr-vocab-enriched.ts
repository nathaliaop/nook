import type { ExerciseVariantsRegistry } from "@/lib/exercise-variants";

/**
 * Same-unit vocabulary-enriched Transform & Produce variants for Défi 2 and Défi 3
 * cards whose original prompts lacked vocabulary from their own unit.
 * Prepended as the first rotating variant so learners actively recall each unit's
 * lexical items alongside its target grammar structure.
 */
export const FR_VOCAB_ENRICHED_VARIANTS: ExerciseVariantsRegistry = {
  "defi21-transform-1": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Rewrite from “nous” to “je” (Défi 2 U1 faire le tri / donnerie)",
        sourceSentence: "Nous faisons le tri chaque printemps et nous préférons tout apporter à une donnerie.",
        placeholder: "Je fais le tri chaque printemps…",
        sampleAnswer: "Je fais le tri chaque printemps et je préfère tout apporter à une donnerie.",
        requiredKeywords: ["fais le tri", "préfère", "donnerie"],
        explanation: "Present-tense stem-changing préférer (je préfère) with U1 faire le tri and une donnerie.",
      },
    ],
  },
  "defi21-produce-1": {
    exerciseType: "produce",
    variants: [
      {
        cue: "To save money, I sort through my things and get rid of what I no longer use.",
        patternHint: "Pattern: Pour [infinitif], je [présent] et je me [verbe pronominal]…",
        placeholder: "Pour faire des économies, je…",
        sampleAnswer: "Pour faire des économies, je fais le tri et je me débarrasse de ce que je n’utilise plus.",
        requiredKeywords: ["économies", "tri", "débarrasse"],
        explanation: "Active production recycling U1 faire des économies, faire le tri, and se débarrasser de.",
      },
    ],
  },
  "defi22-transform-1": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Replace the repeated nouns with the right COD and COI pronouns (Défi 2 U2 antidouleur)",
        sourceSentence: "Je prends cet antidouleur le soir et j’explique au médecin mes symptômes.",
        placeholder: "Je le prends le soir et…",
        sampleAnswer: "Je le prends le soir et je lui explique mes symptômes.",
        requiredKeywords: ["le prends", "lui explique"],
        explanation: "COD le replaces cet antidouleur, and COI lui replaces au médecin.",
      },
    ],
  },
  "defi22-produce-1": {
    exerciseType: "produce",
    variants: [
      {
        cue: "I have a cold, yet I don’t take sleeping pills because I find them too expensive.",
        patternHint: "Pattern: Je suis [adj], pourtant je ne prends pas de… car je les trouve…",
        placeholder: "Je suis enrhumé(e), pourtant…",
        sampleAnswer: "Je suis enrhumé, pourtant je ne prends pas de somnifères parce que je les trouve trop coûteux.",
        requiredKeywords: ["enrhumé", "pourtant", "somnifères", "coûteux"],
        explanation: "Recycles U2 être enrhumé, pourtant, un somnifère, and coûteux with COD les.",
      },
    ],
  },
  "defi22-transform-2": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Rewrite this medical question using formal subject-verb inversion (drop est-ce que, Défi 2 U2 être enrhumé)",
        sourceSentence: "Depuis quand est-ce que vous êtes enrhumé ?",
        placeholder: "Depuis quand êtes-vous…",
        sampleAnswer: "Depuis quand êtes-vous enrhumé ?",
        requiredKeywords: ["êtes-vous", "enrhumé"],
        explanation: "Formal inversion êtes-vous with U2 être enrhumé.",
      },
    ],
  },
  "defi23-transform-1": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Combine into one comparison using “plus … que” (Défi 2 U3 copieux / bol)",
        sourceSentence: "Ce bol de soupe au panais est copieux. L’entrée est légère.",
        placeholder: "Ce bol de soupe au panais est plus…",
        sampleAnswer: "Ce bol de soupe au panais est plus copieux que l’entrée.",
        requiredKeywords: ["bol", "panais", "plus copieux que"],
        explanation: "Comparative plus + adj + que recycling U3 un bol, le panais, and copieux.",
      },
    ],
  },
  "defi23-produce-1": {
    exerciseType: "produce",
    variants: [
      {
        cue: "These shrimp fritters are heartier than the cod dish, and they are the best specialty in the market.",
        patternHint: "Pattern: … sont plus [adj] que …, et c’est la meilleure…",
        placeholder: "Ces beignets de crevettes sont…",
        sampleAnswer: "Ces beignets de crevettes sont plus copieux que le plat de morue, et c’est la meilleure spécialité du marché.",
        requiredKeywords: ["beignets", "crevettes", "plus copieux", "morue"],
        explanation: "Comparative + superlative with U3 un beignet, une crevette, copieux, and la morue.",
      },
    ],
  },
  "defi23-transform-2": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Replace “des beignets de crevettes” with the pronoun en and add “de plus en plus”",
        sourceSentence: "Je prépare souvent des beignets de crevettes avec de l’ail.",
        placeholder: "J’en prépare de plus en plus…",
        sampleAnswer: "J’en prépare de plus en plus souvent avec de l’ail.",
        requiredKeywords: ["en prépare", "de plus en plus", "ail"],
        explanation: "Pronoun en replaces partitive des beignets de crevettes, keeping U3 l’ail.",
      },
    ],
  },
  "defi23-produce-2": {
    exerciseType: "produce",
    variants: [
      {
        cue: "I find this bowl of garlic and shrimp soup quite hearty and truly delicious.",
        patternHint: "Pattern: Je trouve que ce bol de … est assez [adj] et vraiment [adj].",
        placeholder: "Je trouve que ce bol de…",
        sampleAnswer: "Je trouve que ce bol de soupe à l’ail et aux crevettes est assez copieux et vraiment délicieux.",
        requiredKeywords: ["bol", "ail", "crevettes", "copieux"],
        explanation: "Expressing culinary opinions with U3 un bol, l’ail, une crevette, and copieux.",
      },
    ],
  },
  "defi24-transform-1": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Rewrite starting with “Voici la séance de sport que…” (watch past participle agreement, Défi 2 U4 séance)",
        sourceSentence: "J’ai suivi cette séance de sport hier matin.",
        placeholder: "Voici la séance de sport que j’ai…",
        sampleAnswer: "Voici la séance de sport que j’ai suivie hier matin.",
        requiredKeywords: ["séance", "que j’ai suivie"],
        explanation: "Preceding feminine COD (la séance) triggers agreement on suivie.",
      },
    ],
  },
  "defi24-produce-1": {
    exerciseType: "produce",
    variants: [
      {
        cue: "On Sunday, we went swimming in the sea and felt all the benefits of staying active.",
        patternHint: "Pattern: Dimanche, nous nous sommes [p.p.] et nous avons [p.p.]…",
        placeholder: "Dimanche, nous nous sommes baignés…",
        sampleAnswer: "Dimanche, nous nous sommes baignés dans la mer et nous avons ressenti tous les bienfaits de bouger.",
        requiredKeywords: ["baignés", "bienfaits", "bouger"],
        explanation: "Passé composé reflexive agreement (se baigner) recycling U4 un bienfait and bouger.",
      },
    ],
  },
  "defi25-transform-1": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Combine with “où” and shift the second verb into the futur simple (Défi 2 U5 formation en alternance)",
        sourceSentence: "Voici l’entreprise. Je vais suivre une formation en alternance dans cette entreprise.",
        placeholder: "Voici l’entreprise où je…",
        sampleAnswer: "Voici l’entreprise où je suivrai une formation en alternance.",
        requiredKeywords: ["où", "suivrai", "alternance"],
        explanation: "Relative pronoun où + futur simple (je suivrai) with U5 une formation en alternance.",
      },
    ],
  },
  "defi25-produce-2": {
    exerciseType: "produce",
    variants: [
      {
        cue: "I hope to pass the bac without a makeup exam. When I earn my living, I will plan my future calmly.",
        patternHint: "Pattern: J’espère [infinitif]. Quand je [futur simple], je [futur simple].",
        placeholder: "J’espère réussir le bac sans…",
        sampleAnswer: "J’espère réussir le bac sans rattrapage. Quand je gagnerai ma vie, je préparerai mon avenir sereinement.",
        requiredKeywords: ["bac", "rattrapage", "gagnerai", "avenir"],
        explanation: "Double futur simple after quand recycling U5 le bac, le rattrapage, gagner sa vie, and l’avenir.",
      },
    ],
  },
  "defi26-transform-2": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Turn this workplace question into reported speech starting with “Le chef me demande…” (Défi 2 U6 télétravail / débordé)",
        sourceSentence: "Le chef dit : « Est-ce que tu es débordé malgré le télétravail ? »",
        placeholder: "Le chef me demande si…",
        sampleAnswer: "Le chef me demande si je suis débordé malgré le télétravail.",
        requiredKeywords: ["demande si", "débordé", "télétravail"],
        explanation: "Present reported yes/no question (demande si) with U6 débordé and le télétravail.",
      },
    ],
  },
  "defi27-produce-1": {
    exerciseType: "produce",
    variants: [
      {
        cue: "Before, I had no idea about paintings, but now I often visit performance halls and admire works of art.",
        patternHint: "Pattern: Avant, je [imparfait], mais maintenant je [présent]…",
        placeholder: "Avant, je n’avais aucune idée…",
        sampleAnswer: "Avant, je n’avais aucune idée des tableaux, mais maintenant je visite souvent des salles de spectacles et j’admire des œuvres d’art.",
        requiredKeywords: ["aucune idée", "tableaux", "salles de spectacles", "œuvres d’art"],
        explanation: "Imparfait vs présent contrast recycling U7 aucune idée, un tableau, une salle de spectacles, and une œuvre d’art.",
      },
    ],
  },
  "defi28-transform-2": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Replace the repeated place and de-phrase with the pronouns y and en (Défi 2 U8 hébergement / carnet de voyage)",
        sourceSentence: "Je suis restée dans cet hébergement et j’ai écrit un récit de cet hébergement dans mon carnet de voyage.",
        placeholder: "J’y suis restée et j’en ai…",
        sampleAnswer: "J’y suis restée et j’en ai écrit un récit dans mon carnet de voyage.",
        requiredKeywords: ["y suis restée", "en ai écrit", "récit", "carnet de voyage"],
        explanation: "Pronouns y (place) and en (de + noun) paired with U8 un récit and un carnet de voyage.",
      },
    ],
  },
  "defi31-transform-1": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Combine into a past narrative using imparfait for the scene and passé composé for the interruption (Défi 3 U1 mal du pays / garder le lien)",
        sourceSentence: "J’avais le mal du pays à l’étranger. Un ancien ami m’a écrit pour garder le lien.",
        placeholder: "J’avais le mal du pays à l’étranger quand…",
        sampleAnswer: "J’avais le mal du pays à l’étranger quand un ancien ami m’a écrit pour garder le lien.",
        requiredKeywords: ["mal du pays", "quand", "garder le lien"],
        explanation: "Imparfait background + passé composé event recycling Défi 3 U1 avoir le mal du pays and garder le lien.",
      },
    ],
  },
  "defi31-produce-1": {
    exerciseType: "produce",
    variants: [
      {
        cue: "Before, I felt homesick in my old job, but last year I changed companies and truly thrived.",
        patternHint: "Pattern: Avant, je + [imparfait], mais l’an dernier j’ai / je me suis + [passé composé]",
        placeholder: "Avant, j’avais le mal du pays…",
        sampleAnswer: "Avant, j’avais le mal du pays dans mon ancien boulot, mais l’an dernier j’ai changé d’entreprise et je me suis vraiment épanouie.",
        requiredKeywords: ["mal du pays", "boulot", "épanoui"],
        explanation: "Imparfait vs passé composé with Défi 3 U1 avoir le mal du pays, un boulot, and s’épanouir.",
      },
    ],
  },
  "defi32-transform-1": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Put the spotlight on “les passants” using ce sont … qui (Défi 3 U2 passant / tenue)",
        sourceSentence: "Les passants remarquent toujours cette tenue traditionnelle.",
        placeholder: "Ce sont les passants qui…",
        sampleAnswer: "Ce sont les passants qui remarquent toujours cette tenue traditionnelle.",
        requiredKeywords: ["Ce sont les passants qui", "tenue"],
        explanation: "Cleft subject focus Ce sont … qui recycling Défi 3 U2 un passant and une tenue.",
      },
    ],
  },
  "defi32-transform-2": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Put the spotlight on « cette pratique d’élevage qui fait débat » using c’est … que (Défi 3 U2 élevage / faire débat)",
        sourceSentence: "Les journalistes critiquent cette pratique d’élevage qui fait débat.",
        placeholder: "C’est cette pratique d’élevage qui fait débat que…",
        sampleAnswer: "C’est cette pratique d’élevage qui fait débat que les journalistes critiquent.",
        requiredKeywords: ["C’est cette pratique d’élevage", "fait débat", "que"],
        explanation: "Cleft direct-object focus C’est … que with Défi 3 U2 un élevage and faire débat.",
      },
    ],
  },
  "defi32-produce-2": {
    exerciseType: "produce",
    variants: [
      {
        cue: "As for me, I have trouble understanding why this outfit is controversial, and I feel a bit awkward about it.",
        patternHint: "Pattern: Moi, j’ai du mal à [infinitif]…",
        placeholder: "Moi, j’ai du mal à comprendre…",
        sampleAnswer: "Moi, j’ai du mal à comprendre pourquoi cette tenue fait débat, et je me sens un peu gênée.",
        requiredKeywords: ["Moi", "du mal à", "tenue", "fait débat", "gêné"],
        explanation: "Stressed pronoun Moi with Défi 3 U2 avoir du mal à, une tenue, faire débat, and gêné.",
      },
    ],
  },
  "defi33-produce-1": {
    exerciseType: "produce",
    variants: [
      {
        cue: "If I weren’t passionate about this river, I would know nothing about the gathering they are hosting.",
        patternHint: "Pattern: Si je + [imparfait], je + [conditionnel présent]",
        placeholder: "Si je ne me passionnais pas…",
        sampleAnswer: "Si je ne me passionnais pas pour ce fleuve, je ne connaîtrais rien au rassemblement qu’ils accueillent.",
        requiredKeywords: ["passionnais", "fleuve", "rassemblement", "accueillent"],
        explanation: "Present unreal hypothesis (si + imparfait → conditionnel) with Défi 3 U3 se passionner pour, un fleuve, un rassemblement, and accueillir.",
      },
    ],
  },
  "defi33-transform-1": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Combine these two sentences using a compound relative pronoun (Défi 3 U3 rassemblement / tract)",
        sourceSentence: "C’est un rassemblement citoyen. Nous avons distribué des tracts pour ce rassemblement.",
        placeholder: "C’est un rassemblement citoyen pour…",
        sampleAnswer: "C’est un rassemblement citoyen pour lequel nous avons distribué des tracts.",
        requiredKeywords: ["rassemblement", "pour lequel", "tracts"],
        explanation: "Compound relative pour lequel (masculine singular) with Défi 3 U3 un rassemblement and un tract.",
      },
    ],
  },
  "notes-fr-transform-si-passe": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Rewrite as a past unreal hypothesis (Défi 3 U3 faute d’orthographe / tract)",
        sourceSentence: "Il n’a pas relu le tract, donc il n’a pas corrigé cette faute d’orthographe.",
        placeholder: "S’il avait relu le tract, …",
        sampleAnswer: "S’il avait relu le tract, il aurait corrigé cette faute d’orthographe.",
        requiredKeywords: ["avait relu", "tract", "aurait corrigé", "faute d’orthographe"],
        explanation: "Si + plus-que-parfait → conditionnel passé recycling Défi 3 U3 un tract and une faute d’orthographe.",
      },
    ],
  },
  "defi34-transform-2": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Make this review sentence more concise by replacing « qui se produit » with a participe présent (Défi 3 U4 se produire / incontournable)",
        sourceSentence: "C’est un groupe incontournable qui se produit à deux pas de la gare.",
        placeholder: "C’est un groupe incontournable se…",
        sampleAnswer: "C’est un groupe incontournable se produisant à deux pas de la gare.",
        requiredKeywords: ["incontournable", "se produisant", "à deux pas"],
        explanation: "Participe présent se produisant replaces qui se produit, recycling Défi 3 U4 incontournable, se produire, and à deux pas de.",
      },
    ],
  },
  "defi35-produce-subjpasse": {
    exerciseType: "produce",
    variants: [
      {
        cue: "It surprises me that he managed to get by so easily without being in the red.",
        patternHint: "Pattern: Ça me surprend qu’il + [subjonctif passé]…",
        placeholder: "Ça me surprend qu’il se soit…",
        sampleAnswer: "Ça me surprend qu’il se soit débrouillé si facilement sans être dans le rouge.",
        requiredKeywords: ["surprend", "soit débrouillé", "dans le rouge"],
        explanation: "Subjonctif passé of reflexive se débrouiller paired with Défi 3 U5 être dans le rouge.",
      },
    ],
  },
  "defi36-transform-passive": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Put the spotlight on the hoax using the passive voice (Défi 3 U6 canular / fiable)",
        sourceSentence: "Un média fiable a démenti ce canular qui faisait la une.",
        placeholder: "Ce canular qui faisait la une a été…",
        sampleAnswer: "Ce canular qui faisait la une a été démenti par un média fiable.",
        requiredKeywords: ["canular", "a été démenti", "fiable"],
        explanation: "Passive voice (a été + p.p. + par) recycling Défi 3 U6 un canular, faire la une, and fiable.",
      },
    ],
  },
  "defi36-conj-pouvoir-discours": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Report this in past reported speech (Défi 3 U6 se faire piéger / lire en diagonale)",
        sourceSentence: "La journaliste avertit : « On peut vite se faire piéger si on lit en diagonale. »",
        placeholder: "La journaliste a averti qu’on…",
        sampleAnswer: "La journaliste a averti qu’on pouvait vite se faire piéger si on lisait en diagonale.",
        requiredKeywords: ["pouvait", "se faire piéger", "lisait en diagonale"],
        explanation: "Backshift présent → imparfait (pouvait, lisait) with Défi 3 U6 se faire piéger and lire en diagonale.",
      },
    ],
  },
  "defi36-produce-1": {
    exerciseType: "produce",
    variants: [
      {
        cue: "My friend explained to me that she never skim-reads local news items because she doesn’t want to get tricked by a hoax.",
        patternHint: "Pattern: Mon amie m’a expliqué qu’elle + [imparfait]…",
        placeholder: "Mon amie m’a expliqué qu’elle ne lisait…",
        sampleAnswer: "Mon amie m’a expliqué qu’elle ne lisait jamais les faits divers en diagonale parce qu’elle ne voulait pas se faire piéger par un canular.",
        requiredKeywords: ["faits divers", "en diagonale", "se faire piéger", "canular"],
        explanation: "Past reported speech with Défi 3 U6 les faits divers, lire en diagonale, se faire piéger, and un canular.",
      },
    ],
  },
  "defi36-transform-1": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Report this in past reported speech (Défi 3 U6 malbouffe / faire la une)",
        sourceSentence: "Le rédacteur annonce : « Notre enquête sur la malbouffe fera la une demain. »",
        placeholder: "Le rédacteur a annoncé que…",
        sampleAnswer: "Le rédacteur a annoncé que leur enquête sur la malbouffe ferait la une le lendemain.",
        requiredKeywords: ["malbouffe", "ferait la une", "lendemain"],
        explanation: "Futur simple → conditionnel présent (ferait) + demain → le lendemain, with Défi 3 U6 la malbouffe and faire la une.",
      },
    ],
  },
  "defi36-transform-3": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Report this advice in past reported speech (Défi 3 U6 fiable)",
        sourceSentence: "Le professeur conseille aux étudiants : « Vérifiez toujours si la source est fiable ! »",
        placeholder: "Le professeur a conseillé aux étudiants de…",
        sampleAnswer: "Le professeur a conseillé aux étudiants de toujours vérifier si la source était fiable.",
        requiredKeywords: ["conseillé", "de", "vérifier", "était fiable"],
        explanation: "Imperative → de + infinitive + backshift est → était with Défi 3 U6 fiable.",
      },
    ],
  },
  "defi36-transform-4": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Report this question in past reported speech (Défi 3 U6 coup de pouce)",
        sourceSentence: "Un bénévole demande : « Est-ce que l’association a besoin d’un coup de pouce ce week-end ? »",
        placeholder: "Un bénévole a demandé si…",
        sampleAnswer: "Un bénévole a demandé si l’association avait besoin d’un coup de pouce ce week-end-là.",
        requiredKeywords: ["demandé si", "avait besoin", "coup de pouce"],
        explanation: "Yes/no reported question (si + imparfait) recycling Défi 3 U6 un coup de pouce.",
      },
    ],
  },
  "defi36-transform-5": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Report this in past reported speech (Défi 3 U6 canular)",
        sourceSentence: "Le site explique : « Nous allons publier un article pour dénoncer ce canular. »",
        placeholder: "Le site a expliqué qu’il…",
        sampleAnswer: "Le site a expliqué qu’il allait publier un article pour dénoncer ce canular.",
        requiredKeywords: ["allait publier", "canular"],
        explanation: "Futur proche → allait + infinitive with Défi 3 U6 un canular.",
      },
    ],
  },
  "defi36-transform-6": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Report this question in past reported speech using « vouloir savoir » (Défi 3 U6 faits divers)",
        sourceSentence: "Les lecteurs veulent savoir : « Qu’est-ce que le journal a publié dans les faits divers hier ? »",
        placeholder: "Les lecteurs ont voulu savoir ce que…",
        sampleAnswer: "Les lecteurs ont voulu savoir ce que le journal avait publié dans les faits divers la veille.",
        requiredKeywords: ["ce que", "avait publié", "faits divers", "veille"],
        explanation: "Qu’est-ce que → ce que, passé composé → plus-que-parfait, hier → la veille, with Défi 3 U6 les faits divers.",
      },
    ],
  },
  "defi36-produce-2": {
    exerciseType: "produce",
    variants: [
      {
        cue: "This reliable guide was given a helping hand by local journalists and is read by thousands of people.",
        patternHint: "Pattern: [Sujet] + [être conjugué] + [participe passé accordé] + par…",
        placeholder: "Ce guide fiable a été soutenu…",
        sampleAnswer: "Ce guide fiable a été soutenu par des journalistes locaux qui lui ont donné un coup de pouce, et il est lu par des milliers de personnes.",
        requiredKeywords: ["fiable", "a été", "coup de pouce", "est lu par"],
        explanation: "Passive voice recycling Défi 3 U6 fiable and un coup de pouce.",
      },
    ],
  },
  "defi37-transform-1": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Rewrite using grâce à + noun (positive cause) instead of parce que (Défi 3 U7 déchet)",
        sourceSentence: "Les plages sont plus propres parce qu’on a réduit les déchets plastiques.",
        placeholder: "Les plages sont plus propres grâce à…",
        sampleAnswer: "Les plages sont plus propres grâce à la réduction des déchets plastiques.",
        requiredKeywords: ["grâce à", "déchets"],
        explanation: "Grâce à + noun for positive cause recycling Défi 3 U7 le déchet.",
      },
    ],
  },
  "defi37-transform-2": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Rewrite using faute de + noun instead of parce qu’il n’y avait pas (Défi 3 U7 sécheresse)",
        sourceSentence: "Les récoltes ont souffert de la sécheresse parce qu’il n’y avait pas assez de pluie.",
        placeholder: "Les récoltes ont souffert de la sécheresse faute de…",
        sampleAnswer: "Les récoltes ont souffert de la sécheresse faute de pluie.",
        requiredKeywords: ["sécheresse", "faute de"],
        explanation: "Faute de + bare noun (“for lack of”) with Défi 3 U7 la sécheresse.",
      },
    ],
  },
  "defi38-transform-1": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Turn this affirmative opinion into a negative one, switching from indicatif to subjonctif (Défi 3 U8 contraignant / écart)",
        sourceSentence: "Je pense que cette loi est trop contraignante pour réduire l’écart salarial.",
        placeholder: "Je ne pense pas que cette loi…",
        sampleAnswer: "Je ne pense pas que cette loi soit trop contraignante pour réduire l’écart salarial.",
        requiredKeywords: ["ne pense pas que", "soit", "contraignante", "écart"],
        explanation: "Negative opinion triggers subjonctif (soit) with Défi 3 U8 contraignant and un écart.",
      },
    ],
  },
  "defi38-transform-participe-compose": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Rewrite formally using the participe présent composé for a prior cause (Défi 3 U8 chômage / acquis)",
        sourceSentence: "Comme ils ont défendu leurs acquis pendant la hausse du chômage, ils ont obtenu un accord.",
        placeholder: "Ayant défendu leurs acquis…",
        sampleAnswer: "Ayant défendu leurs acquis pendant la hausse du chômage, ils ont obtenu un accord.",
        requiredKeywords: ["Ayant défendu", "acquis", "chômage"],
        explanation: "Participe présent composé (Ayant + p.p.) recycling Défi 3 U8 un acquis and le chômage.",
      },
    ],
  },
  "defi38-transform-2": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Rewrite the cause clause using the participe présent composé (Défi 3 U8 ras-le-bol / ne rien lâcher)",
        sourceSentence: "Comme elle a exprimé son ras-le-bol sans rien lâcher, elle a enfin été écoutée par la direction.",
        placeholder: "Ayant exprimé son ras-le-bol…",
        sampleAnswer: "Ayant exprimé son ras-le-bol sans rien lâcher, elle a enfin été écoutée par la direction.",
        requiredKeywords: ["Ayant exprimé", "ras-le-bol", "lâcher"],
        explanation: "Participe présent composé with Défi 3 U8 le ras-le-bol and ne rien lâcher.",
      },
    ],
  },
  "defi38-produce-2": {
    exerciseType: "produce",
    variants: [
      {
        cue: "According to this report, many employees would be wary of binding rules and would fear unemployment.",
        patternHint: "Pattern: Selon ce rapport, … + [conditionnel présent]",
        placeholder: "Selon ce rapport, beaucoup de salariés…",
        sampleAnswer: "Selon ce rapport, beaucoup de salariés se méfieraient des règles contraignantes et craindraient le chômage.",
        requiredKeywords: ["Selon", "méfieraient", "contraignantes", "chômage"],
        explanation: "Journalistic conditionnel présent recycling Défi 3 U8 se méfier de, contraignant, and le chômage.",
      },
    ],
  },
  "defi39-transform-hypothese-passe": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Turn these past facts into an imaginary past hypothesis (Défi 3 U9 chantier / emboîter le pas)",
        sourceSentence: "La mairie n’a pas lancé ce chantier, donc les villes voisines n’ont pas emboîté le pas.",
        placeholder: "Si la mairie avait lancé ce chantier, …",
        sampleAnswer: "Si la mairie avait lancé ce chantier, les villes voisines auraient emboîté le pas.",
        requiredKeywords: ["avait lancé", "chantier", "auraient emboîté le pas"],
        explanation: "Si + plus-que-parfait → conditionnel passé with Défi 3 U9 un chantier and emboîter le pas.",
      },
    ],
  },
  "defi39-produce-necessite": {
    exerciseType: "produce",
    variants: [
      {
        cue: "It is essential that everyone share chores like clearing the table and ironing.",
        patternHint: "Pattern: Il est essentiel / primordial que + [sujet] + [subjonctif]",
        placeholder: "Il est essentiel que tout le monde…",
        sampleAnswer: "Il est essentiel que tout le monde partage les tâches comme débarrasser la table et le repassage.",
        requiredKeywords: ["essentiel que", "débarrasser la table", "repassage"],
        explanation: "Necessity + subjonctif recycling Défi 3 U9 débarrasser la table and le repassage.",
      },
    ],
  },
  "defi39-produce-1": {
    exerciseType: "produce",
    variants: [
      {
        cue: "Admittedly, that remark seems harmless, but it is out of the question to accept inappropriate comments.",
        patternHint: "Pattern: Certes, …, mais il est hors de question de…",
        placeholder: "Certes, cette remarque semble anodine…",
        sampleAnswer: "Certes, cette remarque semble anodine, mais il est hors de question d’accepter des propos déplacés.",
        requiredKeywords: ["Certes", "anodine", "hors de question", "déplacés"],
        explanation: "Concession Certes… mais with Défi 3 U9 anodin, hors de question, and déplacé.",
      },
    ],
  },
  "defi39-transform-2": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Rewrite as an unrealized past hypothesis using si + plus-que-parfait and conditionnel passé (Défi 3 U9 déplacé)",
        sourceSentence: "Il n’a pas fait ce commentaire déplacé, donc personne n’a quitté la réunion.",
        placeholder: "S’il avait fait ce commentaire déplacé, …",
        sampleAnswer: "S’il avait fait ce commentaire déplacé, quelqu’un aurait quitté la réunion.",
        requiredKeywords: ["avait fait", "déplacé", "aurait quitté"],
        explanation: "Past unreal hypothesis with Défi 3 U9 déplacé.",
      },
    ],
  },
  "defi39-produce-2": {
    exerciseType: "produce",
    variants: [
      {
        cue: "It is indispensable that other companies follow suit and launch this major project without delay.",
        patternHint: "Pattern: Il est indispensable que + [sujet] + [subjonctif présent]",
        placeholder: "Il est indispensable que d’autres entreprises…",
        sampleAnswer: "Il est indispensable que d’autres entreprises emboîtent le pas et lancent ce chantier sans tarder.",
        requiredKeywords: ["indispensable que", "emboîtent le pas", "chantier"],
        explanation: "Subjonctif présent after il est indispensable que with Défi 3 U9 emboîter le pas and un chantier.",
      },
    ],
  },
  "defi36-nuance-5": {
    exerciseType: "nuance",
    variants: [
      {
        prompt: "You want to say « I have to go to city hall to renew my passport » (the building/office, not the person). Which sentence is right?",
        options: [
          {
            text: "Je dois passer à la mairie pour renouveler mon passeport.",
            correct: true,
            explanation: "Correct! La mairie is city hall / the town hall office where you handle administrative paperwork.",
          },
          {
            text: "Je dois passer au maire pour renouveler mon passeport.",
            correct: false,
            explanation: "Le maire is the mayor (the person), not the municipal building.",
          },
          {
            text: "Je dois passer à la maire pour renouveler mon passeport.",
            correct: false,
            explanation: "La maire is the female mayor (the person), whereas city hall is la mairie.",
          },
        ],
      },
      {
        prompt: "You want to say « The mayor replied to journalists about the hoax » (referring to the person). Which sentence is right?",
        options: [
          {
            text: "Le maire a répondu aux journalistes au sujet de ce canular.",
            correct: true,
            explanation: "Correct! Le maire (or la maire) refers to the mayor as an individual.",
          },
          {
            text: "Le mairie a répondu aux journalistes au sujet de ce canular.",
            correct: false,
            explanation: "Mairie is feminine (la mairie) and means city hall, not the mayor.",
          },
          {
            text: "La mairie a serré la main aux journalistes au sujet de ce canular.",
            correct: false,
            explanation: "La mairie is the institution/building, not the person who shakes hands.",
          },
        ],
      },
    ],
  },
};
