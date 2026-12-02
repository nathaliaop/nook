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
  comprehension?: ReadingComprehensionQuestion[];
  createdAt?: string;
}

/**
 * Curated Watch shelf catalog.
 * French features official "1 jour, 1 question" (@1jour1questionFR) explainers
 * plus trimmed 3-minute "Easy French" (@EasyFrench) street interviews.
 * Japanese features trimmed 3-minute "Easy Japanese" (@easylanguages) street interviews.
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
      {
        term: "consolider sa mémoire",
        meaning: "to consolidate one's memory",
        meaningPt: "consolidar a memória",
      },
      {
        term: "favoriser la créativité",
        meaning: "to boost creativity",
        meaningPt: "estimular a criatividade",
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
          "Pendant le sommeil lent, la peau renouvelle ses cellules, le corps évacue ses déchets, consolide la mémoire et produit des hormones de croissance.",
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
          "Durant le sommeil paradoxal, les yeux bougent vite sous les paupières, on rêve beaucoup et le cerveau reste très actif, ce qui favorise la créativité.",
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
          "Un bon sommeil réduit le risque de développer des maladies et permet de mieux apprendre, d'être de bonne humeur et plus performant.",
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
        term: "les signaux électriques",
        meaning: "electrical signals",
        meaningPt: "sinais elétricos",
      },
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
      {
        term: "interagir avec son environnement",
        meaning: "to interact with one's surroundings",
        meaningPt: "interagir com o ambiente",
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
          "Les signaux électriques circulent dans les nerfs comme dans des câbles, passent par la moelle épinière et arrivent au cerveau.",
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
          "Du cortex gustatif à la prise de décision puis au cortex moteur, tout le trajet se fait en moins d'un quart de seconde.",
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
          "Le cerveau gère la circulation sanguine, la respiration, la digestion et nos interactions avec le monde. Bref, il sert à vivre.",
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
      {
        term: "l'hémisphère nord / sud",
        meaning: "the northern / southern hemisphere",
        meaningPt: "o hemisfério norte / sul",
      },
      {
        term: "être inversé",
        meaning: "to be reversed / opposite",
        meaningPt: "ser invertido",
      },
      {
        term: "le solstice d'été",
        meaning: "the summer solstice",
        meaningPt: "o solstício de verão",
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
          "Comme la Terre est inclinée au cours de sa révolution d'un an autour du Soleil, chaque hémisphère reçoit plus ou moins de lumière selon la période.",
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
          "Les saisons sont inversées entre les deux hémisphères. Quand le nord fait face au Soleil, le sud est moins exposé et connaît l'hiver.",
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
          "Comme les saisons s'inversent tous les six mois, il faudrait changer d'hémisphère à la fin de chaque été.",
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
          "En apesanteur, tout flotte et les muscles travaillent moins. Il faut donc deux heures de sport quotidiennes pour éviter qu'ils ne se ramollissent.",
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
          "La sauce épaisse colle à la fourchette et la paille empêche les liquides de flotter partout dans la cabine.",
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
          "Impossible de prendre une douche en apesanteur. Ils appliquent l'eau d'un sachet sur la peau et s'essuient avec une serviette.",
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
        term: "être programmé pour",
        meaning: "to be programmed for",
        meaningPt: "ser programado para",
      },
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
      {
        term: "être strictement contrôlé",
        meaning: "to be strictly regulated / controlled",
        meaningPt: "ser rigorosamente controlado",
      },
      {
        term: "une prédiction",
        meaning: "a prediction",
        meaningPt: "uma previsão",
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
          "Les machines actuelles ne peuvent pas décider seules de s'intéresser à autre chose. Elles restent spécialisées dans ce pour quoi on les a programmées.",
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
          "La vidéo précise que ces machines ne peuvent pas décider seules car elles n'ont pas conscience d'elles-mêmes.",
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
          "Comme certains experts pensent qu'une véritable IA pourrait apparaître au cours de ce siècle, des scientifiques demandent qu'elle soit strictement contrôlée.",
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
          "Les marques et influenceurs montrent les produits sous leur meilleur jour pour inciter à l'achat, comme une vitrine.",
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
          "La vidéo insiste sur ce piège : ce n'est pas parce qu'une information est répétée partout qu'elle est vraie.",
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
          "Le bon réflexe est d'utiliser son esprit critique, de vérifier d'où vient l'information et d'en parler à un adulte en cas de doute.",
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
    keyPhrases: [
      {
        term: "des ressources renouvelables",
        meaning: "renewable resources",
        meaningPt: "recursos renováveis",
      },
      {
        term: "se régénérer",
        meaning: "to regenerate / replenish",
        meaningPt: "se regenerar",
      },
      {
        term: "les générations suivantes",
        meaning: "future generations",
        meaningPt: "as gerações seguintes",
      },
      {
        term: "renouveler ses stocks",
        meaning: "to replenish its stocks",
        meaningPt: "repor seus estoques",
      },
      {
        term: "être illimité",
        meaning: "to be unlimited",
        meaningPt: "ser ilimitado",
      },
    ],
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
          "Les ressources renouvelables comme les poissons et les forêts se régénèrent si on leur laisse le temps et qu'on replante des arbres.",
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
          "D'après ce calcul, nous consommons en 8 mois l'équivalent d'une année entière de ressources renouvelables.",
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
          "Puisque les réserves de la Terre ne sont pas illimitées, nous devons consommer moins afin qu'elle puisse renouveler ses stocks.",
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
      {
        term: "changer ses habitudes",
        meaning: "to change one's habits",
        meaningPt: "mudar seus hábitos",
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
          "Pierre habite en ville et en avait assez des embouteillages matin et soir. Il utilise maintenant le vélo en libre-service.",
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
          "En passant au vélo en libre-service, Pierre a perdu un peu de poids, se sent plus en forme et met le même temps qu'avant.",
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
          "Avec le Pédibus, Louise se rend à l'école à pied avec trois copains, accompagnée par des adultes.",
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
    keyPhrases: [
      {
        term: "le pouvoir exécutif",
        meaning: "the executive branch",
        meaningPt: "o poder executivo",
      },
      {
        term: "le pouvoir législatif",
        meaning: "the legislative branch",
        meaningPt: "o poder legislativo",
      },
      {
        term: "le pouvoir judiciaire",
        meaning: "the judicial branch",
        meaningPt: "o poder judiciário",
      },
      {
        term: "exprimer son opinion",
        meaning: "to express one's opinion",
        meaningPt: "expressar sua opinião",
      },
      {
        term: "un régime autoritaire",
        meaning: "an authoritarian regime",
        meaningPt: "um regime autoritário",
      },
    ],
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
          "La vidéo explique qu'en France la démocratie débute avec la Révolution de 1789, mettant fin au pouvoir concentré entre les mains d'un roi.",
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
          "Le pouvoir exécutif donne la direction, le pouvoir législatif vote les lois et le pouvoir judiciaire vérifie qu'elles sont bien appliquées.",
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
          "Vivre en démocratie garantit des droits fondamentaux comme la liberté de circuler, de pratiquer sa religion et d'exprimer son opinion.",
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
          "Les parents fixent ces règles pour garder l'enfant en bonne santé et le protéger.",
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
          "Une loi prévoit que les parents doivent associer leur enfant aux décisions qui le concernent, en fonction de son âge et de sa maturité.",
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
          "Plus l'enfant grandit, plus ses parents lui demandent son avis et lui laissent de liberté pour l'aider à devenir un adulte indépendant et épanoui.",
        explanationPt:
          "Quanto mais a criança cresce, mais os pais pedem sua opinião e dão liberdade de escolha para ajudá-la a se tornar um adulto independente.",
      },
    ],
  },
  // --- Easy French (trimmed 3-minute Paris street interviews) ---
  {
    id: "fr-ef-paris-like-dislike",
    language: "FR",
    origin: "curated",
    youtubeId: "At3ZJO0VVI4",
    channel: "Easy French",
    durationLabel: "3 min clip",
    startSeconds: 8,
    endSeconds: 188,
    levelBadge: "Steady (B1)",
    title: "Ce que les Parisiens aiment et détestent à Paris",
    englishTitle: "What Parisians like and dislike about Paris",
    portugueseTitle: "O que os parisienses amam e detestam em Paris",
    keyPhrases: [
      {
        term: "la vie de quartier",
        meaning: "neighborhood life",
        meaningPt: "a vida de bairro",
      },
      {
        term: "faire la queue",
        meaning: "to wait in line",
        meaningPt: "pegar fila",
      },
      {
        term: "la liberté d'expression",
        meaning: "freedom of expression",
        meaningPt: "a liberdade de expressão",
      },
      {
        term: "être insupportable",
        meaning: "to be unbearable",
        meaningPt: "ser insuportável",
      },
      {
        term: "des cultures qui se croisent",
        meaning: "cultures crossing paths",
        meaningPt: "culturas que se cruzam",
      },
    ],
    comprehension: [
      {
        question: "Quel quartier la première personne interviewée cite-t-elle comme son préféré ?",
        options: [
          "Le Marais, qu'elle décrit comme magnifique et cosmopolite.",
          "Montmartre, pour ses grands centres commerciaux.",
          "La Défense, pour ses immeubles modernes.",
        ],
        correctIndex: 0,
        explanation:
          "Elle aime la vie de quartier et cite personnellement le Marais, un quartier coloré, cosmopolite et plein de vécu.",
        explanationPt:
          "Ela gosta da vida de bairro e cita especialmente o Marais, que descreve como colorido, cosmopolita e cheio de história.",
      },
      {
        question: "Qu'est-ce que l'un des jeunes interviewés apprécie particulièrement à Paris ?",
        options: [
          "Le calme absolu dans les rues le soir.",
          "La culture artistique et la liberté d'expression.",
          "Les prix très bas des restaurants du centre.",
        ],
        correctIndex: 1,
        explanation:
          "Il dit aimer la culture artistique, le mouvement et surtout la liberté d'expression, qu'on ne trouve pas autant dans d'autres pays.",
        explanationPt:
          "Ele destaca a cultura artística, o movimento e a liberdade de expressão, algo menos comum em outros países.",
      },
      {
        question: "Qu'est-ce que la femme interviewée vers 2 minutes trouve insupportable à Paris ?",
        options: [
          "Le manque de boulangeries dans son quartier.",
          "La fermeture des musées pendant le week-end.",
          "Les pigeons et le fait de devoir faire la queue pour tout, même pour acheter du pain.",
        ],
        correctIndex: 2,
        explanation:
          "Elle cite les pigeons et les files d'attente pour tout et n'importe quoi, même pour acheter du pain, même si son quartier a de très bonnes boulangeries.",
        explanationPt:
          "Ela reclama dos pombos e de precisar pegar fila para tudo, até para comprar pão, embora elogie as padarias do bairro (incluindo uma padaria portuguesa).",
      },
    ],
  },
  {
    id: "fr-ef-doing-today",
    language: "FR",
    origin: "curated",
    youtubeId: "Aw2YIpLOGHY",
    channel: "Easy French",
    durationLabel: "3 min clip",
    startSeconds: 8,
    endSeconds: 188,
    levelBadge: "Steady (B1)",
    title: "Paris, qu'est-ce que vous faites aujourd'hui ?",
    englishTitle: "Paris, what are you doing today?",
    portugueseTitle: "Paris, o que você vai fazer hoje?",
    keyPhrases: [
      {
        term: "avoir prévu de",
        meaning: "to have planned to",
        meaningPt: "ter planejado",
      },
      {
        term: "un restaurant étoilé",
        meaning: "a Michelin-starred restaurant",
        meaningPt: "um restaurante estrelado (Michelin)",
      },
      {
        term: "le milieu de la restauration",
        meaning: "the restaurant industry",
        meaningPt: "o setor de restaurantes",
      },
      {
        term: "la pause de midi",
        meaning: "the lunch break",
        meaningPt: "o intervalo do almoço",
      },
      {
        term: "travailler de chez soi",
        meaning: "to work from home",
        meaningPt: "trabalhar de casa",
      },
    ],
    comprehension: [
      {
        question: "Pourquoi l'homme qui va dans un restaurant étoilé y va-t-il aujourd'hui ?",
        options: [
          "Pour fêter l'anniversaire de sa sœur.",
          "Parce qu'il travaille dans la restauration et profite de son jour de repos pour trouver des idées.",
          "Parce qu'il a gagné une invitation gratuite à un concours.",
        ],
        correctIndex: 1,
        explanation:
          "Il explique que ce n'est pas une occasion spéciale : il travaille dans la restauration, ne travaille pas aujourd'hui, et aime découvrir de bons restaurants pour trouver des idées.",
        explanationPt:
          "Ele conta que não é uma data especial: trabalha no ramo de restaurantes, está de folga hoje e gosta de conhecer bons lugares para buscar ideias.",
      },
      {
        question: "Pourquoi le parent interviewé retrouve-t-il son fils près de la Sorbonne ?",
        options: [
          "Pour déjeuner ensemble pendant une pause, alors que son fils prépare son mémoire de master.",
          "Pour assister à la soutenance officielle du mémoire de son fils.",
          "Pour l'aider à déménager dans un nouvel appartement.",
        ],
        correctIndex: 0,
        explanation:
          "Il précise qu'il n'assiste pas à la soutenance : il retrouve simplement son fils pour déjeuner ensemble pendant que celui-ci travaille sur son mémoire.",
        explanationPt:
          "Ele esclarece que não vai assistir à defesa: vai apenas almoçar com o filho durante uma pausa enquanto ele escreve a dissertação de mestrado.",
      },
      {
        question: "Pourquoi la personne interviewée vers la fin préfère-t-elle travailler de chez elle en ce moment ?",
        options: [
          "Parce que son bureau est définitivement fermé.",
          "Parce qu'elle habite loin de Paris.",
          "Parce que c'est très calme en ce moment, avant de reprendre au bureau dans une ou deux semaines.",
        ],
        correctIndex: 2,
        explanation:
          "Elle faisait quelques petites courses pendant sa pause de midi et explique qu'elle préfère travailler de chez elle car c'est très calme en ce moment.",
        explanationPt:
          "Ela saiu para fazer pequenas compras no intervalo do almoço e explica que prefere trabalhar de casa por estar bem tranquilo no momento, antes de voltar ao escritório em uma ou duas semanas.",
      },
    ],
  },
  {
    id: "fr-ef-french-happy",
    language: "FR",
    origin: "curated",
    youtubeId: "cXssr8PPRp0",
    channel: "Easy French",
    durationLabel: "3 min clip",
    startSeconds: 8,
    endSeconds: 188,
    levelBadge: "Steady (B1)",
    title: "Qu'est-ce qui rend les Français heureux ?",
    englishTitle: "What makes the French happy?",
    portugueseTitle: "O que faz os franceses felizes?",
    keyPhrases: [
      {
        term: "rendre quelqu'un heureux",
        meaning: "to make someone happy",
        meaningPt: "fazer alguém feliz",
      },
      {
        term: "les petits plaisirs du quotidien",
        meaning: "the little pleasures of daily life",
        meaningPt: "os pequenos prazeres do dia a dia",
      },
      {
        term: "se poser",
        meaning: "to slow down and unwind",
        meaningPt: "descansar e desacelerar",
      },
      {
        term: "remplir de bonheur",
        meaning: "to fill with happiness",
        meaningPt: "encher de felicidade",
      },
      {
        term: "donner du sens à la vie",
        meaning: "to give meaning to life",
        meaningPt: "dar sentido à vida",
      },
    ],
    comprehension: [
      {
        question: "Pourquoi le deuxième homme interviewé ne travaille-t-il pas aujourd'hui ?",
        options: [
          "Il est en vacances scolaires d'été pour deux mois.",
          "Il vient de déménager à Grenoble.",
          "Il a pris quelques jours de repos pour sortir de la routine et se poser.",
        ],
        correctIndex: 2,
        explanation:
          "Il explique que ce ne sont pas de vraies vacances : il prend quelques jours parce qu'il en avait marre du rythme boulot-dodo et que ça fait du bien de se poser.",
        explanationPt:
          "Ele conta que não está de férias oficiais: tirou alguns dias porque estava cansado da rotina trabalho-casa e precisava desacelerar.",
      },
      {
        question: "Qu'est-ce qui remplit de bonheur la femme artiste interviewée vers 1 minute ?",
        options: [
          "L'art, voir des expositions, peindre et dessiner.",
          "Jouer au football avec ses amis le week-end.",
          "Prendre l'avion pour aller au soleil en hiver.",
        ],
        correctIndex: 0,
        explanation:
          "Elle est artiste et raconte que voir des expos, peindre et dessiner la remplit de bonheur et donne du sens à la vie.",
        explanationPt:
          "Ela é artista e diz que ver exposições, pintar e desenhar a enche de felicidade e dá sentido à vida.",
      },
      {
        question: "Quels petits détails simples du quotidien la personne vers 2 min 40 cite-t-elle ?",
        options: [
          "Les cafés chics et les grands magasins du centre.",
          "Le ciel et les petites fleurs par terre.",
          "Les concerts de musique classique dans le métro.",
        ],
        correctIndex: 1,
        explanation:
          "Elle mentionne le ciel et les petites fleurs par terre, et ajoute que regarder le ciel l'aide à bien commencer la journée.",
        explanationPt:
          "Ela cita o céu e as florzinhas no chão, e acrescenta que olhar para o céu ajuda a começar bem o dia.",
      },
    ],
  },
  {
    id: "fr-ef-paris-style",
    language: "FR",
    origin: "curated",
    youtubeId: "C2nA_FSX97M",
    channel: "Easy French",
    durationLabel: "3 min clip",
    startSeconds: 8,
    endSeconds: 188,
    levelBadge: "Stretch (B1+)",
    title: "Le style vestimentaire à Paris",
    englishTitle: "Paris street style explained by locals",
    portugueseTitle: "O estilo das ruas de Paris explicado por locais",
    keyPhrases: [
      {
        term: "chic et décontracté",
        meaning: "smart casual (dressy yet relaxed)",
        meaningPt: "chique e descontraído",
      },
      {
        term: "élégant, l'air de rien",
        meaning: "effortlessly elegant",
        meaningPt: "elegante sem parecer esforçado",
      },
      {
        term: "être présentable",
        meaning: "to look put-together / presentable",
        meaningPt: "estar bem arrumado / apresentável",
      },
      {
        term: "des chaussures en cuir",
        meaning: "leather shoes",
        meaningPt: "sapatos de couro",
      },
      {
        term: "avoir sa petite touche",
        meaning: "to have its own personal touch",
        meaningPt: "ter seu próprio toque pessoal",
      },
    ],
    comprehension: [
      {
        question: "Comment l'homme interviewé vers 50 secondes décrit-il le style parisien ?",
        options: [
          "Un mélange chic et décontracté, élégant mais l'air de rien.",
          "Un style uniquement sportif composé de survêtements et de baskets.",
          "Des costumes très stricts portés même le week-end.",
        ],
        correctIndex: 0,
        explanation:
          "Il décrit un mélange chic et décontracté, par exemple des chaussures en cuir habillées avec un jean large et une chemise ou une petite veste.",
        explanationPt:
          "Ele descreve uma mistura chique e descontraída, como sapatos de couro elegantes com jeans mais largo e camisa ou jaqueta leve.",
      },
      {
        question: "Quelle différence la personne venue de Belgique remarque-t-elle à Paris ?",
        options: [
          "Les Parisiens s'intéressent beaucoup moins à la mode qu'en Belgique.",
          "Tout le monde porte exactement les mêmes vêtements gris.",
          "Les gens accordent beaucoup plus d'importance à l'élégance et au fait d'être présentable.",
        ],
        correctIndex: 2,
        explanation:
          "Elle note qu'à Paris il y a davantage de personnes qui trouvent très important d'être bien habillé et présentable, avec aussi plus de passionnés de mode.",
        explanationPt:
          "Ela observa que em Paris as pessoas dão muito mais importância à elegância e a estar sempre bem apresentável.",
      },
      {
        question: "Selon la dernière personne du passage, pourquoi Paris est-elle une capitale de la mode ?",
        options: [
          "Parce qu'un seul style traditionnel domine toute la ville.",
          "Parce que la ville est cosmopolite et mélange plein de styles qui ont chacun leur petite touche.",
          "Parce que les vêtements y coûtent moins cher qu'ailleurs en Europe.",
        ],
        correctIndex: 1,
        explanation:
          "Elle explique qu'il n'existe plus un seul style parisien, mais un mélange cosmopolite de nombreux styles, chacun avec sa petite touche singulière.",
        explanationPt:
          "Ela explica que não existe mais um único estilo parisiense, e sim uma mistura cosmopolita de vários estilos, cada um com seu toque único.",
      },
    ],
  },
  // --- Easy Japanese (trimmed 3-minute street interviews on Easy Languages) ---
  {
    id: "jp-ej-happy",
    language: "JP",
    origin: "curated",
    youtubeId: "D8A2q3awnsU",
    channel: "Easy Languages",
    durationLabel: "3 min clip",
    startSeconds: 8,
    endSeconds: 188,
    levelBadge: "Steady (N4)",
    title: "何があなたを幸せにしますか？",
    englishTitle: "What makes you happy?",
    portugueseTitle: "O que faz você feliz?",
    keyPhrases: [
      {
        term: "幸せ（しあわせ）",
        meaning: "happy, happiness",
        meaningPt: "feliz, felicidade",
      },
      {
        term: "普段（ふだん）",
        meaning: "usually, in daily life",
        meaningPt: "normalmente, no dia a dia",
      },
      {
        term: "部活（ぶかつ）",
        meaning: "school club activities",
        meaningPt: "atividades de clube escolar",
      },
      {
        term: "給料日（きゅうりょうび）",
        meaning: "payday",
        meaningPt: "dia de pagamento",
      },
      {
        term: "温泉（おんせん）",
        meaning: "hot spring (onsen)",
        meaningPt: "águas termais (onsen)",
      },
    ],
    comprehension: [
      {
        question:
          "ソフト部[ぶ]の学生[がくせい]は、どんな時[とき]に幸[しあわ]せを感[かん]じると言[い]っていますか。",
        options: [
          "学校[がっこう]のテストで百点[ひゃくてん]を取[と]った時[とき]。",
          "部活[ぶかつ]で勝[か]った時[とき]。",
          "長[なが]い休[やす]みに旅行[りょこう]へ行[い]った時[とき]。",
        ],
        correctIndex: 1,
        explanation:
          "When asked what makes her happy, the student in the softball club answers when they win in club activities.",
        explanationPt:
          "Quando perguntada sobre o que a deixa feliz, a estudante do clube de softbol responde que é quando vencem nas atividades do clube.",
      },
      {
        question:
          "甘[あま]いものをいっぱい食[た]べられた時[とき]が幸[しあわ]せだと言[い]った人[ひと]は、さっき何[なに]を食[た]べましたか。",
        options: ["メロンパン。", "アイスクリーム。", "いちごのケーキ。"],
        correctIndex: 0,
        explanation:
          "She says she feels happy when she can eat lots of sweets, and mentions she just ate a melonpan from nearby.",
        explanationPt:
          "Ela diz que fica feliz quando pode comer bastante doce e comenta que acabou de comer um melonpan ali por perto.",
      },
      {
        question:
          "最後[さいご]の方[ほう]でインタビューされたお父[とう]さんは、どんな時[とき]が幸[しあわ]せだと言[い]っていますか。",
        options: [
          "仕事[しごと]が早[はや]く終[お]わって一人[ひとり]で寝[ね]る時[とき]。",
          "休[やす]みの日[ひ]に温泉[おんせん]に入[はい]る時[とき]。",
          "奥[おく]さん（女房[にょうぼう]）と一緒[いっしょ]にいる時[とき]。",
        ],
        correctIndex: 2,
        explanation:
          "Near the end of the clip, the father smiles and says that simply being together with his wife makes him happy.",
        explanationPt:
          "Perto do fim do trecho, o pai sorri e diz que basta estar junto da esposa para ser feliz.",
      },
    ],
  },
  {
    id: "jp-ej-rain",
    language: "JP",
    origin: "curated",
    youtubeId: "XneUvKLO06o",
    channel: "Easy Languages",
    durationLabel: "3 min clip",
    startSeconds: 8,
    endSeconds: 188,
    levelBadge: "Steady (N4)",
    title: "日本の雨の日",
    englishTitle: "Rain in Japan",
    portugueseTitle: "Dias de chuva no Japão",
    keyPhrases: [
      {
        term: "心が落ち着く（こころがおちつく）",
        meaning: "to feel calm and relaxed",
        meaningPt: "sentir-se calmo e relaxado",
      },
      {
        term: "じめじめする",
        meaning: "to feel damp and humid",
        meaningPt: "ficar úmido e abafado",
      },
      {
        term: "びしょ濡れ（びしょぬれ）",
        meaning: "soaking wet, drenched",
        meaningPt: "encharcado",
      },
      {
        term: "滑って転ぶ（すべってころぶ）",
        meaning: "to slip and fall",
        meaningPt: "escorregar e cair",
      },
      {
        term: "憂鬱（ゆううつ）",
        meaning: "gloomy, downhearted",
        meaningPt: "melancólico, desanimado",
      },
    ],
    comprehension: [
      {
        question:
          "雨[あめ]の日[ひ]が大好[だいす]きだと言[い]った女性[じょせい]は、どうして雨[あめ]が好[す]きなのですか。",
        options: [
          "雨[あめ]の日[ひ]はお店[みせ]が空[す]いていて買[か]い物[もの]しやすいから。",
          "雨[あめ]の日[ひ]は学校[がっこう]や仕事[しごと]が休[やす]みになるから。",
          "心[こころ]が休[やす]まって、落[お]ち着[つ]くから。",
        ],
        correctIndex: 2,
        explanation:
          "She says she loves the sound of rain on her umbrella and that rainy days make her feel relaxed and calm (心が休まる, 心が落ち着く).",
        explanationPt:
          "Ela diz que adora o som da chuva no guarda-chuva e que os dias de chuva fazem a mente descansar e se acalmar (心が休まる, 心が落ち着く).",
      },
      {
        question:
          "雨[あめ]の日[ひ]が嫌[きら]いな理由[りゆう]として、インタビューで挙[あ]げられたものはどれですか。",
        options: [
          "電車[でんしゃ]がいつも止[と]まって家[いえ]に帰[かえ]れないこと。",
          "じめじめして、びしょ濡[ぬ]れになったり滑[すべ]って転[ころ]んだりすること。",
          "雨[あめ]の音[おと]がうるさくて夜[よる]まったく眠[ねむ]れないこと。",
        ],
        correctIndex: 1,
        explanation:
          "Interviewees mention feeling damp and humid (じめじめする), getting soaking wet (びしょ濡れ), and even slipping and falling while walking.",
        explanationPt:
          "Os entrevistados citam o clima úmido e abafado (じめじめする), ficar encharcado (びしょ濡れ) e até escorregar e cair caminhando.",
      },
      {
        question:
          "雨[あめ]の今日[きょう]、二人[ふたり]連[づ]れの人[ひと]たちは何[なに]をしてきましたか。",
        options: [
          "映画[えいが]を見[み]てきた。",
          "公園[こうえん]でピクニックをしてきた。",
          "美術館[びじゅつかん]で絵[え]を見[み]てきた。",
        ],
        correctIndex: 0,
        explanation:
          "When asked how they spend rainy days, the pair says that today they went to see a movie together (今日は映画を見てきた).",
        explanationPt:
          "Quando perguntados sobre como passam dias chuvosos, os dois contam que hoje foram assistir a um filme (今日は映画を見てきた).",
      },
    ],
  },
  {
    id: "jp-ej-christmas",
    language: "JP",
    origin: "curated",
    youtubeId: "7OAuokdCp8s",
    channel: "Easy Languages",
    durationLabel: "3 min clip",
    startSeconds: 8,
    endSeconds: 188,
    levelBadge: "Steady (N4)",
    title: "日本のクリスマス",
    englishTitle: "Christmas in Japan",
    portugueseTitle: "O Natal no Japão",
    keyPhrases: [
      {
        term: "ご予定（ごよてい）",
        meaning: "plans, schedule (polite)",
        meaningPt: "planos, programação (forma educada)",
      },
      {
        term: "卒論（そつろん）",
        meaning: "graduation thesis",
        meaningPt: "trabalho de conclusão de curso (TCC)",
      },
      {
        term: "過ごす（すごす）",
        meaning: "to spend time",
        meaningPt: "passar o tempo",
      },
      {
        term: "理想（りそう）",
        meaning: "ideal",
        meaningPt: "ideal",
      },
      {
        term: "恋人（こいびと）",
        meaning: "partner, boyfriend or girlfriend",
        meaningPt: "namorado ou namorada",
      },
    ],
    comprehension: [
      {
        question:
          "クリスマスに家[いえ]から出[で]られないと言[い]った学生[がくせい]は、どうしてですか。",
        options: [
          "アルバイトが忙[いそが]しくて休[やす]みが取[と]れないから。",
          "卒論[そつろん]がまだ終[お]わっていないから。",
          "家族[かぞく]と家[いえ]でパーティーを準備[じゅんび]するから。",
        ],
        correctIndex: 1,
        explanation:
          "When asked about Christmas plans, the student answers that their graduation thesis (卒論) is not finished yet, so they cannot leave the house.",
        explanationPt:
          "Quando perguntado sobre os planos de Natal, o estudante responde que o trabalho de conclusão (卒論) ainda não acabou, então não pode sair de casa.",
      },
      {
        question:
          "クリスマスに食[た]べたいものとして、たくさんの人[ひと]が挙[あ]げた定番[ていばん]の組[く]み合[あ]わせはどれですか。",
        options: [
          "お寿司[すし]とみそ汁[しる]。",
          "ラーメンとギョーザ。",
          "ケーキとチキン。",
        ],
        correctIndex: 2,
        explanation:
          "Interviewees repeatedly mention cake and chicken (including KFC), summing it up with やっぱりケーキとチキンですよね (definitely cake and chicken).",
        explanationPt:
          "Os entrevistados citam repetidamente bolo e frango (incluindo KFC), resumindo com やっぱりケーキとチキンですよね (com certeza bolo e frango).",
      },
      {
        question:
          "理想[りそう]のクリスマスの過[す]ごし方[かた]として、ある人[ひと]はどこへ行[い]きたいと言[い]いましたか。",
        options: [
          "ユニバーサル（USJ）。",
          "北海道[ほっかいどう]のスキー場[じょう]。",
          "京都[きょうと]の静[しず]かなお寺[てら]。",
        ],
        correctIndex: 0,
        explanation:
          "One speaker says their ideal way to spend Christmas is going to Universal Studios Japan (ユニバーサル / USJ).",
        explanationPt:
          "Um dos entrevistados diz que seu jeito ideal de passar o Natal é ir ao Universal Studios Japan (ユニバーサル / USJ).",
      },
    ],
  },
  {
    id: "jp-ej-student-life",
    language: "JP",
    origin: "curated",
    youtubeId: "_p1hJg0D5QE",
    channel: "Easy Languages",
    durationLabel: "3 min clip",
    startSeconds: 8,
    endSeconds: 188,
    levelBadge: "Steady (N4)",
    title: "日本の学生生活",
    englishTitle: "Student life in Japan",
    portugueseTitle: "Vida estudantil no Japão",
    keyPhrases: [
      {
        term: "サークル",
        meaning: "university club or activity circle",
        meaningPt: "clube universitário ou grupo de atividades",
      },
      {
        term: "賄い（まかない）",
        meaning: "free staff meal at a restaurant job",
        meaningPt: "refeição de funcionários em restaurante",
      },
      {
        term: "大学生（だいがくせい）",
        meaning: "university student",
        meaningPt: "estudante universitário",
      },
      {
        term: "大学受験（だいがくじゅけん）",
        meaning: "university entrance exams",
        meaningPt: "vestibular, exame de admissão universitária",
      },
      {
        term: "自習室（じしゅうしつ）",
        meaning: "self-study room",
        meaningPt: "sala de estudos individuais",
      },
    ],
    comprehension: [
      {
        question:
          "そば屋[や]でバイトをしている学生[がくせい]は、どうしてバイトが楽[たの]しいと言[い]っていますか。",
        options: [
          "時給[じきゅう]が高[たか]くて、すぐに旅行[りょこう]へ行[い]けるから。",
          "お客[きゃく]さんがほとんど来[こ]なくて、勉強[べんきょう]ができるから。",
          "賄[まかな]いでいつも豪華[ごうか]なおそばを食[た]べられるから。",
        ],
        correctIndex: 2,
        explanation:
          "She says she works at a soba restaurant and loves the job because the staff meal (賄い) always lets her eat deluxe soba.",
        explanationPt:
          "Ela conta que trabalha em um restaurante de soba e acha o trabalho divertido porque sempre come um soba caprichado na refeição de funcionários (賄い).",
      },
      {
        question:
          "部活[ぶかつ]が楽[たの]しいと答[こた]えた学生[がくせい]は、何部[なにぶ]に入[はい]っていますか。",
        options: [
          "バレーボール部[ぶ]。",
          "サッカー部[ぶ]。",
          "水泳部[すいえいぶ]。",
        ],
        correctIndex: 0,
        explanation:
          "When asked what she enjoys most, she answers her club activities and specifies the volleyball club (バレーボール部).",
        explanationPt:
          "Quando perguntada sobre o que mais gosta na faculdade, ela responde que é o clube e especifica o clube de vôlei (バレーボール部).",
      },
      {
        question:
          "高校[こうこう]の時[とき]、大学受験[だいがくじゅけん]のためにどんなふうに勉強[べんきょう]していたと言[い]っていますか。",
        options: [
          "学校[がっこう]が終[お]わったらすぐ家[いえ]に帰[かえ]って、毎日[まいにち]ゲームをしていた。",
          "授業[じゅぎょう]の後[あと]は八時[はちじ]ごろまで自習室[じしゅうしつ]で勉強[べんきょう]し、家[いえ]でも食[た]べて寝[ね]る以外[いがい]は基本[きほん]勉強[べんきょう]していた。",
          "テストの前日[ぜんじつ]だけ、友達[ともだち]とカフェで一時間[いちじかん]くらい勉強[べんきょう]していた。",
        ],
        correctIndex: 1,
        explanation:
          "He explains that after classes he stayed in the study room until around 8 p.m., then went home, ate, and studied again, doing little besides eating, sleeping, and studying.",
        explanationPt:
          "Ele explica que depois das aulas ficava na sala de estudos até por volta das 20h, ia para casa, jantava e voltava a estudar, fazendo praticamente só comer, dormir e estudar.",
      },
    ],
  },
  {
    id: "jp-ej-transport",
    language: "JP",
    origin: "curated",
    youtubeId: "1cncN37SLuI",
    channel: "Easy Languages",
    durationLabel: "3 min clip",
    startSeconds: 8,
    endSeconds: 188,
    levelBadge: "Stretch (N3)",
    title: "日本の公共交通機関",
    englishTitle: "Public transportation in Japan",
    portugueseTitle: "Transporte público no Japão",
    keyPhrases: [
      {
        term: "気が楽（きがらく）",
        meaning: "feeling at ease, relaxed",
        meaningPt: "sentir-se à vontade, tranquilo",
      },
      {
        term: "時間通り（じかんどおり）",
        meaning: "right on time",
        meaningPt: "pontualmente no horário",
      },
      {
        term: "通勤時間（つうきんじかん）",
        meaning: "commute time to work",
        meaningPt: "tempo de trajeto até o trabalho",
      },
      {
        term: "ぼーっとする",
        meaning: "to zone out, space out",
        meaningPt: "ficar distraído, no mundo da lua",
      },
      {
        term: "ぎゅうぎゅう詰め（ぎゅうぎゅうづめ）",
        meaning: "packed tightly like sardines",
        meaningPt: "lotado feito sardinha",
      },
    ],
    comprehension: [
      {
        question:
          "電車[でんしゃ]よりバスが好[す]きだと答[こた]えた女性[じょせい]は、どんな理由[りゆう]を話[はな]していましたか。",
        options: [
          "バスの方[ほう]が運賃[うんちん]が安[やす]くて、トイレもあるから。",
          "知[し]らない人[ひと]と向[む]き合[あ]わなくて済[す]むので、気[き]が楽[らく]だから。",
          "バスは雨[あめ]の日[ひ]でも絶対[ぜったい]に遅[おく]れないから。",
        ],
        correctIndex: 1,
        explanation:
          "She says she prefers buses because you face forward rather than sitting across from strangers, which makes her feel much more at ease (気が楽).",
        explanationPt:
          "Ela diz que prefere o ônibus porque não precisa ficar de frente para desconhecidos, o que a deixa bem mais à vontade (気が楽).",
      },
      {
        question:
          "電車[でんしゃ]のいいところとして、インタビューで挙[あ]げられたのはどれですか。",
        options: [
          "時間通[じかんどお]りに来[く]てスケジュールが組[く]みやすく、景色[けしき]が見[み]られたりトイレがあったりすること。",
          "家[いえ]の玄関[げんかん]のすぐ前[まえ]まで停[と]まってくれること。",
          "朝[あさ]のラッシュでも必[かなら]ず席[せき]に座[すわ]れること。",
        ],
        correctIndex: 0,
        explanation:
          "Interviewees praise trains for running right on schedule (making it easy to plan arrival times), letting you see the scenery, being affordable on JR, and having onboard restrooms.",
        explanationPt:
          "Os entrevistados elogiam os trens por chegarem no horário (facilitando planejar a agenda), permitirem ver a paisagem, terem bom preço na JR e contarem com banheiro.",
      },
      {
        question:
          "朝[あさ]のラッシュで「ぎゅうぎゅう詰[づ]め」になると話[はな]した男性[だんせい]は、どのくらいの時間[じかん]その状況[じょうきょう]が続[つづ]くと言[い]っていますか。",
        options: [
          "約[やく]十分[じゅっぷん]くらい。",
          "約[やく]二時間[にじかん]くらい。",
          "約[やく]四十分[よんじゅっぷん]くらい。",
        ],
        correctIndex: 2,
        explanation:
          "He says his morning commute is always packed tight (ぎゅうぎゅう詰め) and stays that way for about 40 minutes (約40分ぐらい).",
        explanationPt:
          "Ele conta que o trajeto da manhã é sempre superlotado (ぎゅうぎゅう詰め) e continua assim por cerca de 40 minutos (約40分ぐらい).",
      },
    ],
  },
  {
    id: "jp-ej-onomatopoeia",
    language: "JP",
    origin: "curated",
    youtubeId: "63epkh7SR98",
    channel: "Easy Languages",
    durationLabel: "3 min clip",
    startSeconds: 8,
    endSeconds: 188,
    levelBadge: "Stretch (N3)",
    title: "日本語のオノマトペ",
    englishTitle: "Japanese onomatopoeia",
    portugueseTitle: "Onomatopeias em japonês",
    keyPhrases: [
      {
        term: "使い分ける（つかいわける）",
        meaning: "to use different words according to subtle nuance",
        meaningPt: "usar expressões diferentes conforme a nuance",
      },
      {
        term: "シパシパする",
        meaning: "dry, irritated, blinking feeling in the eyes",
        meaningPt: "sensação de olho seco ou incomodado",
      },
      {
        term: "フラフラする",
        meaning: "to feel dizzy, lightheaded, or unsteady",
        meaningPt: "sentir-se tonto ou cambaleante",
      },
      {
        term: "もじもじする",
        meaning: "to fidget shyly or hesitate",
        meaningPt: "ficar sem jeito, acanhado ou hesitante",
      },
      {
        term: "こそこそする",
        meaning: "to act sneakily, trying not to be seen",
        meaningPt: "agir escondido, tentando não ser visto",
      },
    ],
    comprehension: [
      {
        question:
          "「フラフラ」は、どんな時[とき]に使[つか]う言葉[ことば]だと説明[せつめい]されていますか。",
        options: [
          "具合[ぐあい]が悪[わる]い時[とき]や貧血[ひんけつ]で、まっすぐ立[た]っていられない時[とき]。",
          "目[め]にコンタクトが合[あ]わなくて気[き]になる時[とき]。",
          "楽[たの]しい旅行[りょこう]の前[まえ]に気持[きも]ちが高[たか]まる時[とき]。",
        ],
        correctIndex: 0,
        explanation:
          "Interviewees explain that フラフラ describes feeling unwell or having anemia (貧血), when you cannot stand straight.",
        explanationPt:
          "Os entrevistados explicam que フラフラ descreve quando a pessoa está passando mal ou com anemia (貧血) e não consegue ficar de pé direito.",
      },
      {
        question:
          "「もじもじ」する場面[ばめん]として、学生[がくせい]たちが話[はな]した例[れい]はどれですか。",
        options: [
          "テストで悪[わる]い点[てん]を取[と]って親[おや]に隠[かく]す時[とき]。",
          "おなかが空[す]いてレストランを探[さが]して歩[ある]く時[とき]。",
          "あまり仲良[なかよ]くない友達[ともだち]を遊[あそ]びに誘[さそ]って、断[ことわ]られるかなと恥[は]ずかしくなる時[とき]。",
        ],
        correctIndex: 2,
        explanation:
          "After describing もじもじ as feeling shy or embarrassed (恥ずかしい, 照れてる), they give the example of nervously inviting someone you are not very close with to hang out, worrying they might turn you down.",
        explanationPt:
          "Depois de descrever もじもじ como sentir vergonha ou acanhamento (恥ずかしい, 照れてる), elas dão o exemplo de convidar alguém pouco próximo para sair com receio de ouvir um não.",
      },
      {
        question:
          "「こそこそ」について、インタビューされた人[ひと]はどんなイメージだと言[い]っていますか。",
        options: [
          "川[かわ]の水[みず]が太陽[たいよう]に当[あ]たって光[ひか]っているイメージ。",
          "悪[わる]いことをして見[み]つかりたくない時[とき]の、大胆[だいたん]の真逆[まぎゃく]のイメージ。",
          "みんなの前[まえ]で堂々[どうどう]と意見[いけん]を話[はな]すイメージ。",
        ],
        correctIndex: 1,
        explanation:
          "The speakers describe こそこそ as sneaking around after doing something wrong, wanting to hide and not get caught, calling it the exact opposite of bold (大胆の真逆).",
        explanationPt:
          "Os entrevistados descrevem こそこそ como agir escondido depois de fazer algo errado, sem querer ser descoberto, chamando isso de o oposto exato de ousado (大胆の真逆).",
      },
    ],
  },
  {
    id: "jp-ej-slang",
    language: "JP",
    origin: "curated",
    youtubeId: "qK--SAlGD0Q",
    channel: "Easy Languages",
    durationLabel: "3 min clip",
    startSeconds: 8,
    endSeconds: 188,
    levelBadge: "Stretch (N3)",
    title: "日本語のスラング",
    englishTitle: "Japanese slang words",
    portugueseTitle: "Gírias em japonês",
    keyPhrases: [
      {
        term: "メモる",
        meaning: "to jot down, take a note (メモする)",
        meaningPt: "anotar, fazer uma anotação (メモする)",
      },
      {
        term: "ダブる",
        meaning: "to get a duplicate or overlap",
        meaningPt: "sair repetido ou duplicar",
      },
      {
        term: "ググる",
        meaning: "to Google, search online (検索する)",
        meaningPt: "pesquisar no Google (検索する)",
      },
      {
        term: "パクる",
        meaning: "to copy or rip off someone else's thing",
        meaningPt: "copiar ou plagiar algo de alguém",
      },
      {
        term: "ミスる",
        meaning: "to make a mistake, mess up (失敗する)",
        meaningPt: "errar, cometer um erro (失敗する)",
      },
    ],
    comprehension: [
      {
        question:
          "「メモる」を使[つか]った例文[れいぶん]として、インタビューされた人[ひと]は何[なに]と言[い]いましたか。",
        options: [
          "「明日[あした]の時間割[じかんわり]をメモる」。",
          "「先生[せんせい]の電話番号[でんわばんごう]をメモる」。",
          "「買[か]い物[もの]のリストをメモる」。",
        ],
        correctIndex: 0,
        explanation:
          "When asked for an example sentence using メモる (to take notes), she says 明日の時間割をメモる (jot down tomorrow's class schedule).",
        explanationPt:
          "Quando pedem uma frase de exemplo com メモる (anotar), ela diz 明日の時間割をメモる (anotar a grade de horários de amanhã).",
      },
      {
        question:
          "「ダブる」は、どんな時[とき]に使[つか]う言葉[ことば]だと説明[せつめい]されていますか。",
        options: [
          "インターネットで言葉[ことば]の意味[いみ]を検索[けんさく]する時[とき]。",
          "人[ひと]のアイデアや作品[さくひん]を真似[まね]する時[とき]。",
          "ガチャガチャなどで同[おな]じものが出[で]てきた時[とき]。",
        ],
        correctIndex: 2,
        explanation:
          "The speakers explain that you say ダブった when you get the same item twice, such as from a gachagacha capsule toy machine.",
        explanationPt:
          "Os entrevistados explicam que se diz ダブった quando sai o mesmo item repetido, como em uma máquina de gachagacha.",
      },
      {
        question:
          "「ミスる」を使[つか]う例[れい]として、どんな場面[ばめん]が挙[あ]げられましたか。",
        options: [
          "電車[でんしゃ]に乗[の]り遅[おく]れて学校[がっこう]に遅刻[ちこく]した時[とき]。",
          "LINEなどで文字[もじ]を打[う]ち間違[まちが]えた時[とき]。",
          "携帯[けいたい]電話[でんわ]を家[いえ]に忘[わす]れた時[とき]。",
        ],
        correctIndex: 1,
        explanation:
          "After defining ミスる as making a mistake (失敗する), they give the example of making a typo while messaging on LINE.",
        explanationPt:
          "Depois de definir ミスる como errar (失敗する), eles citam o exemplo de digitar errado ao mandar mensagem no LINE.",
      },
    ],
  },
  {
    id: "jp-ej-typical",
    language: "JP",
    origin: "curated",
    youtubeId: "qzzweIQoIOU",
    channel: "Easy Languages",
    durationLabel: "3 min clip",
    startSeconds: 8,
    endSeconds: 188,
    levelBadge: "Stretch (N3)",
    title: "典型的な日本",
    englishTitle: "Typical Japanese habits",
    portugueseTitle: "Hábitos tipicamente japoneses",
    keyPhrases: [
      {
        term: "新鮮（しんせん）",
        meaning: "fresh (e.g. fresh fish)",
        meaningPt: "fresco (ex: peixe fresco)",
      },
      {
        term: "和食（わしょく）",
        meaning: "traditional Japanese cuisine",
        meaningPt: "culinária tradicional japonesa",
      },
      {
        term: "思いやり（おもいやり）",
        meaning: "thoughtfulness, consideration for others",
        meaningPt: "consideração, empatia pelos outros",
      },
      {
        term: "気遣い（きづかい）",
        meaning: "care, attentiveness to others",
        meaningPt: "cuidado, atenção ao próximo",
      },
      {
        term: "表現が豊か（ひょうげんがゆたか）",
        meaning: "rich in expressions",
        meaningPt: "rico em expressões",
      },
    ],
    comprehension: [
      {
        question:
          "最初[さいしょ]にインタビューされた人[ひと]は、日本[にほん]のどんなところが一番[いちばん]いいと言[い]っていますか。",
        options: [
          "電車[でんしゃ]やバスがとても安[やす]くて便利[べんり]なところ。",
          "高[たか]い山[やま]がたくさんあってスキーができるところ。",
          "周[まわ]りが海[うみ]なので、新鮮[しんせん]な魚[さかな]がいつでも手[て]に入[はい]るところ。",
        ],
        correctIndex: 2,
        explanation:
          "He says that because Japan is surrounded by the sea, being able to get fresh fish anytime (新鮮な魚がいつでも手に入る) is its best feature.",
        explanationPt:
          "Ele diz que, como o Japão é cercado pelo mar, o melhor ponto é poder encontrar peixe fresco a qualquer momento (新鮮な魚がいつでも手に入る).",
      },
      {
        question:
          "「思[おも]いやり」のひとつの例[れい]として、インタビューされた男性[だんせい]は何[なに]を挙[あ]げましたか。",
        options: [
          "食事[しょくじ]に行[い]った時[とき]、作[つく]った人[ひと]のために残[のこ]さず食[た]べること。",
          "毎日[まいにち]朝早[あさはや]く起[お]きて近所[きんじょ]の道[みち]を掃除[そうじ]すること。",
          "外国[がいこく]の友達[ともだち]に手紙[てがみ]をたくさん書[か]くこと。",
        ],
        correctIndex: 0,
        explanation:
          "He explains that eating out and finishing your meal without leaving leftovers (残さないで食べてくる) is one example of 思いやり toward the person who cooked it.",
        explanationPt:
          "Ele explica que, ao comer fora, terminar a refeição sem deixar sobras (残さないで食べてくる) é um exemplo de 思いやり por quem preparou a comida.",
      },
      {
        question:
          "日本語[にほんご]の表現[ひょうげん]が豊[ゆた]かだという例[れい]として、何[なに]について十種類[じゅっしゅるい]くらいの言[い]い方[かた]があると話[はな]していましたか。",
        options: [
          "雨[あめ]の降[ふ]り方[かた]。",
          "雪[ゆき]の言[い]い方[かた]。",
          "風[かぜ]の強[つよ]さ。",
        ],
        correctIndex: 1,
        explanation:
          "He points out that Japanese has around ten different ways to talk about snow (such as 細雪 and 淡雪), which shows how rich its expressions are.",
        explanationPt:
          "Ele comenta que o japonês tem cerca de dez jeitos diferentes de falar sobre neve (como 細雪 e 淡雪), o que mostra como suas expressões são ricas.",
      },
    ],
  },
];
