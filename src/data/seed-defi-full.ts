import type { StudyItem } from "@/types/nook";

type FrVocabTuple = [
  unitId: string,
  slug: string,
  word: string,
  reading: string,
  meaning: string,
  exampleSentence: string,
  exampleEnglish: string,
  askHint?: string,
];

/**
 * Comprehensive Défi 1, Défi 2, and Défi 3 (U1–U7) vocabulary covering EVERY unit
 * with rich active-frontier depth on Défi 3 U5, U6, and U7.
 */
const DEFI_VOCAB_ENTRIES: FrVocabTuple[] = [
  // Défi 3 U7 (Locked next unit — Planète pas nette)
  ["defi-3-7", "rechauffement", "le réchauffement climatique", "n.m. · environnement", "global warming", "Le réchauffement climatique modifie les saisons partout dans le monde.", "Global warming is changing the seasons all over the world.", ""],
  ["defi-3-7", "gaspillage", "le gaspillage alimentaire", "n.m. · écologie", "food waste", "On peut réduire le gaspillage alimentaire en planifiant ses repas.", "We can reduce food waste by planning meals.", "Verb: gaspiller (to waste)."],
  ["defi-3-7", "trier", "trier les déchets", "verbe · 1er gr.", "to sort waste / recycle", "Chez nous, on trie les déchets tous les jours.", "At home, we sort our waste every day.", ""],
  ["defi-3-7", "durable", "le développement durable", "n.m. · société", "sustainable development", "De plus en plus d’entreprises investissent dans le développement durable.", "More and more companies invest in sustainable development.", ""],
  ["defi-3-7", "empreinte", "l’empreinte carbone", "n.f. · écologie", "carbon footprint", "Prendre le train plutôt que l’avion diminue notre empreinte carbone.", "Taking the train instead of flying reduces our carbon footprint.", ""],

  // Défi 3 U6 (Sprint — À consommer avec modération)
  ["defi-3-6", "journalisme-lent", "le journalisme lent", "n.m. · médias", "slow journalism", "Le journalisme lent privilégie l’enquête approfondie à la vitesse.", "Slow journalism favors in-depth reporting over speed.", ""],
  ["defi-3-6", "fiable", "une source fiable", "adj. · médias", "a reliable source", "Avant de partager un article, il vaut mieux vérifier si la source est fiable.", "Before sharing an article, it’s better to check if the source is reliable.", ""],
  ["defi-3-6", "rumeur", "une rumeur / une infox", "n.f. · médias", "a rumor / fake news", "Les infox circulent souvent plus vite que les faits vérifiés.", "Fake news often spreads faster than verified facts.", "Infox is the official French term for fake news."],
  ["defi-3-6", "abonnement", "un abonnement", "n.m. · consommation", "a subscription", "J’ai pris un abonnement à un hebdomadaire indépendant.", "I took out a subscription to an independent weekly.", "Verb: s’abonner à."],
  ["defi-3-6", "quotidien-news", "un quotidien / un hebdomadaire", "n.m. · presse", "a daily newspaper / a weekly", "Il lit un quotidien le matin en prenant son café.", "He reads a daily paper in the morning over coffee.", ""],
  ["defi-3-6", "consommer", "consommer avec modération", "verbe · 1er gr.", "to consume in moderation", "Les écrans comme les actualités sont à consommer avec modération.", "Screens as well as news should be consumed in moderation.", ""],
  ["defi-3-6", "detox", "une détox numérique", "n.f. · société", "a digital detox", "Faire une détox numérique le week-end aide à mieux dormir.", "Doing a digital detox on weekends helps you sleep better.", ""],

  // Défi 3 U5 (Sprint — Tous connectés !)
  ["defi-3-5", "reseaux", "les réseaux sociaux", "n.m.pl. · numérique", "social media / social networks", "Bien que les réseaux sociaux rapprochent les gens, ils prennent beaucoup de temps.", "Although social media brings people closer, it takes a lot of time.", ""],
  ["defi-3-5", "dependance", "une dépendance", "n.f. · santé", "an addiction, dependency", "L’usage excessif du portable peut créer une vraie dépendance.", "Excessive phone use can create a real dependency.", ""],
  ["defi-3-5", "vie-privee", "la vie privée", "n.f. · droits", "privacy, private life", "Il faut des règles strictes pour protéger la vie privée des citoyens.", "Strict rules are needed to protect citizens’ privacy.", "Avoid anglicism ‘privacité’ — always use la vie privée!"],
  ["defi-3-5", "se-deconnecter", "se déconnecter", "verbe pronominal", "to disconnect, unplug", "J’essaie de me déconnecter une heure avant d’aller me coucher.", "I try to unplug an hour before going to sleep.", ""],
  ["defi-3-5", "se-passer", "se passer de", "verbe pronominal", "to do without", "Même si c’est difficile, on peut se passer d’Internet pendant deux jours.", "Even though it’s hard, you can do without the Internet for two days.", "Always followed by de."],
  ["defi-3-5", "afin-que", "afin que / pour que", "conj. + subjonctif", "so that, in order that", "On crée des règles afin que chacun soit protégé.", "Rules are created so that everyone is protected.", "Triggers subjonctif when subjects differ; use afin de / pour + inf. when same subject."],

  // Défi 3 U4 (Maintenance — Bêtes de scène)
  ["defi-3-4", "spectacle", "le spectacle vivant", "n.m. · culture", "live performance (theater, dance, circus)", "Rien ne remplace l’émotion d’un spectacle vivant.", "Nothing replaces the emotion of a live performance.", ""],
  ["defi-3-4", "mise-en-scene", "la mise en scène", "n.f. · théâtre/cinéma", "staging, direction", "C’est une pièce dont la mise en scène est vraiment originale.", "It’s a play whose staging is truly original.", ""],
  ["defi-3-4", "emouvant", "émouvant(e) / bouleversant(e)", "adj. · critique", "moving / deeply touching", "Le film raconte une histoire très émouvante.", "The film tells a very moving story.", ""],

  // Défi 3 U3 (Maintenance — Les mots venus d’ailleurs)
  ["defi-3-3", "langue-maternelle", "la langue maternelle", "n.f. · langues", "mother tongue, native language", "Les nouvelles technologies peuvent aider à préserver les langues minoritaires.", "New technologies can help preserve minority languages.", ""],
  ["defi-3-3", "en-voie", "en voie de disparition", "locution adj.", "endangered, on the verge of disappearing", "Plusieurs langues régionales sont aujourd’hui en voie de disparition.", "Several regional languages are endangered today.", ""],
  ["defi-3-3", "se-passionner", "se passionner pour", "verbe pronominal", "to become passionate about", "Je me passionne pour les langues et les cultures étrangères.", "I’m passionate about foreign languages and cultures.", "Compare: être passionné(e) PAR quelque chose."],

  // Défi 3 U2 (Maintenance — Traditions et contes)
  ["defi-3-2", "conte", "un conte de fées", "n.m. · littérature", "a fairy tale", "Les contes de fées se transmettent de génération en génération.", "Fairy tales are passed down from generation to generation.", ""],
  ["defi-3-2", "transmettre", "transmettre", "verbe · 3e gr.", "to pass on, transmit", "Il espère que ses enfants transmettront ces recettes familiales.", "He hopes his children will pass on these family recipes.", "Past participle: transmis."],
  ["defi-3-2", "veille", "la veille / le lendemain", "n.f. / n.m. · temps", "the day before / the next day", "La veille du départ, nous avons préparé nos valises ; le lendemain, nous sommes partis tôt.", "The day before departure we packed; the next day we left early.", "Two days later = le surlendemain."],

  // Défi 3 U1 (Maintenance — Avant / Après)
  ["defi-3-1", "se-rappeler", "se rappeler / se souvenir de", "verbes pronominaux", "to remember", "Je me rappelle très bien mon enfance, et je me souviens de cette odeur.", "I remember my childhood very well, and I remember that scent.", "se rappeler takes NO ‘de’ (direct object); se souvenir ALWAYS takes ‘de’."],
  ["defi-3-1", "sinstaller", "s’installer", "verbe pronominal", "to settle down, move in", "Après ses études, elle s’est installée dans une nouvelle ville.", "After her studies, she settled in a new city.", ""],
  ["defi-3-1", "nostalgie", "éprouver de la nostalgie", "locution verbale", "to feel nostalgia", "Cette vieille photo me fait éprouver une douce nostalgie.", "This old photo makes me feel gentle nostalgia.", ""],

  // Défi 2 U1–U8 (Zero Empty Units)
  ["defi-2-8", "paysage", "un paysage à couper le souffle", "n.m. · voyage", "a breathtaking landscape", "En voyageant dans les montagnes, nous avons vu des paysages magnifiques.", "While traveling in the mountains, we saw magnificent landscapes.", ""],
  ["defi-2-7", "oeuvre", "une œuvre d’art", "n.f. · culture", "a work of art", "Ce musée expose des œuvres du monde entier.", "This museum exhibits works from all over the world.", ""],
  ["defi-2-6", "equilibre", "une alimentation équilibrée", "n.f. · santé", "a balanced diet", "Pour rester en forme, il faudrait manger plus équilibré et bien dormir.", "To stay in shape, one should eat more balanced meals and sleep well.", ""],
  ["defi-2-5", "entretien", "un entretien d’embauche", "n.m. · travail", "a job interview", "Demain, je passerai un entretien d’embauche pour un poste qui m’intéresse.", "Tomorrow I’ll have a job interview for a role that interests me.", ""],
  ["defi-2-4", "demenager", "déménager", "verbe · 1er gr.", "to move house", "L’année dernière, nous avons déménagé dans un quartier plus calme.", "Last year we moved to a quieter neighborhood.", ""],
  ["defi-2-3", "quartier", "un quartier animé / calme", "n.m. · logement", "a lively / quiet neighborhood", "Mon nouveau quartier est plus calme que l’ancien.", "My new neighborhood is quieter than the old one.", ""],
  ["defi-2-2", "se-confier", "se confier à quelqu’un", "verbe pronominal", "to confide in someone", "C’est une amie fidèle : je peux me confier à elle sans hésiter.", "She’s a loyal friend: I can confide in her without hesitation.", ""],
  ["defi-2-1", "en-ligne", "faire des achats en ligne", "locution verbale", "to shop online", "Beaucoup de gens font des achats en ligne pour gagner du temps.", "Many people shop online to save time.", ""],

  // Défi 1 U1–U8 (Zero Empty Units)
  ["defi-1-8", "plat", "un plat fait maison", "n.m. · cuisine", "a homemade dish", "Le dimanche, j’aime préparer un bon plat fait maison.", "On Sundays I like cooking a good homemade dish.", ""],
  ["defi-1-7", "essayer", "essayer un vêtement", "verbe · 1er gr.", "to try on an item of clothing", "Est-ce que je peux essayer cette veste en taille M ?", "May I try on this jacket in size M?", ""],
  ["defi-1-6", "enfance", "un souvenir d’enfance", "n.m. · biographie", "a childhood memory", "J’ai gardé un très beau souvenir d’enfance de nos vacances à la mer.", "I kept a lovely childhood memory of our seaside holidays.", ""],
  ["defi-1-5", "prevu", "avoir envie de", "locution verbale", "to feel like (doing something)", "Ce week-end, j’ai envie d’aller au cinéma avec des amis.", "This weekend I feel like going to the movies with friends.", ""],
  ["defi-1-3", "tout-droit", "aller tout droit / tourner à gauche", "expressions · ville", "to go straight / turn left", "Allez tout droit, puis tournez à gauche après la boulangerie.", "Go straight ahead, then turn left after the bakery.", ""],
  ["defi-1-2", "temps-libre", "pendant mon temps libre", "expression · loisirs", "in my free time", "Pendant mon temps libre, j’apprends le japonais et le français.", "In my free time, I learn Japanese and French.", ""],
  ["defi-1-1", "enchanté", "enchanté(e) de faire votre connaissance", "expression · politesse", "pleased to meet you", "Bonjour, je suis enchantée de faire votre connaissance.", "Hello, I’m pleased to meet you.", ""],
];

export const DEFI_FULL_VOCAB_ITEMS: StudyItem[] = DEFI_VOCAB_ENTRIES.map(
  ([unitId, slug, word, reading, meaning, exampleSentence, exampleEnglish, askHint]) => ({
    id: `${unitId}-v-${slug}`,
    unitId,
    language: "FR",
    exerciseType: "vocab",
    isQuickEligible: true,
    sourceRef: unitId.replace("defi-", "Défi ").replace("-", " U"),
    payload: {
      word,
      reading,
      meaning,
      contextSentence: exampleSentence,
      exampleSentence,
      exampleEnglish,
      ...(askHint ? { askHint } : {}),
    },
  })
);

/**
 * Extra grammar + v2 French Speaking drills (gated by `Can speak`).
 */
export const DEFI_EXTRA_AND_SPEAK_ITEMS: StudyItem[] = [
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
];
