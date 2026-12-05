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
 * French features official "1 jour, 1 question" (@1jour1questionFR) explainers,
 * "Easy French" (@EasyFrench) street interviews, and "TED-Ed" French explainers.
 * Japanese features short N5/N4 Comprehensible Input videos (Daily Japanese with Naoko,
 * Japanese with Shun, Comprehensible Japanese / Chienowa, Nihongo no Jikan, Akane, and more).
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
  // --- Easy French (Paris street interviews) ---
  {
    id: "fr-ef-paris-like-dislike",
    language: "FR",
    origin: "curated",
    youtubeId: "At3ZJO0VVI4",
    channel: "Easy French",
    durationLabel: "8 min 38",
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
    durationLabel: "9 min 48",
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
    durationLabel: "8 min 50",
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
    durationLabel: "9 min 32",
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
          "La vidéo explique que Kanzi a utilisé un clavier de symboles abstraits dans l'ordre pour formuler des demandes, répondre à des questions et désigner des objets absents.",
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
          "Alors que les cris et gestes animaux correspondent en général à un nombre limité de messages précis, le langage humain offre une infinité de façons de partager des histoires, des idées ou le futur.",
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
          "Grâce à un tractus vocal optimal, la parole a libéré les mains pour fabriquer et utiliser des outils ou transporter des choses, ce qui a pu favoriser la domination de notre espèce.",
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
          "Le tapetum lucidum est une couche réfléchissante située derrière les photorécepteurs qui renvoie la lumière vers eux, créant l'effet brillant des yeux du chat dans le noir.",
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
          "Les photorécepteurs des crapauds sont 25 fois plus lents que ceux des humains et accumulent la lumière jusqu'à quatre secondes, ce qui ralentit leur réaction visuelle mais convient à leurs proies lentes.",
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
          "En combinant les signaux des photorécepteurs adjacents, le sphinx recueille davantage de photons au prix d'une baisse de détails fins, un équilibre suffisant pour repérer les fleurs.",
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
          "Dans les sociétés sédentaires agricoles, le mariage servait aussi à protéger la propriété des terres et des biens en définissant les enfants reconnus comme héritiers légitimes.",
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
          "La vidéo explique que cette pratique de polyandrie fraternelle empêchait la terre arable limitée d'être morcelée à chaque génération entre plusieurs ménages.",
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
          "C'est seulement au cours des deux derniers siècles que l'indépendance économique liée à l'industrialisation et les valeurs des Lumières ont placé l'amour et le bonheur personnel au centre du mariage.",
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
          "Les femmes ont préféré l'odeur des hommes aux molécules CMH différentes des leurs, car une plus grande diversité immunitaire offre un avantage de survie à la descendance.",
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
          "Les participants ayant tenu un café chaud ont décrit le personnage comme plus heureux, sociable, généreux et aimable que ceux qui avaient tenu un café glacé.",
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
          "La noradrénaline active le système combat-fuite, accélère le cœur, dilate les pupilles et améliore la mémoire, ce qui expliquerait pourquoi on n'oublie pas son premier baiser.",
        explanationPt:
          "A noradrenalina acelera o coração, libera energia, cria foco intenso e melhora a memória, ajudando a explicar por que as pessoas não esquecem o primeiro beijo.",
      },
    ],
  },
  // --- Japanese Comprehensible Input (Easy N5 and Steady N4) ---
  {
    id: "jp-ci-living-room",
    language: "JP",
    origin: "curated",
    youtubeId: "L8q4_kG1X5A",
    channel: "にほんごのじかん (Nihongo no Jikan)",
    durationLabel: "Short CI",
    levelBadge: "Easy (N5)",
    title: "わたしたちのリビング",
    englishTitle: "Our Living Room (Complete Beginner CI)",
    portugueseTitle: "Nossa sala de estar (iniciante)",
    keyPhrases: [
      { term: "リビング", meaning: "living room", meaningPt: "sala de estar" },
      { term: "テーブル", meaning: "table", meaningPt: "mesa" },
      { term: "ソファ", meaning: "sofa, couch", meaningPt: "sofá" },
      { term: "窓", meaning: "window", meaningPt: "janela" },
      { term: "明るい", meaning: "bright", meaningPt: "claro, iluminado" },
    ],
    transcript:
      "ゆっくり、やさしい日本語でリビングの中にあるものを紹介します。\n\nテーブルやソファ、窓の近くの物を指しながら話すので、絵や動きを見ながらそのまま聞いてみてください。\n\n「ここにある」「あそこにある」という場所の言い方に注目しましょう。",
  },
  {
    id: "jp-ci-drinks-story",
    language: "JP",
    origin: "curated",
    youtubeId: "BKSVFOVBuO0",
    channel: "Chienowa Japanese (CI)",
    durationLabel: "Short CI",
    levelBadge: "Easy (N5)",
    title: "飲み物のお話",
    englishTitle: "Visual Story: Drinks (Absolute Beginner)",
    portugueseTitle: "História visual: bebidas (iniciante)",
    keyPhrases: [
      { term: "飲み物", meaning: "drink, beverage", meaningPt: "bebida" },
      { term: "冷たい", meaning: "cold (to the touch / drinks)", meaningPt: "gelado, frio" },
      { term: "熱い", meaning: "hot (drinks / objects)", meaningPt: "quente" },
      { term: "お茶", meaning: "tea", meaningPt: "chá" },
      { term: "飲む", meaning: "to drink", meaningPt: "beber" },
    ],
    transcript:
      "絵を見ながら、いろいろな飲み物についてやさしい日本語で聞く動画です。\n\n冷たい飲み物と熱い飲み物、好きな飲み物を伝えるシンプルな文がたくさん出てきます。\n\n分からない言葉があっても止めずに、絵から意味を想像してみましょう。",
  },
  {
    id: "jp-ci-konbini-story",
    language: "JP",
    origin: "curated",
    youtubeId: "AfEEMzEtztw",
    channel: "Chienowa Japanese (CI)",
    durationLabel: "Short CI",
    levelBadge: "Easy (N5)",
    title: "コンビニのお話",
    englishTitle: "Story Listening: Convenience Store",
    portugueseTitle: "História curta: loja de conveniência",
    keyPhrases: [
      { term: "コンビニ", meaning: "convenience store", meaningPt: "loja de conveniência" },
      { term: "おにぎり", meaning: "rice ball", meaningPt: "bolinho de arroz" },
      { term: "選ぶ", meaning: "to choose", meaningPt: "escolher" },
      { term: "買う", meaning: "to buy", meaningPt: "comprar" },
      { term: "レジ", meaning: "cash register, checkout", meaningPt: "caixa" },
    ],
    transcript:
      "日本のコンビニで買い物をする短いお話です。\n\n飲み物やおにぎりを選んで、レジで買うまでの流れをゆっくりした日本語で聞けます。\n\n普段の買い物でよく使う基本の動詞に耳を慣らしましょう。",
  },
  {
    id: "jp-ci-tkg",
    language: "JP",
    origin: "curated",
    youtubeId: "riDaz7OMn74",
    channel: "Natural Japanese (NIJ)",
    durationLabel: "Short CI",
    levelBadge: "Easy (N5)",
    title: "たまごかけごはんを作ろう！",
    englishTitle: "Let’s Make Tamago Kake Gohan (TKG)",
    portugueseTitle: "Vamos fazer arroz com ovo (TKG)",
    keyPhrases: [
      { term: "卵", meaning: "egg", meaningPt: "ovo" },
      { term: "ご飯", meaning: "cooked rice, meal", meaningPt: "arroz cozido, refeição" },
      { term: "しょうゆ", meaning: "soy sauce", meaningPt: "molho de soja (shoyu)" },
      { term: "混ぜる", meaning: "to mix", meaningPt: "misturar" },
      { term: "朝ご飯", meaning: "breakfast", meaningPt: "café da manhã" },
      { term: "いただきます", meaning: "phrase said before eating", meaningPt: "bom apetite (antes de comer)" },
    ],
    transcript:
      "日本の簡単な朝ご飯、たまごかけごはんを作る動画です。\n\nご飯に卵をのせて、しょうゆをかけて混ぜます。\n\n「最近よく朝ご飯に食べています。いただきます。おいしいです。」といった日常の自然な表現が出てきます。",
  },
  {
    id: "jp-shun-friend-chat",
    language: "JP",
    origin: "curated",
    youtubeId: "zjDNlP3GpjE",
    channel: "Japanese with Shun",
    durationLabel: "4 min 30",
    levelBadge: "Steady (N4)",
    title: "友達とやさしい日本語会話",
    englishTitle: "Easy Japanese Conversation with My Friend",
    portugueseTitle: "Conversa simples em japonês com um amigo",
    keyPhrases: [
      { term: "友達", meaning: "friend", meaningPt: "amigo" },
      { term: "週末", meaning: "weekend", meaningPt: "fim de semana" },
      { term: "最近", meaning: "recently, lately", meaningPt: "ultimamente" },
      { term: "予定", meaning: "plan, schedule", meaningPt: "plano, compromisso" },
      { term: "本当に", meaning: "really, truly", meaningPt: "mesmo, de verdade" },
    ],
    transcript:
      "N5とN4の文法を使った、友達との短い会話です。\n\n教科書のような速さより少しだけ自然なリズムですが、よく知っている言葉が多いので流れがつかみやすいです。\n\n相づち（「へえ」「そうなんですね」）のタイミングにも注目して聞いてみてください。",
  },
  {
    id: "jp-naoko-yesterday",
    language: "JP",
    origin: "curated",
    youtubeId: "JYEutL_zQQc",
    channel: "Daily Japanese with Naoko",
    durationLabel: "5 min",
    levelBadge: "Steady (N4)",
    title: "昨日、なにをしましたか？",
    englishTitle: "5-Min Easy Japanese: What did you do yesterday?",
    portugueseTitle: "5 min em japonês fácil: o que você fez ontem?",
    keyPhrases: [
      { term: "シャワーを浴びる", meaning: "to take a shower", meaningPt: "tomar banho" },
      { term: "洗濯物を畳む", meaning: "to fold laundry", meaningPt: "dobrar roupa lavada" },
      { term: "歯を磨く", meaning: "to brush one’s teeth", meaningPt: "escovar os dentes" },
      { term: "運転する", meaning: "to drive", meaningPt: "dirigir" },
      { term: "寝る", meaning: "to sleep, to go to bed", meaningPt: "dormir" },
    ],
    transcript:
      "昨日の一日の過ごし方を、5分間でやさしく話す動画です。\n\n洗濯物を畳んだり、運転したり、夜にシャワーを浴びて歯を磨いて寝るまでの行動を過去形で話します。\n\n最後に出てくる短い復習クイズにも挑戦してみましょう。",
  },
  {
    id: "jp-naoko-5min-qa",
    language: "JP",
    origin: "curated",
    youtubeId: "3mxblcBZgqM",
    channel: "Daily Japanese with Naoko",
    durationLabel: "5 min",
    levelBadge: "Steady (N4)",
    title: "5分間シンプルなQ and A",
    englishTitle: "5-Min Japanese Listening: Simple Q and A",
    portugueseTitle: "5 min de escuta: perguntas e respostas simples",
    keyPhrases: [
      { term: "質問", meaning: "question", meaningPt: "pergunta" },
      { term: "夏祭り", meaning: "summer festival", meaningPt: "festival de verão" },
      { term: "屋台", meaning: "food stall, street stand", meaningPt: "barraquinha de comida" },
      { term: "盆踊り", meaning: "Bon festival dance", meaningPt: "dança Bon Odori" },
      { term: "あっという間", meaning: "in the blink of an eye", meaningPt: "num piscar de olhos" },
    ],
    transcript:
      "日常のシンプルな質問に、5分間でテンポよく答えるリスニング練習です。\n\n日本で一番好きな祭りとして、いろいろな屋台があって盆踊りをする夏祭りの話が出てきます。\n\n少し速く感じても、知っている単語をつなげて全体の意味を聞く練習にぴったりです。",
  },
  {
    id: "jp-naoko-whats-in-bag",
    language: "JP",
    origin: "curated",
    youtubeId: "V0n_mh4NylI",
    channel: "Daily Japanese with Naoko",
    durationLabel: "Short CI",
    levelBadge: "Easy (N5)",
    title: "かばんの中身は何ですか？",
    englishTitle: "What’s in My Bag? (Everyday Japanese)",
    portugueseTitle: "O que tem na minha bolsa?",
    keyPhrases: [
      { term: "かばん", meaning: "bag", meaningPt: "bolsa" },
      { term: "中身", meaning: "contents, what is inside", meaningPt: "conteúdo" },
      { term: "財布", meaning: "wallet", meaningPt: "carteira" },
      { term: "鍵", meaning: "key", meaningPt: "chave" },
      { term: "けがをする", meaning: "to get injured", meaningPt: "se machucar" },
      { term: "入っている", meaning: "to be inside", meaningPt: "estar dentro" },
    ],
    transcript:
      "普段持ち歩いているかばんの中身を一つずつ見せてくれます。\n\n物を手に取って見せてくれるので、聞いたことがない単語があっても目で見てすぐ分かります。\n\n「〜が入っています」「〜の時に使います」という表現が何度も出てきます。",
  },
  {
    id: "jp-soan-first-day-tokyo",
    language: "JP",
    origin: "curated",
    youtubeId: "0nO4xKvG45A",
    channel: "SOAN NIHONGO",
    durationLabel: "5 min",
    levelBadge: "Steady (N4)",
    title: "東京での一日目",
    englishTitle: "5-Min Listening: Your First Day in Tokyo",
    portugueseTitle: "5 min de escuta: seu primeiro dia em Tóquio",
    keyPhrases: [
      { term: "パスワード", meaning: "password", meaningPt: "senha" },
      { term: "朝ご飯", meaning: "breakfast", meaningPt: "café da manhã" },
      { term: "レストラン", meaning: "restaurant", meaningPt: "restaurante" },
      { term: "混む", meaning: "to get crowded", meaningPt: "ficar lotado" },
      { term: "早めに", meaning: "early, ahead of time", meaningPt: "mais cedo" },
      { term: "晩ご飯", meaning: "dinner", meaningPt: "jantar" },
    ],
    transcript:
      "ホテルの受付でWi-Fiや朝ご飯の時間、近くのラーメン屋さんについて聞く会話です。\n\n「朝ご飯は7時から10時までで、2階のレストランです。」\n\n「夜は混みますから、早めに行ってくださいね。」など、旅行ですぐ使えるN5とN4の表現がまとまっています。",
  },
  {
    id: "jp-akane-restaurant-order",
    language: "JP",
    origin: "curated",
    youtubeId: "ihRjDwIyxk0",
    channel: "あかね的日本語教室",
    durationLabel: "Short vlog",
    levelBadge: "Steady (N4)",
    title: "飲食店で注文や会計をするときの日本語",
    englishTitle: "Ordering and Paying at a Restaurant in Japan",
    portugueseTitle: "Como pedir e pagar em um restaurante no Japão",
    keyPhrases: [
      { term: "飲食店", meaning: "restaurant, eatery", meaningPt: "restaurante" },
      { term: "注文する", meaning: "to order", meaningPt: "fazer pedido" },
      { term: "会計", meaning: "bill, paying the check", meaningPt: "conta, pagamento" },
      { term: "おすすめ", meaning: "recommendation", meaningPt: "recomendação" },
      { term: "お願いします", meaning: "please (when ordering)", meaningPt: "por favor (ao pedir)" },
    ],
    transcript:
      "実際のお店で注文してからお会計をするまでのリアルな会話です。\n\n画面に日本語の字幕とふりがなが出るので、耳と目の両方で確認できます。\n\n丁寧な頼み方や店員さんのよく使うフレーズを聞き取ってみましょう。",
  },
];
