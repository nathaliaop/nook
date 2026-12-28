import type { ExerciseVariantsRegistry } from "@/lib/exercise-variants";

/**
 * Rotating Cloze variants (4 variants per card = 56 variants; 70 total drills
 * with primaries) for the French ↔ Brazilian Portuguese gender-flip pack.
 * Every sentence is spoiler-free so the learner actively recalls French gender
 * in realistic agreement frames.
 */
export const FR_GENDER_TRAP_VARIANTS: ExerciseVariantsRegistry = {
  // 1. -age (PT -agem f. → FR m.)
  "defi11-gender-age-masc": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Choose the right article for message (opposite gender from Portuguese “uma mensagem”)",
        before: "J’ai reçu",
        baseVerb: "un / une",
        after: "message de ma sœur ce matin.",
        acceptedAnswers: ["un"],
        answerDisplay: "un",
        explanation:
          "Un message is masculine in French (unlike Portuguese “uma mensagem”), following the -age masculine pattern.",
      },
      {
        cue: "Choose the right article for paysage (opposite gender from Portuguese “uma paisagem”)",
        before: "Depuis le train, on voit",
        baseVerb: "un / une",
        after: "paysage magnifique.",
        acceptedAnswers: ["un"],
        answerDisplay: "un",
        explanation:
          "Un paysage is masculine in French (unlike Portuguese “uma paisagem”).",
      },
      {
        cue: "Choose the right definite article for garage (opposite gender from Portuguese “a garagem”)",
        before: "Ils garent la voiture dans",
        baseVerb: "le / la",
        after: "garage.",
        acceptedAnswers: ["le"],
        answerDisplay: "le",
        explanation:
          "Le garage is masculine in French (unlike Portuguese “a garagem”).",
      },
      {
        cue: "Choose the right article for tatouage (opposite gender from Portuguese “uma tatuagem”)",
        before: "L’artiste a",
        baseVerb: "un / une",
        after: "tatouage sur le bras.",
        acceptedAnswers: ["un"],
        answerDisplay: "un",
        explanation:
          "Un tatouage is masculine in French (unlike Portuguese “uma tatuagem”).",
      },
    ],
  },

  // 2. -eur abstract nouns (PT -or m. → FR f.)
  "defi13-gender-eur-fem": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Choose the right definite article for chaleur (opposite gender from Portuguese “o calor”)",
        before: "En été,",
        baseVerb: "le / la",
        after: "chaleur est parfois insupportable à Lyon.",
        acceptedAnswers: ["la"],
        answerDisplay: "la",
        explanation:
          "La chaleur is feminine in French (unlike Portuguese “o calor”). Abstract -eur nouns are feminine in French.",
      },
      {
        cue: "Complete with article + bon matching odeur (opposite gender from Portuguese “um cheiro / um odor”)",
        before: "Il y a",
        baseVerb: "un / une + bon",
        after: "odeur de pain chaud dans la rue.",
        acceptedAnswers: ["une bonne"],
        answerDisplay: "une bonne",
        explanation:
          "Une odeur is feminine in French (unlike Portuguese “um cheiro / um odor”), and l’odeur hides its gender.",
      },
      {
        cue: "Complete with article + grand matching valeur (opposite gender from Portuguese “um valor”)",
        before: "Ce vieux livre a",
        baseVerb: "un / une + grand",
        after: "valeur pour ma famille.",
        acceptedAnswers: ["une grande"],
        answerDisplay: "une grande",
        explanation:
          "Une valeur is feminine in French (unlike Portuguese “um valor”).",
      },
      {
        cue: "Complete with article + grand matching peur (opposite gender from Portuguese “um medo”)",
        before: "Enfant, j’avais",
        baseVerb: "un / une + grand",
        after: "peur du noir.",
        acceptedAnswers: ["une grande"],
        answerDisplay: "une grande",
        explanation:
          "Une peur is feminine in French (unlike Portuguese “um medo”): avoir une grande peur, sans aucune peur.",
      },
    ],
  },

  // 3. Home & everyday flips
  "defi14-gender-home-everyday": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Choose the right article for chambre (opposite gender from Portuguese “um quarto”)",
        before: "L’appartement a",
        baseVerb: "un / une",
        after: "chambre calme côté jardin.",
        acceptedAnswers: ["une"],
        answerDisplay: "une",
        explanation:
          "Une chambre is feminine in French (unlike Portuguese “um quarto”).",
      },
      {
        cue: "Choose the right article for fauteuil (opposite gender from Portuguese “uma poltrona”)",
        before: "Il s’assoit toujours dans",
        baseVerb: "un / une",
        after: "fauteuil près de la fenêtre.",
        acceptedAnswers: ["un"],
        answerDisplay: "un",
        explanation:
          "Un fauteuil is masculine in French (unlike Portuguese “uma poltrona”).",
      },
      {
        cue: "Choose the right article for horloge (opposite gender from Portuguese “um relógio de parede”)",
        before: "Au mur du salon, il y a",
        baseVerb: "un / une",
        after: "horloge en bois.",
        acceptedAnswers: ["une"],
        answerDisplay: "une",
        explanation:
          "Une horloge is feminine in French (unlike Portuguese “um relógio”), and silent h means l’horloge hides the gender.",
      },
      {
        cue: "Choose the right article for couteau (opposite gender from Portuguese “uma faca”)",
        before: "Peux-tu me passer",
        baseVerb: "un / une",
        after: "couteau pour couper le pain ?",
        acceptedAnswers: ["un"],
        answerDisplay: "un",
        explanation:
          "Un couteau is masculine in French (unlike Portuguese “uma faca”); nouns ending in -eau are almost always masculine (except l’eau and la peau).",
      },
    ],
  },

  // 4. Nature & outdoors cognates
  "defi16-gender-nature-cognates": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Choose the right article for pont (opposite gender from Portuguese “uma ponte”)",
        before: "Ils traversent",
        baseVerb: "un / une",
        after: "pont en pierre pour rejoindre le village.",
        acceptedAnswers: ["un"],
        answerDisplay: "un",
        explanation:
          "Un pont is masculine in French (unlike Portuguese “uma ponte”).",
      },
      {
        cue: "Complete with article + grand matching arbre (opposite gender from Portuguese “uma árvore”)",
        before: "Nous pique-niquons sous",
        baseVerb: "un / une + grand",
        after: "arbre dans le parc.",
        acceptedAnswers: ["un grand"],
        answerDisplay: "un grand",
        explanation:
          "Un arbre is masculine in French (unlike Portuguese “uma árvore”), even though l’arbre hides the gender.",
      },
      {
        cue: "Choose the right article for planète (opposite gender from Portuguese “um planeta”)",
        before: "Mars est",
        baseVerb: "un / une",
        after: "planète rouge facile à repérer dans le ciel.",
        acceptedAnswers: ["une"],
        answerDisplay: "une",
        explanation:
          "Une planète is feminine in French (unlike Portuguese “um planeta”).",
      },
      {
        cue: "Choose the right definite article for printemps (opposite gender from Portuguese “a primavera”)",
        before: "En Europe,",
        baseVerb: "le / la",
        after: "printemps commence en mars.",
        acceptedAnswers: ["le"],
        answerDisplay: "le",
        explanation:
          "Le printemps is masculine in French (unlike Portuguese “a primavera”), which is why we say au printemps.",
      },
    ],
  },

  // 5. Demonstratives ce / cet / cette
  "defi17-gender-demonstratives": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Choose the demonstrative (ce / cet / cette) for adresse (opposite gender from Portuguese “esse endereço”)",
        before: "Connais-tu",
        baseVerb: "ce / cet / cette",
        after: "adresse près de la gare ?",
        acceptedAnswers: ["cette"],
        answerDisplay: "cette",
        explanation:
          "Une adresse is feminine in French (unlike Portuguese “um endereço”), so use cette adresse (never *cet adresse).",
      },
      {
        cue: "Choose the demonstrative (ce / cet / cette) for arbre (opposite gender from Portuguese “essa árvore”)",
        before: "Regarde",
        baseVerb: "ce / cet / cette",
        after: "arbre centenaire au milieu de la place.",
        acceptedAnswers: ["cet"],
        answerDisplay: "cet",
        explanation:
          "Un arbre is masculine in French (unlike Portuguese “uma árvore”) and starts with a vowel, so ce becomes cet arbre.",
      },
      {
        cue: "Choose the demonstrative (ce / cet / cette) for chaussure (opposite gender from Portuguese “esse sapato”)",
        before: "J’ai oublié",
        baseVerb: "ce / cet / cette",
        after: "chaussure chez mes parents.",
        acceptedAnswers: ["cette"],
        answerDisplay: "cette",
        explanation:
          "Une chaussure is feminine in French (unlike Portuguese “um sapato”), so use cette chaussure.",
      },
      {
        cue: "Choose the demonstrative (ce / cet / cette) for vélo (opposite gender from Portuguese “essa bicicleta”)",
        before: "J’utilise",
        baseVerb: "ce / cet / cette",
        after: "vélo tous les jours pour aller au travail.",
        acceptedAnswers: ["ce"],
        answerDisplay: "ce",
        explanation:
          "Un vélo is masculine in French (unlike Portuguese “uma bicicleta”), so use ce vélo.",
      },
    ],
  },

  // 6. Food & kitchen flips
  "defi18-gender-food-partitives": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Choose the right article for glace (opposite gender from Portuguese “um sorvete”)",
        before: "Après le dîner, j’ai pris",
        baseVerb: "un / une",
        after: "glace à la vanille.",
        acceptedAnswers: ["une"],
        answerDisplay: "une",
        explanation:
          "Une glace is feminine in French (unlike Portuguese “um sorvete”).",
      },
      {
        cue: "Choose the right article for tomate (opposite gender from Portuguese “um tomate”)",
        before: "Elle coupe",
        baseVerb: "un / une",
        after: "tomate rouge pour la salade.",
        acceptedAnswers: ["une"],
        answerDisplay: "une",
        explanation:
          "Une tomate is feminine in French (unlike Portuguese “um tomate”).",
      },
      {
        cue: "Choose the right article for fraise (opposite gender from Portuguese “um morango”)",
        before: "Ce gâteau est décoré avec",
        baseVerb: "un / une",
        after: "fraise du jardin.",
        acceptedAnswers: ["une"],
        answerDisplay: "une",
        explanation:
          "Une fraise is feminine in French (unlike Portuguese “um morango”).",
      },
      {
        cue: "Choose the right article for fruit (opposite gender from Portuguese “uma fruta”)",
        before: "La pastèque est",
        baseVerb: "un / une",
        after: "fruit très populaire en été.",
        acceptedAnswers: ["un"],
        answerDisplay: "un",
        explanation:
          "Un fruit is masculine in French (unlike Portuguese “uma fruta”).",
      },
    ],
  },

  // 7. Demonstrative pronouns celui / celle
  "defi21-gender-celui-celle": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Choose celui or celle referring back to magazines (opposite gender from Portuguese “a revista”)",
        before: "J’aime bien les magazines d’histoire, surtout",
        baseVerb: "celui / celle",
        after: "du mois dernier.",
        acceptedAnswers: ["celui"],
        answerDisplay: "celui",
        explanation:
          "Un magazine is masculine in French (unlike Portuguese “uma revista”), so “the one from last month” is celui du mois dernier.",
      },
      {
        cue: "Choose celui or celle referring back to vidéos (opposite gender from Portuguese “o vídeo”)",
        before: "Parmi tes vidéos de voyage,",
        baseVerb: "celui / celle",
        after: "sur Lisbonne est vraiment drôle.",
        acceptedAnswers: ["celle"],
        answerDisplay: "celle",
        explanation:
          "Une vidéo is feminine in French (unlike Portuguese “um vídeo”), so use celle sur Lisbonne.",
      },
      {
        cue: "Choose celui or celle referring back to ponts (opposite gender from Portuguese “a ponte”)",
        before: "Il y a deux ponts ici, mais",
        baseVerb: "celui / celle",
        after: "du centre-ville est plus calme.",
        acceptedAnswers: ["celui"],
        answerDisplay: "celui",
        explanation:
          "Un pont is masculine in French (unlike Portuguese “uma ponte”), so use celui du centre-ville.",
      },
      {
        cue: "Choose celui or celle referring back to banques (opposite gender from Portuguese “o banco”)",
        before: "Parmi ces deux banques, je choisis",
        baseVerb: "celui / celle",
        after: "qui n’a pas de frais.",
        acceptedAnswers: ["celle"],
        answerDisplay: "celle",
        explanation:
          "Une banque is feminine in French (unlike Portuguese “um banco”), so use celle qui n’a pas de frais.",
      },
    ],
  },

  // 8. Body & health + quel / quelle
  "defi22-gender-body-quel": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Choose the interrogative (quel / quelle) for épaule (opposite gender from Portuguese “o ombro”)",
        before: "Dis-moi",
        baseVerb: "quel / quelle",
        after: "épaule te fait mal après le tennis.",
        acceptedAnswers: ["quelle"],
        answerDisplay: "quelle",
        explanation:
          "Une épaule is feminine in French (unlike Portuguese “o ombro”), even though l’épaule hides the gender.",
      },
      {
        cue: "Choose the right article for ongle (opposite gender from Portuguese “uma unha”)",
        before: "Je me suis cassé",
        baseVerb: "un / une",
        after: "ongle en ouvrant la boîte.",
        acceptedAnswers: ["un"],
        answerDisplay: "un",
        explanation:
          "Un ongle is masculine in French (unlike Portuguese “uma unha”).",
      },
      {
        cue: "Choose the right definite article for cheville (opposite gender from Portuguese “o tornozelo”)",
        before: "Il s’est tordu",
        baseVerb: "le / la",
        after: "cheville en descendant l’escalier.",
        acceptedAnswers: ["la"],
        answerDisplay: "la",
        explanation:
          "La cheville is feminine in French (unlike Portuguese “o tornozelo”).",
      },
      {
        cue: "Choose the right definite article for lèvre (opposite gender from Portuguese “o lábio”)",
        before: "Elle s’est mordu",
        baseVerb: "le / la",
        after: "lèvre en mangeant trop vite.",
        acceptedAnswers: ["la"],
        answerDisplay: "la",
        explanation:
          "La lèvre is feminine in French (unlike Portuguese “o lábio”).",
      },
    ],
  },

  // 9. Interrogative pronoun lequel / laquelle
  "defi23-gender-lequel-laquelle": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Choose lequel or laquelle referring back to desserts (opposite gender from Portuguese “a sobremesa”)",
        before: "Il y a deux desserts sur la carte ;",
        baseVerb: "lequel / laquelle",
        after: "vas-tu choisir ?",
        acceptedAnswers: ["lequel"],
        answerDisplay: "lequel",
        explanation:
          "Un dessert is masculine in French (unlike Portuguese “uma sobremesa”), so “which one?” is lequel.",
      },
      {
        cue: "Choose lequel or laquelle referring back to glaces (opposite gender from Portuguese “o sorvete”)",
        before: "Tu as goûté plusieurs glaces ;",
        baseVerb: "lequel / laquelle",
        after: "te plaît le plus ?",
        acceptedAnswers: ["laquelle"],
        answerDisplay: "laquelle",
        explanation:
          "Une glace is feminine in French (unlike Portuguese “um sorvete”), so use laquelle.",
      },
      {
        cue: "Choose lequel or laquelle referring back to voitures (opposite gender from Portuguese “o carro”)",
        before: "Nous avons vu trois voitures d’occasion ;",
        baseVerb: "lequel / laquelle",
        after: "consomme le moins ?",
        acceptedAnswers: ["laquelle"],
        answerDisplay: "laquelle",
        explanation:
          "Une voiture is feminine in French (unlike Portuguese “um carro”), so use laquelle.",
      },
      {
        cue: "Choose lequel or laquelle referring back to voyages (opposite gender from Portuguese “a viagem”)",
        before: "Tu hésites entre deux voyages cet été ;",
        baseVerb: "lequel / laquelle",
        after: "te tente le plus ?",
        acceptedAnswers: ["lequel"],
        answerDisplay: "lequel",
        explanation:
          "Un voyage is masculine in French (unlike Portuguese “uma viagem”), so use lequel.",
      },
    ],
  },

  // 10. Time & abstract everyday flips
  "defi24-gender-time-abstract": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Choose the right definite article for fin (opposite gender from Portuguese “o fim”)",
        before: "À",
        baseVerb: "le / la",
        after: "fin du film, tout le monde a applaudi.",
        acceptedAnswers: ["la"],
        answerDisplay: "la",
        explanation:
          "La fin is feminine in French (unlike Portuguese “o fim”): à la fin, jusqu’à la fin.",
      },
      {
        cue: "Choose the right article for doute (opposite gender from Portuguese “uma dúvida”)",
        before: "J’ai encore",
        baseVerb: "un / une",
        after: "doute sur la date de la réunion.",
        acceptedAnswers: ["un"],
        answerDisplay: "un",
        explanation:
          "Un doute is masculine in French (unlike Portuguese “uma dúvida”): un doute, sans aucun doute.",
      },
      {
        cue: "Complete with article + bon matching choix (opposite gender from Portuguese “uma escolha”)",
        before: "C’était",
        baseVerb: "un / une + bon",
        after: "choix de déménager près du parc.",
        acceptedAnswers: ["un bon"],
        answerDisplay: "un bon",
        explanation:
          "Un choix is masculine in French (unlike Portuguese “uma escolha”): un bon choix, faire le bon choix.",
      },
      {
        cue: "Choose the right article for seconde (opposite gender from Portuguese “um segundo”)",
        before: "Il est arrivé avec",
        baseVerb: "un / une",
        after: "seconde d’avance sur le train.",
        acceptedAnswers: ["une"],
        answerDisplay: "une",
        explanation:
          "Une seconde is feminine in French (unlike Portuguese “um segundo”), just like une minute.",
      },
    ],
  },

  // 11. Negation aucun / aucune
  "defi27-gender-aucun-aucune": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Complete ne... aucun(e) for doute (opposite gender from Portuguese “nenhuma dúvida”)",
        before: "Je n’ai",
        baseVerb: "aucun / aucune",
        after: "doute sur sa sincérité.",
        acceptedAnswers: ["aucun"],
        answerDisplay: "aucun",
        explanation:
          "Un doute is masculine in French (unlike Portuguese “uma dúvida”), so use aucun doute.",
      },
      {
        cue: "Complete ne... aucun(e) for erreur (opposite gender from Portuguese “nenhum erro”)",
        before: "Elle n’a fait",
        baseVerb: "aucun / aucune",
        after: "erreur dans toute la dictée.",
        acceptedAnswers: ["aucune"],
        answerDisplay: "aucune",
        explanation:
          "Une erreur is feminine in French (unlike Portuguese “um erro”), so use aucune erreur.",
      },
      {
        cue: "Complete ne... aucun(e) for limite (opposite gender from Portuguese “nenhum limite”)",
        before: "Cette règle ne connaît",
        baseVerb: "aucun / aucune",
        after: "limite d’âge.",
        acceptedAnswers: ["aucune"],
        answerDisplay: "aucune",
        explanation:
          "Une limite is feminine in French (unlike Portuguese “um limite”), so use aucune limite.",
      },
      {
        cue: "Complete ne... aucun(e) for message (opposite gender from Portuguese “nenhuma mensagem”)",
        before: "Je n’ai reçu",
        baseVerb: "aucun / aucune",
        after: "message depuis lundi.",
        acceptedAnswers: ["aucun"],
        answerDisplay: "aucun",
        explanation:
          "Un message is masculine in French (unlike Portuguese “uma mensagem”), so use aucun message.",
      },
    ],
  },

  // 12. Adjective agreement with flipped nouns
  "defi28-gender-adj-place": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Complete with article + long matching croisière (opposite gender from Portuguese “um cruzeiro”)",
        before: "Ils font",
        baseVerb: "un / une + long",
        after: "croisière en Méditerranée.",
        acceptedAnswers: ["une longue"],
        answerDisplay: "une longue",
        explanation:
          "Une croisière is feminine in French (unlike Portuguese “um cruzeiro”), so long becomes longue: une longue croisière.",
      },
      {
        cue: "Complete with article + gros matching nuage (opposite gender from Portuguese “uma nuvem”)",
        before: "Regarde,",
        baseVerb: "un / une + gros",
        after: "nuage sombre arrive au-dessus de la mer.",
        acceptedAnswers: ["un gros"],
        answerDisplay: "un gros",
        explanation:
          "Un nuage is masculine in French (unlike Portuguese “uma nuvem”) — another -age masculine noun: un gros nuage.",
      },
      {
        cue: "Complete with article + bon matching habitude (opposite gender from Portuguese “um hábito”)",
        before: "Elle a pris",
        baseVerb: "un / une + bon",
        after: "habitude : marcher trente minutes par jour.",
        acceptedAnswers: ["une bonne"],
        answerDisplay: "une bonne",
        explanation:
          "Une habitude is feminine in French (unlike Portuguese “um hábito”), even though l’habitude hides the gender.",
      },
      {
        cue: "Complete with article + grand matching poche (opposite gender from Portuguese “um bolso”)",
        before: "Ce manteau a",
        baseVerb: "un / une + grand",
        after: "poche pour le téléphone.",
        acceptedAnswers: ["une grande"],
        answerDisplay: "une grande",
        explanation:
          "Une poche is feminine in French (unlike Portuguese “um bolso”), so use une grande poche.",
      },
    ],
  },

  // 13. Vowel-initial l’ traps
  "defi31-gender-vowel-l-traps": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Choose the right article for art (careful: l’ hides gender, opposite of Portuguese “uma arte”)",
        before: "La musique est",
        baseVerb: "un / une",
        after: "art qui traverse toutes les frontières.",
        acceptedAnswers: ["un"],
        answerDisplay: "un",
        explanation:
          "Un art is masculine in French (unlike Portuguese “uma arte”): un art majeur, les beaux-arts.",
      },
      {
        cue: "Choose the right article for alarme (careful: l’ hides gender, opposite of Portuguese “um alarme”)",
        before: "Tout à coup,",
        baseVerb: "un / une",
        after: "alarme a retenti dans l’immeuble.",
        acceptedAnswers: ["une"],
        answerDisplay: "une",
        explanation:
          "Une alarme is feminine in French (unlike Portuguese “um alarme”).",
      },
      {
        cue: "Choose the right article for ordre (careful: l’ hides gender, opposite of Portuguese “uma ordem”)",
        before: "Les documents sont rangés dans",
        baseVerb: "un / une",
        after: "ordre logique.",
        acceptedAnswers: ["un"],
        answerDisplay: "un",
        explanation:
          "Un ordre is masculine in French (unlike Portuguese “uma ordem”): un ordre logique, donner un ordre.",
      },
      {
        cue: "Choose the right article for attaque (careful: l’ hides gender, opposite of Portuguese “um ataque”)",
        before: "Le serveur a bloqué",
        baseVerb: "un / une",
        after: "attaque informatique cette nuit.",
        acceptedAnswers: ["une"],
        answerDisplay: "une",
        explanation:
          "Une attaque is feminine in French (unlike Portuguese “um ataque”).",
      },
    ],
  },

  // 14. B1 abstract & everyday noun flips
  "defi33-gender-abstract-b1": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Choose the right article for mensonge (opposite gender from Portuguese “uma mentira”)",
        before: "Elle a tout de suite compris que c’était",
        baseVerb: "un / une",
        after: "mensonge.",
        acceptedAnswers: ["un"],
        answerDisplay: "un",
        explanation:
          "Un mensonge is masculine in French (unlike Portuguese “uma mentira”): un gros mensonge.",
      },
      {
        cue: "Choose the right article for mélange (opposite gender from Portuguese “uma mistura”)",
        before: "Cette recette est",
        baseVerb: "un / une",
        after: "mélange incroyable de sucré et de salé.",
        acceptedAnswers: ["un"],
        answerDisplay: "un",
        explanation:
          "Un mélange is masculine in French (unlike Portuguese “uma mistura”).",
      },
      {
        cue: "Choose the right definite article for panique (opposite gender from Portuguese “o pânico”)",
        before: "Quand la lumière s’est éteinte,",
        baseVerb: "le / la",
        after: "panique a gagné la salle.",
        acceptedAnswers: ["la"],
        answerDisplay: "la",
        explanation:
          "La panique is feminine in French (unlike Portuguese “o pânico”): pas de panique, une panique totale.",
      },
      {
        cue: "Choose the right article for manque (opposite gender from Portuguese “uma falta”)",
        before: "C’est",
        baseVerb: "un / une",
        after: "manque de temps, pas de bonne volonté.",
        acceptedAnswers: ["un"],
        answerDisplay: "un",
        explanation:
          "Un manque is masculine in French (unlike Portuguese “uma falta”): un manque de temps, un manque de sommeil.",
      },
    ],
  },
};
