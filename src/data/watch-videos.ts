import type {
  ReadingComprehensionQuestion,
  ReadingLevelBadge,
} from "@/data/graded-reading-types";
import type { Language } from "@/types/nook";

export interface WatchKeyPhrase {
  term: string;
  meaning: string;
  meaningPt?: string;
}

export interface WatchVideoItem {
  id: string;
  language: Language;
  origin: "curated" | "custom";
  youtubeId: string;
  channel: string;
  durationLabel?: string;
  startSeconds?: number;
  endSeconds?: number;
  levelBadge?: ReadingLevelBadge;
  title: string;
  englishTitle: string;
  portugueseTitle?: string;
  keyPhrases: WatchKeyPhrase[];
  /** Optional read-along transcript or guided Japanese lines shown in the collapsible Read along drawer */
  transcript?: string;
  comprehension?: ReadingComprehensionQuestion[];
  createdAt?: string;
}

/**
 * Curated Watch shelf catalog.
 * Features official "1 jour, 1 question" (@1jour1questionFR) explainers
 * and "TED-Ed" explainers.
 */
export const CURATED_WATCH_VIDEOS: WatchVideoItem[] = [
  {
    id: "fr-1j1q-dormir",
    language: "FR",
    origin: "curated",
    youtubeId: "4yggy1N3jQ8",
    channel: "1 jour, 1 question",
    durationLabel: "1 min 42",
    levelBadge: "Steady (B1)",
    title: "À quoi ça sert de dormir ?",
    englishTitle: "What is sleep for?",
    portugueseTitle: "Para que serve dormir?",
    keyPhrases: [
      {
        term: "le sommeil lent",
        meaning: "slow-wave (deep) sleep",
        meaningPt: "sono lento (profundo)",
      },
      {
        term: "le sommeil paradoxal",
        meaning: "REM sleep",
        meaningPt: "sono REM (paradoxal)",
      },
      {
        term: "évacuer ses déchets",
        meaning: "to clear out waste",
        meaningPt: "eliminar resíduos",
      },
    ],
    comprehension: [
      {
        question: "Que se passe-t-il pendant le sommeil lent ?",
        options: [
          "Le corps produit de nouvelles cellules, consolide la mémoire et grandit.",
          "Les yeux bougent vite sous les paupières et on rêve beaucoup.",
          "Le cerveau cesse complètement de fonctionner jusqu'au matin.",
        ],
        correctIndex: 0,
        explanation:
          "During slow-wave sleep, the skin renews its cells, the body clears out waste, consolidates memory, and produces growth hormones.",
        explanationPt:
          "Durante o sono lento, o corpo renova células, elimina resíduos, consolida a memória e produz hormônios de crescimento.",
      },
      {
        question: "Qu'est-ce qui caractérise le sommeil paradoxal selon la vidéo ?",
        options: [
          "On dort sans rêver après un effort sportif intense.",
          "Le cerveau est presque aussi actif que lorsqu'on est éveillé et on rêve beaucoup.",
          "Le corps grandit plus vite que pendant le sommeil lent.",
        ],
        correctIndex: 1,
        explanation:
          "During REM sleep, the eyes move rapidly under the eyelids, we dream vividly, and the brain stays very active, which supports creativity.",
        explanationPt:
          "No sono paradoxal, os olhos se mexem rápido sob as pálpebras, sonhamos muito e o cérebro fica quase tão ativo quanto acordado, favorecendo a criatividade.",
      },
      {
        question: "Quel avantage général d'un bon sommeil est cité à la fin ?",
        options: [
          "Il permet de moins manger pendant la journée.",
          "Il évite d'avoir besoin de faire du sport.",
          "Il diminue le risque de maladies et aide à mieux apprendre.",
        ],
        correctIndex: 2,
        explanation:
          "Good sleep lowers the risk of illness and helps you learn better, stay in a good mood, and perform better.",
        explanationPt:
          "Um bom sono diminui o risco de doenças e ajuda a aprender melhor, ficar de bom humor e ter melhor desempenho.",
      },
    ],
  },
  {
    id: "fr-1j1q-cerveau",
    language: "FR",
    origin: "curated",
    youtubeId: "8aq5xQsmxRk",
    channel: "1 jour, 1 question",
    durationLabel: "1 min 42",
    levelBadge: "Steady (B1)",
    title: "À quoi sert le cerveau ?",
    englishTitle: "What is the brain for?",
    portugueseTitle: "Para que serve o cérebro?",
    keyPhrases: [
      {
        term: "la moelle épinière",
        meaning: "the spinal cord",
        meaningPt: "a medula espinhal",
      },
      {
        term: "la prise de décision",
        meaning: "decision-making",
        meaningPt: "a tomada de decisão",
      },
      {
        term: "recracher illico",
        meaning: "to spit out immediately",
        meaningPt: "cuspir na hora",
      },
    ],
    comprehension: [
      {
        question: "Comment les informations voyagent-elles du corps jusqu'au cerveau ?",
        options: [
          "Sous forme de signaux électriques qui passent par les nerfs et la moelle épinière.",
          "Uniquement grâce à la circulation du sang dans les poumons.",
          "Par la digestion des aliments avant d'arriver dans la tête.",
        ],
        correctIndex: 0,
        explanation:
          "Electrical signals travel through the nerves like cables, pass through the spinal cord, and reach the brain.",
        explanationPt:
          "Os sinais elétricos circulam pelos nervos como cabos, passam pela medula espinhal e chegam ao cérebro.",
      },
      {
        question: "Dans l'exemple du piment très piquant, combien de temps faut-il pour réagir ?",
        options: [
          "Environ cinq secondes.",
          "Moins d'un quart de seconde.",
          "Plus d'une minute.",
        ],
        correctIndex: 1,
        explanation:
          "From the gustatory cortex to decision-making and then to the motor cortex, the entire journey takes less than a quarter of a second.",
        explanationPt:
          "Do córtex gustativo até a tomada de decisão e o córtex motor, todo o trajeto acontece em menos de um quarto de segundo.",
      },
      {
        question: "Comment la vidéo résume-t-elle le rôle du cerveau à la fin ?",
        options: [
          "Il sert uniquement à retenir ses leçons à l'école.",
          "Il sert surtout à faire battre le cœur pendant la nuit.",
          "C'est le chef du corps qui organise les fonctions vitales et permet de vivre.",
        ],
        correctIndex: 2,
        explanation:
          "The brain manages blood circulation, breathing, digestion, and our interactions with the world. In short, it keeps us alive.",
        explanationPt:
          "O cérebro coordena a circulação sanguínea, a respiração, a digestão e nossa interação com o mundo. Em resumo, serve para viver.",
      },
    ],
  },
  {
    id: "fr-1j1q-saisons",
    language: "FR",
    origin: "curated",
    youtubeId: "pM6BtLYju9Y",
    channel: "1 jour, 1 question",
    durationLabel: "1 min 42",
    levelBadge: "Easy (A2)",
    title: "Pourquoi y a-t-il quatre saisons ?",
    englishTitle: "Why are there four seasons?",
    portugueseTitle: "Por que existem quatro estações?",
    keyPhrases: [
      {
        term: "faire une révolution",
        meaning: "to complete an orbit",
        meaningPt: "dar uma volta completa (translação)",
      },
      {
        term: "être incliné",
        meaning: "to be tilted",
        meaningPt: "ser inclinado",
      },
    ],
    comprehension: [
      {
        question: "Quelle est la cause principale des changements de saison sur Terre ?",
        options: [
          "La Terre est inclinée pendant qu'elle tourne autour du Soleil.",
          "Le Soleil s'éteint légèrement pendant les mois d'hiver.",
          "La Lune bloque la lumière du Soleil tous les trois mois.",
        ],
        correctIndex: 0,
        explanation:
          "Because the Earth is tilted during its year-long orbit around the Sun, each hemisphere receives more or less sunlight depending on the time of year.",
        explanationPt:
          "Como a Terra é inclinada durante sua volta anual ao redor do Sol, cada hemisfério recebe mais ou menos luz ao longo do ano.",
      },
      {
        question: "Que se passe-t-il dans l'hémisphère sud quand c'est l'été dans l'hémisphère nord ?",
        options: [
          "C'est aussi l'été partout sur la planète.",
          "C'est l'hiver, car cette partie est moins exposée au Soleil.",
          "Il n'y a pas de saison dans l'hémisphère sud.",
        ],
        correctIndex: 1,
        explanation:
          "The seasons are reversed between the two hemispheres. When the north faces the Sun, the south receives less sunlight and experiences winter.",
        explanationPt:
          "As estações são invertidas entre os dois hemisférios. Quando o norte recebe mais sol, o sul fica menos exposto e está no inverno.",
      },
      {
        question: "Que faut-il faire, d'après la blague de la fin, pour passer toute sa vie au soleil ?",
        options: [
          "Rester toute l'année près du pôle Nord.",
          "Voyager uniquement au mois de mars.",
          "Changer d'hémisphère à la fin de chaque été.",
        ],
        correctIndex: 2,
        explanation:
          "Because the seasons flip every six months, you would have to switch hemispheres at the end of each summer.",
        explanationPt:
          "Como as estações se invertem a cada seis meses, seria preciso trocar de hemisfério no fim de cada verão.",
      },
    ],
  },
  {
    id: "fr-1j1q-iss",
    language: "FR",
    origin: "curated",
    youtubeId: "cs_0bak6zd0",
    channel: "1 jour, 1 question",
    durationLabel: "1 min 42",
    levelBadge: "Steady (B1)",
    title: "C'est quoi l'ISS ?",
    englishTitle: "What is the ISS?",
    portugueseTitle: "O que é a Estação Espacial Internacional (ISS)?",
    keyPhrases: [
      {
        term: "être en apesanteur",
        meaning: "to be in zero gravity / weightlessness",
        meaningPt: "estar em gravidade zero",
      },
      {
        term: "se ramollir",
        meaning: "to weaken / go soft",
        meaningPt: "enfraquecer / amolecer",
      },
      {
        term: "boire à la paille",
        meaning: "to drink with a straw",
        meaningPt: "beber de canudinho",
      },
      {
        term: "une sangle",
        meaning: "a strap",
        meaningPt: "uma cinta / tira",
      },
      {
        term: "un sac de couchage",
        meaning: "a sleeping bag",
        meaningPt: "um saco de dormir",
      },
    ],
    comprehension: [
      {
        question: "Pourquoi les astronautes font-ils deux heures de sport par jour dans l'ISS ?",
        options: [
          "Pour renforcer leurs muscles qui risquent de se ramollir en apesanteur.",
          "Pour produire l'électricité de la station spatiale.",
          "Pour réussir à dormir plus vite le soir.",
        ],
        correctIndex: 0,
        explanation:
          "In weightlessness, everything floats and muscles work less, so astronauts need two hours of daily exercise to keep them from weakening.",
        explanationPt:
          "Em gravidade zero tudo flutua e os músculos trabalham menos, então são necessárias duas horas de exercício por dia para fortalecê-los.",
      },
      {
        question: "Comment les astronautes évitent-ils que la nourriture et les boissons s'échappent ?",
        options: [
          "Ils mangent uniquement des comprimés secs.",
          "Ils mangent des plats avec une sauce épaisse et boivent à la paille.",
          "Ils coupent l'apesanteur pendant l'heure du repas.",
        ],
        correctIndex: 1,
        explanation:
          "Thick sauce sticks to the fork, and a straw stops liquids from floating everywhere in the cabin.",
        explanationPt:
          "O molho espesso gruda no garfo e o canudinho evita que os líquidos flutuem pela estação.",
      },
      {
        question: "Comment font-ils pour se laver dans la station ?",
        options: [
          "Ils prennent une douche chaude de deux minutes.",
          "Ils sortent dans l'espace avec une combinaison spéciale.",
          "Ils utilisent des sachets d'eau appliqués sur la peau puis une serviette.",
        ],
        correctIndex: 2,
        explanation:
          "Taking a shower is impossible in weightlessness. They apply water from a pouch onto their skin and wipe off with a towel.",
        explanationPt:
          "Não é possível tomar banho de chuveiro. Eles aplicam água de saquinhos na pele e depois se secam com uma toalha.",
      },
    ],
  },
  {
    id: "fr-1j1q-ia",
    language: "FR",
    origin: "curated",
    youtubeId: "ourd-ZeOl78",
    channel: "1 jour, 1 question",
    durationLabel: "1 min 42",
    levelBadge: "Steady (B1)",
    title: "C'est quoi l'intelligence artificielle ?",
    englishTitle: "What is artificial intelligence?",
    portugueseTitle: "O que é inteligência artificial?",
    keyPhrases: [
      {
        term: "un domaine précis",
        meaning: "a specific field",
        meaningPt: "uma área específica",
      },
      {
        term: "avoir conscience de soi",
        meaning: "to be self-aware",
        meaningPt: "ter consciência de si mesmo",
      },
    ],
    comprehension: [
      {
        question: "Pourquoi la vidéo dit-elle que le terme « intelligence artificielle » peut sembler exagéré ?",
        options: [
          "Parce que ces machines ne sont expertes que dans le domaine pour lequel elles ont été programmées.",
          "Parce que les ordinateurs ne savent faire aucun calcul complexe.",
          "Parce que l'IA n'existe que dans les films de science-fiction.",
        ],
        correctIndex: 0,
        explanation:
          "Today's machines cannot decide on their own to take an interest in something else. They stay specialized in what they were programmed to do.",
        explanationPt:
          "As máquinas são especialistas apenas na tarefa para a qual foram programadas e não decidem sozinhas se interessar por outro assunto.",
      },
      {
        question: "Qu'est-ce qui manque aux machines comparé aux humains selon la vidéo ?",
        options: [
          "La capacité de se connecter à Internet.",
          "La conscience d'elles-mêmes.",
          "La vitesse de calcul.",
        ],
        correctIndex: 1,
        explanation:
          "The video notes that these machines cannot make independent decisions because they lack self-awareness.",
        explanationPt:
          "O vídeo explica que as máquinas não tomam decisões por conta própria porque não têm consciência de si mesmas.",
      },
      {
        question: "Que demandent certains scientifiques face aux progrès futurs de l'IA ?",
        options: [
          "D'arrêter totalement d'utiliser les ordinateurs.",
          "De laisser les machines gouverner les villes.",
          "De contrôler strictement cette technologie.",
        ],
        correctIndex: 2,
        explanation:
          "Because some experts believe true AI could emerge this century, scientists are calling for strict oversight.",
        explanationPt:
          "Diante da possibilidade de surgir uma IA verdadeira neste século, cientistas pedem que essa tecnologia seja rigorosamente controlada.",
      },
    ],
  },
  {
    id: "fr-1j1q-internet-verite",
    language: "FR",
    origin: "curated",
    youtubeId: "fQD8nP2tlz8",
    channel: "1 jour, 1 question",
    durationLabel: "1 min 42",
    levelBadge: "Steady (B1)",
    title: "Est-ce qu'Internet dit toujours la vérité ?",
    englishTitle: "Does the Internet always tell the truth?",
    portugueseTitle: "A internet sempre diz a verdade?",
    keyPhrases: [
      {
        term: "sous son meilleur jour",
        meaning: "in its best light",
        meaningPt: "sob a melhor aparência",
      },
      {
        term: "se rallier à une cause",
        meaning: "to rally behind a cause",
        meaningPt: "aderir a uma causa",
      },
      {
        term: "l'esprit critique",
        meaning: "critical thinking",
        meaningPt: "o senso crítico",
      },
      {
        term: "le bon réflexe",
        meaning: "the right habit / instinct",
        meaningPt: "o hábito certo",
      },
      {
        term: "faire part de ses questions",
        meaning: "to share one's questions",
        meaningPt: "compartilhar suas dúvidas",
      },
    ],
    comprehension: [
      {
        question: "À quoi la vidéo compare-t-elle les contenus des marques et des influenceurs ?",
        options: [
          "À une vitrine qui présente des objets sous leur meilleur jour pour donner envie d'acheter.",
          "À une bibliothèque vérifiée par des professeurs.",
          "À un journal officiel sans publicité.",
        ],
        correctIndex: 0,
        explanation:
          "Brands and influencers showcase products in their best light to encourage purchases, just like a shop window.",
        explanationPt:
          "Marcas e influenciadores funcionam como uma vitrine, mostrando produtos da melhor maneira para despertar vontade de comprar.",
      },
      {
        question: "Une information répétée partout sur Internet est-elle forcément vraie ?",
        options: [
          "Oui, si elle apparaît sur plusieurs réseaux sociaux.",
          "Non, le fait qu'elle soit répétée partout ne prouve pas qu'elle est vraie.",
          "Oui, quand elle vient d'un compte avec beaucoup d'abonnés.",
        ],
        correctIndex: 1,
        explanation:
          "The video warns against this trap: just because a claim is repeated everywhere does not make it true.",
        explanationPt:
          "O vídeo alerta claramente que o fato de uma informação se repetir por toda parte não significa que ela seja verdadeira.",
      },
      {
        question: "Quel bon réflexe la vidéo recommande-t-elle en cas de doute ?",
        options: [
          "Partager la publication pour voir les commentaires.",
          "Fermer son téléphone et ne plus lire d'articles.",
          "Se demander qui parle, vérifier la source et demander l'avis d'un adulte.",
        ],
        correctIndex: 2,
        explanation:
          "The right habit is to think critically, check where the information comes from, and talk to an adult when in doubt.",
        explanationPt:
          "O hábito certo é usar o senso crítico, verificar quem está falando e pedir a opinião de um adulto em caso de dúvida.",
      },
    ],
  },
  {
    id: "fr-1j1q-reserves-planete",
    language: "FR",
    origin: "curated",
    youtubeId: "4Z_z6PVzlK0",
    channel: "1 jour, 1 question",
    durationLabel: "1 min 42",
    levelBadge: "Steady (B1)",
    title: "Est-ce que les réserves de la planète sont illimitées ?",
    englishTitle: "Are the planet's resources unlimited?",
    portugueseTitle: "As reservas do planeta são ilimitadas?",
    keyPhrases: [],
    comprehension: [
      {
        question: "À quelle condition les forêts restent-elles une ressource renouvelable ?",
        options: [
          "Si on replante des arbres lorsqu'on en coupe.",
          "Si on coupe uniquement les arbres en hiver.",
          "Elles se renouvellent automatiquement sans aucune limite.",
        ],
        correctIndex: 0,
        explanation:
          "Renewable resources like fish and forests regenerate if given enough time and if trees are replanted.",
        explanationPt:
          "Recursos renováveis como peixes e florestas se regeneram se respeitarmos o ritmo deles e replantarmos árvores.",
      },
      {
        question: "Que montre le calcul de l'organisation américaine cité dans la vidéo ?",
        options: [
          "La Terre produit deux fois plus de ressources que nécessaire.",
          "L'humanité consomme en 8 mois ce qu'elle devrait consommer en un an.",
          "La consommation mondiale diminue chaque année depuis 20 ans.",
        ],
        correctIndex: 1,
        explanation:
          "According to this calculation, we consume an entire year's worth of renewable resources in 8 months.",
        explanationPt:
          "Segundo o cálculo citado, consumimos em 8 meses o que deveríamos consumir em um ano inteiro.",
      },
      {
        question: "Quelle conclusion pratique la vidéo tire-t-elle à la fin ?",
        options: [
          "Il faut trouver de nouvelles réserves uniquement sous la mer.",
          "Il n'y a rien à changer avant le siècle prochain.",
          "Il faut consommer moins pour laisser à la planète le temps de se renouveler.",
        ],
        correctIndex: 2,
        explanation:
          "Since Earth's reserves are not unlimited, we need to consume less so the planet can replenish its stocks.",
        explanationPt:
          "Como as reservas do planeta não são ilimitadas, precisamos consumir menos para dar tempo de a Terra se renovar.",
      },
    ],
  },
  {
    id: "fr-1j1q-deplacer-planete",
    language: "FR",
    origin: "curated",
    youtubeId: "29sPmNeS4AQ",
    channel: "1 jour, 1 question",
    durationLabel: "1 min 42",
    levelBadge: "Easy (A2)",
    title: "Comment se déplacer en faisant un geste pour la planète ?",
    englishTitle: "How can we get around while helping the planet?",
    portugueseTitle: "Como se locomover ajudando o planeta?",
    keyPhrases: [
      {
        term: "faire un geste pour",
        meaning: "to do something helpful for",
        meaningPt: "fazer um gesto em favor de",
      },
      {
        term: "les bouchons",
        meaning: "traffic jams",
        meaningPt: "os congestionamentos",
      },
      {
        term: "un vélo en libre-service",
        meaning: "a bike-share bicycle",
        meaningPt: "uma bicicleta compartilhada",
      },
      {
        term: "partager les frais d'essence",
        meaning: "to split gas costs",
        meaningPt: "dividir os gastos de combustível",
      },
    ],
    comprehension: [
      {
        question: "Pourquoi Pierre a-t-il décidé de vendre sa voiture ?",
        options: [
          "Il était fatigué des bouchons matin et soir en ville.",
          "Sa voiture était en panne depuis plusieurs mois.",
          "Il a déménagé à la campagne loin de son bureau.",
        ],
        correctIndex: 0,
        explanation:
          "Pierre lives in the city and was tired of morning and evening traffic jams, so he now uses the bike-share system.",
        explanationPt:
          "Pierre mora na cidade e estava cansado dos congestionamentos de manhã e à noite, então passou a usar bicicleta compartilhada.",
      },
      {
        question: "Quel résultat Pierre constate-t-il en allant travailler à vélo ?",
        options: [
          "Il arrive beaucoup plus tard au bureau chaque matin.",
          "Il se sent plus en forme et ne met pas plus de temps pour aller travailler.",
          "Il dépense plus d'argent qu'avec sa voiture.",
        ],
        correctIndex: 1,
        explanation:
          "By switching to bike-sharing, Pierre lost a little weight, feels fitter, and takes the same travel time as before.",
        explanationPt:
          "Ao ir de bicicleta, Pierre se sente mais disposto, emagreceu um pouco e não leva mais tempo para chegar ao escritório.",
      },
      {
        question: "Comment Louise va-t-elle à l'école grâce au Pédibus ?",
        options: [
          "En bus électrique réservé aux collégiens.",
          "En trottinette seule dans son quartier.",
          "À pied avec des copains, encadrée par des adultes.",
        ],
        correctIndex: 2,
        explanation:
          "With the walking school bus, Louise walks to school with three friends, accompanied by adults.",
        explanationPt:
          "Com o Pédibus, Louise vai a pé para a escola com amigos, acompanhada por adultos.",
      },
    ],
  },
  {
    id: "fr-1j1q-democratie",
    language: "FR",
    origin: "curated",
    youtubeId: "fw8lA9Z1Yow",
    channel: "1 jour, 1 question",
    durationLabel: "1 min 42",
    levelBadge: "Stretch (B1+)",
    title: "C'est quoi la démocratie ?",
    englishTitle: "What is democracy?",
    portugueseTitle: "O que é democracia?",
    keyPhrases: [],
    comprehension: [
      {
        question: "Avec quel événement commence l'histoire de la démocratie en France selon la vidéo ?",
        options: [
          "La Révolution française de 1789.",
          "La construction de la tour Eiffel.",
          "La création de l'Union européenne.",
        ],
        correctIndex: 0,
        explanation:
          "The video explains that democracy in France began with the 1789 Revolution, ending power concentrated in the hands of a king.",
        explanationPt:
          "O vídeo explica que na França a democracia começa com a Revolução de 1789, encerrando o poder concentrado em um único rei.",
      },
      {
        question: "Quel est le rôle du pouvoir judiciaire parmi les trois pouvoirs ?",
        options: [
          "Donner la direction politique au pays.",
          "Vérifier que les lois sont bien appliquées.",
          "Voter de nouvelles lois au Parlement.",
        ],
        correctIndex: 1,
        explanation:
          "The executive branch sets policy direction, the legislative branch passes laws, and the judicial branch ensures they are properly enforced.",
        explanationPt:
          "O executivo dá a direção, o legislativo vota as leis e o judiciário verifica se elas estão sendo cumpridas.",
      },
      {
        question: "Lequel de ces droits est cité comme exemple de vie en démocratie ?",
        options: [
          "Ne jamais payer d'impôts.",
          "Décider seul des lois de sa ville.",
          "Se déplacer librement, pratiquer sa religion et exprimer son opinion.",
        ],
        correctIndex: 2,
        explanation:
          "Living in a democracy guarantees fundamental rights such as freedom of movement, freedom of religion, and freedom of expression.",
        explanationPt:
          "Viver em democracia garante direitos como ir e vir livremente, praticar sua religião e expressar sua opinião.",
      },
    ],
  },
  {
    id: "fr-1j1q-parents-decident",
    language: "FR",
    origin: "curated",
    youtubeId: "urMz-iKUMe0",
    channel: "1 jour, 1 question",
    durationLabel: "1 min 42",
    levelBadge: "Easy (A2)",
    title: "Pourquoi ce sont les parents qui décident ?",
    englishTitle: "Why are parents the ones who decide?",
    portugueseTitle: "Por que são os pais que decidem?",
    keyPhrases: [
      {
        term: "le temps d'écran",
        meaning: "screen time",
        meaningPt: "o tempo de tela",
      },
      {
        term: "inciter quelqu'un à",
        meaning: "to encourage someone to",
        meaningPt: "incentivar alguém a",
      },
      {
        term: "faire confiance à",
        meaning: "to trust",
        meaningPt: "confiar em",
      },
      {
        term: "demander son avis",
        meaning: "to ask for one's opinion",
        meaningPt: "pedir a opinião",
      },
      {
        term: "devenir indépendant et épanoui",
        meaning: "to become independent and fulfilled",
        meaningPt: "tornar-se independente e realizado",
      },
    ],
    comprehension: [
      {
        question: "Pourquoi les parents peuvent-ils limiter le temps d'écran ou les sucreries ?",
        options: [
          "Dans l'objectif de protéger l'enfant et de veiller sur sa santé.",
          "Parce qu'ils préfèrent décider de tout sans écouter l'enfant.",
          "Uniquement pendant les vacances scolaires.",
        ],
        correctIndex: 0,
        explanation:
          "Parents set these rules to keep the child healthy and safe.",
        explanationPt:
          "Os pais definem esses limites com um objetivo principal: proteger a criança e cuidar da sua saúde.",
      },
      {
        question: "Que dit la loi au sujet des décisions qui concernent un enfant ?",
        options: [
          "L'enfant ne peut jamais donner son avis avant 18 ans.",
          "Les parents doivent associer l'enfant aux décisions selon son âge et sa maturité.",
          "C'est l'école qui décide à la place des parents.",
        ],
        correctIndex: 1,
        explanation:
          "A law states that parents must involve their child in decisions that affect them, according to their age and maturity.",
        explanationPt:
          "A lei prevê que os pais devem envolver a criança nas decisões que a dizem respeito, de acordo com sua idade e maturidade.",
      },
      {
        question: "Comment le rôle des parents évolue-t-il quand l'enfant grandit ?",
        options: [
          "Ils lui donnent de moins en moins de liberté.",
          "Ils cessent totalement de lui donner des conseils.",
          "Ils lui demandent davantage son avis et lui laissent plus de liberté dans ses choix.",
        ],
        correctIndex: 2,
        explanation:
          "As the child grows older, parents ask for their opinion more and grant more freedom to help them become an independent, fulfilled adult.",
        explanationPt:
          "Quanto mais a criança cresce, mais os pais pedem sua opinião e dão liberdade de escolha para ajudá-la a se tornar um adulto independente.",
      },
    ],
  },
  // --- TED-Ed French explainers (Restons Curieux) ---
  {
    id: "fr-teded-langage",
    language: "FR",
    origin: "curated",
    youtubeId: "cvTYnNrp7hA",
    channel: "TED-Ed",
    durationLabel: "4 min 21",
    levelBadge: "Stretch (B2)",
    title: "Le grand mystère de l'évolution : le langage",
    englishTitle: "Evolution's great mystery: Language",
    portugueseTitle: "O grande mistério da evolução: a linguagem",
    keyPhrases: [
      {
        term: "déclencher un débat",
        meaning: "to spark a debate",
        meaningPt: "desencadear um debate",
      },
      {
        term: "préparer le terrain à",
        meaning: "to pave the way for",
        meaningPt: "preparar o terreno para",
      },
      {
        term: "façonner l'humanité",
        meaning: "to shape humanity",
        meaningPt: "moldar a humanidade",
      },
    ],
    comprehension: [
      {
        question: "Comment le bonobo Kanzi a-t-il communiqué avec les chercheurs dans les années 1980 ?",
        options: [
          "En imitant des mots prononcés à voix haute par ses soigneurs.",
          "En utilisant un clavier composé de symboles abstraits représentant des objets et des actions.",
          "En dessinant des animaux et des objets sur un tableau noir.",
        ],
        correctIndex: 1,
        explanation:
          "The video explains that Kanzi used a keyboard of abstract symbols in sequence to make requests, answer questions, and refer to absent objects.",
        explanationPt:
          "O vídeo explica que Kanzi usou um teclado com símbolos abstratos em sequência para fazer pedidos, responder a perguntas e se referir a objetos ausentes.",
      },
      {
        question: "Qu'est-ce qui distingue le langage humain de la communication animale selon la vidéo ?",
        options: [
          "Le langage humain est fondamentalement infini et permet d'exprimer un nombre illimité d'idées.",
          "Les animaux ne peuvent jamais s'avertir mutuellement de la présence d'un prédateur.",
          "Seuls les humains possèdent des gestes corporels pour exprimer leurs émotions.",
        ],
        correctIndex: 0,
        explanation:
          "While animal calls and gestures generally cover a limited set of specific messages, human language offers endless ways to share stories, ideas, or future plans.",
        explanationPt:
          "Enquanto os sons e gestos animais correspondem em geral a um número limitado de mensagens fixas, a linguagem humana é infinita e permite expressar ideias ilimitadas.",
      },
      {
        question: "Quel avantage décisif l'émergence de la parole a-t-elle apporté à Homo sapiens ?",
        options: [
          "Elle a permis au cerveau de réduire sa taille pour économiser de l'énergie.",
          "Elle a supprimé le besoin de vivre en groupe pour survivre.",
          "Elle a libéré les mains pour utiliser des outils et transporter des objets tout en communiquant.",
        ],
        correctIndex: 2,
        explanation:
          "With an optimal vocal tract, speech freed up our hands to make and use tools or carry objects, which may have helped our species thrive.",
        explanationPt:
          "Com um trato vocal ideal, a fala liberou as mãos para usar ferramentas e carregar objetos enquanto nos comunicamos, o que pode ter impulsionado o domínio da nossa espécie.",
      },
    ],
  },
  {
    id: "fr-teded-obscurite",
    language: "FR",
    origin: "curated",
    youtubeId: "88SsGv5LdCY",
    channel: "TED-Ed",
    durationLabel: "4 min 07",
    levelBadge: "Stretch (B2)",
    title: "Comment les animaux voient-ils dans l'obscurité ?",
    englishTitle: "How do animals see in the dark?",
    portugueseTitle: "Como os animais enxergam no escuro?",
    keyPhrases: [
      {
        term: "compenser le manque de luminosité",
        meaning: "to make up for the lack of light",
        meaningPt: "compensar a falta de luminosidade",
      },
    ],
    comprehension: [
      {
        question: "À quoi sert le tapetum lucidum dans les yeux du chat ?",
        options: [
          "À réfléchir la lumière vers les photorécepteurs pour leur donner une seconde chance de capter les photons.",
          "À bloquer la lumière du soleil afin d'éviter l'éblouissement en plein jour.",
          "À agrandir la taille de la rétine pendant la nuit.",
        ],
        correctIndex: 0,
        explanation:
          "The tapetum lucidum is a reflective layer behind the photoreceptors that bounces light back through them, creating the glowing effect of a cat's eyes in the dark.",
        explanationPt:
          "O tapetum lucidum é uma camada refletora atrás dos fotorreceptores que devolve a luz para eles, dando uma segunda chance de captar fótons e causando o brilho nos olhos do gato.",
      },
      {
        question: "Pourquoi les crapauds réagissent-ils très lentement dans l'obscurité ?",
        options: [
          "Parce que leurs yeux sont trop grands par rapport à leur cerveau.",
          "Parce que leurs photorécepteurs accumulent les photons jusqu'à quatre secondes avant de former une nouvelle image.",
          "Parce qu'ils ne possèdent aucun photorécepteur dans la rétine.",
        ],
        correctIndex: 1,
        explanation:
          "Toad photoreceptors are 25 times slower than human ones and gather light for up to four seconds, slowing visual reaction time while suiting their slow-moving prey.",
        explanationPt:
          "Os fotorreceptores dos sapos são 25 vezes mais lentos que os humanos e acumulam fótons por até quatro segundos, o que atrasa a atualização da imagem, mas funciona para caçar presas lentas.",
      },
      {
        question: "Quel compromis le sphinx (un phalène nocturne) fait-il pour voir les fleurs en couleurs la nuit ?",
        options: [
          "Il perd toute perception des couleurs et ne voit qu'en noir et blanc.",
          "Il doit voler uniquement les nuits de pleine lune pour trouver du nectar.",
          "Son cerveau regroupe les signaux de photorécepteurs voisins, ce qui capte plus de photons mais réduit la finesse des détails.",
        ],
        correctIndex: 2,
        explanation:
          "By combining signals from neighboring photoreceptors, the hawkmoth collects more photons at the cost of fine detail, a trade-off that works well for spotting flowers.",
        explanationPt:
          "Ao agrupar sinais de fotorreceptores vizinhos no cérebro, a mariposa capta mais fótons ao custo de perder detalhes finos, equilibrando sensibilidade à luz e nitidez para achar flores.",
      },
    ],
  },
  {
    id: "fr-teded-mariage",
    language: "FR",
    origin: "curated",
    youtubeId: "gaqMb5-zM4I",
    channel: "TED-Ed",
    durationLabel: "4 min 29",
    levelBadge: "Stretch (B2)",
    title: "L'histoire du mariage",
    englishTitle: "The history of marriage",
    portugueseTitle: "A história do casamento",
    keyPhrases: [
      {
        term: "un héritier légitime",
        meaning: "a legitimate heir",
        meaningPt: "um herdeiro legítimo",
      },
      {
        term: "le siècle des Lumières",
        meaning: "the Age of Enlightenment",
        meaningPt: "o Século das Luzes (Iluminismo)",
      },
      {
        term: "l'assouplissement des restrictions",
        meaning: "the easing of restrictions",
        meaningPt: "a flexibilização das restrições",
      },
    ],
    comprehension: [
      {
        question: "Avec l'essor de l'agriculture il y a environ 10 000 ans, quelle fonction pratique le mariage a-t-il prise ?",
        options: [
          "Garantir les droits sur les terres et les biens en désignant des héritiers légitimes.",
          "Assurer que chaque couple puisse voyager librement d'une région à une autre.",
          "Permettre aux jeunes de se marier uniquement par amour romantique.",
        ],
        correctIndex: 0,
        explanation:
          "In settled agricultural societies, marriage also protected land and property ownership by defining which children were recognized as legitimate heirs.",
        explanationPt:
          "Nas sociedades agrícolas sedentárias, o casamento passou a garantir direitos sobre terras e bens, definindo quais filhos seriam herdeiros legítimos.",
      },
      {
        question: "Dans l'Himalaya, pourquoi tous les frères d'une même famille épousaient-ils parfois la même femme ?",
        options: [
          "Parce que les lois locales interdisaient aux hommes de posséder une maison.",
          "Pour éviter que la petite parcelle de terre fertile ne soit constamment divisée entre plusieurs nouveaux foyers.",
          "Parce que la religion locale imposait un mariage collectif dans chaque village.",
        ],
        correctIndex: 1,
        explanation:
          "The video explains that this practice of fraternal polyandry kept scarce farmland from being split among multiple households each generation.",
        explanationPt:
          "O vídeo explica que essa prática evitava que o pequeno pedaço de terra fértil fosse dividido repetidamente entre novos lares a cada geração.",
      },
      {
        question: "Quand l'idée du mariage fondé avant tout sur l'amour et le bonheur individuel s'est-elle répandue ?",
        options: [
          "Dès la rédaction du Code d'Ur-Nammu vers 2100 avant notre ère.",
          "Sous l'Empire romain au quatrième siècle après notre ère.",
          "Au cours des deux derniers siècles, avec l'industrialisation, la classe moyenne et les idées des Lumières.",
        ],
        correctIndex: 2,
        explanation:
          "Only in the past two centuries did economic independence from industrialization and Enlightenment values place love and personal happiness at the center of marriage.",
        explanationPt:
          "Foi apenas nos últimos dois séculos que a industrialização, o crescimento da classe média e as ideias do Iluminismo colocaram o amor e a felicidade individual no centro do casamento.",
      },
    ],
  },
  {
    id: "fr-teded-attirance",
    language: "FR",
    origin: "curated",
    youtubeId: "ciAUol-FNQg",
    channel: "TED-Ed",
    durationLabel: "4 min 19",
    levelBadge: "Stretch (B2)",
    title: "La science de l'attirance",
    englishTitle: "The science of attraction",
    portugueseTitle: "A ciência da atração",
    keyPhrases: [
      {
        term: "mettre son veto à",
        meaning: "to veto, to say no to",
        meaningPt: "vetar, rejeitar",
      },
      {
        term: "mener l'enquête",
        meaning: "to investigate",
        meaningPt: "investigar",
      },
      {
        term: "les contraires s'attirent",
        meaning: "opposites attract",
        meaningPt: "os opostos se atraem",
      },
    ],
    comprehension: [
      {
        question: "Dans l'expérience des t-shirts portés par des hommes, quelles odeurs les femmes ont-elles préférées ?",
        options: [
          "Celles des hommes portant le parfum le plus fort.",
          "Celles des hommes dont les molécules CMH liées à l'immunité différaient des leurs.",
          "Celles des hommes ayant exactement le même profil génétique qu'elles.",
        ],
        correctIndex: 1,
        explanation:
          "Women preferred the scent of men with MHC molecules different from their own, since greater immune diversity offers a survival advantage to offspring.",
        explanationPt:
          "As mulheres preferiram o cheiro dos homens cujas moléculas CMH eram diferentes das delas, pois maior variedade imunológica representa vantagem evolutiva para os filhos.",
      },
      {
        question: "Comment le fait de tenir une tasse de café chaud a-t-il influencé le jugement des participants ?",
        options: [
          "Ils ont jugé la personne fictive plus chaleureuse, sociable et généreuse que ceux qui tenaient un café glacé.",
          "Ils ont trouvé le personnage plus distant et moins digne de confiance.",
          "Cela n'a eu aucun effet mesurable sur leur évaluation de la personnalité.",
        ],
        correctIndex: 0,
        explanation:
          "Participants who held a warm cup of coffee described the person as happier, more sociable, more generous, and kinder than those who held an iced coffee.",
        explanationPt:
          "Quem segurou a xícara de café quente percebeu a pessoa fictícia como mais feliz, sociável, generosa e amável do que quem segurou o café gelado.",
      },
      {
        question: "Quel rôle joue la noradrénaline une fois l'attirance confirmée ?",
        options: [
          "Elle ralentit le rythme cardiaque pour aider le corps à s'endormir.",
          "Elle efface temporairement les souvenirs du premier rendez-vous.",
          "Elle accélère le cœur, libère de l'énergie et renforce la concentration et la mémoire.",
        ],
        correctIndex: 2,
        explanation:
          "Norepinephrine activates the fight-or-flight response, speeds up the heart, dilates the pupils, and boosts memory, which may explain why people rarely forget their first kiss.",
        explanationPt:
          "A noradrenalina acelera o coração, libera energia, cria foco intenso e melhora a memória, ajudando a explicar por que as pessoas não esquecem o primeiro beijo.",
      },
    ],
  },
];
